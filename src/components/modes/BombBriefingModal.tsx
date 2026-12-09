import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bomb,
  BookOpen,
  Calculator,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import { BombRole, PlayerPublicState } from '../../shared/types';
import { AnimalAvatar } from '../AnimalAvatar';
import { soundEngine } from '../../utils/sound';

interface Props {
  open: boolean;
  myRole: BombRole;
  players: PlayerPublicState[];
  roles: Record<string, BombRole>;
  meId?: string;
  sectorsCount: number;
  onClose: () => void;
}

export const ROLE_SHORT_LABEL: Record<BombRole, string> = {
  sapper: 'Сапёр',
  instructor: 'Инструктор',
  mathematician: 'Математик',
  instructor_math: 'Инструктор + Математик',
};

interface BriefingSlideContent {
  kicker: string;
  title: string;
  lead: string;
  bullets: string[];
  tip: string;
}

function getSlidesForRole(role: BombRole, isTwoPlayer: boolean): BriefingSlideContent[] {
  switch (role) {
    case 'sapper':
      return [
        {
          kicker: 'Шаг 1 из 3 · Ваша роль',
          title: 'Ваша роль — Сапёр',
          lead: 'Бомба видна только на вашем экране. У вас нет задач и инструкции — команда полностью полагается на ваши глаза и руки.',
          bullets: [
            'Видите корпус бомбы: серийный номер, батарейки и цветную лампу.',
            'Видите все отсеки, их шифры (например BK-418-W) и механизмы.',
            'Выполняете действия на бомбе только после точной команды Инструктора.',
          ],
          tip: 'Не нажимайте кнопки наугад — каждая ошибка приближает взрыв!',
        },
        {
          kicker: 'Шаг 2 из 3 · Как действовать',
          title: 'Что смотреть на корпусе бомбы',
          lead: 'Под таймером закреплена полоса данных корпуса. Именно по ней Инструктор выбирает нужные столбцы и строки в таблице.',
          bullets: [
            'Серийный номер — важна его последняя цифра (чётная или нечётная).',
            'Батарейки — сосчитайте их количество (1–2 штуки или 3–4 штуки).',
            'Цветной индикатор — назовите цвет горящей лампы (Зелёный, Синий, Красный или Жёлтый).',
          ],
          tip: 'После этого выбирайте любой активный отсек и читайте его шифр вида XY-AAA-H.',
        },
        {
          kicker: 'Шаг 3 из 3 · Общение с командой',
          title: 'Что сказать и что спросить',
          lead: isTwoPlayer
            ? 'Ваш напарник совмещает Инструктора и Математика: он решает задачу и сразу читает инструкцию.'
            : 'Работайте по цепочке: вы даёте данные и шифр → Математики считают ответ → Инструктор диктует вам действие.',
          bullets: [
            'Скажите сразу: «Последняя цифра серийного номера — 2 (чётная), 3 батарейки, лампа красная».',
            'Назовите шифр отсека: «Работаю с отсеком BK-418-W — что делать?»',
            'Уточните команду перед кликом: «Перерезать зелёный провод? Подтверди!»',
          ],
          tip: 'Вы можете открыть эту памятку в любой момент кнопкой «Инструктаж» сверху.',
        },
      ];

    case 'instructor':
      return [
        {
          kicker: 'Шаг 1 из 3 · Ваша роль',
          title: 'Ваша роль — Инструктор',
          lead: 'Печатное руководство есть только у вас. Вы не видите ни бомбу, ни задачи — ваша работа расшифровать правильное действие.',
          bullets: [
            'У вас есть 3-осевая таблица шифров, латинский алфавит и 20 параграфов.',
            'В блокноте справа отмечайте данные корпуса со слов Сапёра — таблица подсветит нужную зону.',
            'В ленте «Ответы математиков» сразу появляются числа, которые прислали Математики.',
          ],
          tip: 'Нажмите на ячейку параграфа § в таблице — руководство сразу откроет нужный раздел.',
        },
        {
          kicker: 'Шаг 2 из 3 · Мини-тутор по инструкции',
          title: 'Как расшифровать шифр XY-AAA-H',
          lead: 'В таблице нужно сопоставить три оси одновременно — как в таблице аминокислот.',
          bullets: [
            '1-я буква (X) → выберите крупный блок слева (A–F, G–M, N–S или T–Z).',
            '2-я буква (Y) + чётность серийного номера → выберите столбец сверху.',
            'Последняя буква (H) + число батареек → выберите строку справа внутри блока → получите §.',
          ],
          tip: 'Перед поиском ключа в параграфе § не забудьте применить поправку цвета индикатора (Таблица 2)!',
        },
        {
          kicker: 'Шаг 3 из 3 · Советы по общению',
          title: 'Что спросить у команды в первую очередь',
          lead: 'Начните с трёх вопросов Сапёру — запишите их в блокнот один раз на всю бомбу!',
          bullets: [
            'Спросите Сапёра: «Последняя цифра серийного номера чётная или нечётная? Сколько батареек? Какого цвета индикатор?»',
            'Спросите Сапёра: «Какой шифр на отсеке, который ты открыл?»',
            'Спросите Математиков: «Какой ответ получился для шифра BK-418-W?» — затем прибавьте поправку и отдайте приказ Сапёру.',
          ],
          tip: 'После чтения параграфа жмите кнопку «Вернуться к таблице» сверху, чтобы быстро перейти к следующему отсеку.',
        },
      ];

    case 'mathematician':
      return [
        {
          kicker: 'Шаг 1 из 3 · Ваша роль',
          title: 'Ваша роль — Математик',
          lead: 'Вы видите прогресс команды и список всех математических задач с шифрами отсеков. Бомба и инструкция скрыты от вас.',
          bullets: [
            'Каждая задача помечена уникальным шифром отсека (например BK-418-W).',
            'Ваши правильные числовые ответы — это ключи для Инструктора.',
            'Рядом с каждой задачей есть кнопка «Написать ответ» — она сразу отправляет число Инструктору.',
          ],
          tip: 'Если Математиков несколько, разделите задачи между собой, чтобы решать в два раза быстрее!',
        },
        {
          kicker: 'Шаг 2 из 3 · Мини-тутор',
          title: 'Как передавать ответы команде',
          lead: 'Вам не нужно переписывать шифр вручную в чат — всё привязывается автоматически.',
          bullets: [
            'Найдите в списке задачу с шифром, который назвал Сапёр (или решайте любые открытые задачи наперёд).',
            'Решите задачу и нажмите «Написать ответ» прямо на карточке задания.',
            'Введите число и нажмите «Отправить» — оно появится у Инструктора рядом с шифром и в рации.',
          ],
          tip: 'Если нашли ошибку в своём решении, всегда можно нажать «Изменить ответ».',
        },
        {
          kicker: 'Шаг 3 из 3 · Советы по общению',
          title: 'Как координироваться с отрядом',
          lead: 'Инструктор не видит условия задач, а Сапёр не знает ответов — держите их в курсе.',
          bullets: [
            'Спросите Сапёра: «С каким шифром ты сейчас работаешь?» — решите его первым.',
            'Сразу скажите Инструктору: «Для шифра BK-418-W ответ 7 — я уже записал в панель!»',
            'Пока Сапёр обезвреживает текущий отсек, заранее решайте остальные шифры.',
          ],
          tip: 'Перепроверяйте знак и арифметику: неверный ответ заставит Инструктора назвать неверное действие.',
        },
      ];

    case 'instructor_math':
      return [
        {
          kicker: 'Шаг 1 из 3 · Ваша двойная роль (2 игрока)',
          title: 'Вы — Инструктор и Математик',
          lead: 'Вдвоём вы ведёте весь штаб: слева у вас инструкция с 3-осевой таблицей, справа — задачи с шифрами и блокнот.',
          bullets: [
            'Бомбу и её корпус видит только ваш напарник-Сапёр.',
            'Вы решаете математическую задачу по названному шифру и сами же расшифровываете инструкцию.',
            'В блокноте справа удобно отмечать параметры корпуса для подсветки таблицы.',
          ],
          tip: 'После нажатия на параграф § используйте кнопку «Вернуться к таблице» сверху.',
        },
        {
          kicker: 'Шаг 2 из 3 · Мини-тутор по таблице',
          title: 'Как найти действие за 3 шага',
          lead: 'Шифр XY-AAA-H расшифровывается по трём осям, а затем ответ корректируется по цвету лампы.',
          bullets: [
            '1-я буква (X) слева + 2-я буква (Y) с чётностью серийного номера сверху + последняя буква (H) с батарейками справа → параграф §.',
            'Решите задачу с тем же шифром на правой панели (можно сохранить число кнопкой «Написать ответ»).',
            'Примените поправку цвета индикатора (Таблица 2) и найдите полученный ключ внутри параграфа §.',
          ],
          tip: 'Подсказка с латинским алфавитом в 4 строках находится прямо над таблицей.',
        },
        {
          kicker: 'Шаг 3 из 3 · Советы по общению',
          title: 'Что спросить у Сапёра на старте',
          lead: 'Задайте 3 быстрых вопроса в самом начале — эти параметры не меняются до конца бомбы.',
          bullets: [
            'Спросите: «Последняя цифра серийного номера чётная или нечётная?»',
            'Спросите: «Сколько батареек (1–2 или 3–4) и какого цвета лампа?»',
            'Дальше просто спрашивайте шифр каждого следующего отсека и чётко диктуйте действие!',
          ],
          tip: 'Если напарник сомневается, повторите цвет и название детали на бомбе.',
        },
      ];
  }
}

/** Lightweight, crisp inline SVG illustrations for each role & slide (zero network/decode overhead) */
const SlideIllustration: React.FC<{ role: BombRole; slideIdx: number; isTwoPlayer: boolean }> =
  React.memo(({ role, slideIdx, isTwoPlayer }) => {
    // SLIDE 0: Role Desk Visual
    if (slideIdx === 0) {
      if (role === 'sapper') {
        return (
          <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
            <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
            {/* Steel briefcase bomb */}
            <path d="M168 30 L168 20 Q168 14 176 14 L244 14 Q252 14 252 20 L252 30" fill="none" stroke="#64748B" strokeWidth="5" />
            <rect x="76" y="30" width="268" height="106" rx="10" fill="#1E293B" stroke="#64748B" strokeWidth="2.5" />
            {/* Red timer */}
            <rect x="92" y="42" width="84" height="32" rx="6" fill="#05080F" stroke="#475569" strokeWidth="1.5" />
            <text x="134" y="64" textAnchor="middle" fill="#FF3B30" fontFamily="monospace" fontSize="18" fontWeight="900">03:45</text>
            {/* Edgework pills */}
            <rect x="186" y="42" width="66" height="32" rx="5" fill="#CBD5E1" />
            <text x="219" y="54" textAnchor="middle" fill="#334155" fontFamily="monospace" fontSize="8" fontWeight="700">СЕРИЙНЫЙ №</text>
            <text x="219" y="68" textAnchor="middle" fill="#0F172A" fontFamily="monospace" fontSize="11" fontWeight="900">7K4-B82</text>
            <rect x="260" y="42" width="70" height="32" rx="5" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
            <circle cx="276" cy="58" r="6" fill="#EF4444" />
            <text x="304" y="62" textAnchor="middle" fill="#FCA5A5" fontFamily="monospace" fontSize="9" fontWeight="900">КРАСНЫЙ</text>
            {/* Modules */}
            <rect x="92" y="84" width="74" height="40" rx="6" fill="#111827" stroke="#F59E0B" strokeWidth="2" />
            <text x="129" y="100" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="10" fontWeight="900">BK-418-W</text>
            <line x1="104" y1="112" x2="154" y2="112" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
            <rect x="174" y="84" width="74" height="40" rx="6" fill="#111827" stroke="#475569" strokeWidth="1.5" />
            <text x="211" y="100" textAnchor="middle" fill="#94A3B8" fontFamily="monospace" fontSize="10" fontWeight="800">TR-205-D</text>
            <circle cx="211" cy="113" r="6" fill="#3B82F6" />
            <rect x="256" y="84" width="74" height="40" rx="6" fill="#092119" stroke="#10B981" strokeWidth="1.5" />
            <text x="293" y="100" textAnchor="middle" fill="#6EE7B7" fontFamily="monospace" fontSize="10" fontWeight="800">NM-619-A</text>
            <text x="293" y="116" textAnchor="middle" fill="#34D399" fontFamily="monospace" fontSize="9" fontWeight="900">СНЯТО</text>
          </svg>
        );
      }
      if (role === 'instructor' || role === 'instructor_math') {
        return (
          <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
            <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
            {/* Open Manual Binder */}
            <rect x="34" y="22" width="212" height="112" rx="8" fill="#F6F1E3" stroke="#1C1917" strokeWidth="2.5" />
            <rect x="34" y="22" width="16" height="112" rx="4" fill="#E7DEC8" />
            <circle cx="42" cy="44" r="3.5" fill="#292524" />
            <circle cx="42" cy="78" r="3.5" fill="#292524" />
            <circle cx="42" cy="112" r="3.5" fill="#292524" />
            <rect x="58" y="32" width="176" height="16" rx="2" fill="#1C1917" />
            <text x="146" y="43" textAnchor="middle" fill="#FDE68A" fontFamily="monospace" fontSize="8.5" fontWeight="900">3-ОСЕВАЯ ТАБЛИЦА ШИФРОВ</text>
            {/* Mini grid */}
            <rect x="58" y="54" width="176" height="68" fill="#FFFFFF" stroke="#1C1917" strokeWidth="1.5" />
            <rect x="58" y="54" width="32" height="68" fill="#EAE1CA" stroke="#57534E" strokeWidth="1" />
            <rect x="194" y="54" width="40" height="68" fill="#EAE1CA" stroke="#57534E" strokeWidth="1" />
            <rect x="122" y="71" width="36" height="17" fill="#FCD34D" />
            <text x="140" y="83" textAnchor="middle" fill="#991B1B" fontFamily="monospace" fontSize="10" fontWeight="900">§ 14</text>
            <text x="74" y="83" textAnchor="middle" fill="#1C1917" fontFamily="monospace" fontSize="9" fontWeight="900">A–F</text>
            <text x="214" y="83" textAnchor="middle" fill="#1C1917" fontFamily="monospace" fontSize="8" fontWeight="800">N–Z</text>
            {/* Right side desk panel */}
            <rect x="262" y="22" width="128" height="112" rx="8" fill="#162033" stroke="#475569" strokeWidth="2" />
            <text x="326" y="42" textAnchor="middle" fill="#93C5FD" fontFamily="monospace" fontSize="9" fontWeight="900">
              {role === 'instructor_math' ? 'ЗАДАЧИ + БЛОКНОТ' : 'ОТВЕТЫ ОТРЯДА'}
            </text>
            <rect x="274" y="52" width="104" height="24" rx="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="282" y="68" fill="#FCD34D" fontFamily="monospace" fontSize="9.5" fontWeight="900">BK-418-W</text>
            <text x="368" y="68" textAnchor="end" fill="#7DD3FC" fontFamily="monospace" fontSize="10" fontWeight="900">= 7</text>
            <rect x="274" y="84" width="104" height="38" rx="5" fill="#F6F1E3" stroke="#57534E" strokeWidth="1.2" />
            <text x="326" y="99" textAnchor="middle" fill="#1C1917" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Чётный · 3–4 бат.</text>
            <text x="326" y="113" textAnchor="middle" fill="#991B1B" fontFamily="monospace" fontSize="9" fontWeight="900">Красный (−1)</text>
          </svg>
        );
      }
      // Mathematician
      return (
        <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
          <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
          {/* Task Sheet */}
          <rect x="52" y="20" width="316" height="116" rx="10" fill="#FBF8F1" stroke="#334155" strokeWidth="2" />
          <rect x="52" y="20" width="316" height="26" rx="8" fill="#1E293B" />
          <text x="68" y="37" fill="#7DD3FC" fontFamily="monospace" fontSize="10" fontWeight="900">ЛИСТ ЗАДАЧ МАТЕМАТИКА</text>
          <text x="352" y="37" textAnchor="end" fill="#34D399" fontFamily="monospace" fontSize="10" fontWeight="900">СНЯТО 2 / 6</text>
          {/* Card 1 */}
          <rect x="66" y="56" width="288" height="68" rx="8" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="1.8" />
          <rect x="78" y="66" width="70" height="18" rx="4" fill="#0F172A" />
          <text x="113" y="79" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="10" fontWeight="900">BK-418-W</text>
          <text x="78" y="104" fill="#0F172A" fontFamily="sans-serif" fontSize="12" fontWeight="700">Найдите: log₂(192) − log₂(3)</text>
          <rect x="242" y="92" width="100" height="24" rx="6" fill="#0284C7" />
          <text x="292" y="108" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="10" fontWeight="800">Написать ответ</text>
        </svg>
      );
    }

    // SLIDE 1: Step-by-Step Mini Tutorial Visual
    if (slideIdx === 1) {
      if (role === 'instructor' || role === 'instructor_math') {
        return (
          <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
            <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
            {/* Cipher dissected on left */}
            <text x="108" y="28" textAnchor="middle" fill="#94A3B8" fontFamily="monospace" fontSize="9" fontWeight="800">ШИФР ОТСЕКА</text>
            <rect x="34" y="36" width="28" height="32" rx="5" fill="#DC2626" />
            <text x="48" y="58" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="18" fontWeight="900">B</text>
            <rect x="66" y="36" width="28" height="32" rx="5" fill="#0284C7" />
            <text x="80" y="58" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="18" fontWeight="900">K</text>
            <text x="118" y="58" textAnchor="middle" fill="#64748B" fontFamily="monospace" fontSize="14" fontWeight="800">-418-</text>
            <rect x="142" y="36" width="28" height="32" rx="5" fill="#D97706" />
            <text x="156" y="58" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="18" fontWeight="900">W</text>
            {/* Labels under letters */}
            <text x="48" y="82" textAnchor="middle" fill="#FCA5A5" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Слева</text>
            <text x="80" y="82" textAnchor="middle" fill="#7DD3FC" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Сверху</text>
            <text x="156" y="82" textAnchor="middle" fill="#FCD34D" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Справа</text>
            {/* Indicator step below */}
            <rect x="34" y="96" width="136" height="38" rx="7" fill="#1E293B" stroke="#EF4444" strokeWidth="1.5" />
            <circle cx="50" cy="115" r="5" fill="#EF4444" />
            <text x="108" y="112" textAnchor="middle" fill="#FCA5A5" fontFamily="sans-serif" fontSize="9" fontWeight="800">Красный индикатор</text>
            <text x="108" y="126" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="10.5" fontWeight="900">Ответ 7 − 1 = 6</text>

            {/* Arrow to 3-axis grid */}
            <path d="M180 76 L204 76" stroke="#F59E0B" strokeWidth="2.5" markerEnd="none" />
            <polygon points="202,71 212,76 202,81" fill="#F59E0B" />

            {/* 3-axis intersection visual */}
            <rect x="218" y="22" width="180" height="112" rx="8" fill="#F6F1E3" stroke="#1C1917" strokeWidth="2" />
            <rect x="260" y="28" width="44" height="22" rx="3" fill="#0284C7" />
            <text x="282" y="42" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="8" fontWeight="800">A–M · Чёт.</text>
            <rect x="224" y="56" width="32" height="70" rx="3" fill="#DC2626" />
            <text x="240" y="95" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="10" fontWeight="900">A–F</text>
            <rect x="336" y="84" width="56" height="22" rx="3" fill="#D97706" />
            <text x="364" y="98" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="7.5" fontWeight="800">N–Z · 3–4</text>
            {/* Intersecting guides */}
            <rect x="260" y="56" width="44" height="70" fill="#BAE6FD" opacity="0.55" />
            <rect x="260" y="84" width="72" height="22" fill="#FDE68A" opacity="0.65" />
            <rect x="260" y="84" width="44" height="22" rx="3" fill="#991B1B" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="282" y="99" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="11" fontWeight="900">§ 14</text>
          </svg>
        );
      }
      if (role === 'sapper') {
        return (
          <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
            <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
            {/* 4 callout cards representing the 4 edgework items */}
            <rect x="24" y="24" width="88" height="108" rx="8" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <text x="68" y="44" textAnchor="middle" fill="#334155" fontFamily="sans-serif" fontSize="9" fontWeight="800">1. СЕРИЙНЫЙ №</text>
            <text x="68" y="76" textAnchor="middle" fill="#0F172A" fontFamily="monospace" fontSize="13" fontWeight="900">7K4-B8<tspan fill="#DC2626">2</tspan></text>
            <text x="68" y="106" textAnchor="middle" fill="#991B1B" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Последняя цифра</text>
            <text x="68" y="119" textAnchor="middle" fill="#1E293B" fontFamily="sans-serif" fontSize="8.5" fontWeight="700">Чётная / Нечёт.</text>

            <rect x="120" y="24" width="88" height="108" rx="8" fill="#162033" stroke="#F59E0B" strokeWidth="2" />
            <text x="164" y="44" textAnchor="middle" fill="#FCD34D" fontFamily="sans-serif" fontSize="9" fontWeight="800">2. БАТАРЕЙКИ</text>
            <rect x="136" y="58" width="16" height="28" rx="3" fill="#F59E0B" />
            <rect x="156" y="58" width="16" height="28" rx="3" fill="#F59E0B" />
            <rect x="176" y="58" width="16" height="28" rx="3" fill="#F59E0B" />
            <text x="164" y="108" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="9.5" fontWeight="800">1–2 или 3–4 шт.</text>

            <rect x="216" y="24" width="88" height="108" rx="8" fill="#162033" stroke="#EF4444" strokeWidth="2" />
            <text x="260" y="44" textAnchor="middle" fill="#FCA5A5" fontFamily="sans-serif" fontSize="9" fontWeight="800">3. ИНДИКАТОР</text>
            <circle cx="260" cy="72" r="14" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
            <text x="260" y="108" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="9.5" fontWeight="800">Цвет лампы</text>

            <rect x="312" y="24" width="84" height="108" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <text x="354" y="44" textAnchor="middle" fill="#7DD3FC" fontFamily="sans-serif" fontSize="9" fontWeight="800">4. ШИФР</text>
            <rect x="322" y="60" width="64" height="24" rx="5" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="354" y="76" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="10" fontWeight="900">BK-418-W</text>
            <text x="354" y="108" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="9" fontWeight="800">На отсеке</text>
          </svg>
        );
      }
      // Mathematician slide 1
      return (
        <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
          <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
          <rect x="24" y="34" width="112" height="88" rx="8" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
          <rect x="34" y="44" width="66" height="18" rx="4" fill="#0F172A" />
          <text x="67" y="57" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="9.5" fontWeight="900">BK-418-W</text>
          <text x="80" y="84" textAnchor="middle" fill="#0F172A" fontFamily="sans-serif" fontSize="11" fontWeight="800">Решите задачу</text>
          <text x="80" y="104" textAnchor="middle" fill="#0284C7" fontFamily="monospace" fontSize="13" fontWeight="900">Ответ = 7</text>

          <path d="M144 78 L166 78" stroke="#38BDF8" strokeWidth="2.5" />
          <polygon points="164,73 174,78 164,83" fill="#38BDF8" />

          <rect x="178" y="46" width="100" height="64" rx="8" fill="#0284C7" />
          <text x="228" y="74" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontSize="10.5" fontWeight="900">Написать</text>
          <text x="228" y="90" textAnchor="middle" fill="#E0F2FE" fontFamily="sans-serif" fontSize="10.5" fontWeight="900">ответ →</text>

          <path d="M286 78 L308 78" stroke="#34D399" strokeWidth="2.5" />
          <polygon points="306,73 316,78 306,83" fill="#34D399" />

          <rect x="320" y="34" width="76" height="88" rx="8" fill="#162033" stroke="#34D399" strokeWidth="2" />
          <text x="358" y="56" textAnchor="middle" fill="#6EE7B7" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Инструктору</text>
          <text x="358" y="78" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="9.5" fontWeight="900">BK-418-W</text>
          <text x="358" y="100" textAnchor="middle" fill="#7DD3FC" fontFamily="monospace" fontSize="14" fontWeight="900">= 7</text>
        </svg>
      );
    }

    // SLIDE 2: Team Communication Flow Visual
    return (
      <svg viewBox="0 0 420 156" className="w-full h-36 sm:h-40" aria-hidden="true">
        <rect x="8" y="8" width="404" height="140" rx="14" fill="#0B1220" stroke="#334155" strokeWidth="2" />
        {isTwoPlayer ? (
          <>
            <rect x="28" y="32" width="144" height="92" rx="10" fill={role === 'sapper' ? '#450A0A' : '#162033'} stroke={role === 'sapper' ? '#F87171' : '#475569'} strokeWidth="2" />
            <text x="100" y="56" textAnchor="middle" fill="#FCA5A5" fontFamily="sans-serif" fontSize="11" fontWeight="900">САПЁР</text>
            <text x="100" y="78" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="9.5">«S/N чётный, 3 бат.,</text>
            <text x="100" y="92" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="9.5">красный, BK-418-W!»</text>
            <text x="100" y="112" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="8.5" fontWeight="900">{role === 'sapper' ? 'ЭТО ВЫ' : 'НАПАРНИК'}</text>

            <path d="M180 62 L236 62" stroke="#F59E0B" strokeWidth="2.5" />
            <polygon points="234,57 244,62 234,67" fill="#F59E0B" />
            <path d="M244 96 L188 96" stroke="#34D399" strokeWidth="2.5" />
            <polygon points="190,91 180,96 190,101" fill="#34D399" />

            <rect x="248" y="32" width="144" height="92" rx="10" fill={role === 'instructor_math' ? '#2E1065' : '#162033'} stroke={role === 'instructor_math' ? '#A78BFA' : '#475569'} strokeWidth="2" />
            <text x="320" y="54" textAnchor="middle" fill="#DDD6FE" fontFamily="sans-serif" fontSize="10" fontWeight="900">ИНСТРУКТОР + МАТ.</text>
            <text x="320" y="78" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="9.5">«Решил, ключ 6 →</text>
            <text x="320" y="92" textAnchor="middle" fill="#6EE7B7" fontFamily="sans-serif" fontSize="9.5" fontWeight="800">режь зелёный провод!»</text>
            <text x="320" y="112" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="8.5" fontWeight="900">{role === 'instructor_math' ? 'ЭТО ВЫ' : 'НАПАРНИК'}</text>
          </>
        ) : (
          <>
            {/* 3-Role Communication Chain */}
            <rect x="18" y="28" width="114" height="100" rx="10" fill={role === 'sapper' ? '#450A0A' : '#162033'} stroke={role === 'sapper' ? '#F87171' : '#475569'} strokeWidth="2" />
            <text x="75" y="48" textAnchor="middle" fill="#FCA5A5" fontFamily="sans-serif" fontSize="10" fontWeight="900">1. САПЁР</text>
            <text x="75" y="68" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="8.5">Диктует корпус</text>
            <text x="75" y="82" textAnchor="middle" fill="#FCD34D" fontFamily="monospace" fontSize="9" fontWeight="900">+ шифр отсека</text>
            <text x="75" y="114" textAnchor="middle" fill="#34D399" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Выполняет приказ</text>

            <path d="M136 62 L150 62" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="148,58 156,62 148,66" fill="#F59E0B" />

            <rect x="156" y="28" width="112" height="100" rx="10" fill={role === 'mathematician' ? '#082F49' : '#162033'} stroke={role === 'mathematician' ? '#38BDF8' : '#475569'} strokeWidth="2" />
            <text x="212" y="48" textAnchor="middle" fill="#7DD3FC" fontFamily="sans-serif" fontSize="10" fontWeight="900">2. МАТЕМАТИК</text>
            <text x="212" y="70" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="8.5">Решает задачу</text>
            <text x="212" y="84" textAnchor="middle" fill="#7DD3FC" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">по шифру</text>
            <text x="212" y="114" textAnchor="middle" fill="#FCD34D" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Шлёт ответ</text>

            <path d="M272 62 L286 62" stroke="#38BDF8" strokeWidth="2" />
            <polygon points="284,58 292,62 284,66" fill="#38BDF8" />

            <rect x="292" y="28" width="110" height="100" rx="10" fill={role === 'instructor' ? '#451A03' : '#162033'} stroke={role === 'instructor' ? '#FBBF24' : '#475569'} strokeWidth="2" />
            <text x="347" y="48" textAnchor="middle" fill="#FCD34D" fontFamily="sans-serif" fontSize="10" fontWeight="900">3. ИНСТРУКТОР</text>
            <text x="347" y="70" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="8.5">Сверяет 3 оси</text>
            <text x="347" y="84" textAnchor="middle" fill="#E2E8F0" fontFamily="sans-serif" fontSize="8.5">+ цвет лампы</text>
            <text x="347" y="114" textAnchor="middle" fill="#6EE7B7" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">Командует Сапёру!</text>
          </>
        )}
      </svg>
    );
  });

export const BombBriefingModal: React.FC<Props> = React.memo(
  ({ open, myRole, players, roles, meId, sectorsCount, onClose }) => {
    const [slideIdx, setSlideIdx] = useState(0);
    const isTwoPlayer = Object.values(roles).includes('instructor_math');
    const slides = getSlidesForRole(myRole, isTwoPlayer);
    const totalSlides = slides.length;
    const currentSlide = slides[slideIdx] || slides[0];

    // Always start at Slide 1 whenever the briefing is opened
    useEffect(() => {
      if (open) {
        setSlideIdx(0);
      }
    }, [open, myRole]);

    // Keyboard navigation (Left/Right/Escape)
    useEffect(() => {
      if (!open) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') {
          setSlideIdx((prev) => Math.min(totalSlides - 1, prev + 1));
        } else if (e.key === 'ArrowLeft') {
          setSlideIdx((prev) => Math.max(0, prev - 1));
        } else if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [open, totalSlides, onClose]);

    const roleIcon =
      myRole === 'sapper' ? (
        <Bomb className="w-5 h-5 text-red-400" />
      ) : myRole === 'mathematician' ? (
        <Calculator className="w-5 h-5 text-sky-300" />
      ) : (
        <BookOpen className="w-5 h-5 text-amber-300" />
      );

    const handleNext = () => {
      soundEngine.playTick();
      if (slideIdx < totalSlides - 1) {
        setSlideIdx((s) => s + 1);
      } else {
        onClose();
      }
    };

    const handlePrev = () => {
      soundEngine.playTick();
      setSlideIdx((s) => Math.max(0, s - 1));
    };

    return (
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Инструктаж перед обезвреживанием"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl rounded-2xl bg-[#0F1623] text-white border-2 border-slate-700 shadow-2xl overflow-hidden my-auto"
            >
              {/* Top Progress Bar */}
              <div className="h-1.5 bg-slate-800 w-full">
                <div
                  className="h-full bg-amber-400 transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${(slideIdx + 1) / totalSlides})` }}
                />
              </div>

              {/* Compact Header */}
              <div className="px-5 py-3.5 border-b border-slate-800 bg-[#141C2B] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                    {roleIcon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-amber-300 truncate">
                      {currentSlide.kicker} · Отсеков в бомбе: {sectorsCount}
                    </div>
                    <h2 className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight truncate">
                      {currentSlide.title}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                >
                  <span>Пропустить</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Animated Slide Stage (GPU compositor-only opacity + translateX) */}
              <div className="p-5 min-h-[340px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${myRole}-${slideIdx}`}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    {/* Crisp Vector Illustration */}
                    <SlideIllustration role={myRole} slideIdx={slideIdx} isTwoPlayer={isTwoPlayer} />

                    {/* Lead description */}
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">
                      {currentSlide.lead}
                    </p>

                    {/* Bullets */}
                    <ul className="space-y-2">
                      {currentSlide.bullets.map((line, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-snug bg-slate-900/80 border border-slate-800 rounded-xl px-3.5 py-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Practical Tip */}
                    <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2 leading-snug">
                      <MessageSquare className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{currentSlide.tip}</span>
                    </div>

                    {/* Show squad roles on Slide 1 */}
                    {slideIdx === 0 && (
                      <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                        <span className="font-semibold text-slate-400">Состав отряда:</span>
                        {players.map((p) => {
                          const r = roles[p.id];
                          const isMe = p.id === meId;
                          return (
                            <span
                              key={p.id}
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border ${
                                isMe
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                                  : 'bg-slate-900 border-slate-700 text-slate-200'
                              }`}
                            >
                              <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                              <span className="max-w-[90px] truncate">{p.name}</span>
                              <span className="text-slate-400">· {r ? ROLE_SHORT_LABEL[r] : 'Отряд'}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer Controls: Back · Step Dots · Next / Finish */}
              <div className="px-5 py-3.5 border-t border-slate-800 bg-[#141C2B] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={slideIdx === 0}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed text-slate-200 text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Назад</span>
                </button>

                {/* Step indicator buttons */}
                <div className="flex items-center gap-2">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundEngine.playTick();
                        setSlideIdx(idx);
                      }}
                      aria-label={`Слайд ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx
                          ? 'w-7 bg-amber-400'
                          : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:translate-y-[1px] text-slate-950 text-xs sm:text-sm font-black shadow transition-all cursor-pointer shrink-0"
                >
                  <span>{slideIdx < totalSlides - 1 ? 'Далее' : 'Понятно, к работе!'}</span>
                  {slideIdx < totalSlides - 1 && <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);
