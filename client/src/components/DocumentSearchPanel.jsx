import { useRef, useState } from 'react';
import {
  AlertCircle,
  FileText,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_DOC_BYTES = 10 * 1024 * 1024;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DocumentSearchPanel({ onSubmitDocument, isLoading, uploadProgress }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelection = (file) => {
    setValidationError(null);
    if (!file) return;

    const lowerName = (file.name || '').toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );

    if (!isValidExt) {
      setValidationError(
        'Unsupported document format. Allowed formats: PDF, DOCX, TXT.'
      );
      return;
    }

    if (file.size > MAX_DOC_BYTES) {
      setValidationError('Document exceeds the 10 MB maximum upload limit.');
      return;
    }

    setSelectedFile(file);
  };

  const handleRemove = () => {
    setSelectedFile(null);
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
      <div>
        <h3 className="flex items-center gap-2 text-sm font-bold text-neon-navy">
          <FileText className="h-4 w-4 text-neon-orange" />
          Document-Based Product Search
        </h3>
        <p className="mt-0.5 text-xs text-neon-slate">
          Upload a spec sheet, RFQ brief, or bill of materials (PDF, DOCX, TXT —
          max 10 MB). Files are processed safely in memory and never executed.
        </p>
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
            Drag &amp; drop a specification document here
          </p>
          <p className="mt-1 text-xs text-neon-slate">
            Supported: .PDF, .DOCX, .TXT (up to 10 MB)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
          />
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-neon-border bg-neon-surface p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-neon-orange/10 text-neon-orange">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-neon-navy">
                {selectedFile.name}
              </p>
              <p className="mt-0.5 text-xs text-neon-slate">
                {formatBytes(selectedFile.size)}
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
                onClick={() => onSubmitDocument(selectedFile)}
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neon-orange px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Extract & Search'
                )}
              </button>
            </div>
          </div>

          {isLoading && (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-neon-orange transition-all duration-300"
                  style={{ width: `${Math.max(uploadProgress, 12)}%` }}
                />
              </div>
              <p className="text-[11px] text-neon-slate">
                Uploading and extracting keywords... {uploadProgress}%
              </p>
            </div>
          )}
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

export default DocumentSearchPanel;
