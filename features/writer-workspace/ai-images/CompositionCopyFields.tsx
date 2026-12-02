import React from "react";
import type { CompositionBlock } from "./composition";

const inputStyle = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-white/20 dark:bg-[#11151C]";

export function CopyField({ label, value, limit, onChange, multiline = false }: {
  label: string;
  value: string;
  limit: number;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const props = { value, maxLength: limit, dir: "auto" as const, className: inputStyle,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value) };
  return (
    <label className="block min-w-0 text-xs font-medium">
      {label}
      {multiline ? <textarea {...props} rows={2} /> : <input {...props} />}
    </label>
  );
}

export function replaceAt<T>(items: T[], index: number, item: T) {
  return items.map((current, i) => i === index ? item : current);
}

export const blockLabels: Record<CompositionBlock["kind"], string> = {
  figures: "Figures", timeline: "Timeline", flow: "Flowchart",
  comparison: "Comparison", funnel: "Funnel", note: "Text",
};

function TextEntries({ entries, onChange, titleLimit, detailLimit }: {
  entries: Array<{ title: string; detail: string }>;
  onChange: (index: number, entry: { title: string; detail: string }) => void;
  titleLimit: number;
  detailLimit: number;
}) {
  return entries.map((item, index) => (
    <div key={index} className="space-y-2 border-t border-slate-200 pt-2 dark:border-white/10">
      <CopyField label={`Item ${index + 1} title`} value={item.title} limit={titleLimit}
        onChange={(title) => onChange(index, { ...item, title })} />
      <CopyField label={`Item ${index + 1} detail`} value={item.detail} limit={detailLimit}
        onChange={(detail) => onChange(index, { ...item, detail })} multiline />
    </div>
  ));
}

export function CompositionCopyFields({ block, onChange }: {
  block: CompositionBlock;
  onChange: (block: CompositionBlock) => void;
}) {
  return (
    <div className="mt-3 space-y-3">
      <CopyField label="Panel title" limit={100} value={block.title} onChange={(title) => onChange({ ...block, title })} />
      {block.kind === "figures" && (
        <>
          <CopyField label="Context" limit={150} value={block.context || ""}
            onChange={(context) => onChange({ ...block, context: context || undefined })} multiline />
          {block.values.map((item, index) => (
            <CopyField key={index} label={`Label for ${item.reported}`} limit={100} value={item.label}
              onChange={(label) => onChange({ ...block, values: replaceAt(block.values, index, { ...item, label }) })} />
          ))}
          <p className="text-xs text-slate-500 dark:text-slate-400">Reported values and their sources stay attached.</p>
        </>
      )}
      {block.kind === "timeline" && block.events.map((event, index) => {
        const update = (patch: Partial<typeof event>) => onChange({ ...block, events: replaceAt(block.events, index, { ...event, ...patch }) });
        return (
          <div key={index} className="space-y-2 border-t border-slate-200 pt-2 dark:border-white/10">
            <CopyField label={`Event ${index + 1} date or label`} limit={42} value={event.label} onChange={(label) => update({ label })} />
            <CopyField label="Event title" limit={92} value={event.title} onChange={(title) => update({ title })} />
            <CopyField label="Event detail" limit={110} value={event.detail} onChange={(detail) => update({ detail })} multiline />
          </div>
        );
      })}
      {block.kind === "flow" && block.nodes.map((node, index) => {
        const update = (patch: Partial<typeof node>) => onChange({ ...block, nodes: replaceAt(block.nodes, index, { ...node, ...patch }) });
        return (
          <div key={index} className="space-y-2 border-t border-slate-200 pt-2 dark:border-white/10">
            <CopyField label={`Step ${index + 1} title`} limit={85} value={node.title} onChange={(title) => update({ title })} />
            <CopyField label="Step detail" limit={125} value={node.detail} onChange={(detail) => update({ detail })} multiline />
            {node.links.map((link, i) => <CopyField key={i} label={`Link to step ${link.to}`} limit={30} value={link.label}
              onChange={(label) => update({ links: replaceAt(node.links, i, { ...link, label }) })} />)}
          </div>
        );
      })}
      {block.kind === "funnel" && <TextEntries entries={block.stages} titleLimit={85} detailLimit={110}
        onChange={(index, item) => onChange({ ...block, stages: replaceAt(block.stages, index, item) })} />}
      {block.kind === "comparison" && (
        <>
          {block.columns.map((column, i) => <CopyField key={i} label={`Column ${i + 1} heading`} limit={52} value={column}
            onChange={(heading) => onChange({ ...block, columns: replaceAt(block.columns, i, heading) })} />)}
          {block.rows.map((row, i) => (
            <div key={i} className="space-y-2 border-t border-slate-200 pt-2 dark:border-white/10">
              {row.map((cell, j) => <CopyField key={j} label={`Row ${i + 1}, column ${j + 1}`} limit={95} value={cell}
                onChange={(copy) => onChange({ ...block, rows: replaceAt(block.rows, i, replaceAt(row, j, copy)) })} />)}
            </div>
          ))}
        </>
      )}
      {block.kind === "note" && <CopyField label="Text" value={block.body} limit={180} multiline
        onChange={(body) => onChange({ ...block, body })} />}
    </div>
  );
}
