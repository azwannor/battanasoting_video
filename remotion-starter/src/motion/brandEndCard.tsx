import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { BRAND_CONFIG } from "../brandConfig";
import { EASE_IN_OUT, F, L, LightStage, Whoosh, ease, m, useEnter } from "./kit";

/** Standard closing card length (2.5s @30fps). Append as the LAST scene of every video. */
export const BRAND_END_FRAMES = 75;

/**
 * BrandEndCard — Configurable closing cover shown at the end of every video.
 * Renders logo image if `BRAND_CONFIG.logoFile` is set, otherwise renders clean display wordmark.
 */
export const BrandEndCard: React.FC<{
  brandName?: string;
  url?: string;
  tagline?: string;
}> = ({
  brandName = BRAND_CONFIG.name,
  url = BRAND_CONFIG.url,
  tagline = BRAND_CONFIG.tagline,
}) => {
  const frame = useCurrentFrame();
  const logo = useEnter(4, 18, 110);
  const line = ease(frame, [14, 40], [0, 1], EASE_IN_OUT);
  const urlIn = useEnter(24, 17, 110);
  const tagIn = useEnter(34, 17, 110);

  return (
    <LightStage auraY={900}>
      <Whoosh at={2} volume={0.08} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 180 }}>
        {BRAND_CONFIG.logoFile ? (
          <Img
            src={m(BRAND_CONFIG.logoFile)}
            style={{
              width: 440,
              opacity: logo,
              transform: `translateY(${(1 - logo) * 26}px) scale(${0.95 + logo * 0.05})`,
            }}
          />
        ) : (
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 800,
              fontSize: 82,
              letterSpacing: "-0.04em",
              color: L.ink,
              opacity: logo,
              transform: `translateY(${(1 - logo) * 26}px) scale(${0.95 + logo * 0.05})`,
            }}
          >
            {brandName}
          </div>
        )}
        <div
          style={{
            width: 520 * line,
            height: 2,
            backgroundColor: L.teal,
            borderRadius: 2,
            marginTop: 46,
            marginBottom: 40,
            opacity: 0.85,
          }}
        />
        <div
          style={{
            fontFamily: F.mono,
            fontWeight: 700,
            fontSize: 34,
            color: L.ink,
            letterSpacing: "0.02em",
            opacity: urlIn,
            transform: `translateY(${(1 - urlIn) * 16}px)`,
          }}
        >
          {url}
        </div>
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 20,
            color: L.body,
            letterSpacing: "0.18em",
            marginTop: 18,
            opacity: tagIn,
            transform: `translateY(${(1 - tagIn) * 12}px)`,
          }}
        >
          {tagline}
        </div>
      </AbsoluteFill>
    </LightStage>
  );
};
