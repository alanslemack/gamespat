'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckSquare,
  Download,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Square,
  Trash2,
  X,
  ArrowLeft,
} from 'lucide-react';

interface ArchiveItem {
  path: string;
  name: string;
  createdAt: string | null;
  size: number | null;
  signedUrl: string | null;
}

const ARSIP_PIN_STORAGE_KEY = 'photobooth_arsip_pin';

function parseTemplateLabel(filename: string): string {
  const m = filename.match(/design-\d+/i);
  if (!m) return 'Frame';
  const id = m[0].toLowerCase();
  const map: Record<string, string> = {
    'design-01': 'Hello 2027',
    'design-02': 'Boarding Pass',
    'design-03': 'Street Zine',
    'design-04': 'Rise & Up',
    'design-05': 'Retro Warp',
  };
  return map[id] || id.toUpperCase();
}

function formatWibTime(isoOrName: string | null, fallbackName: string): string {
  let date: Date | null = null;
  if (isoOrName) {
    const d = new Date(isoOrName);
    if (!Number.isNaN(d.getTime())) date = d;
  }
  if (!date) {
    const tsMatch = fallbackName.match(/^(\d{13})-/);
    if (tsMatch) {
      date = new Date(Number(tsMatch[1]));
    }
  }
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export default function PhotoboothArchivePage() {
  const [pinInput, setPinInput] = useState('');
  const [verifiedPin, setVerifiedPin] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [selectMode, setSelectMode] = useState(false);
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [lightboxItem, setLightboxItem] = useState<ArchiveItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchArchive = useCallback(async (pin: string) => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch('/api/photobooth/archive', {
        headers: { 'x-host-pin': pin },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        items?: ArchiveItem[];
        error?: string;
      };

      if (res.status === 401) {
        window.sessionStorage.removeItem(ARSIP_PIN_STORAGE_KEY);
        setVerifiedPin(null);
        setAuthError('PIN Operator salah atau sesi berakhir.');
        return false;
      }

      if (!res.ok || !data.ok) {
        setApiError(data.error || 'Gagal memuat arsip.');
        setVerifiedPin(pin);
        return true;
      }

      setItems(data.items ?? []);
      setVerifiedPin(pin);
      window.sessionStorage.setItem(ARSIP_PIN_STORAGE_KEY, pin);
      return true;
    } catch {
      setApiError('Gagal terhubung ke server arsip.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = window.sessionStorage.getItem(ARSIP_PIN_STORAGE_KEY);
    if (saved) {
      void fetchArchive(saved);
    }
  }, [fetchArchive]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleaned = pinInput.trim();
    if (!cleaned) {
      setAuthError('Masukkan PIN Operator.');
      return;
    }
    await fetchArchive(cleaned);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(ARSIP_PIN_STORAGE_KEY);
    setVerifiedPin(null);
    setItems([]);
    setSelectedPaths([]);
    setSelectMode(false);
    setPinInput('');
  };

  const handleDeletePaths = async (paths: string[]) => {
    if (!verifiedPin || paths.length === 0) return;
    const confirmed = window.confirm(
      `Hapus ${paths.length} foto arsip secara permanen?`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const res = await fetch('/api/photobooth/archive', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-host-pin': verifiedPin,
        },
        body: JSON.stringify({ paths }),
      });

      if (res.ok) {
        setItems((prev) => prev.filter((item) => !paths.includes(item.path)));
        setSelectedPaths((prev) => prev.filter((p) => !paths.includes(p)));
        if (lightboxItem && paths.includes(lightboxItem.path)) {
          setLightboxItem(null);
        }
      }
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelect = (path: string) => {
    setSelectedPaths((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    );
  };

  // --- Layar Kunci PIN Operator ---
  if (!verifiedPin) {
    return (
      <main className="min-h-[100dvh] bg-[#0F172A] text-white font-host flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white text-[#0B0D17] arcade-border-4 arcade-shadow-lg rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-[#FFD166] arcade-border rounded-xl flex items-center justify-center mb-3">
              <Lock className="w-7 h-7 text-[#0B0D17]" strokeWidth={2.5} />
            </div>
            <p className="font-arcade text-[10px] text-[#3140A3] mb-1">
              BY GENMATEK STUDIO X ALAMSLEBEWW
            </p>
            <h1 className="font-arcade text-sm sm:text-base leading-relaxed">
              ARSIP PHOTOBOOTH • GENERUSTASIK
            </h1>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-slate-600 mb-1.5">
                <KeyRound className="w-4 h-4 text-[#3140A3]" />
                PIN Rahasia Operator
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setAuthError(null);
                }}
                placeholder="Masukkan PIN Operator..."
                className="w-full min-h-[52px] px-4 bg-slate-50 arcade-border rounded-lg font-mono-soal font-bold text-lg tracking-widest text-center focus:outline-none focus:ring-4 focus:ring-[#38BDF8]"
                autoFocus
              />
            </div>

            {authError && (
              <p className="text-xs font-extrabold text-red-600 text-center bg-red-50 border-2 border-red-300 rounded py-2 px-3">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[52px] bg-[#FFD166] text-[#0B0D17] font-arcade text-xs arcade-border arcade-shadow rounded-xl cursor-pointer disabled:opacity-50"
            >
              {loading ? 'MEMERIKSA...' : 'BUKA ARSIP PANITIA'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-200 text-center">
            <Link
              href="/photobooth"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Photobooth
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // --- Dashboard Galeri Arsip ---
  return (
    <main className="min-h-screen bg-[#0F172A] text-white font-host pb-10">
      <header className="sticky top-0 z-30 bg-[#0F172A]/95 backdrop-blur border-b-4 border-[#0B0D17] px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-arcade text-xs sm:text-sm text-[#FFD166]">
              ARSIP PHOTOBOOTH • GENERUSTASIK
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Total tersimpan: <strong>{items.length}</strong> hasil frame final
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchArchive(verifiedPin)}
              disabled={loading}
              className="min-h-[42px] px-3 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-xs arcade-border rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedPaths([]);
              }}
              className={`min-h-[42px] px-3 font-extrabold text-xs arcade-border rounded-lg flex items-center gap-1.5 cursor-pointer ${
                selectMode
                  ? 'bg-[#FFD166] text-[#0B0D17]'
                  : 'bg-slate-800 text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              {selectMode ? 'Batal Pilih' : 'Pilih Beberapa'}
            </button>

            {selectMode && selectedPaths.length > 0 && (
              <button
                type="button"
                onClick={() => void handleDeletePaths(selectedPaths)}
                disabled={deleting}
                className="min-h-[42px] px-3 bg-red-600 text-white font-extrabold text-xs arcade-border rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus ({selectedPaths.length})
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[42px] px-3 bg-slate-700 text-white font-extrabold text-xs arcade-border rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Kunci
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 pt-6">
        {apiError ? (
          <div className="p-6 bg-amber-100 text-[#0B0D17] arcade-border rounded-xl text-center space-y-2">
            <p className="font-extrabold text-sm">{apiError}</p>
            <p className="text-xs font-semibold text-slate-700">
              Pastikan <code>SUPABASE_SERVICE_ROLE_KEY</code> dan bucket privat{' '}
              <code>photobooth-arsip</code> sudah disiapkan di Supabase.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 bg-slate-800/80 border-2 border-dashed border-slate-600 rounded-2xl text-center text-sm font-semibold text-slate-300">
            {loading
              ? 'Memuat daftar arsip foto...'
              : 'Belum ada foto tersimpan di arsip photobooth.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {items.map((item) => {
              const isSelected = selectedPaths.includes(item.path);
              const sizeKb = item.size ? Math.round(item.size / 1024) : null;

              return (
                <div
                  key={item.path}
                  className={`bg-white text-[#0B0D17] arcade-border arcade-shadow rounded-xl overflow-hidden flex flex-col ${
                    isSelected ? 'ring-4 ring-[#FACC15]' : ''
                  }`}
                >
                  <div className="relative aspect-[9/16] bg-slate-900">
                    {item.signedUrl && (
                      <img
                        src={item.signedUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {selectMode && (
                      <button
                        type="button"
                        onClick={() => toggleSelect(item.path)}
                        className="absolute top-2 left-2 p-1.5 bg-white arcade-border rounded-lg cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="p-2.5 space-y-2">
                    <div>
                      <div className="font-extrabold text-xs truncate">
                        {parseTemplateLabel(item.name)}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        {formatWibTime(item.createdAt, item.name)} WIB
                        {sizeKb ? ` • ${sizeKb} KB` : ''}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        title="Lihat Penuh"
                        className="min-h-[36px] bg-sky-100 text-sky-900 border border-[#0B0D17] rounded flex items-center justify-center cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {item.signedUrl && (
                        <a
                          href={item.signedUrl}
                          download={item.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Unduh"
                          className="min-h-[36px] bg-emerald-100 text-emerald-900 border border-[#0B0D17] rounded flex items-center justify-center"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleDeletePaths([item.path])}
                        disabled={deleting}
                        title="Hapus"
                        className="min-h-[36px] bg-red-100 text-red-700 border border-[#0B0D17] rounded flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Lihat Penuh */}
      {lightboxItem?.signedUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 gap-3">
          <div className="w-full max-w-md flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 truncate">
              {parseTemplateLabel(lightboxItem.name)} •{' '}
              {formatWibTime(lightboxItem.createdAt, lightboxItem.name)} WIB
            </span>
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="w-9 h-9 bg-white text-[#0B0D17] rounded-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <img
            src={lightboxItem.signedUrl}
            alt={lightboxItem.name}
            className="max-h-[82dvh] w-auto aspect-[9/16] object-contain rounded-xl border-2 border-white/30"
          />
        </div>
      )}
    </main>
  );
}
