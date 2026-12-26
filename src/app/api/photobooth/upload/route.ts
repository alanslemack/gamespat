import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabaseAdminClient,
  PHOTOBOOTH_BUCKET,
} from '@/lib/photobooth/supabaseAdmin';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png']);

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Penyimpanan arsip belum dikonfigurasi (ENV Supabase belum lengkap).',
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const rawTemplateId = formData.get('templateId');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: 'Field file wajib diisi.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { ok: false, error: 'Format file harus JPEG atau PNG.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Ukuran file maksimal 5 MB.' },
        { status: 400 }
      );
    }

    const templateId =
      typeof rawTemplateId === 'string' && rawTemplateId.trim()
        ? rawTemplateId.trim().replace(/[^a-zA-Z0-9_-]/g, '')
        : 'frame';

    const now = new Date();
    const dateFolder = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const ext = file.type === 'image/png' ? 'png' : 'jpg';
    const path = `frames/${dateFolder}/${now.getTime()}-${templateId}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error } = await supabase.storage
      .from(PHOTOBOOTH_BUCKET)
      .upload(path, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      return NextResponse.json(
        { ok: false, error: `Gagal mengunggah arsip: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, path });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
