from contextlib import closing
"""Rebuild the local public curriculum database from the approved planning inventory."""
from pathlib import Path
import json
from .database import DB_PATH, connect, initialize

INVENTORY = Path(__file__).resolve().parents[1] / 'frontend' / 'src' / 'data' / 'anatomy-plan.json'

def seed(path: Path = DB_PATH) -> tuple[int, int, int]:
    data = json.loads(INVENTORY.read_text(encoding='utf-8'))
    initialize(path)
    with closing(connect(path)) as db, db:
        db.execute('DELETE FROM units')
        db.execute('DELETE FROM chapters')
        db.execute('DELETE FROM sections')
        db.executemany('INSERT INTO sections(id,title) VALUES (?,?)', [(s['id'],s['title']) for s in data['sections']])
        db.executemany('INSERT INTO chapters(id,section_id,title) VALUES (?,?,?)', [(c['id'],c['sectionId'],c['title']) for c in data['chapters']])
        db.executemany('INSERT INTO units(id,chapter_id,title,grouping,status) VALUES (?,?,?,?,?)', [(u['id'],u['chapterId'],u['title'],u.get('grouping', ''),u['status']) for u in data['units']])
    return (len(data['sections']),len(data['chapters']),len(data['units']))
if __name__ == '__main__':
    print('Seeded catalog:', seed())
