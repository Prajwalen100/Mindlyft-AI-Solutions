import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Cpu, Sparkles } from 'lucide-react';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-[#5F37D7] to-[#447FE7]"
      style={{ scaleX }}
    />
  );
}

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  yOffset?: number;
}

export function Reveal({ children, delay = 0, className = '', yOffset = 20 }: RevealProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset, scale: 0.99 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: yOffset, scale: 0.99 }}
      transition={{
        duration: 0.68,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface KineticHeadlineProps {
  text: string;
  highlightText?: string;
  className?: string;
  as?: 'h1' | 'h2';
  darkSurface?: boolean;
  italicHighlight?: boolean;
  stackHighlight?: boolean;
  immediate?: boolean;
}

export function KineticHeadline({
  text,
  highlightText,
  className = '',
  as = 'h1',
  darkSurface = true,
  italicHighlight = false,
  stackHighlight = false,
  immediate,
}: KineticHeadlineProps) {
  const prefersReduced = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const inView = useInView(headingRef, { once: true, amount: 0.01 });
  const shouldAnimateNow = (immediate ?? as === 'h1') || inView;

  const words = text.split(' ');
  const highlightWords = highlightText ? highlightText.split(' ') : [];

  const gradientClass = darkSurface
    ? 'bg-gradient-to-r from-[#5F37D7] via-[#447FE7] to-[#98BAFF] animate-gradient-text bg-clip-text text-transparent'
    : 'bg-gradient-to-r from-[#5F37D7] via-[#447FE7] to-[#5F37D7] animate-gradient-text bg-clip-text text-transparent';

  if (prefersReduced) {
    const Tag = as;
    return (
      <Tag className={className}>
        <span>{text}</span>
        {stackHighlight ? <br /> : ' '}
        {highlightText && (
          <span className={`${gradientClass} ${italicHighlight ? 'italic font-semibold pr-[0.06em]' : ''}`}>
            {highlightText}
          </span>
        )}
      </Tag>
    );
  }

  const Tag = as;

  return (
    <Tag ref={headingRef} className={className}>
      {words.map((word, i) => (
        <span
          key={`w-${i}`}
          className={`inline-block overflow-hidden align-bottom pb-[0.04em] ${
            i < words.length - 1 ? 'mr-[0.25em]' : stackHighlight ? '' : 'mr-[0.25em]'
          }`}
        >
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={shouldAnimateNow ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
            transition={{
              duration: 0.65,
              delay: i * 0.045,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
      {stackHighlight && highlightText && (
        <>
          <br />
          <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
            <motion.span
              className={`inline-block ${gradientClass} ${
                italicHighlight ? 'italic font-semibold pr-[0.08em]' : ''
              }`}
              initial={{ y: '105%', opacity: 0 }}
              animate={shouldAnimateNow ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
              transition={{
                duration: 0.72,
                delay: words.length * 0.045,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {highlightText}
            </motion.span>
          </span>
        </>
      )}
      {!stackHighlight &&
        highlightWords.map((word, j) => (
          <span
            key={`hw-${j}`}
            className={`inline-block overflow-hidden align-bottom pb-[0.04em] ${
              j < highlightWords.length - 1 ? 'mr-[0.25em]' : ''
            }`}
          >
            <motion.span
              className={`inline-block ${gradientClass} ${
                italicHighlight ? 'italic font-semibold pr-[0.08em]' : ''
              }`}
              initial={{ y: '105%', opacity: 0 }}
              animate={shouldAnimateNow ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
              transition={{
                duration: 0.68,
                delay: (words.length + j) * 0.045,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
    </Tag>
  );
}

interface SectionKickerProps {
  children: React.ReactNode;
  dark?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionKicker({
  children,
  dark = false,
  align = 'left',
  className = '',
}: SectionKickerProps) {
  const isCenter = align === 'center';
  return (
    <div
      className={`inline-flex items-center gap-3 ${
        isCenter ? 'justify-center mx-auto' : ''
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-8 sm:w-10 h-[3px] rounded-full shrink-0 ${
          dark
            ? 'bg-gradient-to-r from-[#8D6BFF] via-[#447FE7] to-[#6EE7FF] shadow-[0_0_14px_rgba(110,231,255,0.7)]'
            : 'bg-gradient-to-r from-[#5F37D7] to-[#447FE7]'
        }`}
      />
      <span
        className={`font-display font-bold text-sm sm:text-base tracking-[0.05em] bg-clip-text text-transparent ${
          dark
            ? 'bg-gradient-to-r from-[#C4B5FD] via-[#6EE7FF] to-[#93C5FD]'
            : 'bg-gradient-to-r from-[#5F37D7] via-[#447FE7] to-[#2563EB]'
        }`}
      >
        {children}
      </span>
      {isCenter && (
        <span
          aria-hidden="true"
          className={`w-8 sm:w-10 h-[3px] rounded-full shrink-0 ${
            dark
              ? 'bg-gradient-to-l from-[#8D6BFF] via-[#447FE7] to-[#6EE7FF] shadow-[0_0_14px_rgba(110,231,255,0.7)]'
              : 'bg-gradient-to-l from-[#5F37D7] to-[#447FE7]'
          }`}
        />
      )}
    </div>
  );
}

interface SectionHeadingProps {
  kicker: string;
  title: string;
  highlight?: string;
  description?: string;
  dark?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  highlight,
  description,
  dark = false,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const prefersReduced = useReducedMotion();
  const isCenter = align === 'center';
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  return (
    <div ref={ref} className={`${isCenter ? 'text-center mx-auto' : ''} ${className}`}>
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={prefersReduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-flex items-center gap-3 mb-4 ${isCenter ? 'justify-center' : ''}`}
      >
        <motion.span
          initial={prefersReduced ? false : { scaleX: 0 }}
          animate={prefersReduced || inView ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={`w-8 sm:w-10 h-[3px] rounded-full origin-left shrink-0 ${
            dark
              ? 'bg-gradient-to-r from-[#8D6BFF] via-[#447FE7] to-[#6EE7FF] shadow-[0_0_14px_rgba(110,231,255,0.7)]'
              : 'bg-gradient-to-r from-[#5F37D7] to-[#447FE7]'
          }`}
        />
        <span
          className={`font-display font-bold text-sm sm:text-base tracking-[0.05em] bg-clip-text text-transparent ${
            dark
              ? 'bg-gradient-to-r from-[#C4B5FD] via-[#6EE7FF] to-[#93C5FD]'
              : 'bg-gradient-to-r from-[#5F37D7] via-[#447FE7] to-[#2563EB]'
          }`}
        >
          {kicker}
        </span>
        {isCenter && (
          <motion.span
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={prefersReduced || inView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`w-8 sm:w-10 h-[3px] rounded-full origin-right shrink-0 ${
              dark
                ? 'bg-gradient-to-l from-[#8D6BFF] via-[#447FE7] to-[#6EE7FF] shadow-[0_0_14px_rgba(110,231,255,0.7)]'
                : 'bg-gradient-to-l from-[#5F37D7] to-[#447FE7]'
            }`}
          />
        )}
      </motion.div>

      <KineticHeadline
        as="h2"
        text={title}
        highlightText={highlight}
        darkSurface={dark}
        className={`font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] tracking-tight ${
          dark ? 'text-white' : 'text-[#0B0F26]'
        }`}
      />

      {description && (
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={prefersReduced || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className={`mt-4 text-base sm:text-lg leading-relaxed ${
            isCenter ? 'max-w-2xl mx-auto' : 'max-w-2xl'
          } ${dark ? 'text-white/75' : 'text-[#525B7A]'}`}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}

const ROTATING_DISCIPLINES = [
  'Artificial Intelligence',
  'Autonomous Robotics',
  'Aerial UAV Systems',
  'Intelligent Automation',
  'Enterprise Software',
];

export function KineticDisciplineTicker() {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % ROTATING_DISCIPLINES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  return (
    <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#B4C6FF] mb-5">
      <Sparkles className="w-3.5 h-3.5 text-[#5F37D7] shrink-0" />
      <span className="text-[#99B5FF]">MindLyft AI</span>
      <span aria-hidden="true" className="text-white/30">
        ·
      </span>
      <div className="relative h-4 overflow-hidden min-w-[215px]">
        <AnimatePresence mode="wait">
          <motion.span
            key={ROTATING_DISCIPLINES[index]}
            initial={prefersReduced ? false : { y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={prefersReduced ? undefined : { y: '-100%', opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="block leading-4 bg-gradient-to-r from-white to-[#447FE7] bg-clip-text text-transparent"
          >
            {ROTATING_DISCIPLINES[index]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}

export function SpotlightCard({ children, className = '', dark = false }: SpotlightCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 24 });

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${
    dark ? 'rgba(68, 127, 231, 0.22)' : 'rgba(95, 55, 215, 0.09)'
  }, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);

    const normX = (x / rect.width - 0.5) * 2;
    const normY = (y / rect.height - 0.5) * 2;
    rotateX.set(-normY * 3.2);
    rotateY.set(normX * 3.2);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transformPerspective: 1000,
              rotateX,
              rotateY,
            }
      }
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
          style={{ background: spotlightBg }}
        />
      )}
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </motion.div>
  );
}

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SmartImage({ src, alt, className = '', fallbackTitle }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#5F37D7]/15 via-[#447FE7]/10 to-white p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#5F37D7] to-[#447FE7] text-white flex items-center justify-center mb-3 shadow-sm">
          <Cpu className="w-6 h-6" />
        </div>
        <span className="text-sm font-semibold text-[#0B0F26]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      loading="lazy"
      className={className}
    />
  );
}
