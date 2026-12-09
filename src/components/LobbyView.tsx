import React, { useState } from 'react';
import {
  Crown,
  Play,
  Send,
  UserX,
  Users,
  Copy,
  Check,
  SlidersHorizontal,
  Sparkles,
  Link2,
  Maximize2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AnimalId, getAnimalMeta } from '../shared/animals';
import { RoomPublicState, RoomSettings, isQuestMode } from '../shared/types';
import { ACCENT_TOKENS, GAME_MODES_META } from '../utils/theme';
import { EGE_TASK_CATEGORIES } from '../shared/egeData';
import { RoomSettingsEditor, getEffectiveTopicSelection } from './RoomSettingsEditor';
import { AnimalAvatar } from './AnimalAvatar';
import { AnimalPicker } from './AnimalPicker';
import { buildRoomInviteUrl } from './RoomInviteQrModal';

interface Props {
  room: RoomPublicState;
  playerId: string | null;
  isHost: boolean;
  onUpdateSettings: (settings: RoomSettings) => void;
  onSetAnimal: (animal: AnimalId) => void;
  onStartGame: () => void;
  onKickPlayer: (targetId: string) => void;
  onSendChat: (text: string) => void;
  onOpenInviteQr: () => void;
}

export const LobbyView: React.FC<Props> = ({
  room,
  playerId,
  isHost,
  onUpdateSettings,
  onSetAnimal,
  onStartGame,
  onKickPlayer,
  onSendChat,
  onOpenInviteQr,
}) => {
  const [chatText, setChatText] = useState('');
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const inviteUrl = buildRoomInviteUrl(room.code);

  const me = room.players.find((p) => p.id === playerId);
  const modeMeta = GAME_MODES_META[room.settings.mode];
  const modeToken = ACCENT_TOKENS[modeMeta.accent];

  const { enabledTasks, enabledSubtopics } = getEffectiveTopicSelection(room.settings);
  const isQuizMode =
    room.settings.mode === 'speed_quiz' ||
    room.settings.mode === 'sync_blitz' ||
    room.settings.mode === 'open_duel' ||
    room.settings.mode === 'survival_knockout';
  const noTopicsSelected = isQuizMode && enabledTasks.length === 0;
  const connectedPlayersCount = room.players.filter((p) => p.connected).length;
  const bombNeedsMorePlayers =
    room.settings.mode === 'bomb_defusal' && connectedPlayersCount < 2;

  const topicLabel = (() => {
    if (enabledTasks.length === 0) return 'Не выбрано ни одной темы';
    if (
      enabledTasks.length === EGE_TASK_CATEGORIES.length &&
      Object.keys(enabledSubtopics).length === 0
    ) {
      return 'Все задания и теория ЕГЭ (№0–№12)';
    }
    if (
      enabledTasks.length === EGE_TASK_CATEGORIES.length - 1 &&
      !enabledTasks.includes(0) &&
      Object.keys(enabledSubtopics).length === 0
    ) {
      return 'Весь профиль ЕГЭ (№1–№12)';
    }
    return enabledTasks
      .map((num) => {
        const cat = EGE_TASK_CATEGORIES.find((c) => c.taskNumber === num);
        if (!cat) return `№${num}`;
        const prefix = num === 0 ? 'Теория' : `№${num}`;
        const subs = enabledSubtopics[num];
        if (subs && subs.length > 0 && !subs.includes('all')) {
          const subNames = subs
            .map((sid) => cat.subtopics.find((s) => s.id === sid)?.title)
            .filter(Boolean)
            .join(', ');
          return `${prefix} ${cat.title} (${subNames})`;
        }
        return `${prefix} ${cat.title}`;
      })
      .join(' · ');
  })();

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText);
    setChatText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 8 cols: Dark Arena Banner + Layered Settings Sheet */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-arena-dark rounded-2xl border border-slate-800 text-white p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-blue-300 mb-1">
              Лобби ожидания · {modeMeta.subtitle}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white">{modeMeta.title}</h1>
            <p className="mt-1 text-sm text-slate-300">{modeMeta.description}</p>
          </div>

          <div className="shrink-0 flex items-center gap-3.5">
            {/* Inline scannable QR code (click to open large classroom modal) */}
            <button
              type="button"
              onClick={onOpenInviteQr}
              title="Нажмите, чтобы увеличить QR-код приглашения"
              className="group relative p-2 rounded-xl bg-white border-2 border-slate-200 hover:border-blue-400 shadow-md transition-all cursor-pointer shrink-0"
            >
              <QRCodeSVG
                value={inviteUrl}
                size={76}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#0F172A"
                includeMargin={false}
              />
              <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-blue-600 group-hover:bg-blue-500 text-white border-2 border-slate-900 flex items-center justify-center shadow">
                <Maximize2 className="w-3 h-3" />
              </span>
            </button>

            <div className="flex flex-col items-start gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Код входа
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-white font-mono text-xl font-bold tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>{room.code}</span>
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-blue-200 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Ссылка скопирована</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Скопировать ссылку</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 bg-slate-900 text-white flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-bold">
                {isHost ? 'Настройки матча (управление хоста)' : 'Параметры выбранного режима'}
              </h2>
            </div>
            {!isHost && (
              <span className="text-xs text-slate-300">Настройки меняет хост</span>
            )}
          </div>

          <div className="p-6">
            {isHost ? (
              <RoomSettingsEditor settings={room.settings} onChange={onUpdateSettings} />
            ) : (
              <div className="surface-well rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 mb-1">Режим</div>
                  <div className={`font-semibold ${modeToken.text}`}>{modeMeta.title}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 mb-1">Баллы</div>
                  <div className="font-semibold text-slate-900 tabular-nums">
                    +{room.settings.correctPoints} / {room.settings.wrongPenalty} / тайм-аут{' '}
                    {room.settings.timeoutPenalty}
                  </div>
                </div>
                {(room.settings.mode === 'speed_quiz' ||
                  room.settings.mode === 'sync_blitz' ||
                  room.settings.mode === 'open_duel' ||
                  room.settings.mode === 'survival_knockout') && (
                  <div className="sm:col-span-2 p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                    <div className="text-xs text-slate-500 mb-1">Тема ЕГЭ</div>
                    <div className="font-semibold text-slate-900">{topicLabel}</div>
                  </div>
                )}
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <div className="text-xs text-slate-500 mb-1">Время на вопрос</div>
                  <div className="font-semibold text-slate-900 tabular-nums">
                    {room.settings.timePerRoundSec} сек
                  </div>
                </div>
                {room.settings.mode === 'survival_knockout' && (
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                    <div className="text-xs text-slate-500 mb-1">Жизни игроков</div>
                    <div className="font-semibold text-red-600 tabular-nums">
                      {room.settings.survivalLives} ❤️
                    </div>
                  </div>
                )}
                {isQuestMode(room.settings.mode) && (
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                    <div className="text-xs text-slate-500 mb-1">Жизни отряда (квест)</div>
                    <div className="font-semibold text-red-600 tabular-nums">
                      {room.settings.questLives} ❤️ · {Math.min(3, Math.max(1, room.settings.roundsCount))} комн.
                    </div>
                  </div>
                )}
                {room.settings.mode === 'bomb_defusal' && (
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                    <div className="text-xs text-slate-500 mb-1">Сапёрское дело (от 2 игроков)</div>
                    <div className="font-semibold text-red-600 tabular-nums">
                      До {room.settings.bombStrikes} ошибок · {Math.min(5, Math.max(1, room.settings.roundsCount))} бомб
                    </div>
                  </div>
                )}
              </div>
            )}

            {isHost && (
              <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
                {bombNeedsMorePlayers && (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-amber-950 font-semibold leading-snug">
                      Для режима «Обезвреживание бомбы» нужно минимум <strong>2 игрока</strong> (2 игрока: Сапёр + Инструктор/Математик; от 3 игроков: Сапёр, Инструктор и Математики).
                    </div>
                    <button
                      type="button"
                      onClick={onOpenInviteQr}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Пригласить по QR
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    {noTopicsSelected
                      ? 'Выберите хотя бы одну тему заданий ЕГЭ выше, чтобы начать игру.'
                      : bombNeedsMorePlayers
                        ? 'Подключите хотя бы ещё одного участника по коду или QR-коду, чтобы запустить игру.'
                        : 'Участники могут выбрать своего персонажа-животное справа перед началом.'}
                  </p>
                  <button
                    type="button"
                    disabled={noTopicsSelected || bombNeedsMorePlayers}
                    onClick={onStartGame}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold shadow-[0_3px_0_0_#047857] transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Play className="w-4 h-4" />
                    <span>Начать игру</span>
                  </button>
                </div>
              </div>
            )}

            {!isHost && (
              <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 text-center">
                {bombNeedsMorePlayers
                  ? 'Для старта режима с бомбой нужен минимум ещё 1 игрок…'
                  : 'Ожидаем, пока хост запустит игру…'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right 4 cols: Animal Selector + Players + Chat */}
      <div className="lg:col-span-4 space-y-5">
        {me && (
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center gap-2 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Ваш персонаж</span>
            </div>
            <div className="p-3.5">
              <AnimalPicker selected={me.animal} onSelect={onSetAnimal} compact />
            </div>
          </div>
        )}

        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold">Участники комнаты</h3>
            </div>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {room.players.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {room.players.map((p) => {
              const animalMeta = getAnimalMeta(p.animal);
              return (
                <div
                  key={p.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 ${
                    p.id === playerId ? 'bg-blue-50/45' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AnimalAvatar animal={p.animal} size="sm" mood="idle" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {p.name}
                        </span>
                        {p.id === playerId && (
                          <span className="text-xs text-blue-600 font-semibold">(Вы)</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {animalMeta.name} · {p.isHost ? 'Хост' : p.connected ? 'Готов' : 'Не в сети'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {p.isHost && <Crown className="w-4 h-4 text-amber-500" />}
                    {isHost && p.id !== playerId && (
                      <button
                        type="button"
                        onClick={() => onKickPlayer(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Исключить участника"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lobby Chat */}
        <div className="surface-card rounded-2xl overflow-hidden flex flex-col h-60">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-800">
            Чат комнаты
          </div>
          <div className="flex-1 p-3 space-y-2 overflow-y-auto text-xs bg-slate-50/40">
            {room.messages.map((m) => (
              <div
                key={m.id}
                className={m.isSystem ? 'text-slate-500 italic' : 'text-slate-800'}
              >
                {!m.isSystem && (
                  <span className="font-semibold text-slate-900 mr-1.5">{m.playerName}:</span>
                )}
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={handleChatSubmit} className="p-2.5 border-t border-slate-200 bg-white flex gap-2">
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Написать сообщение..."
              maxLength={140}
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              aria-label="Отправить"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
