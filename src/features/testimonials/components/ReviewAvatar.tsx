/** @format */

import React, { useId } from 'react';
import {
  AVATAR_BACKDROPS,
  AVATAR_HAIR_COLORS,
  AVATAR_OUTFITS,
  AVATAR_SKIN_TONES,
  parseCustomAvatar,
  type CustomAvatarConfig,
} from '../data/reviewAvatars';

interface ReviewAvatarProps {
  avatarId?: string | null;
  size?: number;
  className?: string;
}

/**
 * Low-poly geometric character avatars for reviews.
 * Uses faceted polygons on a 64x64 viewBox so every label matches its visual.
 */
function CustomPolyAvatar({ cfg }: { cfg: CustomAvatarConfig }) {
  const skin = AVATAR_SKIN_TONES[cfg.skin];
  const outfit = AVATAR_OUTFITS[cfg.outfit];
  const hc = AVATAR_HAIR_COLORS[cfg.hairColor];
  const bd = AVATAR_BACKDROPS[cfg.backdrop];
  const isFemale = cfg.style === 'female';
  const eyeY = cfg.style === 'neutral' ? 27.5 : 28;
  const lip = isFemale ? '#b55d4c' : '#9c5a3c';
  const ink = '#1e1410';

  return (
    <>
      <rect width="64" height="64" fill={bd.base} className="review-avatar__bg" />
      <polygon points="0,0 64,0 64,40 0,24" fill={bd.facet} className="review-avatar__bg" />

      {/* Back hair for long / bob */}
      {cfg.hair === 'long' && (
        <>
          <polygon points="15,24 21,10 43,10 49,24 51,54 13,54" fill={hc.main} />
          <polygon points="32,10 43,10 49,24 51,54 32,54" fill={hc.shadow} />
        </>
      )}
      {cfg.hair === 'bob' && (
        <>
          <polygon points="16,22 22,11 42,11 48,22 47,40 17,40" fill={hc.main} />
          <polygon points="32,11 42,11 48,22 47,40 32,40" fill={hc.shadow} />
        </>
      )}
      {cfg.hair === 'bun' && (
        <>
          <polygon points="26,9 29,3 35,3 38,9 35,13 29,13" fill={hc.main} />
          <polygon points="32,3 35,3 38,9 35,13 32,13" fill={hc.shadow} />
        </>
      )}

      {/* Shoulders */}
      <polygon
        points={isFemale ? '11,64 19,46 32,44 45,46 53,64' : '10,64 18,46 32,44 46,46 54,64'}
        fill={outfit.main}
      />
      <polygon
        points={isFemale ? '32,44 45,46 53,64 32,64' : '32,44 46,46 54,64 32,64'}
        fill={outfit.shadow}
      />

      {/* Neck */}
      <polygon points="27,40 37,40 36,48 28,48" fill={skin.neck} />

      {/* Face */}
      <polygon
        points={isFemale ? '21,22 32,18 43,22 41,37 32,42 23,37' : '20,23 32,19 44,23 42,38 32,43 22,38'}
        fill={skin.main}
      />
      <polygon
        points={isFemale ? '32,18 43,22 41,37 32,42' : '32,19 44,23 42,38 32,43'}
        fill={skin.shadow}
      />

      {/* Top / front hair */}
      {cfg.hair === 'short' && (
        <>
          <polygon points="18,25 20,14 32,10 44,14 46,25 42,20 32,18 22,20" fill={hc.main} />
          <polygon points="32,10 44,14 46,25 42,20 32,18" fill={hc.shadow} />
        </>
      )}
      {cfg.hair === 'curly' && (
        <>
          <polygon points="16,26 15,17 22,11 32,9 42,11 49,17 48,26 42,21 32,19 22,21" fill={hc.main} />
          <polygon points="18,16 25,10 33,12 28,19 20,20" fill={hc.main} fillOpacity="0.85" />
          <polygon points="34,11 43,12 47,19 40,20 33,16" fill={hc.shadow} />
        </>
      )}
      {cfg.hair === 'bob' && (
        <polygon points="19,24 23,14 34,13 44,18 43,24 35,19 25,20" fill={hc.main} />
      )}
      {cfg.hair === 'long' && (
        <polygon points="20,23 23,13 32,11 41,13 44,23 36,18 28,18" fill={hc.main} />
      )}
      {cfg.hair === 'bun' && (
        <>
          <polygon points="19,24 22,14 32,11 42,14 45,24 40,19 32,17 24,19" fill={hc.main} />
          <polygon points="32,11 42,14 45,24 40,19 32,17" fill={hc.shadow} />
        </>
      )}

      {/* Beard */}
      {cfg.beard && (
        <>
          <polygon points="21,31 26,34 32,33 38,34 43,31 41,40 32,45 23,40" fill={hc.main} />
          <polygon points="32,33 38,34 43,31 41,40 32,45" fill={hc.shadow} />
        </>
      )}

      {/* Eyes */}
      {cfg.mood === 'calm' ? (
        <>
          <line x1="24.8" y1={eyeY + 1.6} x2="28.4" y2={eyeY + 1.6} stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="35.6" y1={eyeY + 1.6} x2="39.2" y2={eyeY + 1.6} stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="25" y={eyeY} width="2.8" height={cfg.mood === 'wow' ? 3.4 : 2.8} rx="0.8" fill={ink} />
          <rect x="36.2" y={eyeY} width="2.8" height={cfg.mood === 'wow' ? 3.4 : 2.8} rx="0.8" fill={ink} />
        </>
      )}

      {/* Glasses */}
      {cfg.glasses && (
        <>
          <polygon points="21,26 30,26 30,32 22,32" fill="#1a1310" fillOpacity="0.25" stroke="#f5c27a" strokeWidth="1.6" />
          <polygon points="34,26 43,26 42,32 34,32" fill="#1a1310" fillOpacity="0.25" stroke="#f5c27a" strokeWidth="1.6" />
          <line x1="30" y1="28.5" x2="34" y2="28.5" stroke="#f5c27a" strokeWidth="1.6" />
        </>
      )}

      {/* Mouth — drawn over the beard so every mood reads */}
      {cfg.mood === 'smile' && <polygon points="29,35.5 35,35.5 34,37.5 30,37.5" fill={lip} />}
      {cfg.mood === 'grin' && (
        <>
          <polygon points="27.5,35 36.5,35 34.5,38.6 29.5,38.6" fill={lip} />
          <polygon points="28.6,35 35.4,35 35,36.2 29,36.2" fill="#f6ece4" />
        </>
      )}
      {cfg.mood === 'calm' && (
        <line x1="29.5" y1="36" x2="34.5" y2="36" stroke={lip} strokeWidth="1.5" strokeLinecap="round" />
      )}
      {cfg.mood === 'wow' && <ellipse cx="32" cy="36.6" rx="1.8" ry="2.1" fill={lip} />}
    </>
  );
}

export function ReviewAvatar({
  avatarId,
  size = 48,
  className = '',
}: ReviewAvatarProps) {
  const id = avatarId || 'neutral-1';
  const customCfg = parseCustomAvatar(id);
  const clipId = useId();
  // Every profile avatar is a square with 8px corners (the site's --radius-sm)
  // at whatever size it is drawn: the corner in viewBox units is 8px scaled.
  const corner = Math.min(32, (8 * 64) / size);

  return (
    <span
      className={`review-avatar-svg ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="64" height="64" rx={corner} ry={corner} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Base background */}
          <rect width="64" height="64" fill="#231915" className="review-avatar__bg" />

          {customCfg && <CustomPolyAvatar cfg={customCfg} />}

          {!customCfg && id === 'short-hair' && (
            <>
              {/* Background facet */}
              <polygon points="0,0 64,0 64,40 0,24" fill="#2d211b" />
              {/* Shoulders */}
              <polygon points="10,64 18,46 32,44 46,46 54,64" fill="#d97724" />
              <polygon points="32,44 46,46 54,64 32,64" fill="#b85d14" />
              {/* Neck */}
              <polygon points="27,40 37,40 36,48 28,48" fill="#d49a6a" />
              {/* Face */}
              <polygon points="20,23 32,19 44,23 42,38 32,43 22,38" fill="#f0b887" />
              <polygon points="32,19 44,23 42,38 32,43" fill="#df9f6c" />
              {/* Short Hair */}
              <polygon points="18,25 20,14 32,10 44,14 46,25 42,20 32,18 22,20" fill="#3a261d" />
              <polygon points="32,10 44,14 46,25 42,20 32,18" fill="#2a1b14" />
              {/* Eyes */}
              <rect x="25" y="28" width="3" height="3" rx="0.8" fill="#1e1410" />
              <rect x="36" y="28" width="3" height="3" rx="0.8" fill="#1e1410" />
              {/* Smile */}
              <polygon points="28,36 36,36 34,38 30,38" fill="#9c5a3c" />
            </>
          )}

          {id === 'beard' && (
            <>
              <polygon points="0,0 64,0 64,34 0,46" fill="#282220" />
              {/* Shoulders */}
              <polygon points="10,64 18,46 32,44 46,46 54,64" fill="#3d6b73" />
              <polygon points="32,44 46,46 54,64 32,64" fill="#2c5158" />
              {/* Neck */}
              <polygon points="27,40 37,40 36,48 28,48" fill="#c78a5b" />
              {/* Face */}
              <polygon points="20,22 32,18 44,22 42,38 32,43 22,38" fill="#e6ab7a" />
              <polygon points="32,18 44,22 42,38 32,43" fill="#d49563" />
              {/* Hair */}
              <polygon points="19,24 21,13 32,10 43,13 45,24 41,19 32,17 23,19" fill="#2b1e19" />
              {/* Low-poly Beard */}
              <polygon points="21,31 26,34 32,33 38,34 43,31 41,40 32,45 23,40" fill="#2b1e19" />
              <polygon points="32,33 38,34 43,31 41,40 32,45" fill="#1f1512" />
              {/* Eyes */}
              <rect x="25" y="27" width="3" height="3" rx="0.8" fill="#1e1410" />
              <rect x="36" y="27" width="3" height="3" rx="0.8" fill="#1e1410" />
            </>
          )}

          {id === 'glasses' && (
            <>
              <polygon points="0,0 64,0 48,64 0,64" fill="#29201c" />
              {/* Shoulders */}
              <polygon points="10,64 18,46 32,44 46,46 54,64" fill="#5e548e" />
              <polygon points="32,44 46,46 54,64 32,64" fill="#473f70" />
              {/* Neck */}
              <polygon points="27,40 37,40 36,48 28,48" fill="#d69c6e" />
              {/* Face */}
              <polygon points="20,22 32,18 44,22 42,38 32,43 22,38" fill="#f2be91" />
              <polygon points="32,18 44,22 42,38 32,43" fill="#e0a575" />
              {/* Hair */}
              <polygon points="19,24 22,13 33,10 44,14 45,23 39,18 28,18 22,20" fill="#261c17" />
              {/* Geometric Glasses */}
              <polygon points="21,26 30,26 30,32 22,32" fill="#1a1310" fillOpacity="0.35" stroke="#f5c27a" strokeWidth="1.6" />
              <polygon points="34,26 43,26 42,32 34,32" fill="#1a1310" fillOpacity="0.35" stroke="#f5c27a" strokeWidth="1.6" />
              <line x1="30" y1="28.5" x2="34" y2="28.5" stroke="#f5c27a" strokeWidth="1.6" />
              {/* Eyes */}
              <rect x="24.5" y="28" width="2.4" height="2.4" rx="0.6" fill="#1e1410" />
              <rect x="37" y="28" width="2.4" height="2.4" rx="0.6" fill="#1e1410" />
              {/* Smile */}
              <polygon points="29,36 35,36 34,37.8 30,37.8" fill="#a66446" />
            </>
          )}

          {id === 'short-hair-female' && (
            <>
              <polygon points="0,0 64,0 64,38 0,22" fill="#2b1e19" />
              {/* Shoulders */}
              <polygon points="11,64 19,46 32,44 45,46 53,64" fill="#c85a48" />
              <polygon points="32,44 45,46 53,64 32,64" fill="#a64435" />
              {/* Neck */}
              <polygon points="28,40 36,40 35,48 29,48" fill="#dca172" />
              {/* Bob Hair Back */}
              <polygon points="16,22 22,11 42,11 48,22 47,40 17,40" fill="#3b2318" />
              <polygon points="32,11 42,11 48,22 47,40 32,40" fill="#2b1810" />
              {/* Face */}
              <polygon points="21,22 32,18 43,22 41,37 32,42 23,37" fill="#f3c195" />
              <polygon points="32,18 43,22 41,37 32,42" fill="#e2a979" />
              {/* Bob Bangs */}
              <polygon points="19,24 23,14 34,13 44,18 43,24 35,19 25,20" fill="#4a2c1e" />
              {/* Eyes */}
              <rect x="25.5" y="28" width="2.8" height="2.8" rx="0.8" fill="#1e1410" />
              <rect x="35.7" y="28" width="2.8" height="2.8" rx="0.8" fill="#1e1410" />
              {/* Smile */}
              <polygon points="29,35.5 35,35.5 34,37.5 30,37.5" fill="#b55d4c" />
            </>
          )}

          {id === 'long-hair' && (
            <>
              <polygon points="0,0 64,0 64,44 0,28" fill="#261d1a" />
              {/* Long Hair Back */}
              <polygon points="15,24 21,10 43,10 49,24 51,54 13,54" fill="#2d1e18" />
              <polygon points="32,10 43,10 49,24 51,54 32,54" fill="#1f1410" />
              {/* Shoulders */}
              <polygon points="12,64 20,46 32,44 44,46 52,64" fill="#4f7a65" />
              <polygon points="32,44 44,46 52,64 32,64" fill="#3b5e4d" />
              {/* Neck */}
              <polygon points="28,40 36,40 35,48 29,48" fill="#d99d6e" />
              {/* Face */}
              <polygon points="21,22 32,18 43,22 41,37 32,42 23,37" fill="#f2be90" />
              <polygon points="32,18 43,22 41,37 32,42" fill="#e0a576" />
              {/* Top Hair */}
              <polygon points="20,23 23,13 32,11 41,13 44,23 36,18 28,18" fill="#3a261e" />
              {/* Eyes */}
              <rect x="25.5" y="28" width="2.8" height="2.8" rx="0.8" fill="#1e1410" />
              <rect x="35.7" y="28" width="2.8" height="2.8" rx="0.8" fill="#1e1410" />
              {/* Smile */}
              <polygon points="29,35.5 35,35.5 34,37.5 30,37.5" fill="#a85c48" />
            </>
          )}

          {id === 'curly-hair' && (
            <>
              <polygon points="0,0 64,0 64,34 0,48" fill="#2b201b" />
              {/* Shoulders */}
              <polygon points="10,64 18,46 32,44 46,46 54,64" fill="#e09f3e" />
              <polygon points="32,44 46,46 54,64 32,64" fill="#be8127" />
              {/* Neck */}
              <polygon points="27,40 37,40 36,48 28,48" fill="#b87849" />
              {/* Curly Low-Poly Crown */}
              <polygon points="16,26 15,17 22,11 32,9 42,11 49,17 48,26 42,21 32,19 22,21" fill="#2c1b14" />
              <polygon points="18,16 25,10 33,12 28,19 20,20" fill="#3d271e" />
              <polygon points="34,11 43,12 47,19 40,20 33,16" fill="#24150f" />
              {/* Face */}
              <polygon points="20,23 32,19 44,23 42,38 32,43 22,38" fill="#d99664" />
              <polygon points="32,19 44,23 42,38 32,43" fill="#c48150" />
              {/* Eyes */}
              <rect x="25" y="28" width="3" height="3" rx="0.8" fill="#1e1410" />
              <rect x="36" y="28" width="3" height="3" rx="0.8" fill="#1e1410" />
              {/* Smile */}
              <polygon points="28,36 36,36 34,38 30,38" fill="#8c4e32" />
            </>
          )}

          {id === 'neutral-1' && (
            <>
              <polygon points="0,0 64,0 64,40 0,24" fill="#29211d" />
              {/* Minimalist Geometric Bust */}
              <polygon points="12,64 20,46 32,44 44,46 52,64" fill="#6b5b52" />
              <polygon points="32,44 44,46 52,64 32,64" fill="#52453d" />
              {/* Neck */}
              <polygon points="28,40 36,40 35,47 29,47" fill="#d9b28c" />
              {/* Head */}
              <polygon points="21,21 32,16 43,21 41,37 32,42 23,37" fill="#edd0b2" />
              <polygon points="32,16 43,21 41,37 32,42" fill="#dcba96" />
              {/* Minimal Eyes */}
              <rect x="25.5" y="27.5" width="2.6" height="2.6" rx="1.3" fill="#261c17" />
              <rect x="35.9" y="27.5" width="2.6" height="2.6" rx="1.3" fill="#261c17" />
              {/* Subtle Smile */}
              <line x1="29" y1="35" x2="35" y2="35" stroke="#8a654a" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}

          {id === 'neutral-2' && (
            <>
              <polygon points="0,0 64,0 44,64 0,64" fill="#241e1b" />
              {/* Hoodie */}
              <polygon points="10,64 18,45 32,43 46,45 54,64" fill="#8c5a3c" />
              <polygon points="32,43 46,45 54,64 32,64" fill="#6e442b" />
              {/* Hood Rim */}
              <polygon points="18,45 19,20 32,13 45,20 46,45 41,39 42,23 32,18 22,23 23,39" fill="#a66d4b" />
              {/* Face */}
              <polygon points="22,23 32,19 42,23 40,37 32,41 24,37" fill="#ecc49c" />
              <polygon points="32,19 42,23 40,37 32,41" fill="#d9ad82" />
              {/* Calm Eyes */}
              <line x1="25" y1="29" x2="28.5" y2="29" stroke="#261c17" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="35.5" y1="29" x2="39" y2="29" stroke="#261c17" strokeWidth="1.8" strokeLinecap="round" />
              {/* Calm Smile */}
              <line x1="29.5" y1="35" x2="34.5" y2="35" stroke="#8a6045" strokeWidth="1.6" strokeLinecap="round" />
            </>
          )}
        </g>
      </svg>
    </span>
  );
}
