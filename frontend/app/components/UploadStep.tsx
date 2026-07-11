'use client';
import { useCallback, useRef, useState } from 'react';

type Props = { onFileSelected: (file: File) => void };

export default function UploadStep({ onFileSelected }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please upload a .csv file');
      return;
    }
    onFileSelected(file);
  }, [onFileSelected]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="w-full cursor-pointer transition-all duration-200"
        style={{
          background: dragging
            ? 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)'
            : 'linear-gradient(135deg, #fafafa 0%, #f8fafc 100%)',
          border: `2px dashed ${dragging ? '#f97316' : '#e2e8f0'}`,
          borderRadius: '20px',
          padding: '56px 32px',
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl transition-all duration-200"
            style={{
              background: dragging
                ? 'linear-gradient(135deg, #f97316, #ea580c)'
                : 'linear-gradient(135deg, #fed7aa, #fdba74)',
              boxShadow: dragging ? '0 8px 25px rgba(249,115,22,0.35)' : '0 4px 15px rgba(249,115,22,0.15)',
              transform: dragging ? 'scale(1.1) translateY(-2px)' : 'scale(1)',
            }}
          >
            📂
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-slate-800">
              {dragging ? 'Release to upload' : 'Drop your CSV file here'}
            </p>
            <p className="text-sm text-slate-400 mt-1">
              or <span className="text-orange-500 font-semibold underline underline-offset-2">browse files</span> from your computer
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-sm">
            <span>📄</span>
            <span>Supported: <strong>.csv</strong> files only · Max <strong>5MB</strong></span>
          </div>
        </div>
      </div>

      {/* Compatible sources */}
      <div className="w-full">
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest text-center mb-4">
          Compatible with any CSV from
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '📘', label: 'Facebook Leads' },
            { icon: '🎯', label: 'Google Ads' },
            { icon: '📊', label: 'Excel Sheets' },
            { icon: '🏠', label: 'Real Estate CRM' },
            { icon: '📈', label: 'Sales Reports' },
            { icon: '🏢', label: 'Agency CSVs' },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs text-slate-600 font-medium hover:border-orange-200 hover:bg-orange-50 transition-all"
            >
              <span>{s.icon}</span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}