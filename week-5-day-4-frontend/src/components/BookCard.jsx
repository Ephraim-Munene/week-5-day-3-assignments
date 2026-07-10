// ============================================================================
// COMPONENTS/BOOKCARD.JSX (Updated to use DeleteConfirm)
// ============================================================================

import { useState } from 'react';

// IMPORT: Our new separate modal component
import DeleteConfirm from './DeleteConfirm.jsx';

const BookCard = ({ book, onDelete, onRestore }) => {
  
  // State to control whether the modal is visible
  const [showConfirm, setShowConfirm] = useState(false);
  
  // State for delete error messages
  const [deleteError, setDeleteError] = useState('');
  
  // -------------------------------------------------------------------------
  // Called when user clicks the trash icon
  // -------------------------------------------------------------------------
  const handleDeleteClick = () => {
    setShowConfirm(true); // Open the modal
  };
  
  // -------------------------------------------------------------------------
  // Called when user clicks "Cancel" in the modal
  // -------------------------------------------------------------------------
  const handleCancel = () => {
    setShowConfirm(false); // Close the modal, do nothing
  };
  
  // -------------------------------------------------------------------------
  // Called when user clicks "Yes, Delete" in the modal
  // -------------------------------------------------------------------------
  const handleConfirm = async () => {
    setShowConfirm(false); // Close the modal immediately
    
    // Save the book in case we need to restore it
    const bookToRestore = book;
    
    // OPTIMISTIC UI: Remove from screen immediately
    onDelete(book.id);
    
    setDeleteError('');
    
    try {
      const response = await fetch(`http://localhost:3000/api/books/${book.id}`, {
        method: 'DELETE',
        headers: {
          'x-api-key': 'mctaba-2026-secret-key'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        
        // ROLLBACK: Put the book back
        onRestore(bookToRestore);
        setDeleteError(errorData.error || 'Failed to delete book');
        
        setTimeout(() => setDeleteError(''), 4000);
      }
      
    } catch (err) {
      onRestore(bookToRestore);
      setDeleteError('Network error. Book restored.');
      setTimeout(() => setDeleteError(''), 4000);
    }
  };
  
  // -------------------------------------------------------------------------
  // RENDER
  // -------------------------------------------------------------------------
  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <p className="author">by {book.author}</p>
      <p className="meta">ISBN: {book.isbn}</p>
      <p className="meta">Genre: {book.genre}</p>
      
      <span className={`badge ${book.available ? 'available' : 'borrowed'}`}>
        {book.available ? 'Available' : `Borrowed by ${book.borrowedBy}`}
      </span>
      
      {deleteError && (
        <p className="delete-error">{deleteError}</p>
      )}
      
      <button className="delete-btn" onClick={handleDeleteClick}>
        🗑️ Delete
      </button>
      
      {/* THE MODAL COMPONENT — rendered here but controlled by 'showConfirm' */}
      <DeleteConfirm 
        book={book}
        isOpen={showConfirm}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
      
    </div>
  );
};

export default BookCard;