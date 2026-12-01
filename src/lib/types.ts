export type Platform = "linkedin" | "instagram" | "facebook";

export type ConnectionStatus = "not_connected" | "connected" | "needs_reconnect";

export type PostStatus =
  | "pending"
  | "in_progress"
  | "submitted"
  | "succeeded"
  | "unknown"
  | "failed";

export type Tone = "Professional" | "Friendly" | "Bold" | "Educational" | "Witty";

export interface Profile {
  id: string;
  name: string;
  email: string;
}

export interface NicheConfig {
  niche: string;
}

export interface ContentPillar {
  id: string;
  name: string;
  description?: string;
}

export interface VoiceConfig {
  tone: Tone;
  audience: string;
  brandFooter: string;
}

export interface PlatformConnection {
  platform: Platform;
  status: ConnectionStatus;
  accountName?: string;
}

export interface ApiKeyConfig {
  configured: boolean;
  last4?: string;
}

export interface ScheduleConfig {
  days: number[]; // 0=Sun..6=Sat
  time: string; // HH:mm
  timezone: string;
}

export interface AutomationConfig {
  paused: boolean;
}

export interface PostPlatformResult {
  platform: Platform;
  status: PostStatus;
  timestamp?: string;
  externalUrl?: string;
  message?: string;
}

export interface Post {
  id: string;
  topic: string;
  niche: string;
  createdAt: string;
  scheduledFor?: string;
  platforms: Platform[];
  status: PostStatus;
  linkedinText: string;
  posterImageUrl: string;
  carouselSlides: string[];
  results: PostPlatformResult[];
}

export interface DashboardStats {
  postsThisWeek: number;
  succeeded: number;
  pending: number;
  needsAttention: number;
}

export interface NotificationSettings {
  success: boolean;
  failure: boolean;
  dailySummary: boolean;
  webhookUrl?: string;
}
