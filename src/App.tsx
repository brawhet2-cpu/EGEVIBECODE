import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, LogOut } from 'lucide-react';
import { RoomSettings } from './shared/types';
import { useRoomSocket } from './hooks/useRoomSocket';
import { HomeView } from './components/HomeView';
import { CreateRoomModal } from './components/CreateRoomModal';
import { JoinRoomModal } from './components/JoinRoomModal';
import { HostControlsBar } from './components/HostControlsBar';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { CharacterRosterPanel } from './components/CharacterRosterPanel';
import { LobbyView } from './components/LobbyView';
import { ResultsView } from './components/ResultsView';
import { SpeedQuizView } from './components/modes/SpeedQuizView';
import { SyncBlitzView } from './components/modes/SyncBlitzView';
import { OpenDuelView } from './components/modes/OpenDuelView';
import { DrawGuessView } from './components/modes/DrawGuessView';
import { WordGuessView } from './components/modes/WordGuessView';
import { SurvivalView } from './components/modes/SurvivalView';
import { TrueFalseView } from './components/modes/TrueFalseView';
import { soundEngine } from './utils/sound';
import { GAME_MODES_META } from './utils/theme';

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

  // Close modals automatically once room is joined
  useEffect(() => {
    if (room) {
      setCreatePreset(null);
      setJoinModalOpen(false);
    }
  }, [room]);

  const toggleMute = () => {
    soundEngine.muted = !muted;
    setMuted(!muted);
  };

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

        <AnimatePresence>
          {createPreset !== null && (
            <CreateRoomModal
              initialSettings={createPreset.settings}
              skipModePicker={createPreset.skipModePicker}
              onClose={() => setCreatePreset(null)}
              onCreate={createRoom}
              connecting={connecting}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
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
        </AnimatePresence>
      </>
    );
  }

  const me = room.players.find((p) => p.id === playerId);
  const isHost = room.hostId === playerId;
  const modeMeta = GAME_MODES_META[room.settings.mode];

  return (
    <div className="min-h-screen bg-math-grid flex flex-col">
      {/* Room Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-base font-extrabold text-slate-900 whitespace-nowrap shrink-0">
              МатАрена ЕГЭ
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="text-xs font-semibold text-slate-600 truncate">
              {modeMeta.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!connected && (
              <span className="text-xs text-orange-600 font-medium mr-2">
                Переподключение…
              </span>
            )}
            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
              title={muted ? 'Включить звук' : 'Выключить звук'}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={leaveRoom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <HostControlsBar
          room={room}
          isHost={isHost}
          onPause={() => send('game:pause')}
          onResume={() => send('game:resume')}
          onNext={() => send('game:next')}
          onEnd={() => send('game:end')}
          onRestart={() => send('game:restart')}
        />

        {room.status === 'lobby' && (
          <LobbyView
            room={room}
            playerId={playerId}
            isHost={isHost}
            onUpdateSettings={(settings) => send('room:update_settings', { settings })}
            onSetAnimal={(animal) => send('player:set_animal', { animal })}
            onStartGame={() => send('game:start')}
            onKickPlayer={(targetId) => send('player:kick', { targetId })}
            onSendChat={(text) => send('chat:send', { text })}
          />
        )}

        {room.status === 'finished' && (
          <ResultsView
            room={room}
            playerId={playerId}
            isHost={isHost}
            onRestartToLobby={() => send('game:restart')}
            onPlayAgain={() => send('game:start')}
          />
        )}

        {(room.status === 'playing' ||
          room.status === 'paused' ||
          room.status === 'round_reveal' ||
          room.status === 'draw_choosing') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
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
            </div>

            <div className="lg:col-span-4">
              {room.settings.hideLiveLeaderboard ? (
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
          </div>
        )}
      </main>
    </div>
  );
}
