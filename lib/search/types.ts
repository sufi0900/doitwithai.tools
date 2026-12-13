export type SearchItemType =
  | "studio"
  | "tool"
  | "prompt"
  | "article"
  | "resource"
  | "page";

export interface GlobalSearchItem {
  id: string;
  title: string;
  description: string;
  href: string;
  type: SearchItemType;
  badge: string;
  keywords?: string[];
  external?: boolean;
}
