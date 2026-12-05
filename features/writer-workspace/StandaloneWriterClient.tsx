"use client";

import { accountSessionStorage } from "@/lib/auth/session-isolation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { ArrowRight, FileText } from "lucide-react";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import RecentUrlsProvider from "@/features/tool-ui/recent-urls/RecentUrlsProvider";
import { standaloneTopic, standaloneTopicLimit, standaloneWriterUrl, type StandalonePreview } from "./standalone";
import { SerpIntelligenceSummary } from "./SerpIntelligenceSummary";
import WriterSignInDialog from "./WriterSignInDialog";
import WriterMenu from "./WriterMenu";
import { articleDownloads } from "./article-assistant";
import styles from "./standalone.module.css";

const WriterWorkspace = dynamic(() => import("./WriterWorkspace"));

function readSession<T>(key: string): T | undefined {
  try { return JSON.parse(accountSessionStorage.getItem(key) || "null") ?? undefined; } catch { return undefined; }
}

function writeSession(key: string, value: unknown) {
  try { accountSessionStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export default function StandaloneWriterClient({ topic }: { topic: string }) {
  const account = useWorkspace();
  const signedIn = Boolean(account?.user && !account.user.is_anonymous);
  const router = useRouter();
  const [input, setInput] = useState(topic);
  const [preview, setPreview] = useState<StandalonePreview>();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [signInAction, setSignInAction] = useState("");
  const [entry, setEntry] = useState<{ id: string; generate: boolean; cloudSaved?: boolean }>();
  const previewKey = "writer-preview:v2:" + topic;
  const projectKey = "writer-standalone:v1:" + (account?.user?.id || "") + ":" + topic;

  useEffect(() => {
    if (!signedIn) return;
    const id = readSession<string>(projectKey);
    if (!id) return;
    let active = true;
    void import("@/lib/blog-writer/project-storage-db")
      .then((store) => store.loadBlogProjectById(id))
      .then(() => { if (active) setEntry((previous) => previous || { id, generate: false }); })
      .catch(() => {});
    return () => { active = false; };
  }, [signedIn, projectKey]);

  useEffect(() => {
    if (topic.length < 3 || entry) return;
    const cached = readSession<StandalonePreview>(previewKey);
    if (cached?.topic === topic && Array.isArray(cached.outline) && cached.research) {
      setPreview(cached);
      return;
    }
    const controller = new AbortController();
    setNotice("");
    void (async () => {
      try {
        const response = await fetch("/api/writer-workspace/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic }),
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok || !result.preview) throw new Error(result.error || "Could not prepare this preview.");
        if (controller.signal.aborted) return;
        setPreview(result.preview);
        writeSession(previewKey, result.preview);
      } catch (error) {
        if (!controller.signal.aborted) setNotice(error instanceof Error ? error.message : "Could not prepare this preview.");
      }
    })();
    return () => controller.abort();
  }, [topic, previewKey, retry, entry]);

  const withPreview = async (action: "write" | "save" | "export", format?: string) => {
    if (!preview || busy) return;
    if (!signedIn) {
      account?.dismissMessage();
      setSignInAction(action === "write" ? "generate your article" : action === "save" ? "save to the cloud" : "export your brief");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const { blankProject, applyPlan, patchWorkspace } = await import("./model");
      const plan = {
        title: preview.topic, metaTitle: preview.topic, metaDescription: "", slug: preview.topic,
        introduction: "", titles: [], descriptions: [],
        sections: preview.outline.map((heading) => ({ heading, subheadings: [] })),
      };
      const blank = blankProject();
      const project = patchWorkspace(applyPlan({
        ...blank,
        rawUserBriefOrSourceText: preview.topic,
        keywordCluster: { ...blank.keywordCluster, primaryKeyword: preview.topic },
      }, plan, []), { studioUnlocked: true, research: preview.research });
      if (action === "export" && format) {
        const { downloadArticle } = await import("./assets");
        const brief = [
          "Editorial brief and proposed outline",
          `Focus keyword: ${preview.topic}`,
          `Editorial format: ${preview.research.briefContract?.archetypeLabel || "Article"}`,
          "Brand voice: neutral",
          ...preview.research.externalLinks.map((source) => `- ${source.title}: ${source.url}`),
        ].join("\n\n");
        await downloadArticle({
          ...project,
          metaPack: { ...project.metaPack, aeoDirectAnswer50Words: brief },
        }, format);
        return;
      }
      const { saveBlogProject } = await import("@/lib/blog-writer/project-storage-db");
      if (action === "save") {
        await saveBlogProject(project);
        writeSession(projectKey, project.projectId);
        const { saveWriterCloudCopy } = await import("./writer-cloud");
        await saveWriterCloudCopy(project);
        setEntry({ id: project.projectId, generate: false, cloudSaved: true });
        return;
      }
      await saveBlogProject(project);
      writeSession(projectKey, project.projectId);
      setEntry({ id: project.projectId, generate: true });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not complete this action.");
    } finally {
      setBusy(false);
    }
  };

  if (signedIn && entry) return <RecentUrlsProvider>
    <WriterWorkspace key={entry.id} standaloneEntry={entry}
      documentNavigation={<Link href="/studio/writer">Articles</Link>} />
  </RecentUrlsProvider>;

  const researchMode = preview?.research.researchMode;
  return (
    <main className={styles.preview}>
      <header>
        <span className={styles.mode}><FileText size={16} /> Quick article</span>
        <h1>Plan your article</h1>
        <p>No website required. Your preview starts with a neutral brand voice.</p>
      </header>
      <form className={styles.topicForm} onSubmit={(event) => {
        event.preventDefault();
        const next = standaloneTopic(input);
        if (next.length < 3) return;
        if (next === topic) { setPreview(undefined); writeSession(previewKey, null); setRetry((value) => value + 1); }
        else router.push(standaloneWriterUrl(next));
      }}>
        <label htmlFor="writer-preview-topic">Target keyword or topic</label>
        <input id="writer-preview-topic" value={input} onChange={(event) => setInput(event.target.value)} minLength={3}
          maxLength={standaloneTopicLimit} required placeholder="e.g., how to create an SEO content brief" />
        <button className={styles.primary} type="submit" disabled={standaloneTopic(input).length < 3}>Preview brief <ArrowRight size={16} /></button>
      </form>
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      {!preview && topic.length >= 3 && !notice && <p role="status">Preparing your brief and outline…</p>}
      {preview && <>
        <div className={styles.previewGrid}>
          <section className={styles.card} aria-labelledby="writer-brief-title">
            <h2 id="writer-brief-title">{researchMode === "brief-only" ? "Keyword brief" : researchMode === "public-reference" ? "Public reference brief" : "SERP brief"}</h2>
            <dl>
              <dt>Focus keyword</dt><dd>{preview.research.primaryKeyword}</dd>
              <dt>Brand voice</dt><dd>Neutral</dd>
            </dl>
            {preview.research.externalLinks.length ? <>
              <h3>{researchMode === "public-reference" ? "References to review" : "Search sources to review"}</h3>
              <ul>{preview.research.externalLinks.map((source) =>
                <li key={source.url}><a target="_blank" rel="noreferrer" href={source.url}>{source.title}</a>{source.snippet && <p>{source.snippet}</p>}</li>)}</ul>
            </> : <p>Search sources are unavailable. This brief and outline are based on your topic.</p>}
          </section>
          <section className={styles.card} aria-labelledby="writer-outline-title">
            <h2 id="writer-outline-title">Proposed outline</h2>
            <ol>{preview.outline.map((heading) => <li key={heading}>{heading}</li>)}</ol>
          </section>
        </div>
        <SerpIntelligenceSummary research={preview.research} headings={preview.outline} />
        <div className={styles.actions}>
          <button className={styles.primary} type="button" disabled={busy || !account?.ready} onClick={() => void withPreview("write")}>Generate full article <ArrowRight size={16} /></button>
          <WriterMenu label="Export brief">
            {articleDownloads.map(({ id, label }) => <button type="button" key={id} disabled={busy || !account?.ready}
              onClick={() => void withPreview("export", id)}>{label}</button>)}
          </WriterMenu>
          <button className={styles.secondary} type="button" disabled={busy || !account?.ready} onClick={() => void withPreview("save")}>Save to Cloud</button>
        </div>
      </>}
      <Link href="/studio/onboarding" className={styles.contextLink}>Connect your website for sitemap links and brand voice <ArrowRight size={14} /></Link>
      {signInAction && <WriterSignInDialog action={signInAction} close={() => setSignInAction("")} />}
    </main>
  );
}
