import React, { useEffect, useState } from 'react';
import {
  X,
  LogIn,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  User,
  Sparkles,
} from 'lucide-react';
import { ANIMAL_CHARACTERS, AnimalId } from '../shared/animals';
import { AccentColor } from '../shared/types';
import { GAME_MODES_META } from '../utils/theme';
import { AnimalPicker } from './AnimalPicker';

interface Props {
  initialCode?: string;
  onClose: () => void;
  onJoin: (
    code: string,
    playerName: string,
    playerColor: AccentColor,
    playerAnimal: AnimalId
  ) => void;
  connecting: boolean;
  serverError: string | null;
}

export const JoinRoomModal: React.FC<Props> = ({
  initialCode = '',
  onClose,
  onJoin,
  connecting,
  serverError,
}) => {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [playerName, setPlayerName] = useState('');
  const [playerAnimal, setPlayerAnimal] = useState<AnimalId>('owl');
  const [roomPreview, setRoomPreview] = useState<{
    exists: boolean;
    mode?: string;
    playerCount?: number;
  } | null>(null);

  useEffect(() => {
    const clean = code.trim().toUpperCase();
    if (clean.length === 6) {
      let cancelled = false;
      fetch(`/api/rooms/${encodeURIComponent(clean)}`)
        .then(async (res) => {
          if (!res.ok) return { exists: false };
          return res.json();
        })
        .then((data) => {
          if (!cancelled) setRoomPreview(data);
        })
        .catch(() => {
          if (!cancelled) setRoomPreview(null);
        });
      return () => {
        cancelled = true;
      };
    } else {
      setRoomPreview(null);
    }
  }, [code]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const animalMeta = ANIMAL_CHARACTERS.find((a) => a.id === playerAnimal);
    const color = animalMeta?.defaultColor ?? 'purple';
    onJoin(code.trim().toUpperCase(), playerName.trim() || 'Участник', color, playerAnimal);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 overflow-y-auto animate-modal-backdrop">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl animate-modal-pop">
        <div className="px-6 py-4 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogIn className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg font-bold">Войти в комнату</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="surface-well rounded-2xl p-4 space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-1.5">
                <KeyRound className="w-4 h-4 text-violet-600" />
                <span>Код доступа</span>
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                }
                placeholder="K8P4M2"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white font-mono text-lg font-bold tracking-[0.25em] text-center uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
              {roomPreview?.exists && roomPreview.mode && (
                <div className="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {GAME_MODES_META[roomPreview.mode as keyof typeof GAME_MODES_META]?.title ||
                      roomPreview.mode}{' '}
                    · {roomPreview.playerCount} уч.
                  </span>
                </div>
              )}
              {roomPreview && !roomPreview.exists && code.length === 6 && (
                <div className="mt-2 flex items-center gap-2 text-xs text-red-600 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Комната {code} не найдена</span>
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-1.5">
                <User className="w-4 h-4 text-slate-500" />
                <span>Ваше имя</span>
              </label>
              <input
                type="text"
                maxLength={24}
                required
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Любой никнейм"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
              <Sparkles className="w-4 h-4 text-orange-600" />
              <span>Выберите персонажа</span>
            </label>
            <AnimalPicker selected={playerAnimal} onSelect={setPlayerAnimal} compact />
          </div>

          {serverError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={connecting || code.length < 4}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 active:translate-y-[1px] disabled:opacity-60 text-white text-sm font-bold shadow-[0_3px_0_0_#5B21B6] transition-all cursor-pointer"
            >
              <span>{connecting ? 'Вход...' : 'Войти'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
