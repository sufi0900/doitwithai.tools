import { Menu } from "@/types/menu";

const menuData: Menu[] = [
  {
    id: 123,
    title: "Features",
    path: "/features",
    newTab: false,
  },
  {
    id: 100,
    title: "Tools",
    path: "/tools",
    newTab: false,
  },
  {
    id: 118,
    title: "AI Content Writer",
    path: "/ai-content-writer",
    newTab: false,
  },
  {
    id: 2,
    title: "SEO Hub",
    path: "/ai-seo",
    newTab: false,
  },
  {
    id: 6,
    title: "Resources",
    newTab: false,
    submenu: [
      {
        id: 102,
        title: "✦ 950+ SEO Prompt Packs",
        path: "/prompts",
        newTab: false,
      },
      {
        id: 120,
        title: "✦ Open Studio (/studio)",
        path: "/studio",
        newTab: false,
      },
      {
        id: 122,
        title: "✦ Brand Strategist AI Agent",
        path: "/studio/do-it-ai",
        newTab: false,
      },
      {
        id: 124,
        title: "Case Studies",
        path: "/case-studies",
        newTab: false,
      },
      {
        id: 125,
        title: "2027 Marketing & AI Glossary",
        path: "/digital-marketing-ai-glossary",
        newTab: false,
      },
      {
        id: 126,
        title: "Social Media Marketing 2027",
        path: "/social-media-marketing",
        newTab: false,
      },
      {
        id: 114,
        title: "Do It AI Command Workspace",
        path: "/do-it-ai",
        newTab: false,
      },
      {
        id: 110,
        title: "What Our AI Tool Can Do",
        path: "/what-our-ai-tool-can-do",
        newTab: false,
      },
      {
        id: 111,
        title: "Download & Embed 100+ Tools",
        path: "/tools/downloadable-ai-tools",
        newTab: false,
      },
      {
        id: 49,
        title: "Tool Categories",
        path: "/tools/categories",
        newTab: false,
      },
      {
        id: 31,
        title: "AiTools Hub",
        path: "/ai-tools",
        newTab: false,
      },
      {
        id: 45,
        title: "AI Learn & Earn",
        path: "/ai-learn-earn",
        newTab: false,
      },
      {
        id: 3,
        title: "About Us",
        path: "/about",
        newTab: false,
      },
      {
        id: 42,
        title: "Contact Us",
        path: "/contact",
        newTab: false,
      },
      {
        id: 46,
        title: "FAQ",
        path: "/faq",
        newTab: false,
      },
      {
        id: 47,
        title: "Author",
        path: "/author/sufian-mustafa",
        newTab: false,
      },
    ],
  },
  {
    id: 121,
    title: "Pricing",
    path: "/pricing",
    newTab: false,
  },
];

export default menuData;
