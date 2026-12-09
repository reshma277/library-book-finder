import sqlite3
from pathlib import Path
from books_data import books as seed_books

DB_PATH = Path(__file__).parent / "library.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def row_to_book(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "author": row["author"],
        "category": row["category"],
        "floor": row["floor"],
        "rack": row["rack"],
        "available": bool(row["available"]),
        "borrowed_by": row["borrowed_by"],
    }


def init_db() -> None:
    conn = get_connection()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                author TEXT NOT NULL,
                category TEXT NOT NULL,
                floor INTEGER NOT NULL,
                rack TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 1,
                borrowed_by TEXT
            )
            """
        )

        count = conn.execute("SELECT COUNT(*) FROM books").fetchone()[0]
        if count == 0:
            conn.executemany(
                """
                INSERT INTO books (id, title, author, category, floor, rack, available, borrowed_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        book["id"],
                        book["title"],
                        book["author"],
                        book["category"],
                        book["floor"],
                        book["rack"],
                        1 if book["available"] else 0,
                        book.get("borrowed_by"),
                    )
                    for book in seed_books
                ],
            )
        conn.commit()
    finally:
        conn.close()


def db_get_books(
    title: str | None = None,
    author: str | None = None,
    category: str | None = None,
    available_only: bool = False,
) -> list[dict]:
    query = "SELECT * FROM books WHERE 1=1"
    params: list = []

    if title:
        query += " AND LOWER(title) LIKE ?"
        params.append(f"%{title.strip().lower()}%")
    if author:
        query += " AND LOWER(author) LIKE ?"
        params.append(f"%{author.strip().lower()}%")
    if category:
        query += " AND LOWER(category) LIKE ?"
        params.append(f"%{category.strip().lower()}%")
    if available_only:
        query += " AND available = 1"

    query += " ORDER BY id ASC"

    conn = get_connection()
    try:
        rows = conn.execute(query, params).fetchall()
        return [row_to_book(row) for row in rows]
    finally:
        conn.close()


def db_get_book_by_id(book_id: int) -> dict | None:
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
        return row_to_book(row) if row else None
    finally:
        conn.close()


def db_create_book(
    title: str,
    author: str,
    category: str,
    floor: int,
    rack: str,
    available: bool = True,
) -> dict:
    conn = get_connection()
    try:
        cursor = conn.execute(
            """
            INSERT INTO books (title, author, category, floor, rack, available, borrowed_by)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (title, author, category, floor, rack, 1 if available else 0, None),
        )
        conn.commit()
        new_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM books WHERE id = ?", (new_id,)).fetchone()
        return row_to_book(row)
    finally:
        conn.close()


def db_update_borrow_status(
    book_id: int, available: bool, borrowed_by: str | None
) -> dict | None:
    conn = get_connection()
    try:
        conn.execute(
            "UPDATE books SET available = ?, borrowed_by = ? WHERE id = ?",
            (1 if available else 0, borrowed_by, book_id),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
        return row_to_book(row) if row else None
    finally:
        conn.close()


def db_delete_book(book_id: int) -> bool:
    conn = get_connection()
    try:
        cursor = conn.execute("DELETE FROM books WHERE id = ?", (book_id,))
        conn.commit()
        return cursor.rowcount > 0
    finally:
        conn.close()
