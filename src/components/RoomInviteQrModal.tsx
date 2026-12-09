import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, Link2, QrCode } from 'lucide-react';

export function buildRoomInviteUrl(roomCode: string): string {
  if (typeof window === 'undefined') return `?room=${roomCode}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', roomCode);
  return url.toString();
}

interface ModalProps {
  roomCode: string;
  modeTitle: string;
  onClose: () => void;
}

export const RoomInviteQrModal: React.FC<ModalProps> = ({ roomCode, modeTitle, onClose }) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const inviteUrl = buildRoomInviteUrl(roomCode);

  const copyText = async (text: string, which: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'code') {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 1800);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      }
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <QrCode className="w-5 h-5 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-white truncate">
                Приглашение в комнату
              </h2>
              <p className="text-xs text-slate-400 truncate">{modeTitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center gap-5">
          {/* High-contrast white QR frame for instant phone scanning */}
          <div className="p-4 rounded-2xl bg-white shadow-lg border-4 border-slate-200">
            <QRCodeSVG
              value={inviteUrl}
              size={224}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#0F172A"
              includeMargin={false}
            />
          </div>

          <p className="text-xs sm:text-sm text-slate-300 text-center leading-relaxed max-w-xs">
            Наведите камеру телефона на QR-код — код комнаты подставится автоматически.
          </p>

          {/* Large Room Code & Action Buttons */}
          <div className="w-full space-y-2.5">
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Код комнаты
                </div>
                <div className="font-mono text-2xl font-black tracking-[0.22em] text-white">
                  {roomCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText(roomCode, 'code')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 transition-colors cursor-pointer shrink-0"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                    <span>Код</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => copyText(inviteUrl, 'link')}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Ссылка скопирована!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Скопировать ссылку-приглашение</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
