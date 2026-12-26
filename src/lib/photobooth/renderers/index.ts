import {
  BASE_H,
  BASE_W,
  loadImageFromUrl,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { renderDesign01Filmstrip } from '@/lib/photobooth/renderers/renderDesign01Filmstrip';
import {
  renderDesign02BoardingPass,
  type BoardingPassVariant,
} from '@/lib/photobooth/renderers/renderDesign02BoardingPass';
import { renderDesign03StreetZine } from '@/lib/photobooth/renderers/renderDesign03StreetZine';
import { renderDesign04Scrapbook } from '@/lib/photobooth/renderers/renderDesign04Scrapbook';
import {
  renderDesign05RetroWarp,
  type RetroWarpColor,
} from '@/lib/photobooth/renderers/renderDesign05RetroWarp';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export type TemplateId =
  | 'design-01'
  | 'design-02'
  | 'design-03'
  | 'design-04'
  | 'design-05';

export interface PhotoboothTemplateMeta {
  id: TemplateId;
  name: string;
  subtitle: string;
  poseCount: number;
  accentColor: string;
}

export const PHOTOBOOTH_TEMPLATES: PhotoboothTemplateMeta[] = [
  {
    id: 'design-01',
    name: 'Hello 2027',
    subtitle: 'Filmstrip × Social Feed',
    poseCount: 4,
    accentColor: '#F5C451',
  },
  {
    id: 'design-02',
    name: 'Boarding Pass',
    subtitle: 'Sukses Dunia-Akhirat',
    poseCount: 4,
    accentColor: '#34D399',
  },
  {
    id: 'design-03',
    name: 'Street Zine',
    subtitle: 'Wake Up Again! • Doodle',
    poseCount: 3,
    accentColor: '#FF781F',
  },
  {
    id: 'design-04',
    name: 'Rise & Up',
    subtitle: 'Dark Y2K Scrapbook',
    poseCount: 6,
    accentColor: '#C084FC',
  },
  {
    id: 'design-05',
    name: 'Retro Warp',
    subtitle: 'Twin Strip + Fisheye',
    poseCount: 3,
    accentColor: '#EF4444',
  },
];

export interface RenderTemplateOptions {
  templateId: TemplateId;
  photos: CapturedPhoto[];
  scale: number; // 0.5 untuk preview 540x960; 2 untuk export HD 2160x3840
  boardingVariant?: BoardingPassVariant;
  retroColor?: RetroWarpColor;
  retroFisheye?: boolean;
}

export async function renderTemplateToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderTemplateOptions
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const targetW = Math.round(BASE_W * options.scale);
  const targetH = Math.round(BASE_H * options.scale);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const images = await Promise.all(
    options.photos.map((p) => loadImageFromUrl(p.blobUrl))
  );

  ctx.save();
  ctx.setTransform(options.scale, 0, 0, options.scale, 0, 0);

  switch (options.templateId) {
    case 'design-01':
      await renderDesign01Filmstrip(ctx, images);
      break;
    case 'design-02':
      await renderDesign02BoardingPass(
        ctx,
        images,
        options.boardingVariant ?? 'grid-2x2'
      );
      break;
    case 'design-03':
      await renderDesign03StreetZine(ctx, images);
      break;
    case 'design-04':
      await renderDesign04Scrapbook(ctx, images);
      break;
    case 'design-05':
      await renderDesign05RetroWarp(
        ctx,
        images,
        options.photos,
        options.retroColor ?? 'maroon',
        options.retroFisheye ?? true
      );
      break;
  }

  ctx.restore();
}
