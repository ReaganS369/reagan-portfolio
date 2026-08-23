/** @format */

'use client';

import { useRef, useEffect, FC, CSSProperties } from 'react';
import './Waves.css';

class Grad {
  x: number;
  y: number;
  z: number;

  constructor(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  dot2(x: number, y: number): number {
    return this.x * x + this.y * y;
  }
}

class Noise {
  grad3: Grad[];
  p: number[];
  perm: number[];
  gradP: Grad[];

  constructor(seed = 0) {
    this.grad3 = [
      new Grad(1, 1, 0),
      new Grad(-1, 1, 0),
      new Grad(1, -1, 0),
      new Grad(-1, -1, 0),
      new Grad(1, 0, 1),
      new Grad(-1, 0, 1),
      new Grad(1, 0, -1),
      new Grad(-1, 0, -1),
      new Grad(0, 1, 1),
      new Grad(0, -1, 1),
      new Grad(0, 1, -1),
      new Grad(0, -1, -1),
    ];
    this.p = [
      151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225, 140, 36, 103, 30, 69, 142, 8, 99, 37, 240,
      21, 10, 23, 190, 6, 148, 247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177, 33, 88,
      237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83,
      111, 229, 122, 60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25, 63, 161, 1, 216,
      80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186,
      3, 64, 52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206, 59, 227, 47, 16, 58,
      17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
      129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218, 246, 97, 228, 251, 34, 242, 193,
      238, 210, 144, 12, 191, 179, 162, 241, 81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
      184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93, 222, 114, 67, 29, 24, 72, 243, 141, 128,
      195, 78, 66, 215, 61, 156, 180,
    ];
    this.perm = new Array(512);
    this.gradP = new Array(512);
    this.seed(seed);
  }

  seed(seed: number) {
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;
    for (let i = 0; i < 256; i++) {
      const v = i & 1 ? this.p[i] ^ (seed & 255) : this.p[i] ^ ((seed >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = this.grad3[v % 12];
    }
  }

  fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  lerp(a: number, b: number, t: number): number {
    return (1 - t) * a + t * b;
  }

  perlin2(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xFrac = x - Math.floor(x);
    const yFrac = y - Math.floor(y);

    const n00 = this.gradP[X + this.perm[Y]].dot2(xFrac, yFrac);
    const n01 = this.gradP[X + this.perm[Y + 1]].dot2(xFrac, yFrac - 1);
    const n10 = this.gradP[X + 1 + this.perm[Y]].dot2(xFrac - 1, yFrac);
    const n11 = this.gradP[X + 1 + this.perm[Y + 1]].dot2(xFrac - 1, yFrac - 1);

    const u = this.fade(xFrac);
    return this.lerp(this.lerp(n00, n10, u), this.lerp(n01, n11, u), this.fade(yFrac));
  }
}

interface WavePoint {
  x: number;
  y: number;
  wave: { x: number; y: number };
  cursor: { x: number; y: number; vx: number; vy: number };
}

export interface WavesProps {
  lineColor?: string;
  lineWidth?: number;
  showLine?: boolean;
  backgroundColor?: string;
  waveSpeedX?: number;
  waveSpeedY?: number;
  waveAmpX?: number;
  waveAmpY?: number;
  xGap?: number;
  yGap?: number;
  friction?: number;
  tension?: number;
  maxCursorMove?: number;
  orientation?: 'vertical' | 'horizontal';
  leftImage?: string;
  rightImage?: string;
  glow?: boolean;
  style?: CSSProperties;
  className?: string;
}

const Waves: FC<WavesProps> = ({
  lineColor = '#fff',
  lineWidth = 1.5,
  showLine = true,
  backgroundColor = 'transparent',
  waveSpeedX = 0.0125,
  waveSpeedY = 0.005,
  waveAmpX = 32,
  waveAmpY = 16,
  xGap = 10,
  yGap = 32,
  friction = 0.925,
  tension = 0.005,
  maxCursorMove = 100,
  orientation = 'vertical',
  leftImage,
  rightImage,
  glow = true,
  style = {},
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const boundingRef = useRef<{ width: number; height: number; left: number; top: number }>({
    width: 0,
    height: 0,
    left: 0,
    top: 0,
  });
  const noiseRef = useRef<Noise | null>(null);
  const linesRef = useRef<WavePoint[][]>([]);
  const leftImgRef = useRef<HTMLImageElement | null>(null);
  const rightImgRef = useRef<HTMLImageElement | null>(null);

  const mouseRef = useRef<{
    x: number;
    y: number;
    lx: number;
    ly: number;
    sx: number;
    sy: number;
    v: number;
    vs: number;
    a: number;
    set: boolean;
  }>({
    x: -1000,
    y: -1000,
    lx: -1000,
    ly: -1000,
    sx: -1000,
    sy: -1000,
    v: 0,
    vs: 0,
    a: 0,
    set: false,
  });

  const configRef = useRef({
    lineColor,
    lineWidth,
    showLine,
    backgroundColor,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
    orientation,
    glow,
  });
  const frameIdRef = useRef<number | null>(null);

  useEffect(() => {
    configRef.current = {
      lineColor,
      lineWidth,
      showLine,
      backgroundColor,
      waveSpeedX,
      waveSpeedY,
      waveAmpX,
      waveAmpY,
      friction,
      tension,
      maxCursorMove,
      xGap,
      yGap,
      orientation,
      glow,
    };
  }, [
    lineColor,
    lineWidth,
    showLine,
    backgroundColor,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
    orientation,
    glow,
  ]);

  // Load left (casual) image
  useEffect(() => {
    if (!leftImage) {
      leftImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = leftImage;
    img.onload = () => {
      leftImgRef.current = img;
    };
  }, [leftImage]);

  // Load right (formal) image
  useEffect(() => {
    if (!rightImage) {
      rightImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = rightImage;
    img.onload = () => {
      rightImgRef.current = img;
    };
  }, [rightImage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    if (!noiseRef.current) {
      noiseRef.current = new Noise(Math.random());
    }

    ctxRef.current = canvas.getContext('2d');

    function setSize() {
      if (!container || !canvas) return;
      boundingRef.current = container.getBoundingClientRect();
      canvas.width = boundingRef.current.width || window.innerWidth;
      canvas.height = boundingRef.current.height || window.innerHeight;
    }

    function setLines() {
      const { width, height } = boundingRef.current;
      if (!width || !height) return;
      linesRef.current = [];
      const { orientation: currentOrientation } = configRef.current;

      const pts: WavePoint[] = [];
      const step = 8; // Dense sampling for silky-smooth curve

      if (currentOrientation === 'horizontal') {
        const oWidth = width + 200;
        const totalPoints = Math.ceil(oWidth / step);
        const xStart = (width - step * totalPoints) / 2;
        const yCenter = height / 2;

        for (let i = 0; i <= totalPoints; i++) {
          pts.push({
            x: xStart + step * i,
            y: yCenter,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
          });
        }
      } else {
        // Vertical single wave line
        const oHeight = height + 200;
        const totalPoints = Math.ceil(oHeight / step);
        const yStart = (height - step * totalPoints) / 2;
        const xCenter = width / 2;

        for (let i = 0; i <= totalPoints; i++) {
          pts.push({
            x: xCenter,
            y: yStart + step * i,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
          });
        }
      }
      linesRef.current.push(pts);
    }

    function movePoints(time: number) {
      const lines = linesRef.current;
      const mouse = mouseRef.current;
      const noise = noiseRef.current;
      if (!noise) return;
      const {
        waveSpeedX: speedX,
        waveSpeedY: speedY,
        waveAmpX: ampX,
        waveAmpY: ampY,
        friction: currentFriction,
        tension: currentTension,
        maxCursorMove: maxMove,
        orientation: currentOrientation,
      } = configRef.current;

      const isVert = currentOrientation !== 'horizontal';
      const t = time * 0.001;

      lines.forEach((pts) => {
        pts.forEach((p) => {
          if (isVert) {
            // Vertical wave: undulates smoothly across X (no curls/loops on Y)
            const n1 = noise.perlin2(p.y * 0.0018 + t * speedY * 15, 0);
            const n2 = noise.perlin2(p.y * 0.0042 - t * speedY * 8, 24.7) * 0.35;
            p.wave.x = (n1 + n2) * ampX;
            p.wave.y = 0;

            if (mouse.set) {
              const dx = p.x - mouse.sx;
              const dy = p.y - mouse.sy;
              const dist = Math.hypot(dx, dy);
              const radius = Math.max(160, mouse.vs * 1.8);
              if (dist < radius && dist > 0) {
                const s = 1 - dist / radius;
                const force = s * s;
                const pushDir = dx >= 0 ? 1 : -1;
                const velInfluence = Math.cos(mouse.a) * mouse.vs * 0.35;
                const pushX = (pushDir * 22 + velInfluence) * force;
                p.cursor.vx += pushX * 0.05;
              }
            }

            p.cursor.vx += (0 - p.cursor.x) * currentTension;
            p.cursor.vx *= currentFriction;
            p.cursor.x += p.cursor.vx * 1.5;
            p.cursor.x = Math.min(maxMove, Math.max(-maxMove, p.cursor.x));
            p.cursor.y = 0; // Pure transverse displacement prevents looping/bunching
          } else {
            // Horizontal wave: undulates smoothly across Y (no curls/loops on X)
            const n1 = noise.perlin2(p.x * 0.0018 + t * speedX * 15, 0);
            const n2 = noise.perlin2(p.x * 0.0042 - t * speedX * 8, 24.7) * 0.35;
            p.wave.x = 0;
            p.wave.y = (n1 + n2) * ampY;

            if (mouse.set) {
              const dx = p.x - mouse.sx;
              const dy = p.y - mouse.sy;
              const dist = Math.hypot(dx, dy);
              const radius = Math.max(160, mouse.vs * 1.8);
              if (dist < radius && dist > 0) {
                const s = 1 - dist / radius;
                const force = s * s;
                const pushDir = dy >= 0 ? 1 : -1;
                const velInfluence = Math.sin(mouse.a) * mouse.vs * 0.35;
                const pushY = (pushDir * 22 + velInfluence) * force;
                p.cursor.vy += pushY * 0.05;
              }
            }

            p.cursor.vy += (0 - p.cursor.y) * currentTension;
            p.cursor.vy *= currentFriction;
            p.cursor.y += p.cursor.vy * 1.5;
            p.cursor.y = Math.min(maxMove, Math.max(-maxMove, p.cursor.y));
            p.cursor.x = 0; // Pure transverse displacement prevents looping/bunching
          }
        });
      });
    }

    function moved(point: WavePoint, withCursor = true) {
      const x = point.x + point.wave.x + (withCursor ? point.cursor.x : 0);
      const y = point.y + point.wave.y + (withCursor ? point.cursor.y : 0);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    }

    function drawLines() {
      const { width, height } = boundingRef.current;
      const ctx = ctxRef.current;
      if (!ctx || !width || !height) return;

      ctx.clearRect(0, 0, width, height);

      // 1. Optional background color
      if (configRef.current.backgroundColor && configRef.current.backgroundColor !== 'transparent') {
        ctx.fillStyle = configRef.current.backgroundColor;
        ctx.fillRect(0, 0, width, height);
      }

      const points = linesRef.current[0];
      const pts =
        points && points.length >= 2
          ? points.map((p, idx) => {
              const isEndpoint = idx === 0 || idx === points.length - 1;
              return moved(p, !isEndpoint);
            })
          : [];

      const formalImg = rightImgRef.current;
      const casualImg = leftImgRef.current;
      const isVert = configRef.current.orientation !== 'horizontal';

      // 2. Render Avatar Split via the Dynamic Wave Mask
      if (formalImg && casualImg && pts.length >= 2) {
        const imgAspect = formalImg.naturalWidth / (formalImg.naturalHeight || 1);
        const drawH = Math.min(height * 0.94, 940);
        const drawW = drawH * imgAspect;
        const drawX = (width - drawW) / 2;
        const drawY = (height - drawH) / 2;

        // Draw Formal (Right side)
        ctx.save();
        ctx.drawImage(formalImg, drawX, drawY, drawW, drawH);
        ctx.restore();

        // Draw Casual (Left side) clipped precisely to the dynamic wave path
        ctx.save();
        ctx.beginPath();
        if (isVert) {
          // Clip left side of the vertical wave
          ctx.moveTo(0, 0);
          ctx.lineTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const xc = (pts[i].x + pts[i + 1].x) / 2;
            const yc = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
          ctx.lineTo(0, height);
          ctx.closePath();
        } else {
          // Clip top side of the horizontal wave
          ctx.moveTo(0, 0);
          ctx.lineTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const xc = (pts[i].x + pts[i + 1].x) / 2;
            const yc = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
          ctx.lineTo(width, 0);
          ctx.closePath();
        }
        ctx.clip();
        ctx.drawImage(casualImg, drawX, drawY, drawW, drawH);
        ctx.restore();
      }

      // 3. Draw the glowing Wave Seam line on top (if enabled)
      if (
        configRef.current.showLine !== false &&
        configRef.current.lineColor &&
        configRef.current.lineColor !== 'transparent' &&
        (configRef.current.lineWidth ?? 1.5) > 0 &&
        pts.length >= 2
      ) {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = configRef.current.lineColor;
        ctx.lineWidth = configRef.current.lineWidth || 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (configRef.current.glow) {
          ctx.shadowColor = configRef.current.lineColor;
          ctx.shadowBlur = 8;
        }

        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
        ctx.restore();
      }
    }

    function tick(t: number) {
      const mouse = mouseRef.current;
      if (mouse.set) {
        mouse.sx += (mouse.x - mouse.sx) * 0.1;
        mouse.sy += (mouse.y - mouse.sy) * 0.1;
        const dx = mouse.x - mouse.lx;
        const dy = mouse.y - mouse.ly;
        const d = Math.hypot(dx, dy);
        mouse.v = d;
        mouse.vs += (d - mouse.vs) * 0.1;
        mouse.vs = Math.min(100, mouse.vs);
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.a = Math.atan2(dy, dx);
      }

      movePoints(t);
      drawLines();
      frameIdRef.current = requestAnimationFrame(tick);
    }

    function onResize() {
      setSize();
      setLines();
    }

    function updateMouse(clientX: number, clientY: number) {
      const mouse = mouseRef.current;
      const b = boundingRef.current;
      mouse.x = clientX - b.left;
      mouse.y = clientY - b.top;
      if (!mouse.set) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.set = true;
      }
    }

    function onMouseMove(e: MouseEvent) {
      updateMouse(e.clientX, e.clientY);
    }

    function onTouchMove(e: TouchEvent) {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        updateMouse(touch.clientX, touch.clientY);
      }
    }

    setSize();
    setLines();
    frameIdRef.current = requestAnimationFrame(tick);

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      if (frameIdRef.current !== null) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`waves ${className}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        margin: 0,
        padding: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor,
        ...style,
      }}
    >
      <canvas ref={canvasRef} className="waves-canvas" />
    </div>
  );
};

export default Waves;
