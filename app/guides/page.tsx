import type { Metadata } from "next";
import Link from "next/link";
import { getAllGuides } from "@/features/guides/data";
import { siteOrigin } from "@/features/tool-catalog/catalog";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { total } = await getAllGuides();
  return {
    title: "Practical AI Tool Guides | Do It With AI Tools",
    description: "Learn to plan, write, review, and organize your work with practical AI tool guides.",
    alternates: { canonical: `${siteOrigin}/guides` },
    robots: { index: total > 0, follow: true },
  };
}

export default async function GuidesPage() {
  const { items } = await getAllGuides();
  return <main className="mx-auto max-w-7xl px-4 py-16 text-slate-900 dark:text-white">
    <nav aria-label="Breadcrumb" className="mb-8 text-sm"><Link href="/">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Guides</span></nav>
    <h1 className="text-4xl font-bold">Practical guides for useful work</h1>
    <p className="mt-5 max-w-3xl leading-8">Learn how to use our tools, review their output, and make informed decisions about your content and workflow.</p>
    <div className="mt-6 flex gap-6 text-primary dark:text-blue-200"><Link href="/tools">Explore tools →</Link><Link href="/ai-seo">Read SEO articles →</Link></div>
    {items.length ? <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{items.map((guide) => <article key={guide._id} className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700">
      <h2 className="text-2xl font-bold"><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2>
      <p className="my-4 leading-7 text-slate-600 dark:text-slate-300">{guide.overview}</p>
      <Link href={`/guides/${guide.slug}`} className="font-semibold text-primary dark:text-blue-200">Read guide →<span className="sr-only"> {guide.title}</span></Link>
    </article>)}</div> : <section className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 dark:border-slate-600"><h2 className="text-2xl font-bold">New guides are being prepared</h2><p className="mt-3">Explore our existing SEO articles and available tools while we prepare these guides.</p></section>}
  </main>;
}
