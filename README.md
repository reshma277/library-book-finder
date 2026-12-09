# Library Book Finder

A full-stack college library catalog built with **FastAPI**, **SQLite**, and **React 18** where students can browse subject shelves, search books, and check floor, rack, and availability status—while library staff can add, check out, return, and remove books.

## Features

- **Subject Dashboard:** Interactive subject tiles showing total and available book counts per category.
- **Multi-Mode Search:** Search by **Title**, **Author**, **Category**, or **Book ID**, with an **Available only** filter.
- **Book Details:** Displays title, author, book ID, floor number, rack number, and live availability status.
- **Role-Separated Access:**
  - **Student Portal (default):** Browse, search, borrow, and return books.
  - **Staff Mode (`X-Staff-Key`):** Protected via FastAPI `Depends(require_staff)` for adding (`POST`) and deleting (`DELETE`) books.
- **SQLite Persistence:** Automatically initializes and seeds `library.db` on first startup so changes persist across restarts.

## Project Structure

```text
library-book-finder/
├── main.py            # FastAPI application, endpoints, and staff access guard
├── database.py        # SQLite connection, schema init, and CRUD helpers
├── books_data.py      # Initial seed catalog of sample college books
├── test_app.py        # Unit tests for search, CRUD, and staff access control
├── requirements.txt   # Python dependencies
├── .gitignore         # Ignores venv/, __pycache__/, and library.db
└── static/
    ├── index.html     # React 18 + Babel entry page
    ├── style.css      # Styling for dashboard, cards, and modals
    └── app.jsx        # React UI components (Student & Staff modes)
```

## Setup & Run

1. Create and activate a virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
2. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Start the FastAPI server:
   ```powershell
   uvicorn main:app --reload
   ```
4. Open in your browser:
   - **Web App:** http://127.0.0.1:8000/
   - **Swagger UI:** http://127.0.0.1:8000/docs

## Staff Access

- Default demo staff PIN: `staff123` (override via the `STAFF_KEY` environment variable).
- Protected API routes require the `X-Staff-Key` request header.

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/books` | Public | List all books |
| `GET` | `/books/search` | Public | Filter by `title`, `author`, `category`, `available_only` |
| `GET` | `/books/by-author` | Public | Search by `author` and optional `available_only` |
| `GET` | `/books/{book_id}` | Public | Fetch one book by ID (`404` if missing) |
| `GET` | `/staff/verify` | Staff | Verify `X-Staff-Key` |
| `POST` | `/books` | Staff | Add a new book |
| `PATCH` | `/books/{book_id}/borrow` | Public | Check out a book to a borrower |
| `PATCH` | `/books/{book_id}/return` | Public | Return a book to the shelf |
| `DELETE` | `/books/{book_id}` | Staff | Delete a book |

## Running Tests

```powershell
python -m unittest test_app.py -v
```
