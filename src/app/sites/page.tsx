'use client';

import { useEffect, useState, useCallback } from 'react';
import DataTable, { Column } from '@/components/shared/DataTable';
import FilterBar from '@/components/shared/FilterBar';
import StatusDot from '@/components/shared/StatusDot';
import Modal from '@/components/shared/Modal';
import { REGIONS, OEMS, SITE_STATUSES, FUNCTIONS } from '@/types/inventory';
import { Plus, Cloud, Activity, MapPin } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import { inputClass, labelClass, btnPrimary, btnOutline, btnDanger, addButton } from '@/lib/ui';

interface Site { [key: string]: any; }

const columns: Column<Site>[] = [
  { key: 'site_id', label: 'Site ID' }, { key: 'region', label: 'Region' }, { key: 'city', label: 'City' },
  { key: 'location_idc', label: 'Location' }, { key: 'oem', label: 'OEM' }, { key: 'function', label: 'Function' },
  { key: 'cloud_platform', label: 'Platform' },
  { key: 'status', label: 'Status', render: (r) => <StatusDot status={r.status} /> },
  { key: 'cloud_name', label: 'Cloud Name' },
  { key: 'total_servers', label: 'Servers' }, { key: 'total_switches', label: 'Switches' }, { key: 'total_racks', label: 'Racks' },
];

const filterOptions = [
  { key: 'region', label: 'All Regions', options: REGIONS },
  { key: 'oem', label: 'All OEMs', options: OEMS },
  { key: 'status', label: 'All Statuses', options: SITE_STATUSES },
];

const formFields = [
  { key: 'region', label: 'Region', type: 'select', options: REGIONS },
  { key: 'city', label: 'City' }, { key: 'location_idc', label: 'Location/IDC' },
  { key: 'oem', label: 'OEM', type: 'select', options: OEMS },
  { key: 'function', label: 'Function', type: 'select', options: FUNCTIONS },
  { key: 'cloud_platform', label: 'Cloud Platform' }, { key: 'cloud_version', label: 'Cloud Version' },
  { key: 'status', label: 'Status', type: 'select', options: SITE_STATUSES },
  { key: 'cloud_name', label: 'Cloud Name' }, { key: 'contact_person', label: 'Contact Person' },
  { key: 'total_servers', label: 'Total Servers', type: 'number' },
  { key: 'total_switches', label: 'Total Switches', type: 'number' },
  { key: 'remarks', label: 'Remarks', type: 'textarea' },
];

export default function SitesPage() {
  const [data, setData] = useState<Site[]>([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setData(await (await fetch(`/api/sites?${params}`)).json());
  }, [search, filters]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm({ status: 'Planning' }); setModalOpen(true); };
  const openEdit = (row: Site) => { setEditing(row); setForm({ ...row }); setModalOpen(true); };

  const save = async () => {
    if (editing) await fetch(`/api/sites/${editing.site_id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    else await fetch('/api/sites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModalOpen(false); load();
  };

  const del = async () => {
    if (editing && confirm(`Delete site ${editing.site_id}?`)) {
      await fetch(`/api/sites/${editing.site_id}`, { method: 'DELETE' }); setModalOpen(false); load();
    }
  };

  const liveCount = data.filter(d => ['Live', 'Active'].includes(d.status)).length;
  const uniqueRegions = new Set(data.map(d => d.region)).size;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div><h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">Cloud Sites</h1><p className="text-sm text-muted-fg mt-1 font-medium">Infrastructure deployment locations</p></div>
        <button onClick={openAdd} className={addButton}><Plus size={15} /> Add Site</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="animate-fade-in stagger-1">
          <StatCard title="Total Sites" value={data.length} icon={Cloud} iconColor="text-primary" iconBg="bg-primary/10" />
        </div>
        <div className="animate-fade-in stagger-2">
          <StatCard title="Live Sites" value={liveCount} icon={Activity} iconColor="text-success" iconBg="bg-success/10" badge={liveCount > 0 ? { text: 'Operational', variant: 'success' } : undefined} />
        </div>
        <div className="animate-fade-in stagger-3">
          <StatCard title="Regions Covered" value={uniqueRegions} icon={MapPin} iconColor="text-purple" iconBg="bg-purple/10" />
        </div>
      </div>

      <FilterBar search={search} onSearchChange={setSearch} filters={filterOptions} filterValues={filters}
        onFilterChange={(k, v) => setFilters(f => ({ ...f, [k]: v }))} onClear={() => { setSearch(''); setFilters({}); }} count={data.length} />
      <DataTable data={data} columns={columns} onRowClick={openEdit} />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.site_id}` : 'Add Site'} wide>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.map(f => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className={labelClass}>{f.label}</label>
              {f.type === 'select' ? (
                <select value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass}>
                  <option value="">Select...</option>{f.options!.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2} className={inputClass} />
              ) : (
                <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value }))} className={inputClass} />
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
          <div>{editing && <button onClick={del} className={btnDanger}>Delete</button>}</div>
          <div className="flex gap-2">
            <button onClick={() => setModalOpen(false)} className={btnOutline}>Cancel</button>
            <button onClick={save} className={btnPrimary}>{editing ? 'Update' : 'Create'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
