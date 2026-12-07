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

export const HostControlsBar: React.FC<Props> = ({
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
    <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
      {/* Room Code & Invite */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Код комнаты:</span>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 font-mono text-sm font-bold tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Скопировать код"
          >
            <span>{room.code}</span>
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={copyInviteLink}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ссылка скопирована</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Пригласить</span>
            </>
          )}
        </button>
      </div>

      {/* Host Controls */}
      {isHost && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
            <Shield className="w-3.5 h-3.5 text-violet-600" />
            Хост:
          </span>

          {room.status === 'playing' && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Пауза</span>
            </button>
          )}

          {room.status === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Продолжить</span>
            </button>
          )}

          {(room.status === 'playing' || room.status === 'round_reveal') &&
            room.settings.mode !== 'speed_quiz' && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Далее</span>
              </button>
            )}

          {(room.status === 'playing' ||
            room.status === 'paused' ||
            room.status === 'round_reveal' ||
            room.status === 'draw_choosing') && (
            <button
              type="button"
              onClick={onEnd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Завершить</span>
            </button>
          )}

          {room.status !== 'lobby' && (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>В лобби</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
