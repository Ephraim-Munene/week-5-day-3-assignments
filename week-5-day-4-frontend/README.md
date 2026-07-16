
---

# 📄 README.md for Day 4 — Full-Stack Library

Create `week-5-day-4-frontend/README.md` (or a separate repo README) and paste this:

```markdown
# 🔗 Nairobi Library — Full-Stack React + Express

> Week 5, Day 4 — Full-Stack Assignment  
> A React frontend connected to an Express backend API, featuring fetch requests, debounced search, form handling, and optimistic UI updates.

---



## 🎯 About

This project connects a **React frontend** (Vite) to the **Express library API** from Day 3. It demonstrates full-stack development: fetching data from a backend, displaying it in a modern UI, creating new resources via forms, searching with debounced API calls, and handling delete operations with optimistic UI and rollback on error.

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React + Vite | UI framework and build tool |
| **Styling** | CSS | Custom styles, no external UI library |
| **Backend** | Express.js (Day 3 API) | REST API serving book data |
| **Communication** | Fetch API + CORS | HTTP requests between frontend and backend |

---

## ✨ Features

- ✅ **Fetch & Display Books** — Loads all books from `GET /api/books` on mount with loading spinner
- ✅ **Availability Badges** — Green "Available" / Red "Borrowed by {name}" badges
- ✅ **Add New Book Form** — POST to API with validation error display
- ✅ **Instant UI Update** — New books appear immediately without re-fetching
- ✅ **Debounced Search** — 300ms delay before calling `GET /api/books?search={query}`
- ✅ **Empty States** — "No books found" when search returns nothing
- ✅ **Delete with Confirmation** — Modal dialog before deletion
- ✅ **Optimistic UI** — Book removed immediately, restored if API rejects
- ✅ **Error Handling** — Network errors, API errors, and validation errors shown to user

---
