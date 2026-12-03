import React, { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import {
  Activity, BarChart3, ClipboardList, FileText, HeartPulse, History,
  Lightbulb, LogOut, Menu, UserRound, X, LayoutDashboard, Wifi
} from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
  active?: string;
  title?: string;
  subtitle?: string;
}

const navItems = [
  { key: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { key: 'assessment', label: 'Assessment', path: '/assessment', icon: ClipboardList },
  { key: 'monitoring', label: 'Live Monitoring', path: '/monitoring', icon: Activity },
  { key: 'history', label: 'History', path: '/history', icon: History },
  { key: 'reports', label: 'Reports', path: '/report', icon: FileText },
  { key: 'suggestions', label: 'Suggestions', path: '/suggestions', icon: Lightbulb },
];

export function AppShell({ children, active, title, subtitle }: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const current = active ?? (location.pathname.replace('/', '') || 'dashboard');

  const go = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  const Sidebar = () => (
    <aside className={`bf-sidebar ${mobileOpen ? 'bf-sidebar-open' : ''}`}>
      <div className="bf-brand" onClick={() => go('/dashboard')} role="button" tabIndex={0}>
        <div className="bf-brand-mark"><HeartPulse size={20} strokeWidth={2.2} /></div>
        <div>
          <div className="bf-brand-name">BreathFree</div>
          <div className="bf-brand-sub">HEALTH MONITOR</div>
        </div>
        <button className="bf-mobile-close" onClick={(e) => { e.stopPropagation(); setMobileOpen(false); }} aria-label="Close navigation">
          <X size={19} />
        </button>
      </div>

      <div className="bf-nav-label">YOUR WORKSPACE</div>
      <nav className="bf-nav">
        {navItems.map(({ key, label, path, icon: Icon }) => {
          const isActive = current === key;
          return (
            <button key={key} onClick={() => go(path)} className={`bf-nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{label}</span>
              {key === 'monitoring' && <span className="bf-live-dot" />}
            </button>
          );
        })}
      </nav>

      <div className="bf-sidebar-spacer" />

      <div className="bf-sidebar-prompt">
        <div className="bf-prompt-icon"><Wifi size={18} /></div>
        <div>
          <div className="bf-prompt-title">Ready to measure?</div>
          <div className="bf-prompt-copy">Use your connected devices for live readings.</div>
        </div>
        <button onClick={() => go('/monitoring')} className="bf-prompt-arrow" aria-label="Open live monitoring">→</button>
      </div>

      <div className={`bf-user-card ${current === 'profile' ? 'active' : ''}`} onClick={() => go('/profile')} role="button" tabIndex={0}>
        <div className="bf-avatar">{(user?.name || user?.email || 'U').charAt(0).toUpperCase()}</div>
        <div className="bf-user-info">
          <div className="bf-user-name">{user?.name || 'User'}</div>
          <div className="bf-user-email">{user?.email || ''}</div>
        </div>
        <button className="bf-logout" onClick={(e) => { e.stopPropagation(); logout(); }} aria-label="Sign out"><LogOut size={16} /></button>
      </div>
    </aside>
  );

  return (
    <div className="bf-app-shell">
      <Sidebar />
      {mobileOpen && <button className="bf-sidebar-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <div className="bf-main">
        <header className="bf-topbar">
          <button className="bf-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="bf-breadcrumb">
            <span>BreathFree</span><span className="bf-breadcrumb-sep">/</span><strong>{title || navItems.find(n => n.key === current)?.label || 'Dashboard'}</strong>
            {subtitle && <span className="bf-topbar-subtitle">{subtitle}</span>}
          </div>
          <div className="bf-topbar-right">
            <div className="bf-workspace-status"><span /> Personal workspace</div>
            <button className="bf-icon-button" aria-label="Notifications"><Activity size={18} /></button>
            <button className="bf-profile-mini" onClick={() => go('/profile')} aria-label="Open profile">
              <span>{(user?.name || user?.email || 'U').charAt(0).toUpperCase()}</span>
            </button>
          </div>
        </header>
        <main className="bf-content">{children}</main>
      </div>
    </div>
  );
}
