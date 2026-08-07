import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Dumbbell,
  Sparkles,
  CalendarCheck,
  Apple,
  Users,
  HeartPulse,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plans', label: 'Workout Plans', icon: Dumbbell },
  { to: '/ai-generator', label: 'AI Generator', icon: Sparkles },
  { to: '/gym-log', label: 'Gym Log', icon: CalendarCheck },
  { to: '/calories', label: 'Calorie Tracker', icon: Apple },
  { to: '/groups', label: 'Crews & Friends', icon: Users },
  { to: '/apple-health', label: 'Apple Health', icon: HeartPulse },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 lg:flex">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-ink-800 px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Dumbbell size={18} className="text-white" />
          </div>
          <span className="font-semibold">GymBuddy</span>
        </div>
        <button onClick={() => setMobileOpen((v) => !v)} className="text-ink-300">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } w-full border-b border-ink-800 bg-ink-900/30 lg:block lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:border-ink-800`}
      >
        <div className="flex h-full flex-col px-4 py-6">
          <div className="mb-8 hidden items-center gap-2 px-2 lg:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
              <Dumbbell size={20} className="text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight">GymBuddy</span>
          </div>

          <nav className="flex flex-1 flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-600/15 text-brand-300 ring-1 ring-inset ring-brand-500/30'
                      : 'text-ink-400 hover:bg-ink-800/60 hover:text-ink-100'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 flex items-center gap-3 rounded-xl border border-ink-800 p-3">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-700 text-sm font-semibold uppercase">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                user?.name?.[0] || '?'
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink-100">{user?.name}</p>
              <p className="truncate text-xs text-ink-500">{user?.email}</p>
            </div>
            <button onClick={logout} title="Log out" className="text-ink-500 hover:text-red-400">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
