"use client";

import React, { useState } from "react";
import {
  CaseStudyAssetSlot,
  getCaseStudyAssetUrl,
} from "@/lib/case-studies/registry";

interface CaseStudyFigureProps {
  slug: string;
  slot: CaseStudyAssetSlot;
  figureNumber: number;
}

export function CaseStudyFigure({
  slug,
  slot,
  figureNumber,
}: CaseStudyFigureProps) {
  const imageUrl = getCaseStudyAssetUrl(slug, slot.filename);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
      {imageUrl && !imgFailed ? (
        <div className="bg-white dark:bg-[#0B1120]">
          <img
            src={imageUrl}
            alt={slot.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-auto w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center border-b border-dashed border-slate-300 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 px-6 py-12 text-center dark:border-slate-700 dark:from-[#0F1523] dark:via-[#111827] dark:to-[#131C31]">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-xs font-semibold text-[#5271FF] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#8198FF]">
            <span>Figure {figureNumber}</span>
            <span aria-hidden="true">•</span>
            <span>{slot.aspectHint}</span>
          </div>
          <p className="max-w-xl text-base font-semibold text-slate-900 dark:text-white">
            {slot.title}
          </p>
          <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            {slot.annotationPlan}
          </p>
          <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-300">
            R2 Asset Filename: {slot.filename}
          </div>
        </div>
      )}
      <figcaption className="px-5 py-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        <span className="font-semibold text-slate-900 dark:text-slate-200">
          Figure {figureNumber}:
        </span>{" "}
        {slot.caption}
      </figcaption>
    </figure>
  );
}
