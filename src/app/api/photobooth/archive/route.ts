import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabaseAdminClient,
  PHOTOBOOTH_BUCKET,
} from '@/lib/photobooth/supabaseAdmin';

function isAuthorized(request: NextRequest): boolean {
  const expectedPin = process.env.NEXT_PUBLIC_HOST_PIN || '290127';
  const providedPin = request.headers.get('x-host-pin')?.trim() ?? '';
  return providedPin.length > 0 && providedPin === expectedPin;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized: PIN Operator tidak valid.' },
      { status: 401 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: 'Supabase Storage belum dikonfigurasi.' },
      { status: 503 }
    );
  }

  try {
    const { data: folders, error: listRootErr } = await supabase.storage
      .from(PHOTOBOOTH_BUCKET)
      .list('frames', {
        limit: 100,
        sortBy: { column: 'name', order: 'desc' },
      });

    if (listRootErr) {
      return NextResponse.json(
        { ok: false, error: listRootErr.message },
        { status: 500 }
      );
    }

    const allPaths: Array<{
      path: string;
      name: string;
      createdAt: string | null;
      size: number | null;
    }> = [];

    for (const entry of folders ?? []) {
      if (!entry.name) continue;

      // Jika entry adalah file langsung di frames/
      if (entry.id) {
        allPaths.push({
          path: `frames/${entry.name}`,
          name: entry.name,
          createdAt: entry.created_at ?? null,
          size: (entry.metadata as { size?: number } | null)?.size ?? null,
        });
        continue;
      }

      // Entry adalah subfolder tanggal (frames/YYYY-MM-DD)
      const { data: subFiles } = await supabase.storage
        .from(PHOTOBOOTH_BUCKET)
        .list(`frames/${entry.name}`, {
          limit: 500,
          sortBy: { column: 'name', order: 'desc' },
        });

      for (const file of subFiles ?? []) {
        if (!file.name || !file.id) continue;
        allPaths.push({
          path: `frames/${entry.name}/${file.name}`,
          name: file.name,
          createdAt: file.created_at ?? null,
          size: (file.metadata as { size?: number } | null)?.size ?? null,
        });
      }
    }

    // Urutkan terbaru di atas
    allPaths.sort((a, b) => b.name.localeCompare(a.name));

    const pathsOnly = allPaths.map((item) => item.path);
    const signedMap = new Map<string, string>();

    if (pathsOnly.length > 0) {
      const { data: signedList, error: signErr } = await supabase.storage
        .from(PHOTOBOOTH_BUCKET)
        .createSignedUrls(pathsOnly, 3600);

      if (!signErr && signedList) {
        for (const s of signedList) {
          if (s.path && s.signedUrl) {
            signedMap.set(s.path, s.signedUrl);
          }
        }
      }
    }

    const items = allPaths.map((item) => ({
      ...item,
      signedUrl: signedMap.get(item.path) ?? null,
    }));

    return NextResponse.json({ ok: true, items });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal membaca arsip.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized: PIN Operator tidak valid.' },
      { status: 401 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: 'Supabase Storage belum dikonfigurasi.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { paths?: unknown };
    const paths = Array.isArray(body?.paths)
      ? body.paths.filter(
          (p): p is string => typeof p === 'string' && p.startsWith('frames/')
        )
      : [];

    if (paths.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Daftar path yang dihapus kosong atau tidak valid.' },
        { status: 400 }
      );
    }

    const { error } = await supabase.storage
      .from(PHOTOBOOTH_BUCKET)
      .remove(paths);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, deleted: paths.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghapus arsip.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
