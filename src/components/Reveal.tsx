import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';

export type RevealFx = 'up' | 'left' | 'right' | 'zoom';

interface RevealProps {
  children: ReactNode;
  fx?: RevealFx;
  index?: number;
  className?: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getTransform(fx: RevealFx, progress: number): string {
  const inv = 1 - progress;
  switch (fx) {
    case 'left':
      return `translate3d(${(-70 * inv).toFixed(2)}px, 0, 0)`;
    case 'right':
      return `translate3d(${(70 * inv).toFixed(2)}px, 0, 0)`;
    case 'zoom': {
      const scale = 0.9 + 0.1 * progress;
      return `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
    }
    case 'up':
    default:
      return `translate3d(0, ${(56 * inv).toFixed(2)}px, 0)`;
  }
}

export default function Reveal({
  children,
  fx = 'up',
  index = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    let cur = 0;
    let target = 0;
    let rafId = 0;

    const computeTarget = () => {
      const vh = window.innerHeight || 800;
      const docHeight = document.documentElement.scrollHeight;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(0, docHeight - vh);

      const currentYShift = fx === 'up' ? (1 - cur) * 56 : 0;
      const rectTop = el.getBoundingClientRect().top - currentYShift;

      let raw = clamp(
        (vh * 0.96 - index * 46 - rectTop) / (vh * 0.3),
        0,
        1
      );

      // Ensure elements near the bottom of the page reach full visibility at max scroll
      if (maxScroll <= 2) {
        raw = 1;
      } else {
        const remaining = maxScroll - scrollY;
        if (remaining < 72 && rectTop < vh) {
          const threshold = Math.max(16, 72 - index * 8);
          const bottomBoost = clamp((threshold - remaining) / threshold, 0, 1);
          raw = Math.max(raw, bottomBoost);
        }
      }

      target = easeOutCubic(raw);
    };

    const applyStyle = (value: number) => {
      el.style.opacity = value.toFixed(3);
      el.style.transform = getTransform(fx, value);
    };

    const tick = () => {
      rafId = 0;
      computeTarget();
      const diff = target - cur;
      if (Math.abs(diff) < 0.002) {
        cur = target;
        applyStyle(cur);
        return;
      }
      cur += diff * 0.14;
      applyStyle(cur);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applyStyle(0);
    scheduleTick();

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(() => scheduleTick(), {
        threshold: [0, 0.05, 0.2],
      });
      observer.observe(el);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
      observer?.disconnect();
    };
  }, [fx, index]);

  const initialStyle: CSSProperties = prefersReducedMotion
    ? { opacity: 1, transform: 'none' }
    : {
        opacity: 0,
        transform: getTransform(fx, 0),
        willChange: 'opacity, transform',
      };

  return (
    <div ref={ref} style={initialStyle} className={className}>
      {children}
    </div>
  );
}
