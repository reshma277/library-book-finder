import tempfile
import unittest
from pathlib import Path
from fastapi import HTTPException

import database
import main


class LibraryBookFinderTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.original_db_path = database.DB_PATH
        database.DB_PATH = Path(self.temp_dir.name) / "test_library.db"
        database.init_db()

    def tearDown(self):
        database.DB_PATH = self.original_db_path
        self.temp_dir.cleanup()

    def test_seeded_books_and_search(self):
        books = main.get_all_books()
        self.assertEqual(len(books), 16)

        title_res = main.search_books(title="python")
        self.assertEqual(len(title_res["books"]), 3)

        author_res = main.search_books_by_author(author="lutz")
        self.assertEqual(len(author_res["books"]), 1)
        self.assertEqual(author_res["books"][0]["title"], "Learning Python")

        empty_res = main.search_books(title="nonexistent-xyz")
        self.assertEqual(empty_res["books"], [])
        self.assertEqual(empty_res["message"], "No matching book found.")

    def test_get_book_by_id_and_404(self):
        book = main.get_book_by_id(101)
        self.assertEqual(book["title"], "Python Crash Course")

        with self.assertRaises(HTTPException) as ctx:
            main.get_book_by_id(9999)
        self.assertEqual(ctx.exception.status_code, 404)

    def test_staff_key_protection(self):
        with self.assertRaises(HTTPException) as missing_ctx:
            main.require_staff(None)
        self.assertEqual(missing_ctx.exception.status_code, 403)

        with self.assertRaises(HTTPException) as wrong_ctx:
            main.require_staff("wrong-pin")
        self.assertEqual(wrong_ctx.exception.status_code, 403)

        main.require_staff(main.STAFF_KEY)

    def test_crud_borrow_return_and_delete(self):
        created = main.add_book(
            main.BookCreate(
                title="FastAPI Testing",
                author="Test Author",
                category="Programming & Software",
                floor=1,
                rack="A9",
            )
        )
        book_id = created["id"]
        self.assertTrue(created["available"])

        borrowed = main.borrow_book(book_id, main.BorrowRequest(borrower_name="Aarav"))
        self.assertFalse(borrowed["available"])
        self.assertEqual(borrowed["borrowed_by"], "Aarav")

        with self.assertRaises(HTTPException) as already_ctx:
            main.borrow_book(book_id, main.BorrowRequest(borrower_name="Meera"))
        self.assertEqual(already_ctx.exception.status_code, 400)

        returned = main.return_book(book_id)
        self.assertTrue(returned["available"])
        self.assertIsNone(returned["borrowed_by"])

        deleted = main.delete_book(book_id)
        self.assertIn(str(book_id), deleted["message"])

        with self.assertRaises(HTTPException) as gone_ctx:
            main.get_book_by_id(book_id)
        self.assertEqual(gone_ctx.exception.status_code, 404)


if __name__ == "__main__":
    unittest.main()
