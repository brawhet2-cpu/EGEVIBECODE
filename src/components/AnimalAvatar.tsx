import React from 'react';
import { AnimalId, getAnimalMeta } from '../shared/animals';

interface Props {
  animal: AnimalId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'idle' | 'selected' | 'celebrate';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-6 h-6 rounded-lg',
  sm: 'w-10 h-10',
  md: 'w-13 h-13',
  lg: 'w-18 h-18',
  xl: 'w-26 h-26',
};

export const AnimalAvatar: React.FC<Props> = React.memo(({
  animal,
  size = 'md',
  mood = 'idle',
  className = '',
}) => {
  const meta = getAnimalMeta(animal);

  const moodClass =
    mood === 'celebrate'
      ? 'animate-animal-celebrate'
      : mood === 'selected'
        ? 'animate-animal-pop'
        : '';

  const leftHandClass = mood === 'celebrate' ? 'animate-hand-cheer-left' : '';
  const rightHandClass = mood === 'celebrate' ? 'animate-hand-cheer-right' : '';

  return (
    <div
      className={`rounded-2xl flex items-end justify-center shrink-0 border border-slate-200/80 overflow-hidden shadow-xs ${SIZE_MAP[size]} ${moodClass} ${className}`}
      style={{ backgroundColor: meta.bgHex }}
      title={meta.name}
    >
      <svg viewBox="0 0 80 80" className="w-full h-full" aria-label={meta.name}>
        {animal === 'fox' && (
          <g>
            <path d="M22,78 C22,55 30,49 40,49 C50,49 58,55 58,78 Z" fill="#EA580C" />
            <path d="M32,78 C32,60 36,53 40,53 C44,53 48,60 48,78 Z" fill="#FFF7ED" />
            <circle cx="14" cy="62" r="5.8" fill="#F97316" className={leftHandClass} />
            <circle cx="66" cy="62" r="5.8" fill="#F97316" className={rightHandClass} />
            <polygon points="18,10 32,23 20,33" fill="#EA580C" />
            <polygon points="62,10 48,23 60,33" fill="#EA580C" />
            <polygon points="21,14 29,22 22,28" fill="#FED7AA" />
            <polygon points="59,14 51,22 58,28" fill="#FED7AA" />
            <ellipse cx="40" cy="34" rx="18" ry="15" fill="#F97316" />
            <path d="M22,35 Q31,47 40,49 Q49,47 58,35 Q49,38 40,42 Q31,38 22,35 Z" fill="#FFF7ED" />
            <circle cx="33" cy="31" r="2.4" fill="#0F172A" />
            <circle cx="47" cy="31" r="2.4" fill="#0F172A" />
            <circle cx="33.8" cy="30.2" r="0.8" fill="#FFFFFF" />
            <circle cx="47.8" cy="30.2" r="0.8" fill="#FFFFFF" />
            <ellipse cx="40" cy="40" rx="3.2" ry="2.2" fill="#0F172A" />
          </g>
        )}

        {animal === 'owl' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#6D28D9" />
            <ellipse cx="40" cy="67" rx="11" ry="11" fill="#EDE9FE" />
            <circle cx="13.5" cy="62" r="5.8" fill="#7C3AED" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#7C3AED" className={rightHandClass} />
            <polygon points="22,12 32,19 25,25" fill="#5B21B6" />
            <polygon points="58,12 48,19 55,25" fill="#5B21B6" />
            <circle cx="40" cy="33" r="18" fill="#7C3AED" />
            <circle cx="33" cy="31" r="7" fill="#EDE9FE" />
            <circle cx="47" cy="31" r="7" fill="#EDE9FE" />
            <circle cx="33" cy="31" r="3.4" fill="#0F172A" />
            <circle cx="47" cy="31" r="3.4" fill="#0F172A" />
            <circle cx="34" cy="29.8" r="1.1" fill="#FFFFFF" />
            <circle cx="48" cy="29.8" r="1.1" fill="#FFFFFF" />
            <polygon points="37,35 43,35 40,41" fill="#F59E0B" />
          </g>
        )}

        {animal === 'cat' && (
          <g>
            <path d="M23,78 C23,55 31,49 40,49 C49,49 57,55 57,78 Z" fill="#2563EB" />
            <ellipse cx="40" cy="66" rx="8.5" ry="10" fill="#EFF6FF" />
            <circle cx="14.5" cy="62" r="5.6" fill="#3B82F6" className={leftHandClass} />
            <circle cx="65.5" cy="62" r="5.6" fill="#3B82F6" className={rightHandClass} />
            <polygon points="21,10 33,21 21,29" fill="#2563EB" />
            <polygon points="59,10 47,21 59,29" fill="#2563EB" />
            <polygon points="23.5,14 30,21 23.5,25.5" fill="#BFDBFE" />
            <polygon points="56.5,14 50,21 56.5,25.5" fill="#BFDBFE" />
            <circle cx="40" cy="33" r="17.5" fill="#3B82F6" />
            <ellipse cx="40" cy="39" rx="8.5" ry="6" fill="#EFF6FF" />
            <circle cx="33" cy="31" r="2.5" fill="#0F172A" />
            <circle cx="47" cy="31" r="2.5" fill="#0F172A" />
            <circle cx="33.8" cy="30" r="0.8" fill="#FFFFFF" />
            <circle cx="47.8" cy="30" r="0.8" fill="#FFFFFF" />
            <polygon points="38,36 42,36 40,39" fill="#EC4899" />
            <line x1="21" y1="36" x2="29" y2="37" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="51" y1="37" x2="59" y2="36" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {animal === 'bear' && (
          <g>
            <path d="M20,78 C20,53 29,47 40,47 C51,47 60,53 60,78 Z" fill="#78350F" />
            <ellipse cx="40" cy="67" rx="10" ry="11" fill="#FDE68A" />
            <circle cx="12.5" cy="62" r="6" fill="#92400E" className={leftHandClass} />
            <circle cx="67.5" cy="62" r="6" fill="#92400E" className={rightHandClass} />
            <circle cx="25" cy="18" r="6.5" fill="#78350F" />
            <circle cx="55" cy="18" r="6.5" fill="#78350F" />
            <circle cx="25" cy="18" r="3.4" fill="#D97706" />
            <circle cx="55" cy="18" r="3.4" fill="#D97706" />
            <circle cx="40" cy="33" r="18" fill="#92400E" />
            <ellipse cx="40" cy="38.5" rx="8.5" ry="6.2" fill="#FDE68A" />
            <circle cx="33" cy="30" r="2.4" fill="#0F172A" />
            <circle cx="47" cy="30" r="2.4" fill="#0F172A" />
            <ellipse cx="40" cy="36.5" rx="3.4" ry="2.3" fill="#0F172A" />
            <path d="M37,40.5 Q40,43 43,40.5" fill="none" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {animal === 'rabbit' && (
          <g>
            <path d="M23,78 C23,55 31,49 40,49 C49,49 57,55 57,78 Z" fill="#EF4444" />
            <ellipse cx="40" cy="67" rx="8.5" ry="10" fill="#FEF2F2" />
            <circle cx="14.5" cy="62" r="5.5" fill="#F87171" className={leftHandClass} />
            <circle cx="65.5" cy="62" r="5.5" fill="#F87171" className={rightHandClass} />
            <ellipse cx="32" cy="16" rx="5" ry="12" fill="#EF4444" />
            <ellipse cx="48" cy="16" rx="5" ry="12" fill="#EF4444" />
            <ellipse cx="32" cy="16" rx="2.4" ry="7.5" fill="#FECACA" />
            <ellipse cx="48" cy="16" rx="2.4" ry="7.5" fill="#FECACA" />
            <circle cx="40" cy="35" r="16" fill="#F87171" />
            <ellipse cx="40" cy="40" rx="7.5" ry="5.5" fill="#FEF2F2" />
            <circle cx="33.5" cy="32.5" r="2.3" fill="#0F172A" />
            <circle cx="46.5" cy="32.5" r="2.3" fill="#0F172A" />
            <circle cx="34.2" cy="31.7" r="0.7" fill="#FFFFFF" />
            <circle cx="47.2" cy="31.7" r="0.7" fill="#FFFFFF" />
            <ellipse cx="40" cy="38" rx="2.6" ry="1.8" fill="#DC2626" />
          </g>
        )}

        {animal === 'wolf' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#475569" />
            <path d="M31,78 C31,59 35,52 40,52 C45,52 49,59 49,78 Z" fill="#F1F5F9" />
            <circle cx="13.5" cy="62" r="5.8" fill="#64748B" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#64748B" className={rightHandClass} />
            <polygon points="21,11 32,22 21,30" fill="#475569" />
            <polygon points="59,11 48,22 59,30" fill="#475569" />
            <polygon points="23.5,15 29.5,22 23.5,26" fill="#CBD5E1" />
            <polygon points="56.5,15 50.5,22 56.5,26" fill="#CBD5E1" />
            <ellipse cx="40" cy="34" rx="17.5" ry="15.5" fill="#64748B" />
            <path d="M25,36 Q32,47 40,49 Q48,47 55,36 Q48,38 40,41 Q32,38 25,36 Z" fill="#F1F5F9" />
            <circle cx="33" cy="31" r="2.3" fill="#0F172A" />
            <circle cx="47" cy="31" r="2.3" fill="#0F172A" />
            <polygon points="37.5,39.5 42.5,39.5 40,42.5" fill="#0F172A" />
          </g>
        )}

        {animal === 'panda' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#0F172A" />
            <ellipse cx="40" cy="68" rx="11" ry="10" fill="#FFFFFF" />
            <circle cx="13" cy="62" r="5.8" fill="#0F172A" className={leftHandClass} />
            <circle cx="67" cy="62" r="5.8" fill="#0F172A" className={rightHandClass} />
            <circle cx="25" cy="17" r="6.2" fill="#0F172A" />
            <circle cx="55" cy="17" r="6.2" fill="#0F172A" />
            <circle cx="40" cy="33" r="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
            <ellipse cx="32" cy="31" rx="5.4" ry="4.5" transform="rotate(-18 32 31)" fill="#0F172A" />
            <ellipse cx="48" cy="31" rx="5.4" ry="4.5" transform="rotate(18 48 31)" fill="#0F172A" />
            <circle cx="32.4" cy="30.6" r="1.4" fill="#FFFFFF" />
            <circle cx="47.6" cy="30.6" r="1.4" fill="#FFFFFF" />
            <ellipse cx="40" cy="38" rx="3" ry="2" fill="#0F172A" />
            <path d="M37,41.5 Q40,44 43,41.5" fill="none" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {animal === 'raccoon' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#475569" />
            <ellipse cx="40" cy="67" rx="9.5" ry="10" fill="#E2E8F0" />
            <circle cx="13.5" cy="62" r="5.8" fill="#334155" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#334155" className={rightHandClass} />
            <polygon points="22,12 32,20 24,26" fill="#334155" />
            <polygon points="58,12 48,20 56,26" fill="#334155" />
            <circle cx="40" cy="33" r="17.5" fill="#94A3B8" />
            <rect x="25" y="27" width="30" height="9" rx="4.5" fill="#1E293B" />
            <circle cx="33" cy="31.5" r="2.4" fill="#FFFFFF" />
            <circle cx="47" cy="31.5" r="2.4" fill="#FFFFFF" />
            <circle cx="33" cy="31.5" r="1.2" fill="#0F172A" />
            <circle cx="47" cy="31.5" r="1.2" fill="#0F172A" />
            <ellipse cx="40" cy="39.5" rx="6.5" ry="4.5" fill="#F8FAFC" />
            <circle cx="40" cy="38.5" r="2.2" fill="#0F172A" />
          </g>
        )}

        {animal === 'penguin' && (
          <g>
            <path d="M20,78 C20,52 29,46 40,46 C51,46 60,52 60,78 Z" fill="#1E293B" />
            <ellipse cx="40" cy="67" rx="12" ry="11" fill="#FFFFFF" />
            <circle cx="13" cy="62" r="5.8" fill="#334155" className={leftHandClass} />
            <circle cx="67" cy="62" r="5.8" fill="#334155" className={rightHandClass} />
            <circle cx="40" cy="32" r="17.5" fill="#1E293B" />
            <ellipse cx="34" cy="33" rx="6.5" ry="7.5" fill="#FFFFFF" />
            <ellipse cx="46" cy="33" rx="6.5" ry="7.5" fill="#FFFFFF" />
            <circle cx="34" cy="32" r="2.4" fill="#0F172A" />
            <circle cx="46" cy="32" r="2.4" fill="#0F172A" />
            <circle cx="34.8" cy="31.2" r="0.8" fill="#FFFFFF" />
            <circle cx="46.8" cy="31.2" r="0.8" fill="#FFFFFF" />
            <polygon points="36,37 44,37 40,43" fill="#F97316" />
          </g>
        )}

        {animal === 'frog' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#16A34A" />
            <ellipse cx="40" cy="67" rx="11" ry="10.5" fill="#DCFCE7" />
            <circle cx="13.5" cy="62" r="5.8" fill="#22C55E" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#22C55E" className={rightHandClass} />
            <circle cx="29" cy="21" r="7" fill="#22C55E" />
            <circle cx="51" cy="21" r="7" fill="#22C55E" />
            <ellipse cx="40" cy="35" rx="19" ry="13.5" fill="#22C55E" />
            <circle cx="29" cy="21" r="4.2" fill="#FFFFFF" />
            <circle cx="51" cy="21" r="4.2" fill="#FFFFFF" />
            <circle cx="29" cy="21" r="2.2" fill="#0F172A" />
            <circle cx="51" cy="21" r="2.2" fill="#0F172A" />
            <circle cx="28" cy="36" r="3" fill="#86EFAC" />
            <circle cx="52" cy="36" r="3" fill="#86EFAC" />
            <path d="M32,39 Q40,45 48,39" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {animal === 'lion' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#D97706" />
            <ellipse cx="40" cy="67" rx="10" ry="10" fill="#FEF3C7" />
            <circle cx="13" cy="62" r="5.8" fill="#F59E0B" className={leftHandClass} />
            <circle cx="67" cy="62" r="5.8" fill="#F59E0B" className={rightHandClass} />
            {/* Mane */}
            <circle cx="40" cy="31" r="21.5" fill="#B45309" />
            <circle cx="26" cy="18" r="5.2" fill="#B45309" />
            <circle cx="54" cy="18" r="5.2" fill="#B45309" />
            <circle cx="26" cy="19" r="3" fill="#FDE68A" />
            <circle cx="54" cy="19" r="3" fill="#FDE68A" />
            {/* Face */}
            <circle cx="40" cy="32" r="15" fill="#F59E0B" />
            <ellipse cx="40" cy="37.5" rx="7.5" ry="5.5" fill="#FEF3C7" />
            <circle cx="34" cy="30" r="2.2" fill="#0F172A" />
            <circle cx="46" cy="30" r="2.2" fill="#0F172A" />
            <polygon points="37,35 43,35 40,38.5" fill="#78350F" />
            <path d="M37,40 Q40,42.5 43,40" fill="none" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {animal === 'koala' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#64748B" />
            <ellipse cx="40" cy="67" rx="10" ry="10.5" fill="#F1F5F9" />
            <circle cx="13.5" cy="62" r="5.8" fill="#94A3B8" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#94A3B8" className={rightHandClass} />
            <circle cx="20" cy="27" r="9" fill="#64748B" />
            <circle cx="60" cy="27" r="9" fill="#64748B" />
            <circle cx="20" cy="27" r="5.2" fill="#E2E8F0" />
            <circle cx="60" cy="27" r="5.2" fill="#E2E8F0" />
            <circle cx="40" cy="34" r="16.5" fill="#94A3B8" />
            <circle cx="33" cy="31" r="2.3" fill="#0F172A" />
            <circle cx="47" cy="31" r="2.3" fill="#0F172A" />
            <ellipse cx="40" cy="36" rx="4.2" ry="6" fill="#1E293B" />
            <circle cx="38.8" cy="34" r="1" fill="#64748B" />
          </g>
        )}

        {animal === 'tiger' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#EA580C" />
            <ellipse cx="40" cy="67" rx="9.5" ry="10.5" fill="#FFF7ED" />
            <circle cx="13.5" cy="62" r="5.8" fill="#F97316" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.8" fill="#F97316" className={rightHandClass} />
            <circle cx="25" cy="18" r="6" fill="#EA580C" />
            <circle cx="55" cy="18" r="6" fill="#EA580C" />
            <circle cx="25" cy="18" r="3" fill="#FED7AA" />
            <circle cx="55" cy="18" r="3" fill="#FED7AA" />
            <circle cx="40" cy="33" r="17.5" fill="#F97316" />
            {/* Tiger stripes */}
            <path d="M36,16 L40,21 L44,16" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="23" y1="30" x2="28" y2="31" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="57" y1="30" x2="52" y2="31" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="40" cy="39" rx="8" ry="5.5" fill="#FFF7ED" />
            <circle cx="33" cy="31" r="2.4" fill="#0F172A" />
            <circle cx="47" cy="31" r="2.4" fill="#0F172A" />
            <polygon points="37.5,36.5 42.5,36.5 40,39.5" fill="#0F172A" />
          </g>
        )}

        {animal === 'hedgehog' && (
          <g>
            <path d="M21,78 C21,54 30,48 40,48 C50,48 59,54 59,78 Z" fill="#92400E" />
            <ellipse cx="40" cy="67" rx="10" ry="10.5" fill="#FEF3C7" />
            <circle cx="13.5" cy="62" r="5.6" fill="#D97706" className={leftHandClass} />
            <circle cx="66.5" cy="62" r="5.6" fill="#D97706" className={rightHandClass} />
            {/* Spikes */}
            <polygon points="18,28 24,13 33,20 40,9 47,20 56,13 62,28 57,42 23,42" fill="#78350F" />
            <circle cx="40" cy="34" r="15.5" fill="#FDE68A" />
            <circle cx="33.5" cy="32" r="2.3" fill="#0F172A" />
            <circle cx="46.5" cy="32" r="2.3" fill="#0F172A" />
            <circle cx="34.2" cy="31.2" r="0.7" fill="#FFFFFF" />
            <circle cx="47.2" cy="31.2" r="0.7" fill="#FFFFFF" />
            <circle cx="40" cy="38.5" r="2.8" fill="#0F172A" />
          </g>
        )}

        {animal === 'duck' && (
          <g>
            <path d="M22,78 C22,55 30,49 40,49 C50,49 58,55 58,78 Z" fill="#EAB308" />
            <ellipse cx="40" cy="67" rx="9.5" ry="10" fill="#FEF9C3" />
            <circle cx="14" cy="62" r="5.6" fill="#FACC15" className={leftHandClass} />
            <circle cx="66" cy="62" r="5.6" fill="#FACC15" className={rightHandClass} />
            {/* Tuft */}
            <path d="M38,16 Q40,9 44,14 Q47,11 45,17" fill="#FACC15" />
            <circle cx="40" cy="33" r="17" fill="#FACC15" />
            <circle cx="33.5" cy="30" r="2.5" fill="#0F172A" />
            <circle cx="46.5" cy="30" r="2.5" fill="#0F172A" />
            <circle cx="34.3" cy="29.2" r="0.8" fill="#FFFFFF" />
            <circle cx="47.3" cy="29.2" r="0.8" fill="#FFFFFF" />
            <ellipse cx="40" cy="37.5" rx="7.5" ry="4" fill="#F97316" />
          </g>
        )}

        {animal === 'deer' && (
          <g>
            <path d="M22,78 C22,55 30,49 40,49 C50,49 58,55 58,78 Z" fill="#B45309" />
            <ellipse cx="40" cy="67" rx="9" ry="10.5" fill="#FEF3C7" />
            <circle cx="14" cy="62" r="5.6" fill="#D97706" className={leftHandClass} />
            <circle cx="66" cy="62" r="5.6" fill="#D97706" className={rightHandClass} />
            {/* Antlers */}
            <path d="M31,20 L26,9 M28,15 L22,13" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M49,20 L54,9 M52,15 L58,13" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
            {/* Ears */}
            <ellipse cx="22" cy="27" rx="5.5" ry="3.2" transform="rotate(-25 22 27)" fill="#B45309" />
            <ellipse cx="58" cy="27" rx="5.5" ry="3.2" transform="rotate(25 58 27)" fill="#B45309" />
            {/* Head */}
            <circle cx="40" cy="34" r="16" fill="#D97706" />
            <ellipse cx="40" cy="39.5" rx="7.5" ry="5.5" fill="#FEF3C7" />
            <circle cx="33.5" cy="31.5" r="2.3" fill="#0F172A" />
            <circle cx="46.5" cy="31.5" r="2.3" fill="#0F172A" />
            <ellipse cx="40" cy="37" rx="3" ry="2.2" fill="#451A03" />
          </g>
        )}
      </svg>
    </div>
  );
});
