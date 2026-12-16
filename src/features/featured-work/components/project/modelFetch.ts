/** @format */

/**
 * Model download, shared between the 3D page and its viewer (Dec 2026).
 *
 * The page starts the download as soon as it hydrates (`prefetchModel`),
 * in parallel with the viewer's own JS chunk (three.js + R3F), instead of
 * waiting for that chunk to arrive first. The viewer then picks up the same
 * download (`fetchModelBytes`) with its progress so far. Bytes stay XOR-masked
 * here; the viewer unmasks a copy.
 *
 * Deliberately tiny and free of three.js, so importing it never pulls the
 * viewer into the page bundle.
 */

type Job = {
  promise: Promise<Uint8Array>;
  progress: number | null;
  listeners: Set<(p: number | null) => void>;
};

const jobs = new Map<string, Job>();

function start(url: string): Job {
  const job: Job = { promise: Promise.resolve(new Uint8Array()), progress: 0, listeners: new Set() };
  const report = (p: number | null) => {
    job.progress = p;
    job.listeners.forEach((l) => l(p));
  };
  job.promise = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`The model server answered ${res.status}.`);
    const total = Number(res.headers.get('content-length')) || 0;
    if (!res.body || !total) {
      report(null);
      return new Uint8Array(await res.arrayBuffer());
    }
    const reader = res.body.getReader();
    const buf = new Uint8Array(total);
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf.set(value, got);
      got += value.length;
      report(got / total);
    }
    return buf.subarray(0, got);
  })();
  // A failed download is forgotten, so Retry fetches afresh.
  job.promise.catch(() => {
    if (jobs.get(url) === job) jobs.delete(url);
  });
  jobs.set(url, job);
  return job;
}

/** Starts downloading a model in the background; safe to call repeatedly. */
export function prefetchModel(url: string) {
  if (!jobs.has(url)) start(url);
}

/**
 * The model's (still masked) bytes: joins a download already under way, or
 * starts one. Aborting `signal` only stops this caller waiting; the download
 * itself carries on, so a remount (StrictMode, the large view) reuses it.
 */
export function fetchModelBytes(
  url: string,
  signal: AbortSignal,
  onProgress: (p: number | null) => void,
): Promise<Uint8Array> {
  const job = jobs.get(url) ?? start(url);
  onProgress(job.progress);
  job.listeners.add(onProgress);
  return new Promise<Uint8Array>((resolve, reject) => {
    const done = () => {
      job.listeners.delete(onProgress);
      signal.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      done();
      reject(new DOMException('Aborted', 'AbortError'));
    };
    if (signal.aborted) return onAbort();
    signal.addEventListener('abort', onAbort);
    job.promise.then(
      (b) => {
        done();
        resolve(b);
      },
      (e) => {
        done();
        reject(e);
      },
    );
  });
}

/** Resolves once the model's bytes are all here (starts the download if
    needed); rejects if the download fails. */
export function modelReady(url: string): Promise<void> {
  return (jobs.get(url) ?? start(url)).promise.then(() => undefined);
}
