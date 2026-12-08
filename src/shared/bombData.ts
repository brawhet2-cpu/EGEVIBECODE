import {
  BombActionOption,
  BombManualRule,
  BombModuleType,
} from './types';

export interface BombModuleTemplate {
  id: string;
  type: BombModuleType;
  serialTag: string;
  title: string;
  mathPrompt: string;
  answerKey: string;
  correctActionId: string;
  explanation: string;
  actions: BombActionOption[];
  manualRules: BombManualRule[];
}

export const BOMB_MODULE_TEMPLATES: BombModuleTemplate[] = [
  // ===================== 1. ПРОВОДА (WIRES) =====================
  {
    id: 'bm-wires-1',
    type: 'wires',
    serialTag: 'PR-04',
    title: 'Коммутатор проводов [PR-04]',
    mathPrompt: 'Найдите значение выражения: log_2(192) − log_2(3).',
    answerKey: '6',
    correctActionId: 'w_green',
    explanation: 'log₂(192/3) = log₂(64) = 6.',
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
    serialTag: 'PR-11',
    title: 'Шина проводов [PR-11]',
    mathPrompt: 'Решите уравнение: √(3x + 1) = 4. Найдите x.',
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
  {
    id: 'bm-wires-3',
    type: 'wires',
    serialTag: 'PR-19',
    title: 'Жгут детонатора [PR-19]',
    mathPrompt: 'В треугольнике ABC угол C = 90°, AB = 10, sin A = 0,8. Найдите катет BC.',
    answerKey: '8',
    correctActionId: 'w_red_pair',
    explanation: 'BC = AB · sin A = 10 · 0,8 = 8.',
    actions: [
      { id: 'w_red_pair', label: 'Перерезать 2 соседних красных провода', color: 'red' },
      { id: 'w_amber', label: 'Перерезать жёлтый провод', color: 'amber' },
      { id: 'w_green', label: 'Перерезать зелёный провод', color: 'emerald' },
      { id: 'w_blue_pair', label: 'Перерезать 2 соседних синих провода', color: 'blue' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Перерезать жёлтый провод' },
      { answerKey: '6', instruction: 'Перерезать 2 соседних синих провода' },
      { answerKey: '8', instruction: 'Перерезать 2 соседних красных провода' },
      { answerKey: '10', instruction: 'Перерезать зелёный провод' },
    ],
  },
  {
    id: 'bm-wires-4',
    type: 'wires',
    serialTag: 'PR-27',
    title: 'Кабель-мост [PR-27]',
    mathPrompt: 'Решите уравнение: 2^(x − 1) = 16. Найдите x.',
    answerKey: '5',
    correctActionId: 'w_amber',
    explanation: '2^(x−1) = 2⁴ ⇒ x − 1 = 4 ⇒ x = 5.',
    actions: [
      { id: 'w_blue_pair', label: 'Перерезать синий кабель и соседний с ним', color: 'blue' },
      { id: 'w_red_pair', label: 'Перерезать 2 красных провода', color: 'red' },
      { id: 'w_amber', label: 'Перерезать жёлтый управляющий провод', color: 'amber' },
      { id: 'w_green', label: 'Перерезать зелёный провод', color: 'emerald' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Перерезать 2 красных провода' },
      { answerKey: '4', instruction: 'Перерезать зелёный провод' },
      { answerKey: '5', instruction: 'Перерезать жёлтый управляющий провод' },
      { answerKey: '6', instruction: 'Перерезать синий кабель и соседний с ним' },
    ],
  },

  // ===================== 2. КНОПКИ (BUTTON) =====================
  {
    id: 'bm-button-1',
    type: 'button',
    serialTag: 'KN-02',
    title: 'Пульт импульса [KN-02]',
    mathPrompt: 'Найдите значение производной функции f(x) = x² + 3x − 7 в точке x_0 = 2.',
    answerKey: '7',
    correctActionId: 'b_reset_twice',
    explanation: "f'(x) = 2x + 3 ⇒ f'(2) = 4 + 3 = 7.",
    actions: [
      { id: 'b_stop', label: 'Нажать кнопку «СТОП»', color: 'red', sublabel: 'Красный корпус' },
      { id: 'b_reset_twice', label: 'Дважды нажать «СБРОС»', color: 'blue', sublabel: 'Двойной клик' },
      { id: 'b_hold_amber', label: 'Зажать жёлтую кнопку «ТЕСТ»', color: 'amber', sublabel: 'Сброс заряда' },
      { id: 'b_green_pulse', label: 'Нажать «ШУНТ» один раз', color: 'emerald', sublabel: 'Зелёный контакт' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Нажать кнопку «СТОП»' },
      { answerKey: '5', instruction: 'Нажать «ШУНТ» один раз' },
      { answerKey: '7', instruction: 'Дважды нажать «СБРОС»' },
      { answerKey: '9', instruction: 'Зажать жёлтую кнопку «ТЕСТ»' },
    ],
  },
  {
    id: 'bm-button-2',
    type: 'button',
    serialTag: 'KN-08',
    title: 'Клавиша блокировки [KN-08]',
    mathPrompt: 'Найдите площадь трапеции с основаниями 5 и 11 и высотой 4, делённую на 8.',
    answerKey: '4',
    correctActionId: 'b_stop',
    explanation: 'S = ((5 + 11) / 2) · 4 = 32; 32 / 8 = 4.',
    actions: [
      { id: 'b_stop', label: 'Нажать красную кнопку «СТОП»', color: 'red', sublabel: 'Аварийная' },
      { id: 'b_reset_twice', label: 'Дважды нажать «СБРОС»', color: 'blue', sublabel: 'Импульсная' },
      { id: 'b_green_pulse', label: 'Нажать зелёную кнопку «ПУСК-0»', color: 'emerald', sublabel: 'Обход' },
      { id: 'b_hold_amber', label: 'Нажать жёлтую кнопку «РАЗРЯД»', color: 'amber', sublabel: 'Контур B' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Дважды нажать «СБРОС»' },
      { answerKey: '4', instruction: 'Нажать красную кнопку «СТОП»' },
      { answerKey: '6', instruction: 'Нажать зелёную кнопку «ПУСК-0»' },
      { answerKey: '8', instruction: 'Нажать жёлтую кнопку «РАЗРЯД»' },
    ],
  },
  {
    id: 'bm-button-3',
    type: 'button',
    serialTag: 'KN-15',
    title: 'Реле контакта [KN-15]',
    mathPrompt: 'Вычислите значение выражения: (9 · log_3(27)) / 3.',
    answerKey: '9',
    correctActionId: 'b_green_pulse',
    explanation: 'log₃(27) = 3 ⇒ 9 · 3 / 3 = 9.',
    actions: [
      { id: 'b_hold_amber', label: 'Нажать кнопку «КОНТРОЛЬ»', color: 'amber', sublabel: 'Жёлтый блок' },
      { id: 'b_stop', label: 'Нажать кнопку «СТОП»', color: 'red', sublabel: 'Красный блок' },
      { id: 'b_green_pulse', label: 'Нажать зелёную кнопку «ШУНТ»', color: 'emerald', sublabel: 'Зелёный блок' },
      { id: 'b_reset_twice', label: 'Дважды нажать «СБРОС»', color: 'blue', sublabel: 'Синий блок' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Нажать кнопку «СТОП»' },
      { answerKey: '6', instruction: 'Дважды нажать «СБРОС»' },
      { answerKey: '9', instruction: 'Нажать зелёную кнопку «ШУНТ»' },
      { answerKey: '12', instruction: 'Нажать кнопку «КОНТРОЛЬ»' },
    ],
  },

  // ===================== 3. ТУМБЛЕРЫ (SWITCHES) =====================
  {
    id: 'bm-switches-1',
    type: 'switches',
    serialTag: 'TM-05',
    title: 'Блок тумблеров [TM-05]',
    mathPrompt: 'Даны векторы \\vec{a}(4; −1) и \\vec{b}(3; 9). Найдите их скалярное произведение \\vec{a} · \\vec{b}.',
    answerKey: '3',
    correctActionId: 'sw_13',
    explanation: '4·3 + (−1)·9 = 12 − 9 = 3.',
    actions: [
      { id: 'sw_13', label: 'Поднять тумблеры 1 и 3', color: 'emerald', sublabel: '[ON · OFF · ON · OFF]' },
      { id: 'sw_24', label: 'Поднять тумблеры 2 и 4', color: 'blue', sublabel: '[OFF · ON · OFF · ON]' },
      { id: 'sw_124', label: 'Поднять тумблеры 1, 2 и 4', color: 'amber', sublabel: '[ON · ON · OFF · ON]' },
      { id: 'sw_only4', label: 'Поднять только тумблер 4', color: 'red', sublabel: '[OFF · OFF · OFF · ON]' },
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
    serialTag: 'TM-14',
    title: 'Щиток питания [TM-14]',
    mathPrompt: 'Решите уравнение: log_5(2x − 3) = 2. Найдите x.',
    answerKey: '14',
    correctActionId: 'sw_124',
    explanation: '2x − 3 = 5² = 25 ⇒ 2x = 28 ⇒ x = 14.',
    actions: [
      { id: 'sw_13', label: 'Включить тумблеры 1 и 3', color: 'emerald', sublabel: '[ON · OFF · ON · OFF]' },
      { id: 'sw_124', label: 'Включить тумблеры 1, 2 и 4', color: 'amber', sublabel: '[ON · ON · OFF · ON]' },
      { id: 'sw_24', label: 'Включить тумблеры 2 и 4', color: 'blue', sublabel: '[OFF · ON · OFF · ON]' },
      { id: 'sw_only4', label: 'Включить только тумблер 4', color: 'red', sublabel: '[OFF · OFF · OFF · ON]' },
    ],
    manualRules: [
      { answerKey: '7', instruction: 'Включить тумблеры 1 и 3 [ON · OFF · ON · OFF]' },
      { answerKey: '11', instruction: 'Включить только тумблер 4 [OFF · OFF · OFF · ON]' },
      { answerKey: '14', instruction: 'Включить тумблеры 1, 2 и 4 [ON · ON · OFF · ON]' },
      { answerKey: '16', instruction: 'Включить тумблеры 2 и 4 [OFF · ON · OFF · ON]' },
    ],
  },
  {
    id: 'bm-switches-3',
    type: 'switches',
    serialTag: 'TM-21',
    title: 'Матрица ключей [TM-21]',
    mathPrompt: 'В сборнике 25 билетов, в 5 из них есть вопрос по логарифмам. Во сколько раз больше билетов БЕЗ этого вопроса, чем с ним?',
    answerKey: '4',
    correctActionId: 'sw_24',
    explanation: 'Без вопроса 25 − 5 = 20 билетов; 20 / 5 = 4.',
    actions: [
      { id: 'sw_only4', label: 'Оставить только тумблер 4', color: 'red', sublabel: '[OFF · OFF · OFF · ON]' },
      { id: 'sw_24', label: 'Включить тумблеры 2 и 4', color: 'blue', sublabel: '[OFF · ON · OFF · ON]' },
      { id: 'sw_13', label: 'Включить тумблеры 1 и 3', color: 'emerald', sublabel: '[ON · OFF · ON · OFF]' },
      { id: 'sw_124', label: 'Включить тумблеры 1, 2 и 4', color: 'amber', sublabel: '[ON · ON · OFF · ON]' },
    ],
    manualRules: [
      { answerKey: '3', instruction: 'Оставить только тумблер 4 [OFF · OFF · OFF · ON]' },
      { answerKey: '4', instruction: 'Включить тумблеры 2 и 4 [OFF · ON · OFF · ON]' },
      { answerKey: '5', instruction: 'Включить тумблеры 1 и 3 [ON · OFF · ON · OFF]' },
      { answerKey: '6', instruction: 'Включить тумблеры 1, 2 и 4 [ON · ON · OFF · ON]' },
    ],
  },

  // ===================== 4. ВЕНТИЛЬ / ДИСК ДАВЛЕНИЯ (DIAL) =====================
  {
    id: 'bm-dial-1',
    type: 'dial',
    serialTag: 'VN-03',
    title: 'Вентиль давления [VN-03]',
    mathPrompt: 'Объём куба равен 27. Найдите площадь одной его грани.',
    answerKey: '9',
    correctActionId: 'd_3',
    explanation: 'Ребро куба a = ∛27 = 3; площадь грани S = 3² = 9.',
    actions: [
      { id: 'd_1', label: 'Сектор I (45°)', color: 'emerald', sublabel: 'Минимум' },
      { id: 'd_2', label: 'Сектор II (135°)', color: 'blue', sublabel: 'Рабочий' },
      { id: 'd_3', label: 'Сектор III (225°)', color: 'amber', sublabel: 'Сброс' },
      { id: 'd_4', label: 'Сектор IV (315°)', color: 'red', sublabel: 'Стоп' },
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
    serialTag: 'VN-16',
    title: 'Крио-регулятор [VN-16]',
    mathPrompt: 'Найдите точку максимума функции y = −x² + 6x − 5.',
    answerKey: '3',
    correctActionId: 'd_2',
    explanation: "y' = −2x + 6 = 0 ⇒ x = 3 (ветви вниз — максимум).",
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
  {
    id: 'bm-dial-3',
    type: 'dial',
    serialTag: 'VN-22',
    title: 'Барометр-лимб [VN-22]',
    mathPrompt: 'Вычислите значение выражения: 8^(2/3) + 5⁰.',
    answerKey: '5',
    correctActionId: 'd_4',
    explanation: '8^(2/3) = (∛8)² = 2² = 4; 4 + 1 = 5.',
    actions: [
      { id: 'd_1', label: 'Сектор I (45°)', color: 'emerald', sublabel: 'Низкий' },
      { id: 'd_2', label: 'Сектор II (135°)', color: 'blue', sublabel: 'Средний' },
      { id: 'd_3', label: 'Сектор III (225°)', color: 'amber', sublabel: 'Сброс' },
      { id: 'd_4', label: 'Сектор IV (315°)', color: 'red', sublabel: 'Отсечка' },
    ],
    manualRules: [
      { answerKey: '4', instruction: 'Повернуть лимб на Сектор I (45°)' },
      { answerKey: '5', instruction: 'Повернуть лимб на Сектор IV (315°)' },
      { answerKey: '7', instruction: 'Повернуть лимб на Сектор II (135°)' },
      { answerKey: '9', instruction: 'Повернуть лимб на Сектор III (225°)' },
    ],
  },

  // ===================== 5. КЛАВИАТУРА СИМВОЛОВ (SYMBOLS) =====================
  {
    id: 'bm-sym-1',
    type: 'symbols',
    serialTag: 'KL-07',
    title: 'Кодовая панель символов [KL-07]',
    mathPrompt: 'Найдите значение выражения: 12 · (sin² 17° + cos² 17°).',
    answerKey: '12',
    correctActionId: 'sym_int_delta',
    explanation: 'sin²α + cos²α = 1 ⇒ 12 · 1 = 12.',
    actions: [
      { id: 'sym_sigma_pi', label: 'Пара: ∑ → π', symbol: '∑ π', color: 'blue' },
      { id: 'sym_int_delta', label: 'Пара: ∫ → Δ', symbol: '∫ Δ', color: 'emerald' },
      { id: 'sym_sqrt_inf', label: 'Пара: √ → ∞', symbol: '√ ∞', color: 'amber' },
      { id: 'sym_alpha_phi', label: 'Пара: α → Φ', symbol: 'α Φ', color: 'red' },
    ],
    manualRules: [
      { answerKey: '1', instruction: 'Нажать пару символов: ∑ → π' },
      { answerKey: '6', instruction: 'Нажать пару символов: √ → ∞' },
      { answerKey: '12', instruction: 'Нажать пару символов: ∫ → Δ' },
      { answerKey: '24', instruction: 'Нажать пару символов: α → Φ' },
    ],
  },
  {
    id: 'bm-sym-2',
    type: 'symbols',
    serialTag: 'KL-13',
    title: 'Шифропанель [KL-13]',
    mathPrompt: 'Средняя линия трапеции равна 7, одно из оснований равно 4. Найдите второе основание.',
    answerKey: '10',
    correctActionId: 'sym_sqrt_inf',
    explanation: '(4 + b) / 2 = 7 ⇒ 4 + b = 14 ⇒ b = 10.',
    actions: [
      { id: 'sym_sigma_pi', label: 'Пара: ∑ → π', symbol: '∑ π', color: 'blue' },
      { id: 'sym_int_delta', label: 'Пара: ∫ → Δ', symbol: '∫ Δ', color: 'emerald' },
      { id: 'sym_sqrt_inf', label: 'Пара: √ → ∞', symbol: '√ ∞', color: 'amber' },
      { id: 'sym_alpha_phi', label: 'Пара: α → Φ', symbol: 'α Φ', color: 'red' },
    ],
    manualRules: [
      { answerKey: '5', instruction: 'Ввести пару символов: α → Φ' },
      { answerKey: '8', instruction: 'Ввести пару символов: ∑ → π' },
      { answerKey: '10', instruction: 'Ввести пару символов: √ → ∞' },
      { answerKey: '11', instruction: 'Ввести пару символов: ∫ → Δ' },
    ],
  },
  {
    id: 'bm-sym-3',
    type: 'symbols',
    serialTag: 'KL-18',
    title: 'Матрица глифов [KL-18]',
    mathPrompt: 'Во сколько раз увеличится площадь круга, если его радиус увеличить в 2 раза?',
    answerKey: '4',
    correctActionId: 'sym_alpha_phi',
    explanation: 'S = πR²; при увеличении радиуса в 2 раза площадь вырастает в 2² = 4 раза.',
    actions: [
      { id: 'sym_sigma_pi', label: 'Пара: ∑ → π', symbol: '∑ π', color: 'blue' },
      { id: 'sym_int_delta', label: 'Пара: ∫ → Δ', symbol: '∫ Δ', color: 'emerald' },
      { id: 'sym_sqrt_inf', label: 'Пара: √ → ∞', symbol: '√ ∞', color: 'amber' },
      { id: 'sym_alpha_phi', label: 'Пара: α → Φ', symbol: 'α Φ', color: 'red' },
    ],
    manualRules: [
      { answerKey: '2', instruction: 'Активировать пару: ∑ → π' },
      { answerKey: '4', instruction: 'Активировать пару: α → Φ' },
      { answerKey: '6', instruction: 'Активировать пару: ∫ → Δ' },
      { answerKey: '8', instruction: 'Активировать пару: √ → ∞' },
    ],
  },
];

function shufflePick<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a diverse set of bomb modules for a round (always mixing different compartment types:
 * wires, button, switches, dial, symbols), avoiding duplicates across rounds when possible.
 */
export function selectBombModulesForRound(
  moduleCount = 4,
  usedTemplateIds?: Set<string>
): BombModuleTemplate[] {
  const typesOrder: BombModuleType[] = shufflePick([
    'wires',
    'button',
    'switches',
    'dial',
    'symbols',
  ]);
  const chosen: BombModuleTemplate[] = [];

  for (const t of typesOrder) {
    if (chosen.length >= moduleCount) break;
    const candidates = BOMB_MODULE_TEMPLATES.filter((m) => m.type === t);
    const fresh = usedTemplateIds
      ? candidates.filter((m) => !usedTemplateIds.has(m.id))
      : candidates;
    const pool = fresh.length > 0 ? fresh : candidates;
    const pick = shufflePick(pool)[0];
    if (pick) {
      chosen.push(pick);
      usedTemplateIds?.add(pick.id);
    }
  }

  return chosen;
}
