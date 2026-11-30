from contextlib import closing
"""SQLite connection used for the public syllabus planning catalog."""
from pathlib import Path
import sqlite3
DB_PATH = Path(__file__).parent / 'catalog.sqlite3'
SCHEMA_PATH = Path(__file__).parent / 'schema.sql'

def connect(path: Path = DB_PATH) -> sqlite3.Connection:
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    connection.execute('PRAGMA foreign_keys = ON')
    return connection

def initialize(path: Path = DB_PATH) -> None:
    with closing(connect(path)) as connection, connection:
        connection.executescript(SCHEMA_PATH.read_text(encoding='utf-8'))
        fields = {column[1] for column in connection.execute('PRAGMA table_info(units)')}
        if 'grouping' not in fields:
            connection.execute("ALTER TABLE units ADD COLUMN grouping TEXT NOT NULL DEFAULT ''")
