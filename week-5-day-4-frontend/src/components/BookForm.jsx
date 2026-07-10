// ============================================================================
// COMPONENTS/BOOKFORM.JSX
// ============================================================================
// This component handles the form for adding a new book.
// It manages its own form state, sends POST to the API, and tells
// the parent (App) when a new book is successfully created.
// ============================================================================

import { useState } from 'react';

// 'onAddBook' is a function passed from App.jsx that adds the book to the list
const BookForm = ({ onAddBook }) => {
  
  // -------------------------------------------------------------------------
  // FORM STATE: One state object holding all form fields
  // -------------------------------------------------------------------------
  // Instead of separate useState for each field, we use one object
  // This is cleaner when you have many related fields
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: 'fiction' // Default selection
  });
  
  // Error message from the API (e.g., "Title is required")
  const [formError, setFormError] = useState('');
  
  // Loading state while submitting
  const [submitting, setSubmitting] = useState(false);
  
  // -------------------------------------------------------------------------
  // FUNCTION: Handle input changes
  // -------------------------------------------------------------------------
  // This runs EVERY TIME the user types in ANY input field
  const handleChange = (e) => {
    // 'e' is the event object that the browser creates
    // 'e.target' is the HTML element that triggered the event
    // 'e.target.name' is the input's 'name' attribute (title, author, etc.)
    // 'e.target.value' is what the user just typed
    const { name, value } = e.target;
    
    // Update the form state
    // '...formData' copies all existing values
    // '[name]: value' updates ONLY the field that changed
    // We use [name] in brackets because 'name' is a variable, not a literal key
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error when user starts typing again
    if (formError) setFormError('');
  };
  
  // -------------------------------------------------------------------------
  // FUNCTION: Handle form submission
  // -------------------------------------------------------------------------
  const handleSubmit = async (e) => {
    // 'preventDefault()' stops the browser from reloading the page
    // HTML forms normally submit to a server and reload — we don't want that
    e.preventDefault();
    
    setSubmitting(true);
    setFormError('');
    
    try {
      // 'await' pauses here until the fetch completes
      // 'async/await' is cleaner than .then() chains
      const response = await fetch('http://localhost:3000/api/books', {
        method: 'POST', // POST = create new resource
        headers: {
          'Content-Type': 'application/json', // Tell API we're sending JSON
          'x-api-key': 'mctaba-2026-secret-key' // Auth from Day 2
        },
        // 'JSON.stringify()' converts our JS object into a JSON string
        // The API expects raw JSON text, not a JS object
        body: JSON.stringify(formData)
      });
      
      // Parse the response JSON
      const result = await response.json();
      
      // 'response.ok' is true if status is 200-299 (success range)
      if (response.ok) {
        // SUCCESS! Tell the parent to add this book to the list
        onAddBook(result.data);
        
        // Clear the form
        setFormData({
          title: '',
          author: '',
          isbn: '',
          genre: 'fiction'
        });
      } else {
        // FAILURE! Show the API's error message
        // 'result.error' comes from our API's validation middleware
        setFormError(result.error || 'Failed to add book');
      }
      
    } catch (err) {
      // Network error (server not running, no internet)
      setFormError('Cannot connect to server. Is it running?');
    }
    
    setSubmitting(false);
  };
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  return (
    <section className="book-form-section">
      <h2>Add New Book</h2>
      
      {/* The form element */}
      <form onSubmit={handleSubmit} className="book-form">
        
        {/* Title Input */}
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            type="text"
            id="title"
            name="title" // This matches the key in formData
            value={formData.title} // Controlled input — React controls the value
            onChange={handleChange} // Runs on every keystroke
            placeholder="Enter book title"
            required // HTML5 validation (browser won't submit if empty)
          />
        </div>
        
        {/* Author Input */}
        <div className="form-group">
          <label htmlFor="author">Author</label>
          <input
            type="text"
            id="author"
            name="author"
            value={formData.author}
            onChange={handleChange}
            placeholder="Enter author name"
            required
          />
        </div>
        
        {/* ISBN Input */}
        <div className="form-group">
          <label htmlFor="isbn">ISBN</label>
          <input
            type="text"
            id="isbn"
            name="isbn"
            value={formData.isbn}
            onChange={handleChange}
            placeholder="e.g., 978-0-14-018650-2"
            required
          />
        </div>
        
        {/* Genre Dropdown */}
        <div className="form-group">
          <label htmlFor="genre">Genre</label>
          {/* 'select' creates a dropdown menu */}
          <select
            id="genre"
            name="genre"
            value={formData.genre}
            onChange={handleChange}
          >
            <option value="fiction">Fiction</option>
            <option value="technology">Technology</option>
            <option value="business">Business</option>
            <option value="autobiography">Autobiography</option>
          </select>
        </div>
        
        {/* Error Message (in red) */}
        {formError && (
          <p className="form-error">{formError}</p>
        )}
        
        {/* Submit Button */}
        <button 
          type="submit" 
          className="submit-btn"
          disabled={submitting} // Disable while submitting to prevent double-clicks
        >
          {submitting ? 'Adding...' : 'Add Book'}
        </button>
        
      </form>
    </section>
  );
};

export default BookForm;