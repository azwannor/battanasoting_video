import React from "react";
import { Composition } from "remotion";
import { BRAND_END_FRAMES, BrandEndCard } from "./motion/brandEndCard";
import {
  DEMO_HEIGHT,
  DEMO_TOTAL_FRAMES,
  DEMO_WIDTH,
  DemoExplainerVideo,
} from "./motion/DemoExplainerVideo";
import "./index.css";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DemoExplainer"
        component={DemoExplainerVideo}
        durationInFrames={DEMO_TOTAL_FRAMES}
        fps={FPS}
        width={DEMO_WIDTH}
        height={DEMO_HEIGHT}
        defaultProps={{ withBgm: false }}
      />
      <Composition
        id="DemoExplainerBgm"
        component={DemoExplainerVideo}
        durationInFrames={DEMO_TOTAL_FRAMES}
        fps={FPS}
        width={DEMO_WIDTH}
        height={DEMO_HEIGHT}
        defaultProps={{ withBgm: true }}
      />
      <Composition
        id="BrandEndCard"
        component={BrandEndCard}
        durationInFrames={BRAND_END_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
