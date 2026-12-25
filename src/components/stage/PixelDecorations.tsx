'use client';

import React, { useState } from 'react';

const CHARACTER_CONFIGS = [
  {
    id: 0,
    label: 'Remaja Putra 1',
    gender: 'boy' as const,
    topColor: '#38BDF8',
    accentColor: '#0369A1',
    hatOrHijab: '#0B0D17',
    skin: '#FDE68A',
  },
  {
    id: 1,
    label: 'Remaja Putra 2',
    gender: 'boy' as const,
    topColor: '#34D399',
    accentColor: '#047857',
    hatOrHijab: '#FFFFFF',
    skin: '#FCD34D',
  },
  {
    id: 2,
    label: 'Remaja Putri 1',
    gender: 'girl' as const,
    topColor: '#FF4D6D',
    accentColor: '#9F1239',
    hatOrHijab: '#FECDD3',
    skin: '#FDE68A',
  },
  {
    id: 3,
    label: 'Remaja Putri 2',
    gender: 'girl' as const,
    topColor: '#FFD166',
    accentColor: '#B45309',
    hatOrHijab: '#FEF08A',
    skin: '#FDE68A',
  },
  {
    id: 4,
    label: 'Remaja Putri 3',
    gender: 'girl' as const,
    topColor: '#A855F7',
    accentColor: '#6B21A8',
    hatOrHijab: '#E9D5FF',
    skin: '#FCD34D',
  },
];

const STAR_POSITIONS = [
  { top: '8%', left: '6%', size: 12, delay: '0ms' },
  { top: '14%', left: '22%', size: 8, delay: '400ms' },
  { top: '10%', left: '78%', size: 10, delay: '700ms' },
  { top: '18%', left: '91%', size: 14, delay: '200ms' },
  { top: '42%', left: '4%', size: 10, delay: '900ms' },
  { top: '48%', left: '94%', size: 10, delay: '300ms' },
  { top: '76%', left: '12%', size: 12, delay: '500ms' },
  { top: '82%', left: '86%', size: 12, delay: '100ms' },
];

export function SpaceBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Radial glow tengah */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(74, 91, 209, 0.35) 0%, rgba(37, 49, 133, 0) 68%)',
        }}
      />

      {/* Bintang piksel berkedip */}
      {STAR_POSITIONS.map((star, idx) => (
        <div
          key={idx}
          className="absolute animate-pixel-twinkle"
          style={{
            top: star.top,
            left: star.left,
            animationDelay: star.delay,
          }}
        >
          <svg
            width={star.size * 2}
            height={star.size * 2}
            viewBox="0 0 16 16"
            fill="none"
          >
            <rect x="6" y="0" width="4" height="16" fill="#FEF08A" />
            <rect x="0" y="6" width="16" height="4" fill="#FEF08A" />
            <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
          </svg>
        </div>
      ))}

      {/* Awan piksel melayang */}
      <div className="absolute top-[22%] left-[4%] opacity-30 animate-cloud-drift">
        <PixelCloud width={110} />
      </div>
      <div
        className="absolute top-[26%] right-[5%] opacity-30 animate-cloud-drift"
        style={{ animationDelay: '1.5s' }}
      >
        <PixelCloud width={130} />
      </div>
    </div>
  );
}

export function PixelCloud({ width = 96 }: { width?: number }) {
  const height = Math.round(width * 0.45);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 24H52V20H58V12H50V6H40V2H24V6H14V12H6V20H12V24Z"
        fill="#FFFFFF"
        stroke="#0B0D17"
        strokeWidth="3"
      />
    </svg>
  );
}

export function PixelRocket({ size = 110 }: { size?: number }) {
  return (
    <div className="relative inline-flex flex-col items-center animate-rocket-hover select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Roket Piksel"
      >
        {/* Sirip kiri & kanan */}
        <path
          d="M14 38H22V48H12V42L14 38Z"
          fill="#FF4D6D"
          stroke="#0B0D17"
          strokeWidth="3"
        />
        <path
          d="M42 38H50L52 42V48H42V38Z"
          fill="#FF4D6D"
          stroke="#0B0D17"
          strokeWidth="3"
        />
        {/* Badan roket */}
        <path
          d="M22 18L32 6L42 18V46H22V18Z"
          fill="#FFFFFF"
          stroke="#0B0D17"
          strokeWidth="3"
        />
        {/* Moncong merah */}
        <path
          d="M24 18L32 7L40 18H24Z"
          fill="#FF4D6D"
          stroke="#0B0D17"
          strokeWidth="3"
        />
        {/* Jendela kokpit */}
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
        {/* Knalpot */}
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

      {/* Api ekor berkedip */}
      <svg
        width={Math.round(size * 0.45)}
        height={Math.round(size * 0.35)}
        viewBox="0 0 32 24"
        fill="none"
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
  );
}

function CharacterPixelSvg({
  index,
  size,
}: {
  index: number;
  size: number;
}) {
  const cfg = CHARACTER_CONFIGS[index % CHARACTER_CONFIGS.length];

  if (cfg.gender === 'boy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label={cfg.label}
      >
        {/* Peci */}
        <rect
          x="18"
          y="6"
          width="28"
          height="10"
          fill={cfg.hatOrHijab}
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
        {/* Mata & senyum */}
        <rect x="24" y="23" width="4" height="5" fill="#0B0D17" />
        <rect x="36" y="23" width="4" height="5" fill="#0B0D17" />
        <rect x="28" y="31" width="8" height="2.5" fill="#0B0D17" />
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
        {/* Kerah & kancing */}
        <rect x="29" y="36" width="6" height="14" fill="#FFFFFF" />
        <rect x="31" y="40" width="2" height="2" fill="#0B0D17" />
        <rect x="31" y="45" width="2" height="2" fill="#0B0D17" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label={cfg.label}
    >
      {/* Hijab luar */}
      <path
        d="M14 14C14 8 20 6 32 6C44 6 50 8 50 14V40H14V14Z"
        fill={cfg.hatOrHijab}
        stroke="#0B0D17"
        strokeWidth="3"
      />
      {/* Wajah */}
      <rect
        x="20"
        y="16"
        width="24"
        height="18"
        rx="4"
        fill={cfg.skin}
        stroke="#0B0D17"
        strokeWidth="2.5"
      />
      {/* Mata & senyum */}
      <rect x="25" y="22" width="3.5" height="4.5" fill="#0B0D17" />
      <rect x="35.5" y="22" width="3.5" height="4.5" fill="#0B0D17" />
      <rect x="29" y="29" width="6" height="2" fill="#0B0D17" />
      {/* Tunik santun */}
      <rect
        x="14"
        y="36"
        width="36"
        height="22"
        fill={cfg.topColor}
        stroke="#0B0D17"
        strokeWidth="3"
      />
      {/* Aksen hijab menutupi dada */}
      <path
        d="M18 34H46L42 46H22L18 34Z"
        fill={cfg.hatOrHijab}
        stroke="#0B0D17"
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function PixelCharacter({
  index,
  size = 92,
  delayMs = 0,
  showCloud = true,
}: {
  index: number;
  size?: number;
  delayMs?: number;
  showCloud?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeIndex = ((index % 5) + 5) % 5;
  const imgSrc = `/images/characters/char-${safeIndex + 1}.png`;

  return (
    <div
      className="inline-flex flex-col items-center animate-pixel-bob select-none"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={CHARACTER_CONFIGS[safeIndex].label}
          width={size}
          height={size}
          onError={() => setImgFailed(true)}
          className="object-contain drop-shadow-[3px_3px_0px_#0B0D17]"
        />
      ) : (
        <CharacterPixelSvg index={safeIndex} size={size} />
      )}

      {showCloud && (
        <div className="-mt-2">
          <PixelCloud width={Math.round(size * 0.95)} />
        </div>
      )}
    </div>
  );
}

export function CharacterAvatarMini({
  index,
  size = 38,
}: {
  index: number;
  size?: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeIndex = ((index % 5) + 5) % 5;
  const imgSrc = `/images/characters/char-${safeIndex + 1}.png`;

  if (!imgFailed) {
    return (
      <img
        src={imgSrc}
        alt={CHARACTER_CONFIGS[safeIndex].label}
        width={size}
        height={size}
        onError={() => setImgFailed(true)}
        className="object-contain shrink-0"
      />
    );
  }

  return <CharacterPixelSvg index={safeIndex} size={size} />;
}
