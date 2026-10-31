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
import {
  getBackgroundAt,
  getBannerAt,
  getCaptionAt,
  getPoseAt,
  isSpeakingAt,
  narration,
} from "./narration";
import { EndFade, Flash, Overlay, TitleCard, Watermark } from "./Overlay";
import {
  PRESENTER_WIDTH,
  PresenterState,
  SilatPresenter,
} from "./SilatPresenter";
import { Soundtrack } from "./Soundtrack";
import { stepIndex } from "./sprite";
import { Thumbnail } from "./Thumbnail";

const FPS = 30;
const END_HOLD_SECONDS = 1;
const PRESENTER_TOP = 640;
const SHAKE_FRAMES = 10;
const SHAKE_DISTANCE = 16;

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const seconds = await getAudioDurationInSeconds(staticFile(narration.audio));
  return {
    durationInFrames: Math.ceil(
      (narration.thumbnail.seconds + seconds + END_HOLD_SECONDS) * FPS,
    ),
  };
};

const getPresenterState = (time: number): PresenterState => {
  const speaking = isSpeakingAt(time);
  if (getPoseAt(time) === "attack") {
    return speaking ? "attack" : "attackIdle";
  }
  return speaking ? "talking" : "idle";
};

const getShake = (frame: number, fps: number) => {
  const impact = narration.impacts.find((time) => {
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

// All narration times are relative to the start of this part, after the thumbnail.
const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const time = frame / fps;

  return (
    <AbsoluteFill style={{ background: "#0B2F24" }}>
      <Soundtrack fps={fps} />
      <AbsoluteFill style={{ transform: `translateX(${getShake(frame, fps)}px)` }}>
        <Background id={getBackgroundAt(time)} />
        <TitleCard title={narration.title} frame={frame} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: PRESENTER_TOP,
          left: (width - PRESENTER_WIDTH) / 2,
        }}
      >
        <SilatPresenter state={getPresenterState(time)} />
      </div>
      <Overlay
        banner={getBannerAt(time)}
        caption={getCaptionAt(time)}
        frame={frame}
      />
      <Watermark text={narration.watermark} />
      <Flash impacts={narration.impacts} frame={frame} />
      <EndFade start={narration.fadeOutStart} frame={frame} />
    </AbsoluteFill>
  );
};

export const PixelVideo: React.FC<Props> = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const thumbnailFrames = Math.round(narration.thumbnail.seconds * fps);

  return (
    <AbsoluteFill>
      <Sequence durationInFrames={thumbnailFrames}>
        <Thumbnail />
      </Sequence>
      <Sequence
        from={thumbnailFrames}
        durationInFrames={durationInFrames - thumbnailFrames}
      >
        <MainVideo />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PixelComposition = () => {
  return (
    <Composition
      id="PagarNusaPixel"
      component={PixelVideo}
      durationInFrames={300}
      fps={FPS}
      width={1080}
      height={1920}
      calculateMetadata={calculateMetadata}
    />
  );
};
