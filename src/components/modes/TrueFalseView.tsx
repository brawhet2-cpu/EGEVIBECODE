import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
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

      <motion.div
        key={tf.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-emerald-700">{tf.topicLabel}</span>
          </div>
          <span className="font-mono font-semibold text-slate-700 tabular-nums">
            Раунд {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-relaxed">
            <MathText text={tf.statement} />
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            disabled={room.status !== 'playing' || Boolean(me?.answeredCurrentRound)}
            onClick={() => handlePick('true')}
            className={`p-5 rounded-2xl border-2 text-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
              room.status === 'playing' && !me?.answeredCurrentRound
                ? 'hover:scale-[1.01] active:scale-[0.98]'
                : ''
            } ${
              isReveal && correctIsTrue
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : isReveal && pickedTrue && !correctIsTrue
                  ? 'border-red-600 bg-red-50 text-red-900'
                  : pickedTrue
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 hover:border-emerald-500 bg-white text-slate-900'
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
            className={`p-5 rounded-2xl border-2 text-center transition-all duration-150 cursor-pointer disabled:cursor-default ${
              room.status === 'playing' && !me?.answeredCurrentRound
                ? 'hover:scale-[1.01] active:scale-[0.98]'
                : ''
            } ${
              isReveal && correctIsFalse
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : isReveal && pickedFalse && !correctIsFalse
                  ? 'border-red-600 bg-red-50 text-red-900'
                  : pickedFalse
                    ? 'border-red-600 bg-red-50 text-red-900'
                    : 'border-slate-200 hover:border-red-500 bg-white text-slate-900'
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
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5"
          >
            <div className="text-xs font-bold text-slate-900">
              Вердикт:{' '}
              <span className="text-emerald-700">{room.reveal.correctAnswer}</span>
            </div>
            {room.reveal.explanation && (
              <p className="text-xs text-slate-600 leading-relaxed">
                <MathText text={room.reveal.explanation} />
              </p>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
