import copy
import io
import json
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from backend.services import practice_service as svc

BASE = {'kind': 'mcqs', 'subject': 'Anatomy', 'module': 'Plexus', 'difficulty': 'moderate', 'count': 2,
        'mix': {'clinical': 1, 'theoretical': 1, 'image': 0}}
ITEMS = [{'type': category, 'question': 'Question ' + category, 'options': ['A','B','C','D'], 'answerIndex': 1, 'explanation': 'Rationale'} for category in ['clinical','theoretical']]

class PracticeTests(unittest.TestCase):
    def test_request_validation(self):
        self.assertEqual(svc.validate_request(BASE)['count'], 2)
        for field, value in [('count', True), ('count', 31), ('count', 1.5), ('subject', ''), ('difficulty', 'expert'), ('mix', {'clinical': 2})]:
            with self.subTest(field=field, value=value), self.assertRaises(svc.PracticeError):
                svc.validate_request({**BASE, field: value})
        with self.assertRaises(svc.PracticeError): svc.validate_request([])

    def test_images_are_unavailable(self):
        req = {**BASE, 'mix': {'clinical': 1, 'theoretical': 0, 'image': 1}}
        with self.assertRaises(svc.PracticeError): svc.validate_request(req)
        with self.assertRaises(svc.PracticeError): svc.validate_request({**BASE, 'image': {}})

    def test_output_validation(self):
        self.assertEqual(len(svc.validate_output({'items': ITEMS}, BASE)), 2)
        cases = [[], [ITEMS[0], ITEMS[0]], [{**ITEMS[0], 'answerIndex': 4}, ITEMS[1]], [{**ITEMS[0], 'options': ['A'] * 4}, ITEMS[1]], [{**ITEMS[0], 'type': 'image'}, ITEMS[1]]]
        for items in cases:
            with self.assertRaises(svc.PracticeError): svc.validate_output({'items': items}, BASE)

    def test_flashcards(self):
        spec = svc.validate_request({**BASE, 'kind': 'flashcards', 'count': 1})
        self.assertEqual(svc.validate_output({'items': [{'front': 'Prompt', 'back': 'Answer'}]}, spec)[0]['back'], 'Answer')
        with self.assertRaises(svc.PracticeError): svc.validate_output({'items': [{'front': 'Prompt', 'back': ''}]}, spec)

    @patch.dict('os.environ', {}, clear=True)
    def test_missing_key(self):
        self.assertFalse(svc.configuration()['configured'])
        with self.assertRaises(svc.PracticeError) as error: svc.generate(BASE)
        self.assertEqual(error.exception.status, 503)

    @patch.dict('os.environ', {'GEMINI_API_KEY': 'test-secret', 'GEMINI_MODEL': 'test-model'})
    @patch.object(svc, 'urlopen')
    def test_provider_request_and_provenance(self, provider):
        provider.return_value = io.BytesIO(json.dumps({'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': json.dumps({'items': ITEMS})}]}}]}).encode())
        result = svc.generate(BASE)
        request = provider.call_args.args[0]
        self.assertNotIn('test-secret', request.full_url)
        self.assertEqual(request.get_header('X-goog-api-key'), 'test-secret')
        payload = json.loads(request.data)
        self.assertEqual(payload['generationConfig']['responseMimeType'], 'application/json')
        self.assertEqual(len(result['items']), 2)
        self.assertEqual(result['items'][0]['reviewStatus'], 'ai-unreviewed')
        self.assertNotEqual(result['items'][0]['id'], result['items'][1]['id'])
        self.assertNotIn('test-secret', json.dumps(result))

    @patch.dict('os.environ', {'GEMINI_API_KEY': 'test-secret'})
    @patch.object(svc, 'urlopen')
    def test_provider_failures(self, provider):
        for failure, expected in [(HTTPError('https://provider', 429, 'secret', {}, None), 429), (HTTPError('https://provider', 403, 'secret', {}, None), 503), (TimeoutError(), 504), (URLError('secret'), 502)]:
            provider.side_effect = failure
            with self.assertRaises(svc.PracticeError) as error: svc.generate(BASE)
            self.assertEqual(error.exception.status, expected)
            self.assertNotIn('secret', str(error.exception))
        provider.side_effect = None
        for result in [{'candidates': []}, {'candidates': [{'finishReason': 'MAX_TOKENS'}]}, {'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': 'not json'}]}}]}]:
            provider.return_value = io.BytesIO(json.dumps(result).encode())
            with self.assertRaises(svc.PracticeError): svc.generate(BASE)

    @patch.dict('os.environ', {'GEMINI_API_KEY': 'test-secret'})
    @patch.object(svc.time, 'sleep')
    @patch.object(svc, 'urlopen')
    def test_transient_provider_error_recovers(self, provider, sleep):
        success = io.BytesIO(json.dumps({'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': json.dumps({'items': ITEMS})}]}}]}).encode())
        provider.side_effect = [HTTPError('https://provider', 503, 'secret', {}, None), success]
        self.assertEqual(len(svc.generate(BASE)['items']), 2)
        self.assertEqual(provider.call_count, 2)
        sleep.assert_called_once()

    @patch.dict('os.environ', {'GEMINI_API_KEY': 'test-secret'})
    @patch.object(svc.time, 'sleep')
    @patch.object(svc, 'urlopen')
    def test_retries_are_bounded(self, provider, sleep):
        provider.side_effect = [HTTPError('https://provider', 500, 'secret', {}, None) for _ in range(3)]
        with self.assertRaises(svc.PracticeError) as error: svc.generate(BASE)
        self.assertEqual(provider.call_count, 3)
        self.assertEqual(error.exception.status, 503)
        self.assertIn('temporarily unavailable', str(error.exception))
        self.assertNotIn('secret', str(error.exception))

    @patch.dict('os.environ', {'GEMINI_API_KEY': 'test-secret'})
    @patch.object(svc, 'urlopen')
    def test_permanent_errors_are_not_retried(self, provider):
        for code in (400, 401, 403, 404, 429):
            provider.reset_mock()
            provider.side_effect = HTTPError('https://provider', code, 'test-secret', {}, io.BytesIO(b'{"error":{"message":"private provider details"}}'))
            with self.assertRaises(svc.PracticeError) as error: svc.generate(BASE)
            self.assertEqual(provider.call_count, 1)
            self.assertNotIn('private provider details', str(error.exception))
            self.assertNotIn('test-secret', str(error.exception))

if __name__ == '__main__': unittest.main()
