import { NavLink, useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { IconGrid, IconClipboard, IconSparkles, IconCalendarCheck, IconFlame, IconUser, IconLogout, IconDumbbell } from './icons';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: IconGrid, end: true },
  { to: '/plans', label: 'Workout Plans', icon: IconClipboard },
  { to: '/ai-generator', label: 'AI Generator', icon: IconSparkles },
  { to: '/log', label: 'Gym Log', icon: IconCalendarCheck },
  { to: '/calories', label: 'Calories', icon: IconFlame },
  { to: '/profile', label: 'Profile', icon: IconUser },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 lg:flex">
      <aside className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-ink-800 bg-ink-950/95 px-4 backdrop-blur lg:h-screen lg:w-64 lg:flex-col lg:items-stretch lg:justify-start lg:border-b-0 lg:border-r lg:px-0">
        <div className="flex items-center gap-2 px-2 py-4 lg:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-ink-950">
            <IconDumbbell className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">SweatSync</span>
        </div>

        <nav className="hidden lg:mt-4 lg:flex lg:flex-1 lg:flex-col lg:gap-1 lg:px-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-500/15 text-brand-300' : 'text-ink-300 hover:bg-ink-800/60 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-ink-800 p-4 lg:block">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-800 text-sm font-semibold text-brand-300">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs text-ink-400">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full text-sm">
            <IconLogout className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">{children}</main>
        <nav className="sticky bottom-0 z-20 flex justify-around border-t border-ink-800 bg-ink-950/95 py-2 backdrop-blur lg:hidden">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium ${
                  isActive ? 'text-brand-400' : 'text-ink-400'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
