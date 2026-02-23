package main

import (
	"encoding/json"
	"fmt"
	"image-store/db"
	"image-store/handlers"
	"log"
	"net/http"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	db.Init()

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	})

	mux.HandleFunc("POST /api/images", handlers.UploadImage)
	mux.HandleFunc("GET /api/images", handlers.ListImages)
	mux.HandleFunc("GET /api/images/{id}", handlers.GetImage)
	mux.HandleFunc("DELETE /api/images/{id}", handlers.DeleteImage)

	fmt.Println("Server starting on :8080")
	log.Fatal(http.ListenAndServe(":8080", corsMiddleware(mux)))
}
