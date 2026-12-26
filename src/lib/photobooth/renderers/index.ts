import {
  BASE_H,
  BASE_W,
  loadImageFromUrl,
  type SlotPhotoTransform,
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
import { renderDesign06HalftonePop } from '@/lib/photobooth/renderers/renderDesign06HalftonePop';
import { renderDesign07CinemaTicket } from '@/lib/photobooth/renderers/renderDesign07CinemaTicket';
import { renderDesign08CoquettePastel } from '@/lib/photobooth/renderers/renderDesign08CoquettePastel';
import {
  renderDesign09ComicHalal,
  type HalalVariant,
} from '@/lib/photobooth/renderers/renderDesign09ComicHalal';
import { renderDesign10RaceHalal } from '@/lib/photobooth/renderers/renderDesign10RaceHalal';
import { renderDesign11GrungeSah } from '@/lib/photobooth/renderers/renderDesign11GrungeSah';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export type TemplateId =
  | 'design-01'
  | 'design-02'
  | 'design-03'
  | 'design-04'
  | 'design-05'
  | 'design-06'
  | 'design-07'
  | 'design-08'
  | 'design-09'
  | 'design-10'
  | 'design-11';

export type TemplateCategory = 'umum' | 'halal';

export interface PhotoboothTemplateMeta {
  id: TemplateId;
  name: string;
  subtitle: string;
  category: TemplateCategory;
  poseCount: number;
  accentColor: string;
}

export const PHOTOBOOTH_TEMPLATES: PhotoboothTemplateMeta[] = [
  {
    id: 'design-01',
    name: 'Hello 2027',
    subtitle: 'Filmstrip × Social Feed',
    category: 'umum',
    poseCount: 4,
    accentColor: '#F5C451',
  },
  {
    id: 'design-02',
    name: 'Boarding Pass',
    subtitle: 'Sukses Dunia-Akhirat',
    category: 'umum',
    poseCount: 4,
    accentColor: '#34D399',
  },
  {
    id: 'design-03',
    name: 'Street Zine',
    subtitle: 'Wake Up Again! • Doodle',
    category: 'umum',
    poseCount: 3,
    accentColor: '#FF781F',
  },
  {
    id: 'design-04',
    name: 'Rise & Up',
    subtitle: 'Dark Y2K Scrapbook',
    category: 'umum',
    poseCount: 6,
    accentColor: '#C084FC',
  },
  {
    id: 'design-05',
    name: 'Retro Warp',
    subtitle: 'Twin Strip + Fisheye',
    category: 'umum',
    poseCount: 3,
    accentColor: '#EF4444',
  },
  {
    id: 'design-06',
    name: 'Halftone Pop',
    subtitle: 'Kaligrafi Arab & Chibi',
    category: 'umum',
    poseCount: 3,
    accentColor: '#F6D24A',
  },
  {
    id: 'design-07',
    name: 'Cinema Ticket',
    subtitle: 'Pengajian Akhir 2026',
    category: 'umum',
    poseCount: 4,
    accentColor: '#FB7185',
  },
  {
    id: 'design-08',
    name: 'Coquette Pastel',
    subtitle: 'Hello 2027 • Scalloped',
    category: 'umum',
    poseCount: 3,
    accentColor: '#F472B6',
  },
  {
    id: 'design-09',
    name: 'Comic Halal',
    subtitle: 'Mission 2027 • 1 Pose',
    category: 'halal',
    poseCount: 1,
    accentColor: '#FACC15',
  },
  {
    id: 'design-10',
    name: 'Race to Halal',
    subtitle: "Balap '27 • Surat Lamaran",
    category: 'halal',
    poseCount: 3,
    accentColor: '#38BDF8',
  },
  {
    id: 'design-11',
    name: 'Grunge Sah!',
    subtitle: 'From Single to Sah!',
    category: 'halal',
    poseCount: 3,
    accentColor: '#DC2626',
  },
];

export interface RenderTemplateOptions {
  templateId: TemplateId;
  photos: CapturedPhoto[];
  scale: number;
  boardingVariant?: BoardingPassVariant;
  retroColor?: RetroWarpColor;
  retroFisheye?: boolean;
  halalVariant?: HalalVariant;
  slotTransforms?: Record<number, SlotPhotoTransform>;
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
      await renderDesign01Filmstrip(ctx, images, options.slotTransforms);
      break;
    case 'design-02':
      await renderDesign02BoardingPass(
        ctx,
        images,
        options.boardingVariant ?? 'grid-2x2',
        options.slotTransforms
      );
      break;
    case 'design-03':
      await renderDesign03StreetZine(ctx, images, options.slotTransforms);
      break;
    case 'design-04':
      await renderDesign04Scrapbook(ctx, images, options.slotTransforms);
      break;
    case 'design-05':
      await renderDesign05RetroWarp(
        ctx,
        images,
        options.photos,
        options.retroColor ?? 'maroon',
        options.retroFisheye ?? true,
        options.slotTransforms
      );
      break;
    case 'design-06':
      await renderDesign06HalftonePop(ctx, images, options.slotTransforms);
      break;
    case 'design-07':
      await renderDesign07CinemaTicket(ctx, images, options.slotTransforms);
      break;
    case 'design-08':
      await renderDesign08CoquettePastel(ctx, images, options.slotTransforms);
      break;
    case 'design-09':
      await renderDesign09ComicHalal(
        ctx,
        images,
        options.halalVariant ?? 'nikah',
        options.slotTransforms
      );
      break;
    case 'design-10':
      await renderDesign10RaceHalal(
        ctx,
        images,
        options.halalVariant ?? 'nikah',
        options.slotTransforms
      );
      break;
    case 'design-11':
      await renderDesign11GrungeSah(
        ctx,
        images,
        options.halalVariant ?? 'nikah',
        options.slotTransforms
      );
      break;
  }

  ctx.restore();
}
