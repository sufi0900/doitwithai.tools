"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Layers3,
  WandSparkles,
  ArrowRight,
  Check,
  Sparkles,
  Pause,
  Play,
} from "lucide-react";
import type { HomeArticle, HomeResource } from "./data";
import JourneySimulation from "./JourneySimulation";

const steps = [
  {
    title: "Master the SEO & AI playbook",
    label: "Read the guides",
    description:
      "Start with practical AI SEO and content strategy guides to understand search intent, E-E-A-T signals, and what makes a page worth ranking.",
    href: "/ai-seo",
    Icon: BookOpen,
    short: "Learn",
    detail: "Know what ranks on Google & AI search",
    note: "Study real examples, map reader intent, and lock in the structure your page needs before writing a single word.",
    items: ["AI SEO playbooks", "Search intent clarity", "Human judgment"],
  },
  {
    title: "Customize prompts & assets",
    label: "Explore prompts & resources",
    description:
      "Pick a variable-driven prompt, visual reference, or free playbook and adapt it to your brand voice, audience, and target topic.",
    href: "/prompts",
    Icon: Layers3,
    short: "Prepare",
    detail: "Turn generic prompts into your brief",
    note: "Inject your real context into our living library of customizable prompts, checklists, and visual templates.",
    items: ["Live {{variable}} prompts", "Visual references", "Free playbooks"],
  },
  {
    title: "Build & publish in Studio",
    label: "Open Studio Free",
    description:
      "Move from preparation to execution—use Content Studio or 100+ free browser tools to write, audit, design visuals, and distribute across 10+ channels.",
    href: "/studio",
    Icon: WandSparkles,
    short: "Do",
    detail: "Create, audit, and ship with AI",
    note: "Draft search-backed articles, run live on-page and technical SEO checks, and refine every detail before publishing.",
    items: ["AI Content Studio", "100+ free tools", "Review & publish"],
  },
];

export default function HomeJourney({
  articles = [],
  resources = [],
}: {
  articles?: HomeArticle[];
  resources?: HomeResource[];
}) {
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const board = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    if (board.current) observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = steps[selected];

  return (
    <section
      aria-labelledby="workflow-title"
      className="home-section home-journey-section"
    >
      <div className="home-shell">
        <div className="home-journey-heading">
          <p className="home-eyebrow">How the ecosystem connects</p>
          <h2 id="workflow-title" className="home-title">
            Learn it. Prepare it. Do it with AI.
          </h2>
          <p className="home-description">
            Master the strategy in our guides, customize your prompts and
            resources, then execute inside Content Studio and 100+ free tools.
          </p>
        </div>
        <div
          ref={board}
          className={`home-journey-board ${paused || !inView ? "is-paused" : ""}`}
        >
          <div className="home-project-node">
            <Sparkles aria-hidden size={18} />
            <span>Your next authority campaign</span>
            <span className="home-node-signal" aria-hidden />
          </div>
          <div className="home-journey-route" aria-hidden>
            <svg viewBox="0 0 1000 70" preserveAspectRatio="none">
              <path d="M500 0V20Q500 35 485 35H182Q166 35 166 52V70M500 35V70M500 35H818Q834 35 834 52V70" />
              <path
                className="home-route-flow"
                d="M500 0V20Q500 35 485 35H182Q166 35 166 52V70M500 35V70M500 35H818Q834 35 834 52V70"
              />
            </svg>
          </div>
          <div
            role="tablist"
            aria-label="Explore the learning journey"
            className="home-journey-nodes"
          >
            {steps.map(({ title, short, Icon }, i) => (
              <button
                key={short}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`journey-tab-${i}`}
                aria-controls="journey-preview"
                aria-selected={selected === i}
                tabIndex={selected === i ? 0 : -1}
                className={`home-journey-step home-journey-node ${selected === i ? "is-active" : ""}`}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => {
                  let next = i;
                  if (e.key === "ArrowRight" || e.key === "ArrowDown")
                    next = (i + 1) % 3;
                  else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
                    next = (i + 2) % 3;
                  else if (e.key === "Home") next = 0;
                  else if (e.key === "End") next = 2;
                  else return;
                  e.preventDefault();
                  setSelected(next);
                  tabs.current[next]?.focus();
                }}
              >
                <span className="home-node-icon">
                  <Icon aria-hidden />
                </span>
                <span className="home-node-copy">
                  <span className="home-node-label">
                    0{i + 1} / {short}
                  </span>
                  <span className="home-node-title">{title}</span>
                </span>
                <ArrowRight aria-hidden size={18} />
              </button>
            ))}
          </div>
          <div
            id="journey-preview"
            role="tabpanel"
            aria-labelledby={`journey-tab-${selected}`}
            tabIndex={0}
            className="home-journey-preview"
          >
            <div className="home-preview-copy" key={selected}>
              <p className="home-eyebrow">Step 0{selected + 1}</p>
              <h3>{step.detail}</h3>
              <p>{step.note}</p>
              <div className="home-preview-chips">
                {step.items.map((item) => (
                  <span key={item}>
                    <Check aria-hidden size={14} />
                    {item}
                  </span>
                ))}
              </div>
              <Link href={step.href} className="home-primary-button">
                {step.label}
                <ArrowRight aria-hidden size={16} />
              </Link>
            </div>
            <div
              className={`home-preview-scene home-preview-scene-${selected}`}
              aria-hidden
            >
              <div className="home-scene-orbit" />
              <div className="home-scene-orbit home-scene-orbit-inner" />
              <span className="home-scene-badge">
                <step.Icon size={16} />
                {step.short} with confidence
              </span>
              <JourneySimulation
                stage={selected}
                active={inView && !paused}
                articles={articles}
                resources={resources}
              />
              <span className="home-scene-bottom">
                <Check size={14} />
                Your judgment connects every step
              </span>
            </div>
          </div>
          <div className="home-journey-footer">
            <span>Select a step to explore the workflow.</span>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-pressed={paused}
            >
              {paused ? (
                <Play size={14} aria-hidden />
              ) : (
                <Pause size={14} aria-hidden />
              )}
              {paused ? "Play visuals" : "Pause visuals"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
