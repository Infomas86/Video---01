import { loadFont as loadHeadingFont } from "@remotion/google-fonts/PressStart2P";
import { loadFont as loadBodyFont } from "@remotion/google-fonts/VT323";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Banner, Caption, Title } from "./narration";
import { snap, stepIndex } from "./sprite";

export const { fontFamily: headingFont } = loadHeadingFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
export const { fontFamily: bodyFont } = loadBodyFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export const GREEN = "#0B2F24";
export const GREEN_BRIGHT = "#37E05A";
export const WHITE = "#FFFFFF";

const SIDE_MARGIN = 72;
const PIXEL = 8;
const CHARS_PER_SECOND = 32;
const FADE_STEPS = 4;
const FLASH_FRAMES = 2;

// A hard stepped border instead of a rounded box.
const pixelBorder = (color: string) => `
  ${-PIXEL}px 0 0 0 ${color}, ${PIXEL}px 0 0 0 ${color},
  0 ${-PIXEL}px 0 0 ${color}, 0 ${PIXEL}px 0 0 ${color}`;

const BannerCard: React.FC<{ banner: Banner; frame: number }> = ({
  banner,
  frame,
}) => {
  const { fps } = useVideoConfig();
  const steps = stepIndex(frame - Math.round(banner.start * fps));
  const slide = Math.max(0, 1 - steps / 5);

  return (
    <div
      style={{
        position: "absolute",
        top: 170,
        left: SIDE_MARGIN,
        right: SIDE_MARGIN,
        display: "flex",
        alignItems: "stretch",
        gap: 24,
        fontFamily: headingFont,
        background: WHITE,
        boxShadow: pixelBorder(GREEN),
        transform: `translateX(${snap(-slide * 1080, PIXEL)}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          background: GREEN,
          color: GREEN_BRIGHT,
          fontSize: 56,
        }}
      >
        {banner.label}
      </div>
      <div
        style={{
          padding: "32px 24px 32px 0",
          color: GREEN,
          fontSize: 40,
          lineHeight: 1.3,
        }}
      >
        {banner.title}
      </div>
    </div>
  );
};

const CaptionBox: React.FC<{ caption: Caption; frame: number }> = ({
  caption,
  frame,
}) => {
  const { fps } = useVideoConfig();
  const elapsed = stepIndex(frame - Math.round(caption.start * fps), 2) * 2;
  const visible = Math.floor((elapsed / fps) * CHARS_PER_SECOND);

  return (
    <div
      style={{
        position: "absolute",
        top: 1180,
        left: SIDE_MARGIN,
        right: SIDE_MARGIN,
        height: 400,
        boxSizing: "border-box",
        padding: "28px 36px",
        fontFamily: bodyFont,
        background: GREEN,
        boxShadow: pixelBorder(WHITE),
        color: WHITE,
        fontSize: 64,
        lineHeight: 1.08,
      }}
    >
      <span>{caption.text.slice(0, visible)}</span>
      <span style={{ visibility: "hidden" }}>{caption.text.slice(visible)}</span>
    </div>
  );
};

// Sits behind the presenter, so it renders before the sprite.
export const TitleCard: React.FC<{ title: Title; frame: number }> = ({
  title,
  frame,
}) => {
  const { fps } = useVideoConfig();
  const steps = stepIndex(frame - Math.round((title.end - 0.5) * fps));
  const lift = Math.max(0, steps) / 5;

  if (frame < title.start * fps || lift >= 1) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 210,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: headingFont,
        fontSize: 120,
        lineHeight: 1.25,
        color: WHITE,
        textShadow: `${PIXEL}px ${PIXEL}px 0 ${GREEN}`,
        transform: `translateY(${snap(-lift * 600, PIXEL)}px)`,
      }}
    >
      {title.lines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  );
};

// Stays above the top banner, clear of the platform buttons on the right and bottom.
export const Watermark: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: 104,
      right: SIDE_MARGIN,
      fontFamily: bodyFont,
      fontSize: 44,
      lineHeight: 1,
      color: WHITE,
      opacity: 0.8,
      textShadow: `2px 2px 0 ${GREEN}, -2px 2px 0 ${GREEN}, 2px -2px 0 ${GREEN}, -2px -2px 0 ${GREEN}`,
    }}
  >
    {text}
  </div>
);

export const Flash: React.FC<{ impacts: number[]; frame: number }> = ({
  impacts,
  frame,
}) => {
  const { fps } = useVideoConfig();
  const active = impacts.some((time) => {
    const since = frame - Math.round(time * fps);
    return since >= 0 && since < FLASH_FRAMES;
  });

  return active ? <AbsoluteFill style={{ background: WHITE }} /> : null;
};

export const EndFade: React.FC<{ start: number; frame: number }> = ({
  start,
  frame,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const first = Math.round(start * fps);
  const stepFrames = Math.ceil((durationInFrames - first) / FADE_STEPS);
  const step = stepIndex(frame - first, stepFrames) + 1;

  if (frame < first) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{ background: "#000000", opacity: Math.min(1, step / FADE_STEPS) }}
    />
  );
};

export const Overlay: React.FC<{
  banner: Banner | null;
  caption: Caption | null;
  frame: number;
}> = ({ banner, caption, frame }) => (
  <AbsoluteFill>
    {banner ? <BannerCard banner={banner} frame={frame} /> : null}
    {caption ? <CaptionBox caption={caption} frame={frame} /> : null}
  </AbsoluteFill>
);
