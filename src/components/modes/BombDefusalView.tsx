import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bomb,
  ShieldAlert,
  BookOpen,
  CheckCircle2,
  XCircle,
  Send,
  Scissors,
  Power,
  Gauge,
  Grid,
  Cpu,
  AlertTriangle,
  Radio,
} from 'lucide-react';
import {
  BombActionOption,
  BombModulePublic,
  BombModuleType,
  PlayerPublicState,
  RoomPublicState,
} from '../../shared/types';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSelectModule: (index: number) => void;
  onAction: (moduleId: string, actionId: string) => void;
  onSendChat: (text: string) => void;
}

const MODULE_TYPE_LABELS: Record<BombModuleType, string> = {
  wires: 'Провода',
  button: 'Пульт кнопок',
  switches: 'Тумблеры',
  dial: 'Вентиль',
  symbols: 'Клавиши',
};

const MODULE_TYPE_ICONS: Record<BombModuleType, React.ReactNode> = {
  wires: <Scissors className="w-3.5 h-3.5" />,
  button: <Power className="w-3.5 h-3.5" />,
  switches: <Cpu className="w-3.5 h-3.5" />,
  dial: <Gauge className="w-3.5 h-3.5" />,
  symbols: <Grid className="w-3.5 h-3.5" />,
};

type WireColor = NonNullable<BombActionOption['color']>;

const WIRE_STYLES: Record<
  WireColor,
  {
    stroke: string;
    highlight: string;
    glow: string;
    capBg: string;
    btnBg: string;
    btnBorder: string;
    text: string;
  }
> = {
  red: {
    stroke: '#DC2626',
    highlight: '#FCA5A5',
    glow: 'rgba(239,68,68,0.4)',
    capBg: 'bg-red-600',
    btnBg: 'bg-red-950/75 hover:bg-red-900/80',
    btnBorder: 'border-red-500/75',
    text: 'text-red-200',
  },
  emerald: {
    stroke: '#10B981',
    highlight: '#A7F3D0',
    glow: 'rgba(16,185,129,0.4)',
    capBg: 'bg-emerald-500',
    btnBg: 'bg-emerald-950/75 hover:bg-emerald-900/80',
    btnBorder: 'border-emerald-500/75',
    text: 'text-emerald-200',
  },
  blue: {
    stroke: '#3B82F6',
    highlight: '#BFDBFE',
    glow: 'rgba(59,130,246,0.4)',
    capBg: 'bg-blue-500',
    btnBg: 'bg-blue-950/75 hover:bg-blue-900/80',
    btnBorder: 'border-blue-500/75',
    text: 'text-blue-200',
  },
  amber: {
    stroke: '#F59E0B',
    highlight: '#FDE68A',
    glow: 'rgba(245,158,11,0.4)',
    capBg: 'bg-amber-500',
    btnBg: 'bg-amber-950/75 hover:bg-amber-900/80',
    btnBorder: 'border-amber-500/75',
    text: 'text-amber-200',
  },
  slate: {
    stroke: '#94A3B8',
    highlight: '#E2E8F0',
    glow: 'rgba(148,163,184,0.35)',
    capBg: 'bg-slate-400',
    btnBg: 'bg-slate-800 hover:bg-slate-700',
    btnBorder: 'border-slate-500',
    text: 'text-slate-200',
  },
};

function parseSwitchPattern(sublabel?: string): [boolean, boolean, boolean, boolean] {
  const parts = (sublabel || '')
    .replace(/[\[\]]/g, '')
    .split('·')
    .map((s) => s.trim() === 'ON');
  return [Boolean(parts[0]), Boolean(parts[1]), Boolean(parts[2]), Boolean(parts[3])];
}

function parseDialAngle(actionId: string): number {
  if (actionId === 'd_1') return 45;
  if (actionId === 'd_2') return 135;
  if (actionId === 'd_3') return 225;
  if (actionId === 'd_4') return 315;
  return 0;
}

function formatClock(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const BombDefusalView: React.FC<Props> = React.memo(
  ({ room, me, onSelectModule, onAction, onSendChat }) => {
    const bomb = room.bombState;
    const [chatText, setChatText] = useState('');
    const [manualTabIndex, setManualTabIndex] = useState(0);
    const [remainingMs, setRemainingMs] = useState<number>(room.settings.timePerRoundSec * 1000);
    // Visual hardware memory per bomb round
    const [attemptedByMod, setAttemptedByMod] = useState<Record<string, string[]>>({});
    const [defusedActionByMod, setDefusedActionByMod] = useState<Record<string, string>>({});
    const [pendingActionByMod, setPendingActionByMod] = useState<Record<string, string>>({});
    const [switchLevers, setSwitchLevers] = useState<
      Record<string, [boolean, boolean, boolean, boolean]>
    >({});
    const [dialAngles, setDialAngles] = useState<Record<string, number>>({});
    const [shakingModId, setShakingModId] = useState<string | null>(null);
    const lastActionRef = useRef<string | null>(null);

    // Reset hardware visuals cleanly on each new bomb round
    useEffect(() => {
      setAttemptedByMod({});
      setDefusedActionByMod({});
      setPendingActionByMod({});
      setSwitchLevers({});
      setDialAngles({});
      setShakingModId(null);
      lastActionRef.current = null;
    }, [room.currentRound, bomb?.modules.length]);

    // Track live countdown for the bomb's internal 7-segment display
    useEffect(() => {
      const update = () => {
        if (room.status === 'paused' && room.pauseRemainingMs != null) {
          setRemainingMs(room.pauseRemainingMs);
        } else if (room.status === 'playing' && room.roundEndsAt) {
          setRemainingMs(Math.max(0, room.roundEndsAt - Date.now()));
        } else if (room.status === 'round_reveal') {
          setRemainingMs(0);
        }
      };
      update();
      const t = setInterval(update, 200);
      return () => clearInterval(t);
    }, [room.roundEndsAt, room.status, room.pauseRemainingMs]);

    const defusedCountVal = bomb ? bomb.modules.filter((m) => m.defused).length : 0;

    // Sync sound & visual outcome feedback (shake on wrong strike, lock green action on defuse)
    useEffect(() => {
      if (!bomb?.lastActionText) return;
      const eventKey = `${bomb.lastActionText}|${bomb.strikesLeft}|${defusedCountVal}`;
      if (eventKey === lastActionRef.current) return;
      lastActionRef.current = eventKey;

      if (bomb.lastActionTone === 'success') {
        soundEngine.playCorrect();
        setDefusedActionByMod((prev) => {
          const next = { ...prev };
          for (const mod of bomb.modules) {
            if (mod.defused && !next[mod.id] && pendingActionByMod[mod.id]) {
              next[mod.id] = pendingActionByMod[mod.id];
            }
          }
          return next;
        });
      } else if (bomb.lastActionTone === 'error') {
        soundEngine.playWrong();
        const activeMod = bomb.modules[bomb.activeModuleIndex];
        if (activeMod) {
          setShakingModId(activeMod.id);
          const pending = pendingActionByMod[activeMod.id];
          if (pending) {
            setAttemptedByMod((prev) => ({
              ...prev,
              [activeMod.id]: prev[activeMod.id]?.includes(pending)
                ? prev[activeMod.id]
                : [...(prev[activeMod.id] || []), pending],
            }));
          }
          const timer = setTimeout(() => setShakingModId(null), 500);
          return () => clearTimeout(timer);
        }
      }
    }, [bomb?.lastActionText, bomb?.lastActionTone, bomb?.strikesLeft, defusedCountVal, bomb?.modules, bomb?.activeModuleIndex, pendingActionByMod]);

    useEffect(() => {
      if (bomb) {
        setManualTabIndex(bomb.activeModuleIndex);
      }
    }, [bomb?.activeModuleIndex]);

    const connectedCount = room.players.filter((p) => p.connected).length;
    const isExpert = Boolean(me && bomb && me.id === bomb.bombExpertId);
    const isSolo = connectedCount <= 1;
    const expertPlayer = room.players.find((p) => p.id === bomb?.bombExpertId);
    const isReveal = room.status === 'round_reveal';
    const isPlaying = room.status === 'playing';
    const canOperateHardware = isPlaying && (!isExpert || isSolo);

    const activeManualSection = useMemo(
      () => bomb?.manual?.[manualTabIndex] || bomb?.manual?.[0] || null,
      [bomb?.manual, manualTabIndex]
    );

    if (!bomb) return null;

    const defusedCount = bomb.modules.filter((m) => m.defused).length;
    const activeModule: BombModulePublic | undefined =
      bomb.modules[bomb.activeModuleIndex] || bomb.modules[0];
    const showManual = Boolean(bomb.manual && activeManualSection);
    const isExploded = bomb.outcome === 'exploded';
    const isAllDefused = bomb.outcome === 'defused';

    const triggerHardwareAction = (modIdx: number, modId: string, actionId: string) => {
      if (!canOperateHardware) return;
      soundEngine.playTick();
      if (modIdx !== bomb.activeModuleIndex) {
        onSelectModule(modIdx);
      }
      setPendingActionByMod((prev) => ({ ...prev, [modId]: actionId }));
      onAction(modId, actionId);
    };

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatText.trim()) return;
      onSendChat(chatText.trim());
      setChatText('');
    };

    const renderCompartmentFaceplate = (mod: BombModulePublic, modIdx: number) => {
      const tried = attemptedByMod[mod.id] || [];
      const winningAct = defusedActionByMod[mod.id];
      const isOperatorView = !isExpert || isSolo;

      // Expert in multiplayer sees locked telemetry faceplates (no spoilers, no controls)
      if (!isOperatorView) {
        return (
          <div className="h-44 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-center p-4 text-center gap-2">
            <div
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
                mod.defused
                  ? 'bg-emerald-950 border-emerald-400 text-emerald-400'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              {mod.defused ? <CheckCircle2 className="w-5 h-5" /> : MODULE_TYPE_ICONS[mod.type]}
            </div>
            <div className="font-mono text-xs font-bold text-slate-200">
              {mod.defused
                ? 'ОТСЕК ОБЕЗВРЕЖЕН'
                : 'УПРАВЛЕНИЕ У САПЁРОВ'}
            </div>
            <div className="text-[11px] text-slate-500">
              Сверьтесь с инструкцией [{mod.serialTag}]
            </div>
          </div>
        );
      }

      // 1. WIRES COMPARTMENT — Drawn curved insulated cables between brass terminal blocks
      if (mod.type === 'wires') {
        return (
          <div className="rounded-xl bg-[#0B1018] border border-slate-800 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
              <span>КЛЕММЫ ЖГУТА</span>
              <span>КЛИК — ПЕРЕРЕЗАТЬ</span>
            </div>
            <div className="space-y-1.5">
              {mod.actions.map((act) => {
                const st = WIRE_STYLES[act.color || 'slate'];
                const isPair = act.label.toLowerCase().includes('2 ');
                const isCutWrong = tried.includes(act.id);
                const isCutWin = mod.defused && winningAct === act.id;
                const isCut = isCutWrong || isCutWin;

                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={!canOperateHardware || mod.defused || isCutWrong}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHardwareAction(modIdx, mod.id, act.id);
                    }}
                    className={`group w-full rounded-lg border px-2.5 py-1.5 flex items-center gap-2.5 text-left transition-all ${
                      isCutWin
                        ? 'bg-emerald-950/60 border-emerald-500/70'
                        : isCutWrong
                          ? 'bg-slate-950/80 border-red-900/60 opacity-55'
                          : 'bg-slate-900/85 border-slate-700/80 hover:border-amber-400/70 hover:bg-slate-800/90 cursor-pointer'
                    } disabled:cursor-default`}
                  >
                    {/* Drawn SVG Cable with left/right brass screws & cut gap when severed */}
                    <svg viewBox="0 0 116 24" className="w-24 sm:w-28 h-6 shrink-0">
                      {/* Terminal blocks */}
                      <rect x="0" y="3" width="8" height="18" rx="1.5" fill="#475569" stroke="#94A3B8" strokeWidth="1" />
                      <rect x="108" y="3" width="8" height="18" rx="1.5" fill="#475569" stroke="#94A3B8" strokeWidth="1" />
                      <circle cx="4" cy="12" r="2" fill="#CBD5E1" />
                      <circle cx="112" cy="12" r="2" fill="#CBD5E1" />

                      {(isPair ? [7, 17] : [12]).map((yPos, idx) =>
                        isCut ? (
                          <g key={idx}>
                            <path
                              d={`M8 ${yPos} Q28 ${yPos - 4} 46 ${yPos + 2}`}
                              fill="none"
                              stroke={st.stroke}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            <path
                              d={`M70 ${yPos - 2} Q88 ${yPos + 4} 108 ${yPos}`}
                              fill="none"
                              stroke={st.stroke}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            <circle cx="47" cy={yPos + 2} r="1.8" fill="#FDE68A" />
                            <circle cx="69" cy={yPos - 2} r="1.8" fill="#FDE68A" />
                          </g>
                        ) : (
                          <g key={idx}>
                            <path
                              d={`M8 ${yPos} C36 ${yPos - 3}, 80 ${yPos + 3}, 108 ${yPos}`}
                              fill="none"
                              stroke={st.stroke}
                              strokeWidth="4"
                              strokeLinecap="round"
                            />
                            <path
                              d={`M12 ${yPos - 0.8} C38 ${yPos - 3.5}, 78 ${yPos + 2.2}, 104 ${yPos - 0.8}`}
                              fill="none"
                              stroke={st.highlight}
                              strokeOpacity="0.45"
                              strokeWidth="1"
                            />
                          </g>
                        )
                      )}
                    </svg>

                    <span className="text-[11px] font-bold text-slate-200 leading-tight flex-1">
                      {act.label.replace(/^Перерезать\s+/i, '')}
                    </span>

                    <Scissors
                      className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                        isCut
                          ? 'text-slate-600 opacity-40'
                          : 'text-slate-400 group-hover:text-amber-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // 2. BUTTON COMPARTMENT — 4 tactile 3D recessed cylindrical push-buttons
      if (mod.type === 'button') {
        return (
          <div className="rounded-xl bg-[#0B1018] border border-slate-800 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>КНОПОЧНЫЙ ПУЛЬТ</span>
              <span>НАЖМИТЕ КЛАВИШУ</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {mod.actions.map((act) => {
                const st = WIRE_STYLES[act.color || 'slate'];
                const wasWrong = tried.includes(act.id);
                const wasWin = mod.defused && winningAct === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={!canOperateHardware || mod.defused}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHardwareAction(modIdx, mod.id, act.id);
                    }}
                    className={`rounded-xl border p-2.5 flex items-center gap-2.5 text-left transition-all ${
                      wasWin
                        ? 'bg-emerald-950/70 border-emerald-400'
                        : wasWrong
                          ? 'bg-red-950/35 border-red-800/70 opacity-65'
                          : 'bg-slate-900 border-slate-700 hover:border-slate-500 cursor-pointer active:translate-y-0.5'
                    } disabled:cursor-default`}
                  >
                    {/* Physical 3D Bezel + Button Cap */}
                    <span className="relative w-10 h-10 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center shrink-0 shadow-inner">
                      <span
                        className={`w-7 h-7 rounded-full border border-white/35 shadow-[inset_0_2px_4px_rgba(255,255,255,0.45),0_3px_0_rgba(0,0,0,0.75)] flex items-center justify-center transition-transform ${
                          wasWin ? 'translate-y-0.5 brightness-110' : ''
                        } ${st.capBg}`}
                      >
                        <Power className="w-3.5 h-3.5 text-slate-950" />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-white leading-tight">
                        {act.label}
                      </div>
                      {act.sublabel && (
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {act.sublabel}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // 3. SWITCHES COMPARTMENT — 4 interactive drawn metal toggle levers + circuit schematic triggers
      if (mod.type === 'switches') {
        const currentLevers = switchLevers[mod.id] || [false, false, false, false];
        const matchingAction = mod.actions.find((act) => {
          const pat = parseSwitchPattern(act.sublabel);
          return pat.every((v, idx) => v === currentLevers[idx]);
        });

        return (
          <div className="rounded-xl bg-[#0B1018] border border-slate-800 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>РЫЧАГИ #1–#4</span>
              <span>ПОДНИМИТЕ И ЗАМКНИТЕ</span>
            </div>

            {/* Physical Drawn Toggle Lever Bank */}
            <div className="grid grid-cols-4 gap-2 bg-slate-950 border border-slate-800 rounded-lg p-2">
              {[0, 1, 2, 3].map((slot) => {
                const isUp = currentLevers[slot];
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!canOperateHardware || mod.defused}
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playTick();
                      setSwitchLevers((prev) => {
                        const cur = prev[mod.id] || [false, false, false, false];
                        const next: [boolean, boolean, boolean, boolean] = [...cur] as [
                          boolean,
                          boolean,
                          boolean,
                          boolean,
                        ];
                        next[slot] = !next[slot];
                        return { ...prev, [mod.id]: next };
                      });
                    }}
                    className="flex flex-col items-center gap-1 py-1 rounded hover:bg-slate-900/80 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isUp
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                          : 'bg-slate-700'
                      }`}
                    />
                    {/* Recessed Metal Toggle Track + Lever */}
                    <div className="relative w-7 h-11 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shadow-inner">
                      <div className="w-1.5 h-7 rounded-full bg-black/80" />
                      <div
                        className={`absolute w-5 h-4 rounded-xs border transition-all duration-150 shadow ${
                          isUp
                            ? 'top-1 bg-gradient-to-b from-slate-200 to-slate-400 border-white/60'
                            : 'bottom-1 bg-gradient-to-b from-slate-500 to-slate-700 border-slate-400/50'
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[10px] font-bold text-slate-300">
                      #{slot + 1} {isUp ? 'ON' : 'OFF'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Pattern Strips + Actuator Button */}
            <div className="flex flex-wrap items-center gap-1.5">
              {mod.actions.map((act) => {
                const pat = parseSwitchPattern(act.sublabel);
                const selected = pat.every((v, i) => v === currentLevers[i]);
                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={!canOperateHardware || mod.defused}
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playTick();
                      setSwitchLevers((prev) => ({ ...prev, [mod.id]: pat }));
                    }}
                    className={`px-2 py-1 rounded border font-mono text-[10px] font-bold transition-colors cursor-pointer disabled:cursor-default ${
                      selected
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pat.map((v, i) => (v ? i + 1 : null)).filter(Boolean).join('+')}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={!canOperateHardware || mod.defused || !matchingAction}
                onClick={(e) => {
                  e.stopPropagation();
                  if (matchingAction) {
                    triggerHardwareAction(modIdx, mod.id, matchingAction.id);
                  }
                }}
                className="ml-auto px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-[10px] font-extrabold cursor-pointer disabled:cursor-not-allowed"
              >
                ЗАМКНУТЬ
              </button>
            </div>
          </div>
        );
      }

      // 4. DIAL COMPARTMENT — Drawn rotating brass/crimson pressure gauge + quadrant levers
      if (mod.type === 'dial') {
        const currentAngle =
          dialAngles[mod.id] ??
          (mod.defused && winningAct ? parseDialAngle(winningAct) : 0);

        return (
          <div className="rounded-xl bg-[#0B1018] border border-slate-800 p-3 flex items-center gap-3">
            {/* Drawn Manometer SVG with Rotating Needle */}
            <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0">
              <circle cx="60" cy="60" r="54" fill="#0F172A" stroke="#475569" strokeWidth="4" />
              <circle cx="60" cy="60" r="44" fill="#090F1A" stroke="#334155" strokeWidth="1.5" />
              {/* Sector Tick Lines */}
              <line x1="60" y1="60" x2="92" y2="28" stroke="#10B981" strokeOpacity="0.4" strokeWidth="2" />
              <line x1="60" y1="60" x2="92" y2="92" stroke="#3B82F6" strokeOpacity="0.4" strokeWidth="2" />
              <line x1="60" y1="60" x2="28" y2="92" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="2" />
              <line x1="60" y1="60" x2="28" y2="28" stroke="#EF4444" strokeOpacity="0.4" strokeWidth="2" />
              <text x="90" y="25" fill="#6EE7B7" fontSize="10" fontWeight="bold" fontFamily="monospace">I</text>
              <text x="90" y="102" fill="#93C5FD" fontSize="10" fontWeight="bold" fontFamily="monospace">II</text>
              <text x="16" y="102" fill="#FCD34D" fontSize="10" fontWeight="bold" fontFamily="monospace">III</text>
              <text x="15" y="25" fill="#FCA5A5" fontSize="10" fontWeight="bold" fontFamily="monospace">IV</text>

              {/* Rotating Valve Pointer Needle (0°=up, 45°=NE I, 135°=SE II, 225°=SW III, 315°=NW IV) */}
              <g
                style={{
                  transform: `rotate(${currentAngle}deg)`,
                  transformOrigin: '60px 60px',
                  transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line x1="60" y1="68" x2="60" y2="20" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                <polygon points="60,14 55,24 65,24" fill="#FCA5A5" />
              </g>
              <circle cx="60" cy="60" r="10" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
            </svg>

            <div className="flex-1 grid grid-cols-2 gap-1.5">
              {mod.actions.map((act) => {
                const angle = parseDialAngle(act.id);
                const wasWin = mod.defused && winningAct === act.id;
                const wasWrong = tried.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={!canOperateHardware || mod.defused}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDialAngles((prev) => ({ ...prev, [mod.id]: angle }));
                      triggerHardwareAction(modIdx, mod.id, act.id);
                    }}
                    className={`rounded-lg border px-2 py-2 text-left transition-colors ${
                      wasWin
                        ? 'bg-emerald-950/75 border-emerald-400 text-emerald-200'
                        : wasWrong
                          ? 'bg-red-950/40 border-red-800/70 text-red-300 opacity-65'
                          : 'bg-slate-900 border-slate-700 hover:border-amber-400 text-slate-200 cursor-pointer'
                    } disabled:cursor-default`}
                  >
                    <div className="font-mono text-[11px] font-extrabold">{act.label}</div>
                    {act.sublabel && (
                      <div className="text-[10px] text-slate-400 truncate">{act.sublabel}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      // 5. SYMBOLS COMPARTMENT — Backlit membrane glyph keypad mounted in bomb bay
      return (
        <div className="rounded-xl bg-[#0B1018] border border-slate-800 p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span>СЕНСОРНАЯ МАТРИЦА</span>
            <span>ВЫБЕРИТЕ ПАРУ ГЛИФОВ</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {mod.actions.map((act) => {
              const wasWin = mod.defused && winningAct === act.id;
              const wasWrong = tried.includes(act.id);
              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={!canOperateHardware || mod.defused}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHardwareAction(modIdx, mod.id, act.id);
                  }}
                  className={`rounded-xl border py-2.5 px-2 text-center transition-all ${
                    wasWin
                      ? 'bg-emerald-950/75 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                      : wasWrong
                        ? 'bg-red-950/40 border-red-800/70 opacity-60'
                        : 'bg-slate-900 border-slate-700 hover:border-sky-400 cursor-pointer active:scale-95'
                  } disabled:cursor-default`}
                >
                  <div className="font-mono text-xl font-black text-white tracking-widest">
                    {act.symbol || act.label}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5 truncate">
                    {act.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-4">
        {/* Role Assignment Alert Strip */}
        <div
          className={`rounded-xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
            isExpert && !isSolo
              ? 'bg-amber-950 border-amber-700 text-amber-100'
              : 'bg-slate-900 border-slate-700 text-slate-100'
          }`}
        >
          <div className="flex items-center gap-2">
            {isExpert ? (
              <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>
              {isSolo
                ? 'Одиночный режим: перед вами корпус бомбы и секретная инструкция сапёра.'
                : isExpert
                  ? 'У ВАС СЕКРЕТНАЯ ИНСТРУКЦИЯ! Сапёры диктуют вам ответ — вы называете действие по таблице.'
                  : `Вы сапёр у бомбы! Секретная инструкция только у ${expertPlayer?.name ?? 'Эксперта'}. Решите задачу на экране и запросите действие!`}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Бомба {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        {/* Main Workspace: Drawn Bomb Chassis + Optional Side/Bottom Classified Manual */}
        <div
          className={`grid gap-4 items-start ${
            showManual ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          {/* ================= VISUAL 2D BOMB CHASSIS ================= */}
          <div className={showManual ? 'lg:col-span-7' : 'w-full'}>
            <div
              className={`relative rounded-2xl border-2 overflow-hidden shadow-2xl transition-colors ${
                isExploded
                  ? 'border-red-500 bg-[#1B0909]'
                  : isAllDefused
                    ? 'border-emerald-500 bg-[#081A14]'
                    : 'border-slate-600 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950'
              }`}
            >
              {/* Top Industrial Hazard Stripe Bezel */}
              <div
                className="h-3 w-full border-b border-black/60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, #F59E0B, #F59E0B 10px, #111827 10px, #111827 20px)',
                }}
              />

              {/* Corner Hex Rivets */}
              <span className="absolute top-5 left-3 w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-950 shadow-inner" />
              <span className="absolute top-5 right-3 w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-950 shadow-inner" />
              <span className="absolute bottom-5 left-3 w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-950 shadow-inner" />
              <span className="absolute bottom-5 right-3 w-2.5 h-2.5 rounded-full bg-slate-500 border border-slate-950 shadow-inner" />

              <div className="p-4 sm:p-5 space-y-4">
                {/* BOMB CORE HEADER: Serial Stencil + 7-Segment Countdown + Strike X Lamps */}
                <div className="rounded-xl bg-slate-950/90 border-2 border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center ${
                        isAllDefused
                          ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                          : 'bg-red-950/80 border-red-600/80 text-red-400'
                      }`}
                    >
                      <Bomb className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-mono text-[10px] font-bold text-slate-400 tracking-wider">
                        ЗАРЯД // M-{room.currentRound + 1} · ОТСЕКОВ {defusedCount}/{bomb.modules.length}
                      </div>
                      <div className="text-xs font-extrabold text-white">
                        {isAllDefused
                          ? 'ДЕТОНАТОР ОБЕЗВРЕЖЕН'
                          : isExploded
                            ? 'ВЗРЫВ ЗАРЯДА'
                            : 'АКТИВНЫЙ КОНТУР'}
                      </div>
                    </div>
                  </div>

                  {/* Embedded 7-Segment LED Countdown Clock + Strike Lamps */}
                  <div className="flex items-center gap-3">
                    <div className="px-3.5 py-1.5 rounded-lg bg-black border-2 border-slate-700 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9)]">
                      <span
                        className={`font-mono text-2xl font-black tracking-widest tabular-nums ${
                          isAllDefused
                            ? 'text-emerald-400'
                            : remainingMs <= 15000 || isExploded
                              ? 'text-red-500 animate-pulse'
                              : 'text-red-400'
                        }`}
                      >
                        {isAllDefused
                          ? 'SAFE'
                          : isExploded
                            ? 'BOOM'
                            : formatClock(remainingMs)}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-[9px] font-bold text-slate-400 uppercase">
                        Ошибки
                      </span>
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: bomb.maxStrikes }).map((_, idx) => {
                          const usedStrike = idx >= bomb.strikesLeft;
                          return (
                            <span
                              key={idx}
                              className={`w-6 h-6 rounded border font-mono text-xs font-black flex items-center justify-center ${
                                usedStrike
                                  ? 'bg-red-600 border-red-300 text-white shadow-[0_0_10px_rgba(239,68,68,0.8)]'
                                  : 'bg-slate-900 border-slate-700 text-slate-600'
                              }`}
                            >
                              {usedStrike ? 'X' : '•'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* EMBEDDED PHOSPHOR LCD TASK DISPLAY (Operators/Solo only!) */}
                {(!isExpert || isSolo) && activeModule ? (
                  <div className="rounded-xl bg-[#071512] border-2 border-emerald-700/60 p-3.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)] space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="font-bold text-emerald-400 uppercase tracking-wider">
                        ДИСПЛЕЙ МОДУЛЯ [{activeModule.serialTag}] · {activeModule.title}
                      </span>
                      <span className="text-emerald-300/70">ВЫБЕРИТЕ ОТСЕК НИЖЕ</span>
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-emerald-100 leading-relaxed">
                      <MathText text={activeModule.mathPrompt} />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs text-amber-200 font-semibold flex items-center gap-2">
                    <Radio className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Условия задач отображаются только на корпусе бомбы у сапёров. Ждите их числовой ответ!
                    </span>
                  </div>
                )}

                {/* Last Action Telemetry Feedback */}
                {bomb.lastActionText && (
                  <div
                    className={`rounded-lg px-3.5 py-2 border text-xs font-bold flex items-center gap-2 ${
                      bomb.lastActionTone === 'success'
                        ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-200'
                        : bomb.lastActionTone === 'error'
                          ? 'bg-red-950/90 border-red-500/70 text-red-200'
                          : 'bg-slate-950 border-slate-700 text-slate-200'
                    }`}
                  >
                    {bomb.lastActionTone === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span>{bomb.lastActionText}</span>
                  </div>
                )}

                {/* 2x2 MOUNTED COMPARTMENT HARDWARE BAY */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {bomb.modules.map((mod, idx) => {
                    const isFocused =
                      isExpert && !isSolo
                        ? idx === manualTabIndex
                        : idx === bomb.activeModuleIndex;
                    const isShaking = shakingModId === mod.id;

                    return (
                      <div
                        key={mod.id}
                        onClick={() => {
                          soundEngine.playTick();
                          if (isExpert && !isSolo) {
                            setManualTabIndex(idx);
                          } else {
                            onSelectModule(idx);
                          }
                        }}
                        className={`relative rounded-xl border-2 p-3 transition-all cursor-pointer ${
                          isShaking ? 'animate-lock-shake border-red-500' : ''
                        } ${
                          mod.defused
                            ? 'bg-emerald-950/35 border-emerald-500/70'
                            : isFocused
                              ? 'bg-slate-800/90 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.16)]'
                              : 'bg-slate-900/80 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        {/* Compartment Top Bezel: Tag + Type + Physical Status LED */}
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono text-[10px] font-black text-amber-300">
                              {mod.serialTag}
                            </span>
                            <span className="text-xs font-extrabold text-white truncate">
                              {MODULE_TYPE_LABELS[mod.type]}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {mod.failedAttempts > 0 && !mod.defused && (
                              <span className="font-mono text-[10px] font-bold text-red-400">
                                ×{mod.failedAttempts}
                              </span>
                            )}
                            <span
                              title={mod.defused ? 'Обезврежен' : 'Активен'}
                              className={`w-3 h-3 rounded-full border ${
                                mod.defused
                                  ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                                  : isFocused
                                    ? 'bg-amber-400 border-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                                    : 'bg-red-500/70 border-red-300/60'
                              }`}
                            />
                          </div>
                        </div>

                        {renderCompartmentFaceplate(mod, idx)}

                        {mod.defused && (
                          <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-mono font-extrabold text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>ОТСЕК ОБЕЗВРЕЖЕН</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Industrial Hazard Stripe Bezel */}
              <div
                className="h-3 w-full border-t border-black/60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, #F59E0B, #F59E0B 10px, #111827 10px, #111827 20px)',
                }}
              />
            </div>
          </div>

          {/* ================= CLASSIFIED MANUAL PANEL (Expert / Solo) ================= */}
          {showManual && activeManualSection && (
            <div className="lg:col-span-5 rounded-2xl border-2 border-amber-500/80 bg-amber-50 text-slate-950 p-4 sm:p-5 space-y-3 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-700 shrink-0" />
                  <div>
                    <div className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                      СЕКРЕТНАЯ ИНСТРУКЦИЯ САПЁРА
                    </div>
                    <h3 className="font-display text-base font-extrabold text-slate-950">
                      {activeManualSection.title}
                    </h3>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950">
                  {activeManualSection.serialTag}
                </span>
              </div>

              {/* Quick Manual Tabs */}
              <div className="grid grid-cols-4 gap-1.5">
                {bomb.manual?.map((sec, idx) => (
                  <button
                    key={sec.serialTag}
                    type="button"
                    onClick={() => {
                      soundEngine.playTick();
                      setManualTabIndex(idx);
                    }}
                    className={`py-1.5 px-2 rounded-lg font-mono text-[11px] font-extrabold border transition-colors cursor-pointer ${
                      idx === manualTabIndex
                        ? 'bg-slate-950 border-slate-950 text-amber-300'
                        : 'bg-white border-amber-300 text-slate-800 hover:bg-amber-100'
                    }`}
                  >
                    {sec.serialTag}
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-700">
                Ответ задачи отсека{' '}
                <strong className="font-mono">{activeManualSection.serialTag}</strong> — это ключ к
                нужному действию:
              </p>

              <div className="space-y-2">
                {activeManualSection.rules.map((rule) => (
                  <div
                    key={rule.answerKey}
                    className="rounded-xl bg-white border border-amber-300 p-2.5 flex items-center gap-3 shadow-xs"
                  >
                    <span className="w-9 h-9 rounded-lg bg-slate-950 text-amber-300 font-mono text-sm font-black flex items-center justify-center shrink-0 tabular-nums">
                      {rule.answerKey}
                    </span>
                    <span className="text-xs font-bold text-slate-900 leading-snug">
                      {rule.instruction}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Squad Radio Comms Chat */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-300">
            <span>Рация отряда (для передачи чисел и инструкций)</span>
            <span className="font-mono text-slate-500">{room.messages.length}</span>
          </div>
          <div className="max-h-24 overflow-y-auto px-3.5 py-2 space-y-1 text-xs">
            {room.messages.slice(-10).map((m) => (
              <div
                key={m.id}
                className={m.isSystem ? 'text-slate-400 italic' : 'text-slate-100'}
              >
                {!m.isSystem && (
                  <span className="font-bold text-amber-300 mr-1.5">{m.playerName}:</span>
                )}
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={handleSend}
            className="p-2 border-t border-slate-800 flex gap-2 bg-slate-900/60"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={
                isExpert && !isSolo
                  ? 'Напишите команду сапёрам (напр.: «PR-04: режь зелёный»)...'
                  : 'Сообщите ответ задачи эксперту (напр.: «PR-04 ответ 6»)...'
              }
              maxLength={140}
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Отправить</span>
            </button>
          </form>
        </div>

        {/* Round Reveal Summary */}
        {isReveal && room.reveal && (
          <div
            className={`rounded-2xl border p-4 space-y-2 animate-card-enter ${
              bomb.outcome === 'defused'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-red-50 border-red-300 text-red-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-extrabold text-sm sm:text-base">
              <span className="flex items-center gap-2">
                {bomb.outcome === 'defused' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
                <span>{room.reveal.correctAnswer}</span>
              </span>
              <span className="font-mono text-xs">
                {room.currentRound + 1 >= room.totalRounds
                  ? 'Переход к итогам…'
                  : 'Следующая бомба…'}
              </span>
            </div>
            {room.reveal.explanation && (
              <div className="text-xs leading-relaxed opacity-90">
                <MathText text={room.reveal.explanation} />
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
