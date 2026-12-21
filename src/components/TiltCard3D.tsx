import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glareColor?: 'gold' | 'blue' | 'crimson' | 'neutral';
  onClick?: () => void;
  asButton?: boolean;
}

const GLARE_MAP = {
  gold: 'rgba(245, 185, 66, 0.16)',
  blue: 'rgba(56, 189, 248, 0.16)',
  crimson: 'rgba(239, 68, 68, 0.15)',
  neutral: 'rgba(255, 255, 255, 0.1)',
} as const;

export function TiltCard3D({
  children,
  className = '',
  intensity = 7,
  glareColor = 'neutral',
  onClick,
  asButton = false,
}: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-intensity, intensity]), springConfig);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [intensity, -intensity]), springConfig);
  const glareBackground = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, ${GLARE_MAP[glareColor]}, transparent 65%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ref.current || e.pointerType === 'touch') return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px - 0.5);
    rawY.set(py - 0.5);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <motion.div
        ref={ref}
        role={asButton || onClick ? 'button' : undefined}
        tabIndex={asButton || onClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={(e) => {
          if ((asButton || onClick) && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onClick?.();
          }
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileTap={onClick ? { scale: 0.985 } : undefined}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative overflow-hidden transition-[border-color,box-shadow] duration-200 ${
          onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]' : ''
        } ${className}`}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: hovered ? 1 : 0,
            background: glareBackground,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}
