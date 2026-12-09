import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Crown,
  Search,
  ClipboardList,
  Table2,
  Check,
  Pencil,
  Calculator,
  HelpCircle,
  MessageSquarePlus,
  ArrowLeft,
} from 'lucide-react';
import {
  BombCasingInfo,
  BombCodonGroup,
  BombIndicatorCode,
  BombIndicatorColor,
  BombManualSection,
  BombMathNote,
  BombModulePublic,
  BombModuleType,
  BombRole,
  ChatGuessMessage,
  PlayerPublicState,
  RoomPublicState,
} from '../../shared/types';
import {
  BOMB_INDICATOR_RULES,
  BOMB_RIGHT_SUBROWS,
  BOMB_TOP_COLUMNS,
} from '../../shared/bombData';
import { MathText } from '../MathText';
import { AnimalAvatar } from '../AnimalAvatar';
import { soundEngine } from '../../utils/sound';
import { BombHardwareModule } from './BombHardwareModules';
import { BombBriefingModal, ROLE_SHORT_LABEL } from './BombBriefingModal';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onSelectModule: (index: number) => void;
  onAction: (moduleId: string, actionId: string) => void;
  onSubmitMathNote: (moduleId: string, answer: string) => void;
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

const INDICATOR_LAMP_STYLES: Record<
  BombIndicatorColor,
  { dot: string; glow: string; text: string; lightDot: string }
> = {
  emerald: {
    dot: 'bg-emerald-400 border-emerald-100',
    glow: 'shadow-[0_0_12px_rgba(52,211,153,0.95)]',
    text: 'text-emerald-300',
    lightDot: 'bg-emerald-600 border-emerald-800',
  },
  blue: {
    dot: 'bg-sky-400 border-sky-100',
    glow: 'shadow-[0_0_12px_rgba(56,189,248,0.95)]',
    text: 'text-sky-300',
    lightDot: 'bg-blue-600 border-blue-900',
  },
  red: {
    dot: 'bg-red-500 border-red-200',
    glow: 'shadow-[0_0_12px_rgba(239,68,68,0.95)]',
    text: 'text-red-300',
    lightDot: 'bg-red-600 border-red-900',
  },
  amber: {
    dot: 'bg-amber-400 border-amber-100',
    glow: 'shadow-[0_0_12px_rgba(251,191,36,0.95)]',
    text: 'text-amber-300',
    lightDot: 'bg-amber-500 border-amber-800',
  },
};

/** 4-row Latin Alphabet Reference matching the exact 4 Left-Axis X-groups AND Top/Right A–M / N–Z halves */
const LATIN_ALPHABET_ROWS = [
  { group: 'A–F', half: 'Первая половина (A–M)', letters: ['A', 'B', 'C', 'D', 'E', 'F'], isFirstHalf: true },
  { group: 'G–M', half: 'Первая половина (A–M)', letters: ['G', 'H', 'I', 'J', 'K', 'L', 'M'], isFirstHalf: true },
  { group: 'N–S', half: 'Вторая половина (N–Z)', letters: ['N', 'O', 'P', 'Q', 'R', 'S'], isFirstHalf: false },
  { group: 'T–Z', half: 'Вторая половина (N–Z)', letters: ['T', 'U', 'V', 'W', 'X', 'Y', 'Z'], isFirstHalf: false },
] as const;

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
 * Isolated Radio Chat component so typing into the input NEVER re-renders the bomb, 64-cell matrix, or task list.
 */
const SquadRadioChat: React.FC<{
  messages: ChatGuessMessage[];
  myRole: BombRole;
  compactHeight?: boolean;
  onSendChat: (text: string) => void;
}> = React.memo(({ messages, myRole, compactHeight, onSendChat }) => {
  const [chatText, setChatText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText.trim());
    setChatText('');
  };

  return (
    <div className="rounded-xl bg-[#131924] border border-slate-700 overflow-hidden shadow-lg">
      <div className="px-3.5 py-2 border-b border-slate-800 bg-[#0D121B] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-200">
          <Radio className="w-3.5 h-3.5 text-emerald-400" />
          <span>РАЦИЯ ОТРЯДА</span>
        </div>
        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
          {messages.length} сообщ.
        </span>
      </div>

      <div
        className={`px-3 py-2.5 overflow-y-auto space-y-2 ${
          compactHeight ? 'max-h-40 min-h-[100px]' : 'max-h-56 min-h-[130px]'
        }`}
      >
        {messages.length === 0 ? (
          <p className="text-xs text-slate-400 italic leading-relaxed">
            {myRole === 'sapper'
              ? 'Назовите серийный номер, число батареек, цвет лампы и шифр выбранного отсека!'
              : myRole === 'instructor'
                ? 'Узнайте у Сапёра данные корпуса и шифр, а у Математиков — ответ задачи!'
                : 'Решайте задачи и нажимайте «Написать ответ» — число сразу попадёт Инструктору!'}
          </p>
        ) : (
          messages.map((msg) => (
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
            myRole === 'sapper'
              ? 'Напр.: серийный чётный, 3 батарейки, красный, шифр BK-418-W'
              : myRole === 'instructor'
                ? 'Напр.: В отсеке BK-418-W перережь зелёный провод!'
                : 'Сообщение команде...'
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
});

/**
 * Isolated Math Task Card so typing an answer in one task NEVER re-renders sibling tasks or the Manual.
 */
const MathTaskCard: React.FC<{
  mod: BombModulePublic;
  index: number;
  savedNote?: BombMathNote;
  isPlaying: boolean;
  onSubmitMathNote: (moduleId: string, answer: string) => void;
}> = React.memo(({ mod, index, savedNote, isPlaying, onSubmitMathNote }) => {
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [draftVal, setDraftVal] = useState('');

  const handleOpen = () => {
    soundEngine.playTick();
    setDraftVal(savedNote?.answer ?? '');
    setIsInputOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftVal.trim();
    if (!cleaned) return;
    soundEngine.playTick();
    onSubmitMathNote(mod.id, cleaned);
    setIsInputOpen(false);
  };

  return (
    <div
      className={`rounded-xl border-2 p-3 transition-colors flex flex-col justify-between gap-2.5 ${
        mod.defused
          ? 'bg-emerald-50 border-emerald-500/70 opacity-75'
          : savedNote
            ? 'bg-sky-50/70 border-sky-500/70'
            : 'bg-white border-slate-300'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2.5 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs sm:text-sm font-black tracking-wider shrink-0">
              {mod.serialTag}
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-500">
              Отсек #{index + 1}
            </span>
          </div>

          {mod.defused ? (
            <span className="text-[11px] font-mono font-black text-emerald-700 flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              СНЯТО
            </span>
          ) : savedNote ? (
            <span className="px-2 py-0.5 rounded bg-sky-600 text-white font-mono text-[11px] font-black shrink-0 tabular-nums">
              Ответ: {savedNote.answer}
            </span>
          ) : null}
        </div>

        <div className="text-sm text-slate-950 font-medium leading-relaxed">
          <MathText text={mod.mathPrompt} />
        </div>
      </div>

      {!mod.defused && isPlaying && (
        <div className="pt-2 border-t border-slate-200">
          {isInputOpen ? (
            <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={draftVal}
                onChange={(e) => setDraftVal(e.target.value)}
                maxLength={24}
                placeholder="Введите число..."
                className="flex-1 min-w-0 rounded-lg bg-white border-2 border-sky-500 px-2.5 py-1.5 font-mono text-xs sm:text-sm font-bold text-slate-950 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftVal.trim()}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                Отправить
              </button>
              <button
                type="button"
                onClick={() => setIsInputOpen(false)}
                className="px-2 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 truncate">
                {savedNote ? `Отправил(а): ${savedNote.authorName}` : 'Ответ ещё не записан'}
              </span>
              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 text-amber-300" />
                <span>{savedNote ? 'Изменить ответ' : 'Написать ответ'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

/**
 * Authentic KTANE Printed Field Manual Binder:
 * - Clear top guide: 1) Serial Number, Indicator Color, Batteries  2) Cipher XY-AAA-H explanation
 * - 4-row Latin Alphabet helper matching X groups (A–F, G–M, N–S, T–Z) & A–M / N–Z halves
 * - Full unabbreviated 4×4×4 3-Axis Codon Matrix (Table 1) + Colored Indicator Correction (Table 2)
 * - Fast "Вернуться к таблице шифров" button both in the sticky paragraph bar and on focused paragraphs!
 */
const KtaneManualBinder: React.FC<{
  codonTable: BombCodonGroup[] | null;
  manual: BombManualSection[] | null;
  noteSnParity: 'even' | 'odd' | null;
  noteBatGroup: 'low' | 'high' | null;
  notedIndicator: BombIndicatorCode | null;
  compact?: boolean;
}> = React.memo(({ codonTable, manual, noteSnParity, noteBatGroup, notedIndicator, compact }) => {
  const [binderTab, setBinderTab] = useState<'tables' | 'paragraphs'>('tables');
  const [showGuideIntro, setShowGuideIntro] = useState(true);
  const [focusedParagraph, setFocusedParagraph] = useState<string | null>(null);
  const [paragraphQuery, setParagraphQuery] = useState('');
  const [checkedParagraphs, setCheckedParagraphs] = useState<Record<string, boolean>>({});
  const tablesScrollRef = useRef<HTMLDivElement | null>(null);
  const paragraphsScrollRef = useRef<HTMLDivElement | null>(null);

  const returnToTable = useCallback(() => {
    soundEngine.playTick();
    setBinderTab('tables');
    requestAnimationFrame(() => {
      if (tablesScrollRef.current) {
        const tableEl = document.getElementById('ktane-codon-table');
        if (tableEl) {
          tableEl.scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
      }
    });
  }, []);

  const openParagraph = useCallback((code: string) => {
    soundEngine.playTick();
    setFocusedParagraph(code);
    setParagraphQuery('');
    setBinderTab('paragraphs');
    requestAnimationFrame(() => {
      const target = document.getElementById(`ktane-para-${code.replace(/\s+/g, '')}`);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'center' });
      }
    });
  }, []);

  const toggleChecked = useCallback((code: string) => {
    soundEngine.playTick();
    setCheckedParagraphs((prev) => ({ ...prev, [code]: !prev[code] }));
  }, []);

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

  const isColHighlighted = (colIdx: number) => {
    if (noteSnParity === null) return false;
    return noteSnParity === 'even' ? colIdx <= 1 : colIdx >= 2;
  };

  const isSubRowHighlighted = (subIdx: number) => {
    if (noteBatGroup === null) return false;
    return noteBatGroup === 'low' ? subIdx <= 1 : subIdx >= 2;
  };

  return (
    <div className="relative rounded-2xl bg-[#F6F1E3] text-stone-900 border-2 border-stone-800 shadow-[0_14px_34px_rgba(0,0,0,0.45)] overflow-hidden flex">
      {/* Left Binder Spine & Punch Holes */}
      <div
        aria-hidden="true"
        className="w-6 sm:w-7 shrink-0 bg-[#E7DEC8] border-r border-stone-400 flex flex-col items-center justify-around py-6 select-none"
      >
        {[0, 1, 2, 3, 4, 5].map((hole) => (
          <div
            key={hole}
            className="w-3 h-3 rounded-full bg-stone-800/85 border border-stone-500 shadow-inner"
          />
        ))}
      </div>

      {/* Main Cream Paper Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Manual Cover Strip */}
        <div className="px-4 sm:px-5 py-3 border-b-2 border-stone-800 bg-[#EFE7D2] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold text-red-800">
              Руководство инструктора · 3-осевая матрица шифров
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-stone-950 leading-tight">
              ИНСТРУКЦИЯ ПО ОБЕЗВРЕЖИВАНИЮ БОМБЫ
            </h2>
          </div>
          <div className="font-mono text-xs font-bold text-stone-700">
            Параграфов: {manual?.length ?? 0}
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
            className={`flex-1 px-3 py-2.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer border-r border-stone-700 whitespace-nowrap ${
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
            className={`flex-1 px-3 py-2.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              binderTab === 'paragraphs'
                ? 'bg-[#F6F1E3] text-stone-950'
                : 'bg-[#DFD5BC] text-stone-700 hover:bg-[#EAE1CA]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>2. Параграфы ({manual?.length ?? 20})</span>
          </button>
        </div>

        {/* Tab 1: Clear Intro -> 4-Row Latin Alphabet -> Unabbreviated 3-Axis Codon Matrix -> Indicator Table */}
        {binderTab === 'tables' ? (
          <div
            ref={tablesScrollRef}
            className={`p-3.5 sm:p-5 space-y-4 overflow-y-auto ${
              compact ? 'max-h-[680px]' : 'max-h-[780px]'
            }`}
          >
            {/* CLEAR BEGINNING OF MANUAL: 1. Serial Number, Indicator, Batteries -> 2. Cipher Explanation */}
            <div className="border-2 border-stone-800 bg-[#FBF8F0] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#EAE1CA] border-b border-stone-700 flex items-center justify-between gap-2">
                <div className="text-xs font-black text-red-900">
                  С чего начать: 3 параметра корпуса и разбор шифра
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setShowGuideIntro((v) => !v);
                  }}
                  className="text-xs font-bold text-stone-800 underline hover:text-red-800 cursor-pointer shrink-0"
                >
                  {showGuideIntro ? 'Свернуть памятку' : 'Показать памятку'}
                </button>
              </div>

              {showGuideIntro && (
                <div className="p-3.5 space-y-3.5 text-xs leading-snug">
                  {/* Part 1: Serial Number, Indicator, Batteries */}
                  <div className="space-y-2">
                    <div className="text-xs font-black text-stone-900">
                      1. Сначала спросите у Сапёра три параметра на корпусе бомбы:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* 1. Serial Number */}
                      <div className="border border-stone-700 bg-[#E8EEF5] p-2.5 space-y-1">
                        <div className="text-[11px] font-black text-stone-900">
                          ① Серийный номер
                        </div>
                        <div className="font-mono text-sm font-black tracking-wider text-stone-950">
                          7K4-B8
                          <span className="px-1 py-0.5 ml-0.5 bg-red-800 text-white">2</span>
                        </div>
                        <p className="text-[11px] text-stone-800">
                          Смотрим только на <strong>последнюю цифру</strong>: чётная (0, 2, 4, 6, 8)
                          или нечётная (1, 3, 5, 7, 9). Она задаёт половину столбцов сверху.
                        </p>
                      </div>

                      {/* 2. Indicator Color */}
                      <div className="border border-stone-700 bg-stone-900 text-stone-100 p-2.5 space-y-1">
                        <div className="text-[11px] font-black text-amber-300">
                          ② Цвет индикатора
                        </div>
                        <div className="flex items-center gap-2 font-mono text-xs font-black">
                          <span className="w-3 h-3 rounded-full bg-red-500 border border-red-200 inline-block shrink-0" />
                          <span>КРАСНЫЙ (FRK)</span>
                        </div>
                        <p className="text-[11px] text-stone-300">
                          Цвет горящей лампы даёт <strong>поправку к ответу</strong> задачи (Таблица 2 внизу): Зелёный +0, Синий +1, Красный −1, Жёлтый +2.
                        </p>
                      </div>

                      {/* 3. Batteries */}
                      <div className="border border-stone-700 bg-stone-900 text-stone-100 p-2.5 space-y-1">
                        <div className="text-[11px] font-black text-amber-300">
                          ③ Батарейки
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono text-[10px] font-black">
                            AA
                          </span>
                          <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono text-[10px] font-black">
                            AA
                          </span>
                          <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono text-[10px] font-black">
                            AA
                          </span>
                          <span className="font-mono text-xs font-black text-amber-300 ml-1">
                            3 шт.
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-300">
                          Важна группа: <strong>1–2 батарейки</strong> или <strong>3–4 батарейки</strong>. Она задаёт нужную строку справа.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Part 2: Cipher XY-AAA-H Explanation */}
                  <div className="border-t border-dashed border-stone-400 pt-3 space-y-2">
                    <div className="text-xs font-black text-stone-900">
                      2. Затем возьмите шифр отсека вида <span className="font-mono">XY-AAA-H</span> (пример: <span className="font-mono text-red-900">BK-418-W</span>):
                    </div>

                    <div className="flex flex-wrap items-center gap-3 bg-white border border-stone-400 p-2.5">
                      <div className="font-mono text-base font-black tracking-wider flex items-center gap-1 shrink-0">
                        <span className="px-1.5 py-0.5 bg-red-700 text-white">B</span>
                        <span className="px-1.5 py-0.5 bg-sky-700 text-white">K</span>
                        <span className="text-stone-400">-418-</span>
                        <span className="px-1.5 py-0.5 bg-amber-600 text-white">W</span>
                      </div>

                      <div className="text-[11px] text-stone-900 leading-relaxed flex-1 min-w-[220px]">
                        <span className="font-bold text-red-800">1-я буква (B)</span> — блок <strong>слева</strong> (A–F) ·{' '}
                        <span className="font-bold text-sky-800">2-я буква (K)</span> + серийный номер — столбец <strong>сверху</strong> ·{' '}
                        <span className="font-bold text-amber-800">Последняя буква (W)</span> + батарейки — строка <strong>справа</strong>.
                        Цифры <span className="font-mono font-bold">418</span> нужны только чтобы Математики нашли нужную задачу.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4-ROW LATIN ALPHABET REFERENCE (A-F / G-M / N-S / T-Z) */}
            <div className="border-2 border-stone-800 bg-[#FBF8F0] overflow-hidden">
              <div className="px-3.5 py-1.5 bg-[#EAE1CA] border-b border-stone-700 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-stone-950">
                  Латинский алфавит по 4 строкам (подсказка для таблицы)
                </span>
                <span className="text-[11px] font-semibold text-stone-700">
                  Первые 2 строки = A–M · Нижние 2 строки = N–Z
                </span>
              </div>
              <div className="divide-y divide-stone-300">
                {LATIN_ALPHABET_ROWS.map((row) => (
                  <div
                    key={row.group}
                    className={`px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 ${
                      row.isFirstHalf ? 'bg-[#FFFDF7]' : 'bg-[#F3EDE0]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-black text-red-900 w-10 shrink-0">
                        {row.group}
                      </span>
                      <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs sm:text-sm font-black text-stone-950 tracking-widest">
                        {row.letters.map((ch) => (
                          <span
                            key={ch}
                            className="w-6 h-6 bg-white border border-stone-400 flex items-center justify-center"
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-stone-600">{row.half}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Table 1: UNABBREVIATED 4×4×4 3-Axis Codon Matrix */}
            <div id="ktane-codon-table" className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-black text-stone-950">
                  Таблица 1. Определение параграфа по 3 осям (шифр XY-AAA-H)
                </h3>
                <span className="text-[11px] font-semibold text-stone-600">
                  Нажмите на ячейку §, чтобы сразу перейти к параграфу
                </span>
              </div>

              <div className="overflow-x-auto border-2 border-stone-900 bg-white">
                <table className="w-full border-collapse text-center">
                  <thead>
                    <tr className="bg-stone-900 text-[#F6F1E3]">
                      <th
                        rowSpan={2}
                        className="px-2 py-2 text-[11px] font-black border-r-2 border-stone-600 w-20 leading-tight"
                      >
                        1-я буква
                        <div className="font-mono text-red-300 text-xs mt-0.5">(X)</div>
                      </th>
                      <th
                        colSpan={2}
                        className={`px-2 py-1.5 text-[11px] font-black border-b border-r border-stone-700 leading-tight ${
                          noteSnParity === 'even'
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-stone-800 text-sky-200'
                        }`}
                      >
                        Чётный серийный номер
                      </th>
                      <th
                        colSpan={2}
                        className={`px-2 py-1.5 text-[11px] font-black border-b border-stone-700 leading-tight ${
                          noteSnParity === 'odd'
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-stone-800 text-sky-200'
                        }`}
                      >
                        Нечётный серийный номер
                      </th>
                      <th
                        rowSpan={2}
                        className="px-2.5 py-2 text-[11px] font-black border-l-2 border-stone-600 leading-tight min-w-[170px]"
                      >
                        Последняя буква (H)
                        <div className="text-amber-300 font-bold mt-0.5">и число батареек</div>
                      </th>
                    </tr>
                    <tr className="bg-stone-900 text-[#F6F1E3]">
                      {BOMB_TOP_COLUMNS.map((col) => {
                        const colActive = isColHighlighted(col.index);
                        return (
                          <th
                            key={col.index}
                            className={`px-1.5 py-1.5 text-[11px] font-extrabold border-r last:border-r-0 border-stone-700 leading-tight whitespace-nowrap ${
                              colActive ? 'bg-amber-300 text-stone-950' : ''
                            }`}
                          >
                            2-я буква {col.yLabel}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {(codonTable || []).map((group) =>
                      group.subRows.map((cells, subIdx) => {
                        const subMeta = BOMB_RIGHT_SUBROWS[subIdx];
                        const rowHi = isSubRowHighlighted(subIdx);
                        const isFirstInGroup = subIdx === 0;
                        const isGroupDivider = isFirstInGroup && group.xBandIndex > 0;

                        return (
                          <tr
                            key={`${group.xBandIndex}-${subIdx}`}
                            className={`${
                              isGroupDivider ? 'border-t-2 border-stone-900' : 'border-t border-stone-300'
                            } ${subIdx % 2 === 0 ? 'bg-[#FCF9F2]' : 'bg-[#F3EDE0]'}`}
                          >
                            {/* Left Axis: 1st letter X spanning 4 sub-rows */}
                            {isFirstInGroup && (
                              <td
                                rowSpan={4}
                                className="px-2 py-2 font-mono text-sm sm:text-base font-black text-stone-950 bg-[#EAE1CA] border-r-2 border-stone-800 align-middle"
                              >
                                <div className="text-[10px] font-sans text-red-900 font-bold mb-0.5">
                                  Буква X
                                </div>
                                <div>{group.xBandLabel}</div>
                              </td>
                            )}

                            {/* 4 Center Paragraph Cells */}
                            {cells.map((paraCode, colIdx) => {
                              const colHi = isColHighlighted(colIdx);
                              const bothHi = colHi && rowHi;
                              const singleHi =
                                (colHi && noteBatGroup === null) ||
                                (rowHi && noteSnParity === null);
                              const isDone = Boolean(checkedParagraphs[paraCode]);
                              const isFocused = focusedParagraph === paraCode;

                              return (
                                <td
                                  key={`${group.xBandIndex}-${subIdx}-${colIdx}`}
                                  className={`p-0 border-r border-stone-400 last:border-r-0 ${
                                    bothHi
                                      ? 'bg-amber-300/85'
                                      : singleHi
                                        ? 'bg-amber-100/75'
                                        : ''
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => openParagraph(paraCode)}
                                    className={`w-full h-full px-1.5 py-1.5 font-mono text-xs font-black tabular-nums transition-colors cursor-pointer hover:bg-stone-900 hover:text-amber-300 ${
                                      isFocused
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

                            {/* Right Axis: Unabbreviated H + Batteries */}
                            <td
                              className={`px-2.5 py-1.5 text-[11px] font-bold text-left border-l-2 border-stone-800 whitespace-nowrap ${
                                rowHi
                                  ? 'bg-amber-400 text-stone-950 font-black'
                                  : 'bg-[#EAE1CA] text-stone-900'
                              }`}
                            >
                              <span className="font-mono font-black">{subMeta.hLabel}</span>
                              <span className={rowHi ? 'text-stone-900' : 'text-stone-700'}>
                                {' '}
                                · {subMeta.batLabel}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Colored Indicator Lamp Offset Correction */}
            <div className="space-y-1.5">
              <h3 className="text-xs sm:text-sm font-black text-stone-950">
                Таблица 2. Поправка к ответу задачи по цвету индикатора
              </h3>
              <div className="border-2 border-stone-900 bg-white overflow-hidden">
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-stone-900 text-[#F6F1E3] text-xs">
                      <th className="px-3 py-2 text-left border-r border-stone-700 w-48">
                        Цвет индикатора
                      </th>
                      <th className="px-3 py-2 text-left">Правило пересчёта ответа задачи</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BOMB_INDICATOR_RULES.map((rule, idx) => {
                      const isNoted = notedIndicator === rule.code;
                      const lamp = INDICATOR_LAMP_STYLES[rule.color];
                      return (
                        <tr
                          key={rule.code}
                          className={
                            isNoted
                              ? 'bg-amber-200/95 font-bold'
                              : idx % 2 === 0
                                ? 'bg-[#FCF9F2]'
                                : 'bg-[#F2ECDC]'
                          }
                        >
                          <td className="px-3 py-2 font-mono font-black text-stone-950 border-t border-r border-stone-800">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-3.5 h-3.5 rounded-full border shrink-0 ${lamp.lightDot}`}
                              />
                              <span>{rule.colorLabel}</span>
                              <span className="text-stone-500 text-[11px]">({rule.code})</span>
                            </div>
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
          /* Tab 2: Full 20-Paragraph Printed Manual with Quick Return-to-Table Button */
          <div className="flex flex-col flex-1 min-h-0">
            {/* Sticky Quick Return Bar + Search & Numeric Paragraph Index */}
            <div className="px-4 py-3 border-b-2 border-stone-700 bg-[#EFE7D2] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={returnToTable}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-red-800 text-amber-300 hover:text-white text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Вернуться к таблице шифров</span>
                </button>

                {focusedParagraph && (
                  <div className="text-xs font-bold text-stone-800">
                    Выбран параграф:{' '}
                    <span className="font-mono font-black text-red-900">{focusedParagraph}</span>
                  </div>
                )}
              </div>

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
              ref={paragraphsScrollRef}
              className={`p-4 space-y-3.5 overflow-y-auto ${
                compact ? 'max-h-[520px]' : 'max-h-[620px]'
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
                      <div className="px-3.5 py-2 border-b-2 border-stone-800 bg-[#EAE1CA] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-sm sm:text-base font-black text-red-900 shrink-0">
                            {sec.paragraphCode}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-stone-950 truncate">
                            {sec.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isFocused && (
                            <button
                              type="button"
                              onClick={returnToTable}
                              className="px-2 py-0.5 border border-stone-800 bg-stone-900 text-amber-300 hover:bg-red-800 hover:text-white font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <ArrowLeft className="w-3 h-3" />
                              <span>К таблице</span>
                            </button>
                          )}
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
                      </div>

                      <table className="w-full border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-stone-200/80 border-b border-stone-500 text-[11px] font-bold text-stone-700">
                            <th className="px-3 py-1.5 text-center border-r border-stone-500 w-24">
                              Ключ
                            </th>
                            <th className="px-3 py-1.5 text-left">Инструкция сапёру</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sec.rules.map((rule, rIdx) => (
                            <tr
                              key={`${sec.moduleId}-${rule.answerKey}`}
                              className={rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F6F1E3]'}
                            >
                              <td className="px-3 py-2 font-mono text-sm font-black text-stone-950 text-center border-t border-r border-stone-400 tabular-nums">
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
  ({ room, me, onSelectModule, onAction, onSubmitMathNote, onSendChat }) => {
    const bomb = room.bombState;

    // Instructor's own manual pencil notes (strictly client-local, never auto-filled from bomb!)
    const [noteSnParity, setNoteSnParity] = useState<'even' | 'odd' | null>(null);
    const [noteBatGroup, setNoteBatGroup] = useState<'low' | 'high' | null>(null);
    const [noteIndicator, setNoteIndicator] = useState<BombIndicatorCode | null>(null);

    // Multi-slide illustrated Role Briefing modal state (auto-opens once per bomb round)
    const [showBriefing, setShowBriefing] = useState(false);
    const briefingShownKeyRef = useRef<string | null>(null);

    const [attemptedByMod, setAttemptedByMod] = useState<Record<string, string[]>>({});
    const [defusedActionByMod, setDefusedActionByMod] = useState<Record<string, string>>({});
    const [pendingActionByMod, setPendingActionByMod] = useState<Record<string, string>>({});
    const [shakingModId, setShakingModId] = useState<string | null>(null);
    const lastActionRef = useRef<string | null>(null);

    const closeBriefing = useCallback(() => setShowBriefing(false), []);

    useEffect(() => {
      setAttemptedByMod({});
      setDefusedActionByMod({});
      setPendingActionByMod({});
      setShakingModId(null);
      setNoteSnParity(null);
      setNoteBatGroup(null);
      setNoteIndicator(null);
      lastActionRef.current = null;
    }, [room.currentRound, bomb?.modules.length]);

    // Auto-show step-by-step illustrated role briefing at the start of each bomb round
    useEffect(() => {
      if (!bomb?.myRole || room.status !== 'playing') return;
      const key = `${room.code}:${room.currentRound}:${bomb.myRole}`;
      if (briefingShownKeyRef.current !== key) {
        briefingShownKeyRef.current = key;
        setShowBriefing(true);
      }
    }, [room.code, room.currentRound, room.status, bomb?.myRole]);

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

    const activeModule: BombModulePublic | undefined = useMemo(
      () => bomb?.modules[bomb.activeModuleIndex] || bomb?.modules[0],
      [bomb?.modules, bomb?.activeModuleIndex]
    );

    const mathNotesList: BombMathNote[] = useMemo(
      () => Object.values(bomb?.mathNotes || {}).sort((a, b) => b.timestamp - a.timestamp),
      [bomb?.mathNotes]
    );

    if (!bomb) return null;

    const myRole: BombRole = bomb.myRole || 'sapper';
    const isPlaying = room.status === 'playing';
    const canOperateHardware = isPlaying && myRole === 'sapper';
    const defusedCount = defusedCountVal;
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

    /** Instructor's Manual Pencil Scratchpad (updates Table 1 highlights & Table 2 row) */
    const renderInstructorScratchpad = () => (
      <div className="rounded-xl bg-[#F6F1E3] text-stone-900 border-2 border-stone-800 p-3.5 space-y-2.5 shadow-lg">
        <div className="flex items-center justify-between border-b border-stone-400 pb-1.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-stone-900">
            <Pencil className="w-3.5 h-3.5 text-red-800" />
            <span>Блокнот инструктора</span>
          </div>
          {(noteSnParity !== null || noteBatGroup !== null || noteIndicator !== null) && (
            <button
              type="button"
              onClick={() => {
                setNoteSnParity(null);
                setNoteBatGroup(null);
                setNoteIndicator(null);
              }}
              className="text-xs font-bold text-red-800 hover:underline cursor-pointer"
            >
              Стереть
            </button>
          )}
        </div>

        <p className="text-[11px] text-stone-700 leading-snug">
          Отмечайте параметры корпуса со слов Сапёра — нужные столбцы и строки подсветятся в Таблице 1.
        </p>

        {/* Serial Number Parity */}
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-stone-700">
            Последняя цифра серийного номера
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
                className={`px-2 py-1.5 border text-[11px] font-bold cursor-pointer transition-colors ${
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

        {/* Battery Bracket (1-2 vs 3-4) */}
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-stone-700">Количество батареек</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'low', label: '1–2 батарейки' },
                { id: 'high', label: '3–4 батарейки' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  setNoteBatGroup((prev) => (prev === opt.id ? null : opt.id));
                }}
                className={`px-2 py-1.5 border text-[11px] font-bold cursor-pointer transition-colors ${
                  noteBatGroup === opt.id
                    ? 'bg-stone-900 text-amber-300 border-stone-950'
                    : 'bg-white text-stone-800 border-stone-500 hover:bg-stone-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Colored Indicator Lamp */}
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-stone-700">Цвет горящего индикатора</div>
          <div className="grid grid-cols-2 gap-1.5">
            {BOMB_INDICATOR_RULES.map((rule) => {
              const lamp = INDICATOR_LAMP_STYLES[rule.color];
              const active = noteIndicator === rule.code;
              return (
                <button
                  key={rule.code}
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setNoteIndicator((prev) => (prev === rule.code ? null : rule.code));
                  }}
                  className={`px-2 py-1.5 border text-[11px] font-bold cursor-pointer transition-colors flex items-center justify-between gap-1 ${
                    active
                      ? 'bg-stone-900 text-amber-300 border-stone-950'
                      : 'bg-white text-stone-900 border-stone-500 hover:bg-stone-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span className={`w-2.5 h-2.5 rounded-full border shrink-0 ${lamp.lightDot}`} />
                    <span className="truncate">{rule.colorLabel}</span>
                  </span>
                  <span className="font-mono text-[10px] opacity-85 shrink-0 tabular-nums">
                    {rule.offset >= 0 ? `+${rule.offset}` : rule.offset}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );

    /** Telemetry Box for Non-Sapper Roles (Clock, Progress, Strikes — ZERO bomb visuals) */
    const renderTelemetryBox = () => (
      <div className="rounded-xl bg-[#121822] border-2 border-slate-700 p-3.5 text-white space-y-3 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold text-slate-400">
              Заряд {room.currentRound + 1}/{room.totalRounds}
            </div>
            <div className="font-mono text-sm font-black text-emerald-400 tabular-nums">
              Обезврежено {defusedCount}/{bomb.modules.length}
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

        {/* Strikes & Masked Sector Lights */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-1.5 flex-wrap">
            {bomb.modules.map((mod, idx) => (
              <span
                key={mod.id}
                title={`Отсек #${idx + 1}`}
                className={`w-6 h-6 rounded border font-mono text-[11px] font-black flex items-center justify-center tabular-nums ${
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
    );

    /** Live Answers Panel from Mathematicians */
    const renderMathNotesFeed = () => (
      <div className="rounded-xl bg-[#0F172A] border border-sky-500/50 overflow-hidden shadow-lg">
        <div className="px-3.5 py-2 border-b border-slate-800 bg-sky-950/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-200">
            <Calculator className="w-3.5 h-3.5 text-sky-400" />
            <span>Ответы математиков</span>
          </div>
          <span className="font-mono text-[11px] text-sky-300 font-bold tabular-nums">
            {mathNotesList.length}/{bomb.modules.length}
          </span>
        </div>
        <div className="p-2.5 space-y-1.5 max-h-40 overflow-y-auto">
          {mathNotesList.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic px-1 py-1">
              Пока нет записанных ответов. Когда Математики нажмут «Написать ответ», шифр и число появятся здесь.
            </p>
          ) : (
            mathNotesList.map((note) => {
              const mod = bomb.modules.find((m) => m.id === note.moduleId);
              return (
                <div
                  key={note.moduleId}
                  className={`rounded-lg border px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs ${
                    mod?.defused
                      ? 'bg-emerald-950/50 border-emerald-600/50 text-emerald-200 opacity-70'
                      : 'bg-slate-900 border-slate-700 text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono text-[11px] font-black text-amber-300 shrink-0">
                      {note.serialTag}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {note.authorName}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-black text-sky-300 shrink-0 tabular-nums">
                    = {note.answer}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    );

    /** Task Clipboard with isolated MathTaskCard items */
    const renderMathTasksBoard = (twoColumns: boolean) => (
      <div className="rounded-2xl bg-[#FBF8F1] text-slate-900 border-2 border-slate-800 shadow-xl overflow-hidden">
        <div className="px-4 py-3 bg-[#1E2532] text-white border-b-2 border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-sky-400 shrink-0" />
            <div>
              <div className="text-xs sm:text-sm font-black">
                Задания по шифрам отсеков
              </div>
              <div className="text-[11px] text-slate-300">
                Решайте задачи и жмите «Написать ответ», чтобы передать ключ команде
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-black text-emerald-300 shrink-0 tabular-nums">
            Снято {defusedCount}/{bomb.modules.length}
          </span>
        </div>

        <div
          className={`p-3 gap-3 overflow-y-auto ${
            twoColumns
              ? 'grid grid-cols-1 md:grid-cols-2 max-h-[680px]'
              : 'space-y-2.5 max-h-[380px]'
          }`}
        >
          {bomb.modules.map((mod, idx) => (
            <MathTaskCard
              key={mod.id}
              mod={mod}
              index={idx}
              savedNote={bomb.mathNotes?.[mod.id]}
              isPlaying={isPlaying}
              onSubmitMathNote={onSubmitMathNote}
            />
          ))}
        </div>
      </div>
    );

    /** Physical KTANE Briefcase Bomb (EXCLUSIVELY for Sapper!) */
    const renderPhysicalBriefcaseBomb = () => {
      const casing = bomb.casing;
      const indLamp = casing
        ? INDICATOR_LAMP_STYLES[casing.indicatorColor] || INDICATOR_LAMP_STYLES.amber
        : INDICATOR_LAMP_STYLES.amber;

      return (
        <div className="relative pt-7 px-3 sm:px-5">
          {/* Molded Steel Carrying Handle Centered Above Case */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
            <svg viewBox="0 0 210 38" className="w-44 sm:w-52 h-9 drop-shadow-md">
              <rect x="20" y="24" width="22" height="14" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
              <rect x="168" y="24" width="22" height="14" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
              <path
                d="M31 28 L31 13 Q31 4 42 4 L168 4 Q179 4 179 13 L179 28"
                fill="none"
                stroke="#334155"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <rect x="64" y="0" width="82" height="11" rx="5" fill="#111827" stroke="#64748B" strokeWidth="1.5" />
              <line x1="78" y1="3" x2="78" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="92" y1="3" x2="92" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="106" y1="3" x2="106" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="120" y1="3" x2="120" y2="8" stroke="#475569" strokeWidth="2" />
              <line x1="134" y1="3" x2="134" y2="8" stroke="#475569" strokeWidth="2" />
            </svg>
          </div>

          {/* Left External Explosive Charge Cylinder */}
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

          {/* Right External Explosive Charge Cylinder */}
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
            {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos) => (
              <span
                key={pos}
                aria-hidden="true"
                className={`absolute ${pos} w-3.5 h-3.5 rounded-full bg-[#4A5568] border border-[#94A3B8] shadow-inner flex items-center justify-center`}
              >
                <span className="w-2 h-0.5 bg-[#0F172A] rotate-45 block" />
              </span>
            ))}

            {/* 1. DETONATOR BRIDGE */}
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
                    <div className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                      Заряд {room.currentRound + 1}/{room.totalRounds} · Отключено{' '}
                      <span className="text-emerald-400 font-black">
                        {defusedCount}/{bomb.modules.length}
                      </span>
                    </div>
                    <div className="text-sm font-black tracking-wide text-white">
                      {isAllDefused
                        ? 'Устройство обезврежено'
                        : isExploded
                          ? 'Детонация заряда!'
                          : 'Корпус заряда · Панель сапёра'}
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
                    <span className="text-[10px] font-bold text-slate-400">Ошибки</span>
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

            {/* 2. BOLTED EDGEWORK HARDWARE STRIP */}
            {casing && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* Riveted Serial Number Metal Plate */}
                <div className="rounded-lg bg-gradient-to-b from-[#CBD5E1] to-[#94A3B8] text-slate-950 border-2 border-[#475569] px-2.5 py-2 shadow-inner flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                    <span>Серийный номер</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  </div>
                  <div className="font-mono text-sm sm:text-base font-black tracking-[0.12em] text-slate-950 mt-0.5">
                    {casing.serialNumber.slice(0, -1)}
                    <span className="px-1 py-0.5 rounded bg-slate-900 text-amber-300 ml-0.5">
                      {casing.serialNumber.slice(-1)}
                    </span>
                  </div>
                </div>

                {/* Physical AA Battery Bay */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span>Батарейки</span>
                    <span className="text-amber-300 font-black tabular-nums">
                      {casing.batteries} шт.
                    </span>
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

                {/* Glowing COLORED Hardware Indicator Lamp */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-slate-400">
                    Индикатор ({casing.indicator})
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className={`w-4 h-4 rounded-full border shrink-0 ${indLamp.dot} ${indLamp.glow}`}
                    />
                    <span
                      className={`font-mono text-xs sm:text-sm font-black tracking-wide truncate ${indLamp.text}`}
                    >
                      {casing.indicatorColorLabel}
                    </span>
                  </div>
                </div>

                {/* Security Seal Plate */}
                <div className="rounded-lg bg-[#0E131C] border-2 border-[#475569] px-2.5 py-2 flex flex-col justify-between">
                  <div className="text-[10px] font-bold text-slate-400">Пломба корпуса</div>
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
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Отсеки бомбы ({bomb.modules.length}) — нажмите для доступа</span>
                <span className="font-mono text-amber-300 font-black">
                  Шифр: {activeModule?.serialTag}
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
                      className={`relative rounded-lg border-2 px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        mod.defused
                          ? 'bg-[#092119] border-emerald-500/80 text-emerald-200'
                          : isSelected
                            ? 'bg-[#251E10] border-amber-400 text-white'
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
                              ? 'bg-emerald-400 border-emerald-200'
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
                  className={`rounded-xl border-2 p-3.5 transition-colors ${
                    shakingModId === activeModule.id ? 'animate-shake border-red-500' : ''
                  } ${
                    activeModule.defused
                      ? 'bg-[#081A14] border-emerald-500/70'
                      : 'bg-[#111722] border-[#4A5568]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-700/80">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/70 font-mono text-xs sm:text-sm font-black text-amber-300">
                        {activeModule.serialTag}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-white">
                        {activeModule.title}
                      </h3>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-black ${
                        activeModule.defused ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {activeModule.defused ? 'Отсек обезврежен' : 'Активен'}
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

    const roleHeadline = (() => {
      switch (myRole) {
        case 'sapper':
          return 'Вы — Сапёр. Бомба только у вас: диктуйте серийный номер, батарейки, цвет лампы и шифр отсека.';
        case 'instructor':
          return 'Вы — Инструктор. Инструкция только у вас: расшифруйте параграф по 3 осям, учтите цвет лампы и командуйте Сапёру.';
        case 'mathematician':
          return 'Вы — Математик. Решайте задачи по шифрам отсеков и жмите «Написать ответ» — ключ сразу появится у Инструктора.';
        case 'instructor_math':
          return 'Вы — Инструктор + Математик. Решайте задачи справа, ищите параграф по 3 осям слева и диктуйте действия Сапёру.';
      }
    })();

    const roleChipStyle = (role?: BombRole) => {
      switch (role) {
        case 'sapper':
          return 'bg-red-950/75 border-red-500/70 text-red-200';
        case 'instructor':
          return 'bg-amber-950/75 border-amber-500/70 text-amber-200';
        case 'mathematician':
          return 'bg-sky-950/75 border-sky-500/70 text-sky-200';
        case 'instructor_math':
          return 'bg-violet-950/75 border-violet-500/70 text-violet-200';
        default:
          return 'bg-slate-800/90 border-slate-700 text-slate-200';
      }
    };

    return (
      <div className="space-y-4">
        {/* TOP SQUAD & ROLE BAR + BRIEFING BUTTON */}
        <div className="rounded-xl bg-[#111722] border border-slate-700 px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {myRole === 'instructor' || myRole === 'instructor_math' ? (
              <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            ) : myRole === 'mathematician' ? (
              <Calculator className="w-5 h-5 text-sky-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <div className="text-xs sm:text-sm font-bold text-white leading-snug">
              {roleHeadline}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setShowBriefing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Инструктаж</span>
            </button>

            {room.players.map((p) => {
              const pRole = bomb.roles?.[p.id];
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${roleChipStyle(
                    pRole
                  )}`}
                >
                  <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                  <span className="max-w-[90px] truncate">{p.name}</span>
                  {p.isHost && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                  <span className="text-[11px] opacity-90">
                    · {pRole ? ROLE_SHORT_LABEL[pRole] : 'Отряд'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================== */}
        {/* 4 STRICTLY ASYMMETRIC ROLE WORKSPACES (ZERO DATA LEAK!)                    */}
        {/* ========================================================================== */}

        {/* 1) SAPPER WORKSPACE */}
        {myRole === 'sapper' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">{renderPhysicalBriefcaseBomb()}</div>
            <div className="lg:col-span-4 space-y-4">
              {bomb.casing && (
                <div className="rounded-xl bg-[#121822] border-2 border-slate-700 p-4 text-white space-y-3 shadow-lg">
                  <div className="text-xs font-black text-amber-300 flex items-center gap-2">
                    <Bomb className="w-4 h-4 text-red-400" />
                    <span>Что продиктовать команде</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-900 border border-slate-700 p-2.5">
                      <div className="text-[10px] text-slate-400">Серийный номер</div>
                      <div className="font-mono text-sm font-black text-white mt-0.5">
                        {bomb.casing.serialNumber}
                      </div>
                      <div className="text-[11px] text-amber-300 font-bold mt-0.5">
                        {bomb.casing.serialLastDigitEven ? 'Чётный' : 'Нечётный'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900 border border-slate-700 p-2.5">
                      <div className="text-[10px] text-slate-400">Батарейки</div>
                      <div className="font-mono text-sm font-black text-amber-300 mt-0.5 tabular-nums">
                        {bomb.casing.batteries} шт.
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        {bomb.casing.batteries <= 2 ? '1–2 батарейки' : '3–4 батарейки'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-900 border border-slate-700 p-2.5">
                      <div className="text-[10px] text-slate-400">Цвет индикатора</div>
                      <div className="font-mono text-xs font-black text-white mt-0.5 flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            INDICATOR_LAMP_STYLES[bomb.casing.indicatorColor].dot
                          }`}
                        />
                        <span>{bomb.casing.indicatorColorLabel}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Код: {bomb.casing.indicator}
                      </div>
                    </div>
                    <div className="rounded-lg bg-amber-950/40 border border-amber-500/60 p-2.5">
                      <div className="text-[10px] text-amber-300">Текущий шифр</div>
                      <div className="font-mono text-sm font-black text-amber-300 mt-0.5">
                        {activeModule?.serialTag || '—'}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate mt-0.5">
                        {activeModule?.title || ''}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <SquadRadioChat
                messages={room.messages}
                myRole={myRole}
                onSendChat={onSendChat}
              />
            </div>
          </div>
        )}

        {/* 2) INSTRUCTOR WORKSPACE (3+ players) */}
        {myRole === 'instructor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <KtaneManualBinder
                codonTable={bomb.codonTable}
                manual={bomb.manual}
                noteSnParity={noteSnParity}
                noteBatGroup={noteBatGroup}
                notedIndicator={noteIndicator}
              />
            </div>
            <div className="lg:col-span-4 space-y-4">
              {renderTelemetryBox()}
              {renderMathNotesFeed()}
              {renderInstructorScratchpad()}
              <SquadRadioChat
                messages={room.messages}
                myRole={myRole}
                compactHeight
                onSendChat={onSendChat}
              />
            </div>
          </div>
        )}

        {/* 3) MATHEMATICIAN WORKSPACE (3+ players) */}
        {myRole === 'mathematician' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#121822] border-2 border-slate-700 px-4 py-3 text-white flex flex-wrap items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-sky-950 border-2 border-sky-400/70 flex items-center justify-center shrink-0">
                  <Calculator className="w-5 h-5 text-sky-300" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400">
                    Прогресс отряда · Заряд {room.currentRound + 1}/{room.totalRounds}
                  </div>
                  <div className="text-base sm:text-lg font-black text-emerald-400 tabular-nums">
                    Обезврежено отсеков: {defusedCount} из {bomb.modules.length}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <BombCountdownDisplay
                  status={room.status}
                  roundEndsAt={room.roundEndsAt}
                  pauseRemainingMs={room.pauseRemainingMs}
                  fallbackSec={room.settings.timePerRoundSec}
                  outcome={bomb.outcome}
                  compact
                />
                <div className="flex items-center gap-1">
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
            </div>

            {bomb.lastActionText && (
              <div
                className={`rounded-xl border px-4 py-2 text-xs font-bold flex items-center gap-2 ${
                  bomb.lastActionTone === 'success'
                    ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-200'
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

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">{renderMathTasksBoard(true)}</div>
              <div className="lg:col-span-4 space-y-4">
                {renderMathNotesFeed()}
                <SquadRadioChat
                  messages={room.messages}
                  myRole={myRole}
                  onSendChat={onSendChat}
                />
              </div>
            </div>
          </div>
        )}

        {/* 4) 2-PLAYER HYBRID WORKSPACE (INSTRUCTOR + MATHEMATICIAN) */}
        {myRole === 'instructor_math' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <KtaneManualBinder
                codonTable={bomb.codonTable}
                manual={bomb.manual}
                noteSnParity={noteSnParity}
                noteBatGroup={noteBatGroup}
                notedIndicator={noteIndicator}
                compact
              />
            </div>
            <div className="lg:col-span-5 space-y-4">
              {renderTelemetryBox()}
              {renderMathTasksBoard(false)}
              {renderInstructorScratchpad()}
              <SquadRadioChat
                messages={room.messages}
                myRole={myRole}
                compactHeight
                onSendChat={onSendChat}
              />
            </div>
          </div>
        )}

        {/* Step-by-Step Illustrated Role Briefing Carousel */}
        <BombBriefingModal
          open={showBriefing}
          myRole={myRole}
          players={room.players}
          roles={bomb.roles || {}}
          meId={me?.id}
          sectorsCount={bomb.modules.length}
          onClose={closeBriefing}
        />
      </div>
    );
  }
);
