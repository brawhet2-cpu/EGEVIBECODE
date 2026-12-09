import { AnimalId } from './animals';

export type GameMode =
  | 'speed_quiz'
  | 'sync_blitz'
  | 'open_duel'
  | 'survival_knockout'
  | 'true_false_blitz'
  | 'draw_guess'
  | 'draw_custom'
  | 'word_guess'
  | 'bomb_defusal'
  | 'quest_station'
  | 'quest_cipher'
  | 'quest_bunker'
  | 'quest_observatory';

export type EscapeQuestId =
  | 'quest_station'
  | 'quest_cipher'
  | 'quest_bunker'
  | 'quest_observatory';

export const QUEST_MODE_IDS: EscapeQuestId[] = [
  'quest_station',
  'quest_cipher',
  'quest_bunker',
  'quest_observatory',
];

export function isQuestMode(mode: GameMode): mode is EscapeQuestId {
  return (
    mode === 'quest_station' ||
    mode === 'quest_cipher' ||
    mode === 'quest_bunker' ||
    mode === 'quest_observatory'
  );
}

export function isCoopMode(mode: GameMode): boolean {
  return isQuestMode(mode) || mode === 'bomb_defusal';
}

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
  earlyRevealOnAllAnswered: boolean; // sync_blitz / survival_knockout / true_false_blitz / quest
  streakBonus: boolean; // sync_blitz & speed_quiz & true_false_blitz
  cooldownAfterWrongSec: number; // open_duel
  survivalLives: number; // starting lives for survival_knockout (1..5)
  questLives: number; // team lives for interactive quest modes (1..5)
  // Draw & Guess specifics
  drawCategory: 'all' | 'geometry' | 'algebra';
  drawAutoHints: boolean;
  drawLimitedPalette: boolean;
  // Word Guess specifics
  wordCategory: 'all' | 'planimetry' | 'stereometry' | 'algebra';
  wordMaxMistakes: number;
  wordCompetitiveFirst: boolean;
  // Bomb Defusal specifics
  bombStrikes: number; // allowed mistakes before detonation (1..5)
  bombSectorsCount: number; // 0 = random (5..8), or fixed 3..10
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

export type EscapeObjectKind =
  | 'container'
  | 'note'
  | 'item'
  | 'uv_surface'
  | 'puzzle'
  | 'exit_door';

export type EscapeAnimationType =
  | 'drawer'
  | 'cabinet'
  | 'slide'
  | 'vent'
  | 'hatch'
  | 'lid'
  | 'uv_glow'
  | 'door'
  | 'none';

export type EscapeVisualProp =
  | 'drawer'
  | 'cabinet'
  | 'clock'
  | 'safe'
  | 'blueprint'
  | 'bookshelf'
  | 'chalkboard'
  | 'mirror'
  | 'vent'
  | 'hatch'
  | 'toolbox'
  | 'briefcase'
  | 'casket'
  | 'lamp'
  | 'uv_panel'
  | 'terminal'
  | 'breaker_box'
  | 'scale'
  | 'laser_table'
  | 'tablet'
  | 'monitor'
  | 'led_rack'
  | 'gauge'
  | 'plaque'
  | 'protractor'
  | 'radar'
  | 'ledger'
  | 'pipe_tag'
  | 'door_scifi'
  | 'door_wood'
  | 'door_vault';

export type EscapeClueVisual =
  | 'vector_perp'
  | 'decay_bars'
  | 'magic_leds'
  | 'pressure_gauge'
  | 'uv_vectors'
  | 'pipe_conduit'
  | 'radar_triangle'
  | 'trapezoid_etch'
  | 'protractor_angle'
  | 'tangent_ruler'
  | 'cylinder_blueprint'
  | 'magic_grid'
  | 'perimeter_tile'
  | 'bunker_valve'
  | 'orthogonal_signals'
  | 'reliability_bars'
  | 'safe_power'
  | 'heating_derivative'
  | 'right_triangle_13'
  | 'log_luminosity'
  | 'trajectory_triangle'
  | 'parabola_min'
  | 'pendulum_period';

export type EscapeItemIcon = 'key' | 'screwdriver' | 'uv' | 'fuse' | 'magnet';

export interface EscapeInventoryItem {
  itemId: string;
  name: string;
  icon: EscapeItemIcon;
  description: string;
}

export interface EscapeNoteData {
  badge: string;
  title: string;
  digitPosition: string;
  puzzleText: string;
  paperTone: 'grid' | 'parchment' | 'blueprint' | 'sticky' | 'screen' | 'brass';
  visualScheme?: EscapeClueVisual;
  explanation: string;
}

export type EscapePuzzleSpec =
  | {
      kind: 'circuit_logic';
      title: string;
      digitPosition: string;
      prompt: string;
      targetSum: number;
      requiredCount?: number;
      relays: { id: string; label: string; expr: string; value: number }[];
      rewardDigit?: string;
    }
  | {
      kind: 'balance_scale';
      title: string;
      digitPosition: string;
      prompt: string;
      scales: { left: string[]; right: string[] }[];
      questionLeft: string[];
      choices: { id: string; label: string }[];
      rewardDigit?: string;
    }
  | {
      kind: 'laser_grid';
      title: string;
      digitPosition: string;
      prompt: string;
      gridSize: number;
      emitter: { r: number; c: number; dir: 'R' | 'D' };
      sensor: { r: number; c: number };
      blocks: [number, number][];
      fixedMirrors: { r: number; c: number; type: '/' | '\\' }[];
      slots: { id: string; r: number; c: number; label: string }[];
      choices: { id: string; label: string; mirrors: Record<string, '/' | '\\'> }[];
      rewardDigit?: string;
    }
  | {
      kind: 'graph_calibrate';
      title: string;
      digitPosition: string;
      prompt: string;
      fnLabel: string;
      paramName: string;
      targetPoint: [number, number];
      options: { id: string; label: string; value: number; points: [number, number][] }[];
      rewardDigit?: string;
    }
  | {
      kind: 'clock_dial';
      title: string;
      digitPosition: string;
      prompt: string;
      mode: 'clock' | 'trig';
      choices: { id: string; label: string; angleDeg: number }[];
      rewardDigit?: string;
    };

export interface EscapeObject {
  id: string;
  kind: EscapeObjectKind;
  visualProp?: EscapeVisualProp;
  label: string;
  hintText?: string;
  animation: EscapeAnimationType;
  /** Position & size in percentage (0..100) inside the 16:10 room scene */
  x: number;
  y: number;
  w: number;
  h: number;
  visibleInitially: boolean;
  revealedByObjectId?: string;
  lockedUntilObjectId?: string;
  requiresItemId?: string;
  requiresItemLabel?: string;
  lockDigits?: number;
  lockTitle?: string;
  lockCode?: string;
  noteData?: EscapeNoteData;
  puzzleData?: EscapePuzzleSpec;
  puzzleSolution?: string;
  puzzleExplanation?: string;
  itemData?: EscapeInventoryItem;
}

export type EscapeRoomTheme =
  | 'station_airlock'
  | 'station_lab'
  | 'station_reactor'
  | 'cipher_study'
  | 'cipher_drafting'
  | 'cipher_vault'
  | 'bunker_entry'
  | 'bunker_comms'
  | 'bunker_core'
  | 'obs_dome'
  | 'obs_archive'
  | 'obs_pendulum';

export interface EscapeRoomDefinition {
  id: string;
  questId: EscapeQuestId;
  roomNumber: number;
  theme: EscapeRoomTheme;
  locationCode: string;
  title: string;
  subtitle: string;
  introText: string;
  successOutcome: string;
  objects: EscapeObject[];
}

export type EscapeObjectPublic = Omit<
  EscapeObject,
  'lockCode' | 'noteData' | 'puzzleSolution' | 'puzzleExplanation'
> & {
  noteData?: Omit<EscapeNoteData, 'explanation'>;
};

export interface EscapeRoomPublic {
  id: string;
  questId: EscapeQuestId;
  roomNumber: number;
  theme: EscapeRoomTheme;
  locationCode: string;
  title: string;
  subtitle: string;
  introText: string;
  objects: EscapeObjectPublic[];
}

export type EscapeEventKind =
  | 'station_breach'
  | 'bunker_radiation'
  | 'cipher_candles'
  | 'obs_eclipse';

export type EscapeEventTone = 'red' | 'amber' | 'violet' | 'crimson';

export interface EscapeAlarmPublic {
  id: string;
  eventKind: EscapeEventKind;
  visualTone: EscapeEventTone;
  subtitle: string;
  title: string;
  prompt: string;
  options: string[];
  triggeredAt: number;
  endsAt: number;
}

export interface EscapeActionFeedback {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
  lockId?: string;
  timestamp: number;
}

export type BombModuleType =
  | 'wires'
  | 'button'
  | 'switches'
  | 'dial'
  | 'symbols'
  | 'keypad'
  | 'sliders'
  | 'fuse'
  | 'frequency'
  | 'valve';

export interface BombActionOption {
  id: string;
  label: string;
  color?: 'red' | 'blue' | 'emerald' | 'amber' | 'slate';
  symbol?: string;
  sublabel?: string;
}

export interface BombManualRule {
  answerKey: string;
  instruction: string;
}

export type BombIndicatorCode = 'SIG' | 'CAR' | 'FRK' | 'BOB';
export type BombIndicatorColor = 'emerald' | 'blue' | 'red' | 'amber';
export type BombRole = 'sapper' | 'instructor' | 'mathematician' | 'instructor_math';

export interface BombCasingInfo {
  serialNumber: string;
  serialLastDigitEven: boolean;
  batteries: number;
  indicator: BombIndicatorCode;
  indicatorColor: BombIndicatorColor;
  indicatorColorLabel: string;
  sealColor: 'red' | 'blue' | 'amber' | 'emerald';
  sealLabel: string;
}

/**
 * 3-Axis Amino-Acid / Genetic Codon style decoding matrix group:
 * - Left Axis (xBand): 1st letter X of cipher XY-AAA-H ('A–F', 'G–M', 'N–S', 'T–Z')
 * - Top Axis (4 columns): 2nd letter Y + S/N parity
 * - Right Axis (4 sub-rows per group): trailing letter H + Batteries count (1–2 vs 3–4)
 */
export interface BombCodonGroup {
  xBandIndex: 0 | 1 | 2 | 3;
  xBandLabel: string;
  /** 4 sub-rows (Right Axis), each with 4 paragraph codes (Top Axis) */
  subRows: [
    [string, string, string, string],
    [string, string, string, string],
    [string, string, string, string],
    [string, string, string, string],
  ];
}

export interface BombMathNote {
  moduleId: string;
  serialTag: string;
  answer: string;
  authorName: string;
  timestamp: number;
}

export interface BombModulePublic {
  id: string;
  type: BombModuleType;
  serialTag: string;
  title: string;
  mathPrompt: string;
  actions: BombActionOption[];
  defused: boolean;
  failedAttempts: number;
}

export interface BombManualSection {
  paragraphCode: string;
  moduleId: string;
  type: BombModuleType;
  title: string;
  rules: BombManualRule[];
}

export interface BombStatePublic {
  myRole: BombRole | null;
  roles: Record<string, BombRole>;
  bombSapperId: string | null;
  bombExpertId: string | null;
  strikesLeft: number;
  maxStrikes: number;
  activeModuleIndex: number;
  casing: BombCasingInfo | null;
  modules: BombModulePublic[];
  codonTable: BombCodonGroup[] | null;
  manual: BombManualSection[] | null;
  mathNotes: Record<string, BombMathNote>;
  lastActionText: string | null;
  lastActionTone: 'info' | 'success' | 'error' | null;
  outcome: 'active' | 'defused' | 'exploded' | null;
}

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
  // Sync blitz / Open duel / Survival / TrueFalse / Quest per-round flags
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
  // Quest collective voting reveal fields
  questChosenId?: string | null;
  questTeamSuccess?: boolean;
  questOutcomeText?: string;
  questLifeLost?: boolean;
  // Bomb defusal reveal field
  bombOutcome?: 'defused' | 'exploded';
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
  // Interactive Escape Room Quest state
  escapeRoom: EscapeRoomPublic | null;
  escapeActiveObjectId: string | null;
  escapeOpenedIds: string[];
  escapeInventory: EscapeInventoryItem[];
  escapeNoteDrafts: Record<string, string>;
  escapeLockVotes: Record<string, Record<string, string>>;
  escapeLastAction: EscapeActionFeedback | null;
  escapeAlarm: EscapeAlarmPublic | null;
  questLivesLeft: number;
  questMaxLives: number;
  questOutcome: 'active' | 'victory' | 'failed' | null;
  // Bomb Defusal Co-op state
  bombState: BombStatePublic | null;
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
