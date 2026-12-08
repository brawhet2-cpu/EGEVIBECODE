import React, { useState } from 'react';
import {
  PlusCircle,
  LogIn,
  ArrowUpRight,
  KeyRound,
  Trophy,
  SlidersHorizontal,
  Compass,
  BookOpen,
  Gamepad2,
  Timer,
} from 'lucide-react';
import { EGE_QUESTIONS, EGE_TASK_CATEGORIES } from '../shared/egeData';
import { GameMode, RoomSettings } from '../shared/types';
import {
  ACCENT_TOKENS,
  COMPETITIVE_MODE_ORDER,
  GAME_MODES_META,
  QUEST_MODE_ORDER,
} from '../utils/theme';
import { EGE_TASK_ICONS, GAME_MODE_ICONS } from './EgeIcons';

interface Props {
  onOpenCreate: (preset?: Partial<RoomSettings>, skipModePicker?: boolean) => void;
  onOpenJoin: () => void;
}

export const HomeView: React.FC<Props> = ({ onOpenCreate, onOpenJoin }) => {
  const [selectedTaskNum, setSelectedTaskNum] = useState<number>(1);
  const activeTask =
    EGE_TASK_CATEGORIES.find((t) => t.taskNumber === selectedTaskNum) ||
    EGE_TASK_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-math-grid flex flex-col">
      {/* 3-Zone Dark Arena Top Bar */}
      <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Compass className="w-4 h-4" />
            </span>
            <span>МатАрена ЕГЭ</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#modes"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Режимы
            </a>
            <a
              href="#quests"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Квесты
            </a>
            <a
              href="#curriculum"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Задания №1–№12
            </a>
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Возможности
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenCreate()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:translate-y-[1px] text-white text-xs font-bold transition-all cursor-pointer shadow-[0_2px_0_0_#1D4ED8] whitespace-nowrap shrink-0"
            >
              Создать комнату
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Dark Blueprint Arena Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-8">
          <div className="bg-arena-dark rounded-3xl border border-slate-700/80 text-white shadow-xl overflow-hidden relative animate-card-enter">
            {/* Top Drafting Ruler Strip */}
            <div className="h-7 bg-slate-950/75 border-b border-slate-800 px-6 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>ПРОФИЛЬНЫЙ ЕГЭ · БАЗА ФИПИ №0–№12</span>
              <span className="hidden sm:inline">y = ax² + bx + c · sin²α + cos²α = 1 · Δ = b² − 4ac</span>
            </div>

            <div className="p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 text-left">
                <div className="text-xs font-semibold tracking-wide text-blue-300 mb-3">
                  Соревновательная арена по профильной математике
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-[1.1] text-balance">
                  Готовьтесь к профильному ЕГЭ в игре с другими учениками
                </h1>

                <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                  Выбирайте любые задания №1–№12 и теорию, запускайте комнаты по коду доступа и соревнуйтесь с одноклассниками в 9 игровых режимах или 4 командных point-and-click квестах (Escape Room).
                </p>

                {/* Two Tactile Primary CTAs */}
                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 max-w-lg">
                  <button
                    type="button"
                    onClick={() => onOpenCreate()}
                    className="sm:flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 active:translate-y-[1px] text-white text-sm sm:text-base font-bold transition-all cursor-pointer shadow-[0_3px_0_0_#1D4ED8] whitespace-nowrap"
                  >
                    <PlusCircle className="w-5 h-5" />
                    <span>Создать комнату</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenJoin()}
                    className="sm:flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-[1px] text-slate-950 text-sm sm:text-base font-extrabold transition-all cursor-pointer shadow-[0_3px_0_0_#B45309] whitespace-nowrap"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Войти в комнату</span>
                  </button>
                </div>

                {/* Quiet Feature Strip */}
                <div
                  id="features"
                  className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-3 gap-4 max-w-lg"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700 text-blue-300 flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-slate-200">Код доступа</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700 text-emerald-300 flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-slate-200">Темы и таймер</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/90 border border-slate-700 text-amber-300 flex items-center justify-center shrink-0">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-slate-200">Пьедестал</span>
                  </div>
                </div>
              </div>

              {/* Bespoke Geometric Drafting Illustration */}
              <div className="lg:col-span-5 hidden sm:block">
                <div className="rounded-2xl bg-slate-950/85 border border-slate-700/80 p-4 shadow-inner space-y-2.5">
                  <svg
                    viewBox="0 0 360 235"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Координатная плоскость с параболой и геометрической фигурой"
                  >
                    <defs>
                      <pattern
                        id="hero-mini-grid"
                        width="24"
                        height="24"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 24 0 L 0 0 0 24"
                          fill="none"
                          stroke="rgba(148,163,184,0.14)"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>

                    <rect x="0" y="0" width="360" height="235" rx="12" fill="url(#hero-mini-grid)" />

                    {/* Axes */}
                    <line x1="24" y1="152" x2="338" y2="152" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="150" y1="18" x2="150" y2="220" stroke="#64748B" strokeWidth="1.5" />
                    <polygon points="340,152 331,148 331,156" fill="#94A3B8" />
                    <polygon points="150,16 146,25 154,25" fill="#94A3B8" />

                    {/* Axis Ticks */}
                    {[78, 102, 126, 174, 198, 222, 246, 270, 294].map((x) => (
                      <line key={x} x1={x} y1="149" x2={x} y2="155" stroke="#475569" strokeWidth="1" />
                    ))}

                    {/* Inscribed Circle & Right Triangle (Geometry) */}
                    <circle
                      cx="264"
                      cy="90"
                      r="46"
                      fill="rgba(16,185,129,0.10)"
                      stroke="#10B981"
                      strokeWidth="1.75"
                      strokeDasharray="4 4"
                    />
                    <polygon
                      points="264,44 224,113 304,113"
                      fill="rgba(245,158,11,0.12)"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {/* Altitude + Right Angle Marker */}
                    <line
                      x1="264"
                      y1="44"
                      x2="264"
                      y2="113"
                      stroke="#FBBF24"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                    <rect x="264" y="106" width="7" height="7" fill="none" stroke="#FBBF24" strokeWidth="1.2" />

                    {/* Parabola y = f(x) */}
                    <path
                      d="M 46 38 Q 128 250 210 38"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    {/* Tangent Line */}
                    <line
                      x1="60"
                      y1="202"
                      x2="206"
                      y2="88"
                      stroke="#A78BFA"
                      strokeWidth="1.75"
                      strokeDasharray="5 4"
                    />

                    {/* Key Points */}
                    <circle cx="150" cy="152" r="3.5" fill="#94A3B8" />
                    <circle cx="128" cy="144" r="4.5" fill="#3B82F6" stroke="#0F172A" strokeWidth="1.5" />
                    <circle cx="168" cy="117" r="4.5" fill="#A78BFA" stroke="#0F172A" strokeWidth="1.5" />
                    <circle cx="264" cy="90" r="3.5" fill="#10B981" />

                    {/* Crisp Math Labels */}
                    <text x="326" y="168" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                      x
                    </text>
                    <text x="158" y="30" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                      y
                    </text>
                    <text x="138" y="166" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                      O
                    </text>
                    <text x="52" y="34" fill="#60A5FA" fontSize="11.5" fontWeight="700" fontFamily="monospace">
                      y = ax² + bx + c
                    </text>
                    <text x="50" y="216" fill="#C4B5FD" fontSize="10.5" fontWeight="600" fontFamily="monospace">
                      k = f'(x₀)
                    </text>
                    <text x="242" y="132" fill="#FBBF24" fontSize="11" fontWeight="600" fontFamily="monospace">
                      S = ½ah
                    </text>
                  </svg>

                  <div className="flex items-center justify-between px-2 pt-1 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
                    <span>Алгебра · Производная</span>
                    <span>Планиметрия · R, r</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Arena Highlights Bar */}
            <div className="bg-slate-950/90 border-t border-slate-800 px-7 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-200">
                <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="font-semibold tabular-nums">{EGE_QUESTIONS.length}+ задач ФИПИ</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Gamepad2 className="w-4 h-4 text-violet-400 shrink-0" />
                <span className="font-semibold">9 режимов и 4 квеста</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Timer className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-semibold">5 сек старт-отсчёт</span>
              </div>
              <div className="flex items-center gap-2 text-slate-200">
                <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold">Живой пьедестал</span>
              </div>
            </div>
          </div>
        </section>

        {/* Competitive & Co-op Game Modes */}
        <section id="modes" className="max-w-6xl mx-auto px-4 sm:px-6 pb-9">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                Игровые режимы
              </h2>
              <p className="text-xs text-slate-700 mt-0.5">
                Блиц-дуэли, выживание, рисование, слова и сапёрское обезвреживание бомбы
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {COMPETITIVE_MODE_ORDER.map((modeKey: GameMode) => {
              const meta = GAME_MODES_META[modeKey];
              const token = ACCENT_TOKENS[meta.accent];
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => onOpenCreate({ mode: modeKey }, true)}
                  className={`group relative text-left rounded-2xl border border-slate-300/90 border-b-2 hover:border-slate-400 shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 overflow-hidden transition-all duration-150 cursor-pointer flex flex-col justify-between ${token.cardGradient}`}
                >
                  <div className={`h-2 w-full ${token.bg}`} />

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none select-none absolute -bottom-3 right-3 font-display text-7xl font-black opacity-[0.07] ${token.text}`}
                  >
                    {meta.mathGlyph}
                  </span>

                  <div className="p-5 flex-1 flex flex-col justify-between relative z-10">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center ${token.bg} text-white shadow-sm`}
                        >
                          {GAME_MODE_ICONS[modeKey]}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900">{meta.title}</h3>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                        {meta.shortTitle}
                      </p>
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-bold">
                      <span className={token.text}>Создать матч</span>
                      <span className="font-mono text-slate-400">{meta.mathGlyph}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Separated Interactive Escape Room Quests */}
        <section id="quests" className="max-w-6xl mx-auto px-4 sm:px-6 pb-11">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xl">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Point-and-Click · Escape Room
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                  Интерактивные квесты
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Исследуйте 2D-комнаты, решайте логические механизмы и сбивайте аварийную тревогу на время
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-slate-400">
                4 локации · до 3 комнат в каждой
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {QUEST_MODE_ORDER.map((modeKey: GameMode) => {
                const meta = GAME_MODES_META[modeKey];
                const token = ACCENT_TOKENS[meta.accent];
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => onOpenCreate({ mode: modeKey }, true)}
                    className="group relative text-left rounded-2xl border border-slate-700 bg-slate-950/90 hover:border-amber-400/70 hover:bg-slate-950 shadow-md hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 overflow-hidden transition-all duration-150 cursor-pointer flex flex-col justify-between"
                  >
                    <div className={`h-2 w-full ${token.bg}`} />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -bottom-3 right-3 font-display text-7xl font-black opacity-[0.07] text-amber-300"
                    >
                      {meta.mathGlyph}
                    </span>

                    <div className="p-5 flex-1 flex flex-col justify-between relative z-10">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center ${token.bg} text-white shadow-sm`}
                          >
                            {GAME_MODE_ICONS[modeKey]}
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-300 transition-colors" />
                        </div>
                        <h3 className="text-sm font-extrabold text-white">{meta.title}</h3>
                        <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                          {meta.shortTitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold">
                        <span className="text-amber-300">Запустить квест</span>
                        <span className="font-mono text-slate-500">{meta.mathGlyph}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Visual EGE Task & Subtopic Matrix */}
        <section id="curriculum" className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold">
                  Теория и задания ЕГЭ (№1–№12)
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Нажмите на номер задания и запустите тренировку по нужной подтеме
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenCreate(
                    {
                      mode: 'sync_blitz',
                      topic: { taskNumber: 'all', subtopicId: 'all' },
                    },
                    true
                  )
                }
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:translate-y-[1px] text-white text-xs font-bold transition-all cursor-pointer shadow-[0_2px_0_0_#1D4ED8] whitespace-nowrap shrink-0"
              >
                Все задания подряд
              </button>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Visual Task Grid inside recessed well */}
              <div className="lg:col-span-7 surface-well rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EGE_TASK_CATEGORIES.map((cat) => {
                  const active = cat.taskNumber === selectedTaskNum;
                  const token = ACCENT_TOKENS[cat.accent];
                  return (
                    <button
                      key={cat.taskNumber}
                      type="button"
                      onClick={() => setSelectedTaskNum(cat.taskNumber)}
                      className={`p-3 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : `${token.cardGradient} hover:border-slate-400 text-slate-800 border-slate-200/90 shadow-xs`
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? `${token.bg} text-white` : `${token.bgSoft} ${token.text}`
                        }`}
                      >
                        {EGE_TASK_ICONS[cat.taskNumber]}
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`font-mono text-[11px] font-bold ${
                            active ? 'text-blue-300' : 'text-slate-500'
                          }`}
                        >
                          {cat.taskNumber === 0 ? 'Теория' : `№${cat.taskNumber}`}
                        </div>
                        <div className="text-xs font-semibold truncate">{cat.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Subtopics with Dark Header Plate */}
              <div className="lg:col-span-5 surface-well rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="bg-slate-900 text-white rounded-xl p-3.5 flex items-center gap-3 mb-3 shadow-xs">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${ACCENT_TOKENS[activeTask.accent].bg} text-white shadow-xs shrink-0`}
                    >
                      {EGE_TASK_ICONS[activeTask.taskNumber]}
                    </div>
                    <div>
                      <div className="text-[11px] font-mono font-bold text-blue-300">
                        {activeTask.taskNumber === 0
                          ? 'Теория и формулы'
                          : `Задание №${activeTask.taskNumber}`}
                      </div>
                      <h3 className="text-base font-bold text-white">{activeTask.title}</h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {activeTask.subtopics.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          onOpenCreate(
                            {
                              mode: 'sync_blitz',
                              includeTheory: activeTask.taskNumber === 0,
                              topic: {
                                taskNumber: activeTask.taskNumber,
                                subtopicId: sub.id,
                                enabledTasks: [activeTask.taskNumber],
                                enabledSubtopics:
                                  sub.id === 'all' ? {} : { [activeTask.taskNumber]: [sub.id] },
                              },
                            },
                            true
                          )
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300/80 border-b-2 hover:border-blue-600 hover:bg-blue-50/60 hover:translate-x-0.5 active:translate-y-[1px] text-left text-xs font-semibold text-slate-800 flex items-center justify-between gap-2 transition-all duration-150 shadow-xs cursor-pointer"
                      >
                        <span>{sub.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 border-t border-slate-800 py-5 text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">МатАрена ЕГЭ</span>
          <span>Профильная математика</span>
        </div>
      </footer>
    </div>
  );
};
