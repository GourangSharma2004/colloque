# Parked Features (Launch v1)

Launch v1 ships only: Home (VideoHero / MobileHero), Book Summaries, Login / sign-up, ColloqueBot, plus search and bookmarks limited to book summaries.

The features below are **parked**: hidden, but all code, data, components and HTML files are still in place and unchanged.

## Backup

- Git tag: `full-site-backup` (full site before the trim, commit "checkpoint: full site before launch v1 trim")
- Branch: `launch-v1` (the trimmed launch build)
- Push both: `git push origin full-site-backup && git push -u origin launch-v1`

## How parking works

`lib/features.ts` is the single source of truth. Each flag drives:

| Where | File | Behaviour when flag is `false` |
|---|---|---|
| Route blocking | `middleware.ts` | `/route` and `/route/*` redirect to `/` |
| Navbar links + search match badges | `components/Navbar.tsx` | Link hidden (desktop + mobile menu) |
| Bookmarks panel | `components/Navbar.tsx` | Bookmarks pointing at the route are hidden (not deleted from localStorage) |
| Global search | `lib/search-index.ts` | Results (and per-section counts) for the section are skipped |
| Home page CTAs | `components/VideoHero.tsx`, `components/MobileHero.tsx` | "Explore →" / "Enter the conversation →" go to `/book-summaries`; scene text is unchanged |

## Bring a feature back

1. In `lib/features.ts`, set the flag to `true` (e.g. `intellect: true`).
2. Restart the dev server (`npm run dev`) — middleware and the search index are read at startup.
3. Test: the page loads (no redirect), the navbar link appears, search returns its results, and the home page CTA links to it again.
4. Run `npx tsc --noEmit && npm run lint && npm run build` before deploying.

---

## Intellect — flag `intellect`

- **Route:** `/intellect`, `/intellect/[slug]`, plus static article routes (`/intellect/case-against-sugar`, `/intellect/why-english-is-weird`, `/intellect/problem-of-mindfulness`, `/intellect/end-of-work-crisis-of-meaning`, `/intellect/golden-quarter`, `/intellect/are-coders-worth-it`, `/intellect/the-power-thinker`, `/intellect/the-orgasm-cure`, `/intellect/poor-teeth`, `/intellect/the-presence-of-power`, `/intellect/time-is-an-object`, `/intellect/why-self-harm`)
- **Folder:** `app/intellect/`
- **Components:** `app/intellect/IntellectClient.tsx`, `app/intellect/[slug]/ArticleReader.tsx`, one `page.tsx` per article folder
- **Data files:** article HTML files in `public/` (e.g. `public/case_against_sugar.html`, `public/are-coders-worth-it.html`); Sanity content via `lib/sanity-fetch.ts`
- **Search index entries:** `IDEAS` array in `lib/search-index.ts`; entries with `"section": "intellect"` in `lib/generated-search-index.ts` (14)
- **Home page:** VideoHero / MobileHero scene "01 — PILLAR · Intellect" (`href: "/intellect"`)

## AI Resources — flag `aiResources`

- **Route:** `/ai-resources`
- **Folder:** `app/ai-resources/`
- **Components:** `app/ai-resources/AIResourcesClient.tsx`, `app/ai-resources/components/` (`TheStack`, `ToolFinder`, `LearningPath`, `WeeklyDispatch`, `SectionNav`, `LiteracyQuiz`, `PromptLibrary`, `LearningSequence`, `RoadmapTimeline`, `LiteracyAndPath`)
- **Data files:** `app/ai-resources/data.ts` (+ `data.ts.bak`, `data.ts.backup`); guide HTML files in `public/` (e.g. `public/claude-documentation.html`, `public/gemini.html`); `WEEK 1 DISPATCH/`, `Week 2 Dispatch/`, `Windsurf Stack/` folders in the repo root
- **Search index entries:** `AI_STACK` array in `lib/search-index.ts`; entries with `"section": "ai-resources"` in `lib/generated-search-index.ts` (9)
- **Home page:** scene "03 — PILLAR · AI Resources" (`href: "/ai-resources"`)

## Community — flag `community`

- **Route:** `/community`
- **Folder:** `app/community/`
- **Components:** `app/community/CommunityClient.tsx`, `app/community/components/` (`QuestionOfWeek`, `MeetingBoard`, `CommunityChat`, `NoticeBoard`, `SectionNav`)
- **Related code (kept, still used by auth):** `joinCommunity` / `isMember` in `lib/auth.ts`; `app/api/comments/`, `app/api/likes/`; Supabase tables in `supabase/`
- **Search index entries:** `COMMUNITY` array in `lib/search-index.ts`
- **Home page:** scene "04 — PILLAR · Community" with the "Enter the conversation →" CTA (`href: "/community"`)
- **Auth:** while parked, `/auth/verify` defaults to `/book-summaries` instead of `/community`. If you want users to land on Community after login again, change the fallback in `app/auth/verify/page.tsx` back to `"/community"`.

## The Log — flag `theLog`

- **Route:** `/the-log`, `/the-log/[slug]` (and the auth-protected `/the-log/[slug]/comment` rule in `middleware.ts`)
- **Folder:** `app/the-log/`
- **Components:** `app/the-log/TheLogClient.tsx`, `app/the-log/[slug]/LogReader.tsx`
- **Data files:** Sanity content via `lib/sanity-fetch.ts`; HTML files indexed as `the-log` in `public/`
- **Search index entries:** `THE_LOG` array in `lib/search-index.ts`; entries with `"section": "the-log"` in `lib/generated-search-index.ts` (2)
- **Navbar:** "The Log" link with the separator styling (`separator: true` in `NAV_LINKS`) returns automatically
- **Home page:** final scene "The Log" (`href: "/the-log"`)

## Not covered by the flags (still reachable)

- Raw HTML files in `public/` belonging to parked features (e.g. `/claude-documentation.html`) are static files and can still be opened by direct URL.
- `next-sitemap.config.js` still lists `/intellect`, `/ai-resources`, `/community`, `/the-log` in `additionalPaths`.
