// ============================================================================
// COMPONENTS/DELETECONFIRM.JSX
// ============================================================================
// This is a reusable "modal" (popup) component that asks the user
// "Are you sure?" before deleting a book.
// It's a "presentational" component — it doesn't do the delete itself,
// it just asks and tells the parent what the user decided.
// ============================================================================

// This component receives 4 PROPS (properties) from its parent:
// - book: the book object being deleted (so we can show the title)
// - isOpen: boolean — whether the dialog should be visible right now
// - onConfirm: function to call when user clicks "Yes, Delete"
// - onCancel: function to call when user clicks "Cancel"
const DeleteConfirm = ({ book, isOpen, onConfirm, onCancel }) => {
  
  // If the dialog is NOT open, render NOTHING (return null)
  // This is a common React pattern — return null to render nothing
  if (!isOpen) return null;
  
  // -------------------------------------------------------------------------
  // RENDER: The confirmation overlay
  // -------------------------------------------------------------------------
  return (
    // 'div' with className 'modal-overlay' covers the whole screen with a dark background
    // The 'onClick' on the overlay lets the user click outside the box to cancel
    <div className="modal-overlay" onClick={onCancel}>
      
      {/* 'e.stopPropagation()' prevents the click from bubbling up to the overlay */}
      {/* So clicking INSIDE the box doesn't close it — only clicking outside does */}
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        
        {/* Warning icon */}
        <div className="modal-icon">⚠️</div>
        
        {/* Title */}
        <h3>Confirm Delete</h3>
        
        {/* Message showing which book */}
        <p>
          Are you sure you want to delete <strong>"{book.title}"</strong> by {book.author}?
        </p>
        
        {/* Warning note */}
        <p className="modal-note">This action cannot be undone.</p>
        
        {/* Button row */}
        <div className="modal-buttons">
          
          {/* Cancel button: calls the onCancel prop from the parent */}
          <button className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          
          {/* Confirm button: calls the onConfirm prop from the parent */}
          <button className="btn-confirm" onClick={onConfirm}>
            Yes, Delete
          </button>
          
        </div>
      </div>
    </div>
  );
};

// Export so other files can import it
export default DeleteConfirm;