import json
import tempfile
import unittest
from pathlib import Path
from backend.db.seed import seed
from backend.services.catalog_service import list_sections, list_chapters, list_units, get_unit, full_catalog

class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / 'test.sqlite3'
        seed(self.path)
    def tearDown(self): self.tmp.cleanup()
    def test_full_catalog_and_relationships(self):
        payload = full_catalog(self.path)
        self.assertEqual((len(payload['sections']), len(payload['chapters']), len(payload['units'])), (12, 77, 293))
        chapters = {c['id']: c for c in payload['chapters']}
        sections = {s['id'] for s in payload['sections']}
        self.assertTrue(all(c['sectionId'] in sections for c in chapters.values()))
        self.assertTrue(all(u['chapterId'] in chapters for u in payload['units']))
        self.assertTrue(all(u['status'] == 'planning-unverified' for u in payload['units']))
    def test_counts(self):
        self.assertEqual(len(list_sections(self.path)), 12)
        self.assertEqual(len(list_chapters(path=self.path)), 77)
        # API is intentionally paginated at 100 records per call
        self.assertEqual(len(list_units(path=self.path)), 100)
    def test_sample_lookup(self):
        unit = get_unit('ANAT-S01-C01-U01', self.path)
        self.assertEqual(unit['status'], 'planning-unverified')
        self.assertEqual(unit['chapter_id'], 'ANAT-S01-C01')
    def test_unknown_unit(self):
        self.assertIsNone(get_unit('does-not-exist', self.path))
    def test_category_filter(self):
        self.assertTrue(all(c['section_id'] == 'S01' for c in list_chapters('S01', self.path)))
    def test_search(self):
        self.assertTrue(any('brachial plexus' in u['title'].lower() for u in list_units(search='brachial plexus',path=self.path)))

if __name__ == '__main__': unittest.main()
