import React, { useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import type { PageRoute } from '../types';

const HAND_SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261030_025250_100df7b8-31fd-4614-aa4a-c1b7d5b6b273.png&w=1600&q=85';

// 2x2 sheet fractions [x, y, w, h]
const SRC_RECTS = {
  LA: [0, 0.06, 0.47, 0.4] as const,
  RA: [0.53, 0.06, 0.47, 0.4] as const,
  LB: [0, 0.55, 0.47, 0.4] as const,
  RB: [0.53, 0.55, 0.47, 0.4] as const,
};

const LOOP_SECONDS = 20;
const LEVELS = [0, 0.26, 0.52, 0.78, 1];

function fract(x: number): number {
  return x - Math.floor(x);
}

function hash(a: number, b: number): number {
  return fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function mixAt(t: number, on: number, off: number, dur: number): number {
  return smooth(on, on + dur, t) * (1 - smooth(off, off + dur, t));
}

interface TileSet {
  LA: HTMLCanvasElement;
  RA: HTMLCanvasElement;
  LB: HTMLCanvasElement;
  RB: HTMLCanvasElement;
}

interface DotMatrixHandsHeroProps {
  onEnterBuyer: () => void;
  onEnterSeller: () => void;
}

declare global {
  interface Window {
    __render?: (t: number) => void;
  }
}

export const DotMatrixHandsHero: React.FC<DotMatrixHandsHeroProps> = ({
  onEnterBuyer,
  onEnterSeller,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { navigate, currentUser, openLogin } = useStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fA = document.createElement('canvas');
    const fB = document.createElement('canvas');
    const cA = fA.getContext('2d', { willReadFrequently: true });
    const cB = fB.getContext('2d', { willReadFrequently: true });
    if (!cA || !cB) return;

    let W = 0;
    let H = 0;
    let DPR = 1;
    let step = 7;
    let rowStep = 14.35;
    let cols = 0;
    let rows = 0;
    let R = 3.2;
    let seeds = new Float32Array(0);
    let tiles: TileSet | null = null;
    let rafId = 0;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width || window.innerWidth);
      H = Math.max(1, rect.height || window.innerHeight);
      DPR = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      step = Math.max(5, W / 205);
      rowStep = step * 2.05;
      cols = Math.ceil(W / step);
      rows = Math.ceil(H / rowStep);
      R = step * 0.46;

      fA.width = cols;
      fA.height = rows;
      fB.width = cols;
      fB.height = rows;

      seeds = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        const rowBias = hash(j * 3.1, 7.7);
        for (let i = 0; i < cols; i++) {
          seeds[j * cols + i] = 0.55 * hash(i, j) + 0.45 * rowBias;
        }
      }
    };

    const makeTile = (
      img: HTMLImageElement,
      rect: readonly [number, number, number, number]
    ): HTMLCanvasElement => {
      const sx = rect[0] * img.naturalWidth;
      const sy = rect[1] * img.naturalHeight;
      const sw = rect[2] * img.naturalWidth;
      const sh = rect[3] * img.naturalHeight;
      const tw = 420;
      const th = Math.max(1, Math.round((tw * sh) / sw));
      const c = document.createElement('canvas');
      c.width = tw;
      c.height = th;
      const tctx = c.getContext('2d');
      if (tctx) {
        tctx.imageSmoothingEnabled = true;
        tctx.imageSmoothingQuality = 'high';
        tctx.fillStyle = '#ffffff';
        tctx.fillRect(0, 0, tw, th);
        tctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
      }
      return c;
    };

    const drawHand = (
      target: CanvasRenderingContext2D,
      tile: HTMLCanvasElement,
      isLeft: boolean,
      a: number
    ) => {
      const portrait = H > W;
      const ph = isLeft ? 0 : Math.PI;
      const hw = W * (portrait ? 0.66 : 0.53);
      const hh = hw * ((0.4 * 1520) / (0.47 * 2688));
      const cy = H * (portrait ? 0.66 : 0.54);

      const reach =
        (0.035 * Math.sin(a + ph) + 0.012 * Math.sin(2 * a + 1.3 + ph)) * W;
      const scale = 1 + 0.07 * Math.sin(a + 0.9 + ph);
      const rot = (isLeft ? 1 : -1) * 0.045 * Math.sin(a + 2.1 + ph);

      const x = isLeft ? reach - W * 0.045 : W - hw + W * 0.045 - reach;
      const pivotX = isLeft ? 0 : W;

      target.save();
      target.scale(cols / W, rows / H);
      target.translate(pivotX, cy);
      target.rotate(rot);
      target.scale(scale, scale);
      target.translate(-pivotX, -cy);
      target.drawImage(tile, x, cy - hh / 2, hw, hh);
      target.restore();
    };

    const render = (rawT: number) => {
      if (disposed) return;
      const t = ((rawT % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (!tiles) return;

      const a = (2 * Math.PI * t) / LOOP_SECONDS;

      cA.fillStyle = '#ffffff';
      cA.fillRect(0, 0, cols, rows);
      cB.fillStyle = '#ffffff';
      cB.fillRect(0, 0, cols, rows);

      drawHand(cA, tiles.LA, true, a);
      drawHand(cA, tiles.RA, false, a);
      drawHand(cB, tiles.LB, true, a);
      drawHand(cB, tiles.RB, false, a);

      const dA = cA.getImageData(0, 0, cols, rows).data;
      const dB = cB.getImageData(0, 0, cols, rows).data;

      const mL = mixAt(t, 6.2, 14.6, 1.6);
      const mR = mixAt(t, 2.4, 10.4, 1.6);
      const tick = Math.floor(t * 7);
      const portrait = H > W;
      const halfCols = cols / 2;
      const qWidth = portrait ? 0.44 : 0.2;
      const qCenterY = portrait ? 0.33 : 0.385;

      ctx.fillStyle = '#0d0d0d';

      for (let j = 0; j < rows; j++) {
        let shift = 0;
        if (hash(j, tick) > 0.965) {
          shift = Math.round((hash(tick, j) - 0.5) * 8);
        }
        const y = (j + 0.5) * rowStep;
        const ey = (y / H - qCenterY) / 0.085;
        const rowOffset = j * cols;

        for (let i = 0; i < cols; i++) {
          const isLeft = i < halfCols;
          const m = isLeft ? mL : mR;
          const seed = seeds[rowOffset + i];
          const useB = seed < m;

          const si = clamp(i - shift, 0, cols - 1);
          const idx = (rowOffset + si) * 4;
          const lum = (useB ? dB[idx] : dA[idx]) / 255;

          let v = clamp((1 - lum - 0.16) / 0.42, 0, 1);
          if (v <= 0) continue;

          // Pose-switch crackle front
          if (m > 0.001 && m < 0.999) {
            const dist = Math.abs(seed - m);
            if (dist < 0.12) {
              v *= dist / 0.12;
              if (hash(i + tick, j) <= 0.4) {
                v *= 0.3;
              }
            }
          }

          // Subtle LED shimmer
          v *= 0.86 + 0.14 * Math.sin(t * 3.2 + seed * 40);

          // Center fade so fingertips dissolve cleanly before the CTA
          const cx = Math.abs((i + 0.5) / cols - 0.5);
          v *= smooth(0.035, 0.11, cx);

          // Copy quiet zone behind subline
          const ex = cx / qWidth;
          v *= smooth(0.85, 1.25, Math.hypot(ex, ey));

          // Quantise to 5 crisp LED sizes
          let chosen = 0;
          for (let k = LEVELS.length - 1; k >= 1; k--) {
            if (v >= LEVELS[k] - 0.13) {
              chosen = LEVELS[k];
              break;
            }
          }
          if (chosen === 0) continue;

          const radius = chosen === LEVELS[1] ? R * 0.38 : R * chosen;
          const x = (i + 0.5) * step;

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.__render = render;

    const t0 = performance.now();

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      tiles = {
        LA: makeTile(img, SRC_RECTS.LA),
        RA: makeTile(img, SRC_RECTS.RA),
        LB: makeTile(img, SRC_RECTS.LB),
        RB: makeTile(img, SRC_RECTS.RB),
      };
      const tickFrame = (now: number) => {
        if (disposed) return;
        render((now - t0) / 1000);
        rafId = requestAnimationFrame(tickFrame);
      };
      rafId = requestAnimationFrame(tickFrame);
    };
    img.src = HAND_SHEET_URL;

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (window.__render === render) {
        delete window.__render;
      }
    };
  }, []);

  const navLinks: { label: string; route: PageRoute }[] = [
    { label: 'Cars', route: 'cars' },
    { label: 'School Items', route: 'school' },
    { label: 'Demand Board', route: 'requests' },
    { label: 'Seller Portal', route: 'seller' },
  ];

  const partnerLogos = [
    {
      name: 'DeccanAuto',
      path: 'M10 2a8 8 0 100 16 8 8 0 000-16zm0 3a5 5 0 110 10 5 5 0 010-10zm0 3a2 2 0 100 4 2 2 0 000-4z',
    },
    {
      name: 'CampusWeave',
      path: 'M10 1l8 3.5v5.5c0 4.8-3.4 8.2-8 9-4.6-.8-8-4.2-8-9V4.5zM10 5.2L5 7.4v2.7c0 2.9 2 5.2 5 5.9 3-.7 5-3 5-5.9V7.4z',
    },
    {
      name: 'VoltDrive',
      path: 'M11.5 1L3 11.5h6L8.5 19 17 8.5h-6z',
    },
    {
      name: 'VidyaBooks',
      path: 'M2 4c2.8-1 5.5-.5 8 1.2C12.5 3.5 15.2 3 18 4v12c-2.8-1-5.5-.5-8 1.2-2.5-1.7-5.2-2.2-8-1.2z',
    },
    {
      name: 'ApexMotors',
      path: 'M1 17L7 6l3 5 3-7 6 13z',
    },
    {
      name: 'ScholarHub',
      path: 'M10 1l9 4-9 4-9-4zm-9 8l9 4 9-4v3l-9 4-9-4zm0 5l9 4 9-4v2l-9 4-9-4z',
    },
  ];

  return (
    <section
      className="hero relative h-screen min-h-[660px] w-full overflow-hidden"
      style={{ backgroundColor: '#f7f7f5' }}
    >
      {/* Live LED dot-matrix reaching hands canvas */}
      <canvas
        ref={canvasRef}
        id="dots"
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />

      {/* Minimalist Top Navigation */}
      <nav
        aria-label="Primary navigation"
        className="relative z-[3] flex items-center justify-between px-[18px] pt-[22px] text-[13.5px] md:justify-center md:gap-[clamp(18px,2.6vw,40px)] md:px-6 md:pt-[36px]"
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-[8px] text-[15px] font-semibold tracking-[-0.01em] text-[#111111] transition-opacity hover:opacity-80 md:mr-[10px]"
        >
          <svg
            width="16"
            height="18"
            viewBox="0 0 16 18"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1 3h14v3H1zM1 8h11v3H1zM1 13h14v3H1z" opacity="0.28" />
            <path d="M3 1.5h3v15H3zM6 9c2.6-1 4.4-3.6 5.2-7.5H14c-.8 4.4-2.5 7-5 7.5 2.5.5 4.2 3.1 5 7.5h-2.8C10.4 12.6 8.6 10 6 9z" />
          </svg>
          <span>CollectiveBuy</span>
        </button>

        {/* Nav links (hidden <=760px per spec) */}
        <div className="hidden items-center gap-[clamp(18px,2.6vw,40px)] md:flex">
          {navLinks.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              className="text-[13.5px] text-[#3a3a3a] transition-colors duration-200 hover:text-black"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Sign In / Profile Pill */}
        {currentUser ? (
          <button
            type="button"
            onClick={() => navigate('login')}
            className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-[18px] py-[9px] text-[13px] font-medium text-white transition-transform duration-[250ms] hover:-translate-y-px md:ml-[10px]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                currentUser.role === 'seller' ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            <span>{currentUser.name.split(' ')[0]}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openLogin({ returnTo: 'home' })}
            className="rounded-full bg-[#111111] px-[21px] py-[10px] text-[13.5px] font-medium text-white transition-transform duration-[250ms] hover:-translate-y-px md:ml-[10px]"
          >
            Sign In
          </button>
        )}
      </nav>

      {/* Center Copy Block */}
      <div className="pointer-events-none absolute left-1/2 top-[20%] z-[3] w-[min(92vw,720px)] -translate-x-1/2 text-center md:top-[24.5%]">
        <h1 className="font-display text-[clamp(38px,3.75vw,68px)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111]">
          <span className="block text-[#9a9a9a]">Pool Together</span>
          Lowest Price.
        </h1>

        <p className="mx-auto mt-[20px] max-w-[360px] text-[clamp(13px,1.02vw,15.5px)] leading-[1.4] text-[#7b7b7b]">
          Buyers unite for cars and school items. Dealers compete with MOQ and lowest bids.
        </p>

        <div className="pointer-events-auto mt-[clamp(30px,3.2vw,46px)] flex flex-col items-center gap-3.5">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="cb-hero-cta">
              <button
                type="button"
                onClick={onEnterBuyer}
                className="cb-hero-cta-btn min-w-[160px]"
              >
                Enter as Buyer
              </button>
            </div>
            <button
              type="button"
              onClick={onEnterSeller}
              className="inline-flex min-w-[160px] items-center justify-center rounded-full border border-[#d6d6d0] bg-white/90 px-[22px] py-[11px] text-[13.5px] font-medium text-[#111111] backdrop-blur-sm transition-all duration-200 hover:-translate-y-px hover:border-[#111111] hover:bg-white"
            >
              Seller Portal
            </button>
          </div>

          <div className="flex items-center gap-4 text-[12px] text-[#7b7b7b]">
            <button
              type="button"
              onClick={() => navigate('cars')}
              className="transition-colors hover:text-[#111111]"
            >
              Cars
            </button>
            <span className="text-[#c5c5c0]">·</span>
            <button
              type="button"
              onClick={() => navigate('school')}
              className="transition-colors hover:text-[#111111]"
            >
              School Items
            </button>
            <span className="text-[#c5c5c0]">·</span>
            <button
              type="button"
              onClick={() => navigate('requests')}
              className="transition-colors hover:text-[#111111]"
            >
              Demand Board
            </button>
          </div>
        </div>
      </div>

      {/* Partner Logos */}
      <div className="absolute bottom-[clamp(28px,6vh,64px)] z-[3] flex w-full flex-wrap items-center justify-center gap-x-[24px] gap-y-[14px] px-4 text-[13px] font-medium tracking-[-0.01em] text-[#8d8d8d] md:gap-[clamp(26px,4.6vw,66px)] md:text-[clamp(14px,1.18vw,17px)]">
        {partnerLogos.map((logo) => (
          <div key={logo.name} className="inline-flex items-center gap-[7px]">
            <svg
              width="17"
              height="17"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={logo.path} />
            </svg>
            <span>{logo.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
