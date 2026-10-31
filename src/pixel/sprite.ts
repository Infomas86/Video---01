import { CSSProperties } from "react";

// Sprites run slower than the 30 fps video to keep the retro look.
export const FRAMES_PER_SPRITE = 3;

export const stepIndex = (frame: number, framesPerStep = FRAMES_PER_SPRITE) =>
  Math.floor(frame / framesPerStep);

// Rounds a position to the art's pixel grid so motion moves in whole pixels.
export const snap = (value: number, grid: number) =>
  Math.round(value / grid) * grid;

// The window shows one frame; the full sheet slides behind it.
export const getSpriteStyles = ({
  index,
  columns,
  frameWidth,
  frameHeight,
  scale,
}: {
  index: number;
  columns: number;
  frameWidth: number;
  frameHeight: number;
  scale: number;
}): { window: CSSProperties; sheet: CSSProperties } => ({
  window: {
    position: "relative",
    overflow: "hidden",
    width: frameWidth * scale,
    height: frameHeight * scale,
  },
  sheet: {
    position: "absolute",
    top: 0,
    left: -index * frameWidth * scale,
    width: columns * frameWidth * scale,
    height: frameHeight * scale,
    imageRendering: "pixelated",
  },
});
