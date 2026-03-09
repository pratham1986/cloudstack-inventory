'use client';

import { useEffect, useState } from 'react';
import { Cloud, Server, Network, HardDrive, Package, AlertTriangle, Globe, Cpu, Activity } from 'lucide-react';
import StatCard from '@/components/shared/StatCard';

interface DashboardData {
  sites: {
    total: number;
    live: number;
    byRegion: { region: string; count: number; servers: string | null }[];
    byOem: { oem: string; count: number }[];
    byStatus: { status: string; count: number }[];
  };
  servers: { total: number; inDb: number };
  network: { total: number; inDb: number };
  racks: { total: number; inDb: number };
  software: { inDb: number };
  eosEol: { risk_level: string; count: number }[];
}

const riskBarColors: Record<string, string> = {
  EXPIRED: 'bg-danger',
  CRITICAL: 'bg-danger/70',
  HIGH: 'bg-orange',
  MEDIUM: 'bg-warning',
  LOW: 'bg-success',
};

const riskTextColors: Record<string, string> = {
  EXPIRED: 'text-danger',
  CRITICAL: 'text-danger/80',
  HIGH: 'text-orange',
  MEDIUM: 'text-warning',
  LOW: 'text-success',
};

const statusDotColors: Record<string, string> = {
  Live: 'bg-success',
  'Non-Live': 'bg-warning',
  'Under Modernisation': 'bg-primary',
  Planning: 'bg-dim',
  'Powered Off': 'bg-dim',
  Decommissioned: 'bg-danger',
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <span className="text-muted-fg text-sm">Loading dashboard...</span>
      </div>
    );
  }

  const urgentCount = (data.eosEol || [])
    .filter((r: any) => ['EXPIRED', 'CRITICAL'].includes(r.risk_level))
    .reduce((sum: number, r: any) => sum + r.count, 0);

  const totalRisk = (data.eosEol || []).reduce((sum: number, r: any) => sum + r.count, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-fg mt-1 font-medium">Infrastructure overview</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-7">
        <div className="animate-fade-in stagger-1"><StatCard title="Cloud Sites" value={data.sites.total} subtitle={`${data.sites.live} live`} icon={Cloud} iconColor="text-primary" iconBg="bg-primary/10" /></div>
        <div className="animate-fade-in stagger-2"><StatCard title="Servers" value={data.servers.inDb} subtitle={`${data.servers.total} capacity`} icon={Server} iconColor="text-purple" iconBg="bg-purple/10" /></div>
        <div className="animate-fade-in stagger-3"><StatCard title="Network" value={data.network.inDb} subtitle={`${data.network.total} capacity`} icon={Network} iconColor="text-accent" iconBg="bg-accent/10" /></div>
        <div className="animate-fade-in stagger-4"><StatCard title="Racks" value={data.racks.inDb} icon={HardDrive} iconColor="text-success" iconBg="bg-success/10" /></div>
        <div className="animate-fade-in stagger-5"><StatCard title="Software" value={data.software.inDb} icon={Package} iconColor="text-warning" iconBg="bg-warning/10" /></div>
        <div className="animate-fade-in stagger-6"><StatCard title="EOL Urgent" value={urgentCount} subtitle="Expired + Critical" icon={AlertTriangle} iconColor="text-danger" iconBg="bg-danger/10" badge={{ text: 'Action Required', variant: 'danger' }} /></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* EOS/EOL Risk Distribution */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-card hover-lift animate-fade-in stagger-2">
          <h2 className="text-[13px] font-bold text-foreground mb-5 tracking-wide flex items-center gap-2">
            <AlertTriangle size={15} className="text-muted-fg" />
            EOS/EOL Risk Distribution
          </h2>
          {totalRisk === 0 ? (
            <p className="text-sm text-muted-fg">No data available</p>
          ) : (
            <div className="space-y-3.5">
              {['EXPIRED', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(level => {
                const item = (data.eosEol || []).find((r: any) => r.risk_level === level);
                const count = item?.count || 0;
                const pct = totalRisk > 0 ? (count / totalRisk) * 100 : 0;
                return (
                  <div key={level} className="flex items-center gap-3">
                    <span className={`text-[11px] font-[var(--font-mono)] font-medium w-16 ${riskTextColors[level]}`}>{level}</span>
                    <div className="flex-1 bg-muted rounded h-2 overflow-hidden">
                      <div className={`h-full rounded ${riskBarColors[level]} transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm font-[var(--font-mono)] font-bold w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sites by Region */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-card hover-lift animate-fade-in stagger-3">
          <h2 className="text-[13px] font-bold text-foreground mb-5 tracking-wide flex items-center gap-2">
            <Globe size={15} className="text-muted-fg" />
            Sites by Region
          </h2>
          <div className="space-y-1">
            {data.sites.byRegion.map(r => (
              <div key={r.region} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/30 px-2 -mx-2 rounded transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-1 h-5 rounded-full bg-primary/40" />
                  <span className="text-sm font-medium">{r.region || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[11px] text-dim font-[var(--font-mono)]">{r.servers || 0} srv</span>
                  <span className="bg-primary-muted text-primary text-[11px] font-[var(--font-mono)] font-bold px-2.5 py-0.5 rounded-md">{r.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* OEM Distribution */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-card hover-lift animate-fade-in stagger-4">
          <h2 className="text-[13px] font-bold text-foreground mb-5 tracking-wide flex items-center gap-2">
            <Cpu size={15} className="text-muted-fg" />
            OEM Distribution
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.sites.byOem.map(o => (
              <div key={o.oem} className="bg-surface border border-border rounded-lg px-3 py-2 hover:border-border-hover hover:bg-muted transition-all cursor-default group shadow-sm">
                <span className="text-[13px] font-medium group-hover:text-foreground transition-colors">{o.oem || 'Unknown'}</span>
                <span className="ml-2 text-[13px] font-[var(--font-mono)] font-bold text-primary">{o.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Site Status */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-card hover-lift animate-fade-in stagger-5">
          <h2 className="text-[13px] font-bold text-foreground mb-5 tracking-wide flex items-center gap-2">
            <Activity size={15} className="text-muted-fg" />
            Site Status
          </h2>
          <div className="space-y-3">
            {data.sites.byStatus.map(s => (
              <div key={s.status} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${statusDotColors[s.status || ''] || 'bg-dim'}`} />
                <span className="text-[13px] flex-1">{s.status || 'Unknown'}</span>
                <span className="text-sm font-[var(--font-mono)] font-bold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
