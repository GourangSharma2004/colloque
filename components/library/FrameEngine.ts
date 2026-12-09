// Loads, caches and draws the scroll-scrubbed library frame sequences.
// Only the current scene ±1 is kept decoded; other scenes are fetched into
// the HTTP cache in the background so they decode quickly when reached.

export interface FrameSet {
  basePath: string;
  width: number;
  height: number;
  counts: readonly number[];
}

interface EngineOptions {
  stillsOnly: boolean;
  stillFraction: number;
  readyFrames: number;
  onProgress: (fraction: number) => void;
  onReady: () => void;
}

const MAX_DECODES = 6;
const MAX_PREFETCH = 3;

export class FrameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly set: FrameSet;
  private readonly opts: EngineOptions;
  private readonly images: (HTMLImageElement | null)[][];
  private readonly failed: Set<string> = new Set();
  private readonly pending: Set<string> = new Set();
  private readonly prefetched: boolean[];
  private center = 0;
  private active = 0;
  private prefetching = false;
  private readyFired = false;
  private destroyed = false;
  private lastKey = "";
  private lastImage: HTMLImageElement | null = null;
  private request: [number, number] = [0, 0];

  constructor(canvas: HTMLCanvasElement, set: FrameSet, opts: EngineOptions) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.set = set;
    this.opts = opts;
    this.images = set.counts.map((n) => new Array<HTMLImageElement | null>(n).fill(null));
    this.prefetched = set.counts.map(() => false);
    this.pump();
  }

  get sceneCount(): number {
    return this.set.counts.length;
  }

  url(scene: number, index: number): string {
    return `${this.set.basePath}/scene-${scene + 1}/${String(index + 1).padStart(4, "0")}.webp`;
  }

  stillIndex(scene: number): number {
    return Math.round(this.opts.stillFraction * (this.set.counts[scene] - 1));
  }

  setCenter(scene: number): void {
    if (scene === this.center) return;
    this.center = scene;
    if (!this.opts.stillsOnly) {
      this.images.forEach((frames, s) => {
        if (this.inWindow(s)) return;
        for (let i = 0; i < frames.length; i++) frames[i] = null;
      });
    }
    this.pump();
  }

  resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(window.innerWidth * dpr);
    const h = Math.round(window.innerHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (this.lastImage) this.paint(this.lastImage);
  }

  /** Draw the frame at `fraction` (0..1) of `scene`, holding the nearest loaded frame if needed. */
  draw(scene: number, fraction: number): void {
    this.request = [scene, fraction];
    const count = this.set.counts[scene];
    const target = this.targetIndex(scene, fraction);
    const frames = this.images[scene];
    let index = -1;
    for (let d = 0; d < count; d++) {
      if (target - d >= 0 && frames[target - d]) { index = target - d; break; }
      if (target + d < count && frames[target + d]) { index = target + d; break; }
    }
    if (index < 0) return;
    const key = `${scene}:${index}`;
    if (key === this.lastKey) return;
    const img = frames[index];
    if (!img) return;
    this.lastKey = key;
    this.lastImage = img;
    this.paint(img);
  }

  destroy(): void {
    this.destroyed = true;
    this.images.forEach((frames) => frames.fill(null));
    this.lastImage = null;
  }

  // ── internals ──────────────────────────────────────────────────────────────

  private paint(img: HTMLImageElement): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const iw = img.naturalWidth || this.set.width;
    const ih = img.naturalHeight || this.set.height;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  private targetIndex(scene: number, fraction: number): number {
    if (this.opts.stillsOnly) return this.stillIndex(scene);
    return Math.round(Math.min(1, Math.max(0, fraction)) * (this.set.counts[scene] - 1));
  }

  private inWindow(scene: number): boolean {
    return this.opts.stillsOnly || Math.abs(scene - this.center) <= 1;
  }

  private windowOrder(): number[] {
    if (this.opts.stillsOnly) {
      const order = [this.center];
      for (let s = 0; s < this.sceneCount; s++) if (s !== this.center) order.push(s);
      return order;
    }
    return [this.center, this.center + 1, this.center - 1].filter((s) => s >= 0 && s < this.sceneCount);
  }

  private nextJob(): [number, number] | null {
    for (const s of this.windowOrder()) {
      if (this.opts.stillsOnly) {
        const i = this.stillIndex(s);
        const k = `${s}:${i}`;
        if (!this.images[s][i] && !this.pending.has(k) && !this.failed.has(k)) return [s, i];
        continue;
      }
      const frames = this.images[s];
      const n = frames.length;
      // Load outward from where the viewer will see this scene first:
      // the requested frame for the current scene, the start of the next, the end of the previous.
      const start =
        s === this.request[0]
          ? this.targetIndex(s, this.request[1])
          : s > this.request[0]
            ? 0
            : n - 1;
      for (let d = 0; d < n; d++) {
        for (const i of d === 0 ? [start] : [start - d, start + d]) {
          if (i < 0 || i >= n) continue;
          const k = `${s}:${i}`;
          if (!frames[i] && !this.pending.has(k) && !this.failed.has(k)) return [s, i];
        }
      }
    }
    return null;
  }

  private pump(): void {
    if (this.destroyed) return;
    while (this.active < MAX_DECODES) {
      const job = this.nextJob();
      if (!job) break;
      this.load(job[0], job[1]);
    }
    if (this.active === 0 && !this.opts.stillsOnly && this.readyFired) void this.prefetchNext();
  }

  private load(scene: number, index: number): void {
    const key = `${scene}:${index}`;
    this.pending.add(key);
    this.active++;
    const img = new Image();
    img.decoding = "async";
    img.src = this.url(scene, index);
    img
      .decode()
      .then(() => {
        if (this.destroyed || !this.inWindow(scene)) return;
        this.images[scene][index] = img;
        // Re-resolve the requested frame so a newly decoded (closer) frame shows even when scroll is idle.
        if (scene === this.request[0]) this.draw(this.request[0], this.request[1]);
      })
      .catch(() => {
        this.failed.add(key);
      })
      .finally(() => {
        this.pending.delete(key);
        this.active--;
        this.reportProgress();
        this.pump();
      });
  }

  private reportProgress(): void {
    if (this.readyFired) return;
    let needed: number[];
    if (this.opts.stillsOnly) {
      needed = [this.stillIndex(0)];
    } else {
      const n = Math.min(this.opts.readyFrames, this.set.counts[0]);
      needed = Array.from({ length: n }, (_, i) => i);
    }
    const done = needed.filter((i) => this.images[0][i] || this.failed.has(`0:${i}`)).length;
    this.opts.onProgress(done / needed.length);
    if (done >= needed.length) {
      this.readyFired = true;
      this.opts.onReady();
    }
  }

  private async prefetchNext(): Promise<void> {
    if (this.prefetching || this.destroyed) return;
    const scene = this.prefetched.findIndex((done, s) => !done && !this.inWindow(s));
    if (scene < 0) return;
    this.prefetching = true;
    const count = this.set.counts[scene];
    let next = 0;
    const worker = async () => {
      while (!this.destroyed && next < count) {
        const i = next++;
        try {
          await fetch(this.url(scene, i), { cache: "force-cache" });
        } catch {
          // Network hiccup — the frame will be fetched again when it is needed.
        }
      }
    };
    await Promise.all(Array.from({ length: MAX_PREFETCH }, worker));
    this.prefetched[scene] = true;
    this.prefetching = false;
    this.pump();
  }
}
