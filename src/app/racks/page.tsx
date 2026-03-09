'use client';
import { useEffect, useState, useCallback } from 'react';
import DataTable, { Column } from '@/components/shared/DataTable';
import FilterBar from '@/components/shared/FilterBar';
import StatusDot from '@/components/shared/StatusDot';
import Modal from '@/components/shared/Modal';
import { REGIONS, DEVICE_STATUSES } from '@/types/inventory';
import { Plus, HardDrive, Activity, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import { inputClass, labelClass, btnPrimary, btnOutline, btnDanger, addButton } from '@/lib/ui';

interface RackRow { [key: string]: any; }
const columns: Column<RackRow>[] = [
  { key: 'rack_id', label: 'Rack ID' }, { key: 'region', label: 'Region' }, { key: 'cloud_name', label: 'Cloud' },
  { key: 'floor', label: 'Floor' }, { key: 'room_hall', label: 'Room' }, { key: 'rack_type', label: 'Type' },
  { key: 'total_u', label: 'Total U' }, { key: 'used_u', label: 'Used U' },
  { key: 'available_u', label: 'Avail U', render: (r) => (r.total_u || 42) - (r.used_u || 0) },
  { key: 'usage', label: 'Utilization', sortable: false, render: (r) => {
    const pct = Math.round(((r.used_u || 0) / (r.total_u || 42)) * 100);
    const color = pct > 85 ? 'bg-danger' : pct > 60 ? 'bg-warning' : 'bg-success';
    return (
      <div className="flex items-center gap-2">
        <div className="w-16 bg-muted rounded-full h-1.5 overflow-hidden">
          <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[11px] font-[var(--font-mono)] text-muted-fg">{pct}%</span>
      </div>
    );
  }},
  { key: 'current_draw_kw', label: 'Power kW' },
  { key: 'status', label: 'Status', render: (r) => <StatusDot status={r.status} /> },
];
const filterOptions = [
  { key: 'region', label: 'All Regions', options: REGIONS },
  { key: 'status', label: 'All Statuses', options: DEVICE_STATUSES },
];
const formFields = [
  { key: 'site_id', label: 'Site ID' }, { key: 'region', label: 'Region', type: 'select', options: REGIONS },
  { key: 'city', label: 'City' }, { key: 'cloud_name', label: 'Cloud Name' },
  { key: 'floor', label: 'Floor' }, { key: 'room_hall', label: 'Room/Hall' },
  { key: 'rack_type', label: 'Rack Type' }, { key: 'total_u', label: 'Total U', type: 'number' },
  { key: 'used_u', label: 'Used U', type: 'number' },
  { key: 'power_feed_a_kw', label: 'Power A (kW)', type: 'number' },
  { key: 'power_feed_b_kw', label: 'Power B (kW)', type: 'number' },
  { key: 'max_power_kw', label: 'Max Power (kW)', type: 'number' },
  { key: 'current_draw_kw', label: 'Current Draw (kW)', type: 'number' },
  { key: 'cooling_zone', label: 'Cooling Zone' },
  { key: 'status', label: 'Status', type: 'select', options: DEVICE_STATUSES },
  { key: 'remarks', label: 'Remarks', type: 'textarea' },
];

export default function RacksPage() {
  const [data, setData] = useState<RackRow[]>([]); const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({}); const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RackRow | null>(null); const [form, setForm] = useState<Record<string, any>>({});
  const load = useCallback(async () => {
    const params = new URLSearchParams(); if (search) params.set('q', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setData(await (await fetch(`/api/racks?${params}`)).json());
  }, [search, filters]);
  useEffect(() => { load(); }, [load]);
  const openAdd = () => { setEditing(null); setForm({ total_u: 42 }); setModalOpen(true); };
  const openEdit = (row: RackRow) => { setEditing(row); setForm({ ...row }); setModalOpen(true); };
  const save = async () => {
    if (editing) await fetch(`/api/racks/${editing.rack_id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    else await fetch('/api/racks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModalOpen(false); load();
  };
  const del = async () => { if (editing && confirm(`Delete ${editing.rack_id}?`)) { await fetch(`/api/racks/${editing.rack_id}`, { method: 'DELETE' }); setModalOpen(false); load(); } };

  const liveCount = data.filter(d => ['Live', 'Active'].includes(d.status)).length;
  const avgUtil = data.length > 0 ? Math.round(data.reduce((acc, r) => acc + ((r.used_u || 0) / (r.total_u || 42)), 0) / data.length * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div><h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">Racks</h1><p className="text-sm text-muted-fg mt-1 font-medium">Physical rack inventory & utilization</p></div>
        <button onClick={openAdd} className={addButton}><Plus size={15} /> Add Rack</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="animate-fade-in stagger-1">
          <StatCard title="Total Racks" value={data.length} icon={HardDrive} iconColor="text-success" iconBg="bg-success/10" />
        </div>
        <div className="animate-fade-in stagger-2">
          <StatCard title="Live & Active" value={liveCount} icon={Activity} iconColor="text-primary" iconBg="bg-primary/10" badge={liveCount > 0 ? { text: 'Online', variant: 'primary' } : undefined} />
        </div>
        <div className="animate-fade-in stagger-3">
          <StatCard title="Avg Utilization" value={`${avgUtil}%`} subtitle="Space used across all racks" icon={AlertTriangle} iconColor={avgUtil > 80 ? 'text-danger' : 'text-warning'} iconBg={avgUtil > 80 ? 'bg-danger/10' : 'bg-warning/10'} badge={avgUtil > 80 ? { text: 'High Usage', variant: 'danger' } : undefined} />
        </div>
      </div>

      <FilterBar search={search} onSearchChange={setSearch} filters={filterOptions} filterValues={filters}
        onFilterChange={(k, v) => setFilters(f => ({ ...f, [k]: v }))} onClear={() => { setSearch(''); setFilters({}); }} count={data.length} />
      <DataTable data={data} columns={columns} onRowClick={openEdit} />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.rack_id}` : 'Add Rack'} wide>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.map(f => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className={labelClass}>{f.label}</label>
              {f.type === 'select' ? <select value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass}><option value="">Select...</option>{f.options!.map(o => <option key={o} value={o}>{o}</option>)}</select>
              : f.type === 'textarea' ? <textarea value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2} className={inputClass} />
              : <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value }))} className={inputClass} />}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
          <div>{editing && <button onClick={del} className={btnDanger}>Delete</button>}</div>
          <div className="flex gap-2"><button onClick={() => setModalOpen(false)} className={btnOutline}>Cancel</button><button onClick={save} className={btnPrimary}>{editing ? 'Update' : 'Create'}</button></div>
        </div>
      </Modal>
    </div>
  );
}
