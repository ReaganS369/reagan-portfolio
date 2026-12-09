/** @format */

/**
 * Server-side: can a project's live site be shown in an <iframe> here?
 *
 * A browser gives the embedding page no way to tell that a cross-origin frame
 * was refused (X-Frame-Options / CSP frame-ancestors): the frame still fires
 * `load`, it just shows an error page. So the app hero asks once on the server,
 * and a refused site gets its real screenshots and an "open the site" link
 * instead of a broken frame. The answer is cached for a day with the page.
 */
import { SEO_CONFIG } from '@/src/config/seo';

export type FrameStatus = 'ok' | 'blocked' | 'unknown';

/** Mirrors `frame-src` in next.config.ts: our own CSP only lets these in. */
const FRAME_HOSTS = /(^|\.)nngtw\.com$/i;

const OWN_HOST = new URL(SEO_CONFIG.baseUrl).hostname;

function ancestorsAllow(csp: string): boolean {
  const m = /(?:^|;)\s*frame-ancestors([^;]*)/i.exec(csp);
  if (!m) return true;
  const sources = m[1].trim().split(/\s+/).filter(Boolean);
  if (sources.length === 0 || sources.includes("'none'")) return false;
  return sources.some((s) => {
    if (s === '*') return true;
    const host = s.replace(/^https?:\/\//, '').replace(/[:/].*$/, '');
    if (host.startsWith('*.')) return OWN_HOST.endsWith(host.slice(1));
    return host === OWN_HOST;
  });
}

export async function checkFrame(url: string | undefined): Promise<FrameStatus> {
  if (!url) return 'blocked';
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return 'blocked';
  }
  if (!FRAME_HOSTS.test(host)) return 'blocked';
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    });
    const xfo = res.headers.get('x-frame-options')?.toLowerCase() ?? '';
    if (xfo.includes('deny') || xfo.includes('sameorigin')) return 'blocked';
    if (!ancestorsAllow(res.headers.get('content-security-policy') ?? '')) return 'blocked';
    return res.ok ? 'ok' : 'unknown';
  } catch {
    // Offline build or a slow site: let the client try, with its own timeout.
    return 'unknown';
  }
}
