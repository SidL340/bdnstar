'use client';

import { useState } from 'react';
import { Loader2, Upload, X, FileCheck2 } from 'lucide-react';

interface AdminFileUploadProps {
  bucket: 'gallery' | 'members' | 'documents' | 'general';
  folder: string;
  accept?: string;
  label?: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
}

export function AdminFileUpload({
  bucket,
  folder,
  accept = 'image/*',
  label = 'फाइल अपलोड गर्नुहोस्',
  currentUrl,
  onUploaded,
}: AdminFileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', bucket);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'फाइल अपलोड असफल भयो।');
        return;
      }
      onUploaded(data.url);
    } catch {
      setError('अपलोड गर्दा नेटवर्क समस्या देखियो।');
    } finally {
      setUploading(false);
    }
  };

  const isPdf =
    currentUrl?.toLowerCase().includes('.pdf') || accept.includes('pdf');

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl transition-colors">
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#1E3A8A]" />
              <span>अपलोड हुँदैछ...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-[#1E3A8A]" />
              <span>{label}</span>
            </>
          )}
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>

        {currentUrl && (
          <div className="flex items-center gap-2">
            {isPdf ? (
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>अपलोड गरिएको फाइल हेर्नुहोस्</span>
              </a>
            ) : (
              <img
                src={currentUrl}
                alt="पूर्वावलोकन"
                className="w-12 h-12 rounded-lg object-cover border border-slate-300"
              />
            )}
            <button
              type="button"
              onClick={() => onUploaded('')}
              title="हटाउनुहोस्"
              className="p-1.5 rounded-lg bg-red-50 text-[#B91C1C] hover:bg-red-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
