import { getAudioDurationInSeconds } from "@remotion/media-utils";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "./Background";
import { LEVEL_SELECT_SECONDS, LevelSelect } from "./LevelSelect";
import {
  EpisodeId,
  episodes,
  getBackgroundAt,
  getBannerAt,
  getCaptionAt,
  getPoseAt,
  isSpeakingAt,
  Narration,
} from "./narration";
import { EndFade, Flash, Overlay, TitleCard, Watermark } from "./Overlay";
import {
  PRESENTER_WIDTH,
  PresenterState,
  SilatPresenter,
} from "./SilatPresenter";
import { Soundtrack } from "./Soundtrack";
import { stepIndex } from "./sprite";

const FPS = 30;
const END_HOLD_SECONDS = 1;
const PRESENTER_TOP = 640;
const SHAKE_FRAMES = 10;
const SHAKE_DISTANCE = 16;

type Props = { episode: EpisodeId };

const calculateMetadata: CalculateMetadataFunction<Props> = async ({ props }) => {
  const seconds = await getAudioDurationInSeconds(
    staticFile(episodes[props.episode].audio),
  );
  return {
    durationInFrames: Math.ceil(
      (LEVEL_SELECT_SECONDS + seconds + END_HOLD_SECONDS) * FPS,
    ),
  };
};

const getPresenterState = (n: Narration, time: number): PresenterState => {
  const speaking = isSpeakingAt(n, time);
  if (getPoseAt(n, time) === "attack") {
    return speaking ? "attack" : "attackIdle";
  }
  return speaking ? "talking" : "idle";
};

const getShake = (n: Narration, frame: number, fps: number) => {
  const impact = n.impacts.find((time) => {
    const since = frame - Math.round(time * fps);
    return since >= 0 && since < SHAKE_FRAMES;
  });
  if (impact === undefined) {
    return 0;
  }
  return stepIndex(frame - Math.round(impact * fps), 2) % 2
    ? -SHAKE_DISTANCE
    : SHAKE_DISTANCE;
};

// All narration times are relative to the start of this part, after the level select.
const MainVideo: React.FC<{ narration: Narration }> = ({ narration }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const time = frame / fps;

  return (
    <AbsoluteFill style={{ background: "#0B2F24" }}>
      <Soundtrack fps={fps} narration={narration} />
      <AbsoluteFill
        style={{ transform: `translateX(${getShake(narration, frame, fps)}px)` }}
      >
        <Background id={getBackgroundAt(narration, time)} />
        <TitleCard title={narration.title} frame={frame} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: PRESENTER_TOP,
          left: (width - PRESENTER_WIDTH) / 2,
        }}
      >
        <SilatPresenter state={getPresenterState(narration, time)} />
      </div>
      <Overlay
        banner={getBannerAt(narration, time)}
        caption={getCaptionAt(narration, time)}
        frame={frame}
      />
      <Watermark text={narration.watermark} />
      <Flash impacts={narration.impacts} frame={frame} />
      <EndFade start={narration.fadeOutStart} frame={frame} />
    </AbsoluteFill>
  );
};

export const PixelVideo: React.FC<Props> = ({ episode }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const narration = episodes[episode];
  const introFrames = Math.round(LEVEL_SELECT_SECONDS * fps);

  return (
    <AbsoluteFill>
      <Sequence durationInFrames={introFrames}>
        <LevelSelect narration={narration} />
      </Sequence>
      <Sequence from={introFrames} durationInFrames={durationInFrames - introFrames}>
        <MainVideo narration={narration} />
      </Sequence>
    </AbsoluteFill>
  );
};

const COMPOSITIONS: { id: string; episode: EpisodeId }[] = [
  { id: "PagarNusaPixel", episode: "ep1" },
  { id: "PagarNusaEp2", episode: "ep2" },
];

export const PixelCompositions = () => (
  <>
    {COMPOSITIONS.map(({ id, episode }) => (
      <Composition
        key={id}
        id={id}
        component={PixelVideo}
        durationInFrames={300}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ episode }}
        calculateMetadata={calculateMetadata}
      />
    ))}
  </>
);
