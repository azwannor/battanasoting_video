import React from "react";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const montserrat = loadMontserrat("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});
const inter = loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] });

/** Light palette taken 1:1 from battana.maningo.id (light mode). */
export const L = {
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  ink: "#0F172A",
  body: "#475569",
  muted: "#94A3B8",
  border: "#E2E8F0",
  teal: "#0F766E",
  tealBright: "#2DD4BF",
  mint: "#CCFBF1",
  mintSoft: "#F0FDFA",
} as const;

export const F = {
  display: montserrat.fontFamily,
  sans: inter.fontFamily,
  mono: mono.fontFamily,
} as const;

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export const m = (file: string) => staticFile(`motion/${file}`);

export const ease = (
  frame: number,
  range: [number, number],
  out: [number, number],
  easing = EASE
) =>
  interpolate(frame, range, out, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/* ------------------------------------------------------------------ */
/* Background: the site's own light CAD grid + soft mint aura          */
/* ------------------------------------------------------------------ */
export const LightStage: React.FC<{
  children?: React.ReactNode;
  auraX?: number;
  auraY?: number;
}> = ({ children, auraX = 540, auraY = 1050 }) => {
  const frame = useCurrentFrame();
  const drift = frame * 0.35;
  return (
    <AbsoluteFill style={{ backgroundColor: L.bg, overflow: "hidden", fontFamily: F.sans }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, rgba(15,23,42,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.045) 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          backgroundPosition: `0px ${-drift}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: auraX - 520,
          top: auraY - 520 + Math.sin(frame / 40) * 14,
          width: 1040,
          height: 1040,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(45,212,191,0.20) 0%, rgba(204,251,241,0.28) 38%, rgba(248,250,252,0) 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -260,
          top: -200,
          width: 760,
          height: 760,
          borderRadius: 9999,
          background: "radial-gradient(circle, rgba(15,118,110,0.07) 0%, rgba(248,250,252,0) 70%)",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */
export const Kicker: React.FC<{ index: string; label: string; delay?: number; align?: "left" | "center" }> = ({
  index,
  label,
  delay = 2,
  align = "left",
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame - delay, [0, 18], [0, 1]);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: align === "center" ? "center" : "flex-start",
        gap: 16,
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        fontFamily: F.mono,
        fontSize: 24,
        fontWeight: 700,
        letterSpacing: "0.16em",
        color: L.teal,
      }}
    >
      <span>{index}</span>
      <span style={{ width: 44 * p, height: 2, backgroundColor: L.teal, borderRadius: 2 }} />
      <span style={{ color: L.body }}>{label}</span>
    </div>
  );
};

export const Headline: React.FC<{
  lines: string[];
  accentLine?: number;
  delay?: number;
  size?: number;
  align?: "left" | "center";
}> = ({ lines, accentLine = 1, delay = 4, size = 92, align = "left" }) => {
  const frame = useCurrentFrame();
  let wordIdx = 0;
  return (
    <div
      style={{
        fontFamily: F.display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: "-0.035em",
        textAlign: align,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{ color: li === accentLine ? L.teal : L.ink }}>
          {line.split(" ").map((w, wi) => {
            const i = wordIdx++;
            const p = ease(frame - delay - i * 3, [0, 22], [0, 1]);
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  overflow: "hidden",
                  verticalAlign: "top",
                  paddingBottom: "0.1em",
                  marginRight: "0.24em",
                }}
              >
                <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 112}%)` }}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Standard top title block, kept inside TikTok safe area. */
export const TitleBlock: React.FC<{
  index: string;
  label: string;
  lines: string[];
  size?: number;
}> = ({ index, label, lines, size }) => (
  <div style={{ position: "absolute", top: 170, left: 84, right: 120, display: "flex", flexDirection: "column", gap: 22 }}>
    <Kicker index={index} label={label} />
    <Headline lines={lines} size={size} />
  </div>
);

/* ------------------------------------------------------------------ */
/* Device frames                                                       */
/* ------------------------------------------------------------------ */
const STATUS_CSS = 47; // iPhone status bar height in CSS px
export const phoneScreenH = (w: number) => (w * (844 + STATUS_CSS)) / 390;

export const Phone: React.FC<{
  width: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  darkStatus?: number;
}> = ({ width, children, style, darkStatus = 0 }) => {
  const s = width / 390;
  const bezel = Math.round(11 * s * 1.1);
  const h = phoneScreenH(width);
  const statusH = STATUS_CSS * s;
  const statusColor = darkStatus > 0.5 ? "#FFFFFF" : L.ink;
  return (
    <div
      style={{
        width: width + bezel * 2,
        height: h + bezel * 2,
        padding: bezel,
        borderRadius: 64 * s + bezel,
        background: "linear-gradient(150deg, #F1F4F8 0%, #CBD3DD 45%, #E7EBF0 100%)",
        boxShadow:
          "0 60px 120px -30px rgba(15,23,42,0.38), 0 30px 60px -30px rgba(15,118,110,0.28), inset 0 0 0 2px rgba(255,255,255,0.8)",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          width,
          height: h,
          borderRadius: 64 * s,
          overflow: "hidden",
          position: "relative",
          backgroundColor: darkStatus > 0.5 ? "#060B11" : L.bg,
          boxShadow: "0 0 0 2px #0B0F14",
        }}
      >
        {/* status bar */}
        <div
          style={{
            height: statusH,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `0 ${30 * s}px`,
            fontFamily: F.sans,
            fontWeight: 600,
            fontSize: 16 * s,
            color: statusColor,
            position: "relative",
            zIndex: 3,
          }}
        >
          <span>9:41</span>
          <span style={{ display: "flex", gap: 5 * s, alignItems: "center" }}>
            <span style={{ display: "flex", gap: 2 * s, alignItems: "flex-end" }}>
              {[5, 7, 9, 11].map((bh) => (
                <span key={bh} style={{ width: 3 * s, height: bh * s, borderRadius: 1, backgroundColor: statusColor }} />
              ))}
            </span>
            <span
              style={{
                width: 24 * s,
                height: 11 * s,
                borderRadius: 3 * s,
                border: `${1.2 * s}px solid ${statusColor}`,
                padding: 1.4 * s,
                display: "flex",
              }}
            >
              <span style={{ flex: 1, borderRadius: 1.5 * s, backgroundColor: statusColor }} />
            </span>
          </span>
        </div>
        {/* dynamic island */}
        <div
          style={{
            position: "absolute",
            top: 11 * s,
            left: "50%",
            transform: "translateX(-50%)",
            width: 122 * s,
            height: 35 * s,
            borderRadius: 999,
            backgroundColor: "#05070A",
            zIndex: 4,
          }}
        />
        <div style={{ position: "absolute", top: statusH, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
          {children}
        </div>
        {/* home indicator */}
        <div
          style={{
            position: "absolute",
            bottom: 8 * s,
            left: "50%",
            transform: "translateX(-50%)",
            width: 134 * s,
            height: 5 * s,
            borderRadius: 999,
            backgroundColor: "rgba(15,23,42,0.85)",
            zIndex: 4,
          }}
        />
      </div>
    </div>
  );
};

/** Full screenshot that fills the phone viewport (1170x2532 @3x). */
export const Screen: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={m(src)} style={{ position: "absolute", top: 0, left: 0, width: "100%", display: "block", ...style }} />
);

export const BrowserWindow: React.FC<{ width: number; src: string; zoom?: number; origin?: string; url?: string }> = ({
  width,
  src,
  zoom = 1,
  origin = "50% 50%",
  url = "battana.maningo.id",
}) => {
  const chrome = 50;
  return (
    <div
      style={{
        width,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: L.surface,
        border: `1px solid ${L.border}`,
        boxShadow: "0 50px 100px -30px rgba(15,23,42,0.32), 0 20px 50px -30px rgba(15,118,110,0.3)",
      }}
    >
      <div
        style={{
          height: chrome,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 9,
          borderBottom: `1px solid ${L.border}`,
          position: "relative",
          backgroundColor: "#FFFFFF",
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <span key={c} style={{ width: 13, height: 13, borderRadius: 99, backgroundColor: c }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "7px 26px",
            borderRadius: 10,
            backgroundColor: L.bg,
            border: `1px solid ${L.border}`,
            fontFamily: F.mono,
            fontSize: 16,
            color: L.body,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <svg width="12" height="14" viewBox="0 0 12 14">
            <rect x="1" y="6" width="10" height="7.5" rx="2" fill={L.teal} />
            <path d="M3.5 6V4.2a2.5 2.5 0 0 1 5 0V6" stroke={L.teal} strokeWidth="1.6" fill="none" />
          </svg>
          {url}
        </div>
      </div>
      <div style={{ width, height: (width * 900) / 1440, overflow: "hidden" }}>
        <Img
          src={m(src)}
          style={{ width: "100%", display: "block", transform: `scale(${zoom})`, transformOrigin: origin }}
        />
      </div>
    </div>
  );
};

/** White rounded "detail card" holding a crisp crop of the real UI. */
export const DetailCard: React.FC<{ src: string; width: number; ratio: number; zoom?: number; origin?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  src,
  width,
  ratio,
  zoom = 1,
  origin = "50% 50%",
  style,
  children,
}) => (
  <div
    style={{
      width,
      height: width * ratio,
      borderRadius: 36,
      overflow: "hidden",
      backgroundColor: L.surface,
      border: `1px solid ${L.border}`,
      boxShadow: "0 50px 100px -34px rgba(15,23,42,0.30), 0 24px 50px -30px rgba(15,118,110,0.28)",
      position: "relative",
      ...style,
    }}
  >
    <Img src={m(src)} style={{ width: "100%", display: "block", transform: `scale(${zoom})`, transformOrigin: origin }} />
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Touch feedback + sound                                              */
/* ------------------------------------------------------------------ */
export const Tap: React.FC<{ x: number; y: number; at: number; sound?: "click" | "switch" | "none" }> = ({
  x,
  y,
  at,
  sound = "click",
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const approach = ease(t, [-14, 0], [0, 1]);
  const ring = ease(t, [0, 20], [0, 1]);
  const visible = t > -14 && t < 26;
  return (
    <>
      {sound !== "none" && (
        <Sequence from={at} durationInFrames={30} layout="none">
          <Audio src={staticFile(sound === "click" ? "sfx/mouse-click.wav" : "sfx/switch.wav")} volume={0.22} />
        </Sequence>
      )}
      {visible && (
        <div style={{ position: "absolute", left: x, top: y, zIndex: 50, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: -26,
              top: -26,
              width: 52,
              height: 52,
              borderRadius: 99,
              backgroundColor: "rgba(15,118,110,0.22)",
              border: "3px solid rgba(255,255,255,0.95)",
              boxShadow: "0 8px 20px rgba(15,23,42,0.25)",
              opacity: approach * (1 - ease(t, [10, 24], [0, 1])),
              transform: `scale(${t < 0 ? 1.25 - approach * 0.25 : 1 - ease(t, [0, 5], [0, 0.15])})`,
            }}
          />
          {t >= 0 && (
            <div
              style={{
                position: "absolute",
                left: -26,
                top: -26,
                width: 52,
                height: 52,
                borderRadius: 99,
                border: `3px solid ${L.tealBright}`,
                opacity: 1 - ring,
                transform: `scale(${1 + ring * 1.8})`,
              }}
            />
          )}
        </div>
      )}
    </>
  );
};

export const Whoosh: React.FC<{ at?: number; volume?: number }> = ({ at = 0, volume = 0.14 }) => (
  <Sequence from={at} durationInFrames={30} layout="none">
    <Audio src={staticFile("sfx/whoosh.wav")} volume={volume} />
  </Sequence>
);

export const useEnter = (delay = 0, damping = 18, stiffness = 110) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness, mass: 0.9 } });
};

/** Small glassy label chip. */
export const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; strong?: boolean }> = ({
  children,
  style,
  strong,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: "14px 24px",
      borderRadius: 999,
      backgroundColor: strong ? L.teal : "rgba(255,255,255,0.92)",
      color: strong ? "#FFFFFF" : L.ink,
      border: strong ? "none" : `1px solid ${L.border}`,
      boxShadow: "0 18px 40px -18px rgba(15,23,42,0.35)",
      fontFamily: F.sans,
      fontWeight: 600,
      fontSize: 28,
      ...style,
    }}
  >
    {children}
  </div>
);
