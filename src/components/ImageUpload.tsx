import { ChangeEvent, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Camera } from "lucide-react"

interface ImageUploadProps {
    onImageSelected: (file: File) => void
}

export function ImageUpload({ onImageSelected }: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(null)

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const objectUrl = URL.createObjectURL(file)
            setPreview(objectUrl)
            onImageSelected(file)
        }
    }

    return (
        <div className="space-y-2">
            <Label htmlFor="photo-upload">現場写真</Label>
            <div className="flex flex-col items-center gap-4">
                {preview ? (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100 border">
                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                        <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2"
                            onClick={() => setPreview(null)}
                        >
                            削除
                        </Button>
                    </div>
                ) : (
                    <label
                        htmlFor="photo-upload"
                        className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors"
                    >
                        <Camera className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-gray-500 font-medium">写真を撮る / 選択</span>
                    </label>
                )}

                <Input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    capture="environment" // Mobile camera trigger
                    className="hidden"
                    onChange={handleFileChange}
                />
            </div>
        </div>
    )
}
