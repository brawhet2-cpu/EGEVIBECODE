import React, { useEffect, useState } from 'react';
import { BookOpen, Lightbulb, Heart, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { PlayerPublicState, RoomPublicState } from '../../shared/types';
import { RoundTimerBar } from '../RoundTimerBar';
import { MathText } from '../MathText';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  wordAlert: string | null;
  onGuessLetter: (letter: string) => void;
  onGuessFull: (text: string) => void;
}

const RUSSIAN_ALPHABET = [
  'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'Й', 'К',
  'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х',
  'Ц', 'Ч', 'Ш', 'Щ', 'Ъ', 'Ы', 'Ь', 'Э', 'Ю', 'Я',
];

export const WordGuessView: React.FC<Props> = ({
  room,
  me,
  wordAlert,
  onGuessLetter,
  onGuessFull,
}) => {
  const [fullInput, setFullInput] = useState('');
  const [clickedWrong, setClickedWrong] = useState<Set<string>>(new Set());

  const wordItem = room.wordItem;
  const isReveal = room.status === 'round_reveal';

  useEffect(() => {
    setFullInput('');
    setClickedWrong(new Set());
  }, [room.currentRound]);

  useEffect(() => {
    if (me?.wordSolved) {
      soundEngine.playCorrect();
    }
  }, [me?.wordSolved]);

  if (!wordItem) return null;

  const maskChars = wordItem.sharedMask.split(' ');
  const revealedSet = new Set(maskChars.filter((c) => c !== '_'));
  const mistakes = me?.wordMistakes ?? 0;
  const maxMistakes = room.settings.wordMaxMistakes;
  const outOfLives = mistakes >= maxMistakes;
  const disabledInput = room.status !== 'playing' || Boolean(me?.wordSolved) || outOfLives;

  const handleLetterClick = (letter: string) => {
    if (disabledInput || revealedSet.has(letter) || clickedWrong.has(letter)) return;
    onGuessLetter(letter);
    // Optimistically track pressed letter until server updates mask
    setClickedWrong((prev) => new Set(prev).add(letter));
  };

  const handleFullSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabledInput || !fullInput.trim()) return;
    onGuessFull(fullInput);
    setFullInput('');
  };

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={isReveal ? 'Термин раунда' : 'Время на угадывание'}
      />

      <div
        key={room.currentRound}
        className="surface-card rounded-2xl overflow-hidden animate-card-enter"
      >
        {/* Top Meta */}
        <div className="h-1.5 w-full bg-slate-700" />
        <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            <span className="font-bold text-white">
              Мат-Словарь · {wordItem.categoryLabel}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-300">{wordItem.length} букв</span>
          </div>

          <div className="flex items-center gap-4 tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-400">
              <Heart className="w-3.5 h-3.5" />
              Попытки: {Math.max(0, maxMistakes - mistakes)} / {maxMistakes}
            </span>
            <span className="font-mono font-bold text-white">
              Раунд {room.currentRound + 1} / {room.totalRounds}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Masked Word Tiles */}
          <div className="surface-well flex flex-wrap items-center justify-center gap-2 py-5 px-3 rounded-2xl">
            {maskChars.map((ch, idx) => {
              const isOpen = ch !== '_';
              return (
                <div
                  key={idx}
                  className={`w-9 h-11 sm:w-11 sm:h-13 rounded-xl flex items-center justify-center font-mono text-lg sm:text-xl font-bold border border-b-2 transition-colors ${
                    isOpen
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-white text-slate-400 border-slate-300 shadow-xs'
                  }`}
                >
                  {isOpen ? ch : ''}
                </div>
              );
            })}
          </div>

          {/* Progressive Clues */}
          <div className="space-y-2">
            <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-3.5 text-sm text-slate-800 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-blue-900">Определение: </span>
                <MathText text={wordItem.clue1} />
              </div>
            </div>

            {wordItem.clue2 && (
              <div className="rounded-xl bg-violet-50/80 border border-violet-200 p-3 text-xs text-slate-800">
                <span className="font-semibold text-violet-900">Подсказка 2: </span>
                <MathText text={wordItem.clue2} />
              </div>
            )}

            {wordItem.clue3 && (
              <div className="rounded-xl bg-orange-50/80 border border-orange-200 p-3 text-xs text-slate-800">
                <span className="font-semibold text-orange-900">Подсказка 3: </span>
                <MathText text={wordItem.clue3} />
              </div>
            )}
          </div>

          {wordAlert && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{wordAlert}</span>
            </div>
          )}

          {me?.wordSolved && !isReveal && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Вы отгадали термин! Ожидаем остальных участников или окончания таймера.</span>
            </div>
          )}

          {isReveal && room.reveal && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-900">
              Загаданный термин: <span className="font-mono">{room.reveal.correctAnswer}</span>
              {room.reveal.winnerName && (
                <span className="font-normal text-xs ml-2 text-emerald-700">
                  (победитель раунда — {room.reveal.winnerName})
                </span>
              )}
            </div>
          )}

          {/* Alphabet Keyboard */}
          {!isReveal && (
            <div className="surface-well rounded-2xl p-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Открыть букву (+{Math.max(1, Math.round(room.settings.correctPoints * 0.25))} б. за верную,{' '}
                  {room.settings.wrongPenalty === 0 ? 'без штрафа' : `${room.settings.wrongPenalty} б.`} за ошибку):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RUSSIAN_ALPHABET.map((letter) => {
                    const isFound = revealedSet.has(letter);
                    const isTriedWrong = !isFound && clickedWrong.has(letter);
                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={disabledInput || isFound || isTriedWrong}
                        onClick={() => handleLetterClick(letter)}
                        className={`w-9 h-10 rounded-lg font-mono text-sm font-bold border border-b-2 transition-all duration-100 cursor-pointer disabled:cursor-default ${
                          isFound
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : isTriedWrong
                              ? 'bg-slate-200/70 text-slate-400 border-slate-200'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-900 active:translate-y-[1px] shadow-xs'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full Word Input */}
              <form onSubmit={handleFullSubmit} className="pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  disabled={disabledInput}
                  value={fullInput}
                  onChange={(e) => setFullInput(e.target.value)}
                  placeholder="Знаете слово целиком? Введите термин для бонуса..."
                  maxLength={40}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white font-mono text-sm uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={disabledInput || !fullInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:translate-y-[1px] disabled:opacity-50 text-white text-xs font-bold shadow-[0_2px_0_0_#020617] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Назвать слово</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
