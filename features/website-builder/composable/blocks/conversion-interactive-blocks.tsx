import React, { type ReactElement } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  CARD_BORDERS,
  CARD_SHADOWS,
  CARD_SURFACES,
  ELEVATED_PANEL_SURFACES,
  MUTED_TEXT,
  SECTION_SURFACES,
  SUBTLE_META_TEXT,
  asArray,
  asString,
  pickBorder,
  pickShadow,
  pickSurface,
  safeHref,
  safeRender,
  type CardBorderVariant,
  type CardShadowVariant,
  type SurfaceVariant,
} from "../tokens";
import {
  CategorizedComparisonMatrixClient,
  InteractiveRoiCalculatorClient,
  MultiStepLeadWizardClient,
  type CategorizedMatrixRow,
} from "./client/ConversionInteractiveIslands";

export interface InteractiveRoiCalculatorBlockProps {
  id?: string;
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
}

export interface MultiStepLeadWizardBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  goalOptions: Array<{ label: string }>;
  teamSizeOptions: Array<{ label: string }>;
  submitLabel: string;
  successMessage: string;
}

export interface CategorizedComparisonMatrixBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  heading: string;
  subheading: string;
  starterHeader: string;
  proHeader: string;
  scaleHeader: string;
  rows: CategorizedMatrixRow[];
}

export interface ChangelogReleaseEntry {
  version: string;
  date: string;
  category: "New" | "Improved" | "Fixed";
  title: string;
  summary: string;
  linkLabel?: string;
  linkHref?: string;
}

export interface ProductChangelogTimelineBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  releases: ChangelogReleaseEntry[];
}

export interface TeamRoleMemberItem {
  roleTitle: string;
  focusArea: string;
  bio: string;
  badge?: string;
  linkLabel?: string;
  linkHref?: string;
}

export interface TeamFounderGridBlockProps {
  id?: string;
  surface: SurfaceVariant;
  border: CardBorderVariant;
  shadow: CardShadowVariant;
  eyebrow: string;
  heading: string;
  subheading: string;
  members: TeamRoleMemberItem[];
}

export interface AnnouncementRibbonBlockProps {
  id?: string;
  surface: SurfaceVariant;
  badge: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

export type ConversionInteractiveBlockComponents = {
  InteractiveRoiCalculatorBlock: InteractiveRoiCalculatorBlockProps;
  MultiStepLeadWizardBlock: MultiStepLeadWizardBlockProps;
  CategorizedComparisonMatrixBlock: CategorizedComparisonMatrixBlockProps;
  ProductChangelogTimelineBlock: ProductChangelogTimelineBlockProps;
  TeamFounderGridBlock: TeamFounderGridBlockProps;
  AnnouncementRibbonBlock: AnnouncementRibbonBlockProps;
};

const DEFAULT_MATRIX_ROWS: CategorizedMatrixRow[] = [
  {
    category: "Core Builder",
    feature: "Visual Drag & Drop Puck Canvas",
    starter: "Included",
    pro: "Included",
    scale: "Included",
  },
  {
    category: "Core Builder",
    feature: "55 Verified Composable Blocks",
    starter: "Included",
    pro: "Included",
    scale: "Included",
  },
  {
    category: "AI & Automation",
    feature: "Instant 0-Token AI Layout Shortcuts",
    starter: "Included",
    pro: "Included",
    scale: "Included",
  },
  {
    category: "AI & Automation",
    feature: "7-Tool Right-Panel AI Website Agent",
    starter: "No",
    pro: "100 credits / mo",
    scale: "400 credits / mo",
  },
  {
    category: "SEO & Publishing",
    feature: "Edge-Cached Public RSC Delivery (< 5 ms)",
    starter: "Included",
    pro: "Included",
    scale: "Included",
  },
  {
    category: "SEO & Publishing",
    feature: "Synced AI Content Writer Blog Grid",
    starter: "No",
    pro: "Included",
    scale: "Multi-Site Sync",
  },
];

const DEFAULT_RELEASES: ChangelogReleaseEntry[] = [
  {
    version: "v4.3",
    date: "Dec 2026",
    category: "New",
    title: "Interactive ROI Calculator, Multi-Step Lead Wizard & 55-Block Registry",
    summary:
      "Added 11 pro navigation, layout, and conversion blocks with scoped Light/Dark WCAG AA contrast isolation.",
    linkLabel: "Open Composable Studio",
    linkHref: "/ai-website-builder",
  },
  {
    version: "v4.2",
    date: "Dec 2026",
    category: "Improved",
    title: "Hybrid AI Image & Infographic Engine in Writer Studio",
    summary:
      "Combined Gemini Art Director prompts with Cloudflare Workers AI backdrops and crisp 1200×630 PNG typography export.",
    linkLabel: "Explore Content Writer",
    linkHref: "/ai-content-writer",
  },
  {
    version: "v4.1",
    date: "Dec 2026",
    category: "Fixed",
    title: "Scoped Theme Tokens & Zero-Leakage Dark/Light Preview",
    summary:
      "Isolated site previews from global .dark classes and verified all 90 foreground/background pairs at >= 4.5:1 contrast.",
  },
];

const DEFAULT_TEAM_ROLES: TeamRoleMemberItem[] = [
  {
    roleTitle: "Search & AI Architecture Lead",
    focusArea: "Technical SEO · AEO · JSON-LD Systems",
    bio: "Designs structured content workflows and entity validation pipelines for generative and organic search.",
    badge: "Architecture",
    linkLabel: "Browse SEO Tools",
    linkHref: "/tools",
  },
  {
    roleTitle: "Composable Systems Engineer",
    focusArea: "Next.js RSC · Cloudflare Workers · Puck AST",
    bio: "Maintains the 55-block composable library, lazy Zod validation, and sub-5ms edge cache delivery.",
    badge: "Platform",
    linkLabel: "Explore Builder",
    linkHref: "/ai-website-builder",
  },
  {
    roleTitle: "Editorial & Visual Automation Lead",
    focusArea: "SERP Briefs · NLP Scoring · Hybrid Infographics",
    bio: "Builds the AI Content Writer Studio, Brand Voice DNA analyzer, and multi-channel publishing kits.",
    badge: "Content Studio",
    linkLabel: "Open Writer",
    linkHref: "/ai-content-writer",
  },
];

const RELEASE_BADGE_STYLES: Record<ChangelogReleaseEntry["category"], string> = {
  New: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  Improved: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  Fixed: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
};

function asNum(val: unknown, fallback: number): number {
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

export const conversionInteractiveRenderComponents: {
  [K in keyof ConversionInteractiveBlockComponents]: {
    render: (props: ConversionInteractiveBlockComponents[K]) => ReactElement;
  };
} = {
  InteractiveRoiCalculatorBlock: {
    render: (props) =>
      safeRender("InteractiveRoiCalculatorBlock", () => (
        <InteractiveRoiCalculatorClient
          surface={pickSurface(props.surface, "crisp-light")}
          border={pickBorder(props.border, "hairline")}
          shadow={pickShadow(props.shadow, "soft")}
          eyebrow={asString(props.eyebrow, "VALUE & ROI CALCULATOR")}
          heading={asString(
            props.heading,
            "Estimate Your Monthly Time & Editorial Cost Savings",
          )}
          subheading={asString(
            props.subheading,
            "Adjust your publishing volume and hourly cost to calculate net annual savings before booking a call.",
          )}
          defaultMonthlyArticles={asNum(props.defaultMonthlyArticles, 12)}
          defaultHoursPerArticle={asNum(props.defaultHoursPerArticle, 5)}
          defaultHourlyCostUsd={asNum(props.defaultHourlyCostUsd, 45)}
          efficiencySavedPct={asNum(props.efficiencySavedPct, 65)}
          productMonthlyCostUsd={asNum(props.productMonthlyCostUsd, 19)}
          ctaLabel={asString(props.ctaLabel, "Start Building Free")}
          ctaHref={asString(props.ctaHref, "/ai-website-builder")}
        />
      )),
  },

  MultiStepLeadWizardBlock: {
    render: (props) =>
      safeRender("MultiStepLeadWizardBlock", () => {
        const rawGoals = asArray<{ label?: string }>(props.goalOptions);
        const goalOptions = (
          rawGoals.length > 0
            ? rawGoals.map((g) => asString(g?.label)).filter(Boolean)
            : [
                "Launch a Multi-Tool AI Hub",
                "Scale SEO & AEO Content Production",
                "Build a High-Converting SaaS Site",
                "Migrate Legacy Pages to Edge RSC",
              ]
        );

        const rawSizes = asArray<{ label?: string }>(props.teamSizeOptions);
        const teamSizeOptions = (
          rawSizes.length > 0
            ? rawSizes.map((s) => asString(s?.label)).filter(Boolean)
            : ["Solo Founder", "2–10 Team Members", "11+ / Agency"]
        );

        return (
          <MultiStepLeadWizardClient
            surface={pickSurface(props.surface, "warm-paper")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            eyebrow={asString(props.eyebrow, "GUIDED PROJECT INTAKE")}
            heading={asString(props.heading, "Get a Tailored Architecture Recommendation")}
            subheading={asString(
              props.subheading,
              "Answer two quick questions so we can match the right blocks, tools, and workflow for your team.",
            )}
            goalOptions={goalOptions}
            teamSizeOptions={teamSizeOptions}
            submitLabel={asString(props.submitLabel, "Request Custom Blueprint")}
            successMessage={asString(
              props.successMessage,
              "Thanks — your tailored project brief has been recorded.",
            )}
          />
        );
      }),
  },

  CategorizedComparisonMatrixBlock: {
    render: (props) =>
      safeRender("CategorizedComparisonMatrixBlock", () => {
        const rawRows = asArray<Partial<CategorizedMatrixRow>>(props.rows);
        const rows: CategorizedMatrixRow[] = (
          rawRows.length > 0 ? rawRows : DEFAULT_MATRIX_ROWS
        ).map((r, idx) => ({
          category: asString(r?.category, "Core Builder"),
          feature: asString(r?.feature, `Capability ${idx + 1}`),
          starter: asString(r?.starter, "Included"),
          pro: asString(r?.pro, "Included"),
          scale: asString(r?.scale, "Included"),
        }));

        return (
          <CategorizedComparisonMatrixClient
            surface={pickSurface(props.surface, "crisp-light")}
            border={pickBorder(props.border, "hairline")}
            shadow={pickShadow(props.shadow, "soft")}
            heading={asString(props.heading, "Compare Plan Capabilities by Category")}
            subheading={asString(
              props.subheading,
              "Filter by category on desktop or inspect the stacked vertical comparison cards on mobile.",
            )}
            tierHeaders={[
              asString(props.starterHeader, "Free Starter"),
              asString(props.proHeader, "Pro Creator"),
              asString(props.scaleHeader, "Pro Plus"),
            ]}
            rows={rows}
          />
        );
      }),
  },

  ProductChangelogTimelineBlock: {
    render: (props) =>
      safeRender("ProductChangelogTimelineBlock", () => {
        const surface = pickSurface(props.surface, "crisp-light");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const panelSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        const rawReleases = asArray<Partial<ChangelogReleaseEntry>>(props.releases);
        const releases: ChangelogReleaseEntry[] = (
          rawReleases.length > 0 ? rawReleases : DEFAULT_RELEASES
        ).map((item, idx) => ({
          version: asString(item?.version, `v4.${idx + 1}`),
          date: asString(item?.date, "Dec 2026"),
          category:
            item?.category === "New" ||
            item?.category === "Improved" ||
            item?.category === "Fixed"
              ? item.category
              : "New",
          title: asString(item?.title, `Release Milestone ${idx + 1}`),
          summary: asString(
            item?.summary,
            "Verified platform update shipped to the composable engine.",
          ),
          linkLabel: asString(item?.linkLabel),
          linkHref: asString(item?.linkHref),
        }));

        return (
          <section
            data-testid="product-changelog-timeline"
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-4xl">
              <div className="max-w-2xl">
                {asString(props.eyebrow, "PRODUCT CHANGELOG").trim() ? (
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
                    {asString(props.eyebrow, "PRODUCT CHANGELOG")}
                  </span>
                ) : null}
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(props.heading, "What We Have Shipped Recently")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className="mt-8 space-y-4">
                {releases.map((rel, idx) => (
                  <article
                    key={`${rel.version}-${idx}`}
                    className={`rounded-2xl p-6 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-lg bg-[#3B5BDB] px-2.5 py-1 font-mono text-xs font-bold text-white">
                          {rel.version}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${RELEASE_BADGE_STYLES[rel.category]}`}
                        >
                          {rel.category}
                        </span>
                      </div>
                      <span className={`text-xs font-medium ${SUBTLE_META_TEXT[surface]}`}>
                        {rel.date}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold tracking-tight">
                      {rel.title}
                    </h3>
                    <p className={`mt-1.5 text-sm leading-relaxed ${MUTED_TEXT[surface]}`}>
                      {rel.summary}
                    </p>

                    {rel.linkLabel ? (
                      <div className="mt-4">
                        <a
                          href={safeHref(rel.linkHref || "#")}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                        >
                          <span>{rel.linkLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  TeamFounderGridBlock: {
    render: (props) =>
      safeRender("TeamFounderGridBlock", () => {
        const surface = pickSurface(props.surface, "warm-paper");
        const border = pickBorder(props.border, "hairline");
        const shadow = pickShadow(props.shadow, "soft");
        const panelSurface =
          surface === "matte-dark"
            ? CARD_SURFACES["matte-dark"]
            : ELEVATED_PANEL_SURFACES[surface];

        const rawMembers = asArray<Partial<TeamRoleMemberItem>>(props.members);
        const members: TeamRoleMemberItem[] = (
          rawMembers.length > 0 ? rawMembers : DEFAULT_TEAM_ROLES
        ).map((m, idx) => ({
          roleTitle: asString(m?.roleTitle, `Specialist Role ${idx + 1}`),
          focusArea: asString(m?.focusArea, "Core Engineering & Strategy"),
          bio: asString(
            m?.bio,
            "Dedicated to building fast, accessible, and verifiable web experiences.",
          ),
          badge: asString(m?.badge, `0${idx + 1}`),
          linkLabel: asString(m?.linkLabel),
          linkHref: asString(m?.linkHref),
        }));

        return (
          <section
            data-testid="team-founder-grid-block"
            className={`${SECTION_SURFACES[surface]} px-4 py-14 sm:px-6 sm:py-16 lg:px-8`}
          >
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl">
                {asString(props.eyebrow, "TEAM & LEADERSHIP").trim() ? (
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B5BDB] dark:text-[#7892FF]">
                    {asString(props.eyebrow, "TEAM & LEADERSHIP")}
                  </span>
                ) : null}
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  {asString(props.heading, "Built by Search & Systems Specialists")}
                </h2>
                {asString(props.subheading).trim() ? (
                  <p className={`mt-2 text-base leading-relaxed ${MUTED_TEXT[surface]}`}>
                    {props.subheading}
                  </p>
                ) : null}
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {members.map((member, idx) => (
                  <article
                    key={`${member.roleTitle}-${idx}`}
                    className={`flex flex-col justify-between rounded-2xl p-6 ${panelSurface} ${CARD_BORDERS[border]} ${CARD_SHADOWS[shadow]}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B5BDB]/10 text-xs font-extrabold text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                          {member.roleTitle.slice(0, 2).toUpperCase()}
                        </span>
                        {member.badge ? (
                          <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-semibold dark:bg-white/10">
                            {member.badge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-4 text-base font-bold tracking-tight">
                        {member.roleTitle}
                      </h3>
                      <div className="mt-1 text-xs font-semibold text-[#3B5BDB] dark:text-[#7892FF]">
                        {member.focusArea}
                      </div>
                      <p className={`mt-2.5 text-xs leading-relaxed sm:text-sm ${MUTED_TEXT[surface]}`}>
                        {member.bio}
                      </p>
                    </div>

                    {member.linkLabel ? (
                      <div className="mt-5 border-t border-slate-200 pt-3.5 dark:border-white/[0.08]">
                        <a
                          href={safeHref(member.linkHref || "#")}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#3B5BDB] hover:underline dark:text-[#7892FF]"
                        >
                          <span>{member.linkLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </a>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }),
  },

  AnnouncementRibbonBlock: {
    render: (props) =>
      safeRender("AnnouncementRibbonBlock", () => {
        const surface = pickSurface(props.surface, "matte-dark");
        return (
          <div
            data-testid="announcement-ribbon-block"
            className={`${SECTION_SURFACES[surface]} border-b border-slate-200/80 px-4 py-2.5 text-xs dark:border-white/[0.08]`}
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3B5BDB] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-3 w-3" aria-hidden />
                {asString(props.badge, "NEW RELEASE")}
              </span>
              <span className="font-medium">
                {asString(
                  props.message,
                  "Composable Website Builder V4 is live with 55 modular blocks and WCAG AA theme isolation.",
                )}
              </span>
              {asString(props.ctaLabel, "Explore What's New").trim() ? (
                <a
                  href={safeHref(props.ctaHref || "/ai-website-builder")}
                  className="inline-flex items-center gap-1 font-bold text-[#3B5BDB] underline-offset-4 hover:underline dark:text-[#7892FF]"
                >
                  <span>{asString(props.ctaLabel, "Explore What's New")}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        );
      }),
  },
};

export const CONVERSION_INTERACTIVE_BLOCKS = conversionInteractiveRenderComponents;
