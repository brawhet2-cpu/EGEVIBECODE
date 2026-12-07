import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, PlusCircle, ArrowRight, ArrowLeft, User, Sparkles } from 'lucide-react';
import { ANIMAL_CHARACTERS, AnimalId } from '../shared/animals';
import { AccentColor, GameMode, RoomSettings } from '../shared/types';
import { ACCENT_TOKENS, GAME_MODES_META } from '../utils/theme';
import {
  DEFAULT_ROOM_SETTINGS,
  RoomSettingsEditor,
  getEffectiveTopicSelection,
} from './RoomSettingsEditor';
import { GAME_MODE_ICONS } from './EgeIcons';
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

export const CreateRoomModal: React.FC<Props> = ({
  initialSettings,
  skipModePicker = false,
  onClose,
  onCreate,
  connecting,
}) => {
  const [phase, setPhase] = useState<'pick_mode' | 'configure'>(
    skipModePicker ? 'configure' : 'pick_mode'
  );
  const [playerName, setPlayerName] = useState('Капитан');
  const [playerAnimal, setPlayerAnimal] = useState<AnimalId>('fox');
  const [settings, setSettings] = useState<RoomSettings>({
    ...DEFAULT_ROOM_SETTINGS,
    ...initialSettings,
  });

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

  const handleModeCardClick = (mode: GameMode) => {
    applyModeDefaults(mode);
    setPhase('configure');
  };

  const isQuizMode =
    settings.mode === 'speed_quiz' ||
    settings.mode === 'sync_blitz' ||
    settings.mode === 'open_duel' ||
    settings.mode === 'survival_knockout';
  const { enabledTasks } = getEffectiveTopicSelection(settings);
  const noTopicsSelected = isQuizMode && enabledTasks.length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noTopicsSelected) return;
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
      {/* Clean Crisp Rectangular Mode Grid Expansion (No Balls/Bubbles) */}
      {phase === 'pick_mode' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-6xl py-6 flex flex-col items-center"
        >
          <div className="w-full flex items-center justify-between mb-6 px-2">
            <div className="text-white">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Выберите режим игры
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Нажмите на карточку режима, чтобы настроить темы и параметры комнаты
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full items-stretch justify-items-center">
            {MODE_ORDER.map((modeKey, idx) => {
              const meta = GAME_MODES_META[modeKey];
              const token = ACCENT_TOKENS[meta.accent];

              return (
                <motion.button
                  key={modeKey}
                  type="button"
                  onClick={() => handleModeCardClick(modeKey)}
                  initial={{ opacity: 0, scale: 0.9, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: idx * 0.025,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="w-full h-full min-h-[195px] p-6 rounded-2xl bg-white border-2 shadow-xl flex flex-col items-start justify-start text-left cursor-pointer relative overflow-hidden transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-2xl active:scale-[0.98]"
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
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Expanded Rounded Rectangle with Unified Mode + Room Settings */}
      {phase === 'configure' && (
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('pick_mode')}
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
                onClick={() => setPhase('pick_mode')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Другой режим</span>
              </button>

              <button
                type="submit"
                disabled={connecting || noTopicsSelected}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold transition-all cursor-pointer"
              >
                <span>{connecting ? 'Создание...' : 'Создать комнату'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </motion.div>
  );
};
