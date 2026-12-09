import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";

export interface PromptAuthorBarProps {
  publishedDate: string;
}

export default function PromptAuthorBar({
  publishedDate,
}: PromptAuthorBarProps) {
  return (
    <div className="mt-6 flex flex-col gap-3 border-y border-slate-200/80 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/90">
      <Link
        href="/author/sufian-mustafa"
        className="group inline-flex min-w-0 items-center gap-3.5"
      >
        <Image
          src="/prompts/sufian-mustafa-portrait.webp"
          width={48}
          height={48}
          alt="Sufian Mustafa"
          className="!h-11 !w-11 shrink-0 rounded-full object-cover object-[center_25%] ring-2 ring-[#5271FF]/25 transition group-hover:ring-[#5271FF]/60"
        />
        <span className="min-w-0">
          <strong className="block text-sm font-bold leading-snug text-slate-900 transition group-hover:text-[#4361EE] dark:text-white dark:group-hover:text-[#9aabff]">
            Sufian Mustafa
          </strong>
          <span className="block text-xs leading-snug text-slate-500 dark:text-slate-400">
            Founder &amp; Author · Do It With AI Tools
          </span>
        </span>
      </Link>

      <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-300">
        <Calendar
          className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c94ff]"
          aria-hidden="true"
        />
        <span>Published {publishedDate}</span>
      </div>
    </div>
  );
}
