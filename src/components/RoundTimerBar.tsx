import React, { useEffect, useState } from 'react';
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

export const RoundTimerBar: React.FC<Props> = ({
  roundEndsAt,
  durationSec,
  status,
  pauseRemainingMs,
  label = 'Осталось времени',
}) => {
  const [now, setNow] = useState(Date.now());
  const lastTickSecRef = React.useRef<number>(-1);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => {
      setNow(Date.now());
    }, 150);
    return () => clearInterval(id);
  }, [status]);

  const remainingMs =
    status === 'paused'
      ? pauseRemainingMs
      : status === 'playing'
        ? Math.max(0, roundEndsAt - now)
        : 0;

  const totalMs = Math.max(1000, durationSec * 1000);
  const ratio = Math.min(1, Math.max(0, remainingMs / totalMs));
  const remainingSec = Math.ceil(remainingMs / 1000);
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

  return (
    <div className="bg-white rounded-xl border border-slate-200 px-4 py-3">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          {status === 'paused' ? (
            <>
              <PauseCircle className="w-4 h-4 text-orange-600" />
              <span className="text-orange-700">Пауза</span>
            </>
          ) : (
            <>
              <Clock className={`w-4 h-4 ${isUrgent ? 'text-red-600' : 'text-slate-500'}`} />
              <span className={isUrgent ? 'text-red-600' : 'text-slate-600'}>
                {isUrgent ? 'Время на исходе' : label}
              </span>
            </>
          )}
        </div>

        <span
          className={`font-mono text-base font-bold tabular-nums ${
            isUrgent ? 'text-red-600' : 'text-slate-900'
          }`}
        >
          {formatted}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full transition-[width] duration-150 ease-linear ${
            status === 'paused'
              ? 'bg-orange-500'
              : isUrgent
                ? 'bg-red-600'
                : 'bg-blue-600'
          }`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
};
