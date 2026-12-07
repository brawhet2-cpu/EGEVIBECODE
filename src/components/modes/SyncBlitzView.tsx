import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { PlayerPublicState, RoomPublicState } from '../../shared/types';
import { MathDiagram } from '../MathDiagram';
import { MathText } from '../MathText';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSelectChoice: (choice: string) => void;
}

export const SyncBlitzView: React.FC<Props> = ({ room, me, onSelectChoice }) => {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const question = room.syncQuestion;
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

  if (!question) return null;

  const handlePick = (opt: string) => {
    if (room.status !== 'playing' || me?.answeredCurrentRound) return;
    setSelectedChoice(opt);
    onSelectChoice(opt);
  };

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={isReveal ? 'Разбор ответа' : 'Время на вопрос'}
      />

      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-600" />
            <span className="font-semibold text-violet-700">
              Задание №{question.taskNumber} · {question.taskTitle}
            </span>
            <span aria-hidden="true">·</span>
            <span>{question.subtopicTitle}</span>
          </div>
          <span className="font-mono font-semibold text-slate-700 tabular-nums">
            Раунд {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
          <MathText text={question.prompt} />
        </h2>

        {question.diagram && <MathDiagram spec={question.diagram} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {question.options.map((opt, idx) => {
            const isPicked = selectedChoice === opt || room.reveal?.playerResults?.[me?.id ?? '']?.choice === opt;
            const isCorrectOpt = isReveal && room.reveal?.correctAnswer === opt;
            const isWrongPicked = isReveal && isPicked && !isCorrectOpt;

            let cardClass =
              'border-slate-200 hover:border-violet-600 hover:bg-violet-50/50 bg-white';
            if (isCorrectOpt) {
              cardClass = 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600';
            } else if (isWrongPicked) {
              cardClass = 'border-red-600 bg-red-50 ring-1 ring-red-600';
            } else if (isPicked) {
              cardClass = 'border-violet-600 bg-violet-50 ring-1 ring-violet-600';
            }

            return (
              <button
                key={`${question.id}-${idx}`}
                type="button"
                disabled={room.status !== 'playing' || Boolean(me?.answeredCurrentRound)}
                onClick={() => handlePick(opt)}
                className={`p-4 rounded-xl border text-left transition-all duration-100 cursor-pointer disabled:cursor-default ${
                  room.status === 'playing' && !me?.answeredCurrentRound
                    ? 'hover:scale-[1.01] active:scale-[0.98]'
                    : ''
                } ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        isCorrectOpt
                          ? 'bg-emerald-600 text-white'
                          : isWrongPicked
                            ? 'bg-red-600 text-white'
                            : isPicked
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-mono text-base font-semibold text-slate-900">
                      <MathText text={opt} />
                    </span>
                  </div>

                  {isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {isWrongPicked && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Waiting Status */}
        {room.status === 'playing' && me?.answeredCurrentRound && (
          <div className="rounded-xl bg-violet-50 border border-violet-200 px-4 py-3 text-xs font-medium text-violet-900 flex items-center gap-2">
            <Hourglass className="w-4 h-4 text-violet-600 shrink-0" />
            <span>
              Ваш выбор принят! Ожидаем остальных участников или завершения таймера…
            </span>
          </div>
        )}

        {/* Reveal Explanation */}
        {isReveal && room.reveal && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5"
          >
            <div className="text-xs font-bold text-slate-900">
              Правильный ответ:{' '}
              <span className="font-mono text-emerald-700">
                <MathText text={room.reveal.correctAnswer} />
              </span>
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
