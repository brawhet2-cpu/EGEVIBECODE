import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

const BURST_COLORS = ['#2563EB', '#7C3AED', '#059669', '#EA580C', '#DC2626', '#64748B'];

export function createBubbleBurst(count = 10): BurstParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 34 + Math.random() * 44;
    return {
      id: Date.now() + i + Math.random(),
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      size: 7 + Math.round(Math.random() * 9),
      color: BURST_COLORS[i % BURST_COLORS.length],
    };
  });
}

interface BubbleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  burstCount?: number;
}

export const BubbleButton: React.FC<BubbleButtonProps> = ({
  children,
  onClick,
  burstCount = 6,
  className = '',
  ...rest
}) => {
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setBursts(createBubbleBurst(burstCount));
    setTimeout(() => setBursts([]), 420);
    onClick?.(e);
  };

  return (
    <button
      onClick={handleClick}
      className={`relative overflow-visible transition-transform duration-150 hover:scale-[1.015] active:scale-[0.97] ${className}`}
      {...rest}
    >
      {children}
      {bursts.length > 0 && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
          <AnimatePresence>
            {bursts.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.9 }}
                animate={{ x: p.dx, y: p.dy, scale: 1.05, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                className="absolute rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                }}
              />
            ))}
          </AnimatePresence>
        </span>
      )}
    </button>
  );
};
