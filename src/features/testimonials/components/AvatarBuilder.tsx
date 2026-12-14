/** @format */

'use client';

import { useMemo, type ReactNode } from 'react';
import { Shuffle } from 'lucide-react';
import {
  AVATAR_HAIR_STYLES,
  AVATAR_MOODS,
  AVATAR_SKIN_TONES,
  DEFAULT_CUSTOM_AVATAR,
  parseCustomAvatar,
  randomCustomAvatar,
  serializeCustomAvatar,
  type AvatarHair,
  type AvatarMood,
  type AvatarSkin,
  type CustomAvatarConfig,
} from '../data/reviewAvatars';
import './review-modal.css';

/**
 * The character builder (hair, skin, mood, extras, shuffle). Shared by the
 * review modal and the comment composer's identity editor; the value is the
 * serialized avatar string the guest pass stores.
 */
export function AvatarBuilder({
  id,
  value,
  onChange,
  onDone,
  preview,
}: {
  id?: string;
  value: string;
  onChange: (avatar: string) => void;
  onDone: () => void;
  /**
   * A big live picture of the character (the comment pop-up passes one): a
   * rounded-square tile inside the panel, left of the option rows (on top on
   * phones). Without it the panel is exactly as before.
   */
  preview?: ReactNode;
}) {
  const customCfg = useMemo<CustomAvatarConfig>(() => parseCustomAvatar(value) ?? DEFAULT_CUSTOM_AVATAR, [value]);
  const updateCustomAvatar = (patch: Partial<CustomAvatarConfig>) =>
    onChange(serializeCustomAvatar({ ...customCfg, ...patch }));
  const shuffleAvatar = () => onChange(serializeCustomAvatar(randomCustomAvatar()));
  const saveBuilder = onDone;

  return (
        <div
          id={id}
          className={`avatar-builder${preview ? ' avatar-builder--preview' : ''}`}
          role="group"
          aria-label="Your character"
        >
          {preview && <div className="avatar-builder__preview">{preview}</div>}
          <div className="avatar-customizer">
            <div className="avatar-customizer__row">
              <span className="avatar-customizer__label">Hair</span>
              <div className="avatar-customizer__chips">
                {(Object.keys(AVATAR_HAIR_STYLES) as AvatarHair[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`avatar-chip ${customCfg.hair === h ? 'avatar-chip--active' : ''}`}
                    onClick={() => updateCustomAvatar({ hair: h })}
                  >
                    {AVATAR_HAIR_STYLES[h]}
                  </button>
                ))}
              </div>
            </div>
            <div className="avatar-customizer__row">
              <span className="avatar-customizer__label">Skin</span>
              <div className="avatar-customizer__swatches">
                {(Object.keys(AVATAR_SKIN_TONES) as AvatarSkin[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`avatar-swatch ${customCfg.skin === k ? 'avatar-swatch--active' : ''}`}
                    style={{ backgroundColor: AVATAR_SKIN_TONES[k].main }}
                    onClick={() => updateCustomAvatar({ skin: k })}
                    aria-label={AVATAR_SKIN_TONES[k].label}
                    title={AVATAR_SKIN_TONES[k].label}
                  />
                ))}
              </div>
            </div>
            <div className="avatar-customizer__row">
              <span className="avatar-customizer__label">Mood</span>
              <div className="avatar-customizer__chips">
                {(Object.keys(AVATAR_MOODS) as AvatarMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`avatar-chip ${customCfg.mood === m ? 'avatar-chip--active' : ''}`}
                    onClick={() => updateCustomAvatar({ mood: m })}
                  >
                    {AVATAR_MOODS[m]}
                  </button>
                ))}
              </div>
            </div>
            <div className="avatar-customizer__row">
              <span className="avatar-customizer__label">Extras</span>
              <div className="avatar-customizer__chips">
                <button
                  type="button"
                  className={`avatar-chip ${customCfg.glasses ? 'avatar-chip--active' : ''}`}
                  onClick={() => updateCustomAvatar({ glasses: !customCfg.glasses })}
                >
                  Glasses
                </button>
                <button
                  type="button"
                  className={`avatar-chip ${customCfg.beard ? 'avatar-chip--active' : ''}`}
                  onClick={() => updateCustomAvatar({ beard: !customCfg.beard })}
                >
                  Beard
                </button>
              </div>
            </div>
          </div>
    
          <div className="avatar-builder__footer">
            <button type="button" className="avatar-action-btn" onClick={shuffleAvatar}>
              <Shuffle size={13} aria-hidden="true" />
              <span>Shuffle</span>
            </button>
            <button type="button" className="avatar-done-btn" onClick={saveBuilder}>
              Save
            </button>
          </div>
        </div>
  );
}
