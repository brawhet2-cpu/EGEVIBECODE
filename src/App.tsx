import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX, LogOut, QrCode } from 'lucide-react';
import { RoomSettings, isCoopMode, isQuestMode } from './shared/types';
import { useRoomSocket } from './hooks/useRoomSocket';
import { HomeView } from './components/HomeView';
import { CreateRoomModal } from './components/CreateRoomModal';
import { JoinRoomModal } from './components/JoinRoomModal';
import { HostControlsBar } from './components/HostControlsBar';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { CharacterRosterPanel } from './components/CharacterRosterPanel';
import { LobbyView } from './components/LobbyView';
import { RoomInviteQrModal } from './components/RoomInviteQrModal';
import { CountdownView } from './components/CountdownView';
import { ResultsView } from './components/ResultsView';
import { SpeedQuizView } from './components/modes/SpeedQuizView';
import { SyncBlitzView } from './components/modes/SyncBlitzView';
import { OpenDuelView } from './components/modes/OpenDuelView';
import { DrawGuessView } from './components/modes/DrawGuessView';
import { WordGuessView } from './components/modes/WordGuessView';
import { SurvivalView } from './components/modes/SurvivalView';
import { TrueFalseView } from './components/modes/TrueFalseView';
import { EscapeRoomView } from './components/modes/EscapeRoomView';
import { BombDefusalView } from './components/modes/BombDefusalView';
import { soundEngine } from './utils/sound';
import { ACCENT_TOKENS, GAME_MODES_META } from './utils/theme';

export default function App() {
  const {
    connected,
    connecting,
    room,
    playerId,
    error,
    lastFeedback,
    wordAlert,
    clearError,
    createRoom,
    joinRoom,
    leaveRoom,
    send,
    onDrawStream,
  } = useRoomSocket();

  const [createPreset, setCreatePreset] = useState<{
    settings: Partial<RoomSettings>;
    skipModePicker: boolean;
  } | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [inviteQrOpen, setInviteQrOpen] = useState(false);
  const [urlRoomCode, setUrlRoomCode] = useState('');
  const [muted, setMuted] = useState(false);

  // Check ?room=CODE in URL on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');
    if (code && code.trim().length >= 4) {
      setUrlRoomCode(code.trim().toUpperCase());
      setJoinModalOpen(true);
    }
  }, []);

  // Close modals automatically once room is joined or left
  useEffect(() => {
    if (room) {
      setCreatePreset(null);
      setJoinModalOpen(false);
    } else {
      setInviteQrOpen(false);
    }
  }, [room]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.muted = next;
      return next;
    });
  }, []);

  const handlePause = useCallback(() => send('game:pause'), [send]);
  const handleResume = useCallback(() => send('game:resume'), [send]);
  const handleNext = useCallback(() => send('game:next'), [send]);
  const handleEnd = useCallback(() => send('game:end'), [send]);
  const handleRestart = useCallback(() => send('game:restart'), [send]);
  const handleStartGame = useCallback(() => send('game:start'), [send]);

  if (!room) {
    return (
      <>
        <HomeView
          onOpenCreate={(preset, skipModePicker = false) => {
            clearError();
            setCreatePreset({ settings: preset ?? {}, skipModePicker });
          }}
          onOpenJoin={() => {
            clearError();
            setJoinModalOpen(true);
          }}
        />

        {createPreset !== null && (
          <CreateRoomModal
            initialSettings={createPreset.settings}
            skipModePicker={createPreset.skipModePicker}
            onClose={() => setCreatePreset(null)}
            onCreate={createRoom}
            connecting={connecting}
          />
        )}

        {joinModalOpen && (
          <JoinRoomModal
            initialCode={urlRoomCode}
            onClose={() => {
              setJoinModalOpen(false);
              clearError();
            }}
            onJoin={joinRoom}
            connecting={connecting}
            serverError={error}
          />
        )}
      </>
    );
  }

  const me = room.players.find((p) => p.id === playerId);
  const isHost = room.hostId === playerId;
  const modeMeta = GAME_MODES_META[room.settings.mode];
  const modeToken = ACCENT_TOKENS[modeMeta.accent];

  return (
    <div className="min-h-screen bg-math-grid flex flex-col">
      {/* Room Top Bar */}
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${modeToken.bg}`} />
            <span className="font-display text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              МатАрена ЕГЭ
            </span>
            <span className="text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-xs font-semibold text-slate-300 truncate">
              {modeMeta.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!connected && (
              <span className="text-xs text-amber-400 font-medium mr-2">
                Переподключение…
              </span>
            )}
            <button
              type="button"
              onClick={() => setInviteQrOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-700/70 bg-blue-950/60 hover:bg-blue-900/70 text-blue-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Показать QR-код приглашения"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">QR-код</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              title={muted ? 'Включить звук' : 'Выключить звук'}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={leaveRoom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-red-950/60 hover:border-red-700 hover:text-red-200 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-3 sm:px-6 py-5 space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-800 flex items-center justify-between gap-3 shadow-xs">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-xs font-bold text-red-700 hover:underline cursor-pointer shrink-0"
            >
              Скрыть
            </button>
          </div>
        )}

        <HostControlsBar
          room={room}
          isHost={isHost}
          onPause={handlePause}
          onResume={handleResume}
          onNext={handleNext}
          onEnd={handleEnd}
          onRestart={handleRestart}
        />

        {room.status === 'lobby' && (
          <LobbyView
            room={room}
            playerId={playerId}
            isHost={isHost}
            onUpdateSettings={(settings) => send('room:update_settings', { settings })}
            onSetAnimal={(animal) => send('player:set_animal', { animal })}
            onStartGame={handleStartGame}
            onKickPlayer={(targetId) => send('player:kick', { targetId })}
            onSendChat={(text) => send('chat:send', { text })}
            onOpenInviteQr={() => setInviteQrOpen(true)}
          />
        )}

        {room.status === 'countdown' && (
          <CountdownView
            room={room}
            isHost={isHost}
            onSkipCountdown={handleNext}
          />
        )}

        {room.status === 'finished' && (
          <ResultsView
            room={room}
            playerId={playerId}
            isHost={isHost}
            onRestartToLobby={handleRestart}
            onPlayAgain={handleStartGame}
          />
        )}

        {(room.status === 'playing' ||
          room.status === 'paused' ||
          room.status === 'round_reveal' ||
          room.status === 'draw_choosing') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div
              className={
                room.settings.mode === 'bomb_defusal' ? 'lg:col-span-12' : 'lg:col-span-8'
              }
            >
              {room.settings.mode === 'speed_quiz' && (
                <SpeedQuizView
                  room={room}
                  me={me}
                  feedback={lastFeedback}
                  onAnswer={(questionId, answer) =>
                    send('quiz:speed_answer', { questionId, answer })
                  }
                />
              )}

              {room.settings.mode === 'sync_blitz' && (
                <SyncBlitzView
                  room={room}
                  me={me}
                  onSelectChoice={(choice) => send('quiz:sync_answer', { choice })}
                />
              )}

              {room.settings.mode === 'open_duel' && (
                <OpenDuelView
                  room={room}
                  me={me}
                  onSubmitAnswer={(text) => send('quiz:open_answer', { text })}
                />
              )}

              {room.settings.mode === 'survival_knockout' && (
                <SurvivalView
                  room={room}
                  me={me}
                  onSelectChoice={(choice) => send('quiz:sync_answer', { choice })}
                />
              )}

              {room.settings.mode === 'true_false_blitz' && (
                <TrueFalseView
                  room={room}
                  me={me}
                  onSelect={(choice) => send('quiz:true_false_answer', { choice })}
                />
              )}

              {(room.settings.mode === 'draw_guess' ||
                room.settings.mode === 'draw_custom') && (
                <DrawGuessView
                  room={room}
                  me={me}
                  wordAlert={wordAlert}
                  onChooseWord={(promptId) => send('draw:choose_word', { promptId })}
                  onSetCustomWord={(word) => send('draw:set_custom_word', { word })}
                  onStartStroke={(stroke) => send('draw:stroke_start', { ...stroke })}
                  onAppendStroke={(id, point) => send('draw:stroke_append', { id, point })}
                  onUndo={() => send('draw:undo')}
                  onClear={() => send('draw:clear')}
                  onGuess={(text) => send('draw:guess', { text })}
                  onDrawStream={onDrawStream}
                />
              )}

              {room.settings.mode === 'word_guess' && (
                <WordGuessView
                  room={room}
                  me={me}
                  wordAlert={wordAlert}
                  onGuessLetter={(letter) => send('word:guess_letter', { letter })}
                  onGuessFull={(text) => send('word:guess_full', { text })}
                />
              )}

              {isQuestMode(room.settings.mode) && (
                <EscapeRoomView
                  room={room}
                  me={me}
                  isHost={isHost}
                  onInteract={(objectId, useItemId) =>
                    send('escape:interact', { objectId, useItemId })
                  }
                  onFocusObject={(objectId) =>
                    send('escape:focus', { objectId })
                  }
                  onSetDraft={(noteId, digit) =>
                    send('escape:set_draft', { noteId, digit })
                  }
                  onVoteLock={(lockObjectId, code) =>
                    send('escape:lock_vote', { lockObjectId, code })
                  }
                  onForceLock={(lockObjectId) =>
                    send('escape:lock_force', { lockObjectId })
                  }
                  onAnswerAlarm={(choice) =>
                    send('escape:alarm_answer', { choice })
                  }
                />
              )}

              {room.settings.mode === 'bomb_defusal' && (
                <BombDefusalView
                  room={room}
                  me={me}
                  onSelectModule={(index) => send('bomb:select_module', { index })}
                  onAction={(moduleId, actionId) =>
                    send('bomb:action', { moduleId, actionId })
                  }
                  onSubmitMathNote={(moduleId, answer) =>
                    send('bomb:submit_math_note', { moduleId, answer })
                  }
                  onSendChat={(text) => send('chat:send', { text })}
                />
              )}
            </div>

            {room.settings.mode !== 'bomb_defusal' && (
              <div className="lg:col-span-4">
                {room.settings.hideLiveLeaderboard || isCoopMode(room.settings.mode) ? (
                  <CharacterRosterPanel
                    players={room.players}
                    currentPlayerId={playerId}
                    mode={room.settings.mode}
                    drawerId={room.drawerId}
                    guessedPlayerIds={room.guessedPlayerIds}
                  />
                ) : (
                  <LeaderboardPanel
                    players={room.players}
                    currentPlayerId={playerId}
                    mode={room.settings.mode}
                    drawerId={room.drawerId}
                    totalRounds={room.totalRounds}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {inviteQrOpen && (
        <RoomInviteQrModal
          roomCode={room.code}
          modeTitle={modeMeta.title}
          onClose={() => setInviteQrOpen(false)}
        />
      )}
    </div>
  );
}
