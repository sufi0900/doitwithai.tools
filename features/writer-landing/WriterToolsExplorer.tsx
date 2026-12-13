"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import s from "./writer-resources.module.css";

export type FeaturedWriterTool = { name: string; href: string; category: string };

export default function WriterToolsExplorer({ tools, groups }: { tools: FeaturedWriterTool[]; groups: readonly string[] }) {
  const inputId = useId();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const filtered = tools.filter((tool) => (category === "All" || tool.category === category) &&
    terms.every((word) => `${tool.name} ${tool.category}`.toLowerCase().includes(word)));

  return (
    <div className={s.explorer}>
      <div className={s.search}>
        <Search size={17} aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">Search featured tools</label>
        <input id={inputId} type="search" placeholder="Search featured tools" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className={s.groupFilters} role="group" aria-label="Filter by tool category">
        {["All", ...groups].map((group) => (
          <button key={group} type="button" aria-pressed={category === group} onClick={() => setCategory(group)}>{group}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{filtered.length} featured tools</p>
      {filtered.length ? <ul className={s.toolLinks}>
        {filtered.map(({ name, href }) => (
          <li key={href}><Link href={href} prefetch={false}>{name}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
        ))}
      </ul> : <p className={s.empty}>No featured tools match. Try a different search or choose All.</p>}
    </div>
  );
}
