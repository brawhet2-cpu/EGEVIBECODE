import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Scissors,
  RotateCcw,
  RotateCw,
  Check,
  Delete,
  Shield,
  LockOpen,
  Radio,
  Wind,
  Power,
  Zap,
} from 'lucide-react';
import { BombActionOption, BombModulePublic } from '../../shared/types';
import { soundEngine } from '../../utils/sound';

export interface BombHardwareModuleProps {
  mod: BombModulePublic;
  canOperate: boolean;
  triedActions: string[];
  winningActionId?: string;
  onTriggerAction: (actionId: string) => void;
}

type WireColor = NonNullable<BombActionOption['color']>;

const COLOR_STYLES: Record<
  WireColor,
  { stroke: string; highlight: string; capBg: string; ring: string; badge: string }
> = {
  red: {
    stroke: '#DC2626',
    highlight: '#FCA5A5',
    capBg: 'bg-red-600',
    ring: 'border-red-400',
    badge: 'bg-red-500/20 text-red-200 border-red-500/60',
  },
  emerald: {
    stroke: '#10B981',
    highlight: '#A7F3D0',
    capBg: 'bg-emerald-500',
    ring: 'border-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/60',
  },
  blue: {
    stroke: '#2563EB',
    highlight: '#BFDBFE',
    capBg: 'bg-blue-600',
    ring: 'border-blue-400',
    badge: 'bg-blue-500/20 text-blue-200 border-blue-500/60',
  },
  amber: {
    stroke: '#EAB308',
    highlight: '#FEF08A',
    capBg: 'bg-amber-500',
    ring: 'border-amber-300',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-500/60',
  },
  slate: {
    stroke: '#94A3B8',
    highlight: '#E2E8F0',
    capBg: 'bg-slate-400',
    ring: 'border-slate-300',
    badge: 'bg-slate-500/20 text-slate-200 border-slate-500/60',
  },
};

function parseSwitchPattern(sublabel?: string): [boolean, boolean, boolean, boolean] {
  const parts = (sublabel || '')
    .replace(/[\[\]]/g, '')
    .split('·')
    .map((s) => s.trim() === 'ON');
  return [Boolean(parts[0]), Boolean(parts[1]), Boolean(parts[2]), Boolean(parts[3])];
}

function extractButtonCapName(label: string): string {
  const match = label.match(/«([^»]+)»/);
  if (match) return match[1].toUpperCase();
  return label
    .replace(/^(Нажать|Дважды|Зажать)\s+/i, '')
    .trim()
    .toUpperCase();
}

function expectedButtonGesture(label: string): 'single' | 'double' | 'hold' {
  const low = label.toLowerCase();
  if (low.includes('дважды')) return 'double';
  if (low.includes('зажать')) return 'hold';
  return 'single';
}

/* ============================================================================
 * 1. WIRES MODULE — 6 Physical Terminal Cables (Single & Adjacent Pair Cutting)
 * ============================================================================ */
interface PhysicalWire {
  slot: number;
  color: WireColor;
  groupActionId: string;
  requiresPair: boolean;
}

const PHYSICAL_WIRES: PhysicalWire[] = [
  { slot: 1, color: 'emerald', groupActionId: 'w_green', requiresPair: false },
  { slot: 2, color: 'red', groupActionId: 'w_red_pair', requiresPair: true },
  { slot: 3, color: 'red', groupActionId: 'w_red_pair', requiresPair: true },
  { slot: 4, color: 'blue', groupActionId: 'w_blue_pair', requiresPair: true },
  { slot: 5, color: 'blue', groupActionId: 'w_blue_pair', requiresPair: true },
  { slot: 6, color: 'amber', groupActionId: 'w_amber', requiresPair: false },
];

const WiresModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  triedActions,
  winningActionId,
  onTriggerAction,
}) => {
  const [cutSlots, setCutSlots] = useState<number[]>([]);
  const [pendingPairGroup, setPendingPairGroup] = useState<string | null>(null);

  useEffect(() => {
    setCutSlots([]);
    setPendingPairGroup(null);
  }, [mod.id]);

  const handleCutWire = (wire: PhysicalWire) => {
    if (!canOperate || mod.defused) return;
    if (cutSlots.includes(wire.slot)) return;
    if (triedActions.includes(wire.groupActionId)) return;

    soundEngine.playTick();

    // If a pair was half-cut, check if the player completes the adjacent wire of the same color
    if (pendingPairGroup) {
      if (wire.groupActionId === pendingPairGroup) {
        setCutSlots((prev) => [...prev, wire.slot]);
        setPendingPairGroup(null);
        onTriggerAction(wire.groupActionId);
      } else {
        // Cut a mismatched wire after starting a pair!
        setCutSlots([]);
        setPendingPairGroup(null);
        onTriggerAction(`w_mismatch_${wire.slot}`);
      }
      return;
    }

    if (wire.requiresPair) {
      setCutSlots((prev) => [...prev, wire.slot]);
      setPendingPairGroup(wire.groupActionId);
    } else {
      setCutSlots((prev) => [...prev, wire.slot]);
      onTriggerAction(wire.groupActionId);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span>КЛЕММНАЯ КОЛОДКА · НАЖМИТЕ НА ПРОВОД ДЛЯ ПЕРЕРЕЗКИ</span>
        {pendingPairGroup ? (
          <span className="text-amber-300 font-black">
            ПЕРЕРЕЗАН 1 ИЗ 2 — ПЕРЕРЕЖЬТЕ СОСЕДНИЙ ТОГО ЖЕ ЦВЕТА!
          </span>
        ) : (
          <span className="text-slate-500">6 КАБЕЛЕЙ В ЖГУТЕ</span>
        )}
      </div>

      <div className="rounded-xl bg-[#0A0E16] border-2 border-[#3A4558] p-3 space-y-1.5 shadow-inner">
        {PHYSICAL_WIRES.map((wire, idx) => {
          const st = COLOR_STYLES[wire.color];
          const isGroupWrong = triedActions.includes(wire.groupActionId);
          const isGroupWin = mod.defused && winningActionId === wire.groupActionId;
          const isLocallyCut = cutSlots.includes(wire.slot);
          const isCut = isLocallyCut || isGroupWrong || isGroupWin;
          const bend = (idx % 2 === 0 ? -1 : 1) * (4 + (idx % 3) * 2);

          return (
            <button
              key={wire.slot}
              type="button"
              disabled={!canOperate || mod.defused || isCut}
              onClick={() => handleCutWire(wire)}
              className={`group w-full rounded-lg border px-2.5 py-1.5 flex items-center gap-2.5 transition-all ${
                isGroupWin
                  ? 'bg-emerald-950/50 border-emerald-500/70'
                  : isGroupWrong
                    ? 'bg-red-950/30 border-red-900/60 opacity-55'
                    : isLocallyCut
                      ? 'bg-amber-950/40 border-amber-500/70'
                      : 'bg-[#121926] border-slate-800 hover:border-amber-400 hover:bg-[#192334] cursor-pointer'
              } disabled:cursor-default`}
            >
              <span className="font-mono text-xs font-black text-slate-400 w-5 text-center shrink-0">
                #{wire.slot}
              </span>

              <svg viewBox="0 0 360 28" className="flex-1 h-7 overflow-visible">
                {/* Left & right brass crimp terminals */}
                <rect x="0" y="4" width="16" height="20" rx="3" fill="#475569" stroke="#94A3B8" strokeWidth="1.2" />
                <circle cx="8" cy="14" r="3" fill="#CBD5E1" />
                <rect x="344" y="4" width="16" height="20" rx="3" fill="#475569" stroke="#94A3B8" strokeWidth="1.2" />
                <circle cx="352" cy="14" r="3" fill="#CBD5E1" />

                {isCut ? (
                  <g>
                    <path
                      d={`M16 14 Q95 ${14 + bend} 152 ${14 - bend * 0.5}`}
                      fill="none"
                      stroke={st.stroke}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M208 ${14 + bend * 0.5} Q265 ${14 - bend} 344 14`}
                      fill="none"
                      stroke={st.stroke}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    {/* Exposed copper ends */}
                    <circle cx="154" cy={14 - bend * 0.5} r="2.8" fill="#FDE68A" />
                    <circle cx="206" cy={14 + bend * 0.5} r="2.8" fill="#FDE68A" />
                  </g>
                ) : (
                  <g>
                    <path
                      d={`M16 14 C110 ${14 + bend * 2}, 250 ${14 - bend * 2}, 344 14`}
                      fill="none"
                      stroke="#020617"
                      strokeWidth="9"
                      strokeOpacity="0.45"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M16 14 C110 ${14 + bend * 2}, 250 ${14 - bend * 2}, 344 14`}
                      fill="none"
                      stroke={st.stroke}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M22 12.5 C110 ${12.5 + bend * 2}, 250 ${12.5 - bend * 2}, 338 12.5`}
                      fill="none"
                      stroke={st.highlight}
                      strokeWidth="1.6"
                      strokeOpacity="0.55"
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </svg>

              <span className="w-7 flex items-center justify-center shrink-0">
                {isCut ? (
                  <span className="font-mono text-[10px] font-black text-slate-500">CUT</span>
                ) : (
                  <Scissors className="w-4 h-4 text-slate-500 group-hover:text-amber-300 transition-colors" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. BUTTON MODULE — Real Tap / Double-Tap / Press-and-Hold Switchboard
 * ============================================================================ */
const ButtonModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  triedActions,
  winningActionId,
  onTriggerAction,
}) => {
  const [holdingId, setHoldingId] = useState<string | null>(null);
  const [holdPct, setHoldPct] = useState(0);
  const [pendingTapId, setPendingTapId] = useState<string | null>(null);

  const holdStartRef = useRef<number>(0);
  const holdRafRef = useRef<number | null>(null);
  const holdCompletedRef = useRef<boolean>(false);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingTapIdRef = useRef<string | null>(null);

  const clearAllTimers = () => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearAllTimers();
    setHoldingId(null);
    setHoldPct(0);
    setPendingTapId(null);
    pendingTapIdRef.current = null;
    return clearAllTimers;
  }, [mod.id]);

  const emitGesture = (act: BombActionOption, gesture: 'single' | 'double' | 'hold') => {
    const expected = expectedButtonGesture(act.label);
    if (gesture === expected) {
      onTriggerAction(act.id);
    } else {
      onTriggerAction(`btn_${gesture}_${act.id}`);
    }
  };

  const handlePointerDown = (act: BombActionOption) => {
    if (!canOperate || mod.defused) return;
    soundEngine.playTick();
    holdCompletedRef.current = false;
    holdStartRef.current = performance.now();
    setHoldingId(act.id);
    setHoldPct(0);

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, Math.round((elapsed / 950) * 100));
      setHoldPct(pct);
      if (elapsed >= 950) {
        holdCompletedRef.current = true;
        holdRafRef.current = null;
        if (tapTimerRef.current) {
          clearTimeout(tapTimerRef.current);
          tapTimerRef.current = null;
        }
        pendingTapIdRef.current = null;
        setPendingTapId(null);
        setHoldingId(null);
        setHoldPct(0);
        emitGesture(act, 'hold');
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerUp = (act: BombActionOption) => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    const wasHoldingThis = holdingId === act.id;
    setHoldingId(null);
    setHoldPct(0);

    if (!wasHoldingThis || holdCompletedRef.current || !canOperate || mod.defused) return;

    // Short tap: check if this completes a double tap
    if (pendingTapIdRef.current === act.id) {
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      pendingTapIdRef.current = null;
      setPendingTapId(null);
      emitGesture(act, 'double');
    } else {
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
      }
      pendingTapIdRef.current = act.id;
      setPendingTapId(act.id);
      tapTimerRef.current = setTimeout(() => {
        pendingTapIdRef.current = null;
        setPendingTapId(null);
        tapTimerRef.current = null;
        emitGesture(act, 'single');
      }, 420);
    }
  };

  const handlePointerLeave = () => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldingId(null);
    setHoldPct(0);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span>НАЖАТИЕ · ДВОЙНОЙ КЛИК · УДЕРЖАНИЕ (1 СЕК)</span>
        {holdingId ? (
          <span className="text-amber-300 font-black">УДЕРЖАНИЕ: {holdPct}%</span>
        ) : pendingTapId ? (
          <span className="text-sky-300 font-black">КЛИК 1/2...</span>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {mod.actions.map((act) => {
          const st = COLOR_STYLES[act.color || 'slate'];
          const capText = extractButtonCapName(act.label);
          const isHolding = holdingId === act.id;
          const isPendingDouble = pendingTapId === act.id;
          const wasWin = mod.defused && winningActionId === act.id;
          const wasWrong = triedActions.includes(act.id);

          return (
            <button
              key={act.id}
              type="button"
              disabled={!canOperate || mod.defused}
              onPointerDown={() => handlePointerDown(act)}
              onPointerUp={() => handlePointerUp(act)}
              onPointerLeave={handlePointerLeave}
              onPointerCancel={handlePointerLeave}
              className={`relative rounded-xl border-2 p-3.5 flex flex-col items-center justify-center gap-2 select-none transition-all overflow-hidden ${
                wasWin
                  ? 'bg-emerald-950/70 border-emerald-400'
                  : isHolding
                    ? 'bg-[#1D2636] border-amber-400 scale-[0.98]'
                    : wasWrong
                      ? 'bg-red-950/35 border-red-800/70'
                      : 'bg-[#141B27] border-slate-600 hover:border-slate-400 cursor-pointer'
              } disabled:cursor-default`}
            >
              {/* Hold charge bar along bottom */}
              {isHolding && (
                <div
                  className="absolute bottom-0 left-0 h-1.5 bg-amber-400 transition-none"
                  style={{ width: `${holdPct}%` }}
                />
              )}

              {/* Tactile Push-Button Cap */}
              <div className="w-16 h-16 rounded-full bg-[#090D14] border-2 border-slate-600 shadow-inner flex items-center justify-center">
                <div
                  className={`w-12 h-12 rounded-full border-2 border-white/35 flex items-center justify-center shadow-[0_4px_0_rgba(0,0,0,0.55)] transition-transform ${
                    st.capBg
                  } ${isHolding ? 'translate-y-0.5 shadow-none' : ''}`}
                >
                  <Power className="w-5 h-5 text-slate-950" />
                </div>
              </div>

              <div className="text-center">
                <div className="font-mono text-sm font-black tracking-wider text-white">
                  {capText}
                </div>
                {isPendingDouble && (
                  <div className="font-mono text-[10px] font-bold text-sky-300">1× НАЖАТО</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SWITCHES MODULE — 4 Pure Physical Toggle Levers (Zero Preset Buttons!)
 * ============================================================================ */
const SwitchesModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  const [levers, setLevers] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);

  useEffect(() => {
    setLevers([false, false, false, false]);
  }, [mod.id]);

  const toggleLever = (slot: number) => {
    if (!canOperate || mod.defused) return;
    soundEngine.playTick();
    setLevers((prev) => {
      const next = [...prev] as [boolean, boolean, boolean, boolean];
      next[slot] = !next[slot];
      return next;
    });
  };

  const handleCommit = () => {
    if (!canOperate || mod.defused) return;
    const matched = mod.actions.find((act) => {
      const pat = parseSwitchPattern(act.sublabel);
      return pat.every((v, i) => v === levers[i]);
    });
    if (matched) {
      onTriggerAction(matched.id);
    } else {
      const bits = levers.map((v) => (v ? '1' : '0')).join('');
      onTriggerAction(`sw_raw_${bits}`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>ПЕРЕКЛЮЧИТЕ ТУМБЛЕРЫ ВРУЧНУЮ И ЗАМКНИТЕ КОНТУР</span>
        <span className="text-amber-300 font-bold">
          [{levers.map((v) => (v ? 'ON' : 'OFF')).join(' · ')}]
        </span>
      </div>

      <div className="grid grid-cols-4 gap-3 bg-[#090D14] border-2 border-[#3A4558] rounded-xl p-3.5 shadow-inner">
        {[0, 1, 2, 3].map((slot) => {
          const isUp = levers[slot];
          return (
            <button
              key={slot}
              type="button"
              disabled={!canOperate || mod.defused}
              onClick={() => toggleLever(slot)}
              className="flex flex-col items-center gap-2 py-2 rounded-lg bg-[#121926] border border-slate-700 hover:border-amber-400 cursor-pointer disabled:cursor-default transition-colors"
            >
              <span
                className={`w-3 h-3 rounded-full border ${
                  isUp
                    ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                    : 'bg-slate-800 border-slate-600'
                }`}
              />
              <div className="relative w-9 h-14 rounded-md bg-[#070A10] border-2 border-slate-600 flex items-center justify-center shadow-inner">
                <div className="w-2 h-9 rounded-full bg-black" />
                <div
                  className={`absolute w-7 h-5 rounded-xs border-2 transition-transform duration-150 ${
                    isUp
                      ? '-translate-y-3.5 bg-slate-200 border-white shadow-[0_3px_6px_rgba(0,0,0,0.6)]'
                      : 'translate-y-3.5 bg-slate-600 border-slate-400 shadow-[0_-3px_6px_rgba(0,0,0,0.6)]'
                  }`}
                />
              </div>
              <span className="font-mono text-xs font-black text-slate-100">
                #{slot + 1} · {isUp ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!canOperate || mod.defused}
        onClick={handleCommit}
        className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase cursor-pointer disabled:cursor-not-allowed transition-colors"
      >
        ЗАМКНУТЬ КОНТУР
      </button>
    </div>
  );
};

/* ============================================================================
 * 4. DIAL MODULE — Real Interactive 360° Draggable & Steppable Rotary Valve
 * ============================================================================ */
function describeDialSector(deg: number): string {
  if (deg === 45) return 'СЕКТОР I (45°)';
  if (deg === 135) return 'СЕКТОР II (135°)';
  if (deg === 225) return 'СЕКТОР III (225°)';
  if (deg === 315) return 'СЕКТОР IV (315°)';
  return `${deg}° (НЕЙТРАЛЬ)`;
}

const DialModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  const [angle, setAngle] = useState<number>(0);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const lastAngleRef = useRef<number>(0);

  useEffect(() => {
    setAngle(0);
    lastAngleRef.current = 0;
  }, [mod.id]);

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientY - cy, clientX - cx);
    // 0° at top (12 o'clock), clockwise
    let deg = Math.round((rad * 180) / Math.PI + 90);
    deg = ((deg % 360) + 360) % 360;
    const snapped = (Math.round(deg / 45) * 45) % 360;
    if (snapped !== lastAngleRef.current) {
      lastAngleRef.current = snapped;
      soundEngine.playTick();
      setAngle(snapped);
    }
  };

  const stepAngle = (delta: number) => {
    if (!canOperate || mod.defused) return;
    soundEngine.playTick();
    setAngle((prev) => {
      const next = (((prev + delta) % 360) + 360) % 360;
      lastAngleRef.current = next;
      return next;
    });
  };

  const handleLock = () => {
    if (!canOperate || mod.defused) return;
    if (angle === 45) onTriggerAction('d_1');
    else if (angle === 135) onTriggerAction('d_2');
    else if (angle === 225) onTriggerAction('d_3');
    else if (angle === 315) onTriggerAction('d_4');
    else onTriggerAction(`d_deg_${angle}`);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      {/* Interactive Rotary Dial SVG */}
      <div className="relative flex flex-col items-center shrink-0">
        <svg
          ref={svgRef}
          viewBox="0 0 180 180"
          onPointerDown={(e) => {
            if (!canOperate || mod.defused) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateAngleFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateAngleFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className={`w-40 h-40 select-none touch-none ${
            canOperate && !mod.defused ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          {/* Outer steel bezel */}
          <circle cx="90" cy="90" r="82" fill="#0B111C" stroke="#64748B" strokeWidth="4" />
          <circle cx="90" cy="90" r="68" fill="#060A11" stroke="#334155" strokeWidth="1.5" />

          {/* 8 degree detent ticks (0..315 step 45) */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const isMajor = deg % 90 === 45;
            const r1 = isMajor ? 56 : 61;
            const r2 = 68;
            return (
              <line
                key={deg}
                x1={90 + Math.cos(rad) * r1}
                y1={90 + Math.sin(rad) * r1}
                x2={90 + Math.cos(rad) * r2}
                y2={90 + Math.sin(rad) * r2}
                stroke={isMajor ? '#F59E0B' : '#475569'}
                strokeWidth={isMajor ? 3 : 1.5}
              />
            );
          })}

          {/* Quadrant Labels I, II, III, IV */}
          <text x="142" y="42" fill="#6EE7B7" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">I</text>
          <text x="142" y="148" fill="#93C5FD" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">II</text>
          <text x="38" y="148" fill="#FCD34D" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">III</text>
          <text x="38" y="42" fill="#FCA5A5" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">IV</text>

          {/* Rotating Knurled Metal Dial Knob */}
          <g
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: '90px 90px',
              transition: dragging ? 'none' : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <circle cx="90" cy="90" r="42" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="90" cy="90" r="34" fill="#0F172A" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 4" />
            {/* Pointer bar */}
            <line x1="90" y1="98" x2="90" y2="34" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
            <polygon points="90,26 83,39 97,39" fill="#FCA5A5" />
            <circle cx="90" cy="90" r="11" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
          </g>
        </svg>
        <span className="font-mono text-[10px] text-slate-400">
          КРУТИТЕ МЫШКОЙ ИЛИ КНОПКАМИ
        </span>
      </div>

      {/* Controls & Angle Readout */}
      <div className="flex-1 w-full space-y-3">
        <div className="rounded-lg bg-[#070B12] border-2 border-slate-700 px-3.5 py-2.5 text-center">
          <div className="font-mono text-[10px] text-slate-400 uppercase">
            ТЕКУЩЕЕ ПОЛОЖЕНИЕ ВЕНТИЛЯ
          </div>
          <div className="font-mono text-lg font-black text-amber-300 mt-0.5">
            {describeDialSector(angle)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!canOperate || mod.defused}
            onClick={() => stepAngle(-45)}
            className="py-2.5 px-3 rounded-lg bg-[#161F2E] hover:bg-[#1F2C40] border-2 border-slate-600 text-slate-100 font-mono text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            <span>−45° ВЛЕВО</span>
          </button>
          <button
            type="button"
            disabled={!canOperate || mod.defused}
            onClick={() => stepAngle(45)}
            className="py-2.5 px-3 rounded-lg bg-[#161F2E] hover:bg-[#1F2C40] border-2 border-slate-600 text-slate-100 font-mono text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <span>ВПРАВО +45°</span>
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!canOperate || mod.defused}
          onClick={handleLock}
          className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          ФИКСИРОВАТЬ ВЕНТИЛЬ
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. SYMBOLS MODULE — 8 Individual Ancient/Math Glyph Keys (2-Step Sequence)
 * ============================================================================ */
const ALL_GLYPHS = ['∑', 'π', '∫', 'Δ', '√', '∞', 'α', 'Φ'] as const;

const SYMBOL_PAIR_TO_ACTION: Record<string, string> = {
  '∑|π': 'sym_sigma_pi',
  '∫|Δ': 'sym_int_delta',
  '√|∞': 'sym_sqrt_inf',
  'α|Φ': 'sym_alpha_phi',
};

const SymbolsModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  const [seq, setSeq] = useState<string[]>([]);

  useEffect(() => {
    setSeq([]);
  }, [mod.id]);

  // Deterministic scramble per module id so pairs aren't sitting right next to each other
  const arrangedGlyphs = useMemo(() => {
    const seed = mod.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const list = [...ALL_GLYPHS];
    for (let i = list.length - 1; i > 0; i--) {
      const j = (seed * (i + 3) + i * 7) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [mod.id]);

  const pressGlyph = (g: string) => {
    if (!canOperate || mod.defused || seq.length >= 2) return;
    soundEngine.playTick();
    setSeq((prev) => [...prev, g]);
  };

  const handleSubmitPair = () => {
    if (!canOperate || mod.defused || seq.length !== 2) return;
    const key = `${seq[0]}|${seq[1]}`;
    const actionId = SYMBOL_PAIR_TO_ACTION[key] || `sym_raw_${seq[0]}_${seq[1]}`;
    setSeq([]);
    onTriggerAction(actionId);
  };

  return (
    <div className="space-y-3">
      {/* 2-Slot Illuminated Sequence Display */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#070B12] border-2 border-slate-700 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-lg bg-[#111927] border-2 border-amber-400/70 font-mono text-2xl font-black text-amber-300 flex items-center justify-center">
            {seq[0] || '·'}
          </span>
          <span className="font-mono text-base font-black text-slate-500">→</span>
          <span className="w-10 h-10 rounded-lg bg-[#111927] border-2 border-amber-400/70 font-mono text-2xl font-black text-amber-300 flex items-center justify-center">
            {seq[1] || '·'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canOperate || mod.defused || seq.length === 0}
            onClick={() => {
              soundEngine.playTick();
              setSeq([]);
            }}
            className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-mono text-xs font-bold cursor-pointer"
          >
            СБРОС
          </button>
          <button
            type="button"
            disabled={!canOperate || mod.defused || seq.length !== 2}
            onClick={handleSubmitPair}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs font-black cursor-pointer"
          >
            ВВЕСТИ
          </button>
        </div>
      </div>

      {/* 4x2 Individual Glyph Keypad */}
      <div className="grid grid-cols-4 gap-2">
        {arrangedGlyphs.map((glyph) => {
          const idxInSeq = seq.indexOf(glyph);
          return (
            <button
              key={glyph}
              type="button"
              disabled={!canOperate || mod.defused || seq.length >= 2}
              onClick={() => pressGlyph(glyph)}
              className={`relative rounded-lg border-2 py-3 font-mono text-2xl font-black transition-all ${
                idxInSeq >= 0
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-[#161F2E] border-slate-600 text-white hover:border-sky-400 hover:bg-[#1E2A3D] cursor-pointer active:scale-95'
              } disabled:cursor-default`}
            >
              {glyph}
              {idxInSeq >= 0 && (
                <span className="absolute top-1 right-1.5 font-mono text-[10px] font-black text-amber-300">
                  #{idxInSeq + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. KEYPAD MODULE — Full 0–9 Manual Numeric PIN Pad (Zero Preset Codes!)
 * ============================================================================ */
const KeypadModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  const [digits, setDigits] = useState('');

  useEffect(() => {
    setDigits('');
  }, [mod.id]);

  const pressDigit = (d: string) => {
    if (!canOperate || mod.defused || digits.length >= 3) return;
    soundEngine.playTick();
    setDigits((prev) => prev + d);
  };

  const handleSubmit = () => {
    if (!canOperate || mod.defused || digits.length !== 3) return;
    const code = digits;
    setDigits('');
    onTriggerAction(`kp_${code}`);
  };

  const displayChars = [digits[0] || '_', digits[1] || '_', digits[2] || '_'];

  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-3.5">
      {/* Left: LCD Readout & Submit */}
      <div className="sm:w-44 flex flex-col justify-between gap-2.5">
        <div className="rounded-xl bg-[#04110B] border-2 border-[#2A4D3E] p-3 text-center shadow-[inset_0_3px_12px_rgba(0,0,0,0.9)]">
          <div className="font-mono text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest">
            СЕРВИСНЫЙ КОД
          </div>
          <div className="font-mono text-3xl font-black tracking-[0.28em] text-emerald-400 mt-1 pl-2">
            {mod.defused ? 'OK!' : displayChars.join('')}
          </div>
        </div>

        <button
          type="button"
          disabled={!canOperate || mod.defused || digits.length !== 3}
          onClick={handleSubmit}
          className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs sm:text-sm font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <Check className="w-4 h-4" />
          <span>ВВОД (OK)</span>
        </button>
      </div>

      {/* Right: 3x4 Mechanical Numpad */}
      <div className="flex-1 grid grid-cols-3 gap-1.5 bg-[#090D14] border-2 border-[#3A4558] rounded-xl p-2.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
          <button
            key={num}
            type="button"
            disabled={!canOperate || mod.defused || digits.length >= 3}
            onClick={() => pressDigit(num)}
            className="py-2.5 rounded-lg bg-[#1A2231] hover:bg-[#253147] border border-slate-600 hover:border-amber-400 font-mono text-lg font-black text-white shadow-[0_2px_0_rgba(0,0,0,0.7)] active:translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          disabled={!canOperate || mod.defused || digits.length === 0}
          onClick={() => {
            soundEngine.playTick();
            setDigits('');
          }}
          className="py-2.5 rounded-lg bg-red-950/70 hover:bg-red-900/80 border border-red-700 font-mono text-xs font-black text-red-200 cursor-pointer disabled:opacity-40"
        >
          CLR
        </button>

        <button
          type="button"
          disabled={!canOperate || mod.defused || digits.length >= 3}
          onClick={() => pressDigit('0')}
          className="py-2.5 rounded-lg bg-[#1A2231] hover:bg-[#253147] border border-slate-600 hover:border-amber-400 font-mono text-lg font-black text-white shadow-[0_2px_0_rgba(0,0,0,0.7)] active:translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
          0
        </button>

        <button
          type="button"
          disabled={!canOperate || mod.defused || digits.length === 0}
          onClick={() => {
            soundEngine.playTick();
            setDigits((prev) => prev.slice(0, -1));
          }}
          className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 flex items-center justify-center cursor-pointer disabled:opacity-40"
        >
          <Delete className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. SLIDERS MODULE — Real Draggable Dual Hardware Faders (0..100% step 5%)
 * ============================================================================ */
const SlidersModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  const [valA, setValA] = useState(50);
  const [valB, setValB] = useState(50);

  useEffect(() => {
    setValA(50);
    setValB(50);
  }, [mod.id]);

  const adjust = (which: 'A' | 'B', next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next / 5) * 5));
    if (which === 'A') {
      if (clamped !== valA) soundEngine.playTick();
      setValA(clamped);
    } else {
      if (clamped !== valB) soundEngine.playTick();
      setValB(clamped);
    }
  };

  const handleApply = () => {
    if (!canOperate || mod.defused) return;
    onTriggerAction(`sl_${valA}_${valB}`);
  };

  const faders = [
    { key: 'A' as const, label: 'РЕОСТАТ A', val: valA, accent: 'accent-amber-400', bar: 'bg-amber-400', text: 'text-amber-300' },
    { key: 'B' as const, label: 'РЕОСТАТ B', val: valB, accent: 'accent-sky-400', bar: 'bg-sky-400', text: 'text-sky-300' },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-[#090D14] border-2 border-[#3A4558] p-3.5 space-y-4 shadow-inner">
        {faders.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-black text-slate-300">{f.label}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canOperate || mod.defused || f.val <= 0}
                  onClick={() => adjust(f.key, f.val - 5)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 font-mono text-[11px] font-black text-slate-200 cursor-pointer disabled:opacity-40"
                >
                  −5%
                </button>
                <span className={`font-mono text-sm font-black w-12 text-center ${f.text}`}>
                  {f.val}%
                </span>
                <button
                  type="button"
                  disabled={!canOperate || mod.defused || f.val >= 100}
                  onClick={() => adjust(f.key, f.val + 5)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 font-mono text-[11px] font-black text-slate-200 cursor-pointer disabled:opacity-40"
                >
                  +5%
                </button>
              </div>
            </div>

            <div className="relative pt-1">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!canOperate || mod.defused}
                value={f.val}
                onChange={(e) => adjust(f.key, Number(e.target.value))}
                className={`w-full h-3 rounded-lg bg-slate-800 cursor-pointer disabled:cursor-default ${f.accent}`}
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-500 mt-1 px-0.5">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={!canOperate || mod.defused}
        onClick={handleApply}
        className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase cursor-pointer disabled:cursor-not-allowed transition-colors"
      >
        УСТАНОВИТЬ БАЛАНС (A: {valA}% · B: {valB}%)
      </button>
    </div>
  );
};

/* ============================================================================
 * 8. FUSE MODULE — Hinged Safety Cover + 2-Step Unclip & Extract Cartridges
 * ============================================================================ */
const FuseModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  triedActions,
  winningActionId,
  onTriggerAction,
}) => {
  const [coverOpen, setCoverOpen] = useState(false);
  const [unclippedId, setUnclippedId] = useState<string | null>(null);

  useEffect(() => {
    setCoverOpen(false);
    setUnclippedId(null);
  }, [mod.id]);

  const handleFuseClick = (actId: string) => {
    if (!canOperate || mod.defused || !coverOpen) return;
    if (triedActions.includes(actId)) return;
    soundEngine.playTick();

    if (unclippedId === actId) {
      setUnclippedId(null);
      onTriggerAction(actId);
    } else {
      setUnclippedId(actId);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span>
          {!coverOpen
            ? 'ШАГ 1: ОТКРОЙТЕ ЗАЩИТНУЮ КРЫШКУ КОЛОДКИ'
            : unclippedId
              ? 'ШАГ 3: НАЖМИТЕ ЕЩЁ РАЗ, ЧТОБЫ ВЫДЕРНУТЬ ПАТРОН!'
              : 'ШАГ 2: ОТСТЕГНИТЕ ЗАЖИМ НУЖНОГО ПАТРОНА'}
        </span>
        <button
          type="button"
          disabled={!canOperate || mod.defused}
          onClick={() => {
            soundEngine.playTick();
            setCoverOpen((v) => !v);
            setUnclippedId(null);
          }}
          className={`px-2.5 py-1 rounded border font-mono text-[11px] font-black flex items-center gap-1 cursor-pointer disabled:opacity-40 ${
            coverOpen
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-amber-400'
          }`}
        >
          {coverOpen ? <LockOpen className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
          <span>{coverOpen ? 'КРЫШКА ОТКРЫТА' : 'ОТКРЫТЬ КРЫШКУ'}</span>
        </button>
      </div>

      <div className="relative rounded-xl bg-[#090D14] border-2 border-[#3A4558] p-3 overflow-hidden">
        {/* Hinged Translucent Polycarbonate Safety Shield */}
        {!coverOpen && !mod.defused && (
          <button
            type="button"
            disabled={!canOperate}
            onClick={() => {
              soundEngine.playTick();
              setCoverOpen(true);
            }}
            className="absolute inset-0 z-20 bg-amber-950/35 backdrop-blur-[1.5px] border-2 border-dashed border-amber-400/70 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-amber-950/25 transition-colors"
          >
            <Shield className="w-7 h-7 text-amber-300" />
            <span className="font-mono text-xs font-black tracking-wider text-amber-200 uppercase">
              НАЖМИТЕ, ЧТОБЫ ПОДНЯТЬ ЗАЩИТНУЮ КРЫШКУ
            </span>
          </button>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {mod.actions.map((act) => {
            const st = COLOR_STYLES[act.color || 'slate'];
            const wasWin = mod.defused && winningActionId === act.id;
            const wasWrong = triedActions.includes(act.id);
            const isUnclipped = unclippedId === act.id;
            const pulled = wasWin || wasWrong;
            const shortName = act.label.replace(/^Извлечь\s+патрон\s+/i, '');

            return (
              <button
                key={act.id}
                type="button"
                disabled={!canOperate || mod.defused || !coverOpen || wasWrong}
                onClick={() => handleFuseClick(act.id)}
                className={`rounded-lg border-2 p-2.5 flex flex-col items-center gap-2 transition-all ${
                  wasWin
                    ? 'bg-emerald-950/70 border-emerald-400'
                    : wasWrong
                      ? 'bg-red-950/40 border-red-800/70 opacity-50'
                      : isUnclipped
                        ? 'bg-amber-950/50 border-amber-400 cursor-pointer'
                        : 'bg-[#141B27] border-slate-700 hover:border-slate-400 cursor-pointer'
                } disabled:cursor-default`}
              >
                {/* Glass & Brass Cartridge */}
                <div className="relative h-16 flex items-center justify-center">
                  <div
                    className={`w-9 h-14 rounded-md border-2 border-slate-400 bg-slate-950 flex flex-col justify-between p-1 transition-transform duration-200 ${
                      pulled
                        ? '-translate-y-4 opacity-25'
                        : isUnclipped
                          ? '-translate-y-2 border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                          : ''
                    }`}
                  >
                    <div className="h-2.5 rounded-xs bg-amber-500 border-b border-amber-300" />
                    <div className="flex-1 flex items-center justify-center">
                      <div className={`w-2 h-6 rounded-full ${st.capBg}`} />
                    </div>
                    <div className="h-2.5 rounded-xs bg-amber-500 border-t border-amber-300" />
                  </div>
                </div>

                <div className="text-center">
                  <div className="font-mono text-xs font-black text-white">{shortName}</div>
                  <div className="font-mono text-[10px] font-bold text-amber-300 mt-0.5">
                    {pulled
                      ? 'ИЗВЛЕЧЁН'
                      : isUnclipped
                        ? 'ТЯНУТЬ ↑'
                        : 'ЗАЖАТ'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. FREQUENCY MODULE — Live CRT Oscilloscope + Analog MHz Tuner (88.0–114.0)
 * ============================================================================ */
const FREQ_TENTHS_TO_ACTION: Record<number, string> = {
  885: 'fr_88',
  962: 'fr_96',
  1048: 'fr_104',
  1120: 'fr_112',
};

const FrequencyModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  onTriggerAction,
}) => {
  // Stored in integer tenths of MHz: 880 = 88.0 MHz .. 1140 = 114.0 MHz
  const [tenths, setTenths] = useState(1000);

  useEffect(() => {
    setTenths(1000);
  }, [mod.id]);

  const setFreq = (next: number) => {
    const clamped = Math.max(880, Math.min(1140, Math.round(next)));
    if (clamped !== tenths) soundEngine.playTick();
    setTenths(clamped);
  };

  // Dynamic sine wave path responding to frequency
  const wavePath = useMemo(() => {
    const cycles = 2.5 + ((tenths - 880) / 260) * 6.5;
    const pts: string[] = [];
    for (let x = 0; x <= 220; x += 4) {
      const y = 20 + Math.sin((x / 220) * Math.PI * 2 * cycles) * 12;
      pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [tenths]);

  const needlePct = ((tenths - 880) / (1140 - 880)) * 100;

  const handleTransmit = () => {
    if (!canOperate || mod.defused) return;
    const matched = FREQ_TENTHS_TO_ACTION[tenths];
    if (matched) {
      onTriggerAction(matched);
    } else {
      onTriggerAction(`fr_raw_${(tenths / 10).toFixed(1)}`);
    }
  };

  return (
    <div className="space-y-3">
      {/* Live CRT Oscilloscope & Digital Readout */}
      <div className="rounded-xl bg-[#05140E] border-2 border-emerald-800/80 p-3 flex items-center justify-between gap-3 shadow-inner">
        <svg viewBox="0 0 220 40" className="flex-1 h-10">
          <line x1="0" y1="20" x2="220" y2="20" stroke="#065F46" strokeWidth="1" strokeDasharray="3 3" />
          <path d={wavePath} fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div className="text-right shrink-0">
          <div className="font-mono text-[10px] font-bold text-emerald-500 uppercase">ЧАСТОТА</div>
          <div className="font-mono text-xl sm:text-2xl font-black text-emerald-300 tabular-nums">
            {(tenths / 10).toFixed(1)} <span className="text-xs">МГц</span>
          </div>
        </div>
      </div>

      {/* Illuminated Analog Scale + Slider */}
      <div className="rounded-xl bg-[#0A0E16] border border-slate-700 p-3 space-y-2">
        <div className="relative h-6 rounded bg-[#141A24] border border-slate-700 overflow-hidden">
          <div className="absolute inset-0 flex justify-between items-end px-2 pb-1 font-mono text-[9px] text-slate-400">
            <span>88</span>
            <span>94</span>
            <span>100</span>
            <span>106</span>
            <span>112</span>
          </div>
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.95)]"
            style={{ left: `${needlePct}%` }}
          />
        </div>

        <input
          type="range"
          min={880}
          max={1140}
          step={1}
          disabled={!canOperate || mod.defused}
          value={tenths}
          onChange={(e) => setFreq(Number(e.target.value))}
          className="w-full h-2.5 rounded-lg bg-slate-800 accent-emerald-400 cursor-pointer disabled:cursor-default"
        />

        {/* Fine & Coarse Brass Tuning Buttons */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: '−1.0', delta: -10 },
            { label: '−0.1', delta: -1 },
            { label: '+0.1', delta: 1 },
            { label: '+1.0', delta: 10 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              disabled={!canOperate || mod.defused}
              onClick={() => setFreq(tenths + btn.delta)}
              className="py-1.5 rounded bg-[#161F2E] hover:bg-[#222F45] border border-slate-600 font-mono text-xs font-black text-slate-200 cursor-pointer disabled:opacity-40"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!canOperate || mod.defused}
        onClick={handleTransmit}
        className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-colors"
      >
        <Radio className="w-4 h-4" />
        <span>ПОДАТЬ СИГНАЛ ГЛУШЕНИЯ ({(tenths / 10).toFixed(1)} МГц)</span>
      </button>
    </div>
  );
};

/* ============================================================================
 * 10. VALVE MODULE — 4 Handwheel Pipe Valves (Crank 3 Turns to Vent Pressure!)
 * ============================================================================ */
const ValveModule: React.FC<BombHardwareModuleProps> = ({
  mod,
  canOperate,
  triedActions,
  winningActionId,
  onTriggerAction,
}) => {
  const [turnsById, setTurnsById] = useState<Record<string, number>>({});

  useEffect(() => {
    setTurnsById({});
  }, [mod.id]);

  const crankValve = (actId: string) => {
    if (!canOperate || mod.defused || triedActions.includes(actId)) return;
    soundEngine.playTick();
    const nextTurns = (turnsById[actId] || 0) + 1;
    if (nextTurns >= 3) {
      setTurnsById((prev) => ({ ...prev, [actId]: 3 }));
      onTriggerAction(actId);
    } else {
      setTurnsById((prev) => ({ ...prev, [actId]: nextTurns }));
    }
  };

  const closeValve = (actId: string) => {
    if (!canOperate || mod.defused) return;
    soundEngine.playTick();
    setTurnsById((prev) => ({ ...prev, [actId]: 0 }));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>КРУТИТЕ МАХОВИК КЛАПАНА (3 ОБОРОТА ДЛЯ СБРОСА ДАВЛЕНИЯ)</span>
        <Zap className="w-3.5 h-3.5 text-amber-400" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {mod.actions.map((act) => {
          const st = COLOR_STYLES[act.color || 'slate'];
          const wasWin = mod.defused && winningActionId === act.id;
          const wasWrong = triedActions.includes(act.id);
          const turns = wasWin ? 3 : turnsById[act.id] || 0;
          const pressureBar = Math.max(0, 4.0 - turns * 1.33);
          const gasCode = act.label.replace(/^Стравить\s+контур\s+/i, '');

          return (
            <div
              key={act.id}
              className={`rounded-xl border-2 p-3 flex items-center gap-3 transition-colors ${
                wasWin
                  ? 'bg-emerald-950/70 border-emerald-400'
                  : wasWrong
                    ? 'bg-red-950/35 border-red-800/70 opacity-55'
                    : turns > 0
                      ? 'bg-amber-950/35 border-amber-400/80'
                      : 'bg-[#121822] border-slate-700'
              }`}
            >
              {/* Clickable Spoked Metal Handwheel */}
              <button
                type="button"
                disabled={!canOperate || mod.defused || wasWrong}
                onClick={() => crankValve(act.id)}
                title="Повернуть клапан (+1 оборот)"
                className="w-14 h-14 shrink-0 rounded-full bg-[#090D14] border border-slate-700 flex items-center justify-center cursor-pointer disabled:cursor-default hover:border-amber-400 transition-colors"
              >
                <svg
                  viewBox="0 0 64 64"
                  className="w-12 h-12"
                  style={{
                    transform: `rotate(${turns * 120}deg)`,
                    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <circle cx="32" cy="32" r="24" fill="none" stroke={st.stroke} strokeWidth="6" />
                  <line x1="32" y1="8" x2="32" y2="56" stroke={st.highlight} strokeWidth="3.5" />
                  <line x1="11" y1="20" x2="53" y2="44" stroke={st.highlight} strokeWidth="3.5" />
                  <line x1="53" y1="20" x2="11" y2="44" stroke={st.highlight} strokeWidth="3.5" />
                  <circle cx="32" cy="32" r="7" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2" />
                </svg>
              </button>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <div className="font-mono text-sm font-black text-white flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{gasCode}</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-slate-400">
                    {act.sublabel}
                  </span>
                </div>

                {/* Live Pressure Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between font-mono text-[10px] font-bold text-slate-300">
                    <span>ДАВЛЕНИЕ</span>
                    <span className={turns >= 3 ? 'text-emerald-400' : 'text-amber-300'}>
                      {pressureBar.toFixed(1)} BAR
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${st.capBg}`}
                      style={{ width: `${Math.max(0, 100 - turns * 33.4)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    disabled={!canOperate || mod.defused || wasWrong}
                    onClick={() => crankValve(act.id)}
                    className="flex-1 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 border border-slate-600 font-mono text-[10px] font-black text-slate-100 cursor-pointer disabled:opacity-40 transition-colors"
                  >
                    {wasWin
                      ? 'СТРАВЛЕНО'
                      : turns === 2
                        ? 'ОБОРОТ 3/3 (СБРОС!)'
                        : `КРУТИТЬ (${turns}/3)`}
                  </button>
                  {turns > 0 && turns < 3 && !mod.defused && (
                    <button
                      type="button"
                      onClick={() => closeValve(act.id)}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 font-mono text-[10px] text-slate-400 cursor-pointer"
                    >
                      Закр.
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * DISPATCHER COMPONENT
 * ============================================================================ */
export const BombHardwareModule: React.FC<BombHardwareModuleProps> = (props) => {
  switch (props.mod.type) {
    case 'wires':
      return <WiresModule {...props} />;
    case 'button':
      return <ButtonModule {...props} />;
    case 'switches':
      return <SwitchesModule {...props} />;
    case 'dial':
      return <DialModule {...props} />;
    case 'symbols':
      return <SymbolsModule {...props} />;
    case 'keypad':
      return <KeypadModule {...props} />;
    case 'sliders':
      return <SlidersModule {...props} />;
    case 'fuse':
      return <FuseModule {...props} />;
    case 'frequency':
      return <FrequencyModule {...props} />;
    case 'valve':
      return <ValveModule {...props} />;
    default:
      return null;
  }
};
