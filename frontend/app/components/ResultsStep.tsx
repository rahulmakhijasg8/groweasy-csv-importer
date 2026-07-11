'use client';
import { ImportResult } from '../types';
import { CRM_FIELD_ORDER } from '../utils/crm-fields';
import DataTable from './DataTable';

type Props = { result: ImportResult; filename: string; onReset: () => void };

export default function ResultsStep({ result, filename, onReset }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* Success banner */}
      <div className="rounded-2xl p-5 flex items-center gap-4"
        style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1px solid #bbf7d0' }}>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)' }}>
          🎉
        </div>
        <div>
          <p className="font-bold text-green-800 text-base">Import Complete!</p>
          <p className="text-sm text-green-600 mt-0.5">
            <strong>{filename}</strong> has been processed and mapped to GrowEasy CRM format.
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
  {[
    { label: 'Total Rows',  value: result.totalRows,     icon: '📋', bg: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8', sub: '#3b82f6' },
    { label: 'Imported',    value: result.totalImported, icon: '✅', bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', sub: '#22c55e' },
    { label: 'Skipped',     value: result.totalSkipped,  icon: '⚠️', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c', sub: '#ef4444' },
  ].map((card) => (
    <div key={card.label} className="rounded-2xl p-5 text-center"
      style={{ background: card.bg, border: `1px solid ${card.border}` }}>
      <p className="text-3xl font-black mb-1" style={{ color: card.text }}>{card.value}</p>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: card.sub }}>{card.label}</p>
    </div>
  ))}
</div>

      {/* Imported records */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1 h-5 rounded-full bg-green-500" />
          <h3 className="text-sm font-bold text-slate-700">
            Imported Records
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold"
              style={{ background: '#dcfce7', color: '#15803d' }}>
              {result.totalImported}
            </span>
          </h3>
        </div>
        <DataTable
          headers={CRM_FIELD_ORDER as unknown as string[]}
          rows={result.records as unknown as Record<string, unknown>[]}
          maxHeight="380px"
        />
      </div>

      {/* Skipped records */}
      {result.skipped.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-5 rounded-full bg-red-400" />
            <h3 className="text-sm font-bold text-slate-700">
              Skipped Records
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: '#fee2e2', color: '#b91c1c' }}>
                {result.totalSkipped}
              </span>
            </h3>
          </div>
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: '#fecaca' }}>
            {result.skipped.map((s, i) => (
  <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b last:border-0"
    style={{ background: i % 2 === 0 ? '#fff5f5' : '#fef2f2', borderColor: '#fee2e2' }}>
    <span className="px-2.5 py-1 rounded-lg text-xs font-bold flex-shrink-0"
      style={{ background: '#fee2e2', color: '#b91c1c' }}>
      Row {s.rowIndex}
    </span>
    <span className="text-sm text-red-500 font-medium">{s.reason}</span>
  </div>
))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <p className="text-xs text-slate-400">
          Successfully mapped <strong className="text-slate-600">{result.totalImported}</strong> leads into GrowEasy CRM format
        </p>
        <button
          onClick={onReset}
          className="px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-md hover:shadow-lg transition-all"
          style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
        >
          Import Another File
        </button>
      </div>
    </div>
  );
}