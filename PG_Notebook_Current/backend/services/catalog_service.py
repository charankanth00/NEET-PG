from contextlib import closing
"""Database queries separate from HTTP request handling."""
from ..db.database import connect, DB_PATH
from pathlib import Path

def list_sections(path: Path = DB_PATH):
    with closing(connect(path)) as conn:
        return [dict(row) for row in conn.execute('SELECT id,title FROM sections ORDER BY id')]

def list_chapters(section_id: str | None = None, path: Path = DB_PATH):
    query = 'SELECT id,section_id,title FROM chapters'
    args = ()
    if section_id:
        query += ' WHERE section_id = ?'; args = (section_id,)
    with closing(connect(path)) as conn:
        return [dict(row) for row in conn.execute(query + ' ORDER BY id',args)]

def list_units(chapter_id: str | None = None, search: str = '', path: Path = DB_PATH, limit: int = 100):
    where, args = [], []
    if chapter_id: where.append('chapter_id = ?');args.append(chapter_id)
    if search: where.append('title LIKE ?');args.append('%'+search+'%')
    query = 'SELECT id,chapter_id,title,status FROM units'
    if where: query += ' WHERE ' + ' AND '.join(where)
    query += ' ORDER BY id LIMIT ?'; args.append(limit)
    with closing(connect(path)) as conn:
        return [dict(row) for row in conn.execute(query,args)]

def get_unit(unit_id: str, path: Path = DB_PATH):
    with closing(connect(path)) as conn:
        row = conn.execute('SELECT id,chapter_id,title,status FROM units WHERE id = ?', (unit_id,)).fetchone()
    return dict(row) if row else None


def full_catalog(path: Path = DB_PATH):
    """Send all public planning records as a single consistent snapshot."""
    with closing(connect(path)) as conn:
        sections = [dict(row) for row in conn.execute('SELECT id, title FROM sections ORDER BY id')]
        chapters = [dict(row) for row in conn.execute('SELECT id, section_id, title FROM chapters ORDER BY id')]
        units = [dict(row) for row in conn.execute('SELECT id, chapter_id, title, grouping, status FROM units ORDER BY id')]
    return {
        'metadata': {'origin': 'Phase 0 proposed Anatomy unit inventory', 'reviewStatus': 'UNVERIFIED PLAN - NOT PUBLISHED LESSON CONTENT', 'sourceFile': 'Phase_0/Registers/ANATOMY_UNIT_INVENTORY.csv'},
        'sections': [{'id': x['id'], 'title': x['title'], 'chapterIds': [c['id'] for c in chapters if c['section_id'] == x['id']]} for x in sections],
        'chapters': [{'id': x['id'], 'sectionId': x['section_id'], 'title': x['title'], 'unitIds': [u['id'] for u in units if u['chapter_id'] == x['id']]} for x in chapters],
        'units': [{'id': x['id'], 'chapterId': x['chapter_id'], 'title': x['title'], 'grouping': x['grouping'], 'status': x['status']} for x in units]
    }
