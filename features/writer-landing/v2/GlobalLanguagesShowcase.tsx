"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe2, Languages } from "lucide-react";

interface LanguageSample {
  id: string;
  label: string;
  native: string;
  rtl?: boolean;
  title: string;
  lead: string;
  meta: string;
  score: string;
}

const LANGUAGE_SAMPLES: LanguageSample[] = [
  {
    id: "en",
    label: "English",
    native: "English",
    title: "How to Structure Guides for Google AI Overviews",
    lead: "Place a concise 45-word answer immediately under every H2 heading, anchor claims to verifiable sources, and connect related sitemap pages.",
    meta: "LTR · Natural editorial cadence · Localized SERP entities",
    score: "94 / 100",
  },
  {
    id: "es",
    label: "Spanish",
    native: "Español",
    title: "Cómo estructurar guías para Google AI Overviews",
    lead: "Incluye una respuesta directa de 45 palabras debajo de cada H2, respalda los datos con fuentes verificables y enlaza páginas clave de tu sitemap.",
    meta: "LTR · Natural Spanish phrasing · Regional intent",
    score: "93 / 100",
  },
  {
    id: "fr",
    label: "French",
    native: "Français",
    title: "Structurer vos guides pour les résumés IA de Google",
    lead: "Placez une réponse claire de 45 mots sous chaque titre H2, citez des sources fiables et reliez vos pages stratégiques depuis votre sitemap.",
    meta: "LTR · Idiomatic French · Structured H2/H3",
    score: "92 / 100",
  },
  {
    id: "de",
    label: "German",
    native: "Deutsch",
    title: "Leitfäden für Google AI Overviews optimal strukturieren",
    lead: "Platzieren Sie eine präzise 45-Wörter-Antwort direkt unter jeder H2-Überschrift und verknüpfen Sie geprüfte interne Seiten aus Ihrer Sitemap.",
    meta: "LTR · Technical precision · Clean compound terms",
    score: "93 / 100",
  },
  {
    id: "ar",
    label: "Arabic",
    native: "العربية",
    rtl: true,
    title: "كيف تهيئ مقالاتك للظهور في ملخصات الذكاء الاصطناعي",
    lead: "ضع إجابة مباشرة ومختصرة أسفل كل عنوان رئيسي، وادعم المحتوى بمصادر موثوقة وروابط داخلية من خريطة موقعك لتعزيز الموثوقية.",
    meta: "RTL Native · Clean Arabic typography · Schema-ready",
    score: "92 / 100",
  },
  {
    id: "ur",
    label: "Urdu",
    native: "اردو",
    rtl: true,
    title: "گوگل اے آئی سرچ کے لیے مضامین کو کیسے ترتیب دیں",
    lead: "ہر اہم ہیڈنگ کے فوراً بعد مختصر اور واضح جواب لکھیں، مستند حوالہ جات شامل کریں اور اپنی ویب سائٹ کے متعلقہ صفحات کے انٹرنل لنکس جوڑیں۔",
    meta: "RTL Native · Natural Urdu flow · Local search intent",
    score: "92 / 100",
  },
  {
    id: "ja",
    label: "Japanese",
    native: "日本語",
    title: "Google AI Overviewsに引用される記事構成ガイド",
    lead: "各H2見出しの直下に簡潔な要約を配置し、信頼できる出典とサイトマップ内の関連記事リンクを構造化することで引用率を高めます。",
    meta: "LTR · Natural Japanese register · Clean scanability",
    score: "93 / 100",
  },
];

export function GlobalLanguagesShowcase() {
  const [selectedId, setSelectedId] = useState<string>("en");
  const sample = LANGUAGE_SAMPLES.find((l) => l.id === selectedId) ?? LANGUAGE_SAMPLES[0];

  return (
    <section
      aria-labelledby="languages-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <Languages className="h-3.5 w-3.5" />
            Global Reach · 50+ Languages
          </span>
          <h2
            id="languages-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Write natively in 50+ languages—including full RTL support
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            Draft directly in your target market&apos;s language instead of running clunky
            word-for-word translations. Click any language below to preview localized heading
            structure and native right-to-left rendering.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {LANGUAGE_SAMPLES.map((lang) => {
              const active = lang.id === selectedId;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setSelectedId(lang.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <span>{lang.label}</span>
                  {lang.rtl && (
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-300">
                      RTL
                    </span>
                  )}
                </button>
              );
            })}
            <span className="inline-flex items-center rounded-full border border-dashed border-white/15 px-3 py-1.5 text-xs font-medium text-slate-400">
              +43 more languages
            </span>
          </div>
        </div>

        {/* Live Localized Preview Card */}
        <div className="rounded-2xl border border-indigo-400/25 bg-[#070b16] p-5 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
              <Globe2 className="h-4 w-4 text-indigo-300" />
              {sample.label} ({sample.native})
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Score {sample.score}
            </span>
          </div>

          <div
            dir={sample.rtl ? "rtl" : "ltr"}
            className="mt-4 rounded-xl border border-white/[0.07] bg-[#0e1529] p-4 sm:p-5"
          >
            <span className="inline-block rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
              H1 · Localized Draft
            </span>
            <h3 className="mt-2.5 text-base font-bold leading-snug text-white sm:text-lg">
              {sample.title}
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {sample.lead}
            </p>
          </div>

          <p className="mt-3.5 text-[11px] font-medium text-slate-400">{sample.meta}</p>
        </div>
      </div>
    </section>
  );
}
