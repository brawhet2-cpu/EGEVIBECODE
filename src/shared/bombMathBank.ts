export interface BombMathTask {
  id: string;
  topic: string;
  prompt: string;
  answer: number; // Always integer >= 2 so FRK (-1) stays >= 1
  explanation: string;
}

/**
 * Curated bank of 64 diverse, verified ЕГЭ Профильная математика tasks (Часть 1, №1–№12).
 * Every task has a clean positive integer answer >= 2, formatted for MathText rendering.
 */
export const BOMB_MATH_TASK_BANK: BombMathTask[] = [
  // ===================== №1. ПЛАНИМЕТРИЯ (8) =====================
  {
    id: 'bmt-plan-1',
    topic: 'Планиметрия',
    prompt: 'В треугольнике ABC угол C = 90°, AB = 10, sin A = 0,8. Найдите катет BC.',
    answer: 8,
    explanation: 'BC = AB · sin A = 10 · 0,8 = 8.',
  },
  {
    id: 'bmt-plan-2',
    topic: 'Планиметрия',
    prompt: 'Диагонали ромба равны 6 и 8. Найдите сторону ромба.',
    answer: 5,
    explanation: 'Половины диагоналей 3 и 4 ⇒ a = \\sqrt{3^2 + 4^2} = 5.',
  },
  {
    id: 'bmt-plan-3',
    topic: 'Планиметрия',
    prompt: 'Средняя линия трапеции равна 9, меньшее основание равно 5. Найдите большее основание.',
    answer: 13,
    explanation: '(5 + b)/2 = 9 ⇒ b = 18 − 5 = 13.',
  },
  {
    id: 'bmt-plan-4',
    topic: 'Планиметрия',
    prompt: 'Вписанный угол окружности равен 34°. Найдите соответствующий ему центральный угол (в градусах), делённый на 4.',
    answer: 17,
    explanation: 'Центральный угол = 2 · 34° = 68°; 68 / 4 = 17.',
  },
  {
    id: 'bmt-plan-5',
    topic: 'Планиметрия',
    prompt: 'Сторона ромба равна 14, а один из его углов равен 30°. Найдите высоту ромба.',
    answer: 7,
    explanation: 'h = a · sin 30° = 14 · 0,5 = 7.',
  },
  {
    id: 'bmt-plan-6',
    topic: 'Планиметрия',
    prompt: 'В прямоугольном треугольнике катеты равны 5 и 12. Найдите гипотенузу.',
    answer: 13,
    explanation: 'c = \\sqrt{5^2 + 12^2} = \\sqrt{169} = 13.',
  },
  {
    id: 'bmt-plan-7',
    topic: 'Планиметрия',
    prompt: 'Во сколько раз увеличится площадь круга, если его радиус увеличить в 3 раза?',
    answer: 9,
    explanation: 'S = πR^2 ⇒ при увеличении R в 3 раза площадь растёт в 3^2 = 9 раз.',
  },
  {
    id: 'bmt-plan-8',
    topic: 'Планиметрия',
    prompt: 'Основания трапеции равны 5 и 11, высота равна 4. Найдите площадь трапеции, делённую на 8.',
    answer: 4,
    explanation: 'S = ((5 + 11)/2) · 4 = 32; 32 / 8 = 4.',
  },

  // ===================== №2. ВЕКТОРЫ (6) =====================
  {
    id: 'bmt-vec-1',
    topic: 'Векторы',
    prompt: 'Даны векторы \\vec{a}(4; −1) и \\vec{b}(3; 9). Найдите их скалярное произведение \\vec{a} · \\vec{b}.',
    answer: 3,
    explanation: '4 · 3 + (−1) · 9 = 12 − 9 = 3.',
  },
  {
    id: 'bmt-vec-2',
    topic: 'Векторы',
    prompt: 'Найдите длину вектора \\vec{a}(6; −8).',
    answer: 10,
    explanation: '|\\vec{a}| = \\sqrt{6^2 + (−8)^2} = \\sqrt{100} = 10.',
  },
  {
    id: 'bmt-vec-3',
    topic: 'Векторы',
    prompt: 'Векторы \\vec{a}(2; k) и \\vec{b}(6; −3) перпендикулярны. Найдите k.',
    answer: 4,
    explanation: '2 · 6 + k · (−3) = 0 ⇒ 12 = 3k ⇒ k = 4.',
  },
  {
    id: 'bmt-vec-4',
    topic: 'Векторы',
    prompt: 'Даны векторы \\vec{a}(5; 2) и \\vec{b}(3; −1). Найдите скалярное произведение \\vec{a} · \\vec{b}.',
    answer: 13,
    explanation: '5 · 3 + 2 · (−1) = 15 − 2 = 13.',
  },
  {
    id: 'bmt-vec-5',
    topic: 'Векторы',
    prompt: 'Найдите длину вектора \\vec{c}(8; 15).',
    answer: 17,
    explanation: '|\\vec{c}| = \\sqrt{8^2 + 15^2} = \\sqrt{64 + 225} = \\sqrt{289} = 17.',
  },
  {
    id: 'bmt-vec-6',
    topic: 'Векторы',
    prompt: 'Даны векторы \\vec{a}(7; −2) и \\vec{b}(2; 4). Найдите скалярное произведение \\vec{a} · \\vec{b}.',
    answer: 6,
    explanation: '7 · 2 + (−2) · 4 = 14 − 8 = 6.',
  },

  // ===================== №3. СТЕРЕОМЕТРИЯ (7) =====================
  {
    id: 'bmt-ster-1',
    topic: 'Стереометрия',
    prompt: 'Объём куба равен 27. Найдите площадь одной его грани.',
    answer: 9,
    explanation: 'Ребро a = 3 ⇒ площадь грани S = 3^2 = 9.',
  },
  {
    id: 'bmt-ster-2',
    topic: 'Стереометрия',
    prompt: 'Во сколько раз увеличится объём куба, если все его рёбра увеличить в 2 раза?',
    answer: 8,
    explanation: 'V = a^3 ⇒ при росте ребра в 2 раза объём вырастет в 2^3 = 8 раз.',
  },
  {
    id: 'bmt-ster-3',
    topic: 'Стереометрия',
    prompt: 'Прямоугольный параллелепипед имеет рёбра 2, 3 и 6. Найдите длину его диагонали.',
    answer: 7,
    explanation: 'd = \\sqrt{2^2 + 3^2 + 6^2} = \\sqrt{4 + 9 + 36} = \\sqrt{49} = 7.',
  },
  {
    id: 'bmt-ster-4',
    topic: 'Стереометрия',
    prompt: 'Площадь основания пирамиды равна 12, высота равна 5. Найдите объём пирамиды.',
    answer: 20,
    explanation: 'V = \\frac{1}{3} S · h = \\frac{1}{3} · 12 · 5 = 20.',
  },
  {
    id: 'bmt-ster-5',
    topic: 'Стереометрия',
    prompt: 'Объём цилиндра равен 48. Найдите объём конуса с таким же основанием и такой же высотой.',
    answer: 16,
    explanation: 'V_{кон} = \\frac{1}{3} V_{цил} = 48 / 3 = 16.',
  },
  {
    id: 'bmt-ster-6',
    topic: 'Стереометрия',
    prompt: 'Во сколько раз увеличится площадь поверхности шара, если его радиус увеличить в 4 раза?',
    answer: 16,
    explanation: 'S = 4πR^2 ⇒ при росте радиуса в 4 раза площадь вырастет в 4^2 = 16 раз.',
  },
  {
    id: 'bmt-ster-7',
    topic: 'Стереометрия',
    prompt: 'Площадь полной поверхности куба равна 54. Найдите длину ребра куба.',
    answer: 3,
    explanation: '6a^2 = 54 ⇒ a^2 = 9 ⇒ a = 3.',
  },

  // ===================== №4–5. ВЕРОЯТНОСТЬ (6) =====================
  {
    id: 'bmt-prob-1',
    topic: 'Вероятность',
    prompt: 'В сборнике 25 билетов, в 5 есть логарифмы. Во сколько раз больше билетов без логарифмов?',
    answer: 4,
    explanation: 'Без логарифмов 20 билетов; 20 / 5 = 4.',
  },
  {
    id: 'bmt-prob-2',
    topic: 'Вероятность',
    prompt: 'Игральный кубик бросают один раз. Сколько элементарных исходов дают число очков больше 2?',
    answer: 4,
    explanation: 'Подходят грани 3, 4, 5, 6 — всего 4 исхода.',
  },
  {
    id: 'bmt-prob-3',
    topic: 'Вероятность',
    prompt: 'Вероятность исправности реле равна 0,85. Сколько в среднем неисправных реле из 100 штук?',
    answer: 15,
    explanation: '1 − 0,85 = 0,15 ⇒ 0,15 · 100 = 15.',
  },
  {
    id: 'bmt-prob-4',
    topic: 'Вероятность',
    prompt: 'На экзамене 40 билетов, студент не выучил 8. Найдите вероятность (в процентах), разделённую на 10, что попадётся выученный билет.',
    answer: 8,
    explanation: 'Выучено 32 из 40 ⇒ 80%; 80 / 10 = 8.',
  },
  {
    id: 'bmt-prob-5',
    topic: 'Вероятность',
    prompt: 'В коробке 18 синих и 6 красных ручек. Во сколько раз вероятность вытащить синюю выше, чем красную?',
    answer: 3,
    explanation: '18 / 6 = 3.',
  },
  {
    id: 'bmt-prob-6',
    topic: 'Вероятность',
    prompt: 'Два стрелка попадают с вероятностями 0,6 и 0,5. Сколько процентов составляет вероятность, что попадут оба?',
    answer: 30,
    explanation: '0,6 · 0,5 = 0,30 = 30%.',
  },

  // ===================== №6. УРАВНЕНИЯ (9) =====================
  {
    id: 'bmt-eq-1',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: \\sqrt{3x + 1} = 4. Найдите x.',
    answer: 5,
    explanation: '3x + 1 = 16 ⇒ 3x = 15 ⇒ x = 5.',
  },
  {
    id: 'bmt-eq-2',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: log_5(2x − 3) = 2. Найдите x.',
    answer: 14,
    explanation: '2x − 3 = 25 ⇒ 2x = 28 ⇒ x = 14.',
  },
  {
    id: 'bmt-eq-3',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: 2^(x − 1) = 16. Найдите x.',
    answer: 5,
    explanation: '2^(x−1) = 2^4 ⇒ x − 1 = 4 ⇒ x = 5.',
  },
  {
    id: 'bmt-eq-4',
    topic: 'Уравнения',
    prompt: 'Найдите корень уравнения: \\sqrt{x + 9} = 5.',
    answer: 16,
    explanation: 'x + 9 = 25 ⇒ x = 16.',
  },
  {
    id: 'bmt-eq-5',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: 3^(2x − 5) = 27. Найдите x.',
    answer: 4,
    explanation: '2x − 5 = 3 ⇒ 2x = 8 ⇒ x = 4.',
  },
  {
    id: 'bmt-eq-6',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: log_2(x + 7) = 4. Найдите x.',
    answer: 9,
    explanation: 'x + 7 = 2^4 = 16 ⇒ x = 9.',
  },
  {
    id: 'bmt-eq-7',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: \\frac{24}{x − 3} = 4. Найдите x.',
    answer: 9,
    explanation: 'x − 3 = 6 ⇒ x = 9.',
  },
  {
    id: 'bmt-eq-8',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: (x − 4)^3 = 64. Найдите x.',
    answer: 8,
    explanation: 'x − 4 = 4 ⇒ x = 8.',
  },
  {
    id: 'bmt-eq-9',
    topic: 'Уравнения',
    prompt: 'Решите уравнение: log_3(3x − 3) = 3. Найдите x.',
    answer: 10,
    explanation: '3x − 3 = 3^3 = 27 ⇒ 3x = 30 ⇒ x = 10.',
  },

  // ===================== №7. ВЫЧИСЛЕНИЯ И ПРЕОБРАЗОВАНИЯ (9) =====================
  {
    id: 'bmt-calc-1',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: log_2(192) − log_2(3).',
    answer: 6,
    explanation: 'log_2(192/3) = log_2(64) = 6.',
  },
  {
    id: 'bmt-calc-2',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: 12 · (sin^2 17° + cos^2 17°).',
    answer: 12,
    explanation: 'sin^2 α + cos^2 α = 1 ⇒ 12 · 1 = 12.',
  },
  {
    id: 'bmt-calc-3',
    topic: 'Вычисления',
    prompt: 'Вычислите значение выражения: 8^(2/3) + 5^0.',
    answer: 5,
    explanation: '8^(2/3) = 4; 4 + 1 = 5.',
  },
  {
    id: 'bmt-calc-4',
    topic: 'Вычисления',
    prompt: 'Вычислите значение выражения: log_3(54) − log_3(2).',
    answer: 3,
    explanation: 'log_3(54/2) = log_3(27) = 3.',
  },
  {
    id: 'bmt-calc-5',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: \\frac{9 · log_3(27)}{3}.',
    answer: 9,
    explanation: 'log_3(27) = 3 ⇒ 9 · 3 / 3 = 9.',
  },
  {
    id: 'bmt-calc-6',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: 27^(2/3) + 16^(1/2).',
    answer: 13,
    explanation: '27^(2/3) = 9; 16^(1/2) = 4 ⇒ 9 + 4 = 13.',
  },
  {
    id: 'bmt-calc-7',
    topic: 'Вычисления',
    prompt: 'Вычислите: log_4(32) + log_4(8).',
    answer: 4,
    explanation: 'log_4(32 · 8) = log_4(256) = 4.',
  },
  {
    id: 'bmt-calc-8',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: \\frac{3^7 · 3^5}{3^10}.',
    answer: 9,
    explanation: '3^(7+5−10) = 3^2 = 9.',
  },
  {
    id: 'bmt-calc-9',
    topic: 'Вычисления',
    prompt: 'Найдите значение выражения: 7 · 2^(log_2 3).',
    answer: 21,
    explanation: '2^(log_2 3) = 3 ⇒ 7 · 3 = 21.',
  },

  // ===================== №8. ПРОИЗВОДНАЯ И КАСАТЕЛЬНАЯ (6) =====================
  {
    id: 'bmt-der-1',
    topic: 'Производная',
    prompt: 'Найдите значение производной функции f(x) = x^2 + 3x − 7 в точке x_0 = 2.',
    answer: 7,
    explanation: "f'(x) = 2x + 3 ⇒ f'(2) = 4 + 3 = 7.",
  },
  {
    id: 'bmt-der-2',
    topic: 'Производная',
    prompt: 'Найдите значение производной функции f(x) = x^3 − 4x в точке x_0 = 2.',
    answer: 8,
    explanation: "f'(x) = 3x^2 − 4 ⇒ f'(2) = 12 − 4 = 8.",
  },
  {
    id: 'bmt-der-3',
    topic: 'Производная',
    prompt: 'Материальная точка движется по закону x(t) = t^2 + 5t − 2. Найдите её скорость в момент t = 3.',
    answer: 11,
    explanation: "v(t) = x'(t) = 2t + 5 ⇒ v(3) = 6 + 5 = 11.",
  },
  {
    id: 'bmt-der-4',
    topic: 'Производная',
    prompt: 'Найдите угловой коэффициент касательной к графику y = 2x^2 − 3x + 1 в точке x_0 = 3.',
    answer: 9,
    explanation: "y'(x) = 4x − 3 ⇒ y'(3) = 12 − 3 = 9.",
  },
  {
    id: 'bmt-der-5',
    topic: 'Производная',
    prompt: 'Точка движется по закону s(t) = t^3 − 2t^2 + 6t. Найдите скорость при t = 2.',
    answer: 10,
    explanation: "v(t) = 3t^2 − 4t + 6 ⇒ v(2) = 12 − 8 + 6 = 10.",
  },
  {
    id: 'bmt-der-6',
    topic: 'Производная',
    prompt: 'Найдите значение производной функции f(x) = 5x^2 − 4x + 9 в точке x_0 = 1.',
    answer: 6,
    explanation: "f'(x) = 10x − 4 ⇒ f'(1) = 6.",
  },

  // ===================== №9–10. ПРИКЛАДНЫЕ И ТЕКСТОВЫЕ ЗАДАЧИ (7) =====================
  {
    id: 'bmt-word-1',
    topic: 'Текстовые задачи',
    prompt: 'Катер прошёл 48 км по течению за 3 часа. Скорость течения 2 км/ч. Найдите собственную скорость катера.',
    answer: 14,
    explanation: 'v + 2 = 48 / 3 = 16 ⇒ v = 14.',
  },
  {
    id: 'bmt-word-2',
    topic: 'Текстовые задачи',
    prompt: 'Первый насос наполняет бак за 6 ч, второй — за 3 ч. За сколько часов они наполнят бак вместе?',
    answer: 2,
    explanation: '1/6 + 1/3 = 1/2 ⇒ время = 2 ч.',
  },
  {
    id: 'bmt-word-3',
    topic: 'Прикладная формула',
    prompt: 'Мощность тока P = I^2 · R. Найдите силу тока I > 0, если P = 144 Вт, а R = 4 Ом.',
    answer: 6,
    explanation: 'I^2 = 144 / 4 = 36 ⇒ I = 6.',
  },
  {
    id: 'bmt-word-4',
    topic: 'Текстовые задачи',
    prompt: 'Цена товара выросла на 25% и составила 1500 руб. На сколько сотен рублей стоил товар изначально?',
    answer: 12,
    explanation: '1,25x = 1500 ⇒ x = 1200 руб = 12 сотен.',
  },
  {
    id: 'bmt-word-5',
    topic: 'Прикладная формула',
    prompt: 'Кинетическая энергия E = \\frac{mv^2}{2}. Найдите скорость v > 0, если E = 98 Дж, а m = 4 кг.',
    answer: 7,
    explanation: 'v^2 = 2 · 98 / 4 = 49 ⇒ v = 7.',
  },
  {
    id: 'bmt-word-6',
    topic: 'Текстовые задачи',
    prompt: 'Два автомобиля выехали навстречу с расстояния 330 км со скоростями 50 и 60 км/ч. Через сколько часов они встретятся?',
    answer: 3,
    explanation: 't = 330 / (50 + 60) = 3 ч.',
  },
  {
    id: 'bmt-word-7',
    topic: 'Прикладная формула',
    prompt: 'Закон Ома I = \\frac{U}{R}. Найдите сопротивление R, если напряжение U = 96 В, а ток I = 8 А.',
    answer: 12,
    explanation: 'R = 96 / 8 = 12 Ом.',
  },

  // ===================== №11–12. ГРАФИКИ И ЭКСТРЕМУМЫ (6) =====================
  {
    id: 'bmt-ext-1',
    topic: 'Экстремумы',
    prompt: 'Найдите точку максимума функции y = −x^2 + 6x − 5.',
    answer: 3,
    explanation: "y' = −2x + 6 = 0 ⇒ x = 3.",
  },
  {
    id: 'bmt-ext-2',
    topic: 'Экстремумы',
    prompt: 'Найдите точку минимума функции y = x^2 − 10x + 29.',
    answer: 5,
    explanation: "y' = 2x − 10 = 0 ⇒ x = 5.",
  },
  {
    id: 'bmt-ext-3',
    topic: 'Графики функций',
    prompt: 'Прямая y = kx + 3 проходит через точку (4; 19). Найдите k.',
    answer: 4,
    explanation: '4k + 3 = 19 ⇒ 4k = 16 ⇒ k = 4.',
  },
  {
    id: 'bmt-ext-4',
    topic: 'Экстремумы',
    prompt: 'Найдите наименьшее значение функции y = (x − 6)^2 + 11.',
    answer: 11,
    explanation: 'Минимум при x = 6 равен 0 + 11 = 11.',
  },
  {
    id: 'bmt-ext-5',
    topic: 'Графики функций',
    prompt: 'Гипербола y = \\frac{k}{x} проходит через точку (3; 5). Найдите k.',
    answer: 15,
    explanation: 'k = x · y = 3 · 5 = 15.',
  },
  {
    id: 'bmt-ext-6',
    topic: 'Экстремумы',
    prompt: 'Найдите точку минимума функции y = x^2 − 16x + 70.',
    answer: 8,
    explanation: "y' = 2x − 16 = 0 ⇒ x = 8.",
  },
];

/**
 * Generates a fresh procedural ЕГЭ-style math task (guaranteed integer answer >= 2)
 * when all 64 curated tasks have already been played in a marathon session.
 */
export function generateProceduralBombTask(counter: number): BombMathTask {
  const family = counter % 6;

  if (family === 0) {
    // Quadratic vertex extremum: y = x^2 - 2a x + c -> min at x = a
    const a = 3 + ((counter * 7) % 15);
    const c = a * a + 5;
    return {
      id: `bmt-gen-${counter}`,
      topic: 'Экстремумы',
      prompt: `Найдите точку минимума функции y = x^2 − ${2 * a}x + ${c}.`,
      answer: a,
      explanation: `y' = 2x − ${2 * a} = 0 ⇒ x = ${a}.`,
    };
  }

  if (family === 1) {
    // Radical equation: sqrt(k*x + b) = m -> x = ans
    const ans = 4 + ((counter * 5) % 16);
    const k = 2 + (counter % 3);
    const m = 5 + (counter % 4);
    const b = m * m - k * ans;
    const signStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
    return {
      id: `bmt-gen-${counter}`,
      topic: 'Уравнения',
      prompt: `Решите уравнение: \\sqrt{${k}x ${signStr}} = ${m}. Найдите x.`,
      answer: ans,
      explanation: `${k}x ${signStr} = ${m * m} ⇒ ${k}x = ${k * ans} ⇒ x = ${ans}.`,
    };
  }

  if (family === 2) {
    // Vector dot product: a(p, q) · b(r, s) = ans >= 3
    const p = 3 + (counter % 5);
    const r = 2 + ((counter * 3) % 4);
    const q = 2 + (counter % 3);
    const s = 1 + (counter % 3);
    const ans = p * r + q * s;
    return {
      id: `bmt-gen-${counter}`,
      topic: 'Векторы',
      prompt: `Даны векторы \\vec{a}(${p}; ${q}) и \\vec{b}(${r}; ${s}). Найдите скалярное произведение \\vec{a} · \\vec{b}.`,
      answer: ans,
      explanation: `${p} · ${r} + ${q} · ${s} = ${p * r} + ${q * s} = ${ans}.`,
    };
  }

  if (family === 3) {
    // Derivative at x0: f(x) = a x^2 + b x - 4 at x0
    const a = 1 + (counter % 3);
    const x0 = 2 + (counter % 4);
    const b = 1 + ((counter * 2) % 6);
    const ans = 2 * a * x0 + b;
    const aStr = a === 1 ? '' : String(a);
    return {
      id: `bmt-gen-${counter}`,
      topic: 'Производная',
      prompt: `Найдите значение производной функции f(x) = ${aStr}x^2 + ${b}x − 4 в точке x_0 = ${x0}.`,
      answer: ans,
      explanation: `f'(x) = ${2 * a}x + ${b} ⇒ f'(${x0}) = ${ans}.`,
    };
  }

  if (family === 4) {
    // Trapezoid midline: (a + b) / 2 = m -> find b
    const a = 4 + (counter % 6);
    const m = a + 3 + (counter % 5);
    const b = 2 * m - a;
    return {
      id: `bmt-gen-${counter}`,
      topic: 'Планиметрия',
      prompt: `Средняя линия трапеции равна ${m}, меньшее основание равно ${a}. Найдите большее основание.`,
      answer: b,
      explanation: `(${a} + b) / 2 = ${m} ⇒ b = ${2 * m} − ${a} = ${b}.`,
    };
  }

  // Logarithmic difference: log_2(k * 2^p) - log_2(k) = p
  const p = 3 + (counter % 6);
  const k = 3 + ((counter * 2) % 5);
  const big = k * Math.pow(2, p);
  return {
    id: `bmt-gen-${counter}`,
    topic: 'Вычисления',
    prompt: `Найдите значение выражения: log_2(${big}) − log_2(${k}).`,
    answer: p,
    explanation: `log_2(${big}/${k}) = log_2(${Math.pow(2, p)}) = ${p}.`,
  };
}
