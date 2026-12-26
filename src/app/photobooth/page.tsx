'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CameraStudio } from '@/components/photobooth/CameraStudio';
import { FrameStudio } from '@/components/photobooth/FrameStudio';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export default function PhotoboothPage() {
  const [step, setStep] = useState<'camera' | 'frame'>('camera');
  const [photos, setPhotos] = useState<Array<CapturedPhoto | null>>(() =>
    Array(7).fill(null)
  );

  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  // Bersihkan seluruh ObjectURL hanya saat meninggalkan /photobooth
  useEffect(() => {
    return () => {
      for (const p of photosRef.current) {
        if (p?.blobUrl) URL.revokeObjectURL(p.blobUrl);
      }
    };
  }, []);

  if (step === 'frame') {
    const validPhotos = photos.filter((p): p is CapturedPhoto => p !== null);
    return (
      <FrameStudio
        photos={validPhotos}
        onBackToCamera={() => setStep('camera')}
      />
    );
  }

  return (
    <CameraStudio
      photos={photos}
      setPhotos={setPhotos}
      onContinueToFrame={() => setStep('frame')}
    />
  );
}
