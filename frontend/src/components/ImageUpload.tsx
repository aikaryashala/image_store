import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const API_URL = "http://localhost:8080"

interface ImageUploadProps {
  onUploadSuccess: () => void
}

export function ImageUpload({ onUploadSuccess }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0]
    if (!file) {
      setMessage("Please select a file")
      return
    }

    setUploading(true)
    setMessage("")

    const formData = new FormData()
    formData.append("image", file)

    try {
      const res = await fetch(`${API_URL}/api/images`, {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        throw new Error("Upload failed")
      }

      setMessage("Upload successful!")
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      onUploadSuccess()
    } catch {
      setMessage("Upload failed. Is the backend running?")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Input ref={fileInputRef} type="file" accept="image/*" className="max-w-xs" />
      <Button onClick={handleUpload} disabled={uploading}>
        {uploading ? "Uploading..." : "Upload"}
      </Button>
      {message && (
        <span className={message.includes("failed") ? "text-destructive text-sm" : "text-green-600 text-sm"}>
          {message}
        </span>
      )}
    </div>
  )
}
