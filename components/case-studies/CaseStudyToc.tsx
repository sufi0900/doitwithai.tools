"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface CaseStudyTocItem {
  id: string;
  label: string;
}

interface CaseStudyTocProps {
  items: CaseStudyTocItem[];
}

export function CaseStudyToc({ items }: CaseStudyTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    setActiveId(id);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const headerOffset = 96;
    const targetTop =
      target.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });

    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#111827]">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        In This Study
      </p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => handleClick(e, item.id)}
                aria-current={isActive ? "location" : undefined}
                className={`block rounded-lg px-2.5 py-1.5 transition-all duration-200 ease-out motion-reduce:transition-none ${
                  isActive
                    ? "bg-[#5271FF]/10 font-semibold text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#8198FF]"
                    : "text-slate-600 hover:bg-white hover:text-[#5271FF] dark:text-slate-300 dark:hover:bg-[#0F1523] dark:hover:text-[#8198FF]"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Link
          href="/tools/ai-citation-readiness-checker"
          className="block w-full rounded-xl bg-[#5271FF] px-3 py-2 text-center text-xs font-semibold text-white transition-all duration-200 ease-out hover:bg-[#415CE0]"
        >
          Audit Your Site Free →
        </Link>
      </div>
    </div>
  );
}
