'use client';

import React, { useEffect, useRef } from 'react';
import { PixelCloud } from '@/components/stage/PixelDecorations';

const CHAR_CONFIGS = [
  {
    id: 0,
    label: 'Remaja Putra 1',
    gender: 'boy' as const,
    topColor: '#FFFFFF',
    collarColor: '#38BDF8',
    peciColor: '#0B0D17',
    skin: '#FDE68A',
    delayMs: 0,
  },
  {
    id: 1,
    label: 'Remaja Putra 2',
    gender: 'boy' as const,
    topColor: '#BAE6FD',
    collarColor: '#0369A1',
    peciColor: '#FFFFFF',
    skin: '#FCD34D',
    delayMs: 200,
  },
  {
    id: 2,
    label: 'Remaja Putri 1',
    gender: 'girl' as const,
    topColor: '#C084FC',
    hijabColor: '#E9D5FF',
    skin: '#FDE68A',
    delayMs: 400,
  },
  {
    id: 3,
    label: 'Remaja Putri 2',
    gender: 'girl' as const,
    topColor: '#FF4D6D',
    hijabColor: '#FECDD3',
    skin: '#FDE68A',
    delayMs: 600,
  },
  {
    id: 4,
    label: 'Remaja Putri 3',
    gender: 'girl' as const,
    topColor: '#34D399',
    hijabColor: '#FEF08A',
    skin: '#FCD34D',
    delayMs: 800,
  },
];

interface PointerTrackerProps {
  onPointerMove: (x: number, y: number) => void;
}

export function useGlobalPointerRaf(
  callback: (clientX: number, clientY: number) => void
) {
  const cbRef = useRef(callback);
  useEffect(() => {
    cbRef.current = callback;
  }, [callback]);

  useEffect(() => {
    let rafId: number | null = null;
    let latestX = window.innerWidth / 2;
    let latestY = window.innerHeight / 2;

    const handleMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        cbRef.current(latestX, latestY);
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);
}

export function InteractiveRocket({ size = 96 }: { size?: number }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useGlobalPointerRaf((cx, cy) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = Math.max(-1, Math.min(1, (cx - centerX) / 420));
    const dy = Math.max(-1, Math.min(1, (cy - centerY) / 420));

    const rotateDeg = dx * 9;
    const tx = dx * 7;
    const ty = dy * 5;
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rotateDeg.toFixed(1)}deg)`;
  });

  return (
    <div
      ref={wrapRef}
      className="relative z-10 transition-transform duration-150 ease-out will-change-transform"
    >
      <div className="inline-flex flex-col items-center animate-rocket-float select-none">
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          shapeRendering="crispEdges"
          aria-label="Roket Piksel"
        >
          <path
            d="M12 38H22V48H10V42L12 38Z"
            fill="#FF4D6D"
            stroke="#0B0D17"
            strokeWidth="3"
          />
          <path
            d="M42 38H52L54 42V48H42V38Z"
            fill="#FF4D6D"
            stroke="#0B0D17"
            strokeWidth="3"
          />
          <path
            d="M22 18L32 5L42 18V46H22V18Z"
            fill="#FFFFFF"
            stroke="#0B0D17"
            strokeWidth="3"
          />
          <path
            d="M23 18L32 6L41 18H23Z"
            fill="#FF4D6D"
            stroke="#0B0D17"
            strokeWidth="3"
          />
          <rect
            x="27"
            y="23"
            width="10"
            height="10"
            fill="#38BDF8"
            stroke="#0B0D17"
            strokeWidth="3"
          />
          <rect x="29" y="25" width="3" height="3" fill="#FFFFFF" />
          <rect
            x="26"
            y="46"
            width="12"
            height="5"
            fill="#64748B"
            stroke="#0B0D17"
            strokeWidth="2.5"
          />
        </svg>

        <svg
          width={Math.round(size * 0.46)}
          height={Math.round(size * 0.36)}
          viewBox="0 0 32 24"
          fill="none"
          shapeRendering="crispEdges"
          className="-mt-3 animate-flame-flicker origin-top"
        >
          <path
            d="M6 2H26L22 14L16 22L10 14L6 2Z"
            fill="#F97316"
            stroke="#0B0D17"
            strokeWidth="2.5"
          />
          <path d="M11 2H21L18 11L16 16L14 11L11 2Z" fill="#FACC15" />
        </svg>
      </div>
    </div>
  );
}

export function InteractiveCharacter({
  index,
  size = 92,
  showCloud = true,
}: {
  index: number;
  size?: number;
  showCloud?: boolean;
}) {
  const safeIndex = ((index % 5) + 5) % 5;
  const cfg = CHAR_CONFIGS[safeIndex];

  const containerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const leftPupilRef = useRef<SVGRectElement | null>(null);
  const rightPupilRef = useRef<SVGRectElement | null>(null);

  useGlobalPointerRaf((cx, cy) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.35;

    const rawDx = cx - centerX;
    const rawDy = cy - centerY;
    const angle = Math.atan2(rawDy, rawDx);
    const dist = Math.hypot(rawDx, rawDy);
    const intensity = Math.min(1, dist / 180);

    // Pupil melirik (±2.5px max di dalam bola mata putih)
    const pupilX = Math.cos(angle) * 2.4 * intensity;
    const pupilY = Math.sin(angle) * 2.2 * intensity;

    if (leftPupilRef.current) {
      leftPupilRef.current.setAttribute(
        'transform',
        `translate(${pupilX.toFixed(2)}, ${pupilY.toFixed(2)})`
      );
    }
    if (rightPupilRef.current) {
      rightPupilRef.current.setAttribute(
        'transform',
        `translate(${pupilX.toFixed(2)}, ${pupilY.toFixed(2)})`
      );
    }

    // Parallax tubuh halus (4-7px & rotasi ±4deg)
    if (bodyRef.current) {
      const normX = Math.max(-1, Math.min(1, rawDx / 500));
      const normY = Math.max(-1, Math.min(1, rawDy / 500));
      const tx = normX * 6;
      const ty = normY * 4;
      const rot = normX * 4;
      bodyRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
    }
  });

  return (
    <div
      ref={containerRef}
      className="relative z-10 inline-flex flex-col items-center select-none"
    >
      <div
        className="animate-pixel-bob flex flex-col items-center"
        style={{ animationDelay: `${cfg.delayMs}ms` }}
      >
        <div
          ref={bodyRef}
          className="transition-transform duration-150 ease-out will-change-transform"
        >
          {cfg.gender === 'boy' ? (
            <svg
              width={size}
              height={size}
              viewBox="0 0 64 64"
              fill="none"
              shapeRendering="crispEdges"
              aria-label={cfg.label}
            >
              {/* Peci */}
              <rect
                x="18"
                y="6"
                width="28"
                height="10"
                fill={cfg.peciColor}
                stroke="#0B0D17"
                strokeWidth="3"
              />
              {/* Kepala */}
              <rect
                x="18"
                y="16"
                width="28"
                height="20"
                fill={cfg.skin}
                stroke="#0B0D17"
                strokeWidth="3"
              />
              {/* Bola mata putih */}
              <rect x="22" y="21" width="7" height="7" fill="#FFFFFF" />
              <rect x="35" y="21" width="7" height="7" fill="#FFFFFF" />
              {/* Pupil melirik */}
              <rect
                ref={leftPupilRef}
                x="24"
                y="23"
                width="3.5"
                height="4"
                fill="#0B0D17"
              />
              <rect
                ref={rightPupilRef}
                x="37"
                y="23"
                width="3.5"
                height="4"
                fill="#0B0D17"
              />
              {/* Senyum */}
              <rect x="27" y="31" width="10" height="2.5" fill="#0B0D17" />
              {/* Tangan melambai */}
              <rect
                x="6"
                y="24"
                width="8"
                height="16"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              <rect
                x="6"
                y="18"
                width="8"
                height="7"
                fill={cfg.skin}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              <rect
                x="50"
                y="36"
                width="8"
                height="14"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              {/* Baju Koko */}
              <rect
                x="14"
                y="36"
                width="36"
                height="22"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="3"
              />
              <rect x="29" y="36" width="6" height="14" fill={cfg.collarColor} />
              <rect x="31" y="40" width="2" height="2" fill="#0B0D17" />
              <rect x="31" y="45" width="2" height="2" fill="#0B0D17" />
            </svg>
          ) : (
            <svg
              width={size}
              height={size}
              viewBox="0 0 64 64"
              fill="none"
              shapeRendering="crispEdges"
              aria-label={cfg.label}
            >
              {/* Hijab santun */}
              <path
                d="M14 14C14 8 20 6 32 6C44 6 50 8 50 14V40H14V14Z"
                fill={cfg.hijabColor}
                stroke="#0B0D17"
                strokeWidth="3"
              />
              {/* Wajah */}
              <rect
                x="20"
                y="16"
                width="24"
                height="18"
                fill={cfg.skin}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              {/* Bola mata putih */}
              <rect x="23" y="21" width="6" height="6" fill="#FFFFFF" />
              <rect x="35" y="21" width="6" height="6" fill="#FFFFFF" />
              {/* Pupil melirik */}
              <rect
                ref={leftPupilRef}
                x="24.5"
                y="22.5"
                width="3"
                height="3.5"
                fill="#0B0D17"
              />
              <rect
                ref={rightPupilRef}
                x="36.5"
                y="22.5"
                width="3"
                height="3.5"
                fill="#0B0D17"
              />
              {/* Senyum */}
              <rect x="28" y="30" width="8" height="2" fill="#0B0D17" />
              {/* Tangan pose menyemangati */}
              <rect
                x="50"
                y="24"
                width="8"
                height="16"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              <rect
                x="50"
                y="18"
                width="8"
                height="7"
                fill={cfg.skin}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              <rect
                x="6"
                y="36"
                width="8"
                height="14"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
              {/* Tunik sopan */}
              <rect
                x="14"
                y="36"
                width="36"
                height="22"
                fill={cfg.topColor}
                stroke="#0B0D17"
                strokeWidth="3"
              />
              <path
                d="M18 34H46L42 46H22L18 34Z"
                fill={cfg.hijabColor}
                stroke="#0B0D17"
                strokeWidth="2.5"
              />
            </svg>
          )}
        </div>

        {showCloud && (
          <div className="-mt-2">
            <PixelCloud width={Math.round(size * 0.95)} />
          </div>
        )}
      </div>
    </div>
  );
}
