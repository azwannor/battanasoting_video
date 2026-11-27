import React from "react";
import { Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { EASE_IN_OUT, F, L, ease, m, useEnter } from "./kit";

/**
 * Stylized 7x7 EMVCo TLV data-block matrix diagram (non-scannable abstract blocks)
 * replacing real payment QR images for TikTok-safe educational visuals.
 */
const MATRIX_MASK = [
  1, 1, 0, 1, 1, 0, 1,
  1, 0, 1, 1, 0, 1, 1,
  0, 1, 1, 0, 1, 0, 1,
  1, 0, 1, 1, 1, 0, 0,
  0, 1, 0, 1, 0, 1, 1,
  1, 1, 0, 0, 1, 1, 0,
  1, 0, 1, 1, 0, 1, 1,
];

/**
 * Animated optical scanner viewfinder framing either a QR image or an abstract
 * EMVCo data-block matrix diagram with corner brackets, sweeping laser, and damped shake.
 */
export const ScanViewfinder: React.FC<{
  src?: string;
  mode?: "image" | "matrix";
  size?: number;
  scanStart?: number;
  scanEnd?: number;
  resultAt?: number;
  status: "valid" | "invalid";
  label: string;
}> = ({
  src,
  mode = "image",
  size = 280,
  scanStart = 18,
  scanEnd = 82,
  resultAt = 84,
  status,
  label,
}) => {
  const frame = useCurrentFrame();
  const settled = frame >= resultAt;
  const beamP = ease(frame, [scanStart, scanEnd], [0, 1], EASE_IN_OUT);
  const beamVisible = frame >= scanStart && frame <= resultAt;
  const dt = Math.max(0, frame - resultAt);
  const shakeX =
    settled && status === "invalid" && dt < 36
      ? Math.sin(dt * 1.65) * Math.exp(-dt / 8) * 14
      : 0;
  const accent = !settled ? L.teal : status === "valid" ? L.teal : "#DC2626";
  const badgeBg = !settled ? L.mintSoft : status === "valid" ? L.mintSoft : "#FEF2F2";
  const badgeBorder = !settled ? "#99F6E4" : status === "valid" ? "#99F6E4" : "#FECACA";

  const corners = [
    { top: -2, left: -2, borderTop: `4px solid ${accent}`, borderLeft: `4px solid ${accent}`, borderTopLeftRadius: 16 },
    { top: -2, right: -2, borderTop: `4px solid ${accent}`, borderRight: `4px solid ${accent}`, borderTopRightRadius: 16 },
    { bottom: -2, left: -2, borderBottom: `4px solid ${accent}`, borderLeft: `4px solid ${accent}`, borderBottomLeftRadius: 16 },
    { bottom: -2, right: -2, borderBottom: `4px solid ${accent}`, borderRight: `4px solid ${accent}`, borderBottomRightRadius: 16 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, transform: `translateX(${shakeX}px)` }}>
      <div
        style={{
          position: "relative",
          padding: 20,
          borderRadius: 28,
          backgroundColor: "#FFFFFF",
          border: `1.5px solid ${settled ? badgeBorder : L.border}`,
          boxShadow: settled
            ? status === "valid"
              ? "0 30px 65px -24px rgba(15,118,110,0.34)"
              : "0 30px 65px -24px rgba(220,38,38,0.28)"
            : "0 26px 60px -24px rgba(15,23,42,0.22)",
        }}
      >
        <div style={{ position: "relative", width: size, height: size, borderRadius: 16, overflow: "hidden" }}>
          {mode === "image" && src ? (
            <Img src={m(src)} style={{ width: size, height: size, display: "block" }} />
          ) : (
            <div
              style={{
                width: size,
                height: size,
                padding: 14,
                backgroundColor: "#F8FAFC",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxSizing: "border-box",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: L.teal }}>EMVCo TLV</span>
                <span style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 700, color: settled && status === "invalid" ? "#DC2626" : L.muted }}>
                  TAG 6304
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 6,
                  flex: 1,
                  marginTop: 10,
                  marginBottom: 10,
                }}
              >
                {MATRIX_MASK.map((on, idx) => {
                  const isTail = idx >= 45;
                  const fill = isTail
                    ? settled && status === "invalid"
                      ? "#DC2626"
                      : L.teal
                    : on
                    ? L.ink
                    : "#E2E8F0";
                  return (
                    <div
                      key={idx}
                      style={{
                        borderRadius: 5,
                        backgroundColor: fill,
                        opacity: on || isTail ? 1 : 0.7,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 12, color: L.muted }}>
                <span>00·01·54·58</span>
                <span style={{ color: accent, fontWeight: 700 }}>{settled ? (status === "valid" ? "CRC OK" : "CRC ERR") : "VERIFY"}</span>
              </div>
            </div>
          )}
          {beamVisible && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: beamP * (size - 4),
                height: 3,
                backgroundColor: L.tealBright,
                boxShadow: "0 0 18px 4px rgba(45,212,191,0.55)",
              }}
            />
          )}
        </div>
        {corners.map((style, i) => (
          <div key={i} style={{ position: "absolute", width: 28, height: 28, ...style }} />
        ))}
      </div>

      <div
        style={{
          padding: "10px 22px",
          borderRadius: 999,
          backgroundColor: badgeBg,
          border: `1.5px solid ${badgeBorder}`,
          fontFamily: F.mono,
          fontSize: 20,
          fontWeight: 700,
          color: accent,
          letterSpacing: "0.06em",
        }}
      >
        {settled ? label : "MEMINDAI PAYLOAD..."}
      </div>
    </div>
  );
};

/**
 * Tactile 4-slot Hex odometer counter that rolls through hex glyphs and snaps
 * cleanly onto the final CRC16 checksum characters.
 */
const HEX_CHARS = "0123456789ABCDEF";
export const HexOdometer: React.FC<{
  target: string; // 4-char uppercase hex e.g. "3099"
  startFrame?: number;
  endFrame?: number;
  label?: string;
}> = ({ target, startFrame = 25, endFrame = 110, label = "CRC16-CCITT OUTPUT" }) => {
  const frame = useCurrentFrame();
  const digits = target.toUpperCase().padEnd(4, "0").slice(0, 4).split("");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: L.teal, letterSpacing: "0.12em" }}>
        {label}
      </span>
      <div style={{ display: "flex", gap: 10 }}>
        {digits.map((ch, idx) => {
          const slotEnd = endFrame - (3 - idx) * 8;
          const p = ease(frame, [startFrame, slotEnd], [0, 1], EASE_IN_OUT);
          const targetIdx = Math.max(0, HEX_CHARS.indexOf(ch));
          const spinSteps = 10 + idx * 4;
          const totalIdx = Math.round(p * (spinSteps + targetIdx));
          const displayChar = p >= 0.99 ? ch : HEX_CHARS[totalIdx % 16];
          const locked = frame >= slotEnd;

          return (
            <div
              key={idx}
              style={{
                width: 68,
                height: 82,
                borderRadius: 18,
                backgroundColor: locked ? L.ink : L.surface,
                border: `1.5px solid ${locked ? L.ink : L.border}`,
                boxShadow: "0 16px 32px -16px rgba(15,23,42,0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 40,
                fontWeight: 700,
                color: locked ? "#2DD4BF" : L.ink,
              }}
            >
              {displayChar}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Gliding cursor/pointer that moves smoothly between (fromX,fromY) -> (toX,toY),
 * taps with a crisp ripple and soft click sound.
 */
export const InteractiveCursor: React.FC<{
  from: [number, number];
  to: [number, number];
  moveRange: [number, number];
  clickAt: number;
  sound?: "click" | "switch" | "none";
}> = ({ from, to, moveRange, clickAt, sound = "click" }) => {
  const frame = useCurrentFrame();
  const enter = ease(frame, [moveRange[0] - 12, moveRange[0]], [0, 1]);
  const move = ease(frame, moveRange, [0, 1], EASE_IN_OUT);
  const x = from[0] + (to[0] - from[0]) * move;
  const y = from[1] + (to[1] - from[1]) * move;
  const tClick = frame - clickAt;
  const ring = ease(tClick, [0, 22], [0, 1]);
  const fadeOut = 1 - ease(frame, [clickAt + 14, clickAt + 30], [0, 1]);
  const visible = frame >= moveRange[0] - 12 && frame <= clickAt + 32;

  return (
    <>
      {sound !== "none" && (
        <Sequence from={clickAt} durationInFrames={30} layout="none">
          <Audio src={staticFile(sound === "click" ? "sfx/mouse-click.wav" : "sfx/switch.wav")} volume={0.18} />
        </Sequence>
      )}
      {visible && (
        <div style={{ position: "absolute", left: x, top: y, zIndex: 60, pointerEvents: "none", opacity: enter * fadeOut }}>
          {tClick >= 0 && (
            <div
              style={{
                position: "absolute",
                left: -24,
                top: -24,
                width: 48,
                height: 48,
                borderRadius: 99,
                border: `3px solid ${L.tealBright}`,
                opacity: 1 - ring,
                transform: `scale(${0.8 + ring * 1.9})`,
              }}
            />
          )}
          {/* Precision Apple-like pointer cursor */}
          <svg
            width="36"
            height="42"
            viewBox="0 0 28 34"
            style={{
              transform: `scale(${tClick >= 0 && tClick < 8 ? 0.86 : 1})`,
              filter: "drop-shadow(0 8px 16px rgba(15,23,42,0.35))",
            }}
          >
            <path
              d="M3 2L24 17.5L14.2 19.6L19.4 30L15.6 31.8L10.3 21.3L3 27.5V2Z"
              fill="#0F172A"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </>
  );
};

/**
 * Light macOS code card with active-line spotlight + protected blurred section
 * to drive conversion toward UI Craft without leaking full copy-paste code.
 */
export const CodeDiffSpotlight: React.FC<{
  filename: string;
  badge: string;
  clearLines: Array<{ text: string; highlight?: boolean }>;
  blurredLines: string[];
  lockLabel: string;
  activeClearIndex?: number;
}> = ({ filename, badge, clearLines, blurredLines, lockLabel, activeClearIndex = 0 }) => {
  const enter = useEnter(6, 17, 100);
  return (
    <div
      style={{
        width: 876,
        borderRadius: 28,
        backgroundColor: L.surface,
        border: `1px solid ${L.border}`,
        boxShadow: "0 36px 80px -28px rgba(15,23,42,0.24)",
        overflow: "hidden",
        opacity: enter,
        transform: `translateY(${(1 - enter) * 50}px)`,
      }}
    >
      <div
        style={{
          padding: "16px 26px",
          borderBottom: `1px solid ${L.border}`,
          backgroundColor: L.bg,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: c }} />
          ))}
        </div>
        <span style={{ fontFamily: F.mono, fontSize: 18, color: L.body }}>{filename}</span>
        <span
          style={{
            fontFamily: F.mono,
            fontSize: 15,
            fontWeight: 700,
            color: L.teal,
            backgroundColor: L.mintSoft,
            padding: "4px 12px",
            borderRadius: 999,
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ padding: "22px 26px", fontFamily: F.mono, fontSize: 21, lineHeight: 1.68, position: "relative" }}>
        {clearLines.map((ln, idx) => {
          const isFocus = idx === activeClearIndex;
          return (
            <div
              key={idx}
              style={{
                padding: "3px 12px",
                borderRadius: 10,
                backgroundColor: isFocus ? L.mintSoft : "transparent",
                borderLeft: isFocus ? `3px solid ${L.teal}` : "3px solid transparent",
                color: isFocus ? L.ink : L.body,
                fontWeight: isFocus ? 700 : 500,
              }}
            >
              {ln.text}
            </div>
          );
        })}

        <div style={{ position: "relative", marginTop: 6 }}>
          <div style={{ filter: "blur(5.5px)", opacity: 0.48, userSelect: "none", padding: "0 12px", color: L.ink }}>
            {blurredLines.map((txt, i) => (
              <div key={i}>{txt}</div>
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "52%",
              transform: "translate(-50%, -50%)",
              padding: "12px 24px",
              borderRadius: 999,
              backgroundColor: L.teal,
              color: "#FFFFFF",
              fontFamily: F.sans,
              fontWeight: 600,
              fontSize: 22,
              boxShadow: "0 16px 36px -14px rgba(15,118,110,0.6)",
              whiteSpace: "nowrap",
            }}
          >
            {lockLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
