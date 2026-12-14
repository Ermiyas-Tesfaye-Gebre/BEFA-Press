import { useEffect, useRef, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, CheckCircle2, X, Loader2, ExternalLink, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import authApi from '../../api/authApi';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const NationalIdUploadField = ({
  uploadedDocument,
  onUploadComplete,
  onClear,
  onUploadingChange,
  label = 'Upload National ID Document',
}) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localError, setLocalError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedMeta, setSelectedMeta] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateFile = (file) => {
    const ext = file.name ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
    const typeOk = ALLOWED_TYPES.includes(file.type.toLowerCase()) || ALLOWED_EXTENSIONS.includes(ext);

    if (!typeOk) {
      return 'Unsupported file type. Please upload a JPG, PNG, WEBP image or a PDF document.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return `File is too large (${formatBytes(file.size)}). Maximum allowed size is 10 MB.`;
    }
    if (file.size === 0) {
      return 'Selected file is empty.';
    }
    return null;
  };

  const handleFileSelected = async (file) => {
    if (!file) return;
    setLocalError('');

    const validationError = validateFile(file);
    if (validationError) {
      setLocalError(validationError);
      toast.error(validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setSelectedMeta({
      name: file.name,
      size: file.size,
      type: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
    });

    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await authApi.uploadNationalId(file);
      onUploadComplete(uploaded);
      toast.success('National ID uploaded securely!');
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to upload National ID. Please try again.';
      setLocalError(msg);
      toast.error(msg);
      URL.revokeObjectURL(objectUrl);
      setPreviewUrl(null);
      setSelectedMeta(null);
      onClear?.();
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedMeta(null);
    setLocalError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClear?.();
  };

  const isPdf = (selectedMeta?.type || uploadedDocument?.contentType) === 'application/pdf';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-neutral-700">{label} *</label>
        <span className="text-xs text-neutral-500">JPG, PNG, WEBP, or PDF • Max 10 MB</span>
      </div>

      {!previewUrl && !uploadedDocument ? (
        <div
          onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-blue-600 bg-blue-50'
              : 'border-neutral-300 hover:border-blue-500 hover:bg-neutral-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-neutral-800">
            Click to choose a file or drag and drop your National ID here
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Make sure all text and your photo on the ID are clear and legible. Stored privately for admin review only.
          </p>
        </div>
      ) : (
        <div className="border border-neutral-200 rounded-xl bg-neutral-50 overflow-hidden">
          {/* Header bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-200">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
                {isPdf ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-neutral-900 truncate">
                  {selectedMeta?.name || uploadedDocument?.originalName || 'National ID Document'}
                </p>
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <span>{formatBytes(selectedMeta?.size || uploadedDocument?.size)}</span>
                  {isUploading ? (
                    <span className="inline-flex items-center gap-1 text-blue-600 font-medium">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading securely...
                    </span>
                  ) : uploadedDocument ? (
                    <span className="inline-flex items-center gap-1 text-green-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Privately Stored
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {previewUrl && isPdf && (
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1 px-2 py-1"
                >
                  Open <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                disabled={isUploading}
                onClick={handleRemove}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-red-600 hover:bg-red-50 disabled:opacity-50"
                title="Remove and choose another file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Client-side preview */}
          {previewUrl && (
            <div className="p-3 bg-neutral-100 flex justify-center">
              {isPdf ? (
                <iframe
                  src={previewUrl}
                  title="National ID PDF Preview"
                  className="w-full h-72 rounded-lg border border-neutral-200 bg-white"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="National ID Preview"
                  className="max-h-72 w-auto rounded-lg object-contain border border-neutral-200 bg-white shadow-sm"
                />
              )}
            </div>
          )}
        </div>
      )}

      {localError && (
        <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{localError}</span>
        </div>
      )}
    </div>
  );
};

export default NationalIdUploadField;
