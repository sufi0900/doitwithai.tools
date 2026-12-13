"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CalendarDays, ChartNoAxesColumnIncreasing, FileText, Layers3 } from "lucide-react";
import styles from "./studio-simulator.module.css";

const tabs = [
  { id: "writer", label: "SERP Brief & Writer", short: "Writer", icon: FileText },
  { id: "score", label: "Live Score & NLP Terms", short: "Score", icon: ChartNoAxesColumnIncreasing },
  { id: "calendar", label: "Editorial Calendar", short: "Calendar", icon: CalendarDays },
  { id: "repurpose", label: "Repurpose & Infographics", short: "Repurpose", icon: Layers3 },
] as const;

type PanelId = (typeof tabs)[number]["id"];

export default function InteractiveStudioSimulator({ panels }: { panels: Record<PanelId, ReactNode> }) {
  const uid = useId();
  const [active, setActive] = useState(0);
  const [vertical, setVertical] = useState(false);
  const frame = useRef<HTMLElement | null>(null);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const rail = matchMedia("(min-width: 841px)");
    const update = () => setVertical(rail.matches);
    update();
    rail.addEventListener("change", update);

    const node = frame.current;
    const observer = node && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-in-view", "true");
          observer?.disconnect();
        }
      }, { threshold: 0.2 })
      : null;
    if (node && observer) observer.observe(node);
    return () => {
      rail.removeEventListener("change", update);
      observer?.disconnect();
    };
  }, []);

  const handleTabsKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    if (event.key === (vertical ? "ArrowDown" : "ArrowRight")) next = (active + 1) % tabs.length;
    else if (event.key === (vertical ? "ArrowUp" : "ArrowLeft")) next = (active + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    controls.current[next]?.focus();
  };

  return (
    <section ref={frame} aria-label="Interactive Studio preview" className={styles.frame}>
      <div className={styles.frameBar}>
        <span><span className={styles.frameMark}><FileText size={15} aria-hidden="true" /></span> Content Writer Studio</span>
        <span className={styles.sample}>Sample workspace</span>
      </div>
      <div className={styles.frameBody}>
        <div role="tablist" aria-label="Explore Studio" aria-orientation={vertical ? "vertical" : "horizontal"}
          className={styles.tabs} onKeyDown={handleTabsKey}>
          {tabs.map(({ id, label, short, icon: Icon }, index) => (
            <button key={id} type="button" role="tab" id={`${uid}-tab-${id}`}
              ref={(node) => { controls.current[index] = node; }}
              aria-selected={active === index} aria-controls={`${uid}-panel-${id}`}
              tabIndex={active === index ? 0 : -1} aria-label={label} onClick={() => setActive(index)}>
              <Icon size={17} aria-hidden="true" /><span className={styles.tabFull}>{label}</span><span className={styles.tabShort}>{short}</span>
            </button>
          ))}
        </div>
        {tabs.map(({ id }, index) => (
          <div key={id} className={styles.panel} role="tabpanel" id={`${uid}-panel-${id}`}
            aria-labelledby={`${uid}-tab-${id}`} tabIndex={0} hidden={active !== index}>{panels[id]}</div>
        ))}
      </div>
    </section>
  );
}
