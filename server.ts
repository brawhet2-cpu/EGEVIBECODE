import crypto from 'crypto';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';
import { createServer as createViteServer } from 'vite';
import {
  DRAW_PROMPTS,
  TRUE_FALSE_ITEMS,
  WORD_GUESS_ITEMS,
  formatMaskFromWord,
  isCorrectAnswer,
  isDrawAnswerCorrect,
  normalizeRussianWord,
  selectEgeQuestions,
  shuffleArray,
} from './src/shared/egeData';
import { ANIMAL_CHARACTERS, AnimalId } from './src/shared/animals';
import {
  ESCAPE_EVENTS_BY_QUEST,
  EscapeAlarmTemplate,
  getEscapeRooms,
} from './src/shared/escapeRoomData';
import {
  BombModuleTemplate,
  buildBombCodonTable,
  buildBombFullManual,
  generateBombCasing,
  selectBombModulesForRound,
} from './src/shared/bombData';
import {
  AccentColor,
  BombCasingInfo,
  BombCodonGroup,
  BombManualSection,
  BombMathNote,
  BombRole,
  BombStatePublic,
  ChatGuessMessage,
  DrawPromptItem,
  DrawStroke,
  EgeQuestion,
  EscapeActionFeedback,
  EscapeAlarmPublic,
  EscapeInventoryItem,
  EscapeRoomDefinition,
  EscapeRoomPublic,
  GameMode,
  PlayerPublicState,
  RoomPublicState,
  RoomSettings,
  RoomStatus,
  RoundRevealInfo,
  TrueFalseItem,
  WordGuessItem,
  isCoopMode,
  isQuestMode,
} from './src/shared/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_COLORS: AccentColor[] = ['blue', 'purple', 'orange', 'emerald', 'red', 'slate'];
const ALLOWED_MODES: GameMode[] = [
  'speed_quiz',
  'sync_blitz',
  'open_duel',
  'survival_knockout',
  'true_false_blitz',
  'draw_guess',
  'draw_custom',
  'word_guess',
  'bomb_defusal',
  'quest_station',
  'quest_cipher',
  'quest_bunker',
  'quest_observatory',
];

interface InternalPlayer extends PlayerPublicState {
  token: string;
  ws: WebSocket | null;
  syncChoice?: string | null;
  wordRevealedSet: Set<string>;
}

interface InternalRoom {
  code: string;
  status: RoomStatus;
  settings: RoomSettings;
  hostId: string;
  players: Map<string, InternalPlayer>;
  currentRound: number;
  totalRounds: number;
  roundStartedAt: number;
  roundEndsAt: number;
  pauseRemainingMs: number;
  // Content pools
  questions: EgeQuestion[];
  usedQuestionIds: Set<string>;
  trueFalseItems: TrueFalseItem[];
  drawPrompts: DrawPromptItem[];
  wordItems: WordGuessItem[];
  // Escape Room Quest state
  escapeRooms: EscapeRoomDefinition[];
  escapeActiveObjectId: string | null;
  escapeOpenedIds: Set<string>;
  escapeInventory: EscapeInventoryItem[];
  escapeNoteDrafts: Map<string, string>;
  escapeLockVotes: Map<string, Map<string, string>>;
  escapeLastAction: EscapeActionFeedback | null;
  escapeAlarm: (EscapeAlarmTemplate & { triggeredAt: number; endsAt: number }) | null;
  escapeAlarmRemainingMs: number;
  escapeAlarmsFiredThisRoom: number;
  usedAlarmIds: Set<string>;
  questLivesLeft: number;
  questOutcome: 'active' | 'victory' | 'failed' | null;
  // Bomb Defusal Co-op state
  usedBombModuleIds: Set<string>;
  usedBombTaskIds: Set<string>;
  bombSapperId: string | null;
  bombExpertId: string | null;
  bombRoles: Map<string, BombRole>;
  bombCasing: BombCasingInfo | null;
  bombModules: BombModuleTemplate[];
  bombCodonTable: BombCodonGroup[] | null;
  bombManual: BombManualSection[] | null;
  bombMathNotes: Map<string, BombMathNote>;
  bombDefusedIds: Set<string>;
  bombFailedCounts: Map<string, number>;
  bombActiveModuleIndex: number;
  bombStrikesLeft: number;
  bombLastActionText: string | null;
  bombLastActionTone: 'info' | 'success' | 'error' | null;
  bombOutcome: 'active' | 'defused' | 'exploded' | null;
  // Draw state
  drawerId: string | null;
  drawChoiceOptions: DrawPromptItem[];
  activeDrawPrompt: DrawPromptItem | null;
  strokes: DrawStroke[];
  guessedPlayerIds: Set<string>;
  drawRevealedIndices: Set<number>;
  // Word state
  wordSharedRevealed: Set<string>;
  wordSolvedByIds: Set<string>;
  // Reveal & messages
  reveal: RoundRevealInfo | null;
  messages: ChatGuessMessage[];
  // Timers
  roundTimer: NodeJS.Timeout | null;
  hintTimer: NodeJS.Timeout | null;
  revealTimer: NodeJS.Timeout | null;
  alarmTimer: NodeJS.Timeout | null;
  createdAt: number;
}

const rooms = new Map<string, InternalRoom>();

function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    const idx = crypto.randomInt(0, alphabet.length);
    code += alphabet[idx];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generateId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Участник';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length > 0 ? cleaned : 'Участник';
}

function sanitizeColor(raw: unknown): AccentColor {
  if (typeof raw === 'string' && ALLOWED_COLORS.includes(raw as AccentColor)) {
    return raw as AccentColor;
  }
  return 'blue';
}

function sanitizeAnimal(raw: unknown): AnimalId {
  if (typeof raw === 'string' && ANIMAL_CHARACTERS.some((a) => a.id === raw)) {
    return raw as AnimalId;
  }
  return ANIMAL_CHARACTERS[crypto.randomInt(0, ANIMAL_CHARACTERS.length)].id;
}

function sanitizeSettings(raw: Partial<RoomSettings> | undefined): RoomSettings {
  const mode: GameMode =
    raw?.mode && ALLOWED_MODES.includes(raw.mode) ? raw.mode : 'sync_blitz';

  const taskNumber =
    raw?.topic?.taskNumber === 'all'
      ? 'all'
      : typeof raw?.topic?.taskNumber === 'number' &&
          raw.topic.taskNumber >= 0 &&
          raw.topic.taskNumber <= 12
        ? Math.floor(raw.topic.taskNumber)
        : 'all';

  const rawEnabledTasks = Array.isArray(raw?.topic?.enabledTasks)
    ? Array.from(
        new Set(
          (raw.topic.enabledTasks as unknown[])
            .filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 12)
        )
      )
    : undefined;

  let sanitizedEnabledSubtopics: Record<number, string[]> | undefined;
  if (raw?.topic?.enabledSubtopics && typeof raw.topic.enabledSubtopics === 'object') {
    sanitizedEnabledSubtopics = {};
    for (const [key, val] of Object.entries(raw.topic.enabledSubtopics as Record<string, unknown>)) {
      const tNum = Number(key);
      if (Number.isInteger(tNum) && tNum >= 0 && tNum <= 12 && Array.isArray(val)) {
        sanitizedEnabledSubtopics[tNum] = val
          .filter((s): s is string => typeof s === 'string' && s.length > 0 && s.length <= 32)
          .slice(0, 16);
      }
    }
  }

  const subtopicId =
    typeof raw?.topic?.subtopicId === 'string' && raw.topic.subtopicId.length <= 32
      ? raw.topic.subtopicId
      : 'all';

  const clamp = (val: unknown, min: number, max: number, def: number) => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return def;
    return Math.min(max, Math.max(min, val));
  };

  const questActive = isQuestMode(mode);
  const isBomb = mode === 'bomb_defusal';
  const coopActive = isCoopMode(mode);
  const defaultCorrect = mode === 'open_duel' ? 1 : mode === 'true_false_blitz' ? 5 : 10;
  const defaultWrong = mode === 'open_duel' ? -1 : 0;
  const defaultHideBoard =
    coopActive ||
    mode === 'sync_blitz' ||
    mode === 'draw_guess' ||
    mode === 'draw_custom' ||
    mode === 'word_guess';

  const rawWrong = clamp(raw?.wrongPenalty, -50, 0, defaultWrong);
  const rawTimeout = clamp(raw?.timeoutPenalty, -50, 0, 0);
  const rawBombSectors =
    raw?.bombSectorsCount === 0 || raw?.bombSectorsCount === undefined
      ? 0
      : Math.round(clamp(raw.bombSectorsCount, 3, 10, 0));

  return {
    mode,
    topic: {
      taskNumber,
      subtopicId,
      ...(rawEnabledTasks !== undefined ? { enabledTasks: rawEnabledTasks } : {}),
      ...(sanitizedEnabledSubtopics !== undefined ? { enabledSubtopics: sanitizedEnabledSubtopics } : {}),
    },
    includeTheory:
      rawEnabledTasks !== undefined
        ? rawEnabledTasks.includes(0)
        : typeof raw?.includeTheory === 'boolean'
          ? raw.includeTheory
          : true,
    roundsCount: questActive
      ? clamp(raw?.roundsCount, 1, 3, 3)
      : isBomb
        ? clamp(raw?.roundsCount, 1, 5, 1)
        : clamp(raw?.roundsCount, 3, 25, 8),
    timePerRoundSec: Math.round(
      clamp(
        raw?.timePerRoundSec,
        5,
        3600,
        mode === 'true_false_blitz' ? 20 : questActive ? 180 : isBomb ? 240 : 60
      )
    ),
    totalTimeSec: Math.round(clamp(raw?.totalTimeSec, 10, 7200, 180)),
    perQuestionTimerEnabled: Boolean(raw?.perQuestionTimerEnabled),
    correctPoints: coopActive ? 0 : Math.round(clamp(raw?.correctPoints, 1, 100, defaultCorrect)),
    wrongPenalty: coopActive ? 0 : Math.round(rawWrong * 2) / 2,
    timeoutPenalty: coopActive ? 0 : Math.round(rawTimeout * 2) / 2,
    hideLiveLeaderboard: coopActive
      ? true
      : typeof raw?.hideLiveLeaderboard === 'boolean'
        ? raw.hideLiveLeaderboard
        : defaultHideBoard,
    shuffleOptions: raw?.shuffleOptions !== false,
    earlyRevealOnAllAnswered: raw?.earlyRevealOnAllAnswered !== false,
    streakBonus: coopActive ? false : raw?.streakBonus !== false,
    cooldownAfterWrongSec: clamp(raw?.cooldownAfterWrongSec, 0, 10, 3),
    survivalLives: Math.round(clamp(raw?.survivalLives, 1, 5, 3)),
    questLives: Math.round(clamp(raw?.questLives, 1, 5, 3)),
    bombStrikes: Math.round(clamp(raw?.bombStrikes, 1, 5, 3)),
    bombSectorsCount: rawBombSectors,
    drawCategory:
      raw?.drawCategory === 'geometry' || raw?.drawCategory === 'algebra'
        ? raw.drawCategory
        : 'all',
    drawAutoHints: raw?.drawAutoHints !== false,
    drawLimitedPalette: Boolean(raw?.drawLimitedPalette),
    wordCategory:
      raw?.wordCategory === 'planimetry' ||
      raw?.wordCategory === 'stereometry' ||
      raw?.wordCategory === 'algebra'
        ? raw.wordCategory
        : 'all',
    wordMaxMistakes: clamp(raw?.wordMaxMistakes, 3, 12, 7),
    wordCompetitiveFirst: raw?.wordCompetitiveFirst !== false,
  };
}

function clearRoomTimers(room: InternalRoom) {
  if (room.roundTimer) {
    clearTimeout(room.roundTimer);
    room.roundTimer = null;
  }
  if (room.hintTimer) {
    clearInterval(room.hintTimer);
    room.hintTimer = null;
  }
  if (room.revealTimer) {
    clearTimeout(room.revealTimer);
    room.revealTimer = null;
  }
  if (room.alarmTimer) {
    clearTimeout(room.alarmTimer);
    room.alarmTimer = null;
  }
}

function sanitizeQuestionForClient(q: EgeQuestion) {
  return {
    id: q.id,
    taskNumber: q.taskNumber,
    taskTitle: q.taskTitle,
    subtopicId: q.subtopicId,
    subtopicTitle: q.subtopicTitle,
    prompt: q.prompt,
    options: q.options,
    diagram: q.diagram,
  };
}

function buildPublicStateForPlayer(room: InternalRoom, viewerId: string): RoomPublicState {
  const players: PlayerPublicState[] = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    animal: p.animal,
    isHost: p.id === room.hostId,
    connected: p.connected,
    score: p.score,
    correctCount: p.correctCount,
    wrongCount: p.wrongCount,
    streak: p.streak,
    totalTimeMs: p.totalTimeMs,
    speedIndex: p.speedIndex,
    speedFinished: p.speedFinished,
    speedQuestionEndsAt: p.speedQuestionEndsAt,
    answeredCurrentRound: p.answeredCurrentRound,
    lastAnswerCorrect: p.lastAnswerCorrect,
    cooldownUntil: p.cooldownUntil,
    lives: p.lives,
    eliminated: p.eliminated,
    wordRevealedLetters: Array.from(p.wordRevealedSet),
    wordMistakes: p.wordMistakes,
    wordSolved: p.wordSolved,
  }));

  const mode = room.settings.mode;
  let syncQuestion: RoomPublicState['syncQuestion'] = null;
  let speedQuestions: RoomPublicState['speedQuestions'] = [];
  let trueFalseStatement: RoomPublicState['trueFalseStatement'] = null;
  let escapeRoomPublic: EscapeRoomPublic | null = null;

  const isHiddenBeforeStart = room.status === 'lobby' || room.status === 'countdown';

  if (!isHiddenBeforeStart) {
    if (mode === 'speed_quiz') {
      speedQuestions = room.questions.map(sanitizeQuestionForClient);
    } else if (
      mode === 'sync_blitz' ||
      mode === 'open_duel' ||
      mode === 'survival_knockout'
    ) {
      const q = room.questions[room.currentRound];
      if (q) syncQuestion = sanitizeQuestionForClient(q);
    } else if (mode === 'true_false_blitz') {
      const tf = room.trueFalseItems[room.currentRound];
      if (tf) {
        trueFalseStatement = {
          id: tf.id,
          statement: tf.statement,
          topicLabel: tf.topicLabel,
        };
      }
    } else if (isQuestMode(mode)) {
      const er = room.escapeRooms[room.currentRound];
      if (er) {
        escapeRoomPublic = {
          id: er.id,
          questId: er.questId,
          roomNumber: er.roomNumber,
          theme: er.theme,
          locationCode: er.locationCode,
          title: er.title,
          subtitle: er.subtitle,
          introText: er.introText,
          objects: er.objects.map((obj) => ({
            id: obj.id,
            kind: obj.kind,
            visualProp: obj.visualProp,
            label: obj.label,
            hintText: obj.hintText,
            animation: obj.animation,
            x: obj.x,
            y: obj.y,
            w: obj.w,
            h: obj.h,
            visibleInitially: obj.visibleInitially,
            revealedByObjectId: obj.revealedByObjectId,
            lockedUntilObjectId: obj.lockedUntilObjectId,
            requiresItemId: obj.requiresItemId,
            requiresItemLabel: obj.requiresItemLabel,
            lockDigits: obj.lockDigits,
            lockTitle: obj.lockTitle,
            itemData: obj.itemData,
            puzzleData: obj.puzzleData,
            noteData: obj.noteData
              ? {
                  badge: obj.noteData.badge,
                  title: obj.noteData.title,
                  digitPosition: obj.noteData.digitPosition,
                  puzzleText: obj.noteData.puzzleText,
                  paperTone: obj.noteData.paperTone,
                  visualScheme: obj.noteData.visualScheme,
                }
              : undefined,
          })),
        };
      }
    }
  }

  let escapeAlarmPublic: EscapeAlarmPublic | null = null;
  if (isQuestMode(mode) && !isHiddenBeforeStart && room.escapeAlarm) {
    escapeAlarmPublic = {
      id: room.escapeAlarm.id,
      eventKind: room.escapeAlarm.eventKind,
      visualTone: room.escapeAlarm.visualTone,
      subtitle: room.escapeAlarm.subtitle,
      title: room.escapeAlarm.title,
      prompt: room.escapeAlarm.prompt,
      options: room.escapeAlarm.options,
      triggeredAt: room.escapeAlarm.triggeredAt,
      endsAt: room.escapeAlarm.endsAt,
    };
  }

  let bombStatePublic: BombStatePublic | null = null;
  if (mode === 'bomb_defusal' && !isHiddenBeforeStart) {
    const myRole: BombRole | null = room.bombRoles.get(viewerId) ?? null;
    const rolesRecord: Record<string, BombRole> = {};
    for (const [pid, role] of room.bombRoles.entries()) {
      rolesRecord[pid] = role;
    }
    const mathNotesRecord: Record<string, BombMathNote> = {};
    for (const [mid, note] of room.bombMathNotes.entries()) {
      mathNotesRecord[mid] = note;
    }

    const isPlaying = room.status === 'playing';
    const canSeeBombHardware = !isPlaying || myRole === 'sapper';
    const canSeeManual = myRole === 'instructor' || myRole === 'instructor_math' || !isPlaying;
    const canSeeMathPrompts =
      !isPlaying || myRole === 'mathematician' || myRole === 'instructor_math';

    bombStatePublic = {
      myRole,
      roles: rolesRecord,
      bombSapperId: room.bombSapperId,
      bombExpertId: room.bombExpertId,
      strikesLeft: room.bombStrikesLeft,
      maxStrikes: room.settings.bombStrikes,
      activeModuleIndex: room.bombActiveModuleIndex,
      casing: canSeeBombHardware ? room.bombCasing : null,
      modules: room.bombModules.map((m, idx) => {
        if (!isPlaying) {
          return {
            id: m.id,
            type: m.type,
            serialTag: m.serialTag,
            title: m.title,
            mathPrompt: m.mathPrompt,
            actions: m.actions,
            defused: room.bombDefusedIds.has(m.id),
            failedAttempts: room.bombFailedCounts.get(m.id) || 0,
          };
        }

        if (myRole === 'sapper') {
          // Sapper interacts with the physical bomb ONLY — zero math prompts, zero manual!
          return {
            id: m.id,
            type: m.type,
            serialTag: m.serialTag,
            title: m.title,
            mathPrompt: '',
            actions: m.actions,
            defused: room.bombDefusedIds.has(m.id),
            failedAttempts: room.bombFailedCounts.get(m.id) || 0,
          };
        }

        if (myRole === 'instructor') {
          // Instructor sees ONLY the KTANE manual & masked sector progress — zero bomb, zero math prompts!
          return {
            id: m.id,
            type: m.type,
            serialTag: `Отсек #${idx + 1}`,
            title: 'Скрыто от инструктора',
            mathPrompt: '',
            actions: [],
            defused: room.bombDefusedIds.has(m.id),
            failedAttempts: room.bombFailedCounts.get(m.id) || 0,
          };
        }

        if (canSeeMathPrompts) {
          // Mathematician & 2P Instructor+Mathematician see cipher + math task ONLY — zero bomb hardware!
          return {
            id: m.id,
            type: m.type,
            serialTag: m.serialTag,
            title: `Сектор ${m.serialTag}`,
            mathPrompt: m.mathPrompt,
            actions: [],
            defused: room.bombDefusedIds.has(m.id),
            failedAttempts: room.bombFailedCounts.get(m.id) || 0,
          };
        }

        return {
          id: m.id,
          type: m.type,
          serialTag: `Отсек #${idx + 1}`,
          title: 'Скрыто',
          mathPrompt: '',
          actions: [],
          defused: room.bombDefusedIds.has(m.id),
          failedAttempts: room.bombFailedCounts.get(m.id) || 0,
        };
      }),
      codonTable: canSeeManual ? room.bombCodonTable : null,
      manual: canSeeManual ? room.bombManual : null,
      mathNotes: mathNotesRecord,
      lastActionText: room.bombLastActionText,
      lastActionTone: room.bombLastActionTone,
      outcome: room.bombOutcome,
    };
  }

  let drawMaskedWord: string | null = null;
  let drawSecretWord: string | null = null;
  let drawCategoryLabel: string | null = null;
  let drawHintText: string | null = null;
  let drawChoices: DrawPromptItem[] | null = null;

  if ((mode === 'draw_guess' || mode === 'draw_custom') && !isHiddenBeforeStart) {
    if (room.status === 'draw_choosing' && mode === 'draw_guess' && viewerId === room.drawerId) {
      drawChoices = room.drawChoiceOptions;
    }

    const prompt = room.activeDrawPrompt;
    if (prompt) {
      drawCategoryLabel = prompt.categoryLabel;
      const upper = prompt.word.toUpperCase();
      drawMaskedWord = upper
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '-') return ch;
          return room.drawRevealedIndices.has(idx) ? ch : '_';
        })
        .join(' ');
      if (viewerId === room.drawerId || room.status === 'round_reveal' || room.status === 'finished') {
        drawSecretWord = prompt.word;
      }
      if (viewerId === room.drawerId) {
        drawHintText = prompt.hint;
      }
    } else {
      drawCategoryLabel = mode === 'draw_custom' ? 'Своё слово' : 'Выбор слова';
    }
  }

  let wordItemPublic: RoomPublicState['wordItem'] = null;
  if (mode === 'word_guess' && !isHiddenBeforeStart) {
    const w = room.wordItems[room.currentRound];
    if (w) {
      const viewer = room.players.get(viewerId);
      const activeSet = room.settings.wordCompetitiveFirst
        ? room.wordSharedRevealed
        : viewer?.wordRevealedSet ?? new Set<string>();
      const elapsed = room.status === 'playing' ? Date.now() - room.roundStartedAt : 999999;
      const roundDuration = room.settings.timePerRoundSec * 1000;
      wordItemPublic = {
        categoryLabel: w.categoryLabel,
        length: w.word.length,
        clue1: w.clue1,
        clue2: elapsed > roundDuration * 0.3 || room.status === 'round_reveal' ? w.clue2 : null,
        clue3: elapsed > roundDuration * 0.6 || room.status === 'round_reveal' ? w.clue3 : null,
        sharedMask: formatMaskFromWord(w.word, activeSet),
        solvedByIds: Array.from(room.wordSolvedByIds),
      };
    }
  }

  const escapeNoteDrafts: Record<string, string> = {};
  for (const [nid, val] of room.escapeNoteDrafts.entries()) {
    escapeNoteDrafts[nid] = val;
  }

  const escapeLockVotes: Record<string, Record<string, string>> = {};
  for (const [lockId, pMap] of room.escapeLockVotes.entries()) {
    const rec: Record<string, string> = {};
    for (const [pid, code] of pMap.entries()) {
      rec[pid] = code;
    }
    escapeLockVotes[lockId] = rec;
  }

  return {
    code: room.code,
    status: room.status,
    settings: room.settings,
    hostId: room.hostId,
    players,
    currentRound: room.currentRound,
    totalRounds: room.totalRounds,
    roundStartedAt: room.roundStartedAt,
    roundEndsAt: room.roundEndsAt,
    pauseRemainingMs: room.pauseRemainingMs,
    syncQuestion,
    speedQuestions,
    trueFalseStatement,
    escapeRoom: escapeRoomPublic,
    escapeActiveObjectId: room.escapeActiveObjectId,
    escapeOpenedIds: Array.from(room.escapeOpenedIds),
    escapeInventory: [...room.escapeInventory],
    escapeNoteDrafts,
    escapeLockVotes,
    escapeLastAction: room.escapeLastAction,
    escapeAlarm: escapeAlarmPublic,
    questLivesLeft: room.questLivesLeft,
    questMaxLives: room.settings.questLives,
    questOutcome: room.questOutcome,
    bombState: bombStatePublic,
    drawerId: room.drawerId,
    drawCategoryLabel,
    drawMaskedWord,
    drawSecretWord,
    drawHintText,
    drawChoices,
    strokes: room.strokes,
    guessedPlayerIds: Array.from(room.guessedPlayerIds),
    wordItem: wordItemPublic,
    reveal: room.reveal,
    messages: room.messages.slice(-40),
  };
}

function sendToPlayer(player: InternalPlayer, event: string, data: unknown) {
  if (player.ws && player.ws.readyState === WebSocket.OPEN) {
    player.ws.send(JSON.stringify({ event, data }));
  }
}

function broadcastRoomState(room: InternalRoom) {
  for (const player of room.players.values()) {
    sendToPlayer(player, 'room:state', buildPublicStateForPlayer(room, player.id));
  }
}

function broadcastEventExcept(
  room: InternalRoom,
  excludePlayerId: string | null,
  event: string,
  data: unknown
) {
  for (const player of room.players.values()) {
    if (excludePlayerId && player.id === excludePlayerId) continue;
    sendToPlayer(player, event, data);
  }
}

function addSystemMessage(room: InternalRoom, text: string) {
  room.messages.push({
    id: generateId('msg'),
    playerId: 'system',
    playerName: 'Система',
    playerColor: 'slate',
    text,
    isCorrect: false,
    isSystem: true,
    timestamp: Date.now(),
  });
  if (room.messages.length > 60) {
    room.messages = room.messages.slice(-60);
  }
}

function activateDrawRound(room: InternalRoom, prompt: DrawPromptItem) {
  clearRoomTimers(room);
  room.activeDrawPrompt = prompt;
  room.drawChoiceOptions = [];
  room.status = 'playing';
  room.roundStartedAt = Date.now();
  const durationMs = room.settings.timePerRoundSec * 1000;
  room.roundEndsAt = room.roundStartedAt + durationMs;

  const isCustom = room.settings.mode === 'draw_custom';
  const drawer = room.drawerId ? room.players.get(room.drawerId) : undefined;
  addSystemMessage(
    room,
    isCustom
      ? `🎨 ${drawer?.name ?? 'Художник'} загадал своё слово! Буквы будут открываться по мере истечения времени.`
      : `🎨 ${drawer?.name ?? 'Художник'} выбрал тему и начал рисовать!`
  );

  // Letter reveal timer (enabled for draw_custom always, and for draw_guess if drawAutoHints)
  if (isCustom || room.settings.drawAutoHints) {
    const letterIndices = prompt.word
      .split('')
      .map((ch, idx) => (ch !== ' ' && ch !== '-' ? idx : -1))
      .filter((idx) => idx >= 0);

    if (letterIndices.length > 1) {
      const maxToReveal = isCustom
        ? Math.max(1, Math.floor(letterIndices.length * 0.72))
        : Math.max(1, Math.floor(letterIndices.length * 0.5));
      // Spread reveals evenly from ~18% to ~85% of round time
      const hintIntervalMs = Math.max(
        3500,
        Math.floor((durationMs * 0.68) / Math.max(1, maxToReveal))
      );
      room.hintTimer = setInterval(() => {
        if (room.status !== 'playing') return;
        const elapsed = Date.now() - room.roundStartedAt;
        if (elapsed < durationMs * 0.15) return;
        const remaining = letterIndices.filter((idx) => !room.drawRevealedIndices.has(idx));
        if (remaining.length > 1 && room.drawRevealedIndices.size < maxToReveal) {
          const pick = remaining[crypto.randomInt(0, remaining.length)];
          room.drawRevealedIndices.add(pick);
          broadcastRoomState(room);
        }
      }, hintIntervalMs);
    }
  }

  room.roundTimer = setTimeout(() => {
    endRoundWithReveal(room);
  }, durationMs);

  broadcastRoomState(room);
}

function scheduleNextEscapeAlarm(room: InternalRoom, delayMs: number) {
  if (room.alarmTimer) {
    clearTimeout(room.alarmTimer);
    room.alarmTimer = null;
  }
  if (!isQuestMode(room.settings.mode)) return;
  if (room.status !== 'playing') return;
  // Max 1 atmospheric event per room so it stays surprising and never spams
  if (room.escapeAlarm || room.escapeAlarmsFiredThisRoom >= 1) return;

  room.alarmTimer = setTimeout(() => {
    room.alarmTimer = null;
    triggerEscapeAlarm(room);
  }, delayMs);
}

function triggerEscapeAlarm(room: InternalRoom) {
  if (!isQuestMode(room.settings.mode) || room.status !== 'playing' || room.escapeAlarm) {
    return;
  }
  const questPool = ESCAPE_EVENTS_BY_QUEST[room.settings.mode] || [];
  if (questPool.length === 0) return;

  const freshPool = questPool.filter((a) => !room.usedAlarmIds.has(a.id));
  const pool = freshPool.length > 0 ? freshPool : questPool;
  const picked = pool[crypto.randomInt(0, pool.length)];
  room.usedAlarmIds.add(picked.id);

  const now = Date.now();
  const alarmDurationMs = 30000;
  room.escapeAlarmsFiredThisRoom += 1;
  room.escapeAlarm = {
    ...picked,
    triggeredAt: now,
    endsAt: now + alarmDurationMs,
  };
  room.escapeAlarmRemainingMs = alarmDurationMs;

  addSystemMessage(
    room,
    `⚡ СОБЫТИЕ: ${picked.title} Решите задачу за 30 секунд, чтобы не потерять жизнь отряда!`
  );

  if (room.alarmTimer) {
    clearTimeout(room.alarmTimer);
  }
  room.alarmTimer = setTimeout(() => {
    room.alarmTimer = null;
    handleEscapeAlarmTimeout(room);
  }, alarmDurationMs);

  broadcastRoomState(room);
}

function handleEscapeAlarmTimeout(room: InternalRoom) {
  if (room.status !== 'playing' || !room.escapeAlarm) return;
  const expiredTitle = room.escapeAlarm.title;
  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.questLivesLeft = Math.max(0, room.questLivesLeft - 1);

  if (room.questLivesLeft <= 0) {
    room.escapeActiveObjectId = null;
    room.questOutcome = 'failed';
    room.escapeLastAction = {
      id: generateId('act'),
      text: `Событие «${expiredTitle}» не остановлено! Все жизни отряда исчерпаны.`,
      tone: 'error',
      timestamp: Date.now(),
    };
    addSystemMessage(room, '☠️ Аварийное событие не было снято вовремя — жизни отряда закончились!');
    finishMatch(room);
    return;
  }

  room.escapeLastAction = {
    id: generateId('act'),
    text: `Не успели остановить «${expiredTitle}»! −1 жизнь (осталось ❤️ ${room.questLivesLeft}).`,
    tone: 'error',
    timestamp: Date.now(),
  };
  addSystemMessage(
    room,
    `💥 Событие «${expiredTitle}» не снято вовремя! −1 жизнь (осталось ❤️ ${room.questLivesLeft}).`
  );
  broadcastRoomState(room);
}

function startMatch(room: InternalRoom) {
  clearRoomTimers(room);

  // Reset all player match stats
  const now = Date.now();
  for (const p of room.players.values()) {
    p.score = 0;
    p.correctCount = 0;
    p.wrongCount = 0;
    p.streak = 0;
    p.totalTimeMs = 0;
    p.speedIndex = 0;
    p.speedFinished = false;
    p.speedQuestionEndsAt = 0;
    p.answeredCurrentRound = false;
    p.lastAnswerCorrect = null;
    p.cooldownUntil = 0;
    p.lives = room.settings.survivalLives;
    p.eliminated = false;
    p.syncChoice = null;
    p.wordRevealedSet = new Set();
    p.wordMistakes = 0;
    p.wordSolved = false;
  }

  room.messages = [];
  room.currentRound = 0;
  room.reveal = null;
  room.activeDrawPrompt = null;
  room.drawChoiceOptions = [];
  room.escapeActiveObjectId = null;
  room.escapeOpenedIds = new Set();
  room.escapeInventory = [];
  room.escapeNoteDrafts = new Map();
  room.escapeLockVotes = new Map();
  room.escapeLastAction = null;
  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.escapeAlarmsFiredThisRoom = 0;
  room.questLivesLeft = room.settings.questLives;
  room.questOutcome = null;
  room.bombSapperId = null;
  room.bombExpertId = null;
  room.bombRoles = new Map();
  room.bombCasing = null;
  room.bombModules = [];
  room.bombCodonTable = null;
  room.bombManual = null;
  room.bombMathNotes = new Map();
  room.bombDefusedIds = new Set();
  room.bombFailedCounts = new Map();
  room.bombActiveModuleIndex = 0;
  room.bombStrikesLeft = room.settings.bombStrikes;
  room.bombLastActionText = null;
  room.bombLastActionTone = null;
  room.bombOutcome = null;

  const mode = room.settings.mode;
  if (
    mode === 'speed_quiz' ||
    mode === 'sync_blitz' ||
    mode === 'open_duel' ||
    mode === 'survival_knockout'
  ) {
    room.questions = selectEgeQuestions(
      room.settings.topic,
      room.settings.roundsCount,
      room.settings.shuffleOptions,
      room.settings.includeTheory,
      room.usedQuestionIds
    );
    for (const q of room.questions) {
      const baseId = q.id.split('#')[0];
      room.usedQuestionIds.add(baseId);
    }
    if (room.usedQuestionIds.size > 260) {
      room.usedQuestionIds.clear();
    }
    room.totalRounds = room.questions.length;
  } else if (mode === 'true_false_blitz') {
    const items: TrueFalseItem[] = [];
    while (items.length < room.settings.roundsCount) {
      items.push(...shuffleArray(TRUE_FALSE_ITEMS));
    }
    room.trueFalseItems = items.slice(0, room.settings.roundsCount);
    room.totalRounds = room.trueFalseItems.length;
  } else if (mode === 'draw_guess') {
    let pool = DRAW_PROMPTS.filter(
      (d) => room.settings.drawCategory === 'all' || d.category === room.settings.drawCategory
    );
    if (pool.length === 0) pool = [...DRAW_PROMPTS];
    const items: DrawPromptItem[] = [];
    while (items.length < room.settings.roundsCount * 3) {
      items.push(...shuffleArray(pool));
    }
    room.drawPrompts = items;
    room.totalRounds = room.settings.roundsCount;
  } else if (mode === 'draw_custom') {
    room.drawPrompts = [];
    room.totalRounds = room.settings.roundsCount;
  } else if (mode === 'word_guess') {
    let pool = WORD_GUESS_ITEMS.filter(
      (w) => room.settings.wordCategory === 'all' || w.category === room.settings.wordCategory
    );
    if (pool.length === 0) pool = [...WORD_GUESS_ITEMS];
    const items: WordGuessItem[] = [];
    while (items.length < room.settings.roundsCount) {
      items.push(...shuffleArray(pool));
    }
    room.wordItems = items.slice(0, room.settings.roundsCount);
    room.totalRounds = room.wordItems.length;
  } else if (isQuestMode(mode)) {
    const roomsList = getEscapeRooms(mode);
    const roomLimit = Math.min(roomsList.length, Math.max(1, room.settings.roundsCount));
    room.escapeRooms = roomsList.slice(0, roomLimit);
    room.questOutcome = 'active';
    room.totalRounds = room.escapeRooms.length;
  } else if (mode === 'bomb_defusal') {
    room.totalRounds = room.settings.roundsCount;
  }

  room.status = 'countdown';
  room.roundStartedAt = now;
  room.roundEndsAt = now + 5000;
  room.pauseRemainingMs = 0;

  addSystemMessage(
    room,
    isQuestMode(mode)
      ? 'Приготовьтесь! Интерактивный квест начнётся через 5 секунд…'
      : mode === 'bomb_defusal'
        ? 'Приготовьтесь! Сборка бомбы и распределение инструкции через 5 секунд…'
        : 'Приготовьтесь! Задания начнутся через 5 секунд…'
  );
  broadcastRoomState(room);

  room.roundTimer = setTimeout(() => {
    activateMatchAfterCountdown(room);
  }, 5000);
}

function activateMatchAfterCountdown(room: InternalRoom) {
  clearRoomTimers(room);
  if (room.status !== 'countdown') return;

  const now = Date.now();
  const mode = room.settings.mode;

  if (mode === 'speed_quiz') {
    room.status = 'playing';
    room.roundStartedAt = now;
    const totalMs = room.settings.perQuestionTimerEnabled
      ? room.questions.length * room.settings.timePerRoundSec * 1000
      : room.settings.totalTimeSec * 1000;
    room.roundEndsAt = now + totalMs;

    if (room.settings.perQuestionTimerEnabled) {
      for (const p of room.players.values()) {
        p.speedQuestionEndsAt = now + room.settings.timePerRoundSec * 1000;
      }
      room.hintTimer = setInterval(() => {
        if (room.status !== 'playing') return;
        const tickNow = Date.now();
        let changed = false;
        for (const p of room.players.values()) {
          if (p.connected && !p.speedFinished && p.speedQuestionEndsAt > 0 && tickNow >= p.speedQuestionEndsAt) {
            p.streak = 0;
            p.wrongCount += 1;
            p.score += room.settings.timeoutPenalty;
            p.lastAnswerCorrect = false;
            p.speedIndex += 1;
            if (p.speedIndex >= room.questions.length) {
              p.speedFinished = true;
              p.totalTimeMs = tickNow - room.roundStartedAt;
            } else {
              p.speedQuestionEndsAt = tickNow + room.settings.timePerRoundSec * 1000;
            }
            changed = true;
          }
        }
        if (changed) {
          const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
          if (connectedPlayers.length > 0 && connectedPlayers.every((p) => p.speedFinished)) {
            finishMatch(room);
          } else {
            broadcastRoomState(room);
          }
        }
      }, 450);
    }

    addSystemMessage(room, 'Гонка на скорость началась! Решайте задания ЕГЭ быстрее соперников.');
    room.roundTimer = setTimeout(() => {
      if (!room.settings.perQuestionTimerEnabled && room.settings.timeoutPenalty < 0) {
        for (const p of room.players.values()) {
          if (p.connected && !p.speedFinished) {
            const missed = Math.max(1, room.questions.length - p.speedIndex);
            p.score += room.settings.timeoutPenalty * missed;
          }
        }
      }
      finishMatch(room);
    }, totalMs);
    broadcastRoomState(room);
  } else {
    beginRound(room, 0);
  }
}

function beginRound(room: InternalRoom, roundIndex: number) {
  clearRoomTimers(room);

  if (roundIndex >= room.totalRounds) {
    finishMatch(room);
    return;
  }

  if (
    isQuestMode(room.settings.mode) &&
    (room.questLivesLeft <= 0 || room.questOutcome === 'failed')
  ) {
    finishMatch(room);
    return;
  }

  room.currentRound = roundIndex;
  room.reveal = null;
  room.escapeActiveObjectId = null;
  room.escapeOpenedIds = new Set();
  room.escapeInventory = [];
  room.escapeNoteDrafts = new Map();
  room.escapeLockVotes = new Map();
  room.escapeLastAction = null;
  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.escapeAlarmsFiredThisRoom = 0;
  room.roundStartedAt = Date.now();
  const durationMs = room.settings.timePerRoundSec * 1000;

  for (const p of room.players.values()) {
    p.answeredCurrentRound = false;
    p.lastAnswerCorrect = null;
    p.syncChoice = null;
    p.cooldownUntil = 0;
    p.wordRevealedSet = new Set();
    p.wordMistakes = 0;
    p.wordSolved = false;
  }

  const mode = room.settings.mode;
  if (isQuestMode(mode)) {
    const er = room.escapeRooms[roundIndex];
    if (er) {
      addSystemMessage(room, `Комната ${roundIndex + 1}: ${er.locationCode} — ${er.title}`);
    }
  } else if (mode === 'bomb_defusal') {
    const connected = Array.from(room.players.values()).filter((p) => p.connected);
    const pool = shuffleArray(connected.length >= 2 ? connected : Array.from(room.players.values()));

    room.bombRoles = new Map<string, BombRole>();
    room.bombMathNotes = new Map<string, BombMathNote>();

    const sapper = pool[0] || room.players.get(room.hostId);
    room.bombSapperId = sapper ? sapper.id : room.hostId;

    if (pool.length <= 1) {
      if (sapper) room.bombRoles.set(sapper.id, 'sapper');
      room.bombExpertId = room.bombSapperId;
    } else if (pool.length === 2) {
      room.bombRoles.set(pool[0].id, 'sapper');
      room.bombRoles.set(pool[1].id, 'instructor_math');
      room.bombExpertId = pool[1].id;
    } else {
      room.bombRoles.set(pool[0].id, 'sapper');
      room.bombRoles.set(pool[1].id, 'instructor');
      room.bombExpertId = pool[1].id;
      for (let i = 2; i < pool.length; i++) {
        room.bombRoles.set(pool[i].id, 'mathematician');
      }
    }

    if (room.usedBombModuleIds.size > 16) {
      room.usedBombModuleIds.clear();
    }
    room.bombModules = selectBombModulesForRound(
      room.settings.bombSectorsCount,
      room.usedBombModuleIds,
      room.usedBombTaskIds
    );
    room.bombCasing = generateBombCasing();
    room.bombCodonTable = buildBombCodonTable(room.bombModules, room.bombCasing);
    room.bombManual = buildBombFullManual(room.bombModules, room.bombCasing);
    room.bombDefusedIds = new Set();
    room.bombFailedCounts = new Map();
    room.bombActiveModuleIndex = 0;
    room.bombStrikesLeft = room.settings.bombStrikes;
    room.bombLastActionText = null;
    room.bombLastActionTone = null;
    room.bombOutcome = 'active';

    const sapperName = pool[0]?.name ?? 'Сапёр';
    const expertName = pool[1]?.name ?? 'Инструктор';
    const mathCount = Math.max(0, pool.length - 2);
    addSystemMessage(
      room,
      pool.length === 2
        ? `💣 Бомба #${roundIndex + 1} (${room.bombModules.length} отсеков)! Сапёр: ${sapperName} · Инструктор + Математик: ${expertName}.`
        : `💣 Бомба #${roundIndex + 1} (${room.bombModules.length} отсеков)! Сапёр: ${sapperName} · Инструктор: ${expertName} · Математики: ${mathCount}.`
    );
  }

  if (mode === 'draw_guess') {
    const playerIds = Array.from(room.players.values())
      .filter((p) => p.connected)
      .map((p) => p.id);
    const allIds = playerIds.length > 0 ? playerIds : Array.from(room.players.keys());
    room.drawerId = allIds[roundIndex % allIds.length] || room.hostId;
    room.strokes = [];
    room.guessedPlayerIds = new Set();
    room.drawRevealedIndices = new Set();
    room.activeDrawPrompt = null;

    // Give the drawer 3 unique prompt options to pick from
    const offset = roundIndex * 3;
    const pool = DRAW_PROMPTS.filter(
      (d) => room.settings.drawCategory === 'all' || d.category === room.settings.drawCategory
    );
    const basePool = pool.length >= 3 ? pool : DRAW_PROMPTS;
    const choices = shuffleArray(basePool).slice(0, 3);
    room.drawChoiceOptions = choices.length >= 3 ? choices : room.drawPrompts.slice(offset, offset + 3);
    room.status = 'draw_choosing';
    const chooseMs = 15000;
    room.roundEndsAt = room.roundStartedAt + chooseMs;

    const drawer = room.players.get(room.drawerId);
    addSystemMessage(room, `Раунд ${roundIndex + 1}: ${drawer?.name ?? 'участник'} выбирает слово из 3 вариантов…`);

    room.roundTimer = setTimeout(() => {
      if (room.status === 'draw_choosing' && room.drawChoiceOptions.length > 0) {
        activateDrawRound(room, room.drawChoiceOptions[0]);
      }
    }, chooseMs);

    broadcastRoomState(room);
    return;
  }

  if (mode === 'draw_custom') {
    const playerIds = Array.from(room.players.values())
      .filter((p) => p.connected)
      .map((p) => p.id);
    const allIds = playerIds.length > 0 ? playerIds : Array.from(room.players.keys());
    room.drawerId = allIds[roundIndex % allIds.length] || room.hostId;
    room.strokes = [];
    room.guessedPlayerIds = new Set();
    room.drawRevealedIndices = new Set();
    room.activeDrawPrompt = null;
    room.drawChoiceOptions = [];
    room.status = 'draw_choosing';
    const chooseMs = 25000;
    room.roundEndsAt = room.roundStartedAt + chooseMs;

    const drawer = room.players.get(room.drawerId);
    addSystemMessage(room, `Раунд ${roundIndex + 1}: ${drawer?.name ?? 'участник'} придумывает своё слово…`);

    room.roundTimer = setTimeout(() => {
      if (room.status === 'draw_choosing') {
        const fallback = shuffleArray(DRAW_PROMPTS)[0];
        activateDrawRound(room, {
          ...fallback,
          categoryLabel: 'Своё слово (автовыбор)',
          hint: '',
        });
      }
    }, chooseMs);

    broadcastRoomState(room);
    return;
  }

  room.status = 'playing';
  room.roundEndsAt = room.roundStartedAt + durationMs;

  if (mode === 'word_guess') {
    room.wordSharedRevealed = new Set();
    room.wordSolvedByIds = new Set();
    addSystemMessage(room, `Раунд ${roundIndex + 1}: новое математическое понятие!`);
    room.hintTimer = setInterval(() => {
      if (room.status === 'playing') {
        broadcastRoomState(room);
      }
    }, Math.max(3000, Math.floor(durationMs * 0.15)));
  }

  room.roundTimer = setTimeout(() => {
    if (isQuestMode(mode)) {
      handleEscapeRoomTimeout(room);
    } else {
      endRoundWithReveal(room);
    }
  }, durationMs);

  if (isQuestMode(mode) && room.settings.timePerRoundSec >= 75) {
    // Schedule at most one themed event ~48–68 seconds in (and skip occasionally so it isn't predictable)
    const shouldFire = roundIndex === 0 ? true : crypto.randomInt(0, 100) < 70;
    if (shouldFire) {
      const eventDelayMs = (48 + crypto.randomInt(0, 21)) * 1000;
      scheduleNextEscapeAlarm(room, eventDelayMs);
    }
  }

  broadcastRoomState(room);
}

function handleEscapeRoomTimeout(room: InternalRoom) {
  clearRoomTimers(room);
  if (room.status !== 'playing') return;

  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.questLivesLeft = Math.max(0, room.questLivesLeft - 1);
  if (room.questLivesLeft <= 0) {
    room.escapeActiveObjectId = null;
    room.questOutcome = 'failed';
    room.escapeLastAction = {
      id: generateId('act'),
      text: 'Время истекло! Все жизни отряда исчерпаны.',
      tone: 'error',
      timestamp: Date.now(),
    };
    addSystemMessage(room, '☠️ Время вышло и жизни закончились — побег провален!');
    finishMatch(room);
    return;
  }

  const bonusMs = 60000;
  room.roundEndsAt = Date.now() + bonusMs;
  room.escapeLastAction = {
    id: generateId('act'),
    text: `Время вышло! −1 жизнь отряда (осталось ❤️ ${room.questLivesLeft}), дано +60 сек.`,
    tone: 'error',
    timestamp: Date.now(),
  };
  addSystemMessage(
    room,
    `⏰ Время в комнате истекло! −1 жизнь отряда (осталось ❤️ ${room.questLivesLeft}), включено 60 сек аварийного питания.`
  );
  room.roundTimer = setTimeout(() => {
    handleEscapeRoomTimeout(room);
  }, bonusMs);
  broadcastRoomState(room);
}

function endRoundWithReveal(room: InternalRoom, winnerId?: string) {
  clearRoomTimers(room);
  if (room.status === 'finished') return;

  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.status = 'round_reveal';
  const mode = room.settings.mode;
  let survivalGameOver = false;

  if (mode === 'sync_blitz') {
    const q = room.questions[room.currentRound];
    const playerResults: Record<string, { answered: boolean; correct: boolean; choice?: string }> = {};
    for (const p of room.players.values()) {
      const answered = p.answeredCurrentRound && p.syncChoice != null;
      const correct = answered && q ? p.syncChoice === q.correctAnswer : false;
      if (answered) {
        if (correct) {
          p.streak += 1;
          const bonus = room.settings.streakBonus && p.streak >= 2 ? 2 : 0;
          p.score += room.settings.correctPoints + bonus;
          p.correctCount += 1;
        } else {
          p.streak = 0;
          p.wrongCount += 1;
          p.score += room.settings.wrongPenalty;
        }
        p.lastAnswerCorrect = correct;
      } else {
        p.streak = 0;
        p.wrongCount += 1;
        p.score += room.settings.timeoutPenalty;
        p.lastAnswerCorrect = false;
      }
      playerResults[p.id] = { answered, correct, choice: p.syncChoice ?? undefined };
    }
    room.reveal = {
      correctAnswer: q?.correctAnswer ?? '',
      explanation: q?.explanation,
      playerResults,
    };
  } else if (mode === 'survival_knockout') {
    const q = room.questions[room.currentRound];
    const playerResults: Record<string, { answered: boolean; correct: boolean; choice?: string }> = {};
    const totalPlayersAtTable = Array.from(room.players.values()).filter((p) => p.connected).length;

    for (const p of room.players.values()) {
      if (p.eliminated) continue;
      const answered = p.answeredCurrentRound && p.syncChoice != null;
      const correct = answered && q ? p.syncChoice === q.correctAnswer : false;
      if (answered && correct) {
        p.streak += 1;
        const bonus = room.settings.streakBonus && p.streak >= 2 ? 2 : 0;
        p.score += room.settings.correctPoints + bonus;
        p.correctCount += 1;
        p.lastAnswerCorrect = true;
      } else {
        p.streak = 0;
        p.wrongCount += 1;
        p.score += answered ? room.settings.wrongPenalty : room.settings.timeoutPenalty;
        p.lives = Math.max(0, p.lives - 1);
        p.lastAnswerCorrect = false;
        if (p.lives <= 0) {
          p.eliminated = true;
          addSystemMessage(room, `💥 ${p.name} потерял все жизни и выбыл из игры!`);
        }
      }
      playerResults[p.id] = { answered, correct, choice: p.syncChoice ?? undefined };
    }

    const aliveConnected = Array.from(room.players.values()).filter(
      (p) => p.connected && !p.eliminated
    );
    if (
      (totalPlayersAtTable >= 2 && aliveConnected.length <= 1) ||
      aliveConnected.length === 0
    ) {
      survivalGameOver = true;
      if (aliveConnected.length === 1) {
        aliveConnected[0].score += 10;
        addSystemMessage(room, `🏆 ${aliveConnected[0].name} стал последним выжившим (+10 б.)!`);
      }
    }

    room.reveal = {
      correctAnswer: q?.correctAnswer ?? '',
      explanation: q?.explanation,
      playerResults,
    };
  } else if (mode === 'true_false_blitz') {
    const tf = room.trueFalseItems[room.currentRound];
    const expectedChoice = tf?.isTrue ? 'true' : 'false';
    const playerResults: Record<string, { answered: boolean; correct: boolean; choice?: string }> = {};

    for (const p of room.players.values()) {
      const answered = p.answeredCurrentRound && p.syncChoice != null;
      const correct = answered && tf ? p.syncChoice === expectedChoice : false;
      if (answered) {
        if (correct) {
          p.streak += 1;
          const bonus = room.settings.streakBonus && p.streak >= 2 ? 2 : 0;
          p.score += room.settings.correctPoints + bonus;
          p.correctCount += 1;
        } else {
          p.streak = 0;
          p.wrongCount += 1;
          p.score += room.settings.wrongPenalty;
        }
        p.lastAnswerCorrect = correct;
      } else {
        p.streak = 0;
        p.wrongCount += 1;
        p.score += room.settings.timeoutPenalty;
        p.lastAnswerCorrect = false;
      }
      playerResults[p.id] = { answered, correct, choice: p.syncChoice ?? undefined };
    }

    room.reveal = {
      correctAnswer: tf?.isTrue ? 'Правда' : 'Миф',
      explanation: tf?.explanation,
      playerResults,
    };
  } else if (mode === 'open_duel') {
    const q = room.questions[room.currentRound];
    const winner = winnerId ? room.players.get(winnerId) : undefined;
    if (!winner && room.settings.timeoutPenalty < 0) {
      for (const p of room.players.values()) {
        if (p.connected) {
          p.score += room.settings.timeoutPenalty;
        }
      }
    }
    room.reveal = {
      correctAnswer: q?.correctAnswer ?? '',
      explanation: q?.explanation,
      winnerId: winner?.id,
      winnerName: winner?.name,
    };
  } else if (mode === 'draw_guess' || mode === 'draw_custom') {
    const prompt = room.activeDrawPrompt;
    if (room.settings.timeoutPenalty < 0) {
      for (const p of room.players.values()) {
        if (p.connected && p.id !== room.drawerId && !room.guessedPlayerIds.has(p.id)) {
          p.score += room.settings.timeoutPenalty;
        }
      }
    }
    if (prompt) {
      for (let i = 0; i < prompt.word.length; i++) {
        room.drawRevealedIndices.add(i);
      }
    }
    room.reveal = {
      correctAnswer: prompt?.word.toUpperCase() ?? '',
      explanation: prompt?.hint,
    };
  } else if (mode === 'word_guess') {
    const w = room.wordItems[room.currentRound];
    const winner = winnerId ? room.players.get(winnerId) : undefined;
    if (!winner && room.settings.timeoutPenalty < 0) {
      for (const p of room.players.values()) {
        if (p.connected && !p.wordSolved) {
          p.score += room.settings.timeoutPenalty;
        }
      }
    }
    if (w) {
      for (const ch of w.word) {
        room.wordSharedRevealed.add(ch.replace(/Ё/g, 'Е'));
      }
      for (const p of room.players.values()) {
        for (const ch of w.word) {
          p.wordRevealedSet.add(ch.replace(/Ё/g, 'Е'));
        }
      }
    }
    room.reveal = {
      correctAnswer: w?.word ?? '',
      explanation: w?.clue1,
      winnerId: winner?.id,
      winnerName: winner?.name,
    };
  } else if (isQuestMode(mode)) {
    const er = room.escapeRooms[room.currentRound];
    const doorObj = er?.objects.find((o) => o.kind === 'exit_door');
    const unlockedByTeam = Boolean(doorObj && room.escapeOpenedIds.has(doorObj.id));

    if (unlockedByTeam && room.currentRound + 1 >= room.totalRounds) {
      room.questOutcome = 'victory';
    }

    const notesSummary = (er?.objects || [])
      .filter((o) => o.noteData)
      .map((o) => `${o.noteData!.badge}: ${o.noteData!.explanation}`)
      .join(' · ');

    room.reveal = {
      correctAnswer: doorObj?.lockCode ? `Код двери: ${doorObj.lockCode}` : 'Дверь открыта',
      explanation: notesSummary || undefined,
      questTeamSuccess: unlockedByTeam || room.questLivesLeft > 0,
      questOutcomeText: er?.successOutcome,
      questLifeLost: false,
    };
  } else if (mode === 'bomb_defusal') {
    const defused =
      room.bombOutcome === 'defused' ||
      (room.bombModules.length > 0 && room.bombModules.every((m) => room.bombDefusedIds.has(m.id)));
    room.bombOutcome = defused ? 'defused' : 'exploded';

    const summary = room.bombModules
      .map((m) => `${m.serialTag}: ответ ${m.answerKey} (${m.explanation})`)
      .join(' · ');

    room.reveal = {
      correctAnswer: defused ? 'Бомба обезврежена!' : 'Бомба взорвалась!',
      explanation: summary || undefined,
      bombOutcome: room.bombOutcome,
    };
  }

  broadcastRoomState(room);

  // If bomb defusal is single-bomb or final round, move cleanly to cinematic ending; else brief reveal
  const isFinalCoopRound =
    isCoopMode(mode) &&
    (room.currentRound + 1 >= room.totalRounds ||
      (mode === 'bomb_defusal' && room.bombOutcome === 'exploded'));

  const revealDuration = isFinalCoopRound
    ? 2200
    : isQuestMode(mode)
      ? 4500
      : mode === 'bomb_defusal' || mode === 'sync_blitz' || mode === 'survival_knockout' || mode === 'true_false_blitz'
        ? 4200
        : 3200;
  room.revealTimer = setTimeout(() => {
    if (room.status === 'round_reveal') {
      if (survivalGameOver || (mode === 'bomb_defusal' && room.bombOutcome === 'exploded')) {
        finishMatch(room);
      } else {
        beginRound(room, room.currentRound + 1);
      }
    }
  }, revealDuration);
}

function finishMatch(room: InternalRoom) {
  clearRoomTimers(room);
  room.escapeAlarm = null;
  room.escapeAlarmRemainingMs = 0;
  room.status = 'finished';
  if (isQuestMode(room.settings.mode) && room.questOutcome === 'active') {
    room.questOutcome = room.questLivesLeft > 0 ? 'victory' : 'failed';
  }
  addSystemMessage(
    room,
    isCoopMode(room.settings.mode)
      ? 'Операция завершена! Смотрите финал миссии.'
      : 'Матч завершён! Итоги опубликованы в таблице лидеров.'
  );
  broadcastRoomState(room);
}

function pauseMatch(room: InternalRoom) {
  if (room.status !== 'playing') return;
  const remaining = Math.max(1000, room.roundEndsAt - Date.now());
  if (room.escapeAlarm) {
    room.escapeAlarmRemainingMs = Math.max(2000, room.escapeAlarm.endsAt - Date.now());
  }
  clearRoomTimers(room);
  room.pauseRemainingMs = remaining;
  room.status = 'paused';
  addSystemMessage(room, 'Хост поставил игру на паузу.');
  broadcastRoomState(room);
}

function resumeMatch(room: InternalRoom) {
  if (room.status !== 'paused') return;
  const remaining = Math.max(1000, room.pauseRemainingMs || 15000);
  room.pauseRemainingMs = 0;
  room.status = 'playing';
  room.roundEndsAt = Date.now() + remaining;

  room.roundTimer = setTimeout(() => {
    if (room.settings.mode === 'speed_quiz') {
      finishMatch(room);
    } else if (isQuestMode(room.settings.mode)) {
      handleEscapeRoomTimeout(room);
    } else {
      endRoundWithReveal(room);
    }
  }, remaining);

  if (isQuestMode(room.settings.mode)) {
    if (room.escapeAlarm && room.escapeAlarmRemainingMs > 0) {
      const alarmLeft = Math.max(2000, room.escapeAlarmRemainingMs);
      room.escapeAlarm.endsAt = Date.now() + alarmLeft;
      room.alarmTimer = setTimeout(() => {
        room.alarmTimer = null;
        handleEscapeAlarmTimeout(room);
      }, alarmLeft);
    }
  }

  addSystemMessage(room, 'Игра продолжена!');
  broadcastRoomState(room);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, roomsCount: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false, message: 'Комната с таким кодом не найдена' });
      return;
    }
    res.json({
      exists: true,
      code: room.code,
      status: room.status,
      mode: room.settings.mode,
      playerCount: room.players.size,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let attachedRoomCode: string | null = null;
    let attachedPlayerId: string | null = null;

    ws.on('message', (raw) => {
      let parsed: { event?: string; data?: Record<string, unknown> };
      try {
        parsed = JSON.parse(raw.toString());
      } catch {
        return;
      }

      const event = parsed.event;
      const data = parsed.data || {};

      if (event === 'room:create') {
        const code = generateRoomCode();
        const playerId = generateId('p');
        const playerToken = generateId('tok');
        const settings = sanitizeSettings(data.settings as Partial<RoomSettings>);

        const hostPlayer: InternalPlayer = {
          id: playerId,
          token: playerToken,
          ws,
          name: sanitizeName(data.playerName),
          color: sanitizeColor(data.playerColor),
          animal: sanitizeAnimal(data.playerAnimal),
          isHost: true,
          connected: true,
          score: 0,
          correctCount: 0,
          wrongCount: 0,
          streak: 0,
          totalTimeMs: 0,
          speedIndex: 0,
          speedFinished: false,
          speedQuestionEndsAt: 0,
          answeredCurrentRound: false,
          lastAnswerCorrect: null,
          cooldownUntil: 0,
          lives: settings.survivalLives,
          eliminated: false,
          wordRevealedSet: new Set(),
          wordRevealedLetters: [],
          wordMistakes: 0,
          wordSolved: false,
        };

        const room: InternalRoom = {
          code,
          status: 'lobby',
          settings,
          hostId: playerId,
          players: new Map([[playerId, hostPlayer]]),
          currentRound: 0,
          totalRounds: settings.roundsCount,
          roundStartedAt: 0,
          roundEndsAt: 0,
          pauseRemainingMs: 0,
          questions: [],
          usedQuestionIds: new Set(),
          trueFalseItems: [],
          drawPrompts: [],
          wordItems: [],
          escapeRooms: [],
          escapeActiveObjectId: null,
          escapeOpenedIds: new Set(),
          escapeInventory: [],
          escapeNoteDrafts: new Map(),
          escapeLockVotes: new Map(),
          escapeLastAction: null,
          escapeAlarm: null,
          escapeAlarmRemainingMs: 0,
          escapeAlarmsFiredThisRoom: 0,
          usedAlarmIds: new Set(),
          questLivesLeft: settings.questLives,
          questOutcome: null,
          usedBombModuleIds: new Set(),
          usedBombTaskIds: new Set(),
          bombSapperId: null,
          bombExpertId: null,
          bombRoles: new Map(),
          bombCasing: null,
          bombModules: [],
          bombCodonTable: null,
          bombManual: null,
          bombMathNotes: new Map(),
          bombDefusedIds: new Set(),
          bombFailedCounts: new Map(),
          bombActiveModuleIndex: 0,
          bombStrikesLeft: settings.bombStrikes,
          bombLastActionText: null,
          bombLastActionTone: null,
          bombOutcome: null,
          drawerId: null,
          drawChoiceOptions: [],
          activeDrawPrompt: null,
          strokes: [],
          guessedPlayerIds: new Set(),
          drawRevealedIndices: new Set(),
          wordSharedRevealed: new Set(),
          wordSolvedByIds: new Set(),
          reveal: null,
          messages: [],
          roundTimer: null,
          hintTimer: null,
          revealTimer: null,
          alarmTimer: null,
          createdAt: Date.now(),
        };

        addSystemMessage(room, `Комната ${code} создана. Поделитесь кодом с другими участниками.`);
        rooms.set(code, room);
        attachedRoomCode = code;
        attachedPlayerId = playerId;

        sendToPlayer(hostPlayer, 'session:joined', {
          code,
          playerId,
          playerToken,
        });
        broadcastRoomState(room);
        return;
      }

      if (event === 'room:join') {
        const code = String(data.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          ws.send(
            JSON.stringify({
              event: 'room:error',
              data: { message: 'Комната с таким кодом не найдена. Проверьте код доступа.' },
            })
          );
          return;
        }

        const existingToken = typeof data.playerToken === 'string' ? data.playerToken : null;
        let player: InternalPlayer | undefined;
        if (existingToken) {
          for (const candidate of room.players.values()) {
            if (candidate.token === existingToken) {
              player = candidate;
              break;
            }
          }
        }

        if (player) {
          player.ws = ws;
          player.connected = true;
          if (typeof data.playerName === 'string' && data.playerName.trim()) {
            player.name = sanitizeName(data.playerName);
          }
          if (data.playerColor) {
            player.color = sanitizeColor(data.playerColor);
          }
          if (data.playerAnimal) {
            player.animal = sanitizeAnimal(data.playerAnimal);
          }
        } else {
          const playerId = generateId('p');
          const playerToken = generateId('tok');
          player = {
            id: playerId,
            token: playerToken,
            ws,
            name: sanitizeName(data.playerName),
            color: sanitizeColor(data.playerColor),
            animal: sanitizeAnimal(data.playerAnimal),
            isHost: false,
            connected: true,
            score: 0,
            correctCount: 0,
            wrongCount: 0,
            streak: 0,
            totalTimeMs: 0,
            speedIndex: 0,
            speedFinished: false,
            speedQuestionEndsAt: 0,
            answeredCurrentRound: false,
            lastAnswerCorrect: null,
            cooldownUntil: 0,
            lives: room.settings.survivalLives,
            eliminated: false,
            wordRevealedSet: new Set(),
            wordRevealedLetters: [],
            wordMistakes: 0,
            wordSolved: false,
          };
          room.players.set(playerId, player);
          addSystemMessage(room, `${player.name} присоединился к комнате.`);
        }

        attachedRoomCode = code;
        attachedPlayerId = player.id;

        sendToPlayer(player, 'session:joined', {
          code,
          playerId: player.id,
          playerToken: player.token,
        });
        broadcastRoomState(room);
        return;
      }

      if (!attachedRoomCode || !attachedPlayerId) return;
      const room = rooms.get(attachedRoomCode);
      if (!room) return;
      const player = room.players.get(attachedPlayerId);
      if (!player) return;

      // Host-only controls
      const isHost = player.id === room.hostId;

      if (event === 'room:update_settings' && isHost && room.status === 'lobby') {
        room.settings = sanitizeSettings(data.settings as Partial<RoomSettings>);
        room.totalRounds = room.settings.roundsCount;
        broadcastRoomState(room);
        return;
      }

      if (event === 'player:set_animal' && room.status === 'lobby') {
        player.animal = sanitizeAnimal(data.animal);
        broadcastRoomState(room);
        return;
      }

      if (event === 'game:start' && isHost) {
        if (room.settings.mode === 'bomb_defusal') {
          const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
          if (connectedCount < 2) {
            sendToPlayer(player, 'room:error', {
              message:
                'Для режима «Обезвреживание бомбы» нужно минимум 2 игрока. Пригласите участников по коду или QR-коду!',
            });
            return;
          }
        }
        startMatch(room);
        return;
      }

      if (event === 'game:pause' && isHost) {
        pauseMatch(room);
        return;
      }

      if (event === 'game:resume' && isHost) {
        resumeMatch(room);
        return;
      }

      if (event === 'game:next' && isHost) {
        if (room.status === 'countdown') {
          activateMatchAfterCountdown(room);
        } else if (room.settings.mode === 'speed_quiz') {
          finishMatch(room);
        } else if (room.status === 'draw_choosing') {
          if (room.settings.mode === 'draw_guess' && room.drawChoiceOptions.length > 0) {
            activateDrawRound(room, room.drawChoiceOptions[0]);
          } else {
            const fallback = shuffleArray(DRAW_PROMPTS)[0];
            activateDrawRound(room, { ...fallback, categoryLabel: 'Своё слово', hint: '' });
          }
        } else if (room.status === 'playing') {
          endRoundWithReveal(room);
        } else if (room.status === 'round_reveal') {
          if (
            isQuestMode(room.settings.mode) &&
            (room.questLivesLeft <= 0 || room.questOutcome === 'failed')
          ) {
            finishMatch(room);
          } else {
            beginRound(room, room.currentRound + 1);
          }
        }
        return;
      }

      if (event === 'game:end' && isHost) {
        finishMatch(room);
        return;
      }

      if (event === 'game:restart' && isHost) {
        clearRoomTimers(room);
        room.status = 'lobby';
        room.currentRound = 0;
        room.reveal = null;
        room.strokes = [];
        room.activeDrawPrompt = null;
        room.drawChoiceOptions = [];
        room.escapeActiveObjectId = null;
        room.escapeOpenedIds = new Set();
        room.escapeInventory = [];
        room.escapeNoteDrafts = new Map();
        room.escapeLockVotes = new Map();
        room.escapeLastAction = null;
        room.escapeAlarm = null;
        room.escapeAlarmRemainingMs = 0;
        room.escapeAlarmsFiredThisRoom = 0;
        room.questLivesLeft = room.settings.questLives;
        room.questOutcome = null;
        room.bombSapperId = null;
        room.bombExpertId = null;
        room.bombRoles = new Map();
        room.bombCasing = null;
        room.bombModules = [];
        room.bombCodonTable = null;
        room.bombManual = null;
        room.bombMathNotes = new Map();
        room.bombDefusedIds = new Set();
        room.bombFailedCounts = new Map();
        room.bombActiveModuleIndex = 0;
        room.bombStrikesLeft = room.settings.bombStrikes;
        room.bombLastActionText = null;
        room.bombLastActionTone = null;
        room.bombOutcome = null;
        for (const p of room.players.values()) {
          p.score = 0;
          p.correctCount = 0;
          p.wrongCount = 0;
          p.streak = 0;
          p.totalTimeMs = 0;
          p.speedIndex = 0;
          p.speedFinished = false;
          p.answeredCurrentRound = false;
          p.lastAnswerCorrect = null;
          p.lives = room.settings.survivalLives;
          p.eliminated = false;
          p.wordMistakes = 0;
          p.wordSolved = false;
          p.wordRevealedSet = new Set();
        }
        addSystemMessage(room, 'Хост вернул комнату в лобби для новой игры.');
        broadcastRoomState(room);
        return;
      }

      if (event === 'player:kick' && isHost) {
        const targetId = String(data.targetId || '');
        if (targetId && targetId !== room.hostId && room.players.has(targetId)) {
          const target = room.players.get(targetId)!;
          sendToPlayer(target, 'room:kicked', { message: 'Хост исключил вас из комнаты.' });
          target.ws?.close();
          room.players.delete(targetId);
          addSystemMessage(room, `${target.name} исключён из комнаты.`);
          broadcastRoomState(room);
        }
        return;
      }

      if (event === 'chat:send') {
        const text = typeof data.text === 'string' ? data.text.trim().slice(0, 160) : '';
        if (!text) return;
        room.messages.push({
          id: generateId('msg'),
          playerId: player.id,
          playerName: player.name,
          playerColor: player.color,
          text,
          isCorrect: false,
          timestamp: Date.now(),
        });
        if (room.messages.length > 60) room.messages = room.messages.slice(-60);
        broadcastRoomState(room);
        return;
      }

      // PRE-ROUND DRAW CHOOSING ACTIONS
      if (room.status === 'draw_choosing' && player.id === room.drawerId) {
        if (event === 'draw:choose_word' && room.settings.mode === 'draw_guess') {
          const promptId = String(data.promptId || '');
          const chosen = room.drawChoiceOptions.find((c) => c.id === promptId);
          if (chosen) {
            activateDrawRound(room, chosen);
          }
          return;
        }
        if (event === 'draw:set_custom_word' && room.settings.mode === 'draw_custom') {
          const rawWord = String(data.word || '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 32);
          if (rawWord.length < 2) {
            sendToPlayer(player, 'word:feedback', {
              correct: false,
              message: 'Слово должно содержать хотя бы 2 символа.',
            });
            return;
          }
          activateDrawRound(room, {
            id: `custom_${Date.now()}`,
            word: rawWord,
            category: 'algebra',
            categoryLabel: 'Своё слово',
            hint: 'Рисуйте без букв и цифр — буквы открываются автоматически по таймеру',
          });
          return;
        }
      }

      // Active gameplay actions require playing status
      if (room.status !== 'playing') return;

      // MODE 1: SPEED QUIZ
      if (event === 'quiz:speed_answer' && room.settings.mode === 'speed_quiz') {
        if (player.speedFinished) return;
        const q = room.questions[player.speedIndex];
        if (!q) return;

        const choice = String(data.answer ?? '');
        const correct = choice === q.correctAnswer;
        if (correct) {
          player.streak += 1;
          const bonus = room.settings.streakBonus && player.streak >= 3 ? 2 : 0;
          player.score += room.settings.correctPoints + bonus;
          player.correctCount += 1;
        } else {
          player.streak = 0;
          player.wrongCount += 1;
          player.score += room.settings.wrongPenalty;
        }
        player.lastAnswerCorrect = correct;
        player.speedIndex += 1;

        if (player.speedIndex >= room.questions.length) {
          player.speedFinished = true;
          player.totalTimeMs = Date.now() - room.roundStartedAt;
          addSystemMessage(
            room,
            `${player.name} завершил гонку за ${(player.totalTimeMs / 1000).toFixed(1)} сек!`
          );
        } else if (room.settings.perQuestionTimerEnabled) {
          player.speedQuestionEndsAt = Date.now() + room.settings.timePerRoundSec * 1000;
        }

        // Send private feedback on whether last choice was right
        sendToPlayer(player, 'quiz:speed_feedback', {
          correct,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        });

        // If all connected players finished, end match early!
        const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
        if (connectedPlayers.length > 0 && connectedPlayers.every((p) => p.speedFinished)) {
          finishMatch(room);
        } else {
          broadcastRoomState(room);
        }
        return;
      }

      // MODE 2 & SURVIVAL & TRUE/FALSE BLITZ
      if (
        event === 'quiz:sync_answer' &&
        (room.settings.mode === 'sync_blitz' || room.settings.mode === 'survival_knockout')
      ) {
        if (player.eliminated || player.answeredCurrentRound) return;
        const choice = String(data.choice ?? '');
        player.syncChoice = choice;
        player.answeredCurrentRound = true;
        player.totalTimeMs += Date.now() - room.roundStartedAt;

        const connected = Array.from(room.players.values()).filter(
          (p) => p.connected && !p.eliminated
        );
        if (
          room.settings.earlyRevealOnAllAnswered &&
          connected.length > 0 &&
          connected.every((p) => p.answeredCurrentRound)
        ) {
          endRoundWithReveal(room);
        } else {
          broadcastRoomState(room);
        }
        return;
      }

      if (event === 'quiz:true_false_answer' && room.settings.mode === 'true_false_blitz') {
        if (player.answeredCurrentRound) return;
        const choice = data.choice === 'true' ? 'true' : 'false';
        player.syncChoice = choice;
        player.answeredCurrentRound = true;
        player.totalTimeMs += Date.now() - room.roundStartedAt;

        const connected = Array.from(room.players.values()).filter((p) => p.connected);
        if (
          room.settings.earlyRevealOnAllAnswered &&
          connected.length > 0 &&
          connected.every((p) => p.answeredCurrentRound)
        ) {
          endRoundWithReveal(room);
        } else {
          broadcastRoomState(room);
        }
        return;
      }

      // INTERACTIVE ESCAPE ROOM QUESTS (all 4 Escape Room quests)
      if (isQuestMode(room.settings.mode)) {
        // Dynamic timed room alarm answer (any player can solve quickly to stop the alarm!)
        if (event === 'escape:alarm_answer') {
          if (!room.escapeAlarm) return;
          const choice = String(data.choice ?? '').trim();
          if (!choice) return;

          if (room.alarmTimer) {
            clearTimeout(room.alarmTimer);
            room.alarmTimer = null;
          }

          const alarm = room.escapeAlarm;
          room.escapeAlarm = null;
          room.escapeAlarmRemainingMs = 0;

          if (choice === alarm.correctAnswer) {
            player.correctCount += 1;
            player.lastAnswerCorrect = true;
            room.escapeLastAction = {
              id: generateId('act'),
              text: `${player.name} остановил событие «${alarm.title}»!`,
              tone: 'success',
              timestamp: Date.now(),
            };
            addSystemMessage(
              room,
              `✅ ${player.name} быстро снял угрозу «${alarm.title}» (ответ ${alarm.correctAnswer})!`
            );
            broadcastRoomState(room);
          } else {
            player.wrongCount += 1;
            player.lastAnswerCorrect = false;
            room.questLivesLeft = Math.max(0, room.questLivesLeft - 1);

            if (room.questLivesLeft <= 0) {
              room.escapeActiveObjectId = null;
              room.questOutcome = 'failed';
              room.escapeLastAction = {
                id: generateId('act'),
                text: `${player.name} ошибся при снятии угрозы — жизни отряда закончились!`,
                tone: 'error',
                timestamp: Date.now(),
              };
              addSystemMessage(room, '☠️ Ошибка при снятии угрозы — все жизни отряда закончились!');
              finishMatch(room);
              return;
            }

            room.escapeLastAction = {
              id: generateId('act'),
              text: `Неверный ответ (${choice})! Правильно: ${alarm.correctAnswer}. −1 жизнь (❤️ ${room.questLivesLeft}).`,
              tone: 'error',
              timestamp: Date.now(),
            };
            addSystemMessage(
              room,
              `💥 ${player.name} ввёл ${choice} — −1 жизнь (осталось ❤️ ${room.questLivesLeft}).`
            );
            broadcastRoomState(room);
          }
          return;
        }

        const er = room.escapeRooms[room.currentRound];
        if (!er) return;

        const isObjVisible = (objId: string) => {
          const target = er.objects.find((o) => o.id === objId);
          if (!target) return false;
          return (
            target.visibleInitially ||
            (target.revealedByObjectId ? room.escapeOpenedIds.has(target.revealedByObjectId) : false)
          );
        };

        // Host controls which clue / puzzle / lock is focused for the team
        if (event === 'escape:focus') {
          if (!isHost) return;
          const objectId = typeof data.objectId === 'string' ? data.objectId : null;
          if (!objectId) {
            room.escapeActiveObjectId = null;
            broadcastRoomState(room);
            return;
          }
          const obj = er.objects.find((o) => o.id === objectId);
          if (!obj || !isObjVisible(obj.id)) return;
          room.escapeActiveObjectId = obj.id;
          broadcastRoomState(room);
          return;
        }

        // Only the host interacts with room furniture, pickups, and tools
        if (event === 'escape:interact') {
          if (!isHost) return;
          const objectId = String(data.objectId || '');
          const useItemId = typeof data.useItemId === 'string' ? data.useItemId : undefined;
          const obj = er.objects.find((o) => o.id === objectId);
          if (!obj || !isObjVisible(obj.id)) return;

          if (obj.kind === 'item' && obj.itemData) {
            if (!room.escapeOpenedIds.has(obj.id)) {
              room.escapeOpenedIds.add(obj.id);
              if (!room.escapeInventory.some((i) => i.itemId === obj.itemData!.itemId)) {
                room.escapeInventory.push(obj.itemData);
              }
              room.escapeLastAction = {
                id: generateId('act'),
                text: `Ведущий подобрал предмет: ${obj.itemData.name}`,
                tone: 'success',
                timestamp: Date.now(),
              };
              addSystemMessage(room, `🧰 Ведущий ${player.name} нашёл: ${obj.itemData.name}.`);
              broadcastRoomState(room);
            }
            return;
          }

          if (obj.kind === 'container' || obj.kind === 'uv_surface') {
            if (room.escapeOpenedIds.has(obj.id)) return;
            if (obj.lockedUntilObjectId && !room.escapeOpenedIds.has(obj.lockedUntilObjectId)) {
              const blocker = er.objects.find((o) => o.id === obj.lockedUntilObjectId);
              room.escapeLastAction = {
                id: generateId('act'),
                text: `Заблокировано! Сначала решите: ${blocker?.label || 'другой узел'}`,
                tone: 'info',
                timestamp: Date.now(),
              };
              broadcastRoomState(room);
              return;
            }
            if (obj.lockCode) {
              // Locked containers open via escape:lock_vote; focus for team
              room.escapeActiveObjectId = obj.id;
              broadcastRoomState(room);
              return;
            }
            if (obj.requiresItemId) {
              const teamHasItem = room.escapeInventory.some((i) => i.itemId === obj.requiresItemId);
              if (!teamHasItem || (useItemId && useItemId !== obj.requiresItemId)) {
                room.escapeLastAction = {
                  id: generateId('act'),
                  text: `Не подходит! Нужен предмет: ${obj.requiresItemLabel || obj.requiresItemId}`,
                  tone: 'info',
                  timestamp: Date.now(),
                };
                broadcastRoomState(room);
                return;
              }
              if (!useItemId) {
                room.escapeLastAction = {
                  id: generateId('act'),
                  text: `Выберите «${obj.requiresItemLabel || 'предмет'}» в инвентаре и примените`,
                  tone: 'info',
                  timestamp: Date.now(),
                };
                broadcastRoomState(room);
                return;
              }
            }

            room.escapeOpenedIds.add(obj.id);
            const revealedObjs = er.objects.filter((o) => o.revealedByObjectId === obj.id);
            const revealedNames = revealedObjs.map((o) => o.label).join(', ');
            room.escapeLastAction = {
              id: generateId('act'),
              text: revealedNames
                ? `${obj.label}: обнаружено (${revealedNames})`
                : `${obj.label} открыто`,
              tone: 'success',
              timestamp: Date.now(),
            };
            addSystemMessage(
              room,
              revealedNames
                ? `🔎 Ведущий открыл «${obj.label}» — внутри: ${revealedNames}!`
                : `🔎 Ведущий открыл «${obj.label}».`
            );
            broadcastRoomState(room);
            return;
          }
          return;
        }

        // Any team member can jot down digit drafts on discovered clues or puzzles
        if (event === 'escape:set_draft') {
          const noteId = String(data.noteId || '');
          const digit = String(data.digit || '')
            .replace(/[^0-9?]/g, '')
            .slice(0, 2);
          const noteObj = er.objects.find(
            (o) => o.id === noteId && (o.kind === 'note' || o.kind === 'puzzle')
          );
          if (!noteObj || !isObjVisible(noteObj.id)) return;

          if (digit) {
            room.escapeNoteDrafts.set(noteId, digit);
          } else {
            room.escapeNoteDrafts.delete(noteId);
          }
          broadcastRoomState(room);
          return;
        }

        const evaluateTargetVote = (targetObj: typeof er.objects[number], votesMap: Map<string, string>) => {
          const counts = new Map<string, number>();
          for (const c of votesMap.values()) {
            counts.set(c, (counts.get(c) || 0) + 1);
          }
          let maxCount = -1;
          let tiedCodes: string[] = [];
          for (const [c, cnt] of counts.entries()) {
            if (cnt > maxCount) {
              maxCount = cnt;
              tiedCodes = [c];
            } else if (cnt === maxCount) {
              tiedCodes.push(c);
            }
          }
          let chosenCode = tiedCodes[0] || '';
          if (tiedCodes.length > 1) {
            const hostCode = votesMap.get(room.hostId);
            if (hostCode && tiedCodes.includes(hostCode)) chosenCode = hostCode;
          }

          const expectedSolution = targetObj.lockCode ?? targetObj.puzzleSolution;
          const isCorrect = Boolean(expectedSolution && chosenCode === expectedSolution);

          if (isCorrect) {
            room.escapeOpenedIds.add(targetObj.id);
            room.escapeLockVotes.delete(targetObj.id);

            if (targetObj.puzzleData?.rewardDigit) {
              room.escapeNoteDrafts.set(targetObj.id, targetObj.puzzleData.rewardDigit);
            }

            for (const p of room.players.values()) {
              const pVote = votesMap.get(p.id);
              if (pVote === expectedSolution) {
                p.correctCount += 1;
                p.lastAnswerCorrect = true;
              }
            }

            const titleLabel =
              targetObj.lockTitle || targetObj.puzzleData?.title || targetObj.label;
            const digitNote = targetObj.puzzleData?.rewardDigit
              ? ` Получена цифра: ${targetObj.puzzleData.rewardDigit}!`
              : '';

            room.escapeLastAction = {
              id: generateId('act'),
              text: targetObj.puzzleData
                ? `Механизм «${titleLabel}» решён!${digitNote}`
                : `Замок «${titleLabel}» открыт кодом ${chosenCode}!`,
              tone: 'success',
              lockId: targetObj.id,
              timestamp: Date.now(),
            };
            addSystemMessage(
              room,
              targetObj.puzzleData
                ? `⚙️ Головоломка «${titleLabel}» решена командой!${digitNote}`
                : `🔓 Замок «${titleLabel}» взломан кодом ${chosenCode}!`
            );

            if (targetObj.kind === 'exit_door') {
              room.escapeActiveObjectId = null;
              endRoundWithReveal(room, player.id);
            } else {
              if (targetObj.kind === 'container') {
                room.escapeActiveObjectId = null;
              }
              broadcastRoomState(room);
            }
          } else {
            room.escapeLockVotes.delete(targetObj.id);
            room.questLivesLeft = Math.max(0, room.questLivesLeft - 1);

            for (const p of room.players.values()) {
              const pVote = votesMap.get(p.id);
              if (pVote != null && pVote !== expectedSolution) {
                p.wrongCount += 1;
                p.lastAnswerCorrect = false;
              }
            }

            const titleLabel =
              targetObj.lockTitle || targetObj.puzzleData?.title || targetObj.label;

            room.escapeLastAction = {
              id: generateId('act'),
              text:
                room.questLivesLeft <= 0
                  ? `Неверное решение на «${titleLabel}» — жизни отряда закончились!`
                  : `Ошибка на «${titleLabel}»! −1 жизнь (осталось ❤️ ${room.questLivesLeft}).`,
              tone: 'error',
              lockId: targetObj.id,
              timestamp: Date.now(),
            };
            addSystemMessage(
              room,
              `💥 Неверный ответ команды на «${titleLabel}»! −1 жизнь (осталось ❤️ ${room.questLivesLeft}).`
            );

            if (room.questLivesLeft <= 0) {
              room.escapeActiveObjectId = null;
              room.questOutcome = 'failed';
              finishMatch(room);
            } else {
              broadcastRoomState(room);
            }
          }
        };

        // Any team member can vote on numeric locks or interactive puzzles
        if (event === 'escape:lock_vote') {
          const lockObjectId = String(data.lockObjectId || '');
          const targetObj = er.objects.find(
            (o) => o.id === lockObjectId && (Boolean(o.lockCode) || Boolean(o.puzzleSolution))
          );
          if (!targetObj || !isObjVisible(targetObj.id) || room.escapeOpenedIds.has(targetObj.id)) {
            return;
          }

          let normalizedVote = '';
          if (targetObj.lockCode) {
            normalizedVote = String(data.code || '').replace(/\D/g, '');
            const expectedLen = targetObj.lockDigits || targetObj.lockCode.length;
            if (normalizedVote.length !== expectedLen) return;
          } else if (targetObj.puzzleData) {
            const raw = String(data.code || '').trim();
            if (!raw) return;
            if (targetObj.puzzleData.kind === 'circuit_logic') {
              normalizedVote = raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .sort()
                .join(',');
              if (!normalizedVote) return;
            } else {
              normalizedVote = raw;
            }
          }

          if (!normalizedVote) return;

          let lockMap = room.escapeLockVotes.get(targetObj.id);
          if (!lockMap) {
            lockMap = new Map();
            room.escapeLockVotes.set(targetObj.id, lockMap);
          }
          lockMap.set(player.id, normalizedVote);
          if (!player.answeredCurrentRound) {
            player.answeredCurrentRound = true;
            player.totalTimeMs += Date.now() - room.roundStartedAt;
          }

          const connected = Array.from(room.players.values()).filter((p) => p.connected);
          if (connected.length <= 1 || connected.every((p) => lockMap!.has(p.id))) {
            evaluateTargetVote(targetObj, lockMap);
          } else {
            broadcastRoomState(room);
          }
          return;
        }

        if (event === 'escape:lock_force' && isHost) {
          const lockObjectId = String(data.lockObjectId || '');
          const targetObj = er.objects.find(
            (o) => o.id === lockObjectId && (Boolean(o.lockCode) || Boolean(o.puzzleSolution))
          );
          if (!targetObj || room.escapeOpenedIds.has(targetObj.id)) return;
          const lockMap = room.escapeLockVotes.get(targetObj.id);
          if (!lockMap || lockMap.size === 0) return;
          evaluateTargetVote(targetObj, lockMap);
          return;
        }
        return;
      }

      // CO-OP BOMB DEFUSAL MODE
      if (room.settings.mode === 'bomb_defusal') {
        if (event === 'bomb:select_module') {
          if (player.id !== room.bombSapperId) return;
          const idx = Number(data.index);
          if (!Number.isInteger(idx) || idx < 0 || idx >= room.bombModules.length) return;
          room.bombActiveModuleIndex = idx;
          broadcastRoomState(room);
          return;
        }

        if (event === 'bomb:submit_math_note') {
          const role = room.bombRoles.get(player.id);
          if (role !== 'mathematician' && role !== 'instructor_math') return;
          const moduleId = String(data.moduleId || '');
          const cleanAnswer = String(data.answer ?? '')
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 24);
          if (!cleanAnswer) return;
          const mod = room.bombModules.find((m) => m.id === moduleId);
          if (!mod) return;

          room.bombMathNotes.set(mod.id, {
            moduleId: mod.id,
            serialTag: mod.serialTag,
            answer: cleanAnswer,
            authorName: player.name,
            timestamp: Date.now(),
          });

          room.messages.push({
            id: generateId('msg'),
            playerId: player.id,
            playerName: player.name,
            playerColor: player.color,
            text: `🧮 [${mod.serialTag}] Ответ: ${cleanAnswer}`,
            isCorrect: false,
            timestamp: Date.now(),
          });
          if (room.messages.length > 60) room.messages = room.messages.slice(-60);
          broadcastRoomState(room);
          return;
        }

        if (event === 'bomb:action') {
          // Only the designated Sapper can physically touch and disarm the bomb!
          if (player.id !== room.bombSapperId) {
            return;
          }
          const moduleId = String(data.moduleId || '');
          const actionId = String(data.actionId || '');
          const mod = room.bombModules.find((m) => m.id === moduleId);
          if (!mod || room.bombDefusedIds.has(mod.id)) return;

          const modIdx = room.bombModules.findIndex((m) => m.id === moduleId);
          if (modIdx >= 0) room.bombActiveModuleIndex = modIdx;

          if (actionId === mod.correctActionId) {
            room.bombDefusedIds.add(mod.id);
            player.correctCount += 1;
            player.lastAnswerCorrect = true;

            const allDefused = room.bombModules.every((m) => room.bombDefusedIds.has(m.id));

            room.bombLastActionText = `${player.name} обезвредил отсек ${mod.serialTag} «${mod.title}» (ответ ${mod.answerKey})!`;
            room.bombLastActionTone = 'success';
            addSystemMessage(
              room,
              `✅ Отсек ${mod.serialTag} обезврежен командой (ответ ${mod.answerKey})!`
            );

            const nextPendingIdx = room.bombModules.findIndex((m) => !room.bombDefusedIds.has(m.id));
            if (nextPendingIdx >= 0) {
              room.bombActiveModuleIndex = nextPendingIdx;
            }

            if (allDefused) {
              room.bombOutcome = 'defused';
              addSystemMessage(
                room,
                `🎉 Все ${room.bombModules.length} отсеков обезврежены! Бомба отключена!`
              );
              endRoundWithReveal(room, player.id);
              return;
            }
            broadcastRoomState(room);
          } else {
            room.bombFailedCounts.set(mod.id, (room.bombFailedCounts.get(mod.id) || 0) + 1);
            room.bombStrikesLeft = Math.max(0, room.bombStrikesLeft - 1);
            player.wrongCount += 1;
            player.lastAnswerCorrect = false;

            const chosenAction = mod.actions.find((a) => a.id === actionId);
            const describeWrongAction = (): string => {
              if (chosenAction) return chosenAction.label;
              if (actionId.startsWith('kp_')) return `код ${actionId.slice(3)}`;
              if (actionId.startsWith('d_deg_')) return `положение вентиля ${actionId.slice(6)}°`;
              if (actionId.startsWith('sl_')) {
                const [, a, b] = actionId.split('_');
                return `баланс A:${a}% · B:${b}%`;
              }
              if (actionId.startsWith('fr_raw_')) return `частота ${actionId.slice(7)} МГц`;
              if (actionId.startsWith('sw_raw_')) return 'неверная комбинация тумблеров';
              if (actionId.startsWith('sym_raw_')) return 'неверная пара символов';
              if (actionId.startsWith('btn_')) return 'неверный способ нажатия кнопки';
              if (actionId.startsWith('w_mismatch_')) return 'перерезан провод другого цвета';
              return 'неверное действие';
            };
            room.bombLastActionText =
              room.bombStrikesLeft <= 0
                ? `Фатальная ошибка в отсеке ${mod.serialTag} — сработал детонатор!`
                : `Ошибка в ${mod.serialTag} (${describeWrongAction()})! Осталось попыток: ${room.bombStrikesLeft}`;
            room.bombLastActionTone = 'error';

            addSystemMessage(
              room,
              `💥 ${player.name} ошибся в отсеке ${mod.serialTag}! Осталось до взрыва: ${room.bombStrikesLeft}.`
            );

            if (room.bombStrikesLeft <= 0) {
              room.bombOutcome = 'exploded';
              endRoundWithReveal(room);
              return;
            }
            broadcastRoomState(room);
          }
          return;
        }
        return;
      }

      // MODE 3: OPEN DUEL (First-to-Answer)
      if (event === 'quiz:open_answer' && room.settings.mode === 'open_duel') {
        const now = Date.now();
        if (now < player.cooldownUntil) return;

        const q = room.questions[room.currentRound];
        if (!q) return;

        const text = String(data.text ?? '');
        if (!text.trim()) return;

        if (isCorrectAnswer(q, text)) {
          player.score += room.settings.correctPoints;
          player.correctCount += 1;
          player.streak += 1;
          player.lastAnswerCorrect = true;
          player.totalTimeMs += now - room.roundStartedAt;
          addSystemMessage(
            room,
            `⚡ ${player.name} первым дал верный ответ (${q.correctAnswer}) и получил +${room.settings.correctPoints} б.!`
          );
          endRoundWithReveal(room, player.id);
        } else {
          player.score += room.settings.wrongPenalty;
          player.wrongCount += 1;
          player.streak = 0;
          player.lastAnswerCorrect = false;
          if (room.settings.cooldownAfterWrongSec > 0) {
            player.cooldownUntil = now + room.settings.cooldownAfterWrongSec * 1000;
          }
          addSystemMessage(
            room,
            `${player.name} ошибся (${room.settings.wrongPenalty} б.). Задача остаётся активной!`
          );
          sendToPlayer(player, 'quiz:open_feedback', {
            correct: false,
            cooldownUntil: player.cooldownUntil,
          });
          broadcastRoomState(room);
        }
        return;
      }

      // MODE 4 & DRAW CUSTOM: DRAW & GUESS
      if (room.settings.mode === 'draw_guess' || room.settings.mode === 'draw_custom') {
        if (event === 'draw:stroke_start' && player.id === room.drawerId) {
          const stroke: DrawStroke = {
            id: String(data.id || generateId('s')),
            playerId: player.id,
            color: String(data.color || '#0F172A'),
            width: Math.min(24, Math.max(2, Number(data.width) || 4)),
            points: Array.isArray(data.points) ? (data.points as { x: number; y: number }[]) : [],
            isEraser: Boolean(data.isEraser),
          };
          if (!room.strokes.some((s) => s.id === stroke.id)) {
            room.strokes.push(stroke);
            // Do NOT echo stroke back to drawer — drawer renders locally!
            broadcastEventExcept(room, player.id, 'draw:stroke_start', stroke);
          }
          return;
        }

        if (event === 'draw:stroke_append' && player.id === room.drawerId) {
          const strokeId = String(data.id || '');
          const point = data.point as { x: number; y: number } | undefined;
          if (!point || typeof point.x !== 'number' || typeof point.y !== 'number') return;
          const target = room.strokes.find((s) => s.id === strokeId);
          if (target) {
            target.points.push(point);
            broadcastEventExcept(room, player.id, 'draw:stroke_append', { id: strokeId, point });
          }
          return;
        }

        if (event === 'draw:undo' && player.id === room.drawerId) {
          room.strokes.pop();
          broadcastRoomState(room);
          return;
        }

        if (event === 'draw:clear' && player.id === room.drawerId) {
          room.strokes = [];
          broadcastRoomState(room);
          return;
        }

        if (event === 'draw:guess' && player.id !== room.drawerId) {
          if (room.guessedPlayerIds.has(player.id)) return;
          const text = String(data.text || '').trim().slice(0, 80);
          if (!text) return;

          const prompt = room.activeDrawPrompt;
          if (!prompt) return;

          if (isDrawAnswerCorrect(prompt, text)) {
            room.guessedPlayerIds.add(player.id);
            const speedRatio = Math.max(
              0.2,
              (room.roundEndsAt - Date.now()) / (room.settings.timePerRoundSec * 1000)
            );
            const guesserPts = Math.round(room.settings.correctPoints + speedRatio * 5);
            player.score += guesserPts;
            player.correctCount += 1;
            const drawer = room.drawerId ? room.players.get(room.drawerId) : undefined;
            if (drawer) {
              drawer.score += Math.max(1, Math.round(room.settings.correctPoints * 0.5));
            }
            room.messages.push({
              id: generateId('msg'),
              playerId: player.id,
              playerName: player.name,
              playerColor: player.color,
              text: `Угадал! (+${guesserPts} б.)`,
              isCorrect: true,
              timestamp: Date.now(),
            });

            const eligibleGuessers = Array.from(room.players.values()).filter(
              (p) => p.connected && p.id !== room.drawerId
            );
            if (
              eligibleGuessers.length > 0 &&
              eligibleGuessers.every((p) => room.guessedPlayerIds.has(p.id))
            ) {
              endRoundWithReveal(room, player.id);
            } else {
              broadcastRoomState(room);
            }
          } else {
            if (room.settings.wrongPenalty < 0) {
              player.score += room.settings.wrongPenalty;
            }
            room.messages.push({
              id: generateId('msg'),
              playerId: player.id,
              playerName: player.name,
              playerColor: player.color,
              text,
              isCorrect: false,
              timestamp: Date.now(),
            });
            if (room.messages.length > 60) room.messages = room.messages.slice(-60);
            broadcastRoomState(room);
          }
          return;
        }
      }

      // MODE 5: WORD GUESS
      if (room.settings.mode === 'word_guess') {
        const w = room.wordItems[room.currentRound];
        if (!w) return;
        const normTarget = normalizeRussianWord(w.word);

        if (event === 'word:guess_letter') {
          if (player.wordSolved || player.wordMistakes >= room.settings.wordMaxMistakes) return;
          const rawLetter = String(data.letter || '').trim().slice(0, 1);
          const letter = normalizeRussianWord(rawLetter);
          if (!letter || !/^[А-ЯA-Z]$/.test(letter)) return;

          const activeSet = room.settings.wordCompetitiveFirst
            ? room.wordSharedRevealed
            : player.wordRevealedSet;

          if (activeSet.has(letter)) return;

          if (normTarget.includes(letter)) {
            activeSet.add(letter);
            player.score += Math.max(1, Math.round(room.settings.correctPoints * 0.25));
            const allLettersFound = normTarget
              .split('')
              .every((ch) => ch === ' ' || ch === '-' || activeSet.has(ch));

            if (allLettersFound) {
              player.wordSolved = true;
              player.correctCount += 1;
              player.score += room.settings.correctPoints;
              room.wordSolvedByIds.add(player.id);
              addSystemMessage(room, `${player.name} полностью открыл термин «${w.word}»!`);
              if (room.settings.wordCompetitiveFirst) {
                endRoundWithReveal(room, player.id);
                return;
              }
            }
          } else {
            player.wordMistakes += 1;
            player.wrongCount += 1;
            player.score += room.settings.wrongPenalty;
          }
          broadcastRoomState(room);
          return;
        }

        if (event === 'word:guess_full') {
          if (player.wordSolved || player.wordMistakes >= room.settings.wordMaxMistakes) return;
          const text = String(data.text || '').trim();
          if (!text) return;
          const normAttempt = normalizeRussianWord(text);

          if (normAttempt === normTarget) {
            player.wordSolved = true;
            player.correctCount += 1;
            const speedBonus = Math.max(
              2,
              Math.round(((room.roundEndsAt - Date.now()) / 1000) * 0.3)
            );
            player.score += room.settings.correctPoints + speedBonus;
            room.wordSolvedByIds.add(player.id);
            for (const ch of normTarget) {
              player.wordRevealedSet.add(ch);
              room.wordSharedRevealed.add(ch);
            }
            addSystemMessage(
              room,
              `🎯 ${player.name} угадал термин «${w.word}» (+${room.settings.correctPoints + speedBonus} б.)!`
            );

            const connected = Array.from(room.players.values()).filter((p) => p.connected);
            if (
              room.settings.wordCompetitiveFirst ||
              (connected.length > 0 && connected.every((p) => p.wordSolved))
            ) {
              endRoundWithReveal(room, player.id);
              return;
            }
          } else {
            player.wordMistakes += 1;
            player.wrongCount += 1;
            player.score += room.settings.wrongPenalty;
            sendToPlayer(player, 'word:feedback', {
              correct: false,
              message: `Неверное слово! ${room.settings.wrongPenalty} б. и −1 попытка.`,
            });
          }
          broadcastRoomState(room);
          return;
        }
      }
    });

    ws.on('close', () => {
      if (!attachedRoomCode || !attachedPlayerId) return;
      const room = rooms.get(attachedRoomCode);
      if (!room) return;
      const player = room.players.get(attachedPlayerId);
      if (!player) return;

      player.connected = false;
      player.ws = null;

      // Reassign host if host disconnected and another connected player exists
      if (room.hostId === player.id) {
        const nextHost = Array.from(room.players.values()).find((p) => p.connected);
        if (nextHost) {
          room.hostId = nextHost.id;
          nextHost.isHost = true;
          player.isHost = false;
          addSystemMessage(room, `${nextHost.name} стал новым хостом комнаты.`);
        }
      }

      // Reassign bomb manual expert if active expert disconnected
      if (
        room.settings.mode === 'bomb_defusal' &&
        room.status === 'playing' &&
        room.bombExpertId === player.id
      ) {
        const nextExpert = Array.from(room.players.values()).find((p) => p.connected);
        if (nextExpert) {
          room.bombExpertId = nextExpert.id;
          addSystemMessage(
            room,
            `📘 Инструкция сапёра передана игроку ${nextExpert.name}.`
          );
        }
      }

      broadcastRoomState(room);

      // Clean up empty rooms after 15 minutes
      setTimeout(() => {
        const current = rooms.get(attachedRoomCode!);
        if (!current) return;
        const anyConnected = Array.from(current.players.values()).some((p) => p.connected);
        if (!anyConnected) {
          clearRoomTimers(current);
          rooms.delete(attachedRoomCode!);
        }
      }, 15 * 60 * 1000);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`MatArena EGE server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
