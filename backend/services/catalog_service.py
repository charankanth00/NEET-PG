from contextlib import closing
"""Database queries separate from HTTP request handling."""
from database.database import connect, DB_PATH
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


def verify_unit_permanently(unit_id: str, reviewer_name: str = '', reviewer_title: str = '', notes: str = '', path: Path = DB_PATH):
    """Permanently marks a unit as medically-verified in SQLite, anatomy-plan.json, and content reviews."""
    import json
    from datetime import datetime

    # 1. Update SQLite
    with closing(connect(path)) as conn, conn:
        conn.execute("UPDATE units SET status = 'medically-verified' WHERE id = ?", (unit_id,))

    # 2. Update anatomy-plan.json
    inventory_path = Path(__file__).resolve().parents[2] / 'frontend' / 'src' / 'data' / 'anatomy-plan.json'
    if inventory_path.is_file():
        try:
            data = json.loads(inventory_path.read_text(encoding='utf-8'))
            for u in data.get('units', []):
                if u.get('id') == unit_id:
                    u['status'] = 'medically-verified'
            inventory_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        except Exception as e:
            print(f'Error updating anatomy-plan.json: {e}')

    # 3. Update reviews.json
    reviews_path = Path(__file__).resolve().parents[2] / 'content' / 'reviews.json'
    if reviews_path.is_file():
        try:
            rev_list = json.loads(reviews_path.read_text(encoding='utf-8'))
            if not isinstance(rev_list, list):
                rev_list = []
        except Exception:
            rev_list = []
        rev_list = [r for r in rev_list if r.get('unitId') != unit_id]
        rev_list.append({
            'unitId': unit_id,
            'status': 'medically-verified',
            'reviewerName': reviewer_name,
            'reviewerTitle': reviewer_title,
            'notes': notes,
            'verifiedAt': datetime.now().isoformat()
        })
        reviews_path.write_text(json.dumps(rev_list, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

    # 4. Update upperLimbLessons.json if present
    lessons_path = Path(__file__).resolve().parents[2] / 'frontend' / 'src' / 'features' / 'content' / 'upperLimbLessons.json'
    if lessons_path.is_file():
        try:
            lessons = json.loads(lessons_path.read_text(encoding='utf-8'))
            for l in lessons:
                if l.get('unitId') == unit_id:
                    l['reviewStatus'] = 'approved'
                    l['verifiedBy'] = f"{reviewer_name} ({reviewer_title})" if reviewer_title else reviewer_name
                    l['coverageGaps'] = [g for g in l.get('coverageGaps', []) if 'medical review' not in g.lower()]
                    l['coverageGaps'].append(f"Medically verified and approved by {reviewer_name or 'Medical Faculty'} on {datetime.now().strftime('%b %d, %Y')}.")
            lessons_path.write_text(json.dumps(lessons, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
        except Exception as e:
            print(f'Error updating upperLimbLessons.json: {e}')

    return {'status': 'ok', 'unitId': unit_id, 'newStatus': 'medically-verified'}

