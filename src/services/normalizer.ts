import {
  CAMPUS_PRESET_LOCATIONS,
  DUBLIN_CAMPUS_CENTER,
  normalizeEventCategory,
  type ChannelResponse,
  type CommentResponse,
  type DirectChannelResponse,
  type EventResponse,
  type EventStatus,
  type EventType,
  type FriendshipResponse,
  type FriendshipStatus,
  type GroupMemberResponse,
  type GroupResponse,
  type MessageResponse,
  type NotificationResponse,
  type ParticipantResponse,
  type ParticipantStatus,
  type PostResponse,
  type StoryMapMarkerResponse,
  type StoryPrivacy,
  type StoryResponse,
  type TokenResponse,
  type UserInterest,
  type UserLocationDto,
  type UserProfileResponse,
} from '../types/api';

type AnyObj = Record<string, unknown>;

const VALID_INTERESTS: ReadonlySet<UserInterest> = new Set([
  'PROGRAMMING',
  'AI_ML',
  'CYBERSECURITY',
  'WEB_DEV',
  'MOBILE_DEV',
  'GAMING',
  'SPORTS',
  'MUSIC',
  'READING',
  'STARTUPS',
  'DESIGN',
  'HACKATHONS',
  'LANGUAGES',
  'PHOTOGRAPHY',
]);

function mapInterest(raw: string): UserInterest | null {
  const upper = raw.trim().toUpperCase();
  if (VALID_INTERESTS.has(upper as UserInterest)) return upper as UserInterest;
  switch (upper) {
    case 'CODING':
    case 'CODE':
    case 'SOFTWARE':
    case 'SOFTWARE_DEV':
      return 'PROGRAMMING';
    case 'TECH':
    case 'TECHNOLOGY':
      return 'WEB_DEV';
    case 'AI':
    case 'ML':
      return 'AI_ML';
    case 'SPORT':
      return 'SPORTS';
    case 'PHOTO':
    case 'CAMERA':
      return 'PHOTOGRAPHY';
    case 'STARTUP':
    case 'BUSINESS':
      return 'STARTUPS';
    case 'HACKATHON':
      return 'HACKATHONS';
    case 'GAME':
    case 'GAMES':
      return 'GAMING';
    case 'BOOK':
    case 'BOOKS':
      return 'READING';
    default:
      return null;
  }
}

function asObj(val: unknown): AnyObj {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as AnyObj) : {};
}

function str(obj: AnyObj, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return undefined;
}

function num(obj: AnyObj, ...keys: string[]): number | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() !== '') {
      const parsed = Number(v);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return undefined;
}

function bool(obj: AnyObj, ...keys: string[]): boolean | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
  }
  return undefined;
}

export function unwrapArray(data: unknown): AnyObj[] {
  if (Array.isArray(data)) return data.map(asObj);
  const obj = asObj(data);
  const arr = obj.content ?? obj.items ?? obj.data;
  if (Array.isArray(arr)) return arr.map(asObj);
  return [];
}

function resolveCampusCoords(zone?: string): [number, number] {
  if (zone) {
    const lower = zone.toLowerCase();
    const matched = CAMPUS_PRESET_LOCATIONS.find(
      (p) =>
        p.name.toLowerCase().includes(lower) ||
        lower.includes(p.name.toLowerCase().split('(')[0].split('—')[0].trim())
    );
    if (matched) return [matched.latitude, matched.longitude];
  }
  return DUBLIN_CAMPUS_CENTER;
}

export function normalizeAuthToken(raw: unknown): TokenResponse {
  const obj = asObj(raw);
  const token = str(obj, 'token', 'accessToken') || '';
  return { token };
}

export function normalizeUserProfile(raw: unknown): UserProfileResponse {
  const obj = asObj(raw);
  const username = str(obj, 'username') || 'student';
  const combinedName = [str(obj, 'firstName'), str(obj, 'lastName')].filter(Boolean).join(' ').trim();
  const fullName =
    str(obj, 'fullName', 'displayName') || (combinedName || undefined) || username;
  const userId = str(obj, 'userId', 'id') || username;
  const interests: UserInterest[] = Array.isArray(obj.interests)
    ? Array.from(
        new Set(
          obj.interests
            .filter((x): x is string => typeof x === 'string')
            .map(mapInterest)
            .filter((x): x is UserInterest => x !== null)
        )
      )
    : [];

  return {
    userId,
    username,
    fullName,
    avatarUrl: str(obj, 'avatarUrl') ?? null,
    bio: str(obj, 'bio') ?? null,
    course: str(obj, 'course') ?? null,
    academicYear: num(obj, 'academicYear') ?? null,
    campus: str(obj, 'campus', 'campusZone') ?? null,
    interests,
  };
}

export function normalizeEvent(raw: unknown): EventResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const updatedAt = str(obj, 'updatedAt', 'updated_at') || createdAt;
  const startTime = str(obj, 'startTime', 'startsAt') || createdAt;
  const rawType = (str(obj, 'eventType', 'visibility') || 'OPEN').toUpperCase();
  const eventType: EventType =
    rawType === 'CLOSED' || rawType === 'PRIVATE' ? 'CLOSED' : 'OPEN';

  const rawStatus = (str(obj, 'eventStatus', 'status') || 'UPCOMING').toUpperCase();
  const eventStatus: EventStatus =
    rawStatus === 'PENDING' ||
    rawStatus === 'UPCOMING' ||
    rawStatus === 'COMPLETED' ||
    rawStatus === 'CANCELLED'
      ? (rawStatus as EventStatus)
      : 'UPCOMING';

  const locationName = str(obj, 'locationName', 'campusZone') || 'TU Dublin Campus';
  const [fallbackLat, fallbackLng] = resolveCampusCoords(locationName);
  const latitude = num(obj, 'latitude') ?? fallbackLat;
  const longitude = num(obj, 'longitude') ?? fallbackLng;

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    title: str(obj, 'title') || 'Campus Event',
    description: typeof obj.description === 'string' ? obj.description : null,
    category: normalizeEventCategory(str(obj, 'category')),
    eventType,
    eventStatus,
    startTime,
    locationName,
    latitude,
    longitude,
    maxParticipants: num(obj, 'maxParticipants') ?? null,
    creatorId: str(obj, 'creatorId', 'organizerId', 'ownerId') || '',
    createdAt,
    updatedAt,
  };
}

export function normalizeParticipant(raw: unknown, fallbackEventId = ''): ParticipantResponse {
  const obj = asObj(raw);
  const rawStatus = (str(obj, 'status') || 'APPROVED').toUpperCase();
  const status: ParticipantStatus =
    rawStatus === 'PENDING' || rawStatus === 'APPROVED' || rawStatus === 'REJECTED'
      ? (rawStatus as ParticipantStatus)
      : rawStatus === 'ACTIVE' || rawStatus === 'JOINED'
      ? 'APPROVED'
      : 'PENDING';

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    eventId: str(obj, 'eventId') || fallbackEventId,
    userId: str(obj, 'userId') || '',
    username: str(obj, 'username') || 'student',
    status,
    joinedAt: str(obj, 'joinedAt', 'createdAt') || new Date().toISOString(),
  };
}

export function normalizeGroup(raw: unknown): GroupResponse {
  const obj = asObj(raw);
  const visibility = str(obj, 'visibility');
  const isPrivate =
    bool(obj, 'isPrivate') ?? (visibility ? visibility.toUpperCase() === 'PRIVATE' : false);

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    name: str(obj, 'name', 'title') || 'Campus Group',
    description: typeof obj.description === 'string' ? obj.description : null,
    avatarUrl: str(obj, 'avatarUrl') ?? null,
    isPrivate,
    isVerified: bool(obj, 'isVerified') ?? false,
    creatorId: str(obj, 'creatorId', 'organizerId', 'ownerId') || '',
    memberCount: num(obj, 'memberCount') ?? 1,
    createdAt: str(obj, 'createdAt', 'created_at') || new Date().toISOString(),
  };
}

export function normalizeGroupMember(raw: unknown): GroupMemberResponse {
  const obj = asObj(raw);
  const role = (str(obj, 'role') || 'MEMBER').toUpperCase();
  const status = (str(obj, 'status') || 'ACTIVE').toUpperCase();
  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    userId: str(obj, 'userId') || '',
    username: str(obj, 'username') || 'student',
    role: role === 'ADMIN' || role === 'MODERATOR' ? role : 'MEMBER',
    status: status === 'BANNED' || status === 'PENDING' ? status : 'ACTIVE',
    joinedAt: str(obj, 'joinedAt', 'createdAt') || new Date().toISOString(),
  };
}

export function normalizePost(raw: unknown): PostResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const authorObj = obj.author ? asObj(obj.author) : null;
  const authorId = authorObj ? str(authorObj, 'id', 'userId') : str(obj, 'authorId', 'userId');
  const authorName = authorObj
    ? str(authorObj, 'username')
    : str(obj, 'authorName', 'username');
  const isAnonymous = bool(obj, 'isAnonymous') ?? false;

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    title: str(obj, 'title') ?? null,
    content: typeof obj.content === 'string' ? obj.content : '',
    groupId: str(obj, 'groupId') || '',
    isAnonymous,
    attachments: Array.isArray(obj.attachments) ? obj.attachments : [],
    author: isAnonymous ? null : { id: authorId || '', username: authorName || 'student' },
    createdAt,
    updatedAt: str(obj, 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeComment(raw: unknown): CommentResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const authorObj = obj.author ? asObj(obj.author) : null;
  const authorId = authorObj ? str(authorObj, 'id', 'userId') : str(obj, 'authorId', 'userId');
  const authorName = authorObj
    ? str(authorObj, 'username')
    : str(obj, 'authorName', 'username');

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    content: typeof obj.content === 'string' ? obj.content : '',
    parentId: str(obj, 'parentId') ?? null,
    author: { id: authorId || '', username: authorName || 'student' },
    postId: str(obj, 'postId') || '',
    createdAt,
    updatedAt: str(obj, 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeChannel(raw: unknown): ChannelResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const rawType = (str(obj, 'type') || 'GROUP_TEXT').toUpperCase();
  return {
    id: str(obj, 'id') || '1',
    name: str(obj, 'name') ?? null,
    type: rawType === 'DIRECT' ? 'DIRECT' : 'GROUP_TEXT',
    groupId: str(obj, 'groupId') ?? null,
    lastMessage: str(obj, 'lastMessage') ?? null,
    unreadCount: num(obj, 'unreadCount') ?? 0,
    createdAt,
    updatedAt: str(obj, 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeDirectChannel(raw: unknown): DirectChannelResponse {
  const obj = asObj(raw);
  const lastActivityAt =
    str(obj, 'lastActivityAt', 'updatedAt', 'updated_at', 'createdAt', 'created_at') ||
    new Date().toISOString();
  return {
    id: str(obj, 'id') || '1',
    userId: str(obj, 'userId') || '',
    name: str(obj, 'name') || 'Direct Chat',
    lastMessage: str(obj, 'lastMessage') ?? null,
    isMine: bool(obj, 'isMine') ?? false,
    lastActivityAt,
    unreadCount: num(obj, 'unreadCount') ?? 0,
  };
}

export function normalizeMessage(raw: unknown, fallbackChannelId = '1'): MessageResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  return {
    id: str(obj, 'id') || String(Date.now()),
    content: typeof obj.content === 'string' ? obj.content : '',
    senderName: str(obj, 'senderName', 'senderUsername') || 'student',
    channelId: str(obj, 'channelId') || fallbackChannelId,
    attachments: Array.isArray(obj.attachments) ? obj.attachments : [],
    parentContent: str(obj, 'parentContent') ?? null,
    createdAt,
    updatedAt: str(obj, 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeFriendship(raw: unknown): FriendshipResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const rawStatus = (str(obj, 'status') || 'ACCEPTED').toUpperCase();
  const status: FriendshipStatus =
    rawStatus === 'PENDING' || rawStatus === 'BLOCKED' ? (rawStatus as FriendshipStatus) : 'ACCEPTED';

  const user = obj.user
    ? normalizeUserProfile(obj.user)
    : normalizeUserProfile({
        userId: str(obj, 'target_id', 'initializer_id', 'userId', 'id') || '',
        username: str(obj, 'username') || 'student',
        firstName: str(obj, 'firstName'),
        lastName: str(obj, 'lastName'),
      });

  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    user,
    status,
    createdAt,
    updatedAt: str(obj, 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeStoryMarker(raw: unknown): StoryMapMarkerResponse {
  const obj = asObj(raw);
  return {
    storyId: str(obj, 'storyId', 'id') || crypto.randomUUID(),
    authorId: str(obj, 'authorId', 'userId', 'user_id') || '',
    authorName: str(obj, 'authorName', 'author_name', 'username') || 'Student',
    latitude: num(obj, 'latitude') ?? DUBLIN_CAMPUS_CENTER[0],
    longitude: num(obj, 'longitude') ?? DUBLIN_CAMPUS_CENTER[1],
    mediaUrl: str(obj, 'mediaUrl', 'mediaFileKey') || '',
    caption: typeof obj.caption === 'string' ? obj.caption : null,
    createdAt: str(obj, 'createdAt', 'created_at') || new Date().toISOString(),
  };
}

export function normalizeStoryResponse(raw: unknown): StoryResponse {
  const obj = asObj(raw);
  const rawPrivacy = (str(obj, 'privacySetting', 'privacy') || 'EVERYONE').toUpperCase();
  const privacySetting: StoryPrivacy =
    rawPrivacy === 'FRIENDS' || rawPrivacy === 'ONLY_ME' ? rawPrivacy : 'EVERYONE';
  return {
    id: str(obj, 'id', 'storyId') || crypto.randomUUID(),
    mediaUrl: str(obj, 'mediaUrl', 'mediaFileKey') || '',
    caption: typeof obj.caption === 'string' ? obj.caption : null,
    authorId: str(obj, 'authorId', 'userId', 'user_id') || '',
    authorName: str(obj, 'authorName', 'author_name', 'username') || 'Student',
    privacySetting,
    createdAt: str(obj, 'createdAt', 'created_at') || new Date().toISOString(),
  };
}

export function normalizeGeoLocation(raw: unknown): UserLocationDto {
  const obj = asObj(raw);
  return {
    userId: str(obj, 'userId', 'user_id') || '',
    username: str(obj, 'username'),
    fullName: str(obj, 'fullName'),
    course: str(obj, 'course'),
    latitude: num(obj, 'latitude') ?? DUBLIN_CAMPUS_CENTER[0],
    longitude: num(obj, 'longitude') ?? DUBLIN_CAMPUS_CENTER[1],
    updatedAt: str(obj, 'updatedAt', 'updated_at') || new Date().toISOString(),
  };
}

export function normalizeNotification(raw: unknown): NotificationResponse {
  const obj = asObj(raw);
  const createdAt = str(obj, 'createdAt', 'created_at') || new Date().toISOString();
  const isRead = bool(obj, 'isRead', 'is_read') ?? false;
  return {
    id: str(obj, 'id') || crypto.randomUUID(),
    title: str(obj, 'title') || 'CampusLoop',
    message: str(obj, 'message', 'body') || '',
    type: (str(obj, 'type')?.toUpperCase() || 'SYSTEM_ANNOUNCEMENT') as NotificationResponse['type'],
    isRead,
    createdAt,
    updateAt: str(obj, 'updateAt', 'updatedAt', 'updated_at') || createdAt,
  };
}

export function normalizeUnreadCount(raw: unknown): number {
  const obj = asObj(raw);
  return num(obj, 'counter', 'unreadCount', 'count') ?? 0;
}
