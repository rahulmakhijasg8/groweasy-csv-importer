'use client';
import Papa from 'papaparse';
import { useState } from 'react';
import ImportingStep from './components/ImportingStep';
import PreviewStep from './components/PreviewStep';
import ResultsStep from './components/ResultsStep';
import StepIndicator from './components/StepIndicator';
import UploadStep from './components/UploadStep';
import { ImportResult, Step } from './types';

export default function Home() {
  const [step, setStep]       = useState<Step>('upload');
  const [file, setFile]       = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows]       = useState<Record<string, unknown>[]>([]);
  const [result, setResult]   = useState<ImportResult | null>(null);
  const [error, setError]     = useState<string | null>(null);

  function handleFileSelected(f: File) {
    setFile(f);
    setError(null);
    Papa.parse<Record<string, unknown>>(f, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: ({ data, meta }) => {
        setHeaders(meta.fields ?? Object.keys(data[0] ?? {}));
        setRows(data);
        setStep('preview');
      },
      error: () => setError('Failed to parse CSV. Please check the file and try again.'),
    });
  }

  async function handleConfirm() {
    if (!file) return;
    setStep('importing');
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/import`, {
        method: 'POST',
        body: form,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error((err as { error?: string }).error ?? 'Import failed');
      }
      setResult((await res.json()) as ImportResult);
      setStep('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStep('preview');
    }
  }

  function handleReset() {
    setStep('upload'); setFile(null);
    setHeaders([]); setRows([]);
    setResult(null); setError(null);
  }

  return (
    <main className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}>
      {/* Ambient blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f97316, transparent)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f97316, transparent)' }} />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-start pt-10 px-4 pb-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
            style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', color: '#fb923c' }}>
            🌱 GrowEasy CRM
          </div>
          <h1 className="text-5xl font-black text-white leading-tight">
            AI-Powered
            <span className="block" style={{
              background: 'linear-gradient(135deg, #f97316, #fb923c)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              CSV Importer
            </span>
          </h1>
          <p className="text-slate-400 mt-4 text-base max-w-md mx-auto leading-relaxed">
            Upload any lead CSV — our Gemini AI intelligently maps it into GrowEasy CRM format
          </p>
        </div>

        {/* Main card */}
        <div className="w-full max-w-4xl rounded-3xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

          {/* Card header */}
          <div className="px-8 pt-8 pb-0">
            <StepIndicator current={step} />
          </div>

          {/* Card body */}
          <div className="p-8 rounded-3xl mx-3 mb-3"
            style={{ background: '#ffffff' }}>

            {error && (
              <div className="mb-6 flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium"
                style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>
                <span className="text-base">⚠️</span>
                {error}
              </div>
            )}

            {step === 'upload'    && <UploadStep onFileSelected={handleFileSelected} />}
            {step === 'preview'   && file && (
              <PreviewStep file={file} headers={headers} rows={rows} onConfirm={handleConfirm} onBack={handleReset} />
            )}
            {step === 'importing' && file && <ImportingStep filename={file.name} />}
            {step === 'results'   && result && (
              <ResultsStep result={result} filename={file?.name ?? ''} onReset={handleReset} />
            )}
          </div>
        </div>

        <p className="text-slate-600 text-xs mt-6">
          Powered by Gemini AI · Built for GrowEasy CRM
        </p>
      </div>
    </main>
  );
}