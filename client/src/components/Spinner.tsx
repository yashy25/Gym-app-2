export default function Spinner({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <div
      className={`${className} animate-spin rounded-full border-2 border-ink-700 border-t-brand-500`}
      role="status"
      aria-label="Loading"
    />
  );
}
