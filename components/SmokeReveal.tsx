"use client";

import { useEffect, useRef } from "react";

/**
 * Hover (or tap/drag on phones) the halftone portrait → the real colour photo
 * shows through a soft, smoky trail that drifts and fades, like ink in water.
 *
 * How it works (one <canvas> on top of the halftone image):
 *  1. Each pointer move spawns a few soft "puffs" (particles).
 *  2. Every frame the puffs drift, swell and fade; they're painted as blurry
 *     radial blobs to build a mask.
 *  3. The colour photo is drawn with `source-in`, so it only appears inside the mask.
 *
 * Other components can trigger it too: dispatch a "smoke" CustomEvent on the hero
 * <section> with { x, y } in page (client) coordinates. The phone guide uses this.
 *
 * Off for reduced motion. The canvas is decorative (aria-hidden);
 * the <img> beneath carries the alt text.
 */

type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number; seed: number };
export type SmokeEventDetail = { x: number; y: number };

export default function SmokeReveal({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    const hero = box?.closest("section");
    const photoEl = box?.querySelector<HTMLImageElement>("img");
    if (!canvas || !box || !hero || !photoEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = src;

    const puffs: Puff[] = [];
    let raf = 0;
    let running = false;
    let last: { x: number; y: number } | null = null;
    let dpr = 1;

    // Keep the canvas pixel size in step with its box (sharp on retina, capped for speed).
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.clientWidth * dpr);
      canvas.height = Math.round(box.clientHeight * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);

    /** Where the photo is drawn inside the box: reads the <img>'s object-fit / object-position,
        so it matches on phones (cover) and desktop (contain) automatically. */
    const photoRect = () => {
      const cs = getComputedStyle(photoEl);
      const [px, py] = cs.objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
      const cw = canvas.width, ch = canvas.height;
      const fit = cs.objectFit === "cover" ? Math.max : Math.min;
      const s = fit(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      return { x: (cw - w) * px, y: (ch - h) * py, w, h };
    };

    const spawn = (x: number, y: number, speed: number) => {
      const count = Math.min(4, 1 + Math.floor(speed / 18));
      for (let i = 0; i < count; i++) {
        puffs.push({
          x: x + (Math.random() - 0.5) * 18 * dpr,
          y: y + (Math.random() - 0.5) * 18 * dpr,
          vx: (Math.random() - 0.5) * 0.6 * dpr,
          vy: (-0.25 - Math.random() * 0.45) * dpr, // smoke rises
          r: (26 + Math.random() * 22) * dpr,
          life: 1,
          seed: Math.random() * 1000,
        });
      }
      if (puffs.length > 140) puffs.splice(0, puffs.length - 140);
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };

    /** Smoke at a page position, if it's over the photo. `burst` = a tap (several puffs at once). */
    const at = (clientX: number, clientY: number, burst = false) => {
      const r = canvas.getBoundingClientRect();
      // Account for any CSS scale on the hero (it shrinks as About slides over).
      const x = (clientX - r.left) * (canvas.width / r.width);
      const y = (clientY - r.top) * (canvas.height / r.height);
      const pr = img.naturalWidth ? photoRect() : null;
      const over =
        !!pr && x >= Math.max(0, pr.x) && x <= Math.min(canvas.width, pr.x + pr.w) &&
        y >= Math.max(0, pr.y) && y <= Math.min(canvas.height, pr.y + pr.h);
      if (!over) { last = null; return; }
      if (burst) { spawn(x, y, 80); spawn(x, y, 80); last = null; return; }
      const speed = last ? Math.hypot(x - last.x, y - last.y) / dpr : 0;
      last = { x, y };
      spawn(x, y, speed);
    };

    const onMove = (e: PointerEvent) => at(e.clientX, e.clientY);
    const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse") at(e.clientX, e.clientY, true); };
    const onLeave = () => { last = null; };
    const onSmoke = (e: Event) => {
      const d = (e as CustomEvent<SmokeEventDetail>).detail;
      if (d) at(d.x, d.y);
    };

    let t = 0;
    function frame() {
      t += 0.016;
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      // 1) Mask: soft puffs that wobble (water-like), rise, swell and fade.
      ctx!.globalCompositeOperation = "source-over";
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.vx += Math.sin(t * 2 + p.seed) * 0.03 * dpr; // gentle turbulence
        p.x += p.vx;
        p.y += p.vy;
        p.r *= 1.008; // keep the reveal small, it only swells a little
        p.life -= 0.012;
        if (p.life <= 0) { puffs.splice(i, 1); continue; }
        const a = Math.min(1, p.life * 1.3) * 0.7;
        const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(0.55, `rgba(0,0,0,${a * 0.6})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // 2) Colour photo, kept only where the mask is.
      if (img.complete && img.naturalWidth) {
        ctx!.globalCompositeOperation = "source-in";
        const pr = photoRect();
        ctx!.drawImage(img, pr.x, pr.y, pr.w, pr.h);
        ctx!.globalCompositeOperation = "source-over";
      }

      if (puffs.length) raf = requestAnimationFrame(frame);
      else { running = false; ctx!.clearRect(0, 0, canvas!.width, canvas!.height); }
    }

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("smoke", onSmoke);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("smoke", onSmoke);
    };
  }, [src]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
