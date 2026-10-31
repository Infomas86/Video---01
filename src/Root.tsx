import { MyComposition } from "./Composition";
import { PixelComposition } from "./pixel/PixelVideo";
import { ThumbnailStill } from "./pixel/Thumbnail";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PixelComposition />
      <ThumbnailStill />
    </>
  );
};
