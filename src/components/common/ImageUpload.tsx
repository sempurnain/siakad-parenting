import React, { useState, useRef } from 'react';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { Upload, X, Check, Loader2, Image as ImageIcon, Camera, Trash2 } from 'lucide-react';

interface ImageUploadProps {
  currentImageUrl?: string;
  onUploadSuccess: (url: string) => void;
  onRemove?: () => void;
  folder?: string;
  label?: string;
  shape?: 'square' | 'circle';
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  currentImageUrl,
  onUploadSuccess,
  onRemove,
  folder = 'siakad/photos',
  label = 'Unggah Foto',
  shape = 'square',
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentImageUrl);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran file maksimal 5 MB.');
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      setErrorMsg('File harus berupa gambar (JPG, PNG, WEBP).');
      return;
    }

    setErrorMsg(null);
    setIsUploading(true);

    try {
      const res = await uploadImageToCloudinary(file, folder);
      setPreviewUrl(res.secureUrl);
      onUploadSuccess(res.secureUrl);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengunggah gambar.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(undefined);
    if (onRemove) onRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerClick = () => {
    if (!isUploading && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const isCircle = shape === 'circle';

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="text-xs font-bold text-slate-700 block">{label}</label>}

      <div className="flex items-center gap-4">
        {/* Preview / Trigger area */}
        <div
          onClick={triggerClick}
          className={`relative group cursor-pointer border-2 border-dashed transition-all overflow-hidden flex items-center justify-center ${
            isCircle ? 'w-20 h-20 rounded-full' : 'w-28 h-28 rounded-2xl'
          } ${
            previewUrl
              ? 'border-slate-200 bg-slate-50'
              : 'border-blue-300 bg-blue-50/50 hover:bg-blue-50'
          }`}
          title="Klik untuk memilih foto"
        >
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Camera className="w-5 h-5" />
              </div>
            </>
          ) : (
            <div className="text-center p-2">
              <Upload className="w-5 h-5 mx-auto text-blue-600 mb-1" />
              <span className="text-[10px] font-bold text-blue-700 block leading-tight">
                Pilih Foto
              </span>
            </div>
          )}

          {/* Uploading spinner overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center z-10">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <span className="text-[9px] font-bold text-blue-700 mt-1">Upload...</span>
            </div>
          )}
        </div>

        {/* Action Controls & info */}
        <div className="flex-1 space-y-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerClick}
              disabled={isUploading}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{previewUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
            </button>

            {previewUrl && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isUploading}
                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                title="Hapus foto"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[9px] border border-emerald-200">
              Cloudinary CDN (dr3evkwcu)
            </span>
            <span>JPG/PNG max 5MB</span>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>
          )}
        </div>
      </div>
    </div>
  );
};
