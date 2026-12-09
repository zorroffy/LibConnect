import { useEffect, useState } from "react";
import { api } from "./api";
import Navbar from "./Navbar";

function HomePage() {
  const [bookList, setBookList] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api("/books/public")
      .then(data => setBookList(data))
      .catch(err => setLoadError(err.message));
  }, []);

  return (
    <div className="container">
      <Navbar current="/" />

      <main className="hero">
        <img className="hero-logo" src="/logo.png" alt="LibConnect Crew logo" />
        <h2>Welcome to LibConnect</h2>
        <p>Discover, borrow and manage your favourite books in one place.</p>
        <button onClick={() => (window.location.href = "/books")}>Explore Books</button>
      </main>

      <section className="home-books">
        <h3>Our Books</h3>
        {loadError && <p>{loadError}</p>}
        <div className="book-list">
          {bookList.length > 0 ? (
            bookList.map(book => (
              <div className="book-card" key={book.id}>
                <h3>{book.title}</h3>
                <p>Author: {book.author}</p>
                <span className="tag">{book.category || "General"}</span>
                <p>Copies available: {book.copiesAvailable}</p>
              </div>
            ))
          ) : (
            !loadError && <p>No books yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
