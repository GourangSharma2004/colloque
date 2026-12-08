# Colloque

> **Read well. Think sharp. Speak with weight.**

Colloque is a digital intellectual hub for people who want to *carry* ideas rather than consume them. It brings together long-form essays, condensed book summaries, a structured AI-literacy curriculum, a weekly reading log, and a small community of readers — all wrapped in a calm, typography-first reading environment with an AI reading assistant built in.

Live site: [https://colloque.in](https://colloque.in)

---

## Table of Contents

1. [Why Colloque Exists](#why-colloque-exists)
2. [Project Objectives](#project-objectives)
3. [What Colloque Delivers to the Reader](#what-colloque-delivers-to-the-reader)
4. [Feature Tour](#feature-tour)
5. [Tech Stack](#tech-stack)
6. [Architecture Overview](#architecture-overview)
7. [Project Structure](#project-structure)
8. [Getting Started](#getting-started)
9. [Environment Variables](#environment-variables)
10. [Backing Services Setup](#backing-services-setup)
11. [Scripts](#scripts)
12. [Content Management](#content-management)
13. [Design System](#design-system)
14. [Deployment](#deployment)
15. [Further Documentation](#further-documentation)

---

## Why Colloque Exists

Most of the internet is optimised for consumption: short, fast, forgettable. Colloque is built on the opposite premise — that content worth reading should demand attention and reward it. The platform positions itself against the tide of disposable content by curating material that builds analytical frameworks, and by designing every interaction (typography, pacing, animation, even the colour palette) to support sustained focus rather than engagement metrics.

Three convictions drive the project:

- **Deep reading** — content that requires and rewards sustained attention.
- **Critical thinking** — resources that build mental models, not just facts.
- **Meaningful discourse** — a community that prioritises substance over volume.

## Project Objectives

| # | Objective | How Colloque meets it |
|---|-----------|-----------------------|
| 1 | Give readers a single, distraction-free home for serious reading | Full-screen, chrome-free readers for essays and book summaries; a muted cream/charcoal palette; serif headings and clean body type |
| 2 | Make dense ideas accessible without diluting them | Curated book summaries and essays organised by domain, plus an in-page AI assistant that defines terms and summarises passages in plain English |
| 3 | Build genuine AI literacy, not just tool familiarity | A multi-phase AI learning roadmap, a weekly AI dispatch, a tool/model finder, a prompt library, and a literacy quiz with explanations |
| 4 | Turn reading into a habit that compounds | Bookmarks with "last read" tracking, a weekly Log of reading and reconsideration, and global full-text search across every piece of content |
| 5 | Create space for thoughtful conversation | A members-only community with a notice board, question of the week, meeting board, and realtime chat, gated behind authentication |
| 6 | Stay editorially agile | Content lives in a headless CMS (Sanity) so new essays, summaries, dispatches, and log entries can be published without a code deploy |

## What Colloque Delivers to the Reader

- **Curated depth** — a dozen-plus long-form essays across metabolic biology, linguistics, philosophy, political theory, labour economics and psychology, and a growing shelf of book summaries (Ikigai, Zero to One, Dopamine Nation, Can't Hurt Me, Deep Work, and more).
- **An AI education path** — a roadmap from first principles to the frontier, broken into phases with goals, curricula and linked resource stacks; weekly dispatches on what matters in AI; a model/tool recommendation guide and a downloadable cheat sheet.
- **Reading support** — *ColloqueBot*, a floating assistant on every page with two modes: **Define** (explain a word or concept simply) and **Summarize** (compress a pasted passage to its core idea).
- **Continuity** — bookmark any essay or summary and the navbar surfaces the most recently read item with a "last read X ago" stamp; search any phrase and jump straight to the matching heading.
- **A record of thinking** — *The Log*, a weekly journal of what was read, questioned and reconsidered, with likes and comments for members.
- **Company** — a community area for members to read notices, answer the question of the week, see upcoming meetings, and talk in channels.

## Feature Tour

### Home (`/`)
Scroll-driven hero (a 192-frame canvas sequence synced to scroll with GSAP ScrollTrigger on desktop; a lighter mobile hero) introducing the four pillars of the site.

### Intellect (`/intellect`)
Grid of essays with domain and origin attribution, client-side search, and a full-screen reader for each piece. Content is served from Sanity when configured, with legacy HTML essays in `public/` as a fallback.

### Book Summaries (`/book-summaries`)
Searchable shelf of featured books with cover art, author, tags and a signature quote. Each book opens in an immersive reader with a bookmark button.

### AI Resources (`/ai-resources`)
The largest section, with a sticky section nav:
- **Weekly Dispatch** — curated weekly AI briefings.
- **The Stack / Tool Finder** — AI models and tools with use cases, pricing tier and documentation links.
- **Literacy Quiz** — 10 randomised questions with explanations and tiered feedback.
- **Learning Path** — a phased roadmap timeline and interactive learning sequence.
- **Prompt Library** — reusable prompts organised by task.

### Community (`/community`)
Join-to-participate area with a Notice Board, Question of the Week (with replies, likes and comments), Meeting Board and realtime channel chat. Backed by Supabase (realtime subscriptions) with a `localStorage` fallback when Supabase isn't configured.

### The Log (`/the-log`)
Weekly entries authored in Sanity (Portable Text), rendered with ISR (`revalidate = 60`). Members can like and comment; comment routes are protected by middleware.

### Global
- **Navbar** — navigation, global search with per-section match counts, bookmark panel, and a login modal (Google OAuth, email/password, magic link).
- **ColloqueBot** — AI reading assistant on every page (`/api/chat`, powered by Groq).
- **Waitlist** — email capture stored in Supabase.
- **SEO** — Open Graph image generation (`/api/og`), sitemap, robots.
- **Observability** — Sentry on client, server and edge runtimes.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 14](https://nextjs.org) (App Router), React 18, TypeScript 5 (strict) |
| Styling | Tailwind CSS 3.4 for tokens/globals; **inline style objects** for component styling (project convention) |
| Animation | GSAP 3 + `@gsap/react` (scroll-driven hero, staggers), Framer Motion 12 (UI transitions) |
| Icons | Lucide React |
| CMS | [Sanity v3](https://www.sanity.io) via `next-sanity`, embedded Studio at `/studio`, Portable Text rendering |
| Auth & Database | [Supabase](https://supabase.com) — Auth (Google OAuth, email/password, magic link/PKCE), Postgres with RLS, Realtime |
| AI | [Groq](https://groq.com) OpenAI-compatible chat completions (`openai/gpt-oss-120b`) |
| Monitoring | Sentry (`@sentry/nextjs`) |
| SEO | `next-sitemap`, `@vercel/og`, `app/robots.ts` |
| Tooling | ESLint (`next/core-web-vitals`), `tsx` for build-time scripts, Cheerio for HTML indexing |
| Hosting | Vercel (with a daily cron hitting `/api/keep-alive`) |

## Architecture Overview

```
                ┌───────────────────────────────────────────────┐
                │                 Next.js 14 (Vercel)           │
                │                                               │
  Browser ◄────►│  App Router pages ── Server Components (RSC)  │
                │        │                 │                    │
                │        │                 ├── Sanity client ───┼──► Sanity (content)
                │        │                 │   (ISR, 60s)       │
                │        ▼                 │                    │
                │  Client components       │                    │
                │   • Navbar / search      │                    │
                │   • ColloqueBot ─────────┼─► /api/chat ───────┼──► Groq API
                │   • Community widgets ───┼─► Supabase JS ─────┼──► Supabase
                │   • Bookmarks (localStorage)                  │    (Auth, Postgres,
                │                                               │     Realtime)
                │  middleware.ts ── refreshes Supabase session, │
                │                   guards /the-log/*/comment   │
                │                                               │
                │  Route handlers: /api/comments, /api/likes,   │
                │  /api/waitlist, /api/og, /api/keep-alive,     │
                │  /auth/callback, /auth/signout                │
                └───────────────────────────────────────────────┘
```

Key design decisions:

- **Server components by default, client components for interactivity.** Pages are thin server wrappers (`page.tsx`) that render a `*Client.tsx` component.
- **Graceful degradation.** Every external dependency has a fallback: Sanity → static data in `app/ai-resources/data.ts` and `lib/search-index.ts`; Supabase → `localStorage` (mock auth, membership, chat); missing `GROQ_API_KEY` → clear API error.
- **Build-time search index.** `scripts/index-html-content.ts` walks `public/**/*.html`, extracts titles, headings and body text with Cheerio, and writes `lib/generated-search-index.ts`, which the navbar search merges with the hand-curated index.
- **Legacy content via iframe.** Early essays and summaries are standalone HTML files in `public/`, rendered full-screen inside `/read?file=…` or dedicated slug pages, with a bookmark overlay.

## Project Structure

```
colloque/
├── app/
│   ├── page.tsx                  # Home
│   ├── layout.tsx                # Root layout: fonts, metadata, ColloqueBot
│   ├── intellect/                # Essays (listing, [slug] reader, legacy slug pages)
│   ├── book-summaries/           # Book summaries (listing, [slug] reader, legacy pages)
│   ├── ai-resources/             # AI hub: data.ts + section components
│   ├── community/                # Notice board, QoW, meetings, chat
│   ├── the-log/                  # Weekly log (Sanity-driven, ISR)
│   ├── read/                     # Generic iframe reader (?file=)
│   ├── studio/[[...tool]]/       # Embedded Sanity Studio
│   ├── auth/                     # OAuth/magic-link callback, verify, signout
│   ├── api/                      # chat, comments, likes, waitlist, og, keep-alive
│   ├── privacy/ · terms/         # Legal pages
│   ├── error.tsx · not-found.tsx
│   ├── robots.ts
│   └── globals.css
├── components/                   # Navbar, HomeHero, VideoHero, MobileHero,
│                                 # ColloqueBot, DocumentationBookmarkButton,
│                                 # SearchHighlight, WaitlistForm
├── lib/
│   ├── auth.ts                   # useUser() hook (Supabase + mock fallback)
│   ├── supabase/                 # Browser & server Supabase clients
│   ├── sanity-fetch.ts           # Typed Sanity fetchers
│   ├── search-index.ts           # Curated search index + search()
│   ├── generated-search-index.ts # Auto-generated (do not edit by hand)
│   ├── useDocumentationBookmark.ts
│   └── useIsMobile.ts
├── sanity/
│   ├── schemas/                  # article, bookSummary, logEntry, aiDispatch, aiModel,
│   │                             # aiTool, taskRule, quizQuestion, aiPrompt,
│   │                             # learningLevel, stackItem
│   ├── lib/                      # client, image builder, GROQ queries
│   └── env.ts
├── supabase/schema.sql           # Core tables + RLS policies
├── scripts/index-html-content.ts # Builds the HTML search index
├── public/                       # Frames, covers, legacy HTML content, PDFs
├── middleware.ts                 # Session refresh + protected routes
├── sanity.config.ts
├── next.config.mjs               # Sentry wrapper, Sanity image domain
├── next-sitemap.config.js
├── vercel.json                   # Daily keep-alive cron
└── sentry.*.config.ts
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm (the repo uses `legacy-peer-deps=true` via `.npmrc`)

### Install & run

```bash
git clone https://github.com/GourangSharma2004/colloque.git
cd colloque
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> `npm run dev` and `npm run build` first run `scripts/index-html-content.ts` to regenerate the search index from `public/**/*.html`, then start Next.js.

### Running without backing services

The app boots with no environment variables at all: content falls back to static data, auth falls back to a mock user, and community features persist to `localStorage`. Only ColloqueBot requires a real key (`GROQ_API_KEY`).

To use the mock user in the browser console:

```js
localStorage.setItem("colloque_mock_user", JSON.stringify({
  id: "mock-123", email: "visitor@example.com", user_metadata: { full_name: "Visitor" }
}));
```

## Environment Variables

| Variable | Required for | Notes |
|----------|--------------|-------|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | CMS content, `/studio` | Sanity project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | CMS | Usually `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | CMS | e.g. `2024-01-01` |
| `SANITY_API_TOKEN` | Studio writes / drafts | Server-side only |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth, community, log, waitlist | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth, community, log, waitlist | |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side privileged operations | Never expose to the client |
| `GROQ_API_KEY` | ColloqueBot (`/api/chat`) | |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Source-map upload at build | Optional; Sentry runs without them |

See `.env.example` for a template. `.env*.local` files are git-ignored.

## Backing Services Setup

### Supabase

1. Create a project and copy the URL and anon key into `.env.local`.
2. Run `supabase/schema.sql` in the SQL Editor. It creates `users`, `comments`, `likes`, `waitlist`, indexes, and row-level-security policies.
3. The community widgets additionally read/write `notices`, `meetings`, `question_of_week`, `qow_replies`, `qow_likes`, `qow_comments`, and `chat_messages`. These are not yet in `schema.sql`; create them (with RLS) before enabling the community in production, and enable Realtime on `chat_messages`.
4. In **Authentication → Providers**, enable Email and Google. Add `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback`) to the redirect allow-list. The callback handles both `code` (PKCE) and `token_hash` (magic link) flows.

### Sanity

1. Create a Sanity project and set the three `NEXT_PUBLIC_SANITY_*` variables.
2. Start the app and open `/studio` — the schemas in `sanity/schemas/` are registered automatically.
3. Add `localhost:3000` and your production domain to the project's CORS origins.

### Groq

Create an API key at console.groq.com and set `GROQ_API_KEY`. The chat route uses the `openai/gpt-oss-120b` model with a 500-token cap.

## Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Regenerate search index, then `next dev` |
| `npm run build` | Regenerate search index, then `next build` |
| `npm run postbuild` | Generate `public/sitemap.xml` via `next-sitemap` (runs automatically after build) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run index:content` | Regenerate `lib/generated-search-index.ts` only |

## Content Management

Colloque supports two content sources side by side:

1. **Sanity (preferred).** Eleven document types cover every section: `article`, `bookSummary`, `logEntry`, `aiDispatch`, `aiModel`, `aiTool`, `taskRule`, `quizQuestion`, `aiPrompt`, `learningLevel`, `stackItem`. Pages fetch via typed helpers in `lib/sanity-fetch.ts` and revalidate every 60 seconds.
2. **Static / legacy.** `app/ai-resources/data.ts` holds the original AI-resources content; standalone HTML essays and summaries live in `public/` and are indexed for search at build time.

To add a new bookmarkable reader page, use `DocumentationBookmarkButton` or the `useDocumentationBookmark` hook — see `BOOKMARK_FEATURE.md`.

## Design System

- **Palette:** cream `#F5EFE6` (background), charcoal `#2C2C2C` (text), gold `#C9A84C` (accent/active), dark `#1C1914`; extended accents amber, walnut, taupe, blue, coral, emerald, purple, teal (see `tailwind.config.ts`).
- **Type:** Cormorant Garamond for headings (300–700, italic for emphasis), DM Sans for body (300–500), Gloria Hallelujah for rare handwritten accents. Fluid sizing with `clamp()`.
- **Styling convention:** components use inline `React.CSSProperties` objects with design tokens declared as constants; Tailwind is reserved for global tokens and utilities. Interactive states are handled with mouse-event handlers. Scrollbars are hidden globally.
- **Motion:** GSAP for scroll-driven and staggered reveals; Framer Motion for panel/button transitions. Animation is used to guide attention, not decorate.

## Deployment

The site deploys to **Vercel** from the `main` branch.

- Set every variable from [Environment Variables](#environment-variables) in the Vercel project.
- `vercel.json` schedules a daily cron (`0 0 * * *`) to `/api/keep-alive`, which pings Supabase's health endpoint so a free-tier project is not paused.
- `next.config.mjs` wraps the config in `withSentryConfig`; source maps are uploaded when the Sentry variables are present.
- `postbuild` writes the sitemap for `https://colloque.in`, excluding `/studio`, `/api` and `/auth`.

## Further Documentation

- `COMPREHENSIVE_DOCUMENTATION.md` — in-depth technical reference (architecture, every component, auth flows, search, animation system).
- `BOOKMARK_FEATURE.md` — how the bookmark system works and how to add it to new pages.
- `roadmap.md` — the full AI Learning Path curriculum that powers the Learning Path section.
- `.windsurfrules` — coding conventions and project rules for AI-assisted editing.

---

Built and maintained by [Gourang Sharma](https://github.com/GourangSharma2004).
