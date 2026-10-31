import data from "./narration.json";

export type BackgroundId =
  | "arena"
  | "pesantren"
  | "tebuireng"
  | "lirboyo"
  | "pbnu"
  | "ijazah";

export type Pose = "talking" | "attack";
export type Caption = { start: number; end: number; text: string };
export type Banner = { start: number; label: string; title: string };
export type Title = { start: number; end: number; lines: string[] };

export const narration = data as {
  audio: string;
  watermark: string;
  thumbnail: {
    seconds: number;
    background: BackgroundId;
    kicker: string;
    lines: string[];
  };
  bgm: { file: string; volume: { time: number; volume: number }[] };
  sfx: { time: number; file: string; volume: number }[];
  initialBackground: BackgroundId;
  backgroundRules: { background: BackgroundId; keywords: string[] }[];
  poses: { start: number; pose: Pose }[];
  impacts: number[];
  title: Title;
  fadeOutStart: number;
  banners: Banner[];
  captions: Caption[];
};

const latestStarted = <T extends { start: number }>(items: T[], time: number) =>
  items.filter((item) => item.start <= time).pop() ?? null;

export const getCaptionAt = (time: number) =>
  latestStarted(narration.captions, time);

export const getBannerAt = (time: number) => {
  const banner = latestStarted(narration.banners, time);
  return banner?.title ? banner : null;
};

export const getPoseAt = (time: number): Pose =>
  latestStarted(narration.poses, time)?.pose ?? "talking";

export const isSpeakingAt = (time: number) =>
  narration.captions.some(({ start, end }) => time >= start && time < end);

const findBackground = (text: string) =>
  narration.backgroundRules.find(({ keywords }) =>
    keywords.some((keyword) =>
      text.toLowerCase().indexOf(keyword.toLowerCase()) >= 0,
    ),
  )?.background;

// The background follows keywords in the narration and stays until the next match.
export const getBackgroundAt = (time: number): BackgroundId =>
  narration.captions
    .filter(({ start }) => start <= time)
    .reduce(
      (current, { text }) => findBackground(text) ?? current,
      narration.initialBackground,
    );
