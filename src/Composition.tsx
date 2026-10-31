import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Series,
} from "remotion";
import { getSceneTiming, scenes, totalDurationInFrames } from "./content";
import { Background, SceneView } from "./Scenes";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return { durationInFrames: totalDurationInFrames };
};

export const MyComposition = () => {
  return (
    <Composition
      id="PagarNusa"
      component={MyComponent}
      durationInFrames={totalDurationInFrames}
      fps={30}
      width={1080}
      height={1920}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const MyComponent: React.FC<Props> = () => {
  return (
    <AbsoluteFill>
      <Background />
      <Series>
        {scenes.map((scene, index) => (
          <Series.Sequence
            key={index}
            durationInFrames={getSceneTiming(scene).durationInFrames}
          >
            <SceneView scene={scene} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
