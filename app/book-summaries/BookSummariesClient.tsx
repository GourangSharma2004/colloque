"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import BookCard, { FeaturedSummary } from "@/components/library/BookCard";
import { COLORS, SANS, SERIF, glass } from "@/components/library/tokens";
import { search } from "@/lib/search-index";
import { DESKTOP_FRAMES, MOBILE_FRAMES } from "@/lib/frames.generated";
import { getLatestSummary, getSummarySlug, getSummaryTags, type FeaturedBook } from "./data";

// ── Types ─────────────────────────────────────────────────────────────────────

export type { FeaturedBook };

export interface LibraryBook {
  genre: string;
  title: string;
  author: string;
  readTime: string;
  hook: string;
}

interface BookSummariesClientProps {
  featuredBooks: FeaturedBook[];
  libraryBooks: LibraryBook[];
  query: string;
  targetId: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const ALL = "All";

function stillUrl(set: typeof DESKTOP_FRAMES | typeof MOBILE_FRAMES): string {
  const index = Math.round(0.55 * (set.counts[3] - 1)) + 1;
  return `${set.basePath}/scene-4/${String(index).padStart(4, "0")}.webp`;
}

function LibraryBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(stillUrl(DESKTOP_FRAMES));

  useEffect(() => {
    const mobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    if (mobile) setSrc(stillUrl(MOBILE_FRAMES));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (mobile || reduced || !el) return;

    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const step = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) scale(1.06)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * -20;
      ty = (e.clientY / window.innerHeight - 0.5) * -14;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={ref}
        aria-hidden
        style={{
          position: "fixed",
          inset: "-2%",
          zIndex: 0,
          backgroundImage: `url("${src}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: "scale(1.06)",
          willChange: "transform",
        }}
      />
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          background:
            "linear-gradient(180deg, rgba(20,17,13,0.82) 0%, rgba(20,17,13,0.7) 30%, rgba(20,17,13,0.88) 70%, rgba(20,17,13,0.96) 100%)",
        }}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function BookSummariesClient({ featuredBooks, query, targetId }: BookSummariesClientProps) {
  const prefersReduced = useReducedMotion();
  const [q, setQ] = useState(query);
  const [tag, setTag] = useState(ALL);

  const latest = getLatestSummary(featuredBooks);

  const tags = useMemo(() => {
    const seen: string[] = [];
    featuredBooks.forEach((b) => getSummaryTags(b).forEach((t) => { if (!seen.includes(t)) seen.push(t); }));
    return [ALL, ...seen];
  }, [featuredBooks]);

  const indexKeys = useMemo(() => {
    if (!q.trim()) return null;
    const keys = new Set<string>();
    search(q)
      .filter((r) => r.section === "book-summaries")
      .forEach((r) => {
        keys.add(getSummarySlug(r.href).toLowerCase());
        keys.add(r.title.toLowerCase());
      });
    return keys;
  }, [q]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return featuredBooks.filter((b) => {
      if (tag !== ALL && !getSummaryTags(b).includes(tag)) return false;
      if (!needle) return true;
      const local = [b.title, b.author, b.tags, b.quote].join(" ").toLowerCase();
      return (
        local.includes(needle) ||
        !!indexKeys?.has(getSummarySlug(b.href).toLowerCase()) ||
        !!indexKeys?.has(b.title.toLowerCase())
      );
    });
  }, [featuredBooks, q, tag, indexKeys]);

  const filtering = q.trim() !== "" || tag !== ALL;

  useEffect(() => {
    if (!targetId) return;
    document.getElementById(targetId)?.scrollIntoView({ block: "start" });
  }, [targetId]);

  const chip = (selected: boolean): React.CSSProperties => ({
    flexShrink: 0,
    padding: "0.45rem 0.9rem",
    minHeight: "34px",
    borderRadius: "999px",
    border: `1px solid ${selected ? COLORS.gold : "rgba(201,168,76,0.3)"}`,
    background: selected ? COLORS.gold : "rgba(20,17,13,0.45)",
    color: selected ? COLORS.dark : COLORS.cream,
    fontFamily: SANS,
    fontSize: "12.5px",
    fontWeight: selected ? 500 : 400,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return (
    <div style={{ position: "relative", minHeight: "100vh", background: COLORS.dark, color: COLORS.cream }}>
      <LibraryBackdrop />
      <Navbar active="book-summaries" />

      <main style={{ position: "relative", zIndex: 1, padding: "72px clamp(1rem, 4vw, 3rem) 3rem", maxWidth: "1280px", margin: "0 auto" }}>
        {/* ── Sticky glass header ── */}
        <header
          style={{
            ...glass,
            position: "sticky",
            top: "64px",
            zIndex: 20,
            padding: "clamp(0.9rem, 2vw, 1.25rem) clamp(1rem, 2.4vw, 1.6rem)",
            boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.5rem", justifyContent: "space-between" }}>
            <div>
              <h1 style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(30px, 4vw, 46px)", lineHeight: 1, color: COLORS.cream, margin: 0 }}>
                The Library
              </h1>
              <p style={{ fontFamily: SANS, fontSize: "13px", color: COLORS.gold, margin: "0.4rem 0 0", letterSpacing: "0.04em" }}>
                Each summary takes about 1 hour to read.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flex: "1 1 280px", justifyContent: "flex-end" }}>
              <div style={{ position: "relative", flex: "1 1 auto", maxWidth: "360px" }}>
                <Search size={15} strokeWidth={1.6} aria-hidden style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: COLORS.faint, pointerEvents: "none" }} />
                <input
                  type="search"
                  className="lib-focus lib-input"
                  aria-label="Search summaries"
                  placeholder="Search titles, authors, ideas…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    minHeight: "42px",
                    padding: "0.6rem 0.9rem 0.6rem 2.3rem",
                    borderRadius: "999px",
                    border: "1px solid rgba(201,168,76,0.3)",
                    background: "rgba(245,239,230,0.07)",
                    color: COLORS.cream,
                    fontFamily: SANS,
                    fontSize: "14px",
                    outline: "none",
                    caretColor: COLORS.gold,
                  }}
                />
              </div>
              <p aria-live="polite" style={{ fontFamily: SANS, fontSize: "13px", color: COLORS.muted, margin: 0, whiteSpace: "nowrap" }}>
                {filtered.length} {filtered.length === 1 ? "summary" : "summaries"}
              </p>
            </div>
          </div>
          <div className="lib-row" role="group" aria-label="Filter by topic" style={{ display: "flex", gap: "0.5rem", overflowX: "auto", marginTop: "0.85rem", paddingBottom: "2px", scrollbarWidth: "none" }}>
            {tags.map((t) => (
              <button key={t} type="button" className="lib-focus" aria-pressed={tag === t} onClick={() => setTag(t)} style={chip(tag === t)}>
                {t}
              </button>
            ))}
          </div>
        </header>

        {/* ── Latest ── */}
        {!filtering && latest && (
          <section aria-label="Latest summary" style={{ marginTop: "clamp(1.5rem, 4vw, 2.5rem)" }}>
            <FeaturedSummary book={latest} label="Latest" headingLevel="h2" />
          </section>
        )}

        {/* ── Grid ── */}
        <section aria-label="All summaries" style={{ marginTop: "clamp(1.75rem, 4vw, 3rem)" }}>
          {filtered.length === 0 ? (
            <div style={{ ...glass, padding: "3rem 1.5rem", textAlign: "center" }}>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "26px", color: COLORS.cream, margin: 0 }}>No summaries match.</p>
              <button
                type="button"
                className="lib-focus"
                onClick={() => { setQ(""); setTag(ALL); }}
                style={{ marginTop: "1rem", background: "none", border: "none", cursor: "pointer", fontFamily: SANS, fontSize: "13px", color: COLORS.gold, textDecoration: "underline", textUnderlineOffset: "3px" }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(44%, 180px), 1fr))",
                gap: "clamp(1.5rem, 3vw, 2.25rem) clamp(1rem, 2.4vw, 1.75rem)",
              }}
            >
              {filtered.map((book, i) => (
                <motion.div
                  key={book.href}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: prefersReduced ? 0.2 : 0.55, delay: prefersReduced ? 0 : (i % 6) * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <BookCard book={book} />
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <footer style={{ marginTop: "4rem", display: "flex", justifyContent: "center", gap: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: "18px", color: COLORS.gold }}>Colloque</span>
          <Link href="/privacy" className="lib-focus" style={{ fontFamily: SANS, fontSize: "12px", color: COLORS.muted, textDecoration: "none" }}>Privacy</Link>
          <Link href="/terms" className="lib-focus" style={{ fontFamily: SANS, fontSize: "12px", color: COLORS.muted, textDecoration: "none" }}>Terms</Link>
        </footer>
      </main>
    </div>
  );
}
