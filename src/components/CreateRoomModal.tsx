import React, { useState } from 'react';
import { X, PlusCircle, ArrowRight, ArrowLeft, User, Sparkles } from 'lucide-react';
import { ANIMAL_CHARACTERS, AnimalId } from '../shared/animals';
import { AccentColor, GameMode, RoomSettings, isQuestMode } from '../shared/types';
import {
  ACCENT_TOKENS,
  COMPETITIVE_MODE_ORDER,
  GAME_MODES_META,
  QUEST_MODE_ORDER,
} from '../utils/theme';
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
  const [settings, setSettings] = useState<RoomSettings>(() => {
    const base = { ...DEFAULT_ROOM_SETTINGS, ...initialSettings };
    if (isQuestMode(base.mode) && initialSettings?.roundsCount === undefined) {
      base.correctPoints = 0;
      base.wrongPenalty = 0;
      base.timeoutPenalty = 0;
      base.roundsCount = 3;
      base.timePerRoundSec = 180;
      base.questLives = 3;
      base.hideLiveLeaderboard = true;
    } else if (base.mode === 'bomb_defusal' && initialSettings?.roundsCount === undefined) {
      base.correctPoints = 0;
      base.wrongPenalty = 0;
      base.timeoutPenalty = 0;
      base.roundsCount = 1;
      base.timePerRoundSec = 240;
      base.bombStrikes = 3;
      base.bombSectorsCount = 0;
      base.hideLiveLeaderboard = true;
    }
    return base;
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
    } else if (mode === 'bomb_defusal') {
      patch.correctPoints = 0;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = 0;
      patch.roundsCount = 1;
      patch.timePerRoundSec = 240;
      patch.bombStrikes = 3;
      patch.bombSectorsCount = 0;
      patch.hideLiveLeaderboard = true;
    } else if (isQuestMode(mode)) {
      patch.correctPoints = 0;
      patch.wrongPenalty = 0;
      patch.timeoutPenalty = 0;
      patch.roundsCount = 3;
      patch.timePerRoundSec = 180;
      patch.questLives = 3;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 overflow-y-auto animate-modal-backdrop">
      {/* Clean Crisp Rectangular Mode Grid Expansion (Separated Modes & Quests) */}
      {phase === 'pick_mode' && (
        <div className="relative w-full max-w-6xl py-6 flex flex-col items-stretch animate-modal-pop max-h-[94vh] overflow-y-auto px-1">
          <div className="w-full flex items-center justify-between mb-5 px-1">
            <div className="text-white">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Создать комнату
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Выберите соревновательный режим или командный point-and-click квест
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
              aria-label="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-300 mb-2.5 px-1">
                Игровые режимы ({COMPETITIVE_MODE_ORDER.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
                {COMPETITIVE_MODE_ORDER.map((modeKey) => {
                  const meta = GAME_MODES_META[modeKey];
                  const token = ACCENT_TOKENS[meta.accent];

                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => handleModeCardClick(modeKey)}
                      className={`w-full min-h-[168px] rounded-2xl border border-slate-300 border-b-2 shadow-lg flex flex-col items-start justify-start text-left cursor-pointer relative overflow-hidden transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] ${token.cardGradient}`}
                    >
                      <div className={`h-2 w-full ${token.bg}`} />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none select-none absolute -bottom-3 right-3 font-display text-7xl font-black opacity-[0.07] ${token.text}`}
                      >
                        {meta.mathGlyph}
                      </span>
                      <div className="p-4 sm:p-5 flex-1 flex flex-col relative z-10">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${token.bg} text-white shadow-sm shrink-0`}
                        >
                          {GAME_MODE_ICONS[modeKey]}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                          {meta.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {meta.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2.5 px-1">
                Интерактивные квесты · Escape Room ({QUEST_MODE_ORDER.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                {QUEST_MODE_ORDER.map((modeKey) => {
                  const meta = GAME_MODES_META[modeKey];
                  const token = ACCENT_TOKENS[meta.accent];

                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => handleModeCardClick(modeKey)}
                      className="w-full min-h-[168px] rounded-2xl border border-slate-700 bg-slate-900 hover:border-amber-400/80 shadow-lg flex flex-col items-start justify-start text-left cursor-pointer relative overflow-hidden transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
                    >
                      <div className={`h-2 w-full ${token.bg}`} />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute -bottom-3 right-3 font-display text-7xl font-black opacity-[0.07] text-amber-300"
                      >
                        {meta.mathGlyph}
                      </span>
                      <div className="p-4 sm:p-5 flex-1 flex flex-col relative z-10">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${token.bg} text-white shadow-sm shrink-0`}
                        >
                          {GAME_MODE_ICONS[modeKey]}
                        </div>
                        <h3 className="font-display text-base font-extrabold text-white">
                          {meta.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {meta.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Rounded Rectangle with Unified Mode + Room Settings */}
      {phase === 'configure' && (
        <div className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-modal-pop">
          {/* Dark Slate Header */}
          <div className="px-6 py-4 bg-slate-900 text-white border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('pick_mode')}
                className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 active:scale-95 text-slate-200 transition-all cursor-pointer mr-1"
                title="Вернуться к выбору режима"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <PlusCircle className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold">
                Настройки · {GAME_MODES_META[settings.mode].title}
              </h2>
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

          <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
            {/* Player Name & Animated Animal Character Selection */}
            <div className="surface-well rounded-2xl p-4 space-y-4">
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Другой режим</span>
              </button>

              <button
                type="submit"
                disabled={connecting || noTopicsSelected}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-[0_3px_0_0_#1D4ED8] transition-all cursor-pointer"
              >
                <span>{connecting ? 'Создание...' : 'Создать комнату'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
