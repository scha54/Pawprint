import { useState, useRef } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import { Upload, X, AlertTriangle } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (base64: string, objectUrl: string) => void;
}

export default function ImageUploader({ onImageSelected }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    // Validate size (< 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image is too large. Please select an image under 10MB.');
      return;
    }

    // Downscale and convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 500;
        const MAX_HEIGHT = 500;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const base64 = canvas.toDataURL('image/jpeg', 0.85);
          
          // Create local blob URL for local rendering
          const blobUrl = URL.createObjectURL(file);
          setPreview(blobUrl);
          onImageSelected(base64, blobUrl);
        } else {
          setError('Failed to process image canvas context.');
        }
      };
      img.onerror = () => {
        setError('Failed to load image file.');
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setError('Failed to read file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const clearImage = () => {
    setPreview(null);
    onImageSelected('', '');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {error && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 text-sm">
          <AlertTriangle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!preview ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all duration-300 min-h-60 ${
            dragActive
              ? 'border-indigo-500 bg-indigo-500/10 scale-[0.99]'
              : 'border-gray-800 bg-gray-900/20 hover:border-gray-700 hover:bg-gray-800/25 light:border-slate-300 light:bg-slate-50/50 light:hover:border-slate-400'
          }`}
          id="image-upload-zone"
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleChange}
          />
          <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400 mb-4 animate-bounce">
            <Upload size={28} />
          </div>
          <h3 className="font-display font-semibold text-lg text-white mb-1.5 light:text-slate-900">
            Upload your dog's photo
          </h3>
          <p className="text-gray-400 text-sm text-center max-w-xs light:text-slate-500">
            Drag & drop, or click to browse. <br />
            Supports JPG, PNG, or WEBP (up to 10MB).
          </p>
        </div>
      ) : (
        <div className="relative group rounded-2xl overflow-hidden border border-gray-800 bg-gray-900/30 p-2 light:border-slate-200 light:bg-white shadow-lg">
          <img
            src={preview}
            alt="Dog preview"
            className="w-full aspect-square object-cover rounded-xl"
          />
          <button
            onClick={clearImage}
            className="absolute top-4 right-4 p-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all duration-200 shadow-md cursor-pointer hover:scale-105 active:scale-95"
            aria-label="Remove image"
            id="clear-image-btn"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
