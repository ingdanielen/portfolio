"use client";

import { useEffect, useRef } from "react";

export interface NoiseOverlayProps {
  /** Opacidad del canal alpha por píxel del patrón (0–1) */
  intensity?: number;
  /** Opacidad global del lienzo */
  opacity?: number;
  mixBlendMode?: React.CSSProperties["mixBlendMode"];
  /** Grano que se refresca suavemente (se desactiva con prefers-reduced-motion) */
  animated?: boolean;
  className?: string;
}

const TILE = 160;

function buildTile(intensity: number): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = TILE;
  tile.height = TILE;
  const tctx = tile.getContext("2d");
  if (!tctx) return tile;
  const imageData = tctx.createImageData(TILE, TILE);
  const d = imageData.data;
  const a = Math.round(Math.min(1, Math.max(0, intensity)) * 255);
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() * 255;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = a;
  }
  tctx.putImageData(imageData, 0, 0);
  return tile;
}

export function NoiseOverlay({
  intensity = 0.38,
  opacity = 0.11,
  mixBlendMode = "overlay",
  animated = true,
  className = "",
}: NoiseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileRef = useRef<HTMLCanvasElement | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    tileRef.current = null;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const runAnimated = animated && !reduced;

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!tileRef.current) tileRef.current = buildTile(intensity);
      const pattern = ctx.createPattern(tileRef.current, "repeat");
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const refreshTile = () => {
      tileRef.current = buildTile(intensity);
      paint();
    };

    refreshTile();

    const onResize = () => paint();
    window.addEventListener("resize", onResize, { passive: true });

    if (runAnimated) {
      intervalRef.current = setInterval(refreshTile, 220);
    }

    document.body.classList.add("has-site-noise");

    return () => {
      window.removeEventListener("resize", onResize);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.body.classList.remove("has-site-noise");
    };
  }, [intensity, animated]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`fixed inset-0 pointer-events-none select-none z-[2] ${className}`}
      style={{
        opacity,
        mixBlendMode,
      }}
    />
  );
}
