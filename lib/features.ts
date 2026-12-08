// Single source of truth for which features are live.
// Set a flag to true and restart the dev server to bring a parked feature back.
// See PARKED_FEATURES.md for details.

export const FEATURES = {
  home: true,
  bookSummaries: true,
  auth: true,
  chatbot: true,
  intellect: false,
  aiResources: false,
  community: false,
  theLog: false,
} as const;

export const PARKED_ROUTES: Record<string, boolean> = {
  "/intellect": FEATURES.intellect,
  "/ai-resources": FEATURES.aiResources,
  "/community": FEATURES.community,
  "/the-log": FEATURES.theLog,
};

// Keyed by the `section` / nav `key` values used across the site.
export const SECTION_ENABLED: Record<string, boolean> = {
  "book-summaries": FEATURES.bookSummaries,
  intellect: FEATURES.intellect,
  "ai-resources": FEATURES.aiResources,
  community: FEATURES.community,
  "the-log": FEATURES.theLog,
};

export const PARKED_FALLBACK_HREF = "/book-summaries";

export function isSectionEnabled(section: string): boolean {
  return SECTION_ENABLED[section] ?? true;
}

export function isParkedPath(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  return Object.entries(PARKED_ROUTES).some(
    ([route, enabled]) => !enabled && (path === route || path.startsWith(`${route}/`))
  );
}

export function resolveHref(href: string): string {
  return isParkedPath(href) ? PARKED_FALLBACK_HREF : href;
}
