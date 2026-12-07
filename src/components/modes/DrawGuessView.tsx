import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pencil,
  Eraser,
  Undo2,
  Trash2,
  Send,
  CheckCircle2,
  Eye,
  AlertTriangle,
  Sparkles,
  PenTool,
  Hourglass,
} from 'lucide-react';
import { DrawStroke, PlayerPublicState, RoomPublicState } from '../../shared/types';
import { RoundTimerBar } from '../RoundTimerBar';
import { soundEngine } from '../../utils/sound';

interface Props {
  room: RoomPublicState;
  me: PlayerPublicState | undefined;
  wordAlert?: string | null;
  onChooseWord: (promptId: string) => void;
  onSetCustomWord: (word: string) => void;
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
  wordAlert,
  onChooseWord,
  onSetCustomWord,
  onStartStroke,
  onAppendStroke,
  onUndo,
  onClear,
  onGuess,
  onDrawStream,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRectRef = useRef<DOMRect | null>(null);
  const localStrokesRef = useRef<DrawStroke[]>([]);
  const activeStrokeIdRef = useRef<string | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const lastSentPointRef = useRef<{ x: number; y: number } | null>(null);

  const [brushColor, setBrushColor] = useState('#0F172A');
  const [brushWidth, setBrushWidth] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [guessInput, setGuessInput] = useState('');
  const [customWordInput, setCustomWordInput] = useState('');

  const isCustomMode = room.settings.mode === 'draw_custom';
  const isChoosing = room.status === 'draw_choosing';
  const isDrawer = me?.id === room.drawerId;
  const hasGuessed = me ? room.guessedPlayerIds.includes(me.id) : false;
  const isReveal = room.status === 'round_reveal';
  const palette = room.settings.drawLimitedPalette ? LIMITED_COLORS : FULL_COLORS;
  const drawerName = room.players.find((p) => p.id === room.drawerId)?.name ?? 'Участник';

  useEffect(() => {
    setCustomWordInput('');
    setGuessInput('');
    isDrawingRef.current = false;
    activeStrokeIdRef.current = null;
    activePointerIdRef.current = null;
    lastSentPointRef.current = null;
  }, [room.currentRound, room.status]);

  const drawLatestSegment = useCallback((stroke: DrawStroke) => {
    const canvas = canvasRef.current;
    if (!canvas || stroke.points.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const pts = stroke.points;
    const n = pts.length;

    ctx.save();
    ctx.globalCompositeOperation = stroke.isEraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = stroke.isEraser ? '#000000' : stroke.color;
    ctx.lineWidth = stroke.isEraser ? stroke.width * 2.5 : stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    if (n === 1) {
      const fx = pts[0].x * w;
      const fy = pts[0].y * h;
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 0.1, fy + 0.1);
    } else if (n === 2) {
      const p0 = pts[0];
      const p1 = pts[1];
      ctx.moveTo(p0.x * w, p0.y * h);
      ctx.lineTo(((p0.x + p1.x) * 0.5) * w, ((p0.y + p1.y) * 0.5) * h);
    } else {
      const p0 = pts[n - 3];
      const p1 = pts[n - 2];
      const p2 = pts[n - 1];
      const m1x = ((p0.x + p1.x) * 0.5) * w;
      const m1y = ((p0.y + p1.y) * 0.5) * h;
      const m2x = ((p1.x + p2.x) * 0.5) * w;
      const m2y = ((p1.y + p2.y) * 0.5) * h;
      ctx.moveTo(m1x, m1y);
      ctx.quadraticCurveTo(p1.x * w, p1.y * h, m2x, m2y);
    }

    ctx.stroke();
    ctx.restore();
  }, []);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    for (const stroke of localStrokesRef.current) {
      if (stroke.points.length === 0) continue;
      ctx.save();
      ctx.globalCompositeOperation = stroke.isEraser ? 'destination-out' : 'source-over';
      ctx.beginPath();
      ctx.strokeStyle = stroke.isEraser ? '#000000' : stroke.color;
      ctx.lineWidth = stroke.isEraser ? stroke.width * 2.5 : stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const first = stroke.points[0];
      const fx = first.x * w;
      const fy = first.y * h;
      ctx.moveTo(fx, fy);

      if (stroke.points.length === 1) {
        ctx.lineTo(fx + 0.1, fy + 0.1);
      } else if (stroke.points.length === 2) {
        const second = stroke.points[1];
        ctx.lineTo(second.x * w, second.y * h);
      } else {
        for (let i = 1; i < stroke.points.length - 1; i++) {
          const p1 = stroke.points[i];
          const p2 = stroke.points[i + 1];
          const xc = ((p1.x + p2.x) * 0.5) * w;
          const yc = ((p1.y + p2.y) * 0.5) * h;
          ctx.quadraticCurveTo(p1.x * w, p1.y * h, xc, yc);
        }
        const last = stroke.points[stroke.points.length - 1];
        ctx.lineTo(last.x * w, last.y * h);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, []);

  // Sync authoritative server strokes WITHOUT clobbering the drawer's active live stroke
  useEffect(() => {
    const activeId = activeStrokeIdRef.current;
    const localActive =
      isDrawingRef.current && activeId
        ? localStrokesRef.current.find((s) => s.id === activeId)
        : undefined;

    const synced = room.strokes.map((s) => {
      if (localActive && s.id === activeId && localActive.points.length >= s.points.length) {
        return { ...localActive, points: [...localActive.points] };
      }
      return { ...s, points: [...s.points] };
    });

    if (localActive && !synced.some((s) => s.id === localActive.id)) {
      synced.push({ ...localActive, points: [...localActive.points] });
    }

    localStrokesRef.current = synced;
    redrawCanvas();
  }, [room.strokes, redrawCanvas]);

  // Listen to real-time incremental stroke stream from other participants (O(1) draw per point)
  useEffect(() => {
    const unsub = onDrawStream((type, payload) => {
      if (type === 'start') {
        const stroke = payload as DrawStroke;
        if (stroke.playerId === me?.id || stroke.id === activeStrokeIdRef.current) return;
        if (!localStrokesRef.current.some((s) => s.id === stroke.id)) {
          const copy = { ...stroke, points: [...stroke.points] };
          localStrokesRef.current.push(copy);
          drawLatestSegment(copy);
        }
      } else if (type === 'append') {
        const { id, point } = payload as { id: string; point: { x: number; y: number } };
        if (id === activeStrokeIdRef.current) return;
        const target = localStrokesRef.current.find((s) => s.id === id);
        if (target && target.playerId !== me?.id) {
          target.points.push(point);
          drawLatestSegment(target);
        }
      }
    });
    return unsub;
  }, [onDrawStream, drawLatestSegment, me?.id]);

  useEffect(() => {
    if (hasGuessed) {
      soundEngine.playCorrect();
    }
  }, [hasGuessed]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvasRectRef.current ?? canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawer || room.status !== 'playing' || !me) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // Ignore secondary touches / multi-touch so strokes never jump between two fingers
    if (isDrawingRef.current && activePointerIdRef.current !== null) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unsupported
    }

    canvasRectRef.current = e.currentTarget.getBoundingClientRect();
    const pt = getNormalizedPoint(e);
    const id = `str_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    activePointerIdRef.current = e.pointerId;
    activeStrokeIdRef.current = id;
    isDrawingRef.current = true;
    lastSentPointRef.current = pt;

    const stroke: DrawStroke = {
      id,
      playerId: me.id,
      color: brushColor,
      width: brushWidth,
      points: [pt],
      isEraser,
    };
    localStrokesRef.current.push(stroke);
    drawLatestSegment(stroke);
    onStartStroke(stroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (
      !isDrawingRef.current ||
      !activeStrokeIdRef.current ||
      !isDrawer ||
      activePointerIdRef.current !== e.pointerId
    ) {
      return;
    }
    const pt = getNormalizedPoint(e);
    const prev = lastSentPointRef.current;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      if (dx * dx + dy * dy < 0.000018) return;
    }

    const target = localStrokesRef.current.find((s) => s.id === activeStrokeIdRef.current);
    if (target) {
      target.points.push(pt);
      lastSentPointRef.current = pt;
      drawLatestSegment(target);
      onAppendStroke(activeStrokeIdRef.current, pt);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
      return;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    const hadActive = isDrawingRef.current;
    isDrawingRef.current = false;
    activeStrokeIdRef.current = null;
    activePointerIdRef.current = null;
    lastSentPointRef.current = null;
    canvasRectRef.current = null;
    if (hadActive) {
      redrawCanvas();
    }
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || isDrawer || hasGuessed || room.status !== 'playing') return;
    onGuess(guessInput);
    setGuessInput('');
  };

  const handleCustomWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customWordInput.trim() || !isDrawer || !isChoosing) return;
    onSetCustomWord(customWordInput);
  };

  // Pre-round selection stage: drawer picks 1 of 3 words or writes custom word
  if (isChoosing) {
    return (
      <div className="space-y-4">
        <RoundTimerBar
          roundEndsAt={room.roundEndsAt}
          durationSec={isCustomMode ? 25 : 15}
          status={room.status}
          pauseRemainingMs={room.pauseRemainingMs}
          label={isCustomMode ? 'Время на ввод слова' : 'Выбор слова художником'}
        />

        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                {isCustomMode ? <PenTool className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {isDrawer
                    ? isCustomMode
                      ? 'Загадайте слово для рисунка'
                      : 'Выберите, что будете рисовать'
                    : `Художник ${drawerName} готовится к раунду`}
                </h2>
                <p className="text-xs text-slate-500">
                  Раунд {room.currentRound + 1} из {room.totalRounds}
                </p>
              </div>
            </div>
          </div>

          {isDrawer ? (
            isCustomMode ? (
              <form onSubmit={handleCustomWordSubmit} className="space-y-4 max-w-xl">
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-amber-950">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1 leading-relaxed">
                    <div className="font-bold">
                      Важное правило: пишите слово грамотно, без опечаток и понятно для всех!
                    </div>
                    <p className="text-amber-900">
                      Игроки будут вводить ответ вручную, а буквы загаданного слова будут
                      постепенно открываться сами по мере истечения таймера.
                    </p>
                  </div>
                </div>

                {wordAlert && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {wordAlert}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={32}
                    autoFocus
                    value={customWordInput}
                    onChange={(e) => setCustomWordInput(e.target.value)}
                    placeholder="Например: парабола, биссектриса, косинус..."
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                  <button
                    type="submit"
                    disabled={customWordInput.trim().length < 2}
                    className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Начать рисовать
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-600">
                  Нажмите на один из 3 вариантов, чтобы сразу открыть холст:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(room.drawChoices ?? []).map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onChooseWord(choice.id)}
                      className="text-left p-4 rounded-xl border-2 border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/40 transition-all active:scale-[0.98] cursor-pointer space-y-1.5"
                    >
                      <div className="text-[11px] font-semibold text-emerald-700">
                        {choice.categoryLabel}
                      </div>
                      <div className="text-base font-extrabold text-slate-900">{choice.word}</div>
                      <div className="text-xs text-slate-500 leading-snug">{choice.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="py-8 flex flex-col items-center justify-center text-center gap-2 text-slate-500">
              <Hourglass className="w-7 h-7 text-emerald-600" />
              <div className="text-sm font-semibold text-slate-800">
                {isCustomMode
                  ? `${drawerName} придумывает слово для эскиза…`
                  : `${drawerName} выбирает один из 3 терминов…`}
              </div>
              <div className="text-xs text-slate-500">
                Как только слово будет выбрано, откроется холст и начнётся раунд.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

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
        <div className="xl:col-span-8 surface-card rounded-2xl overflow-hidden">
          <div className={`h-1.5 w-full ${isCustomMode ? 'bg-violet-600' : 'bg-emerald-600'}`} />
          {/* Prompt Header */}
          <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300 flex items-center gap-2">
              <Pencil className="w-4 h-4 text-emerald-400" />
              <span>
                Рисует <strong className="text-white">{drawerName}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>{room.drawCategoryLabel}</span>
            </div>

            <div className="font-mono text-sm font-bold tracking-widest">
              {isDrawer || isReveal || hasGuessed ? (
                <span className="text-emerald-400">
                  {(room.drawSecretWord ?? room.reveal?.correctAnswer ?? '').toUpperCase()}
                </span>
              ) : (
                <span className="text-white">{room.drawMaskedWord}</span>
              )}
            </div>
          </div>

          <div className="p-4 space-y-3">

          {isDrawer && room.drawHintText && (
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>
                Подсказка для вас: <strong>{room.drawHintText}</strong> (не пишите буквы и цифры на
                холсте)
              </span>
            </div>
          )}

          {!isDrawer && isCustomMode && room.status === 'playing' && (
            <div className="text-[11px] text-violet-800 bg-violet-50 border border-violet-200 rounded-lg px-3 py-1.5">
              Буквы в маске сверху открываются автоматически по мере истечения времени.
            </div>
          )}

          {/* Drawing Canvas (CSS blueprint background + transparent O(1) ink canvas) */}
          <div
            className="relative rounded-xl border border-slate-200 overflow-hidden bg-white touch-none select-none"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'40\' height=\'40\'%3E%3Cpath d=\'M40 0H0v40\' fill=\'none\' stroke=\'rgba(148,163,184,0.16)\' stroke-width=\'1\'/%3E%3C/svg%3E")',
              backgroundSize: '40px 40px',
            }}
          >
            <canvas
              ref={canvasRef}
              width={800}
              height={460}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handlePointerUp}
              className={`w-full h-auto block touch-none ${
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
        </div>

        {/* Guess Feed & Input */}
        <div className="xl:col-span-4 surface-card rounded-2xl overflow-hidden flex flex-col h-[500px]">
          <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between">
            <span className="text-xs font-bold">Варианты и угадывания</span>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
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
            <div className="mx-3 mb-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-semibold animate-card-enter">
              Загаданное слово: {room.reveal.correctAnswer}
            </div>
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
                    placeholder={
                      isCustomMode
                        ? 'Введите загаданное слово...'
                        : 'Слово или формула (напр. y=ax^2+bx+c)...'
                    }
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
