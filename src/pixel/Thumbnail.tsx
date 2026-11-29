import { AbsoluteFill, Still } from "remotion";
import { Background } from "./Background";
import { EpisodeId, episodes } from "./narration";
import {
  GREEN,
  GREEN_BRIGHT,
  headingFont,
  Watermark,
  WHITE,
} from "./Overlay";
import { PRESENTER_WIDTH, SilatPresenter } from "./SilatPresenter";

const WIDTH = 1080;
const PRESENTER_TOP = 880;
const PIXEL = 8;

type Props = { episode: EpisodeId };

export const Thumbnail: React.FC<Props> = ({ episode }) => {
  const narration = episodes[episode];
  const { background, kicker, lines } = narration.thumbnail;

  return (
    <AbsoluteFill style={{ background: GREEN }}>
      <Background id={background} />
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 44,
          fontFamily: headingFont,
        }}
      >
        <div
          style={{
            padding: "28px 36px 24px",
            background: WHITE,
            color: GREEN,
            fontSize: 48,
            lineHeight: 1,
            boxShadow: `0 ${PIXEL}px 0 0 ${GREEN_BRIGHT}`,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            color: WHITE,
            fontSize: 164,
            lineHeight: 1.2,
            textAlign: "center",
            textShadow: `${PIXEL}px ${PIXEL}px 0 ${GREEN}`,
          }}
        >
          {lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: PRESENTER_TOP,
          left: (WIDTH - PRESENTER_WIDTH) / 2,
        }}
      >
        <SilatPresenter state="attackIdle" />
      </div>
      <Watermark text={narration.watermark} />
    </AbsoluteFill>
  );
};

const STILLS: { id: string; episode: EpisodeId }[] = [
  { id: "PagarNusaThumbnail", episode: "ep1" },
  { id: "PagarNusaEp2Thumbnail", episode: "ep2" },
];

export const ThumbnailStills = () => (
  <>
    {STILLS.map(({ id, episode }) => (
      <Still
        key={id}
        id={id}
        component={Thumbnail}
        width={WIDTH}
        height={1920}
        defaultProps={{ episode }}
      />
    ))}
  </>
);
