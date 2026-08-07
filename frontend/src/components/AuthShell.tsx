import { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-12 text-white">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 9v6M4 10.5v3M8 8v8M16 8v8M18 10.5v3M20 9v6M8 12h8" />
            </svg>
          </span>
          PeakForm
        </div>
        <div className="space-y-6">
          <h2 className="text-4xl font-bold leading-tight">
            Train together. <br /> Track everything.
          </h2>
          <ul className="space-y-3 text-brand-100">
            {[
              "Build workout plans as a group and keep everyone accountable",
              "Log every gym session and watch your streak grow",
              "Let AI design a program tailored to your goals",
              "Track calories and sync calories burned from Apple Health",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <svg className="mt-0.5 h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-7 7a1 1 0 01-1.4 0l-3-3a1 1 0 111.4-1.4L8.3 11.6l6.3-6.3a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-brand-200">© {new Date().getFullYear()} PeakForm. Built for gym crews.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
          <p className="mt-1 mb-8 text-sm text-neutral-500">{subtitle}</p>
          {children}
          <div className="mt-8 text-center text-sm text-neutral-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}
