import React, { useMemo } from 'react';
import { Crown, Flame, CheckCircle2, Trophy, UserCheck, Pencil, Heart, Skull } from 'lucide-react';
import { GameMode, PlayerPublicState } from '../shared/types';
import { AnimalAvatar } from './AnimalAvatar';

interface Props {
  players: PlayerPublicState[];
  currentPlayerId: string | null;
  mode: GameMode;
  drawerId?: string | null;
  totalRounds: number;
  compact?: boolean;
}

export const LeaderboardPanel: React.FC<Props> = React.memo(({
  players,
  currentPlayerId,
  mode,
  drawerId,
  totalRounds,
  compact = false,
}) => {
  const sorted = useMemo(
    () =>
      [...players].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
        return a.totalTimeMs - b.totalTimeMs;
      }),
    [players]
  );

  return (
    <div className="surface-card rounded-2xl overflow-hidden">
      <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold">Таблица лидеров</h3>
        </div>
        <span className="text-xs font-mono text-slate-300 tabular-nums">{players.length} уч.</span>
      </div>

      <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
        {sorted.map((p, index) => {
          const isMe = p.id === currentPlayerId;
          const isDrawer = (mode === 'draw_guess' || mode === 'draw_custom') && p.id === drawerId;

          return (
            <div
              key={p.id}
              className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                isMe ? 'bg-blue-50/55' : 'bg-white'
              } ${!p.connected || p.eliminated ? 'opacity-55' : ''}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                    index === 0
                      ? 'bg-amber-100 text-amber-800'
                      : index === 1
                        ? 'bg-slate-200 text-slate-800'
                        : index === 2
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {index + 1}
                </div>

                <AnimalAvatar animal={p.animal} size="sm" mood="idle" />

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}
                    </span>
                    {isMe && (
                      <span className="text-[11px] font-medium text-blue-600 shrink-0">(Вы)</span>
                    )}
                    {p.isHost && (
                      <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="Хост" />
                    )}
                  </div>

                  {!compact && (
                    <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>Верно: {p.correctCount}</span>
                      {p.streak >= 2 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-orange-600 font-medium">
                            <Flame className="w-3 h-3" />
                            {p.streak}
                          </span>
                        </>
                      )}
                      {mode === 'speed_quiz' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {p.speedFinished ? 'Финиш' : `${p.speedIndex}/${totalRounds}`}
                          </span>
                        </>
                      )}
                      {(mode === 'sync_blitz' ||
                        mode === 'survival_knockout' ||
                        mode === 'true_false_blitz' ||
                        mode === 'quest_station' ||
                        mode === 'quest_cipher') &&
                        p.answeredCurrentRound &&
                        !p.eliminated && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                              <UserCheck className="w-3 h-3" />
                              Выбрал
                            </span>
                          </>
                        )}
                      {mode === 'survival_knockout' && (
                        <>
                          <span aria-hidden="true">·</span>
                          {p.eliminated ? (
                            <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                              <Skull className="w-3 h-3" />
                              Выбыл
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-red-600 font-medium">
                              <Heart className="w-3 h-3 fill-red-600" />
                              {p.lives}
                            </span>
                          )}
                        </>
                      )}
                      {isDrawer && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <Pencil className="w-3 h-3" />
                            Рисует
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-base font-bold text-slate-900 tabular-nums font-mono">
                  {p.score}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center justify-end gap-1">
                  {p.lastAnswerCorrect === true && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  )}
                  <span>б.</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
