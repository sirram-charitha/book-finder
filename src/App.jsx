import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('title');
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('favorites');
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  // Save favorites whenever updated
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const searchBooks = async () => {
    if (!query.trim()) {
      setError('Please enter a search term.');
      return;
    }

    setError('');
    setLoading(true);
    let url = 'https://openlibrary.org/search.json?';

    if (filter === 'title') url += `title=${query}`;
    else if (filter === 'author') url += `author=${query}`;
    else if (filter === 'isbn') url += `isbn=${query}`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();

      if (data.docs.length === 0) {
        setError('No results found.');
        setBooks([]);
      } else {
        setBooks(data.docs);
      }
    } catch {
      setError('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (book) => {
    const exists = favorites.find((b) => b.key === book.key);
    if (exists) {
      setFavorites(favorites.filter((b) => b.key !== book.key));
    } else {
      setFavorites([...favorites, book]);
    }
  };

  const displayedBooks = showFavorites ? favorites : books;

  return (
    <div className="app-container">
      <h1 className="app-title">📚 Book Finder for Alex</h1>
      <p className="subtitle">
        Find books by Title, Author, or ISBN — and save your favorites!
      </p>

      <div className="search-box">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="filter-select"
        >
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="isbn">ISBN</option>
        </select>

        <input
          type="text"
          placeholder={`Search by ${filter}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button onClick={searchBooks}>Search</button>
      </div>

      <div className="view-toggle">
        <button
          onClick={() => setShowFavorites(false)}
          className={!showFavorites ? 'active' : ''}
        >
          🔍 Search Results
        </button>
        <button
          onClick={() => setShowFavorites(true)}
          className={showFavorites ? 'active' : ''}
        >
          ❤️ Favorites ({favorites.length})
        </button>
      </div>

      {loading && <p className="loading-message">Loading results...</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="book-list">
        {displayedBooks.length === 0 && !loading && !error && (
          <p className="empty-message">
            {showFavorites
              ? 'No favorites added yet!'
              : 'Search for a book to begin.'}
          </p>
        )}

        {displayedBooks.map((book, index) => {
          const isFav = favorites.some((b) => b.key === book.key);
          return (
            <div className="book-card" key={index}>
              <img
                src={
                  book.cover_i
                    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                    : 'https://via.placeholder.com/128x200?text=No+Cover'
                }
                alt={book.title}
              />
              <h3>{book.title}</h3>
              <p>
                {book.author_name
                  ? book.author_name.join(', ')
                  : 'Unknown Author'}
              </p>
              <p className="year">
                {book.first_publish_year
                  ? `Published: ${book.first_publish_year}`
                  : 'Year Unknown'}
              </p>
              <a
                href={`https://openlibrary.org${book.key}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Details
              </a>
              <button
                className={`fav-btn ${isFav ? 'remove' : 'add'}`}
                onClick={() => toggleFavorite(book)}
              >
                {isFav ? '💔 Remove' : '❤️ Favorite'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;
