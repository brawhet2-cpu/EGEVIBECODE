import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Compass,
  Lock,
  CheckCircle2,
  X,
  Delete,
  Sparkles,
  Backpack,
  AlertTriangle,
  KeyRound,
  Cpu,
  Eye,
  Siren,
  Flame,
  Moon,
  Zap,
} from 'lucide-react';
import {
  EscapeObjectPublic,
  PlayerPublicState,
  RoomPublicState,
} from '../../shared/types';
import { MathText } from '../MathText';
import { RoundTimerBar } from '../RoundTimerBar';
import { EscapeRoomScene, renderToolIcon } from '../EscapeRoomScene';
import {
  EscapeClueVisualSvg,
  EscapeInteractivePuzzleBody,
} from '../EscapePuzzleModals';
import { AnimalAvatar } from '../AnimalAvatar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  isHost: boolean;
  onInteract: (objectId: string, useItemId?: string) => void;
  onFocusObject: (objectId: string | null) => void;
  onSetDraft: (noteId: string, digit: string) => void;
  onVoteLock: (lockObjectId: string, code: string) => void;
  onForceLock: (lockObjectId: string) => void;
  onAnswerAlarm: (choice: string) => void;
}

export const EscapeRoomView: React.FC<Props> = React.memo(
  ({
    room,
    me,
    isHost,
    onInteract,
    onFocusObject,
    onSetDraft,
    onVoteLock,
    onForceLock,
    onAnswerAlarm,
  }) => {
    const roomDef = room.escapeRoom;
    const isReveal = room.status === 'round_reveal';

    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [localInspectId, setLocalInspectId] = useState<string | null>(null);
    const [codeInput, setCodeInput] = useState('');
    const [shakingLockId, setShakingLockId] = useState<string | null>(null);
    const [localHint, setLocalHint] = useState<string | null>(null);
    const [alarmSecsLeft, setAlarmSecsLeft] = useState<number>(28);

    const openedSet = useMemo(
      () => new Set(room.escapeOpenedIds),
      [room.escapeOpenedIds]
    );

    // Clear local state when room changes
    useEffect(() => {
      setSelectedItemId(null);
      setLocalInspectId(null);
      setCodeInput('');
      setLocalHint(null);
    }, [roomDef?.id]);

    // Sync local modal whenever Host focuses or clears an object
    useEffect(() => {
      setLocalInspectId(room.escapeActiveObjectId ?? null);
      setCodeInput('');
    }, [room.escapeActiveObjectId]);

    // Audio & shake feedback on server action
    useEffect(() => {
      if (!room.escapeLastAction) return;
      if (room.escapeLastAction.tone === 'success') {
        soundEngine.playCorrect();
      } else if (room.escapeLastAction.tone === 'error') {
        soundEngine.playWrong();
        if (room.escapeLastAction.lockId) {
          setShakingLockId(room.escapeLastAction.lockId);
          setCodeInput('');
          const t = setTimeout(() => setShakingLockId(null), 500);
          return () => clearTimeout(t);
        }
      } else {
        soundEngine.playTick();
      }
    }, [room.escapeLastAction?.id]);

    // Live countdown + atmospheric quest-specific sound for active room event
    useEffect(() => {
      if (!room.escapeAlarm || room.status !== 'playing') return;
      soundEngine.playQuestEvent(room.escapeAlarm.visualTone);
      const updateTimer = () => {
        if (!room.escapeAlarm) return;
        const left = Math.max(0, Math.ceil((room.escapeAlarm.endsAt - Date.now()) / 1000));
        setAlarmSecsLeft(left);
      };
      updateTimer();
      const interval = setInterval(updateTimer, 250);
      return () => clearInterval(interval);
    }, [room.escapeAlarm?.id, room.escapeAlarm?.endsAt, room.escapeAlarm?.visualTone, room.status]);

    const discoveredEntries = useMemo(() => {
      if (!roomDef) return [];
      return roomDef.objects.filter(
        (obj) =>
          (obj.kind === 'note' || obj.kind === 'puzzle') &&
          (obj.visibleInitially ||
            (obj.revealedByObjectId ? openedSet.has(obj.revealedByObjectId) : false))
      );
    }, [roomDef, openedSet]);

    const visibleLocks = useMemo(() => {
      if (!roomDef) return [];
      return roomDef.objects.filter(
        (obj) =>
          Boolean(obj.lockDigits) &&
          !openedSet.has(obj.id) &&
          (obj.visibleInitially ||
            (obj.revealedByObjectId ? openedSet.has(obj.revealedByObjectId) : false))
      );
    }, [roomDef, openedSet]);

    if (!roomDef) return null;

    const topRibbonClass =
      room.settings.mode === 'quest_cipher'
        ? 'bg-violet-600'
        : room.settings.mode === 'quest_bunker'
          ? 'bg-amber-600'
          : room.settings.mode === 'quest_observatory'
            ? 'bg-emerald-600'
            : 'bg-blue-600';
    const connectedPlayers = room.players.filter((p) => p.connected);
    const activeObj = localInspectId
      ? roomDef.objects.find((o) => o.id === localInspectId) || null
      : null;

    const closeInspectModal = () => {
      if (isHost && room.escapeActiveObjectId) {
        onFocusObject(null);
      }
      setLocalInspectId(null);
    };

    const handleSceneObjectClick = (obj: EscapeObjectPublic) => {
      if (room.status !== 'playing' || !isHost) return;
      setLocalHint(null);

      if (obj.kind === 'note' || obj.kind === 'puzzle') {
        soundEngine.playTick();
        onFocusObject(obj.id);
        return;
      }

      if (obj.kind === 'item') {
        onInteract(obj.id);
        return;
      }

      if (obj.lockDigits && !openedSet.has(obj.id)) {
        soundEngine.playTick();
        setCodeInput('');
        onFocusObject(obj.id);
        return;
      }

      if (obj.lockedUntilObjectId && !openedSet.has(obj.lockedUntilObjectId)) {
        onInteract(obj.id);
        return;
      }

      if (obj.requiresItemId && !openedSet.has(obj.id)) {
        if (selectedItemId === obj.requiresItemId) {
          onInteract(obj.id, selectedItemId);
          setSelectedItemId(null);
        } else {
          const teamHas = room.escapeInventory.some(
            (i) => i.itemId === obj.requiresItemId
          );
          soundEngine.playWrong();
          setLocalHint(
            teamHas
              ? `Выберите «${obj.requiresItemLabel}» в инвентаре ниже, затем нажмите на объект`
              : `Закрыто! В инвентаре ещё нет нужного предмета.`
          );
        }
        return;
      }

      if (!openedSet.has(obj.id)) {
        onInteract(obj.id);
      }
    };

    const appendDigit = (d: string) => {
      if (!activeObj?.lockDigits) return;
      if (codeInput.length >= activeObj.lockDigits) return;
      soundEngine.playTick();
      setCodeInput((prev) => prev + d);
    };

    const submitLockCode = () => {
      if (!activeObj || !activeObj.lockDigits) return;
      if (codeInput.length !== activeObj.lockDigits) return;
      onVoteLock(activeObj.id, codeInput);
    };

    const activeLockVotesMap = activeObj
      ? room.escapeLockVotes[activeObj.id] || {}
      : {};
    const activeLockVoterIds = Object.keys(activeLockVotesMap);
    const myLockVote = me ? activeLockVotesMap[me.id] : undefined;

    return (
      <div className="space-y-4">
        <RoundTimerBar
          roundEndsAt={room.roundEndsAt}
          durationSec={room.settings.timePerRoundSec}
          status={room.status}
          pauseRemainingMs={room.pauseRemainingMs}
          label={isReveal ? 'Проход открыт!' : 'Время до сброса аварийной защиты'}
        />

        <div
          key={roomDef.id}
          className="surface-card rounded-2xl overflow-hidden animate-card-enter"
        >
          <div className={`h-1.5 w-full ${topRibbonClass}`} />

          {/* Quest-Specific Dynamic Event Panel */}
          {room.escapeAlarm && room.status === 'playing' && (() => {
            const tone = room.escapeAlarm.visualTone;
            const themeStyles =
              tone === 'amber'
                ? {
                    wrap: 'bg-amber-950 border-amber-500',
                    badge: 'bg-amber-600',
                    subtitle: 'text-amber-300',
                    timer: 'bg-amber-900/90 border-amber-500 text-amber-100',
                    promptBox: 'text-amber-50 border-amber-700/70',
                    btnBorder: 'border-amber-300 hover:bg-amber-200',
                    Icon: Zap,
                  }
                : tone === 'crimson'
                  ? {
                      wrap: 'bg-[#250E0E] border-rose-500',
                      badge: 'bg-rose-700',
                      subtitle: 'text-rose-300',
                      timer: 'bg-rose-950 border-rose-500 text-amber-200',
                      promptBox: 'text-rose-50 border-rose-800/70',
                      btnBorder: 'border-rose-300 hover:bg-amber-200',
                      Icon: Flame,
                    }
                  : tone === 'violet'
                    ? {
                        wrap: 'bg-[#191032] border-violet-500',
                        badge: 'bg-violet-600',
                        subtitle: 'text-violet-300',
                        timer: 'bg-violet-950 border-violet-400 text-violet-100',
                        promptBox: 'text-violet-50 border-violet-700/70',
                        btnBorder: 'border-violet-300 hover:bg-violet-200',
                        Icon: Moon,
                      }
                    : {
                        wrap: 'bg-red-950 border-red-500',
                        badge: 'bg-red-600',
                        subtitle: 'text-red-300',
                        timer: 'bg-red-900 border-red-500 text-amber-200',
                        promptBox: 'text-red-100 border-red-800/70',
                        btnBorder: 'border-red-300 hover:bg-amber-300',
                        Icon: Siren,
                      };
            const EventIcon = themeStyles.Icon;

            return (
              <div className={`${themeStyles.wrap} border-b-2 px-5 py-4 text-white space-y-3 animate-card-enter`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-8 h-8 rounded-lg ${themeStyles.badge} flex items-center justify-center shrink-0 animate-pulse`}>
                      <EventIcon className="w-4 h-4 text-white" />
                    </span>
                    <div>
                      <div className={`font-mono text-[10px] font-extrabold uppercase tracking-wider ${themeStyles.subtitle}`}>
                        {room.escapeAlarm.subtitle || 'СОБЫТИЕ КОМНАТЫ · РЕШИТЕ БЫСТРО!'}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-white">
                        {room.escapeAlarm.title}
                      </h3>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-lg border font-mono text-sm font-black tabular-nums ${themeStyles.timer}`}>
                    {alarmSecsLeft} сек
                  </div>
                </div>

                <div className={`text-xs sm:text-sm bg-slate-950/65 border rounded-xl px-3.5 py-2.5 ${themeStyles.promptBox}`}>
                  <MathText text={room.escapeAlarm.prompt} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {room.escapeAlarm.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onAnswerAlarm(opt)}
                      className={`py-2.5 px-3 rounded-xl bg-white text-slate-950 font-mono text-sm font-black border-2 shadow-sm active:scale-95 transition-all cursor-pointer ${themeStyles.btnBorder}`}
                    >
                      <MathText text={opt} />
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Escape Room Top HUD Strip */}
          <div className="px-5 py-3 bg-slate-950 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Compass
                className="w-4 h-4 shrink-0 text-amber-400"
              />
              <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                Комната {room.currentRound + 1} / {room.totalRounds}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-[11px] font-semibold text-amber-300 truncate">
                {roomDef.locationCode}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-400">Жизни отряда:</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: room.questMaxLives }).map((_, idx) => {
                  const alive = idx < room.questLivesLeft;
                  return (
                    <Heart
                      key={idx}
                      className={`w-4 h-4 transition-transform ${
                        alive
                          ? 'text-red-500 fill-red-500 scale-100'
                          : 'text-slate-700 fill-slate-800 scale-90'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Room Briefing + Host/Team Role Banner + Interactive 2D Scene */}
          <div className="bg-slate-900 p-4 sm:p-5 space-y-3 border-b border-slate-800">
            <div className="flex flex-wrap items-start justify-between gap-3 text-white">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold">{roomDef.title}</h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
                  {roomDef.introText}
                </p>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/90 border border-slate-700 text-[11px] font-semibold text-slate-200 shrink-0">
                <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  {isHost
                    ? 'Вы управляете поиском по комнате'
                    : 'Поиск ведёт хост · Вы голосуете в задачах'}
                </span>
              </div>
            </div>

            {/* Live Action / Feedback Strip */}
            {(localHint || room.escapeLastAction) && (
              <div
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  localHint
                    ? 'bg-amber-950/75 border-amber-700/80 text-amber-200'
                    : room.escapeLastAction?.tone === 'error'
                      ? 'bg-red-950/80 border-red-700/80 text-red-200'
                      : room.escapeLastAction?.tone === 'success'
                        ? 'bg-emerald-950/75 border-emerald-700/80 text-emerald-200'
                        : 'bg-slate-800/90 border-slate-700 text-slate-200'
                }`}
              >
                {localHint || room.escapeLastAction?.tone === 'error' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0" />
                )}
                <span>
                  <MathText text={localHint || room.escapeLastAction?.text || ''} />
                </span>
              </div>
            )}

            <EscapeRoomScene
              roomDef={roomDef}
              openedIds={openedSet}
              isHost={isHost}
              selectedItemId={selectedItemId}
              lockVotes={room.escapeLockVotes}
              shakingLockId={shakingLockId}
              hoveredId={hoveredId}
              activeEvent={room.status === 'playing' ? room.escapeAlarm : null}
              onHover={setHoveredId}
              onObjectClick={handleSceneObjectClick}
            />
          </div>

          {/* Clue & Puzzle Board + Active Locks + Team Inventory Dock */}
          <div className="p-4 sm:p-5 bg-white grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Discovered Clues & Puzzles */}
            <div className="md:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>Найденные узлы и улики ({discoveredEntries.length})</span>
                </div>
                <span className="text-[11px] text-slate-500">Доступно всей команде</span>
              </div>

              {discoveredEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-4 text-xs text-slate-500 text-center">
                  {isHost
                    ? 'Осматривайте предметы и тайники в комнате, чтобы открывать головоломки.'
                    : 'Хост исследует комнату — найденные головоломки появятся здесь.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {discoveredEntries.map((entry) => {
                    const isPuzzle = entry.kind === 'puzzle';
                    const isSolved = openedSet.has(entry.id);
                    const draft = room.escapeNoteDrafts[entry.id];
                    const badge = isPuzzle
                      ? isSolved
                        ? 'Решено'
                        : 'Головоломка'
                      : entry.noteData?.badge;
                    const subLabel = isPuzzle
                      ? entry.puzzleData?.digitPosition
                      : entry.noteData?.digitPosition;
                    const voteCount = room.escapeLockVotes[entry.id]
                      ? Object.keys(room.escapeLockVotes[entry.id]).length
                      : 0;

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          if (isHost) {
                            onFocusObject(entry.id);
                          } else {
                            setLocalInspectId(entry.id);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isPuzzle && !isSolved
                            ? 'border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 hover:border-blue-400'
                            : isSolved
                              ? 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/60'
                              : 'border-slate-200 bg-slate-50 hover:bg-amber-50/70 hover:border-amber-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-600">
                            <span>{badge}</span>
                            {voteCount > 0 && !isSolved && (
                              <span className="text-blue-700">· {voteCount} гол.</span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {subLabel || entry.label}
                          </div>
                        </div>
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-sm font-extrabold flex items-center justify-center shrink-0 border ${
                            draft || isSolved
                              ? 'bg-emerald-600 border-emerald-700 text-white'
                              : 'bg-white border-slate-300 text-slate-400'
                          }`}
                        >
                          {draft || (isSolved ? '✓' : '?')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Quick Access to Active Locks for Teammate Voting */}
              {visibleLocks.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {visibleLocks.map((lk) => {
                    const votesCount = room.escapeLockVotes[lk.id]
                      ? Object.keys(room.escapeLockVotes[lk.id]).length
                      : 0;
                    return (
                      <button
                        key={lk.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          if (isHost) {
                            onFocusObject(lk.id);
                          } else {
                            setLocalInspectId(lk.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{lk.lockTitle || lk.label}</span>
                        {votesCount > 0 && (
                          <span className="font-mono text-[10px] text-amber-300">
                            ({votesCount})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Shared Team Inventory */}
            <div className="md:col-span-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Backpack className="w-4 h-4 text-amber-600" />
                  <span>Инвентарь ({room.escapeInventory.length})</span>
                </div>
                {isHost && selectedItemId && (
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(null)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Снять выбор
                  </button>
                )}
              </div>

              {room.escapeInventory.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-4 text-xs text-slate-500 text-center">
                  Найденные хостом инструменты появятся здесь.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {room.escapeInventory.map((item) => {
                    const isSelected = selectedItemId === item.itemId;
                    return (
                      <button
                        key={item.itemId}
                        type="button"
                        disabled={!isHost}
                        onClick={() => {
                          if (!isHost) return;
                          soundEngine.playTick();
                          setLocalHint(null);
                          setSelectedItemId(isSelected ? null : item.itemId);
                        }}
                        title={item.description}
                        className={`px-3 py-2 rounded-xl border-2 text-xs font-bold flex items-center gap-2 transition-all ${
                          isHost ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          isSelected
                            ? 'bg-slate-900 border-amber-400 text-amber-300 shadow-md -translate-y-0.5'
                            : 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-800'
                        }`}
                      >
                        {renderToolIcon(item.icon, 'w-4 h-4')}
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Door Unlocked Transition Reveal */}
          {isReveal && room.reveal && (
            <div className="mx-4 sm:mx-5 mb-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:p-5 space-y-2 text-emerald-950 animate-card-enter">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{room.reveal.correctAnswer}</span>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-700">
                  {room.currentRound + 1 >= room.totalRounds
                    ? 'Побег завершён!'
                    : 'Переход в следующую комнату…'}
                </span>
              </div>
              {room.reveal.questOutcomeText && (
                <p className="text-sm font-medium leading-relaxed">{room.reveal.questOutcomeText}</p>
              )}
              {room.reveal.explanation && (
                <div className="pt-2 border-t border-emerald-200 text-xs text-emerald-900">
                  <span className="font-bold mr-1">Разбор шифра:</span>
                  <MathText text={room.reveal.explanation} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* MODAL 1: VISUAL CLUE / SCHEMATIC INSPECTOR + SHARED DRAFT */}
        {activeObj && activeObj.kind === 'note' && activeObj.noteData && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 animate-modal-backdrop"
            onClick={closeInspectModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl p-5 sm:p-6 space-y-4 animate-modal-pop"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-amber-400">
                    {activeObj.noteData.badge} · {activeObj.noteData.digitPosition}
                  </div>
                  <h3 className="font-display text-lg font-extrabold mt-0.5">
                    {activeObj.noteData.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeInspectModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label="Закрыть"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <EscapeClueVisualSvg scheme={activeObj.noteData.visualScheme} />

              <div className="rounded-xl p-4 bg-slate-950/90 border border-slate-800 text-sm leading-relaxed text-slate-200">
                <MathText text={activeObj.noteData.puzzleText} />
              </div>

              {/* Team Scratchpad Digit Picker */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>Записать цифру в общий черновик команды:</span>
                  <span className="font-mono text-emerald-400">
                    {room.escapeNoteDrafts[activeObj.id]
                      ? `Отмечено: ${room.escapeNoteDrafts[activeObj.id]}`
                      : 'Не отмечено'}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => {
                    const active = room.escapeNoteDrafts[activeObj.id] === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          soundEngine.playTick();
                          onSetDraft(activeObj.id, active ? '' : d);
                        }}
                        className={`py-2 rounded-lg font-mono text-sm font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onSetDraft(activeObj.id, '')}
                    className="col-span-2 py-2 rounded-lg text-xs font-semibold border border-slate-700 bg-slate-800/60 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  >
                    Сброс
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2: INTERACTIVE PUZZLE DEVICE + TEAM VOTING */}
        {activeObj && activeObj.kind === 'puzzle' && activeObj.puzzleData && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 animate-modal-backdrop"
            onClick={closeInspectModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-xl rounded-2xl bg-slate-900 border-2 border-slate-700 text-white shadow-2xl overflow-hidden animate-modal-pop ${
                shakingLockId === activeObj.id ? 'animate-lock-shake border-red-500' : ''
              }`}
            >
              <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-mono text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                    {activeObj.puzzleData.digitPosition}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-extrabold mt-0.5">
                    {activeObj.puzzleData.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeInspectModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  aria-label="Закрыть"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 max-h-[78vh] overflow-y-auto">
                <EscapeInteractivePuzzleBody
                  obj={activeObj}
                  puzzle={activeObj.puzzleData}
                  isSolved={openedSet.has(activeObj.id)}
                  isHost={isHost}
                  me={me}
                  players={room.players}
                  votesMap={activeLockVotesMap}
                  onVote={(solution) => onVoteLock(activeObj.id, solution)}
                  onForce={() => onForceLock(activeObj.id)}
                />
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3: NUMERIC KEYPAD LOCK + LIVE TEAM VOTES */}
        {activeObj && activeObj.lockDigits && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 animate-modal-backdrop"
            onClick={closeInspectModal}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-xl rounded-2xl bg-slate-900 border-2 border-slate-700 text-white shadow-2xl overflow-hidden animate-modal-pop ${
                shakingLockId === activeObj.id ? 'animate-lock-shake border-red-500' : ''
              }`}
            >
              <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="font-display text-base font-extrabold">
                      {activeObj.lockTitle || activeObj.label}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Неверный код отнимает 1 жизнь отряда (осталось ❤️ {room.questLivesLeft})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeInspectModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-5">
                {/* Left: Mechanical/Electronic Keypad */}
                <div className="sm:col-span-7 space-y-4">
                  <div className="flex items-center justify-center gap-2.5 py-3 rounded-xl bg-slate-950 border border-slate-800">
                    {Array.from({ length: activeObj.lockDigits }).map((_, idx) => {
                      const ch = codeInput[idx];
                      return (
                        <div
                          key={idx}
                          className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center font-mono text-2xl font-black tabular-nums ${
                            ch
                              ? 'bg-slate-800 border-amber-400 text-amber-300'
                              : 'bg-slate-900 border-slate-700 text-slate-600'
                          }`}
                        >
                          {ch || '·'}
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => appendDigit(d)}
                        className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-mono text-lg font-extrabold text-white transition-all cursor-pointer"
                      >
                        {d}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCodeInput('')}
                      className="py-3 rounded-xl bg-slate-800/70 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                    >
                      Сброс
                    </button>
                    <button
                      type="button"
                      onClick={() => appendDigit('0')}
                      className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-600 font-mono text-lg font-extrabold text-white transition-all cursor-pointer"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={() => setCodeInput((prev) => prev.slice(0, -1))}
                      className="py-3 rounded-xl bg-slate-800/70 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                      aria-label="Удалить цифру"
                    >
                      <Delete className="w-5 h-5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={codeInput.length !== activeObj.lockDigits}
                    onClick={submitLockCode}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_3px_0_0_#047857] cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>
                      {connectedPlayers.length <= 1
                        ? 'Открыть замок'
                        : myLockVote
                          ? `Изменить голос (${myLockVote} → ${codeInput || '...'})`
                          : 'Проголосовать за код'}
                    </span>
                  </button>
                </div>

                {/* Right: Reference Clues + Live Teammate Votes */}
                <div className="sm:col-span-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-300">
                      Черновик команды:
                    </div>
                    {discoveredEntries.length === 0 ? (
                      <div className="text-xs text-slate-500 bg-slate-950/60 rounded-xl p-3 border border-slate-800">
                        Пока ни одной подсказки не найдено.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {discoveredEntries.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setLocalInspectId(n.id)}
                            className="w-full px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 flex items-center justify-between gap-2 text-left cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] font-bold text-amber-300">
                                {n.kind === 'puzzle' ? 'Узел' : n.noteData?.badge}
                              </div>
                              <div className="text-[11px] text-slate-300 truncate">
                                {n.kind === 'puzzle'
                                  ? n.puzzleData?.digitPosition
                                  : n.noteData?.digitPosition}
                              </div>
                            </div>
                            <span className="font-mono text-sm font-black text-emerald-400 shrink-0">
                              {room.escapeNoteDrafts[n.id] || '?'}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {connectedPlayers.length >= 2 && (
                    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                        <span>Голоса команды:</span>
                        <span className="font-mono tabular-nums">
                          {activeLockVoterIds.length} / {connectedPlayers.length}
                        </span>
                      </div>

                      {activeLockVoterIds.length === 0 ? (
                        <div className="text-[11px] text-slate-500">
                          Ждём варианты кода от участников…
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {activeLockVoterIds.map((pid) => {
                            const p = room.players.find((pl) => pl.id === pid);
                            if (!p) return null;
                            return (
                              <div
                                key={pid}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <span className="flex items-center gap-1.5 min-w-0">
                                  <AnimalAvatar animal={p.animal} size="xs" mood="idle" />
                                  <span className="truncate text-slate-200">{p.name}</span>
                                </span>
                                <span className="font-mono font-bold text-amber-300">
                                  {activeLockVotesMap[pid]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {isHost && activeLockVoterIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onForceLock(activeObj.id)}
                          className="w-full mt-1 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 text-[11px] font-bold cursor-pointer"
                        >
                          Применить лидирующий код сейчас
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
