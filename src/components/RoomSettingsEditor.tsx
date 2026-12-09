import React from 'react';
import {
  SlidersHorizontal,
  Clock,
  Hash,
  AlertTriangle,
  Sparkles,
  Palette,
  BookMarked,
  Heart,
  Check,
  Award,
  TimerOff,
  EyeOff,
  ChevronDown,
} from 'lucide-react';
import { EGE_QUESTIONS, EGE_TASK_CATEGORIES } from '../shared/egeData';
import { GameMode, RoomSettings, isCoopMode, isQuestMode } from '../shared/types';
import {
  ACCENT_TOKENS,
  COMPETITIVE_MODE_ORDER,
  GAME_MODES_META,
  QUEST_MODE_ORDER,
} from '../utils/theme';
import { EGE_TASK_ICONS, GAME_MODE_ICONS } from './EgeIcons';

interface Props {
  settings: RoomSettings;
  onChange: (next: RoomSettings) => void;
  disabled?: boolean;
  hideModeGrid?: boolean;
}

const ALL_TASKS_WITH_THEORY = EGE_TASK_CATEGORIES.map((c) => c.taskNumber);
const ALL_PRACTICE_TASKS = ALL_TASKS_WITH_THEORY.filter((n) => n !== 0);

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  mode: 'sync_blitz',
  topic: {
    taskNumber: 'all',
    subtopicId: 'all',
    enabledTasks: ALL_TASKS_WITH_THEORY,
    enabledSubtopics: {},
  },
  includeTheory: true,
  roundsCount: 8,
  timePerRoundSec: 60,
  totalTimeSec: 180,
  perQuestionTimerEnabled: false,
  correctPoints: 10,
  wrongPenalty: 0,
  timeoutPenalty: 0,
  hideLiveLeaderboard: true,
  shuffleOptions: true,
  earlyRevealOnAllAnswered: true,
  streakBonus: true,
  cooldownAfterWrongSec: 3,
  survivalLives: 3,
  drawCategory: 'all',
  drawAutoHints: true,
  drawLimitedPalette: false,
  wordCategory: 'all',
  wordMaxMistakes: 7,
  wordCompetitiveFirst: true,
  questLives: 3,
  bombStrikes: 3,
  bombSectorsCount: 0,
};

export function getEffectiveTopicSelection(settings: RoomSettings): {
  enabledTasks: number[];
  enabledSubtopics: Record<number, string[]>;
} {
  if (Array.isArray(settings.topic.enabledTasks)) {
    return {
      enabledTasks: settings.topic.enabledTasks,
      enabledSubtopics: settings.topic.enabledSubtopics ?? {},
    };
  }
  if (settings.topic.taskNumber === 'all') {
    return {
      enabledTasks: settings.includeTheory ? ALL_TASKS_WITH_THEORY : ALL_PRACTICE_TASKS,
      enabledSubtopics: {},
    };
  }
  const t = settings.topic.taskNumber;
  const subs =
    settings.topic.subtopicId && settings.topic.subtopicId !== 'all'
      ? { [t]: [settings.topic.subtopicId] }
      : {};
  return {
    enabledTasks: [t],
    enabledSubtopics: subs,
  };
}

export const RoomSettingsEditor: React.FC<Props> = React.memo(({
  settings,
  onChange,
  disabled = false,
  hideModeGrid = false,
}) => {
  const [focusedTaskNum, setFocusedTaskNum] = React.useState<number | null>(1);
  const [timeDraft, setTimeDraft] = React.useState<string>(String(settings.timePerRoundSec));
  const [totalTimeDraft, setTotalTimeDraft] = React.useState<string>(String(settings.totalTimeSec));

  React.useEffect(() => {
    setTimeDraft(String(settings.timePerRoundSec));
  }, [settings.timePerRoundSec]);

  React.useEffect(() => {
    setTotalTimeDraft(String(settings.totalTimeSec));
  }, [settings.totalTimeSec]);

  const isQuizMode =
    settings.mode === 'speed_quiz' ||
    settings.mode === 'sync_blitz' ||
    settings.mode === 'open_duel' ||
    settings.mode === 'survival_knockout';
  const questMode = isQuestMode(settings.mode);
  const isBombMode = settings.mode === 'bomb_defusal';
  const coopMode = isCoopMode(settings.mode);

  const { enabledTasks, enabledSubtopics } = getEffectiveTopicSelection(settings);
  const enabledTaskSet = new Set(enabledTasks);

  const update = (patch: Partial<RoomSettings>) => {
    onChange({ ...settings, ...patch });
  };

  const formatDurationHint = (sec: number) => {
    if (sec < 60) return `${sec} сек`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s > 0 ? `${m} мин ${s} с` : `${m} мин`;
  };

  const applyTopicSelection = (nextTasks: number[], nextSubs: Record<number, string[]>) => {
    const sorted = Array.from(new Set(nextTasks)).sort((a, b) => a - b);
    update({
      includeTheory: sorted.includes(0),
      topic: {
        taskNumber: sorted.length === 1 ? sorted[0] : 'all',
        subtopicId:
          sorted.length === 1 && nextSubs[sorted[0]]?.length === 1
            ? nextSubs[sorted[0]][0]
            : 'all',
        enabledTasks: sorted,
        enabledSubtopics: nextSubs,
      },
    });
  };

  const toggleTask = (taskNumber: number) => {
    if (disabled) return;
    if (enabledTaskSet.has(taskNumber)) {
      const next = enabledTasks.filter((n) => n !== taskNumber);
      applyTopicSelection(next, enabledSubtopics);
    } else {
      const next = [...enabledTasks, taskNumber];
      const nextSubs = { ...enabledSubtopics };
      // If re-enabling a task that had 0 subtopics selected, restore all subtopics
      if (Array.isArray(nextSubs[taskNumber]) && nextSubs[taskNumber].length === 0) {
        delete nextSubs[taskNumber];
      }
      applyTopicSelection(next, nextSubs);
      const cat = EGE_TASK_CATEGORIES.find((c) => c.taskNumber === taskNumber);
      if (cat && cat.subtopics.filter((s) => s.id !== 'all').length > 1) {
        setFocusedTaskNum(taskNumber);
      }
    }
  };

  const toggleSubtopic = (taskNumber: number, subId: string) => {
    if (disabled) return;
    const cat = EGE_TASK_CATEGORIES.find((c) => c.taskNumber === taskNumber);
    if (!cat) return;
    const leafIds = cat.subtopics.filter((s) => s.id !== 'all').map((s) => s.id);
    const currentList = enabledTaskSet.has(taskNumber)
      ? enabledSubtopics[taskNumber] ?? leafIds
      : [];
    const currentSet = new Set(currentList.includes('all') ? leafIds : currentList);

    if (currentSet.has(subId)) {
      currentSet.delete(subId);
    } else {
      currentSet.add(subId);
    }

    const nextSubs = { ...enabledSubtopics };
    const updatedArr = leafIds.filter((id) => currentSet.has(id));

    if (updatedArr.length === 0) {
      delete nextSubs[taskNumber];
      applyTopicSelection(
        enabledTasks.filter((n) => n !== taskNumber),
        nextSubs
      );
    } else {
      if (updatedArr.length === leafIds.length) {
        delete nextSubs[taskNumber];
      } else {
        nextSubs[taskNumber] = updatedArr;
      }
      const nextTasks = enabledTaskSet.has(taskNumber)
        ? enabledTasks
        : [...enabledTasks, taskNumber];
      applyTopicSelection(nextTasks, nextSubs);
    }
  };

  const matchingQuestionCount = React.useMemo(() => {
    const taskSet = new Set(enabledTasks);
    return EGE_QUESTIONS.filter((q) => {
      if (!taskSet.has(q.taskNumber)) return false;
      const allowed = enabledSubtopics[q.taskNumber];
      if (Array.isArray(allowed)) {
        return allowed.includes('all') || allowed.includes(q.subtopicId);
      }
      return true;
    }).length;
  }, [enabledTasks, enabledSubtopics]);

  const focusedTaskMeta =
    focusedTaskNum !== null
      ? EGE_TASK_CATEGORIES.find((c) => c.taskNumber === focusedTaskNum) ?? null
      : null;

  const handleModeSelect = (mode: GameMode) => {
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
      patch.correctPoints = 10;
      patch.wrongPenalty = -3;
      patch.timeoutPenalty = -5;
      patch.roundsCount = 3;
      patch.timePerRoundSec = 120;
      patch.bombStrikes = 3;
      patch.hideLiveLeaderboard = false;
    } else if (isQuestMode(mode)) {
      patch.correctPoints = 15;
      patch.wrongPenalty = -5;
      patch.timeoutPenalty = -5;
      patch.roundsCount = 3;
      patch.timePerRoundSec = 180;
      patch.questLives = 3;
      patch.hideLiveLeaderboard = false;
      patch.earlyRevealOnAllAnswered = true;
    }
    update(patch);
  };

  const activeMeta = GAME_MODES_META[settings.mode];
  const activeToken = ACCENT_TOKENS[activeMeta.accent];

  return (
    <div className="space-y-5">
      {/* Mode Selection Grid (Separated into Competitive Modes & Escape Quests) */}
      {!hideModeGrid && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Игровые режимы
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {COMPETITIVE_MODE_ORDER.map((modeKey) => {
                const meta = GAME_MODES_META[modeKey];
                const token = ACCENT_TOKENS[meta.accent];
                const active = settings.mode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleModeSelect(modeKey)}
                    className={`text-left p-2.5 rounded-xl border transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                      active
                        ? `${token.bgSoft} ${token.border} ring-1 ring-inset ring-current ${token.text}`
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                    } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center gap-2.5 font-semibold text-xs sm:text-sm">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? `${token.bg} text-white` : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {GAME_MODE_ICONS[modeKey]}
                      </span>
                      <span className="truncate">{meta.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Интерактивные квесты (Escape Room)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUEST_MODE_ORDER.map((modeKey) => {
                const meta = GAME_MODES_META[modeKey];
                const token = ACCENT_TOKENS[meta.accent];
                const active = settings.mode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleModeSelect(modeKey)}
                    className={`text-left p-2.5 rounded-xl border transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-amber-400 text-amber-200 ring-1 ring-amber-400/50'
                        : 'bg-slate-950/95 border-slate-800 hover:border-slate-600 text-slate-100'
                    } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center gap-2.5 font-semibold text-xs sm:text-sm">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? `${token.bg} text-white` : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        {GAME_MODE_ICONS[modeKey]}
                      </span>
                      <span className="truncate">{meta.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mode Description Banner (Dark Arena Card) */}
      <div className="bg-arena-dark rounded-2xl border border-slate-800 text-white shadow-md overflow-hidden">
        <div className={`h-1.5 w-full ${activeToken.bg}`} />
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeToken.bg} text-white shadow-sm`}
              >
                {GAME_MODE_ICONS[settings.mode]}
              </div>
              <div>
                <div className="text-sm font-extrabold text-white">{activeMeta.title}</div>
                <div className="text-xs text-blue-300">{activeMeta.subtitle}</div>
              </div>
            </div>
            <span className="font-mono text-2xl font-black text-slate-500/60 select-none">
              {activeMeta.mathGlyph}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{activeMeta.description}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
            {activeMeta.rulesSummary.map((rule, i) => (
              <div
                key={i}
                className="flex items-start gap-1.5 text-[11px] text-slate-200 bg-slate-950/65 rounded-xl px-2.5 py-2 border border-slate-800"
              >
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                <span>{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Free Multi-Select EGE Task & Subtopic Toggles */}
      {isQuizMode && (
        <div className="surface-well rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <span>Темы и задания ЕГЭ</span>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
              Включено: {enabledTasks.length} из {EGE_TASK_CATEGORIES.length} · {matchingQuestionCount} задач
            </span>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => applyTopicSelection(ALL_TASKS_WITH_THEORY, {})}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                enabledTasks.length === ALL_TASKS_WITH_THEORY.length &&
                Object.keys(enabledSubtopics).length === 0
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Включить все</span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => applyTopicSelection(ALL_PRACTICE_TASKS, {})}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                enabledTasks.length === ALL_PRACTICE_TASKS.length &&
                !enabledTaskSet.has(0) &&
                Object.keys(enabledSubtopics).length === 0
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Только №1–№12
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => applyTopicSelection([], {})}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
            >
              Выключить все
            </button>
          </div>

          {/* Toggleable Task Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {EGE_TASK_CATEGORIES.map((cat) => {
              const isOn = enabledTaskSet.has(cat.taskNumber);
              const token = ACCENT_TOKENS[cat.accent];
              const leafSubs = cat.subtopics.filter((s) => s.id !== 'all');
              const hasMultiSubs = leafSubs.length > 1;
              const activeSubCount = !isOn
                ? 0
                : enabledSubtopics[cat.taskNumber]
                  ? enabledSubtopics[cat.taskNumber].length
                  : leafSubs.length;
              const isFocused = focusedTaskNum === cat.taskNumber;

              return (
                <div
                  key={cat.taskNumber}
                  className={`rounded-xl border transition-all duration-150 flex items-center justify-between gap-2 p-2.5 ${
                    isOn
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleTask(cat.taskNumber)}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                        isOn
                          ? 'bg-blue-500 border-blue-400 text-white'
                          : 'bg-slate-100 border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>

                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isOn ? 'bg-white/15 text-white' : `${token.bgSoft} ${token.text}`
                      }`}
                    >
                      {EGE_TASK_ICONS[cat.taskNumber]}
                    </span>

                    <div className="min-w-0">
                      <div
                        className={`font-mono text-[10px] font-bold ${
                          isOn ? 'text-blue-300' : 'text-slate-500'
                        }`}
                      >
                        {cat.taskNumber === 0 ? 'Теория' : `№${cat.taskNumber}`}
                      </div>
                      <div className="text-[11px] font-semibold truncate">{cat.title}</div>
                    </div>
                  </button>

                  {hasMultiSubs && (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        setFocusedTaskNum(isFocused ? null : cat.taskNumber)
                      }
                      title="Выбрать подтемы"
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                        isFocused
                          ? 'bg-blue-600 text-white'
                          : isOn
                            ? 'bg-white/15 hover:bg-white/25 text-slate-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <span>
                        {activeSubCount}/{leafSubs.length}
                      </span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          isFocused ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {enabledTasks.length === 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Включите хотя бы одно задание или подтему для игры.</span>
            </div>
          )}

          {/* Subtopic Multi-Toggle Drawer for Focused Task */}
          {focusedTaskMeta &&
            focusedTaskMeta.subtopics.filter((s) => s.id !== 'all').length > 1 && (
              <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    {EGE_TASK_ICONS[focusedTaskMeta.taskNumber]}
                    <span>
                      Подтемы ({focusedTaskMeta.taskNumber === 0 ? 'Теория' : `№${focusedTaskMeta.taskNumber}`}{' '}
                      {focusedTaskMeta.title}):
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const nextSubs = { ...enabledSubtopics };
                      delete nextSubs[focusedTaskMeta.taskNumber];
                      const nextTasks = enabledTaskSet.has(focusedTaskMeta.taskNumber)
                        ? enabledTasks
                        : [...enabledTasks, focusedTaskMeta.taskNumber];
                      applyTopicSelection(nextTasks, nextSubs);
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Включить все подтемы
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {focusedTaskMeta.subtopics
                    .filter((s) => s.id !== 'all')
                    .map((sub) => {
                      const taskIsOn = enabledTaskSet.has(focusedTaskMeta.taskNumber);
                      const customList = enabledSubtopics[focusedTaskMeta.taskNumber];
                      const subIsOn =
                        taskIsOn &&
                        (!Array.isArray(customList) ||
                          customList.includes('all') ||
                          customList.includes(sub.id));

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleSubtopic(focusedTaskMeta.taskNumber, sub.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            subIsOn
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border ${
                              subIsOn
                                ? 'bg-blue-500 border-blue-400 text-white'
                                : 'bg-slate-100 border-slate-300 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                          <span>{sub.title}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
        </div>
      )}

      {/* Flexible Scoring & Timing Panel (No scoring controls in co-op modes!) */}
      <div className="surface-well rounded-2xl p-4 space-y-4">
        <div className="text-xs font-bold text-slate-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>
              {coopMode
                ? 'Параметры миссии и времени (командный режим без очков)'
                : 'Гибкая настройка баллов и времени'}
            </span>
          </div>
          {coopMode && (
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              КОМАНДНАЯ ИГРА
            </span>
          )}
        </div>

        {!coopMode && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Points for correct answer */}
          <div className="bg-gradient-to-b from-emerald-50/60 to-white rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 p-3 space-y-2 shadow-xs">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Award className="w-3.5 h-3.5" />
              <span>За верный ответ</span>
            </label>
            <div className="flex flex-wrap gap-1">
              {[1, 5, 10, 20].map((pts) => (
                <button
                  key={pts}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ correctPoints: pts })}
                  className={`px-2 py-1 rounded-md text-xs font-mono font-bold border cursor-pointer ${
                    settings.correctPoints === pts
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  +{pts}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">Своё:</span>
              <input
                type="number"
                min={1}
                max={100}
                disabled={disabled}
                value={settings.correctPoints}
                onChange={(e) =>
                  update({
                    correctPoints: Math.min(100, Math.max(1, Number(e.target.value) || 1)),
                  })
                }
                className="w-16 px-2 py-1 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Penalty for wrong answer */}
          <div className="bg-gradient-to-b from-red-50/60 to-white rounded-xl border border-slate-200 border-t-2 border-t-red-500 p-3 space-y-2 shadow-xs">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>За ошибку</span>
            </label>
            <div className="flex flex-wrap gap-1">
              {[0, -1, -2, -5].map((pen) => (
                <button
                  key={pen}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ wrongPenalty: pen })}
                  className={`px-2 py-1 rounded-md text-xs font-mono font-bold border cursor-pointer ${
                    settings.wrongPenalty === pen
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {pen === 0 ? '0' : pen}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">Снять:</span>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                disabled={disabled}
                value={Math.abs(settings.wrongPenalty)}
                onChange={(e) => {
                  const v = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                  update({ wrongPenalty: v === 0 ? 0 : -v });
                }}
                className="w-16 px-2 py-1 rounded-md border border-slate-300 bg-white font-mono text-xs font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Penalty for timeout (not answering in time) */}
          <div className="bg-gradient-to-b from-amber-50/60 to-white rounded-xl border border-slate-200 border-t-2 border-t-orange-500 p-3 space-y-2 shadow-xs">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-orange-600">
              <TimerOff className="w-3.5 h-3.5" />
              <span>Если не успел</span>
            </label>
            <div className="flex flex-wrap gap-1">
              {[0, -1, -2, -5].map((tPen) => (
                <button
                  key={tPen}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ timeoutPenalty: tPen })}
                  className={`px-2 py-1 rounded-md text-xs font-mono font-bold border cursor-pointer ${
                    settings.timeoutPenalty === tPen
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {tPen === 0 ? 'Нет' : tPen}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">Штраф:</span>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                disabled={disabled}
                value={Math.abs(settings.timeoutPenalty)}
                onChange={(e) => {
                  const v = Math.min(50, Math.max(0, Number(e.target.value) || 0));
                  update({ timeoutPenalty: v === 0 ? 0 : -v });
                }}
                className="w-16 px-2 py-1 rounded-md border border-slate-300 font-mono text-xs font-bold text-slate-900"
              />
            </div>
          </div>
        </div>
        )}

        {/* Flexible Time Control */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {/* Rounds count */}
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Hash className="w-3.5 h-3.5 text-slate-500" />
                <span>
                  {questMode
                    ? 'Комнат в квесте'
                    : isBombMode
                      ? 'Бомб в матче'
                      : settings.mode === 'speed_quiz'
                        ? 'Заданий'
                        : 'Раундов'}
                </span>
              </label>
              <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                {questMode
                  ? Math.min(3, Math.max(1, settings.roundsCount))
                  : isBombMode
                    ? Math.min(5, Math.max(1, settings.roundsCount))
                    : settings.roundsCount}
              </span>
            </div>
            <input
              type="range"
              min={questMode || isBombMode ? 1 : 3}
              max={questMode ? 3 : isBombMode ? 5 : 20}
              disabled={disabled}
              value={
                questMode
                  ? Math.min(3, Math.max(1, settings.roundsCount))
                  : isBombMode
                    ? Math.min(5, Math.max(1, settings.roundsCount))
                    : settings.roundsCount
              }
              onChange={(e) => update({ roundsCount: Number(e.target.value) })}
              className="w-full accent-slate-900 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>{questMode || isBombMode ? '1' : '3'}</span>
              <span>{questMode ? '2' : isBombMode ? '3' : '10'}</span>
              <span>{questMode ? '3' : isBombMode ? '5' : '20'}</span>
            </div>
          </div>

          {/* Per-question / Per-round seconds — accepts ANY custom positive number */}
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {questMode
                    ? 'Время на комнату (сек)'
                    : isBombMode
                      ? 'Таймер бомбы (сек)'
                      : 'На 1 вопрос (сек)'}
                </span>
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-slate-500">
                  {formatDurationHint(settings.timePerRoundSec)}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={disabled}
                  value={timeDraft}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setTimeDraft(digits);
                    const parsed = Number(digits);
                    if (digits && Number.isFinite(parsed) && parsed >= 5 && parsed <= 3600) {
                      update({ timePerRoundSec: parsed });
                    }
                  }}
                  onBlur={() => {
                    const parsed = Number(timeDraft);
                    const safe = Number.isFinite(parsed)
                      ? Math.min(3600, Math.max(5, Math.round(parsed)))
                      : settings.timePerRoundSec;
                    setTimeDraft(String(safe));
                    if (safe !== settings.timePerRoundSec) {
                      update({ timePerRoundSec: safe });
                    }
                  }}
                  placeholder="Любое число"
                  className="w-20 px-2 py-1 rounded-md border border-slate-300 font-mono text-xs font-bold text-slate-900 text-right focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {(isBombMode || questMode
                ? [90, 120, 180, 240, 300, 420, 600]
                : [15, 30, 45, 60, 90, 120, 180]
              ).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ timePerRoundSec: s })}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold border cursor-pointer ${
                    settings.timePerRoundSec === s
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {s}с
                </button>
              ))}
            </div>
            <div className="text-[10px] text-slate-500">
              Можно ввести любое число от 5 до 3600 секунд.
            </div>
          </div>
        </div>

        {/* Speed Quiz timer style toggle + Total Time */}
        {settings.mode === 'speed_quiz' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  Таймер на каждый вопрос
                </div>
                <div className="text-[11px] text-slate-500">
                  Автопереключение вопроса по истечении {settings.timePerRoundSec}с
                </div>
              </div>
              <input
                type="checkbox"
                disabled={disabled}
                checked={settings.perQuestionTimerEnabled}
                onChange={(e) => update({ perQuestionTimerEnabled: e.target.checked })}
                className="w-4 h-4 accent-blue-600 cursor-pointer"
              />
            </div>

            {!settings.perQuestionTimerEnabled && (
              <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">Общее время (сек):</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-slate-500">
                    {formatDurationHint(settings.totalTimeSec)}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={disabled}
                    value={totalTimeDraft}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setTotalTimeDraft(digits);
                      const parsed = Number(digits);
                      if (digits && Number.isFinite(parsed) && parsed >= 10 && parsed <= 7200) {
                        update({ totalTimeSec: parsed });
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(totalTimeDraft);
                      const safe = Number.isFinite(parsed)
                        ? Math.min(7200, Math.max(10, Math.round(parsed)))
                        : settings.totalTimeSec;
                      setTotalTimeDraft(String(safe));
                      if (safe !== settings.totalTimeSec) {
                        update({ totalTimeSec: safe });
                      }
                    }}
                    className="w-20 px-2 py-1 rounded-md border border-slate-300 font-mono text-xs font-bold text-slate-900 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mode-Specific Extra Options + Hide Leaderboard Toggle */}
      <div className="surface-well rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {!coopMode && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
            <div className="flex items-center gap-2.5">
              <EyeOff className="w-4 h-4 text-slate-600 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  Скрывать таблицу лидеров в игре
                </div>
                <div className="text-[11px] text-slate-500">
                  Показывать только персонажей-животных до финала
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              disabled={disabled}
              checked={settings.hideLiveLeaderboard}
              onChange={(e) => update({ hideLiveLeaderboard: e.target.checked })}
              className="w-4 h-4 accent-slate-900 cursor-pointer"
            />
          </div>
        )}

        {(settings.mode === 'sync_blitz' ||
          settings.mode === 'survival_knockout' ||
          settings.mode === 'true_false_blitz') && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
            <span className="text-xs font-medium text-slate-700">
              Открывать ответ сразу, как все выбрали
            </span>
            <input
              type="checkbox"
              disabled={disabled}
              checked={settings.earlyRevealOnAllAnswered}
              onChange={(e) => update({ earlyRevealOnAllAnswered: e.target.checked })}
              className="w-4 h-4 accent-violet-600 cursor-pointer"
            />
          </div>
        )}

        {(settings.mode === 'speed_quiz' ||
          settings.mode === 'sync_blitz' ||
          settings.mode === 'true_false_blitz') && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
            <span className="text-xs font-medium text-slate-700">
              Бонус за серию верных (+2 б.)
            </span>
            <input
              type="checkbox"
              disabled={disabled}
              checked={settings.streakBonus}
              onChange={(e) => update({ streakBonus: e.target.checked })}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
          </div>
        )}

        {questMode && (
          <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Heart className="w-3.5 h-3.5 text-red-600" />
              <span>Жизни отряда (квест):</span>
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((lives) => (
                <button
                  key={lives}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ questLives: lives })}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                    settings.questLives === lives
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {lives}
                </button>
              ))}
            </div>
          </div>
        )}

        {isBombMode && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>Запас до взрыва (ошибок):</span>
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((strikes) => (
                  <button
                    key={strikes}
                    type="button"
                    disabled={disabled}
                    onClick={() => update({ bombStrikes: strikes })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                      settings.bombStrikes === strikes
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {strikes}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 bg-white rounded-xl border border-slate-200 px-3.5 py-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Hash className="w-3.5 h-3.5 text-amber-600" />
                  <span>Количество отсеков (секторов) в бомбе:</span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {settings.bombSectorsCount === 0
                    ? 'Случайно (5–8)'
                    : `${settings.bombSectorsCount} отсеков`}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ bombSectorsCount: 0 })}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
                    settings.bombSectorsCount === 0
                      ? 'bg-slate-900 text-amber-300 border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Случайно (5–8)
                </button>
                {[3, 4, 5, 6, 7, 8, 9, 10].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    disabled={disabled}
                    onClick={() => update({ bombSectorsCount: cnt })}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border cursor-pointer ${
                      settings.bombSectorsCount === cnt
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {settings.mode === 'survival_knockout' && (
          <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Heart className="w-3.5 h-3.5 text-red-600" />
              <span>Запас жизней (сердец):</span>
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((lives) => (
                <button
                  key={lives}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ survivalLives: lives })}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                    settings.survivalLives === lives
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {lives}
                </button>
              ))}
            </div>
          </div>
        )}

        {settings.mode === 'open_duel' && (
          <div className="bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Пауза после ошибки (сек):
            </span>
            <div className="flex gap-1">
              {[0, 3, 5].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={disabled}
                  onClick={() => update({ cooldownAfterWrongSec: sec })}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                    settings.cooldownAfterWrongSec === sec
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {sec === 0 ? 'Нет' : `${sec}с`}
                </button>
              ))}
            </div>
          </div>
        )}

        {(settings.mode === 'draw_guess' || settings.mode === 'draw_custom') && (
          <>
            {settings.mode === 'draw_guess' && (
              <>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                    <Palette className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Категория рисунков</span>
                  </label>
                  <select
                    disabled={disabled}
                    value={settings.drawCategory}
                    onChange={(e) =>
                      update({ drawCategory: e.target.value as RoomSettings['drawCategory'] })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800"
                  >
                    <option value="all">Все термины ЕГЭ</option>
                    <option value="geometry">Геометрия и фигуры</option>
                    <option value="algebra">Алгебра и графики</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
                  <span className="text-xs font-medium text-slate-700">
                    Автоподсказка букв по таймеру
                  </span>
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={settings.drawAutoHints}
                    onChange={(e) => update({ drawAutoHints: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
              <span className="text-xs font-medium text-slate-700">
                Строгая палитра (3 цвета)
              </span>
              <input
                type="checkbox"
                disabled={disabled}
                checked={settings.drawLimitedPalette}
                onChange={(e) => update({ drawLimitedPalette: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 cursor-pointer"
              />
            </div>

            {settings.mode === 'draw_custom' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-900">
                В этом режиме буквы загаданного художником слова всегда открываются автоматически по таймеру.
              </div>
            )}
          </>
        )}

        {settings.mode === 'word_guess' && (
          <>
            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <BookMarked className="w-3.5 h-3.5 text-slate-700" />
                <span>Тематика терминов</span>
              </label>
              <select
                disabled={disabled}
                value={settings.wordCategory}
                onChange={(e) =>
                  update({ wordCategory: e.target.value as RoomSettings['wordCategory'] })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800"
              >
                <option value="all">Все термины ЕГЭ</option>
                <option value="planimetry">Планиметрия</option>
                <option value="stereometry">Стереометрия и векторы</option>
                <option value="algebra">Алгебра и матанализ</option>
              </select>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Heart className="w-3.5 h-3.5 text-red-600" />
                <span>Ошибок на слово:</span>
              </span>
              <div className="flex gap-1">
                {[5, 7, 10].map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={disabled}
                    onClick={() => update({ wordMaxMistakes: m })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                      settings.wordMaxMistakes === m
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white">
              <span className="text-xs font-semibold text-slate-800">
                Кто первый угадает слово целиком — завершает раунд
              </span>
              <input
                type="checkbox"
                disabled={disabled}
                checked={settings.wordCompetitiveFirst}
                onChange={(e) => update({ wordCompetitiveFirst: e.target.checked })}
                className="w-4 h-4 accent-slate-800 cursor-pointer"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
});
