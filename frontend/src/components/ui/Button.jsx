const VARIANTS = {
  primary: 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-600/20',
  secondary: 'bg-ink-800 hover:bg-ink-700 text-ink-100 border border-ink-700',
  ghost: 'bg-transparent hover:bg-ink-800 text-ink-200',
  danger: 'bg-red-600/90 hover:bg-red-600 text-white',
  accent: 'bg-accent-500 hover:bg-accent-400 text-ink-950 font-semibold',
};

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </Component>
  );
}
