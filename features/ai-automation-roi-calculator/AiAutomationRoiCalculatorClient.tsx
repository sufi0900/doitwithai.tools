"use client";

import React, { useMemo, useState } from "react";
import { recordCompletedToolRun } from "@/features/tools-workspace/tool-usage";

export default function AiAutomationRoiCalculatorClient() {
  const [taskName, setTaskName] = useState<string>("Manual Lead Qualification, CRM Data Entry & Weekly Reporting");
  const [teamMembers, setTeamMembers] = useState<number>(5);
  const [hoursPerWeekPerPerson, setHoursPerWeekPerPerson] = useState<number>(8);
  const [hourlyRateUsd, setHourlyRateUsd] = useState<number>(45);
  const [automationCoveragePct, setAutomationCoveragePct] = useState<number>(75);
  const [monthlyToolCostUsd, setMonthlyToolCostUsd] = useState<number>(120);
  const [copied, setCopied] = useState<boolean>(false);

  const metrics = useMemo(() => {
    const weeklyManualHours = teamMembers * hoursPerWeekPerPerson;
    const annualManualHours = weeklyManualHours * 52;
    const annualManualCostUsd = annualManualHours * hourlyRateUsd;

    const weeklyHoursSaved = Number((weeklyManualHours * (automationCoveragePct / 100)).toFixed(1));
    const annualHoursSaved = Math.round(weeklyHoursSaved * 52);
    const grossAnnualSavingsUsd = Math.round(annualHoursSaved * hourlyRateUsd);
    const annualAutomationCostUsd = monthlyToolCostUsd * 12;
    const netAnnualSavingsUsd = grossAnnualSavingsUsd - annualAutomationCostUsd;
    const roiMultiple = Number((grossAnnualSavingsUsd / Math.max(1, annualAutomationCostUsd)).toFixed(1));

    const summaryMarkdown = `# AI Automation Agency & Manual Task ROI Report
- **Workflow Audited**: ${taskName}
- **Manual Baseline**: ${weeklyManualHours} hrs/week (${annualManualHours.toLocaleString()} hrs/yr) across ${teamMembers} team members @ $${hourlyRateUsd}/hr = **$${annualManualCostUsd.toLocaleString()}/year**
- **AI Automation Coverage (${automationCoveragePct}%)**: Saves **${weeklyHoursSaved} hrs/week (${annualHoursSaved.toLocaleString()} hrs/year)**
- **Net 12-Month Savings**: **$${netAnnualSavingsUsd.toLocaleString()}/year** (${roiMultiple}x ROI over $${monthlyToolCostUsd}/mo n8n/Make/API stack)`;

    return {
      weeklyManualHours,
      annualManualHours,
      annualManualCostUsd,
      weeklyHoursSaved,
      annualHoursSaved,
      netAnnualSavingsUsd,
      roiMultiple,
      summaryMarkdown
    };
  }, [taskName, teamMembers, hoursPerWeekPerPerson, hourlyRateUsd, automationCoveragePct, monthlyToolCostUsd]);

  return (
    <div id="ai-automation-roi-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/85">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">1. Manual Task & Team Cost Inputs</h2>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
            Repetitive Manual Task Description
          </label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Team Members Performing Task</span>
            <span className="text-[#4361EE] dark:text-[#8ea2ff]">{teamMembers} people</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={teamMembers}
            onChange={(e) => setTeamMembers(Number(e.target.value))}
            className="w-full accent-[#5271FF]"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>Manual Hours / Week per Person</span>
            <span className="text-[#4361EE] dark:text-[#8ea2ff]">{hoursPerWeekPerPerson} hrs/wk</span>
          </div>
          <input
            type="range"
            min={1}
            max={35}
            value={hoursPerWeekPerPerson}
            onChange={(e) => setHoursPerWeekPerPerson(Number(e.target.value))}
            className="w-full accent-[#5271FF]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">
              Loaded Hourly Rate ($ USD)
            </label>
            <input
              type="number"
              value={hourlyRateUsd}
              onChange={(e) => setHourlyRateUsd(Math.max(10, Number(e.target.value) || 25))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400 mb-1">
              Monthly AI/n8n Stack ($)
            </label>
            <input
              type="number"
              value={monthlyToolCostUsd}
              onChange={(e) => setMonthlyToolCostUsd(Math.max(10, Number(e.target.value) || 50))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            <span>AI Automation Coverage (%)</span>
            <span className="text-emerald-700 dark:text-emerald-400">{automationCoveragePct}% automated</span>
          </div>
          <input
            type="range"
            min={30}
            max={95}
            step={5}
            value={automationCoveragePct}
            onChange={(e) => setAutomationCoveragePct(Number(e.target.value))}
            className="w-full accent-emerald-600 dark:accent-emerald-500"
          />
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">Hours Saved / Wk</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">{metrics.weeklyHoursSaved}h</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/90">
            <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">Hours Saved / Yr</div>
            <div className="mt-1 text-2xl font-extrabold text-cyan-700 dark:text-cyan-400">{metrics.annualHoursSaved.toLocaleString()}h</div>
          </div>
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/40 dark:bg-emerald-950/20">
            <div className="text-[11px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">Net Annual Saved</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">${metrics.netAnnualSavingsUsd.toLocaleString()}</div>
          </div>
          <div className="rounded-2xl border border-[#5271FF]/35 bg-[#5271FF]/10 p-4 dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15">
            <div className="text-[11px] font-semibold uppercase text-[#4361EE] dark:text-[#9aabff]">ROI Multiple</div>
            <div className="mt-1 text-2xl font-extrabold text-[#4361EE] dark:text-[#9aabff]">{metrics.roiMultiple}x</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-[#4361EE] dark:text-[#9aabff]">
              Executive AI Automation ROI Summary Memo
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(metrics.summaryMarkdown);
                recordCompletedToolRun("ai-automation-roi-calculator");
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4361EE]"
            >
              {copied ? "✓ Copied Memo" : "Copy ROI Memo"}
            </button>
          </div>
          <pre className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-800 whitespace-pre-wrap font-mono dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {metrics.summaryMarkdown}
          </pre>
        </div>
      </div>
    </div>
  );
}
