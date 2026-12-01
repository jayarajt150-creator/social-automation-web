import { z } from "zod";

export const nicheSchema = z.string().trim().min(3, "Niche must be at least 3 characters").max(80, "Niche must be 80 characters or less");

export const pillarSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Pillar name is required").max(60, "Keep pillar names under 60 characters"),
  description: z.string().max(160, "Keep descriptions under 160 characters").optional().or(z.literal("")),
});

export const pillarsSchema = z.array(pillarSchema).min(1, "Add at least one content pillar").max(5, "You can add up to 5 pillars");

export const onboardingSchema = z.object({
  niche: nicheSchema,
  pillars: pillarsSchema,
  tone: z.enum(["Professional", "Friendly", "Bold", "Educational", "Witty"]),
  audience: z.string().trim().min(3, "Describe your audience").max(160, "Keep audience under 160 characters"),
  brandFooter: z.string().trim().min(1, "Brand footer is required").max(80, "Keep brand footer under 80 characters"),
  scheduleDays: z.array(z.number()).min(1, "Pick at least one day"),
  scheduleTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time"),
  timezone: z.string().min(1, "Timezone is required"),
  apiKey: z.string().optional().or(z.literal("")),
});

export type OnboardingValues = z.infer<typeof onboardingSchema>;

export function maskApiKey(last4?: string) {
  if (!last4) return "";
  return `••••••••${last4}`;
}
