/** @format */

'use client';

/**
 * Project comments (guest pass). Placeholder exports so the project templates
 * can wire element-comment buttons before the comments feature lands.
 */
import type { ReactNode } from 'react';

export function CommentsProvider({ children }: { children: ReactNode; targetId: string; targetTitle: string }) {
  return <>{children}</>;
}

export function AnchorCommentButton(_props: { anchor: string; label: string; className?: string }) {
  void _props;
  return null;
}

export function useAnchorCount(_anchor: string): number {
  void _anchor;
  return 0;
}

export function ProjectComments() {
  return null;
}
