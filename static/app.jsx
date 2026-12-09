const { useState, useEffect } = React;

const SUBJECT_THEMES = {
    "Programming & Software": { accent: "#4f46e5", soft: "#eef2ff", icon: "code" },
    "Computer Science & Systems": { accent: "#0d9488", soft: "#ccfbf1", icon: "cpu" },
    Mathematics: { accent: "#d97706", soft: "#fef3c7", icon: "math" },
    "Science & Engineering": { accent: "#7c3aed", soft: "#f3e8ff", icon: "atom" },
};

function SubjectIcon({ type }) {
    if (type === "code") {
        return (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        );
    }
    if (type === "cpu") {
        return (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <rect x="9" y="9" width="6" height="6" />
                <line x1="9" y1="1" x2="9" y2="4" />
                <line x1="15" y1="1" x2="15" y2="4" />
                <line x1="9" y1="20" x2="9" y2="23" />
                <line x1="15" y1="20" x2="15" y2="23" />
                <line x1="20" y1="9" x2="23" y2="9" />
                <line x1="20" y1="14" x2="23" y2="14" />
                <line x1="1" y1="9" x2="4" y2="9" />
                <line x1="1" y1="14" x2="4" y2="14" />
            </svg>
        );
    }
    if (type === "math") {
        return (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19L10 5L14 14L20 5" />
                <line x1="3" y1="19" x2="21" y2="19" />
            </svg>
        );
    }
    if (type === "atom") {
        return (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="2" />
                <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)" />
                <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)" />
            </svg>
        );
    }
    return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
    );
}

function groupByCategory(bookList) {
    const groups = {};
    for (const book of bookList) {
        const category = book.category || "General";
        if (!groups[category]) {
            groups[category] = [];
        }
        groups[category].push(book);
    }
    return groups;
}

function SubjectCard({ name, books, onSelect }) {
    const theme = SUBJECT_THEMES[name] || { accent: "#4f46e5", soft: "#eef2ff", icon: "book" };
    const availableCount = books.filter((book) => book.available).length;

    return (
        <button
            type="button"
            className="subject-card"
            style={{ "--accent": theme.accent, "--accent-soft": theme.soft }}
            onClick={() => onSelect(name)}
        >
            <div className="subject-icon">
                <SubjectIcon type={theme.icon} />
            </div>

            <div className="subject-body">
                <h2>{name}</h2>
                <p className="subject-counts">
                    {books.length} book{books.length === 1 ? "" : "s"} &middot; {availableCount} available
                </p>
            </div>

            <div className="subject-footer">
                <span>Explore shelf</span>
                <span>&rarr;</span>
            </div>
        </button>
    );
}

function BookCard({ book, isStaff, onBorrow, onReturn, onDelete }) {
    const [showBorrowInput, setShowBorrowInput] = useState(false);
    const [borrowerName, setBorrowerName] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);

    async function submitBorrow(event) {
        event.preventDefault();
        if (!borrowerName.trim()) {
            return;
        }
        const ok = await onBorrow(book.id, borrowerName.trim());
        if (ok) {
            setShowBorrowInput(false);
            setBorrowerName("");
        }
    }

    return (
        <article className="book-card">
            <div>
                <div className="book-top">
                    <span className="book-category-tag">{book.category || "General"}</span>
                    <span className="book-id">ID #{book.id}</span>
                </div>
                <h3 className="book-title">{book.title}</h3>
                <p className="book-author">by {book.author}</p>
            </div>

            <div className="location-box">
                <div className="location-item">
                    <span>Floor</span>
                    <strong>Floor {book.floor}</strong>
                </div>
                <div className="location-item">
                    <span>Rack</span>
                    <strong>Rack {book.rack}</strong>
                </div>
            </div>

            {!book.available && book.borrowed_by && (
                <p className="borrower-note">Checked out to: <strong>{book.borrowed_by}</strong></p>
            )}

            <div className="book-footer">
                <span className={`status-badge ${book.available ? "available" : "unavailable"}`}>
                    <span className="status-dot" />
                    {book.available ? "Available on Shelf" : "Checked Out"}
                </span>

                <div className="card-actions">
                    {!isStaff && (book.available ? (
                        <button
                            type="button"
                            className="btn-sm btn-borrow"
                            onClick={() => setShowBorrowInput(!showBorrowInput)}
                        >
                            {showBorrowInput ? "Cancel" : "Borrow"}
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="btn-sm btn-return"
                            onClick={() => onReturn(book.id)}
                        >
                            Return
                        </button>
                    ))}

                    {isStaff && (
                        confirmDelete ? (
                            <button
                                type="button"
                                className="btn-sm btn-delete"
                                onClick={() => onDelete(book.id)}
                            >
                                Confirm?
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn-sm btn-delete"
                                onClick={() => setConfirmDelete(true)}
                            >
                                Delete
                            </button>
                        )
                    )}
                </div>
            </div>

            {!isStaff && showBorrowInput && (
                <form className="inline-borrow-form" onSubmit={submitBorrow}>
                    <input
                        className="inline-borrow-input"
                        type="text"
                        placeholder="Student name..."
                        value={borrowerName}
                        onChange={(e) => setBorrowerName(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" className="btn-sm btn-borrow">
                        Confirm
                    </button>
                </form>
            )}
        </article>
    );
}

function AddBookModal({ categories, onClose, onCreate }) {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [category, setCategory] = useState(categories[0] || "Programming & Software");
    const [floor, setFloor] = useState("1");
    const [rack, setRack] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        const created = await onCreate({
            title,
            author,
            category,
            floor: Number(floor),
            rack,
            available: true,
        });
        if (created) {
            onClose();
        }
    }

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Book (Staff)</h2>
                    <button type="button" className="btn-sm btn-secondary" onClick={onClose}>
                        Close
                    </button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label>Book Title</label>
                        <input
                            className="form-input"
                            type="text"
                            required
                            placeholder="e.g. FastAPI for Beginners"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label>Author</label>
                        <input
                            className="form-input"
                            type="text"
                            required
                            placeholder="e.g. Alex Rivera"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <label>Subject / Category</label>
                        <input
                            className="form-input"
                            list="category-options"
                            required
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        />
                        <datalist id="category-options">
                            {categories.map((cat) => (
                                <option key={cat} value={cat} />
                            ))}
                        </datalist>
                    </div>

                    <div className="form-row-2">
                        <div className="form-field">
                            <label>Floor Number</label>
                            <input
                                className="form-input"
                                type="number"
                                min="1"
                                required
                                value={floor}
                                onChange={(e) => setFloor(e.target.value)}
                            />
                        </div>

                        <div className="form-field">
                            <label>Rack Number</label>
                            <input
                                className="form-input"
                                type="text"
                                required
                                placeholder="e.g. A5"
                                value={rack}
                                onChange={(e) => setRack(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Save Book
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function StaffLoginModal({ onClose, onLogin }) {
    const [pin, setPin] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        const result = await onLogin(pin.trim());
        setSubmitting(false);

        if (result.ok) {
            onClose();
        } else {
            setError(result.error);
        }
    }

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Library Staff Login</h2>
                    <button type="button" className="btn-sm btn-secondary" onClick={onClose}>
                        Close
                    </button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <p className="modal-hint">
                        Only library staff can add new books or delete books from the catalog.
                        (Demo Staff PIN: <strong>staff123</strong>)
                    </p>

                    <div className="form-field">
                        <label>Staff PIN</label>
                        <input
                            className="form-input"
                            type="password"
                            required
                            placeholder="Enter staff PIN..."
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {error && <p className="modal-error">{error}</p>}

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            {submitting ? "Checking..." : "Unlock Staff Mode"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function App() {
    const [allBooks, setAllBooks] = useState([]);
    const [displayedBooks, setDisplayedBooks] = useState([]);
    const [viewMode, setViewMode] = useState("subjects");
    const [statusMessage, setStatusMessage] = useState("Browse by subject");
    const [searchType, setSearchType] = useState("title");
    const [query, setQuery] = useState("");
    const [availableOnly, setAvailableOnly] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showStaffModal, setShowStaffModal] = useState(false);
    const [staffKey, setStaffKey] = useState("");
    const [toast, setToast] = useState(null);

    const isStaff = Boolean(staffKey);

    function showToast(text, type = "success") {
        setToast({ text, type });
    }

    async function fetchAllBooks() {
        const response = await fetch("/books");
        const books = await response.json();
        setAllBooks(books);
        return books;
    }

    async function loadDashboard() {
        setLoading(true);
        await fetchAllBooks();
        setViewMode("subjects");
        setStatusMessage("Browse by subject (click any tile to open its books)");
        setLoading(false);
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    function syncBookUpdate(updatedBook) {
        setAllBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
        setDisplayedBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
    }

    async function handleStaffLogin(pin) {
        const response = await fetch("/staff/verify", {
            headers: { "X-Staff-Key": pin },
        });
        if (!response.ok) {
            return { ok: false, error: "Invalid Staff PIN. Try again." };
        }
        setStaffKey(pin);
        showToast("Staff Mode enabled — you can now add and delete books.");
        return { ok: true };
    }

    function handleStaffLogout() {
        setStaffKey("");
        setShowAddModal(false);
        showToast("Switched back to Student View.");
    }

    async function handleCreateBook(payload) {
        const response = await fetch("/books", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Staff-Key": staffKey,
            },
            body: JSON.stringify(payload),
        });
        const data = await response.json();

        if (!response.ok) {
            showToast(data.detail || "Could not add book.", "error");
            return false;
        }

        setAllBooks((prev) => [...prev, data]);
        if (viewMode === "books") {
            setDisplayedBooks((prev) => [...prev, data]);
        }
        showToast(`Added "${data.title}" (ID #${data.id}) to SQLite!`);
        return true;
    }

    async function handleBorrow(bookId, borrowerName) {
        const response = await fetch(`/books/${bookId}/borrow`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ borrower_name: borrowerName }),
        });
        const data = await response.json();

        if (!response.ok) {
            showToast(data.detail || "Could not borrow book.", "error");
            return false;
        }

        syncBookUpdate(data);
        showToast(`"${data.title}" checked out to ${data.borrowed_by}.`);
        return true;
    }

    async function handleReturn(bookId) {
        const response = await fetch(`/books/${bookId}/return`, {
            method: "PATCH",
        });
        const data = await response.json();

        if (!response.ok) {
            showToast(data.detail || "Could not return book.", "error");
            return;
        }

        syncBookUpdate(data);
        showToast(`"${data.title}" returned to Floor ${data.floor}, Rack ${data.rack}.`);
    }

    async function handleDelete(bookId) {
        const response = await fetch(`/books/${bookId}`, {
            method: "DELETE",
            headers: { "X-Staff-Key": staffKey },
        });
        const data = await response.json();

        if (!response.ok) {
            showToast(data.detail || "Could not delete book.", "error");
            return;
        }

        setAllBooks((prev) => prev.filter((b) => b.id !== bookId));
        setDisplayedBooks((prev) => prev.filter((b) => b.id !== bookId));
        showToast(data.message);
    }

    async function openSubject(subjectName) {
        setLoading(true);
        let endpoint = `/books/search?category=${encodeURIComponent(subjectName)}`;
        if (availableOnly) {
            endpoint += "&available_only=true";
        }
        const response = await fetch(endpoint);
        const data = await response.json();
        setDisplayedBooks(data.books);
        setViewMode("books");
        setStatusMessage(`${subjectName} — ${data.message}`);
        setLoading(false);
    }

    async function handleShowAll() {
        setLoading(true);
        const books = await fetchAllBooks();
        const filtered = availableOnly ? books.filter((b) => b.available) : books;
        setDisplayedBooks(filtered);
        setViewMode("books");
        setStatusMessage(`Showing ${filtered.length} book(s) across all subjects`);
        setLoading(false);
    }

    async function handleSearch(event) {
        event.preventDefault();
        const trimmed = query.trim();

        if (!trimmed) {
            setDisplayedBooks([]);
            setViewMode("books");
            setStatusMessage("Please enter a book title, author, category, or ID to search.");
            return;
        }

        setLoading(true);

        if (searchType === "id") {
            if (!/^\d+$/.test(trimmed)) {
                setDisplayedBooks([]);
                setViewMode("books");
                setStatusMessage("Please enter a numeric Book ID (for example: 101).");
                setLoading(false);
                return;
            }

            const response = await fetch(`/books/${encodeURIComponent(trimmed)}`);
            const data = await response.json();

            if (!response.ok) {
                setDisplayedBooks([]);
                setViewMode("books");
                setStatusMessage(data.detail || "No matching book found.");
                setLoading(false);
                return;
            }

            setDisplayedBooks([data]);
            setViewMode("books");
            setStatusMessage("Found 1 matching book.");
            setLoading(false);
            return;
        }

        let endpoint;
        if (searchType === "title") {
            endpoint = `/books/search?title=${encodeURIComponent(trimmed)}`;
        } else if (searchType === "author") {
            endpoint = `/books/by-author?author=${encodeURIComponent(trimmed)}`;
        } else {
            endpoint = `/books/search?category=${encodeURIComponent(trimmed)}`;
        }

        if (availableOnly) {
            endpoint += "&available_only=true";
        }

        const response = await fetch(endpoint);
        const data = await response.json();
        setDisplayedBooks(data.books);
        setViewMode("books");
        setStatusMessage(data.message);
        setLoading(false);
    }

    function returnToSubjects() {
        setQuery("");
        setViewMode("subjects");
        setStatusMessage("Browse by subject (click any tile to open its books)");
    }

    const totalAvailable = allBooks.filter((b) => b.available).length;
    const totalCheckedOut = allBooks.length - totalAvailable;
    const subjectGroups = groupByCategory(allBooks);
    const resultGroups = groupByCategory(displayedBooks);

    return (
        <div className="app-shell">
            <header className="hero">
                <div className="hero-inner">
                    <div>
                        <span className="hero-kicker">
                            {isStaff ? "Staff Desk Mode" : "Student Portal"}
                        </span>
                        <h1>Library Book Finder</h1>
                        <p>
                            {isStaff
                                ? "Staff access unlocked: add new books or delete catalog entries."
                                : "Browse subject shelves, locate floor & rack numbers, and borrow or return books."}
                        </p>
                    </div>

                    <div className="hero-right">
                        {isStaff ? (
                            <button
                                type="button"
                                className="staff-pill active"
                                onClick={handleStaffLogout}
                            >
                                Staff Mode Active &middot; Logout
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="staff-pill"
                                onClick={() => setShowStaffModal(true)}
                            >
                                Staff Login
                            </button>
                        )}

                        <div className="stats-row">
                            <div className="stat-pill">
                                <strong>{allBooks.length}</strong>
                                <span>Total Books</span>
                            </div>
                            <div className="stat-pill">
                                <strong>{Object.keys(subjectGroups).length}</strong>
                                <span>Subjects</span>
                            </div>
                            <div className="stat-pill">
                                <strong>{totalAvailable}</strong>
                                <span>Available</span>
                            </div>
                            <div className="stat-pill">
                                <strong>{totalCheckedOut}</strong>
                                <span>Checked Out</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="main-content">
                <form className="search-panel" onSubmit={handleSearch}>
                    <select
                        className="search-select"
                        value={searchType}
                        onChange={(e) => setSearchType(e.target.value)}
                        aria-label="Search type"
                    >
                        <option value="title">Search by Title</option>
                        <option value="author">Search by Author</option>
                        <option value="category">Search by Category</option>
                        <option value="id">Search by Book ID</option>
                    </select>

                    <input
                        className="search-input"
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Type a book title, author, category, or ID (e.g. 101)..."
                    />

                    <label className={`toggle-pill ${availableOnly ? "active" : ""}`}>
                        <input
                            type="checkbox"
                            checked={availableOnly}
                            onChange={(e) => setAvailableOnly(e.target.checked)}
                        />
                        Available only
                    </label>

                    <button type="submit" className="btn btn-primary">
                        Search
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleShowAll}>
                        Show All
                    </button>
                    {isStaff && (
                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={() => setShowAddModal(true)}
                        >
                            + Add Book
                        </button>
                    )}
                </form>

                {toast && (
                    <div className={`toast ${toast.type}`}>
                        <span>{toast.text}</span>
                        <button type="button" className="toast-close" onClick={() => setToast(null)}>
                            &times;
                        </button>
                    </div>
                )}

                <div className="toolbar">
                    <div className="toolbar-left">
                        {viewMode === "books" && (
                            <button type="button" className="back-btn" onClick={returnToSubjects}>
                                &larr; Back to Subjects
                            </button>
                        )}
                        <p className="status-text">{statusMessage}</p>
                    </div>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <h3>Loading library catalog...</h3>
                    </div>
                ) : viewMode === "subjects" ? (
                    <section className="subjects-grid">
                        {Object.entries(subjectGroups).map(([subjectName, books]) => (
                            <SubjectCard
                                key={subjectName}
                                name={subjectName}
                                books={books}
                                onSelect={openSubject}
                            />
                        ))}
                    </section>
                ) : displayedBooks.length === 0 ? (
                    <div className="empty-state">
                        <h3>No Matching Books Found</h3>
                        <p>{statusMessage}</p>
                        <button type="button" className="btn btn-primary" onClick={returnToSubjects}>
                            Browse All Subjects
                        </button>
                    </div>
                ) : (
                    <section className="category-groups">
                        {Object.entries(resultGroups).map(([category, books]) => (
                            <div key={category}>
                                <h2 className="category-group-title">
                                    <span>{category}</span>
                                    <span className="category-pill">{books.length}</span>
                                </h2>
                                <div className="books-grid">
                                    {books.map((book) => (
                                        <BookCard
                                            key={book.id}
                                            book={book}
                                            isStaff={isStaff}
                                            onBorrow={handleBorrow}
                                            onReturn={handleReturn}
                                            onDelete={handleDelete}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </section>
                )}
            </main>

            {isStaff && showAddModal && (
                <AddBookModal
                    categories={Object.keys(subjectGroups)}
                    onClose={() => setShowAddModal(false)}
                    onCreate={handleCreateBook}
                />
            )}

            {showStaffModal && (
                <StaffLoginModal
                    onClose={() => setShowStaffModal(false)}
                    onLogin={handleStaffLogin}
                />
            )}
        </div>
    );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
