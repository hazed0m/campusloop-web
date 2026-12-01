import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  Info,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  User,
  UserCheck,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import { useApp, type NavTab } from '../context/AppContext';
import { DEMO_PERSONAS } from '../services/demoApi';
import { getInitials } from '../utils/format';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'map', label: 'Campus Map', icon: MapPin },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'groups', label: 'Groups & Feed', icon: Users },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'stories', label: 'Stories', icon: Camera },
  { id: 'friends', label: 'Friends', icon: UserCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile & Settings', icon: User },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    mode,
    user,
    activeTab,
    setActiveTab,
    resolvedDark,
    setTheme,
    unreadNotifications,
    pendingFriendRequests,
    switchPersona,
    setIsCreateEventOpen,
    setOpenCreateEventCoords,
    setIsSearchOpen,
    logout,
    toasts,
    dismissToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleOpenCreateEvent = () => {
    setOpenCreateEventCoords(null);
    setIsCreateEventOpen(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg)] text-[var(--text-primary)]">
      {/* Mobile drawer overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--outline)] bg-[var(--surface)] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--outline)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow-md shadow-indigo-500/25">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight">CampusLoop</div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                {mode === 'demo' ? 'Interactive Demo Mode' : 'Live API Connected'}
              </div>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--elevated)] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary CTA */}
        <div className="p-4">
          <button
            onClick={handleOpenCreateEvent}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Event
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'notifications'
                ? unreadNotifications
                : item.id === 'friends'
                ? pendingFriendRequests
                : 0;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-indigo-500/12 text-indigo-500 dark:text-indigo-400 font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </span>
                {badge > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="border-t border-[var(--outline)] p-3">
          <div className="flex items-center justify-between rounded-xl bg-[var(--elevated)]/60 p-2.5">
            <button
              onClick={() => setActiveTab('profile')}
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-bold text-white">
                {getInitials(user?.fullName || user?.username)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">{user?.fullName || user?.username}</div>
                <div className="truncate text-[11px] text-[var(--text-secondary)]">@{user?.username}</div>
              </div>
            </button>
            <button
              onClick={logout}
              title="Sign out"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-rose-500 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--outline)] bg-[var(--surface)]/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--elevated)] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2.5 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm text-[var(--text-secondary)] transition hover:border-indigo-500/50 sm:w-72 cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="truncate">Search events, groups, students...</span>
              <kbd className="ml-auto hidden rounded bg-[var(--elevated)] px-1.5 py-0.5 text-[10px] font-semibold sm:inline">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {mode === 'demo' && (
              <div className="hidden items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 sm:flex">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <span className="text-[11px] font-semibold text-indigo-500">Demo Persona:</span>
                <select
                  aria-label="Demo persona switcher"
                  value={user?.userId || DEMO_PERSONAS[0].userId}
                  onChange={(e) => switchPersona(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
                >
                  {DEMO_PERSONAS.map((p) => (
                    <option
                      key={p.userId}
                      value={p.userId}
                      className="bg-[var(--surface)] text-[var(--text-primary)]"
                    >
                      {p.fullName} ({p.roleLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => setTheme(resolvedDark ? 'light' : 'dark')}
              title={resolvedDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
              className="rounded-xl border border-[var(--outline)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
            >
              {resolvedDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <button
              onClick={() => setActiveTab('notifications')}
              className="relative rounded-xl border border-[var(--outline)] bg-[var(--bg)] p-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="relative flex-1 overflow-y-auto">{children}</main>
      </div>

      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
              t.type === 'error'
                ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
                : t.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
                : 'border-[var(--outline)] bg-[var(--surface)]/95 text-[var(--text-primary)]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
            {t.type === 'error' && <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />}
            {t.type === 'info' && <Info className="h-4 w-4 text-indigo-400 shrink-0" />}
            <span>{t.title}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="ml-2 opacity-60 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
