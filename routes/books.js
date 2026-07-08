// ============================================================================
// ROUTES/BOOKS.JS
// ============================================================================
// This file handles EVERYTHING related to books.
// Instead of 'app.get()', we use 'router.get()' — same idea, but portable.
// We'll "mount" this router in server.js at /api/books
// ============================================================================

// IMPORT: Bring in Express's Router feature
// 'Router' (capital R) is a function that creates a mini Express app
// just for handling routes. Think of it as a "sub-app."
import { Router } from 'express';

// IMPORT: Bring in our validation middleware from the validate.js file
// '../' means "go up one folder, then into middleware"
import { validateBook } from '../middleware/validate.js';

// CREATE THE ROUTER: This is our mini-app for book routes
const router = Router();

// ==========================================================================
// DATA: Our in-memory "library database"
// ==========================================================================
let books = [
  { id: 1, title: "Weep Not, Child", author: "Ngugi wa Thiong'o", isbn: "978-0-14-018650-2", genre: "fiction", available: true, borrowedBy: null },
  { id: 2, title: "The River Between", author: "Ngugi wa Thiong'o", isbn: "978-0-14-018651-9", genre: "fiction", available: false, borrowedBy: "Amina Wanjiku" },
  { id: 3, title: "Born a Crime", author: "Trevor Noah", isbn: "978-0-399-59043-2", genre: "autobiography", available: true, borrowedBy: null },
  { id: 4, title: "Americanah", author: "Chimamanda Ngozi Adichie", isbn: "978-0-307-45592-8", genre: "fiction", available: true, borrowedBy: null },
  { id: 5, title: "The Lean Startup", author: "Eric Ries", isbn: "978-0-307-88789-4", genre: "business", available: false, borrowedBy: "Brian Ochieng" },
  { id: 6, title: "Clean Code", author: "Robert C. Martin", isbn: "978-0-13-235088-4", genre: "technology", available: true, borrowedBy: null },
  { id: 7, title: "Dust", author: "Yvonne Adhiambo Owuor", isbn: "978-1-78470-045-2", genre: "fiction", available: true, borrowedBy: null },
  { id: 8, title: "Half of a Yellow Sun", author: "Chimamanda Ngozi Adichie", isbn: "978-1-4000-9520-3", genre: "fiction", available: true, borrowedBy: null }
];

// ==========================================================================
// TASK 1: GET /api/books — Read all books with filtering, search, pagination
// ==========================================================================
// Notice we use '/' not '/api/books' because server.js will mount this
// router at '/api/books', so '/' here becomes '/api/books' automatically
router.get('/', (req, res) => {
  
  // Start with ALL books. We use the spread operator '...' to make a COPY
  // so we don't accidentally modify the original 'books' array while filtering
  let result = [...books];
  
  // DESTRUCTURING: Pull query parameters out of req.query
  // req.query contains everything after the '?' in the URL
  // Example: /api/books?genre=fiction&available=true
  //          req.query = { genre: "fiction", available: "true" }
  const { genre, available, search, page, limit, sort, order } = req.query;
  
  // -------------------------------------------------------------------------
  // FILTER 1: By genre
  // -------------------------------------------------------------------------
  // If 'genre' was provided in the URL...
  if (genre) {
    // 'filter()' keeps only books where the callback returns true
    // We compare in lowercase so "Fiction", "fiction", and "FICTION" all match
    result = result.filter(book => 
      book.genre.toLowerCase() === genre.toLowerCase()
    );
  }
  
  // -------------------------------------------------------------------------
  // FILTER 2: By availability
  // -------------------------------------------------------------------------
  // 'available' comes from the URL as a STRING: "true" or "false"
  // We must compare it to the string 'true' to convert it to a real boolean
  if (available !== undefined) {
    const isAvailable = available === 'true';
    result = result.filter(book => book.available === isAvailable);
  }
  
  // -------------------------------------------------------------------------
  // FILTER 3: Search title and author (case-insensitive)
  // -------------------------------------------------------------------------
  // 'search' looks inside both the title and author for matching text
  if (search) {
    // Convert the search term to lowercase once (efficiency)
    const searchLower = search.toLowerCase();
    
    result = result.filter(book => {
      // '.includes()' checks if a string contains another string
      // We check BOTH title and author
      const titleMatch = book.title.toLowerCase().includes(searchLower);
      const authorMatch = book.author.toLowerCase().includes(searchLower);
      
      // '||' means OR — keep the book if EITHER title OR author matches
      return titleMatch || authorMatch;
    });
  }
  
  // -------------------------------------------------------------------------
  // BONUS: Sorting
  // -------------------------------------------------------------------------
  // 'sort' = which field to sort by (like "title" or "author")
  // 'order' = "asc" (ascending, A→Z) or "desc" (descending, Z→A)
  if (sort) {
    // '.sort()' rearranges the array in place
    // It takes a compare function: (a, b) => number
    // If the function returns negative, a comes first
    // If positive, b comes first
    result.sort((a, b) => {
      const aVal = a[sort];   // e.g., a["title"] = "Americanah"
      const bVal = b[sort];   // e.g., b["title"] = "Born a Crime"
      
      // If the field doesn't exist on these objects, don't change order
      if (aVal === undefined || bVal === undefined) return 0;
      
      // For STRINGS, we use 'localeCompare' — it properly sorts alphabetically
      // and handles special characters (like accents in names)
      if (typeof aVal === 'string') {
        if (order === 'desc') {
          // 'desc' = descending (Z to A)
          // We flip a and b so the order reverses
          return bVal.localeCompare(aVal);
        }
        // 'asc' = ascending (A to Z), the default
        return aVal.localeCompare(bVal);
      }
      
      // For non-strings (booleans, numbers), use simple comparison
      if (order === 'desc') {
        return bVal > aVal ? 1 : -1;
      }
      return aVal > bVal ? 1 : -1;
    });
  }
  
  // -------------------------------------------------------------------------
  // BONUS: Pagination
  // -------------------------------------------------------------------------
  // Pagination = breaking a big list into smaller "pages"
  // Example: 8 books, 3 per page → Page 1 has books 1-3, Page 2 has 4-6, etc.
  
  // 'parseInt()' converts a string to a whole number
  // '|| 1' means "if page is missing or invalid, default to 1"
  // 'Math.max(1, ...)' ensures we never go below page 1
  const pageNum = Math.max(1, parseInt(page) || 1);
  
  // If no limit is provided, show ALL books (no pagination)
  // Otherwise, use the provided limit
  const limitNum = parseInt(limit) || result.length;
  
  // Calculate how many total pages there would be
  // 'Math.ceil()' rounds UP to the nearest whole number
  // Example: 8 books / 3 per page = 2.666... → 3 pages
  const total = result.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  
  // Calculate which array index to start from
  // Page 1 → start at 0, Page 2 → start at 3, Page 3 → start at 6
  const startIndex = (pageNum - 1) * limitNum;
  
  // '.slice()' cuts a piece out of the array
  // It does NOT modify the original array
  // First argument: start index, second argument: end index (exclusive)
  const paginatedResult = result.slice(startIndex, startIndex + limitNum);
  
  // -------------------------------------------------------------------------
  // BUILD THE RESPONSE
  // -------------------------------------------------------------------------
  const response = {
    success: true,
    count: paginatedResult.length,  // How many books are in THIS response
    data: paginatedResult            // The actual books
  };
  
  // Only add pagination metadata if the user asked for pagination
  // (if they provided 'page' or 'limit' in the URL)
  if (page || limit) {
    response.pagination = {
      page: pageNum,        // Current page number
      limit: limitNum,      // Books per page
      total: total,         // Total books matching the filters
      totalPages: totalPages // How many pages exist total
    };
  }
  
  // Send the response
  res.status(200).json(response);
});

// ==========================================================================
// TASK 2: GET /api/books/:id — Get a single book
// ==========================================================================
router.get('/:id', (req, res) => {
  // 'parseInt' converts "3" (string from URL) to 3 (number)
  const id = parseInt(req.params.id);
  
  // 'find()' searches the array and returns the first match, or undefined
  const book = books.find(b => b.id === id);
  
  if (!book) {
    // '!' means "not" — so "!book" means "if book is undefined/falsy"
    return res.status(404).json({
      success: false,
      error: 'Book not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: book
  });
});

// ==========================================================================
// TASK 2: POST /api/books — Create a new book
// ==========================================================================
// We pass 'validateBook' as the SECOND argument
// Express runs middleware LEFT TO RIGHT: validateBook first, then our handler
// If validateBook sends an error response, our handler NEVER runs!
router.post('/', validateBook, (req, res) => {
  const { title, author, isbn, genre } = req.body;
  
  // Auto-generate the next ID
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
  
  // Create the new book object
  // 'available: true' and 'borrowedBy: null' are hardcoded defaults
  // The client CANNOT set these on creation — we control them
  const newBook = {
    id: newId,
    title: title.trim(),
    author: author.trim(),
    isbn: isbn.trim(),
    genre: genre.trim(),
    available: true,      // New books are always available
    borrowedBy: null      // No one has borrowed it yet
  };
  
  // Add to our "database"
  books.push(newBook);
  
  // 201 = Created (successfully created a new resource)
  res.status(201).json({
    success: true,
    data: newBook
  });
});

// ==========================================================================
// TASK 2: PUT /api/books/:id — Full update
// ==========================================================================
// "Full update" means the client should send the COMPLETE book data
// We replace/update all the main fields
router.put('/:id', validateBook, (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  
  if (!book) {
    return res.status(404).json({
      success: false,
      error: 'Book not found'
    });
  }
  
  const { title, author, isbn, genre, available, borrowedBy } = req.body;
  
  // Update all the core fields
  book.title = title.trim();
  book.author = author.trim();
  book.isbn = isbn.trim();
  book.genre = genre.trim();
  
  // For a true "full update", we also accept available and borrowedBy
  // This lets the client set the complete state of the book
  if (available !== undefined) book.available = available;
  if (borrowedBy !== undefined) book.borrowedBy = borrowedBy;
  
  res.status(200).json({
    success: true,
    data: book
  });
});

// ==========================================================================
// TASK 2: DELETE /api/books/:id — Remove a book
// ==========================================================================
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  
  // 'findIndex()' returns the position in the array, or -1 if not found
  const index = books.findIndex(b => b.id === id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Book not found'
    });
  }
  
  // BUSINESS RULE: Cannot delete a book that is currently borrowed
  // 'available: false' means someone has it
  if (!books[index].available) {
    return res.status(400).json({
      success: false,
      error: 'Cannot delete a book that is currently borrowed'
    });
  }
  
  // 'splice()' removes the item from the array
  // It returns an array of removed items, so '[0]' gets the first one
  const deletedBook = books.splice(index, 1)[0];
  
  res.status(200).json({
    success: true,
    message: 'Book deleted',
    data: deletedBook
  });
});

// ==========================================================================
// TASK 3: POST /api/books/:id/borrow — Borrow a book
// ==========================================================================
router.post('/:id/borrow', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  
  if (!book) {
    return res.status(404).json({
      success: false,
      error: 'Book not found'
    });
  }
  
  // BUSINESS RULE: Can't borrow a book that's already borrowed
  if (!book.available) {
    return res.status(400).json({
      success: false,
      error: `Book is already borrowed by ${book.borrowedBy}`
    });
  }
  
  // Get the borrower's name from the request body
  const { borrower } = req.body;
  
  // Validate that a borrower name was provided
  if (!borrower || typeof borrower !== 'string' || borrower.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Borrower name is required'
    });
  }
  
  // Update the book's state
  book.available = false;
  book.borrowedBy = borrower.trim();
  
  res.status(200).json({
    success: true,
    data: book
  });
});

// ==========================================================================
// TASK 3: POST /api/books/:id/return — Return a borrowed book
// ==========================================================================
router.post('/:id/return', (req, res) => {
  const id = parseInt(req.params.id);
  const book = books.find(b => b.id === id);
  
  if (!book) {
    return res.status(404).json({
      success: false,
      error: 'Book not found'
    });
  }
  
  // BUSINESS RULE: Can't return a book that isn't borrowed
  // 'available: true' means it's already sitting on the shelf
  if (book.available) {
    return res.status(400).json({
      success: false,
      error: 'Book is not currently borrowed'
    });
  }
  
  // Update the book's state back to "available"
  book.available = true;
  book.borrowedBy = null;  // No one has it anymore
  
  res.status(200).json({
    success: true,
    data: book
  });
});

// ==========================================================================
// EXPORT: Make this router available to server.js
// ==========================================================================
// 'export default' means this is the main thing this file provides
export default router;