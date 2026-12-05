/** @format */

'use client';

import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react';

/**
 * Keeps a keyboard user's place in a list that is rebuilt when the explorer
 * changes level: opening a row with Enter (or stepping back with Esc) removes
 * the focused button, so once the new level is in, focus goes to its first row.
 * Pointer use cancels it, so a mouse click never moves the focus.
 *
 * Returns [ref callback for the list's container, onKeyDownCapture, onPointerDownCapture].
 */
export function useKeyboardCarry(levelKey: string, selector: string) {
  const box = useRef<HTMLElement | null>(null);
  const armed = useRef(false);

  useEffect(() => {
    if (!armed.current) return;
    armed.current = false;
    box.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [levelKey, selector]);

  const bind = useCallback((el: HTMLElement | null) => {
    box.current = el;
  }, []);
  const onKeys = useCallback((e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') armed.current = true;
  }, []);
  const onPointer = useCallback(() => {
    armed.current = false;
  }, []);

  return [bind, onKeys, onPointer] as const;
}
