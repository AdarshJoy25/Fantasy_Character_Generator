import { useState } from 'react';
import {
  Crosshair,
  Flame,
  Loader2,
  Shield,
  Skull,
  Sparkles,
  Sword,
} from 'lucide-react';
import type { ClassMetadata, FantasyClass } from '../data/fantasyGenerator';

interface ClassPortraitProps {
  classMeta: ClassMetadata;
  characterName: string;
  customPortraitUrl?: string;
  isLoading?: boolean;
}

const CLASS_ICON: Record<FantasyClass, typeof Sword> = {
  Mage: Sparkles,
  Rogue: Flame,
  Warrior: Sword,
  Archer: Crosshair,
  Paladin: Shield,
  Necromancer: Skull,
};

export function ClassPortrait({
  classMeta,
  characterName,
  customPortraitUrl,
  isLoading = false,
}: ClassPortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const activeSrc = customPortraitUrl ?? classMeta.portraitSrc;
  const hasError = failedSrc === activeSrc;
  const FallbackIcon = CLASS_ICON[classMeta.name];

  return (
    <div
      aria-busy={isLoading}
      className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-xl border border-[#8E6A37]/50 bg-[#120E0B] shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_8px_24px_rgba(0,0,0,0.45)] md:mx-0 md:aspect-auto md:h-full md:max-w-none md:min-h-[320px]"
    >
      {!hasError ? (
        <img
          key={activeSrc}
          src={activeSrc}
          alt={
            customPortraitUrl
              ? `Generated portrait of ${characterName}, ${classMeta.name}`
              : `${characterName} — ${classMeta.name} class reference`
          }
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(activeSrc)}
          className="h-full w-full object-cover object-top transition-opacity duration-200"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
          style={{
            background: `radial-gradient(circle at 50% 35%, ${classMeta.accentHex}26, #120E0B 75%)`,
          }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#8E6A37]/60 bg-[#1C1510] text-[#E0B462]">
            <FallbackIcon className="h-7 w-7" aria-hidden="true" />
          </div>
          <span className="font-display text-lg tracking-wide text-[#F4E8D1]">
            {classMeta.name}
          </span>
        </div>
      )}

      {/* Subtle warm antique frame vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#E2B866]/15"
      />

      {/* Loading Indicator Overlay */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#100C09]/82 px-4 text-center backdrop-blur-xs"
        >
          <Loader2
            className="h-8 w-8 animate-spin text-[#E2B866]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#F4E8D1]">
              Generating portrait...
            </p>
            <p className="text-xs text-[#C7B391]">
              {characterName} · {classMeta.name}
            </p>
          </div>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B08]/90 via-transparent to-transparent"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 text-xs text-[#E7D8BC]">
        <span className="font-display tracking-wide text-[#E7BD6D]">
          {classMeta.name}
        </span>
        <span aria-hidden="true" className="text-[#8E6A37]">
          ·
        </span>
        <span className="truncate pl-2 text-[#C9B696]">
          {customPortraitUrl ? 'Custom Portrait' : classMeta.epithet}
        </span>
      </div>
    </div>
  );
}
