import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AiArtImagePromptClient from "@/features/ai-art-image-prompt-generator/AiArtImagePromptClient";

const pageUrl = "https://doitwithai.tools/tools/ai-art-image-prompt-generator";
const title =
  "Free AI Art & 8K Photo Prompt Generator | Midjourney, Flux, Grok & Upscaling";
const description =
  "Build structured, photorealistic 8K camera prompts, photo restoration upscaling prompts, and model-tuned art prompts for Midjourney, Flux.2 Pro, Grok Aurora, and Ideogram—or click Random Art Prompt for instant ideas.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Art & 8K Photo Prompt Generator",
  category: "Visual & Image Prompts · Multi-Model",
  ctaText: "Imagine. Shoot in 8K. Upscale.",
  features: "8K Photo & Camera Optics,Midjourney / Flux / Grok,8K Restoration Prompts",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai art prompt generator free",
    "8k photorealistic image prompt generator",
    "midjourney flux grok prompt builder 2026",
    "8k photo restoration upscaling prompt",
    "random ai art prompt generator",
    "camera lens lighting ai image prompt formula",
    "ideogram exact text overlay prompt builder",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description,
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: { "ai-content-declaration": "human-created, ai-assisted" },
};

const faqs = [
  {
    question: "What are the best generative AI prompts for image restoration and 8K upscaling?",
    answer:
      "Effective 8K restoration prompts explicitly instruct the enhancer to recover fine micro-textures (natural skin pores, hair strands, fabric weave, crisp architectural edges), remove JPEG artifacts, scratches, and motion blur, balance dynamic range lighting, and preserve 100% of original facial and structural geometry without plastic airbrushing.",
  },
  {
    question: "How does the Random Art Prompt Generator button work?",
    answer:
      "Clicking Random Art Prompt cycles through curated creative concepts combining an evocative subject, artistic medium, cinema lens, lighting atmosphere, and color palette—automatically assembling tailored prompt cards for Midjourney, Grok Aurora, Flux, and 8K upscalers.",
  },
  {
    question: "How do Flux and Grok Aurora prompts differ from Midjourney prompts?",
    answer:
      "Midjourney responds best to concise, comma-separated visual descriptors paired with parameter flags (--ar 16:9 --style raw), whereas Flux Pro, Grok Aurora, and Ideogram use LLM text encoders that excel with natural, full-sentence spatial descriptions and quoted exact text strings.",
  },
  {
    question: "What is the six-part AI image prompt formula for photorealism?",
    answer:
      "Order your prompt cleanly across six layers: (1) concrete Subject, (2) Style or Medium, (3) Composition & Camera/Lens (e.g., 85mm f/1.4 or 35mm f/2), (4) Lighting direction and quality, (5) 2–3 dominant Color Palette tones, and (6) Technical micro-texture and negative artifact guardrails.",
  },
  {
    question: "How can I include exact readable text inside my generated AI image?",
    answer:
      "Enter your desired headline or badge text into the Exact Text Overlay input above. The builder wraps your phrase in quotation marks and positions it cleanly for typography-accurate engines like Grok Aurora, Ideogram, and Flux Pro.",
  },
  {
    question: "What denoise or creativity strength should I use when upscaling to 8K?",
    answer:
      "When running the 8K Restoration & Upscaling prompt in tools like Magnific AI, Krea Enhancer, Topaz Photo AI, or ComfyUI ControlNet Tile, keep Denoise / Creativity between 0.25 and 0.40 so the model sharpens textures without mutating the subject's identity.",
  },
  {
    question: "Why do overloaded 50-keyword prompts often look worse than focused prompts?",
    answer:
      "Piling on contradictory tags like 'minimalist and hyper-detailed' or 'photorealistic cartoon' forces the diffusion model to compromise. Sticking to 6–7 intentional visual cues—especially lighting and lens—produces far more consistent, editorial-grade results.",
  },
  {
    question: "How should I optimize generated AI visuals before publishing them on a blog?",
    answer:
      "Compress the exported image to lightweight WebP or AVIF, give it a descriptive hyphenated filename, and generate an accessible, context-specific alt attribute using our Image Alt Text Generator.",
  },
];

export default function AiArtImagePromptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools AI Art, Grok & 8K Image Prompt Generator",
        alternateName: [
          "8K Photo Prompt Generator",
          "Random Art Prompt Generator",
          "Midjourney, Flux & Grok Prompt Builder",
          "8K Image Restoration Prompt Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          {
            name: "Visual & Image Prompts",
            item: "https://doitwithai.tools/tools",
          },
          {
            name: "AI Art & 8K Image Prompt Generator",
            item: pageUrl,
          },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build Multi-Model AI Art & 8K Photo Restoration Prompts",
        description:
          "Structure subject, optics, lighting, aspect ratio, and exact text overlays into ready-to-paste prompts for Midjourney, Flux, Grok, and 8K upscalers in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Define your subject or click Random Art Prompt",
            text: "Enter your scene, product shot, blog hero concept, or restoration target—or click Random Art Prompt for instant creative ideas.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Tune medium, camera optics, lighting, and aspect ratio",
            text: "Select your artistic medium, focal length (85mm portrait, 35mm editorial, 90mm macro), lighting mood, palette, and 16:9, 1:1, 4:5, or 9:16 ratio.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your model-specific prompt card",
            text: "Copy the tailored syntax for Midjourney, Grok Aurora / Ideogram, Flux Pro, or 8K Photo Restoration & Upscaling.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="ai-art-image-prompt-generator"
        title="AI Art, Grok & 8K Image Prompt Generator"
        description="Generate structured prompts for Midjourney, Grok Aurora, Flux Pro, and 8K photo restoration & upscaling—or click Random Art Prompt for instant creative ideas."
        categoryLabel="Visual & Image Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AiArtImagePromptClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-art-image-prompt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you write photorealistic 8K AI art and upscaling prompts?",
          body: "Strong AI image prompts follow a six-part visual stack: concrete Subject, Style or Medium, Camera Optics (such as 85mm f/1.4 or 35mm f/2), Directional Lighting, a 2–3 color Palette, and Technical micro-texture or negative guardrails. Matching prompt syntax to Midjourney, Flux, Grok, or 8K upscalers eliminates plastic skin and wasted renders.",
        }}
        workflow={{
          eyebrow: "3-Step Visual Prompt Workflow",
          heading: "Go from rough visual idea to model-tuned 8K prompts in seconds",
          intro:
            "Stop guessing random buzzwords—layer real photography optics, lighting direction, and exact text overlays tailored to each image engine.",
          steps: [
            {
              num: "01",
              title: "Set Subject or Roll Random Concept",
              body: "Describe your product, editorial hero, or restoration photo using concrete nouns—or click Random Art Prompt to spark fresh ideas.",
            },
            {
              num: "02",
              title: "Dial In Lens, Lighting & Ratio",
              body: "Pair realistic focal lengths and directional lighting with the exact aspect ratio (16:9, 4:5, 9:16, 1:1) and optional quoted text overlay.",
            },
            {
              num: "03",
              title: "Copy Model-Specific Prompt",
              body: "Grab the clean formatted prompt for Midjourney, Flux Pro, Grok Aurora / Ideogram, or 8K Photo Restoration at 0.25–0.40 denoise.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Engineered for Multi-Model Precision",
          heading: "Real photography optics and model-native syntax—zero buzzword soup",
          intro:
            "Built around how 2026 diffusion and LLM-encoded image engines actually parse subjects, lighting, typography, and micro-textures.",
          items: [
            {
              title: "6-Part Optical & Lighting Formula",
              body: "Locks in full-frame prime lenses (85mm, 35mm, 90mm macro) and lighting direction—the single biggest driver of realism.",
              accent: "blue",
            },
            {
              title: "Model-Native Syntax Translation",
              body: "Outputs parameter-flag prompts for Midjourney alongside natural spatial sentences and quoted typography for Flux, Grok, and Ideogram.",
              accent: "emerald",
            },
            {
              title: "Dedicated 8K Restoration Guardrails",
              body: "Includes anti-airbrush micro-texture cues (natural skin pores, fabric weave) tuned for Magnific, Topaz, Krea, and ComfyUI Tile.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 AI Image Engine Matrix",
          heading: "Midjourney vs. Flux Pro vs. Grok Aurora / Ideogram vs. 8K Upscalers",
          intro:
            "Pick the right engine and prompt style based on whether you need editorial concept art, exact typography, product realism, or restoration.",
          headers: [
            "Image Engine",
            "Sweet Spot",
            "Preferred Prompt Style",
            "Typography Accuracy",
            "Pro Tip",
          ],
          rows: [
            [
              "Midjourney (v6.1 / v7+)",
              "Cinematic concept art & rich textures",
              "Concise descriptors + --ar & --style raw",
              "Good (short words)",
              "Lead with subject & lighting; keep tokens tight",
            ],
            [
              "Flux Pro / Dev",
              "Photorealistic products, hands & anatomy",
              "Full 6-part sentences + lens & hex palette",
              "High",
              "Great for locking in commercial production shots",
            ],
            [
              "Grok Aurora & Ideogram",
              "Blog heroes, posters & badge graphics",
              "Natural spatial sentences + \"EXACT TEXT\"",
              "Very High",
              "Always wrap headline strings in double quotes",
            ],
            [
              "Magnific / Topaz / SDXL Tile",
              "8K restoration, de-blurring & detail lift",
              "Micro-texture recovery + preserve geometry",
              "Preserves original",
              "Keep denoise / creativity at 0.25–0.40",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Prompt Engineering Playbook",
          heading: "Best Practices vs. Common AI Image Prompt Mistakes",
          practicesTitle: "How to Get Editorial-Grade Renders on the First Try",
          practices: [
            {
              title: "Specify lighting quality and direction every time",
              body: "Lighting (soft diffused studio, golden hour rim light, overcast window light) has more impact on realism than any '8K trending' buzzword.",
            },
            {
              title: "Set your exact aspect ratio before generating",
              body: "Match 16:9 for blog heroes, 4:5 for LinkedIn/Instagram feeds, 2:3 for Pinterest, and 9:16 for Reels so you never crop key composition.",
            },
            {
              title: "Troubleshoot one visual element at a time",
              body: "When a render misses the mark, isolate whether composition, lighting, or style failed and edit only that layer instead of rewriting everything.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Writing vague subjects like 'a person' or 'a product on a table' instead of naming age, posture, material, and surface.",
            "Mixing contradictory styles like 'minimalist and hyper-detailed' or 'photorealistic cartoon' in the same prompt.",
            "Overloading prompts with 50 competing tags that dilute the model's attention across every detail.",
            "Setting upscaler denoise above 0.45 during 8K photo restoration, which alters faces and creates waxy AI skin.",
          ],
          internalGuideHref: "/guides",
          internalGuideLabel: "Read Visual Content & Prompt Engineering Guides",
        }}
        useCases={{
          eyebrow: "Who Uses AI Art & 8K Prompt Studio",
          heading: "6 High-Value Visual Workflows Powered by Structured Prompts",
          items: [
            {
              title: "Blog Hero & Editorial Illustrations",
              body: "Create cohesive 16:9 isometric or photographic hero visuals with exact brand hex accents and clean typography.",
            },
            {
              title: "E-Commerce & Product Photography",
              body: "Generate studio-lit 90mm macro product mockups on marble, wood, or clean white backgrounds without studio rental costs.",
            },
            {
              title: "8K Photo Restoration & De-Blurring",
              body: "Recover crisp skin pores, fabric weave, and sharp edges on vintage family photos or low-res client assets.",
            },
            {
              title: "YouTube Thumbnails & Social Posters",
              body: "Combine expressive close-up framing, high-contrast rim lighting, and exact quoted text overlays for high-CTR visuals.",
            },
            {
              title: "Concept Art & Moodboard Exploration",
              body: "Use Random Art Prompt to explore rapid visual directions before locking a final prompt into Flux Pro or Midjourney.",
            },
            {
              title: "Architectural & Interior Visualization",
              body: "Render golden-hour street-level architectural exteriors and sustainable interiors with realistic natural light.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Pair custom AI visuals with data-backed infographics and SEO articles",
          description:
            "Build clean blog diagrams and comparison visuals inside Infographic Studio, write search-backed articles in AI Content Writer Studio, and publish complete visual posts in minutes.",
          primaryHref: "/studio/infographics",
          primaryLabel: "Open Infographic Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Design crisp, brand-matched infographics without wrestling AI text artifacts",
            "Embed custom visual concepts alongside E-E-A-T blog sections",
            "Repurpose finished visual assets across Pinterest, LinkedIn, and YouTube",
          ],
          quickLinks: [
            { href: "/studio/infographics", label: "Infographic Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/social", label: "Social Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Visual, Video & Image SEO Tools",
          items: [
            {
              slug: "ugc-video-prompt-generator",
              label: "UGC & Sora Video Prompt Generator",
              why: "Animate your static visual concepts into structured motion, camera-pan, and UGC video prompts.",
            },
            {
              slug: "image-alt-text-generator",
              label: "Image Alt Text Generator",
              why: "Write accessible, keyword-grounded SEO alt attributes for every AI image you publish.",
            },
            {
              slug: "blog-section-infographic-generator",
              label: "Blog Section Infographic Generator",
              why: "Create clean, legible data diagrams and process graphics where exact text matters.",
            },
            {
              slug: "quote-stat-testimonial-card-studio",
              label: "Quote & Stat Card Studio",
              why: "Design crisp social stat cards and testimonial graphics with guaranteed Brand Blue contrast.",
            },
            {
              slug: "pinterest-pin-visual-generator",
              label: "Pinterest Pin Visual Generator",
              why: "Turn blog concepts and imagery into high-click 2:3 vertical Pinterest pins.",
            },
            {
              slug: "youtube-title-thumbnail-optimizer",
              label: "YouTube Title & Thumbnail Optimizer",
              why: "Pair high-contrast visual thumbnail concepts with curiosity-driven video titles.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "77 INFOGRAPHIC & VISUAL PROMPTS",
              title: "Infographic, Chart & Editorial Visual Prompt Library",
              desc: "Structured templates for isometric illustrations, blog hero scenes, process diagrams, and visual storytelling.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Create a sleek 16:9 3D isometric editorial illustration on deep navy (#0F1523) depicting [Topic], sapphire blue rim lighting, crisp legible text...",
              href: "/prompts/infographic-data-visualization-prompts",
              cta: "Open Visual Prompts",
            },
            {
              badge: "VIDEO & MOTION SCRIPT PROMPTS",
              title: "YouTube Thumbnail & Video Scene Prompt Pack",
              desc: "Design scroll-stopping thumbnail compositions and visual B-roll storyboards for video creators.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Close-up 50mm editorial portrait with dramatic cyan-and-amber studio lighting, clean negative space on the right for a 3-word bold headline...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Video Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Visual SEO, Captions & Alt Text Prompt Pack",
              desc: "Pair your generated blog images with scannable captions, image filenames, and accessible alt text.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a descriptive hyphenated filename, a 110-character accessible alt attribute, and a 1-sentence caption for this blog hero visual...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Visual Content · 7 Min Read",
              title:
                "What to Do After Keyword Research: Adding Custom Visuals to Win Clicks",
              summary:
                "Why original editorial illustrations and crisp diagrams outperform generic stock photos in search and social feeds.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Prompt Craft · 8 Min Read",
              title:
                "How to Refresh Aging Articles With Better Visuals & Stronger Engagement",
              summary:
                "Upgrade high-impression posts with cohesive hero graphics, WebP compression, and clean alt attributes.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Creative Stack · 6 Min Read",
              title:
                "Best Free Browser AI Image Prompt & Visual Design Tools in 2026",
              summary:
                "Compare zero-signup studios for 8K prompt crafting, infographic design, and bulk webpage image audits.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="AI Art, Grok & 8K Image Prompt Generator FAQs"
        faqs={faqs}
      />
    </main>
  );
}
