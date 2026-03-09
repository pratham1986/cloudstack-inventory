const statusConfig: Record<string, string> = {
  Live: 'bg-success-muted text-success border-success/20',
  Active: 'bg-success-muted text-success border-success/20',
  'Non-Live': 'bg-warning-muted text-warning border-warning/20',
  Standby: 'bg-warning-muted text-warning border-warning/20',
  'Under Modernisation': 'bg-primary-muted text-primary border-primary/20',
  'Under Maintenance': 'bg-primary-muted text-primary border-primary/20',
  Planning: 'bg-muted text-dim border-border',
  'Powered Off': 'bg-muted text-dim border-border',
  Decommissioned: 'bg-danger-muted text-danger border-danger/20',
  Faulty: 'bg-danger-muted text-danger border-danger/20',
};

export default function StatusDot({ status }: { status: string }) {
  const styles = statusConfig[status] || 'bg-muted text-dim border-border';
  const isLive = status === 'Live' || status === 'Active';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-[var(--font-mono)] font-medium ${styles}`}>
      <span className="relative flex h-1.5 w-1.5">
        {isLive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-40"></span>}
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current opacity-80" />
      </span>
      {status || '-'}
    </span>
  );
}