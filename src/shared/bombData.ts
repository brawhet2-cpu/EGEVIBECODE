import {
  BombActionOption,
  BombCasingInfo,
  BombCodonGroup,
  BombIndicatorCode,
  BombIndicatorColor,
  BombManualRule,
  BombManualSection,
  BombModuleType,
} from './types';
import {
  BOMB_MATH_TASK_BANK,
  BombMathTask,
  generateProceduralBombTask,
} from './bombMathBank';

export interface BombModuleTemplate {
  id: string;
  type: BombModuleType;
  /** Permanent manual paragraph number e.g. "§ 14" (Instructor finds it via 3-Axis Codon Matrix!) */
  paragraphCode: string;
  /** Runtime 3-axis ordnance cipher XY-AAA-H e.g. "BK-418-W" (populated per bomb round) */
  serialTag: string;
  title: string;
  mathPrompt: string;
  answerKey: string;
  correctActionId: string;
  explanation: string;
  actions: BombActionOption[];
  manualRules: BombManualRule[];
}

/**
 * 3-Axis Amino-Acid / Genetic-Codon Decoding Matrix Axes for Cipher XY-AAA-H:
 * - Left Axis (4 major groups): 1st letter X
 * - Top Axis (4 columns): 2nd letter Y × S/N last-digit parity
 * - Right Axis (4 sub-rows inside every group): trailing letter H × Batteries bracket (1–2 vs 3–4)
 */
export const BOMB_X_BANDS = [
  { index: 0 as const, label: 'A–F', letters: 'ABCDEF' },
  { index: 1 as const, label: 'G–M', letters: 'GHIJKLM' },
  { index: 2 as const, label: 'N–S', letters: 'NOPQRS' },
  { index: 3 as const, label: 'T–Z', letters: 'TUVWXYZ' },
] as const;

export const BOMB_Y_HALVES = [
  { index: 0 as const, label: 'A–M', letters: 'ABCDEFGHIJKLM' },
  { index: 1 as const, label: 'N–Z', letters: 'NOPQRSTUVWXYZ' },
] as const;

export const BOMB_H_HALVES = [
  { index: 0 as const, label: 'A–M', letters: 'ABCDEFGHIJKLM' },
  { index: 1 as const, label: 'N–Z', letters: 'NOPQRSTUVWXYZ' },
] as const;

export const BOMB_TOP_COLUMNS = [
  { index: 0 as const, yLabel: 'A–M', snLabel: 'Чётный серийный номер', snEven: true, yHalf: 0 as const },
  { index: 1 as const, yLabel: 'N–Z', snLabel: 'Чётный серийный номер', snEven: true, yHalf: 1 as const },
  { index: 2 as const, yLabel: 'A–M', snLabel: 'Нечётный серийный номер', snEven: false, yHalf: 0 as const },
  { index: 3 as const, yLabel: 'N–Z', snLabel: 'Нечётный серийный номер', snEven: false, yHalf: 1 as const },
] as const;

export const BOMB_RIGHT_SUBROWS = [
  { index: 0 as const, hLabel: 'Буквы A–M', batLabel: '1–2 батарейки', highBat: false, hHalf: 0 as const },
  { index: 1 as const, hLabel: 'Буквы N–Z', batLabel: '1–2 батарейки', highBat: false, hHalf: 1 as const },
  { index: 2 as const, hLabel: 'Буквы A–M', batLabel: '3–4 батарейки', highBat: true, hHalf: 0 as const },
  { index: 3 as const, hLabel: 'Буквы N–Z', batLabel: '3–4 батарейки', highBat: true, hHalf: 1 as const },
] as const;

export const BOMB_INDICATOR_RULES: Array<{
  code: BombIndicatorCode;
  color: BombIndicatorColor;
  colorLabel: string;
  offset: number;
  label: string;
  formulaText: string;
}> = [
  {
    code: 'SIG',
    color: 'emerald',
    colorLabel: 'ЗЕЛЁНЫЙ',
    offset: 0,
    label: 'ЗЕЛЁНЫЙ (SIG)',
    formulaText: 'Без поправки (Ответ + 0)',
  },
  {
    code: 'CAR',
    color: 'blue',
    colorLabel: 'СИНИЙ',
    offset: 1,
    label: 'СИНИЙ (CAR)',
    formulaText: 'Прибавить +1 (Ответ + 1)',
  },
  {
    code: 'FRK',
    color: 'red',
    colorLabel: 'КРАСНЫЙ',
    offset: -1,
    label: 'КРАСНЫЙ (FRK)',
    formulaText: 'Вычесть −1 (Ответ − 1)',
  },
  {
    code: 'BOB',
    color: 'amber',
    colorLabel: 'ЖЁЛТЫЙ',
    offset: 2,
    label: 'ЖЁЛТЫЙ (BOB)',
    formulaText: 'Прибавить +2 (Ответ + 2)',
  },
];

export function getXBandIndex(ch: string): 0 | 1 | 2 | 3 {
  const up = (ch || 'A').toUpperCase();
  if (up <= 'F') return 0;
  if (up <= 'M') return 1;
  if (up <= 'S') return 2;
  return 3;
}

export function getHalfIndex(ch: string): 0 | 1 {
  const up = (ch || 'A').toUpperCase();
  return up <= 'M' ? 0 : 1;
}

export function getCodonCoordinates(
  serialTag: string,
  casing: BombCasingInfo
): { xBand: 0 | 1 | 2 | 3; topCol: 0 | 1 | 2 | 3; rightSubRow: 0 | 1 | 2 | 3 } {
  const clean = serialTag.trim().toUpperCase();
  const xChar = clean[0] || 'A';
  const yChar = clean[1] || 'A';
  const hChar = clean[clean.length - 1] || 'A';

  const xBand = getXBandIndex(xChar);
  const yHalf = getHalfIndex(yChar);
  const hHalf = getHalfIndex(hChar);

  const topCol = ((casing.serialLastDigitEven ? 0 : 2) + yHalf) as 0 | 1 | 2 | 3;
  const rightSubRow = ((casing.batteries <= 2 ? 0 : 2) + hHalf) as 0 | 1 | 2 | 3;

  return { xBand, topCol, rightSubRow };
}

export function getIndicatorOffset(indicator: BombIndicatorCode): number {
  const found = BOMB_INDICATOR_RULES.find((r) => r.code === indicator);
  return found ? found.offset : 0;
}

export const BOMB_MODULE_TEMPLATES: BombModuleTemplate[] = [
  // ===================== 1. ПРОВОДА (VX) =====================
  {
    id: 'bm-wires-1',
    type: 'wires',
    paragraphCode: '§ 14',
    serialTag: 'VX-412-A',
    title: 'Коммутатор проводов',
    mathPrompt: 'Найдите значение выражения: log_2(192) − log_2(3).',
    answerKey: '6',
    correctActionId: 'w_green',
    explanation: 'log_2(192/3) = log_2(64) = 6.',
    actions: [
      { id: 'w_red_pair', label: 'Перерезать 2 рядом стоящих красных провода', color: 'red' },
      { id: 'w_green', label: 'Перерезать одиночный зелёный провод', color: 'emerald' },
      { id: 'w_blue_pair', label: 'Перерезать 2 рядом стоящих синих провода', color: 'blue' },
      { id: 'w_amber', label: 'Перерезать жёлтый провод питания', color: 'amber' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Перерезать 2 рядом стоящих синих провода' },
      { answerKey: '6', instruction: 'Перерезать одиночный зелёный провод' },
      { answerKey: '8', instruction: 'Перерезать 2 рядом стоящих красных провода' },
      { answerKey: '12', instruction: 'Перерезать жёлтый провод питания' },
    ],
  },
  {
    id: 'bm-wires-2',
    type: 'wires',
    paragraphCode: '§ 62',
    serialTag: 'VX-727-M',
    title: 'Шина проводов',
    mathPrompt: 'Решите уравнение: \\sqrt{3x + 1} = 4. Найдите x.',
    answerKey: '5',
    correctActionId: 'w_blue_pair',
    explanation: '3x + 1 = 16 ⇒ 3x = 15 ⇒ x = 5.',
    actions: [
      { id: 'w_green', label: 'Перерезать верхний зелёный провод', color: 'emerald' },
      { id: 'w_blue_pair', label: 'Перерезать 2 рядом стоящих синих провода', color: 'blue' },
      { id: 'w_red_pair', label: 'Перерезать 2 рядом стоящих красных провода', color: 'red' },
      { id: 'w_amber', label: 'Перерезать жёлтый провод заземления', color: 'amber' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Перерезать верхний зелёный провод' },
      { answerKey: '5', instruction: 'Перерезать 2 рядом стоящих синих провода' },
      { answerKey: '7', instruction: 'Перерезать жёлтый провод заземления' },
      { answerKey: '9', instruction: 'Перерезать 2 рядом стоящих красных провода' },
    ],
  },

  // ===================== 2. КНОПКИ (KR) =====================
  {
    id: 'bm-button-1',
    type: 'button',
    paragraphCode: '§ 19',
    serialTag: 'KR-304-C',
    title: 'Пульт импульса',
    mathPrompt: 'Найдите значение производной функции f(x) = x^2 + 3x − 7 в точке x_0 = 2.',
    answerKey: '7',
    correctActionId: 'b_reset_twice',
    explanation: "f'(x) = 2x + 3 ⇒ f'(2) = 4 + 3 = 7.",
    actions: [
      { id: 'b_stop', label: 'Нажать «СТОП»', color: 'red', sublabel: 'Красный корпус' },
      { id: 'b_reset_twice', label: 'Дважды «СБРОС»', color: 'blue', sublabel: 'Синий корпус' },
      { id: 'b_hold_amber', label: 'Зажать «ТЕСТ»', color: 'amber', sublabel: 'Жёлтый корпус' },
      { id: 'b_green_pulse', label: 'Нажать «ШУНТ»', color: 'emerald', sublabel: 'Зелёный корпус' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Нажать красную кнопку «СТОП»' },
      { answerKey: '5', instruction: 'Нажать зелёную кнопку «ШУНТ»' },
      { answerKey: '7', instruction: 'Дважды нажать синюю кнопку «СБРОС»' },
      { answerKey: '9', instruction: 'Зажать жёлтую кнопку «ТЕСТ»' },
    ],
  },
  {
    id: 'bm-button-2',
    type: 'button',
    paragraphCode: '§ 71',
    serialTag: 'KR-861-R',
    title: 'Клавиша блокировки',
    mathPrompt: 'Основания трапеции равны 5 и 11, высота 4. Найдите площадь, делённую на 8.',
    answerKey: '4',
    correctActionId: 'b_stop',
    explanation: 'S = ((5 + 11)/2) · 4 = 32; 32 / 8 = 4.',
    actions: [
      { id: 'b_stop', label: 'Нажать «СТОП»', color: 'red', sublabel: 'Аварийная' },
      { id: 'b_reset_twice', label: 'Дважды «СБРОС»', color: 'blue', sublabel: 'Импульсная' },
      { id: 'b_green_pulse', label: 'Нажать «ПУСК-0»', color: 'emerald', sublabel: 'Обход' },
      { id: 'b_hold_amber', label: 'Нажать «РАЗРЯД»', color: 'amber', sublabel: 'Контур B' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Дважды нажать «СБРОС»' },
      { answerKey: '4', instruction: 'Нажать красную кнопку «СТОП»' },
      { answerKey: '6', instruction: 'Нажать зелёную кнопку «ПУСК-0»' },
      { answerKey: '8', instruction: 'Нажать жёлтую кнопку «РАЗРЯД»' },
    ],
  },

  // ===================== 3. ТУМБЛЕРЫ (DZ) =====================
  {
    id: 'bm-switches-1',
    type: 'switches',
    paragraphCode: '§ 23',
    serialTag: 'DZ-503-T',
    title: 'Блок тумблеров',
    mathPrompt: 'Даны векторы \\vec{a}(4; −1) и \\vec{b}(3; 9). Найдите их скалярное произведение \\vec{a} · \\vec{b}.',
    answerKey: '3',
    correctActionId: 'sw_13',
    explanation: '4·3 + (−1)·9 = 12 − 9 = 3.',
    actions: [
      { id: 'sw_13', label: 'Тумблеры 1 и 3', color: 'emerald', sublabel: '[ON · OFF · ON · OFF]' },
      { id: 'sw_24', label: 'Тумблеры 2 и 4', color: 'blue', sublabel: '[OFF · ON · OFF · ON]' },
      { id: 'sw_124', label: 'Тумблеры 1, 2 и 4', color: 'amber', sublabel: '[ON · ON · OFF · ON]' },
      { id: 'sw_only4', label: 'Только тумблер 4', color: 'red', sublabel: '[OFF · OFF · OFF · ON]' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Поднять тумблеры 1 и 3 [ON · OFF · ON · OFF]' },
      { answerKey: '6', instruction: 'Поднять тумблеры 2 и 4 [OFF · ON · OFF · ON]' },
      { answerKey: '9', instruction: 'Поднять тумблеры 1, 2 и 4 [ON · ON · OFF · ON]' },
      { answerKey: '15', instruction: 'Поднять только тумблер 4 [OFF · OFF · OFF · ON]' },
    ],
  },
  {
    id: 'bm-switches-2',
    type: 'switches',
    paragraphCode: '§ 76',
    serialTag: 'DZ-918-E',
    title: 'Щиток питания',
    mathPrompt: 'Решите уравнение: log_5(2x − 3) = 2. Найдите x.',
    answerKey: '14',
    correctActionId: 'sw_124',
    explanation: '2x − 3 = 5^2 = 25 ⇒ 2x = 28 ⇒ x = 14.',
    actions: [
      { id: 'sw_13', label: 'Тумблеры 1 и 3', color: 'emerald', sublabel: '[ON · OFF · ON · OFF]' },
      { id: 'sw_124', label: 'Тумблеры 1, 2 и 4', color: 'amber', sublabel: '[ON · ON · OFF · ON]' },
      { id: 'sw_24', label: 'Тумблеры 2 и 4', color: 'blue', sublabel: '[OFF · ON · OFF · ON]' },
      { id: 'sw_only4', label: 'Только тумблер 4', color: 'red', sublabel: '[OFF · OFF · OFF · ON]' },
    ],
    manualRules: [
      { answerKey: '7', instruction: 'Включить тумблеры 1 и 3 [ON · OFF · ON · OFF]' },
      { answerKey: '11', instruction: 'Включить только тумблер 4 [OFF · OFF · OFF · ON]' },
      { answerKey: '14', instruction: 'Включить тумблеры 1, 2 и 4 [ON · ON · OFF · ON]' },
      { answerKey: '16', instruction: 'Включить тумблеры 2 и 4 [OFF · ON · OFF · ON]' },
    ],
  },

  // ===================== 4. ВЕНТИЛЬ (QM) =====================
  {
    id: 'bm-dial-1',
    type: 'dial',
    paragraphCode: '§ 28',
    serialTag: 'QM-208-P',
    title: 'Вентиль давления',
    mathPrompt: 'Объём куба равен 27. Найдите площадь одной его грани.',
    answerKey: '9',
    correctActionId: 'd_3',
    explanation: 'Ребро a = 3; площадь грани S = 3^2 = 9.',
    actions: [
      { id: 'd_1', label: 'Сектор I (45°)', color: 'emerald', sublabel: 'Минимум' },
      { id: 'd_2', label: 'Сектор II (135°)', color: 'blue', sublabel: 'Рабочий' },
      { id: 'd_3', label: 'Сектор III (225°)', color: 'amber', sublabel: 'Сброс' },
      { id: 'd_4', label: 'Сектор IV (315°)', color: 'red', sublabel: 'Отсечка' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Повернуть вентиль в Сектор I (45°)' },
      { answerKey: '6', instruction: 'Повернуть вентиль в Сектор II (135°)' },
      { answerKey: '9', instruction: 'Повернуть вентиль в Сектор III (225°)' },
      { answerKey: '18', instruction: 'Повернуть вентиль в Сектор IV (315°)' },
    ],
  },
  {
    id: 'bm-dial-2',
    type: 'dial',
    paragraphCode: '§ 81',
    serialTag: 'QM-624-V',
    title: 'Крио-регулятор',
    mathPrompt: 'Найдите точку максимума функции y = −x^2 + 6x − 5.',
    answerKey: '3',
    correctActionId: 'd_2',
    explanation: "y' = −2x + 6 = 0 ⇒ x = 3.",
    actions: [
      { id: 'd_1', label: 'Сектор I (45°)', color: 'emerald', sublabel: 'Контур A' },
      { id: 'd_2', label: 'Сектор II (135°)', color: 'blue', sublabel: 'Контур B' },
      { id: 'd_3', label: 'Сектор III (225°)', color: 'amber', sublabel: 'Контур C' },
      { id: 'd_4', label: 'Сектор IV (315°)', color: 'red', sublabel: 'Блокировка' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Установить вентиль на Сектор IV (315°)' },
      { answerKey: '3', instruction: 'Установить вентиль на Сектор II (135°)' },
      { answerKey: '4', instruction: 'Установить вентиль на Сектор I (45°)' },
      { answerKey: '6', instruction: 'Установить вентиль на Сектор III (225°)' },
    ],
  },

  // ===================== 5. СИМВОЛЫ (LT) =====================
  {
    id: 'bm-sym-1',
    type: 'symbols',
    paragraphCode: '§ 34',
    serialTag: 'LT-315-S',
    title: 'Панель символов',
    mathPrompt: 'Найдите значение выражения: 12 · (sin^2 17° + cos^2 17°).',
    answerKey: '12',
    correctActionId: 'sym_int_delta',
    explanation: 'sin^2 α + cos^2 α = 1 ⇒ 12 · 1 = 12.',
    actions: [
      { id: 'sym_sigma_pi', label: '∑ → π', symbol: '∑ π', color: 'blue' },
      { id: 'sym_int_delta', label: '∫ → Δ', symbol: '∫ Δ', color: 'emerald' },
      { id: 'sym_sqrt_inf', label: '√ → ∞', symbol: '√ ∞', color: 'amber' },
      { id: 'sym_alpha_phi', label: 'α → Φ', symbol: 'α Φ', color: 'red' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Нажать пару символов: ∑ → π' },
      { answerKey: '6', instruction: 'Нажать пару символов: √ → ∞' },
      { answerKey: '12', instruction: 'Нажать пару символов: ∫ → Δ' },
      { answerKey: '24', instruction: 'Нажать пару символов: α → Φ' },
    ],
  },
  {
    id: 'bm-sym-2',
    type: 'symbols',
    paragraphCode: '§ 84',
    serialTag: 'LT-829-N',
    title: 'Матрица глифов',
    mathPrompt: 'Средняя линия трапеции равна 7, одно основание 4. Найдите второе основание.',
    answerKey: '10',
    correctActionId: 'sym_sqrt_inf',
    explanation: '(4 + b) / 2 = 7 ⇒ b = 10.',
    actions: [
      { id: 'sym_sigma_pi', label: '∑ → π', symbol: '∑ π', color: 'blue' },
      { id: 'sym_int_delta', label: '∫ → Δ', symbol: '∫ Δ', color: 'emerald' },
      { id: 'sym_sqrt_inf', label: '√ → ∞', symbol: '√ ∞', color: 'amber' },
      { id: 'sym_alpha_phi', label: 'α → Φ', symbol: 'α Φ', color: 'red' },
    ],
    manualRules: [
      { answerKey: '5', instruction: 'Ввести пару символов: α → Φ' },
      { answerKey: '8', instruction: 'Ввести пару символов: ∑ → π' },
      { answerKey: '10', instruction: 'Ввести пару символов: √ → ∞' },
      { answerKey: '11', instruction: 'Ввести пару символов: ∫ → Δ' },
    ],
  },

  // ===================== 6. КОДОВЫЙ БЛОК (BX) =====================
  {
    id: 'bm-keypad-1',
    type: 'keypad',
    paragraphCode: '§ 39',
    serialTag: 'BX-412-K',
    title: 'Кодовый блок',
    mathPrompt: 'В треугольнике ABC угол C = 90°, AB = 10, sin A = 0,8. Найдите катет BC.',
    answerKey: '8',
    correctActionId: 'kp_407',
    explanation: 'BC = AB · sin A = 10 · 0,8 = 8.',
    actions: [
      { id: 'kp_194', label: 'Код 194', symbol: '194', color: 'slate', sublabel: 'Контур α' },
      { id: 'kp_407', label: 'Код 407', symbol: '407', color: 'emerald', sublabel: 'Контур β' },
      { id: 'kp_628', label: 'Код 628', symbol: '628', color: 'blue', sublabel: 'Контур γ' },
      { id: 'kp_851', label: 'Код 851', symbol: '851', color: 'amber', sublabel: 'Контур δ' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Ввести сервисный код 194' },
      { answerKey: '6', instruction: 'Ввести сервисный код 628' },
      { answerKey: '8', instruction: 'Ввести сервисный код 407' },
      { answerKey: '10', instruction: 'Ввести сервисный код 851' },
    ],
  },
  {
    id: 'bm-keypad-2',
    type: 'keypad',
    paragraphCode: '§ 87',
    serialTag: 'BX-736-D',
    title: 'Шифрозамок',
    mathPrompt: 'Решите уравнение: 2^(x − 1) = 16. Найдите x.',
    answerKey: '5',
    correctActionId: 'kp_730',
    explanation: '2^(x−1) = 2^4 ⇒ x − 1 = 4 ⇒ x = 5.',
    actions: [
      { id: 'kp_215', label: 'Код 215', symbol: '215', color: 'blue', sublabel: 'Линия 1' },
      { id: 'kp_509', label: 'Код 509', symbol: '509', color: 'amber', sublabel: 'Линия 2' },
      { id: 'kp_730', label: 'Код 730', symbol: '730', color: 'emerald', sublabel: 'Линия 3' },
      { id: 'kp_944', label: 'Код 944', symbol: '944', color: 'red', sublabel: 'Линия 4' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Ввести код отключения 215' },
      { answerKey: '4', instruction: 'Ввести код отключения 509' },
      { answerKey: '5', instruction: 'Ввести код отключения 730' },
      { answerKey: '6', instruction: 'Ввести код отключения 944' },
    ],
  },

  // ===================== 7. ПОЛЗУНКИ (HN) =====================
  {
    id: 'bm-sliders-1',
    type: 'sliders',
    paragraphCode: '§ 44',
    serialTag: 'HN-509-H',
    title: 'Реостат-ползунки',
    mathPrompt: 'Вычислите значение выражения: 8^(2/3) + 5^0.',
    answerKey: '5',
    correctActionId: 'sl_70_30',
    explanation: '8^(2/3) = 4; 4 + 1 = 5.',
    actions: [
      { id: 'sl_25_75', label: 'A: 25% · B: 75%', color: 'blue', sublabel: '25|75' },
      { id: 'sl_50_50', label: 'A: 50% · B: 50%', color: 'emerald', sublabel: '50|50' },
      { id: 'sl_70_30', label: 'A: 70% · B: 30%', color: 'amber', sublabel: '70|30' },
      { id: 'sl_90_10', label: 'A: 90% · B: 10%', color: 'red', sublabel: '90|10' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Выставить ползунки A: 25% · B: 75%' },
      { answerKey: '5', instruction: 'Выставить ползунки A: 70% · B: 30%' },
      { answerKey: '7', instruction: 'Выставить ползунки A: 50% · B: 50%' },
      { answerKey: '9', instruction: 'Выставить ползунки A: 90% · B: 10%' },
    ],
  },
  {
    id: 'bm-sliders-2',
    type: 'sliders',
    paragraphCode: '§ 89',
    serialTag: 'HN-827-X',
    title: 'Балансир тока',
    mathPrompt: 'Во сколько раз увеличится площадь круга, если радиус увеличить в 2 раза?',
    answerKey: '4',
    correctActionId: 'sl_25_75',
    explanation: 'S = πR^2 ⇒ при росте R в 2 раза площадь растёт в 4 раза.',
    actions: [
      { id: 'sl_25_75', label: 'A: 25% · B: 75%', color: 'blue', sublabel: '25|75' },
      { id: 'sl_50_50', label: 'A: 50% · B: 50%', color: 'emerald', sublabel: '50|50' },
      { id: 'sl_70_30', label: 'A: 70% · B: 30%', color: 'amber', sublabel: '70|30' },
      { id: 'sl_90_10', label: 'A: 90% · B: 10%', color: 'red', sublabel: '90|10' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Выставить ползунки A: 50% · B: 50%' },
      { answerKey: '4', instruction: 'Выставить ползунки A: 25% · B: 75%' },
      { answerKey: '6', instruction: 'Выставить ползунки A: 90% · B: 10%' },
      { answerKey: '8', instruction: 'Выставить ползунки A: 70% · B: 30%' },
    ],
  },

  // ===================== 8. ПРЕДОХРАНИТЕЛИ (GP) =====================
  {
    id: 'bm-fuse-1',
    type: 'fuse',
    paragraphCode: '§ 48',
    serialTag: 'GP-614-F',
    title: 'Колодка предохранителей',
    mathPrompt: 'Вычислите значение выражения: log_3(54) − log_3(2).',
    answerKey: '3',
    correctActionId: 'fs_b',
    explanation: 'log_3(54/2) = log_3(27) = 3.',
    actions: [
      { id: 'fs_a', label: 'Извлечь патрон F-1 (5А)', color: 'red', sublabel: '5А' },
      { id: 'fs_b', label: 'Извлечь патрон F-2 (10А)', color: 'amber', sublabel: '10А' },
      { id: 'fs_c', label: 'Извлечь патрон F-3 (15А)', color: 'blue', sublabel: '15А' },
      { id: 'fs_d', label: 'Извлечь патрон F-4 (20А)', color: 'emerald', sublabel: '20А' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Извлечь патрон F-1 (5А)' },
      { answerKey: '3', instruction: 'Извлечь патрон F-2 (10А)' },
      { answerKey: '4', instruction: 'Извлечь патрон F-3 (15А)' },
      { answerKey: '9', instruction: 'Извлечь патрон F-4 (20А)' },
    ],
  },
  {
    id: 'bm-fuse-2',
    type: 'fuse',
    paragraphCode: '§ 91',
    serialTag: 'GP-931-Z',
    title: 'Высоковольтный шунт',
    mathPrompt: 'В сборнике 25 билетов, в 5 есть логарифмы. Во сколько раз больше билетов без них?',
    answerKey: '4',
    correctActionId: 'fs_d',
    explanation: 'Без темы 20 билетов; 20 / 5 = 4.',
    actions: [
      { id: 'fs_a', label: 'Извлечь патрон F-1 (5А)', color: 'red', sublabel: '5А' },
      { id: 'fs_b', label: 'Извлечь патрон F-2 (10А)', color: 'amber', sublabel: '10А' },
      { id: 'fs_c', label: 'Извлечь патрон F-3 (15А)', color: 'blue', sublabel: '15А' },
      { id: 'fs_d', label: 'Извлечь патрон F-4 (20А)', color: 'emerald', sublabel: '20А' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Извлечь патрон F-3 (15А)' },
      { answerKey: '4', instruction: 'Извлечь патрон F-4 (20А)' },
      { answerKey: '5', instruction: 'Извлечь патрон F-1 (5А)' },
      { answerKey: '6', instruction: 'Извлечь патрон F-2 (10А)' },
    ],
  },

  // ===================== 9. ЧАСТОТА (RF) =====================
  {
    id: 'bm-freq-1',
    type: 'frequency',
    paragraphCode: '§ 53',
    serialTag: 'RF-708-W',
    title: 'Радиодетонатор',
    mathPrompt: 'Найдите значение производной f(x) = x^3 − 4x в точке x_0 = 2.',
    answerKey: '8',
    correctActionId: 'fr_104',
    explanation: "f'(x) = 3x^2 − 4 ⇒ f'(2) = 12 − 4 = 8.",
    actions: [
      { id: 'fr_88', label: '88.5 МГц', color: 'blue', sublabel: 'Канал L' },
      { id: 'fr_96', label: '96.2 МГц', color: 'amber', sublabel: 'Канал M' },
      { id: 'fr_104', label: '104.8 МГц', color: 'emerald', sublabel: 'Канал H' },
      { id: 'fr_112', label: '112.0 МГц', color: 'red', sublabel: 'Канал X' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Настроить глушилку на 88.5 МГц' },
      { answerKey: '6', instruction: 'Настроить глушилку на 96.2 МГц' },
      { answerKey: '8', instruction: 'Настроить глушилку на 104.8 МГц' },
      { answerKey: '12', instruction: 'Настроить глушилку на 112.0 МГц' },
    ],
  },
  {
    id: 'bm-freq-2',
    type: 'frequency',
    paragraphCode: '§ 93',
    serialTag: 'RF-942-Q',
    title: 'Приёмник сигнала',
    mathPrompt: 'Найдите корень уравнения \\sqrt{x + 9} = 5.',
    answerKey: '16',
    correctActionId: 'fr_96',
    explanation: 'x + 9 = 25 ⇒ x = 16.',
    actions: [
      { id: 'fr_88', label: '88.5 МГц', color: 'blue', sublabel: 'Канал L' },
      { id: 'fr_96', label: '96.2 МГц', color: 'amber', sublabel: 'Канал M' },
      { id: 'fr_104', label: '104.8 МГц', color: 'emerald', sublabel: 'Канал H' },
      { id: 'fr_112', label: '112.0 МГц', color: 'red', sublabel: 'Канал X' },
    ],
    manualRules: [
      { answerKey: '14', instruction: 'Настроить глушилку на 88.5 МГц' },
      { answerKey: '16', instruction: 'Настроить глушилку на 96.2 МГц' },
      { answerKey: '25', instruction: 'Настроить глушилку на 112.0 МГц' },
      { answerKey: '34', instruction: 'Настроить глушилку на 104.8 МГц' },
    ],
  },

  // ===================== 10. КЛАПАНЫ (CL) =====================
  {
    id: 'bm-valve-1',
    type: 'valve',
    paragraphCode: '§ 57',
    serialTag: 'CL-805-B',
    title: 'Пневмоклапаны',
    mathPrompt: 'Диагонали ромба равны 6 и 8. Найдите сторону ромба.',
    answerKey: '5',
    correctActionId: 'vl_c',
    explanation: 'Половины диагоналей 3 и 4 ⇒ сторона \\sqrt{3^2 + 4^2} = 5.',
    actions: [
      { id: 'vl_a', label: 'Стравить контур N₂', color: 'blue', sublabel: 'Азот' },
      { id: 'vl_b', label: 'Стравить контур CO₂', color: 'slate', sublabel: 'Углекислота' },
      { id: 'vl_c', label: 'Стравить контур Ar', color: 'emerald', sublabel: 'Аргон' },
      { id: 'vl_d', label: 'Стравить контур O₂', color: 'red', sublabel: 'Кислород' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Открыть клапан сброса N₂ (Азот)' },
      { answerKey: '5', instruction: 'Открыть клапан сброса Ar (Аргон)' },
      { answerKey: '7', instruction: 'Открыть клапан сброса CO₂ (Углекислота)' },
      { answerKey: '10', instruction: 'Открыть клапан сброса O₂ (Кислород)' },
    ],
  },
  {
    id: 'bm-valve-2',
    type: 'valve',
    paragraphCode: '§ 96',
    serialTag: 'CL-919-J',
    title: 'Гидрозатвор',
    mathPrompt: 'Найдите значение выражения: \\frac{9 · log_3(27)}{3}.',
    answerKey: '9',
    correctActionId: 'vl_a',
    explanation: 'log_3(27) = 3 ⇒ 9 · 3 / 3 = 9.',
    actions: [
      { id: 'vl_a', label: 'Стравить контур N₂', color: 'blue', sublabel: 'Азот' },
      { id: 'vl_b', label: 'Стравить контур CO₂', color: 'slate', sublabel: 'Углекислота' },
      { id: 'vl_c', label: 'Стравить контур Ar', color: 'emerald', sublabel: 'Аргон' },
      { id: 'vl_d', label: 'Стравить контур O₂', color: 'red', sublabel: 'Кислород' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Открыть клапан сброса O₂ (Кислород)' },
      { answerKey: '6', instruction: 'Открыть клапан сброса CO₂ (Углекислота)' },
      { answerKey: '9', instruction: 'Открыть клапан сброса N₂ (Азот)' },
      { answerKey: '12', instruction: 'Открыть клапан сброса Ar (Аргон)' },
    ],
  },
];

const ALL_BOMB_MODULE_TYPES: BombModuleType[] = [
  'wires',
  'button',
  'switches',
  'dial',
  'symbols',
  'keypad',
  'sliders',
  'fuse',
  'frequency',
  'valve',
];

function shufflePick<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const SEAL_POOL: Array<{ color: BombCasingInfo['sealColor']; label: string }> = [
  { color: 'red', label: 'КРАСНАЯ' },
  { color: 'blue', label: 'СИНЯЯ' },
  { color: 'amber', label: 'ЖЁЛТАЯ' },
  { color: 'emerald', label: 'ЗЕЛЁНАЯ' },
];

const SERIAL_LETTERS = 'ABCDEFGHKMNPRSTVWXZ';

export function generateBombCasing(): BombCasingInfo {
  const l1 = SERIAL_LETTERS[Math.floor(Math.random() * SERIAL_LETTERS.length)];
  const l2 = SERIAL_LETTERS[Math.floor(Math.random() * SERIAL_LETTERS.length)];
  const d1 = Math.floor(Math.random() * 9) + 1;
  const d2 = Math.floor(Math.random() * 10);
  const d3 = Math.floor(Math.random() * 10);
  const lastDigit = Math.floor(Math.random() * 10);
  const serialNumber = `${d1}${l1}${d2}-${l2}${d3}${lastDigit}`;

  const batteries = 1 + Math.floor(Math.random() * 4); // 1..4
  const indRule =
    BOMB_INDICATOR_RULES[Math.floor(Math.random() * BOMB_INDICATOR_RULES.length)];
  const seal = SEAL_POOL[Math.floor(Math.random() * SEAL_POOL.length)];

  return {
    serialNumber,
    serialLastDigitEven: lastDigit % 2 === 0,
    batteries,
    indicator: indRule.code,
    indicatorColor: indRule.color,
    indicatorColorLabel: indRule.colorLabel,
    sealColor: seal.color,
    sealLabel: seal.label,
  };
}

function buildManualInstructionForAction(
  type: BombModuleType,
  act: BombActionOption
): string {
  switch (type) {
    case 'wires':
      return act.label;
    case 'button': {
      const low = act.label.toLowerCase();
      const capMatch = act.label.match(/«([^»]+)»/);
      const cap = capMatch ? `«${capMatch[1]}»` : act.label;
      const colorWord: Record<NonNullable<BombActionOption['color']>, string> = {
        red: 'красную',
        blue: 'синюю',
        amber: 'жёлтую',
        emerald: 'зелёную',
        slate: 'серую',
      };
      const cw = act.color ? `${colorWord[act.color]} ` : '';
      if (low.includes('дважды')) return `Дважды нажать ${cw}кнопку ${cap}`;
      if (low.includes('зажать')) return `Зажать ${cw}кнопку ${cap} (1 сек)`;
      return `Нажать ${cw}кнопку ${cap}`;
    }
    case 'switches':
      return `Поднять ${act.label.toLowerCase()} ${act.sublabel || ''}`.trim();
    case 'dial':
      return `Повернуть вентиль в ${act.label}`;
    case 'symbols':
      return `Ввести пару символов: ${act.label}`;
    case 'keypad':
      return `Ввести сервисный код ${act.symbol || act.id.replace(/^kp_/, '')}`;
    case 'sliders':
      return `Выставить ползунки ${act.label}`;
    case 'fuse':
      return act.label;
    case 'frequency':
      return `Настроить глушилку на ${act.label}`;
    case 'valve': {
      const gas = act.label.replace(/^Стравить\s+контур\s+/i, '');
      return `Открыть клапан сброса ${gas}${act.sublabel ? ` (${act.sublabel})` : ''}`;
    }
  }
}

function generateFreshKeypadActions(): BombActionOption[] {
  const codes = new Set<number>();
  while (codes.size < 4) {
    codes.add(102 + Math.floor(Math.random() * 885));
  }
  const sorted = Array.from(codes).sort((a, b) => a - b);
  const colors: Array<NonNullable<BombActionOption['color']>> = ['blue', 'emerald', 'amber', 'red'];
  const lines = ['Контур α', 'Контур β', 'Контур γ', 'Контур δ'];
  return sorted.map((code, idx) => ({
    id: `kp_${code}`,
    label: `Код ${code}`,
    symbol: String(code),
    color: colors[idx],
    sublabel: lines[idx],
  }));
}

function buildSynchronizedManualRules(
  type: BombModuleType,
  actions: BombActionOption[],
  correctActionId: string,
  trueAnswer: number
): BombManualRule[] {
  const safeTrue = Math.max(2, Math.round(trueAnswer));
  const candidateOffsets = shufflePick([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8]);
  const decoyKeys: number[] = [];
  for (const delta of candidateOffsets) {
    if (decoyKeys.length >= actions.length - 1) break;
    const candidate = safeTrue + delta;
    if (candidate >= 2 && candidate !== safeTrue && !decoyKeys.includes(candidate)) {
      decoyKeys.push(candidate);
    }
  }
  let extra = safeTrue + 9;
  while (decoyKeys.length < actions.length - 1) {
    if (!decoyKeys.includes(extra) && extra !== safeTrue) {
      decoyKeys.push(extra);
    }
    extra += 2;
  }

  let decoyIdx = 0;
  const rules: BombManualRule[] = actions.map((act) => {
    const key = act.id === correctActionId ? safeTrue : decoyKeys[decoyIdx++];
    return {
      answerKey: String(key),
      instruction: buildManualInstructionForAction(type, act),
    };
  });

  return rules.sort((a, b) => Number(a.answerKey) - Number(b.answerKey));
}

function pickDiverseUnusedBombTasks(
  count: number,
  usedMathTaskIds?: Set<string>
): BombMathTask[] {
  const used = usedMathTaskIds ?? new Set<string>();
  const available = shufflePick(BOMB_MATH_TASK_BANK.filter((t) => !used.has(t.id)));
  const picked: BombMathTask[] = [];
  const topicsUsedInRound = new Set<string>();

  // Pass 1: maximize topic diversity within the same bomb
  for (const task of available) {
    if (picked.length >= count) break;
    if (!topicsUsedInRound.has(task.topic)) {
      picked.push(task);
      topicsUsedInRound.add(task.topic);
      used.add(task.id);
    }
  }

  // Pass 2: fill any remaining slots from unused curated tasks
  for (const task of available) {
    if (picked.length >= count) break;
    if (!used.has(task.id)) {
      picked.push(task);
      used.add(task.id);
    }
  }

  // Pass 3: procedural ЕГЭ task fallback so tasks NEVER repeat even after 64+ sectors!
  let genCounter = used.size + 1;
  while (picked.length < count) {
    const proc = generateProceduralBombTask(genCounter++);
    if (!used.has(proc.id)) {
      picked.push(proc);
      used.add(proc.id);
    }
  }

  return picked;
}

/**
 * Generates a diverse set of bomb sectors for a round (mixing up to 10 unique compartment types).
 * Assigns each sector a unique 3-axis coordinate triple (xBand, yHalf, hHalf) out of 16 reachable
 * Amino-Acid Matrix cells so there are ZERO collisions and NO fixed type-to-prefix mapping!
 * Cipher format: XY-AAA-H (e.g. BK-418-W).
 */
export function selectBombModulesForRound(
  requestedCount = 0,
  usedTemplateIds?: Set<string>,
  usedMathTaskIds?: Set<string>
): BombModuleTemplate[] {
  const targetCount =
    requestedCount === 0
      ? 5 + Math.floor(Math.random() * 4) // random 5..8
      : Math.min(10, Math.max(3, Math.floor(requestedCount)));

  const typesOrder = shufflePick(ALL_BOMB_MODULE_TYPES);
  const freshTasks = pickDiverseUnusedBombTasks(targetCount, usedMathTaskIds);

  // Build all 16 unique (xBand, yHalf, hHalf) coordinate slots and shuffle them
  const coordSlots: Array<{ xBand: 0 | 1 | 2 | 3; yHalf: 0 | 1; hHalf: 0 | 1 }> = [];
  for (const xb of [0, 1, 2, 3] as const) {
    for (const yh of [0, 1] as const) {
      for (const hh of [0, 1] as const) {
        coordSlots.push({ xBand: xb, yHalf: yh, hHalf: hh });
      }
    }
  }
  const pickedCoords = shufflePick(coordSlots);

  const chosen: BombModuleTemplate[] = [];

  for (const t of typesOrder) {
    if (chosen.length >= targetCount) break;
    const candidates = BOMB_MODULE_TEMPLATES.filter((m) => m.type === t);
    const fresh = usedTemplateIds
      ? candidates.filter((m) => !usedTemplateIds.has(m.id))
      : candidates;
    const pool = fresh.length > 0 ? fresh : candidates;
    const pick = shufflePick(pool)[0];
    const task = freshTasks[chosen.length];
    const coord = pickedCoords[chosen.length];

    if (pick && task && coord) {
      usedTemplateIds?.add(pick.id);
      const xLetters = BOMB_X_BANDS[coord.xBand].letters;
      const yLetters = BOMB_Y_HALVES[coord.yHalf].letters;
      const hLetters = BOMB_H_HALVES[coord.hHalf].letters;

      const xChar = xLetters[Math.floor(Math.random() * xLetters.length)];
      const yChar = yLetters[Math.floor(Math.random() * yLetters.length)];
      const num = 100 + Math.floor(Math.random() * 899);
      const hChar = hLetters[Math.floor(Math.random() * hLetters.length)];

      // Fresh randomized PINs for keypad sectors, standard physical hardware actions for others
      const actions = t === 'keypad' ? generateFreshKeypadActions() : pick.actions;
      // Randomize which of the 4 hardware actions is the winning solution for this round!
      const correctAction = shufflePick(actions)[0];
      const synchronizedRules = buildSynchronizedManualRules(
        t,
        actions,
        correctAction.id,
        task.answer
      );

      chosen.push({
        ...pick,
        serialTag: `${xChar}${yChar}-${num}-${hChar}`,
        mathPrompt: task.prompt,
        answerKey: String(task.answer),
        correctActionId: correctAction.id,
        explanation: task.explanation,
        actions,
        manualRules: synchronizedRules,
      });
    }
  }

  return chosen;
}

/**
 * Builds the 4 × 4 × 4 (64-cell) Amino-Acid / Genetic-Codon Decoding Matrix (Таблица 1).
 * - Left Axis: 1st cipher letter X ('A–F', 'G–M', 'N–S', 'T–Z')
 * - Top Axis: 2nd cipher letter Y ('A–M' / 'N–Z') × S/N last-digit parity
 * - Right Axis: trailing cipher letter H ('A–M' / 'N–Z') × Batteries ('1–2 бат.' / '3–4 бат.')
 *
 * Every active sector's (xBand, topCol, rightSubRow) cell holds its true paragraphCode,
 * while inactive cells hold realistic decoy paragraphs (including sibling decoys of active modules).
 */
export function buildBombCodonTable(
  activeModules: BombModuleTemplate[],
  casing: BombCasingInfo
): BombCodonGroup[] {
  const allParagraphs = BOMB_MODULE_TEMPLATES.map((t) => t.paragraphCode);

  const groups: BombCodonGroup[] = BOMB_X_BANDS.map((band) => {
    const decoyPool = shufflePick([...allParagraphs, ...allParagraphs]);
    let ptr = 0;
    const nextDecoy = () => decoyPool[ptr++ % decoyPool.length];
    return {
      xBandIndex: band.index,
      xBandLabel: band.label,
      subRows: [
        [nextDecoy(), nextDecoy(), nextDecoy(), nextDecoy()],
        [nextDecoy(), nextDecoy(), nextDecoy(), nextDecoy()],
        [nextDecoy(), nextDecoy(), nextDecoy(), nextDecoy()],
        [nextDecoy(), nextDecoy(), nextDecoy(), nextDecoy()],
      ],
    };
  });

  // Track occupied true cells so sibling decoys never overwrite a live sector's true cell
  const occupiedKeys = new Set<string>();
  const activePlacements = activeModules.map((mod) => {
    const coords = getCodonCoordinates(mod.serialTag, casing);
    occupiedKeys.add(`${coords.xBand}:${coords.rightSubRow}:${coords.topCol}`);
    return { mod, coords };
  });

  // First inject sibling decoys into nearby wrong-parity / wrong-battery cells for KTANE misdirection
  for (const { mod, coords } of activePlacements) {
    const sibling = BOMB_MODULE_TEMPLATES.find(
      (t) => t.type === mod.type && t.paragraphCode !== mod.paragraphCode
    );
    if (!sibling) continue;
    const wrongSnCol = ((coords.topCol + 2) % 4) as 0 | 1 | 2 | 3;
    const wrongBatRow = ((coords.rightSubRow + 2) % 4) as 0 | 1 | 2 | 3;
    if (!occupiedKeys.has(`${coords.xBand}:${coords.rightSubRow}:${wrongSnCol}`)) {
      groups[coords.xBand].subRows[coords.rightSubRow][wrongSnCol] = sibling.paragraphCode;
    }
    if (!occupiedKeys.has(`${coords.xBand}:${wrongBatRow}:${coords.topCol}`)) {
      groups[coords.xBand].subRows[wrongBatRow][coords.topCol] = sibling.paragraphCode;
    }
  }

  // Finally stamp every active sector's true paragraphCode at its exact 3-axis coordinate
  for (const { mod, coords } of activePlacements) {
    groups[coords.xBand].subRows[coords.rightSubRow][coords.topCol] = mod.paragraphCode;
  }

  return groups;
}

/**
 * Builds the COMPLETE 20-paragraph KTANE Field Manual sorted numerically by paragraphCode (§ 14 .. § 96).
 * Active modules inject their dynamically synchronized rules (matching their fresh non-repeating math tasks
 * and randomized correct actions), while inactive decoy paragraphs receive fresh plausible randomized rules.
 * Every rule's answerKey is shifted by the bomb's lit indicator offset (SIG=0, CAR=+1, FRK=-1, BOB=+2).
 */
export function buildBombFullManual(
  activeModules: BombModuleTemplate[],
  casing: BombCasingInfo
): BombManualSection[] {
  const offset = getIndicatorOffset(casing.indicator);
  const activeById = new Map<string, BombModuleTemplate>();
  for (const mod of activeModules) {
    activeById.set(mod.id, mod);
  }

  return [...BOMB_MODULE_TEMPLATES]
    .sort((a, b) => {
      const na = parseInt(a.paragraphCode.replace(/\D/g, ''), 10) || 0;
      const nb = parseInt(b.paragraphCode.replace(/\D/g, ''), 10) || 0;
      return na - nb;
    })
    .map((tpl) => {
      const liveMod = activeById.get(tpl.id);
      let baseRules: BombManualRule[];
      if (liveMod) {
        baseRules = liveMod.manualRules;
      } else {
        const decoyActions = tpl.type === 'keypad' ? generateFreshKeypadActions() : tpl.actions;
        baseRules = buildSynchronizedManualRules(
          tpl.type,
          decoyActions,
          decoyActions[0].id,
          4 + Math.floor(Math.random() * 14)
        );
      }

      return {
        paragraphCode: tpl.paragraphCode,
        moduleId: tpl.id,
        type: tpl.type,
        title: tpl.title,
        rules: baseRules.map((rule) => {
          const numeric = Number(rule.answerKey);
          const shiftedKey = Number.isFinite(numeric) ? String(numeric + offset) : rule.answerKey;
          return {
            answerKey: shiftedKey,
            instruction: rule.instruction,
          };
        }),
      };
    });
}
