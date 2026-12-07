import React, { useEffect } from 'react';
import { CheckCircle2, XCircle, Zap, Flag } from 'lucide-react';
import { PlayerPublicState, RoomPublicState } from '../../shared/types';
import { SpeedFeedback } from '../../hooks/useRoomSocket';
import { MathDiagram } from '../MathDiagram';
import { MathText } from '../MathText';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  feedback: SpeedFeedback | null;
  onAnswer: (questionId: string, answer: string) => void;
}

export const SpeedQuizView: React.FC<Props> = ({ room, me, feedback, onAnswer }) => {
  const index = me?.speedIndex ?? 0;
  const finished = me?.speedFinished ?? false;
  const question = room.speedQuestions[index];

  useEffect(() => {
    if (!feedback) return;
    if (feedback.correct) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
  }, [feedback]);

  const timerEndsAt =
    room.settings.perQuestionTimerEnabled && me && !finished && me.speedQuestionEndsAt > 0
      ? me.speedQuestionEndsAt
      : room.roundEndsAt;
  const timerDurationSec = room.settings.perQuestionTimerEnabled
    ? room.settings.timePerRoundSec
    : room.settings.totalTimeSec;

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={timerEndsAt}
        durationSec={timerDurationSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={room.settings.perQuestionTimerEnabled ? 'На этот вопрос' : 'До конца гонки'}
      />

      {/* Feedback Banner */}
      {feedback && (
        <div
          key={`${index}-${feedback.correctAnswer}`}
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 animate-card-enter ${
            feedback.correct
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.correct ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-bold">
              {feedback.correct ? (
                `Верно! +${room.settings.correctPoints} б.`
              ) : (
                <>
                  Ошибка. Верный ответ: <MathText text={feedback.correctAnswer} />.
                </>
              )}
            </span>{' '}
            <span className="text-slate-700">
              <MathText text={feedback.explanation} />
            </span>
          </div>
        </div>
      )}

      {finished || !question ? (
        <div className="bg-arena-dark rounded-2xl border border-slate-800 text-white p-8 text-center shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <Flag className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Вы финишировали!</h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Ваш результат: <span className="font-bold text-emerald-400">{me?.score ?? 0} б.</span> (верно:{' '}
            {me?.correctCount ?? 0} из {room.speedQuestions.length}). Ожидаем остальных участников или окончания таймера.
          </p>
        </div>
      ) : (
        <div
          key={question.id}
          className="surface-card rounded-2xl overflow-hidden animate-card-enter"
        >
          <div className="h-1.5 w-full bg-blue-600" />
          <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400" />
              <span className="font-bold text-blue-300">
                {question.taskNumber === 0 ? 'Теория' : `Задание №${question.taskNumber}`} ·{' '}
                {question.taskTitle}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-300">{question.subtopicTitle}</span>
            </div>
            <span className="font-mono font-bold text-white tabular-nums">
              Задача {index + 1} / {room.speedQuestions.length}
            </span>
          </div>

          <div className="p-6 space-y-5">
            <div className="relative rounded-2xl bg-gradient-to-br from-blue-50/70 via-slate-50 to-white border border-slate-200/90 p-5 overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -bottom-2 right-4 font-mono text-5xl font-black text-blue-900/[0.06]"
              >
                {question.taskNumber === 0 ? '∑' : `№${question.taskNumber}`}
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
              {question.options.map((opt, optIdx) => (
                <button
                  key={`${question.id}-${optIdx}`}
                  type="button"
                  disabled={room.status !== 'playing'}
                  onClick={() => onAnswer(question.id, opt)}
                  className="group p-4 rounded-xl border-2 border-b-4 border-slate-200 bg-white hover:border-blue-600 hover:bg-blue-50/65 active:translate-y-[1px] text-left transition-all duration-100 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-900 group-hover:bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-colors">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="font-mono text-base font-bold text-slate-900">
                      <MathText text={opt} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
