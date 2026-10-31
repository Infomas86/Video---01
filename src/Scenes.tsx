import { loadFont } from "@remotion/google-fonts/NotoSansKR";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  EXIT_FRAMES,
  getSceneTiming,
  Line,
  ListItem,
  Scene,
} from "./content";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "700", "900"],
  subsets: ["latin"],
});

export const GREEN = "#0B2F24";
const GREEN_LIGHT = "#124A38";
const WHITE = "#FFFFFF";
const WHITE_SOFT = "rgba(255, 255, 255, 0.78)";
const WHITE_FAINT = "rgba(255, 255, 255, 0.22)";

const SIDE_MARGIN = 96;

const Reveal: React.FC<{
  delay: number;
  children: React.ReactNode;
}> = ({ delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.8 },
  });

  return (
    <div
      style={{
        opacity: interpolate(progress, [0, 1], [0, 1], {
          extrapolateRight: "clamp",
        }),
        transform: `translateY(${interpolate(progress, [0, 1], [80, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((part, index) =>
        part.startsWith("*") ? (
          <strong key={index} style={{ color: WHITE, fontWeight: 700 }}>
            {part.slice(1, -1)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
  </>
);

const Heading: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ marginBottom: 72 }}>
    <div
      style={{
        color: WHITE,
        fontSize: 72,
        fontWeight: 900,
        lineHeight: 1.2,
      }}
    >
      {text}
    </div>
    <div
      style={{ width: 120, height: 8, background: WHITE, marginTop: 28 }}
    />
  </div>
);

const lineStyles: Record<NonNullable<Line["style"]>, React.CSSProperties> = {
  body: {
    color: WHITE_SOFT,
    fontSize: 62,
    fontWeight: 500,
    lineHeight: 1.35,
  },
  date: {
    display: "inline-block",
    background: WHITE,
    color: GREEN,
    fontSize: 76,
    fontWeight: 900,
    lineHeight: 1.2,
    padding: "12px 32px",
  },
  name: {
    color: WHITE,
    fontSize: 96,
    fontWeight: 900,
    lineHeight: 1.15,
  },
};

const TextScene: React.FC<{
  scene: Extract<Scene, { kind: "text" }>;
  starts: number[];
}> = ({ scene, starts }) => {
  const lineStarts = scene.heading ? starts.slice(1) : starts;

  return (
    <>
      {scene.heading ? (
        <Reveal delay={starts[0]}>
          <Heading text={scene.heading} />
        </Reveal>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        {scene.lines.map((line, index) => (
          <Reveal key={index} delay={lineStarts[index]}>
            <div style={lineStyles[line.style ?? "body"]}>
              <Rich text={line.text} />
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
};

const Row: React.FC<{ item: ListItem; badgeWidth: number | null }> = ({
  item,
  badgeWidth,
}) => (
  <div style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
    {badgeWidth ? (
      <div
        style={{
          flexShrink: 0,
          width: badgeWidth,
          padding: "8px 0",
          boxSizing: "border-box",
          background: WHITE,
          color: GREEN,
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.3,
          textAlign: "center",
        }}
      >
        {item.badge}
      </div>
    ) : (
      <div
        style={{
          flexShrink: 0,
          width: 8,
          alignSelf: "stretch",
          background: WHITE,
        }}
      />
    )}
    <div>
      <div
        style={{
          color: WHITE,
          fontSize: 52,
          fontWeight: 700,
          lineHeight: 1.3,
        }}
      >
        {item.title}
      </div>
      {item.detail ? (
        <div
          style={{
            color: WHITE_SOFT,
            fontSize: 42,
            fontWeight: 400,
            lineHeight: 1.35,
            marginTop: 8,
          }}
        >
          {item.detail}
        </div>
      ) : null}
    </div>
  </div>
);

const ListScene: React.FC<{
  scene: Extract<Scene, { kind: "list" }>;
  starts: number[];
}> = ({ scene, starts }) => {
  const itemStarts = starts.slice(scene.intro ? 2 : 1);
  const longestBadge = Math.max(
    ...scene.items.map((item) => item.badge?.length ?? 0),
  );
  const badgeWidth = longestBadge === 0 ? null : longestBadge === 1 ? 104 : 200;

  return (
    <>
      <Reveal delay={starts[0]}>
        <Heading text={scene.heading} />
      </Reveal>
      {scene.intro ? (
        <Reveal delay={starts[1]}>
          <div style={{ ...lineStyles.body, fontSize: 48, marginBottom: 56 }}>
            {scene.intro}
          </div>
        </Reveal>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 52 }}>
        {scene.items.map((item, index) => (
          <Reveal key={index} delay={itemStarts[index]}>
            <Row item={item} badgeWidth={badgeWidth} />
          </Reveal>
        ))}
      </div>
    </>
  );
};

const TitleScene: React.FC<{
  scene: Extract<Scene, { kind: "title" }>;
  starts: number[];
}> = ({ scene, starts }) => (
  <>
    <Reveal delay={starts[0]}>
      <div
        style={{
          color: WHITE,
          fontSize: 164,
          fontWeight: 900,
          lineHeight: 1.05,
        }}
      >
        {scene.title}
      </div>
    </Reveal>
    <Reveal delay={starts[1]}>
      <div style={{ width: 160, height: 10, background: WHITE, margin: "44px 0" }} />
      <div style={{ ...lineStyles.body, fontSize: 56 }}>{scene.subtitle}</div>
    </Reveal>
  </>
);

export const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { starts, durationInFrames } = getSceneTiming(scene);
  const exitStart = durationInFrames - EXIT_FRAMES;
  const exitOptions = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  } as const;

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        justifyContent: "center",
        padding: `220px ${SIDE_MARGIN}px 300px`,
        opacity: interpolate(
          frame,
          [exitStart, durationInFrames - 1],
          [1, 0],
          exitOptions,
        ),
        transform: `translateY(${interpolate(
          frame,
          [exitStart, durationInFrames - 1],
          [0, -48],
          exitOptions,
        )}px)`,
      }}
    >
      {scene.kind === "title" ? (
        <TitleScene scene={scene} starts={starts} />
      ) : scene.kind === "text" ? (
        <TextScene scene={scene} starts={starts} />
      ) : (
        <ListScene scene={scene} starts={starts} />
      )}
    </AbsoluteFill>
  );
};

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 80% 15%, ${GREEN_LIGHT} 0%, ${GREEN} 60%)`,
      }}
    >
      {[1100, 760].map((size, index) => (
        <div
          key={size}
          style={{
            position: "absolute",
            right: -size / 2.4,
            bottom: -size / 3,
            width: size,
            height: size,
            border: `3px solid rgba(255, 255, 255, 0.05)`,
            transform: `rotate(${45 + (frame / 12) * (index ? -1 : 1)}deg)`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: SIDE_MARGIN,
          right: SIDE_MARGIN,
          height: 6,
          background: WHITE_FAINT,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${(frame / (durationInFrames - 1)) * 100}%`,
            background: WHITE,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
