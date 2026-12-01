export type EventCategory =
  | 'STUDY'
  | 'SPORT'
  | 'ENTERTAINMENT'
  | 'IT'
  | 'COMPETITION'
  | 'EDUCATION';

export type EventType = 'OPEN' | 'CLOSED';

export type EventStatus = 'PENDING' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export type ParticipantStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type StoryPrivacy = 'EVERYONE' | 'FRIENDS' | 'ONLY_ME';

export type GroupRole = 'ADMIN' | 'MODERATOR' | 'MEMBER';
export type GroupMemberStatus = 'ACTIVE' | 'BANNED' | 'PENDING';

export type ChannelType = 'GROUP_TEXT' | 'DIRECT';

export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'BLOCKED';

export type NotificationType =
  | 'SYSTEM_ANNOUNCEMENT'
  | 'SYSTEM_UPDATE'
  | 'EVENT_INVITATION'
  | 'EVENT_PARTICIPANT_APPROVED'
  | 'EVENT_PARTICIPANT_JOIN'
  | 'EVENT_STATUS_CHANGED'
  | 'FRIEND_REQUEST_RECEIVED'
  | 'FRIEND_REQUEST_ACCEPTED'
  | 'FRIEND_REQUEST'
  | 'GROUP_INVITATION'
  | 'GROUP_MEMBER_JOINED';

export type TokenType =
  | 'EMAIL_VERIFICATION'
  | 'PASSWORD_RESET'
  | 'TWO_FACTOR_AUTH'
  | 'ADD_FRIEND'
  | 'JOIN_GROUP'
  | 'JOIN_EVENT';

export type SnowflakeId = string;

export type UserInterest =
  | 'PROGRAMMING'
  | 'AI_ML'
  | 'CYBERSECURITY'
  | 'WEB_DEV'
  | 'MOBILE_DEV'
  | 'GAMING'
  | 'SPORTS'
  | 'MUSIC'
  | 'READING'
  | 'STARTUPS'
  | 'DESIGN'
  | 'HACKATHONS'
  | 'LANGUAGES'
  | 'PHOTOGRAPHY';

export const USER_INTEREST_OPTIONS: ReadonlyArray<{ value: UserInterest; label: string }> = [
  { value: 'PROGRAMMING', label: 'Programming' },
  { value: 'AI_ML', label: 'AI & ML' },
  { value: 'CYBERSECURITY', label: 'Cybersecurity' },
  { value: 'WEB_DEV', label: 'Web Dev' },
  { value: 'MOBILE_DEV', label: 'Mobile Dev' },
  { value: 'GAMING', label: 'Gaming' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'MUSIC', label: 'Music' },
  { value: 'READING', label: 'Reading' },
  { value: 'STARTUPS', label: 'Startups' },
  { value: 'DESIGN', label: 'Design' },
  { value: 'HACKATHONS', label: 'Hackathons' },
  { value: 'LANGUAGES', label: 'Languages' },
  { value: 'PHOTOGRAPHY', label: 'Photography' },
];

export type PlaceCategory =
  | 'BAR'
  | 'CAFE'
  | 'RESTAURANT'
  | 'LIBRARY'
  | 'GYM'
  | 'FACILITY'
  | 'PARK'
  | 'OTHER';

export interface Slice<T> {
  content: T[];
  size: number;
  number: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface LoginRequest {
  credentials: string;
  password: string;
}

export interface CreateAccountRequest {
  provider: 'LOCAL' | 'GOOGLE';
  email: string;
  username: string;
  login: string;
  password: string;
  passwordConf: string;
}

export interface TokenResponse {
  token: string;
}

export interface AccountResponse {
  id: string;
  provider: 'LOCAL' | 'GOOGLE';
  email: string;
  login: string;
}

export interface UserProfileResponse {
  userId: string;
  username: string;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  course?: string | null;
  academicYear?: number | null;
  campus?: string | null;
  interests?: UserInterest[] | null;
}

export interface UpdateProfileRequest {
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  course?: string;
  academicYear?: number;
  campus?: string;
  interests?: UserInterest[];
}

export interface EventResponse {
  id: string;
  title: string;
  description?: string | null;
  category: EventCategory;
  eventType: EventType;
  eventStatus: EventStatus;
  startTime: string;
  locationName: string;
  latitude: number;
  longitude: number;
  maxParticipants?: number | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventRequest {
  title: string;
  category: EventCategory;
  eventType: EventType;
  startTime: string;
  locationName: string;
  latitude: number;
  longitude: number;
  description?: string;
  maxParticipants?: number | null;
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  category?: EventCategory;
  startTime?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  maxParticipants?: number | null;
}

export interface ParticipantResponse {
  id: string;
  eventId: string;
  userId: string;
  username: string;
  status: ParticipantStatus;
  joinedAt: string;
}

export interface GroupResponse {
  id: string;
  name: string;
  description?: string | null;
  avatarUrl?: string | null;
  isPrivate: boolean;
  isVerified: boolean;
  creatorId: string;
  memberCount: number;
  createdAt: string;
}

export interface CreateGroupRequest {
  name: string;
  description: string;
  isPrivate: boolean;
}

export interface GroupMemberResponse {
  id: string;
  userId: string;
  username: string;
  role: GroupRole;
  status: GroupMemberStatus;
  joinedAt: string;
}

export interface AuthorDto {
  id: string;
  username: string;
}

export interface AttachmentResponse {
  id: string;
  fileSize: number;
  originalName: string;
  mediaUrl: string;
  mimeType: string;
  type: 'PHOTO' | 'VIDEO' | 'DOCUMENT' | 'AUDIO';
  createdAt: string;
}

export interface CreateAttachmentCommand {
  fileSize: number;
  originalName: string;
  fileType: 'PHOTO' | 'VIDEO' | 'DOCUMENT' | 'AUDIO';
  fileKey: string;
  mimeType: string;
}

export interface PostResponse {
  id: string;
  title?: string | null;
  content: string;
  groupId: string;
  isAnonymous: boolean;
  attachments?: AttachmentResponse[];
  author?: AuthorDto | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostRequest {
  title?: string;
  content: string;
  isAnonymous: boolean;
  attachments?: CreateAttachmentCommand[];
}

export interface CommentResponse {
  id: string;
  content: string;
  parentId?: string | null;
  author?: AuthorDto | null;
  postId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  content: string;
  parentId?: string | null;
}

export interface ChannelResponse {
  id: SnowflakeId;
  name?: string | null;
  type: ChannelType;
  groupId?: string | null;
  lastMessage?: string | null;
  unreadCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DirectChannelResponse {
  id: SnowflakeId;
  userId: string;
  name: string;
  lastMessage?: string | null;
  isMine: boolean;
  lastActivityAt: string;
  unreadCount: number;
}

export interface ChannelMemberResponse {
  id: SnowflakeId;
  userId: string;
  username: string;
  channelId: SnowflakeId;
  createdAt: string;
  updatedAt: string;
}

export interface LastMessageResponse {
  id: SnowflakeId;
  content: string;
  senderName: string;
  createdAt: string;
}

export interface CreateChannelRequest {
  groupId?: string | null;
  name?: string | null;
  type: ChannelType;
}

export interface MessageResponse {
  id: SnowflakeId;
  content: string;
  senderName: string;
  channelId: SnowflakeId;
  attachments?: AttachmentResponse[];
  parentContent?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMessageRequest {
  content: string;
  parentMessageId?: SnowflakeId | null;
  attachments?: CreateAttachmentCommand[];
}

export interface FriendshipResponse {
  id: string;
  user: UserProfileResponse | { id?: string; userId?: string; username: string; fullName?: string; avatarUrl?: string | null; course?: string | null; campus?: string | null };
  status: FriendshipStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StoryMapMarkerResponse {
  storyId: string;
  authorId: string;
  authorName: string;
  latitude: number;
  longitude: number;
  mediaUrl: string;
  caption?: string | null;
  privacySetting?: StoryPrivacy;
  createdAt: string;
}

export interface StoryResponse {
  id: string;
  mediaUrl: string;
  caption?: string | null;
  authorId: string;
  authorName: string;
  privacySetting: StoryPrivacy;
  createdAt: string;
}

export interface StoryItemResponse {
  id: string;
  mediaFileKey: string;
  caption?: string | null;
  privacy: StoryPrivacy;
  createdAt: string;
  isViewed: boolean;
}

export interface FriendStoryCircleResponse {
  userId: string;
  name: string;
  hasUnseen: boolean;
  stories: StoryItemResponse[];
}

export interface CreateUploadUrlRequest {
  folderName: string;
  fileName: string;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
}

export interface CreateStoryRequest {
  mediaFileKey: string;
  latitude: number;
  longitude: number;
  caption?: string;
  privacy: StoryPrivacy;
}

export interface NotificationResponse {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  updateAt: string;
}

export interface UserLocationDto {
  userId: string;
  username?: string;
  fullName?: string;
  course?: string;
  longitude: number;
  latitude: number;
  updatedAt: string;
}

export interface ActionTokenResponse {
  token: string;
  type: TokenType;
  targetEntityId: string;
  expiresAt: string;
  maxUses: number;
}

export interface CustomPlace {
  id: string;
  name: string;
  category: PlaceCategory;
  latitude: number;
  longitude: number;
  createdAtMillis: number;
}

export interface CampusPresetLocation {
  name: string;
  category: PlaceCategory;
  latitude: number;
  longitude: number;
}

export const DUBLIN_CAMPUS_CENTER: [number, number] = [53.3549, -6.2797];

export const CAMPUS_PRESET_LOCATIONS: CampusPresetLocation[] = [
  { name: 'Central Quad (TU Dublin Grangegorman)', category: 'FACILITY', latitude: 53.3549, longitude: -6.2797 },
  { name: 'East Quad — Arts & Law', category: 'FACILITY', latitude: 53.3554, longitude: -6.2768 },
  { name: 'Grangegorman Library', category: 'LIBRARY', latitude: 53.3563, longitude: -6.2788 },
  { name: 'Lower House Student Hub & Cafe', category: 'CAFE', latitude: 53.3541, longitude: -6.2809 },
  { name: 'Grangegorman Sports Pitch', category: 'GYM', latitude: 53.3568, longitude: -6.2825 },
  { name: 'Park House Courtyard', category: 'PARK', latitude: 53.3534, longitude: -6.2782 },
  { name: 'Bolton Street Campus', category: 'FACILITY', latitude: 53.3514, longitude: -6.2692 },
  { name: 'Aungier Street Campus', category: 'FACILITY', latitude: 53.3387, longitude: -6.2666 },
];

export const EVENT_CATEGORY_META: Record<
  EventCategory,
  { label: string; color: string; bg: string; badge: string }
> = {
  STUDY: { label: 'Study', color: '#3B82F6', bg: 'rgba(59,130,246,0.14)', badge: 'text-blue-500 bg-blue-500/15 border-blue-500/30' },
  SPORT: { label: 'Sport', color: '#10B981', bg: 'rgba(16,185,129,0.14)', badge: 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30' },
  ENTERTAINMENT: { label: 'Entertainment', color: '#F59E0B', bg: 'rgba(245,158,11,0.14)', badge: 'text-amber-500 bg-amber-500/15 border-amber-500/30' },
  IT: { label: 'Tech & IT', color: '#6366F1', bg: 'rgba(99,102,241,0.14)', badge: 'text-indigo-500 bg-indigo-500/15 border-indigo-500/30' },
  COMPETITION: { label: 'Competition', color: '#EF4444', bg: 'rgba(239,68,68,0.14)', badge: 'text-rose-500 bg-rose-500/15 border-rose-500/30' },
  EDUCATION: { label: 'Education', color: '#8B5CF6', bg: 'rgba(139,92,246,0.14)', badge: 'text-violet-500 bg-violet-500/15 border-violet-500/30' },
};

const VALID_EVENT_CATEGORIES: ReadonlySet<EventCategory> = new Set([
  'STUDY',
  'SPORT',
  'ENTERTAINMENT',
  'IT',
  'COMPETITION',
  'EDUCATION',
]);

export function normalizeEventCategory(raw?: string | null): EventCategory {
  const upper = raw?.trim().toUpperCase();
  if (!upper) return 'STUDY';
  if (VALID_EVENT_CATEGORIES.has(upper as EventCategory)) {
    return upper as EventCategory;
  }
  switch (upper) {
    case 'SPORTS':
    case 'FITNESS':
    case 'RUNNING':
    case 'FOOTBALL':
      return 'SPORT';
    case 'TECH':
    case 'CODING':
    case 'PROGRAMMING':
    case 'HACKATHON':
    case 'HACKATHONS':
      return 'IT';
    case 'SOCIAL':
    case 'PARTY':
    case 'MUSIC':
    case 'COFFEE':
    case 'GAMING':
      return 'ENTERTAINMENT';
    case 'WORKSHOP':
    case 'LECTURE':
    case 'SEMINAR':
      return 'EDUCATION';
    case 'CONTEST':
    case 'CHALLENGE':
      return 'COMPETITION';
    default:
      return 'STUDY';
  }
}

export function getEventCategoryMeta(raw?: string | null) {
  return EVENT_CATEGORY_META[normalizeEventCategory(raw)];
}
