// ── Book summary catalogue ───────────────────────────────────────────────────
// Single source of truth for the static summaries shown across the site.

export interface FeaturedBook {
  title: string;
  author: string;
  tags: string;
  quote: string;
  cover: string;
  href: string;
  coverBg: string;
}

// ── Featured books data (fallback) ─────────────────────────────────────────────
export const FEATURED_BOOKS_STATIC: FeaturedBook[] = [
  {
    title: "Ikigai",
    author: "Héctor García & Francesc Miralles",
    tags: "Philosophy · Japan",
    quote: "The Japanese secret to a long and happy life — and what it actually demands of you.",
    cover: "/ikigai-cover.jpg",
    href: "/read?file=/ikigai-summary.html",
    coverBg: "#E2DAD0",
  },
  {
    title: "Zero to One",
    author: "Peter Thiel & Blake Masters",
    tags: "Entrepreneurship · Startups",
    quote: "Every great business is built on a secret the world hasn't found yet.",
    cover: "/zero to one.jpg",
    href: "/read?file=/zero-to-one-summary.html",
    coverBg: "#E0D8CE",
  },
  {
    title: "Dopamine Nation",
    author: "Dr. Anna Lembke",
    tags: "Neuroscience · Addiction",
    quote: "We are all, in some way, addicted. The question is whether we're willing to feel the pain.",
    cover: "/Dopamine Nation.jpg",
    href: "/read?file=/dopamine-nation-summary.html",
    coverBg: "#E2DAD0",
  },
  {
    title: "Can't Hurt Me",
    author: "David Goggins",
    tags: "Mindset · Resilience",
    quote: "Most people only use 40% of their potential. The question is what you're willing to do with the rest.",
    cover: "/Cant hurt Me.jpg",
    href: "/read?file=/cant-hurt-me-summary.html",
    coverBg: "#E0D8CE",
  },
  {
    title: "CRUSH IT!",
    author: "Gary Vaynerchuk",
    tags: "Entrepreneurship · Personal Brand",
    quote: "Your passion is the one unfair advantage no one else can replicate.",
    cover: "/crush it.jpg",
    href: "/read?file=/crush-it-summary.html",
    coverBg: "#E2DAD0",
  },
  {
    title: "Diary of a CEO",
    author: "Steven Bartlett",
    tags: "Business · Leadership",
    quote: "Your story is the most powerful thing you own. Build the brand before you build the empire.",
    cover: "/DIARY.jpg",
    href: "/read?file=/diary-of-a-ceo-guide.html",
    coverBg: "#D6CFC6",
  },
  {
    title: "Someday is Today",
    author: "Matthew Dicks",
    tags: "Productivity · Creativity",
    quote: "Someday is not a day of the week. The only thing between you and your creative work is time you haven't claimed.",
    cover: "/SOMEDAY.jpg",
    href: "/read?file=/someday-is-today-guide.html",
    coverBg: "#DDD7CF",
  },
  {
    title: "Men Are from Mars, Women Are from Venus",
    author: "John Gray",
    tags: "Relationships · Psychology",
    quote: "Understanding the fundamental differences between men and women is the first step to a fulfilling relationship.",
    cover: "/MEN.jpg",
    href: "/read?file=/mars-venus-guide.html",
    coverBg: "#D6CFC6",
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    tags: "Productivity · Focus",
    quote: "In an economy defined by distraction, the ability to focus without interruption is becoming both rare and enormously valuable.",
    cover: "/DeepWork.JPEG",
    href: "/read?file=/deep-work-guide.html",
    coverBg: "#DDD7CF",
  },
  {
    title: "The Psychology of Money",
    author: "Morgan Housel",
    tags: "Finance · Behaviour",
    quote: "Getting wealthy is about earning more. Staying wealthy is about behaviour — and that has nothing to do with intelligence.",
    cover: "/money.png",
    href: "/read?file=/psychology-of-money-guide.html",
    coverBg: "#D6CFC6",
  },
  {
    title: "The Subtle Art of Not Giving a F*ck",
    author: "Mark Manson",
    tags: "Self-Help · Philosophy",
    quote: "The desire for more positive experience is itself a negative experience. Embrace the struggle.",
    cover: "/art.jpg",
    href: "/read?file=/subtle-art-complete.html",
    coverBg: "#DDD7CF",
  },
  {
    title: "How to Sell Anything to Anybody",
    author: "Joe Girard",
    tags: "Sales · Business",
    quote: "Every single person you meet is a potential customer — if you treat them like a human being first.",
    cover: "/sell.jpg",
    href: "/read?file=/how-to-sell-anything-girard.html",
    coverBg: "#D6CFC6",
  },
  {
    title: "Thinking in Systems",
    author: "Donella H. Meadows",
    tags: "Systems · Strategy",
    quote: "You can't understand a system until you see it as a whole — not as a collection of parts.",
    cover: "/think.jpg",
    href: "/read?file=/systems.html",
    coverBg: "#E2DAD0",
  },
  {
    title: "Stillness is the Key",
    author: "Ryan Holiday",
    tags: "Stoicism · Mindfulness",
    quote: "In a world that never stops, the ability to be still is the ultimate competitive advantage.",
    cover: "/stillness.jpg",
    href: "/read?file=/Stillness.html",
    coverBg: "#E0D8CE",
  },
  {
    title: "The Quick and Easy Way to Effective Speaking",
    author: "Dale Carnegie",
    tags: "Communication · Public Speaking",
    quote: "Good public speakers are made, not born. The ability to speak with confidence is a learnable skill — and this book shows you exactly how.",
    cover: "/Book%201/9789388144353.webp",
    href: "/read?file=/Book%201/The-Quick-and-Easy-Way-to-Effective-Speaking-Summary.html",
    coverBg: "#E2DAD0",
  },
  {
    title: "How to Win Friends and Influence People",
    author: "Dale Carnegie",
    tags: "Relationships · Communication",
    quote: "The only way to influence people is to talk about what they want. Master that one principle, and every room you walk into becomes an opportunity.",
    cover: "/Book%202/1_OtxsMJ5huAFwANLR6lONyw.jpg",
    href: "/read?file=/Book%202/how-to-win-friends-summary.html",
    coverBg: "#D6CFC6",
  },
];

// ── Latest summary ───────────────────────────────────────────────────────────
// Change this each Sunday. A summary's slug is its HTML file name without
// ".html" (e.g. "/read?file=/ikigai-summary.html" -> "ikigai-summary") or, for
// "/book-summaries/<slug>" links, the last path segment.
export const LATEST_SUMMARY_SLUG = "how-to-win-friends-summary";

export function getSummarySlug(href: string): string {
  const file = href.includes("file=") ? href.split("file=")[1] : href.split(/[?#]/)[0];
  const last = decodeURIComponent(file).split("/").filter(Boolean).pop() ?? "";
  return last.replace(/\.html?$/i, "");
}

export function getLatestSummary(books: FeaturedBook[]): FeaturedBook | undefined {
  return books.find((b) => getSummarySlug(b.href) === LATEST_SUMMARY_SLUG) ?? books[books.length - 1];
}

export function getSummaryTags(book: FeaturedBook): string[] {
  return book.tags.split("·").map((t) => t.trim()).filter(Boolean);
}
