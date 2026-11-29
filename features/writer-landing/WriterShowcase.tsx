"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChartNoAxesColumnIncreasing, Image, PackageCheck, Sparkles } from "lucide-react";
import styles from "./writer-landing.module.css";

const tabs = [
  { label: "Live SEO Editor & Score", short: "SEO editor", icon: ChartNoAxesColumnIncreasing },
  { label: "Article AI Co-Pilot", short: "Article AI", icon: Sparkles },
  { label: "Inline Infographics", short: "Infographics", icon: Image },
  { label: "Publishing Kit & Repurpose", short: "Publishing", icon: PackageCheck },
];

export default function WriterShowcase({ panels }: { panels: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <section aria-label="Studio workspace preview" className={styles.showcase}>
      <div role="tablist" aria-label="Explore the writer" className={styles.tabs} onKeyDown={(event) => {
        const last = tabs.length - 1;
        const next = event.key === "ArrowRight" ? (active === last ? 0 : active + 1)
          : event.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
          : event.key === "Home" ? 0 : event.key === "End" ? last : active;
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        setActive(next);
        controls.current[next]?.focus();
      }}>
        {tabs.map(({ label, short, icon: Icon }, index) => (
          <button key={label} type="button" role="tab" id={`writer-demo-tab-${index}`}
            ref={(node) => { controls.current[index] = node; }}
            aria-selected={active === index} aria-controls={`writer-demo-panel-${index}`}
            tabIndex={active === index ? 0 : -1} aria-label={label} onClick={() => setActive(index)}>
            <Icon size={17} aria-hidden="true" /><span className={styles.tabFull}>{label}</span><span className={styles.tabShort}>{short}</span>
          </button>
        ))}
      </div>
      <div className={styles.showcaseFrame}>
        <div className={styles.frameBar}><span>Studio <span aria-hidden="true">/</span> Content Writer</span><span>Sample workspace</span></div>
        {panels.map((panel, index) => (
          <div key={index} className={styles.panel} role="tabpanel" id={`writer-demo-panel-${index}`}
            aria-labelledby={`writer-demo-tab-${index}`} tabIndex={0} hidden={active !== index}>{panel}</div>
        ))}
      </div>
    </section>
  );
}
