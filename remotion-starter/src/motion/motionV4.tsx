import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, F, L, ease, useEnter } from "./kit";

/**
 * Motion v4 Primitives — Architectural depth, tactile ceramic-glass surfaces,
 * collision shockwaves, and full-frame bottom progression dock.
 * All animations are strictly frame-driven (deterministic, zero CSS transitions).
 */

/* ------------------------------------------------------------------ */
/* DepthStage — Light stage with slow-drifting grid & ambient depth   */
/* ------------------------------------------------------------------ */
export const DepthStage: React.FC<{
  children: React.ReactNode;
  auraY?: number;
  dangerTint?: number; // 0..1 subtle red alert tint during problem simulations
}> = ({ children, auraY = 980, dangerTint = 0 }) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 0.18) % 64;
  const driftY = (frame * 0.12) % 64;
  const breathe = 1 + Math.sin(frame / 36) * 0.04;

  return (
    <AbsoluteFill style={{ backgroundColor: L.bg, overflow: "hidden" }}>
      {/* Subtle drifting architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15,23,42,0.038) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.038) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          backgroundPosition: `${driftX.toFixed(2)}px ${driftY.toFixed(2)}px`,
        }}
      />

      {/* Primary breathing teal radial aura */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${auraY}px, rgba(45,212,191,${(0.16 * breathe).toFixed(3)}) 0%, rgba(15,118,110,0.04) 42%, transparent 72%)`,
        }}
      />

      {/* Subtle corner ceramic light sheen */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 12% 8%, rgba(255,255,255,0.9) 0%, transparent 48%), radial-gradient(circle at 88% 92%, rgba(204,251,241,0.35) 0%, transparent 50%)",
        }}
      />

      {/* Optional red alert atmospheric tint for live bug / leak simulations */}
      {dangerTint > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% ${auraY}px, rgba(220,38,38,${(0.14 * dangerTint).toFixed(3)}) 0%, transparent 66%)`,
          }}
        />
      )}

      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* GlassCardV4 — Elevated ceramic-glass card with spring & shake      */
/* ------------------------------------------------------------------ */
export const GlassCardV4: React.FC<{
  children: React.ReactNode;
  enterAt?: number;
  shakeAt?: number;
  tone?: "default" | "teal" | "danger" | "dark";
  style?: React.CSSProperties;
}> = ({ children, enterAt = 0, shakeAt, tone = "default", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt === 0 ? 1 : spring({ frame: frame - enterAt, fps, config: { damping: 15, stiffness: 145, mass: 0.78 } });

  let shakeX = 0;
  if (shakeAt !== undefined && frame >= shakeAt && frame < shakeAt + 28) {
    const dt = frame - shakeAt;
    shakeX = Math.sin(dt * 1.85) * Math.exp(-dt / 6.5) * 14;
  }

  const palette = {
    default: {
      bg: "rgba(255,255,255,0.96)",
      border: L.border,
      shadow: "0 26px 56px -24px rgba(15,23,42,0.20), 0 4px 12px -4px rgba(15,23,42,0.06), inset 0 1px 0 rgba(255,255,255,0.95)",
    },
    teal: {
      bg: "#F0FDFA",
      border: L.teal,
      shadow: "0 26px 56px -22px rgba(15,118,110,0.28), 0 4px 12px -4px rgba(15,118,110,0.10), inset 0 1px 0 rgba(255,255,255,0.95)",
    },
    danger: {
      bg: "#FEF2F2",
      border: "#FCA5A5",
      shadow: "0 26px 56px -22px rgba(220,38,38,0.24), 0 4px 12px -4px rgba(220,38,38,0.08), inset 0 1px 0 rgba(255,255,255,0.9)",
    },
    dark: {
      bg: L.ink,
      border: "#1E293B",
      shadow: "0 34px 72px -24px rgba(15,23,42,0.48), inset 0 1px 0 rgba(255,255,255,0.08)",
    },
  }[tone];

  return (
    <div
      style={{
        borderRadius: 28,
        backgroundColor: palette.bg,
        border: `1.5px solid ${palette.border}`,
        boxShadow: palette.shadow,
        opacity: Math.min(1, p * 1.45),
        transform: `translateY(${((1 - p) * 32).toFixed(2)}px) scale(${(0.965 + p * 0.035).toFixed(4)}) translateX(${shakeX.toFixed(2)}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* ShockwaveRing — Expanding kinetic impact ring on key collisions    */
/* ------------------------------------------------------------------ */
export const ShockwaveRing: React.FC<{
  at: number;
  cx: number;
  cy: number;
  color?: string;
  maxRadius?: number;
}> = ({ at, cx, cy, color = L.teal, maxRadius = 150 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 26) return null;
  const p = ease(frame, [at, at + 26], [0, 1], EASE_IN_OUT);
  const r = 18 + p * maxRadius;
  const opacity = (1 - p) * 0.75;

  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 40 }}
    >
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={4 * (1 - p * 0.6)} opacity={opacity} />
      <circle cx={cx} cy={cy} r={r * 0.65} fill="none" stroke={color} strokeWidth={2} opacity={opacity * 0.6} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* SceneDockV4 — Bottom architectural progress & takeaway dock        */
/* Positioned at y=1410..1540 (strictly above TikTok bottom 350px UI) */
/* ------------------------------------------------------------------ */
export const SceneDockV4: React.FC<{
  step: number;
  totalSteps?: number;
  tag: string;
  headline: string;
  pill: string;
  sceneFrames?: number;
  enterAt?: number;
}> = ({ step, totalSteps = 7, tag, headline, pill, sceneFrames = 280, enterAt = 12 }) => {
  const frame = useCurrentFrame();
  const p = useEnter(enterAt, 16, 115);
  const stepFrac = interpolate(frame, [0, sceneFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const totalProgress = ((step - 1 + stepFrac) / totalSteps) * 100;

  return (
    <div
      style={{
        position: "absolute",
        top: 1410,
        left: 72,
        width: 876,
        borderRadius: 26,
        backgroundColor: L.ink,
        border: "1px solid rgba(255,255,255,0.08)",
        padding: "20px 26px",
        boxShadow: "0 30px 68px -24px rgba(15,23,42,0.52), inset 0 1px 0 rgba(255,255,255,0.1)",
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              backgroundColor: L.tealBright,
              boxShadow: "0 0 12px rgba(45,212,191,0.8)",
            }}
          />
          <span style={{ fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: L.tealBright }}>
            0{step}/0{totalSteps} · {tag}
          </span>
        </div>
        <span
          style={{
            padding: "5px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(45,212,191,0.16)",
            border: "1px solid rgba(45,212,191,0.35)",
            fontFamily: F.mono,
            fontSize: 14,
            fontWeight: 700,
            color: L.tealBright,
          }}
        >
          {pill}
        </span>
      </div>

      <div style={{ fontFamily: F.sans, fontSize: 21, color: "#F1F5F9", fontWeight: 600, lineHeight: 1.35 }}>
        {headline}
      </div>

      {/* Continuous synchronized progress bar */}
      <div style={{ height: 4, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div
          style={{
            width: `${totalProgress.toFixed(1)}%`,
            height: "100%",
            borderRadius: 99,
            background: "linear-gradient(90deg, #0F766E 0%, #2DD4BF 100%)",
          }}
        />
      </div>
    </div>
  );
};
