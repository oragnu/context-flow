import { useRef, useState } from 'react';
import { Camera, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PhotoUploadProps {
  onPhotoSelected: (base64: string) => void;
  isProcessing?: boolean;
}

export function PhotoUpload({ onPhotoSelected, isProcessing }: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onPhotoSelected(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all cursor-pointer',
        dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-card',
        isProcessing && 'pointer-events-none opacity-60'
      )}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {isProcessing ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Reading your card...</p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <Camera className="h-10 w-10 text-primary" />
          </div>
          <p className="text-lg font-semibold text-foreground" style={{ fontFamily: 'Georgia, serif' }}>
            Photograph your card
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Take a photo or drop an image here
          </p>
          <div className="mt-4 flex gap-2">
            <Button size="sm" className="gap-2">
              <Camera className="h-4 w-4" />
              Take Photo
            </Button>
            <Button size="sm" variant="outline" className="gap-2">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
