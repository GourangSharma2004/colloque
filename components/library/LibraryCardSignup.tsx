"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/auth";
import { COLORS, SANS, SERIF, eyebrow, glass, goldButton } from "./tokens";

// ── Types ────────────────────────────────────────────────────────────────────

type CardMode = "join" | "signin";

interface LibraryCardSignupProps {
  reduced: boolean;
  initialMode?: CardMode;
}

// ── Styles ───────────────────────────────────────────────────────────────────

const fieldLabel: React.CSSProperties = {
  display: "block",
  fontFamily: SANS,
  fontSize: "11px",
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: COLORS.muted,
  marginBottom: "0.4rem",
};

const fieldInput: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "0.7rem 0.9rem",
  minHeight: "44px",
  background: "rgba(245,239,230,0.07)",
  border: "1px solid rgba(201,168,76,0.3)",
  borderRadius: "10px",
  color: COLORS.cream,
  fontFamily: SANS,
  fontSize: "15px",
  outline: "none",
  caretColor: COLORS.gold,
};

const face: React.CSSProperties = {
  ...glass,
  position: "absolute",
  inset: 0,
  padding: "clamp(1.25rem, 3vw, 1.75rem)",
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  display: "flex",
  flexDirection: "column",
  boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
  background: "linear-gradient(160deg, rgba(42,36,28,0.72), rgba(28,25,20,0.6))",
};

// ── Component ────────────────────────────────────────────────────────────────

/** The one Colloque sign-up / sign-in card, used on the landing page and in the navbar. */
export default function LibraryCardSignup({ reduced, initialMode = "join" }: LibraryCardSignupProps) {
  const { user, loading, signInWithMagicLink, getDisplayName, isMock } = useUser();
  const uid = useId();
  const [mode, setMode] = useState<CardMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<{ mode: CardMode; name: string } | null>(null);

  const flipped = issued !== null;
  const joining = mode === "join";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!address) return;
    let data: Record<string, string | number> | undefined;
    if (joining) {
      const fullName = name.trim();
      const ageNum = Number(age);
      if (!fullName || !Number.isFinite(ageNum)) return;
      data = { full_name: fullName, age: ageNum };
    }
    setError(null);
    setSending(true);
    const { error: authError } = await signInWithMagicLink(address, data);
    setSending(false);
    if (authError) {
      setError(authError.message || "Could not send your link. Please try again.");
      return;
    }
    setIssued({ mode, name: joining ? name.trim() : address });
  };

  const switchMode = (next: CardMode) => {
    setMode(next);
    setError(null);
  };

  const cardBox: React.CSSProperties = {
    position: "relative",
    width: "min(420px, 100%)",
    height: "clamp(440px, 60vh, 480px)",
    perspective: "1400px",
  };

  if (!flipped && user && !loading) {
    return (
      <div style={{ ...cardBox, height: "auto", perspective: "none" }}>
        <div style={{ ...face, position: "relative", inset: "auto", gap: "0.75rem" }}>
          <p style={eyebrow}>Colloque Library Card</p>
          <h2 style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(30px, 3.6vw, 40px)", color: COLORS.cream, margin: 0, lineHeight: 1.05 }}>
            Welcome back, {getDisplayName()}
          </h2>
          <p style={{ fontFamily: SANS, fontSize: "15px", color: COLORS.muted, margin: "0 0 0.75rem", lineHeight: 1.6 }}>
            Your card is active. The shelves are this way.
          </p>
          <Link href="/book-summaries" className="lib-focus" style={{ ...goldButton, alignSelf: "flex-start" }}>
            Open the library
          </Link>
        </div>
      </div>
    );
  }

  const tab = (selected: boolean): React.CSSProperties => ({
    flex: 1,
    padding: "0.5rem 0.75rem",
    minHeight: "38px",
    borderRadius: "999px",
    border: "none",
    background: selected ? COLORS.gold : "transparent",
    color: selected ? COLORS.dark : COLORS.muted,
    fontFamily: SANS,
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    transition: "background-color 0.2s ease, color 0.2s ease",
  });

  return (
    <div style={cardBox}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transition: reduced ? "none" : "transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* ── Front: join / sign in ── */}
        <form
          onSubmit={handleSubmit}
          aria-hidden={flipped}
          style={{ ...face, visibility: flipped && reduced ? "hidden" : "visible" }}
        >
          <p style={eyebrow}>Colloque Library Card</p>
          <div
            role="tablist"
            aria-label="Library card"
            style={{ display: "flex", gap: "0.25rem", padding: "0.25rem", margin: "0.75rem 0 0.9rem", borderRadius: "999px", border: "1px solid rgba(201,168,76,0.3)", background: "rgba(20,17,13,0.4)" }}
          >
            <button type="button" role="tab" aria-selected={joining} className="lib-focus" onClick={() => switchMode("join")} disabled={flipped} style={tab(joining)}>
              Get a card
            </button>
            <button type="button" role="tab" aria-selected={!joining} className="lib-focus" onClick={() => switchMode("signin")} disabled={flipped} style={tab(!joining)}>
              I have a card
            </button>
          </div>
          <h2 style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(26px, 3vw, 34px)", color: COLORS.cream, margin: "0 0 0.2rem", lineHeight: 1.05 }}>
            {joining ? "Get your library card" : "Welcome back"}
          </h2>
          <p style={{ fontFamily: SANS, fontSize: "13.5px", color: COLORS.muted, margin: "0 0 1rem", lineHeight: 1.5 }}>
            {joining ? "One card. Every summary on the shelves." : "Enter your email and we'll send you a sign-in link."}
          </p>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {joining && (
              <div>
                <label htmlFor={`${uid}-name`} style={fieldLabel}>Full name</label>
                <input id={`${uid}-name`} className="lib-focus lib-input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={flipped} style={fieldInput} placeholder="Ada Lovelace" />
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: joining ? "1fr 90px" : "1fr", gap: "0.75rem" }}>
              <div>
                <label htmlFor={`${uid}-email`} style={fieldLabel}>Email</label>
                <input id={`${uid}-email`} className="lib-focus lib-input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={flipped} style={fieldInput} placeholder="you@example.com" />
              </div>
              {joining && (
                <div>
                  <label htmlFor={`${uid}-age`} style={fieldLabel}>Age</label>
                  <input id={`${uid}-age`} className="lib-focus lib-input" type="number" inputMode="numeric" min={13} max={120} required value={age} onChange={(e) => setAge(e.target.value)} disabled={flipped} style={fieldInput} placeholder="25" />
                </div>
              )}
            </div>
          </div>
          {error && (
            <p role="alert" style={{ fontFamily: SANS, fontSize: "13px", color: "#FFB4A2", margin: "0.75rem 0 0" }}>
              {error}
            </p>
          )}
          <div style={{ marginTop: "auto", paddingTop: "1rem" }}>
            <button type="submit" className="lib-focus" disabled={sending || flipped} style={{ ...goldButton, width: "100%", opacity: sending ? 0.7 : 1 }}>
              {sending ? "Sending…" : joining ? "Get my card" : "Send sign-in link"}
            </button>
          </div>
        </form>

        {/* ── Back: issued card / link sent ── */}
        <div
          aria-hidden={!flipped}
          aria-live="polite"
          style={{
            ...face,
            transform: "rotateY(180deg)",
            justifyContent: "space-between",
            visibility: !flipped && reduced ? "hidden" : "visible",
            background: "linear-gradient(150deg, rgba(60,48,30,0.78), rgba(28,25,20,0.7))",
            border: "1px solid rgba(201,168,76,0.55)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={eyebrow}>Colloque Library</p>
            <span aria-hidden style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: "22px", color: COLORS.gold }}>C</span>
          </div>
          {issued?.mode === "signin" ? (
            <div>
              <p style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(30px, 3.6vw, 40px)", color: COLORS.cream, margin: 0, lineHeight: 1.05 }}>
                Check your inbox
              </p>
              <p style={{ fontFamily: SANS, fontSize: "14px", color: COLORS.muted, margin: "0.6rem 0 0", lineHeight: 1.55, overflowWrap: "anywhere" }}>
                We sent a sign-in link to <span style={{ color: COLORS.gold }}>{issued.name}</span>.
              </p>
            </div>
          ) : (
            <div>
              <p style={{ fontFamily: SANS, fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: COLORS.muted, margin: "0 0 0.35rem" }}>
                Cardholder
              </p>
              <p style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(32px, 4vw, 44px)", color: COLORS.cream, margin: 0, lineHeight: 1.05, overflowWrap: "anywhere" }}>
                {issued?.name}
              </p>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "24px", color: COLORS.gold, margin: "0.35rem 0 0" }}>Member</p>
            </div>
          )}
          <p style={{ fontFamily: SANS, fontSize: "13.5px", color: COLORS.muted, margin: 0, lineHeight: 1.55 }}>
            {isMock ? "You're signed in." : "Open the link in that email to finish signing in — no password needed."}
          </p>
        </div>
      </div>
    </div>
  );
}
