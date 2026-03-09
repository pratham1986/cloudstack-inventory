import { type LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  badge?: {
    text: string;
    variant: 'danger' | 'warning' | 'success' | 'primary';
  };
}

export default function StatCard({ 
  title, value, subtitle, icon: Icon, 
  iconColor = 'text-primary', 
  iconBg = 'bg-primary/10',
  trend, badge
}: Props) {
  return (
    <div className="h-full flex flex-col justify-between group relative bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      {/* Animated Bottom Accent Bar */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] bg-gradient-to-r from-primary to-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

      <div className="flex items-start justify-between mb-4">
        <p className="text-[12px] font-medium text-muted-fg font-[var(--font-body)] tracking-wide">{title}</p>
        <div className={`p-2 rounded-lg ${iconBg} transition-transform duration-300 group-hover:scale-110`}>
          <Icon size={18} strokeWidth={2} className={`${iconColor}`} />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold font-[var(--font-mono)] tracking-tight text-foreground">{value}</p>
          {subtitle && <p className="text-[12px] text-muted-fg mt-1.5">{subtitle}</p>}
        </div>

        {trend && (
          <div className={`flex items-center gap-1 text-[12px] font-medium px-2 py-1 rounded-md ${
            trend.isPositive ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
          }`}>
            <span>{trend.isPositive ? '+' : ''}{trend.value}%</span>
          </div>
        )}

        {badge && (
          <div className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
            badge.variant === 'danger' ? 'bg-danger/10 text-danger border border-danger/20' :
            badge.variant === 'warning' ? 'bg-warning/10 text-warning border border-warning/20' :
            badge.variant === 'success' ? 'bg-success/10 text-success border border-success/20' :
            'bg-primary/10 text-primary border border-primary/20'
          }`}>
            {badge.variant === 'danger' && <span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse mr-1.5" />}
            {badge.text}
          </div>
        )}
      </div>
    </div>
  );
}