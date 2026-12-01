import type {
  AccountResponse,
  ActionTokenResponse,
  ChannelResponse,
  CommentResponse,
  CreateAccountRequest,
  CreateChannelRequest,
  CreateCommentRequest,
  CreateEventRequest,
  CreateGroupRequest,
  CreateMessageRequest,
  CreatePostRequest,
  CreateStoryRequest,
  CustomPlace,
  DirectChannelResponse,
  EventCategory,
  EventResponse,
  FriendshipResponse,
  GroupMemberResponse,
  GroupResponse,
  LoginRequest,
  MessageResponse,
  NotificationResponse,
  ParticipantResponse,
  ParticipantStatus,
  PlaceCategory,
  PostResponse,
  PresignedUrlResponse,
  SnowflakeId,
  StoryMapMarkerResponse,
  StoryResponse,
  TokenResponse,
  TokenType,
  UpdateEventRequest,
  UpdateProfileRequest,
  UserLocationDto,
  UserProfileResponse,
} from '../types/api';
import {
  normalizeAuthToken,
  normalizeChannel,
  normalizeComment,
  normalizeDirectChannel,
  normalizeEvent,
  normalizeFriendship,
  normalizeGeoLocation,
  normalizeGroup,
  normalizeGroupMember,
  normalizeMessage,
  normalizeNotification,
  normalizeParticipant,
  normalizePost,
  normalizeStoryMarker,
  normalizeStoryResponse,
  normalizeUnreadCount,
  normalizeUserProfile,
  unwrapArray,
} from './normalizer';
import type { CampusLoopService } from './types';

export const DEFAULT_CLOUDFLARE_API = 'https://campusloop-api.rohovskyi.dev';
const CUSTOM_PLACES_KEY = 'campusloop_live_custom_places_v1';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_CLOUDFLARE_API;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(localhost|127\.|10\.|192\.168\.)/i.test(trimmed)) return `http://${trimmed}`;
  return `https://${trimmed}`;
}

export async function testBackendConnection(baseUrl: string): Promise<{ ok: boolean; status: number; ms: number; message: string }> {
  const normalized = normalizeBaseUrl(baseUrl);
  const useProxy = normalized === DEFAULT_CLOUDFLARE_API;
  const probes = ['/api/v1/health', '/api/v1/events/upcoming?page=0&size=1'];
  const start = performance.now();

  for (const path of probes) {
    const url = useProxy ? path : `${normalized}${path}`;
    try {
      const res = await fetch(url, { method: 'GET' });
      const ms = Math.round(performance.now() - start);
      if (res.ok || res.status === 401 || res.status === 403) {
        return { ok: true, status: res.status, ms, message: `HTTP ${res.status} (${ms} ms)` };
      }
    } catch {
      // try next probe
    }
  }
  const ms = Math.round(performance.now() - start);
  return { ok: false, status: 0, ms, message: `Unreachable (${ms} ms)` };
}

export class LiveApiService implements CampusLoopService {
  private getBaseUrl: () => string;
  private getToken: () => string | null;

  constructor(getBaseUrl: () => string, getToken: () => string | null) {
    this.getBaseUrl = getBaseUrl;
    this.getToken = getToken;
  }

  private buildUrl(path: string): string {
    const base = normalizeBaseUrl(this.getBaseUrl());
    // Proxy /api/* via Vite dev server in dev or Cloudflare Pages Function in production
    if (base === DEFAULT_CLOUDFLARE_API && path.startsWith('/api')) {
      return path;
    }
    return `${base}${path}`;
  }

  private async request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
    const headers = new Headers(init.headers);
    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }
    if (auth) {
      const token = this.getToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    const res = await fetch(this.buildUrl(path), { ...init, headers });
    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      const msg =
        parsed && typeof parsed === 'object' && ('message' in parsed || 'error' in parsed)
          ? String((parsed as Record<string, unknown>).message || (parsed as Record<string, unknown>).error)
          : typeof parsed === 'string' && parsed
          ? parsed
          : `Request failed with HTTP ${res.status}`;
      throw new ApiError(res.status, msg);
    }

    return parsed as T;
  }

  private async getListOrEmpty<T>(path: string, mapper: (raw: unknown) => T): Promise<T[]> {
    try {
      const data = await this.request<unknown>(path);
      return unwrapArray(data).map(mapper);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      throw err;
    }
  }

  async login(req: LoginRequest): Promise<TokenResponse> {
    const data = await this.request<unknown>(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify(req) },
      false
    );
    return normalizeAuthToken(data);
  }

  register(req: CreateAccountRequest): Promise<AccountResponse> {
    return this.request<AccountResponse>(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify(req) },
      false
    );
  }

  async getMyProfile(): Promise<UserProfileResponse> {
    const data = await this.request<unknown>('/api/v1/profiles/me');
    return normalizeUserProfile(data);
  }

  async updateMyProfile(req: UpdateProfileRequest): Promise<UserProfileResponse> {
    const data = await this.request<unknown>('/api/v1/profiles/me', {
      method: 'PUT',
      body: JSON.stringify(req),
    });
    return normalizeUserProfile(data);
  }

  async getProfile(userId: string): Promise<UserProfileResponse> {
    const data = await this.request<unknown>(`/api/v1/profiles/${encodeURIComponent(userId)}`);
    return normalizeUserProfile(data);
  }

  searchUsers(query: string): Promise<UserProfileResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/users/search?query=${encodeURIComponent(query)}&page=0&size=50`,
      normalizeUserProfile
    );
  }

  async getUpcomingEvents(category?: EventCategory): Promise<EventResponse[]> {
    const qs = new URLSearchParams({ page: '0', size: '100' });
    if (category) qs.set('category', category);
    const data = await this.request<unknown>(`/api/v1/events/upcoming?${qs.toString()}`);
    return unwrapArray(data).map(normalizeEvent);
  }

  async getMyCreatedEvents(): Promise<EventResponse[]> {
    try {
      const data = await this.request<unknown>('/api/v1/events/my/created?page=0&size=100');
      return unwrapArray(data).map(normalizeEvent);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        const [me, upcoming] = await Promise.all([this.getMyProfile(), this.getUpcomingEvents()]);
        return upcoming.filter((e) => e.creatorId === me.userId);
      }
      throw err;
    }
  }

  async getEventDetails(eventId: string): Promise<EventResponse> {
    try {
      const data = await this.request<unknown>(`/api/v1/events/${encodeURIComponent(eventId)}`);
      return normalizeEvent(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        const upcoming = await this.getUpcomingEvents();
        const found = upcoming.find((e) => e.id === eventId);
        if (found) return found;
      }
      throw err;
    }
  }

  async createEvent(req: CreateEventRequest): Promise<EventResponse> {
    const data = await this.request<unknown>('/api/v1/events', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    return normalizeEvent(data);
  }

  async updateEvent(eventId: string, req: UpdateEventRequest): Promise<EventResponse> {
    const data = await this.request<unknown>(`/api/v1/events/${encodeURIComponent(eventId)}`, {
      method: 'PUT',
      body: JSON.stringify(req),
    });
    return normalizeEvent(data);
  }

  async cancelEvent(eventId: string): Promise<EventResponse> {
    const data = await this.request<unknown>(`/api/v1/events/${encodeURIComponent(eventId)}/cancel`, {
      method: 'DELETE',
    });
    return normalizeEvent(data);
  }

  async completeEvent(eventId: string): Promise<EventResponse> {
    const data = await this.request<unknown>(`/api/v1/events/${encodeURIComponent(eventId)}/complete`, {
      method: 'PUT',
    });
    return normalizeEvent(data);
  }

  getEventParticipants(eventId: string): Promise<ParticipantResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/events/${encodeURIComponent(eventId)}/participants?page=0&size=100`,
      (item) => normalizeParticipant(item, eventId)
    );
  }

  getMyParticipants(): Promise<ParticipantResponse[]> {
    return this.getListOrEmpty('/api/v1/events/my-participants?page=0&size=100', (item) =>
      normalizeParticipant(item)
    );
  }

  async joinEvent(eventId: string): Promise<void> {
    await this.request<void>(`/api/v1/events/${encodeURIComponent(eventId)}/participants`, {
      method: 'POST',
    });
  }

  async leaveEvent(eventId: string): Promise<void> {
    await this.request<void>(`/api/v1/events/${encodeURIComponent(eventId)}/participants/me`, {
      method: 'DELETE',
    });
  }

  async updateParticipant(
    eventId: string,
    targetUserId: string,
    status: ParticipantStatus
  ): Promise<ParticipantResponse | null> {
    const data = await this.request<unknown>(
      `/api/v1/events/${encodeURIComponent(eventId)}/participants/${encodeURIComponent(
        targetUserId
      )}?status=${encodeURIComponent(status)}`,
      { method: 'PUT' }
    );
    return data ? normalizeParticipant(data, eventId) : null;
  }

  getGroups(): Promise<GroupResponse[]> {
    return this.getListOrEmpty('/api/v1/groups?page=0&size=100', normalizeGroup);
  }

  searchGroups(query: string): Promise<GroupResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/groups/search?query=${encodeURIComponent(query)}&page=0&size=50`,
      normalizeGroup
    );
  }

  async createGroup(req: CreateGroupRequest): Promise<GroupResponse> {
    const data = await this.request<unknown>('/api/v1/groups', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    return normalizeGroup(data);
  }

  async joinGroup(groupId: string): Promise<void> {
    await this.request<void>(`/api/v1/groups/${encodeURIComponent(groupId)}/join`, {
      method: 'POST',
    });
  }

  async leaveGroup(groupId: string): Promise<void> {
    await this.request<void>(`/api/v1/groups/${encodeURIComponent(groupId)}/leave`, {
      method: 'DELETE',
    });
  }

  getGroupMembers(groupId: string): Promise<GroupMemberResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/groups/${encodeURIComponent(groupId)}/members?page=0&size=100`,
      normalizeGroupMember
    );
  }

  getGroupPosts(groupId: string): Promise<PostResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/groups/${encodeURIComponent(groupId)}/posts?page=0&size=100`,
      normalizePost
    );
  }

  async createPost(groupId: string, req: CreatePostRequest): Promise<PostResponse> {
    const data = await this.request<unknown>(
      `/api/v1/groups/${encodeURIComponent(groupId)}/posts`,
      { method: 'POST', body: JSON.stringify(req) }
    );
    return normalizePost(data);
  }

  getPostComments(groupId: string, postId: string): Promise<CommentResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(
        postId
      )}/comments?page=0&size=100`,
      normalizeComment
    );
  }

  async createComment(
    groupId: string,
    postId: string,
    req: CreateCommentRequest
  ): Promise<CommentResponse> {
    const data = await this.request<unknown>(
      `/api/v1/groups/${encodeURIComponent(groupId)}/posts/${encodeURIComponent(postId)}/comments`,
      { method: 'POST', body: JSON.stringify(req) }
    );
    return normalizeComment(data);
  }

  getMyChannels(): Promise<ChannelResponse[]> {
    return this.getListOrEmpty('/api/v1/channels/me?page=0&size=100', normalizeChannel);
  }

  getDirectChannels(): Promise<DirectChannelResponse[]> {
    return this.getListOrEmpty('/api/v1/channels/my-channels', normalizeDirectChannel);
  }

  getGroupChannels(groupId: string): Promise<ChannelResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/channels/group/${encodeURIComponent(groupId)}?page=0&size=100`,
      normalizeChannel
    );
  }

  async createChannel(req: CreateChannelRequest): Promise<ChannelResponse> {
    const data = await this.request<unknown>('/api/v1/channels', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    return normalizeChannel(data);
  }

  async createDirectChannel(userId: string): Promise<ChannelResponse> {
    const data = await this.request<unknown>(
      `/api/v1/channels/direct?userId=${encodeURIComponent(userId)}`,
      { method: 'POST' }
    );
    return normalizeChannel(data);
  }

  getChannelMessages(channelId: SnowflakeId): Promise<MessageResponse[]> {
    return this.getListOrEmpty(
      `/api/v1/channels/${encodeURIComponent(channelId)}/messages?page=0&size=100`,
      (item) => normalizeMessage(item, channelId)
    );
  }

  async sendMessage(channelId: SnowflakeId, req: CreateMessageRequest): Promise<MessageResponse> {
    const data = await this.request<unknown>(
      `/api/v1/channels/${encodeURIComponent(channelId)}/messages`,
      { method: 'POST', body: JSON.stringify(req) }
    );
    return normalizeMessage(data, channelId);
  }

  async editMessage(
    channelId: SnowflakeId,
    messageId: SnowflakeId,
    content: string
  ): Promise<MessageResponse> {
    const data = await this.request<unknown>(
      `/api/v1/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}`,
      { method: 'PUT', body: JSON.stringify({ content }) }
    );
    return normalizeMessage(data, channelId);
  }

  async deleteMessage(channelId: SnowflakeId, messageId: SnowflakeId): Promise<void> {
    await this.request<void>(
      `/api/v1/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}`,
      { method: 'DELETE' }
    );
  }

  async markChannelRead(channelId: SnowflakeId, messageId: SnowflakeId): Promise<void> {
    try {
      await this.request<void>(
        `/api/v1/channels/${encodeURIComponent(channelId)}/messages/${encodeURIComponent(messageId)}/read`,
        { method: 'POST' }
      );
    } catch {
      // Ignore if endpoint is optional
    }
  }

  getFriends(): Promise<FriendshipResponse[]> {
    return this.getListOrEmpty('/api/v1/friends?page=0&size=100', normalizeFriendship);
  }

  getIncomingFriendRequests(): Promise<FriendshipResponse[]> {
    return this.getListOrEmpty(
      '/api/v1/friends/requests/incoming?page=0&size=100',
      normalizeFriendship
    );
  }

  async sendFriendRequest(targetUserId: string): Promise<void> {
    await this.request<void>(`/api/v1/friends/requests/${encodeURIComponent(targetUserId)}`, {
      method: 'POST',
    });
  }

  async acceptFriendRequest(requesterId: string): Promise<void> {
    await this.request<void>(
      `/api/v1/friends/requests/${encodeURIComponent(requesterId)}/accept`,
      { method: 'PUT' }
    );
  }

  async rejectFriendRequest(requesterId: string): Promise<void> {
    await this.request<void>(
      `/api/v1/friends/requests/${encodeURIComponent(requesterId)}/reject`,
      { method: 'DELETE' }
    );
  }

  async removeFriend(targetUserId: string): Promise<void> {
    await this.request<void>(`/api/v1/friends/${encodeURIComponent(targetUserId)}`, {
      method: 'DELETE',
    });
  }

  getNearbyStories(
    lat: number,
    lng: number,
    radiusMeters = 5000
  ): Promise<StoryMapMarkerResponse[]> {
    const qs = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      radiusInMeters: String(radiusMeters),
    });
    return this.getListOrEmpty(`/api/v1/stories/nearby?${qs.toString()}`, normalizeStoryMarker);
  }

  async createStory(req: CreateStoryRequest): Promise<StoryResponse> {
    const data = await this.request<unknown>('/api/v1/stories', {
      method: 'POST',
      body: JSON.stringify(req),
    });
    return normalizeStoryResponse(data);
  }

  async deleteStory(storyId: string): Promise<void> {
    await this.request<void>(`/api/v1/stories/${encodeURIComponent(storyId)}`, {
      method: 'DELETE',
    });
  }

  async markStoryViewed(storyId: string): Promise<void> {
    try {
      await this.request<void>(`/api/v1/stories/${encodeURIComponent(storyId)}/view`, {
        method: 'POST',
      });
    } catch {
      // Ignore if endpoint is optional
    }
  }

  getUploadUrl(folderName: string, fileName: string): Promise<PresignedUrlResponse> {
    return this.request<PresignedUrlResponse>('/api/v1/storage/upload-url', {
      method: 'POST',
      body: JSON.stringify({ folderName, fileName }),
    });
  }

  getFriendsLocations(radiusMeters = 10000): Promise<UserLocationDto[]> {
    return this.getListOrEmpty(
      `/api/v1/geo/friends?radiusMeters=${encodeURIComponent(String(radiusMeters))}`,
      normalizeGeoLocation
    );
  }

  async updateMyLocation(lat: number, lng: number): Promise<void> {
    await this.request<void>('/api/v1/geo/location', {
      method: 'POST',
      body: JSON.stringify({ latitude: lat, longitude: lng }),
    });
  }

  async enableGhostMode(): Promise<void> {
    await this.request<void>('/api/v1/geo/ghost', { method: 'DELETE' });
  }

  async getCustomPlaces(): Promise<CustomPlace[]> {
    try {
      const raw = localStorage.getItem(CUSTOM_PLACES_KEY);
      return raw ? (JSON.parse(raw) as CustomPlace[]) : [];
    } catch {
      return [];
    }
  }

  async addCustomPlace(
    name: string,
    category: PlaceCategory,
    lat: number,
    lng: number
  ): Promise<CustomPlace> {
    const places = await this.getCustomPlaces();
    const created: CustomPlace = {
      id: crypto.randomUUID(),
      name,
      category,
      latitude: lat,
      longitude: lng,
      createdAtMillis: Date.now(),
    };
    localStorage.setItem(CUSTOM_PLACES_KEY, JSON.stringify([...places, created]));
    return created;
  }

  async deleteCustomPlace(id: string): Promise<void> {
    const places = await this.getCustomPlaces();
    localStorage.setItem(
      CUSTOM_PLACES_KEY,
      JSON.stringify(places.filter((p) => p.id !== id))
    );
  }

  getNotifications(): Promise<NotificationResponse[]> {
    return this.getListOrEmpty('/api/v1/notifications?page=0&size=100', normalizeNotification);
  }

  async getUnreadNotificationsCount(): Promise<number> {
    try {
      const res = await this.request<unknown>('/api/v1/notifications/count-unread');
      return normalizeUnreadCount(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return 0;
      throw err;
    }
  }

  async markNotificationRead(id: string): Promise<void> {
    await this.request<void>(`/api/v1/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsRead(): Promise<void> {
    await this.request<void>('/api/v1/notifications/read-all', { method: 'PATCH' });
  }

  async deleteNotification(id: string): Promise<void> {
    await this.request<void>(`/api/v1/notifications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  generateToken(type: TokenType, targetEntityId: string): Promise<ActionTokenResponse> {
    return this.request<ActionTokenResponse>('/api/v1/tokens/generate', {
      method: 'POST',
      body: JSON.stringify({ type, targetEntityId, durationInMinutes: 1440, maxUses: 25 }),
    });
  }

  async consumeToken(token: string, type: TokenType): Promise<string> {
    const res = await this.request<{ content?: string }>('/api/v1/tokens/consume', {
      method: 'POST',
      body: JSON.stringify({ token, type }),
    });
    return res?.content || 'Invite token redeemed successfully.';
  }
}
