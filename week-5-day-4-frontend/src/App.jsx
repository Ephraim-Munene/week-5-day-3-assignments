// ============================================================================
// APP.JSX — The Main Component
// ============================================================================
// This is the "brain" of our app. It:
// 1. Fetches books from the API when the page loads
// 2. Holds all book data in state
// 3. Passes data and functions down to child components
// ============================================================================

// IMPORT: React hooks and our child components
// 'useState' lets us create variables that, when changed, re-render the UI
// 'useEffect' lets us run code when the component mounts (loads) or updates
import { useState, useEffect } from 'react';

// Import our child components (we'll create these files next)
import BookCard from './components/BookCard.jsx';
import BookForm from './components/BookForm.jsx';
import SearchBar from './components/SearchBar.jsx';

// The API URL — we store it in a variable so we don't repeat it everywhere
// In a real app, this might come from environment variables
const API_URL = 'http://localhost:3000/api/books';

// ==========================================================================
// MAIN COMPONENT FUNCTION
// ==========================================================================
function App() {
  
  // -------------------------------------------------------------------------
  // STATE: Variables that, when changed, cause React to re-render the page
  // -------------------------------------------------------------------------
  
  // 'books' = the array of book objects from the API
  // 'setBooks' = the function to update that array
  // useState([]) means the initial value is an empty array
  const [books, setBooks] = useState([]);
  
  // 'loading' = true while we're fetching data from the API
  // We start with 'true' because we fetch immediately when the page loads
  const [loading, setLoading] = useState(true);
  
  // 'error' = stores any error message if the API fails
  // null means "no error yet"
  const [error, setError] = useState(null);
  
  // 'successMessage' = temporary green message after adding a book
  const [successMessage, setSuccessMessage] = useState('');
  
  // -------------------------------------------------------------------------
  // useEffect: Run code when the component MOUNTS (first appears on screen)
  // -------------------------------------------------------------------------
  // The empty array [] means "only run once when the page first loads"
  // If we put [books] inside, it would run every time books changes
  useEffect(() => {
    
    // 'fetch' is a built-in browser function that makes HTTP requests
    // It returns a "Promise" — a value that will exist in the future
    fetch(API_URL)
      // '.then()' runs when the response ARRIVES
      // 'res' (response) is the raw HTTP response object
      .then(res => {
        // '.json()' reads the response BODY and converts it from JSON text
        // to a JavaScript object. It ALSO returns a Promise!
        return res.json();
      })
      // This '.then()' runs after the JSON is parsed
      .then(data => {
        // 'data' is the parsed object: { success: true, count: 8, data: [...] }
        // We want the actual books array: data.data
        setBooks(data.data);
        
        // Turn off loading spinner
        setLoading(false);
      })
      // '.catch()' runs if ANY step above fails (network error, server down, etc.)
      .catch(err => {
        // 'err.message' is a human-readable description of what went wrong
        setError('Failed to fetch books. Is the server running?');
        setLoading(false);
      });
      
  }, []); // <-- Empty dependency array = run once on mount
  
  // -------------------------------------------------------------------------
  // FUNCTION: Add a new book to the list (without re-fetching)
  // -------------------------------------------------------------------------
  // We pass this function down to BookForm so it can call it after a successful POST
  const handleAddBook = (newBook) => {
    // '...books' = spread operator. It copies all existing books
    // Then we add 'newBook' to the end
    // We NEVER modify 'books' directly — we always create a new array!
    setBooks([...books, newBook]);
    
    // Show a success message
    setSuccessMessage('Book added successfully!');
    
    // Hide the message after 3 seconds (3000 milliseconds)
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };
  
  // -------------------------------------------------------------------------
  // FUNCTION: Remove a book from the list (optimistic delete)
  // -------------------------------------------------------------------------
  const handleDeleteBook = (id) => {
    // 'filter()' creates a new array with all books EXCEPT the one with this id
    setBooks(books.filter(book => book.id !== id));
  };
  
  // -------------------------------------------------------------------------
  // FUNCTION: Restore a book if delete failed (rollback)
  // -------------------------------------------------------------------------
  const handleRestoreBook = (book) => {
    // Add the book back to the list
    setBooks([...books, book]);
  };
  
  // -------------------------------------------------------------------------
  // FUNCTION: Update books from search results
  // -------------------------------------------------------------------------
  const handleSearchResults = (searchResults) => {
    setBooks(searchResults);
  };
  
  // -------------------------------------------------------------------------
  // RENDER: What appears on the screen
  // -------------------------------------------------------------------------
  return (
    // 'className' is React's version of HTML 'class' (class is a JS keyword)
    <div className="app">
      
      {/* Header */}
      <header className="app-header">
        <h1>📚 Nairobi Library</h1>
        <p>Manage your book collection</p>
      </header>
      
      {/* Success message banner — only shows if successMessage is not empty */}
      {/* '&&' is a conditional: if left side is true/truthy, render the right side */}
      {successMessage && (
        <div className="success-banner">
          {successMessage}
        </div>
      )}
      
      {/* Error banner — only shows if error is not null */}
      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}
      
      {/* Search Bar Component */}
      {/* We pass 'onSearchResults' as a PROP — a way for the child to talk to the parent */}
      <SearchBar onSearchResults={handleSearchResults} allBooks={books} />
      
      {/* Book Form Component */}
      {/* We pass 'onAddBook' so the form can tell us when a new book is created */}
      <BookForm onAddBook={handleAddBook} />
      
      {/* Main Content */}
      <main className="book-grid">
        
        {/* LOADING STATE: Show spinner while fetching */}
        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading books...</p>
          </div>
        )}
        
        {/* EMPTY STATE: No books found */}
        {/* '!loading' means "not loading" AND 'books.length === 0' means no books */}
        {!loading && books.length === 0 && (
          <p className="empty-message">No books found.</p>
        )}
        
        {/* BOOK LIST: Map through books and render a BookCard for each */}
        {/* '!loading' means we're done loading */}
        {!loading && books.map(book => (
          // 'key' is REQUIRED by React when rendering lists
          // It helps React track which items changed/moved
          // We use the book's unique id as the key
          <BookCard 
            key={book.id} 
            book={book} 
            onDelete={handleDeleteBook}
            onRestore={handleRestoreBook}
          />
        ))}
        
      </main>
    </div>
  );
}

// Export the component so other files can use it
export default App;