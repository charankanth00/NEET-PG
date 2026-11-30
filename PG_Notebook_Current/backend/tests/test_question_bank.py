import unittest
from pathlib import Path
from backend.services import question_bank_service as qb

TEST_DB = Path(__file__).resolve().parent / 'test_qb.sqlite3'

class QuestionBankTests(unittest.TestCase):
    def setUp(self):
        if TEST_DB.exists():
            TEST_DB.unlink()

    def tearDown(self):
        if TEST_DB.exists():
            TEST_DB.unlink()

    def test_save_deduplicate_and_stats(self):
        items = [
            {'type': 'clinical', 'question': 'Question A', 'options': ['1','2','3','4'], 'answerIndex': 0, 'explanation': 'Expl A'},
            {'type': 'theoretical', 'question': 'Question B', 'options': ['1','2','3','4'], 'answerIndex': 1, 'explanation': 'Expl B'},
        ]
        inserted = qb.save_items(items, 'mcqs', 'Anatomy', 'Bones', path=TEST_DB)
        self.assertEqual(inserted, 2)

        # Duplicate save of Question A + new Question C
        items2 = [
            {'type': 'clinical', 'question': 'question a', 'options': ['1','2','3','4'], 'answerIndex': 0, 'explanation': 'Expl A'},
            {'type': 'theoretical', 'question': 'Question C', 'options': ['1','2','3','4'], 'answerIndex': 2, 'explanation': 'Expl C'},
        ]
        inserted2 = qb.save_items(items2, 'mcqs', 'Anatomy', 'Bones', path=TEST_DB)
        self.assertEqual(inserted2, 1)

        stats = qb.get_bank_stats('mcqs', 'Anatomy', 'Bones', path=TEST_DB)
        self.assertEqual(stats['total'], 3)
        self.assertEqual(stats['clinical'], 1)
        self.assertEqual(stats['theoretical'], 2)

    def test_jumbled_retrieval(self):
        items = [
            {'type': 'clinical', 'question': f'Clinical {i}', 'options': ['A','B','C','D'], 'answerIndex': 0, 'explanation': 'E'} for i in range(5)
        ] + [
            {'type': 'theoretical', 'question': f'Theory {i}', 'options': ['A','B','C','D'], 'answerIndex': 1, 'explanation': 'E'} for i in range(5)
        ]
        qb.save_items(items, 'mcqs', 'Anatomy', 'Joints', path=TEST_DB)

        # Request 4 items: 2 clinical, 2 theoretical
        res = qb.get_jumbled_items('mcqs', 'Anatomy', 'Joints', count=4, mix={'clinical': 2, 'theoretical': 2, 'image': 0}, path=TEST_DB)
        self.assertEqual(len(res), 4)
        clinical_count = sum(1 for r in res if r['type'] == 'clinical')
        theoretical_count = sum(1 for r in res if r['type'] == 'theoretical')
        self.assertEqual(clinical_count, 2)
        self.assertEqual(theoretical_count, 2)

    def test_flashcards_bank(self):
        cards = [{'front': f'Front {i}', 'back': f'Back {i}'} for i in range(6)]
        qb.save_items(cards, 'flashcards', 'Anatomy', 'Muscles', path=TEST_DB)

        stats = qb.get_bank_stats('flashcards', 'Anatomy', 'Muscles', path=TEST_DB)
        self.assertEqual(stats['total'], 6)

        jumbled = qb.get_jumbled_items('flashcards', 'Anatomy', 'Muscles', count=3, path=TEST_DB)
        self.assertEqual(len(jumbled), 3)

    def test_split_and_deficit_calculation(self):
        # Empty bank
        res_empty = qb.get_bank_split_and_deficit('mcqs', 'Anatomy', 'Nerves', count=6, mix={'clinical': 3, 'theoretical': 3, 'image': 0}, path=TEST_DB)
        self.assertTrue(res_empty['has_deficit'])
        self.assertEqual(res_empty['deficit_count'], 6)
        self.assertEqual(len(res_empty['bank_items']), 0)

        # Partially populated bank: 2 clinical, 1 theoretical
        items = [
            {'type': 'clinical', 'question': 'Clin 1', 'options': ['A','B','C','D'], 'answerIndex': 0, 'explanation': 'E'},
            {'type': 'clinical', 'question': 'Clin 2', 'options': ['A','B','C','D'], 'answerIndex': 0, 'explanation': 'E'},
            {'type': 'theoretical', 'question': 'Theo 1', 'options': ['A','B','C','D'], 'answerIndex': 1, 'explanation': 'E'},
        ]
        qb.save_items(items, 'mcqs', 'Anatomy', 'Nerves', path=TEST_DB)

        # Request 6: 3 clinical, 3 theoretical
        res_partial = qb.get_bank_split_and_deficit('mcqs', 'Anatomy', 'Nerves', count=6, mix={'clinical': 3, 'theoretical': 3, 'image': 0}, path=TEST_DB)
        self.assertTrue(res_partial['has_deficit'])
        self.assertEqual(res_partial['deficit_count'], 3) # needs 1 clin, 2 theo
        self.assertEqual(res_partial['deficit_mix'], {'clinical': 1, 'theoretical': 2, 'image': 0})
        self.assertEqual(len(res_partial['bank_items']), 3)

        # Flashcards partial deficit
        qb.save_items([{'front': 'F1', 'back': 'B1'}, {'front': 'F2', 'back': 'B2'}], 'flashcards', 'Anatomy', 'Nerves', path=TEST_DB)
        fc_res = qb.get_bank_split_and_deficit('flashcards', 'Anatomy', 'Nerves', count=5, path=TEST_DB)
        self.assertTrue(fc_res['has_deficit'])
        self.assertEqual(fc_res['deficit_count'], 3)
        self.assertEqual(len(fc_res['bank_items']), 2)

if __name__ == '__main__':
    unittest.main()
