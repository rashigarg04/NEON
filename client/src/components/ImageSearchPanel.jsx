import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ImageSearchPanel({ onSubmitImage, isLoading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelection = (file) => {
    setValidationError(null);
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setValidationError(
        'Invalid file type. Please upload a JPEG, PNG, WEBP, or GIF image.'
      );
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError('Image exceeds the 5 MB maximum upload limit.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const file = event.dataTransfer?.files?.[0];
    handleFileSelection(file);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-neon-border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-neon-navy">
            <ImageIcon className="h-4 w-4 text-neon-orange" />
            Image-Based Product Search
          </h3>
          <p className="mt-0.5 text-xs text-neon-slate">
            Upload a product photo (JPEG, PNG, WEBP, GIF — max 5 MB). No AI
            vision API is configured yet; uploads are validated safely without
            claiming visual recognition.
          </p>
        </div>
      </div>

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
            dragActive
              ? 'border-neon-orange bg-orange-50'
              : 'border-slate-300 bg-neon-surface hover:border-neon-orange hover:bg-orange-50/40'
          }`}
        >
          <UploadCloud className="h-9 w-9 text-neon-orange" />
          <p className="mt-2.5 text-sm font-semibold text-neon-navy">
            Drag &amp; drop a product image here
          </p>
          <p className="mt-1 text-xs text-neon-slate">
            or click to browse from your device
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.gif"
            className="hidden"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4 rounded-xl border border-neon-border bg-neon-surface p-4 sm:flex-row sm:items-center">
          <img
            src={previewUrl}
            alt="Uploaded preview"
            className="h-24 w-24 shrink-0 rounded-lg border border-neon-border bg-white object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-neon-navy">
              {selectedFile.name}
            </p>
            <p className="mt-0.5 text-xs text-neon-slate">
              {selectedFile.type} &bull; {formatBytes(selectedFile.size)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleRemove}
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-white px-3 py-2 text-xs font-semibold text-neon-slate transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
            <button
              type="button"
              onClick={() => onSubmitImage(selectedFile)}
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Search by Image'
              )}
            </button>
          </div>
        </div>
      )}

      {validationError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}

export default ImageSearchPanel;
