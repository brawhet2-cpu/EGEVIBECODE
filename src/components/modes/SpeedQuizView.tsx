import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={`${index}-${feedback.correctAnswer}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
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
          </motion.div>
        )}
      </AnimatePresence>

      {finished || !question ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
            <Flag className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Вы финишировали!</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Ваш результат: <span className="font-bold text-slate-900">{me?.score ?? 0} б.</span> (верно:{' '}
            {me?.correctCount ?? 0} из {room.speedQuestions.length}). Ожидаем остальных участников или окончания таймера.
          </p>
        </div>
      ) : (
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.18 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-blue-700">
                Задание №{question.taskNumber} · {question.taskTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span>{question.subtopicTitle}</span>
            </div>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              Задача {index + 1} / {room.speedQuestions.length}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
            <MathText text={question.prompt} />
          </h2>

          {question.diagram && <MathDiagram spec={question.diagram} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {question.options.map((opt, optIdx) => (
              <button
                key={`${question.id}-${optIdx}`}
                type="button"
                disabled={room.status !== 'playing'}
                onClick={() => onAnswer(question.id, opt)}
                className="group p-4 rounded-xl border border-slate-200 hover:border-blue-600 hover:bg-blue-50/60 hover:scale-[1.01] active:scale-[0.98] text-left transition-all duration-100 cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-colors">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="font-mono text-base font-semibold text-slate-900">
                    <MathText text={opt} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};
