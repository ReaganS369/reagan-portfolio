'use client'; // Error boundaries must be Client Components

import { useEffect } from 'react';
import { Home, RefreshCw } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { CONTACT_EMAIL } from '@/src/config/site';
import '@/src/components/site/status-page.css';
import '@/src/components/site/section-head.css';

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="status-page">
      <div className="status-page__text">
        <p className="sh__eyebrow">
          <span className="sh__rule" aria-hidden="true" />
          <span className="sh__num">500</span>
          <span className="sh__slash" aria-hidden="true">/</span>
          <span className="sh__label">Something broke</span>
        </p>
        <h1 className="status-page__title">That didn&apos;t load the way it should.</h1>
        <p className="status-page__body">
          It&apos;s on my side, not yours. Try again — and if it keeps happening, tell me at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <div className="status-page__actions">
          <Button variant="primary" size="lg" icon={<RefreshCw />} onClick={() => unstable_retry()}>
            Try again
          </Button>
          <Button href="/" variant="secondary" size="lg" icon={<Home />}>
            Home
          </Button>
        </div>
      </div>
    </main>
  );
}
