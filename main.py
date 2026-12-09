import os
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from database import (
    db_create_book,
    db_delete_book,
    db_get_book_by_id,
    db_get_books,
    db_update_borrow_status,
    init_db,
)

app = FastAPI(title="Library Book Finder")

STAFF_KEY = os.getenv("STAFF_KEY", "staff123")


def require_staff(x_staff_key: str | None = Header(default=None)):
    if x_staff_key != STAFF_KEY:
        raise HTTPException(
            status_code=403,
            detail="Staff access required. Provide a valid X-Staff-Key header.",
        )


init_db()
app.mount("/static", StaticFiles(directory="static"), name="static")


class BookCreate(BaseModel):
    title: str
    author: str
    category: str
    floor: int
    rack: str
    available: bool = True


class BorrowRequest(BaseModel):
    borrower_name: str


@app.get("/")
def home():
    return FileResponse("static/index.html", headers={"Cache-Control": "no-store"})


@app.get("/staff/verify", dependencies=[Depends(require_staff)])
def verify_staff():
    return {"status": "ok", "role": "staff"}


@app.get("/books")
def get_all_books():
    return db_get_books()


@app.post("/books", status_code=201, dependencies=[Depends(require_staff)])
def add_book(new_book: BookCreate):
    title = new_book.title.strip()
    author = new_book.author.strip()
    category = new_book.category.strip() or "General"
    rack = new_book.rack.strip()

    if not title or not author or not rack:
        raise HTTPException(
            status_code=400, detail="Title, author, and rack cannot be empty."
        )
    if new_book.floor < 1:
        raise HTTPException(status_code=400, detail="Floor must be 1 or higher.")

    return db_create_book(
        title=title,
        author=author,
        category=category,
        floor=new_book.floor,
        rack=rack,
        available=new_book.available,
    )


@app.get("/books/search")
def search_books(
    title: str | None = None,
    author: str | None = None,
    category: str | None = None,
    available_only: bool = False,
):
    if not title and not author and not category:
        return {
            "message": "Please provide a title, author, or category to search.",
            "books": [],
        }

    matching_books = db_get_books(
        title=title,
        author=author,
        category=category,
        available_only=available_only,
    )

    if len(matching_books) == 0:
        return {"message": "No matching book found.", "books": []}

    return {
        "message": f"Found {len(matching_books)} matching book(s).",
        "books": matching_books,
    }


@app.get("/books/by-author")
def search_books_by_author(author: str, available_only: bool = False):
    return search_books(author=author, available_only=available_only)


@app.get("/books/{book_id}")
def get_book_by_id(book_id: int):
    book = db_get_book_by_id(book_id)
    if book is None:
        raise HTTPException(status_code=404, detail=f"No book found with ID {book_id}.")
    return book


@app.patch("/books/{book_id}/borrow")
def borrow_book(book_id: int, request: BorrowRequest):
    borrower = request.borrower_name.strip()
    if not borrower:
        raise HTTPException(status_code=400, detail="Borrower name cannot be empty.")

    book = db_get_book_by_id(book_id)
    if book is None:
        raise HTTPException(status_code=404, detail=f"No book found with ID {book_id}.")
    if not book["available"]:
        raise HTTPException(
            status_code=400,
            detail=f"Book is already checked out to {book['borrowed_by'] or 'someone else'}.",
        )

    return db_update_borrow_status(book_id, available=False, borrowed_by=borrower)


@app.patch("/books/{book_id}/return")
def return_book(book_id: int):
    book = db_get_book_by_id(book_id)
    if book is None:
        raise HTTPException(status_code=404, detail=f"No book found with ID {book_id}.")
    if book["available"]:
        raise HTTPException(status_code=400, detail="Book is already available on the shelf.")

    return db_update_borrow_status(book_id, available=True, borrowed_by=None)


@app.delete("/books/{book_id}", dependencies=[Depends(require_staff)])
def delete_book(book_id: int):
    deleted = db_delete_book(book_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"No book found with ID {book_id}.")
    return {"message": f"Deleted book ID {book_id}."}
