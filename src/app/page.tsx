import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "@/components/shared/brand-icons";
import { Accordion } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    title: "Connect accounts",
    description: "Link LinkedIn, Instagram, and Facebook so your content has a place to go.",
    icon: ShieldCheck,
  },
  {
    title: "Set your niche and schedule",
    description: "Define your niche, content pillars, voice, and the days you want to publish.",
    icon: CalendarClock,
  },
  {
    title: "Review and publish",
    description: "See what gets generated, track status, and step in only when you need to.",
    icon: CheckCircle2,
  },
];

const faqs = [
  {
    value: "cost",
    trigger: "How much does the API key cost?",
    children:
      "You use your own Google AI Studio (Gemini) API key. Google bills usage to your account, so costs depend on how much content you generate. Many creators start on free or low-cost usage tiers.",
  },
  {
    value: "posted",
    trigger: "What gets posted automatically?",
    children:
      "The app generates content based on your niche, pillars, and voice, then publishes according to your schedule and connected platforms. You can review activity, regenerate posts, and pause automation any time.",
  },
  {
    value: "disconnect",
    trigger: "How do I disconnect an account?",
    children:
      "You can disconnect any platform from onboarding or Settings. Disconnecting stops future posts to that platform, but it does not delete posts that were already published.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Sparkles className="size-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">Pulse</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Primary">
            <a href="#how-it-works" className="hover:text-foreground">How it works</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <Link href="/auth/login" className="hover:text-foreground">Log in</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/auth/login" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex" })}>
              Log in
            </Link>
            <Link href="/onboarding" className={buttonVariants()}>
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.16),_transparent_55%)]" />
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <WandSparkles className="size-3.5" aria-hidden="true" />
                Built for niche creators and brands
              </div>
              <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl">
                Automate social content for <span className="text-primary">your niche</span>.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Connect your accounts, set your voice, and use your own Gemini API key to generate and publish content on a schedule you control.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/onboarding" className={buttonVariants({ size: "lg" })}>
                  Get started <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href="#how-it-works" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  See how it works
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> Your own API key</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> You control the schedule</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> Pause anytime</span>
              </div>
            </div>

            <div className="relative">
              <Card className="border-primary/15 bg-card/80 shadow-2xl shadow-primary/5">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Next scheduled post</p>
                      <p className="mt-1 font-display text-2xl font-semibold">Tue, 5:00 PM IST</p>
                    </div>
                    <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">Active</span>
                  </div>
                  <div className="mt-6 space-y-3">
                    {["Niche: B2B SaaS", "Tone: Professional", "Platforms: LinkedIn, Instagram, Facebook"].map((item) => (
                      <div key={item} className="flex items-center gap-3 rounded-lg border bg-background/40 px-4 py-3 text-sm">
                        <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
                    <p className="text-xs uppercase tracking-wide text-primary">Generated draft</p>
                    <p className="mt-2 text-sm leading-6 text-foreground/90">
                      “Onboarding drop-off usually isn't a motivation problem — it's a clarity problem. Define one first-value moment, remove extra steps, and measure time-to-value weekly.”
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Three steps to a steady content rhythm.</h2>
            <p className="mt-4 text-muted-foreground">Set it up once, keep control, and let the routine work for you.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Card key={step.title} className="bg-card/60">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex size-11 items-center justify-center rounded-lg bg-primary/12 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <span className="text-sm text-muted-foreground">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-y bg-card/20">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <p className="text-center text-sm font-medium text-muted-foreground">Built for the platforms you already use</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {[
                { label: "LinkedIn", icon: LinkedInIcon },
                { label: "Instagram", icon: InstagramIcon },
                { label: "Facebook", icon: FacebookIcon },
              ].map(({ label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-2 rounded-full border bg-background/50 px-4 py-2 text-sm text-foreground/90">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-medium text-primary">FAQ</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Questions, answered plainly.</h2>
          </div>
          <div className="mt-10">
            <Accordion items={faqs} />
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Sparkles className="size-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-semibold">Pulse</span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
            <a href="#how-it-works" className="hover:text-foreground">How it works</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <Link href="/auth/login" className="hover:text-foreground">Log in</Link>
            <Link href="/onboarding" className="hover:text-foreground">Get started</Link>
          </nav>
          <p className="text-sm text-muted-foreground">© 2026 Pulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
