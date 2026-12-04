"use client";

import { useEffect, useRef, useState } from "react";

export function useWorkflowReveal() {
  const region = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const element = region.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setRun((current) => current || 1);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRun((current) => current || 1);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { region, run, replay: () => setRun((current) => current + 1) };
}
