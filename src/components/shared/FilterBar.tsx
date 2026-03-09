'use client';

import { Search, X } from 'lucide-react';

export interface FilterOption {
  key: string;
  label: string;
  options: string[];
}

interface Props {
  search: string;
  onSearchChange: (val: string) => void;
  filters: FilterOption[];
  filterValues: Record<string, string>;
  onFilterChange: (key: string, val: string) => void;
  onClear: () => void;
  count?: number;
}

export default function FilterBar({
  search, onSearchChange, filters, filterValues, onFilterChange, onClear, count
}: Props) {
  const hasFilters = search || Object.values(filterValues).some(v => v);

  return (
    <div className="flex flex-wrap items-center gap-2.5 bg-card border border-border border-b-0 rounded-t-xl p-4 shadow-sm relative z-10">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="pl-9 pr-3 py-2 text-[13px] border border-border bg-card rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 text-foreground placeholder:text-dim transition-all"
        />
      </div>

      {filters.map(f => {
        const isActive = !!filterValues[f.key];
        return (
          <select
            key={f.key}
            value={filterValues[f.key] || ''}
            onChange={e => onFilterChange(f.key, e.target.value)}
            className={`px-3 py-2 text-[13px] border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all cursor-pointer appearance-none pr-8 bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20class%3D%22lucide%20lucide-chevron-down%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[position:right_10px_center] bg-no-repeat ${
              isActive 
                ? 'bg-primary/5 border-primary/30 text-primary font-medium' 
                : 'bg-surface border-border text-foreground/80 hover:bg-muted'
            }`}
          >
            <option value="">{f.label}</option>
            {f.options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        );
      })}

      {hasFilters && (
        <button onClick={onClear} className="flex items-center gap-1.5 px-3 py-2 text-[13px] text-muted-fg hover:text-danger transition-colors">
          <X size={13} /> Clear
        </button>
      )}

      {count !== undefined && (
        <span className="text-[11px] text-dim ml-auto font-[var(--font-mono)]">{count} records</span>
      )}
    </div>
  );
}
