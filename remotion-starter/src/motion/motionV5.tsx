import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, F, L, ease } from "./kit";

/**
 * Motion v5 Primitives — High-retention explainer mechanics extracted via `battanacandadu`:
 * 1. WordHighlightCaption  — word-by-word active speech emphasis (synced per frame)
 * 2. NleTimelineTrack      — sweeping white/teal playhead across CAPTION/VIDEO/MUSIC/SFX tracks
 * 3. TypewriterCopyBox     — live prompt/spec typewriter ending with Copy -> Tersalin! flip
 * 4. SideBySideSync        — dual 9:16 cards synced to one live frame ruler ("tempo & transisi = sama")
 *
 * Supports both battana Light Mode ("light") and reference-style Dark Mode ("dark").
 */

export type MotionThemeMode = "light" | "dark";

export const V5_PALETTE = {
  light: {
    bg: L.bg,
    card: "rgba(255,255,255,0.97)",
    cardAlt: "#F1F5F9",
    border: L.border,
    ink: L.ink,
    muted: L.muted,
    body: L.body,
    accent: L.teal,
    accentSoft: "#CCFBF1",
    accentBright: L.tealBright,
    headlineGradient: "linear-gradient(90deg, #0F766E 0%, #0EA5E9 100%)",
  },
  dark: {
    bg: "#0B0D12",
    card: "#131722",
    cardAlt: "#1B2130",
    border: "rgba(255,255,255,0.10)",
    ink: "#F8FAFC",
    muted: "#94A3B8",
    body: "#CBD5E1",
    accent: "#2DD4BF",
    accentSoft: "rgba(45,212,191,0.14)",
    accentBright: "#67E8F9",
    headlineGradient: "linear-gradient(90deg, #93C5FD 0%, #67E8F9 48%, #FDBA74 100%)",
  },
} as const;

/* ------------------------------------------------------------------ */
/* 1. WordHighlightCaption — Kinetic active-word bottom caption       */
/* Positioned at top: 1520 (above TikTok 350px bottom overlay margin) */
/* ------------------------------------------------------------------ */
export interface TimedPhrase {
  startFrame: number;
  endFrame: number;
  words: string[];
  highlightWords?: string[];
}

export const WordHighlightCaption: React.FC<{
  phrases: TimedPhrase[];
  mode?: MotionThemeMode;
  top?: number;
}> = ({ phrases, mode = "light", top = 1495 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = phrases.find((p) => frame >= p.startFrame && frame <= p.endFrame);
  if (!active) return null;

  const span = Math.max(1, active.endFrame - active.startFrame);
  const progress = Math.min(0.999, Math.max(0, (frame - active.startFrame) / span));
  const activeWordIdx = Math.floor(progress * active.words.length);
  const pop = spring({ frame: frame - active.startFrame, fps, config: { damping: 16, stiffness: 200, mass: 0.6 } });
  const p = V5_PALETTE[mode];

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 64,
        right: 120,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "8px 12px",
        padding: "14px 22px",
        borderRadius: 20,
        backgroundColor: mode === "light" ? "rgba(15,23,42,0.92)" : "rgba(19,23,34,0.88)",
        border: "1px solid rgba(255,255,255,0.10)",
        boxShadow: "0 20px 44px -18px rgba(15,23,42,0.5)",
        transform: `scale(${(0.92 + pop * 0.08).toFixed(4)}) translateY(${((1 - pop) * 14).toFixed(2)}px)`,
        opacity: Math.min(1, pop * 1.5),
        zIndex: 50,
      }}
    >
      {active.words.map((word, idx) => {
        const isCurrent = idx === activeWordIdx;
        const isPassed = idx < activeWordIdx;
        const isSpecial = active.highlightWords?.some((hw) =>
          word.toLowerCase().includes(hw.toLowerCase())
        );

        return (
          <span
            key={`${idx}-${word}`}
            style={{
              fontFamily: F.display,
              fontWeight: 800,
              fontSize: 34,
              lineHeight: 1.15,
              color: isCurrent
                ? "#FDBA74"
                : isSpecial
                  ? p.accentBright
                  : isPassed
                    ? "#FFFFFF"
                    : "rgba(255,255,255,0.52)",
              transform: isCurrent ? "scale(1.07)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. NleTimelineTrack — Multi-track beat & SFX sweep visualizer      */
/* ------------------------------------------------------------------ */
export const NleTimelineTrack: React.FC<{
  mode?: MotionThemeMode;
  sweepRange?: [number, number];
  captionBlocks: Array<{ label: string; wPct: number }>;
  pills: Array<{ label: string; activateAt: number }>;
  beatCount?: number;
  style?: React.CSSProperties;
}> = ({
  mode = "light",
  sweepRange = [24, 156],
  captionBlocks,
  pills,
  beatCount = 16,
  style,
}) => {
  const frame = useCurrentFrame();
  const sweepP = ease(frame, sweepRange, [0, 1], EASE_IN_OUT);
  const p = V5_PALETTE[mode];

  return (
    <div
      style={{
        width: 876,
        borderRadius: 26,
        backgroundColor: mode === "light" ? L.ink : p.card,
        border: `1.5px solid ${mode === "light" ? "#1E293B" : p.border}`,
        padding: "22px 24px",
        boxShadow: "0 30px 70px -24px rgba(15,23,42,0.5)",
        ...style,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ fontFamily: F.mono, fontSize: 14, color: "#94A3B8" }}>
          timeline · hasil bedah frame-by-frame
        </span>
        <span style={{ fontFamily: F.mono, fontSize: 14, color: p.accentBright, fontWeight: 700 }}>
          {Math.round(sweepP * 100)}% SCANNED
        </span>
      </div>

      {/* Multi-track grid with moving vertical white playhead */}
      <div
        style={{
          position: "relative",
          borderRadius: 16,
          backgroundColor: "rgba(0,0,0,0.28)",
          padding: "14px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {/* Vertical sweeping playhead */}
        <div
          style={{
            position: "absolute",
            top: 6,
            bottom: 6,
            left: `calc(${(sweepP * 92 + 4).toFixed(2)}%)`,
            width: 3,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 14px rgba(255,255,255,0.85)",
            zIndex: 10,
          }}
        />

        {/* CAPTION TRACK */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 84, fontFamily: F.mono, fontSize: 12.5, color: "#94A3B8" }}>CAPTION</span>
          <div style={{ flex: 1, display: "flex", gap: 6 }}>
            {captionBlocks.map((b, i) => (
              <div
                key={`${b.label}-${i}`}
                style={{
                  width: `${b.wPct}%`,
                  padding: "6px 8px",
                  borderRadius: 8,
                  backgroundColor: "rgba(103,232,249,0.16)",
                  border: "1px solid rgba(103,232,249,0.35)",
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: "#E0F2FE",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {b.label}
              </div>
            ))}
          </div>
        </div>

        {/* MUSIK & BEAT MARKERS */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 84, fontFamily: F.mono, fontSize: 12.5, color: "#94A3B8" }}>MUSIK</span>
          <div
            style={{
              flex: 1,
              height: 30,
              borderRadius: 8,
              backgroundColor: "rgba(45,212,191,0.10)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 10px",
            }}
          >
            {Array.from({ length: beatCount }).map((_, idx) => {
              const barFrac = idx / Math.max(1, beatCount - 1);
              const hit = sweepP >= barFrac;
              const barH = 8 + ((idx * 17) % 14);
              return (
                <div
                  key={idx}
                  style={{
                    width: 6,
                    height: barH,
                    borderRadius: 4,
                    backgroundColor: hit ? "#2DD4BF" : "#334155",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* SFX DOTS */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 84, fontFamily: F.mono, fontSize: 12.5, color: "#94A3B8" }}>SFX</span>
          <div style={{ flex: 1, height: 18, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px" }}>
            {Array.from({ length: 12 }).map((_, idx) => {
              const lit = sweepP >= idx / 11;
              return (
                <span
                  key={idx}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: lit ? "#FDBA74" : "#334155",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Sequential feature pills lit up as playhead crosses */}
      <div style={{ marginTop: 16, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
        {pills.map((pill) => {
          const active = frame >= pill.activateAt;
          return (
            <span
              key={pill.label}
              style={{
                padding: "7px 14px",
                borderRadius: 999,
                backgroundColor: active ? "rgba(45,212,191,0.18)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${active ? "#2DD4BF" : "rgba(255,255,255,0.12)"}`,
                fontFamily: F.mono,
                fontSize: 14,
                fontWeight: 700,
                color: active ? "#FFFFFF" : "#64748B",
                whiteSpace: "nowrap",
              }}
            >
              • {pill.label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. TypewriterCopyBox — Typing prompt/spec -> Copy -> Tersalin ✓    */
/* ------------------------------------------------------------------ */
export const TypewriterCopyBox: React.FC<{
  title: string;
  text: string;
  typeRange?: [number, number];
  clickAt?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({ title, text, typeRange = [18, 92], clickAt = 112, width = 876, style }) => {
  const frame = useCurrentFrame();
  const visibleChars = Math.floor(
    interpolate(frame, typeRange, [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const copied = frame >= clickAt;

  return (
    <div
      style={{
        width,
        borderRadius: 26,
        backgroundColor: L.ink,
        border: "1.5px solid #1E293B",
        padding: "22px 26px",
        boxShadow: "0 30px 70px -24px rgba(15,23,42,0.5)",
        ...style,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: L.tealBright }}>{title}</span>
        <span style={{ fontFamily: F.mono, fontSize: 13, color: "#94A3B8" }}>READY TO REBUILD</span>
      </div>

      <div
        style={{
          minHeight: 168,
          borderRadius: 16,
          backgroundColor: "#0B0F19",
          border: "1px solid rgba(255,255,255,0.08)",
          padding: "16px 18px",
          fontFamily: F.mono,
          fontSize: 16.5,
          lineHeight: 1.6,
          color: "#E2E8F0",
          whiteSpace: "pre-wrap",
        }}
      >
        {text.slice(0, visibleChars)}
        {frame % 16 < 9 && <span style={{ color: L.tealBright }}>▌</span>}
      </div>

      <div
        style={{
          marginTop: 16,
          padding: "14px 20px",
          borderRadius: 14,
          backgroundColor: copied ? "#16A34A" : "#FFFFFF",
          color: copied ? "#FFFFFF" : L.ink,
          fontFamily: F.display,
          fontWeight: 800,
          fontSize: 20,
          textAlign: "center",
        }}
      >
        {copied ? "✓ Tersalin" : "Copy Prompt & Spec"}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. SideBySideSync — Dual frame comparison + synced cut ruler       */
/* ------------------------------------------------------------------ */
export const SideBySideSync: React.FC<{
  leftLabel: string;
  rightLabel: string;
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  tickCount?: number;
  badgeText?: string;
  style?: React.CSSProperties;
}> = ({
  leftLabel,
  rightLabel,
  leftContent,
  rightContent,
  tickCount = 12,
  badgeText = "tempo & transisi = sama",
  style,
}) => {
  const frame = useCurrentFrame();
  const rulerP = (frame % 120) / 120;

  return (
    <div style={{ width: 876, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, ...style }}>
      <div style={{ width: "100%", display: "flex", gap: 18 }}>
        {[
          { label: leftLabel, body: leftContent, accent: "#94A3B8" },
          { label: rightLabel, body: rightContent, accent: L.tealBright },
        ].map((col) => (
          <div
            key={col.label}
            style={{
              flex: 1,
              borderRadius: 24,
              backgroundColor: L.ink,
              border: `1.5px solid ${col.accent}`,
              padding: "16px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 13.5, fontWeight: 700, color: col.accent, textAlign: "center" }}>
              {col.label}
            </div>
            {col.body}
          </div>
        ))}
      </div>

      {/* Synced cut tick ruler */}
      <div
        style={{
          width: "82%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 16px",
        }}
      >
        {Array.from({ length: tickCount }).map((_, i) => {
          const near = Math.abs(i / Math.max(1, tickCount - 1) - rulerP) < 0.14;
          return (
            <div
              key={i}
              style={{
                width: near ? 4 : 2,
                height: near ? 22 : 14,
                borderRadius: 4,
                backgroundColor: near ? L.tealBright : "#64748B",
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          padding: "8px 22px",
          borderRadius: 999,
          background: "linear-gradient(90deg, #0F766E 0%, #0EA5E9 100%)",
          color: "#FFFFFF",
          fontFamily: F.mono,
          fontSize: 16,
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        {badgeText}
      </div>
    </div>
  );
};
