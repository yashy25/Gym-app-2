import Card from './Card';

export default function StatCard({ label, value, sub, icon: Icon, accent = 'brand' }) {
  const accentClasses = {
    brand: 'text-brand-400 bg-brand-500/10',
    accent: 'text-accent-400 bg-accent-500/10',
    energy: 'text-energy-400 bg-energy-500/10',
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-ink-50">{value}</p>
          {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
        </div>
        {Icon && (
          <div className={`rounded-xl p-2.5 ${accentClasses[accent]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </Card>
  );
}
