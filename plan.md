# Image Store Application - Implementation Plan

## Context
Build an image storage app with a Go backend (SQLite, BLOB storage) and Vite + React frontend (ShadCN + Tailwind). Images stored as binary in the DB. Features: upload, view, list, delete. Each step is a small commit.

## Tech Stack
- **Backend**: Go, SQLite (BLOB storage), `net/http` or chi router
- **Frontend**: Vite + React + TypeScript, ShadCN UI, Tailwind CSS
- **Storage**: Images as BLOB in SQLite, migrating to Supabase later

---

## Step 1: Initialize Go backend with module setup
- `go mod init image-store`
- Create `main.go` with a basic HTTP server on `:8080`
- Add a health check endpoint `GET /api/health` → `{"status": "ok"}`
- **Commit**: "Initialize Go backend with health check endpoint"

## Step 2: Add SQLite database and image table
- Add `github.com/mattn/go-sqlite3` dependency
- Create `db/db.go` — init DB connection, create `images` table:
  ```sql
  CREATE TABLE IF NOT EXISTS images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    content_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    data BLOB NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  ```
- Call DB init from `main.go` on startup
- **Commit**: "Add SQLite database with images table"

## Step 3: Add image upload endpoint
- Create `handlers/images.go`
- `POST /api/images` — accept multipart form upload, read file, insert BLOB into SQLite
- Return JSON with image id, name, size, content_type, created_at
- **Commit**: "Add image upload API endpoint"

## Step 4: Add list and get image endpoints
- `GET /api/images` — list all images (id, name, content_type, size, created_at — no BLOB data)
- `GET /api/images/:id` — serve the image binary with correct Content-Type header
- **Commit**: "Add list and serve image API endpoints"

## Step 5: Add delete image endpoint
- `DELETE /api/images/:id` — delete image from SQLite
- Return 204 on success, 404 if not found
- **Commit**: "Add delete image API endpoint"

## Step 6: Add CORS middleware
- Add CORS middleware to allow frontend (localhost:5173) to call the API
- **Commit**: "Add CORS middleware for frontend dev"

## Step 7: Initialize Vite + React + TypeScript frontend
- `npm create vite@latest frontend -- --template react-ts`
- Install dependencies
- Verify it runs on `:5173`
- **Commit**: "Initialize Vite React TypeScript frontend"

## Step 8: Add Tailwind CSS and ShadCN UI
- Install and configure Tailwind CSS
- Initialize ShadCN UI (`npx shadcn@latest init`)
- Add base ShadCN components: Button, Card, Input
- **Commit**: "Add Tailwind CSS and ShadCN UI setup"

## Step 9: Build image upload component
- Create `ImageUpload` component with file input and upload button (ShadCN)
- Call `POST /api/images` with FormData
- Show upload progress/success feedback
- **Commit**: "Add image upload component"

## Step 10: Build image gallery/list view
- Create `ImageGallery` component — fetch `GET /api/images`, display as grid of cards
- Each card shows thumbnail (via `GET /api/images/:id`), name, size
- **Commit**: "Add image gallery list view"

## Step 11: Add image delete functionality
- Add delete button to each image card
- Confirm dialog before deleting (ShadCN AlertDialog)
- Call `DELETE /api/images/:id`, refresh gallery
- **Commit**: "Add image delete with confirmation"

## Step 12: Polish layout and main page
- Create app layout with header
- Combine upload + gallery on main page
- Add empty state when no images
- **Commit**: "Polish app layout and main page"
