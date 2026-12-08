import { AccentColor, GameMode } from '../shared/types';

export const ACCENT_TOKENS: Record<
  AccentColor,
  {
    label: string;
    bg: string;
    bgSoft: string;
    cardGradient: string;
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
    cardGradient: 'bg-gradient-to-br from-blue-50 via-white to-slate-50',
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
    cardGradient: 'bg-gradient-to-br from-violet-50 via-white to-slate-50',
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
    cardGradient: 'bg-gradient-to-br from-amber-50 via-white to-slate-50',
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
    cardGradient: 'bg-gradient-to-br from-emerald-50 via-white to-slate-50',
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
    cardGradient: 'bg-gradient-to-br from-rose-50 via-white to-slate-50',
    text: 'text-red-700',
    border: 'border-red-200',
    ring: 'focus-visible:ring-red-600',
    avatarBg: 'bg-red-600 text-white',
    dot: '#DC2626',
  },
  slate: {
    label: 'Серый',
    bg: 'bg-slate-700',
    bgSoft: 'bg-slate-100',
    cardGradient: 'bg-gradient-to-br from-slate-200/70 via-white to-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-300',
    ring: 'focus-visible:ring-slate-600',
    avatarBg: 'bg-slate-700 text-white',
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
  mathGlyph: string;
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
    mathGlyph: '∑',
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
    mathGlyph: 'Δ',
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
    mathGlyph: '∫',
    rulesSummary: [
      'Открытый текстовый ввод ответа как на реальном бланке ЕГЭ',
      'Первый верный ответ приносит +1 балл и сразу меняет задание',
      'За ошибку снимается штрафной балл, задача остаётся в игре',
    ],
  },
  survival_knockout: {
    id: 'survival_knockout',
    title: 'Выживание ЕГЭ',
    shortTitle: 'На выбывание',
    subtitle: 'Режим 4 · 3 жизни до последнего игрока',
    description:
      'У каждого участника ограниченное число жизней. Ошибка или просрочка таймера забирают сердце — побеждает последний выживший или лидер по очкам!',
    accent: 'red',
    mathGlyph: '∞',
    rulesSummary: [
      'Настраиваемый запас жизней (от 1 до 5 сердец)',
      'Неверный ответ или тайм-аут отнимают 1 жизнь',
      'Последний оставшийся игрок получает бонус за выживание',
    ],
  },
  true_false_blitz: {
    id: 'true_false_blitz',
    title: 'Правда или миф',
    shortTitle: 'Факт-блиц',
    subtitle: 'Режим 5 · Молниеносная проверка формул',
    description:
      'Быстрые раунды на знание свойств степеней, логарифмов, теорем и ловушек ЕГЭ. Определите за секунды: утверждение верно или содержит подвох!',
    accent: 'emerald',
    mathGlyph: '⇔',
    rulesSummary: [
      'Два варианта ответа: «Правда» или «Миф» на высокой скорости',
      'Охват формул, ОДЗ, производных, геометрии и вероятности',
      'Короткое пояснение ловушки после каждого раунда',
    ],
  },
  draw_guess: {
    id: 'draw_guess',
    title: 'Мат-Эскиз (Рисование)',
    shortTitle: 'Рисование',
    subtitle: 'Режим 6 · Выбор из 3 слов',
    description:
      'Перед раундом художник выбирает 1 из 3 математических понятий и изображает его на холсте, а остальные угадывают слово или формулу.',
    accent: 'emerald',
    mathGlyph: '∠',
    rulesSummary: [
      'Выбор одного из 3 терминов перед началом каждого раунда',
      'Засчитываются как названия, так и формулы (напр. y=ax^2+bx+c)',
      'Синхронизированный холст с автоподсказкой букв по таймеру',
    ],
  },
  draw_custom: {
    id: 'draw_custom',
    title: 'Свой эскиз (Своё слово)',
    shortTitle: 'Свой рисунок',
    subtitle: 'Режим 7 · Загадай слово сам',
    description:
      'Художник сам придумывает и вводит любое математическое слово перед раундом. Буквы постепенно открываются по таймеру!',
    accent: 'purple',
    mathGlyph: 'π',
    rulesSummary: [
      'Полная свобода выбора термина или объекта для рисования',
      'Буквы загаданного слова автоматически открываются со временем',
      'Важно писать слово без опечаток и понятно для всех игроков',
    ],
  },
  word_guess: {
    id: 'word_guess',
    title: 'Мат-Словарь (Угадывание)',
    shortTitle: 'Словарь',
    subtitle: 'Режим 8 · Термины и теоремы',
    description:
      'Угадывайте зашифрованное понятие из профильного ЕГЭ по математическим определениям. Открывайте буквы или назовите термин целиком!',
    accent: 'slate',
    mathGlyph: '√',
    rulesSummary: [
      'Прогрессивные подсказки с формулами и свойствами из ЕГЭ',
      'Выбор между гонкой за первое угадывание или личным зачётом',
      'Настраиваемый запас попыток и тематический набор терминов',
    ],
  },
  quest_station: {
    id: 'quest_station',
    title: 'Побег: Отсек «Вектор-9»',
    shortTitle: 'Орбита-побег',
    subtitle: 'Режим 9 · Escape Room · 3 отсека',
    description:
      'Point-and-click квест на орбитальной станции! Ведущий исследует отсеки и находит скрытые устройства, а команда решает схемы реле, лазерную оптику, весы, графики и голосует за коды.',
    accent: 'blue',
    mathGlyph: 'Ψ',
    rulesSummary: [
      'Комнатой и инвентарём управляет ведущий (хост), открывая команде узлы и улики',
      'Головоломки (реле, лазер, весы, графики) и замки решаются общим голосованием и черновиком',
      'Неверный ответ или код отнимает 1 жизнь отряда',
    ],
  },
  quest_cipher: {
    id: 'quest_cipher',
    title: 'Побег: Архив «Код Эйлера»',
    shortTitle: 'Архив-побег',
    subtitle: 'Режим 10 · Escape Room · 3 зала',
    description:
      'Point-and-click квест в старинном архиве-хранилище! Хост сдвигает шкафы и зеркала, вскрывает часы и шкатулки, а команда настраивает шестерни, весы, перископ и штурвал.',
    accent: 'purple',
    mathGlyph: 'Φ',
    rulesSummary: [
      'Ведущий управляет поиском в 3 залах и передаёт найденные механизмы команде',
      'Участники делают пометки в общем черновике и голосуют за решения и шифры',
      'Потеря всех жизней отряда завершает попытку побега',
    ],
  },
};
