import episode1 from "./narration.json";
import episode2 from "./narration-ep2.json";

export type BackgroundId =
  | "arena"
  | "pesantren"
  | "tebuireng"
  | "lirboyo"
  | "pbnu"
  | "ijazah"
  | "padepokan"
  | "desa"
  | "kembara"
  | "kabut"
  | "aula"
  | "latihan"
  | "nanas"
  | "senja"
  | "malam";

export type Pose = "talking" | "attack";
export type Caption = { start: number; end: number; text: string };
export type Banner = { start: number; label: string; title: string };
export type Title = { start: number; end: number; lines: string[] };

export type Narration = {
  audio: string;
  watermark: string;
  // Which row the level select screen picks; also the episode number.
  level: number;
  thumbnail: {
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

export const episodes = {
  ep1: episode1 as Narration,
  ep2: episode2 as Narration,
};
export type EpisodeId = keyof typeof episodes;

const latestStarted = <T extends { start: number }>(items: T[], time: number) =>
  items.filter((item) => item.start <= time).pop() ?? null;

export const getCaptionAt = (n: Narration, time: number) =>
  latestStarted(n.captions, time);

export const getBannerAt = (n: Narration, time: number) => {
  const banner = latestStarted(n.banners, time);
  return banner?.title ? banner : null;
};

export const getPoseAt = (n: Narration, time: number): Pose =>
  latestStarted(n.poses, time)?.pose ?? "talking";

export const isSpeakingAt = (n: Narration, time: number) =>
  n.captions.some(({ start, end }) => time >= start && time < end);

const findBackground = (n: Narration, text: string) =>
  n.backgroundRules.find(({ keywords }) =>
    keywords.some((keyword) =>
      text.toLowerCase().indexOf(keyword.toLowerCase()) >= 0,
    ),
  )?.background;

// The background follows keywords in the narration and stays until the next match.
export const getBackgroundAt = (n: Narration, time: number): BackgroundId =>
  n.captions
    .filter(({ start }) => start <= time)
    .reduce(
      (current, { text }) => findBackground(n, text) ?? current,
      n.initialBackground,
    );
