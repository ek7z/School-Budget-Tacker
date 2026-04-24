import {
  BarChart3,
  Bell,
  CalendarDays,
  FileSpreadsheet,
  FolderKanban,
  Grid3X3,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
  Utensils
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { http } from '../api/http.js';
import { useAuth } from '../auth/AuthContext.jsx';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/budget-records', icon: FileSpreadsheet, label: 'Budget Records' },
  { to: '/categories', icon: Grid3X3, label: 'Categories' },
  { to: '/budgets/new', icon: FolderKanban, label: 'Budget Setup' },
  { to: '/worksheets', icon: CalendarDays, label: 'Worksheets' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/final-qa', icon: CheckSquare, label: 'Final QA' },
  { to: '/school-year', icon: CalendarDays, label: 'School Year Setup' }
];

export function Shell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState({
    school_name: 'Canumay West Elementary School',
    school_address: ''
  });
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentLabel = getRouteLabel(location.pathname);
  const user = auth.user || { name: 'Budget Administrator', role: 'admin' };
  const schoolIdentity = useMemo(() => splitSchoolName(settings.school_name), [settings.school_name]);

  useEffect(() => {
    let ignore = false;

    http.get('/settings')
      .then((response) => {
        if (!ignore) setSettings((current) => ({ ...current, ...response.data.data }));
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  function handleLogout() {
    auth.logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-950 lg:grid ${collapsed ? 'lg:grid-cols-[64px_1fr]' : 'lg:grid-cols-[220px_1fr]'}`}>
      <button
        type="button"
        className="fixed left-4 top-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`app-sidebar fixed inset-y-0 left-0 z-50 bg-[#082f5f] text-white shadow-2xl transition-all duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shadow-none ${
          collapsed ? 'w-[64px]' : 'w-[220px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-full flex-col">
          <div className={`flex items-center gap-2.5 px-3 py-4 ${collapsed ? 'justify-center px-2' : ''}`}>
            <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-white/25 bg-white/10">
              <Utensils className="h-4 w-4" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div>
                <p className="text-sm font-semibold leading-4">School Canteen</p>
                <p className="text-sm font-semibold leading-4">Budget System</p>
              </div>
            )}
          </div>

          <nav className="flex-1 space-y-1 px-2.5 py-2">
            {navItems.map((item) => (
              <SidebarLink
                key={item.to}
                {...item}
                collapsed={collapsed}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </nav>

          <div className="mx-3 border-t border-white/25 py-3">
            <SidebarLink to="/settings" icon={Settings} label="Settings" collapsed={collapsed} onClick={() => setMobileOpen(false)} />
            <SidebarLink to="/profile" icon={User} label="Profile" collapsed={collapsed} onClick={() => setMobileOpen(false)} />
          </div>

          <div className={`px-3 pb-3 ${collapsed ? 'hidden' : ''}`}>
            <div className="rounded-lg border border-white/20 bg-white/10 p-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30">
                  <Utensils className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold leading-4">{schoolIdentity.primary}</p>
                  {schoolIdentity.secondary && <p className="text-xs font-semibold leading-4">{schoolIdentity.secondary}</p>}
                  {settings.school_address && <p className="mt-0.5 text-[11px] text-blue-100">{settings.school_address}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 p-2.5">
            <button
              type="button"
              className={`mb-1.5 hidden w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white lg:flex ${collapsed ? 'justify-center' : 'gap-2'}`}
              onClick={() => setCollapsed((value) => !value)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden="true" /> : <PanelLeftClose className="h-5 w-5" aria-hidden="true" />}
              {!collapsed && 'Collapse'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-xs font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : 'gap-2'}`}
              title="Logout"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              {!collapsed && 'Logout'}
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="app-topbar sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-11 items-center justify-between gap-3 px-4 pl-14 sm:px-5 lg:px-6">
            <div className="hidden min-w-0 items-center gap-2 text-xs font-semibold text-slate-500 md:flex">
              <span className="text-blue-700">Home</span>
              <span>/</span>
              <span className="truncate">{currentLabel}</span>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <label className="hidden h-8 w-56 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-slate-500 shadow-sm xl:flex">
                <Search className="h-4 w-4" aria-hidden="true" />
                <input className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Search..." />
              </label>
              <button type="button" className="relative hidden h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 md:flex">
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">3</span>
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 ring-1 ring-slate-200">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-slate-950">{user.name}</p>
                  <p className="text-[11px] capitalize text-slate-500">{user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="app-main mx-auto max-w-[1500px] px-4 py-4 sm:px-5 lg:px-6">{children}</main>
      </div>
    </div>
  );
}

function getRouteLabel(pathname) {
  if (pathname.startsWith('/budget-records')) return 'Budget Records';
  if (pathname.startsWith('/categories')) return 'Budget Categories';
  if (pathname.startsWith('/budgets')) return 'Budget Setup';
  if (pathname.startsWith('/worksheets')) return 'Worksheets';
  if (pathname.startsWith('/reports')) return 'Reports';
  if (pathname.startsWith('/final-qa')) return 'Final QA';
  if (pathname.startsWith('/school-year')) return 'School Year Setup';
  if (pathname.startsWith('/settings')) return 'Settings';
  if (pathname.startsWith('/profile')) return 'Profile';
  return 'Dashboard';
}

function splitSchoolName(name) {
  const normalized = String(name || 'Canumay West Elementary School').trim();
  const marker = ' Elementary School';

  if (normalized.includes(marker)) {
    return {
      primary: normalized.replace(marker, ''),
      secondary: 'Elementary School'
    };
  }

  return {
    primary: normalized,
    secondary: ''
  };
}

function SidebarLink({ to, icon: Icon, label, collapsed, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      title={label}
      className={({ isActive }) =>
        `flex min-h-9 items-center rounded-lg px-3 text-xs font-semibold transition ${
          collapsed ? 'justify-center px-2' : 'gap-4'
        } ${
          isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/20' : 'text-blue-50 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );
}
