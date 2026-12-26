import { loadImageFromUrl } from '@/lib/photobooth/renderers/canvasHelpers';

const assetCache = new Map<string, Promise<HTMLImageElement>>();

export function loadStitchSvg(
  templateId: 'design-06' | 'design-07' | 'design-08' | 'design-09' | 'design-10' | 'design-11',
  fileName: string
): Promise<HTMLImageElement> {
  const path = `/images/photobooth/stitch/${templateId}/${fileName}`;
  const cached = assetCache.get(path);
  if (cached) return cached;

  const promise = loadImageFromUrl(path);
  assetCache.set(path, promise);
  return promise;
}

export async function loadStitchSet<T extends Record<string, string>>(
  templateId: 'design-06' | 'design-07' | 'design-08' | 'design-09' | 'design-10' | 'design-11',
  map: T
): Promise<{ [K in keyof T]: HTMLImageElement }> {
  const entries = Object.entries(map) as Array<[keyof T, string]>;
  const loaded = await Promise.all(
    entries.map(async ([key, file]) => [key, await loadStitchSvg(templateId, file)] as const)
  );
  return Object.fromEntries(loaded) as { [K in keyof T]: HTMLImageElement };
}
