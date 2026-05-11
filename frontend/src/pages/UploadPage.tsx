import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ImageIcon, Loader2 } from 'lucide-react';
import { uploadReceiptImage } from '../utils/api';

export default function UploadPage() {
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const process = useCallback(async (file: File) => {
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      setError('Only JPG and PNG files are supported.');
      return;
    }
    setError(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);
    try {
      const receipt = await uploadReceiptImage(file);
      navigate(`/receipts/${receipt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
      setLoading(false);
      setPreview(null);
    }
  }, [navigate]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) process(file);
  }, [process]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) process(file);
  }, [process]);

  return (
    <div className="max-w-xl mx-auto animate-fade-up">
      <div className="mb-10 text-center">
        <h1 className="font-display text-4xl mb-3" style={{ color: 'var(--ink)' }}>
          Parse a Receipt
        </h1>
        <p className="text-base" style={{ color: '#6B6460' }}>
          Upload a photo and get structured data in seconds.
        </p>
      </div>

      {!loading ? (
        <div
          className={`upload-zone rounded-xl p-12 text-center cursor-pointer ${dragOver ? 'drag-over' : ''}`}
          style={{ backgroundColor: 'var(--receipt-bg)' }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={onFileChange} />
          <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'var(--amber-light)' }}>
            <Upload size={24} style={{ color: 'var(--amber)' }} />
          </div>
          <p className="font-medium mb-1" style={{ color: 'var(--ink)' }}>Drop your receipt here</p>
          <p className="text-sm" style={{ color: '#9C9490' }}>or click to browse — JPG or PNG, up to 10MB</p>
        </div>
      ) : (
        <div className="rounded-xl p-12 text-center receipt-shadow" style={{ backgroundColor: 'var(--receipt-bg)' }}>
          {preview && (
            <div className="mb-6 flex justify-center">
              <img src={preview} alt="Receipt preview" className="max-h-40 rounded-lg object-contain shadow-sm" />
            </div>
          )}
          <div className="w-10 h-10 rounded-full mx-auto mb-4 flex items-center justify-center animate-spin-slow" style={{ border: '2px solid var(--border)', borderTopColor: 'var(--amber)' }} />
          <p className="font-medium" style={{ color: 'var(--ink)' }}>Parsing receipt…</p>
          <p className="text-sm mt-1" style={{ color: '#9C9490' }}>Claude is extracting structured data</p>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 rounded-lg text-sm" style={{ backgroundColor: '#FEF2F2', color: 'var(--red)', border: '1px solid #FECACA' }}>
          {error}
        </div>
      )}

      <div className="mt-8 p-5 rounded-xl" style={{ backgroundColor: 'var(--receipt-bg)', border: '1px solid var(--border)' }}>
        <div className="flex items-start gap-3">
          <ImageIcon size={16} className="mt-0.5 flex-shrink-0" style={{ color: '#9C9490' }} />
          <div className="text-sm" style={{ color: '#6B6460' }}>
            <p className="font-medium mb-1" style={{ color: 'var(--ink)' }}>Tips for best results</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Ensure the full receipt is visible and in-frame</li>
              <li>Photograph in good lighting to reduce shadows</li>
              <li>Keep the receipt flat to avoid distortion</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
