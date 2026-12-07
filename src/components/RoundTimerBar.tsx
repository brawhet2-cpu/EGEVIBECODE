import React, { useEffect, useRef, useState } from 'react';
import { Clock, PauseCircle } from 'lucide-react';
import { RoomStatus } from '../shared/types';
import { soundEngine } from '../utils/sound';

interface Props {
  roundEndsAt: number;
  durationSec: number;
  status: RoomStatus;
  pauseRemainingMs: number;
  label?: string;
}

function computeRemainingMs(status: RoomStatus, roundEndsAt: number, pauseRemainingMs: number): number {
  if (status === 'paused') return Math.max(0, pauseRemainingMs);
  if (status === 'playing') return Math.max(0, roundEndsAt - Date.now());
  return 0;
}

export const RoundTimerBar: React.FC<Props> = React.memo(({
  roundEndsAt,
  durationSec,
  status,
  pauseRemainingMs,
  label = 'Осталось времени',
}) => {
  const totalMs = Math.max(1000, durationSec * 1000);
  const initialMs = computeRemainingMs(status, roundEndsAt, pauseRemainingMs);
  const [remainingSec, setRemainingSec] = useState(() => Math.ceil(initialMs / 1000));
  const barRef = useRef<HTMLDivElement | null>(null);
  const lastTickSecRef = useRef<number>(-1);
  const prevDisplayedSecRef = useRef<number>(Math.ceil(initialMs / 1000));

  useEffect(() => {
    const syncBar = () => {
      const remMs = computeRemainingMs(status, roundEndsAt, pauseRemainingMs);
      const ratio = Math.min(1, Math.max(0, remMs / totalMs));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
      const sec = Math.ceil(remMs / 1000);
      if (sec !== prevDisplayedSecRef.current) {
        prevDisplayedSecRef.current = sec;
        setRemainingSec(sec);
      }
    };

    syncBar();
    if (status !== 'playing') return;

    const id = setInterval(syncBar, 250);
    return () => clearInterval(id);
  }, [status, roundEndsAt, pauseRemainingMs, totalMs]);

  const isUrgent = status === 'playing' && remainingSec <= 10 && remainingSec > 0;

  useEffect(() => {
    if (isUrgent && remainingSec !== lastTickSecRef.current) {
      lastTickSecRef.current = remainingSec;
      soundEngine.playTick();
    }
  }, [isUrgent, remainingSec]);

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const formatted = `${mins}:${secs.toString().padStart(2, '0')}`;
  const initialRatio = Math.min(1, Math.max(0, initialMs / totalMs));

  return (
    <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 px-4 py-3.5 shadow-md">
      <div className="flex items-center justify-between gap-4 mb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {status === 'paused' ? (
            <>
              <PauseCircle className="w-4 h-4 text-amber-400" />
              <span className="text-amber-300">Пауза</span>
            </>
          ) : (
            <>
              <Clock className={`w-4 h-4 ${isUrgent ? 'text-red-400' : 'text-blue-400'}`} />
              <span className={isUrgent ? 'text-red-300' : 'text-slate-300'}>
                {isUrgent ? 'Время на исходе' : label}
              </span>
            </>
          )}
        </div>

        <span
          className={`font-mono text-base font-bold tabular-nums ${
            isUrgent ? 'text-red-400' : 'text-white'
          }`}
        >
          {formatted}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
        <div
          ref={barRef}
          className={`h-full w-full origin-left transition-transform duration-200 ease-linear ${
            status === 'paused'
              ? 'bg-amber-400'
              : isUrgent
                ? 'bg-red-500'
                : 'bg-blue-500'
          }`}
          style={{ transform: `scaleX(${initialRatio})` }}
        />
      </div>
    </div>
  );
});
