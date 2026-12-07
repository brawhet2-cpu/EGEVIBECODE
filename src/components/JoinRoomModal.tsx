import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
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
import { BubbleButton, BurstParticle, createBubbleBurst } from './BubbleEffects';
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
  const [bursts] = useState<BurstParticle[]>(() => createBubbleBurst(6));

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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 overflow-y-auto"
    >
      <div className="relative w-full max-w-lg flex items-center justify-center">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {bursts.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.9 }}
              animate={{ x: p.dx * 2.1, y: p.dy * 1.8, scale: 1.05, opacity: 0 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="absolute rounded-full"
              style={{ width: p.size + 2, height: p.size + 2, backgroundColor: p.color }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-full max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl"
        >
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <LogIn className="w-5 h-5 text-violet-600" />
              <h2 className="text-lg font-bold text-slate-900">Войти в комнату</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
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
                className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-lg font-bold tracking-[0.25em] text-center uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
              {roomPreview?.exists && roomPreview.mode && (
                <div className="mt-2 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {GAME_MODES_META[roomPreview.mode as keyof typeof GAME_MODES_META]?.title ||
                      roomPreview.mode}{' '}
                    · {roomPreview.playerCount} уч.
                  </span>
                </div>
              )}
              {roomPreview && !roomPreview.exists && code.length === 6 && (
                <div className="mt-2 flex items-center gap-2 text-xs text-red-600 font-medium">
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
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
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Отмена
              </button>
              <BubbleButton
                type="submit"
                disabled={connecting || code.length < 4}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <span>{connecting ? 'Вход...' : 'Войти'}</span>
                <ArrowRight className="w-4 h-4" />
              </BubbleButton>
            </div>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};
