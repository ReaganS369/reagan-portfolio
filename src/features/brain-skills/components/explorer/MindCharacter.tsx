/** @format */

'use client';

import { PaperCharacter } from '@/src/features/paper-character/components/PaperCharacter';
import type { MindExplorer } from '../../hooks/useMindExplorer';

/**
 * The character beside the explorer, as its own figure (/stats): thinking
 * pose, eyes and face turned to the node in focus, an "aha" on every dive.
 * On the homepage the fixed HomeCharacter plays this part instead, fed the
 * same things through the character stage.
 */
export function MindCharacter({ mind, className, idPrefix }: { mind: MindExplorer; className?: string; idPrefix?: string }) {
  return (
    <PaperCharacter
      className={className}
      pose="thinking"
      crop="half"
      idPrefix={idPrefix}
      lookAt={mind.focusId ? mind.focusPoint : null}
      followCursor
      aha={mind.dives}
    />
  );
}
