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
};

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
  const { width, height, top, left, sky, ground } = SCENES[id];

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
      <Img
        src={staticFile(`pixel/${id}.png`)}
        style={{
          position: "absolute",
          top,
          left,
          width,
          height,
          imageRendering: "pixelated",
        }}
      />
      {SKIES_WITH_CLOUDS.indexOf(id) >= 0 ? <Clouds /> : null}
    </AbsoluteFill>
  );
};
