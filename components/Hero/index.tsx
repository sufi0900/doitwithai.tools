"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import styles from "./studio-hero.module.css";

export default function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && !motion.matches && player.dataset.paused !== "true") {
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.25 });
    observer.observe(player);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function toggle() {
    const player = video.current;
    if (!player) return;
    player.dataset.paused = String(!player.paused);
    if (player.paused) void player.play().catch(() => {});
    else player.pause();
  }

  return (
    <section className={styles.hero} aria-labelledby="studio-hero-heading">
      <div className={styles.layout}>
        <div>
          <h1 id="studio-hero-heading">Build your website, write your content, and improve your SEO with AI.</h1>
          <p>Go from a keyword idea to an article, turn it into social posts, and check the pages you publish. It all comes together in one studio.</p>
          <div className={styles.actions}>
            <Link href="/studio">Open Studio <ArrowRight size={17} /></Link>
            <Link href="/tools">Explore SEO tools</Link>
          </div>
        </div>
        <figure className={styles.card}>
          <video ref={video} width="1008" height="672" muted playsInline loop preload="none"
            poster="/media/home/studio-workflow.webp" src="/media/home/studio-workflow.mp4"
            aria-label="Studio walkthrough demonstrating a website template, a search brief, a sample Content Score change, internal-link suggestions in Article AI, and social and email previews."
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <figcaption>Studio walkthrough
            <button type="button" onClick={toggle} aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
