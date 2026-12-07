import { AccentColor } from './types';

export type AnimalId =
  | 'fox'
  | 'owl'
  | 'panda'
  | 'wolf'
  | 'cat'
  | 'bear'
  | 'rabbit'
  | 'raccoon'
  | 'penguin'
  | 'frog'
  | 'lion'
  | 'koala'
  | 'tiger'
  | 'hedgehog'
  | 'duck'
  | 'deer';

export interface AnimalMeta {
  id: AnimalId;
  name: string;
  tagline: string;
  defaultColor: AccentColor;
  bgHex: string;
  accentHex: string;
}

export const ANIMAL_CHARACTERS: AnimalMeta[] = [
  {
    id: 'fox',
    name: 'Хитрый Лис',
    tagline: 'Быстрые решения',
    defaultColor: 'orange',
    bgHex: '#FFF7ED',
    accentHex: '#EA580C',
  },
  {
    id: 'owl',
    name: 'Мудрая Сова',
    tagline: 'Точный расчёт',
    defaultColor: 'purple',
    bgHex: '#F5F3FF',
    accentHex: '#7C3AED',
  },
  {
    id: 'cat',
    name: 'Учёный Кот',
    tagline: 'Мастер формул',
    defaultColor: 'blue',
    bgHex: '#EFF6FF',
    accentHex: '#2563EB',
  },
  {
    id: 'bear',
    name: 'Бурый Медведь',
    tagline: 'Уверенная мощь',
    defaultColor: 'emerald',
    bgHex: '#ECFDF5',
    accentHex: '#059669',
  },
  {
    id: 'rabbit',
    name: 'Быстрый Заяц',
    tagline: 'Молниеносный старт',
    defaultColor: 'red',
    bgHex: '#FEF2F2',
    accentHex: '#DC2626',
  },
  {
    id: 'wolf',
    name: 'Серый Волк',
    tagline: 'Стальной характер',
    defaultColor: 'slate',
    bgHex: '#F1F5F9',
    accentHex: '#475569',
  },
  {
    id: 'panda',
    name: 'Спокойная Панда',
    tagline: 'Никакой паники',
    defaultColor: 'emerald',
    bgHex: '#ECFDF5',
    accentHex: '#059669',
  },
  {
    id: 'raccoon',
    name: 'Енот-Геометр',
    tagline: 'Любит чертежи',
    defaultColor: 'blue',
    bgHex: '#EFF6FF',
    accentHex: '#2563EB',
  },
  {
    id: 'penguin',
    name: 'Пингвин-Логик',
    tagline: 'Холодный разум',
    defaultColor: 'slate',
    bgHex: '#F8FAFC',
    accentHex: '#334155',
  },
  {
    id: 'frog',
    name: 'Лягушка-Спринтер',
    tagline: 'Прыжок к ответу',
    defaultColor: 'emerald',
    bgHex: '#ECFDF5',
    accentHex: '#16A34A',
  },
  {
    id: 'lion',
    name: 'Лев-Капитан',
    tagline: 'Король арены',
    defaultColor: 'orange',
    bgHex: '#FEF3C7',
    accentHex: '#D97706',
  },
  {
    id: 'koala',
    name: 'Коала-Аналитик',
    tagline: 'Трезвый взгляд',
    defaultColor: 'slate',
    bgHex: '#F1F5F9',
    accentHex: '#64748B',
  },
  {
    id: 'tiger',
    name: 'Тигр-Олимпиец',
    tagline: 'Мощный рывок',
    defaultColor: 'orange',
    bgHex: '#FFEDD5',
    accentHex: '#EA580C',
  },
  {
    id: 'hedgehog',
    name: 'Ёж-Вычислитель',
    tagline: 'Острый ум',
    defaultColor: 'red',
    bgHex: '#FEF2F2',
    accentHex: '#B45309',
  },
  {
    id: 'duck',
    name: 'Утёнок-Эрудит',
    tagline: 'Считает на лету',
    defaultColor: 'orange',
    bgHex: '#FEF9C3',
    accentHex: '#CA8A04',
  },
  {
    id: 'deer',
    name: 'Олень-Пифагор',
    tagline: 'Верная теорема',
    defaultColor: 'purple',
    bgHex: '#FDF4FF',
    accentHex: '#9333EA',
  },
];

export function getAnimalMeta(id: AnimalId | undefined): AnimalMeta {
  return ANIMAL_CHARACTERS.find((a) => a.id === id) || ANIMAL_CHARACTERS[0];
}
