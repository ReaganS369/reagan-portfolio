/** @format */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { fetchModelBytes } from '@/src/features/featured-work/components/project/modelFetch';

/**
 * The real 3D heart for the chest, from the same proxy as the heart project
 * page (/api/models/human-heart, cached and streamed server-side, XOR-masked
 * on the wire). Joins a download already started by `prefetchModel`.
 */

// The proxy's mask (src/app/api/models/[slug]/route.ts).
const XOR_KEY = [0x52, 0x45, 0x41, 0x47, 0x41, 0x4e, 0x33, 0x44];

let parsed: Promise<THREE.Object3D> | null = null;

const listeners = new Set<(p: number | null) => void>();

/**
 * The heart, centred and one world unit across. Shared by every caller: a
 * caller that goes away only stops listening (`listenHeart`'s cleanup), the load
 * itself carries on, so a remount picks it up where it was.
 */
export function loadHeart(url: string) {
  parsed ??= (async () => {
    const report = (p: number | null) => listeners.forEach((l) => l(p));
    const buf = (await fetchModelBytes(url, new AbortController().signal, report)).slice();
    const SLICE = 512 * 1024;
    for (let start = 0; start < buf.length; start += SLICE) {
      const end = Math.min(buf.length, start + SLICE);
      for (let i = start; i < end; i++) buf[i] ^= XOR_KEY[i % XOR_KEY.length];
      if (end < buf.length) await new Promise((r) => setTimeout(r, 0));
    }
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
    const gltf = await new GLTFLoader().parseAsync(ab, '');
    // centre it and scale it to one world unit across, once
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group();
    scene.position.sub(centre);
    holder.add(scene);
    holder.scale.setScalar(1 / (Math.max(size.x, size.y, size.z) || 1));
    return holder;
  })();
  // a failed or abandoned load is forgotten, so the next visit tries again
  parsed.catch(() => {
    parsed = null;
  });
  return parsed;
}

/** Download progress (0 to 1, or null when the size is unknown). */
export function listenHeart(fn: (p: number | null) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
