"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/auth";
import { COLORS, SANS, SERIF, eyebrow, glass, goldButton } from "./tokens";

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

export default function LibraryCardSignup({ reduced }: { reduced: boolean }) {
  const { user, loading, signInWithMagicLink, getDisplayName, isMock } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);

  const flipped = memberName !== null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = name.trim();
    const ageNum = Number(age);
    if (!fullName || !email || !Number.isFinite(ageNum)) return;
    setError(null);
    setSending(true);
    const { error: authError } = await signInWithMagicLink(email.trim(), { full_name: fullName, age: ageNum });
    setSending(false);
    if (authError) {
      setError(authError.message || "Could not send your card. Please try again.");
      return;
    }
    setMemberName(fullName);
  };

  const cardBox: React.CSSProperties = {
    position: "relative",
    width: "min(420px, 100%)",
    height: "clamp(430px, 58vh, 470px)",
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
        {/* ── Front: sign-up form ── */}
        <form
          onSubmit={handleSubmit}
          aria-hidden={flipped}
          style={{ ...face, visibility: flipped && reduced ? "hidden" : "visible" }}
        >
          <p style={eyebrow}>Colloque Library Card</p>
          <h2 style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(28px, 3.2vw, 36px)", color: COLORS.cream, margin: "0.4rem 0 0.2rem", lineHeight: 1.05 }}>
            Get your library card
          </h2>
          <p style={{ fontFamily: SANS, fontSize: "13.5px", color: COLORS.muted, margin: "0 0 1rem", lineHeight: 1.5 }}>
            One card. Every summary on the shelves.
          </p>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <div>
              <label htmlFor="card-name" style={fieldLabel}>Full name</label>
              <input id="card-name" className="lib-focus lib-input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={flipped} style={fieldInput} placeholder="Ada Lovelace" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: "0.75rem" }}>
              <div>
                <label htmlFor="card-email" style={fieldLabel}>Email</label>
                <input id="card-email" className="lib-focus lib-input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={flipped} style={fieldInput} placeholder="you@example.com" />
              </div>
              <div>
                <label htmlFor="card-age" style={fieldLabel}>Age</label>
                <input id="card-age" className="lib-focus lib-input" type="number" inputMode="numeric" min={13} max={120} required value={age} onChange={(e) => setAge(e.target.value)} disabled={flipped} style={fieldInput} placeholder="25" />
              </div>
            </div>
          </div>
          {error && (
            <p role="alert" style={{ fontFamily: SANS, fontSize: "13px", color: "#FFB4A2", margin: "0.75rem 0 0" }}>
              {error}
            </p>
          )}
          <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", paddingTop: "1rem", flexWrap: "wrap" }}>
            <button type="submit" className="lib-focus" disabled={sending || flipped} style={{ ...goldButton, opacity: sending ? 0.7 : 1 }}>
              {sending ? "Issuing…" : "Get my card"}
            </button>
            <button
              type="button"
              className="lib-focus"
              onClick={() => window.dispatchEvent(new CustomEvent("colloque-open-login"))}
              style={{ background: "none", border: "none", padding: "0.5rem 0", cursor: "pointer", fontFamily: SANS, fontSize: "13px", color: COLORS.muted, textDecoration: "underline", textUnderlineOffset: "3px" }}
            >
              Already a member? Sign in
            </button>
          </div>
        </form>

        {/* ── Back: issued card ── */}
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
          <div>
            <p style={{ fontFamily: SANS, fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: COLORS.muted, margin: "0 0 0.35rem" }}>
              Cardholder
            </p>
            <p style={{ fontFamily: SERIF, fontWeight: 600, fontSize: "clamp(32px, 4vw, 44px)", color: COLORS.cream, margin: 0, lineHeight: 1.05, overflowWrap: "anywhere" }}>
              {memberName}
            </p>
            <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "24px", color: COLORS.gold, margin: "0.35rem 0 0" }}>Member</p>
          </div>
          <p style={{ fontFamily: SANS, fontSize: "13.5px", color: COLORS.muted, margin: 0, lineHeight: 1.55 }}>
            {isMock ? "You're signed in." : "Check your inbox — the link we sent confirms your card."}
          </p>
        </div>
      </div>
    </div>
  );
}
