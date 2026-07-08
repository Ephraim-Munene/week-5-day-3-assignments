// ============================================================================
// MIDDLEWARE/VALIDATE.JS
// ============================================================================
// This file is like a "quality control" department. It checks that the data
// coming from the client is correct before we process it.
// We export functions so other files can import and use them.

// HELPER FUNCTION: isNonEmptyString
// ==========================================================================
// 'const' means this function name won't change
// We create a small reusable function to check if something is valid text
// 'value' is the parameter — whatever we pass in when we call the function
const isNonEmptyString = (value) => {
  // 'typeof' checks what type of data something is
  // 'string' means text (like "hello")
  // '&&' means BOTH conditions must be true
  // '.trim()' removes spaces from the beginning and end
  // '!== ""' means "is not an empty string"
  return typeof value === 'string' && value.trim() !== '';
};

// ==========================================================================
// HELPER FUNCTION: isValidISBN
// ==========================================================================

// The assignment says: must contain digits and dashes, at least 10 characters
const isValidISBN = (isbn) => {
  // First, check if it's even a string
  if (typeof isbn !== 'string') return false;
  
  // Check minimum length
  if (isbn.length < 10) return false;
  
  // REGULAR EXPRESSION (regex): a pattern matcher for text
  // /^[0-9-]+$/ breaks down as:
  //   / ... /    = the regex container
  //   ^          = "start of the string"
  //   [0-9-]     = "allowed characters: digits 0-9 and dash -"
  //   +          = "one or more of those characters"
  //   $          = "end of the string"
  // So this rejects letters, spaces, symbols like @#$ etc.
  const isbnPattern = /^[0-9-]+$/;
  
  // '.test(isbn)' runs the pattern against the string
  // Returns true if it matches, false if it doesn't
  return isbnPattern.test(isbn);
};

// ==========================================================================
// MIDDLEWARE: validateBook
// ==========================================================================
// This is an Express middleware function — it has (req, res, next)
// We use it on POST and PUT routes to check the client's data
const validateBook = (req, res, next) => {
  // Pull out the fields we need from the request body
  const { title, author, isbn, genre } = req.body;
  
  // 'errors' is an array (a list) that we'll fill with any problems we find
  const errors = [];
  
  // Check each required field using our helper function
  if (!isNonEmptyString(title)) {
    // '.push()' adds an item to the end of the array
    errors.push('Title is required');
  }
  
  if (!isNonEmptyString(author)) {
    errors.push('Author is required');
  }
  
  if (!isNonEmptyString(genre)) {
    errors.push('Genre is required');
  }
  
  if (!isValidISBN(isbn)) {
    errors.push('ISBN must be at least 10 characters and contain only digits and dashes');
  }
  
  // If we found any errors...
  if (errors.length > 0) {
    // '.join(", ")' combines all error messages into one string, separated by commas
    // We return 400 (Bad Request) because the CLIENT sent bad data
    return res.status(400).json({
      success: false,
      error: errors.join(', ')
    });
  }
  
  // If no errors, call next() to proceed to the route handler
  next();
};

// EXPORT: Make these functions available to other files

// Named exports (in curly braces) let us export multiple things
// Other files will import them like: import { validateBook, isValidISBN } from '...'
export { validateBook, isValidISBN, isNonEmptyString };