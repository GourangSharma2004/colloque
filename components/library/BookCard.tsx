"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useDocumentationBookmark } from "@/lib/useDocumentationBookmark";
import { getSummarySlug, type FeaturedBook } from "@/app/book-summaries/data";
import { COLORS, SANS, SERIF, READ_TIME, goldButton } from "./tokens";

// ── Types ────────────────────────────────────────────────────────────────────

interface BookCardProps {
  book: FeaturedBook;
  width?: string;
  showBookmark?: boolean;
}

interface FeaturedSummaryProps {
  book: FeaturedBook;
  label?: string;
  compact?: boolean;
  headingLevel?: "h2" | "h3";
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function useCanHover(): boolean {
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);
  return canHover;
}

export function SummaryBookmark({ book, size = 34 }: { book: FeaturedBook; size?: number }) {
  const { isBookmarked, handleBookmarkToggle } = useDocumentationBookmark({
    bookmarkId: `doc-${getSummarySlug(book.href)}`,
    docTitle: `${book.title} Summary`,
    docHref: book.href,
  });
  return (
    <button
      type="button"
      className="lib-focus"
      onClick={handleBookmarkToggle}
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? `Remove ${book.title} bookmark` : `Bookmark ${book.title}`}
      title={isBookmarked ? "Remove bookmark" : "Bookmark this summary"}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(20,17,13,0.72)",
        border: "1px solid rgba(201,168,76,0.4)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        cursor: "pointer",
        padding: 0,
      }}
    >
      <Bookmark
        size={Math.round(size * 0.47)}
        strokeWidth={1.6}
        fill={isBookmarked ? COLORS.gold : "none"}
        color={isBookmarked ? COLORS.gold : COLORS.cream}
      />
    </button>
  );
}

export function Cover({ book, lifted }: { book: FeaturedBook; lifted?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // The image may finish loading before hydration attaches onLoad.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "2 / 3",
        width: "100%",
        background: book.coverBg,
        borderRadius: "10px",
        overflow: "hidden",
        border: "1px solid rgba(201,168,76,0.4)",
        boxShadow: lifted
          ? "0 22px 44px rgba(0,0,0,0.5), 0 0 0 1px rgba(201,168,76,0.6), 0 0 30px rgba(201,168,76,0.3)"
          : "0 12px 28px rgba(0,0,0,0.42)",
        transition: "box-shadow 0.3s ease",
      }}
    >
      {!loaded && <div className="lib-skeleton" style={{ position: "absolute", inset: 0 }} />}
      {book.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={book.cover}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.4s ease",
          }}
        />
      )}
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "8px",
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(255,255,255,0.16) 55%, rgba(0,0,0,0.22) 100%)",
        }}
      />
    </div>
  );
}

// ── Book card ────────────────────────────────────────────────────────────────

export default function BookCard({ book, width, showBookmark = true }: BookCardProps) {
  const canHover = useCanHover();
  const [hover, setHover] = useState(false);
  const lifted = canHover && hover;

  return (
    <article
      style={{ position: "relative", width: width ?? "100%", flexShrink: 0 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link
        href={book.href}
        className="lib-focus"
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        style={{
          display: "block",
          textDecoration: "none",
          color: "inherit",
          borderRadius: "12px",
          transform: lifted ? "translateY(-6px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.2, 0.7, 0.2, 1)",
        }}
      >
        <div style={{ position: "relative" }}>
          <Cover book={book} lifted={lifted} />
          {canHover && (
            <div
              aria-hidden
              style={{
                position: "absolute",
                left: "1px",
                right: "1px",
                bottom: "1px",
                padding: "2.5rem 0.85rem 0.85rem 1.1rem",
                borderRadius: "0 0 10px 10px",
                background:
                  "linear-gradient(to top, rgba(20,17,13,0.97) 0%, rgba(20,17,13,0.86) 62%, rgba(20,17,13,0) 100%)",
                opacity: hover ? 1 : 0,
                transform: hover ? "translateY(0)" : "translateY(8px)",
                transition: "opacity 0.3s ease, transform 0.3s ease",
                pointerEvents: "none",
              }}
            >
              <p
                style={{
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: "15px",
                  lineHeight: 1.35,
                  color: COLORS.cream,
                  margin: 0,
                }}
              >
                &ldquo;{book.quote}&rdquo;
              </p>
            </div>
          )}
        </div>
        <h3
          style={{
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: "19px",
            lineHeight: 1.15,
            color: COLORS.cream,
            margin: "0.85rem 0 0.25rem",
          }}
        >
          {book.title}
        </h3>
        <p style={{ fontFamily: SANS, fontSize: "13px", color: COLORS.muted, margin: 0, lineHeight: 1.4 }}>
          {book.author}
        </p>
        <p
          style={{
            fontFamily: SANS,
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.gold,
            margin: "0.4rem 0 0",
          }}
        >
          {READ_TIME}
        </p>
      </Link>
      {showBookmark && (
        <div style={{ position: "absolute", top: "8px", right: "8px", zIndex: 2 }}>
          <SummaryBookmark book={book} />
        </div>
      )}
    </article>
  );
}

// ── Featured "Latest" card ───────────────────────────────────────────────────

export function FeaturedSummary({ book, label = "Latest", compact = false, headingLevel = "h3" }: FeaturedSummaryProps) {
  const Heading = headingLevel;
  return (
    <article
      style={{
        position: "relative",
        display: "flex",
        gap: compact ? "1rem" : "clamp(1.25rem, 3vw, 2.5rem)",
        alignItems: compact ? "center" : "stretch",
        padding: compact ? "0.9rem" : "clamp(1rem, 2.5vw, 1.75rem)",
        borderRadius: "16px",
        background: "rgba(20,17,13,0.62)",
        border: "1px solid rgba(201,168,76,0.35)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
      }}
    >
      <Link
        href={book.href}
        className="lib-focus"
        aria-label={`Read ${book.title}`}
        tabIndex={-1}
        style={{ width: compact ? "clamp(64px, 18vw, 92px)" : "clamp(110px, 22vw, 210px)", flexShrink: 0, borderRadius: "10px" }}
      >
        <Cover book={book} />
      </Link>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", minWidth: 0, gap: compact ? "0.3rem" : "0.6rem" }}>
        <p
          style={{
            fontFamily: SANS,
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: COLORS.gold,
            margin: 0,
          }}
        >
          {label}
        </p>
        <Heading
          style={{
            fontFamily: SERIF,
            fontWeight: 600,
            fontSize: compact ? "clamp(19px, 2.2vw, 24px)" : "clamp(26px, 3.6vw, 44px)",
            lineHeight: 1.05,
            color: COLORS.cream,
            margin: 0,
          }}
        >
          {book.title}
        </Heading>
        <p style={{ fontFamily: SANS, fontSize: compact ? "13px" : "15px", color: COLORS.muted, margin: 0 }}>
          {book.author} · {READ_TIME}
        </p>
        {!compact && (
          <p
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: "clamp(17px, 1.8vw, 21px)",
              lineHeight: 1.4,
              color: COLORS.cream,
              margin: "0.25rem 0 0.5rem",
              maxWidth: "52ch",
            }}
          >
            &ldquo;{book.quote}&rdquo;
          </p>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: compact ? "0.35rem" : "0.25rem" }}>
          <Link
            href={book.href}
            className="lib-focus"
            style={{ ...goldButton, ...(compact ? { padding: "0.55rem 1.1rem", minHeight: "40px", fontSize: "13px" } : {}) }}
          >
            Read this summary
          </Link>
          <SummaryBookmark book={book} size={compact ? 36 : 44} />
        </div>
      </div>
    </article>
  );
}
