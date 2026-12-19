import { NavLink, Outlet } from "react-router-dom";
import { CheckSquare, LayoutDashboard, Moon, Sun, Users } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/clients", label: "Clienti", icon: Users, end: false },
];

export function Layout() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 px-4 py-6 dark:border-slate-800 md:flex">
          <div className="mb-8 flex items-center gap-2 px-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <CheckSquare size={18} />
            </div>
            <span className="text-base font-semibold text-slate-900 dark:text-white">TaskFlow</span>
          </div>
          <nav className="flex flex-1 flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Attiva tema chiaro" : "Attiva tema scuro"}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {theme === "dark" ? "Tema chiaro" : "Tema scuro"}
          </button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                <CheckSquare size={16} />
              </div>
              <span className="font-semibold text-slate-900 dark:text-white">TaskFlow</span>
            </div>
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === "dark" ? "Attiva tema chiaro" : "Attiva tema scuro"}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>

          <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">
            <Outlet />
          </main>

          <nav className="fixed inset-x-0 bottom-0 flex border-t border-slate-200 bg-white px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900 md:hidden">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-0.5 rounded-lg py-2 text-xs font-medium ${
                    isActive ? "text-brand-600 dark:text-brand-400" : "text-slate-500 dark:text-slate-400"
                  }`
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
