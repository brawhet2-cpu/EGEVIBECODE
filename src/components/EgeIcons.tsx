import React from 'react';
import {
  BookCheck,
  Compass,
  MoveUpRight,
  Box,
  Dices,
  GitBranch,
  Equal,
  Sigma,
  TrendingUp,
  Gauge,
  Timer,
  LineChart,
  Mountain,
  Zap,
  Clock,
  Keyboard,
  HeartPulse,
  Scale,
  Pencil,
  PenTool,
  BookOpen,
} from 'lucide-react';
import { GameMode } from '../shared/types';

export const EGE_TASK_ICONS: Record<number, React.ReactNode> = {
  0: <BookCheck className="w-4 h-4" />,
  1: <Compass className="w-4 h-4" />,
  2: <MoveUpRight className="w-4 h-4" />,
  3: <Box className="w-4 h-4" />,
  4: <Dices className="w-4 h-4" />,
  5: <GitBranch className="w-4 h-4" />,
  6: <Equal className="w-4 h-4" />,
  7: <Sigma className="w-4 h-4" />,
  8: <TrendingUp className="w-4 h-4" />,
  9: <Gauge className="w-4 h-4" />,
  10: <Timer className="w-4 h-4" />,
  11: <LineChart className="w-4 h-4" />,
  12: <Mountain className="w-4 h-4" />,
};

export const GAME_MODE_ICONS: Record<GameMode, React.ReactNode> = {
  speed_quiz: <Zap className="w-5 h-5" />,
  sync_blitz: <Clock className="w-5 h-5" />,
  open_duel: <Keyboard className="w-5 h-5" />,
  survival_knockout: <HeartPulse className="w-5 h-5" />,
  true_false_blitz: <Scale className="w-5 h-5" />,
  draw_guess: <Pencil className="w-5 h-5" />,
  draw_custom: <PenTool className="w-5 h-5" />,
  word_guess: <BookOpen className="w-5 h-5" />,
};
