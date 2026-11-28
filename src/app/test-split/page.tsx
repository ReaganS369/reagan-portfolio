/** @format */

'use client';

import { getStorageUrl } from '@/src/lib/storage';

import { useEffect, useState } from 'react';
import Waves from '@/src/components/ui/Waves/Waves';
import { getProfile } from '@/src/features/profile/api/profile';
import type { AvatarProfile } from '@/src/components/home/ScrollAvatar';

export default function TestSplitPage() {
  const [profile, setProfile] = useState<AvatarProfile | null>(null);

  useEffect(() => {
    getProfile()
      .then((data) => {
        if (data) setProfile(data as AvatarProfile);
      })
      .catch((err) => {
        console.warn('Profile fetch fallback to local split images', err);
      });
  }, []);

  const casualSrc = profile?.casual_avatar || getStorageUrl('avatars/3d-casual.png');
  const formalSrc = profile?.formal_avatar || getStorageUrl('avatars/3d-formal.png');

  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(ellipse 65% 75% at 50% 45%, #2a1510 0%, #120907 55%, #050404 100%)',
        overflow: 'hidden',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Waves
        showLine={false}
        lineColor="transparent"
        backgroundColor="transparent"
        waveSpeedX={0.02}
        waveSpeedY={0.01}
        waveAmpX={35}
        waveAmpY={15}
        friction={0.9}
        tension={0.01}
        maxCursorMove={120}
        xGap={12}
        yGap={36}
        orientation="vertical"
        leftImage={casualSrc}
        rightImage={formalSrc}
      />
    </main>
  );
}
