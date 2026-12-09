"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "@/components/Navbar";
import type { FeaturedBook } from "@/app/book-summaries/data";
import { DESKTOP_FRAMES, MOBILE_FRAMES } from "@/lib/frames.generated";
import { FrameEngine } from "./FrameEngine";
import { LibraryContext, beatAlpha, type LibraryContextValue, type ProgressListener } from "./libraryContext";
import { ArrivalScene, CardScene, HallScene, MarginScene, ShelvesScene, SundayScene, TableScene, type SceneProps } from "./Scenes";
import { COLORS, SANS, SERIF } from "./tokens";

// ── Types ────────────────────────────────────────────────────────────────────

interface LibraryScrollProps {
  books: FeaturedBook[];
  latest: FeaturedBook;
}

interface SectionDef {
  id: string;
  label: string;
  vh: number;
  /** Fraction of the section after which the last frame is held. */
  hold: number;
  /** Where in the section a scene-dot click lands. */
  focus: number;
  Scene: ComponentType<SceneProps>;
}

interface Mode {
  isMobile: boolean;
  reduced: boolean;
}

// ── Constants ────────────────────────────────────────────────────────────────

const SECTIONS: SectionDef[] = [
  { id: "arrive", label: "Arrive", vh: 120, hold: 1, focus: 0, Scene: ArrivalScene },
  { id: "hall", label: "Hall", vh: 100, hold: 1, focus: 0.3, Scene: HallScene },
  { id: "card", label: "Card", vh: 140, hold: 0.65, focus: 0.5, Scene: CardScene },
  { id: "shelves", label: "Shelves", vh: 300, hold: 0.45, focus: 0.55, Scene: ShelvesScene },
  { id: "table", label: "Table", vh: 130, hold: 1, focus: 0.3, Scene: TableScene },
  { id: "margin", label: "Margin", vh: 140, hold: 0.65, focus: 0.5, Scene: MarginScene },
  { id: "sunday", label: "Sunday", vh: 130, hold: 0.6, focus: 1, Scene: SundayScene },
];

const LAST = SECTIONS.length - 1;
const LERP = 0.15;
const READY_FRAMES = 24;
const STILL_FRACTION = 0.6;
const LAYER_FADE = 0.04;
const LOADER_FAILSAFE_MS = 15000;

const DESKTOP_SCRIM =
  "linear-gradient(180deg, rgba(12,10,8,0.6) 0%, rgba(12,10,8,0.18) 16%, rgba(12,10,8,0.22) 62%, rgba(12,10,8,0.62) 100%), radial-gradient(ellipse at center, rgba(12,10,8,0.08) 35%, rgba(12,10,8,0.5) 100%)";
const MOBILE_SCRIM =
  "linear-gradient(180deg, rgba(12,10,8,0.6) 0%, rgba(12,10,8,0.1) 18%, rgba(12,10,8,0.1) 38%, rgba(12,10,8,0.7) 62%, rgba(12,10,8,0.92) 100%)";

function detectMode(): Mode {
  return {
    isMobile: window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches,
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

// ── Scene dots ───────────────────────────────────────────────────────────────

function SceneDots({ active, onSelect, isMobile }: { active: number; onSelect: (i: number) => void; isMobile: boolean }) {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <nav
      aria-label="Library scenes"
      style={{ position: "fixed", right: isMobile ? "6px" : "18px", top: "50%", transform: "translateY(-50%)", zIndex: 30 }}
    >
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: isMobile ? "2px" : "4px" }}>
        {SECTIONS.map((s, i) => {
          const isActive = i === active;
          const showTip = hovered === i;
          return (
            <li key={s.id} style={{ position: "relative" }}>
              <button
                type="button"
                className="lib-focus"
                aria-label={`Go to ${s.label}`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelect(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                style={{ width: isMobile ? "22px" : "28px", height: isMobile ? "22px" : "28px", display: "flex", alignItems: "center", justifyContent: "flex-end", background: "none", border: "none", padding: 0, cursor: "pointer", borderRadius: "6px" }}
              >
                <span
                  aria-hidden
                  style={{
                    display: "block",
                    height: "2px",
                    width: isActive ? "22px" : "12px",
                    borderRadius: "2px",
                    background: isActive ? COLORS.gold : "rgba(245,239,230,0.6)",
                    boxShadow: "0 0 6px rgba(0,0,0,0.6)",
                    transition: "width 0.3s ease, background-color 0.3s ease",
                  }}
                />
              </button>
              {showTip && !isMobile && (
                <span
                  role="tooltip"
                  style={{
                    position: "absolute",
                    right: "36px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    whiteSpace: "nowrap",
                    padding: "0.3rem 0.65rem",
                    borderRadius: "8px",
                    background: "rgba(28,25,20,0.85)",
                    border: "1px solid rgba(201,168,76,0.3)",
                    fontFamily: SANS,
                    fontSize: "12px",
                    color: COLORS.cream,
                    pointerEvents: "none",
                  }}
                >
                  {s.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ── Loader ───────────────────────────────────────────────────────────────────

function Loader({ progress, ready }: { progress: number; ready: boolean }) {
  const pct = Math.round(progress * 100);
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={ready}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: COLORS.dark,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        opacity: ready ? 0 : 1,
        visibility: ready ? "hidden" : "visible",
        transition: "opacity 0.9s ease, visibility 0s linear 0.9s",
      }}
    >
      <p style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: "34px", color: COLORS.gold, margin: 0, letterSpacing: "0.05em" }}>Colloque</p>
      <p style={{ fontFamily: SANS, fontSize: "14px", color: COLORS.cream, margin: 0, letterSpacing: "0.04em" }}>Opening the library...</p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Loading the library"
        style={{ width: "220px", height: "2px", background: "rgba(245,239,230,0.16)", borderRadius: "2px", overflow: "hidden" }}
      >
        <div style={{ height: "100%", width: `${pct}%`, background: COLORS.gold, transition: "width 0.2s ease" }} />
      </div>
      <p aria-hidden style={{ fontFamily: SANS, fontSize: "12px", color: COLORS.muted, margin: 0, fontVariantNumeric: "tabular-nums" }}>{pct}%</p>
    </div>
  );
}

// ── LibraryScroll ────────────────────────────────────────────────────────────

export default function LibraryScroll({ books, latest }: LibraryScrollProps) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [ready, setReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listeners = useRef<Map<number, Set<ProgressListener>>>(new Map());
  const lastProgress = useRef<number[]>(SECTIONS.map(() => 0));

  const isMobile = mode?.isMobile ?? false;
  const reduced = mode?.reduced ?? false;

  const subscribe = useCallback((scene: number, listener: ProgressListener) => {
    const map = listeners.current;
    if (!map.has(scene)) map.set(scene, new Set());
    map.get(scene)?.add(listener);
    listener(lastProgress.current[scene]);
    return () => {
      map.get(scene)?.delete(listener);
    };
  }, []);

  const ctxValue = useMemo<LibraryContextValue>(() => ({ subscribe }), [subscribe]);

  // Decide device mode once on mount.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setMode(detectMode());
  }, []);

  // Hold the page still until scene 1 is ready.
  useEffect(() => {
    const html = document.documentElement;
    if (!ready) {
      html.style.overflow = "hidden";
      const failsafe = window.setTimeout(() => setReady(true), LOADER_FAILSAFE_MS);
      return () => window.clearTimeout(failsafe);
    }
    html.style.overflow = "";
    ScrollTrigger.refresh();
  }, [ready]);

  useEffect(() => () => {
    document.documentElement.style.overflow = "";
  }, []);

  // Frame engine + scroll mapping.
  useEffect(() => {
    if (!mode || !canvasRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const engine = new FrameEngine(canvasRef.current, mode.isMobile ? MOBILE_FRAMES : DESKTOP_FRAMES, {
      stillsOnly: mode.reduced,
      stillFraction: STILL_FRACTION,
      readyFrames: READY_FRAMES,
      onProgress: setLoadProgress,
      onReady: () => setReady(true),
    });
    engine.resize();

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => engine.resize());
    };
    window.addEventListener("resize", onResize);

    const proxies = SECTIONS.map(() => ({ v: 0 }));
    const ctx = gsap.context(() => {
      sectionRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(proxies[i], {
          v: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      });
    }, rootRef);

    let current = 0;
    let applied = -1;
    let activeScene = -1;
    let raf = 0;

    const apply = (pos: number) => {
      const scene = Math.min(LAST, Math.floor(pos));
      const p = Math.min(1, pos - scene);
      engine.setCenter(scene);
      const def = SECTIONS[scene];
      engine.draw(scene, p < def.hold ? p / def.hold : 1);

      const focused = document.activeElement;
      const typing = focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement;

      layerRefs.current.forEach((layer, i) => {
        if (!layer) return;
        let opacity = 0;
        if (i === scene) {
          opacity = 1;
          if (!mode.reduced) {
            if (i > 0) opacity = Math.min(opacity, p / LAYER_FADE);
            if (i < LAST) opacity = Math.min(opacity, (1 - p) / LAYER_FADE);
          }
        }
        const holdsFocus = typing && layer.contains(focused);
        if (holdsFocus) opacity = 1;
        opacity = Math.max(0, Math.min(1, opacity));
        layer.style.opacity = String(opacity);
        layer.style.visibility = opacity > 0.01 ? "visible" : "hidden";
        if (i !== scene && !holdsFocus) return;

        const lp = i === scene ? p : 1;
        layer.querySelectorAll<HTMLElement>("[data-beat]").forEach((el) => {
          const [from, to] = (el.dataset.beat ?? "0,1").split(",").map(Number);
          let a = mode.reduced ? 1 : beatAlpha(lp, from, to);
          if (holdsFocus && el.contains(focused)) a = 1;
          el.style.opacity = String(a);
          el.style.transform = mode.reduced || a >= 1 ? "none" : `translate3d(0, ${((1 - a) * 14).toFixed(2)}px, 0)`;
          el.style.visibility = a > 0.02 ? "visible" : "hidden";
          el.style.pointerEvents = a > 0.5 ? "auto" : "none";
        });
      });

      SECTIONS.forEach((_, i) => {
        const value = mode.reduced ? 1 : i < scene ? 1 : i > scene ? 0 : p;
        if (value === lastProgress.current[i] && i !== scene) return;
        lastProgress.current[i] = value;
        listeners.current.get(i)?.forEach((fn) => fn(value));
      });

      if (scene !== activeScene) {
        activeScene = scene;
        setActive(scene);
      }
    };

    const tick = () => {
      const target = proxies.reduce((sum, pr) => sum + pr.v, 0);
      if (mode.reduced) {
        current = target;
      } else {
        current += (target - current) * LERP;
        if (Math.abs(target - current) < 0.0005) current = target;
      }
      if (current !== applied) {
        applied = current;
        apply(current);
      }
      raf = requestAnimationFrame(tick);
    };
    apply(0);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      engine.destroy();
    };
  }, [mode]);

  const goTo = useCallback(
    (i: number) => {
      const el = sectionRefs.current[i];
      if (!el) return;
      const top = el.offsetTop + Math.min(0.98, SECTIONS[i].focus) * el.offsetHeight;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    },
    [reduced]
  );

  return (
    <LibraryContext.Provider value={ctxValue}>
      <div ref={rootRef} style={{ position: "relative", background: COLORS.dark, color: COLORS.cream }}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0, display: "block", background: COLORS.dark }}
        />
        <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: isMobile ? MOBILE_SCRIM : DESKTOP_SCRIM }} />

        <Navbar />
        <SceneDots active={active} onSelect={goTo} isMobile={isMobile} />

        <main style={{ position: "relative", zIndex: 1 }}>
          {SECTIONS.map(({ id, label, vh, Scene }, i) => (
            <section
              key={id}
              id={`scene-${id}`}
              aria-label={label}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
              style={{ height: `${vh}vh` }}
            >
              <div
                ref={(el) => {
                  layerRefs.current[i] = el;
                }}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 2,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: isMobile ? "flex-end" : "center",
                  padding: isMobile ? "68px 30px calc(92px + env(safe-area-inset-bottom)) 14px" : "84px 80px 40px",
                  boxSizing: "border-box",
                  overflow: "hidden",
                  pointerEvents: "none",
                  opacity: i === 0 ? 1 : 0,
                  visibility: i === 0 ? "visible" : "hidden",
                  transition: reduced ? "opacity 0.5s ease" : undefined,
                }}
              >
                <Scene index={i} books={books} latest={latest} reduced={reduced} isMobile={isMobile} active={active} />
              </div>
            </section>
          ))}
          <div aria-hidden style={{ height: "100vh" }} />
        </main>

        <Loader progress={loadProgress} ready={ready} />
      </div>
    </LibraryContext.Provider>
  );
}
