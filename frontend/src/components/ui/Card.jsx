export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-ink-800 bg-ink-900/60 backdrop-blur-sm shadow-xl shadow-black/20 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
