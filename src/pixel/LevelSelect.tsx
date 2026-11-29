import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Narration } from "./narration";
import { bodyFont, GREEN, GREEN_BRIGHT, headingFont, Watermark, WHITE } from "./Overlay";
import { stepIndex } from "./sprite";

export const LEVEL_SELECT_SECONDS = 3;

// One row per episode; null rows are not made yet and show as locked.
const LEVELS = ["SEJARAH BERDIRI", "GUS MAKSUM", null, null, null];

const CURSOR_START = 20;
const CURSOR_STEP = 8;
const TYPE_STEP = 2;
const SELECT = 52;
const BLINK_STEP = 4;
const WIPE_START = 68;
const WIPE_STEP = 2;
const BLOCK = 120;
const ROW_HEIGHT = 110;
const PIXEL = 8;

const Lock: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "relative", width: 48, height: 56 }}>
    <div
      style={{
        position: "absolute",
        left: 10,
        top: 0,
        width: 28,
        height: 28,
        boxSizing: "border-box",
        border: `${PIXEL}px solid ${color}`,
        borderBottom: "none",
      }}
    />
    <div style={{ position: "absolute", left: 0, top: 24, width: 48, height: 32, background: color }} />
  </div>
);

// Blocks cover the screen in a scattered order, like an old console transition.
const PixelWipe: React.FC<{ step: number }> = ({ step }) => {
  const columns = 1080 / BLOCK;
  const rows = Math.ceil(1920 / BLOCK);
  const order = columns * rows;
  return (
    <>
      {Array.from({ length: order }, (_, index) => {
        const x = index % columns;
        const y = Math.floor(index / columns);
        const rank = (x * 7 + y * 13) % 11;
        return rank < step ? (
          <div
            key={index}
            style={{
              position: "absolute",
              left: x * BLOCK,
              top: y * BLOCK,
              width: BLOCK,
              height: BLOCK,
              background: "#000000",
            }}
          />
        ) : null;
      })}
    </>
  );
};

export const LevelSelect: React.FC<{ narration: Narration }> = ({ narration }) => {
  const frame = useCurrentFrame();
  const target = narration.level - 1;
  const arrive = CURSOR_START + (target - 1) * CURSOR_STEP;
  const cursor = Math.min(target, Math.max(0, stepIndex(frame - CURSOR_START, CURSOR_STEP) + 1));
  const selected = frame >= SELECT;
  const blinkOn = selected && stepIndex(frame - SELECT, BLINK_STEP) % 2 === 0;

  const rowLabel = (index: number) => {
    const title = LEVELS[index];
    if (index < target) return `${title} ✓`;
    if (index > target || !title) return null;
    // The picked level stays hidden until the cursor reaches it, then types in.
    if (target === 0) return title;
    if (frame < arrive) return "???";
    return title.slice(0, stepIndex(frame - arrive, TYPE_STEP) + 1);
  };

  return (
    <AbsoluteFill style={{ background: GREEN, alignItems: "center" }}>
      {Array.from({ length: target }, (_, index) => (
        <Sequence key={index} from={CURSOR_START + index * CURSOR_STEP} layout="none">
          <Audio src={staticFile("pixel/audio/blip.wav")} volume={0.4} />
        </Sequence>
      ))}
      <Sequence from={SELECT} layout="none">
        <Audio src={staticFile("pixel/audio/confirm.wav")} volume={0.6} />
      </Sequence>

      <div style={{ marginTop: 380, fontFamily: headingFont, fontSize: 96, color: GREEN_BRIGHT, textShadow: `${PIXEL}px ${PIXEL}px 0 #000` }}>
        PAGAR NUSA
      </div>
      <div style={{ marginTop: 64, marginBottom: 56, fontFamily: headingFont, fontSize: 44, color: WHITE }}>
        CHOOSE LEVEL
      </div>
      {LEVELS.map((_, index) => {
        const label = rowLabel(index);
        const isPicked = index === target;
        const highlight = isPicked && blinkOn;
        const color = highlight ? GREEN : label ? WHITE : "#6E8F80";
        return (
          <div
            key={index}
            style={{
              width: 840,
              height: ROW_HEIGHT,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "0 28px",
              boxSizing: "border-box",
              background: highlight ? GREEN_BRIGHT : "transparent",
              fontFamily: bodyFont,
              fontSize: 76,
              color,
            }}
          >
            <span style={{ width: 40 }}>{cursor === index ? "►" : ""}</span>
            <span>{index + 1}</span>
            {label ? <span>{label}</span> : <Lock color={color} />}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          bottom: 300,
          fontFamily: headingFont,
          fontSize: 40,
          color: selected ? GREEN_BRIGHT : WHITE,
          visibility: !selected && stepIndex(frame, 15) % 2 === 1 ? "hidden" : "visible",
        }}
      >
        {selected ? `LEVEL ${narration.level} START!` : "PRESS START"}
      </div>
      <Watermark text={narration.watermark} />
      {frame >= WIPE_START ? <PixelWipe step={stepIndex(frame - WIPE_START, WIPE_STEP) + 1} /> : null}
    </AbsoluteFill>
  );
};
