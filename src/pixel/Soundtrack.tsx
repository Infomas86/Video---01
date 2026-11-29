import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { Narration } from "./narration";

export const Soundtrack: React.FC<{ fps: number; narration: Narration }> = ({
  fps,
  narration,
}) => {
  const { audio, bgm, sfx } = narration;
  const bgmTimes = bgm.volume.map(({ time }) => time * fps);
  const bgmVolumes = bgm.volume.map(({ volume }) => volume);

  return (
    <>
      <Audio src={staticFile(audio)} />
      <Audio
        src={staticFile(bgm.file)}
        volume={(frame) =>
          interpolate(frame, bgmTimes, bgmVolumes, {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {sfx.map(({ time, file, volume }) => (
        <Sequence
          key={`${file}-${time}`}
          from={Math.round(time * fps)}
          layout="none"
        >
          <Audio src={staticFile(file)} volume={volume} />
        </Sequence>
      ))}
    </>
  );
};
