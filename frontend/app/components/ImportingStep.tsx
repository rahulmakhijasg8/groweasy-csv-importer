const STAGES = [
  { icon: '📄', label: 'Parsing CSV structure',          sub: 'Reading headers and rows'            },
  { icon: '🧠', label: 'Sending to Gemini AI',           sub: 'Batching records for extraction'     },
  { icon: '🔍', label: 'Mapping fields intelligently',   sub: 'Matching columns to CRM schema'      },
  { icon: '✅', label: 'Validating extracted records',   sub: 'Enforcing rules and enum values'     },
];

export default function ImportingStep({ filename }: { filename: string }) {
  return (
    <div className="flex flex-col items-center gap-8 py-6">
      {/* Spinner */}
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 rounded-full"
          style={{ background: 'linear-gradient(135deg, #fff7ed, #ffedd5)' }} />
        <svg className="absolute inset-0 w-24 h-24 animate-spin" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="40" fill="none" stroke="#fed7aa" strokeWidth="4" />
          <circle cx="48" cy="48" r="40" fill="none" stroke="#f97316" strokeWidth="4"
            strokeDasharray="180 72" strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
      </div>

      <div className="text-center">
        <p className="text-2xl font-bold text-slate-800">AI is working its magic</p>
        <p className="text-sm text-slate-400 mt-2">
          Processing <span className="font-semibold text-slate-600">{filename}</span> with Gemini
        </p>
      </div>

      {/* Stage list */}
      <div className="w-full max-w-md flex flex-col gap-3">
        {STAGES.map((stage, i) => (
          <div
            key={i}
            className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3"
            style={{ animationDelay: `${i * 150}ms` }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #fff7ed, #fed7aa)' }}>
              {stage.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700">{stage.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{stage.sub}</p>
            </div>
            <div className="w-4 h-4 rounded-full border-2 border-orange-300 border-t-orange-500 animate-spin flex-shrink-0" />
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-400 text-center max-w-xs">
        This may take a few seconds depending on the number of rows and AI batch processing.
      </p>
    </div>
  );
}