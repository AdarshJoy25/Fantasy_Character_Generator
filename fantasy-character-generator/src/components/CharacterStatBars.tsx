import { Droplets, Heart, Swords } from 'lucide-react';
import type { CharacterStats } from '../data/fantasyGenerator';

interface CharacterStatBarsProps {
  stats: CharacterStats;
  compact?: boolean;
}

const STAT_CONFIG = [
  {
    key: 'health' as const,
    label: 'Health',
    max: 200,
    barColor: '#C9534F',
    iconColor: '#E07470',
    Icon: Heart,
  },
  {
    key: 'mana' as const,
    label: 'Mana',
    max: 150,
    barColor: '#5B94B8',
    iconColor: '#7AB4D9',
    Icon: Droplets,
  },
  {
    key: 'strength' as const,
    label: 'Strength',
    max: 100,
    barColor: '#D9A74A',
    iconColor: '#ECC06A',
    Icon: Swords,
  },
];

export function CharacterStatBars({
  stats,
  compact = false,
}: CharacterStatBarsProps) {
  return (
    <div
      className={
        compact
          ? 'grid grid-cols-1 gap-2'
          : 'grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-5'
      }
    >
      {STAT_CONFIG.map(({ key, label, max, barColor, iconColor, Icon }) => {
        const value = stats[key];
        const percentage = Math.max(4, Math.min(100, Math.round((value / max) * 100)));

        return (
          <div key={key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#C8B490]">
                <Icon
                  className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}
                  style={{ color: iconColor }}
                  aria-hidden="true"
                />
                {label}
              </span>
              <span className="font-semibold text-[#F8EED8] tabular-nums">
                {value}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label={label}
              aria-valuenow={value}
              aria-valuemin={0}
              aria-valuemax={max}
              className={
                compact
                  ? 'h-1.5 w-full overflow-hidden rounded-full border border-[#5B4527]/50 bg-[#120D0A]'
                  : 'h-2 w-full overflow-hidden rounded-full border border-[#6E532E]/60 bg-[#120D0A]'
              }
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: barColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
