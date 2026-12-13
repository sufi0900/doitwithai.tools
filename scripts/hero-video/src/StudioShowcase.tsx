import React from "react";
import { Sequence } from "remotion";
import { SCENES, THEME } from "./styles";
import { Scene1Connect } from "./scenes/Scene1Connect";
import { Scene2Scan } from "./scenes/Scene2Scan";
import { Scene3Keywords } from "./scenes/Scene3Keywords";
import { Scene4Writer } from "./scenes/Scene4Writer";
import { Scene5Readability } from "./scenes/Scene5Readability";
import { Scene6MetaSerp } from "./scenes/Scene6MetaSerp";
import { Scene7ArticleAi } from "./scenes/Scene7ArticleAi";
import { Scene8Distribution } from "./scenes/Scene8Distribution";
import { Scene9EcosystemFinale } from "./scenes/Scene9EcosystemFinale";

export const StudioShowcase: React.FC = () => {
  return (
    <div style={{ width: "100%", height: "100%", backgroundColor: THEME.canvas, position: "relative" }}>
      <Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.duration}>
        <Scene1Connect />
      </Sequence>
      <Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.duration}>
        <Scene2Scan />
      </Sequence>
      <Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.duration}>
        <Scene3Keywords />
      </Sequence>
      <Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.duration}>
        <Scene4Writer />
      </Sequence>
      <Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.duration}>
        <Scene5Readability />
      </Sequence>
      <Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.duration}>
        <Scene6MetaSerp />
      </Sequence>
      <Sequence from={SCENES.s7.from} durationInFrames={SCENES.s7.duration}>
        <Scene7ArticleAi />
      </Sequence>
      <Sequence from={SCENES.s8.from} durationInFrames={SCENES.s8.duration}>
        <Scene8Distribution />
      </Sequence>
      <Sequence from={SCENES.s9.from} durationInFrames={SCENES.s9.duration}>
        <Scene9EcosystemFinale />
      </Sequence>
    </div>
  );
};
