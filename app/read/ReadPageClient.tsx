"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bookmark } from "lucide-react";
import { useDocumentationBookmark } from "@/lib/useDocumentationBookmark";
import { FEATURED_BOOKS_STATIC, getSummarySlug } from "@/app/book-summaries/data";
import { COLORS, SANS, SERIF } from "@/components/library/tokens";

const BAR_HEIGHT = 52;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function ReadPageClient({ file }: { file?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const fileParam = file || searchParams.get("file");
    if (!fileParam) {
      router.push("/");
      return;
    }
    setIframeSrc(fileParam);
  }, [file, searchParams, router]);

  useEffect(() => () => cleanupRef.current?.(), []);

  const book = iframeSrc
    ? FEATURED_BOOKS_STATIC.find((b) => b.href.includes("file=") && safeDecode(b.href.split("file=")[1]) === safeDecode(iframeSrc))
    : undefined;
  const slug = book ? getSummarySlug(book.href) : getSummarySlug(`/read?file=${iframeSrc ?? ""}`);

  const { isBookmarked, handleBookmarkToggle } = useDocumentationBookmark({
    bookmarkId: `doc-${slug}`,
    docTitle: `${book?.title ?? "Summary"} Summary`,
    docHref: book?.href ?? `/read?file=${iframeSrc ?? ""}`,
  });

  const handleLoad = () => {
    setLoaded(true);
    cleanupRef.current?.();
    try {
      const win = iframeRef.current?.contentWindow;
      const doc = iframeRef.current?.contentDocument;
      if (!win || !doc) return;
      const update = () => {
        const el = doc.scrollingElement ?? doc.documentElement;
        const max = el.scrollHeight - el.clientHeight;
        setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
      };
      update();
      win.addEventListener("scroll", update, { passive: true });
      cleanupRef.current = () => win.removeEventListener("scroll", update);
    } catch {
      setProgress(null);
    }
  };

  if (!iframeSrc) {
    return null;
  }

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: COLORS.dark }}>
      {/* ── Slim glass top bar ── */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: `${BAR_HEIGHT}px`,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          padding: "0 clamp(0.75rem, 2vw, 1.5rem)",
          background: "rgba(28,25,20,0.82)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(201,168,76,0.25)",
        }}
      >
        <Link
          href="/book-summaries"
          className="lib-focus"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: COLORS.cream, textDecoration: "none", fontFamily: SANS, fontSize: "13px", padding: "0.4rem 0.5rem", borderRadius: "8px", flexShrink: 0 }}
        >
          <ArrowLeft size={16} strokeWidth={1.6} aria-hidden />
          <span>Library</span>
        </Link>
        <div style={{ flex: 1, minWidth: 0, textAlign: "center", lineHeight: 1.15 }}>
          <p style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "18px", color: COLORS.cream, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {book?.title ?? "Summary"}
          </p>
          {book && (
            <p style={{ fontFamily: SANS, fontSize: "11.5px", color: COLORS.muted, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {book.author}
            </p>
          )}
        </div>
        <span style={{ fontFamily: SANS, fontSize: "11px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.gold, flexShrink: 0 }}>30 min</span>
        <button
          type="button"
          className="lib-focus"
          onClick={handleBookmarkToggle}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this summary"}
          title={isBookmarked ? "Remove bookmark" : "Bookmark this summary"}
          style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(20,17,13,0.6)", border: "1px solid rgba(201,168,76,0.4)", cursor: "pointer", padding: 0, flexShrink: 0 }}
        >
          <Bookmark size={17} strokeWidth={1.6} fill={isBookmarked ? COLORS.gold : "none"} color={isBookmarked ? COLORS.gold : COLORS.cream} />
        </button>
        {progress !== null && (
          <div
            role="progressbar"
            aria-label="Reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: "2px", background: "transparent" }}
          >
            <div style={{ height: "100%", width: `${progress * 100}%`, background: COLORS.gold, transition: "width 0.15s linear" }} />
          </div>
        )}
      </header>

      {/* ── Summary (unchanged HTML) ── */}
      <div style={{ position: "fixed", top: `${BAR_HEIGHT}px`, left: 0, right: 0, bottom: 0 }}>
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          onLoad={handleLoad}
          style={{
            width: "100%",
            height: "100%",
            border: "none",
            display: "block",
          }}
          title="Document Reader"
        />
        <div
          aria-hidden={loaded}
          role="status"
          style={{
            position: "absolute",
            inset: 0,
            background: COLORS.dark,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            opacity: loaded ? 0 : 1,
            visibility: loaded ? "hidden" : "visible",
            transition: "opacity 0.5s ease, visibility 0s linear 0.5s",
            pointerEvents: loaded ? "none" : "auto",
          }}
        >
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "24px", color: COLORS.cream, margin: 0 }}>Opening the summary…</p>
          <div className="lib-skeleton" style={{ width: "200px", height: "2px", borderRadius: "2px" }} />
        </div>
      </div>
    </div>
  );
}
