/** @format */

'use client';

import { useEffect, useRef } from 'react';
import { Renderer, Transform, Vec3, Color, Polyline, type OGLRenderingContext } from 'ogl';
import './Ribbons.css';

/**
 * Site-wide cursor trail (mounted by RibbonsCursor in the root layout).
 * Same look as the Aug 25 trail (8px, orange → pink, ~300ms long, same
 * shader), rebuilt for smoothness on 2026-11-28:
 *
 * 1. Time-based head. The head eases toward the pointer with a
 *    frame-rate-independent exponential (no per-frame spring), so it feels the
 *    same at 60/120/144 Hz and doesn't jump after a dropped frame.
 * 2. Path-based trail. Instead of 12 points each chasing the next (which
 *    collapses when a frame is slow), the trail is the head's actual recent
 *    path: positions are recorded with timestamps and the last `maxAge` ms is
 *    resampled into 48 evenly-timed points, Catmull-Rom smoothed, so curves
 *    are round rather than a chain of straight segments.
 * 3. Crisp edges. Antialiasing on and the canvas at the real pixel density
 *    (capped at 2×) — the old fixed 1× + no AA looked soft/stair-stepped on
 *    high-DPI screens.
 * 4. Pointer precision. Uses coalesced pointer events, so fast flicks between
 *    frames still bend the path correctly.
 * 5. Idle. Stops drawing once the pointer is still and the trail has
 *    collapsed; resumes on the next move.
 */
export interface RibbonsProps {
  colorHead?: string;
  colorTail?: string;
  thickness?: number;
  /** Trail length in ms. */
  maxAge?: number;
  /** Head easing time constant in ms (smaller = snappier). */
  follow?: number;
  /** Points the trail is drawn with. */
  pointCount?: number;
  enableShaderEffect?: boolean;
  effectAmplitude?: number;
}

const Ribbons = ({
  colorHead = '#f58a1f',
  colorTail = '#df138a',
  thickness = 8,
  maxAge = 300,
  follow = 45,
  pointCount = 48,
  enableShaderEffect = true,
  effectAmplitude = 2,
}: RibbonsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    while (container.firstChild) container.removeChild(container.firstChild);

    let renderer: Renderer;
    let gl: OGLRenderingContext;
    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
      gl = renderer.gl as OGLRenderingContext;
    } catch {
      return;
    }
    gl.clearColor(0, 0, 0, 0);

    const canvas = gl.canvas as HTMLCanvasElement;
    Object.assign(canvas.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
    });
    container.appendChild(canvas);

    // Same shaders as the Aug 25 trail, so the look matches.
    const vertex = `
      precision highp float;
      attribute vec3 position;
      attribute vec3 next;
      attribute vec3 prev;
      attribute vec2 uv;
      attribute float side;
      uniform vec2 uResolution;
      uniform float uDPR;
      uniform float uThickness;
      uniform float uTime;
      uniform float uEnableShaderEffect;
      uniform float uEffectAmplitude;
      varying vec2 vUV;
      vec4 getPosition() {
          vec4 current = vec4(position, 1.0);
          vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
          vec2 nextScreen = next.xy * aspect;
          vec2 prevScreen = prev.xy * aspect;
          vec2 diff = nextScreen - prevScreen;
          float dist = length(diff);
          vec2 tangent = dist > 0.0001 ? diff / dist : vec2(0.0, 1.0);
          vec2 normal = vec2(-tangent.y, tangent.x);
          normal /= aspect;
          normal *= mix(1.0, 0.1, pow(abs(uv.y - 0.5) * 2.0, 2.0));
          normal *= smoothstep(0.0, 0.02, dist);
          float pixelWidthRatio = 1.0 / (uResolution.y / uDPR);
          float pixelWidth = current.w * pixelWidthRatio;
          normal *= pixelWidth * uThickness;
          current.xy -= normal * side;
          if(uEnableShaderEffect > 0.5) {
            current.xy += normal * sin(uTime + current.x * 10.0) * uEffectAmplitude;
          }
          return current;
      }
      void main() {
          vUV = uv;
          gl_Position = getPosition();
      }
    `;
    const fragment = `
      precision highp float;
      uniform vec3 uColorHead;
      uniform vec3 uColorTail;
      uniform float uOpacity;
      varying vec2 vUV;
      void main() {
          gl_FragColor = vec4(mix(uColorHead, uColorTail, vUV.y), uOpacity);
      }
    `;

    const scene = new Transform();
    const count = Math.max(pointCount, 4);
    const points: Vec3[] = Array.from({ length: count }, () => new Vec3());
    const polyline = new Polyline(gl, {
      points,
      vertex,
      fragment,
      uniforms: {
        uColorHead: { value: new Color(colorHead) },
        uColorTail: { value: new Color(colorTail) },
        uThickness: { value: thickness },
        uOpacity: { value: 1.0 },
        uTime: { value: 0.0 },
        uEnableShaderEffect: { value: enableShaderEffect ? 1.0 : 0.0 },
        uEffectAmplitude: { value: effectAmplitude },
      },
    });
    polyline.mesh.setParent(scene);

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      polyline.resize();
    };
    window.addEventListener('resize', resize);
    resize();

    // ---- Pointer (in clip space) --------------------------------------
    const target = { x: 0, y: 0 };
    let hasPointer = false;
    let lastMove = 0;
    const toClip = (cx: number, cy: number) => {
      target.x = (cx / window.innerWidth) * 2 - 1;
      target.y = (cy / window.innerHeight) * -2 + 1;
    };
    const onPointerMove = (e: PointerEvent) => {
      const events = e.getCoalescedEvents?.() ?? [];
      const last = events.length ? events[events.length - 1] : e;
      toClip(last.clientX, last.clientY);
      if (!hasPointer) {
        head.x = target.x;
        head.y = target.y;
        hasPointer = true;
      }
      lastMove = performance.now();
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!t) return;
      toClip(t.clientX, t.clientY);
      lastMove = performance.now();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    // ---- Head + path history ------------------------------------------
    const head = { x: 0, y: 0 };
    // Ring of recent head positions with timestamps (newest last).
    const hist: { t: number; x: number; y: number }[] = [];

    const sampleAt = (t: number, out: { x: number; y: number }) => {
      // History is time-ordered; walk back to the bracketing pair.
      for (let i = hist.length - 1; i > 0; i--) {
        const a = hist[i - 1];
        const b = hist[i];
        if (a.t <= t) {
          const k = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
          out.x = a.x + (b.x - a.x) * k;
          out.y = a.y + (b.y - a.y) * k;
          return;
        }
      }
      out.x = hist[0].x;
      out.y = hist[0].y;
    };

    // Catmull-Rom smoothing over the resampled points.
    const raw = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
    const smooth = (i: number, axis: 'x' | 'y') => {
      const p0 = raw[Math.max(i - 1, 0)][axis];
      const p1 = raw[i][axis];
      const p2 = raw[Math.min(i + 1, count - 1)][axis];
      return p0 * 0.25 + p1 * 0.5 + p2 * 0.25;
    };

    let frameId = 0;
    let last = performance.now();
    let idle = false;

    const update = () => {
      frameId = requestAnimationFrame(update);
      const now = performance.now();
      const dt = Math.min(now - last, 100);
      last = now;
      if (!hasPointer) return;

      // Frame-rate-independent ease toward the pointer.
      const a = 1 - Math.exp(-dt / follow);
      head.x += (target.x - head.x) * a;
      head.y += (target.y - head.y) * a;

      hist.push({ t: now, x: head.x, y: head.y });
      while (hist.length > 2 && hist[1].t < now - maxAge) hist.shift();

      // Idle: pointer still, head arrived, trail collapsed → keep last frame.
      const settled =
        now - lastMove > 250 &&
        Math.abs(target.x - head.x) < 1e-4 &&
        Math.abs(target.y - head.y) < 1e-4 &&
        hist.every((h) => Math.abs(h.x - head.x) < 1e-4 && Math.abs(h.y - head.y) < 1e-4);
      if (settled && idle) return;
      idle = settled;

      for (let i = 0; i < count; i++) {
        sampleAt(now - (i / (count - 1)) * maxAge, raw[i]);
      }
      for (let i = 0; i < count; i++) {
        points[i].set(smooth(i, 'x'), smooth(i, 'y'), 0);
      }

      polyline.mesh.program.uniforms.uTime.value = now * 0.001;
      polyline.updateGeometry();
      renderer.render({ scene });
    };
    update();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [colorHead, colorTail, thickness, maxAge, follow, pointCount, enableShaderEffect, effectAmplitude]);

  return <div ref={containerRef} className="ribbons-container" />;
};

export default Ribbons;
