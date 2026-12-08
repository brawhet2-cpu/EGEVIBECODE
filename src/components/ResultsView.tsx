import React, { useEffect, useMemo, useState } from 'react';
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
import { PlayerPublicState, RoomPublicState, isQuestMode } from '../shared/types';
import { getAnimalMeta } from '../shared/animals';
import { GAME_MODES_META } from '../utils/theme';
import { soundEngine } from '../utils/sound';
import { AnimalAvatar } from './AnimalAvatar';

interface Props {
  room: RoomPublicState;
  playerId: string | null;
  isHost: boolean;
  onRestartToLobby: () => void;
  onPlayAgain: () => void;
}

interface RankedGroup {
  rank: number;
  score: number;
  players: PlayerPublicState[];
}

export const ResultsView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onRestartToLobby,
  onPlayAgain,
}) => {
  // Stage choreography:
  // 0: intro -> 1: 3rd tier -> 2: 2nd tier -> 3: spotlight suspense -> 4: 1st tier -> 5: dark window expands downward with full table
  const [stage, setStage] = useState(0);

  const { sorted, groups, playerRankMap } = useMemo(() => {
    const ordered = [...room.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.totalTimeMs - b.totalTimeMs;
    });

    const grouped: RankedGroup[] = [];
    const rankMap = new Map<string, number>();

    for (const p of ordered) {
      const last = grouped[grouped.length - 1];
      if (last && last.score === p.score) {
        last.players.push(p);
        rankMap.set(p.id, last.rank);
      } else {
        const nextRank = grouped.length + 1;
        grouped.push({ rank: nextRank, score: p.score, players: [p] });
        rankMap.set(p.id, nextRank);
      }
    }

    return { sorted: ordered, groups: grouped, playerRankMap: rankMap };
  }, [room.players]);

  const firstGroup = groups[0];
  const secondGroup = groups[1];
  const thirdGroup = groups[2];
  const modeMeta = GAME_MODES_META[room.settings.mode];

  useEffect(() => {
    setStage(0);
    const timers: ReturnType<typeof setTimeout>[] = [];

    const hasThird = Boolean(thirdGroup);
    const hasSecond = Boolean(secondGroup);

    if (hasThird) {
      timers.push(
        setTimeout(() => {
          setStage(1);
          soundEngine.playTick();
        }, 900)
      );
    }

    if (hasSecond) {
      const secondDelay = hasThird ? 3100 : 1000;
      timers.push(
        setTimeout(() => {
          setStage(2);
          soundEngine.playTick();
        }, secondDelay)
      );
    }

    const spotlightDelay = hasThird ? 5400 : hasSecond ? 3200 : 800;
    const winnerDelay = spotlightDelay + 1700;
    const hasCrowding = [firstGroup, secondGroup, thirdGroup].some(
      (g) => g && g.players.length > 2
    );
    const tableExpandDelay = winnerDelay + (hasCrowding ? 3600 : 3000);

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
    timers.push(
      setTimeout(() => {
        setStage(5);
      }, tableExpandDelay)
    );

    return () => timers.forEach(clearTimeout);
  }, [thirdGroup?.score, secondGroup?.score, firstGroup?.score, room.players.length]);

  const showThird = Boolean(thirdGroup) && stage >= 1;
  const showSecond = Boolean(secondGroup) && stage >= 2;
  const showSpotlight = stage >= 3;
  const showFirst = Boolean(firstGroup) && stage >= 4;
  const showExpandedTable = stage >= 5;

  const headlineText = (() => {
    if (showFirst && firstGroup) {
      if (firstGroup.players.length === 1) {
        return `Чемпион арены — ${firstGroup.players[0].name}!`;
      }
      const names = firstGroup.players
        .slice(0, 2)
        .map((p) => p.name)
        .join(' и ');
      return firstGroup.players.length > 2
        ? `Чемпионы арены — ${names} и ещё ${firstGroup.players.length - 2}!`
        : `Чемпионы арены — ${names}!`;
    }
    if (showSpotlight) return 'И первое место занимает…';
    return 'Пьедестал победителей';
  })();

  const renderPodiumCharacters = (
    group: RankedGroup,
    avatarSize: 'md' | 'lg' | 'xl',
    isWinnerStep: boolean
  ) => {
    const standing = group.players.slice(0, 2);
    const overflow = group.players.slice(2);
    const hasOverflow = overflow.length > 0;
    const isPaired = standing.length === 2;
    const effectiveSize =
      hasOverflow || (isPaired && avatarSize === 'xl')
        ? avatarSize === 'xl'
          ? 'lg'
          : 'md'
        : isPaired && avatarSize === 'lg'
          ? 'md'
          : avatarSize;

    return (
      <div className="relative flex flex-col items-center w-full">
        {/* All characters stand together and squeeze first, THEN excess get pushed off */}
        <div className="relative flex items-end justify-center w-full">
          {/* Excess (3rd+) characters: initially stand right on the step edge squeezing in, then tumble off after 1.7s */}
          {overflow.map((extraPlayer, idx) => {
            const fallsRight = idx % 2 === 0;
            const dir = fallsRight ? 1 : -1;
            const crowdX = fallsRight ? 42 + idx * 8 : -(42 + idx * 8);

            return (
              <motion.div
                key={`crowd-fall-${extraPlayer.id}`}
                initial={{ opacity: 1, x: crowdX, y: 0, scale: 0.9, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 1, 1, 1, 1, 0],
                  x: [crowdX, crowdX - dir * 10, crowdX + dir * 4, crowdX - dir * 12, crowdX + dir * 6, dir * 105, dir * 138],
                  y: [0, -4, 0, -5, 0, 62, 160],
                  scale: [0.9, 0.9, 0.9, 0.9, 0.92, 0.85, 0.72],
                  rotate: [0, -dir * 7, dir * 6, -dir * 8, dir * 10, dir * 86, dir * 145],
                }}
                transition={{
                  duration: 2.95,
                  times: [0, 0.14, 0.28, 0.42, 0.56, 0.76, 1],
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute bottom-0 z-20 flex flex-col items-center"
              >
                {isWinnerStep && (
                  <div className="mb-1 text-amber-300">
                    <Crown className="w-5 h-5" />
                  </div>
                )}
                <AnimalAvatar
                  animal={extraPlayer.animal}
                  size={effectiveSize === 'lg' ? 'md' : 'sm'}
                  mood="celebrate"
                  className={isWinnerStep ? 'ring-2 ring-amber-300' : ''}
                />
                <div className="mt-1.5 text-center">
                  <div className="text-[10px] sm:text-[11px] font-bold text-amber-200 truncate max-w-[74px]">
                    {extraPlayer.name}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate max-w-[74px]">
                    {getAnimalMeta(extraPlayer.animal).name}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* First 2 characters: squeeze inward together for 1.65s, then settle neatly side-by-side */}
          <div
            className={`flex items-end justify-center ${
              isPaired ? 'gap-1.5 sm:gap-2.5' : ''
            }`}
          >
            {standing.map((p, sIdx) => {
              const squeezeBase = hasOverflow
                ? overflow.length > 1
                  ? sIdx === 0
                    ? -10
                    : 10
                  : sIdx === 0
                    ? -22
                    : -10
                : 0;

              return (
                <motion.div
                  key={p.id}
                  initial={hasOverflow ? { x: squeezeBase } : undefined}
                  animate={
                    hasOverflow
                      ? {
                          x: [
                            squeezeBase,
                            squeezeBase + (sIdx === 0 ? 5 : -6),
                            squeezeBase - 5,
                            squeezeBase + (sIdx === 0 ? 6 : 8),
                            0,
                            0,
                          ],
                          y: [0, -3, 0, -4, 0, 0],
                          rotate: [
                            0,
                            sIdx === 0 ? -5 : 6,
                            sIdx === 0 ? 5 : -5,
                            sIdx === 0 ? -4 : 8,
                            0,
                            0,
                          ],
                        }
                      : undefined
                  }
                  transition={
                    hasOverflow
                      ? {
                          duration: 2.95,
                          times: [0, 0.16, 0.34, 0.56, 0.74, 1],
                          ease: 'easeInOut',
                        }
                      : undefined
                  }
                  className="relative z-10 flex flex-col items-center"
                >
                  {isWinnerStep && (
                    <div className="mb-1 text-amber-300 animate-podium-float">
                      <Crown className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                  )}
                  <div className="relative">
                    {isWinnerStep && (
                      <div
                        className="pointer-events-none absolute -inset-3 rounded-3xl"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(251,191,36,0) 72%)',
                        }}
                      />
                    )}
                    <AnimalAvatar
                      animal={p.animal}
                      size={effectiveSize}
                      mood="celebrate"
                      className={isWinnerStep ? 'relative ring-4 ring-amber-300' : ''}
                    />
                  </div>
                  <div className="mt-2 text-center">
                    <div
                      className={`font-bold truncate ${
                        isPaired
                          ? 'text-[11px] sm:text-xs max-w-[78px] sm:max-w-[96px]'
                          : 'text-xs sm:text-sm max-w-[130px]'
                      } ${isWinnerStep ? 'text-amber-200' : 'text-white'}`}
                    >
                      {p.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[96px]">
                      {getAnimalMeta(p.animal).name}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div
          className={`mt-1 font-mono font-extrabold tabular-nums ${
            isWinnerStep ? 'text-base text-white' : 'text-sm text-slate-200'
          }`}
        >
          {group.score} б.
        </div>

        {hasOverflow && (
          <div className="mt-0.5 text-[10px] text-amber-300/90 font-medium text-center">
            На ступени тесно — поместились двое!
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Single Dark Podium Window That Smoothly Expands Downward With Full Standings */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-white p-6 sm:p-10 shadow-2xl">
        {/* Subtle ambient glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(250, 204, 21, 0.35), transparent 62%)',
          }}
        />

        {/* Spotlight Cone Beam for 1st Place */}
        <AnimatePresence>
          {showSpotlight && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[540px] flex justify-center"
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
            {headlineText}
          </h1>

          {isQuestMode(room.settings.mode) && (
            <div
              className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold ${
                room.questOutcome === 'failed'
                  ? 'bg-red-950/75 border-red-700/80 text-red-200'
                  : 'bg-emerald-950/75 border-emerald-700/80 text-emerald-200'
              }`}
            >
              {room.questOutcome === 'failed' ? (
                <>
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>Миссия провалена · Все жизни отряда исчерпаны</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Миссия выполнена · Осталось жизней: {room.questLivesLeft} / {room.questMaxLives} ❤️
                  </span>
                </>
              )}
            </div>
          )}

          {room.settings.mode === 'bomb_defusal' && room.bombState && (
            <div
              className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold ${
                room.bombState.outcome === 'exploded'
                  ? 'bg-red-950/75 border-red-700/80 text-red-200'
                  : 'bg-emerald-950/75 border-emerald-700/80 text-emerald-200'
              }`}
            >
              {room.bombState.outcome === 'exploded' ? (
                <>
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>Финальная бомба взорвалась</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Бомба обезврежена · Отряд справился с задачей</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* 3-Column Podium Stage: Left = 2nd, Center = 1st, Right = 3rd */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-6 items-end max-w-3xl mx-auto min-h-[320px] pt-8">
          {/* 2nd Place (Left) */}
          <div className="flex flex-col items-center justify-end h-full">
            <AnimatePresence>
              {showSecond && secondGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 90, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  {renderPodiumCharacters(secondGroup, 'lg', false)}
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
            {stage === 3 && (
              <div className="mb-16 flex flex-col items-center text-amber-300 animate-podium-float">
                <Sparkles className="w-10 h-10 mb-2" />
                <span className="font-display text-lg font-bold">???</span>
              </div>
            )}

            <AnimatePresence>
              {showFirst && firstGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 100, scale: 0.65 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                  className="w-full flex flex-col items-center relative"
                >
                  {renderPodiumCharacters(firstGroup, 'xl', true)}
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
              {showThird && thirdGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 90, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  {renderPodiumCharacters(thirdGroup, 'md', false)}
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
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-bold transition-all cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Сыграть ещё раз</span>
            </button>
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

        {/* Stage 5: Smooth Downward Expansion Inside the Same Dark Window */}
        <AnimatePresence>
          {showExpandedTable && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 overflow-hidden"
            >
              <div className="mt-8 pt-6 border-t border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-white">Полный протокол участников</h2>
                  <span className="text-xs text-slate-400 tabular-nums">{sorted.length} уч.</span>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 divide-y divide-slate-800/80 overflow-hidden">
                  {sorted.map((p) => {
                    const rank = playerRankMap.get(p.id) ?? 1;
                    const totalAttempts = p.correctCount + p.wrongCount;
                    const accuracy =
                      totalAttempts > 0 ? Math.round((p.correctCount / totalAttempts) * 100) : 0;

                    return (
                      <div
                        key={p.id}
                        className={`px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${
                          p.id === playerId ? 'bg-blue-950/45' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                              rank === 1
                                ? 'bg-amber-400 text-amber-950'
                                : rank === 2
                                  ? 'bg-slate-300 text-slate-900'
                                  : rank === 3
                                    ? 'bg-orange-400 text-orange-950'
                                    : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {rank}
                          </div>

                          <AnimalAvatar animal={p.animal} size="sm" mood="idle" />

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white truncate">{p.name}</span>
                              {p.id === playerId && (
                                <span className="text-xs font-medium text-blue-400">(Вы)</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 flex items-center gap-3 tabular-nums mt-0.5">
                              <span>{getAnimalMeta(p.animal).name}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {p.correctCount}
                              </span>
                              <span className="inline-flex items-center gap-1 text-red-400">
                                <XCircle className="w-3.5 h-3.5" />
                                {p.wrongCount}
                              </span>
                              <span>{accuracy}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="text-xl font-bold text-white font-mono">{p.score}</div>
                          <div className="text-xs text-slate-400">баллов</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
