'use client';
import { useEffect, useState, useCallback } from 'react';
import DataTable, { Column } from '@/components/shared/DataTable';
import FilterBar from '@/components/shared/FilterBar';
import { REGIONS } from '@/types/inventory';

interface EolRow { [key: string]: any; }
const riskStyles: Record<string, string> = {
  EXPIRED: 'bg-danger-muted text-danger border-danger/20',
  CRITICAL: 'bg-danger-muted text-danger border-danger/15',
  HIGH: 'bg-orange-muted text-orange border-orange/15',
  MEDIUM: 'bg-warning-muted text-warning border-warning/15',
  LOW: 'bg-success-muted text-success border-success/15',
};
const typeStyles: Record<string, string> = {
  Server: 'bg-purple/10 text-purple border-purple/15',
  Network: 'bg-accent/10 text-accent border-accent/15',
  Software: 'bg-warning/10 text-warning border-warning/15',
};

const columns: Column<EolRow>[] = [
  { key: 'asset_type', label: 'Type', render: (r) => <span className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-[var(--font-mono)] font-medium ${typeStyles[r.asset_type] || ''}`}>{r.asset_type}</span> },
  { key: 'asset_id', label: 'Asset ID' }, { key: 'region', label: 'Region' }, { key: 'cloud_name', label: 'Cloud' },
  { key: 'name', label: 'Name' }, { key: 'model', label: 'Model/Ver' }, { key: 'serial_number', label: 'Serial' },
  { key: 'eos_date', label: 'EOS Date' }, { key: 'eol_date', label: 'EOL Date' }, { key: 'warranty_expiry', label: 'Warranty' },
  { key: 'days_until_eol', label: 'Days Left', render: (r) => {
    const d = r.days_until_eol;
    if (d === null || d === undefined) return <span className="text-dim">-</span>;
    return <span className={`font-[var(--font-mono)] font-bold ${d < 0 ? 'text-danger' : d < 90 ? 'text-orange' : d < 180 ? 'text-warning' : 'text-success'}`}>{d}d</span>;
  }},
  { key: 'risk_level', label: 'Risk', render: (r) => <span className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-[var(--font-mono)] font-medium ${riskStyles[r.risk_level] || 'bg-muted text-dim border-border'}`}>{r.risk_level}</span> },
];

const RISK_LEVELS = ['EXPIRED', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const ASSET_TYPES = ['Server', 'Network', 'Software'];
const riskCardConfig: Record<string, { text: string; border: string; bg: string }> = {
  EXPIRED: { text: 'text-danger', border: 'border-danger/25', bg: 'bg-danger-muted' },
  CRITICAL: { text: 'text-danger/80', border: 'border-danger/15', bg: 'bg-danger-muted' },
  HIGH: { text: 'text-orange', border: 'border-orange/15', bg: 'bg-orange-muted' },
  MEDIUM: { text: 'text-warning', border: 'border-warning/15', bg: 'bg-warning-muted' },
  LOW: { text: 'text-success', border: 'border-success/15', bg: 'bg-success-muted' },
};

export default function EosEolPage() {
  const [data, setData] = useState<EolRow[]>([]); const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    const params = new URLSearchParams(); if (search) params.set('q', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const json = await (await fetch(`/api/eos-eol?${params}`)).json();
    setData(json.items || []);
  }, [search, filters]);
  useEffect(() => { load(); }, [load]);

  const riskCounts = RISK_LEVELS.reduce((acc, level) => { acc[level] = data.filter(r => r.risk_level === level).length; return acc; }, {} as Record<string, number>);
  const filterOptions = [
    { key: 'region', label: 'All Regions', options: REGIONS },
    { key: 'risk_level', label: 'All Risk Levels', options: RISK_LEVELS },
    { key: 'asset_type', label: 'All Types', options: ASSET_TYPES },
  ];

  return (
    <div>
      <div className="mb-5 animate-fade-in">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">EOS/EOL Tracker</h1>
        <p className="text-sm text-muted-fg mt-1 font-medium">End-of-support & end-of-life risk monitoring</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {RISK_LEVELS.map((level, i) => {
          const c = riskCardConfig[level];
          return (
            <button key={level} onClick={() => setFilters(f => f.risk_level === level ? {} : { ...f, risk_level: level })}
              className={`p-4 rounded-xl border text-center transition-all hover-lift animate-fade-in ${c.bg} ${
                filters.risk_level === level ? `ring-2 ring-primary/30 ${c.border}` : `${c.border} hover:border-border-hover`
              } stagger-${i + 1}`}>
              <div className={`text-2xl font-bold font-[var(--font-mono)] ${c.text}`}>{riskCounts[level]}</div>
              <div className="text-[10px] text-muted-fg mt-1 font-[var(--font-mono)] uppercase tracking-widest">{level}</div>
            </button>
          );
        })}
      </div>
      <FilterBar search={search} onSearchChange={setSearch} filters={filterOptions} filterValues={filters}
        onFilterChange={(k, v) => setFilters(f => ({ ...f, [k]: v }))} onClear={() => { setSearch(''); setFilters({}); }} count={data.length} />
      <DataTable data={data} columns={columns} />
    </div>
  );
}
