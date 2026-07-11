type Step = 'upload' | 'preview' | 'importing' | 'results';
type Props = { current: Step };

const STEPS: { key: Step; label: string; icon: string }[] = [
  { key: 'upload',    label: 'Upload CSV',      icon: '↑' },
  { key: 'preview',   label: 'Preview Data',    icon: '⊞' },
  { key: 'importing', label: 'AI Processing',   icon: '✦' },
  { key: 'results',   label: 'View Results',    icon: '✓' },
];

const ORDER: Step[] = ['upload', 'preview', 'importing', 'results'];

export default function StepIndicator({ current }: Props) {
  const currentIndex = ORDER.indexOf(current);

  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between relative">
        {/* connector line */}
        <div className="absolute top-5 left-0 right-0 h-px bg-slate-200 z-0" />
        <div
          className="absolute top-5 left-0 h-px bg-gradient-to-r from-orange-400 to-orange-500 z-0 transition-all duration-700"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, i) => {
          const done   = i < currentIndex;
          const active = i === currentIndex;
          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 shadow-sm"
                style={{
                  backgroundColor: done ? '#f97316' : active ? '#fff7ed' : '#ffffff',
                  borderColor:     done || active ? '#f97316' : '#e2e8f0',
                  color:           done ? '#ffffff' : active ? '#f97316' : '#94a3b8',
                  boxShadow:       active ? '0 0 0 4px rgba(249,115,22,0.15)' : undefined,
                }}
              >
                {done ? '✓' : step.icon}
              </div>
              <span
                className="text-xs mt-2 font-semibold text-center leading-tight"
                style={{ color: active ? '#f97316' : done ? '#f97316' : '#94a3b8' }}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}