import React, { useCallback, useEffect, useState } from 'react';
import { Camera, MapPin, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CAMPUS_PRESET_LOCATIONS,
  DUBLIN_CAMPUS_CENTER,
  type StoryMapMarkerResponse,
  type StoryPrivacy,
} from '../types/api';
import { formatRelativeTime, getInitials } from '../utils/format';

const PRESET_STORY_IMAGES = [
  {
    label: 'Campus Quad',
    url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Hackathon Lab',
    url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Library Pods',
    url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Coffee Hub',
    url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
  },
];

export const StoriesPage: React.FC = () => {
  const { mode, user, service, refreshVersion, toast } = useApp();

  const [stories, setStories] = useState<StoryMapMarkerResponse[]>([]);
  const [activeStory, setActiveStory] = useState<StoryMapMarkerResponse | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [mediaUrl, setMediaUrl] = useState(PRESET_STORY_IMAGES[0].url);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState(PRESET_STORY_IMAGES[0].url);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [caption, setCaption] = useState('');
  const [privacy, setPrivacy] = useState<StoryPrivacy>('EVERYONE');
  const [locIdx, setLocIdx] = useState(0);

  const loadStories = useCallback(async () => {
    const list = await service
      .getNearbyStories(DUBLIN_CAMPUS_CENTER[0], DUBLIN_CAMPUS_CENTER[1])
      .catch(() => []);
    setStories(list);
  }, [service]);

  useEffect(() => {
    loadStories();
  }, [loadStories, refreshVersion]);

  const openStory = (st: StoryMapMarkerResponse) => {
    setActiveStory(st);
    service.markStoryViewed(st.storyId).catch(() => {});
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mode === 'demo') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMediaUrl(reader.result);
          setMediaPreviewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploadingFile(true);
    const localPreview = URL.createObjectURL(file);
    setMediaPreviewUrl(localPreview);
    try {
      const { uploadUrl, fileKey } = await service.getUploadUrl('stories', file.name);
      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error(`Upload failed with HTTP ${putRes.status}`);
      }
      setMediaUrl(fileKey);
      toast('Media uploaded to storage!', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to upload image', 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    const loc = CAMPUS_PRESET_LOCATIONS[locIdx] || CAMPUS_PRESET_LOCATIONS[0];
    try {
      await service.createStory({
        mediaFileKey: mediaUrl,
        caption: caption.trim(),
        privacy,
        latitude: loc.latitude,
        longitude: loc.longitude,
      });
      toast('Story posted to campus map!', 'success');
      setCreateOpen(false);
      setCaption('');
      loadStories();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to post story', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Campus Stories</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Geo-pinned student moments around TU Dublin Grangegorman.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-500 px-4 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Post Story
        </button>
      </div>

      {/* Story Rings Strip */}
      <div className="flex gap-4 overflow-x-auto pb-2">
        {stories.map((st) => (
          <button
            key={st.storyId}
            onClick={() => openStory(st)}
            className="flex shrink-0 flex-col items-center gap-1.5 cursor-pointer"
          >
            <div className="rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 p-0.5">
              <img
                src={st.mediaUrl}
                alt={st.authorName}
                className="h-16 w-16 rounded-full border-2 border-[var(--bg)] object-cover"
              />
            </div>
            <span className="max-w-20 truncate text-xs font-semibold">{st.authorName.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Story Cards */}
      {stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--outline)] p-12 text-center">
          <Camera className="mb-2 h-9 w-9 text-[var(--text-secondary)]" />
          <div className="text-sm font-bold">No nearby stories yet</div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((st) => (
            <div
              key={st.storyId}
              onClick={() => openStory(st)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-[var(--outline)] bg-[var(--surface)] transition hover:border-pink-500/60 hover:shadow-lg"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={st.mediaUrl}
                  alt={st.caption || st.authorName}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-500 text-xs font-bold">
                      {getInitials(st.authorName)}
                    </div>
                    <div>
                      <div className="text-xs font-bold">{st.authorName}</div>
                      <div className="text-[10px] opacity-80">{formatRelativeTime(st.createdAt)}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm">{st.caption || 'Campus moment'}</p>
                <div className="mt-2 flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <MapPin className="h-3.5 w-3.5 text-pink-500" />
                  {st.latitude.toFixed(4)}, {st.longitude.toFixed(4)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-black text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeStory.mediaUrl}
              alt={activeStory.caption || 'Story'}
              className="max-h-[75vh] w-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-4">
              <div>
                <div className="text-sm font-bold">{activeStory.authorName}</div>
                <div className="text-[11px] text-slate-300">
                  {formatRelativeTime(activeStory.createdAt)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeStory.authorId === user?.userId && (
                  <button
                    onClick={async () => {
                      await service.deleteStory(activeStory.storyId);
                      setActiveStory(null);
                      loadStories();
                      toast('Story deleted', 'info');
                    }}
                    className="rounded-lg bg-rose-500/80 p-1.5 text-white cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => setActiveStory(null)}
                  className="rounded-lg bg-white/15 p-1.5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            {activeStory.caption && (
              <div className="bg-black/85 p-4 text-sm">{activeStory.caption}</div>
            )}
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateStory}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Post Campus Story</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-[var(--text-secondary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {PRESET_STORY_IMAGES.map((img) => (
                <button
                  type="button"
                  key={img.label}
                  onClick={() => {
                    setMediaUrl(img.url);
                    setMediaPreviewUrl(img.url);
                  }}
                  className={`overflow-hidden rounded-xl border-2 cursor-pointer ${
                    mediaUrl === img.url ? 'border-pink-500' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt={img.label} className="h-14 w-full object-cover" />
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Or upload photo / paste URL
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="mb-2 block w-full text-xs text-[var(--text-secondary)]"
              />
              {mediaPreviewUrl && (
                <img
                  src={mediaPreviewUrl}
                  alt="Story preview"
                  className="mb-2 h-24 w-full rounded-xl object-cover"
                />
              )}
              <input
                type="text"
                value={mediaUrl}
                onChange={(e) => {
                  setMediaUrl(e.target.value);
                  setMediaPreviewUrl(e.target.value);
                }}
                className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              />
            </div>

            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-pink-500"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={locIdx}
                onChange={(e) => setLocIdx(Number(e.target.value))}
                className="rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              >
                {CAMPUS_PRESET_LOCATIONS.map((l, i) => (
                  <option key={l.name} value={i}>
                    {l.name.split('—')[0].split('(')[0].trim()}
                  </option>
                ))}
              </select>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as StoryPrivacy)}
                className="rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="EVERYONE">Everyone</option>
                <option value="FRIENDS">Friends Only</option>
                <option value="ONLY_ME">Only Me</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={uploadingFile}
              className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-indigo-500 py-2.5 text-sm font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {uploadingFile ? 'Uploading...' : 'Share Story'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
