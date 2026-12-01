import React, { useCallback, useEffect, useState } from 'react';
import { Check, MessageSquare, Search, UserCheck, UserMinus, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FriendshipResponse, UserProfileResponse } from '../types/api';
import { getInitials } from '../utils/format';

function extractFriendId(f: FriendshipResponse): string {
  const u = f.user as { userId?: string; id?: string };
  return u.userId || u.id || f.id;
}

export const FriendsPage: React.FC = () => {
  const { user, service, refreshVersion, triggerRefresh, toast, setActiveTab, setActiveChannelId } =
    useApp();

  const [tab, setTab] = useState<'friends' | 'requests' | 'discover'>('friends');
  const [friends, setFriends] = useState<FriendshipResponse[]>([]);
  const [requests, setRequests] = useState<FriendshipResponse[]>([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfileResponse[]>([]);

  const loadFriends = useCallback(async () => {
    const trimmed = query.trim();
    const [fr, req, allUsers] = await Promise.all([
      service.getFriends().catch(() => []),
      service.getIncomingFriendRequests().catch(() => []),
      trimmed ? service.searchUsers(trimmed).catch(() => []) : Promise.resolve([]),
    ]);
    setFriends(fr);
    setRequests(req);
    setSearchResults(allUsers.filter((u) => u.userId !== user?.userId));
  }, [service, query, user?.userId]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends, refreshVersion]);

  const friendIds = new Set(friends.map(extractFriendId));

  const startDirectMessage = async (targetUserId: string) => {
    try {
      const ch = await service.createDirectChannel(targetUserId);
      setActiveChannelId(ch.id);
      setActiveTab('messages');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Cannot start chat', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Friends &amp; Campus Network</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your campus connections, respond to incoming requests, and message friends directly.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-1">
          <button
            onClick={() => setTab('friends')}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === 'friends' ? 'bg-indigo-500 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Friends ({friends.length})
          </button>
          <button
            onClick={() => setTab('requests')}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === 'requests' ? 'bg-indigo-500 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Requests ({requests.length})
          </button>
          <button
            onClick={() => setTab('discover')}
            className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
              tab === 'discover' ? 'bg-indigo-500 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Find Students
          </button>
        </div>

        {tab === 'discover' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or course..."
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </div>

      {tab === 'friends' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {friends.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[var(--outline)] p-10 text-center text-sm text-[var(--text-secondary)]">
              No friends yet — head to Find Students to connect!
            </div>
          ) : (
            friends.map((f) => {
              const targetId = extractFriendId(f);
              const name = f.user.fullName || f.user.username;
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 text-sm font-bold text-white">
                      {getInitials(name)}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        @{f.user.username} {f.user.course ? `· ${f.user.course}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startDirectMessage(targetId)}
                      className="rounded-xl bg-indigo-500/15 p-2 text-indigo-400 hover:bg-indigo-500/25 cursor-pointer"
                      title="Direct message"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                    <button
                      onClick={async () => {
                        await service.removeFriend(targetId);
                        toast(`Removed ${name} from friends`, 'info');
                        triggerRefresh();
                        loadFriends();
                      }}
                      className="rounded-xl bg-rose-500/10 p-2 text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                      title="Remove friend"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'requests' && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--outline)] p-10 text-center text-sm text-[var(--text-secondary)]">
              No incoming friend requests right now.
            </div>
          ) : (
            requests.map((r) => {
              const requesterId = extractFriendId(r);
              const name = r.user.fullName || r.user.username;
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/20 text-sm font-bold text-amber-500">
                      {getInitials(name)}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">@{r.user.username}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={async () => {
                        await service.acceptFriendRequest(requesterId);
                        toast(`You are now friends with ${name}!`, 'success');
                        triggerRefresh();
                        loadFriends();
                      }}
                      className="flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </button>
                    <button
                      onClick={async () => {
                        await service.rejectFriendRequest(requesterId);
                        toast('Request declined', 'info');
                        triggerRefresh();
                        loadFriends();
                      }}
                      className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-500 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" /> Decline
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'discover' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {searchResults.map((u) => {
            const alreadyFriend = friendIds.has(u.userId);
            return (
              <div
                key={u.userId}
                className="flex items-center justify-between rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-400">
                    {getInitials(u.fullName || u.username)}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{u.fullName}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      @{u.username} {u.course ? `· ${u.course}` : ''}
                    </div>
                  </div>
                </div>

                {alreadyFriend ? (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-500">
                    <UserCheck className="h-3.5 w-3.5" /> Friends
                  </span>
                ) : (
                  <button
                    onClick={async () => {
                      try {
                        await service.sendFriendRequest(u.userId);
                        toast(`Friend request sent to ${u.fullName}`, 'success');
                        triggerRefresh();
                      } catch (err) {
                        toast(err instanceof Error ? err.message : 'Request already pending', 'info');
                      }
                    }}
                    className="flex items-center gap-1 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Add
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
