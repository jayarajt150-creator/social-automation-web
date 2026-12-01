import type {
  ApiKeyConfig,
  AutomationConfig,
  ContentPillar,
  DashboardStats,
  NicheConfig,
  NotificationSettings,
  PlatformConnection,
  Post,
  Profile,
  ScheduleConfig,
  VoiceConfig,
} from "./types";

export const mockProfile: Profile = {
  id: "user_1",
  name: "Alex Morgan",
  email: "alex@example.com",
};

export const mockNiche: NicheConfig = {
  niche: "B2B SaaS",
};

export const mockPillars: ContentPillar[] = [
  { id: "p1", name: "Product education", description: "Teach users how to get value faster." },
  { id: "p2", name: "Industry insights", description: "Share trends and practical takeaways." },
  { id: "p3", name: "Customer stories", description: "Highlight real outcomes and lessons." },
];

export const mockVoice: VoiceConfig = {
  tone: "Professional",
  audience: "Founders and marketing leads at early-stage SaaS companies",
  brandFooter: "YOUR NAME | BRAND",
};

export const mockConnections: PlatformConnection[] = [
  { platform: "linkedin", status: "connected", accountName: "Alex Morgan" },
  { platform: "instagram", status: "needs_reconnect", accountName: "@alex.saas" },
  { platform: "facebook", status: "not_connected" },
];

export const mockApiKey: ApiKeyConfig = {
  configured: true,
  last4: "9K2F",
};

export const mockSchedule: ScheduleConfig = {
  days: [2, 4, 0], // Tue, Thu, Sun
  time: "17:00",
  timezone: "Asia/Kolkata",
};

export const mockAutomation: AutomationConfig = {
  paused: false,
};

export const mockNotifications: NotificationSettings = {
  success: true,
  failure: true,
  dailySummary: false,
  webhookUrl: "",
};

export const mockPosts: Post[] = [
  {
    id: "post_1",
    topic: "How to reduce onboarding drop-off in B2B SaaS",
    niche: "B2B SaaS",
    createdAt: "2026-11-30T09:00:00.000Z",
    scheduledFor: "2026-12-01T11:30:00.000Z",
    platforms: ["linkedin", "instagram", "facebook"],
    status: "succeeded",
    linkedinText:
      "Onboarding drop-off usually isn't a motivation problem — it's a clarity problem.\n\nThe teams that improve activation fastest do three things:\n1. Define one first-value moment\n2. Remove steps that don't support it\n3. Measure time-to-value weekly\n\nIf your onboarding feels busy but users aren't activating, simplify the path to the first win.",
    posterImageUrl: "/mock/poster-1.svg",
    carouselSlides: [
      "/mock/slide-1.svg",
      "/mock/slide-2.svg",
      "/mock/slide-3.svg",
      "/mock/slide-4.svg",
    ],
    results: [
      { platform: "linkedin", status: "succeeded", timestamp: "2026-12-01T11:31:00.000Z", externalUrl: "https://linkedin.com/" },
      { platform: "instagram", status: "succeeded", timestamp: "2026-12-01T11:32:00.000Z", externalUrl: "https://instagram.com/" },
      { platform: "facebook", status: "succeeded", timestamp: "2026-12-01T11:33:00.000Z", externalUrl: "https://facebook.com/" },
    ],
  },
  {
    id: "post_2",
    topic: "The one metric your SaaS onboarding should track",
    niche: "B2B SaaS",
    createdAt: "2026-11-29T09:00:00.000Z",
    scheduledFor: "2026-12-03T11:30:00.000Z",
    platforms: ["linkedin", "instagram"],
    status: "pending",
    linkedinText:
      "If you track only one onboarding metric, track time-to-first-value.\n\nIt tells you whether users reach the moment your product becomes meaningful. Everything else — tutorials, emails, checklists — should support that moment.",
    posterImageUrl: "/mock/poster-2.svg",
    carouselSlides: ["/mock/slide-1.svg", "/mock/slide-2.svg", "/mock/slide-3.svg", "/mock/slide-4.svg"],
    results: [
      { platform: "linkedin", status: "pending" },
      { platform: "instagram", status: "pending" },
    ],
  },
  {
    id: "post_3",
    topic: "Why feature announcements flop without customer context",
    niche: "B2B SaaS",
    createdAt: "2026-11-28T09:00:00.000Z",
    scheduledFor: "2026-11-28T11:30:00.000Z",
    platforms: ["linkedin", "facebook"],
    status: "failed",
    linkedinText:
      "Feature announcements flop when they start with what you built instead of why it matters.\n\nLead with the customer problem, then the outcome, then the feature.",
    posterImageUrl: "/mock/poster-3.svg",
    carouselSlides: ["/mock/slide-1.svg", "/mock/slide-2.svg", "/mock/slide-3.svg", "/mock/slide-4.svg"],
    results: [
      { platform: "linkedin", status: "succeeded", timestamp: "2026-11-28T11:31:00.000Z", externalUrl: "https://linkedin.com/" },
      { platform: "facebook", status: "failed", timestamp: "2026-11-28T11:31:00.000Z", message: "Page permission expired." },
    ],
  },
  {
    id: "post_4",
    topic: "A simple framework for weekly product updates",
    niche: "B2B SaaS",
    createdAt: "2026-11-27T09:00:00.000Z",
    scheduledFor: "2026-11-27T11:30:00.000Z",
    platforms: ["linkedin", "instagram", "facebook"],
    status: "unknown",
    linkedinText:
      "Weekly product updates work best when they're predictable.\n\nUse a simple format: what changed, who it helps, and what to do next.",
    posterImageUrl: "/mock/poster-4.svg",
    carouselSlides: ["/mock/slide-1.svg", "/mock/slide-2.svg", "/mock/slide-3.svg", "/mock/slide-4.svg"],
    results: [
      { platform: "linkedin", status: "succeeded", timestamp: "2026-11-27T11:31:00.000Z", externalUrl: "https://linkedin.com/" },
      { platform: "instagram", status: "unknown", timestamp: "2026-11-27T11:35:00.000Z", message: "Delivery status not confirmed." },
      { platform: "facebook", status: "succeeded", timestamp: "2026-11-27T11:32:00.000Z", externalUrl: "https://facebook.com/" },
    ],
  },
];

export function getMockDashboardStats(posts: Post[]): DashboardStats {
  return {
    postsThisWeek: posts.length,
    succeeded: posts.filter((p) => p.status === "succeeded").length,
    pending: posts.filter((p) => p.status === "pending" || p.status === "submitted" || p.status === "in_progress").length,
    needsAttention: posts.filter((p) => p.status === "unknown" || p.status === "failed").length,
  };
}
