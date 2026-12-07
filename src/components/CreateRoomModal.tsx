import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, PlusCircle, ArrowRight, ArrowLeft, User, Sparkles } from 'lucide-react';
import { ANIMAL_CHARACTERS, AnimalId } from '../shared/animals';
import { AccentColor, GameMode, RoomSettings } from '../shared/types';
import { ACCENT_TOKENS, GAME_MODES_META } from '../utils/theme';
import { DEFAULT_ROOM_SETTINGS, RoomSettingsEditor } from './RoomSettingsEditor';
import { GAME_MODE_ICONS } from './EgeIcons';
import { BubbleButton } from './BubbleEffects';
import { AnimalPicker } from './AnimalPicker';

interface Props {
  initialSettings?: Partial<RoomSettings>;
  skipModePicker?: boolean;
  onClose: () => void;
  onCreate: (
    playerName: string,
    playerColor: AccentColor,
    playerAnimal: AnimalId,
    settings: RoomSettings
  ) => void;
  connecting: boolean;
}

const MODE_ORDER: GameMode[] = [
  'speed_quiz',
  'sync_blitz',
  'open_duel',
  'survival_knockout',
  'true_false_blitz',
  'draw_guess',
  'draw_custom',
  'word_guess',
];

// Split starting offsets from a single central button
const SPLIT_ORIGINS = [
  { x: 160, y: 100 },
  { x: 60, y: 110 },
  { x: -60, y: 110 },
  { x: -160, y: 100 },
  { x: 160, y: -80 },
  { x: 60, y: -90 },
  { x: -60, y: -90 },
  { x: -160, y: -80 },
];

export const CreateRoomModal: React.FC<Props> = ({
  initialSettings,
  skipModePicker = false,
  onClose,
  onCreate,
  connecting,
}) => {
  // Phases: 'splitting' -> 'bubbles' (settled rectangular cards) -> 'popping' -> 'configure'
  const [phase, setPhase] = useState<'splitting' | 'bubbles' | 'popping' | 'configure'>(
    skipModePicker ? 'configure' : 'splitting'
  );
  const [pickedMode, setPickedMode] = useState<GameMode | null>(
    skipModePicker ? (initialSettings?.mode ?? 'sync_blitz') : null
  );
  const [playerName, setPlayerName] = useState('Капитан');
  const [playerAnimal, setPlayerAnimal] = useState<AnimalId>('fox');
  const [settings, setSettings] = useState<RoomSettings>({
    ...DEFAULT_ROOM_SETTINGS,
    ...initialSettings,
  });

  useEffect(() => {
    if (phase === 'splitting') {
      const t = setTimeout(() => setPhase('bubbles'), 260);
      return () => clearTimeout(t);
    }
  }, [phase]);

  const applyModeDefaults = (mode: GameMode) => {
    const patch: Partial<RoomSettings> = { mode };
    if (mode === 'open_duel') {
      patch.correctPoints = 1;
      patch.wrongPenalty = -1;
      patch.timeoutPenalty = 0;
      patch.timePerRoundSec = 90;
      patch.hideLiveLeaderboard = false;
    } else if (mode === 'sync_blitz') {
      patch.correctPoints = 10;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = -2;
      patch.timePerRoundSec = 60;
      patch.hideLiveLeaderboard = true;
    } else if (mode === 'speed_quiz') {
      patch.correctPoints = 10;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = 0;
      patch.hideLiveLeaderboard = false;
    } else if (mode === 'survival_knockout') {
      patch.correctPoints = 10;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = 0;
      patch.roundsCount = 12;
      patch.timePerRoundSec = 45;
      patch.survivalLives = 3;
      patch.hideLiveLeaderboard = false;
    } else if (mode === 'true_false_blitz') {
      patch.correctPoints = 5;
      patch.wrongPenalty = -2;
      patch.timeoutPenalty = -1;
      patch.roundsCount = 10;
      patch.timePerRoundSec = 20;
      patch.hideLiveLeaderboard = true;
    } else if (mode === 'draw_guess' || mode === 'draw_custom') {
      patch.correctPoints = 10;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = 0;
      patch.roundsCount = 5;
      patch.timePerRoundSec = 75;
      patch.hideLiveLeaderboard = true;
    } else if (mode === 'word_guess') {
      patch.correctPoints = 15;
      patch.wrongPenalty = -1;
      patch.timeoutPenalty = 0;
      patch.roundsCount = 6;
      patch.timePerRoundSec = 60;
      patch.hideLiveLeaderboard = true;
    }
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleBubbleClick = (mode: GameMode) => {
    if (phase !== 'bubbles') return;
    setPickedMode(mode);
    applyModeDefaults(mode);
    setPhase('popping');
    setTimeout(() => {
      setPhase('configure');
    }, 320);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const animalMeta = ANIMAL_CHARACTERS.find((a) => a.id === playerAnimal);
    const color = animalMeta?.defaultColor ?? 'blue';
    onCreate(playerName.trim() || 'Участник', color, playerAnimal, settings);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 overflow-y-auto"
    >
      {/* PHASE 1–3: GPU-composited split from button into crisp rectangular mode windows */}
      {(phase === 'splitting' || phase === 'bubbles' || phase === 'popping') && (
        <div className="relative w-full max-w-6xl py-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-6 px-2">
            <div className="text-white">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Выберите режим игры
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Нажмите на нужный режим — остальные лопнут, а карточка раскроется в настройки комнаты
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full items-stretch justify-items-center">
            {MODE_ORDER.map((modeKey, idx) => {
              const meta = GAME_MODES_META[modeKey];
              const token = ACCENT_TOKENS[meta.accent];
              const isChosen = pickedMode === modeKey;
              const isPoppingOther = phase === 'popping' && !isChosen;
              const isExpandingChosen = phase === 'popping' && isChosen;

              return (
                <div key={modeKey} className="relative flex items-center justify-center w-full max-w-[320px]">
                  {/* Lightweight pop droplet particles when one of the 4 other windows bursts */}
                  {isPoppingOther &&
                    Array.from({ length: 5 }).map((_, pIdx) => {
                      const ang = (Math.PI * 2 * pIdx) / 5;
                      return (
                        <motion.span
                          key={`drop-${pIdx}`}
                          initial={{ x: 0, y: 0, scale: 0.6, opacity: 1 }}
                          animate={{
                            x: Math.cos(ang) * 75,
                            y: Math.sin(ang) * 75,
                            scale: 0,
                            opacity: 0,
                          }}
                          transition={{ duration: 0.3, ease: 'easeOut' }}
                          className="pointer-events-none absolute w-3.5 h-3.5 rounded-full z-20"
                          style={{ backgroundColor: token.dot }}
                        />
                      );
                    })}

                  <motion.button
                    type="button"
                    onClick={() => handleBubbleClick(modeKey)}
                    initial={{
                      x: SPLIT_ORIGINS[idx].x,
                      y: SPLIT_ORIGINS[idx].y,
                      scale: 0.25,
                      opacity: 0.2,
                    }}
                    animate={
                      isPoppingOther
                        ? {
                            x: 0,
                            y: 0,
                            scale: 0,
                            opacity: 0,
                            transition: { duration: 0.26, ease: 'easeIn' },
                          }
                        : isExpandingChosen
                          ? {
                              x: 0,
                              y: 0,
                              scale: 1.12,
                              opacity: 0.9,
                              transition: { duration: 0.28, ease: 'easeOut' },
                            }
                          : phase === 'splitting'
                            ? {
                                x: SPLIT_ORIGINS[idx].x * 0.25,
                                y: SPLIT_ORIGINS[idx].y * 0.25,
                                scale: 0.65,
                                opacity: 0.85,
                                transition: { duration: 0.24, ease: 'easeOut' },
                              }
                            : {
                                x: 0,
                                y: 0,
                                scale: 1,
                                opacity: 1,
                                transition: {
                                  type: 'spring',
                                  stiffness: 340,
                                  damping: 26,
                                },
                              }
                    }
                    className={`w-full h-full min-h-[205px] p-6 bg-white border-2 shadow-xl flex flex-col items-start justify-start text-left cursor-pointer relative overflow-hidden transition-[border-radius,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
                      phase === 'splitting' || isPoppingOther ? 'rounded-[44px]' : 'rounded-2xl'
                    }`}
                    style={{ borderColor: token.dot }}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3.5 ${token.bg} text-white shadow-sm shrink-0`}
                    >
                      {GAME_MODE_ICONS[modeKey]}
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-slate-900">
                      {meta.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {meta.description}
                    </p>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PHASE 4: Expanded Rounded Rectangle with Unified Mode + Room Settings */}
      {phase === 'configure' && (
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('bubbles')}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 active:scale-90 text-slate-700 transition-all cursor-pointer mr-1"
                title="Вернуться к выбору режима"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <PlusCircle className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Настройки · {GAME_MODES_META[settings.mode].title}
              </h2>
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

          <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
            {/* Player Name & Animated Animal Character Selection */}
            <div className="space-y-4 pb-5 border-b border-slate-200">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-1.5">
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Ваше имя (хост)</span>
                </label>
                <input
                  type="text"
                  maxLength={24}
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Например: Алексей"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 mb-2">
                  <Sparkles className="w-4 h-4 text-orange-600" />
                  <span>Выберите персонажа-животное</span>
                </label>
                <AnimalPicker selected={playerAnimal} onSelect={setPlayerAnimal} />
              </div>
            </div>

            {/* Unified Mode & Room Settings */}
            <RoomSettingsEditor settings={settings} onChange={setSettings} hideModeGrid />

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPhase('bubbles')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Другой режим</span>
              </button>

              <BubbleButton
                type="submit"
                disabled={connecting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <span>{connecting ? 'Создание...' : 'Создать комнату'}</span>
                <ArrowRight className="w-4 h-4" />
              </BubbleButton>
            </div>
          </form>
        </motion.div>
      )}
    </motion.div>
  );
};
