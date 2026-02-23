import { useState } from "react"
import { ImageUpload } from "@/components/ImageUpload"
import { ImageGallery } from "@/components/ImageGallery"

function App() {
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Image Store</h1>
      <div className="mb-6">
        <ImageUpload onUploadSuccess={() => setRefreshKey((k) => k + 1)} />
      </div>
      <ImageGallery refreshKey={refreshKey} />
    </div>
  )
}

export default App
