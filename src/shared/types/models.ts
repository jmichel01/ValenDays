import { Timestamp } from 'firebase/firestore';

// Base document fields (all Firestore docs have these)
export interface BaseDocument {
  id: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
}

// Users
export interface UserProfile extends BaseDocument {
  name: string | null;
  email: string | null;
  photoURL: string | null;
  partnerId: string | null;
  fcmToken: string | null;
}

// Gallery
export type MediaType = 'image' | 'video';

export interface GalleryItem extends BaseDocument {
  url: string;
  thumbnailUrl?: string;
  type: MediaType;
  caption: string;
  date: Timestamp;
  author: string;
  authorName: string;
  favorite: boolean;
  likes: string[];
  commentCount: number;
}

export interface GalleryComment extends BaseDocument {
  galleryItemId: string;
  text: string;
  author: string;
  authorName: string;
  authorPhoto: string | null;
}

// Letters (Pombo Correio)
export interface Letter extends BaseDocument {
  title: string;
  body: string;
  attachments: string[];
  author: string;
  authorName: string;
  authorPhoto: string | null;
  recipient: string;
  date: Timestamp;
  opened: boolean;
  openedAt: Timestamp | null;
}

// Time Capsule
export type CapsuleOpenInterval = '1m' | '3m' | '6m' | '1y' | '2y' | '5y' | '10y';

export interface TimeCapsule extends BaseDocument {
  title: string;
  message: string;
  attachments: string[];
  openDate: Timestamp;
  interval: CapsuleOpenInterval;
  author: string;
  authorName: string;
  opened: boolean;
  openedAt: Timestamp | null;
}

// Bucket List
export type BucketCategory = 'travel' | 'home' | 'family' | 'shows' | 'dreams' | 'other';
export type BucketStatus = 'pending' | 'done';

export interface BucketItem extends BaseDocument {
  title: string;
  description: string;
  imageUrl: string | null;
  category: BucketCategory;
  status: BucketStatus;
  completedAt: Timestamp | null;
  createdByName: string;
}

// Garden / Flowers
export type FlowerSpecies = '🌹' | '🌷' | '🌻' | '🌺' | '🌸' | '🌼' | '🪷' | '🪻' | '🌵' | '🪴' | '💐' | '🍀';

export interface Flower extends BaseDocument {
  species: FlowerSpecies;
  author: string;
  authorName: string;
  date: string; // YYYY-MM-DD
  message: string;
  gridX: number;
  gridY: number;
}

// Daily Reasons
export interface DailyReason extends BaseDocument {
  text: string;
  index: number;
  addedBy: string;
}

// Surprises
export type SurpriseContentType = 'text' | 'image' | 'video' | 'gif' | 'audio';
export type SurpriseUnlockMode = 'immediate' | 'date' | 'manual';

export interface Surprise extends BaseDocument {
  title: string;
  contentType: SurpriseContentType;
  contentUrl: string | null;
  text: string | null;
  unlockMode: SurpriseUnlockMode;
  unlockDate: Timestamp | null;
  unlocked: boolean;
  unlockedAt: Timestamp | null;
  author: string;
  authorName: string;
  recipient: string;
}

// Good Morning / Good Night
export interface Greeting extends BaseDocument {
  author: string;
  authorName: string;
  authorPhoto: string | null;
  type: 'morning' | 'night';
  date: string; // YYYY-MM-DD
  message?: string;
  photoUrl?: string;
}

// Notifications
export interface NotificationDoc extends BaseDocument {
  type: string;
  title: string;
  body: string;
  recipientId: string;
  senderId: string;
  read: boolean;
  data?: Record<string, string>;
}

// Sudoku Stats
export interface SudokuStats extends BaseDocument {
  bestTimes: {
    easy: number | null;
    medium: number | null;
    hard: number | null;
    expert: number | null;
  };
  totalCompleted: number;
  streak: number;
  lastPlayed: Timestamp | null;
}

// Settings
export interface AppSettings extends BaseDocument {
  startDate: string; // ISO date string (e.g., '2026-04-18')
  couple: {
    person1Name: string;
    person2Name: string;
  };
  dailyReasonIndex: number;
  dailyReasonDate: string;
}
