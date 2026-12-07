import sqlite3
import os
import jieba
import json
from pathlib import Path

BASE_DIR = Path("../documents").resolve()


def index_gen():
    trees = []
    tree_read(trees, BASE_DIR)
    with open("../data/index.json", "w", encoding="utf-8") as f:
        json.dump(trees, f, indent=4, ensure_ascii=False)
    fts_index_gen()


def tree_get():
    if not os.path.exists("../data/index.json"):
        index_gen()
    with open("../data/index.json", "r", encoding="utf-8") as f:
        return json.load(f)


def tree_read(fileIndex, current_dir):
    items = sorted(os.listdir(current_dir), reverse=False)
    for item in items:
        item_path = current_dir / item
        rel_path = item_path.relative_to(BASE_DIR).as_posix()
        if item_path.is_dir() and not item.startswith("."):
            dir_entry = {
                "type": "dir",
                "name": item,
                "relPath": rel_path,
                "children": [],
            }
            tree_read(dir_entry["children"], item_path)
            if len(dir_entry["children"]) == 0:
                continue
            fileIndex.append(dir_entry)
        elif item.lower().endswith(".md"):
            fileIndex.append({"type": "file", "name": item, "relPath": rel_path})


def fts_index_gen():
    with sqlite3.connect("../data/search.db") as conn:
        conn.execute("""
CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
    file_path UNINDEXED,
    title,
    content
)
""")
        try:
            conn.execute("DELETE FROM search_index")

            for path in BASE_DIR.rglob("*"):
                if path.suffix != ".md":
                    continue
                text = path.read_text(encoding="utf-8")
                rel_path = path.relative_to(BASE_DIR).as_posix()
                title_tokens = " ".join(jieba.cut_for_search(path.stem))
                content_tokens = " ".join(jieba.cut_for_search(text))
                conn.execute(
                    """
                    INSERT INTO search_index(file_path, title, content)
                    VALUES (?, ?, ?)
                """,
                    (rel_path, title_tokens, content_tokens),
                )

            conn.commit()
        except:
            conn.rollback()
            raise


def fts(keyword: str):
    tokens = " ".join(jieba.cut_for_search(keyword))
    with sqlite3.connect("../data/search.db") as conn:
        cursor = conn.execute(
            "SELECT file_path, title, rank FROM search_index WHERE search_index MATCH ? ORDER BY RANK LIMIT 30",
            (tokens,),
        )
        results = [
            {"file_path": row[0], "title": row[1], "rank": row[2]}
            for row in cursor.fetchall()
        ]
    return results


if __name__ == "__main__":
    print(fts("gemini skill"))
