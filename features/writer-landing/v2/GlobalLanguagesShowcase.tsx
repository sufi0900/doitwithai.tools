"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Globe2, Languages } from "lucide-react";

interface LanguageSample {
  id: string;
  flag: string;
  label: string;
  native: string;
  rtl?: boolean;
  title: string;
  lead: string;
  meta: string;
  score: string;
}

const FEATURED_LANGUAGES: LanguageSample[] = [
  {
    id: "en",
    flag: "🇬🇧",
    label: "English",
    native: "English",
    title: "How to Structure Guides for Google AI Overviews",
    lead: "Place a concise 45-word answer immediately under every H2 heading, anchor claims to verifiable sources, and connect related sitemap pages.",
    meta: "LTR · Natural editorial cadence · Localized SERP entities",
    score: "94 / 100",
  },
  {
    id: "es",
    flag: "🇪🇸",
    label: "Spanish",
    native: "Español",
    title: "Cómo estructurar guías para Google AI Overviews",
    lead: "Incluye una respuesta directa de 45 palabras debajo de cada H2, respalda los datos con fuentes verificables y enlaza páginas clave de tu sitemap.",
    meta: "LTR · Natural Spanish phrasing · Regional intent",
    score: "93 / 100",
  },
  {
    id: "fr",
    flag: "🇫🇷",
    label: "French",
    native: "Français",
    title: "Structurer vos guides pour les résumés IA de Google",
    lead: "Placez une réponse claire de 45 mots sous chaque titre H2, citez des sources fiables et reliez vos pages stratégiques depuis votre sitemap.",
    meta: "LTR · Idiomatic French · Structured H2/H3",
    score: "92 / 100",
  },
  {
    id: "de",
    flag: "🇩🇪",
    label: "German",
    native: "Deutsch",
    title: "Leitfäden für Google AI Overviews optimal strukturieren",
    lead: "Platzieren Sie eine präzise 45-Wörter-Antwort direkt unter jeder H2-Überschrift und verknüpfen Sie geprüfte interne Seiten aus Ihrer Sitemap.",
    meta: "LTR · Technical precision · Clean compound terms",
    score: "93 / 100",
  },
  {
    id: "ar",
    flag: "🇸🇦",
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
    flag: "🇵🇰",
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
    flag: "🇯🇵",
    label: "Japanese",
    native: "日本語",
    title: "Google AI Overviewsに引用される記事構成ガイド",
    lead: "各H2見出しの直下に簡潔な要約を配置し、信頼できる出典とサイトマップ内の関連記事リンクを構造化することで引用率を高めます。",
    meta: "LTR · Natural Japanese register · Clean scanability",
    score: "93 / 100",
  },
];

const EXTRA_LANGUAGES = [
  "🇮🇹 Italian", "🇵🇹 Portuguese", "🇳🇱 Dutch", "🇵🇱 Polish", "🇹🇷 Turkish",
  "🇰🇷 Korean", "🇨🇳 Chinese (Simplified)", "🇹🇼 Chinese (Traditional)", "🇮🇳 Hindi", "🇧🇩 Bengali",
  "🇮🇩 Indonesian", "🇻🇳 Vietnamese", "🇹🇭 Thai", "🇲🇾 Malay", "🇵🇭 Filipino",
  "🇸🇪 Swedish", "🇳🇴 Norwegian", "🇩🇰 Danish", "🇫🇮 Finnish", "🇨🇿 Czech",
  "🇷🇴 Romanian", "🇭🇺 Hungarian", "🇬🇷 Greek", "🇺🇦 Ukrainian", "🇮🇱 Hebrew (RTL)",
  "🇮🇷 Persian (RTL)", "🇧🇬 Bulgarian", "🇭🇷 Croatian", "🇸🇰 Slovak", "🇸🇮 Slovenian",
  "🇷🇸 Serbian", "🇱🇹 Lithuanian", "🇱🇻 Latvian", "🇪🇪 Estonian", "🇮🇸 Icelandic",
  "🇮🇪 Irish", "🇨🇦 French (Canada)", "🇧🇷 Portuguese (Brazil)", "🇲🇽 Spanish (LatAm)", "🇿🇦 Afrikaans",
  "🇰🇪 Swahili", "🇮🇳 Tamil", "🇮🇳 Telugu",
];

export function GlobalLanguagesShowcase() {
  const [selectedId, setSelectedId] = useState<string>("en");
  const [showAll, setShowAll] = useState(false);
  const sample = FEATURED_LANGUAGES.find((l) => l.id === selectedId) ?? FEATURED_LANGUAGES[0];

  return (
    <section
      aria-labelledby="languages-heading"
      className="rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-start">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <Languages className="h-3.5 w-3.5" />
            Global Reach · 50+ Languages
          </span>
          <h2
            id="languages-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Write natively in 50+ languages—including full RTL support
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Draft directly in your target market&apos;s language instead of running clunky
            word-for-word translations. Click any language below to preview localized heading
            structure and native right-to-left rendering.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {FEATURED_LANGUAGES.map((lang) => {
              const active = lang.id === selectedId;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setSelectedId(lang.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                      : "border-slate-300/80 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  <span aria-hidden="true">{lang.flag}</span>
                  <span>{lang.label}</span>
                  {lang.rtl && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      RTL
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#5271FF]/50 bg-[#5271FF]/[0.07] px-3 py-1.5 text-xs font-bold text-[#4A6CF7] transition hover:bg-[#5271FF]/15 dark:text-[#93B4FF]"
            >
              <span>{showAll ? "Hide extra languages" : "+43 more languages"}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showAll ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Live Localized Preview Card */}
        <div className="rounded-2xl border border-slate-300/80 bg-slate-50/95 p-5 shadow-inner dark:border-slate-800 dark:bg-[#0B101D]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <Globe2 className="h-4 w-4 text-[#5271FF]" />
              <span>{sample.flag}</span>
              {sample.label} ({sample.native})
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Score {sample.score}
            </span>
          </div>

          <div
            dir={sample.rtl ? "rtl" : "ltr"}
            className="mt-4 rounded-xl border border-slate-200/95 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-5"
          >
            <span className="inline-block rounded bg-[#5271FF]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              H1 · Localized Draft
            </span>
            <h3 className="mt-2.5 text-base font-extrabold leading-snug text-slate-900 dark:text-white sm:text-lg">
              {sample.title}
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              {sample.lead}
            </p>
          </div>

          <p className="mt-3.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {sample.meta}
          </p>
        </div>
      </div>

      {/* Expandable Responsive Full Language Drawer */}
      {showAll && (
        <div className="mt-6 rounded-xl border border-slate-300/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B101D]">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            All 43 additional supported languages in Studio
          </p>
          <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {EXTRA_LANGUAGES.map((lang) => (
              <span
                key={lang}
                className="truncate rounded-lg border border-slate-200/95 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
