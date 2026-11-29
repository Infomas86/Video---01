import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BackgroundId } from "./narration";
import { snap, stepIndex } from "./sprite";

const BACKGROUND_SCALE = 4;
const BACKGROUND_WIDTH = 270;
const BACKGROUND_HEIGHT = 480;

type Scene = {
  width: number;
  height: number;
  top: number;
  left: number;
  sky: string;
  ground: string;
  // Alternates with `${id}-1.png` for a two-frame loop.
  animated?: boolean;
  // Number of 270px screens in a panorama that steps one screen at a time.
  screens?: number;
};

const FULL_FRAME = {
  width: BACKGROUND_WIDTH * BACKGROUND_SCALE,
  height: BACKGROUND_HEIGHT * BACKGROUND_SCALE,
  top: 0,
  left: 0,
};

// Photos stay at 1x to keep their pixels sharp, placed so the sign clears the banner.
const SCENES: Record<BackgroundId, Scene> = {
  arena: { ...FULL_FRAME, sky: "#2A1B4A", ground: "#8C5A34" },
  pesantren: { ...FULL_FRAME, sky: "#3E8EDE", ground: "#4CA84F" },
  tebuireng: {
    width: 1269,
    height: 1240,
    top: 130,
    left: 0,
    sky: "#4FA3EE",
    ground: "#4A4A52",
  },
  lirboyo: {
    width: 1606,
    height: 979,
    top: 130,
    left: -263,
    sky: "#4FA3EE",
    ground: "#4A4A52",
  },
  pbnu: {
    width: 1461,
    height: 1077,
    top: -180,
    left: -190,
    sky: "#2E8FE6",
    ground: "#7C8087",
  },
  // Shifted left so the Ijazah Kubro screen sits beside the presenter.
  ijazah: {
    width: 1672,
    height: 941,
    top: 240,
    left: -40,
    sky: "#2497FD",
    ground: "#3E9B3E",
  },
  padepokan: { ...FULL_FRAME, sky: "#0B1030", ground: "#4A3220", animated: true },
  desa: { ...FULL_FRAME, sky: "#5AB0E8", ground: "#6DBB45", animated: true },
  kembara: {
    ...FULL_FRAME,
    width: FULL_FRAME.width * 4,
    sky: "#7EC4EE",
    ground: "#4E9A3E",
    screens: 4,
  },
  kabut: { ...FULL_FRAME, sky: "#05070F", ground: "#161A24", animated: true },
  aula: { ...FULL_FRAME, sky: "#E9DCC0", ground: "#8C5A34" },
  latihan: { ...FULL_FRAME, sky: "#86C9F2", ground: "#D9C49A" },
  nanas: { ...FULL_FRAME, sky: "#5AB0E8", ground: "#7A5230" },
  senja: { ...FULL_FRAME, sky: "#2B1B4A", ground: "#2A1A1A" },
  malam: { ...FULL_FRAME, sky: "#05081A", ground: "#120C10" },
};

const ANIMATION_STEP_FRAMES = 10;
const PAN_STEP_FRAMES = 165;
const CLOUD_STEP_FRAMES = 6;
const SKIES_WITH_CLOUDS: BackgroundId[] = ["pesantren"];

const Clouds: React.FC = () => {
  const frame = useCurrentFrame();
  const width = BACKGROUND_WIDTH * BACKGROUND_SCALE;
  const x = snap(stepIndex(frame, CLOUD_STEP_FRAMES) * 4, BACKGROUND_SCALE) % width;

  return (
    <>
      {[x, x - width].map((left) => (
        <Img
          key={left === x ? "a" : "b"}
          src={staticFile("pixel/clouds.png")}
          style={{
            position: "absolute",
            top: 60,
            left,
            width,
            imageRendering: "pixelated",
          }}
        />
      ))}
    </>
  );
};

export const Background: React.FC<{ id: BackgroundId }> = ({ id }) => {
  const frame = useCurrentFrame();
  const { width, height, top, left, sky, ground, animated, screens } = SCENES[id];
  const second = stepIndex(frame, ANIMATION_STEP_FRAMES) % 2 === 1;
  const pan = screens
    ? (stepIndex(frame, PAN_STEP_FRAMES) % screens) * FULL_FRAME.width
    : 0;

  return (
    <AbsoluteFill style={{ background: sky }}>
      <div
        style={{
          position: "absolute",
          top: top + height - 8,
          left: 0,
          right: 0,
          bottom: 0,
          background: ground,
        }}
      />
      {/* Both loop frames stay mounted so switching never waits on a load. */}
      {(animated ? ["", "-1"] : [""]).map((suffix) => (
        <Img
          key={suffix}
          src={staticFile(`pixel/${id}${suffix}.png`)}
          style={{
            position: "absolute",
            top,
            left: left - pan,
            width,
            height,
            imageRendering: "pixelated",
            visibility: suffix && !second ? "hidden" : "visible",
          }}
        />
      ))}
      {SKIES_WITH_CLOUDS.indexOf(id) >= 0 ? <Clouds /> : null}
    </AbsoluteFill>
  );
};
