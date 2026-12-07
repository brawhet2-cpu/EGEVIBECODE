import React, { useEffect, useState } from 'react';
import { Heart, HeartCrack, CheckCircle2, XCircle, Hourglass, Skull } from 'lucide-react';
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

export const SurvivalView: React.FC<Props> = ({ room, me, onSelectChoice }) => {
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const question = room.syncQuestion;
  const isReveal = room.status === 'round_reveal';
  const maxLives = room.settings.survivalLives || 3;
  const myLives = me?.lives ?? 0;
  const isEliminated = Boolean(me?.eliminated);

  useEffect(() => {
    setSelectedChoice(null);
  }, [room.currentRound]);

  useEffect(() => {
    if (isReveal && room.reveal && me) {
      const res = room.reveal.playerResults?.[me.id];
      if (res?.correct) {
        soundEngine.playCorrect();
      } else if (res) {
        soundEngine.playWrong();
      }
    }
  }, [isReveal, room.reveal, me]);

  if (!question) return null;

  const handlePick = (opt: string) => {
    if (room.status !== 'playing' || me?.answeredCurrentRound || isEliminated) return;
    setSelectedChoice(opt);
    onSelectChoice(opt);
  };

  const aliveCount = room.players.filter((p) => !p.eliminated).length;

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={isReveal ? 'Итог раунда' : 'Время на раунд выживания'}
      />

      {/* Lives & Eliminated Banner */}
      <div className="surface-card rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Ваши жизни:</span>
          <div className="flex items-center gap-1">
            {Array.from({ length: maxLives }).map((_, i) =>
              i < myLives ? (
                <Heart key={i} className="w-5 h-5 text-red-600 fill-red-600" />
              ) : (
                <HeartCrack key={i} className="w-5 h-5 text-slate-300" />
              )
            )}
          </div>
          {isEliminated && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-red-600">
              <Skull className="w-4 h-4" />
              Вы выбыли (режим наблюдателя)
            </span>
          )}
        </div>

        <div className="text-xs font-semibold text-slate-700 tabular-nums">
          В игре осталось: <span className="text-emerald-700 font-bold">{aliveCount}</span> /{' '}
          {room.players.length}
        </div>
      </div>

      <div
        key={question.id}
        className="surface-card rounded-2xl overflow-hidden animate-card-enter"
      >
        <div className="h-1.5 w-full bg-red-600" />
        <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-400" />
            <span className="font-bold text-red-300">
              {question.taskNumber === 0 ? 'Теория' : `Задание №${question.taskNumber}`} ·{' '}
              {question.taskTitle}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-300">{question.subtopicTitle}</span>
          </div>
          <span className="font-mono font-bold text-white tabular-nums">
            Раунд {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div className="relative rounded-2xl bg-gradient-to-br from-rose-50/75 via-slate-50 to-white border border-slate-200/90 p-5 overflow-hidden">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-2 right-4 font-mono text-5xl font-black text-red-900/[0.06]"
            >
              {question.taskNumber === 0 ? '∞' : `№${question.taskNumber}`}
            </span>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed relative z-10">
              <MathText text={question.prompt} />
            </h2>
          </div>

          {question.diagram && (
            <div className="surface-well rounded-2xl p-3">
              <MathDiagram spec={question.diagram} />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {question.options.map((opt, idx) => {
              const isPicked =
                selectedChoice === opt ||
                room.reveal?.playerResults?.[me?.id ?? '']?.choice === opt;
              const isCorrectOpt = isReveal && room.reveal?.correctAnswer === opt;
              const isWrongPicked = isReveal && isPicked && !isCorrectOpt;

              let cardClass =
                'border-slate-200 hover:border-red-600 hover:bg-red-50/50 bg-white shadow-xs';
              if (isCorrectOpt) {
                cardClass = 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600';
              } else if (isWrongPicked) {
                cardClass = 'border-red-600 bg-red-50 ring-1 ring-red-600';
              } else if (isPicked) {
                cardClass = 'border-slate-900 bg-slate-100 ring-1 ring-slate-900';
              }

              const canClick =
                room.status === 'playing' && !me?.answeredCurrentRound && !isEliminated;

              return (
                <button
                  key={`${question.id}-${idx}`}
                  type="button"
                  disabled={!canClick}
                  onClick={() => handlePick(opt)}
                  className={`p-4 rounded-xl border-2 border-b-4 text-left transition-all duration-100 cursor-pointer disabled:cursor-default ${
                    canClick ? 'active:translate-y-[1px]' : ''
                  } ${isEliminated ? 'opacity-70' : ''} ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                          isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isWrongPicked
                              ? 'bg-red-600 text-white'
                              : isPicked
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-900 text-white'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="font-mono text-base font-bold text-slate-900">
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

          {room.status === 'playing' && !isEliminated && me?.answeredCurrentRound && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs font-medium text-slate-800 flex items-center gap-2">
              <Hourglass className="w-4 h-4 text-slate-600 shrink-0" />
              <span>Ответ принят! Ожидаем остальных выживших игроков…</span>
            </div>
          )}

          {isReveal && room.reveal && (
            <div className="surface-well rounded-xl p-4 space-y-1.5 animate-card-enter">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
