import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  RotateCcw,
  Play,
  Sparkles,
  CheckCircle2,
  XCircle,
  Crown,
  Heart,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import {
  GameMode,
  PlayerPublicState,
  RoomPublicState,
  isQuestMode,
} from '../shared/types';
import { getAnimalMeta } from '../shared/animals';
import { GAME_MODES_META } from '../utils/theme';
import { soundEngine } from '../utils/sound';
import { AnimalAvatar } from './AnimalAvatar';

interface Props {
  room: RoomPublicState;
  playerId: string | null;
  isHost: boolean;
  onRestartToLobby: () => void;
  onPlayAgain: () => void;
}

interface RankedGroup {
  rank: number;
  score: number;
  players: PlayerPublicState[];
}

const CONFETTI_PIECES = [
  { x: '8%', color: '#FBBF24', delay: '0.05s', dur: '2.1s', w: 10, h: 6 },
  { x: '16%', color: '#34D399', delay: '0.25s', dur: '2.4s', w: 8, h: 12 },
  { x: '24%', color: '#38BDF8', delay: '0.12s', dur: '2.0s', w: 11, h: 6 },
  { x: '33%', color: '#F472B6', delay: '0.35s', dur: '2.3s', w: 9, h: 9 },
  { x: '42%', color: '#A78BFA', delay: '0.18s', dur: '2.2s', w: 10, h: 6 },
  { x: '51%', color: '#FBBF24', delay: '0.08s', dur: '2.5s', w: 8, h: 12 },
  { x: '60%', color: '#34D399', delay: '0.28s', dur: '2.1s', w: 11, h: 6 },
  { x: '69%', color: '#FB7185', delay: '0.15s', dur: '2.35s', w: 9, h: 9 },
  { x: '78%', color: '#38BDF8', delay: '0.32s', dur: '2.05s', w: 10, h: 6 },
  { x: '86%', color: '#F59E0B', delay: '0.1s', dur: '2.25s', w: 8, h: 11 },
  { x: '93%', color: '#A78BFA', delay: '0.22s', dur: '2.15s', w: 10, h: 6 },
];

const PartyPoppersLayer: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
    {/* Falling lightweight GPU confetti pieces */}
    {CONFETTI_PIECES.map((c, idx) => (
      <span
        key={idx}
        className="absolute -top-4 rounded-xs animate-confetti-piece"
        style={{
          left: c.x,
          width: `${c.w}px`,
          height: `${c.h}px`,
          backgroundColor: c.color,
          animationDelay: c.delay,
          animationDuration: c.dur,
          animationIterationCount: 'infinite',
        }}
      />
    ))}

    {/* Left Party Popper Cone (Хлопушка) */}
    <svg
      viewBox="0 0 110 110"
      className="absolute bottom-4 left-3 sm:left-6 w-20 h-20 sm:w-24 sm:h-24 opacity-95 drop-shadow-lg"
    >
      <g transform="rotate(-12 40 72)">
        <polygon points="18,92 42,46 66,70" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2.5" />
        <line x1="27" y1="75" x2="55" y2="59" stroke="#EF4444" strokeWidth="4" />
        <line x1="34" y1="62" x2="48" y2="53" stroke="#38BDF8" strokeWidth="3.5" />
        <circle cx="72" cy="36" r="4" fill="#34D399" />
        <circle cx="88" cy="48" r="3.5" fill="#F472B6" />
        <circle cx="62" cy="22" r="3.5" fill="#38BDF8" />
        <path d="M54 44 Q68 28 84 22" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M62 56 Q78 50 96 58" fill="none" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>

    {/* Right Party Popper Cone (Хлопушка) */}
    <svg
      viewBox="0 0 110 110"
      className="absolute bottom-4 right-3 sm:right-6 w-20 h-20 sm:w-24 sm:h-24 opacity-95 drop-shadow-lg -scale-x-100"
    >
      <g transform="rotate(-12 40 72)">
        <polygon points="18,92 42,46 66,70" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" />
        <line x1="27" y1="75" x2="55" y2="59" stroke="#FBBF24" strokeWidth="4" />
        <line x1="34" y1="62" x2="48" y2="53" stroke="#34D399" strokeWidth="3.5" />
        <circle cx="72" cy="36" r="4" fill="#FBBF24" />
        <circle cx="88" cy="48" r="3.5" fill="#38BDF8" />
        <circle cx="62" cy="22" r="3.5" fill="#34D399" />
        <path d="M54 44 Q68 28 84 22" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M62 56 Q78 50 96 58" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

const CoopTeamJumpRow: React.FC<{
  players: PlayerPublicState[];
  playerId: string | null;
  celebrating: boolean;
}> = ({ players, playerId, celebrating }) => (
  <div className="relative z-10 flex flex-wrap items-end justify-center gap-4 sm:gap-7 py-2">
    {players.map((p, idx) => (
      <div
        key={p.id}
        className={`flex flex-col items-center ${celebrating ? 'animate-team-jump' : ''}`}
        style={
          celebrating
            ? {
                animationDelay: `${(idx % 5) * 0.14}s`,
              }
            : undefined
        }
      >
        <div
          className={`rounded-2xl p-1 ${
            celebrating
              ? 'ring-2 ring-emerald-400/70 bg-emerald-500/10'
              : 'ring-1 ring-slate-700 bg-slate-900/60 opacity-85'
          }`}
        >
          <AnimalAvatar
            animal={p.animal}
            size={players.length > 5 ? 'md' : 'lg'}
            mood={celebrating ? 'celebrate' : 'idle'}
          />
        </div>
        <div className="mt-2 text-center">
          <div className="text-xs sm:text-sm font-bold text-white max-w-[110px] truncate">
            {p.name}
            {p.id === playerId ? ' (Вы)' : ''}
          </div>
          <div className="text-[10px] text-slate-400">
            {getAnimalMeta(p.animal).name}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const CoopHostButtons: React.FC<{
  isHost: boolean;
  onPlayAgain: () => void;
  onRestartToLobby: () => void;
  retryLabel?: string;
}> = ({ isHost, onPlayAgain, onRestartToLobby, retryLabel = 'Сыграть ещё раз' }) => {
  if (!isHost) {
    return (
      <div className="relative z-20 mt-6 pt-5 border-t border-slate-800 text-center text-xs text-slate-400">
        Ожидание решения ведущего для нового запуска…
      </div>
    );
  }
  return (
    <div className="relative z-20 mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={onPlayAgain}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-bold transition-all cursor-pointer"
      >
        <Play className="w-4 h-4" />
        <span>{retryLabel}</span>
      </button>
      <button
        type="button"
        onClick={onRestartToLobby}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Изменить настройки в лобби</span>
      </button>
    </div>
  );
};

/* ==================== BOMB DEFUSAL CINEMATIC ENDING ==================== */
const BombEndingView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onRestartToLobby,
  onPlayAgain,
}) => {
  const exploded = room.bombState?.outcome === 'exploded';
  const [phase, setPhase] = useState<0 | 1>(0);

  useEffect(() => {
    setPhase(0);
    if (exploded) {
      soundEngine.playTick();
      const t = setTimeout(() => {
        setPhase(1);
        soundEngine.playExplosion();
      }, 1050);
      return () => clearTimeout(t);
    } else {
      soundEngine.playCorrect();
      const t = setTimeout(() => {
        setPhase(1);
        soundEngine.playConfettiPop();
      }, 1250);
      return () => clearTimeout(t);
    }
  }, [exploded, room.code]);

  const solvedCount = room.bombState
    ? room.bombState.modules.filter((m) => m.defused).length
    : 0;
  const totalCount = room.bombState ? room.bombState.modules.length : 0;

  return (
    <div className="max-w-4xl mx-auto">
      <div
        className={`relative overflow-hidden rounded-3xl border shadow-2xl p-6 sm:p-10 text-white ${
          exploded
            ? 'bg-gradient-to-b from-[#1A0808] via-[#130708] to-slate-950 border-red-900/70'
            : 'bg-gradient-to-b from-slate-900 via-slate-950 to-[#061812] border-emerald-800/60'
        }`}
      >
        {/* Confetti & Party Poppers ONLY when defused & phase 1 */}
        {!exploded && phase === 1 && <PartyPoppersLayer />}

        {/* Top Title */}
        <div className="relative z-10 text-center space-y-2 mb-6">
          <div className="font-mono text-xs uppercase tracking-widest text-slate-400">
            Обезвреживание бомбы · Командная операция
          </div>

          {!exploded ? (
            <>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-emerald-300">
                {phase === 0 ? 'Отключение питания заряда…' : 'Бомба обезврежена!'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300">
                {phase === 0
                  ? 'Все контуры переведены в безопасный режим'
                  : `Команда успешно отключила все секторы (${solvedCount} / ${totalCount})`}
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-red-400">
                {phase === 0 ? 'Критическая перегрузка…' : 'БОМБА ВЗОРВАЛАСЬ · ПРОИГРЫШ'}
              </h1>
              <p className="text-xs sm:text-sm text-red-200/80">
                {phase === 0
                  ? 'Заряд не удалось остановить вовремя'
                  : `Успели отключить секторов: ${solvedCount} из ${totalCount}`}
              </p>
            </>
          )}
        </div>

        {/* Visual Drawn Bomb Centerpiece */}
        <div className="relative z-10 flex items-center justify-center my-4 min-h-[200px]">
          {/* Explosion Shockwaves when exploded & phase 1 */}
          {exploded && phase === 1 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-40 h-40 rounded-full bg-orange-500/45 blur-md animate-blast-wave" />
              <div
                className="absolute w-36 h-36 rounded-full border-4 border-amber-300/80 animate-blast-wave"
                style={{ animationDelay: '0.12s' }}
              />
            </div>
          )}

          {!exploded ? (
            /* DEFUSED BOMB POWERING OFF */
            <svg
              viewBox="0 0 420 190"
              className={`w-full max-w-[380px] h-auto transition-all duration-700 ${
                phase === 1 ? 'scale-95 opacity-95' : 'scale-100'
              }`}
            >
              {/* Side Casing Tubes */}
              <rect x="26" y="42" width="368" height="114" rx="22" fill="#1E293B" stroke={phase === 1 ? '#10B981' : '#475569'} strokeWidth="4" />
              <rect x="46" y="54" width="328" height="90" rx="14" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              {/* Side Wires */}
              <path d="M26 74 Q8 74 8 98 Q8 122 26 122" fill="none" stroke="#475569" strokeWidth="5" />
              <path d="M394 74 Q412 74 412 98 Q412 122 394 122" fill="none" stroke="#475569" strokeWidth="5" />
              {/* Center Screen Turning Off -> SAFE */}
              <rect
                x="114"
                y="68"
                width="192"
                height="62"
                rx="10"
                fill={phase === 1 ? '#052E16' : '#1E1B18'}
                stroke={phase === 1 ? '#34D399' : '#64748B'}
                strokeWidth="2.5"
              />
              <text
                x="210"
                y="107"
                textAnchor="middle"
                fill={phase === 1 ? '#34D399' : '#94A3B8'}
                fontSize="26"
                fontWeight="900"
                fontFamily="monospace"
              >
                {phase === 1 ? 'SAFE · OFF' : '00:00'}
              </text>
              {/* Status LEDs */}
              <circle cx="80" cy="99" r="9" fill={phase === 1 ? '#10B981' : '#EF4444'} />
              <circle cx="340" cy="99" r="9" fill={phase === 1 ? '#10B981' : '#334155'} />
              {/* Power Off Indicator Line */}
              <rect
                x="130"
                y="138"
                width={phase === 1 ? '160' : '40'}
                height="4"
                rx="2"
                fill={phase === 1 ? '#34D399' : '#64748B'}
              />
            </svg>
          ) : phase === 0 ? (
            /* PRE-DETONATION SHAKING BOMB */
            <svg viewBox="0 0 420 190" className="w-full max-w-[380px] h-auto animate-bomb-shake">
              <rect x="26" y="42" width="368" height="114" rx="22" fill="#2A1111" stroke="#EF4444" strokeWidth="4" />
              <rect x="46" y="54" width="328" height="90" rx="14" fill="#140707" stroke="#991B1B" strokeWidth="2.5" />
              <rect x="114" y="68" width="192" height="62" rx="10" fill="#2E0505" stroke="#EF4444" strokeWidth="3" />
              <text
                x="210"
                y="108"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="30"
                fontWeight="900"
                fontFamily="monospace"
              >
                00:00
              </text>
              <circle cx="80" cy="99" r="10" fill="#EF4444" />
              <circle cx="340" cy="99" r="10" fill="#EF4444" />
            </svg>
          ) : (
            /* EXPLODED BLAST ARTWORK */
            <svg viewBox="0 0 420 200" className="w-full max-w-[390px] h-auto animate-card-enter">
              <polygon
                points="210,10 245,56 306,26 292,82 364,86 308,124 344,174 268,154 244,192 210,158 172,192 150,154 76,174 112,124 56,86 128,82 114,26 175,56"
                fill="#EA580C"
                opacity="0.92"
              />
              <polygon
                points="210,32 238,68 282,48 272,88 326,94 282,120 306,154 252,140 232,168 210,144 186,168 168,140 114,154 138,120 94,94 148,88 138,48 182,68"
                fill="#FBBF24"
              />
              <circle cx="210" cy="102" r="34" fill="#FEF3C7" />
              <text
                x="210"
                y="109"
                textAnchor="middle"
                fill="#991B1B"
                fontSize="22"
                fontWeight="900"
                fontFamily="monospace"
              >
                BOOM!
              </text>
            </svg>
          )}
        </div>

        {/* Squad Celebration (Jumping Characters Together!) or Defeat Roster */}
        {phase === 1 && (
          <div className="relative z-10 mt-4 space-y-4 animate-card-enter">
            {!exploded ? (
              <div className="flex items-center justify-center gap-2 text-emerald-300 text-xs sm:text-sm font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Ура! Вся команда празднует победу</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-red-300 text-xs sm:text-sm font-bold">
                <Flame className="w-4 h-4" />
                <span>Команда потеряла заряд — попробуйте снова!</span>
              </div>
            )}

            <CoopTeamJumpRow
              players={room.players}
              playerId={playerId}
              celebrating={!exploded}
            />

            <CoopHostButtons
              isHost={isHost}
              onPlayAgain={onPlayAgain}
              onRestartToLobby={onRestartToLobby}
              retryLabel={exploded ? 'Попробовать снова' : 'Новое обезвреживание'}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== QUEST UNIQUE ESCAPE DIORAMA ENDING ==================== */
const QUEST_ENDING_COPY: Record<
  string,
  {
    winTitle: string;
    winSubtitle: string;
    failTitle: string;
    failSubtitle: string;
    bgWin: string;
    bgFail: string;
  }
> = {
  quest_station: {
    winTitle: 'Спасательная капсула вышла на орбиту!',
    winSubtitle: 'Шлюз станции «Горизонт-7» открыт — экипаж благополучно эвакуировался.',
    failTitle: 'Станция «Горизонт-7» заблокирована',
    failSubtitle: 'Защита шлюза запечатала отсеки. Перегруппируйтесь и попробуйте снова.',
    bgWin: 'from-[#07142A] via-slate-950 to-[#06202E]',
    bgFail: 'from-[#1C0B0E] via-slate-950 to-[#0B0F1A]',
  },
  quest_cipher: {
    winTitle: 'Врата особняка открылись к рассвету!',
    winSubtitle: 'Все замки и шифры архива разгаданы — команда вышла на свободу.',
    failTitle: 'Особняк шифров закрыл двери',
    failSubtitle: 'Свечи погасли, и замки заблокировались. Попробуйте пройти квест ещё раз.',
    bgWin: 'from-[#24160A] via-slate-950 to-[#1E140B]',
    bgFail: 'from-[#1B0D0C] via-slate-950 to-[#110B09]',
  },
  quest_bunker: {
    winTitle: 'Лифт «Объекта-11» поднялся на поверхность!',
    winSubtitle: 'Бронелюк открыт, команда выбралась из подземного комплекса к солнцу.',
    failTitle: 'Гермозатвор «Объекта-11» заблокирован',
    failSubtitle: 'Запас жизней исчерпан, реактор ушёл в аварийный карантин.',
    bgWin: 'from-[#101C16] via-slate-950 to-[#0C1D24]',
    bgFail: 'from-[#1D1209] via-slate-950 to-[#0D0F12]',
  },
  quest_observatory: {
    winTitle: 'Купол обсерватории распахнулся к рассвету!',
    winSubtitle: 'Звёздный механизм настроен верно — команда покинула купол на восходе.',
    failTitle: 'Купол обсерватории замер в затмении',
    failSubtitle: 'Астрономический замок сбросил калибровку. Попробуйте пройти миссию заново.',
    bgWin: 'from-[#0C1530] via-slate-950 to-[#14122B]',
    bgFail: 'from-[#150E26] via-slate-950 to-[#090B14]',
  },
};

const QuestEscapeDiorama: React.FC<{
  mode: GameMode;
  victory: boolean;
  opened: boolean;
}> = ({ mode, victory, opened }) => {
  if (!victory) {
    return (
      <svg viewBox="0 0 540 190" className="w-full max-w-[520px] h-auto rounded-2xl border border-red-900/60 bg-slate-950 shadow-xl">
        <rect x="0" y="0" width="540" height="190" fill="#0B0D14" />
        <rect x="160" y="20" width="220" height="150" rx="8" fill="#1E293B" stroke="#7F1D1D" strokeWidth="4" />
        <line x1="270" y1="20" x2="270" y2="170" stroke="#0F172A" strokeWidth="4" />
        <circle cx="270" cy="95" r="24" fill="#450A0A" stroke="#EF4444" strokeWidth="3" />
        <text x="270" y="101" textAnchor="middle" fill="#FCA5A5" fontSize="14" fontWeight="900" fontFamily="monospace">
          LOCK
        </text>
      </svg>
    );
  }

  if (mode === 'quest_station') {
    return (
      <svg viewBox="0 0 540 200" className="w-full max-w-[520px] h-auto rounded-2xl border border-sky-700/60 bg-[#040B1A] shadow-xl overflow-hidden">
        <defs>
          <radialGradient id="stationSpace" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#0C4A6E" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="540" height="200" fill="url(#stationSpace)" />
        {/* Stars */}
        {[
          [70, 38], [130, 74], [210, 32], [330, 44], [415, 62], [470, 34], [270, 82], [175, 130], [385, 138],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 1.8 : 1.2} fill="#E0F2FE" opacity="0.85" />
        ))}
        {/* Escape Pod Launching Outward */}
        <g
          style={{
            transform: opened ? 'translate(105px, -36px) rotate(-14deg)' : 'translate(0px, 12px)',
            transition: 'transform 1.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Engine Flame */}
          <polygon points="212,116 176,136 226,130" fill="#F59E0B" opacity={opened ? '0.95' : '0.35'} />
          <polygon points="216,118 192,131 224,127" fill="#FEF08A" />
          {/* Pod Hull */}
          <path d="M220 96 L290 88 C312 88 324 100 324 108 C324 116 312 128 290 128 L220 120 Z" fill="#E2E8F0" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="286" cy="108" r="10" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2" />
        </g>
        {/* Sliding Airlock Doors */}
        <rect
          x="0"
          y="0"
          width="270"
          height="200"
          fill="#1E293B"
          stroke="#475569"
          strokeWidth="3"
          style={{
            transform: opened ? 'translateX(-215px)' : 'translateX(0px)',
            transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <rect
          x="270"
          y="0"
          width="270"
          height="200"
          fill="#1E293B"
          stroke="#475569"
          strokeWidth="3"
          style={{
            transform: opened ? 'translateX(215px)' : 'translateX(0px)',
            transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
    );
  }

  if (mode === 'quest_cipher') {
    return (
      <svg viewBox="0 0 540 200" className="w-full max-w-[520px] h-auto rounded-2xl border border-amber-600/60 bg-[#1B120C] shadow-xl overflow-hidden">
        <defs>
          <linearGradient id="manorSunrise" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        {/* Golden Sunrise Courtyard Beyond the Doors */}
        <rect x="0" y="0" width="540" height="200" fill="url(#manorSunrise)" />
        <circle cx="270" cy="128" r="46" fill="#FEF9C3" opacity="0.92" />
        <path d="M0 164 Q140 132 270 156 Q400 130 540 164 L540 200 L0 200 Z" fill="#451A03" opacity="0.78" />
        {/* Heavy Oak Doors Parting Open */}
        <rect
          x="0"
          y="0"
          width="270"
          height="200"
          fill="#3B2314"
          stroke="#78350F"
          strokeWidth="4"
          style={{
            transform: opened ? 'translateX(-200px)' : 'translateX(0px)',
            transition: 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <rect
          x="270"
          y="0"
          width="270"
          height="200"
          fill="#3B2314"
          stroke="#78350F"
          strokeWidth="4"
          style={{
            transform: opened ? 'translateX(200px)' : 'translateX(0px)',
            transition: 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
    );
  }

  if (mode === 'quest_bunker') {
    return (
      <svg viewBox="0 0 540 200" className="w-full max-w-[520px] h-auto rounded-2xl border border-emerald-600/60 bg-slate-900 shadow-xl overflow-hidden">
        <defs>
          <linearGradient id="bunkerDaylight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="65%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
        </defs>
        {/* Bright Surface Sky & Hills */}
        <rect x="0" y="0" width="540" height="200" fill="url(#bunkerDaylight)" />
        <circle cx="430" cy="46" r="24" fill="#FEF08A" />
        <path d="M0 148 Q160 112 310 140 Q430 115 540 145 L540 200 L0 200 Z" fill="#15803D" />
        {/* Bunker Concrete Walls Framing Lift Shaft */}
        <rect x="0" y="135" width="150" height="65" fill="#334155" stroke="#475569" strokeWidth="3" />
        <rect x="390" y="135" width="150" height="65" fill="#334155" stroke="#475569" strokeWidth="3" />
        {/* Rising Armored Surface Elevator */}
        <g
          style={{
            transform: opened ? 'translateY(-48px)' : 'translateY(38px)',
            transition: 'transform 1.25s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="180" y="128" width="180" height="18" rx="3" fill="#475569" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="255" y="146" width="30" height="65" fill="#64748B" />
          <rect x="194" y="106" width="152" height="22" rx="4" fill="rgba(16,185,129,0.22)" stroke="#10B981" strokeWidth="2" />
          <text x="270" y="121" textAnchor="middle" fill="#ECFDF5" fontSize="11" fontWeight="900" fontFamily="monospace">
            SURFACE · OK
          </text>
        </g>
      </svg>
    );
  }

  // quest_observatory
  return (
    <svg viewBox="0 0 540 200" className="w-full max-w-[520px] h-auto rounded-2xl border border-indigo-500/60 bg-[#090F24] shadow-xl overflow-hidden">
      <defs>
        <linearGradient id="obsDawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="540" height="200" fill="url(#obsDawn)" />
      {/* Dawn Sun & Stars */}
      <circle cx="270" cy="176" r="54" fill="#FDE68A" opacity="0.9" />
      {[120, 195, 270, 345, 420].map((x, idx) => (
        <circle key={idx} cx={x} cy={32 + (idx % 3) * 22} r="2" fill="#E0E7FF" />
      ))}
      {/* Parting Brass Dome Shutters */}
      <path
        d="M0 0 H270 V200 H0 Z"
        fill="#1E293B"
        stroke="#B45309"
        strokeWidth="4"
        style={{
          transform: opened ? 'translateX(-195px)' : 'translateX(0px)',
          transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <path
        d="M270 0 H540 V200 H270 Z"
        fill="#1E293B"
        stroke="#B45309"
        strokeWidth="4"
        style={{
          transform: opened ? 'translateX(195px)' : 'translateX(0px)',
          transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </svg>
  );
};

const QuestEndingView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onRestartToLobby,
  onPlayAgain,
}) => {
  const victory = room.questOutcome !== 'failed';
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    setOpened(false);
    const t = setTimeout(() => {
      setOpened(true);
      if (victory) {
        soundEngine.playConfettiPop();
      } else {
        soundEngine.playWrong();
      }
    }, 350);
    return () => clearTimeout(t);
  }, [victory, room.settings.mode, room.code]);

  const copy =
    QUEST_ENDING_COPY[room.settings.mode] || QUEST_ENDING_COPY.quest_station;
  const modeMeta = GAME_MODES_META[room.settings.mode];

  return (
    <div className="max-w-4xl mx-auto">
      <div
        className={`relative overflow-hidden rounded-3xl border shadow-2xl p-6 sm:p-10 text-white bg-gradient-to-b ${
          victory
            ? `${copy.bgWin} border-emerald-700/60`
            : `${copy.bgFail} border-red-900/70`
        }`}
      >
        {victory && opened && <PartyPoppersLayer />}

        {/* Title Header */}
        <div className="relative z-10 text-center space-y-2 mb-6">
          <div className="font-mono text-xs uppercase tracking-widest text-slate-400">
            Интерактивный квест · {modeMeta.title}
          </div>
          <h1
            className={`font-display text-2xl sm:text-4xl font-extrabold ${
              victory ? 'text-amber-200' : 'text-red-400'
            }`}
          >
            {victory ? copy.winTitle : copy.failTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
            {victory ? copy.winSubtitle : copy.failSubtitle}
          </p>

          {/* Remaining Lives Pill (No Score!) */}
          <div className="pt-1 flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-950/75 border border-slate-700/80 text-xs font-bold text-slate-200">
              <span>Жизни команды:</span>
              <span className="inline-flex items-center gap-1">
                {Array.from({ length: room.questMaxLives }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < room.questLivesLeft
                        ? 'text-red-500 fill-red-500'
                        : 'text-slate-700 fill-slate-800'
                    }`}
                  />
                ))}
              </span>
            </span>
          </div>
        </div>

        {/* Unique Animated Escape Scene */}
        <div className="relative z-10 flex justify-center my-4">
          <QuestEscapeDiorama
            mode={room.settings.mode}
            victory={victory}
            opened={opened}
          />
        </div>

        {/* Squad Celebration or Defeat Roster (Zero Points!) */}
        <div className="relative z-10 mt-5">
          <CoopTeamJumpRow
            players={room.players}
            playerId={playerId}
            celebrating={victory && opened}
          />
        </div>

        <CoopHostButtons
          isHost={isHost}
          onPlayAgain={onPlayAgain}
          onRestartToLobby={onRestartToLobby}
          retryLabel={victory ? 'Пройти квест ещё раз' : 'Попробовать снова'}
        />
      </div>
    </div>
  );
};

/* ==================== MAIN RESULTS DISPATCHER ==================== */
export const ResultsView: React.FC<Props> = (props) => {
  if (props.room.settings.mode === 'bomb_defusal') {
    return <BombEndingView {...props} />;
  }
  if (isQuestMode(props.room.settings.mode)) {
    return <QuestEndingView {...props} />;
  }
  return <CompetitiveResultsView {...props} />;
};

const CompetitiveResultsView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onRestartToLobby,
  onPlayAgain,
}) => {
  // Stage choreography:
  // 0: intro -> 1: 3rd tier -> 2: 2nd tier -> 3: spotlight suspense -> 4: 1st tier -> 5: dark window expands downward with full table
  const [stage, setStage] = useState(0);

  const { sorted, groups, playerRankMap } = useMemo(() => {
    const ordered = [...room.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.totalTimeMs - b.totalTimeMs;
    });

    const grouped: RankedGroup[] = [];
    const rankMap = new Map<string, number>();

    for (const p of ordered) {
      const last = grouped[grouped.length - 1];
      if (last && last.score === p.score) {
        last.players.push(p);
        rankMap.set(p.id, last.rank);
      } else {
        const nextRank = grouped.length + 1;
        grouped.push({ rank: nextRank, score: p.score, players: [p] });
        rankMap.set(p.id, nextRank);
      }
    }

    return { sorted: ordered, groups: grouped, playerRankMap: rankMap };
  }, [room.players]);

  const firstGroup = groups[0];
  const secondGroup = groups[1];
  const thirdGroup = groups[2];
  const modeMeta = GAME_MODES_META[room.settings.mode];

  useEffect(() => {
    setStage(0);
    const timers: ReturnType<typeof setTimeout>[] = [];

    const hasThird = Boolean(thirdGroup);
    const hasSecond = Boolean(secondGroup);

    if (hasThird) {
      timers.push(
        setTimeout(() => {
          setStage(1);
          soundEngine.playTick();
        }, 900)
      );
    }

    if (hasSecond) {
      const secondDelay = hasThird ? 3100 : 1000;
      timers.push(
        setTimeout(() => {
          setStage(2);
          soundEngine.playTick();
        }, secondDelay)
      );
    }

    const spotlightDelay = hasThird ? 5400 : hasSecond ? 3200 : 800;
    const winnerDelay = spotlightDelay + 1700;
    const hasCrowding = [firstGroup, secondGroup, thirdGroup].some(
      (g) => g && g.players.length > 2
    );
    const tableExpandDelay = winnerDelay + (hasCrowding ? 3600 : 3000);

    timers.push(
      setTimeout(() => {
        setStage(3);
      }, spotlightDelay)
    );
    timers.push(
      setTimeout(() => {
        setStage(4);
        soundEngine.playVictory();
      }, winnerDelay)
    );
    timers.push(
      setTimeout(() => {
        setStage(5);
      }, tableExpandDelay)
    );

    return () => timers.forEach(clearTimeout);
  }, [thirdGroup?.score, secondGroup?.score, firstGroup?.score, room.players.length]);

  const showThird = Boolean(thirdGroup) && stage >= 1;
  const showSecond = Boolean(secondGroup) && stage >= 2;
  const showSpotlight = stage >= 3;
  const showFirst = Boolean(firstGroup) && stage >= 4;
  const showExpandedTable = stage >= 5;

  const headlineText = (() => {
    if (showFirst && firstGroup) {
      if (firstGroup.players.length === 1) {
        return `Чемпион арены — ${firstGroup.players[0].name}!`;
      }
      const names = firstGroup.players
        .slice(0, 2)
        .map((p) => p.name)
        .join(' и ');
      return firstGroup.players.length > 2
        ? `Чемпионы арены — ${names} и ещё ${firstGroup.players.length - 2}!`
        : `Чемпионы арены — ${names}!`;
    }
    if (showSpotlight) return 'И первое место занимает…';
    return 'Пьедестал победителей';
  })();

  const renderPodiumCharacters = (
    group: RankedGroup,
    avatarSize: 'md' | 'lg' | 'xl',
    isWinnerStep: boolean
  ) => {
    const standing = group.players.slice(0, 2);
    const overflow = group.players.slice(2);
    const hasOverflow = overflow.length > 0;
    const isPaired = standing.length === 2;
    const effectiveSize =
      hasOverflow || (isPaired && avatarSize === 'xl')
        ? avatarSize === 'xl'
          ? 'lg'
          : 'md'
        : isPaired && avatarSize === 'lg'
          ? 'md'
          : avatarSize;

    return (
      <div className="relative flex flex-col items-center w-full">
        {/* All characters stand together and squeeze first, THEN excess get pushed off */}
        <div className="relative flex items-end justify-center w-full">
          {/* Excess (3rd+) characters: initially stand right on the step edge squeezing in, then tumble off after 1.7s */}
          {overflow.map((extraPlayer, idx) => {
            const fallsRight = idx % 2 === 0;
            const dir = fallsRight ? 1 : -1;
            const crowdX = fallsRight ? 42 + idx * 8 : -(42 + idx * 8);

            return (
              <motion.div
                key={`crowd-fall-${extraPlayer.id}`}
                initial={{ opacity: 1, x: crowdX, y: 0, scale: 0.9, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 1, 1, 1, 1, 0],
                  x: [crowdX, crowdX - dir * 10, crowdX + dir * 4, crowdX - dir * 12, crowdX + dir * 6, dir * 105, dir * 138],
                  y: [0, -4, 0, -5, 0, 62, 160],
                  scale: [0.9, 0.9, 0.9, 0.9, 0.92, 0.85, 0.72],
                  rotate: [0, -dir * 7, dir * 6, -dir * 8, dir * 10, dir * 86, dir * 145],
                }}
                transition={{
                  duration: 2.95,
                  times: [0, 0.14, 0.28, 0.42, 0.56, 0.76, 1],
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute bottom-0 z-20 flex flex-col items-center"
              >
                {isWinnerStep && (
                  <div className="mb-1 text-amber-300">
                    <Crown className="w-5 h-5" />
                  </div>
                )}
                <AnimalAvatar
                  animal={extraPlayer.animal}
                  size={effectiveSize === 'lg' ? 'md' : 'sm'}
                  mood="celebrate"
                  className={isWinnerStep ? 'ring-2 ring-amber-300' : ''}
                />
                <div className="mt-1.5 text-center">
                  <div className="text-[10px] sm:text-[11px] font-bold text-amber-200 truncate max-w-[74px]">
                    {extraPlayer.name}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate max-w-[74px]">
                    {getAnimalMeta(extraPlayer.animal).name}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* First 2 characters: squeeze inward together for 1.65s, then settle neatly side-by-side */}
          <div
            className={`flex items-end justify-center ${
              isPaired ? 'gap-1.5 sm:gap-2.5' : ''
            }`}
          >
            {standing.map((p, sIdx) => {
              const squeezeBase = hasOverflow
                ? overflow.length > 1
                  ? sIdx === 0
                    ? -10
                    : 10
                  : sIdx === 0
                    ? -22
                    : -10
                : 0;

              return (
                <motion.div
                  key={p.id}
                  initial={hasOverflow ? { x: squeezeBase } : undefined}
                  animate={
                    hasOverflow
                      ? {
                          x: [
                            squeezeBase,
                            squeezeBase + (sIdx === 0 ? 5 : -6),
                            squeezeBase - 5,
                            squeezeBase + (sIdx === 0 ? 6 : 8),
                            0,
                            0,
                          ],
                          y: [0, -3, 0, -4, 0, 0],
                          rotate: [
                            0,
                            sIdx === 0 ? -5 : 6,
                            sIdx === 0 ? 5 : -5,
                            sIdx === 0 ? -4 : 8,
                            0,
                            0,
                          ],
                        }
                      : undefined
                  }
                  transition={
                    hasOverflow
                      ? {
                          duration: 2.95,
                          times: [0, 0.16, 0.34, 0.56, 0.74, 1],
                          ease: 'easeInOut',
                        }
                      : undefined
                  }
                  className="relative z-10 flex flex-col items-center"
                >
                  {isWinnerStep && (
                    <div className="mb-1 text-amber-300 animate-podium-float">
                      <Crown className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                  )}
                  <div className="relative">
                    {isWinnerStep && (
                      <div
                        className="pointer-events-none absolute -inset-3 rounded-3xl"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(251,191,36,0.42) 0%, rgba(251,191,36,0) 72%)',
                        }}
                      />
                    )}
                    <AnimalAvatar
                      animal={p.animal}
                      size={effectiveSize}
                      mood="celebrate"
                      className={isWinnerStep ? 'relative ring-4 ring-amber-300' : ''}
                    />
                  </div>
                  <div className="mt-2 text-center">
                    <div
                      className={`font-bold truncate ${
                        isPaired
                          ? 'text-[11px] sm:text-xs max-w-[78px] sm:max-w-[96px]'
                          : 'text-xs sm:text-sm max-w-[130px]'
                      } ${isWinnerStep ? 'text-amber-200' : 'text-white'}`}
                    >
                      {p.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[96px]">
                      {getAnimalMeta(p.animal).name}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div
          className={`mt-1 font-mono font-extrabold tabular-nums ${
            isWinnerStep ? 'text-base text-white' : 'text-sm text-slate-200'
          }`}
        >
          {group.score} б.
        </div>

        {hasOverflow && (
          <div className="mt-0.5 text-[10px] text-amber-300/90 font-medium text-center">
            На ступени тесно — поместились двое!
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Single Dark Podium Window That Smoothly Expands Downward With Full Standings */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-white p-6 sm:p-10 shadow-2xl">
        {/* Subtle ambient glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(250, 204, 21, 0.35), transparent 62%)',
          }}
        />

        {/* Spotlight Cone Beam for 1st Place */}
        <AnimatePresence>
          {showSpotlight && (
            <motion.div
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[540px] flex justify-center"
            >
              <div
                className="w-72 sm:w-96 h-full opacity-45"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(253,224,71,0.55) 0%, rgba(250,204,21,0.18) 55%, rgba(250,204,21,0) 100%)',
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="relative z-10 text-center mb-10">
          <div className="text-xs font-medium text-slate-400 mb-1">
            Итоги матча · {modeMeta.title}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {headlineText}
          </h1>
        </div>

        {/* 3-Column Podium Stage: Left = 2nd, Center = 1st, Right = 3rd */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-6 items-end max-w-3xl mx-auto min-h-[320px] pt-8">
          {/* 2nd Place (Left) */}
          <div className="flex flex-col items-center justify-end h-full">
            <AnimatePresence>
              {showSecond && secondGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 90, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  {renderPodiumCharacters(secondGroup, 'lg', false)}
                  <div className="mt-3 w-full h-28 rounded-t-2xl bg-gradient-to-b from-slate-300 to-slate-500 border-t-4 border-slate-100 flex flex-col items-center justify-center shadow-lg">
                    <span className="font-display text-3xl font-black text-slate-900">2</span>
                    <span className="text-[10px] font-bold text-slate-800 uppercase">Серебро</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 1st Place (Center) */}
          <div className="flex flex-col items-center justify-end h-full relative">
            {stage === 3 && (
              <div className="mb-16 flex flex-col items-center text-amber-300 animate-podium-float">
                <Sparkles className="w-10 h-10 mb-2" />
                <span className="font-display text-lg font-bold">???</span>
              </div>
            )}

            <AnimatePresence>
              {showFirst && firstGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 100, scale: 0.65 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                  className="w-full flex flex-col items-center relative"
                >
                  {renderPodiumCharacters(firstGroup, 'xl', true)}
                  <div className="mt-3 w-full h-40 rounded-t-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 border-t-4 border-amber-100 flex flex-col items-center justify-center shadow-2xl">
                    <Trophy className="w-7 h-7 text-amber-950 mb-1" />
                    <span className="font-display text-4xl font-black text-amber-950">1</span>
                    <span className="text-[10px] font-bold text-amber-950 uppercase">Золото</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3rd Place (Right) */}
          <div className="flex flex-col items-center justify-end h-full">
            <AnimatePresence>
              {showThird && thirdGroup && (
                <motion.div
                  initial={{ opacity: 0, y: 90, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="w-full flex flex-col items-center"
                >
                  {renderPodiumCharacters(thirdGroup, 'md', false)}
                  <div className="mt-3 w-full h-20 rounded-t-2xl bg-gradient-to-b from-orange-400 to-orange-700 border-t-4 border-orange-200 flex flex-col items-center justify-center shadow-lg">
                    <span className="font-display text-2xl font-black text-orange-950">3</span>
                    <span className="text-[10px] font-bold text-orange-950 uppercase">Бронза</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Host Replay Controls */}
        {showFirst && isHost && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-bold transition-all cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Сыграть ещё раз</span>
            </button>
            <button
              type="button"
              onClick={onRestartToLobby}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Изменить настройки в лобби</span>
            </button>
          </motion.div>
        )}

        {/* Stage 5: Smooth Downward Expansion Inside the Same Dark Window */}
        <AnimatePresence>
          {showExpandedTable && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 overflow-hidden"
            >
              <div className="mt-8 pt-6 border-t border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-white">Полный протокол участников</h2>
                  <span className="text-xs text-slate-400 tabular-nums">{sorted.length} уч.</span>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 divide-y divide-slate-800/80 overflow-hidden">
                  {sorted.map((p) => {
                    const rank = playerRankMap.get(p.id) ?? 1;
                    const totalAttempts = p.correctCount + p.wrongCount;
                    const accuracy =
                      totalAttempts > 0 ? Math.round((p.correctCount / totalAttempts) * 100) : 0;

                    return (
                      <div
                        key={p.id}
                        className={`px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${
                          p.id === playerId ? 'bg-blue-950/45' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                              rank === 1
                                ? 'bg-amber-400 text-amber-950'
                                : rank === 2
                                  ? 'bg-slate-300 text-slate-900'
                                  : rank === 3
                                    ? 'bg-orange-400 text-orange-950'
                                    : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {rank}
                          </div>

                          <AnimalAvatar animal={p.animal} size="sm" mood="idle" />

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white truncate">{p.name}</span>
                              {p.id === playerId && (
                                <span className="text-xs font-medium text-blue-400">(Вы)</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 flex items-center gap-3 tabular-nums mt-0.5">
                              <span>{getAnimalMeta(p.animal).name}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {p.correctCount}
                              </span>
                              <span className="inline-flex items-center gap-1 text-red-400">
                                <XCircle className="w-3.5 h-3.5" />
                                {p.wrongCount}
                              </span>
                              <span>{accuracy}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="text-xl font-bold text-white font-mono">{p.score}</div>
                          <div className="text-xs text-slate-400">баллов</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
