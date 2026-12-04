import { lazy } from "react";

const workspaces = {
  "meta-title-generator": {
    label: "Meta title brief",
    Component: lazy(() => import("@/features/meta-title-generator/components/MetaTitleGeneratorClient")),
  },
  "on-page-ai-seo-analyzer": {
    label: "On-page audit",
    Component: lazy(() => import("@/features/on-page-analyzer/AnalyzerClient")),
  },
  "schema-markup-generator": {
    label: "Schema example",
    Component: lazy(() => import("@/features/schema-generator/components/SchemaGeneratorClient")),
  },
  "keyword-clustering-tool": {
    label: "Keyword list",
    Component: lazy(() => import("@/features/keyword-clustering/KeywordClusteringClient")),
  },
  "readability-checker": {
    label: "Sample article",
    Component: lazy(() => import("@/features/readability/ReadabilityClient")),
  },
  "ai-faq-generator": {
    label: "FAQ source and answers",
    Component: lazy(() => import("@/features/faq-generator/Client")),
  },
};

export function getEmbeddedToolWorkspace(slug: string | undefined) {
  if (slug && Object.prototype.hasOwnProperty.call(workspaces, slug)) {
    return workspaces[slug as keyof typeof workspaces];
  }
}
