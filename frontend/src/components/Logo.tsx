import { cx } from "./ui";

export function Logo({ className, iconOnly }: { className?: string; iconOnly?: boolean }) {
  return (
    <div className={cx("flex items-center gap-2 font-extrabold text-ink-900", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shrink-0">
        <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
          <path d="M7 13v6M10 11v10M22 11v10M25 13v6M10 16h12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {!iconOnly && <span className="text-lg tracking-tight">Summit</span>}
    </div>
  );
}
