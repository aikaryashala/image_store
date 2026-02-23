# Image Store

A web application to upload, view, and delete images. Images are stored as BLOBs in SQLite.

## Tech Stack
- **Backend**: Go + SQLite
- **Frontend**: Vite + React + TypeScript, ShadCN UI, Tailwind CSS

## Running the App

### Backend
```bash
go run main.go
```
Server starts on `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend starts on `http://localhost:5173`

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/images` | Upload an image (multipart form) |
| GET | `/api/images` | List all images (metadata only) |
| GET | `/api/images/:id` | Get image binary |
| DELETE | `/api/images/:id` | Delete an image |
