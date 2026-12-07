import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimalId } from '../shared/animals';
import {
  DrawStroke,
  RoomPublicState,
  RoomSettings,
  AccentColor,
} from '../shared/types';

export interface SpeedFeedback {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
}

export interface RoomSocketHook {
  connected: boolean;
  connecting: boolean;
  room: RoomPublicState | null;
  playerId: string | null;
  error: string | null;
  lastFeedback: SpeedFeedback | null;
  wordAlert: string | null;
  clearError: () => void;
  clearFeedback: () => void;
  createRoom: (
    playerName: string,
    playerColor: AccentColor,
    playerAnimal: AnimalId,
    settings: RoomSettings
  ) => void;
  joinRoom: (
    code: string,
    playerName: string,
    playerColor: AccentColor,
    playerAnimal: AnimalId
  ) => void;
  leaveRoom: () => void;
  send: (event: string, data?: Record<string, unknown>) => void;
  onDrawStream: (
    handler: (type: 'start' | 'append', payload: DrawStroke | { id: string; point: { x: number; y: number } }) => void
  ) => () => void;
}

export function useRoomSocket(): RoomSocketHook {
  const wsRef = useRef<WebSocket | null>(null);
  const tokenRef = useRef<string | null>(null);
  const codeRef = useRef<string | null>(null);
  const nameRef = useRef<string>('Участник');
  const colorRef = useRef<AccentColor>('blue');
  const animalRef = useRef<AnimalId>('fox');
  const drawListenersRef = useRef<
    Set<(type: 'start' | 'append', payload: DrawStroke | { id: string; point: { x: number; y: number } }) => void>
  >(new Set());

  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<SpeedFeedback | null>(null);
  const [wordAlert, setWordAlert] = useState<string | null>(null);

  const connectSocket = useCallback((onOpenAction?: () => void) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      onOpenAction?.();
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setConnecting(true);
    setError(null);
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setConnecting(false);
      onOpenAction?.();
    };

    ws.onmessage = (evt) => {
      let msg: { event?: string; data?: Record<string, unknown> };
      try {
        msg = JSON.parse(evt.data);
      } catch {
        return;
      }

      if (msg.event === 'session:joined' && msg.data) {
        const d = msg.data as { code: string; playerId: string; playerToken: string };
        codeRef.current = d.code;
        tokenRef.current = d.playerToken;
        setPlayerId(d.playerId);
        // Update URL query cleanly without page reload
        const url = new URL(window.location.href);
        url.searchParams.set('room', d.code);
        window.history.replaceState({}, '', url.toString());
      } else if (msg.event === 'room:state' && msg.data) {
        setRoom(msg.data as unknown as RoomPublicState);
      } else if (msg.event === 'room:error' && msg.data) {
        setError(String((msg.data as { message?: string }).message || 'Ошибка подключения к комнате'));
      } else if (msg.event === 'room:kicked' && msg.data) {
        setError(String((msg.data as { message?: string }).message || 'Вы были исключены из комнаты'));
        setRoom(null);
        setPlayerId(null);
        codeRef.current = null;
        tokenRef.current = null;
      } else if (msg.event === 'quiz:speed_feedback' && msg.data) {
        setLastFeedback(msg.data as unknown as SpeedFeedback);
      } else if (msg.event === 'word:feedback' && msg.data) {
        setWordAlert(String((msg.data as { message?: string }).message || ''));
        setTimeout(() => setWordAlert(null), 2600);
      } else if (msg.event === 'draw:stroke_start' && msg.data) {
        drawListenersRef.current.forEach((fn) => fn('start', msg.data as unknown as DrawStroke));
      } else if (msg.event === 'draw:stroke_append' && msg.data) {
        drawListenersRef.current.forEach((fn) =>
          fn('append', msg.data as unknown as { id: string; point: { x: number; y: number } })
        );
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setConnecting(false);
      // Auto-reconnect if we were inside a room
      if (codeRef.current && tokenRef.current) {
        setTimeout(() => {
          if (codeRef.current && tokenRef.current) {
            connectSocket(() => {
              wsRef.current?.send(
                JSON.stringify({
                  event: 'room:join',
                  data: {
                    code: codeRef.current,
                    playerName: nameRef.current,
                    playerColor: colorRef.current,
                    playerAnimal: animalRef.current,
                    playerToken: tokenRef.current,
                  },
                })
              );
            });
          }
        }, 1800);
      }
    };

    ws.onerror = () => {
      setConnecting(false);
    };
  }, []);

  useEffect(() => {
    return () => {
      codeRef.current = null;
      tokenRef.current = null;
      wsRef.current?.close();
    };
  }, []);

  const send = useCallback((event: string, data: Record<string, unknown> = {}) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ event, data }));
    }
  }, []);

  const createRoom = useCallback(
    (
      playerName: string,
      playerColor: AccentColor,
      playerAnimal: AnimalId,
      settings: RoomSettings
    ) => {
      nameRef.current = playerName;
      colorRef.current = playerColor;
      animalRef.current = playerAnimal;
      setLastFeedback(null);
      connectSocket(() => {
        wsRef.current?.send(
          JSON.stringify({
            event: 'room:create',
            data: { playerName, playerColor, playerAnimal, settings },
          })
        );
      });
    },
    [connectSocket]
  );

  const joinRoom = useCallback(
    (
      code: string,
      playerName: string,
      playerColor: AccentColor,
      playerAnimal: AnimalId
    ) => {
      nameRef.current = playerName;
      colorRef.current = playerColor;
      animalRef.current = playerAnimal;
      setLastFeedback(null);
      connectSocket(() => {
        wsRef.current?.send(
          JSON.stringify({
            event: 'room:join',
            data: {
              code: code.trim().toUpperCase(),
              playerName,
              playerColor,
              playerAnimal,
            },
          })
        );
      });
    },
    [connectSocket]
  );

  const leaveRoom = useCallback(() => {
    codeRef.current = null;
    tokenRef.current = null;
    wsRef.current?.close();
    wsRef.current = null;
    setRoom(null);
    setPlayerId(null);
    setConnected(false);
    setLastFeedback(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const onDrawStream = useCallback(
    (
      handler: (
        type: 'start' | 'append',
        payload: DrawStroke | { id: string; point: { x: number; y: number } }
      ) => void
    ) => {
      drawListenersRef.current.add(handler);
      return () => {
        drawListenersRef.current.delete(handler);
      };
    },
    []
  );

  return {
    connected,
    connecting,
    room,
    playerId,
    error,
    lastFeedback,
    wordAlert,
    clearError: () => setError(null),
    clearFeedback: () => setLastFeedback(null),
    createRoom,
    joinRoom,
    leaveRoom,
    send,
    onDrawStream,
  };
}
