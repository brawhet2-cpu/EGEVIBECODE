import { AccentColor, GameMode } from '../shared/types';

export const ACCENT_TOKENS: Record<
  AccentColor,
  {
    label: string;
    bg: string;
    bgSoft: string;
    text: string;
    border: string;
    ring: string;
    avatarBg: string;
    dot: string;
  }
> = {
  blue: {
    label: 'Синий',
    bg: 'bg-blue-600',
    bgSoft: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    ring: 'focus-visible:ring-blue-600',
    avatarBg: 'bg-blue-600 text-white',
    dot: '#2563EB',
  },
  purple: {
    label: 'Фиолетовый',
    bg: 'bg-violet-600',
    bgSoft: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    ring: 'focus-visible:ring-violet-600',
    avatarBg: 'bg-violet-600 text-white',
    dot: '#7C3AED',
  },
  orange: {
    label: 'Оранжевый',
    bg: 'bg-orange-600',
    bgSoft: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    ring: 'focus-visible:ring-orange-600',
    avatarBg: 'bg-orange-600 text-white',
    dot: '#EA580C',
  },
  emerald: {
    label: 'Зелёный',
    bg: 'bg-emerald-600',
    bgSoft: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    ring: 'focus-visible:ring-emerald-600',
    avatarBg: 'bg-emerald-600 text-white',
    dot: '#059669',
  },
  red: {
    label: 'Красный',
    bg: 'bg-red-600',
    bgSoft: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    ring: 'focus-visible:ring-red-600',
    avatarBg: 'bg-red-600 text-white',
    dot: '#DC2626',
  },
  slate: {
    label: 'Серый',
    bg: 'bg-slate-600',
    bgSoft: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    ring: 'focus-visible:ring-slate-600',
    avatarBg: 'bg-slate-600 text-white',
    dot: '#475569',
  },
};

export interface GameModeMeta {
  id: GameMode;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  accent: AccentColor;
  rulesSummary: string[];
}

export const GAME_MODES_META: Record<GameMode, GameModeMeta> = {
  speed_quiz: {
    id: 'speed_quiz',
    title: 'Гонка на скорость',
    shortTitle: 'Скорость',
    subtitle: 'Режим 1 · Викторина на время',
    description:
      'Всем участникам выдаётся одинаковый набор заданий ЕГЭ. Решайте в своём темпе на максимальной скорости — побеждает тот, кто даст больше верных ответов.',
    accent: 'blue',
    rulesSummary: [
      'Одинаковая последовательность заданий для всех игроков',
      'Индивидуальный прогресс: переходите к следующей задаче сразу после ответа',
      'Победитель определяется по очкам и затраченному времени',
    ],
  },
  sync_blitz: {
    id: 'sync_blitz',
    title: 'Синхронный блиц',
    shortTitle: 'Синхрон-блиц',
    subtitle: 'Режим 2 · Общий таймер на раунд',
    description:
      'Все видят одно задание и выбирают ответ за отведённое время. Когда время истечёт или все ответят, открывается правильный ответ с решением.',
    accent: 'purple',
    rulesSummary: [
      'Единое задание и общий обратный отсчёт для всей комнаты',
      'Открытие ответа по таймеру или после выбора всех участников',
      'Подробный разбор решения после каждого раунда',
    ],
  },
  open_duel: {
    id: 'open_duel',
    title: 'Открытый штурм',
    shortTitle: 'Открытый ввод',
    subtitle: 'Режим 3 · Первый верный ответ',
    description:
      'Повышенная сложность без вариантов ответа. Введите число вручную: кто ответил первым — забирает балл и переключает раунд, ошибка отнимает балл!',
    accent: 'orange',
    rulesSummary: [
      'Открытый текстовый ввод ответа как на реальном бланке ЕГЭ',
      'Первый верный ответ приносит +1 балл и сразу меняет задание',
      'За ошибку снимается штрафной балл, задача остаётся в игре',
    ],
  },
  draw_guess: {
    id: 'draw_guess',
    title: 'Мат-Эскиз (Рисование)',
    shortTitle: 'Рисование',
    subtitle: 'Режим 4 · Визуальный крокодил',
    description:
      'Один игрок изображает математическую фигуру, график или термин на интерактивном холсте, остальные соревнуются в угадывании в реальном времени.',
    accent: 'emerald',
    rulesSummary: [
      'Синхронизированный холст с кистью, ластиком и палитрой',
      'Художник меняется каждый раунд; угадавшие получают бонус за скорость',
      'Настраиваемая категория терминов и автоподсказки букв',
    ],
  },
  word_guess: {
    id: 'word_guess',
    title: 'Мат-Словарь (Угадывание)',
    shortTitle: 'Словарь',
    subtitle: 'Режим 5 · Термины и теоремы',
    description:
      'Угадывайте зашифрованное понятие из профильного ЕГЭ по математическим определениям. Открывайте буквы или назовите термин целиком!',
    accent: 'slate',
    rulesSummary: [
      'Прогрессивные подсказки с формулами и свойствами из ЕГЭ',
      'Выбор между гонкой за первое угадывание или личным зачётом',
      'Настраиваемый запас попыток и тематический набор терминов',
    ],
  },
};
