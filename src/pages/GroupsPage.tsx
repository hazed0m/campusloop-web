import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  EyeOff,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Send,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  CommentResponse,
  GroupMemberResponse,
  GroupResponse,
  PostResponse,
} from '../types/api';
import { formatRelativeTime, getInitials } from '../utils/format';

export const GroupsPage: React.FC = () => {
  const { user, service, refreshVersion, toast } = useApp();

  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<GroupResponse | null>(null);
  const [members, setMembers] = useState<GroupMemberResponse[]>([]);
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommentResponse[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [groupSubTab, setGroupSubTab] = useState<'feed' | 'members'>('feed');

  // Create Group modal
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [newGrpName, setNewGrpName] = useState('');
  const [newGrpDesc, setNewGrpDesc] = useState('');
  const [newGrpPrivate, setNewGrpPrivate] = useState(false);

  // Create Post modal
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postAnon, setPostAnon] = useState(false);

  const loadGroups = useCallback(async () => {
    const list = search.trim()
      ? await service.searchGroups(search).catch(() => [])
      : await service.getGroups().catch(() => []);
    setGroups(list);
    setSelectedGroup((prev) => {
      if (prev) {
        return list.find((g) => g.id === prev.id) || list[0] || null;
      }
      return list[0] || null;
    });
  }, [service, search]);

  const loadGroupDetail = useCallback(
    async (groupId: string) => {
      const [memList, postList] = await Promise.all([
        service.getGroupMembers(groupId).catch(() => []),
        service.getGroupPosts(groupId).catch(() => []),
      ]);
      setMembers(memList);
      setPosts(postList);
      const commentEntries = await Promise.all(
        postList.map(async (p) => [p.id, await service.getPostComments(groupId, p.id).catch(() => [])] as const)
      );
      const nextMap: Record<string, CommentResponse[]> = {};
      commentEntries.forEach(([id, list]) => {
        nextMap[id] = list;
      });
      setCommentsByPost(nextMap);
    },
    [service]
  );

  useEffect(() => {
    loadGroups();
  }, [loadGroups, refreshVersion]);

  useEffect(() => {
    if (selectedGroup) {
      loadGroupDetail(selectedGroup.id);
    }
  }, [selectedGroup, loadGroupDetail, refreshVersion]);

  const isMember = Boolean(members.some((m) => m.userId === user?.userId));

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGrpName.trim()) return;
    try {
      const created = await service.createGroup({
        name: newGrpName.trim(),
        description: newGrpDesc.trim(),
        isPrivate: newGrpPrivate,
      });
      toast(`Group "${created.name}" created!`, 'success');
      setCreateGroupOpen(false);
      setNewGrpName('');
      setNewGrpDesc('');
      setNewGrpPrivate(false);
      await loadGroups();
      setSelectedGroup(created);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create group', 'error');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup || !postTitle.trim() || !postContent.trim()) return;
    try {
      await service.createPost(selectedGroup.id, {
        title: postTitle.trim(),
        content: postContent.trim(),
        isAnonymous: postAnon,
        attachments: [],
      });
      toast('Post published to group feed!', 'success');
      setCreatePostOpen(false);
      setPostTitle('');
      setPostContent('');
      setPostAnon(false);
      loadGroupDetail(selectedGroup.id);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to publish post', 'error');
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!selectedGroup) return;
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    try {
      await service.createComment(selectedGroup.id, postId, { content: text });
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      loadGroupDetail(selectedGroup.id);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to post comment', 'error');
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6 lg:flex-row">
      {/* Left Column: Group Directory */}
      <div className="w-full shrink-0 space-y-4 lg:w-80">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold">Campus Groups</h1>
          <button
            onClick={() => setCreateGroupOpen(true)}
            className="flex items-center gap-1 rounded-xl bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search societies & groups..."
            className="w-full rounded-xl border border-[var(--outline)] bg-[var(--surface)] py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="space-y-2">
          {groups.map((g) => {
            const active = selectedGroup?.id === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGroup(g)}
                className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : 'border-[var(--outline)] bg-[var(--surface)] hover:border-indigo-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <span className="truncate">{g.name}</span>
                    {g.isVerified && <BadgeCheck className="h-4 w-4 text-indigo-500 shrink-0" />}
                    {g.isPrivate && <Lock className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {g.description}
                </p>
                <div className="mt-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                  {g.memberCount} members
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Selected Group Feed & Members */}
      <div className="min-w-0 flex-1 space-y-5">
        {selectedGroup ? (
          <>
            <div className="rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-extrabold">{selectedGroup.name}</h2>
                    {selectedGroup.isVerified && (
                      <BadgeCheck className="h-5 w-5 text-indigo-500" />
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {selectedGroup.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isMember ? (
                    <>
                      <button
                        onClick={() => setCreatePostOpen(true)}
                        className="flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" /> New Post
                      </button>
                      <button
                        onClick={async () => {
                          await service.leaveGroup(selectedGroup.id);
                          toast(`Left ${selectedGroup.name}`, 'info');
                          loadGroups();
                          loadGroupDetail(selectedGroup.id);
                        }}
                        className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 cursor-pointer"
                      >
                        <UserMinus className="h-3.5 w-3.5" /> Leave
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={async () => {
                        await service.joinGroup(selectedGroup.id);
                        toast(`Joined ${selectedGroup.name}!`, 'success');
                        loadGroups();
                        loadGroupDetail(selectedGroup.id);
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white hover:brightness-110 cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" /> Join Group
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-2 border-t border-[var(--outline)] pt-4">
                <button
                  onClick={() => setGroupSubTab('feed')}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    groupSubTab === 'feed'
                      ? 'bg-indigo-500 text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
                  }`}
                >
                  Discussion Feed ({posts.length})
                </button>
                <button
                  onClick={() => setGroupSubTab('members')}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    groupSubTab === 'members'
                      ? 'bg-indigo-500 text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--elevated)]'
                  }`}
                >
                  Members ({members.length})
                </button>
              </div>
            </div>

            {groupSubTab === 'feed' ? (
              posts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--outline)] p-10 text-center text-sm text-[var(--text-secondary)]">
                  No posts yet. Start a conversation in {selectedGroup.name}!
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => {
                    const postComments = commentsByPost[post.id] || [];
                    return (
                      <div
                        key={post.id}
                        className="rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-5"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-400">
                              {post.isAnonymous ? '?' : getInitials(post.author?.username)}
                            </div>
                            <div>
                              <div className="text-xs font-bold">
                                {post.isAnonymous ? 'Anonymous Student' : `@${post.author?.username}`}
                              </div>
                              <div className="text-[11px] text-[var(--text-secondary)]">
                                {formatRelativeTime(post.createdAt)}
                              </div>
                            </div>
                          </div>
                          {post.isAnonymous && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                              <EyeOff className="h-3 w-3" /> Anonymous
                            </span>
                          )}
                        </div>

                        {post.title && <h3 className="text-base font-bold">{post.title}</h3>}
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {post.content}
                        </p>

                        {/* Comments */}
                        <div className="mt-4 space-y-2.5 border-t border-[var(--outline)] pt-3">
                          {postComments.map((c) => (
                            <div
                              key={c.id}
                              className="rounded-xl bg-[var(--bg)]/70 px-3.5 py-2 text-xs"
                            >
                              <span className="font-bold text-indigo-400">
                                @{c.author?.username || 'student'}:{' '}
                              </span>
                              <span>{c.content}</span>
                              <span className="ml-2 text-[10px] text-[var(--text-secondary)]">
                                {formatRelativeTime(c.createdAt)}
                              </span>
                            </div>
                          ))}

                          <div className="flex items-center gap-2 pt-1">
                            <MessageSquare className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
                            <input
                              type="text"
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddComment(post.id);
                              }}
                              placeholder="Write a comment..."
                              className="flex-1 rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                            />
                            <button
                              onClick={() => handleAddComment(post.id)}
                              className="rounded-xl bg-indigo-500 p-1.5 text-white hover:brightness-110 cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-400">
                        {getInitials(m.username)}
                      </div>
                      <div>
                        <div className="text-sm font-bold">@{m.username}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{m.role}</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500">
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[var(--outline)] text-sm text-[var(--text-secondary)]">
            <Users className="mr-2 h-5 w-5" /> Select a group to view posts
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {createGroupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateGroup}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Create Campus Group</h3>
              <button
                type="button"
                onClick={() => setCreateGroupOpen(false)}
                className="text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              type="text"
              value={newGrpName}
              onChange={(e) => setNewGrpName(e.target.value)}
              placeholder="Group / Society Name"
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <textarea
              rows={3}
              value={newGrpDesc}
              onChange={(e) => setNewGrpDesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={newGrpPrivate}
                onChange={(e) => setNewGrpPrivate(e.target.checked)}
              />
              Private group (invite only)
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-500 py-2.5 text-sm font-bold text-white hover:brightness-110 cursor-pointer"
            >
              Create Group
            </button>
          </form>
        </div>
      )}

      {/* Create Post Modal */}
      {createPostOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Create Post</h3>
              <button
                type="button"
                onClick={() => setCreatePostOpen(false)}
                className="text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Post title"
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <textarea
              required
              rows={4}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Share an update, question, or study tip..."
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={postAnon}
                onChange={(e) => setPostAnon(e.target.checked)}
              />
              Post anonymously
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-500 py-2.5 text-sm font-bold text-white hover:brightness-110 cursor-pointer"
            >
              Publish Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
