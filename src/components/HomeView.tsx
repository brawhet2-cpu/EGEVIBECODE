import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  PlusCircle,
  LogIn,
  ArrowUpRight,
  KeyRound,
  Trophy,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import { EGE_TASK_CATEGORIES } from '../shared/egeData';
import { GameMode, RoomSettings } from '../shared/types';
import { ACCENT_TOKENS, GAME_MODES_META } from '../utils/theme';
import { BubbleButton } from './BubbleEffects';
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
      {/* 3-Zone Top Bar */}
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            МатАрена ЕГЭ
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#modes"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Режимы
            </a>
            <a
              href="#curriculum"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Задания №1–№12
            </a>
            <a
              href="#features"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              О платформе
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenCreate()}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Создать комнату
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Clean, Airy Hero Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xs"
          >
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 mb-4">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Профильная математика · Соревновательные комнаты</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.12] text-balance max-w-3xl mx-auto">
              Готовьтесь к профильному ЕГЭ в игре с другими учениками
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              Выбирайте любые темы экзамена и теорию, запускайте комнаты по коду доступа и соревнуйтесь в 8 режимах.
            </p>

            {/* Two Prominent Primary Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
              <button
                type="button"
                onClick={() => onOpenCreate()}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-base font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Создать комнату</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenJoin()}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white text-base font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                <LogIn className="w-5 h-5" />
                <span>Войти в комнату</span>
              </button>
            </div>

            {/* Compact Icon Feature Strip */}
            <div
              id="features"
              className="mt-10 pt-7 border-t border-slate-100 grid grid-cols-3 gap-4 max-w-2xl mx-auto"
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800">Код доступа</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800">Темы и настройки</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Trophy className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-800">Живой рейтинг</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 8 Visual Mode Cards */}
        <section id="modes" className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Игровые режимы
            </h2>
            <span className="text-xs text-slate-500">Нажмите для быстрого старта</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {(Object.keys(GAME_MODES_META) as GameMode[]).map((modeKey) => {
              const meta = GAME_MODES_META[modeKey];
              const token = ACCENT_TOKENS[meta.accent];
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => onOpenCreate({ mode: modeKey }, true)}
                  className="group text-left bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] p-5 transition-all duration-150 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${token.bg} text-white`}
                      >
                        {GAME_MODE_ICONS[modeKey]}
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-900 transition-colors" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{meta.title}</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {meta.shortTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Visual EGE Task & Subtopic Matrix */}
        <section id="curriculum" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Теория и задания ЕГЭ (№1–№12)
              </h2>
              <BubbleButton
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
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Все задания подряд
              </BubbleButton>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5">
              {/* Visual Task Grid */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EGE_TASK_CATEGORIES.map((cat) => {
                  const active = cat.taskNumber === selectedTaskNum;
                  const token = ACCENT_TOKENS[cat.accent];
                  return (
                    <button
                      key={cat.taskNumber}
                      type="button"
                      onClick={() => setSelectedTaskNum(cat.taskNumber)}
                      className={`p-3 rounded-xl border text-left transition-all duration-150 active:scale-[0.97] cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50/70 hover:bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-white/15 text-white' : `${token.bgSoft} ${token.text}`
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

              {/* Subtopics */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${ACCENT_TOKENS[activeTask.accent].bg} text-white`}
                    >
                      {EGE_TASK_ICONS[activeTask.taskNumber]}
                    </div>
                    <div>
                      <div className="text-[11px] font-mono font-bold text-slate-500">
                        {activeTask.taskNumber === 0
                          ? 'Теория и формулы'
                          : `Задание №${activeTask.taskNumber}`}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{activeTask.title}</h3>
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 hover:translate-x-0.5 active:scale-[0.98] text-left text-xs font-semibold text-slate-800 flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer"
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

      <footer className="bg-white border-t border-slate-200 py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-slate-500">
          <span>МатАрена ЕГЭ</span>
          <span>Профильная математика</span>
        </div>
      </footer>
    </div>
  );
};
