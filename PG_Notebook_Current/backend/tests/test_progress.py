"""Unit and HTTP contract tests for per-student study progress and quiz score history."""
import json
from http.server import ThreadingHTTPServer
from pathlib import Path
import tempfile
import threading
import unittest
from urllib.request import Request, urlopen

from backend.api.server import CatalogHandler
from backend.services import progress_service


class ProgressServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / 'test_progress.sqlite3'

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_per_student_isolation_and_quiz_updates(self):
        progress_service.record_study({
            'studentKey': 'student-a',
            'subject': 'Anatomy',
            'sectionTitle': 'Upper Limb',
            'unitId': 'ANAT-S02-C02-U01',
            'unitTitle': 'Boundaries and contents of axilla',
            'sessionId': 'ANAT-S02-C02-U01-s1',
            'sessionTitle': 'Axillary inlet, base, and walls',
            'completed': False,
        }, path=self.db_path)

        # Mark completed on second visit
        res = progress_service.record_study({
            'studentKey': 'student-a',
            'subject': 'Anatomy',
            'sectionTitle': 'Upper Limb',
            'unitId': 'ANAT-S02-C02-U01',
            'unitTitle': 'Boundaries and contents of axilla',
            'sessionId': 'ANAT-S02-C02-U01-s1',
            'sessionTitle': 'Axillary inlet, base, and walls',
            'completed': True,
        }, path=self.db_path)
        self.assertTrue(res['item']['completed'])
        self.assertEqual(res['item']['visits'], 2)

        # Save improving quiz attempts for student-a
        progress_service.upsert_quiz({
            'id': 'quiz-1',
            'studentKey': 'student-a',
            'subject': 'Anatomy',
            'subtopic': 'Boundaries and contents of axilla',
            'totalQuestions': 10,
            'answeredQuestions': 10,
            'correctAnswers': 6,
            'startedAt': '2026-12-01T10:00:00Z',
        }, path=self.db_path)
        progress_service.upsert_quiz({
            'id': 'quiz-2',
            'studentKey': 'student-a',
            'subject': 'Anatomy',
            'subtopic': 'Boundaries and contents of axilla',
            'totalQuestions': 10,
            'answeredQuestions': 10,
            'correctAnswers': 9,
            'startedAt': '2026-12-01T11:00:00Z',
        }, path=self.db_path)

        # Student B should have empty progress
        b_data = progress_service.get_progress('student-b', path=self.db_path)
        self.assertEqual(len(b_data['study']), 0)
        self.assertEqual(len(b_data['quizzes']), 0)

        a_data = progress_service.get_progress('student-a', path=self.db_path)
        self.assertEqual(len(a_data['study']), 1)
        self.assertEqual(len(a_data['quizzes']), 2)
        self.assertEqual(a_data['quizzes'][0]['percentage'], 60.0)
        self.assertEqual(a_data['quizzes'][1]['percentage'], 90.0)


class HttpProgressTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmpdir = tempfile.TemporaryDirectory()
        cls.orig_db = progress_service.DB_PATH
        progress_service.DB_PATH = Path(cls.tmpdir.name) / 'http_progress.sqlite3'
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), CatalogHandler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.origin = f'http://127.0.0.1:{cls.server.server_port}'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=3)
        progress_service.DB_PATH = cls.orig_db
        cls.tmpdir.cleanup()

    def test_progress_endpoints(self):
        req_study = Request(
            self.origin + '/api/progress/study',
            data=json.dumps({
                'studentKey': 'http-stu',
                'subject': 'Anatomy',
                'unitId': 'ANAT-S02-C01-U01',
                'unitTitle': 'Clavicle & scapula osteology',
                'sessionId': 's1',
                'sessionTitle': 'Clavicle osteology',
                'completed': True,
            }).encode('utf-8'),
            headers={'Content-Type': 'application/json'},
            method='POST',
        )
        with urlopen(req_study, timeout=5) as resp:
            self.assertEqual(resp.status, 200)

        req_quiz = Request(
            self.origin + '/api/progress/quiz',
            data=json.dumps({
                'id': 'q-http-1',
                'studentKey': 'http-stu',
                'subject': 'Pathology',
                'subtopic': 'Cell Injury',
                'totalQuestions': 5,
                'answeredQuestions': 5,
                'correctAnswers': 4,
            }).encode('utf-8'),
            headers={'Content-Type': 'application/json'},
            method='POST',
        )
        with urlopen(req_quiz, timeout=5) as resp:
            self.assertEqual(resp.status, 200)

        with urlopen(self.origin + '/api/progress?studentKey=http-stu', timeout=5) as resp:
            data = json.load(resp)
            self.assertEqual(len(data['study']), 1)
            self.assertEqual(len(data['quizzes']), 1)
            self.assertEqual(data['quizzes'][0]['percentage'], 80.0)


if __name__ == '__main__':
    unittest.main()
