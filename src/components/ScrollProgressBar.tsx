import { useEffect, useRef } from 'react';

interface ScrollProgressBarProps {
  pageKey?: string;
}

export default function ScrollProgressBar({ pageKey }: ScrollProgressBarProps) {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof window === 'undefined') return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let cur = 0;
    let target = 0;
    let rafId = 0;

    const computeTarget = () => {
      const docHeight = document.documentElement.scrollHeight;
      const vh = window.innerHeight || 800;
      const maxScroll = Math.max(0, docHeight - vh);
      const scrollY = window.scrollY || window.pageYOffset || 0;
      target = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    };

    const applyBar = (value: number) => {
      bar.style.transform = `translate3d(0, 0, 0) scaleX(${value.toFixed(4)})`;
    };

    const tick = () => {
      rafId = 0;
      computeTarget();
      if (reducedMotion) {
        cur = target;
        applyBar(cur);
        return;
      }
      const diff = target - cur;
      if (Math.abs(diff) < 0.001) {
        cur = target;
        applyBar(cur);
        return;
      }
      cur += diff * 0.18;
      applyBar(cur);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    scheduleTick();
    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
    };
  }, [pageKey]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: 'translate3d(0, 0, 0) scaleX(0)' }}
        className="h-full w-full origin-left bg-emerald-600 dark:bg-emerald-400"
      />
    </div>
  );
}
