# Social Automation Web

A web app for setting up automated social media content for your niche. Connect LinkedIn, Instagram, and Facebook; define your niche, content pillars, voice, and posting schedule; bring your own Google AI Studio (Gemini) API key; and monitor what gets generated and published.

## Tech stack

- **Next.js (App Router)** + TypeScript
- **Tailwind CSS v4** + shadcn-style UI components
- **React Hook Form + Zod** for forms and validation
- **TanStack Query** for data fetching
- **lucide-react** icons
- **Vitest + React Testing Library** for tests
- Deployable from Git (Vercel-compatible)

## Setup

```bash
npm install
cp .env.example .env.local
```

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Test

```bash
npm run test
```

Watch mode:

```bash
npm run test:watch
```

## Build

```bash
npm run build
npm run start
```

## Folder structure

```text
src/
  app/                    # Next.js App Router routes
    (app)/                # Authenticated app shell routes
      dashboard/
      content/
      schedule/
      settings/
    auth/                 # Auth routes (placeholder)
      login/
      signup/
    onboarding/           # Multi-step onboarding wizard
    layout.tsx            # Root layout, fonts, providers
    page.tsx              # Landing page
    globals.css           # Theme tokens and global styles
  components/
    layout/               # AppShell and layout components
    shared/               # Reusable product components
    ui/                   # Base UI primitives
    providers.tsx         # TanStack Query + toast providers
  lib/
    api/                  # Typed mock API layer (swap for backend)
      index.ts
    mock-data.ts          # Realistic mock data
    types.ts              # Shared TypeScript types
    utils.ts              # Shared utilities
public/
  mock/                   # Mock preview images
```

## Connecting the backend

All UI data access goes through `src/lib/api/`. Replace the mock implementations with real requests without changing page/component contracts.

Functions to implement:

- `getProfile()`
- `getNiche()` / `saveNiche(input)`
- `getPillars()` / `savePillars(input)`
- `getVoice()` / `saveVoice(input)`
- `getConnections()`
- `connectPlatform(platform)`
- `disconnectPlatform(platform)`
- `getApiKey()` / `saveApiKey(key)` / `deleteApiKey()`
- `testApiKey(key)`
- `getSchedule()` / `saveSchedule(input)`
- `getAutomation()` / `setAutomationPaused(paused)`
- `getNotifications()` / `saveNotifications(input)`
- `getPosts()` / `getPost(id)`
- `regeneratePost(id)`
- `resolvePost(id)`
- `retryPost(id)`
- `getDashboardStats()`

### Status model

Post and platform statuses mirror the ledger model:

- `pending`
- `in_progress`
- `submitted`
- `succeeded`
- `unknown`
- `failed`

### Security notes

- Never render API keys or OAuth tokens in full.
- Do not persist secrets in `localStorage`.
- The API key UI only shows the last 4 characters after save.
- Disconnecting an account should stop future posts but not delete existing posts.

## Environment variables

See `.env.example`.

- `NEXT_PUBLIC_APP_NAME` - Public app name.
- `ZAPIER_MCP_TOKEN` - Server-side Zapier MCP token (backend integration).
- `CLOUDINARY_CLOUD_NAME` - Server-side Cloudinary cloud name.
- `CLOUDINARY_API_KEY` - Server-side Cloudinary API key.
- `CLOUDINARY_API_SECRET` - Server-side Cloudinary API secret.
