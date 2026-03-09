import { calculateRisk } from '@/types/inventory';

export default function RiskBadge({ eolDate }: { eolDate: string | null }) {
  const { level, days } = calculateRisk(eolDate);

  const styles: Record<string, string> = {
    EXPIRED: 'bg-danger-muted text-danger border-danger/20 shadow-[0_0_8px_rgba(220,38,38,0.25)]',
    CRITICAL: 'bg-danger-muted text-danger border-danger/15 shadow-[0_0_8px_rgba(220,38,38,0.25)]',
    HIGH: 'bg-orange-muted text-orange border-orange/15',
    MEDIUM: 'bg-warning-muted text-warning border-warning/15',
    LOW: 'bg-success-muted text-success border-success/15',
    UNKNOWN: 'bg-muted text-dim border-border',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-[var(--font-mono)] font-medium ${styles[level] || styles.UNKNOWN}`}>
      {level}
      {days !== null && (
        <span className="ml-1.5 opacity-60 text-[10px]">
          {days < 0 ? `${Math.abs(days)}d` : `${days}d`}
        </span>
      )}
    </span>
  );
}
