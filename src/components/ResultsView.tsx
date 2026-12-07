import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  RotateCcw,
  Play,
  Sparkles,
  CheckCircle2,
  XCircle,
  Crown,
} from 'lucide-react';
import { RoomPublicState } from '../shared/types';
import { getAnimalMeta } from '../shared/animals';
import { GAME_MODES_META } from '../utils/theme';
import { soundEngine } from '../utils/sound';
import { AnimalAvatar } from './AnimalAvatar';
import { BubbleButton } from './BubbleEffects';

interface Props {
  room: RoomPublicState;
  playerId: string | null;
  isHost: boolean;
  onRestartToLobby: () => void;
  onPlayAgain: () => void;
}

export const ResultsView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onRestartToLobby,
  onPlayAgain,
}) => {
  // Stage choreography: 0 (intro) -> 1 (3rd place) -> 2 (2nd place) -> 3 (spotlight suspense) -> 4 (1st place + full table)
  const [stage, setStage] = useState(0);

  const sorted = [...room.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.totalTimeMs - b.totalTimeMs;
  });

  const first = sorted[0];
  const second = sorted[1];
  const third = sorted[2];
  const modeMeta = GAME_MODES_META[room.settings.mode];

  useEffect(() => {
    setStage(0);
    const timers: NodeJS.Timeout[] = [];

    if (third) {
      timers.push(
        setTimeout(() => {
          setStage(1);
          soundEngine.playTick();
        }, 550)
      );
    }
    if (second) {
      timers.push(
        setTimeout(() => {
          setStage(2);
          soundEngine.playTick();
        }, third ? 1750 : 650)
      );
    }

    const spotlightDelay = third ? 2950 : second ? 1850 : 500;
    const winnerDelay = spotlightDelay + 650;

    timers.push(
      setTimeout(() => {
        setStage(3);
      }, spotlightDelay)
    );
    timers.push(
      setTimeout(() => {
        setStage(4);
        soundEngine.playVictory();
      }, winnerDelay)
    );

    return () => timers.forEach(clearTimeout);
  }, [third?.id, second?.id]);

  const showThird = Boolean(third) && stage >= 1;
  const showSecond = Boolean(second) && stage >= 2;
  const showSpotlight = stage >= 3;
  const showFirst = Boolean(first) && stage >= 4;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Dramatic Staged Podium Arena */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-white p-6 sm:p-10 shadow-2xl">
        {/* Subtle grid + ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(250, 204, 21, 0.35), transparent 60%)',
          }}
        />

        {/* Spotlight Cone Beam for 1st Place */}
        <AnimatePresence>
          {showSpotlight && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 top-0 bottom-0 flex justify-center"
            >
              <div
                className="w-72 sm:w-96 h-full opacity-45"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(253,224,71,0.55) 0%, rgba(250,204,21,0.18) 55%, rgba(250,204,21,0) 100%)',
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="relative z-10 text-center mb-10">
          <div className="text-xs font-medium text-slate-400 mb-1">
            Итоги матча · {modeMeta.title}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {showFirst && first
              ? `Чемпион арены — ${first.name}!`
              : showSpotlight
                ? 'И первое место занимает…'
                : 'Пьедестал победителей'}
          </h1>
        </div>

        {/* 3-Column Podium Stage: Left = 2nd, Center = 1st, Right = 3rd */}
        <div className="relative z-10 grid grid-cols-3 gap-3 sm:gap-6 items-end max-w-2xl mx-auto min-h-[300px] pt-8">
          {/* 2nd Place (Left) */}
          <div className="flex flex-col items-center justify-end h-full">
            <AnimatePresence>
              {showSecond && second && (
                <motion.div
                  initial={{ opacity: 0, y: 80, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  <AnimalAvatar animal={second.animal} size="lg" mood="celebrate" />
                  <div className="mt-2.5 text-center">
                    <div className="text-xs sm:text-sm font-bold text-white truncate max-w-[120px]">
                      {second.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {getAnimalMeta(second.animal).name}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-200 tabular-nums">
                      {second.score} б.
                    </div>
                  </div>
                  <div className="mt-3 w-full h-28 rounded-t-2xl bg-gradient-to-b from-slate-300 to-slate-500 border-t-4 border-slate-100 flex flex-col items-center justify-center shadow-lg">
                    <span className="font-display text-3xl font-black text-slate-900">2</span>
                    <span className="text-[10px] font-bold text-slate-800 uppercase">Серебро</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 1st Place (Center) */}
          <div className="flex flex-col items-center justify-end h-full relative">
            {/* Suspense Pulse before 1st reveals */}
            {stage === 3 && (
              <div className="mb-16 flex flex-col items-center text-amber-300 animate-podium-float">
                <Sparkles className="w-10 h-10 mb-2" />
                <span className="font-display text-lg font-bold">???</span>
              </div>
            )}

            <AnimatePresence>
              {showFirst && first && (
                <motion.div
                  initial={{ opacity: 0, y: 90, scale: 0.65 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                  className="w-full flex flex-col items-center relative"
                >
                  {/* Floating Crown (GPU CSS float) */}
                  <div className="mb-1 text-amber-300 animate-podium-float">
                    <Crown className="w-7 h-7" />
                  </div>

                  <div className="relative">
                    <div
                      className="pointer-events-none absolute -inset-4 rounded-3xl"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(251,191,36,0) 72%)',
                      }}
                    />
                    <AnimalAvatar
                      animal={first.animal}
                      size="xl"
                      mood="celebrate"
                      className="relative ring-4 ring-amber-300"
                    />
                  </div>

                  <div className="mt-3 text-center">
                    <div className="text-sm sm:text-base font-extrabold text-amber-200 truncate max-w-[140px]">
                      {first.name}
                    </div>
                    <div className="text-[11px] text-amber-300/80">
                      {getAnimalMeta(first.animal).name}
                    </div>
                    <div className="mt-0.5 font-mono text-base font-extrabold text-white tabular-nums">
                      {first.score} б.
                    </div>
                  </div>

                  <div className="mt-3 w-full h-40 rounded-t-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 border-t-4 border-amber-100 flex flex-col items-center justify-center shadow-2xl">
                    <Trophy className="w-7 h-7 text-amber-950 mb-1" />
                    <span className="font-display text-4xl font-black text-amber-950">1</span>
                    <span className="text-[10px] font-bold text-amber-950 uppercase">Золото</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3rd Place (Right) */}
          <div className="flex flex-col items-center justify-end h-full">
            <AnimatePresence>
              {showThird && third && (
                <motion.div
                  initial={{ opacity: 0, y: 80, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  <AnimalAvatar animal={third.animal} size="md" mood="celebrate" />
                  <div className="mt-2.5 text-center">
                    <div className="text-xs sm:text-sm font-bold text-white truncate max-w-[120px]">
                      {third.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {getAnimalMeta(third.animal).name}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-orange-200 tabular-nums">
                      {third.score} б.
                    </div>
                  </div>
                  <div className="mt-3 w-full h-20 rounded-t-2xl bg-gradient-to-b from-orange-400 to-orange-700 border-t-4 border-orange-200 flex flex-col items-center justify-center shadow-lg">
                    <span className="font-display text-2xl font-black text-orange-950">3</span>
                    <span className="text-[10px] font-bold text-orange-950 uppercase">Бронза</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Host Replay Controls */}
        {showFirst && isHost && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-center gap-3"
          >
            <BubbleButton
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Сыграть ещё раз</span>
            </BubbleButton>
            <button
              type="button"
              onClick={onRestartToLobby}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Изменить настройки в лобби</span>
            </button>
          </motion.div>
        )}
      </div>

      {/* Detailed Standings Revealed After Podium */}
      {showFirst && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Полный протокол участников</h2>
            <span className="text-xs text-slate-500 tabular-nums">{sorted.length} уч.</span>
          </div>

          <div className="divide-y divide-slate-100">
            {sorted.map((p, idx) => {
              const totalAttempts = p.correctCount + p.wrongCount;
              const accuracy =
                totalAttempts > 0 ? Math.round((p.correctCount / totalAttempts) * 100) : 0;

              return (
                <div
                  key={p.id}
                  className={`px-6 py-4 flex flex-wrap items-center justify-between gap-4 ${
                    p.id === playerId ? 'bg-blue-50/40' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800'
                          : idx === 1
                            ? 'bg-slate-200 text-slate-800'
                            : idx === 2
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <AnimalAvatar animal={p.animal} size="sm" mood="idle" />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 truncate">{p.name}</span>
                        {p.id === playerId && (
                          <span className="text-xs font-medium text-blue-600">(Вы)</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-3 tabular-nums mt-0.5">
                        <span>{getAnimalMeta(p.animal).name}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {p.correctCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <XCircle className="w-3.5 h-3.5" />
                          {p.wrongCount}
                        </span>
                        <span>{accuracy}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right tabular-nums">
                    <div className="text-xl font-bold text-slate-900 font-mono">{p.score}</div>
                    <div className="text-xs text-slate-500">баллов</div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
};
