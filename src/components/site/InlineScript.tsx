/** @format */

'use client';

/**
 * A <script> that runs once, synchronously, from the server HTML (before
 * first paint). On the client React renders it as text/plain, which avoids
 * React's dev warning about rendering <script> tags; suppressHydrationWarning
 * accepts the type difference. (node_modules/next/dist/docs › Preventing flash
 * before hydration.)
 */
export function InlineScript({ html, id }: { html: string; id?: string }) {
  return (
    <script
      id={id}
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
