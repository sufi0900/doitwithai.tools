import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./styles";
import { StudioShowcase } from "./StudioShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="StudioShowcase"
      component={StudioShowcase}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
