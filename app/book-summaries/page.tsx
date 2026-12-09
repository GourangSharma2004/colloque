// TEMPLATE: Clone this file for other pillar pages

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SearchHighlight from "@/components/SearchHighlight";
import { motion } from "framer-motion";
import { getBookSummaries } from "@/lib/sanity-fetch";

import { urlFor } from "@/sanity/lib/image";
import { isSanityConfigured } from "@/sanity/env";
import BookSummariesClient from "./BookSummariesClient";
import { FEATURED_BOOKS_STATIC } from "./data";

export const metadata: Metadata = {
  title: "Book Summaries",
  description: "Deep-read summaries of books worth your time — philosophy, science, business, and the examined life.",
  openGraph: {
    title: "Book Summaries | Colloque",
    description: "Deep-read summaries of books worth your time.",
    url: "https://colloque.in/book-summaries",
    images: [{ url: "/api/og?title=Book+Summaries", width: 1200, height: 630 }],
  },
};

export const revalidate = 60;

// ── Library placeholder data ──────────────────────────────────────────────────
const LIBRARY_BOOKS = [
  {
    genre: "Psychology",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    readTime: "30 min",
    hook: "Two systems. One makes you human. The other makes you wrong.",
  },
  {
    genre: "History",
    title: "The Lessons of History",
    author: "Will & Ariel Durant",
    readTime: "20 min",
    hook: "Everything civilisation has learned, compressed into an argument.",
  },
  {
    genre: "Philosophy",
    title: "Antifragile",
    author: "Nassim Taleb",
    readTime: "28 min",
    hook: "Some things don't just survive chaos. They need it.",
  },
  {
    genre: "Productivity",
    title: "Deep Work",
    author: "Cal Newport",
    readTime: "22 min",
    hook: "The ability to focus is becoming rare and valuable at the same time.",
  },
  {
    genre: "Memoir",
    title: "Shoe Dog",
    author: "Phil Knight",
    readTime: "32 min",
    hook: "The obsessive, risk-everything origin story of the shoe that changed sport forever.",
  },
  {
    genre: "Creativity",
    title: "Big Magic",
    author: "Elizabeth Gilbert",
    readTime: "18 min",
    hook: "Creative living beyond fear — ideas are alive, and they're looking for a worthy partner.",
  },
  {
    genre: "Relationships",
    title: "Mating in Captivity",
    author: "Esther Perel",
    readTime: "24 min",
    hook: "Desire and domesticity are opposites. Can you sustain both in the same relationship?",
  },
  {
    genre: "Philosophy",
    title: "The Courage to Be Disliked",
    author: "Ichiro Kishimi & Fumitake Koga",
    readTime: "26 min",
    hook: "Adler's radical idea: all your problems are interpersonal, and freedom comes from accepting that.",
  },
  {
    genre: "Stoicism",
    title: "Meditations",
    author: "Marcus Aurelius",
    readTime: "20 min",
    hook: "Private notes from the most powerful man in the world — written only for himself.",
  },
];

// ── Shared tokens ─────────────────────────────────────────────────────────────
const sp = "px-6 md:px-16 lg:px-24";

const labelStyle: React.CSSProperties = {
  fontFamily: "var(--font-dm-sans), sans-serif",
  fontSize: "11px",
  fontWeight: 500,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  color: "#9A8E7E",
};

// ─────────────────────────────────────────────────────────────────────────────

export default async function BookSummariesPage({
  searchParams,
}: {
  searchParams: { q?: string; section?: string };
}) {
  const query = searchParams.q?.toLowerCase().trim() ?? "";
  const targetId = searchParams.section ?? "";

  // Fetch from Sanity or use static fallback
  let featuredBooks = FEATURED_BOOKS_STATIC;
  if (isSanityConfigured) {
    const sanityBooks = await getBookSummaries();
    if (sanityBooks.length >= FEATURED_BOOKS_STATIC.length) {
      featuredBooks = sanityBooks.map((book) => ({
        title: book.title,
        author: book.author,
        tags: book.categories?.join(" · ") ?? "",
        quote: book.excerpt ?? "",
        cover: book.coverImage ? urlFor(book.coverImage).width(600).url() : "",
        href: `/book-summaries/${book.slug.current}`,
        coverBg: "#E2DAD0",
      }));
    }
  }

  return (
    <BookSummariesClient
      featuredBooks={featuredBooks}
      libraryBooks={LIBRARY_BOOKS}
      query={query}
      targetId={targetId}
    />
  );
}
