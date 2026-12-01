import { describe, expect, it } from "vitest";
import { maskApiKey, onboardingSchema, pillarsSchema, nicheSchema } from "./validation";

describe("onboarding validation", () => {
  it("validates niche length", () => {
    expect(nicheSchema.safeParse("ab").success).toBe(false);
    expect(nicheSchema.safeParse("abc").success).toBe(true);
    expect(nicheSchema.safeParse("a".repeat(80)).success).toBe(true);
    expect(nicheSchema.safeParse("a".repeat(81)).success).toBe(false);
  });

  it("enforces pillar limit", () => {
    const pillars = Array.from({ length: 5 }, (_, i) => ({ id: String(i), name: `Pillar ${i + 1}`, description: "" }));
    expect(pillarsSchema.safeParse(pillars).success).toBe(true);
    expect(pillarsSchema.safeParse([...pillars, { id: "6", name: "Extra", description: "" }]).success).toBe(false);
  });

  it("requires at least one schedule day", () => {
    const base = {
      niche: "B2B SaaS",
      pillars: [{ id: "1", name: "Education", description: "" }],
      tone: "Professional",
      audience: "Founders",
      brandFooter: "YOUR NAME | BRAND",
      scheduleDays: [],
      scheduleTime: "17:00",
      timezone: "UTC",
      apiKey: "",
    };
    expect(onboardingSchema.safeParse(base).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...base, scheduleDays: [2] }).success).toBe(true);
  });
});

describe("maskApiKey", () => {
  it("masks key showing only last 4 characters", () => {
    expect(maskApiKey("9K2F")).toBe("••••••••9K2F");
    expect(maskApiKey(undefined)).toBe("");
  });
});
