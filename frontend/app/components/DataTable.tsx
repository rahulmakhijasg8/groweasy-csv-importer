type Props = {
  headers: string[];
  rows: Record<string, unknown>[];
  maxHeight?: string;
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  GOOD_LEAD_FOLLOW_UP: { bg: '#dcfce7', text: '#15803d' },
  DID_NOT_CONNECT:     { bg: '#fef9c3', text: '#854d0e' },
  BAD_LEAD:            { bg: '#fee2e2', text: '#b91c1c' },
  SALE_DONE:           { bg: '#dbeafe', text: '#1d4ed8' },
};

export default function DataTable({ headers, rows, maxHeight = '420px' }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-auto" style={{ maxHeight }}>
        <table className="min-w-full text-sm border-collapse">
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
              <th className="px-4 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-12 sticky left-0"
                style={{ background: '#1e293b' }}>#</th>
              {headers.map((h) => (
                <th key={h}
                  className="px-4 py-3.5 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider whitespace-nowrap">
                  {h.replace(/_/g, ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-slate-100 hover:bg-orange-50 transition-colors duration-100"
                style={{ backgroundColor: i % 2 === 0 ? '#ffffff' : '#f8fafc' }}
              >
                <td className="px-4 py-3 text-xs text-slate-400 font-mono sticky left-0"
                  style={{ backgroundColor: i % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                  {i + 1}
                </td>
                {headers.map((h) => {
                  const val = String(row[h] ?? '');
                  const statusColor = STATUS_COLORS[val];
                  return (
                    <td key={h} className="px-4 py-3 text-slate-700 whitespace-nowrap max-w-[200px] truncate">
                      {statusColor ? (
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: statusColor.bg, color: statusColor.text }}
                        >
                          {val}
                        </span>
                      ) : val || (
                        <span className="text-slate-300 italic text-xs">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-5 py-2.5 flex items-center justify-between"
        style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <span className="text-xs text-slate-500 font-medium">{rows.length} record{rows.length !== 1 ? 's' : ''}</span>
        <span className="text-xs text-slate-400">{headers.length} columns</span>
      </div>
    </div>
  );
}