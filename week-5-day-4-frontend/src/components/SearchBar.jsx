// ============================================================================
// COMPONENTS/SEARCHBAR.JSX
// ============================================================================
// This component has a search input that filters books by calling the API.
// "Debouncing" means we wait until the user STOPS typing before making the call.
// Without debouncing, we'd spam the API with a request on EVERY keystroke!
// ============================================================================

import { useState, useEffect } from 'react';

// 'onSearchResults' = function from parent to update the book list
// 'allBooks' = the complete list (used to reset when search is cleared)
const SearchBar = ({ onSearchResults, allBooks }) => {
  
  // The current text in the search box
  const [query, setQuery] = useState('');
  
  // Loading state for search
  const [searching, setSearching] = useState(false);
  
  // -------------------------------------------------------------------------
  // useEffect with debounce logic
  // -------------------------------------------------------------------------
  // This runs EVERY TIME 'query' changes (every keystroke)
  useEffect(() => {
    
    // If the search box is empty, show all books
    if (query.trim() === '') {
      onSearchResults(allBooks);
      return; // Exit early — no need to call the API
    }
    
    // Set loading state
    setSearching(true);
    
    // 'setTimeout' schedules code to run in the future
    // We wait 300ms — if the user types again within 300ms, we cancel this
    const timeoutId = setTimeout(() => {
      
      // Make the API call
      fetch(`http://localhost:3000/api/books?search=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          // If search returns nothing, data.data will be an empty array
          onSearchResults(data.data);
          setSearching(false);
        })
        .catch(err => {
          console.error('Search failed:', err);
          setSearching(false);
        });
        
    }, 300); // 300 milliseconds = 0.3 seconds
    
    // CLEANUP FUNCTION: This runs BEFORE the next useEffect runs
    // If the user types another key within 300ms, this cancels the previous timer
    // This is the KEY to debouncing — we only keep the LAST timer
    return () => {
      clearTimeout(timeoutId);
    };
    
  }, [query]); // Run whenever 'query' changes
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search by title or author..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="search-input"
      />
      
      {/* Show a small indicator while searching */}
      {searching && <span className="searching-indicator">Searching...</span>}
      
      {/* Show "No books found" if search returned empty */}
      {/* This is handled by the parent (App) showing the empty message */}
    </div>
  );
};

export default SearchBar;