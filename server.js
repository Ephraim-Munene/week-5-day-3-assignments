// ============================================================================
// SERVER.JS — The Entry Point
// ============================================================================
// This file is like the "main switchboard." It:
// 1. Creates the Express app
// 2. Adds global middleware (CORS, JSON parsing)
// 3. Connects the books router
// 4. Starts the server
// ============================================================================

// IMPORT: Express framework
import express from 'express';

// IMPORT: CORS package
// CORS = Cross-Origin Resource Sharing
// Without this, if you build a website on 'localhost:5500' and it tries to
// fetch data from your API on 'localhost:3000', the browser would BLOCK it
// for security reasons. CORS headers tell the browser "it's okay, allow it."
import cors from 'cors';

// IMPORT: Our books router from the routes folder
// './routes/books.js' = look in the current folder, then routes, then books.js
import booksRouter from './routes/books.js';

// CREATE THE EXPRESS APPLICATION
const app = express();

// ==========================================================================
// GLOBAL MIDDLEWARE (applies to EVERY request)
// ==========================================================================

// ENABLE CORS: Allow requests from any origin (any website)
// In production, you might restrict this to specific domains
app.use(cors());

// PARSE JSON BODIES: Automatically convert JSON request bodies into JS objects
// This must come BEFORE routes that need req.body
app.use(express.json());

// ==========================================================================
// ROUTES: Connect our routers to URL paths
// ==========================================================================

// 'app.use('/api/books', booksRouter)' means:
// "Take everything in booksRouter and mount it at the URL /api/books"
// So a route defined as '/' in books.js becomes '/api/books' here
// And '/:id' in books.js becomes '/api/books/:id' here
app.use('/api/books', booksRouter);

// Health check endpoint — simple way to verify the server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ==========================================================================
// ERROR HANDLING MIDDLEWARE (must be LAST, after all routes)
// ==========================================================================
// This catches any errors that slip through
// It has 4 parameters, so Express knows it's an error handler
app.use((err, req, res, next) => {
  // Log the error to our terminal for debugging
  console.error(err.stack);
  
  // Send a generic 500 error to the client
  // We don't send 'err.message' because it might expose sensitive info
  res.status(500).json({
    success: false,
    error: 'Something went wrong'
  });
});

// ==========================================================================
// START THE SERVER
// ==========================================================================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Library API running on http://localhost:${PORT}`);
});