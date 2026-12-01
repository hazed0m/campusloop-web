import React, { useState } from 'react';
import {
  Calendar,
  Compass,
  Globe,
  MapPin,
  MessageSquare,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_CLOUDFLARE_API, testBackendConnection } from '../services/liveApi';

export const AuthPage: React.FC = () => {
  const { enterDemoMode, loginLive, registerLive, baseUrl, setBaseUrl, toast } = useApp();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [credentials, setCredentials] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showServerPanel, setShowServerPanel] = useState(false);
  const [customUrl, setCustomUrl] = useState(baseUrl);
  const [probeStatus, setProbeStatus] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);

  const handleLiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (tab === 'login') {
        await loginLive(credentials, password);
      } else {
        await registerLive({
          email,
          username,
          login: fullName || username,
          password,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleTestServer = async (target: string) => {
    setBaseUrl(target);
    setCustomUrl(target);
    setProbing(true);
    setProbeStatus(null);
    const res = await testBackendConnection(target);
    setProbeStatus(res.message);
    setProbing(false);
    toast(res.ok ? `Connected: ${res.message}` : `Backend check: ${res.message}`, res.ok ? 'success' : 'error');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text-primary)] lg:flex-row">
      {/* Left Showcase Hero */}
      <div className="relative flex flex-1 flex-col justify-between overflow-hidden border-b border-[var(--outline)] bg-gradient-to-br from-[#0D1117] via-[#151C2C] to-[#1A1F3C] p-8 text-white lg:border-b-0 lg:border-r lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 shadow-lg shadow-indigo-500/30">
            <Compass className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">CampusLoop</div>
            <div className="text-xs text-slate-400">TU Dublin Grangegorman · Project Showcase Web App</div>
          </div>
        </div>

        <div className="relative z-10 my-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Ready for Lecturer Demo &amp; Live Spring Boot API
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Discover campus events, connect with peers, and explore live on the map.
          </h1>

          <p className="text-base leading-relaxed text-slate-300">
            Full interactive web companion to the CampusLoop Android &amp; Spring Boot platform.
            Create Open or Closed events, moderate join requests, pin locations on the Dublin
            campus map, post to groups, chat in channels, and switch personas in one click.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            {[
              { icon: MapPin, title: 'Interactive Dublin Map', desc: 'Events, friends, stories & custom pins' },
              { icon: Calendar, title: 'Full Event Lifecycle', desc: 'Create, edit, approve/reject, complete & cancel' },
              { icon: Users, title: 'Groups, Posts & Friends', desc: 'Anonymous posts, comments & requests' },
              { icon: MessageSquare, title: 'Channels & Direct Chat', desc: 'Group text channels, DMs & invite tokens' },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
                >
                  <div className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
                    <Icon className="h-4 w-4 text-indigo-400" />
                    {feat.title}
                  </div>
                  <div className="text-xs text-slate-400">{feat.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          Built for CampusMates / CampusLoop Final Project Submission · REST + OpenAPI v1 Contract
        </div>
      </div>

      {/* Right Auth / Demo Card */}
      <div className="flex w-full items-center justify-center p-6 lg:w-[500px] lg:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* 1-Click Demo Sandbox CTA */}
          <div className="rounded-2xl border border-indigo-500/35 bg-gradient-to-br from-indigo-500/12 to-blue-500/10 p-5 shadow-lg">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-indigo-400">
              <Sparkles className="h-4 w-4" />
              Instant Lecturer Presentation Mode
            </div>
            <p className="mb-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              Pre-seeded with TU Dublin Grangegorman events, groups, messages, stories, and a
              1-click <strong>Organizer ↔ Student Persona Switcher</strong> — no account needed.
            </p>
            <button
              onClick={() => enterDemoMode()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 cursor-pointer"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              Launch Interactive Demo
            </button>
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[var(--outline)]" />
            <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Or connect to Live Backend
            </span>
            <div className="flex-grow border-t border-[var(--outline)]" />
          </div>

          {/* Live API Card */}
          <div className="rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6 shadow-sm">
            <div className="mb-4 flex rounded-xl bg-[var(--bg)] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                  tab === 'login'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Sign In (Live API)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                  tab === 'register'
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Register Account
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
                {error}
              </div>
            )}

            <form onSubmit={handleLiveSubmit} className="space-y-3.5">
              {tab === 'register' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@tudublin.ie"
                      className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Username
                      </label>
                      <input
                        type="text"
                        required
                        minLength={4}
                        maxLength={24}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="ruslan"
                        className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Login (3–16 chars)
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={16}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="ruslan_login"
                        className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {tab === 'login' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                    Email or Login
                  </label>
                  <input
                    type="text"
                    required
                    value={credentials}
                    onChange={(e) => setCredentials(e.target.value)}
                    placeholder="email or username"
                    className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={tab === 'register' ? 6 : undefined}
                  maxLength={tab === 'register' ? 32 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--elevated)] py-2.5 text-sm font-bold text-[var(--text-primary)] transition hover:border-indigo-500 disabled:opacity-60 cursor-pointer"
              >
                {busy
                  ? 'Connecting...'
                  : tab === 'login'
                  ? 'Sign In to Live Backend'
                  : 'Create Live Account'}
              </button>
            </form>

            {/* Backend Server Configuration */}
            <div className="mt-4 border-t border-[var(--outline)] pt-3">
              <button
                type="button"
                onClick={() => setShowServerPanel(!showServerPanel)}
                className="flex w-full items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Server className="h-3.5 w-3.5" />
                  Backend: {baseUrl.replace(/^https?:\/\//, '')}
                </span>
                <span>{showServerPanel ? 'Hide' : 'Configure'}</span>
              </button>

              {showServerPanel && (
                <div className="mt-3 space-y-2.5 rounded-xl border border-[var(--outline)] bg-[var(--bg)] p-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleTestServer(DEFAULT_CLOUDFLARE_API)}
                      className="flex-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold hover:border-indigo-500 cursor-pointer"
                    >
                      <Globe className="mr-1 inline h-3 w-3 text-indigo-500" />
                      Cloudflare Prod
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTestServer('http://localhost:8080')}
                      className="flex-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-semibold hover:border-indigo-500 cursor-pointer"
                    >
                      Localhost:8080
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      className="flex-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] px-2.5 py-1.5 text-xs outline-none"
                    />
                    <button
                      type="button"
                      disabled={probing}
                      onClick={() => handleTestServer(customUrl)}
                      className="flex items-center gap-1 rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Wifi className="h-3 w-3" />
                      {probing ? '...' : 'Test'}
                    </button>
                  </div>

                  {probeStatus && (
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Status: <span className="font-semibold">{probeStatus}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
