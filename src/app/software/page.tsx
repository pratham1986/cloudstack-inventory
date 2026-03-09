'use client';
import { useEffect, useState, useCallback } from 'react';
import DataTable, { Column } from '@/components/shared/DataTable';
import FilterBar from '@/components/shared/FilterBar';
import StatusDot from '@/components/shared/StatusDot';
import RiskBadge from '@/components/shared/RiskBadge';
import Modal from '@/components/shared/Modal';
import { REGIONS, NODE_TYPES, DEVICE_STATUSES } from '@/types/inventory';
import { Plus, Package, Activity, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import { inputClass, labelClass, btnPrimary, btnOutline, btnDanger, addButton } from '@/lib/ui';

interface SwRow { [key: string]: any; }
const VENDORS = ['Nokia', 'Ericsson', 'CNCF', 'Huawei', 'Red Hat', 'Cisco', 'Microsoft', 'Oracle'];
const columns: Column<SwRow>[] = [
  { key: 'sw_id', label: 'SW ID' }, { key: 'region', label: 'Region' }, { key: 'cloud_name', label: 'Cloud' },
  { key: 'component_name', label: 'Component' }, { key: 'version', label: 'Version' }, { key: 'vendor', label: 'Vendor' },
  { key: 'node_type', label: 'Node Type' }, { key: 'license_type', label: 'License' }, { key: 'license_qty', label: 'Qty' },
  { key: 'license_expiry', label: 'License Exp' }, { key: 'support_expiry', label: 'Support Exp' },
  { key: 'eol_date', label: 'EOL Risk', render: (r) => <RiskBadge eolDate={r.eol_date} /> },
  { key: 'status', label: 'Status', render: (r) => <StatusDot status={r.status} /> },
];
const filterOptions = [
  { key: 'region', label: 'All Regions', options: REGIONS },
  { key: 'vendor', label: 'All Vendors', options: VENDORS },
  { key: 'status', label: 'All Statuses', options: DEVICE_STATUSES },
];
const formFields = [
  { key: 'site_id', label: 'Site ID' }, { key: 'region', label: 'Region', type: 'select', options: REGIONS },
  { key: 'city', label: 'City' }, { key: 'cloud_name', label: 'Cloud Name' },
  { key: 'component_name', label: 'Component' }, { key: 'version', label: 'Version' },
  { key: 'patch_level', label: 'Patch Level' }, { key: 'vendor', label: 'Vendor', type: 'select', options: VENDORS },
  { key: 'node_type', label: 'Node Type', type: 'select', options: NODE_TYPES },
  { key: 'license_type', label: 'License Type' }, { key: 'license_qty', label: 'License Qty', type: 'number' },
  { key: 'license_expiry', label: 'License Expiry', type: 'date' },
  { key: 'support_contract_id', label: 'Support Contract' }, { key: 'support_expiry', label: 'Support Expiry', type: 'date' },
  { key: 'eos_date', label: 'EOS Date', type: 'date' }, { key: 'eol_date', label: 'EOL Date', type: 'date' },
  { key: 'latest_version', label: 'Latest Version' }, { key: 'upgrade_planned', label: 'Upgrade Planned' },
  { key: 'status', label: 'Status', type: 'select', options: DEVICE_STATUSES },
  { key: 'remarks', label: 'Remarks', type: 'textarea' },
];

export default function SoftwarePage() {
  const [data, setData] = useState<SwRow[]>([]); const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({}); const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SwRow | null>(null); const [form, setForm] = useState<Record<string, any>>({});
  const load = useCallback(async () => {
    const params = new URLSearchParams(); if (search) params.set('q', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setData(await (await fetch(`/api/software?${params}`)).json());
  }, [search, filters]);
  useEffect(() => { load(); }, [load]);
  const openAdd = () => { setEditing(null); setForm({}); setModalOpen(true); };
  const openEdit = (row: SwRow) => { setEditing(row); setForm({ ...row }); setModalOpen(true); };
  const save = async () => {
    if (editing) await fetch(`/api/software/${editing.sw_id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    else await fetch('/api/software', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModalOpen(false); load();
  };
  const del = async () => { if (editing && confirm(`Delete ${editing.sw_id}?`)) { await fetch(`/api/software/${editing.sw_id}`, { method: 'DELETE' }); setModalOpen(false); load(); } };

  const activeLicenses = data.filter(d => ['Live', 'Active'].includes(d.status)).length;
  const criticalEol = data.filter(d => {
    if (!d.eol_date) return false;
    const diff = new Date(d.eol_date).getTime() - new Date().getTime();
    return diff < 90 * 24 * 60 * 60 * 1000; // < 90 days
  }).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div><h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">Software & Licenses</h1><p className="text-sm text-muted-fg mt-1 font-medium">Platform software & license tracking</p></div>
        <button onClick={openAdd} className={addButton}><Plus size={15} /> Add Software</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="animate-fade-in stagger-1">
          <StatCard title="Total Software" value={data.length} icon={Package} iconColor="text-warning" iconBg="bg-warning/10" />
        </div>
        <div className="animate-fade-in stagger-2">
          <StatCard title="Active Deployments" value={activeLicenses} icon={Activity} iconColor="text-primary" iconBg="bg-primary/10" badge={activeLicenses > 0 ? { text: 'In Use', variant: 'primary' } : undefined} />
        </div>
        <div className="animate-fade-in stagger-3">
          <StatCard title="EOL Risk" value={criticalEol} subtitle="< 90 days or Expired" icon={AlertTriangle} iconColor="text-danger" iconBg="bg-danger/10" badge={criticalEol > 0 ? { text: 'Warning', variant: 'danger' } : undefined} />
        </div>
      </div>

      <FilterBar search={search} onSearchChange={setSearch} filters={filterOptions} filterValues={filters}
        onFilterChange={(k, v) => setFilters(f => ({ ...f, [k]: v }))} onClear={() => { setSearch(''); setFilters({}); }} count={data.length} />
      <DataTable data={data} columns={columns} onRowClick={openEdit} />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.sw_id}` : 'Add Software'} wide>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.map(f => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className={labelClass}>{f.label}</label>
              {f.type === 'select' ? <select value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass}><option value="">Select...</option>{f.options!.map(o => <option key={o} value={o}>{o}</option>)}</select>
              : f.type === 'textarea' ? <textarea value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2} className={inputClass} />
              : <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: f.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value }))} className={inputClass} />}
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
