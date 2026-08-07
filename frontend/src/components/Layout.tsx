import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const navItems = [
  { to: "/app", label: "Dashboard", icon: "🏠", end: true },
  { to: "/app/plans", label: "Workout Plans", icon: "📋" },
  { to: "/app/ai-generator", label: "AI Generator", icon: "✨" },
  { to: "/app/gym-log", label: "Gym Log", icon: "📅" },
  { to: "/app/calories", label: "Calorie Tracker", icon: "🍽️" },
  { to: "/app/groups", label: "Gym Crew", icon: "👥" },
  { to: "/app/integrations", label: "Integrations", icon: "⌚" },
  { to: "/app/profile", label: "Profile", icon: "⚙️" },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">P</div>
          <span className="text-lg font-bold text-slate-900">PeakForm</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full text-sm">
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">P</div>
            <span className="text-lg font-bold">PeakForm</span>
          </div>
          <button onClick={() => setMenuOpen((v) => !v)} className="btn-secondary px-3 py-1.5">
            Menu
          </button>
        </header>
        {menuOpen && (
          <nav className="border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600"}`
                }
              >
                {item.icon} {item.label}
              </NavLink>
            ))}
            <button onClick={handleLogout} className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600">
              Log out
            </button>
          </nav>
        )}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
