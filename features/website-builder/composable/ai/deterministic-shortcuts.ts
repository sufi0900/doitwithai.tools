import type { ComposableSiteDocument } from "../schema";
import type { ComposableAgentToolCall } from "./agent-tools";

export interface DeterministicShortcutMatch {
  matched: true;
  toolCalls: ComposableAgentToolCall[];
  explanation: string;
}

export type DeterministicShortcutResult =
  | DeterministicShortcutMatch
  | { matched: false };

const SECTION_SHORTCUT_MAP: Array<{
  pattern: RegExp;
  blockType: string;
  label: string;
  defaultProps?: Record<string, unknown>;
}> = [
  {
    pattern: /\b(add|insert)\b.*\b(pricing|plans|tiers)\b/i,
    blockType: "PricingTierTable",
    label: "Pricing Tier Table",
  },
  {
    pattern: /\b(add|insert)\b.*\b(faq|questions|accordion)\b/i,
    blockType: "FaqAccordion",
    label: "FAQ Accordion",
  },
  {
    pattern: /\b(add|insert)\b.*\b(contact|lead form|inquiry)\b/i,
    blockType: "ContactLeadForm",
    label: "Contact & Lead Form",
  },
  {
    pattern: /\b(add|insert)\b.*\b(newsletter|subscribe)\b/i,
    blockType: "NewsletterSubscribeBar",
    label: "Newsletter Subscribe Bar",
  },
  {
    pattern: /\b(add|insert)\b.*\b(waitlist)\b/i,
    blockType: "WaitlistCaptureCard",
    label: "Waitlist Capture Card",
  },
  {
    pattern: /\b(add|insert)\b.*\b(kpi|metrics|stats strip)\b/i,
    blockType: "KpiMetricStrip",
    label: "KPI Metric Strip",
  },
  {
    pattern: /\b(add|insert)\b.*\b(data grid|sortable table|table)\b/i,
    blockType: "SortableDataGrid",
    label: "Sortable Data Grid",
  },
  {
    pattern: /\b(add|insert)\b.*\b(bar chart|line chart|area chart|chart)\b/i,
    blockType: "BarLineAreaChart",
    label: "Bar / Line / Area Chart",
  },
  {
    pattern: /\b(add|insert)\b.*\b(funnel)\b/i,
    blockType: "FunnelChartBlock",
    label: "Conversion Funnel Chart",
  },
  {
    pattern: /\b(add|insert)\b.*\b(tool directory|tools grid|tool hub)\b/i,
    blockType: "ToolDirectoryGridBlock",
    label: "Interactive Tool Directory Grid",
  },
  {
    pattern: /\b(add|insert)\b.*\b(testimonial|reviews|social proof)\b/i,
    blockType: "TestimonialCarousel",
    label: "Testimonial Carousel",
  },
  {
    pattern: /\b(add|insert)\b.*\b(cta|call to action|banner)\b/i,
    blockType: "CtaBanner",
    label: "CTA Banner",
  },
  {
    pattern: /\b(add|insert)\b.*\b(timeline|steps|how it works)\b/i,
    blockType: "TimelineSteps",
    label: "Timeline Steps",
  },
];

/**
 * Zero-LLM deterministic command router.
 * Executes common visual edits in <1ms with zero AI token spend.
 */
export function tryDeterministicAgentShortcut(
  rawInstruction: string,
  site: ComposableSiteDocument,
  activePageSlug?: string,
): DeterministicShortcutResult {
  const instruction = rawInstruction.trim();
  if (!instruction || instruction.length > 180) {
    return { matched: false };
  }

  const pageSlug = activePageSlug || site.activePageSlug || "home";
  const activePage = site.pages.find((p) => p.slug === pageSlug) ?? site.pages[0];

  // 1. Theme mode / surface shortcuts
  if (/^(switch|set|change|make)\b.*\bdark\s*(mode|theme|surface)?$/i.test(instruction)) {
    return {
      matched: true,
      toolCalls: [
        {
          tool: "update_theme_tokens",
          mode: "dark",
          surface: "matte-dark",
          applySurfaceToActivePage: true,
        },
      ],
      explanation: "Switched theme to Matte Dark mode instantly (0 LLM tokens).",
    };
  }

  if (/^(switch|set|change|make)\b.*\blight\s*(mode|theme|surface)?$/i.test(instruction)) {
    return {
      matched: true,
      toolCalls: [
        {
          tool: "update_theme_tokens",
          mode: "light",
          surface: "crisp-light",
          applySurfaceToActivePage: true,
        },
      ],
      explanation: "Switched theme to Crisp Light mode instantly (0 LLM tokens).",
    };
  }

  if (/^(switch|set|change|make)\b.*\bwarm\s*paper\b/i.test(instruction)) {
    return {
      matched: true,
      toolCalls: [
        {
          tool: "update_theme_tokens",
          mode: "light",
          surface: "warm-paper",
          applySurfaceToActivePage: true,
        },
      ],
      explanation: "Switched surface to Warm Paper instantly (0 LLM tokens).",
    };
  }

  // 2. Accent color shortcuts
  const accentMatch = instruction.match(
    /\b(?:accent|color|theme)\b.*\b(cobalt|emerald|indigo|amber|rose)\b/i,
  );
  if (accentMatch?.[1]) {
    const accent = accentMatch[1].toLowerCase() as
      | "cobalt"
      | "emerald"
      | "indigo"
      | "amber"
      | "rose";
    return {
      matched: true,
      toolCalls: [{ tool: "update_theme_tokens", accent }],
      explanation: `Updated accent color to ${accent} instantly (0 LLM tokens).`,
    };
  }

  // 3. Radius shortcuts
  const radiusMatch = instruction.match(
    /\b(?:corners|radius|borders)\b.*\b(sharp|soft|rounded)\b/i,
  );
  if (radiusMatch?.[1]) {
    const radius = radiusMatch[1].toLowerCase() as "sharp" | "soft" | "rounded";
    return {
      matched: true,
      toolCalls: [{ tool: "update_theme_tokens", radius }],
      explanation: `Updated corner radius to ${radius} instantly (0 LLM tokens).`,
    };
  }

  // 4. Add a new page shortcut (e.g., "add a pricing page", "create contact page")
  const addPageMatch = instruction.match(
    /^(?:add|create)\s+(?:a\s+)?(?:new\s+)?([a-z0-9\s-]{2,28})\s+page$/i,
  );
  if (addPageMatch?.[1]) {
    const rawTitle = addPageMatch[1].trim();
    const title = rawTitle
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
    return {
      matched: true,
      toolCalls: [
        {
          tool: "add_page",
          slug: rawTitle.toLowerCase(),
          title,
        },
      ],
      explanation: `Created new "${title}" page instantly (0 LLM tokens).`,
    };
  }

  // 5. Remove last section shortcut
  if (/^(remove|delete)\s+(?:the\s+)?last\s+section$/i.test(instruction)) {
    const lastIdx = Math.max(0, (activePage?.data.content.length ?? 1) - 1);
    return {
      matched: true,
      toolCalls: [
        {
          tool: "remove_section",
          pageSlug,
          sectionIndex: lastIdx,
        },
      ],
      explanation: "Removed the last section instantly (0 LLM tokens).",
    };
  }

  // 6. Reorder section shortcut (e.g., "move section 3 to position 1" or "move section 2 to top")
  const moveMatch = instruction.match(
    /^move\s+section\s+(\d+)\s+to\s+(top|bottom|position\s+\d+|\d+)$/i,
  );
  if (moveMatch?.[1] && moveMatch?.[2]) {
    const fromIndex = Math.max(0, Number.parseInt(moveMatch[1], 10) - 1);
    const targetRaw = moveMatch[2].toLowerCase();
    const count = activePage?.data.content.length ?? 1;
    let toIndex = 0;
    if (targetRaw === "top") {
      toIndex = 0;
    } else if (targetRaw === "bottom") {
      toIndex = Math.max(0, count - 1);
    } else {
      const parsed = Number.parseInt(targetRaw.replace(/\D+/g, ""), 10);
      toIndex = Math.max(0, (Number.isFinite(parsed) ? parsed : 1) - 1);
    }
    return {
      matched: true,
      toolCalls: [
        {
          tool: "reorder_sections",
          pageSlug,
          fromIndex,
          toIndex,
        },
      ],
      explanation: `Reordered section ${fromIndex + 1} → ${toIndex + 1} instantly (0 LLM tokens).`,
    };
  }

  // 7. Add section shortcuts (only when instruction does not specify complex custom copy)
  if (instruction.split(/\s+/).length <= 8) {
    for (const rule of SECTION_SHORTCUT_MAP) {
      if (rule.pattern.test(instruction)) {
        return {
          matched: true,
          toolCalls: [
            {
              tool: "add_section",
              pageSlug,
              blockType: rule.blockType,
              props: rule.defaultProps ?? {},
            },
          ],
          explanation: `Inserted ${rule.label} instantly (0 LLM tokens).`,
        };
      }
    }
  }

  return { matched: false };
}
