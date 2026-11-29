import { MyComposition } from "./Composition";
import { PixelCompositions } from "./pixel/PixelVideo";
import { ThumbnailStills } from "./pixel/Thumbnail";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PixelCompositions />
      <ThumbnailStills />
    </>
  );
};
