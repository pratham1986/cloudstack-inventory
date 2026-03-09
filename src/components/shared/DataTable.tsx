'use client';

import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, FolderOpen } from 'lucide-react';
import EmptyState from './EmptyState';

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface Props<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (row: T) => void;
  pageSize?: number;
}

export default function DataTable<T extends Record<string, any>>({
  data, columns, onRowClick, pageSize = 25
}: Props<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      const cmp = typeof av === 'number' ? av - (bv as number) : String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="overflow-x-auto border border-border rounded-b-xl bg-card shadow-sm -mt-[1px]">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-primary/20 bg-primary/[0.05]">
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`px-3.5 py-3 text-left font-semibold text-primary whitespace-nowrap text-[12px] font-[var(--font-body)] ${col.sortable !== false ? 'cursor-pointer select-none hover:text-primary/80 transition-colors' : ''} ${col.className || ''}`}
                  onClick={() => col.sortable !== false && toggleSort(col.key)}
                >
                  <span className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable !== false && (
                      sortKey === col.key
                        ? (sortDir === 'asc' ? <ChevronUp size={12} className="text-primary" /> : <ChevronDown size={12} className="text-primary" />)
                        : <ChevronsUpDown size={12} className="opacity-20" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3.5 py-6">
                  <EmptyState 
                    icon={FolderOpen} 
                    title="No records found" 
                    description="Try adjusting your filters or search query to find what you're looking for." 
                  />
                </td>
              </tr>
            ) : paged.map((row, i) => (
              <tr
                key={i}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-border/40 transition-colors duration-100 ${onRowClick ? 'cursor-pointer' : ''} hover:bg-muted/40 last:border-0`}
              >
                {columns.map((col, ci) => (
                  <td key={col.key} className={`px-3.5 py-2.5 whitespace-nowrap ${ci === 0 ? 'text-foreground font-medium' : 'text-foreground'} ${col.className || ''}`}>
                    {col.render ? col.render(row) : (row[col.key] ?? <span className="text-dim">—</span>)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3.5 text-xs text-muted-fg font-[var(--font-mono)]">
          <span>{sorted.length} records · page {page + 1} of {totalPages}</span>
          <div className="flex gap-1.5">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
              className="px-3.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-border-hover disabled:opacity-30 transition-all text-foreground/70 text-[12px] font-medium">
              Prev
            </button>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
              className="px-3.5 py-1.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-border-hover disabled:opacity-30 transition-all text-foreground/70 text-[12px] font-medium">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
