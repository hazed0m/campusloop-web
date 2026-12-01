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
import type { CampusLoopService } from './types';

const DEMO_STORAGE_KEY = 'campusloop_demo_db_v3';

export const DEMO_PERSONAS = [
  {
    userId: '90b51a86-389d-469e-98f8-14bee7239ad4',
    username: 'ruslan',
    fullName: 'Ruslan Rohovskyi',
    roleLabel: 'Organizer & CS Year 4',
  },
  {
    userId: 'a1f2c3d4-1111-4444-8888-222233334444',
    username: 'aoife',
    fullName: 'Aoife Murphy',
    roleLabel: 'Student (Data Science Yr 3)',
  },
] as const;

interface DemoDb {
  activeUserId: string;
  users: UserProfileResponse[];
  events: EventResponse[];
  participants: ParticipantResponse[];
  groups: GroupResponse[];
  groupMembers: Record<string, GroupMemberResponse[]>;
  posts: Record<string, PostResponse[]>;
  comments: Record<string, CommentResponse[]>;
  channels: ChannelResponse[];
  channelMembers: Record<SnowflakeId, string[]>;
  messages: Record<SnowflakeId, MessageResponse[]>;
  friendships: Array<{ id: string; userA: string; userB: string; status: 'PENDING' | 'ACCEPTED' | 'BLOCKED'; createdAt: string }>;
  stories: StoryMapMarkerResponse[];
  locations: Record<string, { latitude: number; longitude: number; updatedAt: string; ghost?: boolean }>;
  customPlaces: CustomPlace[];
  notifications: Record<string, NotificationResponse[]>;
  tokens: Array<{ token: string; type: TokenType; targetEntityId: string; expiresAt: string; maxUses: number; uses: number }>;
  nextChannelId: number;
  nextMessageId: number;
}

function isoHoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function createSeedDb(): DemoDb {
  const ruslanId = DEMO_PERSONAS[0].userId;
  const aoifeId = DEMO_PERSONAS[1].userId;
  const liamId = 'b2e3d4f5-2222-4555-9999-333344445555';
  const ciaraId = 'c3f4e5a6-3333-4666-aaaa-444455556666';
  const seanId = 'd4a5f6b7-4444-4777-bbbb-555566667777';
  const niamhId = 'e5b6a7c8-5555-4888-cccc-666677778888';

  const users: UserProfileResponse[] = [
    {
      userId: ruslanId,
      username: 'ruslan',
      fullName: 'Ruslan Rohovskyi',
      bio: 'BSc Computer Science (TU Dublin) · Building CampusLoop Android + Web + Spring Boot backend.',
      course: 'BSc Computer Science (TU856)',
      academicYear: 4,
      campus: 'TU Dublin — Grangegorman',
      interests: ['PROGRAMMING', 'MOBILE_DEV', 'HACKATHONS', 'SPORTS'],
    },
    {
      userId: aoifeId,
      username: 'aoife',
      fullName: 'Aoife Murphy',
      bio: 'Data Science & AI student. Always up for study sprints in the Grangegorman Library.',
      course: 'BSc Data Science & AI',
      academicYear: 3,
      campus: 'TU Dublin — Grangegorman',
      interests: ['AI_ML', 'PROGRAMMING', 'SPORTS', 'READING'],
    },
    {
      userId: liamId,
      username: 'liam_oc',
      fullName: "Liam O'Connor",
      bio: 'Cybersecurity society lead & CTF organizer.',
      course: 'BSc Cyber Security',
      academicYear: 4,
      campus: 'TU Dublin — Blanchardstown / Grangegorman',
      interests: ['CYBERSECURITY', 'PROGRAMMING', 'GAMING', 'HACKATHONS'],
    },
    {
      userId: ciaraId,
      username: 'ciara_b',
      fullName: 'Ciara Byrne',
      bio: 'Architecture & Urban Design. Capturing Dublin campus life.',
      course: 'BA Architecture',
      academicYear: 2,
      campus: 'TU Dublin — Bolton Street',
      interests: ['PHOTOGRAPHY', 'DESIGN', 'MUSIC'],
    },
    {
      userId: seanId,
      username: 'sean_g',
      fullName: 'Sean Gallagher',
      bio: 'Final year Software Engineering · Football club captain.',
      course: 'BSc Software Engineering',
      academicYear: 4,
      campus: 'TU Dublin — Grangegorman',
      interests: ['SPORTS', 'PROGRAMMING', 'WEB_DEV', 'GAMING'],
    },
    {
      userId: niamhId,
      username: 'niamh_k',
      fullName: 'Niamh Kelly',
      bio: 'Business Analytics & Debate Society.',
      course: 'BSc Business Analytics',
      academicYear: 2,
      campus: 'TU Dublin — Aungier Street',
      interests: ['STARTUPS', 'LANGUAGES', 'SPORTS', 'MUSIC'],
    },
  ];

  const ev1 = 'e1000001-0000-4000-8000-000000000001';
  const ev2 = 'e1000002-0000-4000-8000-000000000002';
  const ev3 = 'e1000003-0000-4000-8000-000000000003';
  const ev4 = 'e1000004-0000-4000-8000-000000000004';
  const ev5 = 'e1000005-0000-4000-8000-000000000005';
  const ev6 = 'e1000006-0000-4000-8000-000000000006';

  const events: EventResponse[] = [
    {
      id: ev1,
      title: 'CampusLoop Final Project Live Demo & Pizza',
      description:
        'Live walkthrough of the CampusLoop Android, Spring Boot, and Web platform architecture, real-time STOMP WebSockets, and spatial campus map.',
      category: 'IT',
      eventType: 'OPEN',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(4),
      locationName: 'Central Quad — Room CQ-204',
      latitude: 53.3549,
      longitude: -6.2797,
      maxParticipants: 25,
      creatorId: ruslanId,
      createdAt: isoHoursFromNow(-48),
      updatedAt: isoHoursFromNow(-12),
    },
    {
      id: ev2,
      title: 'TU Dublin 24h Spring Hackathon Kickoff',
      description:
        'Closed-approval team qualifier for the inter-varsity hackathon. Request to join with your GitHub handle & track preference!',
      category: 'COMPETITION',
      eventType: 'CLOSED',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(26),
      locationName: 'East Quad — Innovation Lab',
      latitude: 53.3554,
      longitude: -6.2768,
      maxParticipants: 8,
      creatorId: ruslanId,
      createdAt: isoHoursFromNow(-72),
      updatedAt: isoHoursFromNow(-24),
    },
    {
      id: ev3,
      title: 'Algorithms & Distributed Systems Study Sprint',
      description:
        'Focused Pomodoro study session before finals. Bring past papers and notes — silent 45m blocks with coffee breaks.',
      category: 'STUDY',
      eventType: 'OPEN',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(18),
      locationName: 'Grangegorman Library — Level 2 Pods',
      latitude: 53.3563,
      longitude: -6.2788,
      maxParticipants: 12,
      creatorId: aoifeId,
      createdAt: isoHoursFromNow(-30),
      updatedAt: isoHoursFromNow(-10),
    },
    {
      id: ev4,
      title: '5-a-Side Floodlit Campus Football',
      description:
        'Friendly evening match on the Grangegorman astro pitch. All skill levels welcome, bibs provided.',
      category: 'SPORT',
      eventType: 'OPEN',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(30),
      locationName: 'Grangegorman Sports Pitch',
      latitude: 53.3568,
      longitude: -6.2825,
      maxParticipants: 10,
      creatorId: seanId,
      createdAt: isoHoursFromNow(-20),
      updatedAt: isoHoursFromNow(-5),
    },
    {
      id: ev5,
      title: 'Board Games & Mario Kart Night',
      description:
        'Unwind after labs with Catan, Codenames, and Switch tournaments in the Lower House hub.',
      category: 'ENTERTAINMENT',
      eventType: 'OPEN',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(52),
      locationName: 'Lower House Student Hub',
      latitude: 53.3541,
      longitude: -6.2809,
      maxParticipants: 16,
      creatorId: ciaraId,
      createdAt: isoHoursFromNow(-16),
      updatedAt: isoHoursFromNow(-2),
    },
    {
      id: ev6,
      title: 'Cloud Security & Zero Trust Workshop',
      description:
        'Hands-on JWT, OAuth2, and Cloudflare Tunnel hardening workshop led by the CyberSec society.',
      category: 'EDUCATION',
      eventType: 'CLOSED',
      eventStatus: 'UPCOMING',
      startTime: isoHoursFromNow(70),
      locationName: 'Bolton Street — Lab 312',
      latitude: 53.3514,
      longitude: -6.2692,
      maxParticipants: 15,
      creatorId: liamId,
      createdAt: isoHoursFromNow(-40),
      updatedAt: isoHoursFromNow(-6),
    },
  ];

  const participants: ParticipantResponse[] = [
    // ev1 (Ruslan organizer + auto-approved + friends)
    { id: 'p-1', eventId: ev1, userId: ruslanId, username: 'ruslan', status: 'APPROVED', joinedAt: isoHoursFromNow(-48) },
    { id: 'p-2', eventId: ev1, userId: aoifeId, username: 'aoife', status: 'APPROVED', joinedAt: isoHoursFromNow(-20) },
    { id: 'p-3', eventId: ev1, userId: liamId, username: 'liam_oc', status: 'APPROVED', joinedAt: isoHoursFromNow(-15) },
    { id: 'p-4', eventId: ev1, userId: seanId, username: 'sean_g', status: 'APPROVED', joinedAt: isoHoursFromNow(-8) },
    // ev2 (Ruslan organizer of CLOSED event, Sean PENDING for approval demo!)
    { id: 'p-5', eventId: ev2, userId: ruslanId, username: 'ruslan', status: 'APPROVED', joinedAt: isoHoursFromNow(-72) },
    { id: 'p-6', eventId: ev2, userId: liamId, username: 'liam_oc', status: 'APPROVED', joinedAt: isoHoursFromNow(-36) },
    { id: 'p-7', eventId: ev2, userId: seanId, username: 'sean_g', status: 'PENDING', joinedAt: isoHoursFromNow(-5) },
    // ev3 (Aoife organizer)
    { id: 'p-8', eventId: ev3, userId: aoifeId, username: 'aoife', status: 'APPROVED', joinedAt: isoHoursFromNow(-30) },
    { id: 'p-9', eventId: ev3, userId: ruslanId, username: 'ruslan', status: 'APPROVED', joinedAt: isoHoursFromNow(-18) },
    // ev4 (Sean organizer)
    { id: 'p-10', eventId: ev4, userId: seanId, username: 'sean_g', status: 'APPROVED', joinedAt: isoHoursFromNow(-20) },
    { id: 'p-11', eventId: ev4, userId: ruslanId, username: 'ruslan', status: 'APPROVED', joinedAt: isoHoursFromNow(-10) },
    // ev5 (Ciara organizer)
    { id: 'p-12', eventId: ev5, userId: ciaraId, username: 'ciara_b', status: 'APPROVED', joinedAt: isoHoursFromNow(-16) },
    // ev6 (Liam organizer)
    { id: 'p-13', eventId: ev6, userId: liamId, username: 'liam_oc', status: 'APPROVED', joinedAt: isoHoursFromNow(-40) },
  ];

  const grp1 = 'g1000001-0000-4000-8000-000000000001';
  const grp2 = 'g1000002-0000-4000-8000-000000000002';
  const grp3 = 'g1000003-0000-4000-8000-000000000003';
  const grp4 = 'g1000004-0000-4000-8000-000000000004';

  const groups: GroupResponse[] = [
    {
      id: grp1,
      name: 'TU Dublin Computer Science',
      description: 'Official peer community for CS students — project demos, lab help, and tech meetups.',
      isPrivate: false,
      isVerified: true,
      creatorId: ruslanId,
      memberCount: 5,
      createdAt: isoHoursFromNow(-240),
    },
    {
      id: grp2,
      name: 'Grangegorman Sports & Fitness',
      description: '5-a-side football, morning 5K runs around Phoenix Park, and gym buddies.',
      isPrivate: false,
      isVerified: true,
      creatorId: seanId,
      memberCount: 4,
      createdAt: isoHoursFromNow(-200),
    },
    {
      id: grp3,
      name: 'AI & Data Science Society',
      description: 'Weekly paper reading group, Kaggle competitions, and PyTorch workshops.',
      isPrivate: false,
      isVerified: true,
      creatorId: aoifeId,
      memberCount: 3,
      createdAt: isoHoursFromNow(-180),
    },
    {
      id: grp4,
      name: 'CampusLoop Project Team',
      description: 'Private workspace for Capstone architecture reviews & release planning.',
      isPrivate: true,
      isVerified: false,
      creatorId: ruslanId,
      memberCount: 2,
      createdAt: isoHoursFromNow(-150),
    },
  ];

  const groupMembers: Record<string, GroupMemberResponse[]> = {
    [grp1]: [
      { id: 'gm-1', userId: ruslanId, username: 'ruslan', role: 'ADMIN', status: 'ACTIVE', joinedAt: isoHoursFromNow(-240) },
      { id: 'gm-2', userId: aoifeId, username: 'aoife', role: 'MODERATOR', status: 'ACTIVE', joinedAt: isoHoursFromNow(-220) },
      { id: 'gm-3', userId: liamId, username: 'liam_oc', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-210) },
      { id: 'gm-4', userId: seanId, username: 'sean_g', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-180) },
      { id: 'gm-5', userId: ciaraId, username: 'ciara_b', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-120) },
    ],
    [grp2]: [
      { id: 'gm-6', userId: seanId, username: 'sean_g', role: 'ADMIN', status: 'ACTIVE', joinedAt: isoHoursFromNow(-200) },
      { id: 'gm-7', userId: ruslanId, username: 'ruslan', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-190) },
      { id: 'gm-8', userId: aoifeId, username: 'aoife', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-150) },
      { id: 'gm-9', userId: niamhId, username: 'niamh_k', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-100) },
    ],
    [grp3]: [
      { id: 'gm-10', userId: aoifeId, username: 'aoife', role: 'ADMIN', status: 'ACTIVE', joinedAt: isoHoursFromNow(-180) },
      { id: 'gm-11', userId: ruslanId, username: 'ruslan', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-160) },
      { id: 'gm-12', userId: liamId, username: 'liam_oc', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-110) },
    ],
    [grp4]: [
      { id: 'gm-13', userId: ruslanId, username: 'ruslan', role: 'ADMIN', status: 'ACTIVE', joinedAt: isoHoursFromNow(-150) },
      { id: 'gm-14', userId: aoifeId, username: 'aoife', role: 'MEMBER', status: 'ACTIVE', joinedAt: isoHoursFromNow(-140) },
    ],
  };

  const post1 = 'post-1001';
  const post2 = 'post-1002';
  const post3 = 'post-1003';

  const posts: Record<string, PostResponse[]> = {
    [grp1]: [
      {
        id: post1,
        title: 'CampusLoop Web + Android Demo Ready for Submission!',
        content:
          'Just wrapped up the interactive campus map, automatic organizer participation, closed-event moderation, and real-time feed. Check out CQ-204 today if you want to test multi-user flows!',
        groupId: grp1,
        isAnonymous: false,
        author: { id: ruslanId, username: 'ruslan' },
        createdAt: isoHoursFromNow(-6),
        updatedAt: isoHoursFromNow(-6),
      },
      {
        id: post2,
        title: 'Anyone free for Systems Programming lab review?',
        content: 'Hanging out on Level 2 of Grangegorman Library near the whiteboards until 5 PM.',
        groupId: grp1,
        isAnonymous: true,
        author: null,
        createdAt: isoHoursFromNow(-19),
        updatedAt: isoHoursFromNow(-19),
      },
    ],
    [grp2]: [
      {
        id: post3,
        title: 'Need 2 more players for 5-a-side tomorrow',
        content: 'Pitch 2 is booked under TU Dublin Sports. Sign up via the Events tab!',
        groupId: grp2,
        isAnonymous: false,
        author: { id: seanId, username: 'sean_g' },
        createdAt: isoHoursFromNow(-9),
        updatedAt: isoHoursFromNow(-9),
      },
    ],
    [grp3]: [],
    [grp4]: [],
  };

  const comments: Record<string, CommentResponse[]> = {
    [post1]: [
      {
        id: 'cmt-1',
        content: 'The live map + closed event approval flow looks super clean!',
        author: { id: aoifeId, username: 'aoife' },
        postId: post1,
        createdAt: isoHoursFromNow(-4),
        updatedAt: isoHoursFromNow(-4),
      },
      {
        id: 'cmt-2',
        content: 'See you in CQ-204, bringing the Raspberry Pi test rig too.',
        author: { id: liamId, username: 'liam_oc' },
        postId: post1,
        createdAt: isoHoursFromNow(-2),
        updatedAt: isoHoursFromNow(-2),
      },
    ],
    [post2]: [],
    [post3]: [],
  };

  const channels: ChannelResponse[] = [
    { id: '1', name: 'cs-general', type: 'GROUP_TEXT', groupId: grp1, createdAt: isoHoursFromNow(-200), updatedAt: isoHoursFromNow(-1) },
    { id: '2', name: 'hackathon-prep', type: 'GROUP_TEXT', groupId: grp1, createdAt: isoHoursFromNow(-120), updatedAt: isoHoursFromNow(-3) },
    { id: '3', name: 'Aoife Murphy', type: 'DIRECT', groupId: null, createdAt: isoHoursFromNow(-90), updatedAt: isoHoursFromNow(-1) },
    { id: '4', name: "Liam O'Connor", type: 'DIRECT', groupId: null, createdAt: isoHoursFromNow(-60), updatedAt: isoHoursFromNow(-5) },
  ];

  const channelMembers: Record<SnowflakeId, string[]> = {
    '1': [ruslanId, aoifeId, liamId, seanId, ciaraId],
    '2': [ruslanId, aoifeId, liamId],
    '3': [ruslanId, aoifeId],
    '4': [ruslanId, liamId],
  };

  const messages: Record<SnowflakeId, MessageResponse[]> = {
    '1': [
      {
        id: '101',
        content: 'Welcome to #cs-general! Drop project showcase links here.',
        senderName: 'ruslan',
        channelId: '1',
        createdAt: isoHoursFromNow(-24),
        updatedAt: isoHoursFromNow(-24),
      },
      {
        id: '102',
        content: 'Just pushed the OpenAPI DTO fixtures — everything matches Spring Boot 3.',
        senderName: 'liam_oc',
        channelId: '1',
        createdAt: isoHoursFromNow(-5),
        updatedAt: isoHoursFromNow(-5),
      },
      {
        id: '103',
        content: 'Who is heading to the study sprint in the library later?',
        senderName: 'aoife',
        channelId: '1',
        createdAt: isoHoursFromNow(-2),
        updatedAt: isoHoursFromNow(-2),
      },
    ],
    '2': [
      {
        id: '104',
        content: 'Sean just requested to join the 24h Hackathon event — check your organizer approvals!',
        senderName: 'aoife',
        channelId: '2',
        createdAt: isoHoursFromNow(-3),
        updatedAt: isoHoursFromNow(-3),
      },
    ],
    '3': [
      {
        id: '105',
        content: 'Hey Ruslan! Are we testing the closed-event join approval during the lecturer demo?',
        senderName: 'aoife',
        channelId: '3',
        createdAt: isoHoursFromNow(-2),
        updatedAt: isoHoursFromNow(-2),
      },
      {
        id: '106',
        content: 'Yes! Switch persona to Aoife, request to join, then switch back to Ruslan to approve.',
        senderName: 'ruslan',
        channelId: '3',
        createdAt: isoHoursFromNow(-1),
        updatedAt: isoHoursFromNow(-1),
      },
    ],
    '4': [
      {
        id: '107',
        content: 'Cloudflare tunnel looks super fast from campus Wi-Fi.',
        senderName: 'liam_oc',
        channelId: '4',
        createdAt: isoHoursFromNow(-5),
        updatedAt: isoHoursFromNow(-5),
      },
    ],
  };

  const friendships = [
    { id: 'fr-1', userA: ruslanId, userB: aoifeId, status: 'ACCEPTED' as const, createdAt: isoHoursFromNow(-200) },
    { id: 'fr-2', userA: ruslanId, userB: liamId, status: 'ACCEPTED' as const, createdAt: isoHoursFromNow(-180) },
    { id: 'fr-3', userA: ruslanId, userB: seanId, status: 'ACCEPTED' as const, createdAt: isoHoursFromNow(-140) },
    // Incoming request for Ruslan from Ciara
    { id: 'fr-4', userA: ciaraId, userB: ruslanId, status: 'PENDING' as const, createdAt: isoHoursFromNow(-4) },
    // Incoming request for Aoife from Niamh
    { id: 'fr-5', userA: niamhId, userB: aoifeId, status: 'PENDING' as const, createdAt: isoHoursFromNow(-3) },
  ];

  const stories: StoryMapMarkerResponse[] = [
    {
      storyId: 'st-1',
      authorId: ruslanId,
      authorName: 'Ruslan Rohovskyi',
      latitude: 53.3549,
      longitude: -6.2797,
      mediaUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
      caption: 'Prepping the CampusLoop live demo at Central Quad!',
      privacySetting: 'EVERYONE',
      createdAt: isoHoursFromNow(-2),
    },
    {
      storyId: 'st-2',
      authorId: aoifeId,
      authorName: 'Aoife Murphy',
      latitude: 53.3563,
      longitude: -6.2788,
      mediaUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
      caption: 'Quiet study pods on Level 2 before the sprint starts.',
      privacySetting: 'EVERYONE',
      createdAt: isoHoursFromNow(-4),
    },
    {
      storyId: 'st-3',
      authorId: ciaraId,
      authorName: 'Ciara Byrne',
      latitude: 53.3541,
      longitude: -6.2809,
      mediaUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
      caption: 'Flat white break at Lower House Courtyard.',
      privacySetting: 'EVERYONE',
      createdAt: isoHoursFromNow(-5),
    },
  ];

  const locations: Record<string, { latitude: number; longitude: number; updatedAt: string; ghost?: boolean }> = {
    [ruslanId]: { latitude: 53.3549, longitude: -6.2797, updatedAt: isoHoursFromNow(-0.1) },
    [aoifeId]: { latitude: 53.3561, longitude: -6.2786, updatedAt: isoHoursFromNow(-0.2) },
    [liamId]: { latitude: 53.3552, longitude: -6.2769, updatedAt: isoHoursFromNow(-0.5) },
    [seanId]: { latitude: 53.3566, longitude: -6.2821, updatedAt: isoHoursFromNow(-0.8) },
    [ciaraId]: { latitude: 53.3539, longitude: -6.2807, updatedAt: isoHoursFromNow(-1.1) },
  };

  const customPlaces: CustomPlace[] = [
    { id: 'cp-1', name: 'Central Quad Study Atrium', category: 'FACILITY', latitude: 53.3549, longitude: -6.2797, createdAtMillis: Date.now() - 86400000 },
    { id: 'cp-2', name: 'Grangegorman Library', category: 'LIBRARY', latitude: 53.3563, longitude: -6.2788, createdAtMillis: Date.now() - 72000000 },
    { id: 'cp-3', name: 'Lower House Coffee Bar', category: 'CAFE', latitude: 53.3541, longitude: -6.2809, createdAtMillis: Date.now() - 36000000 },
  ];

  const notifications: Record<string, NotificationResponse[]> = {
    [ruslanId]: [
      {
        id: 'n-1',
        title: 'Join Request Pending',
        message: 'Sean Gallagher requested to join "TU Dublin 24h Spring Hackathon Kickoff".',
        type: 'EVENT_PARTICIPANT_JOIN',
        isRead: false,
        createdAt: isoHoursFromNow(-5),
        updateAt: isoHoursFromNow(-5),
      },
      {
        id: 'n-2',
        title: 'New Friend Request',
        message: 'Ciara Byrne sent you a friend request.',
        type: 'FRIEND_REQUEST_RECEIVED',
        isRead: false,
        createdAt: isoHoursFromNow(-4),
        updateAt: isoHoursFromNow(-4),
      },
      {
        id: 'n-3',
        title: 'Event Participant Joined',
        message: 'Aoife Murphy joined "CampusLoop Final Project Live Demo & Pizza".',
        type: 'EVENT_PARTICIPANT_APPROVED',
        isRead: true,
        createdAt: isoHoursFromNow(-20),
        updateAt: isoHoursFromNow(-20),
      },
    ],
    [aoifeId]: [
      {
        id: 'n-4',
        title: 'New Friend Request',
        message: 'Niamh Kelly sent you a friend request.',
        type: 'FRIEND_REQUEST_RECEIVED',
        isRead: false,
        createdAt: isoHoursFromNow(-3),
        updateAt: isoHoursFromNow(-3),
      },
      {
        id: 'n-5',
        title: 'Upcoming Study Sprint',
        message: 'Ruslan Rohovskyi joined "Algorithms & Distributed Systems Study Sprint".',
        type: 'EVENT_PARTICIPANT_APPROVED',
        isRead: false,
        createdAt: isoHoursFromNow(-18),
        updateAt: isoHoursFromNow(-18),
      },
    ],
  };

  return {
    activeUserId: ruslanId,
    users,
    events,
    participants,
    groups,
    groupMembers,
    posts,
    comments,
    channels,
    channelMembers,
    messages,
    friendships,
    stories,
    locations,
    customPlaces,
    notifications,
    tokens: [],
    nextChannelId: 5,
    nextMessageId: 200,
  };
}

function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDb();
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DemoDb;
  } catch {
    const seed = createSeedDb();
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveDb(db: DemoDb): void {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoData(): void {
  const seed = createSeedDb();
  saveDb(seed);
}

export function getActiveDemoUserId(): string {
  return loadDb().activeUserId;
}

export function switchDemoPersona(userId: string): UserProfileResponse {
  const db = loadDb();
  const found = db.users.find((u) => u.userId === userId);
  if (!found) throw new Error('Demo persona not found');
  db.activeUserId = userId;
  saveDb(db);
  return found;
}

function pushNotification(
  db: DemoDb,
  targetUserId: string,
  title: string,
  message: string,
  type: NotificationResponse['type']
) {
  const now = new Date().toISOString();
  const list = db.notifications[targetUserId] || [];
  list.unshift({
    id: `n-${crypto.randomUUID().slice(0, 8)}`,
    title,
    message,
    type,
    isRead: false,
    createdAt: now,
    updateAt: now,
  });
  db.notifications[targetUserId] = list;
}

export class DemoApiService implements CampusLoopService {
  private currentUser(db: DemoDb): UserProfileResponse {
    return db.users.find((u) => u.userId === db.activeUserId) || db.users[0];
  }

  async login(req: LoginRequest): Promise<TokenResponse> {
    const db = loadDb();
    const matched = db.users.find(
      (u) =>
        u.username.toLowerCase() === req.credentials.trim().toLowerCase() ||
        u.fullName.toLowerCase() === req.credentials.trim().toLowerCase()
    );
    if (matched) {
      db.activeUserId = matched.userId;
      saveDb(db);
    }
    return { token: `demo-jwt-${db.activeUserId}` };
  }

  async register(req: CreateAccountRequest): Promise<AccountResponse> {
    const db = loadDb();
    const userId = crypto.randomUUID();
    const profile: UserProfileResponse = {
      userId,
      username: req.username,
      fullName: req.login || req.username,
      bio: 'New CampusLoop student member',
      course: 'BSc Computer Science',
      academicYear: 1,
      campus: 'TU Dublin — Grangegorman',
      interests: ['PROGRAMMING', 'HACKATHONS'],
    };
    db.users.push(profile);
    db.activeUserId = userId;
    saveDb(db);
    return { id: userId, provider: req.provider, email: req.email, login: req.login };
  }

  async getMyProfile(): Promise<UserProfileResponse> {
    const db = loadDb();
    return this.currentUser(db);
  }

  async updateMyProfile(req: UpdateProfileRequest): Promise<UserProfileResponse> {
    const db = loadDb();
    const idx = db.users.findIndex((u) => u.userId === db.activeUserId);
    if (idx === -1) throw new Error('User not found');
    db.users[idx] = { ...db.users[idx], ...req };
    saveDb(db);
    return db.users[idx];
  }

  async getProfile(userId: string): Promise<UserProfileResponse> {
    const db = loadDb();
    const found = db.users.find((u) => u.userId === userId);
    if (!found) throw new Error('Profile not found');
    return found;
  }

  async searchUsers(query: string): Promise<UserProfileResponse[]> {
    const db = loadDb();
    const q = query.trim().toLowerCase();
    if (!q) return db.users;
    return db.users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        (u.course || '').toLowerCase().includes(q)
    );
  }

  async getUpcomingEvents(category?: EventCategory): Promise<EventResponse[]> {
    const db = loadDb();
    return db.events
      .filter((e) => e.eventStatus === 'UPCOMING' && (!category || e.category === category))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  async getMyCreatedEvents(): Promise<EventResponse[]> {
    const db = loadDb();
    return db.events
      .filter((e) => e.creatorId === db.activeUserId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getEventDetails(eventId: string): Promise<EventResponse> {
    const db = loadDb();
    const ev = db.events.find((e) => e.id === eventId);
    if (!ev) throw new Error('Event not found');
    return ev;
  }

  async createEvent(req: CreateEventRequest): Promise<EventResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const now = new Date().toISOString();
    const eventId = crypto.randomUUID();
    const event: EventResponse = {
      id: eventId,
      title: req.title.trim(),
      description: req.description?.trim() || null,
      category: req.category,
      eventType: req.eventType,
      eventStatus: 'UPCOMING',
      startTime: req.startTime,
      locationName: req.locationName.trim(),
      latitude: req.latitude,
      longitude: req.longitude,
      maxParticipants: req.maxParticipants ?? null,
      creatorId: me.userId,
      createdAt: now,
      updatedAt: now,
    };
    db.events.unshift(event);
    // Automatic organizer participation rule (spring-boot-events-handoff.md)
    db.participants.push({
      id: `p-${crypto.randomUUID().slice(0, 8)}`,
      eventId,
      userId: me.userId,
      username: me.username,
      status: 'APPROVED',
      joinedAt: now,
    });
    pushNotification(
      db,
      me.userId,
      'Event Published',
      `Your event "${event.title}" is now live on the campus map.`,
      'EVENT_STATUS_CHANGED'
    );
    saveDb(db);
    return event;
  }

  async updateEvent(eventId: string, req: UpdateEventRequest): Promise<EventResponse> {
    const db = loadDb();
    const idx = db.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Event not found');
    const existing = db.events[idx];
    if (existing.creatorId !== db.activeUserId) {
      throw new Error('403 Forbidden: Only the organizer can edit this event.');
    }
    if (existing.eventStatus !== 'UPCOMING') {
      throw new Error('Only UPCOMING events can be edited.');
    }
    if (req.maxParticipants != null) {
      const approvedCount = db.participants.filter(
        (p) => p.eventId === eventId && p.status === 'APPROVED'
      ).length;
      if (req.maxParticipants < approvedCount) {
        throw new Error(`Capacity cannot be lower than current approved count (${approvedCount}).`);
      }
    }
    db.events[idx] = {
      ...existing,
      ...req,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return db.events[idx];
  }

  async cancelEvent(eventId: string): Promise<EventResponse> {
    const db = loadDb();
    const idx = db.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Event not found');
    if (db.events[idx].creatorId !== db.activeUserId) {
      throw new Error('403 Forbidden: Only the organizer can cancel this event.');
    }
    db.events[idx] = {
      ...db.events[idx],
      eventStatus: 'CANCELLED',
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return db.events[idx];
  }

  async completeEvent(eventId: string): Promise<EventResponse> {
    const db = loadDb();
    const idx = db.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Event not found');
    if (db.events[idx].creatorId !== db.activeUserId) {
      throw new Error('403 Forbidden: Only the organizer can complete this event.');
    }
    db.events[idx] = {
      ...db.events[idx],
      eventStatus: 'COMPLETED',
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return db.events[idx];
  }

  async getEventParticipants(eventId: string): Promise<ParticipantResponse[]> {
    const db = loadDb();
    return db.participants.filter((p) => p.eventId === eventId);
  }

  async getMyParticipants(): Promise<ParticipantResponse[]> {
    const db = loadDb();
    return db.participants.filter((p) => p.userId === db.activeUserId);
  }

  async joinEvent(eventId: string): Promise<void> {
    const db = loadDb();
    const me = this.currentUser(db);
    const ev = db.events.find((e) => e.id === eventId);
    if (!ev) throw new Error('Event not found');
    if (ev.creatorId === me.userId) {
      throw new Error('Organizers are automatically participating in their own event.');
    }
    if (ev.eventStatus !== 'UPCOMING') {
      throw new Error('Cannot join an event that is not upcoming.');
    }
    const existing = db.participants.find(
      (p) => p.eventId === eventId && p.userId === me.userId && p.status !== 'REJECTED'
    );
    if (existing) throw new Error('Already joined or awaiting approval.');

    const approvedCount = db.participants.filter(
      (p) => p.eventId === eventId && p.status === 'APPROVED'
    ).length;
    if (ev.maxParticipants != null && approvedCount >= ev.maxParticipants) {
      throw new Error('Event has reached maximum participant capacity.');
    }

    const status: ParticipantStatus = ev.eventType === 'OPEN' ? 'APPROVED' : 'PENDING';
    db.participants.push({
      id: `p-${crypto.randomUUID().slice(0, 8)}`,
      eventId,
      userId: me.userId,
      username: me.username,
      status,
      joinedAt: new Date().toISOString(),
    });
    pushNotification(
      db,
      ev.creatorId,
      status === 'PENDING' ? 'Approval Needed' : 'New Participant',
      `${me.fullName} ${status === 'PENDING' ? 'requested to join' : 'joined'} "${ev.title}".`,
      'EVENT_PARTICIPANT_JOIN'
    );
    saveDb(db);
  }

  async leaveEvent(eventId: string): Promise<void> {
    const db = loadDb();
    const ev = db.events.find((e) => e.id === eventId);
    if (ev && ev.creatorId === db.activeUserId) {
      throw new Error('Organizers cannot leave their own event — cancel it instead.');
    }
    db.participants = db.participants.filter(
      (p) => !(p.eventId === eventId && p.userId === db.activeUserId)
    );
    saveDb(db);
  }

  async updateParticipant(
    eventId: string,
    targetUserId: string,
    status: ParticipantStatus
  ): Promise<ParticipantResponse | null> {
    const db = loadDb();
    const ev = db.events.find((e) => e.id === eventId);
    if (!ev) throw new Error('Event not found');
    if (ev.creatorId !== db.activeUserId) {
      throw new Error('403 Forbidden: Only the organizer can moderate participants.');
    }
    if (targetUserId === ev.creatorId) {
      throw new Error('Organizer cannot demote themselves.');
    }
    if (status === 'APPROVED' && ev.maxParticipants != null) {
      const approvedCount = db.participants.filter(
        (p) => p.eventId === eventId && p.status === 'APPROVED'
      ).length;
      if (approvedCount >= ev.maxParticipants) {
        throw new Error('Event capacity is full.');
      }
    }
    const idx = db.participants.findIndex(
      (p) => p.eventId === eventId && p.userId === targetUserId
    );
    if (idx === -1) throw new Error('Participant not found');
    db.participants[idx] = { ...db.participants[idx], status };
    pushNotification(
      db,
      targetUserId,
      status === 'APPROVED' ? 'Event Request Approved' : 'Event Request Declined',
      `Your request for "${ev.title}" was ${status.toLowerCase()}.`,
      'EVENT_PARTICIPANT_APPROVED'
    );
    saveDb(db);
    return db.participants[idx];
  }

  async getGroups(): Promise<GroupResponse[]> {
    return loadDb().groups;
  }

  async searchGroups(query: string): Promise<GroupResponse[]> {
    const q = query.trim().toLowerCase();
    return loadDb().groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) || (g.description || '').toLowerCase().includes(q)
    );
  }

  async createGroup(req: CreateGroupRequest): Promise<GroupResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const group: GroupResponse = {
      id,
      name: req.name.trim(),
      description: req.description.trim(),
      isPrivate: req.isPrivate,
      isVerified: false,
      creatorId: me.userId,
      memberCount: 1,
      createdAt: now,
    };
    db.groups.unshift(group);
    db.groupMembers[id] = [
      { id: `gm-${crypto.randomUUID().slice(0, 6)}`, userId: me.userId, username: me.username, role: 'ADMIN', status: 'ACTIVE', joinedAt: now },
    ];
    db.posts[id] = [];
    saveDb(db);
    return group;
  }

  async joinGroup(groupId: string): Promise<void> {
    const db = loadDb();
    const me = this.currentUser(db);
    const members = db.groupMembers[groupId] || [];
    if (members.some((m) => m.userId === me.userId)) return;
    members.push({
      id: `gm-${crypto.randomUUID().slice(0, 6)}`,
      userId: me.userId,
      username: me.username,
      role: 'MEMBER',
      status: 'ACTIVE',
      joinedAt: new Date().toISOString(),
    });
    db.groupMembers[groupId] = members;
    const grp = db.groups.find((g) => g.id === groupId);
    if (grp) grp.memberCount = members.length;
    saveDb(db);
  }

  async leaveGroup(groupId: string): Promise<void> {
    const db = loadDb();
    const members = (db.groupMembers[groupId] || []).filter((m) => m.userId !== db.activeUserId);
    db.groupMembers[groupId] = members;
    const grp = db.groups.find((g) => g.id === groupId);
    if (grp) grp.memberCount = members.length;
    saveDb(db);
  }

  async getGroupMembers(groupId: string): Promise<GroupMemberResponse[]> {
    return loadDb().groupMembers[groupId] || [];
  }

  async getGroupPosts(groupId: string): Promise<PostResponse[]> {
    return (loadDb().posts[groupId] || []).slice().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createPost(groupId: string, req: CreatePostRequest): Promise<PostResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const now = new Date().toISOString();
    const post: PostResponse = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      title: req.title?.trim() || null,
      content: req.content.trim(),
      groupId,
      isAnonymous: req.isAnonymous,
      author: req.isAnonymous ? null : { id: me.userId, username: me.username },
      createdAt: now,
      updatedAt: now,
    };
    db.posts[groupId] = [post, ...(db.posts[groupId] || [])];
    db.comments[post.id] = [];
    saveDb(db);
    return post;
  }

  async getPostComments(_groupId: string, postId: string): Promise<CommentResponse[]> {
    return loadDb().comments[postId] || [];
  }

  async createComment(
    _groupId: string,
    postId: string,
    req: CreateCommentRequest
  ): Promise<CommentResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const now = new Date().toISOString();
    const comment: CommentResponse = {
      id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
      content: req.content.trim(),
      parentId: req.parentId ?? null,
      author: { id: me.userId, username: me.username },
      postId,
      createdAt: now,
      updatedAt: now,
    };
    db.comments[postId] = [...(db.comments[postId] || []), comment];
    saveDb(db);
    return comment;
  }

  async getMyChannels(): Promise<ChannelResponse[]> {
    const db = loadDb();
    return db.channels.filter((ch) => {
      const members = db.channelMembers[ch.id];
      return !members || members.includes(db.activeUserId);
    });
  }

  async getDirectChannels(): Promise<DirectChannelResponse[]> {
    const db = loadDb();
    return db.channels
      .filter((ch) => {
        const members = db.channelMembers[ch.id] || [];
        return ch.type === 'DIRECT' && members.includes(db.activeUserId);
      })
      .map((ch) => {
        const members = db.channelMembers[ch.id] || [];
        const otherId = members.find((id) => id !== db.activeUserId) || db.activeUserId;
        const other = db.users.find((u) => u.userId === otherId);
        const msgs = db.messages[ch.id] || [];
        const last = msgs[msgs.length - 1];
        return {
          id: ch.id,
          userId: otherId,
          name: other?.fullName || other?.username || ch.name || 'Direct Chat',
          lastMessage: last?.content ?? null,
          isMine: last ? last.senderName === this.currentUser(db).username : false,
          lastActivityAt: last?.createdAt || ch.updatedAt,
          unreadCount: 0,
        };
      });
  }

  async getGroupChannels(groupId: string): Promise<ChannelResponse[]> {
    return loadDb().channels.filter((ch) => ch.groupId === groupId);
  }

  async createChannel(req: CreateChannelRequest): Promise<ChannelResponse> {
    const db = loadDb();
    if (req.type !== 'DIRECT' && !req.groupId) {
      throw new Error('Non-direct channels must belong to a group.');
    }
    const now = new Date().toISOString();
    const id = String(db.nextChannelId++);
    const ch: ChannelResponse = {
      id,
      name: req.name?.trim() || null,
      type: req.type,
      groupId: req.groupId ?? null,
      createdAt: now,
      updatedAt: now,
    };
    db.channels.push(ch);
    db.channelMembers[ch.id] = [db.activeUserId];
    db.messages[ch.id] = [];
    saveDb(db);
    return ch;
  }

  async createDirectChannel(userId: string): Promise<ChannelResponse> {
    const db = loadDb();
    const existing = db.channels.find(
      (ch) =>
        ch.type === 'DIRECT' &&
        (db.channelMembers[ch.id] || []).includes(db.activeUserId) &&
        (db.channelMembers[ch.id] || []).includes(userId)
    );
    if (existing) return existing;
    const target = db.users.find((u) => u.userId === userId);
    const now = new Date().toISOString();
    const id = String(db.nextChannelId++);
    const ch: ChannelResponse = {
      id,
      name: target?.fullName || target?.username || 'Direct Chat',
      type: 'DIRECT',
      groupId: null,
      createdAt: now,
      updatedAt: now,
    };
    db.channels.unshift(ch);
    db.channelMembers[ch.id] = [db.activeUserId, userId];
    db.messages[ch.id] = [];
    saveDb(db);
    return ch;
  }

  async getChannelMessages(channelId: SnowflakeId): Promise<MessageResponse[]> {
    return loadDb().messages[channelId] || [];
  }

  async sendMessage(channelId: SnowflakeId, req: CreateMessageRequest): Promise<MessageResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const now = new Date().toISOString();
    const existingList = db.messages[channelId] || [];
    const parent = req.parentMessageId
      ? existingList.find((m) => m.id === req.parentMessageId)?.content || null
      : null;
    const msg: MessageResponse = {
      id: String(db.nextMessageId++),
      content: req.content.trim(),
      senderName: me.username,
      channelId,
      parentContent: parent,
      createdAt: now,
      updatedAt: now,
    };
    db.messages[channelId] = [...existingList, msg];
    saveDb(db);
    return msg;
  }

  async editMessage(channelId: SnowflakeId, messageId: SnowflakeId, content: string): Promise<MessageResponse> {
    const db = loadDb();
    const list = db.messages[channelId] || [];
    const idx = list.findIndex((m) => m.id === messageId);
    if (idx === -1) throw new Error('Message not found');
    list[idx] = { ...list[idx], content: content.trim(), updatedAt: new Date().toISOString() };
    db.messages[channelId] = list;
    saveDb(db);
    return list[idx];
  }

  async deleteMessage(channelId: SnowflakeId, messageId: SnowflakeId): Promise<void> {
    const db = loadDb();
    db.messages[channelId] = (db.messages[channelId] || []).filter((m) => m.id !== messageId);
    saveDb(db);
  }

  async markChannelRead(_channelId: SnowflakeId, _messageId: SnowflakeId): Promise<void> {
    // No-op in demo mode
  }

  async getFriends(): Promise<FriendshipResponse[]> {
    const db = loadDb();
    return db.friendships
      .filter((f) => f.status === 'ACCEPTED' && (f.userA === db.activeUserId || f.userB === db.activeUserId))
      .map((f) => {
        const otherId = f.userA === db.activeUserId ? f.userB : f.userA;
        const other = db.users.find((u) => u.userId === otherId)!;
        return { id: f.id, user: other, status: 'ACCEPTED', createdAt: f.createdAt, updatedAt: f.createdAt };
      });
  }

  async getIncomingFriendRequests(): Promise<FriendshipResponse[]> {
    const db = loadDb();
    return db.friendships
      .filter((f) => f.status === 'PENDING' && f.userB === db.activeUserId)
      .map((f) => {
        const requester = db.users.find((u) => u.userId === f.userA)!;
        return { id: f.id, user: requester, status: 'PENDING', createdAt: f.createdAt, updatedAt: f.createdAt };
      });
  }

  async sendFriendRequest(targetUserId: string): Promise<void> {
    const db = loadDb();
    const me = this.currentUser(db);
    if (targetUserId === me.userId) return;
    const exists = db.friendships.some(
      (f) =>
        (f.userA === me.userId && f.userB === targetUserId) ||
        (f.userB === me.userId && f.userA === targetUserId)
    );
    if (exists) throw new Error('Friend request or friendship already exists.');
    db.friendships.push({
      id: `fr-${crypto.randomUUID().slice(0, 6)}`,
      userA: me.userId,
      userB: targetUserId,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    });
    pushNotification(
      db,
      targetUserId,
      'New Friend Request',
      `${me.fullName} sent you a friend request.`,
      'FRIEND_REQUEST_RECEIVED'
    );
    saveDb(db);
  }

  async acceptFriendRequest(requesterId: string): Promise<void> {
    const db = loadDb();
    const me = this.currentUser(db);
    const req = db.friendships.find(
      (f) => f.userA === requesterId && f.userB === me.userId && f.status === 'PENDING'
    );
    if (!req) return;
    req.status = 'ACCEPTED';
    pushNotification(
      db,
      requesterId,
      'Friend Request Accepted',
      `${me.fullName} accepted your friend request.`,
      'FRIEND_REQUEST_ACCEPTED'
    );
    saveDb(db);
  }

  async rejectFriendRequest(requesterId: string): Promise<void> {
    const db = loadDb();
    db.friendships = db.friendships.filter(
      (f) => !(f.userA === requesterId && f.userB === db.activeUserId && f.status === 'PENDING')
    );
    saveDb(db);
  }

  async removeFriend(targetUserId: string): Promise<void> {
    const db = loadDb();
    db.friendships = db.friendships.filter(
      (f) =>
        !(
          (f.userA === db.activeUserId && f.userB === targetUserId) ||
          (f.userB === db.activeUserId && f.userA === targetUserId)
        )
    );
    saveDb(db);
  }

  async getNearbyStories(): Promise<StoryMapMarkerResponse[]> {
    return loadDb().stories;
  }

  async createStory(req: CreateStoryRequest): Promise<StoryResponse> {
    const db = loadDb();
    const me = this.currentUser(db);
    const now = new Date().toISOString();
    const storyId = `st-${crypto.randomUUID().slice(0, 8)}`;
    const marker: StoryMapMarkerResponse = {
      storyId,
      authorId: me.userId,
      authorName: me.fullName,
      latitude: req.latitude,
      longitude: req.longitude,
      mediaUrl: req.mediaFileKey,
      caption: req.caption || '',
      privacySetting: req.privacy,
      createdAt: now,
    };
    db.stories.unshift(marker);
    saveDb(db);
    return {
      id: storyId,
      mediaUrl: marker.mediaUrl,
      caption: marker.caption,
      authorId: marker.authorId,
      authorName: marker.authorName,
      privacySetting: req.privacy,
      createdAt: now,
    };
  }

  async deleteStory(storyId: string): Promise<void> {
    const db = loadDb();
    db.stories = db.stories.filter((s) => s.storyId !== storyId);
    saveDb(db);
  }

  async markStoryViewed(_storyId: string): Promise<void> {
    // No-op in demo mode
  }

  async getUploadUrl(folderName: string, fileName: string): Promise<PresignedUrlResponse> {
    return {
      uploadUrl: '',
      fileKey: `${folderName}/demo/${fileName}`,
    };
  }

  async getFriendsLocations(): Promise<UserLocationDto[]> {
    const db = loadDb();
    const friends = await this.getFriends();
    const friendIds = new Set(
      friends.map((f) => ('userId' in f.user && f.user.userId ? f.user.userId : (f.user as { id?: string }).id || ''))
    );
    const results: UserLocationDto[] = [];
    for (const u of db.users) {
      if (!friendIds.has(u.userId)) continue;
      const loc = db.locations[u.userId];
      if (!loc || loc.ghost) continue;
      results.push({
        userId: u.userId,
        username: u.username,
        fullName: u.fullName,
        course: u.course || undefined,
        latitude: loc.latitude,
        longitude: loc.longitude,
        updatedAt: loc.updatedAt,
      });
    }
    return results;
  }

  async updateMyLocation(lat: number, lng: number): Promise<void> {
    const db = loadDb();
    db.locations[db.activeUserId] = {
      latitude: lat,
      longitude: lng,
      updatedAt: new Date().toISOString(),
      ghost: false,
    };
    saveDb(db);
  }

  async enableGhostMode(): Promise<void> {
    const db = loadDb();
    const current = db.locations[db.activeUserId] || { latitude: 53.3549, longitude: -6.2797, updatedAt: new Date().toISOString() };
    db.locations[db.activeUserId] = { ...current, ghost: true };
    saveDb(db);
  }

  async getCustomPlaces(): Promise<CustomPlace[]> {
    return loadDb().customPlaces;
  }

  async addCustomPlace(
    name: string,
    category: PlaceCategory,
    lat: number,
    lng: number
  ): Promise<CustomPlace> {
    const db = loadDb();
    const place: CustomPlace = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      category,
      latitude: lat,
      longitude: lng,
      createdAtMillis: Date.now(),
    };
    db.customPlaces.push(place);
    saveDb(db);
    return place;
  }

  async deleteCustomPlace(id: string): Promise<void> {
    const db = loadDb();
    db.customPlaces = db.customPlaces.filter((p) => p.id !== id);
    saveDb(db);
  }

  async getNotifications(): Promise<NotificationResponse[]> {
    const db = loadDb();
    return db.notifications[db.activeUserId] || [];
  }

  async getUnreadNotificationsCount(): Promise<number> {
    const list = await this.getNotifications();
    return list.filter((n) => !n.isRead).length;
  }

  async markNotificationRead(id: string): Promise<void> {
    const db = loadDb();
    const list = db.notifications[db.activeUserId] || [];
    db.notifications[db.activeUserId] = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveDb(db);
  }

  async markAllNotificationsRead(): Promise<void> {
    const db = loadDb();
    const list = db.notifications[db.activeUserId] || [];
    db.notifications[db.activeUserId] = list.map((n) => ({ ...n, isRead: true }));
    saveDb(db);
  }

  async deleteNotification(id: string): Promise<void> {
    const db = loadDb();
    const list = db.notifications[db.activeUserId] || [];
    db.notifications[db.activeUserId] = list.filter((n) => n.id !== id);
    saveDb(db);
  }

  async generateToken(type: TokenType, targetEntityId: string): Promise<ActionTokenResponse> {
    const db = loadDb();
    const code = `CL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const expiresAt = isoHoursFromNow(24);
    db.tokens.push({ token: code, type, targetEntityId, expiresAt, maxUses: 25, uses: 0 });
    saveDb(db);
    return { token: code, type, targetEntityId, expiresAt, maxUses: 25 };
  }

  async consumeToken(token: string, type: TokenType): Promise<string> {
    const db = loadDb();
    const entry = db.tokens.find((t) => t.token.toUpperCase() === token.trim().toUpperCase() && t.type === type);
    if (!entry) throw new Error('Invalid or expired invite token.');
    if (entry.uses >= entry.maxUses) throw new Error('Token usage limit reached.');
    entry.uses += 1;
    saveDb(db);
    if (type === 'JOIN_EVENT') {
      await this.joinEvent(entry.targetEntityId);
      return 'Joined event via invite token!';
    }
    if (type === 'JOIN_GROUP') {
      await this.joinGroup(entry.targetEntityId);
      return 'Joined group via invite token!';
    }
    if (type === 'ADD_FRIEND') {
      await this.sendFriendRequest(entry.targetEntityId);
      return 'Friend request sent via invite token!';
    }
    return 'Token redeemed.';
  }
}
