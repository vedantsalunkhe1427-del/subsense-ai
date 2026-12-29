import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

interface Props {
  id: string;
  num: string;
  label: string;
  watermark: string;
  subtitle?: string;
  children: ReactNode;
}

/**
 * Scroll-linked editorial chapter transition wrapper for interactive sections 07–11.
 * Combines Stratzi.ai's dark hairline aesthetic with zee-x-fifa-case-study.vercel.app's
 * post-timeline choreography: blur-to-sharp Z-depth settle, editorial numbered divider,
 * subtle 3D pointer tilt on inner panels, and drifting watermark parallax.
 */
export default function StratziChapterTransition({
  id,
  num,
  label,
  watermark,
  subtitle,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    mass: 0.38,
  });

  // Depth-inspired entrance: lift + scale settle + blur-to-sharp feel
  const contentOpacity = useTransform(smoothP, [0, 0.13, 0.87, 1], [0.16, 1, 1, 0.32]);
  const contentY = useTransform(smoothP, [0, 0.15, 0.85, 1], [52, 0, 0, -30]);
  const contentScale = useTransform(smoothP, [0, 0.15, 0.88, 1], [0.972, 1, 1, 0.99]);
  const contentBlur = useTransform(smoothP, [0, 0.12, 0.88, 1], ['blur(5px)', 'blur(0px)', 'blur(0px)', 'blur(3px)']);

  // Editorial top hairline sweep
  const lineScaleX = useTransform(smoothP, [0.02, 0.24], [0, 1]);

  // Drifting watermark parallax
  const watermarkY = useTransform(smoothP, [0, 1], [80, -80]);
  const watermarkOpacity = useTransform(smoothP, [0, 0.2, 0.8, 1], [0, 0.036, 0.036, 0]);

  // Attach subtle 3D pointer tilt (matching zee-x-fifa-case-study.vercel.app tiltCards)
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>('.stratzi-panel-hover'));
    const cleanups: (() => void)[] = [];
    const MAX = 4.2;

    targets.forEach((el) => {
      el.classList.add('dz-tilt');
      let raf = 0;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        const ry = px * MAX * 2;
        const rx = -py * MAX * 2;
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = 0;
            el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
          });
        }
      };
      const onLeave = () => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        el.style.transform = '';
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        if (raf) cancelAnimationFrame(raf);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        el.classList.remove('dz-tilt');
        el.style.transform = '';
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <motion.section
      ref={ref}
      id={id}
      className="relative scroll-mt-24 pt-16 pb-20 sm:pt-20 sm:pb-24 overflow-x-clip"
    >
      {/* Editorial numbered section divider matching zee-x-fifa-case-study.vercel.app */}
      <motion.div
        initial={{ opacity: 0, x: -18 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mb-10 flex items-center gap-3.5"
      >
        <span className="sec-divider-badge">{num}</span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#189f95] whitespace-nowrap">
          {label}
        </span>
        <div className="flex-1 h-[2px] rounded-full bg-[#222222] overflow-hidden">
          <motion.div
            aria-hidden="true"
            style={{ scaleX: lineScaleX, transformOrigin: 'left' }}
            className="h-full w-full bg-gradient-to-r from-[#189f95] via-[#21b3a8] to-transparent"
          />
        </div>
        {subtitle && (
          <span className="hidden md:inline text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] whitespace-nowrap">
            {subtitle}
          </span>
        )}
      </motion.div>

      {/* Drifting oversized Stratzi background watermark */}
      <motion.div
        aria-hidden="true"
        style={{ y: watermarkY, opacity: watermarkOpacity }}
        className="pointer-events-none select-none absolute top-14 right-0 sm:right-4 font-bold uppercase tracking-[0.06em] text-[56px] sm:text-[104px] lg:text-[148px] leading-none text-white whitespace-nowrap z-0"
      >
        {watermark}
      </motion.div>

      {/* Depth-settled chapter body */}
      <motion.div
        style={{
          opacity: contentOpacity,
          y: contentY,
          scale: contentScale,
          filter: contentBlur,
        }}
        className="relative z-10 will-change-transform"
      >
        {children}
      </motion.div>
    </motion.section>
  );
}
