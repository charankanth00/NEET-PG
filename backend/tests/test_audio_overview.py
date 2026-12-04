"""Unit and HTTP contract tests for cached NotebookLM-style Audio Overviews."""
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from backend.api.server import CatalogHandler
from backend.services import audio_overview_service, auth_service


MOCK_SCRIPT = {
    'summary': 'Concise overview of axilla boundaries, cords, and surgical landmarks.',
    'highlights': [
        'Cervicoaxillary canal connects posterior triangle to axilla',
        'Axillary sheath encloses axillary artery and brachial plexus cords',
        'Long thoracic nerve injury causes winged scapula',
    ],
    'script': [
        {'speaker': 'Dr. Meera (Faculty)', 'text': 'Welcome to this quick revision on the axilla.'},
        {'speaker': 'Arjun (Aspirant)', 'text': 'Let us start with the four walls and the apex.'},
    ],
}


class AudioOverviewServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / 'test_audio.sqlite3'
        self.audio_dir = Path(self.tmpdir.name) / 'audio'

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_generate_once_then_serve_from_cache_without_calling_gemini(self):
        missing = audio_overview_service.get_audio('ANAT-S02-C02-U01', path=self.db_path, audio_dir=self.audio_dir)
        self.assertFalse(missing['exists'])

        wav_bytes, est = audio_overview_service._pcm_to_wav_bytes(b'\x00\x00' * 24000, sample_rate=24000)
        self.assertEqual(est, 1.0)

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'test-key'}):
            with patch.object(audio_overview_service, '_generate_dialogue_script', return_value=MOCK_SCRIPT) as mock_script:
                with patch.object(audio_overview_service, '_synthesize_tts_wav', return_value=(wav_bytes, 1.0)) as mock_tts:
                    first = audio_overview_service.generate_audio(
                        {'unitId': 'ANAT-S02-C02-U01', 'title': 'Boundaries and contents of axilla', 'contextText': 'Notes'},
                        generated_by='Student Alpha',
                        path=self.db_path,
                        audio_dir=self.audio_dir,
                    )
                    self.assertTrue(first['exists'])
                    self.assertFalse(first['cached'])
                    self.assertTrue(first['hasAudioFile'])
                    self.assertEqual(first['audioUrl'], '/api/audio/file/ANAT-S02-C02-U01')
                    self.assertEqual(mock_script.call_count, 1)
                    self.assertEqual(mock_tts.call_count, 1)

                    # Second user calls generate_audio -> MUST return cached entry with ZERO Gemini calls!
                    second = audio_overview_service.generate_audio(
                        {'unitId': 'ANAT-S02-C02-U01', 'title': 'Boundaries and contents of axilla'},
                        generated_by='Student Beta',
                        path=self.db_path,
                        audio_dir=self.audio_dir,
                    )
                    self.assertTrue(second['exists'])
                    self.assertTrue(second['cached'])
                    self.assertEqual(second['generatedBy'], 'Student Alpha')
                    self.assertEqual(mock_script.call_count, 1)
                    self.assertEqual(mock_tts.call_count, 1)

                    # Faculty force_regenerate runs Gemini again and replaces cached audio
                    third = audio_overview_service.generate_audio(
                        {'unitId': 'ANAT-S02-C02-U01', 'title': 'Boundaries and contents of axilla'},
                        generated_by='Dr. Priya',
                        force_regenerate=True,
                        path=self.db_path,
                        audio_dir=self.audio_dir,
                    )
                    self.assertFalse(third['cached'])
                    self.assertEqual(third['generatedBy'], 'Dr. Priya')
                    self.assertEqual(mock_script.call_count, 2)


class HttpAudioApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmpdir = tempfile.TemporaryDirectory()
        cls.orig_db = audio_overview_service.DB_PATH
        cls.orig_dir = audio_overview_service.AUDIO_DIR
        cls.orig_auth_db = auth_service.DB_PATH
        audio_overview_service.DB_PATH = Path(cls.tmpdir.name) / 'http_audio.sqlite3'
        audio_overview_service.AUDIO_DIR = Path(cls.tmpdir.name) / 'http_audio_files'
        auth_service.DB_PATH = Path(cls.tmpdir.name) / 'http_auth.sqlite3'
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), CatalogHandler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.origin = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=3)
        audio_overview_service.DB_PATH = cls.orig_db
        audio_overview_service.AUDIO_DIR = cls.orig_dir
        auth_service.DB_PATH = cls.orig_auth_db
        cls.tmpdir.cleanup()

    def request_json(self, path, method='GET', payload=None, headers=None):
        req_headers = dict(headers or {})
        data = None
        if payload is not None:
            data = json.dumps(payload).encode('utf-8')
            req_headers.setdefault('Content-Type', 'application/json')
        req = Request(self.origin + path, data=data, headers=req_headers, method=method)
        try:
            with urlopen(req, timeout=5) as resp:
                return resp.status, json.load(resp)
        except HTTPError as err:
            return err.code, json.load(err)

    def test_http_audio_auth_cache_and_streaming(self):
        status, _ = self.request_json('/api/audio?unitId=ANAT-S02-C02-U01')
        self.assertEqual(status, 401)
        status, _ = self.request_json('/api/audio/generate', 'POST', {'unitId': 'ANAT-S02-C02-U01', 'title': 'Axilla'})
        self.assertEqual(status, 401)

        _, stu_a = self.request_json('/api/auth/register', 'POST', {
            'email': 'audio.a@med.edu',
            'password': 'passwordA',
            'name': 'Student Alpha',
            'role': 'student',
        })
        _, stu_b = self.request_json('/api/auth/register', 'POST', {
            'email': 'audio.b@med.edu',
            'password': 'passwordB',
            'name': 'Student Beta',
            'role': 'student',
        })
        _, fac = self.request_json('/api/auth/register', 'POST', {
            'email': 'dr.audio@med.edu',
            'password': 'passwordF',
            'name': 'Dr. Meera',
            'role': 'faculty',
            'title': 'MD Anatomy',
        })

        headers_a = {'Authorization': f"Bearer {stu_a['token']}"}
        headers_b = {'Authorization': f"Bearer {stu_b['token']}"}
        headers_f = {'Authorization': f"Bearer {fac['token']}"}

        wav_bytes, _ = audio_overview_service._pcm_to_wav_bytes(b'\x01\x02' * 12000)

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'test-key'}):
            with patch.object(audio_overview_service, '_generate_dialogue_script', return_value=MOCK_SCRIPT) as mock_script:
                with patch.object(audio_overview_service, '_synthesize_tts_wav', return_value=(wav_bytes, 1.0)):
                    # Student A generates audio
                    status, gen_res = self.request_json('/api/audio/generate', 'POST', {
                        'unitId': 'ANAT-S02-C02-U01',
                        'title': 'Boundaries and contents of axilla',
                        'contextText': 'Axilla study notes',
                    }, headers=headers_a)
                    self.assertEqual(status, 200)
                    self.assertFalse(gen_res['cached'])
                    self.assertTrue(gen_res['hasAudioFile'])

                    # Student B fetches cached audio -> zero Gemini regeneration
                    status, b_get = self.request_json('/api/audio?unitId=ANAT-S02-C02-U01', headers=headers_b)
                    self.assertEqual(status, 200)
                    self.assertTrue(b_get['exists'])
                    self.assertEqual(b_get['generatedBy'], 'Student Alpha')
                    self.assertEqual(mock_script.call_count, 1)

                    # Student cannot force-regenerate (403)
                    status, _ = self.request_json('/api/audio/generate', 'POST', {
                        'unitId': 'ANAT-S02-C02-U01',
                        'title': 'Boundaries and contents of axilla',
                        'forceRegenerate': True,
                    }, headers=headers_b)
                    self.assertEqual(status, 403)

                    # Faculty CAN force-regenerate (200)
                    status, regen = self.request_json('/api/audio/generate', 'POST', {
                        'unitId': 'ANAT-S02-C02-U01',
                        'title': 'Boundaries and contents of axilla',
                        'forceRegenerate': True,
                    }, headers=headers_f)
                    self.assertEqual(status, 200)
                    self.assertEqual(regen['generatedBy'], 'Dr. Meera')
                    self.assertEqual(mock_script.call_count, 2)

                    # Audio WAV binary endpoint + HTTP Range support (206)
                    with urlopen(self.origin + '/api/audio/file/ANAT-S02-C02-U01', timeout=5) as resp:
                        self.assertEqual(resp.status, 200)
                        self.assertEqual(resp.headers.get('Content-Type'), 'audio/wav')
                        self.assertEqual(resp.read()[:4], b'RIFF')

                    range_req = Request(
                        self.origin + '/api/audio/file/ANAT-S02-C02-U01',
                        headers={'Range': 'bytes=0-15'},
                    )
                    with urlopen(range_req, timeout=5) as resp:
                        self.assertEqual(resp.status, 206)
                        self.assertEqual(len(resp.read()), 16)


if __name__ == '__main__':
    unittest.main()
