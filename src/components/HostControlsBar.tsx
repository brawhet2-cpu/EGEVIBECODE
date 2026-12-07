import React, { useState } from 'react';
import {
  Copy,
  Check,
  Pause,
  Play,
  SkipForward,
  Square,
  RotateCcw,
  Share2,
  Shield,
} from 'lucide-react';
import { RoomPublicState } from '../shared/types';

interface Props {
  room: RoomPublicState;
  isHost: boolean;
  onPause: () => void;
  onResume: () => void;
  onNext: () => void;
  onEnd: () => void;
  onRestart: () => void;
}

export const HostControlsBar: React.FC<Props> = React.memo(({
  room,
  isHost,
  onPause,
  onResume,
  onNext,
  onEnd,
  onRestart,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore
    }
  };

  const copyInviteLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', room.code);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
      {/* Room Code & Invite */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Код комнаты:</span>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-white font-mono text-sm font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Скопировать код"
          >
            <span>{room.code}</span>
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={copyInviteLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ссылка скопирована</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Пригласить</span>
            </>
          )}
        </button>
      </div>

      {/* Host Controls */}
      {isHost && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 mr-1">
            <Shield className="w-3.5 h-3.5 text-violet-400" />
            Хост:
          </span>

          {room.status === 'playing' && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Пауза</span>
            </button>
          )}

          {room.status === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-[0_2px_0_0_#047857] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Продолжить</span>
            </button>
          )}

          {(room.status === 'countdown' ||
            ((room.status === 'playing' || room.status === 'round_reveal') &&
              room.settings.mode !== 'speed_quiz')) && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-[0_2px_0_0_#1D4ED8] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{room.status === 'countdown' ? 'Старт сразу' : 'Далее'}</span>
            </button>
          )}

          {(room.status === 'countdown' ||
            room.status === 'playing' ||
            room.status === 'paused' ||
            room.status === 'round_reveal' ||
            room.status === 'draw_choosing') && (
            <button
              type="button"
              onClick={onEnd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900/80 text-red-200 border border-red-700/70 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Завершить</span>
            </button>
          )}

          {room.status !== 'lobby' && (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>В лобби</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
});
