import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const API_URL = "http://localhost:8080"

interface Image {
  id: number
  name: string
  content_type: string
  size: number
  created_at: string
}

interface ImageGalleryProps {
  refreshKey: number
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ImageGallery({ refreshKey }: ImageGalleryProps) {
  const [images, setImages] = useState<Image[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<Image | null>(null)

  const fetchImages = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/api/images`)
      if (res.ok) {
        const data = await res.json()
        setImages(data)
      }
    } catch {
      console.error("Failed to fetch images")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [refreshKey])

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      const res = await fetch(`${API_URL}/api/images/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setDeleteTarget(null)
        fetchImages()
      }
    } catch {
      console.error("Failed to delete image")
    }
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading images...</p>
  }

  if (images.length === 0) {
    return <p className="text-muted-foreground">No images uploaded yet.</p>
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((img) => (
          <Card key={img.id}>
            <CardContent className="p-2">
              <img
                src={`${API_URL}/api/images/${img.id}`}
                alt={img.name}
                className="w-full h-48 object-cover rounded-md"
              />
            </CardContent>
            <CardHeader className="p-3 pt-0">
              <CardTitle className="text-sm truncate">{img.name}</CardTitle>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{formatSize(img.size)}</p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteTarget(img)}
                >
                  Delete
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete image?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete "{deleteTarget?.name}". This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
    </>
  )
}
