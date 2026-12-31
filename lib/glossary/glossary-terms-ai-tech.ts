import type { GlossaryTerm } from "./glossary-types";

/**
 * Categories 8-11: AI/ML/LLM Foundations, Chatbots/RAG/Agents/MCP,
 * APIs/Web Tech/Builder Vocabulary, and Privacy/Governance/Provenance.
 */
export const AI_TECH_GLOSSARY_TERMS: GlossaryTerm[] = [
  // =========================================================================
  // 8. AI, MACHINE LEARNING & LLM FOUNDATIONS
  // =========================================================================
  {
    slug: "ai",
    term: "AI",
    fullForm: "Artificial Intelligence",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "Computer systems designed to perform tasks associated with human perception, language understanding, pattern recognition, reasoning, or decision support.",
    whyItMatters:
      "In 2027 marketing, AI is not one single tool — it spans search ranking, ad bidding, generative drafting, multimodal creation, and workflow automation.",
    relatedSlugs: ["ml", "genai", "llm", "ai-agent"],
  },
  {
    slug: "ml",
    term: "ML",
    fullForm: "Machine Learning",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "Algorithms that learn statistical patterns from historical data to classify, predict, or rank outcomes rather than following only hand-coded if/else rules.",
    whyItMatters:
      "Powers search ranking, churn prediction, spam filtering, and ad bidding long before chat interfaces existed.",
    relatedSlugs: ["ai", "dl", "foundation-model"],
  },
  {
    slug: "dl",
    term: "DL",
    fullForm: "Deep Learning",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A branch of machine learning built on multi-layer neural networks capable of learning complex representations across text, images, audio, and video.",
    whyItMatters:
      "The architectural foundation behind modern Transformers, LLMs, vision models, and diffusion image generators.",
    relatedSlugs: ["ml", "transformer", "llm"],
  },
  {
    slug: "genai",
    term: "GenAI",
    fullForm: "Generative Artificial Intelligence",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "AI models that synthesize new text, images, diagrams, code, audio, or video from learned patterns and supplied context.",
    whyItMatters:
      "Drastically lowers production friction, which raises the bar for human strategy, original evidence, and verification.",
    relatedSlugs: ["llm", "diffusion-model", "multimodal-ai", "aigc"],
  },
  {
    slug: "ani",
    term: "ANI",
    fullForm: "Artificial Narrow Intelligence",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "AI systems engineered to excel within bounded domains or defined workflows — essentially all practical AI deployed in business today.",
    whyItMatters:
      "Grounds realistic expectations: bounded, tool-specific AI systems outperform vague promises of universal autonomy.",
    relatedSlugs: ["agi", "ai-workflow", "ai-agent"],
  },
  {
    slug: "agi",
    term: "AGI",
    fullForm: "Artificial General Intelligence",
    category: "ai-llm-foundations",
    level: "watchlist",
    meaning:
      "A debated concept describing hypothetical AI with flexible, human-level general competence across virtually any cognitive domain — with no universally agreed benchmark or milestone.",
    whyItMatters:
      "Ignore hype headlines claiming AGI replaces marketing strategy; focus on verifiable tools that improve measurable workflows today.",
    relatedSlugs: ["ani", "reasoning-models", "ai-benchmark"],
  },
  {
    slug: "nlp",
    term: "NLP",
    fullForm: "Natural Language Processing",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "The computer-science field focused on enabling machines to parse, analyze, classify, translate, and generate human language.",
    whyItMatters:
      "Underpins search intent classification, entity extraction, sentiment analysis, and conversational AI.",
    relatedSlugs: ["nlu", "nlg", "llm", "semantic-search"],
  },
  {
    slug: "nlu",
    term: "NLU",
    fullForm: "Natural Language Understanding",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "The branch of NLP dedicated to interpreting intent, named entities, tone, and relationships inside messy human text.",
    whyItMatters:
      "Helps search engines understand what a user meant even when they phrase a query imperfectly.",
    relatedSlugs: ["nlp", "nlg", "search-intent"],
  },
  {
    slug: "nlg",
    term: "NLG",
    fullForm: "Natural Language Generation",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "Methods for turning structured data, briefs, or prompts into fluent human-readable text.",
    whyItMatters:
      "Powers summaries, reporting commentary, and draft creation — always pair NLG with factual grounding.",
    relatedSlugs: ["nlp", "nlu", "llm"],
  },
  {
    slug: "cv",
    term: "CV",
    fullForm: "Computer Vision",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "AI techniques for interpreting visual pixels — identifying objects, reading charts/screenshots, checking brand visuals, and generating alt text.",
    whyItMatters:
      "Powers visual search, screenshot analysis in Studio workflows, and automated accessibility checks.",
    relatedSlugs: ["vlm", "multimodal-ai", "multimodal-search"],
  },
  {
    slug: "asr",
    term: "ASR",
    fullForm: "Automatic Speech Recognition",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "The technical discipline of transcribing spoken human audio into accurate written text.",
    whyItMatters:
      "Turns founder voice notes, YouTube videos, and SME interviews into searchable transcripts and grounded article proof.",
    relatedSlugs: ["stt", "tts", "sme"],
  },
  {
    slug: "stt",
    term: "STT",
    fullForm: "Speech to Text",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "Product-facing term for converting live microphone speech or audio recordings into editable text.",
    whyItMatters:
      "Makes 60-second voice expert interviews effortless so busy founders share real stories instead of staring at blank text boxes.",
    relatedSlugs: ["asr", "tts", "first-hand-experience"],
  },
  {
    slug: "tts",
    term: "TTS",
    fullForm: "Text to Speech",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "AI audio synthesis converting written scripts into lifelike spoken narration or voice-agent responses.",
    whyItMatters:
      "Enables fast voiceovers, audio article companions, and accessibility narration.",
    relatedSlugs: ["stt", "asr", "multimodal-ai"],
  },
  {
    slug: "llm",
    term: "LLM",
    fullForm: "Large Language Model",
    category: "ai-llm-foundations",
    level: "essential",
    isTop20: true,
    meaning:
      "A deep-learning model trained on vast text and multimodal corpora to understand instructions, reason across context, call tools, and generate language.",
    whyItMatters:
      "Remember the key boundary: an LLM is the prediction engine — NOT a live database, NOT a verified fact checker, and NOT an autonomous agent on its own.",
    practicalStep:
      "Always pair LLMs with clear context, real source material (RAG), and human review before publishing.",
    relatedSlugs: ["gpt", "chatgpt", "rag", "ai-agent"],
  },
  {
    slug: "slm",
    term: "SLM",
    fullForm: "Small Language Model",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A compact language model (typically under ~10B–35B parameters) optimized for low latency, low token cost, specialized classification, or local on-device execution.",
    whyItMatters:
      "Routing simple extraction, tagging, or intent-classification steps to an SLM instead of a frontier model can cut API bills dramatically.",
    relatedSlugs: ["llm", "open-weight-model", "quantization"],
  },
  {
    slug: "vlm",
    term: "VLM",
    fullForm: "Vision-Language Model",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A multimodal model that reads both images (charts, UI screenshots, product photos) and text together to reason, caption, or verify visual details.",
    whyItMatters:
      "Enables analyzing real analytics screenshots, auditing landing-page UX, and auto-placing verified proof images in articles.",
    relatedSlugs: ["multimodal-ai", "cv", "multimodal-search"],
  },
  {
    slug: "multimodal-ai",
    term: "Multimodal AI",
    fullForm: "Multi-format AI (text, image, audio, video)",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "AI systems natively capable of understanding and/or generating multiple media types within one unified model or workflow.",
    whyItMatters:
      "Modern marketing campaigns are inherently multimodal — articles, charts, slides, voice notes, and vertical video now share one pipeline.",
    relatedSlugs: ["vlm", "multimodal-search", "genai"],
  },
  {
    slug: "foundation-model",
    term: "Foundation Model",
    fullForm: "Broadly pretrained base AI model",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A large general-purpose model pretrained on massive broad data that can be prompted, grounded with RAG, or fine-tuned for hundreds of specialized downstream jobs.",
    whyItMatters:
      "Explains why marketers can adapt one model across keyword clustering, schema validation, and copy review through context engineering.",
    relatedSlugs: ["llm", "pretraining", "fine-tuning"],
  },
  {
    slug: "gpt",
    term: "GPT",
    fullForm: "Generative Pre-trained Transformer",
    category: "ai-llm-foundations",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "The official expansion of GPT — both the transformer architecture paradigm and OpenAI's flagship model family name.",
    whyItMatters:
      "Distinguish the model family (`GPT`) from the consumer product (`ChatGPT`) when writing technical briefs or evaluating API pricing.",
    relatedSlugs: ["chatgpt", "llm", "transformer"],
  },
  {
    slug: "chatgpt",
    term: "ChatGPT",
    fullForm: "Chat + GPT product name (OpenAI app)",
    category: "ai-llm-foundations",
    level: "essential",
    termOrigin: "official",
    isTop20: true,
    meaning:
      "OpenAI's conversational product interface built around GPT-family models plus web search, file uploads, memory, and tools — it is a product name, NOT a separate technical acronym.",
    whyItMatters:
      "Confusing ChatGPT (the app) with the underlying API model leads to flawed assumptions about data privacy, live browsing, and reproducibility.",
    relatedSlugs: ["gpt", "chatbot", "llm"],
  },
  {
    slug: "reasoning-models",
    term: "Reasoning Models",
    fullForm: "Test-time thinking & multi-step planning models",
    category: "ai-llm-foundations",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Model tiers engineered to spend extra compute 'thinking' through complex multi-step logic, technical SEO audits, code debugging, or structured analysis before outputting an answer.",
    whyItMatters:
      "Use reasoning tiers for architecture, strategy, and complex audits — use fast Flash/Nano tiers for quick formatting or bulk tagging.",
    relatedSlugs: ["llm", "chain-of-thought", "latency"],
  },
  {
    slug: "open-weight-model",
    term: "Open-Weight Model",
    fullForm: "Downloadable model weights with specific license",
    category: "ai-llm-foundations",
    level: "working",
    is2027Highlight: true,
    meaning:
      "An AI model whose trained numerical weights are published publicly so teams can self-host or run it via private clouds — always check the exact commercial license (not always OSI open-source).",
    whyItMatters:
      "Offers strong privacy control and predictable infrastructure costs for regulated or high-volume workflows (e.g., Qwen4, Mistral 5, Muse Spark Open).",
    relatedSlugs: ["weights", "slm", "quantization"],
  },
  {
    slug: "transformer",
    term: "Transformer",
    fullForm: "Attention-based neural network architecture",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "The breakthrough neural-network design (introduced in 2017) using self-attention to process relationships across entire passages in parallel.",
    whyItMatters:
      "It is literally the 'T' in GPT and the reason modern models understand long-range document context so effectively.",
    relatedSlugs: ["attention-mechanism", "gpt", "dl"],
  },
  {
    slug: "attention-mechanism",
    term: "Attention Mechanism",
    fullForm: "Contextual token-weighting layer",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "The mathematical mechanism letting a Transformer weigh which earlier words or signals in a prompt matter most when predicting the next token.",
    whyItMatters:
      "Explains why concise, well-structured prompts outperform bloated, contradictory 10-page instruction dumps.",
    relatedSlugs: ["transformer", "context-window", "context-engineering"],
  },
  {
    slug: "parameters",
    term: "Model Parameters",
    fullForm: "Learned internal numeric variables",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "The billions of learned numerical coefficients inside a neural network that shape its capabilities.",
    whyItMatters:
      "Bigger parameter counts do not automatically guarantee better marketing output — architecture (like MoE), training data quality, and evals matter more.",
    relatedSlugs: ["weights", "moe", "slm"],
  },
  {
    slug: "weights",
    term: "Model Weights",
    fullForm: "Saved learned parameter values",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "The stored numerical values resulting from training a neural network; hosting a model requires loading its weights into GPU/accelerator memory.",
    whyItMatters:
      "Clarifies why 'open-weight' means you can download and run the model yourself even if the original training dataset stays private.",
    relatedSlugs: ["open-weight-model", "parameters", "quantization"],
  },
  {
    slug: "token",
    term: "Token",
    fullForm: "Basic text/input processing & billing unit",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "The chunk of text (roughly 3/4 of an English word on average, plus punctuation or code symbols) that an LLM reads, counts against context limits, and bills for.",
    whyItMatters:
      "Both input prompts AND generated outputs consume tokens — bloated boilerplate prompts quietly multiply API costs and latency.",
    relatedSlugs: ["tokenizer", "context-window", "prompt-caching"],
  },
  {
    slug: "tokenizer",
    term: "Tokenizer",
    fullForm: "Text-to-token encoding software",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "The model-specific algorithm that splits raw text into numeric token IDs before the LLM processes them.",
    whyItMatters:
      "Different languages, JSON keys, and non-English scripts can consume 2–3× more tokens depending on the tokenizer.",
    relatedSlugs: ["token", "context-window"],
  },
  {
    slug: "context-window",
    term: "Context Window",
    fullForm: "Maximum working token memory per request",
    category: "ai-llm-foundations",
    level: "essential",
    meaning:
      "The total ceiling of tokens (system prompt + uploaded files + chat history + model output) a model can attend to in a single call.",
    whyItMatters:
      "Even with million-token windows, stuffing irrelevant PDFs degrades focus and inflates cost — selective RAG beats dumping everything into context.",
    relatedSlugs: ["token", "rag", "context-engineering", "prompt-caching"],
  },
  {
    slug: "prompt-caching",
    term: "Prompt Caching",
    fullForm: "Reusing static prompt prefixes across API calls",
    category: "ai-llm-foundations",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "An API optimization that caches repeated static system instructions or Brand DNA blocks on the provider side so subsequent calls run faster at steeply discounted input-token rates.",
    whyItMatters:
      "Cuts cost and latency dramatically in production content studios and agents that reuse large brand guidelines.",
    relatedSlugs: ["token", "context-window", "latency"],
  },
  {
    slug: "structured-outputs",
    term: "Structured Outputs",
    fullForm: "Schema-constrained JSON generation",
    category: "ai-llm-foundations",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Forcing an LLM API response to conform strictly to a defined JSON Schema (e.g., Zod or TypeScript contract) so downstream UI and databases never choke on broken formatting.",
    whyItMatters:
      "Turns unpredictable prose into reliable software components — essential for SEO audit cards, topical maps, and automated QA pipelines.",
    relatedSlugs: ["json", "function-calling", "evals"],
  },
  {
    slug: "prompt-engineering",
    term: "Prompt Engineering",
    fullForm: "Designing clear instructions & constraints",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "Writing unambiguous task goals, audience context, format rules, examples, and quality constraints so a model produces repeatable high-signal outputs.",
    whyItMatters:
      "Prompts are not magic secret spells — clear editorial briefs and verifiable source inputs always beat gimmicky wording.",
    relatedSlugs: ["context-engineering", "few-shot-prompting", "system-prompt"],
    internalLink: {
      label: "950+ SEO Prompt Vault",
      href: "/prompts",
      kind: "prompt",
    },
  },
  {
    slug: "few-shot-prompting",
    term: "Zero-Shot / Few-Shot",
    fullForm: "Prompting with zero vs. a few concrete examples",
    category: "ai-llm-foundations",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Zero-shot asks a model to complete a task from instructions alone; few-shot supplies 2–5 real gold-standard input/output examples showing the exact tone and structure you expect.",
    whyItMatters:
      "Showing two real examples of your brand voice fixes tone far more reliably than writing ten adjectives like 'engaging and authoritative'.",
    relatedSlugs: ["prompt-engineering", "context-engineering", "system-prompt"],
  },
  {
    slug: "chain-of-thought",
    term: "Chain of Thought (CoT)",
    fullForm: "Step-by-step intermediate reasoning",
    category: "ai-llm-foundations",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Breaking a multi-step problem into explicit intermediate reasoning steps before producing the final decision or score.",
    whyItMatters:
      "Improves audit accuracy and helps human reviewers inspect why an AI workflow flagged an issue.",
    relatedSlugs: ["reasoning-models", "prompt-engineering", "evals"],
  },
  {
    slug: "inference",
    term: "Inference",
    fullForm: "Running a trained model to generate output",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "The live execution phase when a trained AI model processes your input prompt and produces tokens, scores, or images.",
    whyItMatters:
      "Inference latency and per-token pricing determine whether an AI feature feels instant and stays economically viable at scale.",
    relatedSlugs: ["latency", "throughput", "token"],
  },
  {
    slug: "pretraining",
    term: "Pretraining",
    fullForm: "Initial large-scale base model training",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "The compute-intensive first stage where a foundation model learns broad language, reasoning, and world patterns across huge datasets.",
    whyItMatters:
      "Explains why base models have a static knowledge cut-off and need live search or RAG for current 2027 facts.",
    relatedSlugs: ["foundation-model", "fine-tuning", "rag"],
  },
  {
    slug: "fine-tuning",
    term: "Fine-Tuning",
    fullForm: "Task-specific post-training specialization",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "Continuing to train a pretrained model on a curated dataset to specialize its style, format adherence, or narrow classification accuracy.",
    whyItMatters:
      "Marketers rarely need fine-tuning first — start with context engineering, few-shot examples, and RAG before paying to maintain custom weights.",
    relatedSlugs: ["sft", "rag", "context-engineering"],
  },
  {
    slug: "sft",
    term: "SFT",
    fullForm: "Supervised Fine-Tuning",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "Training a model on curated pairs of example prompts and ideal target responses.",
    whyItMatters:
      "Often used to teach smaller, cheaper models to consistently mirror specialized formatting or extraction behavior.",
    relatedSlugs: ["fine-tuning", "rlhf", "distillation"],
  },
  {
    slug: "rlhf",
    term: "RLHF",
    fullForm: "Reinforcement Learning from Human Feedback",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "Post-training alignment that scores model outputs using human preference rankings to make assistants more helpful, truthful, and safe.",
    whyItMatters:
      "Also explains 'sycophancy' — models sometimes sound overly agreeable unless explicitly instructed to challenge weak assumptions.",
    relatedSlugs: ["dpo", "rlaif", "sft"],
  },
  {
    slug: "dpo",
    term: "DPO",
    fullForm: "Direct Preference Optimization",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "A simpler preference-alignment method that optimizes a model directly on chosen vs. rejected response pairs without training a separate reward model.",
    whyItMatters:
      "Widely used across modern open-weight model post-training pipelines.",
    relatedSlugs: ["rlhf", "rlaif", "fine-tuning"],
  },
  {
    slug: "rlaif",
    term: "RLAIF",
    fullForm: "Reinforcement Learning from AI Feedback",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "Alignment training where rubric-guided AI judges supply preference feedback at scale alongside human oversight.",
    whyItMatters:
      "Mirrors the 'LLM-as-a-judge' pattern teams also use inside automated marketing QA evals.",
    relatedSlugs: ["rlhf", "dpo", "evals"],
  },
  {
    slug: "moe",
    term: "MoE",
    fullForm: "Mixture of Experts",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "An architecture that routes each token through only a subset of specialized sub-networks ('active parameters') instead of activating the entire model at once.",
    whyItMatters:
      "Delivers frontier-level quality at far faster speed and lower inference cost (e.g., Qwen4-35B-A3B activates ~3B parameters per token).",
    relatedSlugs: ["parameters", "inference", "latency"],
  },
  {
    slug: "quantization",
    term: "Quantization",
    fullForm: "Lower-precision model compression",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "Storing model weights at lower numerical precision (such as 8-bit or 4-bit instead of 16-bit) to shrink memory usage and accelerate inference.",
    whyItMatters:
      "Enables running capable open-weight models on affordable hardware with careful quality verification.",
    relatedSlugs: ["weights", "open-weight-model", "slm"],
  },
  {
    slug: "distillation",
    term: "Distillation",
    fullForm: "Knowledge distillation to smaller models",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "Training a compact, fast student model to mimic the output quality of a much larger frontier teacher model on focused tasks.",
    whyItMatters:
      "Drives the rapid price drop of fast 'Flash', 'Nano', and 'Mini' API tiers.",
    relatedSlugs: ["slm", "sft", "inference"],
  },
  {
    slug: "embedding",
    term: "Vector Embedding",
    fullForm: "Numeric semantic representation of content",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A list of numbers representing the conceptual meaning of a sentence, paragraph, or query so related ideas sit mathematically close together.",
    whyItMatters:
      "Powers semantic search, topic clustering, internal-link discovery, and RAG knowledge-vault retrieval.",
    relatedSlugs: ["vector-database", "hybrid-search", "rag", "semantic-search"],
  },
  {
    slug: "vector-database",
    term: "Vector Database",
    fullForm: "Similarity-search embedding store (e.g., pgvector)",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "A specialized database or Postgres extension (`pgvector`) built to index embeddings and retrieve semantically similar passages in milliseconds.",
    whyItMatters:
      "Forms the retrieval backbone of private Brand Knowledge Vaults and internal documentation assistants.",
    relatedSlugs: ["embedding", "hybrid-search", "reranker", "rag"],
  },
  {
    slug: "hybrid-search",
    term: "Hybrid Search",
    fullForm: "Combining vector similarity + exact keyword search",
    category: "ai-llm-foundations",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Running both semantic vector search and exact full-text keyword matching together, then merging results so acronyms, SKU codes, and conceptual queries all hit.",
    whyItMatters:
      "Pure vector search often misses exact acronyms (`GA4`, `MCP`, `INP`); hybrid search dramatically boosts RAG precision.",
    relatedSlugs: ["vector-database", "reranker", "rag"],
  },
  {
    slug: "reranker",
    term: "Reranker",
    fullForm: "Second-stage relevance scoring model",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "A specialized model that re-scores top candidate passages returned by initial search so only the sharpest, highest-relevance evidence enters the LLM context.",
    whyItMatters:
      "Prevents noisy, loosely related chunks from distracting the writer model.",
    relatedSlugs: ["hybrid-search", "rag", "retrieval"],
  },
  {
    slug: "diffusion-model",
    term: "Diffusion Model",
    fullForm: "Iterative denoising image/video generator",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A generative model architecture commonly used to create or edit images, graphics, and video clips by iteratively refining noise guided by text or image prompts.",
    whyItMatters:
      "Great for conceptual editorial illustrations — still check text rendering, brand consistency, and licensing carefully.",
    relatedSlugs: ["genai", "c2pa", "content-credentials"],
  },
  {
    slug: "temperature",
    term: "Temperature",
    fullForm: "Output randomness sampling parameter",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "An API setting controlling how deterministic versus exploratory token selection is (lower = more consistent; higher = more varied).",
    whyItMatters:
      "Use low temperature for SEO data extraction, schema generation, and factual QA; use moderate values for headline brainstorming.",
    relatedSlugs: ["top-p", "structured-outputs", "hallucination"],
  },
  {
    slug: "top-p",
    term: "Top-p",
    fullForm: "Nucleus sampling threshold",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "A sampling control restricting the model to choose only from the smallest set of top candidate tokens whose cumulative probability reaches `p`.",
    whyItMatters:
      "Usually adjust either Temperature OR Top-p, not both simultaneously.",
    relatedSlugs: ["temperature", "inference"],
  },
  {
    slug: "hallucination",
    term: "AI Hallucination",
    fullForm: "Confidently fabricated or unsupported output",
    category: "ai-llm-foundations",
    level: "essential",
    isTop20: true,
    meaning:
      "When an AI model outputs plausible-sounding statistics, quotes, URLs, or facts that are invented, outdated, or unsupported by evidence.",
    whyItMatters:
      "Because LLMs predict likely language rather than checking truth by default, grounding (RAG) + claim verification + human review are mandatory.",
    practicalStep:
      "Never publish a statistic, case study, or legal rule generated by an LLM without clicking through to the primary source.",
    relatedSlugs: ["grounding", "claim-verification", "fact-checking", "human-review"],
  },
  {
    slug: "ai-benchmark",
    term: "AI Benchmark",
    fullForm: "Standardized model test suite",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "A public evaluation suite scoring AI models on math, coding, reasoning, or knowledge tasks.",
    whyItMatters:
      "Public leaderboards suffer from saturation and data contamination — always run your own mini-eval on your real marketing tasks.",
    relatedSlugs: ["evals", "model-drift"],
  },
  {
    slug: "latency",
    term: "Latency",
    fullForm: "Request-to-response wait time (TTFT & total)",
    category: "ai-llm-foundations",
    level: "working",
    meaning:
      "How long a user or workflow waits from sending a request to seeing the first streamed token (TTFT) and final completion.",
    whyItMatters:
      "Interactive browser tools feel broken past a few seconds unless streaming progress or fast Flash models are used.",
    relatedSlugs: ["throughput", "inference", "prompt-caching"],
  },
  {
    slug: "throughput",
    term: "Throughput",
    fullForm: "Tokens or requests processed per second",
    category: "ai-llm-foundations",
    level: "advanced",
    meaning:
      "The total volume of tokens or concurrent jobs a model endpoint can sustain per second or minute.",
    whyItMatters:
      "Critical when auditing hundreds of URLs or bulk-refreshing large catalogs under API rate limits.",
    relatedSlugs: ["latency", "rate-limit", "inference"],
  },

  // =========================================================================
  // 9. CHATBOTS, RAG, AI AGENTS & INTEROPERABILITY
  // =========================================================================
  {
    slug: "chatbot",
    term: "Chatbot",
    fullForm: "Conversational user interface",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "An application allowing users to interact via chat — powered by rules, an LLM, search retrieval, or a hybrid stack.",
    whyItMatters:
      "A chatbot is the interface layer; its actual reliability depends on its instructions, RAG retrieval, and guardrails underneath.",
    relatedSlugs: ["ai-assistant", "llm", "chatgpt"],
  },
  {
    slug: "ai-assistant",
    term: "AI Assistant",
    fullForm: "Task-helping interactive AI copilot",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "Software embedded in a workspace that helps humans draft, analyze, search, or trigger approved actions while the human stays in the driver's seat.",
    whyItMatters:
      "Ideal for high-judgment marketing tasks where speed matters but human editorial sign-off stays essential.",
    relatedSlugs: ["chatbot", "ai-agent", "hitl"],
    internalLink: {
      label: "AI Support Agent Builder",
      href: "/tools/ai-support-agent-builder",
      kind: "tool",
    },
  },
  {
    slug: "ai-agent",
    term: "AI Agent",
    fullForm: "Goal-directed model + tools + loop system",
    category: "chatbots-rag-agents",
    level: "essential",
    isTop20: true,
    meaning:
      "A software system combining an LLM, context, memory, and connected tools so it can plan multi-step actions, inspect outcomes, and work toward a goal under defined permissions.",
    whyItMatters:
      "Unlike a single chat turn, agents can query APIs, inspect live pages, and draft deliverables — which makes guardrails and human approval essential.",
    practicalStep:
      "Start with bounded, read-heavy marketing agents (reporting, SEO QA, content-gap research) before granting write permissions.",
    relatedSlugs: ["agentic-ai", "ai-workflow", "tool-calling", "hitl"],
    internalLink: {
      label: "AI Workflow Blueprint Generator",
      href: "/tools/ai-workflow-blueprint-generator",
      kind: "tool",
    },
  },
  {
    slug: "agentic-ai",
    term: "Agentic AI",
    fullForm: "Multi-step autonomous planning & execution systems",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "An architectural spectrum where AI systems dynamically decide which tools to invoke, how to recover from errors, and when to ask for human confirmation.",
    whyItMatters:
      "More autonomy is not always better — predictable workflows beat open-ended agents for fixed, repeatable pipelines.",
    relatedSlugs: ["ai-agent", "ai-workflow", "orchestration", "excessive-agency"],
  },
  {
    slug: "ai-workflow",
    term: "AI Workflow",
    fullForm: "Deterministic multi-step AI + code pipeline",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "A structured sequence combining deterministic code steps (fetching URLs, parsing HTML, checking numbers) with bounded AI calls and explicit QA gates.",
    whyItMatters:
      "Delivers far higher reliability and predictable token costs than letting an unconstrained agent improvise every step.",
    relatedSlugs: ["ai-agent", "orchestration", "structured-outputs"],
    internalLink: {
      label: "No-Code Workflow & Agent Planner",
      href: "/tools/no-code-workflow-agent-planner",
      kind: "tool",
    },
  },
  {
    slug: "tool-calling",
    term: "Tool Calling",
    fullForm: "Model-requested external action execution",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "The capability allowing an LLM to request an external action (e.g., fetch GSC metrics, validate schema, or read a file) which the host application executes and returns.",
    whyItMatters:
      "Bridges static text generation into real, verifiable software capabilities.",
    relatedSlugs: ["function-calling", "mcp", "api", "ai-agent"],
  },
  {
    slug: "function-calling",
    term: "Function Calling",
    fullForm: "Typed JSON tool-invocation contract",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "A structured implementation of tool calling where the model outputs an exact function name and schema-validated JSON arguments for app code to run.",
    whyItMatters:
      "Prevents brittle regex parsing of model replies when connecting AI to CRMs, CMSs, or analytics APIs.",
    relatedSlugs: ["tool-calling", "structured-outputs", "json"],
  },
  {
    slug: "system-prompt",
    term: "System Prompt",
    fullForm: "Top-level operating instructions & guardrails",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "Developer-defined instructions setting an AI system's role, tone rules, formatting boundaries, and safety constraints prior to user messages.",
    whyItMatters:
      "Strong system prompts define what the AI must NOT invent — though remember system prompts alone cannot replace server-side security checks.",
    relatedSlugs: ["context-engineering", "prompt-injection", "guardrails"],
  },
  {
    slug: "context-engineering",
    term: "Context Engineering",
    fullForm: "Designing the full runtime information environment",
    category: "chatbots-rag-agents",
    level: "working",
    is2027Highlight: true,
    meaning:
      "The broader engineering discipline of curating the exact instructions, Brand DNA, retrieved RAG chunks, tool schemas, and memory supplied to a model at each step.",
    whyItMatters:
      "In 2027, most 'bad AI outputs' are context failures (missing or noisy inputs), not wording failures in a single prompt.",
    relatedSlugs: ["prompt-engineering", "rag", "context-window", "memory"],
  },
  {
    slug: "memory",
    term: "Agent / Model Memory",
    fullForm: "Cross-turn or cross-session state persistence",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "Mechanisms storing relevant brand preferences, past edits, or session facts outside the raw model weights so an assistant remembers context over time.",
    whyItMatters:
      "Must stay strictly scoped per user or connected website so Client A's brand data never leaks into Client B's drafts.",
    relatedSlugs: ["context-engineering", "rag", "rbac"],
  },
  {
    slug: "retrieval",
    term: "Information Retrieval",
    fullForm: "Fetching relevant records before generation",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "Searching databases, files, or web indices to locate the exact passages needed to answer a query accurately.",
    whyItMatters:
      "Garbage retrieval produces garbage RAG — retrieval precision is the #1 lever for trustworthy AI knowledge tools.",
    relatedSlugs: ["rag", "hybrid-search", "reranker", "chunking"],
  },
  {
    slug: "chunking",
    term: "Chunking",
    fullForm: "Splitting documents for RAG indexing",
    category: "chatbots-rag-agents",
    level: "advanced",
    meaning:
      "Dividing uploaded PDFs, docs, or long guides into coherent segments with overlap/headers so vector or hybrid search retrieves clean self-contained passages.",
    whyItMatters:
      "Crucial distinction: chunking is for internal RAG pipelines — Google explicitly confirms there is NO SEO rule requiring you to chop public webpages into artificial micro-chunks.",
    relatedSlugs: ["rag", "embedding", "retrieval"],
  },
  {
    slug: "graph-rag",
    term: "GraphRAG",
    fullForm: "Knowledge-graph-enhanced retrieval",
    category: "chatbots-rag-agents",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Enhancing RAG with structured entity-relationship graphs so retrieval can connect multi-hop facts across many documents, not just isolated text chunks.",
    whyItMatters:
      "Helpful for large research repositories and cross-site entity analysis where relationships span dozens of files.",
    relatedSlugs: ["rag", "knowledge-graph", "hybrid-search"],
  },
  {
    slug: "orchestration",
    term: "Orchestration",
    fullForm: "Coordinating models, tools, state & retries",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "The control layer managing multi-step execution order, error handling, branching, token budgets, and handoffs between models and tools.",
    whyItMatters:
      "Clean orchestration makes complex workflows (like research → outline → draft → claim audit → social pack) resilient to single-step timeouts.",
    relatedSlugs: ["ai-workflow", "multi-agent-system", "observability"],
  },
  {
    slug: "multi-agent-system",
    term: "Multi-Agent System",
    fullForm: "Coordinated specialized AI worker roles",
    category: "chatbots-rag-agents",
    level: "advanced",
    meaning:
      "An architecture where distinct agents handle focused jobs (e.g., researcher, drafter, fact-checker) and pass structured outputs to one another.",
    whyItMatters:
      "Separating the 'writer' from an independent 'claim verifier' catches errors a single prompt routinely overlooks.",
    relatedSlugs: ["subagent", "orchestration", "evals"],
  },
  {
    slug: "subagent",
    term: "Subagent",
    fullForm: "Delegated bounded worker agent",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "A specialized child agent invoked to perform one isolated research, audit, or verification subtask and return a concise summary.",
    whyItMatters:
      "Keeps the main workspace context clean and focused without overflowing the primary context window.",
    relatedSlugs: ["multi-agent-system", "orchestration", "context-window"],
  },
  {
    slug: "hitl",
    term: "HITL",
    fullForm: "Human-in-the-Loop",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "Designing workflows so a human explicitly reviews, edits, or approves high-impact outputs before publishing, emailing customers, or spending budget.",
    whyItMatters:
      "The single best operational safeguard against brand embarrassment, silent factual errors, and runaway agent actions.",
    relatedSlugs: ["human-review", "guardrails", "ai-agent"],
  },
  {
    slug: "evals",
    term: "Evals",
    fullForm: "Repeatable AI quality evaluations",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "Automated and human-scored test suites run across representative inputs to verify accuracy, formatting, tone, and safety whenever prompts or models change.",
    whyItMatters:
      "Without evals, changing a prompt or upgrading a model is pure guesswork ('vibe checking').",
    relatedSlugs: ["ai-benchmark", "tracing", "model-drift"],
  },
  {
    slug: "tracing",
    term: "Tracing",
    fullForm: "End-to-end AI execution step logging",
    category: "chatbots-rag-agents",
    level: "advanced",
    meaning:
      "Recording every prompt, retrieved chunk, tool call, latency figure, token count, and response inside a multi-step AI run.",
    whyItMatters:
      "Makes it possible to pinpoint whether a bad output came from weak RAG retrieval, a broken API response, or a model error.",
    relatedSlugs: ["observability", "evals", "orchestration"],
  },
  {
    slug: "observability",
    term: "Observability",
    fullForm: "Operational visibility via logs, traces & metrics",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "Monitoring error rates, latency, token spend, quality scores, and user outcomes across live AI systems.",
    whyItMatters:
      "Catches silent API cost spikes, rate limits, and quality regressions before users complain.",
    relatedSlugs: ["tracing", "evals", "rate-limit"],
  },
  {
    slug: "guardrails",
    term: "AI Guardrails",
    fullForm: "Technical & policy safety boundaries",
    category: "chatbots-rag-agents",
    level: "essential",
    meaning:
      "Deterministic validators, permission checks, content filters, and budget caps constraining what an AI system is allowed to output or execute.",
    whyItMatters:
      "Code-enforced guardrails (such as schema validation, SSRF blocks, and quota caps) are far stronger than polite prompt instructions alone.",
    relatedSlugs: ["prompt-injection", "excessive-agency", "hitl"],
  },
  {
    slug: "prompt-injection",
    term: "Prompt Injection",
    fullForm: "Adversarial instruction-hijacking attack",
    category: "chatbots-rag-agents",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "An OWASP Top 10 LLM attack where malicious instructions hidden in user text, uploaded files, or scraped webpages trick an AI into ignoring system rules or misusing connected tools.",
    whyItMatters:
      "Any marketing agent that reads external URLs or customer emails MUST treat external text as untrusted data and restrict write permissions.",
    relatedSlugs: ["excessive-agency", "guardrails", "sandbox", "red-teaming"],
  },
  {
    slug: "excessive-agency",
    term: "Excessive Agency",
    fullForm: "Over-privileged AI tool-access risk",
    category: "chatbots-rag-agents",
    level: "advanced",
    termOrigin: "standard",
    meaning:
      "An OWASP LLM security risk occurring when an AI agent is granted broader tool permissions, destructive actions, or unchecked autonomy than its task requires.",
    whyItMatters:
      "Follow least privilege: give analytics agents read-only tokens and require explicit human approval for publish, delete, or spend actions.",
    relatedSlugs: ["prompt-injection", "rbac", "hitl"],
  },
  {
    slug: "sandbox",
    term: "Execution Sandbox",
    fullForm: "Isolated runtime containment environment",
    category: "chatbots-rag-agents",
    level: "advanced",
    meaning:
      "A tightly restricted environment limiting file-system, network, and credential access when AI runs code, scripts, or browser actions.",
    whyItMatters:
      "Prevents accidental data exfiltration or destructive commands during automated prototyping.",
    relatedSlugs: ["guardrails", "prompt-injection", "container"],
  },
  {
    slug: "computer-use",
    term: "Computer Use",
    fullForm: "GUI-operating visual AI agent",
    category: "chatbots-rag-agents",
    level: "working",
    meaning:
      "An agent capability where a vision-enabled model observes a desktop or browser screen and interacts via clicks, scrolling, and typing.",
    whyItMatters:
      "Helpful for legacy tools lacking APIs, though direct APIs and MCP servers remain faster, cheaper, and far less brittle.",
    relatedSlugs: ["vlm", "ai-agent", "mcp"],
  },
  {
    slug: "mcp",
    term: "MCP",
    fullForm: "Model Context Protocol",
    category: "chatbots-rag-agents",
    level: "essential",
    termOrigin: "standard",
    isTop20: true,
    is2027Highlight: true,
    meaning:
      "An open protocol standardizing how AI applications (clients) connect cleanly to external tools, data resources, and prompt templates exposed by MCP servers.",
    whyItMatters:
      "Acts like USB-C for AI integrations — for example, Google's documented Google Analytics MCP server lets assistants query GA4 safely in read-only mode.",
    practicalStep:
      "Check whether your analytics, CMS, or social stack exposes an official read-only MCP server before writing custom glue scripts.",
    relatedSlugs: ["mcp-client", "mcp-server", "api", "oauth-2-1"],
  },
  {
    slug: "mcp-client",
    term: "MCP Client",
    fullForm: "AI host connecting to MCP servers",
    category: "chatbots-rag-agents",
    level: "working",
    termOrigin: "standard",
    meaning:
      "The AI workspace, desktop app, IDE, or agent runtime that negotiates capabilities with an MCP server and invokes its tools on the user's behalf.",
    whyItMatters:
      "Controls user consent prompts, tool approval UI, and OAuth token storage on the caller side.",
    relatedSlugs: ["mcp", "mcp-server", "mcp-tool"],
  },
  {
    slug: "mcp-server",
    term: "MCP Server",
    fullForm: "Service exposing tools & resources via MCP",
    category: "chatbots-rag-agents",
    level: "working",
    termOrigin: "standard",
    meaning:
      "A local or remote service speaking JSON-RPC under the MCP specification to expose typed tools, readable resources, and reusable prompts.",
    whyItMatters:
      "Lets a single integration work across every MCP-compatible AI app without rebuilding bespoke plugins for each vendor.",
    relatedSlugs: ["mcp", "mcp-client", "mcp-tool", "mcp-resource"],
  },
  {
    slug: "mcp-tool",
    term: "MCP Tool",
    fullForm: "Executable action exposed by an MCP server",
    category: "chatbots-rag-agents",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "A schema-defined function an MCP server offers to AI clients — such as querying GA4 traffic, creating a draft, or checking DNS records.",
    whyItMatters:
      "Always inspect whether an MCP tool is read-only or write-capable before enabling auto-approval.",
    relatedSlugs: ["mcp", "mcp-server", "tool-calling"],
  },
  {
    slug: "mcp-resource",
    term: "MCP Resource",
    fullForm: "Readable context/data exposed by an MCP server",
    category: "chatbots-rag-agents",
    level: "working",
    termOrigin: "standard",
    meaning:
      "Structured data or documents (such as schemas, brand guidelines, or analytics reports) exposed by an MCP server for an AI client to read as context.",
    whyItMatters:
      "Cleanly separates passive context reading from active state-changing tool execution.",
    relatedSlugs: ["mcp", "mcp-server", "context-engineering"],
  },
  {
    slug: "a2a",
    term: "A2A",
    fullForm: "Agent2Agent Protocol",
    category: "chatbots-rag-agents",
    level: "watchlist",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "An open Linux Foundation interoperability protocol allowing autonomous agents built by different vendors or frameworks to discover each other and exchange tasks.",
    whyItMatters:
      "Complements MCP: MCP connects an agent to tools/data, while A2A connects agents to other agents.",
    relatedSlugs: ["mcp", "multi-agent-system", "ucp"],
  },
  {
    slug: "ucp",
    term: "UCP",
    fullForm: "Universal Commerce Protocol",
    category: "chatbots-rag-agents",
    level: "watchlist",
    is2027Highlight: true,
    meaning:
      "An open commerce interoperability standard aimed at connecting AI agents, merchant catalogs, and payment rails from product discovery through checkout and post-purchase.",
    whyItMatters:
      "Early rollout varies by merchant and region — e-commerce teams should keep structured product feeds spotless while tracking adoption.",
    relatedSlugs: ["ap2", "a2a", "schema-org"],
  },
  {
    slug: "ap2",
    term: "AP2",
    fullForm: "Agent Payments Protocol",
    category: "chatbots-rag-agents",
    level: "watchlist",
    is2027Highlight: true,
    meaning:
      "An emerging protocol focused on verifiable user authorization and secure payment mandates for agent-initiated commerce transactions.",
    whyItMatters:
      "Watchlist standard addressing trust, fraud prevention, and explicit human consent in agentic checkout.",
    relatedSlugs: ["ucp", "oauth-2-1", "hitl"],
  },
  {
    slug: "webmcp",
    term: "WebMCP",
    fullForm: "Web Model Context Protocol API (draft proposal)",
    category: "chatbots-rag-agents",
    level: "watchlist",
    is2027Highlight: true,
    meaning:
      "An early Draft Community Group proposal (Dec 29, 2026) exploring how websites might expose client-side JavaScript tools directly to browser agents — NOT a W3C standard.",
    whyItMatters:
      "Understand the concept and monitor browser vendor adoption in 2027, but NEVER treat WebMCP as an SEO ranking requirement.",
    relatedSlugs: ["mcp", "a2a", "javascript-seo"],
  },

  // =========================================================================
  // 10. APIS, WEB TECHNOLOGY & BUILDER VOCABULARY
  // =========================================================================
  {
    slug: "api",
    term: "API",
    fullForm: "Application Programming Interface",
    category: "apis-web-builder",
    level: "essential",
    isTop20: true,
    meaning:
      "A documented contract allowing one software application to request data or trigger actions inside another system over the web.",
    whyItMatters:
      "Understanding APIs unlocks connecting WordPress, GSC, GA4, CRMs, social networks, and LLMs without copy-pasting spreadsheets manually.",
    relatedSlugs: ["rest", "webhook", "mcp", "api-key"],
  },
  {
    slug: "rest",
    term: "REST",
    fullForm: "Representational State Transfer",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "The most widespread web API pattern using standard HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`), clean resource URLs, and JSON payloads.",
    whyItMatters:
      "Knowing basic REST requests lets marketers read almost any SaaS or AI vendor API documentation confidently.",
    relatedSlugs: ["api", "json", "http", "graphql"],
  },
  {
    slug: "graphql",
    term: "GraphQL",
    fullForm: "Graph Query Language for APIs",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "An API query language enabling clients to request exact nested data fields in a single round trip.",
    whyItMatters:
      "Common in modern headless CMSs, Shopify storefronts, and developer platforms.",
    relatedSlugs: ["api", "rest", "json"],
  },
  {
    slug: "webhook",
    term: "Webhook",
    fullForm: "Event-driven HTTP push callback",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "An automated HTTP POST notification sent from one service to your URL the instant an event happens (like a paid subscription, form entry, or published article).",
    whyItMatters:
      "Eliminates wasteful polling loops — verify webhook signatures so attackers cannot spoof fake events.",
    relatedSlugs: ["api", "mcp", "rest"],
  },
  {
    slug: "oauth-2-1",
    term: "OAuth 2.1",
    fullForm: "Open Authorization 2.1 framework",
    category: "apis-web-builder",
    level: "advanced",
    termOrigin: "standard",
    meaning:
      "The modern delegated-authorization standard letting users grant an app or remote MCP server scoped, revocable access without sharing passwords.",
    whyItMatters:
      "Powers 'Connect Google Search Console', 'Connect LinkedIn', and secure HTTP MCP authentication.",
    relatedSlugs: ["api-key", "mcp", "rbac", "secrets-management"],
  },
  {
    slug: "api-key",
    term: "API Key",
    fullForm: "Application credential secret",
    category: "apis-web-builder",
    level: "essential",
    meaning:
      "A secret token identifying and billing an application calling an API — must NEVER be committed to GitHub or exposed in public client-side code.",
    whyItMatters:
      "Leaked AI or cloud API keys get scraped by bots within minutes and can rack up massive unexpected charges.",
    relatedSlugs: ["secrets-management", "env-var", "byok", "rate-limit"],
  },
  {
    slug: "byok",
    term: "BYOK",
    fullForm: "Bring Your Own Key",
    category: "apis-web-builder",
    level: "working",
    is2027Highlight: true,
    meaning:
      "A software architecture where users plug in their own provider API key (stored locally in browser storage or encrypted vaults) to pay raw provider rates directly with full control.",
    whyItMatters:
      "Powers portable local-PC SEO tools and transparent cost control for agencies and power users.",
    relatedSlugs: ["api-key", "secrets-management"],
    internalLink: {
      label: "Downloadable BYOK Offline Tools (.ZIP)",
      href: "/tools/downloadable-ai-tools",
      kind: "tool",
    },
  },
  {
    slug: "sdk",
    term: "SDK",
    fullForm: "Software Development Kit",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "An official bundle of code libraries, TypeScript types, and helpers that makes calling a platform's API much simpler than crafting raw HTTP calls.",
    whyItMatters:
      "Official SDKs (OpenAI, Anthropic, Google GenAI, Supabase) handle retries, streaming, and auth defaults cleanly.",
    relatedSlugs: ["api", "ts", "python"],
  },
  {
    slug: "cli",
    term: "CLI",
    fullForm: "Command-Line Interface",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A text-based terminal interface for running scripts, audits, deployments, and developer tools quickly and reproducibly.",
    whyItMatters:
      "Many modern SEO crawlers, AI coding assistants, and cloud deploys run fastest via a simple CLI command.",
    relatedSlugs: ["git", "ci-cd", "sdk"],
  },
  {
    slug: "json",
    term: "JSON",
    fullForm: "JavaScript Object Notation",
    category: "apis-web-builder",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "The lightweight human- and machine-readable key-value data format powering modern APIs, Schema.org JSON-LD, config files, and LLM structured outputs.",
    whyItMatters:
      "Spending 15 minutes learning to read JSON pays dividends across SEO schema, GTM data layers, and AI workflows.",
    relatedSlugs: ["json-ld", "structured-outputs", "api"],
  },
  {
    slug: "xml",
    term: "XML",
    fullForm: "Extensible Markup Language",
    category: "apis-web-builder",
    level: "working",
    termOrigin: "standard",
    meaning:
      "A tag-based structured document format widely used for XML sitemaps, RSS feeds, and product merchant feeds.",
    whyItMatters:
      "One unescaped ampersand (`&`) or malformed tag can invalidate an entire XML sitemap.",
    relatedSlugs: ["xml-sitemap", "json", "html"],
  },
  {
    slug: "html",
    term: "HTML",
    fullForm: "HyperText Markup Language",
    category: "apis-web-builder",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "The structural markup language defining webpage headings, paragraphs, tables, links, metadata, and semantic landmarks (`<main>`, `<article>`, `<nav>`).",
    whyItMatters:
      "Right-clicking 'View Page Source' and checking raw HTML is the fastest 10-second SEO and AI-readability audit you can run.",
    relatedSlugs: ["ssr", "csr", "h1-hierarchy", "wcag"],
  },
  {
    slug: "css",
    term: "CSS",
    fullForm: "Cascading Style Sheets",
    category: "apis-web-builder",
    level: "working",
    termOrigin: "standard",
    meaning:
      "The stylesheet language governing layout, typography, responsive spacing, and dark/light theming on the web.",
    whyItMatters:
      "Good marketers know not to pick `<h3>` just for font size — use semantic HTML for meaning and CSS for appearance.",
    relatedSlugs: ["html", "ui", "cls"],
  },
  {
    slug: "js",
    term: "JS",
    fullForm: "JavaScript",
    category: "apis-web-builder",
    level: "essential",
    meaning:
      "The programming language of web browsers (and Node.js servers) powering interactive UI, calculators, tracking tags, and web apps.",
    whyItMatters:
      "Heavy client-side JS causes both empty CSR shells (invisible to fast AI crawlers) and sluggish INP scores.",
    relatedSlugs: ["ts", "javascript-seo", "csr", "inp"],
  },
  {
    slug: "ts",
    term: "TS",
    fullForm: "TypeScript",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A statically typed superset of JavaScript that catches broken field names, null bugs, and API schema mismatches before code ever deploys.",
    whyItMatters:
      "Standard across modern Next.js and AI web apps — especially valuable when collaborating with AI coding tools.",
    relatedSlugs: ["js", "structured-outputs", "ci-cd"],
  },
  {
    slug: "python",
    term: "Python",
    fullForm: "Python programming language",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A readable, versatile programming language widely used for SEO data analysis, GSC/GA4 automation, embeddings, and AI engineering.",
    whyItMatters:
      "Makes analyzing 50,000 Search Console rows or running bulk URL audits effortless compared to crashing spreadsheets.",
    relatedSlugs: ["sql", "api", "llm"],
  },
  {
    slug: "sql",
    term: "SQL",
    fullForm: "Structured Query Language",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "The standard language for filtering, joining, and aggregating rows inside relational databases and warehouses like Postgres and BigQuery.",
    whyItMatters:
      "Even basic `SELECT`, `WHERE`, and `GROUP BY` fluency lets marketers answer custom attribution and retention questions independently.",
    relatedSlugs: ["bigquery", "sql-database", "python"],
  },
  {
    slug: "git",
    term: "Git",
    fullForm: "Distributed version control system",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "Software that tracks every line change in code or content repositories, enabling safe branching, rollbacks, and collaboration.",
    whyItMatters:
      "Lets AI-assisted builders experiment on branches without ever risking live production downtime.",
    relatedSlugs: ["github", "ci-cd", "vibe-coding"],
  },
  {
    slug: "github",
    term: "GitHub",
    fullForm: "Code hosting & pull-request platform",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A cloud platform hosting Git repositories, code reviews, issues, open-source datasets, and automated CI/CD workflows.",
    whyItMatters:
      "Publishing open-source audit scripts or benchmark datasets on GitHub also earns high-trust technical backlinks.",
    relatedSlugs: ["git", "ci-cd", "link-earning"],
  },
  {
    slug: "ide",
    term: "IDE",
    fullForm: "Integrated Development Environment",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A code editor workspace (such as VS Code or AI-native IDEs) combining file browsing, syntax checks, terminal commands, and AI coding assistants.",
    whyItMatters:
      "Where modern builder-marketers inspect schemas, tweak landing pages, and prototype micro-tools.",
    relatedSlugs: ["git", "cli", "vibe-coding"],
  },
  {
    slug: "vibe-coding",
    term: "Vibe Coding",
    fullForm: "Prompt-driven rapid AI prototyping",
    category: "apis-web-builder",
    level: "watchlist",
    termOrigin: "practitioner",
    is2027Highlight: true,
    meaning:
      "Rapidly prototyping apps or internal tools by describing behavior to an AI coding assistant in natural language rather than hand-writing every line.",
    whyItMatters:
      "Great for fast mockups and internal utilities — NEVER ship unreviewed vibe-coded apps to production without checking SSR HTML, auth, SSRF, and secrets.",
    relatedSlugs: ["ide", "ssr", "ci-cd", "guardrails"],
  },
  {
    slug: "ci-cd",
    term: "CI/CD",
    fullForm: "Continuous Integration / Continuous Deployment",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "Automated pipelines that run TypeScript checks, unit tests, builds, and preview deployments on every code commit before releasing to production.",
    whyItMatters:
      "Catches broken canonicals, invalid JSON-LD, or failed builds automatically before real users or crawlers ever see them.",
    relatedSlugs: ["git", "github", "evals"],
  },
  {
    slug: "cms",
    term: "CMS",
    fullForm: "Content Management System",
    category: "apis-web-builder",
    level: "essential",
    meaning:
      "Software (such as WordPress, Sanity, Webflow, or Shopify) for authoring, organizing, scheduling, and publishing web content.",
    whyItMatters:
      "Your CMS directly governs SEO basics — clean URL slugs, canonicals, sitemaps, schema, and image optimization.",
    relatedSlugs: ["ssr", "structured-content", "xml-sitemap"],
  },
  {
    slug: "cdn",
    term: "CDN",
    fullForm: "Content Delivery Network",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A globally distributed network of edge servers (such as Cloudflare) that caches HTML, images, PDFs, and scripts physically close to every visitor.",
    whyItMatters:
      "Dramatically lowers global LCP load time and protects origin servers from traffic spikes and bot floods.",
    relatedSlugs: ["edge-computing", "lcp", "dns"],
  },
  {
    slug: "edge-computing",
    term: "Edge Computing",
    fullForm: "Running serverless logic at global CDN edge nodes",
    category: "apis-web-builder",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Executing lightweight application code (such as Cloudflare Workers) across hundreds of global locations right beside the user instead of one central server.",
    whyItMatters:
      "Delivers ultra-low latency for SSR pages, dynamic Open Graph images, redirects, and rate-limited APIs.",
    relatedSlugs: ["cdn", "serverless", "ssr"],
  },
  {
    slug: "ssr",
    term: "SSR",
    fullForm: "Server-Side Rendering",
    category: "apis-web-builder",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Generating complete, readable HTML on the server (or edge) for every request before sending it to the browser or crawler.",
    whyItMatters:
      "Ensures both Googlebot and fast no-JS AI search crawlers (ChatGPT, Claude, Perplexity) immediately read your real H1, body text, links, and JSON-LD.",
    relatedSlugs: ["csr", "ssg", "isr", "javascript-seo"],
    internalLink: {
      label: "AI Search Readiness Benchmark",
      href: "/case-studies/ai-search-readiness-benchmark",
      kind: "study",
    },
  },
  {
    slug: "ssg",
    term: "SSG",
    fullForm: "Static Site Generation",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "Pre-rendering full HTML pages once at build time and serving them straight from a CDN edge cache.",
    whyItMatters:
      "Offers near-instant TTFB, top Core Web Vitals, and 100% crawler readability for guides, glossaries, and marketing landing pages.",
    relatedSlugs: ["ssr", "isr", "cdn"],
  },
  {
    slug: "csr",
    term: "CSR",
    fullForm: "Client-Side Rendering",
    category: "apis-web-builder",
    level: "advanced",
    is2027Highlight: true,
    meaning:
      "Sending an almost empty HTML shell (`<div id=\"root\">`) and relying on browser JavaScript to fetch data and paint the page.",
    whyItMatters:
      "Fine behind authenticated dashboards, but risky for public SEO pages — 8.7% of audited homepages in our benchmark were unreadable to no-JS AI crawlers because of empty CSR shells.",
    relatedSlugs: ["ssr", "javascript-seo", "ai-crawler"],
    internalLink: {
      label: "AI Search Readiness Benchmark",
      href: "/case-studies/ai-search-readiness-benchmark",
      kind: "study",
    },
  },
  {
    slug: "isr",
    term: "ISR",
    fullForm: "Incremental Static Regeneration",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "A hybrid framework pattern that serves ultra-fast cached static HTML while refreshing pages in the background on a set schedule or webhook trigger.",
    whyItMatters:
      "Combines static-site speed with fresh CMS updates without rebuilding an entire 10,000-page site on every typo fix.",
    relatedSlugs: ["ssg", "ssr", "cdn"],
  },
  {
    slug: "http",
    term: "HTTP",
    fullForm: "Hypertext Transfer Protocol",
    category: "apis-web-builder",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "The core web request-response protocol carrying HTML pages, status codes (200/301/404/500), headers (`Link`, `Cache-Control`), and API payloads.",
    whyItMatters:
      "Technical SEO lives inside HTTP status codes and response headers (such as canonical headers on PDFs).",
    relatedSlugs: ["https", "http-200", "redirect-301"],
  },
  {
    slug: "https",
    term: "HTTPS",
    fullForm: "HTTP Secure (encrypted via TLS)",
    category: "apis-web-builder",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "HTTP traffic encrypted in transit using TLS certificates so visitors' connections cannot be eavesdropped or tampered with.",
    whyItMatters:
      "Non-negotiable baseline for browser trust, OAuth flows, payments, and Google Search.",
    relatedSlugs: ["http", "tls", "encryption"],
  },
  {
    slug: "tls",
    term: "TLS",
    fullForm: "Transport Layer Security",
    category: "apis-web-builder",
    level: "working",
    termOrigin: "standard",
    meaning:
      "The modern cryptographic protocol securing HTTPS connections (the successor to legacy SSL).",
    whyItMatters:
      "Expired TLS certificates instantly lock users and crawlers out behind red browser security warnings.",
    relatedSlugs: ["https", "encryption"],
  },
  {
    slug: "cors",
    term: "CORS",
    fullForm: "Cross-Origin Resource Sharing",
    category: "apis-web-builder",
    level: "advanced",
    termOrigin: "standard",
    is2027Highlight: true,
    meaning:
      "Browser security headers controlling whether JavaScript running on one origin (or local `file://`) is permitted to read API responses from another domain.",
    whyItMatters:
      "Explains why browser-only tools cannot directly fetch arbitrary third-party websites without a rate-limited, SSRF-protected backend route.",
    relatedSlugs: ["http", "api", "rate-limit"],
  },
  {
    slug: "dns",
    term: "DNS",
    fullForm: "Domain Name System",
    category: "apis-web-builder",
    level: "working",
    termOrigin: "standard",
    meaning:
      "The internet's address book translating domain names (`doitwithai.tools`) into server records and hosting verification/email authentication TXT records.",
    whyItMatters:
      "Where you configure custom domains, Search Console verification, and SPF/DKIM/DMARC records.",
    relatedSlugs: ["spf-dkim-dmarc", "cdn", "url"],
  },
  {
    slug: "url",
    term: "URL",
    fullForm: "Uniform Resource Locator",
    category: "apis-web-builder",
    level: "essential",
    termOrigin: "standard",
    meaning:
      "The complete web address of a page, image, PDF, or API endpoint.",
    whyItMatters:
      "Keep public URLs short, lowercase, descriptive, and evergreen (avoid putting years like `-2027` in slugs you plan to update yearly).",
    relatedSlugs: ["canonical", "redirect-301", "utm"],
    internalLink: {
      label: "SEO Slug Generator",
      href: "/tools/slug-generator",
      kind: "tool",
    },
  },
  {
    slug: "sql-database",
    term: "SQL / Relational Database",
    fullForm: "Table-based relational database (e.g., PostgreSQL)",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A structured database storing linked records in strict tables with rows, columns, indexes, and transactional integrity (like Postgres / Supabase).",
    whyItMatters:
      "Backbone of SaaS accounts, billing plans, inbox submissions, and even hybrid vector search via `pgvector`.",
    relatedSlugs: ["sql", "nosql", "vector-database"],
  },
  {
    slug: "nosql",
    term: "NoSQL",
    fullForm: "Non-relational database family",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "Document, key-value, wide-column, or graph databases (such as Cloudflare KV, Redis, or MongoDB) optimized for flexible schemas or ultra-fast edge caching.",
    whyItMatters:
      "Key-value stores excel at rate limits, session caches, and fast edge lookups.",
    relatedSlugs: ["sql-database", "edge-computing", "rate-limit"],
  },
  {
    slug: "serverless",
    term: "Serverless",
    fullForm: "On-demand cloud compute without manual servers",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "Cloud execution where the platform auto-scales functions or edge workers on request without you patching virtual machines — though CPU, memory, and timeout quotas still apply.",
    whyItMatters:
      "Keeps idle infrastructure bills tiny while scaling automatically if a social post or glossary goes viral.",
    relatedSlugs: ["edge-computing", "container", "rate-limit"],
  },
  {
    slug: "container",
    term: "Container / Docker",
    fullForm: "Isolated packaged application runtime",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "Packaging an app with its exact dependencies into a portable, isolated runtime unit (commonly via Docker) so it runs identically on a laptop and in the cloud.",
    whyItMatters:
      "Eliminates 'it worked on my machine' deployment bugs for heavier scraping, PDF, or AI services.",
    relatedSlugs: ["sandbox", "serverless", "ci-cd"],
  },
  {
    slug: "env-var",
    term: "Environment Variable",
    fullForm: "Runtime configuration & secret injection",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "Key-value settings injected into an app at runtime (e.g., `DATABASE_URL`, `API_KEY`, feature flags) kept strictly outside source code.",
    whyItMatters:
      "Lets the same codebase run safely across local development, preview deployments, and production.",
    relatedSlugs: ["secrets-management", "api-key", "ci-cd"],
  },
  {
    slug: "rate-limit",
    term: "Rate Limit",
    fullForm: "Request quota cap per time window",
    category: "apis-web-builder",
    level: "working",
    meaning:
      "A cap restricting how many API calls, form submissions, or AI generations one user or IP can make per minute or day (returning HTTP `429`).",
    whyItMatters:
      "Protects your AI credit budget, contact forms, and public free tools from abuse and scraper floods.",
    relatedSlugs: ["throughput", "api-key", "nosql"],
  },
  {
    slug: "rbac",
    term: "RBAC",
    fullForm: "Role-Based Access Control",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "A security permission model granting access rights based on defined user roles (viewer, editor, admin, agency owner).",
    whyItMatters:
      "Ensures clients, interns, and AI agents can only view or modify the exact workspaces they are authorized to touch.",
    relatedSlugs: ["excessive-agency", "oauth-2-1", "secrets-management"],
  },
  {
    slug: "encryption",
    term: "Encryption",
    fullForm: "Cryptographic data protection in transit & at rest",
    category: "apis-web-builder",
    level: "essential",
    meaning:
      "Encoding data mathematically so only parties holding the authorized decryption key can read it — both over networks (TLS) and in storage.",
    whyItMatters:
      "Essential baseline whenever storing OAuth refresh tokens, customer records, or private brand documents.",
    relatedSlugs: ["tls", "secrets-management", "soc-2"],
  },
  {
    slug: "secrets-management",
    term: "Secrets Management",
    fullForm: "Secure storage & rotation of credentials",
    category: "apis-web-builder",
    level: "advanced",
    meaning:
      "Storing API keys, OAuth tokens, and signing secrets in encrypted vaults or platform secret managers with rotation and zero source-code exposure.",
    whyItMatters:
      "Prevents catastrophic account takeovers and surprise cloud/LLM billing incidents.",
    relatedSlugs: ["api-key", "env-var", "oauth-2-1"],
  },

  // =========================================================================
  // 11. PRIVACY, GOVERNANCE, SAFETY & CONTENT PROVENANCE
  // =========================================================================
  {
    slug: "gdpr",
    term: "GDPR",
    fullForm: "General Data Protection Regulation (EU)",
    category: "privacy-governance",
    level: "essential",
    termOrigin: "official",
    meaning:
      "European Union data-protection law establishing strict lawful bases, transparency, user access/deletion rights, and safeguards for processing personal data within its scope.",
    whyItMatters:
      "Applies globally to many sites serving EU residents — shapes consent banners, analytics configuration, email opt-ins, and AI vendor DPAs.",
    relatedSlugs: ["pii", "cmp", "data-minimization", "dpia"],
  },
  {
    slug: "ccpa-cpra",
    term: "CCPA / CPRA",
    fullForm: "California Consumer Privacy Act / Privacy Rights Act",
    category: "privacy-governance",
    level: "working",
    termOrigin: "official",
    meaning:
      "California privacy statutes granting covered residents rights to know, delete, correct, and opt out of the sale or sharing of personal information.",
    whyItMatters:
      "Sets the practical benchmark for US consumer privacy links, opt-out signals, and ad-retargeting compliance.",
    relatedSlugs: ["gdpr", "pii", "cmp"],
  },
  {
    slug: "eu-ai-act",
    term: "EU AI Act",
    fullForm: "European Union Artificial Intelligence Act",
    category: "privacy-governance",
    level: "working",
    termOrigin: "official",
    meaning:
      "Risk-based EU legislation establishing phased obligations for AI providers and deployers — including prohibited practices, transparency duties, GPAI rules, and AI literacy.",
    whyItMatters:
      "Even marketing teams outside the EU feel its ripple effects through vendor disclosures, synthetic-media labels, and team training standards.",
    relatedSlugs: ["ai-literacy", "synthetic-content-disclosure", "gdpr"],
  },
  {
    slug: "ai-literacy",
    term: "AI Literacy",
    fullForm: "Practical team fluency in AI capabilities & risks",
    category: "privacy-governance",
    level: "essential",
    termOrigin: "official",
    meaning:
      "Equipping staff with practical understanding of how AI systems work, where they hallucinate, how to protect data, and when human oversight is required (explicitly addressed in EU AI Act Article 4 for in-scope organizations).",
    whyItMatters:
      "Turns ad-hoc Shadow AI usage into documented, confident, quality-controlled marketing workflows.",
    relatedSlugs: ["eu-ai-act", "shadow-ai", "human-review"],
  },
  {
    slug: "shadow-ai",
    term: "Shadow AI",
    fullForm: "Unsanctioned employee AI tool usage",
    category: "privacy-governance",
    level: "working",
    is2027Highlight: true,
    meaning:
      "Team members pasting confidential client data, customer PII, or unreleased financials into unapproved personal AI accounts outside company governance.",
    whyItMatters:
      "Banning AI rarely stops Shadow AI — providing approved privacy-safe tools and clear playbooks does.",
    relatedSlugs: ["pii", "ai-literacy", "data-minimization"],
  },
  {
    slug: "dpia",
    term: "DPIA",
    fullForm: "Data Protection Impact Assessment",
    category: "privacy-governance",
    level: "advanced",
    termOrigin: "official",
    meaning:
      "A structured risk-assessment process identifying and mitigating privacy hazards before launching high-risk personal-data processing or automated profiling.",
    whyItMatters:
      "Common enterprise procurement check before rolling out AI personalization or new CDPs in regulated markets.",
    relatedSlugs: ["gdpr", "data-minimization", "pii"],
  },
  {
    slug: "soc-2",
    term: "SOC 2",
    fullForm: "System and Organization Controls 2",
    category: "privacy-governance",
    level: "working",
    termOrigin: "standard",
    meaning:
      "An independent audit attestation evaluating a SaaS vendor's controls across security, availability, processing integrity, confidentiality, and privacy.",
    whyItMatters:
      "Frequent B2B enterprise buying requirement when vetting AI, analytics, or CRM vendors.",
    relatedSlugs: ["iso-27001", "encryption", "rbac"],
  },
  {
    slug: "iso-27001",
    term: "ISO/IEC 27001",
    fullForm: "International Information Security Management Standard",
    category: "privacy-governance",
    level: "working",
    termOrigin: "standard",
    meaning:
      "A globally recognized certification standard for establishing, operating, and continually improving an Information Security Management System (ISMS).",
    whyItMatters:
      "Complements SOC 2 when evaluating international SaaS and AI infrastructure providers.",
    relatedSlugs: ["soc-2", "encryption"],
  },
  {
    slug: "c2pa",
    term: "C2PA",
    fullForm: "Coalition for Content Provenance and Authenticity",
    category: "privacy-governance",
    level: "working",
    termOrigin: "standard",
    meaning:
      "An open technical standards coalition creating cryptographically signed metadata manifests that record where digital media came from and how it was edited.",
    whyItMatters:
      "Adopted across major cameras, creative suites, and AI image generators to bring transparency to synthetic vs. captured visuals.",
    relatedSlugs: ["content-credentials", "provenance", "synthetic-content-disclosure"],
  },
  {
    slug: "content-credentials",
    term: "Content Credentials",
    fullForm: "Verifiable C2PA digital media provenance label",
    category: "privacy-governance",
    level: "working",
    termOrigin: "standard",
    meaning:
      "Tamper-evident provenance records attached to images, video, or audio showing origin tools and edit history — note they prove asset lineage, not whether every claim inside the media is true.",
    whyItMatters:
      "Helps publishers demonstrate transparency on editorial visuals and AI-assisted graphics.",
    relatedSlugs: ["c2pa", "provenance", "diffusion-model"],
  },
  {
    slug: "provenance",
    term: "Data & Content Provenance",
    fullForm: "Verifiable record of source origin & edits",
    category: "privacy-governance",
    level: "essential",
    meaning:
      "Documented traceability showing where a dataset, quote, image, or research finding originated and how it was transformed before publication.",
    whyItMatters:
      "Separates trustworthy research publishers from unverifiable recycled summaries.",
    relatedSlugs: ["c2pa", "source-attribution", "claim-verification"],
  },
  {
    slug: "synthetic-content-disclosure",
    term: "Synthetic Content Disclosure",
    fullForm: "Transparency labeling for AI-generated media",
    category: "privacy-governance",
    level: "working",
    meaning:
      "Clearly labeling photorealistic AI visuals, cloned voices, or manipulated video where platform rules, audience trust, or applicable regulations require transparency.",
    whyItMatters:
      "Protects brand reputation and complies with major social networks' AI disclosure toggles.",
    relatedSlugs: ["aigc", "c2pa", "eu-ai-act"],
  },
  {
    slug: "copyright",
    term: "Copyright",
    fullForm: "Legal rights over original creative works",
    category: "privacy-governance",
    level: "essential",
    meaning:
      "Legal protections governing reproduction, adaptation, and commercial licensing of text, images, code, audio, and video.",
    whyItMatters:
      "Using AI does not erase licensing obligations — never upload paid stock libraries or competitors' proprietary PDFs into public models without rights.",
    relatedSlugs: ["provenance", "aigc", "human-review"],
  },
  {
    slug: "data-minimization",
    term: "Data Minimization",
    fullForm: "Collecting only strictly necessary data",
    category: "privacy-governance",
    level: "essential",
    meaning:
      "The privacy engineering principle of collecting, sending, and retaining only the minimum personal data needed for a clear, lawful purpose.",
    whyItMatters:
      "Reduces breach blast radius, simplifies compliance, and keeps analytics and AI prompts clean.",
    relatedSlugs: ["pii", "gdpr", "data-retention"],
  },
  {
    slug: "red-teaming",
    term: "Red Teaming",
    fullForm: "Structured adversarial security & safety testing",
    category: "privacy-governance",
    level: "advanced",
    meaning:
      "Deliberately attempting to break, trick, or prompt-inject your own AI workflows before launch to uncover security, accuracy, or brand-safety flaws.",
    whyItMatters:
      "Far better to discover a prompt-injection or off-brand hallucination in internal staging than on a live customer-facing bot.",
    relatedSlugs: ["prompt-injection", "evals", "guardrails"],
  },
  {
    slug: "model-drift",
    term: "Model Drift",
    fullForm: "Performance shift over time or silent updates",
    category: "privacy-governance",
    level: "advanced",
    meaning:
      "Gradual or sudden changes in AI output quality, formatting, or tone caused by evolving user inputs, data shifts, or floating provider model aliases.",
    whyItMatters:
      "Pin exact API model versions when stability matters and re-run core evals before migrating.",
    relatedSlugs: ["evals", "ai-benchmark", "observability"],
  },
  {
    slug: "algorithmic-bias",
    term: "Algorithmic Bias",
    fullForm: "Systematic skew in model or targeting outputs",
    category: "privacy-governance",
    level: "essential",
    meaning:
      "Recurring unfair, unrepresentative, or skewed patterns inherited from imbalanced training data, narrow prompts, or flawed optimization metrics.",
    whyItMatters:
      "Shows up in stereotypical AI personas, skewed ad delivery, and unbalanced regional examples — human editorial review catches it.",
    relatedSlugs: ["human-review", "evals", "ai-literacy"],
  },
  {
    slug: "human-review",
    term: "Human Review",
    fullForm: "Accountable editorial & business sign-off",
    category: "privacy-governance",
    level: "essential",
    meaning:
      "A qualified human checking factual accuracy, brand tone, legal safety, and strategic relevance before publishing content or triggering external actions.",
    whyItMatters:
      "AI accelerates drafting and analysis; accountable humans own quality, truth, and reputation.",
    relatedSlugs: ["hitl", "fact-checking", "claim-verification", "eeat"],
  },
];
