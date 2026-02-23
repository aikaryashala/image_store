import { useState } from "react"
import { ImageUpload } from "@/components/ImageUpload"
import { ImageGallery } from "@/components/ImageGallery"

function App() {
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold">Image Store</h1>
          <p className="text-sm text-muted-foreground">Upload, view, and manage your images</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Upload</h2>
          <ImageUpload onUploadSuccess={() => setRefreshKey((k) => k + 1)} />
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">Gallery</h2>
          <ImageGallery refreshKey={refreshKey} />
        </section>
      </main>
    </div>
  )
}

export default App
