package main

import (
	"encoding/json"
	"fmt"
	"image-store/db"
	"image-store/handlers"
	"log"
	"net/http"
)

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
	log.Fatal(http.ListenAndServe(":8080", mux))
}
