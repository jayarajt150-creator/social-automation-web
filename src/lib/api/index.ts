import {
  getMockDashboardStats,
  mockApiKey,
  mockAutomation,
  mockConnections,
  mockNiche,
  mockNotifications,
  mockPillars,
  mockPosts,
  mockProfile,
  mockSchedule,
  mockVoice,
} from "../mock-data";
import type {
  ApiKeyConfig,
  AutomationConfig,
  ContentPillar,
  DashboardStats,
  NicheConfig,
  NotificationSettings,
  Platform,
  PlatformConnection,
  Post,
  Profile,
  ScheduleConfig,
  VoiceConfig,
} from "../types";

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

let profile = structuredClone(mockProfile);
let niche = structuredClone(mockNiche);
let pillars = structuredClone(mockPillars);
let voice = structuredClone(mockVoice);
let connections = structuredClone(mockConnections);
let apiKey = structuredClone(mockApiKey);
let schedule = structuredClone(mockSchedule);
let automation = structuredClone(mockAutomation);
let notifications = structuredClone(mockNotifications);
let posts = structuredClone(mockPosts);
let keyMemory: string | null = "sk-mock-12349K2F";

function clone<T>(value: T): T {
  return structuredClone(value);
}

export async function getProfile(): Promise<Profile> {
  await delay();
  return clone(profile);
}

export async function saveNiche(input: NicheConfig): Promise<NicheConfig> {
  await delay();
  niche = clone(input);
  return clone(niche);
}

export async function getNiche(): Promise<NicheConfig> {
  await delay();
  return clone(niche);
}

export async function savePillars(input: ContentPillar[]): Promise<ContentPillar[]> {
  await delay();
  pillars = clone(input);
  return clone(pillars);
}

export async function getPillars(): Promise<ContentPillar[]> {
  await delay();
  return clone(pillars);
}

export async function saveVoice(input: VoiceConfig): Promise<VoiceConfig> {
  await delay();
  voice = clone(input);
  return clone(voice);
}

export async function getVoice(): Promise<VoiceConfig> {
  await delay();
  return clone(voice);
}

export async function getConnections(): Promise<PlatformConnection[]> {
  await delay();
  return clone(connections);
}

export async function connectPlatform(platform: Platform): Promise<PlatformConnection> {
  await delay(700);
  connections = connections.map((c) =>
    c.platform === platform ? { ...c, status: "connected", accountName: c.accountName ?? `${platform} account` } : c,
  );
  return clone(connections.find((c) => c.platform === platform)!);
}

export async function disconnectPlatform(platform: Platform): Promise<PlatformConnection> {
  await delay(400);
  connections = connections.map((c) =>
    c.platform === platform ? { ...c, status: "not_connected", accountName: undefined } : c,
  );
  return clone(connections.find((c) => c.platform === platform)!);
}

export async function saveApiKey(key: string): Promise<ApiKeyConfig> {
  await delay(500);
  keyMemory = key;
  apiKey = { configured: true, last4: key.slice(-4) };
  return clone(apiKey);
}

export async function getApiKey(): Promise<ApiKeyConfig> {
  await delay();
  return clone(apiKey);
}

export async function testApiKey(key: string): Promise<{ ok: boolean; message: string }> {
  await delay(900);
  const trimmed = key.trim();
  if (trimmed.length < 20 || !trimmed.startsWith("AI")) {
    return { ok: false, message: "That key didn't pass the test. Check it and try again." };
  }
  return { ok: true, message: "Key looks good. You can save it and continue." };
}

export async function deleteApiKey(): Promise<ApiKeyConfig> {
  await delay(300);
  keyMemory = null;
  apiKey = { configured: false };
  return clone(apiKey);
}

export async function saveSchedule(input: ScheduleConfig): Promise<ScheduleConfig> {
  await delay();
  schedule = clone(input);
  return clone(schedule);
}

export async function getSchedule(): Promise<ScheduleConfig> {
  await delay();
  return clone(schedule);
}

export async function getAutomation(): Promise<AutomationConfig> {
  await delay();
  return clone(automation);
}

export async function setAutomationPaused(paused: boolean): Promise<AutomationConfig> {
  await delay(300);
  automation = { paused };
  return clone(automation);
}

export async function getNotifications(): Promise<NotificationSettings> {
  await delay();
  return clone(notifications);
}

export async function saveNotifications(input: NotificationSettings): Promise<NotificationSettings> {
  await delay();
  notifications = clone(input);
  return clone(notifications);
}

export async function getPosts(): Promise<Post[]> {
  await delay(450);
  return clone(posts).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function getPost(id: string): Promise<Post | undefined> {
  await delay(300);
  return clone(posts.find((p) => p.id === id));
}

export async function regeneratePost(id: string): Promise<Post | undefined> {
  await delay(900);
  posts = posts.map((p) =>
    p.id === id
      ? {
          ...p,
          status: "pending",
          createdAt: new Date().toISOString(),
          results: p.results.map((r) => ({ ...r, status: "pending", message: undefined, externalUrl: undefined })),
        }
      : p,
  );
  return clone(posts.find((p) => p.id === id));
}

export async function resolvePost(id: string): Promise<Post | undefined> {
  await delay(500);
  posts = posts.map((p) =>
    p.id === id
      ? {
          ...p,
          status: "succeeded",
          results: p.results.map((r) =>
            r.status === "unknown" || r.status === "in_progress" ? { ...r, status: "succeeded", timestamp: new Date().toISOString() } : r,
          ),
        }
      : p,
  );
  return clone(posts.find((p) => p.id === id));
}

export async function retryPost(id: string): Promise<Post | undefined> {
  await delay(700);
  posts = posts.map((p) =>
    p.id === id
      ? {
          ...p,
          status: "pending",
          results: p.results.map((r) => (r.status === "failed" ? { ...r, status: "pending", message: undefined } : r)),
        }
      : p,
  );
  return clone(posts.find((p) => p.id === id));
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await delay(300);
  return getMockDashboardStats(posts);
}

export function hasMockKey(): boolean {
  return Boolean(keyMemory);
}
