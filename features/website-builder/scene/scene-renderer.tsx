"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { SiteCommand } from "@/features/website-builder/domain/commands";
import type { SiteDocument } from "@/features/website-builder/domain/site-document";

const OrbitalShowcase = dynamic(() => import("./orbital-showcase").then((module) => module.OrbitalShowcase), { ssr: false });
const ConstellationField = dynamic(() => import("./constellation-field").then((module) => module.ConstellationField), { ssr: false });
const KineticGallery = dynamic(() => import("./kinetic-gallery").then((module) => module.KineticGallery), { ssr: false });
const VelocityRoadster = dynamic(() => import("./velocity-roadster").then((module) => module.VelocityRoadster), { ssr: false });
const Professional2D = dynamic(() => import("./professional-2d").then((module) => module.Professional2D), { ssr: false });

export function SceneRenderer(props: { document: SiteDocument; execute: (command: SiteCommand) => void; reducedMotion: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [canRender, setCanRender] = useState(false);
  const { document, reducedMotion } = props;

  useEffect(() => {
    const stage = host.current;
    if (!stage || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      // Keep the editorial frame through the first paint before requesting Three.js.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setCanRender(true));
      });
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  const Renderer = {
    "kinetic-gallery": KineticGallery,
    "velocity-roadster": VelocityRoadster,
    "professional-2d": Professional2D,
    "doitwithai-editorial-grid": Professional2D,
    "constellation-field": ConstellationField,
    "orbital-showcase": OrbitalShowcase,
  }[document.scene.family];

  return (
    <div className="deferred-scene" ref={host}>
      <aside className="scene-editorial-frame" aria-label="Portfolio highlights">
        <h3>Portfolio highlights</h3>
        <ul>{document.skills.slice(0, 6).map((skill) => <li key={skill.id}>{skill.label}</li>)}</ul>
      </aside>
      {canRender && !reducedMotion && <div className="deferred-scene-live"><Renderer {...props} /></div>}
    </div>
  );
}
