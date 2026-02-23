import { ImageUpload } from "@/components/ImageUpload"

function App() {
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Image Store</h1>
      <ImageUpload onUploadSuccess={() => {}} />
    </div>
  )
}

export default App
