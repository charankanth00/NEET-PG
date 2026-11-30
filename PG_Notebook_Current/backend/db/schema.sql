-- Public, unverified Anatomy planning catalog only. Student data is NOT stored here.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS sections (
  id TEXT PRIMARY KEY, title TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS chapters (
  id TEXT PRIMARY KEY, section_id TEXT NOT NULL REFERENCES sections(id), title TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS units (
  id TEXT PRIMARY KEY, chapter_id TEXT NOT NULL REFERENCES chapters(id),
  title TEXT NOT NULL, grouping TEXT NOT NULL DEFAULT '', status TEXT NOT NULL CHECK(status IN ('planning-unverified', 'medically-verified'))
);
CREATE INDEX IF NOT EXISTS idx_chapters_section ON chapters(section_id);
CREATE INDEX IF NOT EXISTS idx_units_chapter ON units(chapter_id);
