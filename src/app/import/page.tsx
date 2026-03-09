'use client';
import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, Database } from 'lucide-react';

export default function ImportPage() {
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: Record<string, number>; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setImporting(true); setResult(null);
    const formData = new FormData(); formData.append('file', file);
    try { setResult(await (await fetch('/api/import', { method: 'POST', body: formData })).json()); }
    catch { setResult({ imported: {}, errors: ['Upload failed'] }); }
    setImporting(false);
  };
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); };
  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) handleFile(f); };

  return (
    <div>
      <div className="mb-6 animate-fade-in">
        <h1 className="text-xl font-bold">Import Excel</h1>
        <p className="text-sm text-muted-fg mt-0.5">Upload inventory data from spreadsheet</p>
      </div>
      <div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-14 text-center cursor-pointer transition-all duration-200 animate-fade-in stagger-1
          ${dragging ? 'border-primary/50 bg-primary-muted' : 'border-border hover:border-border-hover hover:bg-muted/30'}
          ${importing ? 'pointer-events-none opacity-50' : ''}`}>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={onSelect} className="hidden" />
        <div className="w-14 h-14 rounded-xl bg-muted border border-border flex items-center justify-center mx-auto mb-5">
          {importing ? <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> : <Upload size={24} className="text-primary/60" />}
        </div>
        <p className="text-sm font-medium">{importing ? 'Importing...' : 'Drop Excel file here or click to browse'}</p>
        <p className="text-xs text-muted-fg mt-2">.xlsx with sheets: Cloud Sites, Servers, Network Devices, Racks, Software</p>
      </div>
      {result && (
        <div className="mt-5 bg-card border border-border rounded-xl p-5 shadow-card animate-slide-up">
          <h2 className="text-sm font-semibold mb-4 flex items-center gap-2 text-success"><CheckCircle size={16} /> Import Complete</h2>
          <div className="space-y-2 mb-4">
            {Object.entries(result.imported).map(([sheet, count]) => (
              <div key={sheet} className="flex items-center gap-3 py-1.5 border-b border-border/50 last:border-0">
                <FileSpreadsheet size={14} className="text-success/60" />
                <span className="text-[13px] flex-1">{sheet}</span>
                <span className="text-sm font-[var(--font-mono)] font-bold text-success">{count}</span>
              </div>
            ))}
          </div>
          {result.errors.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <h3 className="text-xs text-danger flex items-center gap-1.5 mb-2 font-medium"><AlertCircle size={12} /> {result.errors.length} Errors</h3>
              <div className="bg-danger-muted border border-danger/15 rounded-lg p-3 text-[11px] text-danger/80 font-[var(--font-mono)] max-h-32 overflow-y-auto space-y-1">
                {result.errors.map((e, i) => <div key={i}>{e}</div>)}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="mt-5 bg-card border border-border rounded-xl p-5 shadow-card animate-fade-in stagger-2">
        <h3 className="text-[11px] uppercase tracking-[0.1em] font-[var(--font-mono)] text-muted-fg mb-3 flex items-center gap-2 font-medium"><Database size={12} /> Schema Reference</h3>
        <p className="text-[13px] text-subtle leading-relaxed">
          Sheets must be named: <span className="text-primary font-medium">Cloud Sites</span>, <span className="text-primary font-medium">Servers</span>, <span className="text-primary font-medium">Network Devices</span>, <span className="text-primary font-medium">Racks</span>, <span className="text-primary font-medium">Software</span>. Headers use snake_case. Existing records with matching IDs will be updated (upsert).
        </p>
      </div>
    </div>
  );
}
