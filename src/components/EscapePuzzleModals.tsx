import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Power,
  Scale,
  Compass,
  Activity,
  Sparkles,
} from 'lucide-react';
import {
  EscapeClueVisual,
  EscapeObjectPublic,
  EscapePuzzleSpec,
  PlayerPublicState,
} from '../shared/types';
import { AnimalAvatar } from './AnimalAvatar';
import { MathText } from './MathText';
import { soundEngine } from '../utils/sound';

export const EscapeClueVisualSvg: React.FC<{ scheme?: EscapeClueVisual }> = ({ scheme }) => {
  if (!scheme) return null;

  switch (scheme) {
    case 'vector_perp':
      return (
        <svg viewBox="0 0 260 140" className="w-full h-36 rounded-lg bg-slate-950 border border-sky-800/60">
          <g stroke="#1E3A5F" strokeWidth="1">
            {[40, 80, 120, 160, 200, 240].map((x) => (
              <line key={x} x1={x} y1="10" x2={x} y2="130" />
            ))}
            {[35, 70, 105].map((y) => (
              <line key={y} x1="15" y1={y} x2="245" y2={y} />
            ))}
          </g>
          <line x1="90" y1="70" x2="230" y2="70" stroke="#475569" strokeWidth="1.5" />
          <line x1="90" y1="15" x2="90" y2="125" stroke="#475569" strokeWidth="1.5" />
          {/* Vector a = (3; -4) */}
          <line x1="90" y1="70" x2="128" y2="114" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="128" cy="114" r="3" fill="#38BDF8" />
          <text x="134" y="118" fill="#7DD3FC" fontSize="11" fontFamily="monospace">a(3; -4)</text>
          {/* Vector b = (x; 5.25) */}
          <line x1="90" y1="70" x2="178" y2="22" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="178" cy="22" r="3" fill="#FBBF24" />
          <text x="184" y="25" fill="#FDE68A" fontSize="11" fontFamily="monospace">b(x; 5,25)</text>
          {/* Right angle marker */}
          <path d="M101 83 L112 73 L102 63" fill="none" stroke="#10B981" strokeWidth="1.5" />
          <text x="122" y="64" fill="#34D399" fontSize="10" fontFamily="monospace">90°</text>
        </svg>
      );

    case 'decay_bars':
      return (
        <svg viewBox="0 0 260 130" className="w-full h-32 rounded-lg bg-[#07111D] border border-slate-700">
          <line x1="28" y1="108" x2="240" y2="108" stroke="#475569" strokeWidth="1.5" />
          <rect x="44" y="26" width="28" height="82" rx="2" fill="#0284C7" opacity="0.8" />
          <rect x="94" y="54" width="28" height="54" rx="2" fill="#0EA5E9" opacity="0.8" />
          <rect x="144" y="78" width="28" height="30" rx="2" fill="#38BDF8" opacity="0.8" />
          <rect x="194" y="92" width="28" height="16" rx="2" fill="#FBBF24" opacity="0.9" />
          <text x="58" y="20" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontFamily="monospace">3⁴</text>
          <text x="108" y="48" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontFamily="monospace">3³</text>
          <text x="158" y="72" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontFamily="monospace">3²=9</text>
          <text x="208" y="86" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace">x+7</text>
        </svg>
      );

    case 'magic_leds':
      return (
        <svg viewBox="0 0 220 135" className="w-full h-36 rounded-lg bg-slate-950 border border-slate-700">
          {[
            ['2', '7', '?'],
            ['9', '5', '1'],
            ['4', '3', '8'],
          ].map((row, r) =>
            row.map((val, c) => {
              const isQ = val === '?';
              return (
                <g key={`${r}-${c}`} transform={`translate(${45 + c * 44}, ${14 + r * 36})`}>
                  <rect
                    width="38"
                    height="30"
                    rx="5"
                    fill={isQ ? 'rgba(245,158,11,0.18)' : 'rgba(14,165,233,0.14)'}
                    stroke={isQ ? '#F59E0B' : '#38BDF8'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="19"
                    y="20"
                    textAnchor="middle"
                    fill={isQ ? '#FDE68A' : '#E0F2FE'}
                    fontSize="15"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })
          )}
          <text x="188" y="34" fill="#94A3B8" fontSize="10" fontFamily="monospace">Σ=15</text>
          <text x="188" y="70" fill="#94A3B8" fontSize="10" fontFamily="monospace">Σ=15</text>
          <text x="188" y="106" fill="#94A3B8" fontSize="10" fontFamily="monospace">Σ=15</text>
        </svg>
      );

    case 'pressure_gauge':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-32 rounded-lg bg-[#1C140E] border border-amber-700/60">
          <circle cx="70" cy="60" r="44" fill="#FDF6E3" stroke="#B45309" strokeWidth="5" />
          <path d="M40 82 A38 38 0 1 1 100 82" fill="none" stroke="#92400E" strokeWidth="2" />
          <line x1="70" y1="60" x2="94" y2="38" stroke="#B91C1C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="70" cy="60" r="5" fill="#451A03" />
          <text x="132" y="54" fill="#FDE68A" fontSize="14" fontWeight="bold" fontFamily="monospace">
            5<tspan dy="-5" fontSize="10">x − 1</tspan><tspan dy="5"> = 125</tspan>
          </text>
          <text x="132" y="76" fill="#D97706" fontSize="11" fontFamily="monospace">x = ? бар</text>
        </svg>
      );

    case 'uv_vectors':
      return (
        <svg viewBox="0 0 260 120" className="w-full h-32 rounded-lg bg-[#160B2E] border border-violet-500/60">
          {Array.from({ length: 10 }).map((_, idx) => {
            const x = 22 + (idx % 5) * 44;
            const y = idx < 5 ? 24 : 70;
            const active = idx < 5;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width="34"
                  height="28"
                  rx="4"
                  fill={active ? 'rgba(167,139,250,0.35)' : 'rgba(30,27,75,0.6)'}
                  stroke={active ? '#C4B5FD' : '#4C1D95'}
                  strokeWidth="1.5"
                />
                <text x={x + 17} y={y + 18} textAnchor="middle" fill={active ? '#EDE9FE' : '#6D28D9'} fontSize="11" fontFamily="monospace">
                  {active ? 'ON' : '—'}
                </text>
              </g>
            );
          })}
        </svg>
      );

    case 'pipe_conduit':
      return (
        <svg viewBox="0 0 260 110" className="w-full h-28 rounded-lg bg-[#1B130E] border border-amber-700/60">
          <rect x="10" y="38" width="240" height="34" rx="4" fill="#92400E" stroke="#D97706" strokeWidth="2" />
          <rect x="46" y="24" width="168" height="62" rx="6" fill="#291A11" stroke="#F59E0B" strokeWidth="2" />
          <text x="130" y="60" textAnchor="middle" fill="#FDE68A" fontSize="14" fontWeight="bold" fontFamily="monospace">
            log₂(192) − log₂(3)
          </text>
        </svg>
      );

    case 'radar_triangle':
      return (
        <svg viewBox="0 0 240 130" className="w-full h-32 rounded-lg bg-[#07111D] border border-sky-700/60">
          <circle cx="120" cy="65" r="52" fill="none" stroke="#1E3A5F" strokeWidth="1.5" />
          <circle cx="120" cy="65" r="30" fill="none" stroke="#1E3A5F" strokeWidth="1" />
          <polygon points="120,20 96,105 144,105" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" strokeWidth="2" />
          <text x="120" y="42" textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="monospace">?</text>
          <text x="106" y="99" fill="#BAE6FD" fontSize="9" fontFamily="monospace">88°</text>
          <text x="124" y="99" fill="#BAE6FD" fontSize="9" fontFamily="monospace">88°</text>
        </svg>
      );

    case 'trapezoid_etch':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-32 rounded-lg bg-slate-900 border border-amber-700/60">
          <polygon points="80,24 160,24 195,96 45,96" fill="rgba(217,119,6,0.12)" stroke="#F59E0B" strokeWidth="2" />
          <line x1="62" y1="60" x2="178" y2="60" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="120" y="18" textAnchor="middle" fill="#FDE68A" fontSize="12" fontFamily="monospace">b = ?</text>
          <text x="120" y="55" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontFamily="monospace">m = 6</text>
          <text x="120" y="112" textAnchor="middle" fill="#FDE68A" fontSize="12" fontFamily="monospace">a = 9</text>
        </svg>
      );

    case 'protractor_angle':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-32 rounded-lg bg-[#1D140E] border border-amber-700/60">
          <path d="M35 95 A85 85 0 0 1 205 95 Z" fill="rgba(245,158,11,0.15)" stroke="#D97706" strokeWidth="2.5" />
          <path d="M70 95 A50 50 0 0 1 170 95" fill="none" stroke="#FBBF24" strokeWidth="1" strokeDasharray="3 3" />
          <text x="120" y="72" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="bold" fontFamily="monospace">
            √(x + 7) = 3
          </text>
        </svg>
      );

    case 'tangent_ruler':
      return (
        <svg viewBox="0 0 240 100" className="w-full h-28 rounded-lg bg-[#FDF6E3] border border-amber-400">
          <rect x="18" y="32" width="204" height="36" rx="4" fill="#F5E6C8" stroke="#92400E" strokeWidth="2" />
          {[32, 56, 80, 104, 128, 152, 176, 200].map((x) => (
            <line key={x} x1={x} y1="32" x2={x} y2="44" stroke="#78350F" strokeWidth="1.5" />
          ))}
          <text x="120" y="58" textAnchor="middle" fill="#451A03" fontSize="14" fontWeight="bold" fontFamily="monospace">
            tg(45°) + 4 = ?
          </text>
        </svg>
      );

    case 'cylinder_blueprint':
      return (
        <svg viewBox="0 0 240 125" className="w-full h-32 rounded-lg bg-[#0A1E3A] border border-sky-400/50">
          <ellipse cx="90" cy="30" rx="34" ry="11" fill="rgba(56,189,248,0.18)" stroke="#7DD3FC" strokeWidth="1.8" />
          <path d="M56 30 V92 A34 11 0 0 0 124 92 V30" fill="rgba(56,189,248,0.10)" stroke="#7DD3FC" strokeWidth="1.8" />
          <line x1="90" y1="30" x2="124" y2="30" stroke="#FBBF24" strokeWidth="2" />
          <text x="106" y="25" fill="#FDE68A" fontSize="10" fontFamily="monospace">R</text>
          <text x="136" y="64" fill="#BAE6FD" fontSize="11" fontFamily="monospace">h = 4</text>
          <text x="136" y="84" fill="#7DD3FC" fontSize="11" fontFamily="monospace">V = 28π</text>
        </svg>
      );

    case 'magic_grid':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-32 rounded-lg bg-[#221712] border border-amber-600/50">
          <polygon points="120,20 55,96 185,96" fill="rgba(251,191,36,0.12)" stroke="#FBBF24" strokeWidth="2" />
          <line x1="82" y1="56" x2="94" y2="62" stroke="#FBBF24" strokeWidth="1.8" />
          <line x1="158" y1="56" x2="146" y2="62" stroke="#FBBF24" strokeWidth="1.8" />
          <text x="120" y="112" textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="monospace">основание = 10 · P = 18</text>
        </svg>
      );

    case 'perimeter_tile':
      return (
        <svg viewBox="0 0 240 120" className="w-full h-32 rounded-lg bg-slate-100 border border-slate-300">
          <rect x="82" y="22" width="76" height="76" fill="rgba(37,99,235,0.1)" stroke="#1D4ED8" strokeWidth="2.5" />
          <text x="120" y="64" textAnchor="middle" fill="#1E3A8A" fontSize="13" fontWeight="bold" fontFamily="monospace">P = 24</text>
          <text x="172" y="64" fill="#1E40AF" fontSize="12" fontFamily="monospace">a = ?</text>
        </svg>
      );

    case 'bunker_valve':
      return (
        <svg viewBox="0 0 260 120" className="w-full h-32 rounded-lg bg-[#1A130D] border border-amber-700/70">
          <rect x="12" y="42" width="236" height="36" rx="4" fill="#451A03" stroke="#B45309" strokeWidth="2" />
          <circle cx="48" cy="60" r="22" fill="#78350F" stroke="#F59E0B" strokeWidth="2" />
          <line x1="34" y1="60" x2="62" y2="60" stroke="#FDE68A" strokeWidth="2.5" />
          <line x1="48" y1="46" x2="48" y2="74" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="82" y="28" width="146" height="64" rx="6" fill="#291A10" stroke="#D97706" strokeWidth="1.8" />
          <text x="155" y="59" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="bold" fontFamily="monospace">
            3<tspan dy="-5" fontSize="10">x + 1</tspan><tspan dy="5"> = 81</tspan>
          </text>
          <text x="155" y="78" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="monospace">КЛАПАН B-01 · x = ?</text>
        </svg>
      );

    case 'orthogonal_signals':
      return (
        <svg viewBox="0 0 260 140" className="w-full h-36 rounded-lg bg-[#071418] border border-teal-700/60">
          <line x1="25" y1="70" x2="235" y2="70" stroke="#1E3A3F" strokeWidth="1.2" />
          <line x1="95" y1="15" x2="95" y2="125" stroke="#1E3A3F" strokeWidth="1.2" />
          <line x1="95" y1="70" x2="145" y2="20" stroke="#2DD4BF" strokeWidth="2.5" />
          <circle cx="145" cy="20" r="3.5" fill="#2DD4BF" />
          <text x="153" y="24" fill="#99F6E4" fontSize="11" fontFamily="monospace">a(2; 4)</text>
          <line x1="95" y1="70" x2="178" y2="112" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="178" cy="112" r="3.5" fill="#FBBF24" />
          <text x="184" y="116" fill="#FDE68A" fontSize="11" fontFamily="monospace">b(x; -2,5)</text>
          <path d="M107 58 L119 70 L107 82" fill="none" stroke="#10B981" strokeWidth="1.6" />
          <text x="125" y="74" fill="#34D399" fontSize="10" fontFamily="monospace">90°</text>
        </svg>
      );

    case 'reliability_bars':
      return (
        <svg viewBox="0 0 260 125" className="w-full h-32 rounded-lg bg-[#0A131A] border border-slate-700">
          <rect x="24" y="22" width="140" height="22" rx="4" fill="#1E293B" stroke="#334155" />
          <rect x="24" y="22" width="28" height="22" rx="4" fill="#EF4444" />
          <rect x="52" y="22" width="112" height="22" rx="4" fill="#10B981" opacity="0.85" />
          <text x="174" y="37" fill="#FCA5A5" fontSize="11" fontFamily="monospace">Сбой: 0,2</text>
          <rect x="24" y="62" width="212" height="40" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="130" y="87" textAnchor="middle" fill="#BAE6FD" fontSize="14" fontWeight="bold" fontFamily="monospace">
            10 · (1 − 0,2) = ?
          </text>
        </svg>
      );

    case 'safe_power':
      return (
        <svg viewBox="0 0 260 120" className="w-full h-32 rounded-lg bg-[#0B1B36] border border-sky-500/50">
          <rect x="30" y="18" width="84" height="84" rx="8" fill="#071224" stroke="#60A5FA" strokeWidth="2" />
          <circle cx="72" cy="60" r="24" fill="none" stroke="#93C5FD" strokeWidth="2" />
          <line x1="72" y1="36" x2="72" y2="84" stroke="#3B82F6" strokeWidth="1.5" />
          <line x1="48" y1="60" x2="96" y2="60" stroke="#3B82F6" strokeWidth="1.5" />
          <rect x="132" y="28" width="98" height="64" rx="6" fill="#0F264A" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="181" y="56" textAnchor="middle" fill="#E0F2FE" fontSize="18" fontWeight="bold" fontFamily="monospace">6² = [??]</text>
          <text x="181" y="78" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="monospace">КОД СЕЙФА</text>
        </svg>
      );

    case 'heating_derivative':
      return (
        <svg viewBox="0 0 260 130" className="w-full h-32 rounded-lg bg-[#1A110C] border border-amber-700/70">
          <line x1="25" y1="104" x2="145" y2="104" stroke="#57534E" strokeWidth="1.5" />
          <line x1="38" y1="18" x2="38" y2="114" stroke="#57534E" strokeWidth="1.5" />
          <path d="M40 96 Q75 112 125 26" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="78" y1="98" x2="132" y2="24" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="105" cy="61" r="4" fill="#FDE68A" />
          <text x="150" y="52" fill="#FDE68A" fontSize="12" fontWeight="bold" fontFamily="monospace">f(x) = x² − 2x</text>
          <text x="150" y="76" fill="#FCA5A5" fontSize="12" fontFamily="monospace">f'(3) = ?</text>
        </svg>
      );

    case 'right_triangle_13':
      return (
        <svg viewBox="0 0 250 130" className="w-full h-32 rounded-lg bg-[#18120D] border border-amber-700/60">
          <polygon points="48,104 48,26 200,104" fill="rgba(251,191,36,0.12)" stroke="#F59E0B" strokeWidth="2.2" />
          <rect x="48" y="90" width="14" height="14" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
          <text x="34" y="70" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="bold" fontFamily="monospace">?</text>
          <text x="124" y="120" textAnchor="middle" fill="#FDE68A" fontSize="12" fontFamily="monospace">12</text>
          <text x="134" y="54" fill="#7DD3FC" fontSize="13" fontWeight="bold" fontFamily="monospace">13</text>
        </svg>
      );

    case 'log_luminosity':
      return (
        <svg viewBox="0 0 260 120" className="w-full h-32 rounded-lg bg-[#08152E] border border-sky-500/50">
          {[1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={22 + i * 26} cy={92 - i * 13} r={2 + i * 0.7} fill="#FDE68A" opacity={0.45 + i * 0.1} />
          ))}
          <path d="M38 84 Q98 66 155 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="152" y="34" width="92" height="52" rx="6" fill="#0F294E" stroke="#7DD3FC" strokeWidth="1.5" />
          <text x="198" y="64" textAnchor="middle" fill="#E0F2FE" fontSize="13" fontWeight="bold" fontFamily="monospace">log₂(256)</text>
        </svg>
      );

    case 'trajectory_triangle':
      return (
        <svg viewBox="0 0 250 130" className="w-full h-32 rounded-lg bg-[#F5E9D3] border border-amber-700/60">
          <polygon points="55,98 195,98 140,26" fill="rgba(180,83,9,0.14)" stroke="#78350F" strokeWidth="2" />
          <line x1="140" y1="26" x2="140" y2="98" stroke="#B91C1C" strokeWidth="2" strokeDasharray="4 3" />
          <text x="150" y="68" fill="#991B1B" fontSize="12" fontWeight="bold" fontFamily="monospace">h = ?</text>
          <text x="125" y="116" textAnchor="middle" fill="#451A03" fontSize="12" fontFamily="monospace">a = 6 · S = 18</text>
        </svg>
      );

    case 'parabola_min':
      return (
        <svg viewBox="0 0 250 130" className="w-full h-32 rounded-lg bg-[#1A140E] border border-amber-600/60">
          <line x1="20" y1="104" x2="140" y2="104" stroke="#57534E" strokeWidth="1.4" />
          <line x1="40" y1="16" x2="40" y2="114" stroke="#57534E" strokeWidth="1.4" />
          <path d="M48 26 Q84 128 120 26" fill="none" stroke="#34D399" strokeWidth="2.5" />
          <circle cx="84" cy="77" r="4.5" fill="#FBBF24" />
          <text x="148" y="54" fill="#FDE68A" fontSize="12" fontWeight="bold" fontFamily="monospace">y = x² − 4x + 6</text>
          <text x="148" y="78" fill="#6EE7B7" fontSize="12" fontFamily="monospace">
            y<tspan dy="3" fontSize="9">min</tspan><tspan dy="-3"> = ?</tspan>
          </text>
        </svg>
      );

    case 'pendulum_period':
      return (
        <svg viewBox="0 0 250 125" className="w-full h-32 rounded-lg bg-[#0D1A1C] border border-emerald-700/60">
          <line x1="70" y1="14" x2="44" y2="86" stroke="#D97706" strokeWidth="2" strokeDasharray="3 3" />
          <line x1="70" y1="14" x2="96" y2="86" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="96" cy="90" r="10" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
          <rect x="122" y="34" width="112" height="54" rx="6" fill="#081214" stroke="#10B981" strokeWidth="1.5" />
          <text x="178" y="66" textAnchor="middle" fill="#A7F3D0" fontSize="13" fontWeight="bold" fontFamily="monospace">
            5<tspan dy="-5" fontSize="9.5">x − 3</tspan><tspan dy="5"> = 25</tspan>
          </text>
        </svg>
      );

    default:
      return null;
  }
};

interface InteractivePuzzleProps {
  obj: EscapeObjectPublic;
  puzzle: EscapePuzzleSpec;
  isSolved: boolean;
  isHost: boolean;
  me: PlayerPublicState | undefined;
  players: PlayerPublicState[];
  votesMap: Record<string, string>;
  onVote: (solution: string) => void;
  onForce: () => void;
}

function traceLaserPath(
  gridSize: number,
  emitter: { r: number; c: number; dir: 'R' | 'D' },
  sensor: { r: number; c: number },
  blocks: [number, number][],
  mirrorsMap: Map<string, '/' | '\\'>
): { path: [number, number][]; hitSensor: boolean } {
  const blockSet = new Set(blocks.map(([r, c]) => `${r},${c}`));
  let r = emitter.r;
  let c = emitter.c;
  let dr = emitter.dir === 'D' ? 1 : 0;
  let dc = emitter.dir === 'R' ? 1 : 0;
  const path: [number, number][] = [[r, c]];

  for (let step = 0; step < 24; step++) {
    const key = `${r},${c}`;
    const m = mirrorsMap.get(key);
    if (m === '/') {
      const nextDr = -dc;
      const nextDc = -dr;
      dr = nextDr;
      dc = nextDc;
    } else if (m === '\\') {
      const nextDr = dc;
      const nextDc = dr;
      dr = nextDr;
      dc = nextDc;
    }

    if (r === sensor.r && c === sensor.c && step > 0) {
      return { path, hitSensor: true };
    }

    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) {
      break;
    }
    if (blockSet.has(`${nr},${nc}`)) {
      break;
    }
    r = nr;
    c = nc;
    path.push([r, c]);
    if (r === sensor.r && c === sensor.c) {
      return { path, hitSensor: true };
    }
  }
  return { path, hitSensor: false };
}

export const EscapeInteractivePuzzleBody: React.FC<InteractivePuzzleProps> = ({
  obj,
  puzzle,
  isSolved,
  isHost,
  me,
  players,
  votesMap,
  onVote,
  onForce,
}) => {
  const [selectedRelays, setSelectedRelays] = useState<string[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');

  useEffect(() => {
    setSelectedRelays([]);
    setSelectedOptionId('');
  }, [obj.id]);

  const connectedPlayers = players.filter((p) => p.connected);
  const voterIds = Object.keys(votesMap);
  const myVote = me ? votesMap[me.id] : undefined;

  const currentVotePayload = useMemo(() => {
    if (puzzle.kind === 'circuit_logic') {
      return [...selectedRelays].sort().join(',');
    }
    return selectedOptionId;
  }, [puzzle.kind, selectedRelays, selectedOptionId]);

  const canSubmit = useMemo(() => {
    if (isSolved) return false;
    if (puzzle.kind === 'circuit_logic') {
      if (puzzle.requiredCount && selectedRelays.length !== puzzle.requiredCount) return false;
      return selectedRelays.length > 0;
    }
    return Boolean(selectedOptionId);
  }, [isSolved, puzzle, selectedRelays, selectedOptionId]);

  const formatVoteLabel = (rawVote: string) => {
    if (puzzle.kind === 'circuit_logic') {
      return rawVote
        .split(',')
        .map((id) => puzzle.relays.find((r) => r.id === id)?.label || id)
        .join(' + ');
    }
    return rawVote;
  };

  // Solved Laser Path only rendered once team actually solved it!
  const solvedLaserTrace = useMemo(() => {
    if (puzzle.kind !== 'laser_grid' || !isSolved) return null;
    const winningChoice = puzzle.choices[0]; // fallback
    const map = new Map<string, '/' | '\\'>();
    for (const fm of puzzle.fixedMirrors) map.set(`${fm.r},${fm.c}`, fm.type);
    // Find whichever choice actually hits the sensor for rendering the solved beam!
    for (const ch of puzzle.choices) {
      const m = new Map(map);
      for (const s of puzzle.slots) {
        const ori = ch.mirrors[s.id];
        if (ori) m.set(`${s.r},${s.c}`, ori);
      }
      const res = traceLaserPath(puzzle.gridSize, puzzle.emitter, puzzle.sensor, puzzle.blocks, m);
      if (res.hitSensor) return { path: res.path, choice: ch };
    }
    return { path: [], choice: winningChoice };
  }, [puzzle, isSolved]);

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
        <MathText text={puzzle.prompt} />
      </p>

      {/* 1. CIRCUIT LOGIC SWITCHBOARD */}
      {puzzle.kind === 'circuit_logic' && (
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-amber-300">
              <Power className="w-4 h-4" />
              <span>Цель: ровно {puzzle.targetSum} В</span>
            </span>
            {puzzle.requiredCount && (
              <span className="font-mono text-slate-400">
                Выбрано тумблеров: {selectedRelays.length} / {puzzle.requiredCount}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {puzzle.relays.map((r) => {
              const active = selectedRelays.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    soundEngine.playTick();
                    setSelectedRelays((prev) =>
                      prev.includes(r.id) ? prev.filter((id) => id !== r.id) : [...prev, r.id]
                    );
                  }}
                  className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-emerald-950/70 border-emerald-400 text-white shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-bold text-slate-400">{r.label}</div>
                  <div className="font-mono text-base font-extrabold mt-1">
                    <MathText text={r.expr} />
                  </div>
                  <div
                    className={`mt-2 mx-auto w-6 h-1.5 rounded-full ${
                      active ? 'bg-emerald-400' : 'bg-slate-700'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. BALANCE SCALE PUZZLE */}
      {puzzle.kind === 'balance_scale' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
            {puzzle.scales.map((sc, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800"
              >
                <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-amber-200">
                  {sc.left.map((item, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-slate-800 border border-slate-700">
                      <MathText text={item} />
                    </span>
                  ))}
                </div>
                <Scale className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-sky-200">
                  {sc.right.map((item, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-slate-800 border border-slate-700">
                      <MathText text={item} />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {puzzle.choices.map((ch) => {
              const active = selectedOptionId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    soundEngine.playTick();
                    setSelectedOptionId(ch.id);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 font-mono text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <MathText text={ch.label} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. LASER MIRROR GRID */}
      {puzzle.kind === 'laser_grid' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex justify-center">
            <svg viewBox="0 0 220 220" className="w-56 h-56">
              {/* Grid Cells */}
              {Array.from({ length: puzzle.gridSize }).map((_, r) =>
                Array.from({ length: puzzle.gridSize }).map((__, c) => {
                  const isBlock = puzzle.blocks.some(([br, bc]) => br === r && bc === c);
                  const isEmitter = puzzle.emitter.r === r && puzzle.emitter.c === c;
                  const isSensor = puzzle.sensor.r === r && puzzle.sensor.c === c;
                  const fixed = puzzle.fixedMirrors.find((m) => m.r === r && m.c === c);
                  const slot = puzzle.slots.find((s) => s.r === r && s.c === c);
                  const chosenPreview =
                    puzzle.choices.find((ch) => ch.id === selectedOptionId) ||
                    (isSolved ? solvedLaserTrace?.choice : undefined);
                  const slotMirror = slot && chosenPreview ? chosenPreview.mirrors[slot.id] : undefined;

                  const x = 10 + c * 50;
                  const y = 10 + r * 50;

                  return (
                    <g key={`${r}-${c}`}>
                      <rect
                        x={x}
                        y={y}
                        width="46"
                        height="46"
                        rx="5"
                        fill={isBlock ? '#334155' : '#0F172A'}
                        stroke={slot ? '#F59E0B' : '#1E293B'}
                        strokeWidth={slot ? '1.8' : '1'}
                      />
                      {isEmitter && (
                        <>
                          <circle cx={x + 23} cy={y + 23} r="9" fill="#DC2626" />
                          <text x={x + 23} y={y + 27} textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="bold">
                            {puzzle.emitter.dir === 'R' ? '→' : '↓'}
                          </text>
                        </>
                      )}
                      {isSensor && (
                        <>
                          <circle
                            cx={x + 23}
                            cy={y + 23}
                            r="11"
                            fill={isSolved ? '#10B981' : '#064E3B'}
                            stroke="#34D399"
                            strokeWidth="2"
                          />
                          <text x={x + 23} y={y + 27} textAnchor="middle" fill="#FFF" fontSize="9" fontFamily="monospace">
                            ЦЕЛЬ
                          </text>
                        </>
                      )}
                      {fixed && (
                        <line
                          x1={fixed.type === '/' ? x + 36 : x + 10}
                          y1={y + 10}
                          x2={fixed.type === '/' ? x + 10 : x + 36}
                          y2={y + 36}
                          stroke="#38BDF8"
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      )}
                      {slot && (
                        <>
                          {slotMirror ? (
                            <line
                              x1={slotMirror === '/' ? x + 36 : x + 10}
                              y1={y + 10}
                              x2={slotMirror === '/' ? x + 10 : x + 36}
                              y2={y + 36}
                              stroke="#FBBF24"
                              strokeWidth="4"
                              strokeLinecap="round"
                            />
                          ) : null}
                          <text x={x + 7} y={y + 13} fill="#FBBF24" fontSize="10" fontWeight="bold" fontFamily="monospace">
                            {slot.id}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })
              )}

              {/* Draw glowing green beam only once solved */}
              {isSolved && solvedLaserTrace && solvedLaserTrace.path.length > 1 && (
                <polyline
                  points={solvedLaserTrace.path
                    .map(([r, c]) => `${33 + c * 50},${33 + r * 50}`)
                    .join(' ')}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {puzzle.choices.map((ch) => {
              const active = selectedOptionId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    soundEngine.playTick();
                    setSelectedOptionId(ch.id);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 font-mono text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. GRAPH CALIBRATE */}
      {puzzle.kind === 'graph_calibrate' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 font-mono font-bold text-sky-300">
                <Activity className="w-4 h-4" />
                <MathText text={puzzle.fnLabel} />
              </span>
              <span className="font-mono text-amber-300">
                Маяк: ({puzzle.targetPoint[0]}; {puzzle.targetPoint[1]})
              </span>
            </div>

            <svg viewBox="-10 -10 220 140" className="w-full h-36 rounded bg-[#07111D] border border-slate-800">
              {/* Coordinate Axes mapped: x in [-2..7] -> px 10..190, y in [-7..9] -> py 120..0 */}
              {(() => {
                const mapX = (x: number) => 50 + x * 20;
                const mapY = (y: number) => 68 - y * 7.5;
                const [tx, ty] = puzzle.targetPoint;
                const solvedOpt = isSolved
                  ? puzzle.options.find(
                      (o) =>
                        o.points.some(([px, py]) => px === tx && py === ty)
                    )
                  : undefined;

                return (
                  <>
                    {[-1, 0, 1, 2, 3, 4, 5, 6].map((gx) => (
                      <line key={`gx-${gx}`} x1={mapX(gx)} y1="0" x2={mapX(gx)} y2="128" stroke="#0F2036" strokeWidth="1" />
                    ))}
                    {[-4, -2, 0, 2, 4, 6, 8].map((gy) => (
                      <line key={`gy-${gy}`} x1="0" y1={mapY(gy)} x2="210" y2={mapY(gy)} stroke="#0F2036" strokeWidth="1" />
                    ))}
                    <line x1="0" y1={mapY(0)} x2="210" y2={mapY(0)} stroke="#475569" strokeWidth="1.2" />
                    <line x1={mapX(0)} y1="0" x2={mapX(0)} y2="128" stroke="#475569" strokeWidth="1.2" />
                    <line x1={mapX(tx)} y1={mapY(0)} x2={mapX(tx)} y2={mapY(ty)} stroke="#FBBF24" strokeOpacity="0.35" strokeDasharray="3 3" />
                    <line x1={mapX(0)} y1={mapY(ty)} x2={mapX(tx)} y2={mapY(ty)} stroke="#FBBF24" strokeOpacity="0.35" strokeDasharray="3 3" />
                    {solvedOpt && (
                      <polyline
                        points={solvedOpt.points.map(([x, y]) => `${mapX(x)},${mapY(y)}`).join(' ')}
                        fill="none"
                        stroke="#34D399"
                        strokeWidth="2.5"
                      />
                    )}
                    <circle cx={mapX(tx)} cy={mapY(ty)} r="4.5" fill="#FBBF24" />
                    <text x={mapX(tx) + 7} y={mapY(ty) - 4} fill="#FDE68A" fontSize="9" fontFamily="monospace">
                      ({tx};{ty})
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {puzzle.options.map((opt) => {
              const active = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    soundEngine.playTick();
                    setSelectedOptionId(opt.id);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 font-mono text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <MathText text={opt.label} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. CLOCK / ASTROLABE DIAL */}
      {puzzle.kind === 'clock_dial' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 flex justify-center">
            {(() => {
              const chosen = puzzle.choices.find((c) => c.id === selectedOptionId);
              const angle = chosen ? chosen.angleDeg : 0;
              return (
                <svg viewBox="0 0 160 160" className="w-40 h-40">
                  <circle cx="80" cy="80" r="68" fill="#1C140E" stroke="#B45309" strokeWidth="4" />
                  <circle cx="80" cy="80" r="56" fill="#FDF6E3" stroke="#92400E" strokeWidth="1.5" />
                  {puzzle.mode === 'clock' ? (
                    <>
                      <text x="80" y="38" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="bold">12</text>
                      <text x="124" y="84" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="bold">3</text>
                      <text x="80" y="130" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="bold">6</text>
                      <text x="36" y="84" textAnchor="middle" fill="#451A03" fontSize="11" fontWeight="bold">9</text>
                      <g transform={`rotate(${angle} 80 80)`}>
                        <line x1="80" y1="80" x2="80" y2="38" stroke="#991B1B" strokeWidth="4" strokeLinecap="round" />
                      </g>
                    </>
                  ) : (
                    <>
                      <line x1="24" y1="80" x2="136" y2="80" stroke="#94A3B8" strokeWidth="1" />
                      <line x1="80" y1="24" x2="80" y2="136" stroke="#94A3B8" strokeWidth="1" />
                      <text x="128" y="76" fill="#451A03" fontSize="9" fontFamily="monospace">0°</text>
                      <text x="84" y="36" fill="#451A03" fontSize="9" fontFamily="monospace">90°</text>
                      <g transform={`rotate(${-angle} 80 80)`}>
                        <line x1="80" y1="80" x2="128" y2="80" stroke="#B91C1C" strokeWidth="3.5" strokeLinecap="round" />
                      </g>
                    </>
                  )}
                  <circle cx="80" cy="80" r="5" fill="#451A03" />
                </svg>
              );
            })()}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {puzzle.choices.map((ch) => {
              const active = selectedOptionId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={isSolved}
                  onClick={() => {
                    soundEngine.playTick();
                    setSelectedOptionId(ch.id);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 font-mono text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <MathText text={ch.label} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SOLVED BANNER OR VOTE ACTION + TEAM VOTES */}
      {isSolved ? (
        <div className="rounded-xl bg-emerald-950/75 border border-emerald-600/70 p-3.5 flex items-center gap-2.5 text-emerald-200 text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            Узел активирован!
            {puzzle.rewardDigit ? ` Получена цифра кода: ${puzzle.rewardDigit}.` : ''}
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onVote(currentVotePayload)}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_3px_0_0_#047857] cursor-pointer"
          >
            {puzzle.kind === 'circuit_logic' ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
            <span>
              {connectedPlayers.length <= 1
                ? 'Применить решение'
                : myVote
                  ? 'Изменить голос команды'
                  : 'Проголосовать за решение'}
            </span>
          </button>

          {connectedPlayers.length >= 2 && (
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>Голоса команды:</span>
                <span className="font-mono tabular-nums">
                  {voterIds.length} / {connectedPlayers.length}
                </span>
              </div>
              {voterIds.length === 0 ? (
                <div className="text-[11px] text-slate-500">
                  Участники ещё выбирают ответ…
                </div>
              ) : (
                <div className="space-y-1.5">
                  {voterIds.map((pid) => {
                    const p = players.find((pl) => pl.id === pid);
                    if (!p) return null;
                    return (
                      <div key={pid} className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                          <span className="truncate text-slate-200">{p.name}</span>
                        </span>
                        <span className="font-mono font-bold text-amber-300">
                          {formatVoteLabel(votesMap[pid])}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {isHost && voterIds.length > 0 && (
                <button
                  type="button"
                  onClick={onForce}
                  className="w-full py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 text-[11px] font-bold cursor-pointer"
                >
                  Применить лидирующий вариант сейчас
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
