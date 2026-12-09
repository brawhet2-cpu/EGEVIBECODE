import React from 'react';
import {
  KeyRound,
  Wrench,
  Flashlight,
  Cpu,
  Magnet,
} from 'lucide-react';
import {
  EscapeAlarmPublic,
  EscapeItemIcon,
  EscapeObjectPublic,
  EscapeRoomPublic,
  EscapeRoomTheme,
} from '../shared/types';

interface Props {
  roomDef: EscapeRoomPublic;
  openedIds: Set<string>;
  isHost: boolean;
  selectedItemId: string | null;
  lockVotes: Record<string, Record<string, string>>;
  shakingLockId: string | null;
  hoveredId: string | null;
  activeEvent?: EscapeAlarmPublic | null;
  onHover: (id: string | null) => void;
  onObjectClick: (obj: EscapeObjectPublic) => void;
}

export function renderToolIcon(icon: EscapeItemIcon, className = 'w-5 h-5') {
  switch (icon) {
    case 'screwdriver':
      return <Wrench className={className} />;
    case 'uv':
      return <Flashlight className={className} />;
    case 'fuse':
      return <Cpu className={className} />;
    case 'magnet':
      return <Magnet className={className} />;
    case 'key':
    default:
      return <KeyRound className={className} />;
  }
}

const THEME_PALETTES: Record<
  EscapeRoomTheme,
  {
    wallTop: string;
    wallBottom: string;
    floorTop: string;
    floorBottom: string;
    trim: string;
    ambientGlow: string;
    isSciFi: boolean;
    accentLine: string;
  }
> = {
  station_airlock: {
    wallTop: '#0B1220',
    wallBottom: '#162235',
    floorTop: '#131D2D',
    floorBottom: '#080D17',
    trim: '#2B3B52',
    ambientGlow: 'rgba(56, 189, 248, 0.14)',
    isSciFi: true,
    accentLine: '#1E293B',
  },
  station_lab: {
    wallTop: '#0B1626',
    wallBottom: '#13233A',
    floorTop: '#111C2D',
    floorBottom: '#070D17',
    trim: '#273D5C',
    ambientGlow: 'rgba(99, 102, 241, 0.16)',
    isSciFi: true,
    accentLine: '#1E293B',
  },
  station_reactor: {
    wallTop: '#13111E',
    wallBottom: '#211B33',
    floorTop: '#161224',
    floorBottom: '#090710',
    trim: '#3D315C',
    ambientGlow: 'rgba(245, 158, 11, 0.16)',
    isSciFi: true,
    accentLine: '#2B2242',
  },
  cipher_study: {
    wallTop: '#1E1510',
    wallBottom: '#2E2017',
    floorTop: '#241811',
    floorBottom: '#120C08',
    trim: '#4D3322',
    ambientGlow: 'rgba(251, 191, 36, 0.15)',
    isSciFi: false,
    accentLine: '#3A2619',
  },
  cipher_drafting: {
    wallTop: '#161D24',
    wallBottom: '#212A35',
    floorTop: '#1E1813',
    floorBottom: '#100C09',
    trim: '#3B4859',
    ambientGlow: 'rgba(245, 158, 11, 0.14)',
    isSciFi: false,
    accentLine: '#2C3745',
  },
  cipher_vault: {
    wallTop: '#10161F',
    wallBottom: '#192230',
    floorTop: '#141920',
    floorBottom: '#080B0F',
    trim: '#384659',
    ambientGlow: 'rgba(148, 163, 184, 0.14)',
    isSciFi: false,
    accentLine: '#263140',
  },
  bunker_entry: {
    wallTop: '#17191C',
    wallBottom: '#23272C',
    floorTop: '#1C1F24',
    floorBottom: '#0D0F12',
    trim: '#4A3B22',
    ambientGlow: 'rgba(245, 158, 11, 0.14)',
    isSciFi: true,
    accentLine: '#32373F',
  },
  bunker_comms: {
    wallTop: '#0F171A',
    wallBottom: '#18262B',
    floorTop: '#131D21',
    floorBottom: '#080D0F',
    trim: '#2D4852',
    ambientGlow: 'rgba(20, 184, 166, 0.15)',
    isSciFi: true,
    accentLine: '#22353D',
  },
  bunker_core: {
    wallTop: '#1C1010',
    wallBottom: '#2A1816',
    floorTop: '#1E1312',
    floorBottom: '#0D0707',
    trim: '#5C2B22',
    ambientGlow: 'rgba(239, 68, 68, 0.15)',
    isSciFi: true,
    accentLine: '#3B201C',
  },
  obs_dome: {
    wallTop: '#091124',
    wallBottom: '#122040',
    floorTop: '#1A1512',
    floorBottom: '#0D0A08',
    trim: '#6E4B23',
    ambientGlow: 'rgba(56, 189, 248, 0.15)',
    isSciFi: false,
    accentLine: '#22355E',
  },
  obs_archive: {
    wallTop: '#131B24',
    wallBottom: '#1E2936',
    floorTop: '#211812',
    floorBottom: '#0E0A07',
    trim: '#664324',
    ambientGlow: 'rgba(251, 191, 36, 0.15)',
    isSciFi: false,
    accentLine: '#2D3C4E',
  },
  obs_pendulum: {
    wallTop: '#0D1719',
    wallBottom: '#17272B',
    floorTop: '#181410',
    floorBottom: '#0A0806',
    trim: '#5A4123',
    ambientGlow: 'rgba(16, 185, 129, 0.14)',
    isSciFi: false,
    accentLine: '#233A3F',
  },
};

function renderRealisticItemSvg(icon: EscapeItemIcon) {
  switch (icon) {
    case 'screwdriver':
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow">
          <g transform="rotate(-35 32 32)">
            <rect x="28" y="34" width="8" height="22" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="1.5" />
            <rect x="27" y="34" width="10" height="4" rx="1" fill="#F59E0B" />
            <rect x="30.5" y="10" width="3" height="24" fill="#94A3B8" />
            <polygon points="29,10 35,10 33.5,5 30.5,5" fill="#CBD5E1" />
          </g>
        </svg>
      );
    case 'uv':
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow">
          <g transform="rotate(-25 32 32)">
            <rect x="25" y="24" width="14" height="28" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
            <path d="M22 14 L42 14 L39 24 L25 24 Z" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
            <ellipse cx="32" cy="14" rx="9" ry="2.5" fill="#A78BFA" opacity="0.85" />
            <circle cx="32" cy="34" r="2" fill="#8B5CF6" />
          </g>
        </svg>
      );
    case 'fuse':
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow">
          <rect x="20" y="14" width="24" height="36" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
          <rect x="24" y="10" width="16" height="6" rx="1" fill="#D97706" />
          <rect x="24" y="48" width="16" height="6" rx="1" fill="#D97706" />
          <rect x="25" y="21" width="14" height="22" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
          <path d="M34 24 L28 32 H33 L30 40 L37 31 H32 Z" fill="#FBBF24" />
        </svg>
      );
    case 'magnet':
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow">
          <path
            d="M18 18 V34 A14 14 0 0 0 46 34 V18"
            fill="none"
            stroke="#991B1B"
            strokeWidth="8"
            strokeLinecap="butt"
          />
          <rect x="14" y="14" width="8" height="7" fill="#CBD5E1" />
          <rect x="42" y="14" width="8" height="7" fill="#CBD5E1" />
          <path d="M32 48 Q38 56 46 53" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );
    case 'key':
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-9 h-9 drop-shadow">
          <g transform="rotate(-30 32 32)">
            <circle cx="20" cy="32" r="9" fill="none" stroke="#D97706" strokeWidth="4" />
            <circle cx="20" cy="32" r="4" fill="none" stroke="#FBBF24" strokeWidth="1.2" />
            <rect x="28" y="30" width="24" height="4" rx="1" fill="#D97706" />
            <rect x="42" y="34" width="3" height="6" fill="#B45309" />
            <rect x="48" y="34" width="3" height="8" fill="#B45309" />
          </g>
        </svg>
      );
  }
}

export const EscapeRoomScene: React.FC<Props> = React.memo(
  ({
    roomDef,
    openedIds,
    isHost,
    selectedItemId,
    lockVotes,
    shakingLockId,
    hoveredId,
    activeEvent,
    onHover,
    onObjectClick,
  }) => {
    const palette = THEME_PALETTES[roomDef.theme];
    const isVisible = (obj: EscapeObjectPublic) =>
      obj.visibleInitially ||
      (obj.revealedByObjectId ? openedIds.has(obj.revealedByObjectId) : false);

    // Render order: doors/surfaces behind, containers middle, revealed notes/puzzles/items crisp on top
    const sortedObjects = React.useMemo(() => {
      const rank = (obj: EscapeObjectPublic) => {
        if (obj.kind === 'exit_door') return 1;
        if (obj.kind === 'container' || obj.kind === 'uv_surface') return 2;
        if (obj.kind === 'puzzle' && !obj.revealedByObjectId) return 3;
        return 5;
      };
      return [...roomDef.objects].sort((a, b) => rank(a) - rank(b));
    }, [roomDef.objects]);

    const hoveredObj = hoveredId ? roomDef.objects.find((o) => o.id === hoveredId) : null;
    const isDarkTheme = palette.isSciFi;

    return (
      <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl select-none bg-slate-950">
        {/* LAYER 1: Rich Architectural Interior SVG + Non-Interactive Environmental Scenery */}
        <svg
          viewBox="0 0 1000 625"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`wall-${roomDef.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.wallTop} />
              <stop offset="100%" stopColor={palette.wallBottom} />
            </linearGradient>
            <linearGradient id={`floor-${roomDef.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.floorTop} />
              <stop offset="100%" stopColor={palette.floorBottom} />
            </linearGradient>
            <radialGradient id={`glow-${roomDef.id}`} cx="50%" cy="14%" r="65%">
              <stop offset="0%" stopColor={palette.ambientGlow} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            <linearGradient id={`cone-${roomDef.id}`} x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor={isDarkTheme ? 'rgba(186,230,253,0.14)' : 'rgba(253,230,138,0.13)'} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>
            <pattern id={`grid-pat-${roomDef.id}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke={isDarkTheme ? 'rgba(148,163,184,0.06)' : 'rgba(251,191,36,0.04)'}
                strokeWidth="1"
              />
            </pattern>
          </defs>

          {/* Back Wall + Side Perspective Walls + Ceiling */}
          <rect x="0" y="0" width="1000" height="415" fill={`url(#wall-${roomDef.id})`} />
          <rect x="55" y="34" width="890" height="381" fill={`url(#grid-pat-${roomDef.id})`} />
          <polygon points="0,0 55,34 945,34 1000,0" fill="rgba(0,0,0,0.34)" />
          <polygon points="0,0 55,34 55,415 0,468" fill="rgba(0,0,0,0.32)" />
          <polygon points="1000,0 945,34 945,415 1000,468" fill="rgba(0,0,0,0.32)" />

          {/* Floor */}
          <polygon points="55,415 945,415 1000,625 0,625" fill={`url(#floor-${roomDef.id})`} />

          {/* Perspective Floor Lines */}
          <g stroke={isDarkTheme ? 'rgba(148,163,184,0.11)' : 'rgba(217,119,6,0.09)'} strokeWidth="1.2">
            <line x1="160" y1="415" x2="70" y2="625" />
            <line x1="330" y1="415" x2="285" y2="625" />
            <line x1="500" y1="415" x2="500" y2="625" />
            <line x1="670" y1="415" x2="715" y2="625" />
            <line x1="840" y1="415" x2="930" y2="625" />
            <line x1="42" y1="462" x2="958" y2="462" />
            <line x1="26" y1="520" x2="974" y2="520" />
            <line x1="10" y1="582" x2="990" y2="582" />
          </g>

          {/* Baseboard & Ceiling Moulding */}
          <rect x="55" y="403" width="890" height="12" fill={palette.trim} />
          <line x1="55" y1="34" x2="945" y2="34" stroke={palette.trim} strokeWidth="3" />

          {/* Structural Pillars */}
          <rect x="55" y="34" width="16" height="370" fill="rgba(0,0,0,0.25)" />
          <rect x="642" y="34" width="18" height="370" fill="rgba(0,0,0,0.22)" />
          <rect x="929" y="34" width="16" height="370" fill="rgba(0,0,0,0.25)" />

          {/* SCI-FI ARCHITECTURAL PROPS & DECOY SCENERY */}
          {palette.isSciFi ? (
            <g>
              {/* Overhead Bulkhead Lights + Cones */}
              <polygon points="340,26 660,26 780,415 220,415" fill={`url(#cone-${roomDef.id})`} />
              <rect x="360" y="12" width="280" height="14" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
              <rect x="385" y="17" width="230" height="5" rx="2" fill="#BAE6FD" opacity="0.7" />

              {/* Overhead Pipe Conduits & Valves */}
              <line x1="55" y1="56" x2="945" y2="56" stroke="#1E293B" strokeWidth="10" />
              <line x1="55" y1="56" x2="945" y2="56" stroke="#334155" strokeWidth="3" />
              <line x1="55" y1="68" x2="645" y2="68" stroke="#0F172A" strokeWidth="5" />
              {/* Wall conduit vertical drop */}
              <rect x="205" y="56" width="8" height="347" fill="#1E293B" />
              <rect x="618" y="56" width="6" height="347" fill="#1E293B" />

              {/* Viewport Porthole / Window (Decoy) */}
              {(roomDef.theme === 'station_airlock' || roomDef.theme === 'station_reactor') && (
                <g>
                  <rect x="445" y="75" width="145" height="52" rx="8" fill="#020617" stroke="#334155" strokeWidth="4" />
                  <circle cx="475" cy="94" r="1.2" fill="#E2E8F0" opacity="0.8" />
                  <circle cx="515" cy="108" r="1" fill="#BAE6FD" opacity="0.6" />
                  <circle cx="555" cy="88" r="1.5" fill="#E2E8F0" opacity="0.7" />
                  <line x1="445" y1="101" x2="590" y2="101" stroke="#1E293B" strokeWidth="2" />
                </g>
              )}

              {/* Concrete Bunker Structural Beams, Benches & Reactor Details */}
              {roomDef.theme.startsWith('bunker_') && (
                <g>
                  <rect x="330" y="34" width="18" height="370" fill="rgba(0,0,0,0.28)" />
                  <rect x="65" y="391" width="585" height="8" fill="#422006" opacity="0.65" />
                  {roomDef.theme === 'bunker_entry' && (
                    <g>
                      {/* Conduit running from breaker box up to overhead pipe */}
                      <rect x="184" y="56" width="8" height="60" fill="#18181B" />
                      <rect x="148" y="68" width="12" height="48" fill="#27272A" />
                      {/* Steel pallet & workbench under toolbox / scale */}
                      <polygon points="78,448 282,448 296,472 64,472" fill="rgba(0,0,0,0.45)" />
                      <rect x="78" y="424" width="204" height="16" rx="2" fill="#27272A" stroke="#52525B" strokeWidth="1.5" />
                      <rect x="92" y="440" width="12" height="44" fill="#18181B" />
                      <rect x="256" y="440" width="12" height="44" fill="#18181B" />
                      {/* Recessed floor hatch perimeter ring */}
                      <rect x="368" y="454" width="204" height="106" rx="4" fill="rgba(0,0,0,0.28)" stroke="#422006" strokeWidth="2" strokeDasharray="8 6" />
                    </g>
                  )}
                  {roomDef.theme === 'bunker_comms' && (
                    <g>
                      {/* Radio operator console desk framing terminal + drawer */}
                      <polygon points="88,488 334,488 348,512 72,512" fill="rgba(0,0,0,0.48)" />
                      <rect x="96" y="320" width="228" height="16" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
                      <rect x="104" y="336" width="12" height="156" fill="#0F172A" />
                      <rect x="302" y="336" width="12" height="156" fill="#0F172A" />
                      {/* Antenna conduit cables from wall cabinet */}
                      <line x1="160" y1="60" x2="160" y2="90" stroke="#0F172A" strokeWidth="6" />
                      {/* Wall rail behind sliding blueprint panel */}
                      <rect x="352" y="95" width="240" height="6" rx="2" fill="#334155" />
                      {/* Optical workbench under laser router */}
                      <rect x="348" y="420" width="248" height="14" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
                      <rect x="362" y="434" width="10" height="62" fill="#0F172A" />
                      <rect x="572" y="434" width="10" height="62" fill="#0F172A" />
                    </g>
                  )}
                  {roomDef.theme === 'bunker_core' && (
                    <g>
                      {/* Reactor core containment tower & cooling pipes */}
                      <rect x="502" y="68" width="126" height="275" rx="8" fill="#190E0E" stroke="#7F1D1D" strokeWidth="2" opacity="0.85" />
                      <rect x="578" y="56" width="18" height="348" fill="#2A1816" stroke="#5C2B22" strokeWidth="1.5" />
                      <circle cx="565" cy="182" r="36" fill="rgba(239,68,68,0.14)" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 4" />
                      <circle cx="565" cy="182" r="20" fill="rgba(245,158,11,0.12)" stroke="#F59E0B" strokeWidth="1" />
                      {/* Left engineering pedestal for tablet */}
                      <rect x="92" y="420" width="208" height="14" rx="2" fill="#271917" stroke="#5C2B22" strokeWidth="1.5" />
                      <rect x="184" y="434" width="22" height="58" fill="#1C1010" />
                      {/* Concrete alcove plinth under armored safe */}
                      <rect x="346" y="264" width="206" height="162" rx="4" fill="rgba(0,0,0,0.32)" stroke="#451A1A" strokeWidth="2" />
                      <rect x="346" y="414" width="206" height="14" rx="2" fill="#2A1816" />
                    </g>
                  )}
                </g>
              )}

              {/* Desk Furniture Body on Left (Integrates drawer + monitor seamlessly) */}
              {(roomDef.theme === 'station_airlock' || roomDef.theme === 'station_reactor') && (
                <g>
                  {/* Desk Shadow */}
                  <polygon points="55,540 345,540 365,575 40,575" fill="rgba(0,0,0,0.45)" />
                  {/* Desk Frame & Legs */}
                  <rect x="68" y="362" width="268" height="14" rx="2" fill="#273449" stroke="#475569" strokeWidth="1.5" />
                  <rect x="315" y="376" width="12" height="168" fill="#1E293B" />
                  <rect x="74" y="376" width="10" height="168" fill="#1E293B" />
                  {/* Decoy Coffee Mug & Binder on Desk */}
                  <rect x="285" y="344" width="14" height="18" rx="2" fill="#475569" />
                  <path d="M299 348 Q305 348 305 353 Q305 358 299 358" fill="none" stroke="#475569" strokeWidth="2" />
                  <rect x="242" y="354" width="32" height="8" rx="1" fill="#334155" />
                  {/* Tucked Office Chair (Decoy) */}
                  <rect x="336" y="420" width="52" height="58" rx="6" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                  <rect x="358" y="478" width="8" height="44" fill="#334155" />
                  <rect x="338" y="520" width="48" height="6" rx="3" fill="#475569" />
                </g>
              )}

              {/* Lab Server Rack Backdrop */}
              {roomDef.theme === 'station_lab' && (
                <g>
                  <rect x="322" y="84" width="180" height="276" rx="4" fill="#0B1322" stroke="#273852" strokeWidth="2" />
                  <line x1="322" y1="265" x2="502" y2="265" stroke="#1E293B" strokeWidth="3" />
                  {/* Tiny decorative rack LEDs */}
                  <circle cx="344" cy="284" r="2" fill="#38BDF8" opacity="0.55" />
                  <circle cx="354" cy="284" r="2" fill="#38BDF8" opacity="0.35" />
                  <circle cx="344" cy="306" r="2" fill="#10B981" opacity="0.5" />
                  {/* Workbench Under Laser Table */}
                  <rect x="336" y="485" width="288" height="16" rx="2" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
                  <rect x="352" y="501" width="12" height="65" fill="#0F172A" />
                  <rect x="598" y="501" width="12" height="65" fill="#0F172A" />
                  {/* Floor Pipes */}
                  <rect x="65" y="410" width="240" height="12" rx="4" fill="#1E293B" />
                </g>
              )}

              {/* Subtle Hazard Floor Threshold Before Door */}
              <rect x="688" y="432" width="234" height="14" rx="2" fill="#1E293B" stroke="#334155" strokeWidth="1" />
            </g>
          ) : (
            <g>
              {/* CLASSIC ARCHIVE / OBSERVATORY ARCHITECTURAL PROPS */}
              <polygon points="350,30 650,30 790,415 210,415" fill={`url(#cone-${roomDef.id})`} />
              {/* Brass Chandelier */}
              <line x1="500" y1="0" x2="500" y2="24" stroke="#78350F" strokeWidth="4" />
              <ellipse cx="500" cy="24" rx="78" ry="8" fill="#5C3A21" stroke="#92400E" strokeWidth="1.5" />
              <circle cx="445" cy="21" r="4" fill="#FDE68A" opacity="0.7" />
              <circle cx="500" cy="26" r="4.5" fill="#FDE68A" opacity="0.85" />
              <circle cx="555" cy="21" r="4" fill="#FDE68A" opacity="0.7" />

              {/* Wall Wainscoting Moulding */}
              <rect x="75" y="275" width="215" height="120" rx="3" fill="none" stroke="rgba(217,119,6,0.12)" strokeWidth="2" />
              <rect x="308" y="275" width="320" height="120" rx="3" fill="none" stroke="rgba(217,119,6,0.12)" strokeWidth="2" />

              {/* Decorative Woven Carpet on Floor */}
              <polygon points="180,455 820,455 880,595 120,595" fill="rgba(127, 29, 29, 0.28)" stroke="rgba(217,119,6,0.22)" strokeWidth="2" />
              <polygon points="210,468 790,468 835,580 165,580" fill="none" stroke="rgba(251,191,36,0.14)" strokeWidth="1.5" />

              {/* Observatory Starry Dome Arch, Telescope & Pendulum Scenery */}
              {roomDef.theme === 'obs_dome' && (
                <g>
                  <path d="M350 34 A150 96 0 0 1 650 34" fill="#030712" stroke="#475569" strokeWidth="3" />
                  <circle cx="420" cy="68" r="1.5" fill="#BAE6FD" opacity="0.85" />
                  <circle cx="468" cy="48" r="2" fill="#FDE68A" opacity="0.95" />
                  <circle cx="520" cy="62" r="1.6" fill="#E2E8F0" opacity="0.8" />
                  <circle cx="578" cy="54" r="1.8" fill="#BAE6FD" opacity="0.8" />
                  <line x1="420" y1="68" x2="468" y2="48" stroke="#38BDF8" strokeOpacity="0.25" strokeWidth="1" />
                  <line x1="468" y1="48" x2="520" y2="62" stroke="#38BDF8" strokeOpacity="0.25" strokeWidth="1" />
                  {/* Classic Brass Telescope Barrel Silhoutte (Decoy) */}
                  <g opacity="0.55">
                    <line x1="560" y1="276" x2="625" y2="108" stroke="#D97706" strokeWidth="14" strokeLinecap="round" />
                    <line x1="560" y1="276" x2="625" y2="108" stroke="#1E3A5F" strokeWidth="9" strokeLinecap="round" />
                    <line x1="582" y1="220" x2="582" y2="395" stroke="#475569" strokeWidth="8" />
                    <rect x="558" y="390" width="48" height="14" rx="2" fill="#334155" />
                  </g>
                  {/* Astronomer's left cabinet desk framing protractor & drawer */}
                  <polygon points="88,548 312,548 326,574 74,574" fill="rgba(0,0,0,0.42)" />
                  <rect x="96" y="420" width="212" height="16" rx="2" fill="#4A2C1A" stroke="#6E442B" strokeWidth="1.5" />
                  <rect x="104" y="436" width="12" height="114" fill="#2A1810" />
                  <rect x="288" y="436" width="12" height="114" fill="#2A1810" />
                  {/* Optical bench under mirror collimator */}
                  <rect x="342" y="422" width="246" height="14" rx="2" fill="#3D2415" stroke="#6E442B" strokeWidth="1.5" />
                  <rect x="358" y="436" width="10" height="72" fill="#2A1810" />
                  <rect x="562" y="436" width="10" height="72" fill="#2A1810" />
                </g>
              )}

              {roomDef.theme === 'obs_archive' && (
                <g>
                  {/* Ornate clock wall surround */}
                  <rect x="378" y="90" width="144" height="118" rx="8" fill="rgba(69,26,3,0.35)" stroke="#78350F" strokeWidth="2" />
                  {/* Walnut reading desk under ledger + decoy book stack */}
                  <polygon points="325,526 580,526 598,554 308,554" fill="rgba(0,0,0,0.42)" />
                  <rect x="330" y="446" width="244" height="16" rx="2" fill="#4A2C1A" stroke="#6E442B" strokeWidth="1.5" />
                  <rect x="348" y="462" width="12" height="72" fill="#2A1810" />
                  <rect x="544" y="462" width="12" height="72" fill="#2A1810" />
                  <rect x="528" y="430" width="32" height="16" rx="1" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1" />
                  <rect x="532" y="420" width="26" height="10" rx="1" fill="#1E3A8A" />
                </g>
              )}

              {roomDef.theme === 'obs_pendulum' && (
                <g>
                  {/* Dramatic Foucault Pendulum + Floor Compass Rose */}
                  <circle cx="578" cy="36" r="6" fill="#D97706" />
                  <line x1="578" y1="36" x2="606" y2="334" stroke="#D97706" strokeWidth="2.2" opacity="0.75" />
                  <circle cx="606" cy="340" r="15" fill="#B45309" stroke="#FDE68A" strokeWidth="1.8" opacity="0.9" />
                  <ellipse cx="606" cy="488" rx="68" ry="15" fill="rgba(16,185,129,0.06)" stroke="rgba(251,191,36,0.35)" strokeWidth="2" />
                  <ellipse cx="606" cy="488" rx="34" ry="8" fill="none" stroke="rgba(251,191,36,0.22)" strokeWidth="1" />
                  {/* Wall shelf under casket */}
                  <rect x="96" y="220" width="196" height="10" rx="2" fill="#4A2C1A" stroke="#6E442B" strokeWidth="1.5" />
                  <polygon points="114,230 128,230 114,248" fill="#2A1810" />
                  <polygon points="274,230 260,230 274,248" fill="#2A1810" />
                  {/* Bench under balance scale */}
                  <rect x="98" y="440" width="204" height="14" rx="2" fill="#4A2C1A" stroke="#6E442B" strokeWidth="1.5" />
                  <rect x="112" y="454" width="10" height="48" fill="#2A1810" />
                  <rect x="278" y="454" width="10" height="48" fill="#2A1810" />
                  {/* Cabinet housing brass safe */}
                  <rect x="356" y="314" width="198" height="162" rx="4" fill="rgba(28,20,14,0.65)" stroke="#6E442B" strokeWidth="2" />
                </g>
              )}

              {/* Decorative Writing Desk Structure (for Study & Drafting) */}
              {(roomDef.theme === 'cipher_study' || roomDef.theme === 'cipher_drafting') && (
                <g>
                  <polygon points="300,520 620,520 638,548 286,548" fill="rgba(0,0,0,0.42)" />
                  <rect
                    x={roomDef.theme === 'cipher_study' ? 305 : 62}
                    y="336"
                    width={roomDef.theme === 'cipher_study' ? 310 : 240}
                    height="16"
                    rx="2"
                    fill="#4A2C1A"
                    stroke="#6E442B"
                    strokeWidth="1.5"
                  />
                  {/* Decoy Inkwell / Books on Desk */}
                  <rect
                    x={roomDef.theme === 'cipher_study' ? 560 : 235}
                    y="318"
                    width="34"
                    height="18"
                    rx="2"
                    fill="#3E2723"
                  />
                  <rect
                    x={roomDef.theme === 'cipher_study' ? 565 : 240}
                    y="311"
                    width="24"
                    height="7"
                    rx="1"
                    fill="#78350F"
                  />
                </g>
              )}

              {/* Vault Pedestal / Side Potted Fern Decoy */}
              {roomDef.theme === 'cipher_vault' && (
                <g>
                  <rect x="385" y="486" width="185" height="72" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2" />
                  <rect x="102" y="504" width="215" height="60" rx="3" fill="#2A1C15" stroke="#4D3322" strokeWidth="1.5" />
                </g>
              )}
            </g>
          )}

          {/* Soft Ambient Glow */}
          <rect x="0" y="0" width="1000" height="625" fill={`url(#glow-${roomDef.id})`} />
        </svg>

        {/* LAYER 2: Interactive Environmental Props (Inconspicuous & Cohesive) */}
        {sortedObjects.map((obj) => {
          if (!isVisible(obj)) return null;
          const isOpened = openedIds.has(obj.id);
          const isShaking = shakingLockId === obj.id;
          const isSciFi = palette.isSciFi;
          const lockVoteCount = lockVotes[obj.id] ? Object.keys(lockVotes[obj.id]).length : 0;
          const prop = obj.visualProp;

          const boxStyle: React.CSSProperties = {
            left: `${obj.x}%`,
            top: `${obj.y}%`,
            width: `${obj.w}%`,
            height: `${obj.h}%`,
          };

          const cursorClass = isHost ? 'cursor-pointer' : 'cursor-default';
          // Subtle material hover ONLY for host — no garish neon borders!
          const subtleHoverClass =
            isHost && !isOpened
              ? 'transition-[filter,transform] duration-150 hover:brightness-110'
              : 'transition-[filter,transform] duration-150';

          // 1. EXIT DOORS (Sci-Fi Bulkhead / Oak Archive / Steel Vault Wheel)
          if (obj.kind === 'exit_door') {
            const digits = obj.lockDigits || 3;
            const isVault = prop === 'door_vault';
            const isWood = prop === 'door_wood';

            return (
              <button
                key={obj.id}
                type="button"
                style={boxStyle}
                onMouseEnter={() => isHost && onHover(obj.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => isHost && onObjectClick(obj)}
                aria-label={obj.label}
                className={`group absolute focus:outline-none ${cursorClass} ${subtleHoverClass} ${
                  isShaking ? 'animate-lock-shake' : ''
                }`}
              >
                <div
                  className={`relative w-full h-full rounded-t-lg border-[3px] overflow-hidden ${
                    isWood
                      ? 'bg-[#24150D] border-[#523420]'
                      : isVault
                        ? 'bg-slate-900 border-slate-500'
                        : 'bg-slate-900 border-slate-600'
                  }`}
                >
                  {/* Open Portal */}
                  <div
                    className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${
                      isOpened ? 'opacity-100' : 'opacity-0'
                    } ${isSciFi ? 'bg-gradient-to-b from-sky-500/25 to-slate-950' : 'bg-gradient-to-b from-amber-500/20 to-stone-950'}`}
                  >
                    <span className="text-[11px] font-bold text-emerald-300 px-2 text-center">
                      Проход открыт
                    </span>
                  </div>

                  {/* Left Door Leaf */}
                  <div
                    className={`absolute inset-y-0 left-0 w-1/2 border-r transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isWood
                        ? 'bg-gradient-to-r from-[#4E301D] to-[#3D2415] border-[#21120A]'
                        : isVault
                          ? 'bg-gradient-to-r from-slate-600 to-slate-700 border-slate-900'
                          : 'bg-gradient-to-r from-slate-700 to-slate-800 border-slate-950'
                    } ${isOpened ? '-translate-x-[88%]' : 'translate-x-0'}`}
                  >
                    <div className="m-2.5 h-[36%] rounded-sm border border-black/30 bg-black/15" />
                    <div className="mx-2.5 h-[38%] rounded-sm border border-black/30 bg-black/15" />
                  </div>

                  {/* Right Door Leaf */}
                  <div
                    className={`absolute inset-y-0 right-0 w-1/2 border-l transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isWood
                        ? 'bg-gradient-to-l from-[#4E301D] to-[#3D2415] border-[#21120A]'
                        : isVault
                          ? 'bg-gradient-to-l from-slate-600 to-slate-700 border-slate-900'
                          : 'bg-gradient-to-l from-slate-700 to-slate-800 border-slate-950'
                    } ${isOpened ? 'translate-x-[88%]' : 'translate-x-0'}`}
                  >
                    <div className="m-2.5 h-[36%] rounded-sm border border-black/30 bg-black/15" />
                    <div className="mx-2.5 h-[38%] rounded-sm border border-black/30 bg-black/15" />
                  </div>

                  {/* Subtle Recessed Lock / Vault Wheel Plate */}
                  <div
                    className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center transition-opacity duration-300 ${
                      isOpened ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    {isVault ? (
                      <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-400/70 shadow-inner flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full border border-slate-500 flex items-center justify-center relative">
                          <div className="w-full h-0.5 bg-slate-400" />
                          <div className="h-full w-0.5 bg-slate-400 absolute" />
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-slate-400" />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`px-2 py-1.5 rounded border shadow-inner flex flex-col items-center gap-0.5 ${
                          isShaking
                            ? 'bg-red-950 border-red-500 text-red-200'
                            : isWood
                              ? 'bg-[#2C1B10] border-amber-700/50 text-amber-200/80'
                              : 'bg-slate-950/90 border-slate-600 text-slate-300'
                        }`}
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500/70" />
                        <div className="font-mono text-[9px] tracking-widest opacity-80">
                          {Array.from({ length: digits }).map((_, i) => (
                            <span key={i} className="mx-0.5">
                              •
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {lockVoteCount > 0 && (
                      <span className="mt-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-600 text-slate-200 font-mono text-[9px] font-semibold">
                        {lockVoteCount} гол.
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          }

          // 2. COLLECTIBLE REALISTIC TOOL (No bright glowing box!)
          if (obj.kind === 'item' && obj.itemData) {
            if (isOpened) return null;
            return (
              <button
                key={obj.id}
                type="button"
                style={boxStyle}
                onMouseEnter={() => isHost && onHover(obj.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => isHost && onObjectClick(obj)}
                aria-label={obj.label}
                className={`group absolute z-20 flex items-center justify-center focus:outline-none ${cursorClass} ${subtleHoverClass}`}
              >
                <div className="transition-transform duration-150 group-hover:scale-105">
                  {renderRealisticItemSvg(obj.itemData.icon)}
                </div>
              </button>
            );
          }

          // 3. ENVIRONMENTAL CLUES & INTERACTIVE PUZZLE DEVICES (Rendered as real physical objects, NOT yellow sticky notes!)
          if (obj.kind === 'note' || obj.kind === 'puzzle') {
            return (
              <button
                key={obj.id}
                type="button"
                style={boxStyle}
                onMouseEnter={() => isHost && onHover(obj.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => isHost && onObjectClick(obj)}
                aria-label={obj.label}
                className={`group absolute z-20 flex items-center justify-center focus:outline-none ${cursorClass} ${subtleHoverClass} ${
                  isShaking ? 'animate-lock-shake' : ''
                }`}
              >
                {/* Breaker Box / Relay Panel */}
                {prop === 'breaker_box' && (
                  <div className="w-full h-full rounded bg-slate-800 border-2 border-slate-600 p-1.5 flex flex-col justify-between shadow-inner">
                    <div className="flex items-center justify-between">
                      <div className="w-4 h-1 bg-amber-600/70 rounded-xs" />
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isOpened ? 'bg-emerald-400' : 'bg-red-500/60'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1 px-0.5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="h-3 bg-slate-950 border border-slate-700 rounded-xs" />
                      ))}
                    </div>
                    <div className="h-1 w-full bg-slate-700 rounded" />
                  </div>
                )}

                {/* Laser Optical Table */}
                {prop === 'laser_table' && (
                  <div className="w-full h-full rounded border border-slate-600 bg-slate-900/95 p-1.5 flex flex-col justify-between shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="w-2 h-2 rounded-full bg-red-500/80" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    </div>
                    <svg viewBox="0 0 100 50" className="w-full flex-1">
                      <rect x="6" y="4" width="88" height="42" fill="#090F1A" stroke="#334155" strokeWidth="1" />
                      <line x1="12" y1="15" x2="62" y2="15" stroke={isOpened ? '#EF4444' : '#64748B'} strokeWidth="1.5" strokeDasharray={isOpened ? undefined : '3 3'} />
                      <line x1="62" y1="15" x2="62" y2="38" stroke={isOpened ? '#EF4444' : '#475569'} strokeWidth="1.5" strokeDasharray={isOpened ? undefined : '3 3'} />
                      <line x1="62" y1="38" x2="86" y2="38" stroke={isOpened ? '#10B981' : '#475569'} strokeWidth="1.5" />
                      <rect x="57" y="10" width="10" height="10" fill="none" stroke="#94A3B8" strokeWidth="1" />
                      <circle cx="86" cy="38" r="3" fill={isOpened ? '#10B981' : '#475569'} />
                    </svg>
                  </div>
                )}

                {/* Balance Scale */}
                {prop === 'scale' && (
                  <div className="w-full h-full flex items-end justify-center pb-0.5">
                    <svg viewBox="0 0 100 75" className="w-full h-full">
                      <rect x="30" y="64" width="40" height="6" rx="2" fill="#78350F" stroke="#451A03" strokeWidth="1" />
                      <rect x="47.5" y="18" width="5" height="46" fill="#B45309" />
                      <line
                        x1="18"
                        y1={isOpened ? '24' : '21'}
                        x2="82"
                        y2={isOpened ? '24' : '27'}
                        stroke="#D97706"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <line x1="18" y1="24" x2="12" y2="48" stroke="#92400E" strokeWidth="1.2" />
                      <line x1="18" y1="24" x2="24" y2="48" stroke="#92400E" strokeWidth="1.2" />
                      <path d="M8 48 Q18 55 28 48 Z" fill="#D97706" />
                      <line x1="82" y1="24" x2="76" y2="48" stroke="#92400E" strokeWidth="1.2" />
                      <line x1="82" y1="24" x2="88" y2="48" stroke="#92400E" strokeWidth="1.2" />
                      <path d="M72 48 Q82 55 92 48 Z" fill="#D97706" />
                    </svg>
                  </div>
                )}

                {/* Monitor / Tablet / Radar Screen */}
                {(prop === 'monitor' || prop === 'tablet' || prop === 'radar') && (
                  <div className="w-full h-full rounded border-2 border-slate-600 bg-slate-900 p-1.5 flex flex-col justify-between shadow-md">
                    <div className="flex-1 rounded-xs bg-[#07111D] border border-slate-700/80 overflow-hidden flex items-center justify-center">
                      {prop === 'radar' ? (
                        <svg viewBox="0 0 60 60" className="w-full h-full p-1">
                          <circle cx="30" cy="30" r="24" fill="none" stroke="#1E3A5F" strokeWidth="1" />
                          <circle cx="30" cy="30" r="14" fill="none" stroke="#1E3A5F" strokeWidth="1" />
                          <line x1="6" y1="30" x2="54" y2="30" stroke="#1E3A5F" strokeWidth="0.8" />
                          <line x1="30" y1="6" x2="30" y2="54" stroke="#1E3A5F" strokeWidth="0.8" />
                          <polygon points="30,30 48,14 52,28" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="1" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 80 45" className="w-full h-full p-1">
                          <path d="M8 34 Q40 4 72 34" fill="none" stroke="#38BDF8" strokeWidth="1.5" opacity="0.7" />
                          <circle cx="40" cy="19" r="2.2" fill="#FBBF24" opacity="0.85" />
                        </svg>
                      )}
                    </div>
                    {prop === 'monitor' && (
                      <div className="mx-auto w-5 h-1.5 bg-slate-600 mt-0.5 rounded-b-xs" />
                    )}
                  </div>
                )}

                {/* Server LED Rack */}
                {prop === 'led_rack' && (
                  <div className="w-full h-full rounded bg-slate-950 border border-slate-700 p-2 flex flex-col justify-between">
                    <div className="grid grid-cols-3 gap-1.5 flex-1 items-center">
                      {[1, 2, 0, 1, 1, 1, 1, 1, 1].map((on, i) => (
                        <div
                          key={i}
                          className={`h-2.5 rounded-xs ${
                            on ? 'bg-sky-500/45 border border-sky-400/40' : 'bg-slate-800 border border-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="h-1 bg-slate-800 rounded mt-1" />
                  </div>
                )}

                {/* Cryo Pressure Gauge */}
                {prop === 'gauge' && (
                  <div className="w-11 h-11 rounded-full bg-amber-950 border-2 border-amber-700/80 shadow flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-amber-50/90 flex items-center justify-center relative">
                      <div className="w-0.5 h-3 bg-red-800 origin-bottom -translate-y-1 rotate-45" />
                    </div>
                  </div>
                )}

                {/* Astrolabe / Clock Dial Puzzle */}
                {prop === 'clock' && (
                  <div className="w-12 h-12 rounded-full bg-amber-950/90 border-2 border-amber-600/80 flex items-center justify-center shadow-inner">
                    <div className="w-9 h-9 rounded-full bg-amber-50/90 border border-amber-700 flex items-center justify-center relative">
                      <div
                        className={`w-0.5 h-3.5 bg-slate-900 origin-bottom -translate-y-1.5 transition-transform duration-500 ${
                          isOpened ? 'rotate-0' : 'rotate-45'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Brass Plaque / Industrial Pipe Valve Tag */}
                {prop === 'plaque' && (
                  <div className="w-14 h-9 rounded-xs bg-gradient-to-br from-slate-600 to-slate-800 border border-slate-400/50 shadow flex flex-col items-center justify-center px-1.5">
                    <div className="w-full h-0.5 bg-slate-300/35 mb-1" />
                    <div className="w-3/4 h-0.5 bg-slate-300/25" />
                  </div>
                )}

                {prop === 'pipe_tag' && (
                  <div className="relative w-16 h-10 rounded-xs bg-gradient-to-br from-amber-800 to-amber-950 border border-amber-500/60 shadow-md flex items-center justify-between px-2">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-amber-400/80 flex items-center justify-center">
                      <div className="w-1 h-1 rounded-full bg-amber-300" />
                    </div>
                    <div className="flex-1 ml-1.5 space-y-1">
                      <div className="h-0.5 w-full bg-amber-200/45" />
                      <div className="h-0.5 w-2/3 bg-amber-200/30" />
                    </div>
                  </div>
                )}

                {prop === 'protractor' && (
                  <svg viewBox="0 0 60 36" className="w-12 h-8 opacity-90">
                    <path d="M6 30 A24 24 0 0 1 54 30 Z" fill="rgba(217,119,6,0.35)" stroke="#B45309" strokeWidth="2" />
                    <path d="M16 30 A14 14 0 0 1 44 30" fill="none" stroke="#F59E0B" strokeWidth="1" />
                  </svg>
                )}

                {prop === 'blueprint' && (
                  <div className="w-12 h-9 rounded-xs bg-blue-950 border border-sky-400/50 p-1 flex flex-col justify-between shadow">
                    <div className="h-full w-full border border-sky-400/30 rounded-xs" />
                  </div>
                )}

                {prop === 'ledger' && (
                  <div className="w-full h-full max-w-[92px] max-h-[68px] rounded-xs bg-[#2B1D14] border border-amber-900/80 p-1.5 flex gap-1 shadow-md">
                    <div className="flex-1 rounded-xs bg-[#EDE0C8] p-1 space-y-1">
                      <div className="h-0.5 w-full bg-stone-500/40" />
                      <div className="h-0.5 w-2/3 bg-stone-500/40" />
                    </div>
                    <div className="flex-1 rounded-xs bg-[#E5D5B5] p-1 space-y-1">
                      <div className="h-3 w-full border border-stone-600/30" />
                    </div>
                  </div>
                )}
              </button>
            );
          }

          // 4. CONTAINERS & HIDDEN MECHANISMS (Blended organically into room furniture!)
          return (
            <button
              key={obj.id}
              type="button"
              style={boxStyle}
              onMouseEnter={() => isHost && onHover(obj.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => isHost && onObjectClick(obj)}
              aria-label={obj.label}
              className={`group absolute z-10 focus:outline-none ${cursorClass} ${subtleHoverClass} ${
                isShaking ? 'animate-lock-shake' : ''
              }`}
            >
              {/* DRAWER (Flush inside desk cabinetry) */}
              {obj.animation === 'drawer' && (
                <div
                  className={`relative w-full h-full rounded-sm border p-1.5 flex flex-col justify-between ${
                    isSciFi
                      ? 'bg-slate-800/95 border-slate-700'
                      : 'bg-[#3D2415] border-[#5C3822]'
                  }`}
                >
                  <div className="flex-1 rounded-xs bg-black/45 border border-black/30" />
                  <div
                    className={`h-[46%] w-full rounded-xs border flex items-center justify-center transition-transform duration-500 ease-out ${
                      isSciFi
                        ? 'bg-slate-700 border-slate-600'
                        : 'bg-[#54321D] border-[#73472B]'
                    } ${isOpened ? 'translate-y-4 shadow-xl' : 'translate-y-0'}`}
                  >
                    <div
                      className={`w-6 h-1 rounded-full ${
                        isSciFi ? 'bg-slate-400/70' : 'bg-amber-600/75'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* CABINET / CLOCK / SAFE */}
              {obj.animation === 'cabinet' && (
                <div
                  className={`relative w-full h-full rounded border overflow-hidden ${
                    isSciFi
                      ? 'bg-slate-900 border-slate-700'
                      : 'bg-[#2E1C11] border-[#52321E]'
                  }`}
                >
                  {/* Recessed Interior Shelf */}
                  <div className="absolute inset-1 rounded-xs bg-slate-950/90 border border-white/5 flex flex-col justify-around px-2">
                    <div className="h-0.5 w-full bg-white/10" />
                    <div className="h-0.5 w-full bg-white/10" />
                  </div>

                  {/* Door Panel */}
                  <div
                    className={`relative w-full h-full border-r flex flex-col items-center justify-center transition-all duration-500 origin-left ${
                      isSciFi
                        ? 'bg-gradient-to-b from-slate-700 to-slate-800 border-slate-600'
                        : 'bg-gradient-to-b from-[#4A2D1B] to-[#331E11] border-[#663F26]'
                    } ${
                      isOpened
                        ? '-translate-x-[76%] scale-x-50 opacity-85'
                        : 'translate-x-0 scale-x-100 opacity-100'
                    }`}
                  >
                    {prop === 'clock' && (
                      <>
                        <div className="w-10 h-10 rounded-full bg-amber-50/90 border-2 border-amber-700 mb-2 flex items-center justify-center shadow-inner">
                          <div className="w-0.5 h-3 bg-slate-900 origin-bottom -translate-y-1 rotate-45" />
                        </div>
                        <div className="w-8 h-16 rounded-xs bg-black/45 border border-amber-900/60 flex flex-col items-center justify-end pb-1.5">
                          <div className="w-0.5 h-9 bg-amber-500/70" />
                          <div className="w-3.5 h-3.5 rounded-full bg-amber-500/80" />
                        </div>
                      </>
                    )}

                    {prop === 'safe' && (
                      <div className="w-11 h-11 rounded-full bg-slate-900 border-2 border-slate-500 flex items-center justify-center shadow-inner">
                        <div className="w-6 h-6 rounded-full border border-slate-400/60 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-slate-400" />
                        </div>
                      </div>
                    )}

                    {prop !== 'clock' && prop !== 'safe' && !isOpened && (
                      <div
                        className={`w-1 h-4 rounded-full self-end mr-2 ${
                          isSciFi ? 'bg-slate-400/60' : 'bg-amber-600/75'
                        }`}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* SLIDING PANEL (Blueprint / Bookshelf / Chalkboard / Mirror) */}
              {obj.animation === 'slide' && (
                <div className="relative w-full h-full">
                  <div className="absolute inset-1 rounded bg-slate-950/90 border border-slate-800" />
                  <div
                    className={`relative w-full h-full rounded border-2 p-2 flex flex-col items-center justify-center transition-all duration-500 ease-out ${
                      prop === 'blueprint'
                        ? 'bg-[#0F2442] border-slate-500/70'
                        : prop === 'chalkboard'
                          ? 'bg-[#122620] border-[#52341F]'
                          : prop === 'mirror'
                            ? 'bg-gradient-to-br from-slate-400/85 via-slate-200/80 to-slate-500/85 border-amber-700/80'
                            : 'bg-[#3D2415] border-[#5E3A23]'
                    } ${isOpened ? 'translate-x-[68%] -rotate-2 opacity-85 shadow-2xl' : 'translate-x-0'}`}
                  >
                    {prop === 'bookshelf' && (
                      <div className="w-full h-full flex flex-col justify-between gap-1.5">
                        <div className="flex-1 flex items-end gap-1 px-1 border-b-2 border-[#21120A]">
                          <div className="w-2.5 h-[82%] bg-red-900/90 rounded-t-xs" />
                          <div className="w-2 h-[68%] bg-amber-800/90 rounded-t-xs" />
                          <div className="w-3 h-[86%] bg-emerald-900/90 rounded-t-xs" />
                          <div className="w-2.5 h-[74%] bg-slate-700 rounded-t-xs" />
                          <div className="w-2 h-[80%] bg-amber-700/80 rounded-t-xs rotate-3" />
                          <div className="w-2.5 h-[70%] bg-stone-700 rounded-t-xs" />
                        </div>
                        <div className="flex-1 flex items-end gap-1 px-1 border-b-2 border-[#21120A]">
                          <div className="w-3 h-[76%] bg-indigo-950 rounded-t-xs" />
                          <div className="w-2 h-[84%] bg-rose-900/90 rounded-t-xs" />
                          <div className="w-2.5 h-[66%] bg-amber-900 rounded-t-xs" />
                          <div className="w-3 h-[78%] bg-slate-800 rounded-t-xs" />
                        </div>
                      </div>
                    )}

                    {prop === 'blueprint' && (
                      <svg viewBox="0 0 100 70" className="w-full h-full opacity-55">
                        <rect x="6" y="6" width="88" height="58" fill="none" stroke="#7DD3FC" strokeWidth="1" />
                        <circle cx="38" cy="35" r="16" fill="none" stroke="#7DD3FC" strokeWidth="1" />
                        <line x1="60" y1="20" x2="86" y2="20" stroke="#7DD3FC" strokeWidth="1" />
                        <line x1="60" y1="35" x2="86" y2="35" stroke="#7DD3FC" strokeWidth="1" />
                        <line x1="60" y1="50" x2="80" y2="50" stroke="#7DD3FC" strokeWidth="1" />
                      </svg>
                    )}

                    {prop === 'chalkboard' && (
                      <svg viewBox="0 0 120 75" className="w-full h-full opacity-55">
                        <path d="M15 55 Q45 10 75 55" fill="none" stroke="#D1FAE5" strokeWidth="1.2" />
                        <line x1="85" y1="20" x2="108" y2="20" stroke="#D1FAE5" strokeWidth="1" />
                        <line x1="85" y1="32" x2="104" y2="32" stroke="#D1FAE5" strokeWidth="1" />
                        <polygon points="85,60 108,60 95,42" fill="none" stroke="#D1FAE5" strokeWidth="1" />
                      </svg>
                    )}

                    {prop === 'mirror' && (
                      <div className="w-full h-full relative overflow-hidden">
                        <div className="absolute -left-4 top-2 w-24 h-2 bg-white/35 -rotate-45" />
                        <div className="absolute -left-2 top-8 w-24 h-1 bg-white/25 -rotate-45" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* VENT / FLOOR HATCH (Matches surrounding wall/floor metal) */}
              {(obj.animation === 'vent' || obj.animation === 'hatch') && (
                <div className="relative w-full h-full">
                  <div className="absolute inset-0.5 rounded bg-slate-950 border border-slate-800 shadow-inner" />
                  <div
                    className={`relative w-full h-full rounded border p-2 flex flex-col justify-between transition-all duration-500 ${
                      isSciFi
                        ? 'bg-slate-800 border-slate-600'
                        : 'bg-stone-800 border-stone-600'
                    } ${
                      isOpened
                        ? '-translate-y-4 translate-x-7 rotate-6 opacity-80'
                        : 'translate-x-0 translate-y-0'
                    }`}
                  >
                    <div className="flex justify-between opacity-50">
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                    </div>
                    <div className="space-y-1">
                      <div className="h-0.5 w-full bg-black/55 rounded" />
                      <div className="h-0.5 w-full bg-black/55 rounded" />
                      <div className="h-0.5 w-full bg-black/55 rounded" />
                    </div>
                    <div className="flex justify-between opacity-50">
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                      <span className="w-1 h-1 rounded-full bg-slate-400" />
                    </div>
                  </div>
                </div>
              )}

              {/* LID CONTAINER (Toolbox / Briefcase / Casket — subtle latch, no glowing badges) */}
              {obj.animation === 'lid' && (
                <div className="relative w-full h-full flex flex-col justify-end">
                  <div
                    className={`relative w-full h-[76%] rounded border-2 flex items-center justify-center ${
                      prop === 'casket'
                        ? 'bg-[#3D2516] border-amber-700/70'
                        : prop === 'toolbox'
                          ? 'bg-gradient-to-b from-slate-700 to-slate-800 border-slate-500'
                          : 'bg-stone-800 border-stone-600'
                    }`}
                  >
                    {/* Subtle clasp / industrial bolts */}
                    {prop === 'toolbox' ? (
                      <div className="flex items-center justify-between w-full px-3">
                        <span className="w-2.5 h-3 rounded-xs bg-amber-600/80 border border-amber-400/40" />
                        <span className="h-1 w-8 rounded-full bg-slate-500/60" />
                        <span className="w-2.5 h-3 rounded-xs bg-amber-600/80 border border-amber-400/40" />
                      </div>
                    ) : (
                      <div className="w-4 h-2.5 rounded-xs bg-amber-700/80 border border-amber-500/40" />
                    )}
                    <div
                      className={`absolute -top-2 inset-x-0 h-3 rounded-t border-2 transition-transform duration-500 origin-top ${
                        prop === 'casket'
                          ? 'bg-[#4E301D] border-amber-700/70'
                          : prop === 'toolbox'
                            ? 'bg-slate-600 border-slate-500'
                            : 'bg-stone-700 border-stone-600'
                      } ${isOpened ? '-translate-y-4 -rotate-6 opacity-80' : 'translate-y-0'}`}
                    />
                  </div>
                </div>
              )}

              {/* UV PANEL / DEAD TERMINAL / DESK LAMP */}
              {obj.animation === 'uv_glow' && (
                <div
                  className={`relative w-full h-full rounded border transition-all duration-500 flex items-center justify-center ${
                    prop === 'lamp'
                      ? isOpened
                        ? 'bg-amber-950/35 border-amber-500/40 shadow-[0_0_24px_rgba(251,191,36,0.25)]'
                        : 'bg-transparent border-transparent'
                      : isOpened
                        ? prop === 'terminal'
                          ? 'bg-slate-900/95 border-sky-500/40'
                          : 'bg-violet-950/60 border-violet-400/50 shadow-[0_0_24px_rgba(167,139,250,0.28)]'
                        : 'bg-slate-900/85 border-slate-700/80'
                  }`}
                >
                  {prop === 'lamp' && (
                    <svg viewBox="0 0 100 85" className="w-full h-full">
                      <path d="M22 36 L44 36 L40 20 L26 20 Z" fill="#14532D" stroke="#22C55E" strokeOpacity="0.35" strokeWidth="1.5" />
                      <path d="M33 36 V66" stroke="#B45309" strokeWidth="3" />
                      <ellipse cx="33" cy="68" rx="14" ry="4" fill="#92400E" />
                      {isOpened && (
                        <polygon points="22,36 44,36 66,80 4,80" fill="rgba(253,224,71,0.18)" />
                      )}
                    </svg>
                  )}

                  {prop === 'terminal' && !isOpened && (
                    <div className="w-4/5 h-3/4 rounded-xs bg-black/75 border border-slate-700 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-red-600/60" />
                    </div>
                  )}

                  {prop === 'uv_panel' && !isOpened && (
                    <div className="w-full h-full p-2 flex flex-col justify-between opacity-30">
                      <div className="h-0.5 w-full bg-slate-500" />
                      <div className="h-0.5 w-2/3 bg-slate-500" />
                      <div className="h-0.5 w-full bg-slate-500" />
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}

        {/* LAYER 3: Dynamic In-Room Event Lighting & Atmosphere */}
        {activeEvent && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
          >
            {activeEvent.visualTone === 'red' && (
              <>
                <div className="absolute inset-0 bg-red-600/25 animate-room-alert" />
                <div
                  className="absolute inset-0"
                  style={{
                    boxShadow: 'inset 0 0 65px rgba(239, 68, 68, 0.72)',
                  }}
                />
                {/* Flashing ceiling siren beacons */}
                <div className="absolute top-2 left-8 w-20 h-3 rounded-full bg-red-500/80 blur-sm animate-room-alert" />
                <div className="absolute top-2 right-8 w-20 h-3 rounded-full bg-red-500/80 blur-sm animate-room-alert" />
                <div className="absolute top-2.5 left-14 w-3 h-3 rounded-full bg-red-300 shadow-[0_0_16px_4px_rgba(248,113,113,0.95)] animate-room-alert" />
                <div className="absolute top-2.5 right-14 w-3 h-3 rounded-full bg-red-300 shadow-[0_0_16px_4px_rgba(248,113,113,0.95)] animate-room-alert" />
              </>
            )}

            {activeEvent.visualTone === 'amber' && (
              <>
                <div className="absolute inset-0 bg-amber-500/20 animate-room-alert" />
                <div
                  className="absolute inset-0"
                  style={{
                    boxShadow: 'inset 0 0 70px rgba(245, 158, 11, 0.62)',
                  }}
                />
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-56 h-4 rounded-full bg-amber-400/70 blur-md animate-room-alert" />
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-amber-400/75 animate-room-alert" />
              </>
            )}

            {activeEvent.visualTone === 'crimson' && (
              <>
                {/* Flickering dying candlelight darkness in the mansion */}
                <div
                  className="absolute inset-0 animate-candle-flicker"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 42%, rgba(127,29,29,0.18) 0%, rgba(15,8,6,0.72) 78%, rgba(0,0,0,0.88) 100%)',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    boxShadow: 'inset 0 0 80px rgba(153, 27, 27, 0.65)',
                  }}
                />
              </>
            )}

            {activeEvent.visualTone === 'violet' && (
              <>
                {/* Celestial eclipse shadow + indigo corona wash */}
                <div
                  className="absolute inset-0 animate-room-alert"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 18%, rgba(139,92,246,0.22) 0%, rgba(15,23,42,0.58) 70%, rgba(9,9,18,0.78) 100%)',
                  }}
                />
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full border-2 border-violet-300/75 shadow-[0_0_28px_rgba(167,139,250,0.85)] bg-slate-950/85 animate-room-alert" />
              </>
            )}
          </div>
        )}

        {/* Discreet Corner Observation Label (Only when Host hovers — zero spoilers!) */}
        {isHost && hoveredObj && (
          <div className="pointer-events-none absolute bottom-2.5 left-3 z-30 px-2.5 py-1 rounded bg-slate-950/90 border border-slate-700/80 text-[11px] font-medium text-slate-200 shadow">
            {hoveredObj.label}
          </div>
        )}
      </div>
    );
  }
);
