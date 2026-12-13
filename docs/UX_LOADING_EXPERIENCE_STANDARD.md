# Permanent UX Standard: AI Generation & Async Loading Experience

> **Scope:** Mandatory engineering rule for every AI-powered feature in `doitwithai.tools` (`/studio/writer`, `/studio/website-builder`, `/studio/infographics`, audits, image generators, and any future async backend pipeline).

## Core Rule — Never Rely on a Button-Only Spinner

When a user triggers any backend AI action (generating an infographic, photo, article, website section, or research report), a static spinner inside the submit button is **strictly insufficient**. Every async AI feature must follow these four non-negotiable UX standards:

### 1. Output-Matched Shimmer Canvas (No Layout Jump)
- Render an animated **shimmer skeleton stage** directly inside the **exact output area** where the final visual or content will appear, matching its dimensions (e.g., `16:9` / `min-h-[380px]` for visuals and infographics — mirroring Gemini's image-generation shimmer box).
- Include a continuous smooth diagonal shimmer sweep and subtle structural skeleton blocks so the user immediately perceives active creation inside the canvas.

### 2. Real-Time Pipeline Status + Animated Dots (`...`)
- Display a live status header directly above/inside the shimmer canvas showing **what the backend is actually doing** at each stage (e.g., `Analyzing prompt & selecting visual form…`, `Researching live web data & insights…`, `Validating layout & chart math…`, `Building crisp brand-surface canvas…`) with animated progress dots, checkmarks on completed stages, and an elapsed timer.
- Tailor step labels to the actual active mode (e.g., show Cloudflare Workers AI diffusion steps only when generating a photo, and show web research + vector layout steps when generating a Clean Vector Infographic).

### 3. Immediate Clear & Shimmer Reset on Re-Generation
- If a user has already generated a preview result (before clicking **Apply** / **Save**) and submits a **new prompt** to test another variation:
  1. **Immediately clear the previous preview** (`setPreviewRecord(null)` or equivalent) on submit — never leave the stale output sitting on screen while the new request runs.
  2. Replace that exact slot with a fresh **Shimmer Stage + Live Pipeline Progress** and smoothly scroll it into view (`scrollIntoView({ behavior: "smooth", block: "nearest" })`).
  3. This guarantees zero confusion about whether the old visual is stale or the new prompt is actively generating.

### 4. Smooth Reveal on Completion
- When the backend response arrives, smoothly transition the completed visual/content into the exact same container footprint with zero jarring scroll jumps.

## Reference Implementation
- `features/writer-workspace/ai-images/WriterAiImageModal.tsx` (`VisualGenerationShimmerStage` + immediate `setPreviewRecord(null)` on regeneration).
