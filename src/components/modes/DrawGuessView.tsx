import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Pencil,
  Eraser,
  Undo2,
  Trash2,
  Send,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { DrawStroke, PlayerPublicState, RoomPublicState } from '../../shared/types';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  onStartStroke: (stroke: DrawStroke) => void;
  onAppendStroke: (id: string, point: { x: number; y: number }) => void;
  onUndo: () => void;
  onClear: () => void;
  onGuess: (text: string) => void;
  onDrawStream: (
    handler: (
      type: 'start' | 'append',
      payload: DrawStroke | { id: string; point: { x: number; y: number } }
    ) => void
  ) => () => void;
}

const FULL_COLORS = ['#0F172A', '#2563EB', '#059669', '#DC2626', '#7C3AED', '#EA580C'];
const LIMITED_COLORS = ['#0F172A', '#2563EB', '#DC2626'];

export const DrawGuessView: React.FC<Props> = ({
  room,
  me,
  onStartStroke,
  onAppendStroke,
  onUndo,
  onClear,
  onGuess,
  onDrawStream,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const localStrokesRef = useRef<DrawStroke[]>([]);
  const activeStrokeIdRef = useRef<string | null>(null);
  const isDrawingRef = useRef(false);

  const [brushColor, setBrushColor] = useState('#0F172A');
  const [brushWidth, setBrushWidth] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [guessInput, setGuessInput] = useState('');

  const isDrawer = me?.id === room.drawerId;
  const hasGuessed = me ? room.guessedPlayerIds.includes(me.id) : false;
  const isReveal = room.status === 'round_reveal';
  const palette = room.settings.drawLimitedPalette ? LIMITED_COLORS : FULL_COLORS;
  const drawerName = room.players.find((p) => p.id === room.drawerId)?.name ?? 'Участник';

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle blueprint grid on canvas
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 40; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    for (const stroke of localStrokesRef.current) {
      if (stroke.points.length === 0) continue;
      ctx.beginPath();
      ctx.strokeStyle = stroke.isEraser ? '#FFFFFF' : stroke.color;
      ctx.lineWidth = stroke.isEraser ? stroke.width * 2.5 : stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const first = stroke.points[0];
      ctx.moveTo(first.x * canvas.width, first.y * canvas.height);
      if (stroke.points.length === 1) {
        ctx.lineTo(first.x * canvas.width + 0.1, first.y * canvas.height + 0.1);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x * canvas.width, stroke.points[i].y * canvas.height);
        }
      }
      ctx.stroke();
    }
  }, []);

  // Sync authoritative server strokes
  useEffect(() => {
    localStrokesRef.current = room.strokes.map((s) => ({
      ...s,
      points: [...s.points],
    }));
    redrawCanvas();
  }, [room.strokes, redrawCanvas]);

  // Listen to real-time incremental stroke stream
  useEffect(() => {
    const unsub = onDrawStream((type, payload) => {
      if (type === 'start') {
        const stroke = payload as DrawStroke;
        if (!localStrokesRef.current.some((s) => s.id === stroke.id)) {
          localStrokesRef.current.push({ ...stroke, points: [...stroke.points] });
          redrawCanvas();
        }
      } else if (type === 'append') {
        const { id, point } = payload as { id: string; point: { x: number; y: number } };
        const target = localStrokesRef.current.find((s) => s.id === id);
        if (target) {
          target.points.push(point);
          redrawCanvas();
        }
      }
    });
    return unsub;
  }, [onDrawStream, redrawCanvas]);

  useEffect(() => {
    if (hasGuessed) {
      soundEngine.playCorrect();
    }
  }, [hasGuessed]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawer || room.status !== 'playing' || !me) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);
    const id = `str_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    activeStrokeIdRef.current = id;
    isDrawingRef.current = true;

    const stroke: DrawStroke = {
      id,
      playerId: me.id,
      color: brushColor,
      width: brushWidth,
      points: [pt],
      isEraser,
    };
    localStrokesRef.current.push(stroke);
    redrawCanvas();
    onStartStroke(stroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeIdRef.current || !isDrawer) return;
    const pt = getNormalizedPoint(e);
    const target = localStrokesRef.current.find((s) => s.id === activeStrokeIdRef.current);
    if (target) {
      target.points.push(pt);
      redrawCanvas();
      onAppendStroke(activeStrokeIdRef.current, pt);
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    activeStrokeIdRef.current = null;
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || isDrawer || hasGuessed || room.status !== 'playing') return;
    onGuess(guessInput);
    setGuessInput('');
  };

  return (
    <div className="space-y-4">
      <RoundTimerBar
        roundEndsAt={room.roundEndsAt}
        durationSec={room.settings.timePerRoundSec}
        status={room.status}
        pauseRemainingMs={room.pauseRemainingMs}
        label={isReveal ? 'Слово раунда' : 'Время на эскиз'}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Canvas Area */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          {/* Prompt Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="text-xs text-slate-600 flex items-center gap-2">
              <Pencil className="w-4 h-4 text-emerald-600" />
              <span>
                Рисует <strong className="text-slate-900">{drawerName}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{room.drawCategoryLabel}</span>
            </div>

            <div className="font-mono text-sm font-bold tracking-widest text-slate-900">
              {isDrawer || isReveal || hasGuessed ? (
                <span className="text-emerald-700">
                  {(room.drawSecretWord ?? room.reveal?.correctAnswer ?? '').toUpperCase()}
                </span>
              ) : (
                <span>{room.drawMaskedWord}</span>
              )}
            </div>
          </div>

          {isDrawer && room.drawHintText && (
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>
                Подсказка для вас: <strong>{room.drawHintText}</strong> (не пишите буквы и цифры на холсте)
              </span>
            </div>
          )}

          {/* Drawing Canvas */}
          <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-white touch-none">
            <canvas
              ref={canvasRef}
              width={800}
              height={460}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`w-full h-auto block ${
                isDrawer && room.status === 'playing' ? 'cursor-crosshair' : 'cursor-default'
              }`}
            />
          </div>

          {/* Drawer Toolbar */}
          {isDrawer && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {palette.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setBrushColor(c);
                      setIsEraser(false);
                    }}
                    className={`w-7 h-7 rounded-lg border border-slate-200 transition-transform cursor-pointer ${
                      !isEraser && brushColor === c
                        ? 'ring-2 ring-offset-1 ring-slate-900 scale-110'
                        : ''
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Цвет ${c}`}
                  />
                ))}

                <div className="h-5 w-px bg-slate-200 mx-1" />

                {[3, 6, 12].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setBrushWidth(w)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                      brushWidth === w
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {w}px
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEraser((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    isEraser
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Ластик</span>
                </button>
                <button
                  type="button"
                  onClick={onUndo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Отмена</span>
                </button>
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Очистить</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Guess Feed & Input */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col h-[500px]">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">Варианты и угадывания</span>
            <span className="text-xs text-slate-500 tabular-nums">
              Раунд {room.currentRound + 1} / {room.totalRounds}
            </span>
          </div>

          <div className="flex-1 p-3 space-y-2 overflow-y-auto text-xs">
            {room.messages.map((m) => (
              <div
                key={m.id}
                className={`px-2.5 py-1.5 rounded-lg ${
                  m.isCorrect
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold'
                    : m.isSystem
                      ? 'text-slate-500 italic'
                      : 'bg-slate-50 text-slate-800'
                }`}
              >
                {!m.isSystem && (
                  <span className="font-bold mr-1.5">{m.playerName}:</span>
                )}
                <span>{m.text}</span>
              </div>
            ))}
          </div>

          {isReveal && room.reveal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mx-3 mb-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-semibold"
            >
              Загаданное слово: {room.reveal.correctAnswer}
            </motion.div>
          )}

          {!isDrawer && (
            <form onSubmit={handleGuessSubmit} className="p-3 border-t border-slate-200 flex gap-2">
              {hasGuessed ? (
                <div className="w-full py-2 px-3 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Вы уже угадали!</span>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    disabled={room.status !== 'playing'}
                    value={guessInput}
                    onChange={(e) => setGuessInput(e.target.value)}
                    placeholder="Введите термин..."
                    maxLength={60}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="submit"
                    disabled={room.status !== 'playing' || !guessInput.trim()}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
