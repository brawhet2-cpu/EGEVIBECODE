import React, { useEffect, useState } from 'react';
import { Scale, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { PlayerPublicState, RoomPublicState } from '../../shared/types';
import { MathText } from '../MathText';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSelect: (choice: 'true' | 'false') => void;
}

export const TrueFalseView: React.FC<Props> = ({ room, me, onSelect }) => {
  const [selectedChoice, setSelectedChoice] = useState<'true' | 'false' | null>(null);
  const tf = room.trueFalseStatement;
  const isReveal = room.status === 'round_reveal';

  useEffect(() => {
    setSelectedChoice(null);
  }, [room.currentRound]);

  useEffect(() => {
    if (isReveal && room.reveal && me) {
      const res = room.reveal.playerResults?.[me.id];
      if (res?.correct) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
    }
  }, [isReveal, room.reveal, me]);

  if (!tf) return null;

  const handlePick = (choice: 'true' | 'false') => {
    if (room.status !== 'playing' || me?.answeredCurrentRound) return;
    setSelectedChoice(choice);
    onSelect(choice);
  };

  const myResultChoice = room.reveal?.playerResults?.[me?.id ?? '']?.choice;
  const pickedTrue = selectedChoice === 'true' || myResultChoice === 'true';
  const pickedFalse = selectedChoice === 'false' || myResultChoice === 'false';
  const correctIsTrue = isReveal && room.reveal?.correctAnswer === 'Правда';
  const correctIsFalse = isReveal && room.reveal?.correctAnswer === 'Миф';

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={isReveal ? 'Разбор утверждения' : 'Верно или миф?'}
      />

      <div
        key={tf.id}
        className="surface-card rounded-2xl overflow-hidden animate-card-enter"
      >
        <div className="h-1.5 w-full bg-emerald-600" />
        <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-emerald-300">{tf.topicLabel}</span>
          </div>
          <span className="font-mono font-bold text-white tabular-nums">
            Раунд {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="relative rounded-2xl bg-gradient-to-br from-emerald-50/75 via-slate-50 to-white border border-slate-200/90 p-6 text-center overflow-hidden">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-2 right-4 font-mono text-5xl font-black text-emerald-900/[0.06]"
            >
              ⇔
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed relative z-10">
              <MathText text={tf.statement} />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              disabled={room.status !== 'playing' || Boolean(me?.answeredCurrentRound)}
              onClick={() => handlePick('true')}
              className={`p-5 rounded-2xl border-2 border-b-4 text-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
                room.status === 'playing' && !me?.answeredCurrentRound
                  ? 'active:translate-y-[1px]'
                  : ''
              } ${
                isReveal && correctIsTrue
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                  : isReveal && pickedTrue && !correctIsTrue
                    ? 'border-red-600 bg-red-50 text-red-900'
                    : pickedTrue
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 hover:border-emerald-500 bg-white text-slate-900 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-lg font-extrabold">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span>Правда</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Утверждение верно</div>
            </button>

            <button
              type="button"
              disabled={room.status !== 'playing' || Boolean(me?.answeredCurrentRound)}
              onClick={() => handlePick('false')}
              className={`p-5 rounded-2xl border-2 border-b-4 text-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
                room.status === 'playing' && !me?.answeredCurrentRound
                  ? 'active:translate-y-[1px]'
                  : ''
              } ${
                isReveal && correctIsFalse
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                  : isReveal && pickedFalse && !correctIsFalse
                    ? 'border-red-600 bg-red-50 text-red-900'
                    : pickedFalse
                      ? 'border-red-600 bg-red-50 text-red-900'
                      : 'border-slate-200 hover:border-red-500 bg-white text-slate-900 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-lg font-extrabold">
                <XCircle className="w-6 h-6 text-red-600" />
                <span>Миф</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Здесь есть ошибка или подвох</div>
            </button>
          </div>

          {room.status === 'playing' && me?.answeredCurrentRound && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
              <Hourglass className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Ваш выбор принят! Ждём остальных игроков…</span>
            </div>
          )}

          {isReveal && room.reveal && (
            <div className="surface-well rounded-xl p-4 space-y-1.5 animate-card-enter">
              <div className="text-xs font-bold text-slate-900">
                Вердикт:{' '}
                <span className="text-emerald-700">{room.reveal.correctAnswer}</span>
              </div>
              {room.reveal.explanation && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  <MathText text={room.reveal.explanation} />
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
