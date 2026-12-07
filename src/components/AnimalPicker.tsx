import React from 'react';
import { ANIMAL_CHARACTERS, AnimalId } from '../shared/animals';
import { AnimalAvatar } from './AnimalAvatar';

interface Props {
  selected: AnimalId;
  onSelect: (animal: AnimalId) => void;
  compact?: boolean;
}

export const AnimalPicker: React.FC<Props> = React.memo(({ selected, onSelect, compact = false }) => {
  return (
    <div
      className={`surface-well rounded-2xl p-2.5 grid gap-2 ${
        compact ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-8'
      }`}
    >
      {ANIMAL_CHARACTERS.map((animal) => {
        const isActive = animal.id === selected;
        return (
          <button
            key={animal.id}
            type="button"
            onClick={() => onSelect(animal.id)}
            className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${
              isActive
                ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                : 'border-slate-200/90 bg-white hover:border-slate-300 text-slate-700 shadow-xs'
            }`}
            title={`${animal.name} — ${animal.tagline}`}
          >
            <AnimalAvatar
              animal={animal.id}
              size="sm"
              mood={isActive ? 'selected' : 'idle'}
            />
            <span className="text-[10px] font-semibold truncate w-full text-center">
              {animal.name.split(' ')[1] || animal.name}
            </span>
          </button>
        );
      })}
    </div>
  );
});
