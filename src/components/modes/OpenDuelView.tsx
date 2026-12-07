import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Keyboard, Send, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react';
import { PlayerPublicState, RoomPublicState } from '../../shared/types';
import { MathDiagram } from '../MathDiagram';
import { MathText } from '../MathText';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSubmitAnswer: (text: string) => void;
}

export const OpenDuelView: React.FC<Props> = ({ room, me, onSubmitAnswer }) => {
  const [answerText, setAnswerText] = useState('');
  const [now, setNow] = useState(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const question = room.syncQuestion;
  const isReveal = room.status === 'round_reveal';

  useEffect(() => {
    setAnswerText('');
    if (room.status === 'playing') {
      inputRef.current?.focus();
    }
  }, [room.currentRound, room.status]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (isReveal && room.reveal) {
      if (room.reveal.winnerId === me?.id) {
        soundEngine.playCorrect();
      }
    }
  }, [isReveal, room.reveal, me?.id]);

  if (!question) return null;

  const cooldownMs = Math.max(0, (me?.cooldownUntil ?? 0) - now);
  const onCooldown = cooldownMs > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (room.status !== 'playing' || onCooldown || !answerText.trim()) return;
    onSubmitAnswer(answerText);
    setAnswerText('');
  };

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label="Время на штурм"
      />

      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-orange-600" />
            <span className="font-semibold text-orange-700">
              Задание №{question.taskNumber} · {question.taskTitle}
            </span>
            <span aria-hidden="true">·</span>
            <span>Открытый ввод</span>
          </div>
          <span className="font-mono font-semibold text-slate-700 tabular-nums">
            Раунд {room.currentRound + 1} / {room.totalRounds}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
          <MathText text={question.prompt} />
        </h2>

        {question.diagram && <MathDiagram spec={question.diagram} />}

        {/* Open Input Form */}
        {!isReveal ? (
          <form onSubmit={handleSubmit} className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                ref={inputRef}
                type="text"
                disabled={room.status !== 'playing' || onCooldown}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Введите ответ (целое число или дробь, например: 0,8)"
                className="flex-1 px-4 py-3.5 rounded-xl border border-slate-300 font-mono text-base font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-600 disabled:bg-slate-100"
              />
              <button
                type="submit"
                disabled={room.status !== 'playing' || onCooldown || !answerText.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Ответить первым</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Верный ответ первым:{' '}
                <strong className="text-emerald-700">+{room.settings.correctPoints} б.</strong> и переход дальше ·
                Ошибка: <strong className="text-red-600">{room.settings.wrongPenalty} б.</strong>
                {room.settings.timeoutPenalty < 0 && (
                  <>
                    {' '}
                    · Не успели: <strong className="text-orange-600">{room.settings.timeoutPenalty} б.</strong>
                  </>
                )}
              </span>
              {onCooldown && (
                <span className="inline-flex items-center gap-1.5 text-red-600 font-semibold tabular-nums">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Пауза после ошибки: {Math.ceil(cooldownMs / 1000)} с
                </span>
              )}
            </div>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-xl border p-4 space-y-2 ${
              room.reveal?.winnerId
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              {room.reveal?.winnerId ? (
                <>
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>
                    Балл забрал {room.reveal.winnerName}! Ответ:{' '}
                    <span className="font-mono text-emerald-700">
                      <MathText text={room.reveal.correctAnswer} />
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-600" />
                  <span>
                    Время вышло. Верный ответ:{' '}
                    <span className="font-mono text-slate-900">
                      <MathText text={room.reveal?.correctAnswer ?? ''} />
                    </span>
                  </span>
                </>
              )}
            </div>
            {room.reveal?.explanation && (
              <p className="text-xs text-slate-700 leading-relaxed">
                <MathText text={room.reveal.explanation} />
              </p>
            )}
          </motion.div>
        )}

        {/* Recent Event Feed */}
        {room.messages.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-1 max-h-28 overflow-y-auto text-xs">
            {room.messages.slice(-4).map((m) => (
              <div key={m.id} className="text-slate-600">
                {m.text}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};
