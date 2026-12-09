import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bomb,
  ShieldAlert,
  BookOpen,
  CheckCircle2,
  Send,
  Scissors,
  Power,
  Gauge,
  Grid,
  Cpu,
  AlertTriangle,
  Radio,
  Sliders,
  Zap,
  Waves,
  Wind,
  KeyRound,
  FileText,
  Crown,
  Search,
  ClipboardList,
  Table2,
  Check,
  Pencil,
} from 'lucide-react';
import {
  BombCasingInfo,
  BombIndicatorCode,
  BombManualSection,
  BombModulePublic,
  BombModuleType,
  BombRoutingRow,
  PlayerPublicState,
  RoomPublicState,
} from '../../shared/types';
import { BOMB_INDICATOR_RULES, BOMB_ROUTING_COLUMNS } from '../../shared/bombData';
import { MathText } from '../MathText';
import { AnimalAvatar } from '../AnimalAvatar';
import { soundEngine } from '../../utils/sound';
import { BombHardwareModule } from './BombHardwareModules';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSelectModule: (index: number) => void;
  onAction: (moduleId: string, actionId: string) => void;
  onSendChat: (text: string) => void;
}

const MODULE_TYPE_LABELS: Record<BombModuleType, string> = {
  wires: 'Провода',
  button: 'Кнопки',
  switches: 'Тумблеры',
  dial: 'Вентиль',
  symbols: 'Символы',
  keypad: 'Кодовый блок',
  sliders: 'Ползунки',
  fuse: 'Предохранители',
  frequency: 'Частота',
  valve: 'Клапаны',
};

const MODULE_TYPE_ICONS: Record<BombModuleType, React.ReactNode> = {
  wires: <Scissors className="w-3.5 h-3.5" />,
  button: <Power className="w-3.5 h-3.5" />,
  switches: <Cpu className="w-3.5 h-3.5" />,
  dial: <Gauge className="w-3.5 h-3.5" />,
  symbols: <Grid className="w-3.5 h-3.5" />,
  keypad: <KeyRound className="w-3.5 h-3.5" />,
  sliders: <Sliders className="w-3.5 h-3.5" />,
  fuse: <Zap className="w-3.5 h-3.5" />,
  frequency: <Waves className="w-3.5 h-3.5" />,
  valve: <Wind className="w-3.5 h-3.5" />,
};

const SEAL_COLOR_DOT: Record<BombCasingInfo['sealColor'], string> = {
  red: 'bg-red-600 border-red-300',
  amber: 'bg-amber-500 border-amber-200',
  blue: 'bg-blue-600 border-blue-300',
  emerald: 'bg-emerald-600 border-emerald-300',
};

function formatClock(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Isolated countdown component so ticking every 250ms NEVER re-renders the briefcase bomb or manual binder.
 */
const BombCountdownDisplay: React.FC<{
  status: RoomPublicState['status'];
  roundEndsAt: number;
  pauseRemainingMs: number;
  fallbackSec: number;
  outcome: 'active' | 'defused' | 'exploded' | null;
  compact?: boolean;
}> = React.memo(({ status, roundEndsAt, pauseRemainingMs, fallbackSec, outcome, compact }) => {
  const [remainingMs, setRemainingMs] = useState<number>(fallbackSec * 1000);

  useEffect(() => {
    const update = () => {
      if (status === 'paused' && pauseRemainingMs != null) {
        setRemainingMs(pauseRemainingMs);
      } else if (status === 'playing' && roundEndsAt) {
        setRemainingMs(Math.max(0, roundEndsAt - Date.now()));
      } else if (status === 'round_reveal') {
        setRemainingMs(0);
      }
    };
    update();
    const id = setInterval(update, 250);
    return () => clearInterval(id);
  }, [roundEndsAt, status, pauseRemainingMs]);

  const isAllDefused = outcome === 'defused';
  const isExploded = outcome === 'exploded';
  const isUrgent = !isAllDefused && (remainingMs <= 15000 || isExploded);

  return (
    <div
      className={`rounded-lg bg-[#05070B] border-2 border-[#3A4352] shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)] ${
        compact ? 'px-3 py-1' : 'px-4 py-1.5'
      }`}
    >
      <span
        className={`font-mono font-black tracking-[0.16em] tabular-nums select-none ${
          compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
        } ${
          isAllDefused
            ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.65)]'
            : isUrgent
              ? 'text-red-500 animate-pulse drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]'
              : 'text-[#FF3B30] drop-shadow-[0_0_8px_rgba(255,59,48,0.55)]'
        }`}
      >
        {isAllDefused ? 'SAFE' : isExploded ? 'BOOM' : formatClock(remainingMs)}
      </span>
    </div>
  );
});

/**
 * Authentic KTANE Printed Field Manual Binder (warm cream paper, spiral holes, black-bordered tables).
 * Used both in full 8-col Multiplayer Instructor view and inside Solo's Manual tab.
 */
const KtaneManualBinder: React.FC<{
  routingTable: BombRoutingRow[] | null;
  manual: BombManualSection[] | null;
  highlightedColumn: number | null;
  notedIndicator: BombIndicatorCode | null;
  compact?: boolean;
}> = React.memo(({ routingTable, manual, highlightedColumn, notedIndicator, compact }) => {
  const [binderTab, setBinderTab] = useState<'tables' | 'paragraphs'>('tables');
  const [showGuideExample, setShowGuideExample] = useState(true);
  const [focusedParagraph, setFocusedParagraph] = useState<string | null>(null);
  const [paragraphQuery, setParagraphQuery] = useState('');
  const [checkedParagraphs, setCheckedParagraphs] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const openParagraph = (code: string) => {
    soundEngine.playTick();
    setFocusedParagraph(code);
    setParagraphQuery('');
    setBinderTab('paragraphs');
    requestAnimationFrame(() => {
      const target = document.getElementById(`ktane-para-${code.replace(/\s+/g, '')}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  const toggleChecked = (code: string) => {
    soundEngine.playTick();
    setCheckedParagraphs((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const filteredManual = useMemo(() => {
    if (!manual) return [];
    const q = paragraphQuery.trim().toLowerCase();
    if (!q) return manual;
    return manual.filter(
      (sec) =>
        sec.paragraphCode.toLowerCase().includes(q) ||
        sec.paragraphCode.replace(/[^\d]/g, '').includes(q) ||
        sec.title.toLowerCase().includes(q)
    );
  }, [manual, paragraphQuery]);

  return (
    <div className="relative rounded-2xl bg-[#F6F1E3] text-stone-900 border-2 border-stone-800 shadow-[0_14px_34px_rgba(0,0,0,0.45)] overflow-hidden flex">
      {/* Left Binder Spine & Punch Holes */}
      <div
        aria-hidden="true"
        className="w-7 sm:w-8 shrink-0 bg-[#E7DEC8] border-r border-stone-400 flex flex-col items-center justify-around py-6 select-none"
      >
        {[0, 1, 2, 3, 4, 5].map((hole) => (
          <div
            key={hole}
            className="w-3.5 h-3.5 rounded-full bg-stone-800/85 border border-stone-500 shadow-inner"
          />
        ))}
      </div>

      {/* Main Cream Paper Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Manual Cover Strip */}
        <div className="px-4 sm:px-5 py-3.5 border-b-2 border-stone-800 bg-[#EFE7D2] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[11px] font-black tracking-[0.18em] text-red-800 uppercase">
              ДЛЯ СЛУЖЕБНОГО ПОЛЬЗОВАНИЯ · РЕДАКЦИЯ 3.2
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-stone-950 leading-tight">
              РУКОВОДСТВО ПО ОБЕЗВРЕЖИВАНИЮ БОМБЫ
            </h2>
          </div>
          <div className="font-mono text-[11px] font-bold text-stone-700 border border-stone-700 px-2 py-0.5 bg-[#F6F1E3]">
            ВСЕГО ПАРАГРАФОВ: {manual?.length ?? 0}
          </div>
        </div>

        {/* Binder Folder Tabs */}
        <div className="flex border-b-2 border-stone-800 bg-[#E8DFC8]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setBinderTab('tables');
            }}
            className={`flex-1 px-3 py-2.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer border-r border-stone-700 ${
              binderTab === 'tables'
                ? 'bg-[#F6F1E3] text-stone-950'
                : 'bg-[#DFD5BC] text-stone-700 hover:bg-[#EAE1CA]'
            }`}
          >
            <Table2 className="w-4 h-4 shrink-0" />
            <span>1. Таблица шифров и поправки</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setBinderTab('paragraphs');
            }}
            className={`flex-1 px-3 py-2.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              binderTab === 'paragraphs'
                ? 'bg-[#F6F1E3] text-stone-950'
                : 'bg-[#DFD5BC] text-stone-700 hover:bg-[#EAE1CA]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>2. Параграфы ({manual?.length ?? 20})</span>
          </button>
        </div>

        {/* Tab 1: Routing Matrix (Table 1) + Indicator Offset (Table 2) */}
        {binderTab === 'tables' ? (
          <div
            className={`p-4 sm:p-5 space-y-5 overflow-y-auto ${
              compact ? 'max-h-[580px]' : 'max-h-[700px]'
            }`}
          >
            {/* Illustrated Casing Schematic + Step-by-Step Worked Decoding Example */}
            <div className="border-2 border-stone-800 bg-[#FBF8F0] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#EAE1CA] border-b border-stone-700 flex items-center justify-between gap-2">
                <div className="font-mono text-[11px] font-black uppercase tracking-wider text-red-900">
                  ПАМЯТКА: ГДЕ БРАТЬ S/N И НАГЛЯДНЫЙ ПРИМЕР РАСШИФРОВКИ
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setShowGuideExample((v) => !v);
                  }}
                  className="font-mono text-[10px] font-black text-stone-800 underline hover:text-red-800 cursor-pointer shrink-0"
                >
                  {showGuideExample ? 'Свернуть пример' : 'Показать пример'}
                </button>
              </div>

              {showGuideExample && (
                <div className="p-3.5 space-y-3 text-xs leading-snug">
                  {/* Part A: Visual Diagram of Where Operators Read Edgework on the Bomb */}
                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] font-black uppercase text-stone-600">
                      1. Что сапёр видит на корпусе бомбы (полоса прямо под таймером):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {/* Schematic S/N Plate */}
                      <div className="border border-stone-700 bg-[#E2E8F0] p-2">
                        <div className="font-mono text-[9px] font-black text-stone-600 uppercase">
                          Серая табличка: СЕРИЙНЫЙ № (S/N)
                        </div>
                        <div className="mt-1 font-mono text-sm font-black tracking-wider text-stone-950">
                          7K4-B8
                          <span className="px-1 py-0.5 ml-0.5 bg-red-800 text-white">2</span>
                        </div>
                        <div className="mt-1 text-[11px] text-stone-800">
                          Смотрим <strong>последнюю цифру (2)</strong>: чётная →{' '}
                          <span className="font-mono font-bold">Чётный S/N</span>
                        </div>
                      </div>

                      {/* Schematic Batteries */}
                      <div className="border border-stone-700 bg-stone-900 text-stone-100 p-2">
                        <div className="font-mono text-[9px] font-bold text-stone-400 uppercase">
                          Отсек: БАТАРЕЙКИ
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono text-[10px] font-black">
                            AA
                          </span>
                          <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono text-[10px] font-black">
                            AA
                          </span>
                          <span className="font-mono text-xs font-black text-amber-300 ml-1">
                            2 шт.
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-stone-300">
                          1 шт. или ≥ 2 шт. →{' '}
                          <span className="font-mono font-bold text-amber-300">≥ 2 бат.</span>
                        </div>
                      </div>

                      {/* Schematic Indicator + Sector Cipher */}
                      <div className="border border-stone-700 bg-stone-900 text-stone-100 p-2">
                        <div className="font-mono text-[9px] font-bold text-stone-400 uppercase">
                          Лампа + Шифр отсека
                        </div>
                        <div className="mt-1 flex items-center gap-2 font-mono text-xs font-black">
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                            FRK
                          </span>
                          <span className="text-stone-500">|</span>
                          <span className="text-stone-200">
                            <span className="px-1 bg-amber-400 text-stone-950">VX</span>-418-K
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-stone-300">
                          Лампа → <strong>Табл. 2</strong>; 2 буквы → <strong>Табл. 1</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Part B: Concrete 3-Step Worked Example */}
                  <div className="border-t border-dashed border-stone-400 pt-2.5 space-y-1.5">
                    <div className="font-mono text-[10px] font-black uppercase text-red-900">
                      2. Пример разбора: сапёр сказал «S/N 7K4-B82, 2 бат., FRK, шифр VX-418-K, ответ 7»
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="bg-white border border-stone-400 p-2">
                        <div className="font-mono text-[10px] font-black text-stone-500">
                          ШАГ 1 · ТАБЛИЦА 1
                        </div>
                        <div className="text-stone-900 mt-0.5">
                          Строка <span className="font-mono font-black">VX</span> + столбец{' '}
                          <span className="font-mono font-bold">Чётный S/N · ≥ 2 бат.</span> ⇒
                          получаем параграф (напр.{' '}
                          <span className="font-mono font-black text-red-800">§ 14</span>).
                        </div>
                      </div>

                      <div className="bg-white border border-stone-400 p-2">
                        <div className="font-mono text-[10px] font-black text-stone-500">
                          ШАГ 2 · ТАБЛИЦА 2
                        </div>
                        <div className="text-stone-900 mt-0.5">
                          Горит индикатор <span className="font-mono font-black">FRK (−1)</span>.
                          Корректируем ответ задачи:{' '}
                          <span className="font-mono font-black text-red-800">7 − 1 = 6</span>.
                        </div>
                      </div>

                      <div className="bg-white border border-stone-400 p-2">
                        <div className="font-mono text-[10px] font-black text-stone-500">
                          ШАГ 3 · ПАРАГРАФ
                        </div>
                        <div className="text-stone-900 mt-0.5">
                          Открываем <span className="font-mono font-black text-red-800">§ 14</span>,
                          ищем ключ <span className="font-mono font-black">6</span> и диктуем сапёру
                          действие из этой строки!
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Table 1: Master Paragraph Routing Matrix */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wide text-stone-950">
                  ТАБЛИЦА 1. МАТРИЦА ОПРЕДЕЛЕНИЯ ПАРАГРАФА
                </h3>
                <span className="text-[11px] font-medium text-stone-600">
                  Нажмите на ячейку §, чтобы открыть параграф
                </span>
              </div>

              <div className="overflow-x-auto border-2 border-stone-900 bg-white">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-stone-900 text-[#F6F1E3]">
                      <th className="px-2.5 py-2 font-mono text-[11px] sm:text-xs font-black border-r border-stone-700 w-20 text-center">
                        КОД
                      </th>
                      {BOMB_ROUTING_COLUMNS.map((colLabel, colIdx) => {
                        const isColActive = highlightedColumn === colIdx;
                        return (
                          <th
                            key={colLabel}
                            className={`px-2 py-2 font-mono text-[10px] sm:text-xs font-extrabold border-r last:border-r-0 border-stone-700 text-center leading-tight ${
                              isColActive ? 'bg-amber-400 text-stone-950' : ''
                            }`}
                          >
                            {colLabel}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {(routingTable || []).map((row, rIdx) => (
                      <tr
                        key={row.cipherPrefix}
                        className={rIdx % 2 === 0 ? 'bg-[#FCF9F2]' : 'bg-[#F2ECDC]'}
                      >
                        <td className="px-2.5 py-2 font-mono text-sm font-black text-stone-950 text-center border-t border-r border-stone-800 bg-[#EAE1CA]">
                          {row.cipherPrefix}
                        </td>
                        {row.paragraphs.map((paraCode, colIdx) => {
                          const isColActive = highlightedColumn === colIdx;
                          const isDone = Boolean(checkedParagraphs[paraCode]);
                          return (
                            <td
                              key={`${row.cipherPrefix}-${colIdx}`}
                              className={`p-0 border-t border-r last:border-r-0 border-stone-700 text-center ${
                                isColActive ? 'bg-amber-200/80' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => openParagraph(paraCode)}
                                className={`w-full h-full px-2 py-2 font-mono text-xs sm:text-sm font-black transition-colors cursor-pointer hover:bg-stone-900 hover:text-amber-300 ${
                                  focusedParagraph === paraCode
                                    ? 'bg-red-800 text-white'
                                    : isDone
                                      ? 'text-emerald-800 line-through'
                                      : 'text-stone-900'
                                }`}
                              >
                                {paraCode}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Indicator Offset Correction */}
            <div className="space-y-2">
              <h3 className="font-mono text-xs sm:text-sm font-black uppercase tracking-wide text-stone-950">
                ТАБЛИЦА 2. ПОПРАВКА КЛЮЧА ПО ИНДИКАТОРУ КОРПУСА
              </h3>
              <div className="border-2 border-stone-900 bg-white overflow-hidden">
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-stone-900 text-[#F6F1E3] font-mono text-[11px] sm:text-xs">
                      <th className="px-3 py-2 text-left border-r border-stone-700 w-28">
                        ИНДИКАТОР
                      </th>
                      <th className="px-3 py-2 text-left">ПРАВИЛО ПЕРЕСЧЁТА ОТВЕТА ЗАДАЧИ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BOMB_INDICATOR_RULES.map((rule, idx) => {
                      const isNoted = notedIndicator === rule.code;
                      return (
                        <tr
                          key={rule.code}
                          className={
                            isNoted
                              ? 'bg-amber-200/90 font-bold'
                              : idx % 2 === 0
                                ? 'bg-[#FCF9F2]'
                                : 'bg-[#F2ECDC]'
                          }
                        >
                          <td className="px-3 py-2 font-mono font-black text-stone-950 border-t border-r border-stone-800">
                            {rule.code}
                          </td>
                          <td className="px-3 py-2 text-stone-900 border-t border-stone-700 font-semibold">
                            {rule.formulaText}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* Tab 2: Full 20-Paragraph Printed Manual */
          <div className="flex flex-col flex-1 min-h-0">
            {/* Search & Quick Numeric Paragraph Index */}
            <div className="px-4 py-3 border-b border-stone-400 bg-[#EFE7D2] space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={paragraphQuery}
                    onChange={(e) => setParagraphQuery(e.target.value)}
                    placeholder="Поиск параграфа (например: 34 или 71)..."
                    className="w-full pl-9 pr-3 py-1.5 bg-white border-2 border-stone-700 text-stone-950 placeholder:text-stone-500 font-mono text-xs sm:text-sm font-bold focus:outline-none focus:border-red-800"
                  />
                </div>
                {paragraphQuery && (
                  <button
                    type="button"
                    onClick={() => setParagraphQuery('')}
                    className="px-3 py-1.5 bg-stone-800 text-white font-mono text-xs font-bold cursor-pointer hover:bg-stone-700"
                  >
                    Сброс
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {(manual || []).map((sec) => {
                  const isFocused = focusedParagraph === sec.paragraphCode;
                  const isDone = Boolean(checkedParagraphs[sec.paragraphCode]);
                  return (
                    <button
                      key={sec.moduleId}
                      type="button"
                      onClick={() => openParagraph(sec.paragraphCode)}
                      className={`px-2 py-0.5 font-mono text-[11px] font-black border transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-red-800 text-white border-red-950'
                          : isDone
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-700 line-through'
                            : 'bg-[#FAF6EC] text-stone-900 border-stone-600 hover:bg-stone-900 hover:text-amber-300'
                      }`}
                    >
                      {sec.paragraphCode}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Printed Paragraphs List */}
            <div
              ref={scrollContainerRef}
              className={`p-4 space-y-3.5 overflow-y-auto ${
                compact ? 'max-h-[470px]' : 'max-h-[580px]'
              }`}
            >
              {filteredManual.length === 0 ? (
                <div className="py-10 text-center font-mono text-sm text-stone-600">
                  Параграф не найден. Очистите строку поиска.
                </div>
              ) : (
                filteredManual.map((sec) => {
                  const isFocused = focusedParagraph === sec.paragraphCode;
                  const isDone = Boolean(checkedParagraphs[sec.paragraphCode]);
                  return (
                    <article
                      key={sec.moduleId}
                      id={`ktane-para-${sec.paragraphCode.replace(/\s+/g, '')}`}
                      className={`border-2 transition-colors ${
                        isFocused
                          ? 'border-red-800 bg-[#FFFDF7] shadow-md'
                          : isDone
                            ? 'border-emerald-700/70 bg-emerald-50/50 opacity-75'
                            : 'border-stone-800 bg-[#FCF9F2]'
                      }`}
                    >
                      <div className="px-3.5 py-2 border-b-2 border-stone-800 bg-[#EAE1CA] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-sm sm:text-base font-black text-red-900 shrink-0">
                            {sec.paragraphCode}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-stone-950 truncate">
                            {sec.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleChecked(sec.paragraphCode)}
                          className={`px-2 py-0.5 border font-mono text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                            isDone
                              ? 'bg-emerald-700 text-white border-emerald-900'
                              : 'bg-white text-stone-700 border-stone-600 hover:bg-stone-800 hover:text-white'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          <span>{isDone ? 'Готово' : 'Отметить'}</span>
                        </button>
                      </div>

                      <table className="w-full border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-stone-200/80 border-b border-stone-500 font-mono text-[10px] sm:text-[11px] text-stone-700 uppercase">
                            <th className="px-3 py-1 text-center border-r border-stone-500 w-24">
                              Ключ
                            </th>
                            <th className="px-3 py-1 text-left">Инструкция сапёру</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sec.rules.map((rule, rIdx) => (
                            <tr
                              key={`${sec.moduleId}-${rule.answerKey}`}
                              className={rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F6F1E3]'}
                            >
                              <td className="px-3 py-2 font-mono text-sm font-black text-stone-950 text-center border-t border-r border-stone-400">
                                {rule.answerKey}
                              </td>
                              <td className="px-3 py-2 text-stone-900 font-semibold leading-snug border-t border-stone-400">
                                {rule.instruction}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export const BombDefusalView: React.FC<Props> = React.memo(
  ({ room, me, onSelectModule, onAction, onSendChat }) => {
    const bomb = room.bombState;
    const [chatText, setChatText] = useState('');
    const [soloSheetTab, setSoloSheetTab] = useState<'tasks' | 'manual'>('tasks');

    // Instructor's own manual pencil notes (strictly client-local, never auto-filled from bomb!)
    const [noteSnParity, setNoteSnParity] = useState<'even' | 'odd' | null>(null);
    const [noteBatMany, setNoteBatMany] = useState<boolean | null>(null);
    const [noteIndicator, setNoteIndicator] = useState<BombIndicatorCode | null>(null);

    const [attemptedByMod, setAttemptedByMod] = useState<Record<string, string[]>>({});
    const [defusedActionByMod, setDefusedActionByMod] = useState<Record<string, string>>({});
    const [pendingActionByMod, setPendingActionByMod] = useState<Record<string, string>>({});
    const [shakingModId, setShakingModId] = useState<string | null>(null);
    const lastActionRef = useRef<string | null>(null);

    useEffect(() => {
      setAttemptedByMod({});
      setDefusedActionByMod({});
      setPendingActionByMod({});
      setShakingModId(null);
      setNoteSnParity(null);
      setNoteBatMany(null);
      setNoteIndicator(null);
      lastActionRef.current = null;
    }, [room.currentRound, bomb?.modules.length]);

    const defusedCountVal = bomb ? bomb.modules.filter((m) => m.defused).length : 0;

    useEffect(() => {
      if (!bomb?.lastActionText) return;
      const eventKey = `${bomb.lastActionText}|${bomb.strikesLeft}|${defusedCountVal}`;
      if (eventKey === lastActionRef.current) return;
      lastActionRef.current = eventKey;

      if (bomb.lastActionTone === 'success') {
        soundEngine.playCorrect();
        setDefusedActionByMod((prev) => {
          const next = { ...prev };
          for (const mod of bomb.modules) {
            if (mod.defused && !next[mod.id] && pendingActionByMod[mod.id]) {
              next[mod.id] = pendingActionByMod[mod.id];
            }
          }
          return next;
        });
      } else if (bomb.lastActionTone === 'error') {
        soundEngine.playWrong();
        const activeMod = bomb.modules[bomb.activeModuleIndex];
        if (activeMod) {
          setShakingModId(activeMod.id);
          const pending = pendingActionByMod[activeMod.id];
          if (pending) {
            setAttemptedByMod((prev) => ({
              ...prev,
              [activeMod.id]: prev[activeMod.id]?.includes(pending)
                ? prev[activeMod.id]
                : [...(prev[activeMod.id] || []), pending],
            }));
          }
          const timer = setTimeout(() => setShakingModId(null), 500);
          return () => clearTimeout(timer);
        }
      }
    }, [
      bomb?.lastActionText,
      bomb?.lastActionTone,
      bomb?.strikesLeft,
      defusedCountVal,
      bomb?.modules,
      bomb?.activeModuleIndex,
      pendingActionByMod,
    ]);

    const connectedCount = room.players.filter((p) => p.connected).length;
    const isExpert = Boolean(me && bomb && me.id === bomb.bombExpertId);
    const isSolo = connectedCount <= 1;
    const isMultiplayerExpert = isExpert && !isSolo;
    const expertPlayer = room.players.find((p) => p.id === bomb?.bombExpertId);
    const isPlaying = room.status === 'playing';
    const canOperateHardware = isPlaying && (!isExpert || isSolo);

    const activeModule: BombModulePublic | undefined = useMemo(
      () => bomb?.modules[bomb.activeModuleIndex] || bomb?.modules[0],
      [bomb?.modules, bomb?.activeModuleIndex]
    );

    const highlightedColumn = useMemo(() => {
      if (noteSnParity === null || noteBatMany === null) return null;
      return (noteSnParity === 'odd' ? 2 : 0) + (noteBatMany ? 1 : 0);
    }, [noteSnParity, noteBatMany]);

    if (!bomb) return null;

    const defusedCount = bomb.modules.filter((m) => m.defused).length;
    const isExploded = bomb.outcome === 'exploded';
    const isAllDefused = bomb.outcome === 'defused';

    const triggerHardwareAction = (modIdx: number, modId: string, actionId: string) => {
      if (!canOperateHardware) return;
      soundEngine.playTick();
      if (modIdx !== bomb.activeModuleIndex) {
        onSelectModule(modIdx);
      }
      setPendingActionByMod((prev) => ({ ...prev, [modId]: actionId }));
      onAction(modId, actionId);
    };

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatText.trim()) return;
      onSendChat(chatText.trim());
      setChatText('');
    };

    /** Reusable Squad Radio Chat Card */
    const renderRadioChat = (compactHeight?: boolean) => (
      <div className="rounded-xl bg-[#131924] border border-slate-700 overflow-hidden shadow-lg">
        <div className="px-3.5 py-2 border-b border-slate-800 bg-[#0D121B] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>РАЦИЯ ОТРЯДА</span>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            {room.messages.length} сообщ.
          </span>
        </div>

        <div
          className={`px-3 py-2.5 overflow-y-auto space-y-2 ${
            compactHeight ? 'max-h-40 min-h-[100px]' : 'max-h-52 min-h-[120px]'
          }`}
        >
          {room.messages.length === 0 ? (
            <p className="text-xs text-slate-400 italic leading-relaxed">
              {isMultiplayerExpert
                ? 'Спросите сапёров: серийный номер (S/N), число батареек, горящий индикатор и шифр сектора!'
                : 'Передайте инструктору S/N, батарейки, индикатор и диктуйте шифр + ответ задачи!'}
            </p>
          ) : (
            room.messages.map((msg) => (
              <div key={msg.id} className="text-xs leading-snug">
                <span className="font-bold text-amber-300">{msg.playerName}: </span>
                <span className="text-slate-100 break-words">{msg.text}</span>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-2 border-t border-slate-800 bg-[#0D121B] flex items-center gap-2"
        >
          <input
            type="text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            maxLength={140}
            placeholder={
              isMultiplayerExpert
                ? 'Напр.: По VX и чётному S/N → режьте зелёный!'
                : 'Напр.: S/N 7K4-B82, 2 бат., FRK; VX-418-K ответ 6'
            }
            className="flex-1 min-w-0 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={!chatText.trim()}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    );

    /** Physical KTANE Briefcase Bomb (Left 7 cols for Operators & Solo) */
    const renderPhysicalBriefcaseBomb = () => {
      const casing = bomb.casing;

      return (
        <div className="relative pt-7 px-3 sm:px-5">
          {/* Molded Steel Carrying Handle Centered Above Case */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
            <svg viewBox="0 0 210 38" className="w-44 sm:w-52 h-9 drop-shadow-md">
              {/* Handle mounts */}
              <rect x="20" y="24" width="22" height="14" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
              <rect x="168" y="24" width="22" height="14" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
              {/* Steel handle arch */}
              <path
                d="M31 28 L31 13 Q31 4 42 4 L168 4 Q179 4 179 13 L179 28"
                fill="none"
                stroke="#334155"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Rubber grip */}
              <rect x="64" y="0" width="82" height="11" rx="5" fill="#111827" stroke="#64748B" strokeWidth="1.5" />
              <line x1="78" y1="3" x2="78" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="92" y1="3" x2="92" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="106" y1="3" x2="106" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="120" y1="3" x2="120" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="134" y1="3" x2="134" y2="8" stroke="#475569" strokeWidth="2" />
            </svg>
          </div>

          {/* Left External Explosive Charge Cylinder + Blasting Cables */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center justify-center gap-3 absolute left-0 top-16 bottom-12 w-5 z-0 pointer-events-none"
          >
            <div className="w-4 flex-1 rounded-l-lg bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#991B1B] border-y-2 border-l-2 border-[#EF4444]/60 shadow-lg flex flex-col justify-between py-4">
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
            </div>
          </div>

          {/* Right External Explosive Charge Cylinder + Blasting Cables */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col items-center justify-center gap-3 absolute right-0 top-16 bottom-12 w-5 z-0 pointer-events-none"
          >
            <div className="w-4 flex-1 rounded-r-lg bg-gradient-to-l from-[#7F1D1D] via-[#B91C1C] to-[#991B1B] border-y-2 border-r-2 border-[#EF4444]/60 shadow-lg flex flex-col justify-between py-4">
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
              <div className="h-2.5 bg-slate-800 border-y border-slate-500" />
            </div>
          </div>

          {/* HEAVY STEEL BRIEFCASE CHASSIS */}
          <div
            className={`relative z-10 rounded-2xl border-[3px] p-3.5 sm:p-5 shadow-[0_22px_50px_rgba(0,0,0,0.65)] transition-colors ${
              isExploded
                ? 'border-red-500 bg-gradient-to-b from-[#3A1414] via-[#260C0C] to-[#1A0707]'
                : isAllDefused
                  ? 'border-emerald-500 bg-gradient-to-b from-[#133227] via-[#0D231B] to-[#081712]'
                  : 'border-[#57657A] bg-gradient-to-b from-[#2E3643] via-[#222833] to-[#171C24]'
            }`}
          >
            {/* Corner Industrial Hex Bolts */}
            {[
              'top-2 left-2',
              'top-2 right-2',
              'bottom-2 left-2',
              'bottom-2 right-2',
            ].map((pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={`absolute ${pos} w-3.5 h-3.5 rounded-full bg-[#4A5568] border border-[#94A3B8] shadow-inner flex items-center justify-center`}
              >
                <span className="w-2 h-0.5 bg-[#0F172A] rotate-45 block" />
              </span>
            ))}

            {/* 1. DETONATOR BRIDGE (Hazard Stripe + 7-Segment LED Clock + Strike Lamps) */}
            <div className="rounded-xl bg-[#0D1118] border-2 border-[#475569] overflow-hidden shadow-lg">
              <div
                className="h-2.5 w-full"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, #F59E0B, #F59E0B 10px, #111827 10px, #111827 20px)',
                }}
              />
              <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                      isAllDefused
                        ? 'bg-emerald-950 border-emerald-400 text-emerald-400'
                        : 'bg-red-950 border-red-500 text-red-400'
                    }`}
                  >
                    <Bomb className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] font-bold text-slate-400">
                      ЗАРЯД {room.currentRound + 1}/{room.totalRounds} · ОТКЛЮЧЕНО{' '}
                      <span className="text-emerald-400 font-black">
                        {defusedCount}/{bomb.modules.length}
                      </span>
                    </div>
                    <div className="text-sm font-black tracking-wide text-white uppercase">
                      {isAllDefused
                        ? 'УСТРОЙСТВО ОБЕЗВРЕЖЕНО'
                        : isExploded
                          ? 'ДЕТОНАЦИЯ ЗАРЯДА!'
                          : 'КОРПУС ЗАРЯДА · ПАНЕЛЬ САПЁРА'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <BombCountdownDisplay
                    status={room.status}
                    roundEndsAt={room.roundEndsAt}
                    pauseRemainingMs={room.pauseRemainingMs}
                    fallbackSec={room.settings.timePerRoundSec}
                    outcome={bomb.outcome}
                  />

                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                      Ошибки
                    </span>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: bomb.maxStrikes }).map((_, idx) => {
                        const usedStrike = idx >= bomb.strikesLeft;
                        return (
                          <span
                            key={idx}
                            className={`w-6 h-6 rounded border-2 font-mono text-xs font-black flex items-center justify-center ${
                              usedStrike
                                ? 'bg-red-600 border-red-300 text-white shadow-[0_0_8px_rgba(239,68,68,0.85)]'
                                : 'bg-[#090D14] border-slate-700 text-slate-600'
                            }`}
                          >
                            {usedStrike ? 'X' : '•'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. BOLTED EDGEWORK HARDWARE STRIP (S/N Plate + AA Battery Bay + Indicator Lamp + Seal) */}
            {casing && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* Riveted Serial Number Metal Plate */}
                <div className="rounded-lg bg-gradient-to-b from-[#CBD5E1] to-[#94A3B8] text-slate-950 border-2 border-[#475569] px-2.5 py-2 shadow-inner flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9px] font-mono font-black tracking-wide text-slate-700 uppercase">
                    <span>СЕРИЙНЫЙ № (S/N)</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  </div>
                  <div className="font-mono text-sm sm:text-base font-black tracking-[0.12em] text-slate-950 mt-0.5">
                    {casing.serialNumber}
                  </div>
                </div>

                {/* Physical AA Battery Bay */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9px] font-mono font-bold text-slate-400 uppercase">
                    <span>БАТАРЕЙКИ</span>
                    <span className="text-amber-300 font-black">{casing.batteries} ШТ.</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {Array.from({ length: 4 }).map((_, idx) => {
                      const hasBat = idx < casing.batteries;
                      return (
                        <div
                          key={idx}
                          className={`flex-1 h-5 rounded-xs border flex items-center overflow-hidden ${
                            hasBat
                              ? 'border-amber-400/80 bg-[#1F2937]'
                              : 'border-slate-800 bg-[#070A0F] opacity-40'
                          }`}
                        >
                          {hasBat && (
                            <>
                              <div className="w-2.5 h-full bg-amber-500 shrink-0" />
                              <div className="flex-1 h-full bg-slate-800 flex items-center justify-center text-[8px] font-mono font-black text-amber-200">
                                AA
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Glowing Hardware Indicator Lamp */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                    ИНДИКАТОР
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.95)] shrink-0" />
                    <span className="font-mono text-base font-black tracking-[0.18em] text-amber-200">
                      {casing.indicator}
                    </span>
                  </div>
                </div>

                {/* Security Seal Plate */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                    ПЛОМБА КОРПУСА
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className={`w-3 h-3 rounded-full border shrink-0 ${SEAL_COLOR_DOT[casing.sealColor]}`}
                    />
                    <span className="font-mono text-xs font-black text-slate-200 truncate">
                      {casing.sealLabel}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. BOLTED STEEL MODULE BAYS GRID */}
            <div className="mt-3.5 rounded-xl bg-[#0D131D] border-2 border-[#3C4759] p-3 space-y-3 shadow-inner">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>ОТСЕКИ БОМБЫ ({bomb.modules.length}) — НАЖМИТЕ ДЛЯ ДОСТУПА</span>
                <span className="text-amber-300 font-black">
                  ВЫБРАН: {activeModule?.serialTag}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {bomb.modules.map((mod, idx) => {
                  const isSelected = idx === bomb.activeModuleIndex;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playTick();
                        onSelectModule(idx);
                      }}
                      className={`relative rounded-lg border-2 px-2.5 py-2 text-left transition-all cursor-pointer ${
                        mod.defused
                          ? 'bg-[#092119] border-emerald-500/80 text-emerald-200'
                          : isSelected
                            ? 'bg-[#251E10] border-amber-400 text-white shadow-[0_0_0_1px_rgba(251,191,36,0.4)]'
                            : 'bg-[#19212E] border-[#3F4B5E] text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-black tracking-tight text-amber-300">
                          {mod.serialTag}
                        </span>
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
                            mod.defused
                              ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
                              : isSelected
                                ? 'bg-amber-400 border-amber-200'
                                : 'bg-red-500 border-red-300'
                          }`}
                        />
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-slate-300 truncate">
                        <span className="opacity-80 shrink-0">{MODULE_TYPE_ICONS[mod.type]}</span>
                        <span className="truncate">{MODULE_TYPE_LABELS[mod.type]}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 4. EXPANDED ACTIVE SERVICE BAY */}
              {activeModule && (
                <div
                  className={`rounded-xl border-2 p-3.5 transition-all ${
                    shakingModId === activeModule.id ? 'animate-shake border-red-500' : ''
                  } ${
                    activeModule.defused
                      ? 'bg-[#081A14] border-emerald-500/70'
                      : 'bg-[#111722] border-[#4A5568]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-700/80">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/70 font-mono text-xs font-black text-amber-300">
                        {activeModule.serialTag}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-white">
                        {activeModule.title}
                      </h3>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-black uppercase ${
                        activeModule.defused ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {activeModule.defused ? 'ОТСЕК ОБЕЗВРЕЖЕН' : 'АКТИВЕН'}
                    </span>
                  </div>

                  <BombHardwareModule
                    mod={activeModule}
                    canOperate={canOperateHardware}
                    triedActions={attemptedByMod[activeModule.id] || []}
                    winningActionId={defusedActionByMod[activeModule.id]}
                    onTriggerAction={(actionId) =>
                      triggerHardwareAction(bomb.activeModuleIndex, activeModule.id, actionId)
                    }
                  />
                </div>
              )}

              {/* Live Hardware Event Feedback Strip */}
              {bomb.lastActionText && (
                <div
                  className={`rounded-lg border px-3.5 py-2 text-xs font-bold flex items-center gap-2 ${
                    bomb.lastActionTone === 'success'
                      ? 'bg-emerald-950/75 border-emerald-500/70 text-emerald-200'
                      : bomb.lastActionTone === 'error'
                        ? 'bg-red-950/80 border-red-500/70 text-red-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {bomb.lastActionTone === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                  )}
                  <span>{bomb.lastActionText}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    };

    /** Field Clipboard showing Cipher -> Math Task for Operators & Solo */
    const renderTaskClipboard = () => (
      <div className="rounded-2xl bg-[#FBF8F1] text-slate-900 border-2 border-slate-800 shadow-xl overflow-hidden">
        {/* Metallic Clipboard Clamp Bar */}
        <div className="px-4 py-3 bg-[#1E2532] text-white border-b-2 border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-xs sm:text-sm font-black tracking-wide uppercase">
                ЛИСТ ЗАДАНИЙ САПЁРА
              </div>
              <div className="text-[11px] text-slate-300">
                Решите задачу и продиктуйте инструктору шифр + ответ
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-black text-amber-300">
            {defusedCount}/{bomb.modules.length}
          </span>
        </div>

        <div className="p-3 space-y-2.5 max-h-[520px] overflow-y-auto">
          {bomb.modules.map((mod, idx) => {
            const isSelected = idx === bomb.activeModuleIndex;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  onSelectModule(idx);
                }}
                className={`w-full text-left rounded-xl border-2 p-3 transition-all cursor-pointer ${
                  mod.defused
                    ? 'bg-emerald-50 border-emerald-500/70 opacity-75'
                    : isSelected
                      ? 'bg-amber-50 border-amber-500 shadow-sm'
                      : 'bg-white border-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs font-black tracking-wider shrink-0">
                      {mod.serialTag}
                    </span>
                    <span className="text-xs font-extrabold text-slate-700 truncate">
                      {mod.title}
                    </span>
                  </div>
                  {mod.defused ? (
                    <span className="text-[11px] font-mono font-black text-emerald-700 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      СНЯТО
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                      #{idx + 1}
                    </span>
                  )}
                </div>

                <div className="text-sm text-slate-950 font-medium leading-relaxed">
                  <MathText text={mod.mathPrompt} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );

    return (
      <div className="space-y-4">
        {/* TOP SQUAD & ROLE BAR (Compact, scoreless, zero static clutter) */}
        <div className="rounded-xl bg-[#111722] border border-slate-700 px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            {isMultiplayerExpert ? (
              <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <div className="text-xs sm:text-sm font-extrabold text-white leading-snug">
              {isSolo
                ? 'Одиночное разминирование: корпус бомбы, лист заданий и печатное руководство KTANE'
                : isMultiplayerExpert
                  ? 'ВЫ — ИНСТРУКТОР! Бомбу видят только сапёры. Запросите S/N, батарейки, индикатор и шифры отсеков.'
                  : `Вы — сапёр! Инструкция только у ${expertPlayer?.name ?? 'Инструктора'}. Сообщите S/N, батарейки, индикатор и диктуйте шифр + ответ!`}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {room.players.map((p) => {
              const pIsExpert = p.id === bomb.bombExpertId;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${
                    pIsExpert
                      ? 'bg-amber-950/75 border-amber-500/70 text-amber-200'
                      : 'bg-slate-800/90 border-slate-700 text-slate-200'
                  }`}
                >
                  <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                  <span className="max-w-[96px] truncate">{p.name}</span>
                  {p.isHost && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                  <span className="font-mono text-[10px] opacity-80">
                    {pIsExpert ? 'Инструктор' : 'Сапёр'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* ROLE-SPLIT WORKSPACE:                                                 */}
        {/*   A) Multiplayer Instructor -> 8-col KTANE Manual + 4-col Desk/Notes  */}
        {/*   B) Operators & Solo       -> 7-col Briefcase Bomb + 5-col Clipboard */}
        {/* ===================================================================== */}
        {isMultiplayerExpert ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT 8 COLS: KTANE PRINTED FIELD MANUAL BINDER */}
            <div className="lg:col-span-8">
              <KtaneManualBinder
                routingTable={bomb.routingTable}
                manual={bomb.manual}
                highlightedColumn={highlightedColumn}
                notedIndicator={noteIndicator}
              />
            </div>

            {/* RIGHT 4 COLS: INSTRUCTOR RADIO DESK (Clock, Sector LEDs, Pencil Notes, Chat) */}
            <div className="lg:col-span-4 space-y-4">
              {/* Live Bomb Telemetry Box (NO bomb visuals, NO ciphers leaked!) */}
              <div className="rounded-xl bg-[#121822] border-2 border-slate-700 p-3.5 text-white space-y-3 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                      ЗАРЯД {room.currentRound + 1}/{room.totalRounds}
                    </div>
                    <div className="font-mono text-sm font-black text-emerald-400">
                      СНЯТО {defusedCount}/{bomb.modules.length}
                    </div>
                  </div>

                  <BombCountdownDisplay
                    status={room.status}
                    roundEndsAt={room.roundEndsAt}
                    pauseRemainingMs={room.pauseRemainingMs}
                    fallbackSec={room.settings.timePerRoundSec}
                    outcome={bomb.outcome}
                    compact
                  />
                </div>

                {/* Strikes & Masked Sector Status Lights */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {bomb.modules.map((mod, idx) => (
                      <span
                        key={mod.id}
                        title={`Отсек #${idx + 1}`}
                        className={`w-6 h-6 rounded border font-mono text-[11px] font-black flex items-center justify-center ${
                          mod.defused
                            ? 'bg-emerald-950 border-emerald-400 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {Array.from({ length: bomb.maxStrikes }).map((_, idx) => {
                      const usedStrike = idx >= bomb.strikesLeft;
                      return (
                        <span
                          key={idx}
                          className={`w-6 h-6 rounded border font-mono text-xs font-black flex items-center justify-center ${
                            usedStrike
                              ? 'bg-red-600 border-red-300 text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-600'
                          }`}
                        >
                          {usedStrike ? 'X' : '•'}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {bomb.lastActionText && (
                  <div
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                      bomb.lastActionTone === 'success'
                        ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                        : bomb.lastActionTone === 'error'
                          ? 'bg-red-950/75 border-red-500/60 text-red-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    {bomb.lastActionText}
                  </div>
                )}
              </div>

              {/* Instructor Pencil Scratchpad (Manually records what Operators report!) */}
              <div className="rounded-xl bg-[#F6F1E3] text-stone-900 border-2 border-stone-800 p-3.5 space-y-3 shadow-lg">
                <div className="flex items-center justify-between border-b border-stone-400 pb-2">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-black uppercase text-stone-900">
                    <Pencil className="w-3.5 h-3.5 text-red-800" />
                    <span>БЛОКНОТ ИНСТРУКТОРА</span>
                  </div>
                  {(noteSnParity !== null || noteBatMany !== null || noteIndicator !== null) && (
                    <button
                      type="button"
                      onClick={() => {
                        setNoteSnParity(null);
                        setNoteBatMany(null);
                        setNoteIndicator(null);
                      }}
                      className="font-mono text-[10px] font-bold text-red-800 hover:underline cursor-pointer"
                    >
                      Стереть
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-stone-700 leading-snug">
                  Отмечайте данные корпуса со слов сапёров — нужный столбец подсветится в Таблице 1.
                </p>

                {/* S/N Parity Note */}
                <div className="space-y-1">
                  <div className="font-mono text-[10px] font-black text-stone-600 uppercase">
                    Последняя цифра S/N
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'even', label: 'Чётная (0,2,4,6,8)' },
                        { id: 'odd', label: 'Нечётная (1,3,5,7,9)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          setNoteSnParity((prev) => (prev === opt.id ? null : opt.id));
                        }}
                        className={`px-2 py-1.5 border font-mono text-[11px] font-black cursor-pointer transition-colors ${
                          noteSnParity === opt.id
                            ? 'bg-stone-900 text-amber-300 border-stone-950'
                            : 'bg-white text-stone-800 border-stone-500 hover:bg-stone-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Battery Count Note */}
                <div className="space-y-1">
                  <div className="font-mono text-[10px] font-black text-stone-600 uppercase">
                    Количество батареек
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { many: false, label: '1 батарейка' },
                        { many: true, label: '2 и больше (≥ 2)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={String(opt.many)}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          setNoteBatMany((prev) => (prev === opt.many ? null : opt.many));
                        }}
                        className={`px-2 py-1.5 border font-mono text-[11px] font-black cursor-pointer transition-colors ${
                          noteBatMany === opt.many
                            ? 'bg-stone-900 text-amber-300 border-stone-950'
                            : 'bg-white text-stone-800 border-stone-500 hover:bg-stone-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Indicator Lamp Note */}
                <div className="space-y-1">
                  <div className="font-mono text-[10px] font-black text-stone-600 uppercase">
                    Горящий индикатор
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {BOMB_INDICATOR_RULES.map((rule) => (
                      <button
                        key={rule.code}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          setNoteIndicator((prev) => (prev === rule.code ? null : rule.code));
                        }}
                        className={`px-1.5 py-1.5 border font-mono text-xs font-black cursor-pointer transition-colors ${
                          noteIndicator === rule.code
                            ? 'bg-red-800 text-white border-red-950'
                            : 'bg-white text-stone-900 border-stone-500 hover:bg-stone-200'
                        }`}
                      >
                        <div>{rule.code}</div>
                        <div className="text-[10px] opacity-80">
                          {rule.offset >= 0 ? `+${rule.offset}` : rule.offset}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Squad Radio Chat */}
              {renderRadioChat(true)}
            </div>
          </div>
        ) : (
          /* OPERATORS & SOLO LAYOUT: LEFT 7 COLS = PHYSICAL BRIEFCASE BOMB, RIGHT 5 COLS = CLIPBOARD / SOLO MANUAL + CHAT */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">{renderPhysicalBriefcaseBomb()}</div>

            <div className="lg:col-span-5 space-y-4">
              {isSolo && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#111722] border border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTick();
                      setSoloSheetTab('tasks');
                    }}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      soloSheetTab === 'tasks'
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Лист заданий</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTick();
                      setSoloSheetTab('manual');
                    }}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      soloSheetTab === 'manual'
                        ? 'bg-[#F6F1E3] text-stone-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Инструкция KTANE</span>
                  </button>
                </div>
              )}

              {!isSolo || soloSheetTab === 'tasks' ? (
                renderTaskClipboard()
              ) : (
                <KtaneManualBinder
                  routingTable={bomb.routingTable}
                  manual={bomb.manual}
                  highlightedColumn={null}
                  notedIndicator={null}
                  compact
                />
              )}

              {!isSolo && renderRadioChat(true)}
            </div>
          </div>
        )}
      </div>
    );
  }
);
