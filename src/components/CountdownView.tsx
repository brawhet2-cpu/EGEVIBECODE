import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SkipForward, Clock, Hash, Award } from 'lucide-react';
import { RoomPublicState } from '../shared/types';
import { ACCENT_TOKENS, GAME_MODES_META } from '../utils/theme';
import { GAME_MODE_ICONS } from './EgeIcons';
import { AnimalAvatar } from './AnimalAvatar';
import { soundEngine } from '../utils/sound';

interface Props {
  room: RoomPublicState;
  isHost: boolean;
  onSkipCountdown: () => void;
}

const RADIUS = 58;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CountdownView: React.FC<Props> = React.memo(({ room, isHost, onSkipCountdown }) => {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.min(5, Math.max(0, Math.ceil((room.roundEndsAt - Date.now()) / 1000)))
  );
  const ringRef = useRef<SVGCircleElement | null>(null);
  const lastSecRef = useRef<number>(-1);
  const prevStateSecRef = useRef<number>(secondsLeft);
  const playedGoRef = useRef(false);

  useEffect(() => {
    lastSecRef.current = -1;
    playedGoRef.current = false;
    let rafId = 0;

    const tick = () => {
      const remainingMs = Math.max(0, room.roundEndsAt - Date.now());
      const progress = Math.min(1, Math.max(0, remainingMs / 5000));
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));
      }
      const nextSec = Math.min(5, Math.max(0, Math.ceil(remainingMs / 1000)));
      if (nextSec !== prevStateSecRef.current) {
        prevStateSecRef.current = nextSec;
        setSecondsLeft(nextSec);
      }
      if (remainingMs > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [room.roundEndsAt]);

  useEffect(() => {
    if (secondsLeft > 0 && secondsLeft !== lastSecRef.current) {
      lastSecRef.current = secondsLeft;
      soundEngine.playTick();
    } else if (secondsLeft === 0 && !playedGoRef.current) {
      playedGoRef.current = true;
      soundEngine.playCountdownGo();
    }
  }, [secondsLeft]);

  const modeMeta = GAME_MODES_META[room.settings.mode];
  const token = ACCENT_TOKENS[modeMeta.accent];

  const connectedPlayers = useMemo(
    () => room.players.filter((p) => p.connected).slice(0, 8),
    [room.players]
  );

  return (
    <div className="bg-arena-dark rounded-3xl border border-slate-700/80 text-white shadow-xl overflow-hidden relative animate-card-enter">
      {/* Top Colored Mode Ribbon */}
      <div className={`h-2 w-full ${token.bg}`} />

      {/* Subtle Corner Drafting Watermarks */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-6 left-7 font-mono text-xs text-slate-500/60"
      >
        ┌ 01 · СТАРТ
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-5 right-7 font-mono text-xs text-slate-500/60"
      >
        y = f(x) · ЕГЭ ┘
      </div>

      <div className="px-6 py-10 sm:px-10 sm:py-14 flex flex-col items-center text-center relative z-10">
        {/* Mode Badge Strip */}
        <div className="inline-flex items-center gap-2.5 mb-5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${token.bg} text-white shadow-md`}
          >
            {GAME_MODE_ICONS[room.settings.mode]}
          </div>
          <div className="text-left">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              {modeMeta.subtitle}
            </div>
            <div className="text-base font-extrabold text-white">{modeMeta.title}</div>
          </div>
        </div>

        {/* Circular 5-Second Synchronized Countdown Ring */}
        <div className="relative w-40 h-40 flex items-center justify-center my-2">
          <svg className="w-40 h-40 -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={RADIUS}
              fill="rgba(15, 23, 42, 0.75)"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="8"
            />
            <circle
              ref={ringRef}
              cx="70"
              cy="70"
              r={RADIUS}
              fill="none"
              stroke={token.dot}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={0}
            />
          </svg>

          <span
            key={secondsLeft}
            className="absolute font-mono text-6xl font-black text-white tabular-nums animate-animal-pop"
          >
            {secondsLeft > 0 ? secondsLeft : '!'}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-4 text-balance">
          Приготовьтесь! Сейчас будут задания
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-lg">
          {modeMeta.description}
        </p>

        {/* Match Parameters Summary */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-300 border-y border-slate-800 py-3 px-6">
          <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
            <Hash className="w-3.5 h-3.5 text-blue-400" />
            {room.totalRounds} {room.settings.mode === 'speed_quiz' ? 'задач' : 'раундов'}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
            <Clock className="w-3.5 h-3.5 text-violet-400" />
            {room.settings.mode === 'speed_quiz' && !room.settings.perQuestionTimerEnabled
              ? `${room.settings.totalTimeSec} сек всего`
              : `${room.settings.timePerRoundSec} сек на раунд`}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
            <Award className="w-3.5 h-3.5 text-emerald-400" />+{room.settings.correctPoints} б. за верный
          </span>
        </div>

        {/* Squad Ready Lineup */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {connectedPlayers.map((p) => (
            <div key={p.id} className="flex flex-col items-center gap-1">
              <AnimalAvatar animal={p.animal} size="sm" mood="selected" />
              <span className="text-[11px] font-semibold text-slate-300 max-w-[74px] truncate">
                {p.name}
              </span>
            </div>
          ))}
        </div>

        {isHost && (
          <button
            type="button"
            onClick={onSkipCountdown}
            className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Начать сразу</span>
          </button>
        )}
      </div>
    </div>
  );
});
