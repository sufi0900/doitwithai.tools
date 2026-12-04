"use client";

import React, { useId, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Minus,
} from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  safeHref,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../../tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InteractiveRoiCalculatorClient({
  surface,
  border,
  shadow,
  eyebrow,
  heading,
  subheading,
  defaultMonthlyArticles,
  defaultHoursPerArticle,
  defaultHourlyCostUsd,
  efficiencySavedPct,
  productMonthlyCostUsd,
  ctaLabel,
  ctaHref,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  defaultMonthlyArticles: number;
  defaultHoursPerArticle: number;
  defaultHourlyCostUsd: number;
  efficiencySavedPct: number;
  productMonthlyCostUsd: number;
  ctaLabel: string;
  ctaHref: string;
}) {
  const [articles, setArticles] = useState(
    Math.min(Math.max(defaultMonthlyArticles || 12, 1), 120),
  );
  const [hoursPerArticle, setHoursPerArticle] = useState(
    Math.min(Math.max(defaultHoursPerArticle || 5, 1), 24),
  );
  const [hourlyCost, setHourlyCost] = useState(
    Math.min(Math.max(defaultHourlyCostUsd || 45, 10), 250),
  );
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  const articlesId = useId();
  const hoursId = useId();
  const rateId = useId();

  const metrics = useMemo(() => {
    const safeEfficiency = Math.min(Math.max(efficiencySavedPct || 65, 20), 90) / 100;
    const baseProductMonthly = Math.max(productMonthlyCostUsd || 19, 1);
    const effectiveMonthlyPrice =
      billingCycle === "annual"
        ? Math.round(baseProductMonthly * 0.8)
        : baseProductMonthly;

    const currentMonthlyCost = articles * hoursPerArticle * hourlyCost;
    const hoursSavedPerMonth = Math.round(articles * hoursPerArticle * safeEfficiency);
    const grossMonthlySavings = Math.round(currentMonthlyCost * safeEfficiency);
    const netMonthlySavings = Math.max(0, grossMonthlySavings - effectiveMonthlyPrice);
    const netAnnualSavings = netMonthlySavings * 12;
    const annualDiscountSavings = (baseProductMonthly - effectiveMonthlyPrice) * 12;
    const roiPercent = Math.round(
      (netMonthlySavings / Math.max(effectiveMonthlyPrice, 1)) * 100,
    );

    return {
      effectiveMonthlyPrice,
      hoursSavedPerMonth,
      netMonthlySavings,
      netAnnualSavings,
      annualDiscountSavings,
      roiPercent,
    };
  }, [
    articles,
    billingCycle,
    efficiencySavedPct,
    hourlyCost,
    hoursPerArticle,
    productMonthlyCostUsd,
  ]);

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  return (
    <section
      data-testid="interactive-roi-calculator"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow ? (
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
                {eyebrow}
              </span>
            ) : null}
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          {/* Monthly vs Annual Dollar-Savings Switcher */}
          <div className="inline-flex items-center rounded-xl border border-slate-200 p-1 text-xs dark:border-white/10">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                billingCycle === "monthly"
                  ? "bg-[#3B5BDB] text-white"
                  : MUTED_TEXT[surface]
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                billingCycle === "annual"
                  ? "bg-[#3B5BDB] text-white"
                  : MUTED_TEXT[surface]
              }`}
            >
              <span>Annual</span>
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                Save ${metrics.annualDiscountSavings}/yr
              </span>
            </button>
          </div>
        </div>

        <div
          className={`mt-8 grid gap-6 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          {/* Sliders */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor={articlesId}>Articles or Pages Published / Month</label>
                <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-0.5 font-bold text-[#3B5BDB] tabular-nums dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                  {articles} pages / mo
                </span>
              </div>
              <input
                id={articlesId}
                type="range"
                min={2}
                max={80}
                value={articles}
                onChange={(e) => setArticles(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#3B5BDB]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor={hoursId}>Manual Hours per Page (Research + Draft + Visuals)</label>
                <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-0.5 font-bold text-[#3B5BDB] tabular-nums dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                  {hoursPerArticle} hrs / page
                </span>
              </div>
              <input
                id={hoursId}
                type="range"
                min={1}
                max={16}
                value={hoursPerArticle}
                onChange={(e) => setHoursPerArticle(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#3B5BDB]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label htmlFor={rateId}>Blended Hourly Team / Freelance Rate (USD)</label>
                <span className="rounded-md bg-[#3B5BDB]/10 px-2.5 py-0.5 font-bold text-[#3B5BDB] tabular-nums dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                  ${hourlyCost} / hr
                </span>
              </div>
              <input
                id={rateId}
                type="range"
                min={15}
                max={150}
                step={5}
                value={hourlyCost}
                onChange={(e) => setHourlyCost(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#3B5BDB]"
              />
            </div>
          </div>

          {/* Live ROI Outcomes */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 dark:border-white/[0.08] dark:bg-white/[0.03] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                  <Calculator className="h-3.5 w-3.5" aria-hidden />
                  Estimated Net Annual Savings
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                  {metrics.roiPercent}% ROI
                </span>
              </div>

              <div className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
                ${metrics.netAnnualSavings.toLocaleString()}
                <span className={`ml-1.5 text-sm font-medium ${SUBTLE_META_TEXT[surface]}`}>
                  / year
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 dark:border-white/[0.08]">
                <div>
                  <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                    Time Recovered
                  </div>
                  <div className="mt-0.5 text-base font-bold tabular-nums">
                    {metrics.hoursSavedPerMonth} hrs / mo
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                    Plan Investment
                  </div>
                  <div className="mt-0.5 text-base font-bold tabular-nums">
                    ${metrics.effectiveMonthlyPrice} / mo
                  </div>
                </div>
              </div>
            </div>

            {ctaLabel ? (
              <div className="mt-6">
                <a
                  href={safeHref(ctaHref)}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white transition hover:bg-[#324EC2]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function MultiStepLeadWizardClient({
  surface,
  border,
  shadow,
  eyebrow,
  heading,
  subheading,
  goalOptions,
  teamSizeOptions,
  submitLabel,
  successMessage,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  goalOptions: string[];
  teamSizeOptions: string[];
  submitLabel: string;
  successMessage: string;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedGoal, setSelectedGoal] = useState(goalOptions[0] || "Launch Multi-Tool Hub");
  const [selectedTeamSize, setSelectedTeamSize] = useState(teamSizeOptions[0] || "2–10 builders");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const notesId = useId();

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  const progressPct = step === 1 ? 33 : step === 2 ? 67 : 100;

  return (
    <section
      data-testid="multi-step-lead-wizard"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div
        className={`mx-auto max-w-2xl rounded-2xl p-6 sm:p-8 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
      >
        <div className="flex items-center justify-between gap-2">
          {eyebrow ? (
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
              {eyebrow}
            </span>
          ) : <span />}
          <span className={`text-xs font-semibold tabular-nums ${SUBTLE_META_TEXT[surface]}`}>
            Step {step} of 3
          </span>
        </div>

        <h2 className="mt-2 text-2xl font-bold tracking-tight">{heading}</h2>
        {subheading ? (
          <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
            {subheading}
          </p>
        ) : null}

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-[#3B5BDB] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              <span>{successMessage}</span>
            </div>
            <p className={`mt-2 text-xs ${MUTED_TEXT[surface]}`}>
              Goal: <strong>{selectedGoal}</strong> · Team: <strong>{selectedTeamSize}</strong>
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setStep(1);
                setName("");
                setEmail("");
                setNotes("");
              }}
              className="mt-4 inline-flex h-8 items-center rounded-lg border border-emerald-600/30 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
            >
              Start another inquiry
            </button>
          </div>
        ) : (
          <div className="mt-6">
            {step === 1 ? (
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  1. Choose your primary goal
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {goalOptions.map((goal) => {
                    const active = selectedGoal === goal;
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => setSelectedGoal(goal)}
                        className={`rounded-xl border p-3.5 text-left text-xs font-semibold transition ${
                          active
                            ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#7892FF] dark:text-white"
                            : "border-slate-200 hover:bg-slate-100/70 dark:border-white/10 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        {goal}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white hover:bg-[#324EC2]"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  2. Select your team or publishing volume
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {teamSizeOptions.map((size) => {
                    const active = selectedTeamSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedTeamSize(size)}
                        className={`rounded-xl border p-3.5 text-center text-xs font-semibold transition ${
                          active
                            ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#7892FF] dark:text-white"
                            : "border-slate-200 hover:bg-slate-100/70 dark:border-white/10 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold dark:border-white/15"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white hover:bg-[#324EC2]"
                  >
                    <span>Final Step</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!name.trim()) {
                    setError("Please enter your name.");
                    return;
                  }
                  if (!EMAIL_RE.test(email.trim())) {
                    setError("Please enter a valid email address.");
                    return;
                  }
                  setError(null);
                  setSubmitted(true);
                }}
                className="space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={nameId} className="mb-1 block text-xs font-semibold">
                      Your Name
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
                    />
                  </div>
                  <div>
                    <label htmlFor={emailId} className="mb-1 block text-xs font-semibold">
                      Work Email
                    </label>
                    <input
                      id={emailId}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={notesId} className="mb-1 block text-xs font-semibold">
                    Project Context (Optional)
                  </label>
                  <textarea
                    id={notesId}
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any specific tools, integrations, or launch dates..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
                  />
                </div>

                {error ? (
                  <p role="alert" className="text-xs font-medium text-rose-500">
                    {error}
                  </p>
                ) : null}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold dark:border-white/15"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white hover:bg-[#324EC2]"
                  >
                    <span>{submitLabel}</span>
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

export interface CategorizedMatrixRow {
  category: string;
  feature: string;
  starter: string;
  pro: string;
  scale: string;
}

export function CategorizedComparisonMatrixClient({
  surface,
  border,
  shadow,
  heading,
  subheading,
  tierHeaders,
  rows,
}: {
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  tierHeaders: [string, string, string];
  rows: CategorizedMatrixRow[];
}) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(rows.map((r) => r.category)))],
    [rows],
  );
  const [activeCategory, setActiveCategory] = useState("All");

  const visibleRows = useMemo(
    () =>
      activeCategory === "All"
        ? rows
        : rows.filter((r) => r.category === activeCategory),
    [activeCategory, rows],
  );

  const panelSurface =
    surface === "matte-dark"
      ? CARD_SURFACES["matte-dark"]
      : ELEVATED_PANEL_SURFACES[surface];

  const renderCell = (val: string) => {
    const lower = val.trim().toLowerCase();
    if (lower === "yes" || lower === "included" || lower === "true") {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
          <Check className="h-4 w-4" aria-hidden />
          <span>Included</span>
        </span>
      );
    }
    if (lower === "no" || lower === "-" || lower === "false") {
      return (
        <span className={SUBTLE_META_TEXT[surface]}>
          <Minus className="h-4 w-4" aria-hidden />
        </span>
      );
    }
    return <span className="font-semibold">{val}</span>;
  };

  return (
    <section
      data-testid="categorized-comparison-matrix"
      className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            {subheading ? (
              <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                {subheading}
              </p>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label="Filter comparison categories"
            className="flex flex-wrap gap-1.5"
          >
            {categories.map((cat) => {
              const active = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#3B5BDB] text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Table */}
        <div
          className={`mt-6 hidden overflow-x-auto rounded-2xl md:block ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
        >
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/[0.08]">
                <th className="px-5 py-4 font-bold">Capability</th>
                <th className="px-5 py-4 font-bold">{tierHeaders[0]}</th>
                <th className="px-5 py-4 font-bold text-[#3B5BDB] dark:text-[#7892FF]">
                  {tierHeaders[1]}
                </th>
                <th className="px-5 py-4 font-bold">{tierHeaders[2]}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
              {visibleRows.map((row, idx) => (
                <tr key={`${row.feature}-${idx}`}>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold">{row.feature}</div>
                    <div className={`text-[11px] ${SUBTLE_META_TEXT[surface]}`}>
                      {row.category}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">{renderCell(row.starter)}</td>
                  <td className="px-5 py-3.5">{renderCell(row.pro)}</td>
                  <td className="px-5 py-3.5">{renderCell(row.scale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (<768px) */}
        <div className="mt-6 space-y-3 md:hidden">
          {visibleRows.map((row, idx) => (
            <article
              key={`${row.feature}-${idx}`}
              className={`rounded-xl p-4 ${panelSurface} ${CARD_BORDERS[border]}`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:text-[#7892FF]">
                {row.category}
              </div>
              <h3 className="mt-1 text-sm font-bold">{row.feature}</h3>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200 pt-2.5 text-xs dark:border-white/[0.08]">
                <div>
                  <div className={`text-[10px] ${SUBTLE_META_TEXT[surface]}`}>
                    {tierHeaders[0]}
                  </div>
                  <div className="mt-0.5">{renderCell(row.starter)}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#3B5BDB] dark:text-[#7892FF]">
                    {tierHeaders[1]}
                  </div>
                  <div className="mt-0.5">{renderCell(row.pro)}</div>
                </div>
                <div>
                  <div className={`text-[10px] ${SUBTLE_META_TEXT[surface]}`}>
                    {tierHeaders[2]}
                  </div>
                  <div className="mt-0.5">{renderCell(row.scale)}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
