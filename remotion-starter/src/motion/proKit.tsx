import React from "react";
import { Sequence, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { EASE_IN_OUT, F, L, ease } from "./kit";

/**
 * proKit — motion primitives v3 (Episode 3+).
 * Focus: cinematography (camera push + punch-in), believable system UI
 * (iOS notification, server terminal), data-flow storytelling (packets on
 * curved links), and deterministic "computing" effects (digit rolls, hash
 * scramble, rejection stamps). Everything is frame-driven (no CSS transitions,
 * no Math.random) so renders are 100% deterministic.
 */

/* ------------------------------------------------------------------ */
/* CameraRig — slow push-in + short punch-in on key beats              */
/* ------------------------------------------------------------------ */
export const CameraRig: React.FC<{
  children: React.ReactNode;
  push?: number; // total slow zoom over ~9s (0.025 = 2.5%)
  punches?: number[]; // frames where a quick punch-in happens
  origin?: string;
}> = ({ children, push = 0.025, punches = [], origin = "50% 46%" }) => {
  const frame = useCurrentFrame();
  const base = 1 + ease(frame, [0, 270], [0, push], EASE_IN_OUT);
  let punch = 0;
  for (const p of punches) {
    const t = frame - p;
    if (t < 0) continue;
    const amp = t < 3 ? t / 3 : Math.exp(-(t - 3) / 9);
    punch += 0.018 * amp;
  }
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${base + punch})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Sfx helper                                                          */
/* ------------------------------------------------------------------ */
export const Sfx: React.FC<{ file: string; at: number; volume?: number }> = ({ file, at, volume = 0.13 }) => (
  <Sequence from={at} durationInFrames={40} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

/* ------------------------------------------------------------------ */
/* IosNotification — believable push banner with spring drop          */
/* ------------------------------------------------------------------ */
export const IosNotification: React.FC<{
  at: number;
  width: number;
  app: string;
  title: string;
  body: string;
  time?: string;
  iconBg?: string;
  iconText?: string;
  scale?: number;
}> = ({ at, width, app, title, body, time = "sekarang", iconBg = "#008CEB", iconText = "D", scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 150, mass: 0.8 } });
  const t = frame - at;
  const haptic = t >= 6 && t < 22 ? Math.sin(t * 2.4) * Math.exp(-(t - 6) / 5) * 4 : 0;
  if (frame < at) return null;
  const s = scale;
  return (
    <div
      style={{
        width,
        opacity: Math.min(1, p * 1.3),
        transform: `translateY(${(1 - p) * -70}px) translateX(${haptic}px) scale(${0.96 + p * 0.04})`,
        borderRadius: 30 * s,
        padding: `${20 * s}px ${22 * s}px`,
        backgroundColor: "rgba(255,255,255,0.96)",
        border: `1px solid ${L.border}`,
        boxShadow: "0 30px 60px -24px rgba(15,23,42,0.32), 0 8px 18px -10px rgba(15,23,42,0.18)",
        display: "flex",
        gap: 16 * s,
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: 54 * s,
          height: 54 * s,
          borderRadius: 14 * s,
          backgroundColor: iconBg,
          color: "#FFFFFF",
          fontFamily: F.display,
          fontWeight: 800,
          fontSize: 26 * s,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {iconText}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 17 * s, color: L.muted, letterSpacing: "0.04em" }}>
            {app.toUpperCase()}
          </span>
          <span style={{ fontFamily: F.sans, fontSize: 16 * s, color: L.muted }}>{time}</span>
        </div>
        <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 23 * s, color: L.ink, marginTop: 4 * s }}>{title}</div>
        <div style={{ fontFamily: F.sans, fontSize: 20 * s, color: L.body, marginTop: 2 * s, lineHeight: 1.35 }}>{body}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* FlowLink — curved link that draws itself + travelling data packet  */
/* ------------------------------------------------------------------ */
type Pt = [number, number];
const qPoint = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

export const FlowLink: React.FC<{
  from: Pt;
  to: Pt;
  ctrl: Pt;
  drawRange: [number, number];
  packetRange: [number, number];
  packetLabel: string;
  color?: string;
  rejected?: boolean; // packet stops short and gets bounced with an X
}> = ({ from, to, ctrl, drawRange, packetRange, packetLabel, color = L.teal, rejected = false }) => {
  const frame = useCurrentFrame();
  let len = 0;
  let prev = from;
  for (let i = 1; i <= 40; i += 1) {
    const pt = qPoint(from, ctrl, to, i / 40);
    len += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    prev = pt;
  }
  const draw = ease(frame, drawRange, [0, 1], EASE_IN_OUT);
  const stopT = rejected ? 0.86 : 1;
  const tp = ease(frame, packetRange, [0, stopT], EASE_IN_OUT);
  const [px, py] = qPoint(from, ctrl, to, tp);
  const arrived = frame >= packetRange[1];
  const after = frame - packetRange[1];
  const packetOpacity =
    frame < packetRange[0] ? 0 : arrived ? 1 - ease(after, [0, 10], [0, 1]) : ease(frame, [packetRange[0], packetRange[0] + 6], [0, 1]);
  const bounceX = rejected && arrived ? -ease(after, [0, 10], [0, 26]) : 0;
  const ring = ease(after, [0, 18], [0, 1]);

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", zIndex: 5 }}
    >
      <path
        d={`M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${to[0]} ${to[1]}`}
        fill="none"
        stroke={color}
        strokeOpacity={0.55}
        strokeWidth={3}
        strokeDasharray={`${len}`}
        strokeDashoffset={len * (1 - draw)}
        strokeLinecap="round"
      />
      {draw > 0.02 && (
        <path
          d={`M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${to[0]} ${to[1]}`}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeDasharray="2 14"
          strokeDashoffset={-frame * 1.6}
          strokeLinecap="round"
          opacity={draw}
        />
      )}
      {packetOpacity > 0.01 && (
        <g transform={`translate(${px + bounceX}, ${py})`} opacity={packetOpacity}>
          <rect x={-58} y={-22} width={116} height={44} rx={22} fill={color} />
          <text
            x={0}
            y={7}
            textAnchor="middle"
            fontFamily={F.mono}
            fontWeight={700}
            fontSize={19}
            fill="#FFFFFF"
          >
            {packetLabel}
          </text>
        </g>
      )}
      {arrived && !rejected && ring < 1 && (
        <circle cx={to[0]} cy={to[1]} r={10 + ring * 34} fill="none" stroke={color} strokeWidth={3} opacity={1 - ring} />
      )}
      {arrived && rejected && (
        <g transform={`translate(${qPoint(from, ctrl, to, stopT)[0] + 18}, ${qPoint(from, ctrl, to, stopT)[1]})`}>
          <circle r={24} fill="#DC2626" opacity={ease(after, [0, 6], [0, 1])} />
          <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={ease(after, [0, 6], [0, 1])} />
        </g>
      )}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* TerminalLog — server log with typed lines + status tones           */
/* ------------------------------------------------------------------ */
export type LogTone = "info" | "muted" | "ok" | "err";
const TONE_COLOR: Record<LogTone, string> = {
  info: "#E2E8F0",
  muted: "#94A3B8",
  ok: "#2DD4BF",
  err: "#F87171",
};

export const TerminalLog: React.FC<{
  title: string;
  width: number;
  lines: Array<{ at: number; text: string; tone: LogTone }>;
}> = ({ title, width, lines }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        width,
        borderRadius: 26,
        backgroundColor: L.ink,
        boxShadow: "0 36px 80px -28px rgba(15,23,42,0.45)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "14px 22px",
          borderBottom: "1px solid #1E293B",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: c }} />
          ))}
        </div>
        <span style={{ fontFamily: F.mono, fontSize: 16, color: "#94A3B8" }}>{title}</span>
        <span style={{ fontFamily: F.mono, fontSize: 14, color: L.tealBright }}>● LIVE</span>
      </div>
      <div style={{ padding: "18px 24px", fontFamily: F.mono, fontSize: 19.5, lineHeight: 1.7, minHeight: 60 }}>
        {lines.map((ln, i) => {
          if (frame < ln.at) return null;
          const chars = Math.floor(ease(frame, [ln.at, ln.at + 12], [0, ln.text.length]));
          const lastVisible = lines.filter((l) => frame >= l.at).length - 1 === i;
          return (
            <div key={i} style={{ color: TONE_COLOR[ln.tone], whiteSpace: "pre" }}>
              {ln.text.slice(0, chars)}
              {lastVisible && frame % 16 < 9 && <span style={{ color: L.tealBright }}>▍</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* RollingDigits — deterministic slot-machine digits                  */
/* ------------------------------------------------------------------ */
export const RollingDigits: React.FC<{
  value: string;
  start: number;
  end: number;
  seed: string;
  color?: string;
  size?: number;
}> = ({ value, start, end, seed, color = L.teal, size = 44 }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", gap: 6 }}>
      {value.split("").map((ch, i) => {
        const lockAt = end - (value.length - 1 - i) * 5;
        const rolling = frame >= start && frame < lockAt;
        const shown =
          frame < start ? "·" : rolling ? String(Math.floor(random(`${seed}-${i}-${Math.floor(frame / 2)}`) * 10)) : ch;
        const locked = frame >= lockAt;
        return (
          <span
            key={i}
            style={{
              width: size * 0.82,
              height: size * 1.2,
              borderRadius: 12,
              backgroundColor: locked ? color : L.bg,
              border: `1.5px solid ${locked ? color : L.border}`,
              color: locked ? "#FFFFFF" : L.ink,
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: size * 0.72,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(${rolling ? (frame % 2 === 0 ? -2 : 2) : 0}px)`,
            }}
          >
            {shown}
          </span>
        );
      })}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* HashScramble — base64/hex that resolves left-to-right              */
/* ------------------------------------------------------------------ */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export const HashScramble: React.FC<{
  text: string;
  start: number;
  end: number;
  seed: string;
  resolvedColor?: string;
  scrambleColor?: string;
}> = ({ text, start, end, seed, resolvedColor = L.teal, scrambleColor = L.muted }) => {
  const frame = useCurrentFrame();
  const reveal = Math.floor(ease(frame, [start, end], [0, text.length]));
  return (
    <span>
      {text.split("").map((ch, i) => {
        if (frame < start) return <span key={i} style={{ color: L.border }}>·</span>;
        if (i < reveal) return <span key={i} style={{ color: resolvedColor }}>{ch}</span>;
        const r = B64[Math.floor(random(`${seed}-${i}-${Math.floor(frame / 2)}`) * B64.length)];
        return (
          <span key={i} style={{ color: scrambleColor }}>
            {r}
          </span>
        );
      })}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* StampBadge — rubber-stamp slam for rejections / approvals          */
/* ------------------------------------------------------------------ */
export const StampBadge: React.FC<{ at: number; label: string; color?: string; rotate?: number }> = ({
  at,
  label,
  color = "#DC2626",
  rotate = -8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
  return (
    <div
      style={{
        padding: "8px 16px",
        borderRadius: 10,
        border: `3px solid ${color}`,
        color,
        fontFamily: F.mono,
        fontWeight: 700,
        fontSize: 20,
        letterSpacing: "0.12em",
        backgroundColor: "rgba(255,255,255,0.9)",
        opacity: Math.min(1, p * 1.4),
        transform: `rotate(${rotate}deg) scale(${1.7 - p * 0.7})`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
};
