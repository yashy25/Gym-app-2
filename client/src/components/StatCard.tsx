import { ComponentType, SVGProps } from 'react';

export default function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = 'brand',
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: string | number;
  sub?: string;
  accent?: 'brand' | 'blue' | 'amber' | 'rose';
}) {
  const accentClasses: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-400',
    blue: 'bg-sky-500/15 text-sky-400',
    amber: 'bg-amber-500/15 text-amber-400',
    rose: 'bg-rose-500/15 text-rose-400',
  };

  return (
    <div className="card p-5">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${accentClasses[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-ink-400">{label}</p>
      {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
    </div>
  );
}
