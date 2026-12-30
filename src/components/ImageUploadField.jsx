import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';

export default function ImageUploadField({ value, onChange, label = 'Image' }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [showUrl, setShowUrl] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice('');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
        credentials: 'same-origin'
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        onChange(data.url);
        setNotice(`Uploaded to ${data.provider === 'r2' ? 'Cloudflare R2' : 'Cloudinary'}!`);
      } else {
        setNotice(data.error || 'Upload service not connected yet.');
        setShowUrl(true);
      }
    } catch {
      setNotice('Upload failed. Check connection or Cloudinary/R2 env setup.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
        <button
          type="button"
          onClick={() => setShowUrl((v) => !v)}
          className="text-[10px] font-semibold text-sky-700 hover:underline cursor-pointer"
        >
          {showUrl ? 'Hide URL' : 'Paste URL'}
        </button>
      </div>

      <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-300 bg-slate-50">
        {value ? (
          <img src={value} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white shrink-0" />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-white border border-dashed border-slate-300 text-slate-400 flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="h-9 px-3.5 rounded-lg bg-[#0C1B33] hover:bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            {busy ? 'Uploading...' : 'Upload Image'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="h-9 px-2.5 rounded-lg bg-white border border-slate-300 text-slate-600 hover:text-red-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          )}
        </div>
      </div>

      {showUrl && (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://res.cloudinary.com/... (optional direct link)"
          className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs focus:border-sky-500 outline-none"
        />
      )}

      {notice && (
        <p className={`text-[11px] font-medium ${notice.startsWith('Uploaded') ? 'text-emerald-700' : 'text-amber-700'}`}>
          {notice}
        </p>
      )}
    </div>
  );
}
