import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { L } from "./kit";
import { BRAND_END_FRAMES, BrandEndCard } from "./brandEndCard";
import { DemoCtaScene, DemoHookScene, DemoSpecCopyScene, DemoTimelineScene } from "./demoScenes";
import sampleManifest from "../vo-manifest.sample.json";

export const DEMO_WIDTH = 1080;
export const DEMO_HEIGHT = 1920;
const T = 10;

interface SceneSpec {
  name: string;
  voFile?: string | null;
  frames: number;
  voDelay?: number;
  C: React.FC;
}

const byId = Object.fromEntries(sampleManifest.segments.map((s) => [s.id, s]));
const durFrames = (id: string, pad = 16) => Math.ceil((byId[id]?.durationSec ?? 4) * 30) + pad;

const SCENES: SceneSpec[] = [
  { name: "Hook", voFile: byId["01_hook"]?.file, frames: durFrames("01_hook"), voDelay: 4, C: DemoHookScene },
  { name: "Timeline", voFile: byId["02_problem"]?.file, frames: durFrames("02_problem"), voDelay: 5, C: DemoTimelineScene },
  { name: "Spec Copy", voFile: byId["03_timeline"]?.file, frames: durFrames("03_timeline"), voDelay: 5, C: DemoSpecCopyScene },
  { name: "CTA", voFile: byId["04_cta"]?.file, frames: durFrames("04_cta"), voDelay: 4, C: DemoCtaScene },
  { name: "BrandEnd", frames: BRAND_END_FRAMES, C: BrandEndCard },
];

export const DEMO_TOTAL_FRAMES =
  SCENES.reduce((sum, s) => sum + s.frames, 0) - T * (SCENES.length - 1);

export const DemoExplainerVideo: React.FC<{ withBgm?: boolean }> = ({ withBgm = false }) => (
  <AbsoluteFill style={{ backgroundColor: L.bg }}>
    {withBgm && (
      <Audio
        src={staticFile("sfx/lofi-bed.wav")}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const fadeOut = interpolate(f, [DEMO_TOTAL_FRAMES - 48, DEMO_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return 0.115 * fadeIn * fadeOut;
        }}
      />
    )}
    <TransitionSeries>
      {SCENES.flatMap(({ name, voFile, frames, voDelay = 5, C }, i) => {
        const seq = (
          <TransitionSeries.Sequence key={name} name={name} durationInFrames={frames}>
            <C />
            {voFile && (
              <Sequence from={voDelay} layout="none">
                <Audio src={staticFile(voFile)} volume={1} />
              </Sequence>
            )}
          </TransitionSeries.Sequence>
        );
        return i === 0
          ? [seq]
          : [
              <TransitionSeries.Transition
                key={`${name}-t`}
                presentation={fade()}
                timing={linearTiming({ durationInFrames: T })}
              />,
              seq,
            ];
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
