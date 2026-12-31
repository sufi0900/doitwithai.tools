import {
  AI_STACK_LAYERS,
  DO_NOT_OVERCLAIM_RULES,
  MODEL_VS_AGENT_DISTINCTIONS,
  PROTOCOL_DISTINCTIONS,
  SEARCH_DISCIPLINE_DISTINCTIONS,
  type ComparisonRow,
} from "@/lib/glossary";
import { AlertTriangle, Layers, Network, Search } from "lucide-react";

function SystemPipelineDiagram() {
  const nodes = [
    { step: "01", title: "ICP & Intent", sub: "JTBD · Positioning", x: 16 },
    { step: "02", title: "SEO / AEO / GEO", sub: "SSR HTML · Entities", x: 176 },
    { step: "03", title: "SERP & AI Answer", sub: "CTR · Citations", x: 336 },
    { step: "04", title: "UX / SXO / CRO", sub: "Proof · Clarity", x: 496 },
    { step: "05", title: "GSC & GA4", sub: "Key Events · UTMs", x: 656 },
    { step: "06", title: "CAC / LTV / ROI", sub: "Profit & Retention", x: 816 },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#4361EE] dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
            <Search className="h-3 w-3" aria-hidden="true" />
            System Map A
          </span>
          <h3 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            From Search Discovery to Business Revenue
          </h3>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Why SEO, UX, analytics &amp; unit economics cannot work in silos
        </span>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <svg
          viewBox="0 0 976 132"
          role="img"
          aria-label="Diagram showing how digital marketing terms connect from ICP and Search Intent to SEO AEO GEO, SERP and AI Answers, UX and CRO, GSC and GA4 measurement, and finally CAC LTV and ROI."
          className="h-auto w-full min-w-[760px]"
        >
          <defs>
            <marker
              id="glossary-arrow-a"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#5271FF" />
            </marker>
          </defs>

          {nodes.map((node, idx) => (
            <g key={node.step}>
              <rect
                x={node.x}
                y={18}
                width={142}
                height={94}
                rx={14}
                className="fill-slate-50 stroke-slate-200 dark:fill-[#0B1222] dark:stroke-slate-700"
                strokeWidth={1.25}
              />
              <rect
                x={node.x + 12}
                y={30}
                width={28}
                height={18}
                rx={6}
                className="fill-[#5271FF]/15 dark:fill-[#5271FF]/25"
              />
              <text
                x={node.x + 26}
                y={42.5}
                textAnchor="middle"
                className="fill-[#4361EE] text-[10px] font-bold dark:fill-[#9aabff]"
              >
                {node.step}
              </text>
              <text
                x={node.x + 12}
                y={69}
                className="fill-slate-900 text-[13px] font-extrabold dark:fill-white"
              >
                {node.title}
              </text>
              <text
                x={node.x + 12}
                y={90}
                className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400"
              >
                {node.sub}
              </text>

              {idx < nodes.length - 1 && (
                <line
                  x1={node.x + 144}
                  y1={65}
                  x2={node.x + 157}
                  y2={65}
                  stroke="#5271FF"
                  strokeWidth={2}
                  markerEnd="url(#glossary-arrow-a)"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function AiSystemsDiagram() {
  const nodes = [
    { step: "01", title: "LLM / VLM", sub: "GPT · Gemini · Claude", x: 16 },
    { step: "02", title: "Context Layer", sub: "System Prompt · DNA", x: 176 },
    { step: "03", title: "RAG & Vault", sub: "Hybrid Search · Docs", x: 336 },
    { step: "04", title: "APIs & MCP", sub: "Tools · GA4 · CMS", x: 496 },
    { step: "05", title: "Workflow / Agent", sub: "Multi-Step Logic", x: 656 },
    { step: "06", title: "Evals & HITL", sub: "Guardrails · Sign-Off", x: 816 },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Network className="h-3 w-3" aria-hidden="true" />
            System Map B
          </span>
          <h3 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            How Modern AI Marketing Systems Actually Work
          </h3>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          An LLM alone is just the engine — RAG, MCP &amp; HITL make it trustworthy
        </span>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <svg
          viewBox="0 0 976 132"
          role="img"
          aria-label="Diagram showing the modern AI marketing stack: LLM or VLM model, system prompt and context layer, RAG and knowledge vault retrieval, APIs and MCP tool connections, AI workflow or agent orchestration, and evaluations with human-in-the-loop review."
          className="h-auto w-full min-w-[760px]"
        >
          <defs>
            <marker
              id="glossary-arrow-b"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
            </marker>
          </defs>

          {nodes.map((node, idx) => (
            <g key={node.step}>
              <rect
                x={node.x}
                y={18}
                width={142}
                height={94}
                rx={14}
                className="fill-slate-50 stroke-slate-200 dark:fill-[#0B1222] dark:stroke-slate-700"
                strokeWidth={1.25}
              />
              <rect
                x={node.x + 12}
                y={30}
                width={28}
                height={18}
                rx={6}
                className="fill-emerald-500/15 dark:fill-emerald-500/20"
              />
              <text
                x={node.x + 26}
                y={42.5}
                textAnchor="middle"
                className="fill-emerald-700 text-[10px] font-bold dark:fill-emerald-300"
              >
                {node.step}
              </text>
              <text
                x={node.x + 12}
                y={69}
                className="fill-slate-900 text-[13px] font-extrabold dark:fill-white"
              >
                {node.title}
              </text>
              <text
                x={node.x + 12}
                y={90}
                className="fill-slate-500 text-[11px] font-medium dark:fill-slate-400"
              >
                {node.sub}
              </text>

              {idx < nodes.length - 1 && (
                <line
                  x1={node.x + 144}
                  y1={65}
                  x2={node.x + 157}
                  y2={65}
                  stroke="#10B981"
                  strokeWidth={2}
                  markerEnd="url(#glossary-arrow-b)"
                />
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Compact 7-Layer Architecture Strip */}
      <details className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-[#0B1222]">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
          <span className="inline-flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
            Inspect all 7 layers of a production AI chatbot &amp; agent stack
          </span>
          <span className="text-[11px] font-semibold text-[#4361EE] dark:text-[#9aabff]">
            Expand layers
          </span>
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">Layer</th>
                <th className="py-2 pr-3 font-semibold">Plain Explanation</th>
                <th className="py-2 font-semibold">Real Marketing Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {AI_STACK_LAYERS.map((item) => (
                <tr key={item.step}>
                  <td className="py-2 pr-3 font-bold whitespace-nowrap text-slate-900 dark:text-white">
                    {item.step}. {item.layer}
                  </td>
                  <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">
                    {item.explanation}
                  </td>
                  <td className="py-2 text-slate-500 dark:text-slate-400">
                    {item.example}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function ComparisonTableCard({
  id,
  eyebrow,
  title,
  subtitle,
  rows,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  rows: ComparisonRow[];
}) {
  return (
    <div
      id={id}
      className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] sm:p-6"
    >
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
        {eyebrow}
      </p>
      <h3 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        {subtitle}
      </p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
              <th className="px-4 py-3">Concept</th>
              <th className="px-4 py-3">Mental Model</th>
              <th className="px-4 py-3">What It Actually Does</th>
              <th className="px-4 py-3 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.concept}
                className="bg-white transition-colors hover:bg-slate-50/70 dark:bg-[#111827] dark:hover:bg-slate-900/60"
              >
                <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                  {row.concept}
                </td>
                <td className="px-4 py-3 font-semibold text-[#4361EE] dark:text-[#9aabff]">
                  {row.mentalModel}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {row.role}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {row.status && (
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {row.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function GlossarySystemMaps() {
  return (
    <div className="space-y-6">
      <SystemPipelineDiagram />
      <AiSystemsDiagram />
    </div>
  );
}

export function GlossaryComparisonTables() {
  return (
    <div className="space-y-6">
      <ComparisonTableCard
        id="compare-llm-agent"
        eyebrow="Comparison 01 · AI Systems"
        title="LLM vs. GPT vs. ChatGPT vs. Chatbot vs. RAG vs. Workflow vs. AI Agent"
        subtitle="The single biggest source of confusion in 2027 marketing briefs — know which layer you are actually buying, prompting, or auditing."
        rows={MODEL_VS_AGENT_DISTINCTIONS}
      />

      <ComparisonTableCard
        id="compare-api-mcp"
        eyebrow="Comparison 02 · Integrations & Protocols"
        title="API vs. MCP vs. Webhook vs. OAuth 2.1 vs. A2A, UCP & WebMCP"
        subtitle="How software talks to software, how AI clients talk to tools, and which emerging 2027 protocols are production-ready vs. early drafts."
        rows={PROTOCOL_DISTINCTIONS}
      />

      <ComparisonTableCard
        id="compare-seo-aeo-geo"
        eyebrow="Comparison 03 · Search Visibility"
        title="SEO vs. AEO vs. GEO vs. LLMO"
        subtitle="Separating core search engineering from practitioner shorthand so your roadmap stays grounded in real platform behavior."
        rows={SEARCH_DISCIPLINE_DISTINCTIONS}
      />

      {/* Uniform 1px Border AI SEO Reality Box */}
      <div className="rounded-2xl border border-amber-300/80 bg-amber-50/70 p-5 dark:border-amber-500/35 dark:bg-amber-950/20 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-amber-950 dark:text-amber-200">
              AI SEO Reality Check: 5 Claims Not to Fall For in 2027
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-amber-900/90 dark:text-amber-100/85">
              {DO_NOT_OVERCLAIM_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400"
                    aria-hidden="true"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
