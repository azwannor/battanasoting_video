import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, L, TitleBlock, Whoosh } from "./kit";
import { InteractiveCursor } from "./interactiveKit";
import { CameraRig, Sfx, StampBadge } from "./proKit";
import { DepthStage, GlassCardV4, SceneDockV4, ShockwaveRing } from "./motionV4";
import { NleTimelineTrack, TypewriterCopyBox, WordHighlightCaption, type TimedPhrase } from "./motionV5";

/* ------------------------------------------------------------------ */
/* 01 — Problem-First Simulation Hook                                 */
/* ------------------------------------------------------------------ */
const PHRASE_01: TimedPhrase[] = [
  { startFrame: 4, endFrame: 64, words: ["Masih", "bikin", "video", "produk", "manual?"], highlightWords: ["manual?"] },
  { startFrame: 65, endFrame: 120, words: ["Ubah", "jadi", "motion", "otomatis!"], highlightWords: ["motion", "otomatis!"] },
];

export const DemoHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const isError = frame >= 30 && frame < 72;
  const fixed = frame >= 72;

  return (
    <DepthStage auraY={940} dangerTint={isError ? 0.7 : 0}>
      <Whoosh at={0} volume={0.1} />
      <Sfx file="whip.wav" at={34} volume={0.14} />
      <Sfx file="switch.wav" at={72} volume={0.14} />
      <Sfx file="ding.wav" at={88} volume={0.13} />

      <ShockwaveRing at={34} cx={510} cy={700} color="#DC2626" maxRadius={150} />
      <ShockwaveRing at={72} cx={510} cy={700} color={L.teal} maxRadius={170} />

      <CameraRig push={0.025} punches={[34, 72]}>
        <TitleBlock index="01" label="SIMULASI PROBLEM" lines={["Edit manual", "makan waktu?"]} />

        <GlassCardV4
          enterAt={4}
          shakeAt={34}
          tone={isError ? "danger" : fixed ? "teal" : "default"}
          style={{
            position: "absolute",
            top: 500,
            left: 72,
            width: 876,
            padding: "28px 30px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: isError ? "#DC2626" : L.teal }}>
              {fixed ? "REMOTION CODE MOTION · DETERMINISTIC" : "EDIT KEYFRAME MANUAL TIAP KONTEN"}
            </div>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 30, color: L.ink, marginTop: 6 }}>
              {fixed ? "1 Template → Render Banyak Episode" : "Sering Meleset Cut & Subtitles"}
            </div>
          </div>
          {isError && <StampBadge at={34} label="LAMBAT ✗" />}
          {fixed && <StampBadge at={72} label="OTOMATIS ✓" color={L.teal} rotate={-3} />}
        </GlassCardV4>

        <GlassCardV4
          enterAt={18}
          tone="dark"
          style={{
            position: "absolute",
            top: 720,
            left: 72,
            width: 876,
            padding: "26px 30px",
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 15, color: L.tealBright, fontWeight: 700 }}>
            BATTANASOTING-VIDEO · WORKFLOW 6 TAHAP
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 18, color: "#E2E8F0", marginTop: 12, lineHeight: 1.75 }}>
            1. Bedah video referensi (@frame + audio stems)<br />
            2. Generate VO &amp; manifest durasi otomatis<br />
            3. Render 1080×1920 Clean &amp; BGM di Remotion
          </div>
        </GlassCardV4>

        <WordHighlightCaption phrases={PHRASE_01} mode="light" />
      </CameraRig>
    </DepthStage>
  );
};

/* ------------------------------------------------------------------ */
/* 02 — NLE Timeline Playhead Showcase                                */
/* ------------------------------------------------------------------ */
export const DemoTimelineScene: React.FC = () => {
  return (
    <DepthStage auraY={960}>
      <Whoosh at={0} volume={0.1} />
      <Sfx file="switch.wav" at={32} volume={0.11} />
      <Sfx file="mouse-click.wav" at={58} volume={0.11} />
      <Sfx file="ding.wav" at={84} volume={0.13} />

      <CameraRig push={0.025} punches={[84]}>
        <TitleBlock index="02" label="AUTO EXTRACT" lines={["Caption, cut,", "beat & SFX."]} />

        <div style={{ position: "absolute", top: 520, left: 72 }}>
          <NleTimelineTrack
            mode="light"
            sweepRange={[12, 96]}
            captionBlocks={[
              { label: "01 Hook", wPct: 20 },
              { label: "02 Problem", wPct: 26 },
              { label: "03 Proof", wPct: 28 },
              { label: "04 CTA", wPct: 26 },
            ]}
            pills={[
              { label: "caption + timing", activateAt: 32 },
              { label: "cut @frame", activateAt: 58 },
              { label: "micro-SFX", activateAt: 84 },
            ]}
          />
        </div>

        <SceneDockV4
          step={2}
          totalSteps={4}
          tag="TIMELINE SPEC"
          pill="MOTION V5"
          headline="Semua ritme cut dan posisi sound effect langsung dipetakan menjadi komponen React."
        />
      </CameraRig>
    </DepthStage>
  );
};

/* ------------------------------------------------------------------ */
/* 03 — Spec Typewriter + Copy Click Confirmation                     */
/* ------------------------------------------------------------------ */
export const DemoSpecCopyScene: React.FC = () => {
  const sampleSpec = `Scene: FeatureDemo (1080x1920 @30fps)\nTransition: 12f cross-fade\nAudio: VO Preset + 24 micro-SFX hits`;

  return (
    <DepthStage auraY={960}>
      <Whoosh at={0} volume={0.1} />
      <Sfx file="mouse-click.wav" at={94} volume={0.14} />
      <Sfx file="ding.wav" at={98} volume={0.14} />
      <ShockwaveRing at={96} cx={530} cy={835} color="#16A34A" maxRadius={160} />

      <CameraRig push={0.025} punches={[96]}>
        <TitleBlock index="03" label="CODE STARTER" lines={["Spec siap pakai,", "tinggal render."]} />

        <div style={{ position: "absolute", top: 550, left: 72 }}>
          <TypewriterCopyBox title="starter · spec ready" text={sampleSpec} typeRange={[12, 74]} clickAt={96} />
        </div>

        <InteractiveCursor from={[790, 1120]} to={[530, 835]} moveRange={[70, 92]} clickAt={96} sound="click" />

        <SceneDockV4
          step={3}
          totalSteps={4}
          tag="REUSABLE KIT"
          pill="REMOTION 4"
          headline="Ganti teks, aset, & konfigurasi brand — komposisi Clean dan BGM langsung siap render."
        />
      </CameraRig>
    </DepthStage>
  );
};

/* ------------------------------------------------------------------ */
/* 04 — Outro CTA                                                     */
/* ------------------------------------------------------------------ */
export const DemoCtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 145, mass: 0.78 } });

  return (
    <DepthStage auraY={960}>
      <Whoosh at={0} volume={0.1} />
      <Sfx file="ding.wav" at={48} volume={0.14} />

      <CameraRig push={0.02}>
        <TitleBlock index="04" label="OPEN SOURCE" lines={["Bangun versi", "milikmu sendiri."]} />

        <GlassCardV4
          enterAt={6}
          tone="teal"
          style={{
            position: "absolute",
            top: 530,
            left: 72,
            width: 876,
            padding: "30px 32px",
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 15, fontWeight: 700, color: L.teal }}>
            BATTANASOTING-VIDEO · MIT + APACHE-2.0 UPSTREAM
          </div>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 32, color: L.ink, marginTop: 8 }}>
            Bedah → Script → Voice → Remotion
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 21, color: L.body, marginTop: 8 }}>
            Sesuaikan komponen Motion v4/v5 dengan branding dan produk aplikasimu sendiri.
          </div>
        </GlassCardV4>

        <div
          style={{
            position: "absolute",
            top: 860,
            left: 72,
            width: 876,
            display: "flex",
            justifyContent: "center",
            opacity: Math.min(1, pop * 1.4),
            transform: `scale(${0.9 + pop * 0.1})`,
          }}
        >
          <div
            style={{
              padding: "26px 52px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #0F766E 0%, #0EA5E9 100%)",
              color: "#FFFFFF",
              fontFamily: F.display,
              fontWeight: 800,
              fontSize: 38,
              boxShadow: "0 30px 70px -20px rgba(15,118,110,0.5)",
            }}
          >
            npm run render ✓
          </div>
        </div>

        <SceneDockV4
          step={4}
          totalSteps={4}
          tag="READY TO BUILD"
          pill="CUSTOMIZE"
          headline="Edit src/brandConfig.ts lalu render Clean MP4 dan BGM MP4 sekaligus."
        />
      </CameraRig>
    </DepthStage>
  );
};
