import { generateCloudflareWorkersImage, type AllowedCloudflareFreeImageModelKey } from "./cloudflare-image.server";
import { isCompositionArtwork } from "./composition-svg";

export async function generateCompositionArtwork(prompt: string, preferredModel: AllowedCloudflareFreeImageModelKey | undefined, signal: AbortSignal) {
  const { imageDataUrl } = await generateCloudflareWorkersImage({
    prompt: `${prompt}. Decorative raster artwork only. No letters, words, numbers, logos or charts.`,
    preferredModel,
    width: 832,
    height: 512,
    signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
  });
  if (!isCompositionArtwork(imageDataUrl)) throw new Error("Unsupported artwork.");
  return imageDataUrl;
}
