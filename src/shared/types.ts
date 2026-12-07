import { AnimalId } from './animals';

export type GameMode =
  | 'speed_quiz'
  | 'sync_blitz'
  | 'open_duel'
  | 'survival_knockout'
  | 'true_false_blitz'
  | 'draw_guess'
  | 'draw_custom'
  | 'word_guess';

export type RoomStatus =
  | 'lobby'
  | 'countdown'
  | 'draw_choosing'
  | 'playing'
  | 'round_reveal'
  | 'paused'
  | 'finished';

export type AccentColor = 'blue' | 'purple' | 'orange' | 'emerald' | 'red' | 'slate';

export type EgeTopicFilter = {
  taskNumber: number | 'all'; // 0 (Theory) or 1..12 or 'all' (legacy / single preset)
  subtopicId: string; // 'all' or specific subtopic id (legacy / single preset)
  enabledTasks?: number[]; // multi-select task numbers (0..12)
  enabledSubtopics?: Record<number, string[]>; // multi-select subtopic IDs per taskNumber
};

export interface RoomSettings {
  mode: GameMode;
  topic: EgeTopicFilter;
  includeTheory: boolean; // mix theory & formula questions into quiz/survival matches
  roundsCount: number; // number of questions or rounds
  timePerRoundSec: number; // per question/round time (10..300s)
  totalTimeSec: number; // total race duration for speed_quiz
  perQuestionTimerEnabled: boolean; // in speed_quiz, also enforce per-question timer
  correctPoints: number; // points added on correct answer (1..100)
  wrongPenalty: number; // 0 or negative (-1, -2, -5, etc.)
  timeoutPenalty: number; // 0 or negative if player fails to answer before timer expires
  hideLiveLeaderboard: boolean; // hide live scores during match, show animal roster instead
  shuffleOptions: boolean; // speed_quiz
  earlyRevealOnAllAnswered: boolean; // sync_blitz / survival_knockout / true_false_blitz
  streakBonus: boolean; // sync_blitz & speed_quiz & true_false_blitz
  cooldownAfterWrongSec: number; // open_duel
  survivalLives: number; // starting lives for survival_knockout (1..5)
  // Draw & Guess specifics
  drawCategory: 'all' | 'geometry' | 'algebra';
  drawAutoHints: boolean;
  drawLimitedPalette: boolean;
  // Word Guess specifics
  wordCategory: 'all' | 'planimetry' | 'stereometry' | 'algebra';
  wordMaxMistakes: number;
  wordCompetitiveFirst: boolean;
}

export type DiagramSpec =
  | {
      kind: 'right_triangle';
      labels: { a?: string; b?: string; c?: string; angleA?: string; angleB?: string };
      caption?: string;
    }
  | {
      kind: 'circle_inscribed';
      centralAngle?: string;
      inscribedAngle?: string;
      chordLabel?: string;
      caption?: string;
    }
  | {
      kind: 'trapezoid';
      topBase: string;
      bottomBase: string;
      height?: string;
      midline?: string;
      caption?: string;
    }
  | {
      kind: 'vectors_grid';
      v1: [number, number];
      v2: [number, number];
      label1: string;
      label2: string;
      caption?: string;
    }
  | {
      kind: 'derivative_graph';
      points: [number, number][];
      xRange: [number, number];
      yRange: [number, number];
      highlightX?: number;
      caption?: string;
    }
  | {
      kind: 'parabola_graph';
      a: number;
      b: number;
      c: number;
      caption?: string;
    }
  | {
      kind: 'cylinder_cone';
      shape: 'cylinder' | 'cone' | 'prism';
      rLabel?: string;
      hLabel?: string;
      caption?: string;
    };

export interface EgeQuestion {
  id: string;
  taskNumber: number; // 0 (Theory & Formulas) or 1..12
  taskTitle: string;
  subtopicId: string;
  subtopicTitle: string;
  prompt: string;
  options: string[]; // 4 options (used in speed_quiz, sync_blitz, survival_knockout)
  correctAnswer: string; // canonical numeric or short answer string
  acceptableAnswers?: string[]; // alternative equivalent formats e.g. "0.5", "0,5"
  explanation: string;
  diagram?: DiagramSpec;
}

export interface DrawPromptItem {
  id: string;
  word: string;
  aliases?: string[]; // alternative keywords and math formulas e.g. "y=ax^2+bx+c"
  category: 'geometry' | 'algebra';
  categoryLabel: string;
  hint: string;
}

export interface TrueFalseItem {
  id: string;
  statement: string;
  isTrue: boolean;
  topicLabel: string;
  explanation: string;
}

export interface WordGuessItem {
  id: string;
  word: string;
  category: 'planimetry' | 'stereometry' | 'algebra';
  categoryLabel: string;
  clue1: string;
  clue2: string;
  clue3: string;
}

export interface DrawStroke {
  id: string;
  playerId: string;
  color: string;
  width: number;
  points: { x: number; y: number }[];
  isEraser?: boolean;
}

export interface ChatGuessMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: AccentColor;
  text: string;
  isCorrect: boolean;
  isSystem?: boolean;
  timestamp: number;
}

export interface PlayerPublicState {
  id: string;
  name: string;
  color: AccentColor;
  animal: AnimalId;
  isHost: boolean;
  connected: boolean;
  score: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  totalTimeMs: number;
  // Speed quiz per-player index
  speedIndex: number;
  speedFinished: boolean;
  speedQuestionEndsAt: number;
  // Sync blitz / Open duel / Survival / TrueFalse per-round flags
  answeredCurrentRound: boolean;
  lastAnswerCorrect: boolean | null;
  cooldownUntil: number;
  // Survival knockout state
  lives: number;
  eliminated: boolean;
  // Word guess per-player state
  wordRevealedLetters: string[];
  wordMistakes: number;
  wordSolved: boolean;
}

export interface RoundRevealInfo {
  correctAnswer: string;
  explanation?: string;
  winnerId?: string;
  winnerName?: string;
  playerResults?: Record<string, { answered: boolean; correct: boolean; choice?: string }>;
}

export interface RoomPublicState {
  code: string;
  status: RoomStatus;
  settings: RoomSettings;
  hostId: string;
  players: PlayerPublicState[];
  // Round timing
  currentRound: number; // 0-indexed
  totalRounds: number;
  roundStartedAt: number;
  roundEndsAt: number;
  pauseRemainingMs: number;
  // Current content (sanitized — no correctAnswer leaked during active round!)
  syncQuestion: Omit<EgeQuestion, 'correctAnswer' | 'acceptableAnswers' | 'explanation'> | null;
  // For speed_quiz, server sends sanitized list
  speedQuestions: Omit<EgeQuestion, 'correctAnswer' | 'acceptableAnswers' | 'explanation'>[];
  // True/False Blitz statement
  trueFalseStatement: Omit<TrueFalseItem, 'isTrue' | 'explanation'> | null;
  // Draw & Guess / Draw Custom state
  drawerId: string | null;
  drawCategoryLabel: string | null;
  drawMaskedWord: string | null;
  drawSecretWord: string | null; // only populated for the drawer or during reveal!
  drawHintText: string | null;
  drawChoices: DrawPromptItem[] | null; // 3 options shown only to drawer during draw_choosing
  strokes: DrawStroke[];
  guessedPlayerIds: string[];
  // Word Guess state
  wordItem: {
    categoryLabel: string;
    length: number;
    clue1: string;
    clue2: string | null;
    clue3: string | null;
    sharedMask: string; // e.g. "_ И _ С _ К Т Р _ С А"
    solvedByIds: string[];
  } | null;
  // Reveal info
  reveal: RoundRevealInfo | null;
  // Chat / Guess feed
  messages: ChatGuessMessage[];
}

export interface EgeSubtopicMeta {
  id: string;
  title: string;
}

export interface EgeTaskCategoryMeta {
  taskNumber: number;
  title: string;
  shortTitle: string;
  accent: AccentColor;
  subtopics: EgeSubtopicMeta[];
}
