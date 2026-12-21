import React from 'react';
import { MYSTLING_DATABASE } from '../data/database';
import { getMystlingSkillTier } from '../types';
import type { MystlingState } from '../types';

interface MystlingItemProps {
  mystling?: MystlingState;
  size?: 'normal' | 'small';
  className?: string;
}

export const MystlingItem: React.FC<MystlingItemProps> = ({
  mystling,
  size = 'normal',
  className = '',
}) => {
  const def = mystling ? MYSTLING_DATABASE[mystling.id] : undefined;
  const dim = size === 'small' ? 'w-14 h-14' : 'w-16 h-16';

  if (!mystling || !def) {
    return (
      <div
        className={`relative ${dim} flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-500/40 bg-zinc-900/50 text-zinc-400 hover:border-accent/60 hover:text-zinc-200 transition-colors ${className}`}
        title="Select Active Mystling"
      >
        <span className="text-base font-black leading-none">+</span>
        <span className="text-[7px] font-black uppercase tracking-wider mt-0.5 opacity-80">Mystling</span>
      </div>
    );
  }

  const tier = getMystlingSkillTier(mystling.stars);

  return (
    <div
      className={`relative ${dim} flex items-center justify-center ${className}`}
      title={`${def.name} (${mystling.stars}★ · Skill Lv.${tier})`}
    >
      <img
        src={`${import.meta.env.BASE_URL}assets/frames/gear/frame_${def.rarity}.png`}
        alt={def.rarity}
        className="absolute inset-0 w-full h-full object-contain"
      />
      <img
        src={`${import.meta.env.BASE_URL}assets/mystlings/mystling_${def.id}.png`}
        alt={def.name}
        className="relative z-10 w-3/4 h-3/4 object-contain"
      />
      <div className="absolute -bottom-1 -right-1 z-20 flex items-center gap-0.5 bg-black/80 border border-amber-400/60 rounded-full px-1.5 py-0.5 shadow">
        <img
          src={`${import.meta.env.BASE_URL}assets/ui/Star_Full.png`}
          alt=""
          className="w-2.5 h-2.5 object-contain"
        />
        <span className="text-[8px] font-black text-amber-300 leading-none">{mystling.stars}</span>
      </div>
    </div>
  );
};
