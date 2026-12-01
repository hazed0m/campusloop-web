import React, { useEffect, useState } from 'react';
import {
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Server,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useApp, type ThemePreference } from '../context/AppContext';
import { DEMO_PERSONAS } from '../services/demoApi';
import { testBackendConnection } from '../services/liveApi';
import { USER_INTEREST_OPTIONS, type TokenType, type UserInterest } from '../types/api';
import { getInitials } from '../utils/format';

export const ProfilePage: React.FC = () => {
  const {
    mode,
    user,
    service,
    theme,
    setTheme,
    baseUrl,
    setBaseUrl,
    switchPersona,
    resetDemo,
    logout,
    refreshUser,
    triggerRefresh,
    toast,
  } = useApp();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [course, setCourse] = useState(user?.course || '');
  const [academicYear, setAcademicYear] = useState(String(user?.academicYear ?? 4));
  const [campus, setCampus] = useState(user?.campus || '');
  const [interests, setInterests] = useState<UserInterest[]>(user?.interests || []);
  const [saving, setSaving] = useState(false);

  // Token redeemer
  const [inviteToken, setInviteToken] = useState('');
  const [tokenType, setTokenType] = useState<TokenType>('JOIN_EVENT');

  // Server test
  const [serverDraft, setServerDraft] = useState(baseUrl);
  const [serverStatus, setServerStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setBio(user.bio || '');
    setCourse(user.course || '');
    setAcademicYear(String(user.academicYear ?? 4));
    setCampus(user.campus || '');
    setInterests(user.interests || []);
  }, [user]);

  const toggleInterest = (val: UserInterest) => {
    setInterests((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await service.updateMyProfile({
        fullName: fullName.trim() || user?.username || 'Student',
        bio: bio.trim(),
        course: course.trim(),
        academicYear: Number(academicYear) || 1,
        campus: campus.trim(),
        interests,
      });
      await refreshUser();
      toast('Profile saved!', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRedeemToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteToken.trim()) return;
    try {
      const msg = await service.consumeToken(inviteToken.trim(), tokenType);
      setInviteToken('');
      triggerRefresh();
      toast(msg, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invalid invite token', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-xl font-extrabold text-white shadow-lg">
            {getInitials(user?.fullName || user?.username)}
          </div>
          <div>
            <h1 className="text-xl font-extrabold">{user?.fullName || user?.username}</h1>
            <div className="text-sm text-[var(--text-secondary)]">
              @{user?.username} · {user?.campus || 'TU Dublin'}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500/20 cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {/* Edit Student Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6"
      >
        <h2 className="text-base font-bold">Student Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Campus
            </label>
            <input
              type="text"
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Course / Programme
            </label>
            <input
              type="text"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Academic Year
            </label>
            <input
              type="number"
              min={1}
              max={6}
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {USER_INTEREST_OPTIONS.map((opt) => {
                const selected = interests.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleInterest(opt.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      selected
                        ? 'border-indigo-500 bg-indigo-500/20 text-indigo-400'
                        : 'border-[var(--outline)] bg-[var(--bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {/* Appearance & Invite Token */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6">
          <h2 className="text-base font-bold">Theme Appearance</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Matches CampusLoop Android Light, Dark, and System theme palettes.
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1">
            {(
              [
                { id: 'system', label: 'System', icon: Monitor },
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
              ] as Array<{ id: ThemePreference; label: string; icon: React.FC<{ className?: string }> }>
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  onClick={() => setTheme(opt.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border py-3 text-xs font-bold cursor-pointer ${
                    theme === opt.id
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                      : 'border-[var(--outline)] bg-[var(--bg)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleRedeemToken}
          className="space-y-3 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6"
        >
          <h2 className="flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-4 w-4 text-indigo-500" />
            Redeem Invite Token
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Paste a shareable CampusLoop token to join an event, group, or connect with a student.
          </p>
          <div className="flex gap-2">
            <select
              value={tokenType}
              onChange={(e) => setTokenType(e.target.value as TokenType)}
              className="rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-2.5 py-2 text-xs outline-none"
            >
              <option value="JOIN_EVENT">Join Event</option>
              <option value="JOIN_GROUP">Join Group</option>
              <option value="ADD_FRIEND">Add Friend</option>
            </select>
            <input
              type="text"
              value={inviteToken}
              onChange={(e) => setInviteToken(e.target.value)}
              placeholder="e.g. CL-8F3A21"
              className="flex-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-2 text-xs font-mono outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-500 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Redeem Token
          </button>
        </form>
      </div>

      {/* Demo Controls or Backend Server Settings */}
      {mode === 'demo' ? (
        <div className="space-y-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-indigo-400">
                <Sparkles className="h-4 w-4" />
                Lecturer Demo Controls
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Switch personas to demonstrate Organizer creation/approval vs. Student join flows, or reset to the clean seeded dataset.
              </p>
            </div>
            <button
              onClick={resetDemo}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold hover:border-indigo-500 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Seeded Data
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_PERSONAS.map((p) => {
              const active = user?.userId === p.userId;
              return (
                <button
                  key={p.userId}
                  onClick={() => switchPersona(p.userId)}
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/15'
                      : 'border-[var(--outline)] bg-[var(--surface)] hover:border-indigo-500/40'
                  }`}
                >
                  <div className="text-sm font-bold">{p.fullName}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    @{p.username} · {p.roleLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Server className="h-4 w-4 text-indigo-500" /> Live Backend Endpoint
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={serverDraft}
              onChange={(e) => setServerDraft(e.target.value)}
              className="flex-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none"
            />
            <button
              onClick={async () => {
                setBaseUrl(serverDraft);
                const res = await testBackendConnection(serverDraft);
                setServerStatus(res.message);
                toast(res.message, res.ok ? 'success' : 'error');
              }}
              className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Save &amp; Test
            </button>
          </div>
          {serverStatus && (
            <div className="text-xs text-[var(--text-secondary)]">Result: {serverStatus}</div>
          )}
        </div>
      )}
    </div>
  );
};
