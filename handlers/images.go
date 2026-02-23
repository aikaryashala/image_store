package handlers

import (
	"encoding/json"
	"image-store/db"
	"io"
	"net/http"
	"strconv"
	"time"
)

type ImageResponse struct {
	ID          int64  `json:"id"`
	Name        string `json:"name"`
	ContentType string `json:"content_type"`
	Size        int64  `json:"size"`
	CreatedAt   string `json:"created_at"`
}

func UploadImage(w http.ResponseWriter, r *http.Request) {
	file, header, err := r.FormFile("image")
	if err != nil {
		http.Error(w, "Failed to read image from request", http.StatusBadRequest)
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		http.Error(w, "Failed to read file data", http.StatusInternalServerError)
		return
	}

	contentType := header.Header.Get("Content-Type")
	if contentType == "" {
		contentType = http.DetectContentType(data)
	}

	result, err := db.DB.Exec(
		"INSERT INTO images (name, content_type, size, data) VALUES (?, ?, ?, ?)",
		header.Filename, contentType, len(data), data,
	)
	if err != nil {
		http.Error(w, "Failed to save image", http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()

	resp := ImageResponse{
		ID:          id,
		Name:        header.Filename,
		ContentType: contentType,
		Size:        int64(len(data)),
		CreatedAt:   time.Now().UTC().Format(time.RFC3339),
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(resp)
}

func ListImages(w http.ResponseWriter, r *http.Request) {
	rows, err := db.DB.Query("SELECT id, name, content_type, size, created_at FROM images ORDER BY created_at DESC")
	if err != nil {
		http.Error(w, "Failed to list images", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	images := []ImageResponse{}
	for rows.Next() {
		var img ImageResponse
		err := rows.Scan(&img.ID, &img.Name, &img.ContentType, &img.Size, &img.CreatedAt)
		if err != nil {
			http.Error(w, "Failed to scan image row", http.StatusInternalServerError)
			return
		}
		images = append(images, img)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(images)
}

func GetImage(w http.ResponseWriter, r *http.Request) {
	idStr := r.PathValue("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		http.Error(w, "Invalid image ID", http.StatusBadRequest)
		return
	}

	var contentType string
	var data []byte
	err = db.DB.QueryRow("SELECT content_type, data FROM images WHERE id = ?", id).Scan(&contentType, &data)
	if err != nil {
		http.Error(w, "Image not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", contentType)
	w.Write(data)
}

func DeleteImage(w http.ResponseWriter, r *http.Request) {
	idStr := r.PathValue("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		http.Error(w, "Invalid image ID", http.StatusBadRequest)
		return
	}

	result, err := db.DB.Exec("DELETE FROM images WHERE id = ?", id)
	if err != nil {
		http.Error(w, "Failed to delete image", http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Image not found", http.StatusNotFound)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
