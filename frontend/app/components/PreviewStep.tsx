'use client';
import DataTable from './DataTable';

type Props = {
  file: File;
  headers: string[];
  rows: Record<string, unknown>[];
  onConfirm: () => void;
  onBack: () => void;
};

export default function PreviewStep({ file, headers, rows, onConfirm, onBack }: Props) {
  const fileSizeKb = (file.size / 1024).toFixed(1);

  return (
    <div className="flex flex-col gap-6">
      {/* File info bar */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
            style={{ background: 'linear-gradient(135deg, #fed7aa, #fb923c)' }}>
            📄
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{file.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {fileSizeKb} KB · {rows.length} rows · {headers.length} columns detected
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse inline-block" />
          No AI yet — raw preview
        </div>
      </div>

      {/* Column chips */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
          Detected Columns ({headers.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {headers.map((h) => (
            <span key={h}
              className="px-3 py-1 rounded-full text-xs font-medium border"
              style={{ background: '#fff7ed', borderColor: '#fed7aa', color: '#c2410c' }}>
              {h}
            </span>
          ))}
        </div>
      </div>

      <DataTable headers={headers} rows={rows} maxHeight="360px" />

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3">
          <p className="text-xs text-slate-400">
            AI will map <strong className="text-slate-600">{rows.length} rows</strong> into CRM format
          </p>
          <button
            onClick={onConfirm}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold transition-all shadow-md hover:shadow-lg"
            style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
          >
            Confirm & Import
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}