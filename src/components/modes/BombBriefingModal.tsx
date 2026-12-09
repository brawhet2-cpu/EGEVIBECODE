import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bomb,
  BookOpen,
  Calculator,
  X,
  ArrowRight,
  Radio,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { BombRole, PlayerPublicState } from '../../shared/types';
import { AnimalAvatar } from '../AnimalAvatar';

interface Props {
  open: boolean;
  myRole: BombRole;
  players: PlayerPublicState[];
  roles: Record<string, BombRole>;
  meId?: string;
  sectorsCount: number;
  onClose: () => void;
}

const ROLE_META: Record<
  BombRole,
  {
    title: string;
    badge: string;
    subtitle: string;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    icon: React.ReactNode;
    sees: string;
    hides: string;
    steps: Array<{ title: string; desc: string }>;
  }
> = {
  sapper: {
    title: 'ВЫ — САПЁР',
    badge: 'РОЛЬ 1 · РАБОТА С БОМБОЙ',
    subtitle: 'Бомба видна ТОЛЬКО вам. Вы не видите задачи и инструкцию — действуйте по командам отряда!',
    accentBg: 'bg-red-950/80',
    accentBorder: 'border-red-500/80',
    accentText: 'text-red-300',
    icon: <Bomb className="w-6 h-6 text-red-400" />,
    sees: 'Корпус бомбы (S/N, батарейки, цвет лампы), отсеки, шифры XY-AAA-H и все механизмы.',
    hides: 'Условия математических задач и печатная инструкция.',
    steps: [
      {
        title: '1. Опишите корпус Инструктору',
        desc: 'Сразу назовите последнюю цифру серийного номера S/N, число батареек (1–2 или 3–4) и цвет горящей лампы.',
      },
      {
        title: '2. Продиктуйте шифр отсека (XY-AAA-H)',
        desc: 'Выберите любой активный отсек и назовите его шифр Математикам и Инструктору.',
      },
      {
        title: '3. Выполните приказ на бомбе',
        desc: 'Дождитесь точной команды от Инструктора (какой провод перерезать, код ввести или вентиль повернуть).',
      },
    ],
  },
  instructor: {
    title: 'ВЫ — ИНСТРУКТОР',
    badge: 'РОЛЬ 2 · РУКОВОДСТВО И 3-ОСЕВАЯ ТАБЛИЦА',
    subtitle: 'Секретная инструкция только у вас. Вы не видите ни бомбу, ни задачи — координируйте команду!',
    accentBg: 'bg-amber-950/75',
    accentBorder: 'border-amber-400/80',
    accentText: 'text-amber-300',
    icon: <BookOpen className="w-6 h-6 text-amber-300" />,
    sees: '3-осевую таблицу шифров (Таблица 1), поправки цвета лампы (Таблица 2), все 20 параграфов и ответы математиков.',
    hides: 'Внешний вид бомбы, шифры на отсеках и условия задач.',
    steps: [
      {
        title: '1. Запишите корпус со слов Сапёра',
        desc: 'Отметьте в блокноте чётность последней цифры S/N, число батареек (1–2 или 3–4) и цвет горящего индикатора.',
      },
      {
        title: '2. Расшифруйте параграф § по 3 осям',
        desc: 'По шифру XY-AAA-H сверьте: 1-ю букву X (слева), 2-ю букву Y + S/N (сверху) и последнюю букву H + батарейки (справа).',
      },
      {
        title: '3. Поправьте ответ и отдайте команду',
        desc: 'Возьмите ответ от Математиков, прибавьте поправку цвета лампы (Табл. 2) и продиктуйте Сапёру действие из параграфа §.',
      },
    ],
  },
  mathematician: {
    title: 'ВЫ — МАТЕМАТИК',
    badge: 'РОЛЬ 3 · РЕШЕНИЕ ЗАДАЧ ПО ШИФРАМ',
    subtitle: 'У вас список задач ЕГЭ с шифрами отсеков. Вы не видите бомбу и инструкцию — решайте и передавайте ответы!',
    accentBg: 'bg-sky-950/80',
    accentBorder: 'border-sky-400/80',
    accentText: 'text-sky-300',
    icon: <Calculator className="w-6 h-6 text-sky-300" />,
    sees: 'Прогресс обезвреживания и лист всех задач с шифрами XY-AAA-H.',
    hides: 'Сама бомба, корпус и печатное руководство Инструктора.',
    steps: [
      {
        title: '1. Слушайте шифр от Сапёра',
        desc: 'Найдите в своём списке задачу с тем шифром XY-AAA-H, который назвал Сапёр (или решайте остальные наперёд).',
      },
      {
        title: '2. Вычислите точный ответ',
        desc: 'Решите математическое задание — ответ станет ключом для Инструктора.',
      },
      {
        title: '3. Нажмите «Написать ответ»',
        desc: 'Введите ответ рядом с задачей — он мгновенно закрепится на столе Инструктора и в рации отряда!',
      },
    ],
  },
  instructor_math: {
    title: 'ВЫ — ИНСТРУКТОР + МАТЕМАТИК',
    badge: 'РЕЖИМ НА 2 ИГРОКОВ · ЗАДАЧИ + ИНСТРУКЦИЯ',
    subtitle: 'Вдвоём вы совмещаете обе штабные роли: решаете задачи и расшифровываете инструкцию, пока Сапёр держит бомбу!',
    accentBg: 'bg-violet-950/80',
    accentBorder: 'border-violet-400/80',
    accentText: 'text-violet-200',
    icon: <BookOpen className="w-6 h-6 text-violet-300" />,
    sees: 'Лист задач с шифрами XY-AAA-H, 3-осевую таблицу шифров, Таблицу 2 и все 20 параграфов.',
    hides: 'Корпус бомбы и физические механизмы (их видит только Сапёр).',
    steps: [
      {
        title: '1. Узнайте корпус бомбы у Сапёра',
        desc: 'Спросите последнюю цифру S/N, количество батареек (1–2 или 3–4), цвет горящей лампы и шифр выбранного отсека.',
      },
      {
        title: '2. Решите задачу с этим шифром',
        desc: 'Найдите задачу XY-AAA-H на правой панели и при желании зафиксируйте ответ кнопкой «Написать ответ».',
      },
      {
        title: '3. Расшифруйте § по 3 осям и диктуйте',
        desc: 'Сравните X (слева), Y + S/N (сверху) и H + батарейки (справа) → добавьте поправку цвета лампы → назовите действие Сапёру!',
      },
    ],
  },
};

export const ROLE_SHORT_LABEL: Record<BombRole, string> = {
  sapper: 'Сапёр',
  instructor: 'Инструктор',
  mathematician: 'Математик',
  instructor_math: 'Инструктор + Математик',
};

export const BombBriefingModal: React.FC<Props> = ({
  open,
  myRole,
  players,
  roles,
  meId,
  sectorsCount,
  onClose,
}) => {
  const meta = ROLE_META[myRole];
  const isTwoPlayer = Object.values(roles).includes('instructor_math');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Инструктаж ролей"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="w-full max-w-3xl rounded-2xl bg-[#0F1623] text-white border-2 border-slate-700 shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden my-auto"
          >
            {/* Hazard Top Ribbon */}
            <div
              className="h-2 w-full"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-45deg, #F59E0B, #F59E0B 10px, #111827 10px, #111827 20px)',
              }}
            />

            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-800 bg-[#141C2B] flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <motion.div
                  initial={{ rotate: -10, scale: 0.85 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.08 }}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center shrink-0 ${meta.accentBg} ${meta.accentBorder}`}
                >
                  {meta.icon}
                </motion.div>
                <div className="min-w-0">
                  <div className={`font-mono text-[11px] font-black tracking-wider uppercase ${meta.accentText}`}>
                    {meta.badge} · ОТСЕКОВ: {sectorsCount}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-0.5">
                    {meta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-snug">
                    {meta.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="Закрыть инструктаж"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Visual Animated Interaction Diagram */}
              <div className="rounded-xl bg-[#0A0F18] border border-slate-800 p-4">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-black uppercase tracking-wider text-amber-300">
                    <Radio className="w-3.5 h-3.5" />
                    <span>КАК ВЗАИМОДЕЙСТВУЕТ ОТРЯД</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {isTwoPlayer ? 'Схема на 2 игроков' : 'Треугольник из 3 ролей'}
                  </span>
                </div>

                {isTwoPlayer ? (
                  /* 2-Player Interaction Flow */
                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
                    <motion.div
                      animate={
                        myRole === 'sapper'
                          ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0.45)', '0 0 0 8px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0.45)'] }
                          : {}
                      }
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className={`sm:col-span-4 rounded-xl border-2 p-3 ${
                        myRole === 'sapper'
                          ? 'bg-red-950/60 border-red-400'
                          : 'bg-slate-900/80 border-slate-700 opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black text-red-300 flex items-center gap-1.5">
                          <Bomb className="w-4 h-4" /> САПЁР
                        </span>
                        {myRole === 'sapper' && (
                          <span className="px-1.5 py-0.5 rounded bg-red-500 text-white font-mono text-[9px] font-black">
                            ВЫ
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                        Видит <strong>бомбу</strong>, S/N, батарейки, цвет лампы и шифры отсеков.
                      </p>
                    </motion.div>

                    <div className="sm:col-span-3 flex flex-col items-center gap-2 py-1">
                      <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-full rounded-lg bg-amber-500/15 border border-amber-400/40 px-2.5 py-1.5 text-center"
                      >
                        <div className="text-[10px] font-mono font-black text-amber-300 flex items-center justify-center gap-1">
                          <span>Корпус + Шифр</span>
                          <ArrowRight className="w-3 h-3" />
                        </div>
                      </motion.div>
                      <motion.div
                        animate={{ x: [0, -5, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                        className="w-full rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-1.5 text-center"
                      >
                        <div className="text-[10px] font-mono font-black text-emerald-300 flex items-center justify-center gap-1">
                          <ArrowRight className="w-3 h-3 rotate-180" />
                          <span>Приказ на действие</span>
                        </div>
                      </motion.div>
                    </div>

                    <motion.div
                      animate={
                        myRole === 'instructor_math'
                          ? { boxShadow: ['0 0 0 0 rgba(167,139,250,0.45)', '0 0 0 8px rgba(167,139,250,0)', '0 0 0 0 rgba(167,139,250,0.45)'] }
                          : {}
                      }
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className={`sm:col-span-4 rounded-xl border-2 p-3 ${
                        myRole === 'instructor_math'
                          ? 'bg-violet-950/60 border-violet-400'
                          : 'bg-slate-900/80 border-slate-700 opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black text-violet-200 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4" /> ИНСТРУКТОР + МАТЕМАТИК
                        </span>
                        {myRole === 'instructor_math' && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-500 text-white font-mono text-[9px] font-black">
                            ВЫ
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                        Решает <strong>задачи</strong>, ищет <strong>§</strong> по 3 осям и диктует действие!
                      </p>
                    </motion.div>
                  </div>
                ) : (
                  /* 3-Player+ Animated Communication Triangle */
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Node 1: Sapper */}
                      <motion.div
                        animate={
                          myRole === 'sapper'
                            ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0.45)', '0 0 0 8px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0.45)'] }
                            : {}
                        }
                        transition={{ duration: 2.2, repeat: Infinity }}
                        className={`rounded-xl border-2 p-3 ${
                          myRole === 'sapper'
                            ? 'bg-red-950/65 border-red-400'
                            : 'bg-slate-900/80 border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono text-xs font-black text-red-300 flex items-center gap-1.5">
                            <Bomb className="w-4 h-4" /> 1. САПЁР
                          </span>
                          {myRole === 'sapper' && (
                            <span className="px-1.5 py-0.5 rounded bg-red-500 text-white font-mono text-[9px] font-black">
                              ВЫ
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                          Видит <strong>только бомбу</strong>. Называет S/N, батарейки, цвет лампы и шифр <code>XY-AAA-H</code>.
                        </p>
                      </motion.div>

                      {/* Node 2: Mathematician */}
                      <motion.div
                        animate={
                          myRole === 'mathematician'
                            ? { boxShadow: ['0 0 0 0 rgba(56,189,248,0.45)', '0 0 0 8px rgba(56,189,248,0)', '0 0 0 0 rgba(56,189,248,0.45)'] }
                            : {}
                        }
                        transition={{ duration: 2.2, repeat: Infinity }}
                        className={`rounded-xl border-2 p-3 ${
                          myRole === 'mathematician'
                            ? 'bg-sky-950/65 border-sky-400'
                            : 'bg-slate-900/80 border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono text-xs font-black text-sky-300 flex items-center gap-1.5">
                            <Calculator className="w-4 h-4" /> 2. МАТЕМАТИК
                          </span>
                          {myRole === 'mathematician' && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500 text-slate-950 font-mono text-[9px] font-black">
                              ВЫ
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                          Видит <strong>только задачи</strong> с шифрами. Решает и жмёт <strong>«Написать ответ»</strong>.
                        </p>
                      </motion.div>

                      {/* Node 3: Instructor */}
                      <motion.div
                        animate={
                          myRole === 'instructor'
                            ? { boxShadow: ['0 0 0 0 rgba(251,191,36,0.45)', '0 0 0 8px rgba(251,191,36,0)', '0 0 0 0 rgba(251,191,36,0.45)'] }
                            : {}
                        }
                        transition={{ duration: 2.2, repeat: Infinity }}
                        className={`rounded-xl border-2 p-3 ${
                          myRole === 'instructor'
                            ? 'bg-amber-950/65 border-amber-400'
                            : 'bg-slate-900/80 border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono text-xs font-black text-amber-300 flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4" /> 3. ИНСТРУКТОР
                          </span>
                          {myRole === 'instructor' && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[9px] font-black">
                              ВЫ
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
                          Видит <strong>только инструкцию</strong>. Сверяет 3 оси + ответ и командует Сапёру!
                        </p>
                      </motion.div>
                    </div>

                    {/* Animated 3-Step Signal Relay Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                        className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 flex items-center gap-1.5"
                      >
                        <span className="font-mono font-black text-red-400">Сапёр</span>
                        <ArrowRight className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate">Корпус + шифр всем</span>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.28 }}
                        className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 flex items-center gap-1.5"
                      >
                        <span className="font-mono font-black text-sky-400">Математик</span>
                        <ArrowRight className="w-3 h-3 text-amber-400 shrink-0" />
                        <span className="truncate">Ответ Инструктору</span>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 flex items-center gap-1.5"
                      >
                        <span className="font-mono font-black text-amber-300">Инструктор</span>
                        <ArrowRight className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">Приказ Сапёру</span>
                      </motion.div>
                    </div>
                  </div>
                )}
              </div>

              {/* Visibility Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-3">
                  <div className="font-mono text-[10px] font-black uppercase text-emerald-300 flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Что видите вы</span>
                  </div>
                  <p className="text-slate-200 leading-snug">{meta.sees}</p>
                </div>
                <div className="rounded-xl bg-red-950/35 border border-red-500/40 p-3">
                  <div className="font-mono text-[10px] font-black uppercase text-red-300 flex items-center gap-1.5 mb-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Что скрыто от вас</span>
                  </div>
                  <p className="text-slate-200 leading-snug">{meta.hides}</p>
                </div>
              </div>

              {/* 3 Concrete Action Steps for YOUR Role */}
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-black uppercase tracking-wider text-slate-400">
                  ВАШ ПЛАН ДЕЙСТВИЙ:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {meta.steps.map((step, idx) => (
                    <motion.div
                      key={step.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + idx * 0.08 }}
                      className="rounded-xl bg-[#161F30] border border-slate-700 p-3"
                    >
                      <div className="text-xs font-black text-amber-300 mb-1">{step.title}</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{step.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Squad Roster */}
              <div className="rounded-xl bg-[#0B111C] border border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase text-slate-400 mr-1">
                  СОСТАВ:
                </span>
                {players.map((p) => {
                  const r = roles[p.id];
                  const isMe = p.id === meId;
                  return (
                    <div
                      key={p.id}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${
                        isMe
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                      }`}
                    >
                      <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                      <span className="max-w-[90px] truncate">{p.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        · {r ? ROLE_SHORT_LABEL[r] : 'Отряд'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer CTA */}
            <div className="px-5 py-3.5 border-t border-slate-800 bg-[#141C2B] flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Памятку можно снова открыть кнопкой «Инструктаж» сверху.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:translate-y-[1px] text-slate-950 font-black text-sm shadow-lg transition-all cursor-pointer shrink-0"
              >
                Понятно, к работе!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
