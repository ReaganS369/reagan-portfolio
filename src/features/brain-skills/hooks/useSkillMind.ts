/** @format */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { getAllSkillNodes } from '@/src/features/skills/api/skillNodes';
import { getAllSkillTools } from '@/src/features/skills/api/skillTools';
import { buildMindIndex, type MindIndex } from '../lib/mindIndex';

export type MindStatus = 'loading' | 'ready' | 'empty' | 'error';

/**
 * One fetch per visit: the homepage section and /stats read the same two
 * tables, so going from one to the other should not load them again.
 */
let cached: MindIndex | null = null;
let pending: Promise<MindIndex> | null = null;

function loadMind(): Promise<MindIndex> {
  if (cached) return Promise.resolve(cached);
  pending ??= Promise.all([getAllSkillNodes(), getAllSkillTools()])
    .then(([nodes, tools]) => {
      cached = buildMindIndex(nodes, tools);
      return cached;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function useSkillMind(): { status: MindStatus; index: MindIndex | null; retry: () => void } {
  const [state, setState] = useState<{ index: MindIndex | null; failed: boolean }>(() => ({
    index: cached,
    failed: false,
  }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadMind().then(
      (index) => {
        if (!cancelled) setState({ index, failed: false });
      },
      (err: unknown) => {
        // A warning, not an error: the page says so itself and offers a retry.
        console.warn('[skill map] could not load', err);
        if (!cancelled) setState({ index: null, failed: true });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ index: null, failed: false });
    setAttempt((n) => n + 1);
  }, []);

  const status: MindStatus = state.failed
    ? 'error'
    : !state.index
      ? 'loading'
      : state.index.roots.length === 0
        ? 'empty'
        : 'ready';

  return { status, index: state.index, retry };
}
