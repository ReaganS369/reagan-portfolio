/** @format */

export interface ReviewAvatarOption {
  id: string;
  label: string;
}

export type AvatarStyle = 'male' | 'female' | 'neutral';
export type AvatarHair = 'short' | 'curly' | 'bob' | 'long' | 'bun' | 'minimal';
export type AvatarHairColor = 'brown' | 'black' | 'auburn' | 'blonde' | 'grey' | 'pink';
export type AvatarMood = 'smile' | 'grin' | 'calm' | 'wow';
export type AvatarBackdrop = 'night' | 'ember' | 'ocean' | 'forest' | 'plum';
export type AvatarSkin = 'light' | 'warm' | 'tan' | 'deep' | 'rich';
export type AvatarOutfit = 'amber' | 'teal' | 'coral' | 'sage' | 'slate';

export interface CustomAvatarConfig {
  style: AvatarStyle;
  hair: AvatarHair;
  skin: AvatarSkin;
  glasses: boolean;
  beard: boolean;
  outfit: AvatarOutfit;
  hairColor: AvatarHairColor;
  mood: AvatarMood;
  backdrop: AvatarBackdrop;
}

export const AVATAR_HAIR_COLORS: Record<
  AvatarHairColor,
  { label: string; main: string; shadow: string }
> = {
  brown: { label: 'Brown', main: '#3a261d', shadow: '#2a1b14' },
  black: { label: 'Black', main: '#1c1614', shadow: '#0f0b0a' },
  auburn: { label: 'Auburn', main: '#7a3420', shadow: '#5c2414' },
  blonde: { label: 'Blonde', main: '#d6a85a', shadow: '#b8893f' },
  grey: { label: 'Grey', main: '#a59d97', shadow: '#857c76' },
  pink: { label: 'Pink', main: '#d9578f', shadow: '#b23d72' },
};

export const AVATAR_BACKDROPS: Record<
  AvatarBackdrop,
  { label: string; base: string; facet: string }
> = {
  night: { label: 'Night', base: '#231915', facet: '#2d211b' },
  ember: { label: 'Ember', base: '#4a2410', facet: '#5e3016' },
  ocean: { label: 'Ocean', base: '#14303a', facet: '#1b3d49' },
  forest: { label: 'Forest', base: '#1a3024', facet: '#223d2e' },
  plum: { label: 'Plum', base: '#33193a', facet: '#42214b' },
};

export const AVATAR_MOODS: Record<AvatarMood, string> = {
  smile: 'Smile',
  grin: 'Grin',
  calm: 'Calm',
  wow: 'Wow',
};

export const AVATAR_HAIR_STYLES: Record<AvatarHair, string> = {
  short: 'Short',
  curly: 'Curly',
  bob: 'Bob',
  long: 'Long',
  bun: 'Bun',
  minimal: 'Bald',
};

export const AVATAR_SKIN_TONES: Record<
  AvatarSkin,
  { label: string; main: string; shadow: string; neck: string }
> = {
  light: { label: 'Fair', main: '#f4cbb0', shadow: '#e3b495', neck: '#deb092' },
  warm: { label: 'Warm', main: '#f0b887', shadow: '#df9f6c', neck: '#d49a6a' },
  tan: { label: 'Tan', main: '#d99664', shadow: '#c48150', neck: '#b87849' },
  deep: { label: 'Brown', main: '#a86b42', shadow: '#8f5631', neck: '#85502e' },
  rich: { label: 'Deep', main: '#6e4228', shadow: '#57321d', neck: '#502e1a' },
};

export const AVATAR_OUTFITS: Record<
  AvatarOutfit,
  { label: string; main: string; shadow: string }
> = {
  amber: { label: 'Amber', main: '#d97724', shadow: '#b85d14' },
  teal: { label: 'Teal', main: '#3d6b73', shadow: '#2c5158' },
  coral: { label: 'Coral', main: '#c85a48', shadow: '#a64435' },
  sage: { label: 'Sage', main: '#4f7a65', shadow: '#3b5e4d' },
  slate: { label: 'Slate', main: '#5e548e', shadow: '#473f70' },
};

export const DEFAULT_CUSTOM_AVATAR: CustomAvatarConfig = {
  style: 'male',
  hair: 'short',
  skin: 'warm',
  glasses: false,
  beard: false,
  outfit: 'amber',
  hairColor: 'brown',
  mood: 'smile',
  backdrop: 'night',
};

export function serializeCustomAvatar(cfg: CustomAvatarConfig): string {
  return `c:${cfg.style}|${cfg.hair}|${cfg.skin}|${cfg.glasses ? '1' : '0'}|${cfg.beard ? '1' : '0'}|${cfg.outfit}|${cfg.hairColor}|${cfg.mood}|${cfg.backdrop}`;
}

export function parseCustomAvatar(id?: string | null): CustomAvatarConfig | null {
  if (!id || !id.startsWith('c:')) return null;
  const parts = id.slice(2).split('|');
  if (parts.length < 6) return null;
  const [style, hair, skin, glasses, beard, outfit, hairColor, mood, backdrop] = parts;
  return {
    style: (['male', 'female', 'neutral'].includes(style) ? style : 'male') as AvatarStyle,
    hair: (hair in AVATAR_HAIR_STYLES ? hair : 'short') as AvatarHair,
    skin: (skin in AVATAR_SKIN_TONES ? skin : 'warm') as AvatarSkin,
    glasses: glasses === '1',
    beard: beard === '1',
    outfit: (outfit in AVATAR_OUTFITS ? outfit : 'amber') as AvatarOutfit,
    // Older saved avatars have no colour/mood/backdrop — fall back to defaults.
    hairColor: (hairColor && hairColor in AVATAR_HAIR_COLORS ? hairColor : 'brown') as AvatarHairColor,
    mood: (mood && mood in AVATAR_MOODS ? mood : 'smile') as AvatarMood,
    backdrop: (backdrop && backdrop in AVATAR_BACKDROPS ? backdrop : 'night') as AvatarBackdrop,
  };
}

export function randomCustomAvatar(): CustomAvatarConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const style = pick(['male', 'female', 'neutral'] as const);
  const hairByStyle: Record<AvatarStyle, readonly AvatarHair[]> = {
    male: ['short', 'curly', 'minimal'],
    female: ['bob', 'long', 'curly', 'short', 'bun'],
    neutral: ['minimal', 'short', 'curly', 'bob', 'bun'],
  };
  return {
    style,
    hair: pick(hairByStyle[style]),
    skin: pick(Object.keys(AVATAR_SKIN_TONES) as AvatarSkin[]),
    glasses: Math.random() > 0.6,
    beard: style === 'male' ? Math.random() > 0.55 : false,
    outfit: pick(Object.keys(AVATAR_OUTFITS) as AvatarOutfit[]),
    hairColor: pick(['brown', 'black', 'brown', 'black', 'auburn', 'blonde', 'grey'] as AvatarHairColor[]),
    mood: pick(Object.keys(AVATAR_MOODS) as AvatarMood[]),
    backdrop: pick(Object.keys(AVATAR_BACKDROPS) as AvatarBackdrop[]),
  };
}

const REVIEW_AVATARS: ReviewAvatarOption[] = [
  { id: 'short-hair', label: 'Classic' },
  { id: 'beard', label: 'Beard' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'short-hair-female', label: 'Bob Cut' },
  { id: 'long-hair', label: 'Long Hair' },
  { id: 'curly-hair', label: 'Curly' },
  { id: 'neutral-1', label: 'Minimal' },
  { id: 'neutral-2', label: 'Calm' },
];

export default REVIEW_AVATARS;
