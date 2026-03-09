'use client';
import { useEffect, useState, useCallback } from 'react';
import DataTable, { Column } from '@/components/shared/DataTable';
import FilterBar from '@/components/shared/FilterBar';
import StatusDot from '@/components/shared/StatusDot';
import RiskBadge from '@/components/shared/RiskBadge';
import Modal from '@/components/shared/Modal';
import { REGIONS, DEVICE_TYPES, DEVICE_STATUSES, OEMS } from '@/types/inventory';
import { Plus, Network as NetworkIcon, Activity, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';
import { inputClass, labelClass, btnPrimary, btnOutline, btnDanger, addButton } from '@/lib/ui';

interface NetRow { [key: string]: any; }
const columns: Column<NetRow>[] = [
  { key: 'device_id', label: 'Device ID' }, { key: 'region', label: 'Region' }, { key: 'cloud_name', label: 'Cloud' },
  { key: 'device_type', label: 'Type' }, { key: 'device_name', label: 'Name' }, { key: 'oem', label: 'OEM' },
  { key: 'model', label: 'Model' }, { key: 'mgmt_ip', label: 'Mgmt IP' }, { key: 'firmware_version', label: 'Firmware' },
  { key: 'serial_number', label: 'Serial' },
  { key: 'eol_date', label: 'EOL Risk', render: (r) => <RiskBadge eolDate={r.eol_date} /> },
  { key: 'status', label: 'Status', render: (r) => <StatusDot status={r.status} /> },
];
const filterOptions = [
  { key: 'region', label: 'All Regions', options: REGIONS },
  { key: 'device_type', label: 'All Types', options: DEVICE_TYPES },
  { key: 'status', label: 'All Statuses', options: DEVICE_STATUSES },
];
const formFields = [
  { key: 'site_id', label: 'Site ID' }, { key: 'region', label: 'Region', type: 'select', options: REGIONS },
  { key: 'city', label: 'City' }, { key: 'cloud_name', label: 'Cloud Name' },
  { key: 'device_type', label: 'Device Type', type: 'select', options: DEVICE_TYPES },
  { key: 'device_name', label: 'Device Name' }, { key: 'oem', label: 'OEM', type: 'select', options: OEMS },
  { key: 'model', label: 'Model' }, { key: 'serial_number', label: 'Serial Number' },
  { key: 'mgmt_ip', label: 'Mgmt IP' }, { key: 'port_count', label: 'Port Count', type: 'number' },
  { key: 'port_speed', label: 'Port Speed' }, { key: 'uplink_config', label: 'Uplink Config' },
  { key: 'firmware_version', label: 'Firmware' }, { key: 'rack_id', label: 'Rack ID' },
  { key: 'eos_date', label: 'EOS Date', type: 'date' }, { key: 'eol_date', label: 'EOL Date', type: 'date' },
  { key: 'warranty_expiry', label: 'Warranty Expiry', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: DEVICE_STATUSES },
  { key: 'remarks', label: 'Remarks', type: 'textarea' },
];

export default function NetworkPage() {
  const [data, setData] = useState<NetRow[]>([]); const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({}); const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NetRow | null>(null); const [form, setForm] = useState<Record<string, any>>({});
  const load = useCallback(async () => {
    const params = new URLSearchParams(); if (search) params.set('q', search);
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    setData(await (await fetch(`/api/network?${params}`)).json());
  }, [search, filters]);
  useEffect(() => { load(); }, [load]);
  const openAdd = () => { setEditing(null); setForm({}); setModalOpen(true); };
  const openEdit = (row: NetRow) => { setEditing(row); setForm({ ...row }); setModalOpen(true); };
  const save = async () => {
    if (editing) await fetch(`/api/network/${editing.device_id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    else await fetch('/api/network', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModalOpen(false); load();
  };
  const del = async () => { if (editing && confirm(`Delete ${editing.device_id}?`)) { await fetch(`/api/network/${editing.device_id}`, { method: 'DELETE' }); setModalOpen(false); load(); } };

  const liveCount = data.filter(d => ['Live', 'Active'].includes(d.status)).length;
  const criticalEol = data.filter(d => {
    if (!d.eol_date) return false;
    const diff = new Date(d.eol_date).getTime() - new Date().getTime();
    return diff < 90 * 24 * 60 * 60 * 1000; // < 90 days
  }).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 animate-fade-in">
        <div><h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">Network Devices</h1><p className="text-sm text-muted-fg mt-1 font-medium">Switches, routers & firewalls</p></div>
        <button onClick={openAdd} className={addButton}><Plus size={15} /> Add Device</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="animate-fade-in stagger-1">
          <StatCard title="Total Devices" value={data.length} icon={NetworkIcon} iconColor="text-accent" iconBg="bg-accent/10" />
        </div>
        <div className="animate-fade-in stagger-2">
          <StatCard title="Live & Active" value={liveCount} icon={Activity} iconColor="text-success" iconBg="bg-success/10" badge={liveCount > 0 ? { text: 'Healthy', variant: 'success' } : undefined} />
        </div>
        <div className="animate-fade-in stagger-3">
          <StatCard title="EOL Risk" value={criticalEol} subtitle="< 90 days or Expired" icon={AlertTriangle} iconColor="text-danger" iconBg="bg-danger/10" badge={criticalEol > 0 ? { text: 'Warning', variant: 'danger' } : undefined} />
        </div>
      </div>

      <FilterBar search={search} onSearchChange={setSearch} filters={filterOptions} filterValues={filters}
        onFilterChange={(k, v) => setFilters(f => ({ ...f, [k]: v }))} onClear={() => { setSearch(''); setFilters({}); }} count={data.length} />
      <DataTable data={data} columns={columns} onRowClick={openEdit} />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.device_id}` : 'Add Network Device'} wide>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formFields.map(f => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className={labelClass}>{f.label}</label>
              {f.type === 'select' ? <select value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass}><option value="">Select...</option>{f.options!.map(o => <option key={o} value={o}>{o}</option>)}</select>
              : f.type === 'textarea' ? <textarea value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={2} className={inputClass} />
              : <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass} />}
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
