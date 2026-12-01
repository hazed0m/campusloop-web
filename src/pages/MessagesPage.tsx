import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Edit2,
  Hash,
  MessageSquare,
  Plus,
  Reply,
  Send,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ChannelResponse, GroupResponse, MessageResponse } from '../types/api';
import { formatRelativeTime } from '../utils/format';

export const MessagesPage: React.FC = () => {
  const { user, service, activeChannelId, setActiveChannelId, refreshVersion, toast } = useApp();

  const [channels, setChannels] = useState<ChannelResponse[]>([]);
  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [composer, setComposer] = useState('');
  const [replyTo, setReplyTo] = useState<MessageResponse | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const [newChannelOpen, setNewChannelOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelGroupId, setNewChannelGroupId] = useState('');

  const loadChannels = useCallback(async () => {
    const [list, groupList] = await Promise.all([
      service.getMyChannels().catch(() => []),
      service.getGroups().catch(() => []),
    ]);
    setChannels(list);
    setGroups(groupList);
    setNewChannelGroupId((prev) => prev || groupList[0]?.id || '');
    if (list.length > 0 && (!activeChannelId || !list.some((c) => c.id === activeChannelId))) {
      setActiveChannelId(list[0].id);
    }
  }, [service, activeChannelId, setActiveChannelId]);

  const loadMessages = useCallback(async () => {
    if (!activeChannelId) {
      setMessages([]);
      return;
    }
    const list = await service.getChannelMessages(activeChannelId).catch(() => []);
    setMessages(list);
    const lastMsg = list[list.length - 1];
    if (lastMsg) {
      service.markChannelRead(activeChannelId, lastMsg.id).catch(() => {});
    }
  }, [service, activeChannelId]);

  useEffect(() => {
    loadChannels();
  }, [loadChannels, refreshVersion]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages, refreshVersion]);

  const selectedChannel = channels.find((c) => c.id === activeChannelId) || null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannelId || !composer.trim()) return;
    try {
      await service.sendMessage(activeChannelId, {
        content: composer.trim(),
        parentMessageId: replyTo?.id ?? null,
        attachments: [],
      });
      setComposer('');
      setReplyTo(null);
      loadMessages();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to send message', 'error');
    }
  };

  const handleSaveEdit = async (msgId: string) => {
    if (!activeChannelId || !editingText.trim()) return;
    try {
      await service.editMessage(activeChannelId, msgId, editingText.trim());
      setEditingMsgId(null);
      setEditingText('');
      loadMessages();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to edit message', 'error');
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    if (!newChannelGroupId) {
      toast('Select or join a group before creating a group text channel.', 'error');
      return;
    }
    try {
      const ch = await service.createChannel({
        groupId: newChannelGroupId,
        name: newChannelName.trim().toLowerCase().replace(/\s+/g, '-'),
        type: 'GROUP_TEXT',
      });
      setNewChannelName('');
      setNewChannelOpen(false);
      await loadChannels();
      setActiveChannelId(ch.id);
      toast(`Created #${ch.name || 'channel'}`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create channel', 'error');
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left Channel Sidebar */}
      <div className="flex w-72 shrink-0 flex-col border-r border-[var(--outline)] bg-[var(--surface)]">
        <div className="flex items-center justify-between border-b border-[var(--outline)] px-4 py-3.5">
          <h1 className="text-base font-extrabold">Channels &amp; DMs</h1>
          <button
            onClick={() => setNewChannelOpen(true)}
            className="flex items-center gap-1 rounded-lg bg-indigo-500 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-3">
          {channels.map((ch) => {
            const active = ch.id === activeChannelId;
            const channelLabel = ch.name || (ch.type === 'DIRECT' ? 'Direct Chat' : 'Unnamed Channel');
            return (
              <button
                key={ch.id}
                onClick={() => setActiveChannelId(ch.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition cursor-pointer ${
                  active
                    ? 'bg-indigo-500/15 font-bold text-indigo-400'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {ch.type === 'DIRECT' ? (
                  <User className="h-4 w-4 shrink-0" />
                ) : (
                  <Hash className="h-4 w-4 shrink-0" />
                )}
                <span className="flex-1 truncate">{channelLabel}</span>
                {typeof ch.unreadCount === 'number' && ch.unreadCount > 0 && (
                  <span className="rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {ch.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-[var(--bg)]">
        {selectedChannel ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--outline)] bg-[var(--surface)] px-6 py-3.5">
              <div className="flex items-center gap-2">
                {selectedChannel.type === 'DIRECT' ? (
                  <User className="h-5 w-5 text-blue-500" />
                ) : (
                  <Hash className="h-5 w-5 text-indigo-500" />
                )}
                <div>
                  <div className="text-sm font-bold">
                    {selectedChannel.name || (selectedChannel.type === 'DIRECT' ? 'Direct Chat' : 'Unnamed Channel')}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {selectedChannel.type === 'DIRECT' ? 'Direct Message' : 'Group Text Channel'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-sm text-[var(--text-secondary)]">
                  <MessageSquare className="mb-2 h-8 w-8 opacity-50" />
                  No messages yet. Say hello!
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderName === user?.username;
                  return (
                    <div
                      key={msg.id}
                      className={`group flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div className="mb-1 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                        <span className="font-semibold">@{msg.senderName}</span>
                        <span>{formatRelativeTime(msg.createdAt)}</span>
                      </div>

                      <div
                        className={`max-w-lg rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          isMine
                            ? 'bg-indigo-600 text-white'
                            : 'border border-[var(--outline)] bg-[var(--surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {msg.parentContent && (
                          <div className="mb-1.5 border-l-2 border-white/40 pl-2 text-xs opacity-75">
                            {msg.parentContent}
                          </div>
                        )}

                        {editingMsgId === msg.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="rounded bg-black/20 px-2 py-1 text-xs outline-none"
                            />
                            <button
                              onClick={() => handleSaveEdit(msg.id)}
                              className="rounded bg-emerald-500 p-1 text-white cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingMsgId(null)}
                              className="rounded bg-black/30 p-1 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div>{msg.content}</div>
                        )}
                      </div>

                      <div className="mt-1 flex gap-2 opacity-0 transition group-hover:opacity-100">
                        <button
                          onClick={() => setReplyTo(msg)}
                          className="text-[11px] text-[var(--text-secondary)] hover:text-indigo-400 cursor-pointer"
                        >
                          <Reply className="mr-0.5 inline h-3 w-3" /> Reply
                        </button>
                        {isMine && (
                          <>
                            <button
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditingText(msg.content);
                              }}
                              className="text-[11px] text-[var(--text-secondary)] hover:text-indigo-400 cursor-pointer"
                            >
                              <Edit2 className="mr-0.5 inline h-3 w-3" /> Edit
                            </button>
                            <button
                              onClick={async () => {
                                await service.deleteMessage(selectedChannel.id, msg.id);
                                loadMessages();
                              }}
                              className="text-[11px] text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="mr-0.5 inline h-3 w-3" /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-[var(--outline)] bg-[var(--surface)] p-4"
            >
              {replyTo && (
                <div className="mb-2 flex items-center justify-between rounded-xl bg-[var(--elevated)] px-3 py-1.5 text-xs">
                  <span className="truncate">
                    Replying to <strong>@{replyTo.senderName}</strong>: {replyTo.content}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="ml-2 text-[var(--text-secondary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder={`Message ${
                    selectedChannel.type === 'DIRECT'
                      ? selectedChannel.name || 'Direct Chat'
                      : '#' + (selectedChannel.name || 'channel')
                  }...`}
                  className="flex-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white hover:brightness-110 cursor-pointer"
                >
                  <Send className="h-4 w-4" /> Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-[var(--text-secondary)]">
            Select or create a channel to start chatting.
          </div>
        )}
      </div>

      {/* New Channel Modal */}
      {newChannelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateChannel}
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">New Text Channel</h3>
              <button
                type="button"
                onClick={() => setNewChannelOpen(false)}
                className="text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {groups.length === 0 ? (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-400">
                Create or join a campus group first. Group text channels must belong to a group.
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Group
                </label>
                <select
                  required
                  value={newChannelGroupId}
                  onChange={(e) => setNewChannelGroupId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <input
              autoFocus
              required
              type="text"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value)}
              placeholder="e.g. exam-revision"
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={groups.length === 0}
              className="w-full rounded-xl bg-indigo-500 py-2.5 text-sm font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              Create Channel
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
