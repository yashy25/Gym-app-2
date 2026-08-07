import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Logo } from "./Logo";
import { useAuth } from "../context/AuthContext";
import { cx } from "./ui";

const NAV_ITEMS = [
  { to: "/app", label: "Dashboard", icon: DashboardIcon, end: true },
  { to: "/app/plans", label: "Workout Plans", icon: PlansIcon },
  { to: "/app/ai-coach", label: "AI Coach", icon: AiIcon },
  { to: "/app/gym-log", label: "Gym Log", icon: LogIcon },
  { to: "/app/calories", label: "Calorie Tracker", icon: CalorieIcon },
  { to: "/app/social", label: "Friends & Groups", icon: SocialIcon },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-ink-50 lg:flex">
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-ink-100 bg-white sticky top-0 z-30">
        <Logo />
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="h-9 w-9 flex items-center justify-center rounded-lg text-ink-600 hover:bg-ink-100"
          aria-label="Toggle menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <aside
        className={cx(
          "lg:w-64 lg:shrink-0 lg:static lg:block lg:border-r border-ink-100 bg-white",
          mobileOpen ? "block fixed inset-0 z-40" : "hidden"
        )}
      >
        <div className="h-full flex flex-col p-4">
          <div className="hidden lg:flex items-center justify-between px-2 py-2 mb-4">
            <Logo />
          </div>
          {mobileOpen && (
            <div className="flex justify-end lg:hidden mb-2">
              <button onClick={() => setMobileOpen(false)} className="h-9 w-9 flex items-center justify-center rounded-lg text-ink-600 hover:bg-ink-100">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          )}

          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cx(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                  )
                }
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-ink-100 pt-3 mt-3">
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="h-9 w-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden">
                {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-900 truncate">{user?.name}</p>
                <p className="text-xs text-ink-400 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-1 w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-500 hover:bg-ink-50 hover:text-ink-900"
            >
              <LogoutIcon className="h-5 w-5" />
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

type IconProps = { className?: string };

function DashboardIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}
function PlansIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3h6a2 2 0 012 2v14a2 2 0 01-2 2H9a2 2 0 01-2-2V5a2 2 0 012-2z" />
      <path strokeLinecap="round" d="M9 8h6M9 12h6M9 16h3" />
    </svg>
  );
}
function AiIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3M6 12H3m14.5-6.5L15 8m-6 8l-2.5 2.5m11-2.5L15 15m-6-6L6.5 6.5" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}
function LogIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="17" rx="2" /><path strokeLinecap="round" d="M8 2v4M16 2v4M3 10h18M8 15l2 2 4-4" />
    </svg>
  );
}
function CalorieIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c1 3-2 3-2 6a3 3 0 106 0c0-1-1-2-1-2 2 1 3 3.5 3 5.5a6 6 0 11-12 0C6 8.5 9 6 12 3z" />
    </svg>
  );
}
function SocialIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="8" cy="8" r="3.2" /><circle cx="17" cy="10" r="2.6" />
      <path strokeLinecap="round" d="M3 20c0-3 2.2-5 5-5s5 2 5 5M15 19c.3-2.2 1.8-3.8 4-3.8s3.7 1.2 4 3" />
    </svg>
  );
}
function SettingsIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path strokeLinecap="round" d="M19.4 13a7.97 7.97 0 000-2l2-1.5-2-3.4-2.4 1a8 8 0 00-1.7-1L15 3h-6l-.3 2.6a8 8 0 00-1.7 1l-2.4-1-2 3.4L4.6 11a7.97 7.97 0 000 2l-2 1.5 2 3.4 2.4-1a8 8 0 001.7 1L9 21h6l.3-2.6a8 8 0 001.7-1l2.4 1 2-3.4-2-1.5z" />
    </svg>
  );
}
function LogoutIcon(p: IconProps) {
  return (
    <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}
