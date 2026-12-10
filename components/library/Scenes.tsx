"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import type { FeaturedBook } from "@/app/book-summaries/data";
import BookCard, { FeaturedSummary } from "./BookCard";
import LibraryCardSignup from "./LibraryCardSignup";
import { beat, useSceneProgress } from "./libraryContext";
import { COLORS, SANS, SERIF, READ_TIME, bodyText, displayHeading, eyebrow, glass, goldButton } from "./tokens";

// ── Types ────────────────────────────────────────────────────────────────────

export interface SceneProps {
  index: number;
  books: FeaturedBook[];
  latest: FeaturedBook;
  reduced: boolean;
  isMobile: boolean;
  active: number;
}

// ── Building blocks ──────────────────────────────────────────────────────────

function Beat({ from, to = 1, inline = false, style, children }: { from: number; to?: number; inline?: boolean; style?: CSSProperties; children: ReactNode }) {
  const b = beat(from, to);
  const merged = { ...b.style, ...(inline ? { display: "block" } : {}), ...style };
  return inline ? (
    <span data-beat={b["data-beat"]} style={merged}>{children}</span>
  ) : (
    <div data-beat={b["data-beat"]} style={merged}>{children}</div>
  );
}

/** Stacks children in one grid cell so sequential beats share a position (stacked when reduced motion). */
function Overlap({ reduced, align = "center", children }: { reduced: boolean; align?: CSSProperties["alignItems"]; children: ReactNode }) {
  return (
    <div
      style={
        reduced
          ? { display: "flex", flexDirection: "column", gap: "1rem", width: "100%" }
          : { display: "grid", gridTemplateAreas: '"stack"', alignItems: align, width: "100%" }
      }
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div key={i} style={{ gridArea: "stack", minWidth: 0 }}>{child}</div>
          ))
        : children}
    </div>
  );
}

const panel = (isMobile: boolean): CSSProperties => ({
  ...glass,
  padding: isMobile ? "1.1rem 1.2rem" : "clamp(1.4rem, 2.6vw, 2.2rem)",
  boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
});

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ── Scene 1 — Arrival ────────────────────────────────────────────────────────

export function ArrivalScene({ isMobile }: SceneProps) {
  return (
    <>
      {/* Wordmark sits at the exact centre of the viewport, then hands over to the headline. */}
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", pointerEvents: "none" }}>
        <Beat from={0} to={0.26}>
          <p
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: isMobile ? "56px" : "clamp(64px, 8vw, 112px)",
              lineHeight: 1,
              letterSpacing: "0.04em",
              color: COLORS.white,
              margin: 0,
              padding: "0.5rem 3rem",
              whiteSpace: "nowrap",
              background: "radial-gradient(closest-side, rgba(12,10,8,0.6), rgba(12,10,8,0))",
              textShadow: "0 2px 18px rgba(0,0,0,0.55)",
            }}
          >
            Colloque
          </p>
        </Beat>
      </div>
      <Beat from={0.24} style={{ ...panel(isMobile), width: "min(780px, 100%)", boxSizing: "border-box", textAlign: "center" }}>
        <h1 style={{ ...displayHeading, fontSize: isMobile ? "clamp(32px, 9vw, 40px)" : "clamp(40px, 5.2vw, 70px)" }}>
          <Beat from={0.27} inline>Read well.</Beat>
          <Beat from={0.37} inline>Think sharp.</Beat>
          <Beat from={0.47} inline style={{ fontStyle: "italic", color: COLORS.gold }}>Speak with weight.</Beat>
        </h1>
        <Beat from={0.6} style={{ marginTop: isMobile ? "0.9rem" : "1.4rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <p style={{ ...bodyText, fontSize: isMobile ? "15px" : "17px", color: COLORS.cream }}>
            Serious books, distilled into thirty minutes.
          </p>
          <Link href="/book-summaries" className="lib-focus" style={goldButton}>
            Enter the conversation →
          </Link>
          <span aria-hidden style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem", fontFamily: SANS, fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", color: COLORS.faint }}>
            Scroll
            <span className="lib-cue" style={{ display: "block", width: "1px", height: "26px", background: COLORS.gold }} />
          </span>
        </Beat>
      </Beat>
    </>
  );
}

// ── Scene 2 — Great Hall ─────────────────────────────────────────────────────

export function HallScene({ index, books, reduced, isMobile }: SceneProps) {
  const summariesRef = useRef<HTMLSpanElement>(null);
  const minutesRef = useRef<HTMLSpanElement>(null);
  const total = books.length;

  useSceneProgress(index, (p) => {
    const t = clamp01((p - 0.5) / 0.22);
    const eased = 1 - Math.pow(1 - t, 3);
    if (summariesRef.current) summariesRef.current.textContent = String(Math.round(total * eased));
    if (minutesRef.current) minutesRef.current.textContent = String(Math.round(60 * eased));
  });

  const factNumber: CSSProperties = { fontFamily: SERIF, fontWeight: 600, fontSize: isMobile ? "40px" : "clamp(48px, 5vw, 68px)", color: COLORS.gold, lineHeight: 1, display: "block" };
  const factLabel: CSSProperties = { fontFamily: SANS, fontSize: isMobile ? "13px" : "15px", color: COLORS.cream, display: "block", marginTop: "0.4rem" };

  return (
    <div style={{ width: "min(980px, 100%)" }}>
      <Overlap reduced={reduced}>
        <Beat from={0.1} to={0.5} style={{ ...panel(isMobile), textAlign: "center" }}>
          <p style={eyebrow}>The Great Hall</p>
          <h2 style={{ ...displayHeading, fontSize: isMobile ? "clamp(34px, 10vw, 44px)" : "clamp(46px, 6.4vw, 92px)", marginTop: "0.6rem" }}>
            Colloque is made to be <em style={{ color: COLORS.gold }}>carried.</em>
          </h2>
        </Beat>
        <Beat from={0.5} to={0.9} style={panel(isMobile)}>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? "1rem" : "1.5rem", textAlign: isMobile ? "left" : "center" }}>
            <p style={{ margin: 0 }} aria-label={`${total} summaries`}>
              <span aria-hidden>
                <span ref={summariesRef} style={factNumber}>0</span>
                <span style={factLabel}>summaries</span>
              </span>
            </p>
            <p style={{ margin: 0 }} aria-label="60 minutes each">
              <span aria-hidden>
                <span ref={minutesRef} style={factNumber}>0</span>
                <span style={factLabel}>minutes each</span>
              </span>
            </p>
            <p style={{ margin: 0 }}>
              <span style={{ ...factNumber, fontStyle: "italic" }}>Sunday</span>
              <span style={factLabel}>A new one every Sunday</span>
            </p>
          </div>
        </Beat>
      </Overlap>
    </div>
  );
}

// ── Scene 3 — Library Card ───────────────────────────────────────────────────

export function CardScene({ reduced }: SceneProps) {
  return (
    <Beat from={0.33} to={0.72} style={{ width: "min(420px, 100%)" }}>
      <LibraryCardSignup reduced={reduced} />
    </Beat>
  );
}

// ── Scene 4 — Shelves ────────────────────────────────────────────────────────

export function ShelvesScene({ books, latest, reduced, isMobile }: SceneProps) {
  const title = (
    <Beat from={0.18} to={isMobile ? 0.45 : 1} style={{ ...panel(isMobile), alignSelf: "flex-start", display: "inline-block" }}>
      <p style={eyebrow}>The Shelves</p>
      <h2 style={{ ...displayHeading, fontSize: isMobile ? "32px" : "clamp(38px, 4.4vw, 60px)", marginTop: "0.4rem" }}>
        Choose what to read first.
      </h2>
    </Beat>
  );

  const shelf = (
    <Beat from={0.45} style={{ ...panel(isMobile), width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? "0.9rem" : "1.5rem", alignItems: isMobile ? "stretch" : "center" }}>
        <div style={{ width: isMobile ? "100%" : "320px", flexShrink: 0 }}>
          <FeaturedSummary book={latest} compact headingLevel="h3" />
        </div>
        <div
          className="lib-row"
          role="list"
          aria-label="All summaries"
          style={{ display: "flex", gap: isMobile ? "0.9rem" : "1.2rem", overflowX: "auto", scrollSnapType: "x proximity", padding: "10px 4px 4px", flex: 1, minWidth: 0, scrollbarWidth: "none" }}
        >
          {books.map((book) => (
            <div role="listitem" key={book.href} style={{ scrollSnapAlign: "start" }}>
              <BookCard book={book} width={isMobile ? "clamp(92px, 13vh, 116px)" : "clamp(108px, 15vh, 148px)"} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: isMobile ? "stretch" : "flex-end", marginTop: isMobile ? "0.9rem" : "1.1rem" }}>
        <Link href="/book-summaries" className="lib-focus" style={{ ...goldButton, ...(isMobile ? { width: "100%" } : {}) }}>
          Open the full library
        </Link>
      </div>
    </Beat>
  );

  return (
    <div style={{ width: "min(1180px, 100%)", display: "flex", flexDirection: "column", gap: "1rem" }}>
      {isMobile ? (
        <Overlap reduced={reduced} align="end">
          {title}
          {shelf}
        </Overlap>
      ) : (
        <>
          {title}
          {shelf}
        </>
      )}
    </div>
  );
}

// ── Scene 5 — Reading Table ──────────────────────────────────────────────────

const RING_R = 26;
const RING_C = 2 * Math.PI * RING_R;

export function TableScene({ index, latest, reduced, isMobile }: SceneProps) {
  const ringRef = useRef<SVGCircleElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  useSceneProgress(index, (p) => {
    const q = clamp01((p - 0.04) / 0.86);
    if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING_C * (1 - q));
    if (timeRef.current) {
      const secs = Math.round(q * 1800);
      timeRef.current.textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    }
  });

  const big: CSSProperties = { ...displayHeading, fontSize: isMobile ? "30px" : "clamp(38px, 4.6vw, 64px)", marginTop: "0.4rem" };

  return (
    <div style={{ width: "min(1100px, 100%)", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.05fr 0.95fr", gap: isMobile ? "0.9rem" : "2rem", alignItems: "center" }}>
      <Overlap reduced={reduced}>
        <Beat from={0.15} to={0.45} style={panel(isMobile)}>
          <p style={eyebrow}>The Reading Table</p>
          <h2 style={big}>The book took years to write.</h2>
        </Beat>
        <Beat from={0.5} to={0.8} style={panel(isMobile)}>
          <p style={eyebrow}>Thirty minutes</p>
          <p style={big}>You&rsquo;ll feel it in thirty minutes.</p>
        </Beat>
      </Overlap>
      <Beat from={0.06} style={{ ...panel(isMobile), display: "flex", flexDirection: "column", gap: "0.7rem" }}>
        <p style={eyebrow}>On the table</p>
        <h3 style={{ fontFamily: SERIF, fontWeight: 600, fontSize: isMobile ? "26px" : "clamp(28px, 3vw, 38px)", color: COLORS.cream, margin: 0, lineHeight: 1.05 }}>{latest.title}</h3>
        <p style={{ ...bodyText, fontSize: "14px" }}>{latest.author}</p>
        {!isMobile && (
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "19px", lineHeight: 1.4, color: COLORS.cream, margin: 0 }}>
            &ldquo;{latest.quote}&rdquo;
          </p>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.4rem", flexWrap: "wrap" }}>
          <div style={{ position: "relative", width: 64, height: 64, flexShrink: 0 }} role="img" aria-label="Thirty minute reading timer">
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden>
              <circle cx="32" cy="32" r={RING_R} fill="none" stroke="rgba(245,239,230,0.18)" strokeWidth="2" />
              <circle
                ref={ringRef}
                cx="32"
                cy="32"
                r={RING_R}
                fill="none"
                stroke={COLORS.gold}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={RING_C}
                transform="rotate(-90 32 32)"
              />
            </svg>
            <span ref={timeRef} aria-hidden style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: "12px", color: COLORS.cream, fontVariantNumeric: "tabular-nums" }}>
              00:00
            </span>
          </div>
          <span style={{ fontFamily: SANS, fontSize: "12px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.gold }}>{READ_TIME}</span>
          <Link href={latest.href} className="lib-focus" style={{ ...goldButton, marginLeft: isMobile ? 0 : "auto" }}>
            Read this summary
          </Link>
        </div>
      </Beat>
    </div>
  );
}

// ── Scene 6 — Margin Note ────────────────────────────────────────────────────

function CompanionStep({ n, title, hint, ask, answer, isMobile }: { n: number; title: string; hint: string; ask: ReactNode; answer: ReactNode; isMobile: boolean }) {
  return (
    <div
      style={{
        ...glass,
        padding: isMobile ? "0.85rem 1rem" : "1.1rem 1.25rem",
        border: "1px solid rgba(201,168,76,0.45)",
        boxShadow: "0 0 28px rgba(201,168,76,0.18)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", marginBottom: "0.65rem" }}>
        <span aria-hidden style={{ width: "28px", height: "28px", flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.gold, color: COLORS.dark, fontFamily: SANS, fontSize: "13px", fontWeight: 600 }}>
          {n}
        </span>
        <div>
          <p style={{ fontFamily: SERIF, fontWeight: 600, fontSize: isMobile ? "19px" : "22px", lineHeight: 1.1, color: COLORS.cream, margin: 0 }}>{title}</p>
          <p style={{ fontFamily: SANS, fontSize: "12px", color: COLORS.muted, margin: "0.15rem 0 0" }}>{hint}</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        <p style={{ alignSelf: "flex-end", maxWidth: "90%", margin: 0, padding: "0.45rem 0.8rem", borderRadius: "12px 12px 2px 12px", background: "rgba(201,168,76,0.2)", border: "1px solid rgba(201,168,76,0.35)", fontFamily: SANS, fontSize: isMobile ? "12.5px" : "13.5px", color: COLORS.cream, lineHeight: 1.45 }}>
          <span style={{ color: COLORS.faint }}>You: </span>{ask}
        </p>
        <p style={{ alignSelf: "flex-start", maxWidth: "94%", margin: 0, padding: "0.5rem 0.8rem", borderRadius: "12px 12px 12px 2px", background: "rgba(245,239,230,0.08)", border: "1px solid rgba(245,239,230,0.12)", fontFamily: SANS, fontSize: isMobile ? "12.5px" : "13.5px", color: COLORS.cream, lineHeight: 1.5 }}>
          <span style={{ color: COLORS.gold }}>Companion: </span>{answer}
        </p>
      </div>
    </div>
  );
}

export function MarginScene({ index, reduced, isMobile, active }: SceneProps) {
  const highlightRef = useRef<HTMLSpanElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const pulsed = useRef(false);

  useSceneProgress(index, (p) => {
    const w = clamp01((p - 0.3) / 0.1);
    if (highlightRef.current) highlightRef.current.style.backgroundSize = `${w * 100}% 100%`;
    const u = clamp01((p - 0.55) / 0.12);
    if (underlineRef.current) underlineRef.current.style.backgroundSize = `${u * 100}% 2px`;
  });

  useEffect(() => {
    if (active !== index || pulsed.current || reduced) return;
    pulsed.current = true;
    window.dispatchEvent(new CustomEvent("colloque-bot-pulse"));
  }, [active, index, reduced]);

  const badge: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "18px",
    height: "18px",
    marginLeft: "4px",
    borderRadius: "50%",
    background: COLORS.gold,
    color: COLORS.dark,
    fontFamily: SANS,
    fontSize: "10px",
    fontWeight: 600,
    verticalAlign: "super",
    lineHeight: 1,
  };

  return (
    <div style={{ width: "min(1080px, 100%)", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 400px", gap: isMobile ? "0.7rem" : "1.5rem", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: isMobile ? "0.7rem" : "1.1rem" }}>
        <Beat from={0.03} style={panel(isMobile)}>
          <p style={eyebrow}>Built into every summary</p>
          <h2 style={{ ...displayHeading, fontSize: isMobile ? "28px" : "clamp(36px, 4vw, 54px)", marginTop: "0.4rem" }}>Your reading companion.</h2>
          <p style={{ ...bodyText, fontSize: isMobile ? "13.5px" : "16px", marginTop: "0.5rem", color: COLORS.cream }}>
            Define any word. Summarize any passage.
          </p>
          <p style={{ ...bodyText, fontSize: isMobile ? "13px" : "14.5px", marginTop: "0.4rem" }}>
            Stuck while reading? Open the gold button at the bottom-right of any page, paste a word or a passage, and get a plain-English answer — without leaving the book.
          </p>
        </Beat>
        {!isMobile && (
          <Beat from={0.15} style={{ ...panel(isMobile), background: "rgba(245,239,230,0.08)" }}>
            <p style={{ ...eyebrow, color: COLORS.faint }}>Example · while reading a summary</p>
            <p style={{ fontFamily: SERIF, fontSize: "clamp(19px, 1.8vw, 22px)", lineHeight: 1.55, color: COLORS.cream, margin: "0.5rem 0 0" }}>
              We rush from one obligation to the next, mistaking motion for progress. Yet the mind does its best work in quiet.{" "}
              <span ref={underlineRef} style={{ backgroundImage: `linear-gradient(${COLORS.gold}, ${COLORS.gold})`, backgroundRepeat: "no-repeat", backgroundPosition: "0 100%", backgroundSize: "0% 2px", paddingBottom: "2px" }}>
                <span
                  ref={highlightRef}
                  style={{ backgroundImage: "linear-gradient(rgba(201,168,76,0.35), rgba(201,168,76,0.35))", backgroundRepeat: "no-repeat", backgroundSize: "0% 100%", borderRadius: "3px", padding: "0 2px" }}
                >
                  Equanimity
                </span>
                <span aria-hidden style={badge}>1</span> is not the absence of feeling, but the refusal to be ruled by it.
              </span>
              <span aria-hidden style={badge}>2</span> Those who learn to be still see what the hurried cannot.
            </p>
          </Beat>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: isMobile ? "0.6rem" : "0.9rem" }}>
        <Beat from={0.35}>
          <CompanionStep
            n={1}
            title="Don't know a word? Define it."
            hint="Choose Define, type the word."
            ask={<>Define: <em>equanimity</em></>}
            answer="Calmness and composure, especially under pressure."
            isMobile={isMobile}
          />
        </Beat>
        <Beat from={0.6}>
          <CompanionStep
            n={2}
            title="Dense passage? Summarize it."
            hint="Choose Summarize, paste the text."
            ask={isMobile ? "Summarize this passage" : "Summarize the underlined passage"}
            answer="Staying calm isn't feeling nothing — it's choosing your response instead of reacting."
            isMobile={isMobile}
          />
        </Beat>
        <Beat from={0.78} style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="lib-focus"
            onClick={() => window.dispatchEvent(new CustomEvent("colloque-bot-open"))}
            style={{ ...goldButton, border: "none", cursor: "pointer" }}
          >
            Try the companion now
          </button>
          <span style={{ fontFamily: SANS, fontSize: "12.5px", color: COLORS.muted }}>or tap the gold button ↘</span>
        </Beat>
      </div>
    </div>
  );
}

// ── Scene 7 — Sunday ─────────────────────────────────────────────────────────

function nextSunday(now: number): number {
  const d = new Date(now);
  const days = (7 - d.getDay()) % 7 || 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 0, 0, 0, 0).getTime();
}

function Countdown({ running }: { running: boolean }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const parts = (() => {
    if (now === null) return null;
    const diff = Math.max(0, nextSunday(now) - now);
    const s = Math.floor(diff / 1000);
    return [
      { v: Math.floor(s / 86400), l: "days" },
      { v: Math.floor((s % 86400) / 3600), l: "hours" },
      { v: Math.floor((s % 3600) / 60), l: "min" },
      { v: s % 60, l: "sec" },
    ];
  })();

  return (
    <div
      role="timer"
      aria-label={parts ? `Next summary in ${parts[0].v} days, ${parts[1].v} hours and ${parts[2].v} minutes` : "Next summary countdown"}
      style={{ display: "flex", gap: "0.6rem", margin: "1rem 0 1.25rem" }}
    >
      {(parts ?? [{ v: 0, l: "days" }, { v: 0, l: "hours" }, { v: 0, l: "min" }, { v: 0, l: "sec" }]).map((p) => (
        <div key={p.l} aria-hidden style={{ minWidth: "62px", padding: "0.6rem 0.5rem", textAlign: "center", borderRadius: "10px", border: "1px solid rgba(201,168,76,0.3)", background: "rgba(20,17,13,0.5)" }}>
          <span style={{ display: "block", fontFamily: SERIF, fontWeight: 600, fontSize: "28px", lineHeight: 1, color: COLORS.cream, fontVariantNumeric: "tabular-nums" }}>
            {parts ? String(p.v).padStart(2, "0") : "--"}
          </span>
          <span style={{ display: "block", fontFamily: SANS, fontSize: "10px", letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.muted, marginTop: "0.3rem" }}>{p.l}</span>
        </div>
      ))}
    </div>
  );
}

export function SundayScene({ index, latest, isMobile, active }: SceneProps) {
  const footerLink: CSSProperties = { color: COLORS.muted, textDecoration: "none", fontFamily: SANS, fontSize: "12px", padding: "0.25rem" };
  return (
    <Beat from={0.6} style={{ width: "min(1000px, 100%)", display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ ...panel(isMobile), display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr", gap: isMobile ? "0.5rem" : "2rem", alignItems: "center" }}>
        <div>
          <p style={eyebrow}>Sunday</p>
          <h2 style={{ ...displayHeading, fontSize: isMobile ? "32px" : "clamp(38px, 4.4vw, 62px)", marginTop: "0.4rem" }}>
            A new book, every Sunday.
          </h2>
          <Countdown running={active >= index - 1} />
          <Link href="/book-summaries" className="lib-focus" style={{ ...goldButton, ...(isMobile ? { width: "100%", boxSizing: "border-box" } : {}) }}>
            Enter the conversation →
          </Link>
        </div>
        <FeaturedSummary book={latest} compact label="This week" headingLevel="h3" />
      </div>
      <footer style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", flexWrap: "wrap", padding: "0.5rem 1rem", borderRadius: "999px", background: "rgba(20,17,13,0.6)", alignSelf: "center" }}>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: "18px", color: COLORS.gold }}>Colloque</span>
        <Link href="/privacy" className="lib-focus" style={footerLink}>Privacy</Link>
        <Link href="/terms" className="lib-focus" style={footerLink}>Terms</Link>
      </footer>
    </Beat>
  );
}

