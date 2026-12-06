import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SectionHeading } from './MotionPrimitives';

interface AvatarAppearance {
  voiceGender: 'male' | 'female';
  voicePitch: number;
  voiceRate: number;
  skinBase: string;
  skinHighlight: string;
  skinShadow: string;
  hairColor: string;
  hairStyle: 'short-textured' | 'parted-waves' | 'swept-silver' | 'sleek-bob' | 'tied-elegant';
  facialHair: boolean;
  glasses: boolean;
  suitColor: string;
  suitLapel: string;
  shirtColor: string;
  lipColor: string;
  studioAccent: string;
}

interface ClientReviewItem {
  id: string;
  name: string;
  role: string;
  company: string;
  initials: string;
  outcomeHighlight: string;
  durationLabel: string;
  durationSeconds: number;
  quote: string;
  avatar: AvatarAppearance;
}

const CLIENT_REVIEWS: ClientReviewItem[] = [
  {
    id: 'prakior-solutions',
    name: 'Kartikey Vyas',
    role: 'Founder',
    company: 'Prakior Solutions',
    initials: 'KV',
    outcomeHighlight: 'AI Support Transformation',
    durationLabel: '00:14',
    durationSeconds: 14,
    quote:
      "MindLyft AI didn't just implement a solution—they transformed our entire customer support operation. The AI chatbot handles complex queries with remarkable accuracy, and our team can now focus on high-value interactions.",
    avatar: {
      voiceGender: 'male',
      voicePitch: 0.94,
      voiceRate: 0.97,
      skinBase: '#C88D68',
      skinHighlight: '#DFA580',
      skinShadow: '#9A6342',
      hairColor: '#191C28',
      hairStyle: 'short-textured',
      facialHair: true,
      glasses: false,
      suitColor: '#1B223C',
      suitLapel: '#273157',
      shirtColor: '#EEF2FF',
      lipColor: '#8F5046',
      studioAccent: '#447FE7',
    },
  },
  {
    id: 'devionx-tech',
    name: 'Ajay Bade',
    role: 'Founder',
    company: 'DevionX Technologies',
    initials: 'AB',
    outcomeHighlight: 'SLMs & Workflow Efficiency',
    durationLabel: '00:13',
    durationSeconds: 13,
    quote:
      'MindLyft AI expertise in Small Language Models and automation helped us deliver next-generation AI solutions with significantly higher efficiency and lower operational costs. Their strategic approach transformed our workflow capabilities.',
    avatar: {
      voiceGender: 'male',
      voicePitch: 0.91,
      voiceRate: 0.98,
      skinBase: '#C58A65',
      skinHighlight: '#DDA37D',
      skinShadow: '#955E3E',
      hairColor: '#1C1D2A',
      hairStyle: 'short-textured',
      facialHair: true,
      glasses: true,
      suitColor: '#231D46',
      suitLapel: '#342A68',
      shirtColor: '#F5F3FF',
      lipColor: '#8D4F45',
      studioAccent: '#7C5CFF',
    },
  },
  {
    id: 'derma-space',
    name: 'Dr. Poonam Patil',
    role: 'Founder',
    company: 'Dermaspace Clinic',
    initials: 'DPP',
    outcomeHighlight: 'No-Shows Dropped 25% → 5%',
    durationLabel: '00:12',
    durationSeconds: 12,
    quote:
      'The voice agent system has revolutionized our patient scheduling. No-shows dropped from 25% to 5%, and our staff can finally focus on what matters—patient care.',
    avatar: {
      voiceGender: 'female',
      voicePitch: 1.09,
      voiceRate: 0.97,
      skinBase: '#D89F79',
      skinHighlight: '#ECB895',
      skinShadow: '#A9714F',
      hairColor: '#171522',
      hairStyle: 'tied-elegant',
      facialHair: false,
      glasses: false,
      suitColor: '#E9EEF8',
      suitLapel: '#D3DCF0',
      shirtColor: '#2C2358',
      lipColor: '#A14E5C',
      studioAccent: '#6EE7FF',
    },
  },
  {
    id: 'clevrr-ai',
    name: 'Raghav Mishra',
    role: 'Co-Founder',
    company: 'Clevrr AI',
    initials: 'RM',
    outcomeHighlight: '24/7 AI Customer Support',
    durationLabel: '00:16',
    durationSeconds: 16,
    quote:
      "Partnering with MindLyft AI has been one of the best decisions for our business. They've helped us outsource various AI services, including a powerful AI chatbot that now handles customer queries efficiently and around the clock. Their solutions have significantly reduced our support team's workload while improving response times and overall customer satisfaction.",
    avatar: {
      voiceGender: 'male',
      voicePitch: 0.95,
      voiceRate: 0.99,
      skinBase: '#D09671',
      skinHighlight: '#E6AE89',
      skinShadow: '#9F6947',
      hairColor: '#1B1C28',
      hairStyle: 'short-textured',
      facialHair: false,
      glasses: false,
      suitColor: '#192242',
      suitLapel: '#293563',
      shirtColor: '#F3F6FF',
      lipColor: '#915248',
      studioAccent: '#818CF8',
    },
  },
  {
    id: 'vramp-automation',
    name: 'Vikramaditya Rao',
    role: 'Operations & Support Lead',
    company: 'V-Ramp Automation',
    initials: 'VR',
    outcomeHighlight: '4h → 30s Support Scale',
    durationLabel: '00:14',
    durationSeconds: 14,
    quote:
      'Deploying a unified AI chatbot and voice agent connected to our product knowledge base let us handle six times more customer interactions instantly while freeing our team for high-value growth.',
    avatar: {
      voiceGender: 'male',
      voicePitch: 0.88,
      voiceRate: 0.95,
      skinBase: '#B57B56',
      skinHighlight: '#CE936E',
      skinShadow: '#855234',
      hairColor: '#252938',
      hairStyle: 'swept-silver',
      facialHair: true,
      glasses: true,
      suitColor: '#16283D',
      suitLapel: '#223B59',
      shirtColor: '#E8F2FF',
      lipColor: '#82493F',
      studioAccent: '#38BDF8',
    },
  },
];

interface WordRange {
  word: string;
  start: number;
  end: number;
}

function tokenizeWords(text: string): WordRange[] {
  const tokens: WordRange[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return tokens;
}

interface PhonemeTarget {
  open: number; // 0..1 vertical mouth opening
  width: number; // 0.72..1.18 horizontal stretch
  round: number; // 0..1 pursed O/U shape
  jawDrop: number; // 0..1 chin drop
}

function computeWordPhoneme(word: string, subPhase: number): PhonemeTarget {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) {
    return { open: 0.14, width: 1.0, round: 0, jawDrop: 0.08 };
  }
  const charIdx = Math.min(clean.length - 1, Math.floor(subPhase * clean.length));
  const ch = clean[charIdx] || 'a';
  const syllableWave = 0.75 + 0.25 * Math.sin(subPhase * Math.PI * 2);

  if (ch === 'm' || ch === 'b' || ch === 'p') {
    return { open: 0.04, width: 0.96, round: 0.1, jawDrop: 0.05 };
  }
  if (ch === 'o' || ch === 'u' || ch === 'w' || ch === 'q') {
    return {
      open: 0.56 * syllableWave,
      width: 0.74,
      round: 0.9,
      jawDrop: 0.52 * syllableWave,
    };
  }
  if (ch === 'a') {
    return {
      open: 0.85 * syllableWave,
      width: 1.05,
      round: 0.15,
      jawDrop: 0.78 * syllableWave,
    };
  }
  if (ch === 'e' || ch === 'i' || ch === 'y') {
    return {
      open: 0.52 * syllableWave,
      width: 1.15,
      round: 0,
      jawDrop: 0.42 * syllableWave,
    };
  }
  if (ch === 'f' || ch === 'v') {
    return { open: 0.18, width: 1.04, round: 0, jawDrop: 0.14 };
  }
  return {
    open: 0.34 * syllableWave,
    width: 1.02,
    round: 0.1,
    jawDrop: 0.28 * syllableWave,
  };
}

interface TalkingAiVideoPresenterProps {
  review: ClientReviewItem;
  isActive: boolean;
  isSpeaking: boolean;
  currentWord: string;
  prefersReduced: boolean | null;
}

function TalkingAiVideoPresenter({
  review,
  isActive,
  isSpeaking,
  currentWord,
  prefersReduced,
}: TalkingAiVideoPresenterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentWordRef = useRef(currentWord);
  const isSpeakingRef = useRef(isSpeaking);
  const wordTimestampRef = useRef(performance.now());

  useEffect(() => {
    currentWordRef.current = currentWord;
    wordTimestampRef.current = performance.now();
  }, [currentWord]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();
    let smoothOpen = 0.08;
    let smoothWidth = 1.0;
    let smoothRound = 0;
    let smoothJaw = 0.05;
    let nextBlinkAt = 2.4;

    const { avatar } = review;

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const talking = isActive && isSpeakingRef.current && !prefersReduced;

      // Update phoneme interpolation smoothly
      const wordElapsed = Math.min(1, (now - wordTimestampRef.current) / 310);
      const target = talking
        ? computeWordPhoneme(currentWordRef.current, wordElapsed)
        : { open: 0.06, width: 1.0, round: 0, jawDrop: 0.04 };

      const lerpFactor = 0.28;
      smoothOpen += (target.open - smoothOpen) * lerpFactor;
      smoothWidth += (target.width - smoothWidth) * lerpFactor;
      smoothRound += (target.round - smoothRound) * lerpFactor;
      smoothJaw += (target.jawDrop - smoothJaw) * lerpFactor;

      // Natural blinking cycle
      let blinkAmount = 0;
      if (!prefersReduced) {
        if (elapsed >= nextBlinkAt && elapsed <= nextBlinkAt + 0.19) {
          const blinkPhase = (elapsed - nextBlinkAt) / 0.19;
          blinkAmount = Math.sin(blinkPhase * Math.PI);
        } else if (elapsed > nextBlinkAt + 0.19) {
          nextBlinkAt = elapsed + 2.6 + ((review.name.length * 0.37) % 1.4);
        }
      }

      // Conversational head + torso micro-motion
      const breathY = isActive && !prefersReduced ? Math.sin(elapsed * 1.8) * 1.6 : 0;
      const nodY = talking ? Math.sin(elapsed * 4.2) * 2.4 + smoothJaw * 1.5 : 0;
      const headSwayX = talking ? Math.sin(elapsed * 1.4) * 3.2 : 0;
      const headTilt = talking ? Math.sin(elapsed * 1.1) * 0.024 : 0;
      const browLift = talking ? Math.max(0, Math.sin(elapsed * 5.2)) * 2.8 : 0;

      ctx.clearRect(0, 0, w, h);

      // 1. Studio Depth Background + Soft Bokeh Orbs
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#070B1E');
      bgGrad.addColorStop(0.55, '#121942');
      bgGrad.addColorStop(1, '#080C22');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Studio rim halo behind speaker
      const auraIntensity = talking ? 0.32 + smoothOpen * 0.16 : 0.2;
      const backGlow = ctx.createRadialGradient(cx, h * 0.48, 12, cx, h * 0.48, w * 0.45);
      backGlow.addColorStop(0, `${avatar.studioAccent}66`);
      backGlow.addColorStop(0.55, `rgba(95, 55, 215, ${auraIntensity})`);
      backGlow.addColorStop(1, 'rgba(7, 11, 30, 0)');
      ctx.fillStyle = backGlow;
      ctx.fillRect(0, 0, w, h);

      // Subtle holographic studio grid circles behind speaker
      ctx.save();
      ctx.strokeStyle = 'rgba(110, 231, 255, 0.09)';
      ctx.lineWidth = 1;
      for (const radius of [64, 96, 128]) {
        ctx.beginPath();
        ctx.arc(cx, h * 0.47, radius + (talking ? smoothOpen * 4 : 0), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Out-of-focus studio light bokeh dots
      const bokehPositions = [
        [w * 0.16, h * 0.24, 18, 0.12],
        [w * 0.84, h * 0.28, 22, 0.1],
        [w * 0.22, h * 0.72, 14, 0.08],
        [w * 0.79, h * 0.68, 16, 0.11],
      ] as const;
      for (const [bx, by, br, ba] of bokehPositions) {
        const bGrad = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        bGrad.addColorStop(0, `rgba(125, 211, 252, ${ba})`);
        bGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Tailored Executive Shoulders & Torso
      ctx.save();
      ctx.translate(cx + headSwayX * 0.35, h + breathY);

      // Inner shirt V-collar
      ctx.fillStyle = avatar.shirtColor;
      ctx.beginPath();
      ctx.moveTo(-48, -68);
      ctx.lineTo(48, -68);
      ctx.lineTo(28, 6);
      ctx.lineTo(-28, 6);
      ctx.closePath();
      ctx.fill();

      // Blazer shoulders
      const suitGrad = ctx.createLinearGradient(-110, -70, 110, 10);
      suitGrad.addColorStop(0, avatar.suitColor);
      suitGrad.addColorStop(0.5, avatar.suitLapel);
      suitGrad.addColorStop(1, avatar.suitColor);
      ctx.fillStyle = suitGrad;
      ctx.beginPath();
      ctx.moveTo(-116, 6);
      ctx.quadraticCurveTo(-102, -56, -42, -70);
      ctx.lineTo(-14, -42);
      ctx.lineTo(0, -14);
      ctx.lineTo(14, -42);
      ctx.lineTo(42, -70);
      ctx.quadraticCurveTo(102, -56, 116, 6);
      ctx.closePath();
      ctx.fill();

      // Crisp blazer lapels
      ctx.fillStyle = avatar.suitLapel;
      ctx.beginPath();
      ctx.moveTo(-42, -70);
      ctx.lineTo(-10, -14);
      ctx.lineTo(-24, -12);
      ctx.lineTo(-50, -54);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(42, -70);
      ctx.lineTo(10, -14);
      ctx.lineTo(24, -12);
      ctx.lineTo(50, -54);
      ctx.closePath();
      ctx.fill();

      // Neck cylinder with chin ambient occlusion shadow
      const neckGrad = ctx.createLinearGradient(0, -104, 0, -48);
      neckGrad.addColorStop(0, avatar.skinShadow);
      neckGrad.addColorStop(0.55, avatar.skinBase);
      neckGrad.addColorStop(1, avatar.skinShadow);
      ctx.fillStyle = neckGrad;
      ctx.beginPath();
      ctx.moveTo(-21, -102);
      ctx.lineTo(21, -102);
      ctx.lineTo(25, -52);
      ctx.quadraticCurveTo(0, -40, -25, -52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Articulated Head, Face, Eyes & Real-Time Lip-Sync Mouth
      ctx.save();
      const headCenterY = h * 0.44 + breathY * 0.5 + nodY;
      ctx.translate(cx + headSwayX, headCenterY);
      ctx.rotate(headTilt);

      // Back hair silhouette for longer styles
      if (
        avatar.hairStyle === 'parted-waves' ||
        avatar.hairStyle === 'sleek-bob' ||
        avatar.hairStyle === 'tied-elegant'
      ) {
        ctx.fillStyle = avatar.hairColor;
        ctx.beginPath();
        if (avatar.hairStyle === 'parted-waves') {
          ctx.moveTo(-54, -22);
          ctx.quadraticCurveTo(-60, 46, -42, 74);
          ctx.lineTo(42, 74);
          ctx.quadraticCurveTo(60, 46, 54, -22);
          ctx.arc(0, -18, 54, 0, Math.PI, true);
        } else if (avatar.hairStyle === 'sleek-bob') {
          ctx.moveTo(-54, -22);
          ctx.quadraticCurveTo(-56, 36, -34, 58);
          ctx.lineTo(34, 58);
          ctx.quadraticCurveTo(56, 36, 54, -22);
          ctx.arc(0, -18, 54, 0, Math.PI, true);
        } else {
          // Tied-back sleek bun + upper contour
          ctx.arc(0, -48, 22, 0, Math.PI * 2);
          ctx.arc(0, -16, 50, 0, Math.PI, true);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Ears with subtle inner depth
      for (const side of [-1, 1]) {
        ctx.fillStyle = avatar.skinShadow;
        ctx.beginPath();
        ctx.ellipse(side * 49, 4, 7.5, 13, side * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = avatar.skinBase;
        ctx.beginPath();
        ctx.ellipse(side * 48, 4, 5.5, 10, side * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sculpted Cranium & Dynamic Articulated Jaw
      const jawExtend = smoothJaw * 6.5;
      const headGrad = ctx.createRadialGradient(-12, -22, 10, 0, 4, 68);
      headGrad.addColorStop(0, avatar.skinHighlight);
      headGrad.addColorStop(0.65, avatar.skinBase);
      headGrad.addColorStop(1, avatar.skinShadow);

      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(-47, -14);
      ctx.bezierCurveTo(-47, -58, -32, -68, 0, -68);
      ctx.bezierCurveTo(32, -68, 47, -58, 47, -14);
      ctx.bezierCurveTo(47, 22, 34, 44 + jawExtend * 0.4, 18, 54 + jawExtend);
      ctx.quadraticCurveTo(0, 62 + jawExtend, -18, 54 + jawExtend);
      ctx.bezierCurveTo(-34, 44 + jawExtend * 0.4, -47, 22, -47, -14);
      ctx.closePath();
      ctx.fill();

      // Subtle rim highlight along temple & cheek
      ctx.strokeStyle = `${avatar.studioAccent}66`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -10, 47, -0.75, 0.35);
      ctx.stroke();

      // Subtle trimmed beard/jaw shadow for male speakers
      if (avatar.facialHair) {
        ctx.fillStyle = 'rgba(24, 24, 38, 0.22)';
        ctx.beginPath();
        ctx.moveTo(-41, 14);
        ctx.bezierCurveTo(-40, 38, -22, 56 + jawExtend, 0, 58 + jawExtend);
        ctx.bezierCurveTo(22, 56 + jawExtend, 40, 38, 41, 14);
        ctx.quadraticCurveTo(24, 34 + jawExtend * 0.5, 0, 32 + jawExtend * 0.4);
        ctx.quadraticCurveTo(-24, 34 + jawExtend * 0.5, -41, 14);
        ctx.closePath();
        ctx.fill();
      }

      // Soft cheek warmth
      for (const side of [-1, 1]) {
        const blush = ctx.createRadialGradient(side * 25, 13, 1, side * 25, 13, 15);
        blush.addColorStop(0, 'rgba(218, 114, 114, 0.16)');
        blush.addColorStop(1, 'rgba(218, 114, 114, 0)');
        ctx.fillStyle = blush;
        ctx.beginPath();
        ctx.arc(side * 25, 13, 15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Top Hair / Forehead Frame
      ctx.fillStyle = avatar.hairColor;
      ctx.beginPath();
      if (avatar.hairStyle === 'short-textured' || avatar.hairStyle === 'swept-silver') {
        ctx.moveTo(-48, -14);
        ctx.bezierCurveTo(-51, -54, -32, -74, 0, -74);
        ctx.bezierCurveTo(32, -74, 51, -54, 48, -14);
        ctx.quadraticCurveTo(44, -34, 32, -40);
        ctx.quadraticCurveTo(8, -46, -18, -38);
        ctx.quadraticCurveTo(-40, -34, -48, -14);
      } else {
        ctx.moveTo(-50, -8);
        ctx.bezierCurveTo(-52, -56, -32, -73, 0, -73);
        ctx.bezierCurveTo(32, -73, 52, -56, 50, -8);
        ctx.quadraticCurveTo(36, -34, 12, -40);
        ctx.quadraticCurveTo(0, -45, -14, -36);
        ctx.quadraticCurveTo(-38, -28, -50, -8);
      }
      ctx.closePath();
      ctx.fill();

      if (avatar.hairStyle === 'swept-silver') {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-34, -46);
        ctx.quadraticCurveTo(-8, -58, 22, -50);
        ctx.stroke();
      }

      // Eyebrows (expressive upward arc during stressed syllables)
      ctx.strokeStyle = avatar.hairColor;
      ctx.lineWidth = 3.1;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 10, -17 - browLift * 0.55);
        ctx.quadraticCurveTo(side * 20, -22 - browLift, side * 31, -17 - browLift * 0.4);
        ctx.stroke();
      }

      // Eyes with Blinking & Iris Specular Catchlights
      const eyeLookX = talking ? Math.sin(elapsed * 0.8) * 1.1 : 0;
      for (const side of [-1, 1]) {
        const ex = side * 20;
        const ey = -7;
        const eyeOpenH = Math.max(0.5, 5.4 * (1 - blinkAmount));

        if (blinkAmount > 0.85) {
          ctx.strokeStyle = '#1E1B2E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ex - 9, ey);
          ctx.quadraticCurveTo(ex, ey + 2, ex + 9, ey);
          ctx.stroke();
        } else {
          // Sclera
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 9.2, eyeOpenH, 0, 0, Math.PI * 2);
          ctx.fill();

          // Iris
          ctx.fillStyle = '#2A1F1D';
          ctx.beginPath();
          ctx.arc(ex + eyeLookX, ey, Math.min(4.6, eyeOpenH * 0.92), 0, Math.PI * 2);
          ctx.fill();

          // Pupil
          ctx.fillStyle = '#090B14';
          ctx.beginPath();
          ctx.arc(ex + eyeLookX, ey, Math.min(2.2, eyeOpenH * 0.5), 0, Math.PI * 2);
          ctx.fill();

          // Specular highlight dot
          if (eyeOpenH > 2.2) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(ex + eyeLookX - 1.5, ey - 1.4, 1.35, 0, Math.PI * 2);
            ctx.fill();
          }

          // Upper lash / eyelid line
          ctx.strokeStyle = '#1B1829';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(ex, ey, 9.4, eyeOpenH, 0, Math.PI * 1.05, Math.PI * 1.95);
          ctx.stroke();
        }
      }

      // Sleek Modern Glasses (if enabled for persona)
      if (avatar.glasses) {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.88)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.roundRect(-33, -15, 26, 17, 5);
        ctx.roundRect(7, -15, 26, 17, 5);
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, -7);
        ctx.stroke();
      }

      // Sculpted Nose Bridge & Shadow
      ctx.strokeStyle = avatar.skinShadow;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-1.5, 11);
      ctx.quadraticCurveTo(0, 14, 4, 12);
      ctx.stroke();

      // Real-Time Phoneme Lip-Sync Mouth Rig
      const mouthY = 26 + jawExtend * 0.25;
      const halfMouthW = 14.5 * smoothWidth;
      const cavityHeight = Math.max(0.6, smoothOpen * 13.5);
      const cupidDip = 2.2 * (1 - smoothRound * 0.6);

      if (cavityHeight > 1.8) {
        // Dark inner mouth cavity
        ctx.fillStyle = '#311118';
        ctx.beginPath();
        ctx.moveTo(-halfMouthW * 0.92, mouthY);
        ctx.quadraticCurveTo(0, mouthY - 2, halfMouthW * 0.92, mouthY);
        ctx.quadraticCurveTo(0, mouthY + cavityHeight * 1.35, -halfMouthW * 0.92, mouthY);
        ctx.closePath();
        ctx.fill();

        // Subtle tongue silhouette inside open vowel cavity
        if (cavityHeight > 5) {
          ctx.fillStyle = '#9D4652';
          ctx.beginPath();
          ctx.ellipse(
            0,
            mouthY + cavityHeight * 0.72,
            halfMouthW * 0.5,
            cavityHeight * 0.28,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        // Upper teeth edge when speaking clearly
        ctx.fillStyle = '#F3F4F8';
        ctx.beginPath();
        ctx.moveTo(-halfMouthW * 0.65, mouthY + 0.3);
        ctx.lineTo(halfMouthW * 0.65, mouthY + 0.3);
        ctx.lineTo(halfMouthW * 0.56, mouthY + Math.min(3.5, cavityHeight * 0.36));
        ctx.lineTo(-halfMouthW * 0.56, mouthY + Math.min(3.5, cavityHeight * 0.36));
        ctx.closePath();
        ctx.fill();
      }

      // Upper lip contour
      ctx.fillStyle = avatar.lipColor;
      ctx.beginPath();
      ctx.moveTo(-halfMouthW, mouthY);
      ctx.quadraticCurveTo(-halfMouthW * 0.42, mouthY - 4.2, 0, mouthY - cupidDip);
      ctx.quadraticCurveTo(halfMouthW * 0.42, mouthY - 4.2, halfMouthW, mouthY);
      ctx.quadraticCurveTo(0, mouthY + 1.4, -halfMouthW, mouthY);
      ctx.closePath();
      ctx.fill();

      // Lower lip contour (stretches downward cleanly with jaw & opening)
      const lowerLipBottom = mouthY + cavityHeight + 5.2;
      ctx.fillStyle = avatar.lipColor;
      ctx.beginPath();
      ctx.moveTo(-halfMouthW, mouthY);
      ctx.quadraticCurveTo(0, mouthY + cavityHeight * 1.08, halfMouthW, mouthY);
      ctx.quadraticCurveTo(0, lowerLipBottom, -halfMouthW, mouthY);
      ctx.closePath();
      ctx.fill();

      // Subtle glossy highlight on lower lip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(
        0,
        mouthY + cavityHeight * 0.78 + 2.4,
        halfMouthW * 0.38,
        1.2,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.restore();

      // Subtle futuristic scan sweep across studio viewport while active
      if (isActive && !prefersReduced) {
        const scanY = ((elapsed * 54) % (h + 36)) - 18;
        const scanGrad = ctx.createLinearGradient(0, scanY - 10, 0, scanY + 10);
        scanGrad.addColorStop(0, 'rgba(110, 231, 255, 0)');
        scanGrad.addColorStop(0.5, 'rgba(110, 231, 255, 0.12)');
        scanGrad.addColorStop(1, 'rgba(110, 231, 255, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 10, w, 20);
      }

      // Bottom studio contrast vignette for speaker overlay text
      const vignette = ctx.createLinearGradient(0, h * 0.5, 0, h);
      vignette.addColorStop(0, 'rgba(8, 11, 30, 0)');
      vignette.addColorStop(1, 'rgba(8, 11, 30, 0.92)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      if (isActive && !prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isActive, prefersReduced, review]);

  return (
    <canvas
      ref={canvasRef}
      width={480}
      height={270}
      aria-label={`AI-generated talking video of ${review.name}`}
      className="w-full h-full object-cover block"
    />
  );
}

export function ClientTestimonialsCarousel() {
  const prefersReduced = useReducedMotion();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [viewportWidth, setViewportWidth] = useState<number>(1200);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [flippedKey, setFlippedKey] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [voiceBlocked, setVoiceBlocked] = useState<boolean>(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);

  const offsetRef = useRef<number>(0);
  const targetJumpRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const voiceCheckTimerRef = useRef<number | null>(null);
  const lastBoundaryTimestampRef = useRef<number>(0);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const updateWidth = () => {
      setViewportWidth(node.clientWidth || 1200);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const gapPx = 24;
  const visibleCount = viewportWidth >= 1024 ? 3 : viewportWidth >= 640 ? 2 : 1;
  const cardWidth = Math.max(260, (viewportWidth - gapPx * (visibleCount - 1)) / visibleCount);
  const stepPx = cardWidth + gapPx;
  const cycleWidth = CLIENT_REVIEWS.length * stepPx;

  const stopSpeech = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (voiceCheckTimerRef.current !== null) {
      window.clearTimeout(voiceCheckTimerRef.current);
      voiceCheckTimerRef.current = null;
    }
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore restricted browser contexts
      }
    }
    setIsSpeaking(false);
    setVoiceBlocked(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const startVideoReview = useCallback(
    (review: ClientReviewItem, shouldSpeakVoice = !audioMuted) => {
      stopSpeech();
      const words = tokenizeWords(review.quote);
      if (words.length === 0) return;

      setActiveWordIndex(0);
      setIsSpeaking(true);
      setVoiceBlocked(false);
      lastBoundaryTimestampRef.current = 0;

      let fallbackIdx = 0;

      // Real-time word cadence drives lip-sync phonemes and highlighted captions
      fallbackTimerRef.current = window.setInterval(() => {
        const now = performance.now();
        if (now - lastBoundaryTimestampRef.current < 550) return;

        fallbackIdx += 1;
        if (fallbackIdx < words.length) {
          setActiveWordIndex((prev) => Math.max(prev, fallbackIdx));
        } else {
          fallbackIdx = 0;
          setActiveWordIndex(0);
        }
      }, 305);

      if (shouldSpeakVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(review.quote);
          activeUtteranceRef.current = utterance;
          utterance.rate = review.avatar.voiceRate;
          utterance.pitch = review.avatar.voicePitch;
          utterance.lang = 'en-IN';

          const voices = window.speechSynthesis.getVoices();
          const englishVoices = voices.filter((v) => v.lang.startsWith('en'));
          const genderMatch = englishVoices.find((v) =>
            review.avatar.voiceGender === 'male'
              ? /male|rishi|daniel|arthur|guy|david|mark|alex/i.test(v.name)
              : /female|veena|samantha|victoria|karen|zira|aria|serena|susan/i.test(v.name)
          );
          const regionalMatch =
            englishVoices.find((v) => v.lang.startsWith('en-IN')) ||
            englishVoices.find((v) => v.lang.startsWith('en-GB')) ||
            englishVoices[0];

          if (genderMatch || regionalMatch) {
            utterance.voice = genderMatch || regionalMatch;
          }

          let started = false;
          utterance.onstart = () => {
            if (activeUtteranceRef.current !== utterance) return;
            started = true;
            setVoiceBlocked(false);
          };

          utterance.onboundary = (event: SpeechSynthesisEvent) => {
            if (activeUtteranceRef.current !== utterance) return;
            started = true;
            lastBoundaryTimestampRef.current = performance.now();
            const charIdx = event.charIndex ?? 0;
            const matchedIdx = words.findIndex(
              (token, idx) =>
                charIdx <= token.end ||
                (idx < words.length - 1 && charIdx < words[idx + 1].start)
            );
            if (matchedIdx >= 0) {
              fallbackIdx = matchedIdx;
              setActiveWordIndex(matchedIdx);
            }
          };

          utterance.onend = () => {
            if (activeUtteranceRef.current !== utterance) return;
            setActiveWordIndex(words.length - 1);
          };

          utterance.onerror = (err) => {
            if (activeUtteranceRef.current !== utterance) return;
            if (err.error === 'not-allowed') {
              setVoiceBlocked(true);
            }
          };

          window.speechSynthesis.speak(utterance);

          // Detect if browser suspended audio autoplay on hover prior to click
          voiceCheckTimerRef.current = window.setTimeout(() => {
            if (
              activeUtteranceRef.current === utterance &&
              !started &&
              !window.speechSynthesis.speaking
            ) {
              setVoiceBlocked(true);
            }
          }, 420);
        } catch {
          setVoiceBlocked(true);
        }
      }
    },
    [audioMuted, stopSpeech]
  );

  // Smooth horizontal scrolling loop (pauses when any card is hovered or flipped)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransform = () => {
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetJumpRef.current !== null) {
        const diff = targetJumpRef.current - offsetRef.current;
        if (Math.abs(diff) < 0.75) {
          offsetRef.current = targetJumpRef.current;
          targetJumpRef.current = null;
        } else {
          offsetRef.current += diff * Math.min(1, dt * 11);
        }
      } else if (!prefersReduced && !isHovered && flippedKey === null) {
        offsetRef.current += 42 * dt;
      }

      if (cycleWidth > 0) {
        while (offsetRef.current >= cycleWidth) {
          offsetRef.current -= cycleWidth;
          if (targetJumpRef.current !== null) {
            targetJumpRef.current -= cycleWidth;
          }
        }
        while (offsetRef.current < 0) {
          offsetRef.current += cycleWidth;
          if (targetJumpRef.current !== null) {
            targetJumpRef.current += cycleWidth;
          }
        }
      }

      applyTransform();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cycleWidth, flippedKey, isHovered, prefersReduced]);

  const handleStep = (direction: -1 | 1) => {
    stopSpeech();
    setFlippedKey(null);
    setActiveWordIndex(-1);
    targetJumpRef.current = offsetRef.current + direction * stepPx;
  };

  const handleCardHoverEnter = (instanceKey: string, review: ClientReviewItem) => {
    if (flippedKey === instanceKey) return;
    setFlippedKey(instanceKey);
    startVideoReview(review);
  };

  const handleCardHoverLeave = (instanceKey: string) => {
    if (flippedKey === instanceKey) {
      stopSpeech();
      setFlippedKey(null);
      setActiveWordIndex(-1);
    }
  };

  const handleCardClickToggle = (instanceKey: string, review: ClientReviewItem) => {
    if (flippedKey === instanceKey) {
      if (!isSpeaking || voiceBlocked) {
        setAudioMuted(false);
        startVideoReview(review, true);
      } else {
        stopSpeech();
        setFlippedKey(null);
        setActiveWordIndex(-1);
      }
      return;
    }
    setFlippedKey(instanceKey);
    startVideoReview(review, true);
  };

  const duplicatedItems = useMemo(
    () => [
      ...CLIENT_REVIEWS.map((review) => ({ instanceKey: `a-${review.id}`, review })),
      ...CLIENT_REVIEWS.map((review) => ({ instanceKey: `b-${review.id}`, review })),
    ],
    []
  );

  return (
    <section
      className="py-12 sm:py-14 bg-[#0E0B1D] text-white overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        stopSpeech();
        setFlippedKey(null);
        setActiveWordIndex(-1);
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col items-center text-center mb-9">
          <SectionHeading
            kicker="Client Testimonials"
            title="Real Experiences."
            highlight="Real Impact."
            description="Hover over any partner review card to flip it open and watch an AI-generated talking executive video testimonial."
            dark
            align="center"
            className="max-w-2xl"
          />
        </div>

        {/* Simultaneous 3-Card Scrolling Track */}
        <div ref={viewportRef} className="relative overflow-hidden py-3 -mx-1 px-1">
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-10 z-20 bg-gradient-to-r from-[#0E0B1D] to-transparent"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-10 z-20 bg-gradient-to-l from-[#0E0B1D] to-transparent"
          />

          <div
            ref={trackRef}
            className="flex will-change-transform"
            style={{ gap: `${gapPx}px` }}
          >
            {duplicatedItems.map(({ instanceKey, review }) => {
              const isFlipped = flippedKey === instanceKey;
              const words = tokenizeWords(review.quote);
              const activeWord =
                isFlipped && activeWordIndex >= 0 && activeWordIndex < words.length
                  ? words[activeWordIndex].word
                  : '';
              const progressPct =
                isFlipped && words.length > 0 && activeWordIndex >= 0
                  ? Math.min(100, Math.round(((activeWordIndex + 1) / words.length) * 100))
                  : 0;
              const elapsedSec = Math.round((progressPct / 100) * review.durationSeconds);
              const elapsedFormatted = `00:${String(elapsedSec).padStart(2, '0')}`;

              return (
                <div
                  key={instanceKey}
                  style={{
                    width: `${cardWidth}px`,
                    minWidth: `${cardWidth}px`,
                    perspective: 1400,
                  }}
                  onMouseEnter={() => handleCardHoverEnter(instanceKey, review)}
                  onMouseLeave={() => handleCardHoverLeave(instanceKey)}
                  className="shrink-0 h-[415px] sm:h-[425px]"
                >
                  <motion.div
                    role="button"
                    tabIndex={0}
                    aria-pressed={isFlipped}
                    aria-label={`${review.name}, ${review.company} testimonial. Hover or click to play AI talking video review.`}
                    onClick={() => handleCardClickToggle(instanceKey, review)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardClickToggle(instanceKey, review);
                      }
                    }}
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{
                      duration: prefersReduced ? 0.15 : 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative w-full h-full cursor-pointer select-none focus:outline-none"
                  >
                    {/* FRONT FACE: Dark Obsidian & Violet Partner Identity & Quote */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="group absolute inset-0 rounded-2xl bg-gradient-to-br from-[#16122B] via-[#0E0B1D] to-[#2A1E4D]/70 border border-[#3A3A52] hover:border-[#8B7CC7] hover:shadow-2xl hover:shadow-[#5A3B8C]/35 transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-4 mb-4">
                          <div
                            className="w-14 h-14 rounded-2xl text-white font-display font-bold text-base flex items-center justify-center shrink-0 shadow-md border border-[#8B7CC7]/40 relative overflow-hidden"
                            style={{
                              background: `linear-gradient(135deg, #2A1E4D 0%, #5A3B8C 65%, ${review.avatar.studioAccent} 100%)`,
                            }}
                          >
                            <span className="relative z-10">{review.initials}</span>
                          </div>

                          <div className="min-w-0">
                            <div className="font-display font-bold text-base sm:text-lg text-white truncate">
                              {review.name}
                            </div>
                            <div className="text-xs sm:text-sm text-[#C9C2E3]/80 truncate">
                              {review.role}
                            </div>
                            <div className="text-xs font-semibold text-[#8B7CC7] truncate mt-0.5">
                              {review.company}
                            </div>
                          </div>
                        </div>

                        <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#C9C2E3] mb-3">
                          {review.outcomeHighlight}
                        </div>

                        <p className="text-[13.5px] sm:text-sm text-white/90 leading-relaxed font-medium line-clamp-6">
                          &ldquo;{review.quote}&rdquo;
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#3A3A52]/75 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#C9C2E3] group-hover:text-white transition-colors">
                          <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#5A3B8C] to-[#8B7CC7] text-white inline-flex items-center justify-center shadow-sm">
                            <Video className="w-3.5 h-3.5" />
                          </span>
                          Hover for AI talking video
                        </span>

                        <span className="text-[11px] font-mono-tabular font-semibold uppercase tracking-wider text-[#8B7CC7]">
                          {review.durationLabel}
                        </span>
                      </div>
                    </div>

                    {/* BACK FACE: Real-Time Talking AI Video Presenter + Lip-Sync Captions */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#0B0F26] via-[#13193F] to-[#1E1657] text-white border border-[#63A2FF]/55 shadow-2xl shadow-[#5F37D7]/30 p-4 sm:p-5 flex flex-col justify-between overflow-hidden"
                    >
                      {/* AI Talking Presenter Video Viewport */}
                      <div className="relative rounded-xl overflow-hidden border border-white/15 bg-[#06091A] h-[182px] shrink-0">
                        <TalkingAiVideoPresenter
                          review={review}
                          isActive={isFlipped}
                          isSpeaking={isSpeaking}
                          currentWord={activeWord}
                          prefersReduced={prefersReduced}
                        />

                        {/* Top Telemetry Identity */}
                        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                          <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC] bg-[#06091A]/80 px-2 py-0.5 rounded">
                            AI Talking Presenter
                          </span>
                          <span className="font-mono-tabular text-[10px] font-semibold text-white/90 bg-[#06091A]/80 px-2 py-0.5 rounded">
                            {elapsedFormatted} / {review.durationLabel}
                          </span>
                        </div>

                        {/* Bottom Speaker Bar + Animated Voice Waveform */}
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-3 pointer-events-none">
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-white truncate drop-shadow">
                              {review.name}
                            </div>
                            <div className="text-[11px] text-[#B8C7FF] truncate">
                              {review.role} · {review.company}
                            </div>
                          </div>

                          <div aria-hidden="true" className="flex items-end gap-1 h-5 shrink-0">
                            {[0.45, 0.95, 0.65, 1, 0.55].map((scale, barIdx) => (
                              <motion.span
                                key={barIdx}
                                animate={
                                  isFlipped && isSpeaking && !prefersReduced
                                    ? { scaleY: [0.3, scale, 0.35, scale * 0.85, 0.3] }
                                    : { scaleY: 0.25 }
                                }
                                transition={{
                                  duration: 0.62,
                                  repeat: Infinity,
                                  delay: barIdx * 0.1,
                                  ease: 'easeInOut',
                                }}
                                className="w-[3px] h-4 rounded-full origin-bottom bg-gradient-to-t from-[#5F37D7] to-[#6EE7FF]"
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Lip-Synced Word-by-Word Captions */}
                      <div className="flex-1 overflow-y-auto py-2.5 px-1 flex items-center">
                        <p className="text-xs sm:text-[13px] leading-relaxed font-medium text-white/90">
                          &ldquo;
                          {words.map((token, idx) => {
                            const isCurrent = isFlipped && idx === activeWordIndex && isSpeaking;
                            const isSpoken = isFlipped && idx <= activeWordIndex;
                            return (
                              <React.Fragment key={`${review.id}-w-${idx}`}>
                                <span
                                  className={`transition-colors duration-150 ${
                                    isCurrent
                                      ? 'text-white font-bold bg-[#5F37D7]/75 px-1 py-0.5 rounded'
                                      : isSpoken
                                        ? 'text-white'
                                        : 'text-white/45'
                                  }`}
                                >
                                  {token.word}
                                </span>
                                {idx < words.length - 1 ? ' ' : ''}
                              </React.Fragment>
                            );
                          })}
                          &rdquo;
                        </p>
                      </div>

                      {/* Scrubber + Playback & Voice Unlock Controls */}
                      <div className="pt-2.5 border-t border-white/15">
                        <div className="h-[3px] w-full bg-white/15 rounded-full overflow-hidden mb-2.5">
                          <div
                            className="h-full bg-gradient-to-r from-[#5F37D7] to-[#6EE7FF] transition-all duration-200"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isSpeaking && !voiceBlocked) {
                                  stopSpeech();
                                } else {
                                  setAudioMuted(false);
                                  startVideoReview(review, true);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {voiceBlocked ? (
                                <>
                                  <Volume2 className="w-3.5 h-3.5 text-[#6EE7FF]" />
                                  Unmute Voice
                                </>
                              ) : isSpeaking ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" />
                                  Pause
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  Play
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              aria-label={audioMuted ? 'Unmute video voice' : 'Mute video voice'}
                              onClick={(e) => {
                                e.stopPropagation();
                                const nextMuted = !audioMuted;
                                setAudioMuted(nextMuted);
                                if (nextMuted) {
                                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                                    window.speechSynthesis.cancel();
                                  }
                                } else {
                                  startVideoReview(review, true);
                                }
                              }}
                              className="w-7 h-7 rounded-full border border-white/25 hover:bg-white/15 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
                            >
                              {audioMuted || voiceBlocked ? (
                                <VolumeX className="w-3.5 h-3.5" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              stopSpeech();
                              setFlippedKey(null);
                              setActiveWordIndex(-1);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 hover:bg-white/10 text-xs font-semibold text-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Front
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carousel Arrow Controls After Review Cards */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Scroll testimonials left"
            onClick={() => handleStep(-1)}
            className="w-11 h-11 rounded-xl bg-[#2A1E4D]/60 border border-[#3A3A52] flex items-center justify-center text-[#C9C2E3] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/60 hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Scroll testimonials right"
            onClick={() => handleStep(1)}
            className="w-11 h-11 rounded-xl bg-[#2A1E4D]/60 border border-[#3A3A52] flex items-center justify-center text-[#C9C2E3] hover:border-[#8B7CC7] hover:bg-[#5A3B8C]/60 hover:text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
