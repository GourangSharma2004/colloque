import type { CSSProperties } from "react";

// ── Library design tokens ────────────────────────────────────────────────────

export const COLORS = {
  cream: "#F5EFE6",
  charcoal: "#2C2C2C",
  dark: "#1C1914",
  gold: "#C9A84C",
  white: "#FFFFFF",
  muted: "rgba(245,239,230,0.82)",
  faint: "rgba(245,239,230,0.66)",
} as const;

export const SERIF = "var(--font-cormorant), Georgia, serif";
export const SANS = "var(--font-dm-sans), system-ui, sans-serif";

export const glass: CSSProperties = {
  background: "rgba(28,25,20,0.55)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
  border: "1px solid rgba(201,168,76,0.25)",
  borderRadius: "16px",
};

export const eyebrow: CSSProperties = {
  fontFamily: SANS,
  fontSize: "11px",
  fontWeight: 500,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: COLORS.gold,
  margin: 0,
};

export const goldButton: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
  padding: "0.85rem 1.5rem",
  minHeight: "48px",
  borderRadius: "999px",
  background: COLORS.gold,
  color: COLORS.dark,
  border: "1px solid rgba(201,168,76,0.9)",
  fontFamily: SANS,
  fontSize: "14px",
  fontWeight: 500,
  letterSpacing: "0.04em",
  textDecoration: "none",
  cursor: "pointer",
  transition: "background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
};

export const ghostButton: CSSProperties = {
  ...goldButton,
  background: "rgba(28,25,20,0.35)",
  color: COLORS.cream,
  border: "1px solid rgba(201,168,76,0.45)",
};

export const displayHeading: CSSProperties = {
  fontFamily: SERIF,
  fontWeight: 600,
  color: COLORS.cream,
  letterSpacing: "-0.01em",
  lineHeight: 1.05,
  margin: 0,
};

export const bodyText: CSSProperties = {
  fontFamily: SANS,
  fontWeight: 400,
  color: COLORS.muted,
  lineHeight: 1.6,
  margin: 0,
};

export const READ_TIME = "30 min read";
