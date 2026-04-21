import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  LayoutDashboard,
  LayoutGrid,
  BarChart3,
  Settings,
  PlusCircle,
  Users,
} from 'lucide-react';
import { theme } from '@/theme/tokens';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/board', label: 'Board', icon: LayoutGrid },
  { to: '/new', label: 'New feedback', icon: PlusCircle },
  { to: '/relative', label: 'Relative portal', icon: Users },
  { to: '/register', label: 'Register', icon: ClipboardList },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell() {
  const loc = useLocation();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        fontFamily: "'DM Sans', system-ui, sans-serif",
        backgroundColor: theme.pageBg,
        color: theme.body,
      }}
    >
      <style>
        @import
        url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
      </style>
      <aside
        style={{
          width: theme.sidebarExpanded,
          flexShrink: 0,
          backgroundColor: theme.cardBg,
          borderRight: theme.cardBorder,
          padding: '1rem 0',
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ padding: '0 1rem 1rem', borderBottom: theme.cardBorder }}>
          <p
            style={{
              fontSize: '0.625rem',
              fontWeight: 700,
              color: theme.primary,
              letterSpacing: '0.08em',
              margin: 0,
              textTransform: 'uppercase',
            }}
          >
            Feedback Hub
          </p>
          <p style={{ fontWeight: 700, fontSize: '1rem', margin: '0.25rem 0 0' }}>Case workspace</p>
        </div>
        <nav style={{ flex: 1, padding: '0.75rem' }}>
          {nav.map(({ to, label, icon: Icon }) => {
            const active = loc.pathname === to || (to !== '/' && loc.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '0.625rem',
                  marginBottom: '0.125rem',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  backgroundColor: active ? theme.primary : 'transparent',
                  color: active ? 'white' : theme.secondary,
                }}
              >
                <Icon size={18} strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </div>
    </div>
  );
}
