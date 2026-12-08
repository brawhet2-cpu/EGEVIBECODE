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
  bomb_defusal: {
    id: 'bomb_defusal',
    title: 'Обезвреживание бомбы',
    shortTitle: 'Сапёр ЕГЭ',
    subtitle: 'Режим 9 · Кооператив с инструкцией',
    description:
      'Сапёры решают задачу на отсеке бомбы (провода, кнопки, тумблеры, вентили, символы), а тайная инструкция есть только у одного случайного эксперта (или у вас при игре соло)!',
    accent: 'red',
    mathGlyph: '⊗',
    rulesSummary: [
      'Решите задачу модуля — её числовой ответ служит ключом в инструкции',
      'Инструкция видна только одному случайному игроку — координируйтесь',
      'Разные отсеки: провода, кнопки, тумблеры, вентили и матрица символов',
    ],
  },
  quest_station: {
    id: 'quest_station',
    title: 'Побег: Отсек «Вектор-9»',
    shortTitle: 'Орбита-побег',
    subtitle: 'Квест 1 · Escape Room · 3 отсека',
    description:
      'Point-and-click квест на орбитальной станции! Ведущий исследует отсеки, а команда решает схемы реле, лазеры, графики и гасит аварийную тревогу.',
    accent: 'blue',
    mathGlyph: 'Ψ',
    rulesSummary: [
      'Комнатой и инвентарём управляет хост, открывая команде узлы и улики',
      'Головоломки, замки и внезапные сигналы тревоги решаются командой',
      'Ошибка или просрочка тревоги отнимают 1 жизнь отряда',
    ],
  },
  quest_cipher: {
    id: 'quest_cipher',
    title: 'Побег: Архив «Код Эйлера»',
    shortTitle: 'Архив-побег',
    subtitle: 'Квест 2 · Escape Room · 3 зала',
    description:
      'Point-and-click квест в старинном архиве-хранилище! Хост сдвигает шкафы и зеркала, а команда настраивает шестерни, весы, астролябию и сбивает тревоги.',
    accent: 'purple',
    mathGlyph: 'Φ',
    rulesSummary: [
      'Ведущий управляет поиском в 3 залах и передаёт найденные механизмы',
      'Участники делают пометки в черновике, голосуют и отбивают тревогу',
      'Потеря всех жизней отряда завершает попытку побега',
    ],
  },
  quest_bunker: {
    id: 'quest_bunker',
    title: 'Побег: Бункер «Титан-4»',
    shortTitle: 'Бункер-побег',
    subtitle: 'Квест 3 · Escape Room · 3 сектора',
    description:
      'Запечатанный подземный бункер! Проберитесь через шлюз связи к ядру «Титан», балансируя энергощиты, оптические маяки, весы и реакторную сигнализацию.',
    accent: 'orange',
    mathGlyph: 'Ω',
    rulesSummary: [
      '3 герметичных сектора с приборами и скрытыми тайниками',
      'Динамические сбои и тревоги требуют быстрой математической реакции',
      'Общий черновик и голосование команды за код гермодвери',
    ],
  },
  quest_observatory: {
    id: 'quest_observatory',
    title: 'Побег: Обсерватория «Меридиан»',
    shortTitle: 'Обсерватория',
    subtitle: 'Квест 4 · Escape Room · 3 зала',
    description:
      'Ночная обсерватория под куполом! Выровняйте зеркала телескопа, настройте маятник Фуко и тригонометрические лимбы, чтобы открыть выход к рассвету.',
    accent: 'emerald',
    mathGlyph: 'Θ',
    rulesSummary: [
      'Три уровня: Звёздный купол, Камера хронографов и Башня маятника',
      'Астрономические и математические головоломки без подсказок куда кликать',
      'Быстрый сброс тревоги приносит бонус к счёту отряда',
    ],
  },
};

export const COMPETITIVE_MODE_ORDER: GameMode[] = [
  'speed_quiz',
  'sync_blitz',
  'open_duel',
  'survival_knockout',
  'true_false_blitz',
  'draw_guess',
  'draw_custom',
  'word_guess',
  'bomb_defusal',
];

export const QUEST_MODE_ORDER: GameMode[] = [
  'quest_station',
  'quest_cipher',
  'quest_bunker',
  'quest_observatory',
];
