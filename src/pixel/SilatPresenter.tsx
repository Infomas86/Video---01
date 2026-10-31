import { Img, staticFile, useCurrentFrame } from "remotion";
import { getSpriteStyles, stepIndex } from "./sprite";

export type PresenterState = "idle" | "talking" | "attack" | "attackIdle";

// Indexes into public/pixel/presenter-sheet.png, one entry per sprite step.
const SEQUENCES: Record<PresenterState, number[]> = {
  idle: [0, 0, 0, 0, 1, 1, 1, 1],
  talking: [2, 3, 2, 0, 3, 2, 4, 5, 4, 5, 2, 0, 3, 2],
  attack: [6, 7, 6, 8, 7, 6],
  attackIdle: [8, 8, 8, 8, 9, 9, 9, 9],
};

const FRAME_WIDTH = 64;
const FRAME_HEIGHT = 68;
const COLUMNS = 10;
export const PRESENTER_SCALE = 8;
export const PRESENTER_WIDTH = FRAME_WIDTH * PRESENTER_SCALE;

export const SilatPresenter: React.FC<{ state: PresenterState }> = ({
  state,
}) => {
  const frame = useCurrentFrame();
  const sequence = SEQUENCES[state];
  const styles = getSpriteStyles({
    index: sequence[stepIndex(frame) % sequence.length],
    columns: COLUMNS,
    frameWidth: FRAME_WIDTH,
    frameHeight: FRAME_HEIGHT,
    scale: PRESENTER_SCALE,
  });

  return (
    <div style={styles.window}>
      <Img src={staticFile("pixel/presenter-sheet.png")} style={styles.sheet} />
    </div>
  );
};
