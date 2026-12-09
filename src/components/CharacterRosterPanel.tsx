import React from 'react';
import { Crown, CheckCircle2, Pencil, Hourglass, EyeOff, Heart, Skull, Users } from 'lucide-react';
import { GameMode, PlayerPublicState, isCoopMode, isQuestMode } from '../shared/types';
import { getAnimalMeta } from '../shared/animals';
import { AnimalAvatar } from './AnimalAvatar';

interface Props {
  players: PlayerPublicState[];
  currentPlayerId: string | null;
  mode: GameMode;
  drawerId?: string | null;
  guessedPlayerIds: string[];
}

export const CharacterRosterPanel: React.FC<Props> = React.memo(({
  players,
  currentPlayerId,
  mode,
  drawerId,
  guessedPlayerIds,
}) => {
  const isDrawMode = mode === 'draw_guess' || mode === 'draw_custom';
  const isCoop = isCoopMode(mode);
  const isSyncLike =
    mode === 'sync_blitz' ||
    mode === 'survival_knockout' ||
    mode === 'true_false_blitz';

  return (
    <div className="surface-card rounded-2xl overflow-hidden">
      <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isCoop ? (
            <Users className="w-4 h-4 text-emerald-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-violet-400" />
          )}
          <h3 className="text-sm font-bold">
            {isCoop ? 'Команда миссии' : 'Участники (интрига до финала)'}
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-300 tabular-nums">{players.length}</span>
      </div>

      <div className="p-3 surface-well grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
        {players.map((p) => {
          const animalMeta = getAnimalMeta(p.animal);
          const isMe = p.id === currentPlayerId;
          const isDrawer = isDrawMode && p.id === drawerId;
          const hasGuessed = isDrawMode && guessedPlayerIds.includes(p.id);
          const isReady =
            (isSyncLike && p.answeredCurrentRound) ||
            (mode === 'word_guess' && p.wordSolved) ||
            hasGuessed;

          return (
            <div
              key={p.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                isMe ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-white'
              } ${!p.connected || p.eliminated ? 'opacity-55' : ''}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <AnimalAvatar
                  animal={p.animal}
                  size="md"
                  mood={isReady || isDrawer ? 'selected' : 'idle'}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900 truncate">{p.name}</span>
                    {isMe && <span className="text-[11px] font-medium text-blue-600">(Вы)</span>}
                    {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate flex items-center gap-2">
                    <span>{animalMeta.name}</span>
                    {mode === 'survival_knockout' && (
                      <span className="inline-flex items-center gap-0.5 text-red-600 font-semibold">
                        <Heart className="w-3 h-3 fill-red-600" />
                        {p.lives}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-xs font-semibold">
                {p.eliminated ? (
                  <span className="inline-flex items-center gap-1 text-red-600">
                    <Skull className="w-3.5 h-3.5" />
                    Выбыл
                  </span>
                ) : isQuestMode(mode) ? (
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    {p.isHost ? 'Ведущий' : 'В отряде'}
                  </span>
                ) : isDrawer ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Pencil className="w-3.5 h-3.5" />
                    Рисует
                  </span>
                ) : isReady ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Готов
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Hourglass className="w-3.5 h-3.5" />
                    В игре
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 text-center">
        {isCoop
          ? 'Командный режим — без баллов, игра на общий успех!'
          : 'Баллы скрыты — победитель откроется на пьедестале!'}
      </div>
    </div>
  );
});
