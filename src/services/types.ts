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
  StoryMapMarkerResponse,
  TokenResponse,
  TokenType,
  UpdateEventRequest,
  UpdateProfileRequest,
  UserLocationDto,
  UserProfileResponse,
} from '../types/api';

export interface CampusLoopService {
  // Auth
  login(req: LoginRequest): Promise<TokenResponse>;
  register(req: CreateAccountRequest): Promise<AccountResponse>;

  // Profile & Users
  getMyProfile(): Promise<UserProfileResponse>;
  updateMyProfile(req: UpdateProfileRequest): Promise<UserProfileResponse>;
  getProfile(userId: string): Promise<UserProfileResponse>;
  searchUsers(query: string): Promise<UserProfileResponse[]>;

  // Events
  getUpcomingEvents(category?: EventCategory): Promise<EventResponse[]>;
  getMyCreatedEvents(): Promise<EventResponse[]>;
  getEventDetails(eventId: string): Promise<EventResponse>;
  createEvent(req: CreateEventRequest): Promise<EventResponse>;
  updateEvent(eventId: string, req: UpdateEventRequest): Promise<EventResponse>;
  cancelEvent(eventId: string): Promise<EventResponse>;
  completeEvent(eventId: string): Promise<EventResponse>;

  // Event Participants
  getEventParticipants(eventId: string): Promise<ParticipantResponse[]>;
  getMyParticipants(): Promise<ParticipantResponse[]>;
  joinEvent(eventId: string): Promise<void>;
  leaveEvent(eventId: string): Promise<void>;
  updateParticipant(
    eventId: string,
    targetUserId: string,
    status: ParticipantStatus
  ): Promise<ParticipantResponse>;

  // Groups, Posts & Comments
  getGroups(): Promise<GroupResponse[]>;
  searchGroups(query: string): Promise<GroupResponse[]>;
  createGroup(req: CreateGroupRequest): Promise<GroupResponse>;
  joinGroup(groupId: string): Promise<void>;
  leaveGroup(groupId: string): Promise<void>;
  getGroupMembers(groupId: string): Promise<GroupMemberResponse[]>;
  getGroupPosts(groupId: string): Promise<PostResponse[]>;
  createPost(groupId: string, req: CreatePostRequest): Promise<PostResponse>;
  getPostComments(groupId: string, postId: string): Promise<CommentResponse[]>;
  createComment(
    groupId: string,
    postId: string,
    req: CreateCommentRequest
  ): Promise<CommentResponse>;

  // Channels & Messages
  getMyChannels(): Promise<ChannelResponse[]>;
  createChannel(req: CreateChannelRequest): Promise<ChannelResponse>;
  createDirectChannel(userId: string): Promise<ChannelResponse>;
  getChannelMessages(channelId: number): Promise<MessageResponse[]>;
  sendMessage(channelId: number, req: CreateMessageRequest): Promise<MessageResponse>;
  editMessage(
    channelId: number,
    messageId: number,
    content: string
  ): Promise<MessageResponse>;
  deleteMessage(channelId: number, messageId: number): Promise<void>;

  // Friends
  getFriends(): Promise<FriendshipResponse[]>;
  getIncomingFriendRequests(): Promise<FriendshipResponse[]>;
  sendFriendRequest(targetUserId: string): Promise<void>;
  acceptFriendRequest(requesterId: string): Promise<void>;
  rejectFriendRequest(requesterId: string): Promise<void>;
  removeFriend(targetUserId: string): Promise<void>;

  // Stories
  getNearbyStories(lat: number, lng: number, radiusMeters?: number): Promise<StoryMapMarkerResponse[]>;
  createStory(req: CreateStoryRequest): Promise<StoryMapMarkerResponse>;
  deleteStory(storyId: string): Promise<void>;

  // Geo & Custom Places
  getFriendsLocations(radiusMeters?: number): Promise<UserLocationDto[]>;
  updateMyLocation(lat: number, lng: number): Promise<void>;
  enableGhostMode(): Promise<void>;
  getCustomPlaces(): Promise<CustomPlace[]>;
  addCustomPlace(name: string, category: PlaceCategory, lat: number, lng: number): Promise<CustomPlace>;
  deleteCustomPlace(id: string): Promise<void>;

  // Notifications
  getNotifications(): Promise<NotificationResponse[]>;
  getUnreadNotificationsCount(): Promise<number>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(): Promise<void>;
  deleteNotification(id: string): Promise<void>;

  // Shareable Invite Tokens
  generateToken(type: TokenType, targetEntityId: string): Promise<ActionTokenResponse>;
  consumeToken(token: string, type: TokenType): Promise<string>;
}
