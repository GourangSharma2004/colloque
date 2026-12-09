"use client";

import { createContext, useContext, useEffect, useRef } from "react";

// ── Scroll progress plumbing shared by LibraryScroll and its scenes ─────────

export type ProgressListener = (progress: number) => void;

export interface LibraryContextValue {
  subscribe: (scene: number, listener: ProgressListener) => () => void;
}

export const LibraryContext = createContext<LibraryContextValue>({
  subscribe: () => () => undefined,
});

/** Calls `listener` with the smoothed 0..1 progress of `scene` on every change. */
export function useSceneProgress(scene: number, listener: ProgressListener): void {
  const { subscribe } = useContext(LibraryContext);
  const ref = useRef(listener);
  ref.current = listener;
  useEffect(() => subscribe(scene, (p) => ref.current(p)), [subscribe, scene]);
}

/** Props marking an element that fades in at `from` and out at `to` (fractions of its scene). */
export function beat(from: number, to = 1): { "data-beat": string; style: React.CSSProperties } {
  const visible = from <= 0;
  return {
    "data-beat": `${from},${to}`,
    style: {
      opacity: visible ? 1 : 0,
      visibility: visible ? "visible" : "hidden",
      willChange: "opacity, transform",
    },
  };
}

const FADE = 0.06;

export function beatAlpha(progress: number, from: number, to: number): number {
  const fadeIn = from <= 0 ? 1 : Math.min(1, Math.max(0, (progress - from) / FADE));
  const fadeOut = to >= 1 ? 1 : Math.min(1, Math.max(0, (to - progress) / FADE));
  return Math.min(fadeIn, fadeOut);
}
