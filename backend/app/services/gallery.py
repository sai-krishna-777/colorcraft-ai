import sqlite3
from contextlib import closing

from app.services import images


def run(sql: str, args: tuple = ()) -> list[dict]:
    with closing(sqlite3.connect(images.IMAGE_DIR.parent / "gallery.db")) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("CREATE TABLE IF NOT EXISTS gallery (id TEXT PRIMARY KEY, name TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)")
        return [dict(row) for row in db.execute(sql, args)]


def save(image_id: str, name: str) -> None:
    run("INSERT OR REPLACE INTO gallery (id, name) VALUES (?, ?)", (image_id, name))
