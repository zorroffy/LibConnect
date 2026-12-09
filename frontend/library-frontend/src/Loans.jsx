import { useEffect, useState } from "react";
import { api, getToken, getUser } from "./api";
import Navbar from "./Navbar";

function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function Loans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [bookId, setBookId] = useState("");
  const [dueDate, setDueDate] = useState(getToday());
  const loggedInUser = getUser();
  const isAdmin = loggedInUser && (loggedInUser.role === "admin" || loggedInUser.role === "librarian");

  function load() {
    api("/loans")
      .then(data => setLoans(data))
      .catch(err => alert(err.message));
    api("/books")
      .then(data => setBooks(data))
      .catch(err => alert(err.message));
  }

  useEffect(() => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }
    load();
  }, []);

  async function borrowBook(e) {
    e.preventDefault();
    if (!bookId || !dueDate) {
      alert("Please choose a book and a due date.");
      return;
    }
    try {
      await api("/loans", { method: "POST", body: JSON.stringify({ book: bookId, dueDate }) });
      setBookId("");
      setDueDate(getToday());
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function returnBook(id) {
    try {
      await api(`/loans/${id}`, { method: "PUT", body: JSON.stringify({ status: "returned" }) });
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function removeLoan(id) {
    try {
      await api(`/loans/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="container">
      <Navbar current="/loans" />
      <div className="books-container">
        <h2>{isAdmin ? "All Loans" : "My Loans"}</h2>

        <h3>Borrow a Book</h3>
        <form onSubmit={borrowBook} className="add-book-form">
          <select value={bookId} onChange={e => setBookId(e.target.value)}>
            <option value="">Choose a book</option>
            {books.map(b => (
              <option key={b.id} value={b.id} disabled={b.copiesAvailable < 1}>
                {b.title} ({b.copiesAvailable} left)
              </option>
            ))}
          </select>
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <button type="submit">Borrow</button>
        </form>

        <div className="book-list">
          {loans.length > 0 ? (
            loans.map(l => (
              <div className="book-card" key={l._id || l.id}>
                <h3>{l.book ? l.book.title : "Deleted book"}</h3>
                {isAdmin && <p>Borrower: {l.user ? l.user.name : "Unknown"}</p>}
                <p>Due: {new Date(l.dueDate).toLocaleDateString()}</p>
                <span className={`badge ${l.status}`}>{l.status}</span>
                {isAdmin && l.status !== "returned" && (
                  <button onClick={() => returnBook(l._id || l.id)}>Mark Returned</button>
                )}
                {isAdmin && (
                  <button className="delete-button" onClick={() => removeLoan(l._id || l.id)}>
                    Delete Loan
                  </button>
                )}
              </div>
            ))
          ) : (
            <p>No loans yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Loans;
