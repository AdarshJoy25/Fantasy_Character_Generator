import { Eye, Layers, Trash2 } from 'lucide-react';
import { CharacterStatBars } from './CharacterStatBars';
import { CLASS_LOOKUP, type FantasyCharacter } from '../data/fantasyGenerator';

interface MyDeckSectionProps {
  deck: FantasyCharacter[];
  activeCharacterId: string;
  onViewCharacter: (entry: FantasyCharacter) => void;
  onRemoveFromDeck: (id: string) => void;
}

export function MyDeckSection({
  deck,
  activeCharacterId,
  onViewCharacter,
  onRemoveFromDeck,
}: MyDeckSectionProps) {
  return (
    <section
      aria-labelledby="my-deck-heading"
      className="space-y-4 border-t border-[#6B512D]/40 pt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-1">
          <h2
            id="my-deck-heading"
            className="font-display bg-gradient-to-b from-[#FFF0C8] via-[#E1B663] to-[#B07E34] bg-clip-text text-xl font-bold tracking-wide text-transparent sm:text-2xl"
          >
            My Deck
          </h2>
          <p className="text-xs text-[#C2AE8B]">
            Saved characters persist in your workshop ledger across browser refreshes.
          </p>
        </div>

        <span className="text-xs text-[#C2AE8B] tabular-nums whitespace-nowrap shrink-0">
          {deck.length} {deck.length === 1 ? 'card' : 'cards'} saved
        </span>
      </div>

      {deck.length === 0 ? (
        <div className="journal-surface flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#7A5D35]/50 px-6 py-10 text-center shadow-[0_14px_32px_rgba(0,0,0,0.45)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#8E6A37]/60 bg-[#1B140E] text-[#D8AD5C]">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="font-display text-base font-bold text-[#F3E5CA]">
              Your Deck Is Empty
            </p>
            <p className="text-xs leading-relaxed text-[#BFA984] sm:text-sm">
              Generate an adventurer above and click Save to Deck to preserve their portrait, stats, and backstory here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deck.map((entry) => {
            const meta = CLASS_LOOKUP[entry.characterClass];
            const portraitSrc = entry.portraitUrl ?? meta.portraitSrc;
            const isViewing = entry.id === activeCharacterId;

            return (
              <article
                key={entry.id}
                className={`journal-surface relative flex flex-col justify-between gap-4 rounded-xl border p-4 shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-colors duration-150 ${
                  isViewing
                    ? 'border-[#E2B866]/85 ring-1 ring-[#E2B866]/30'
                    : 'border-[#8E6A37]/55 hover:border-[#C59B52]/75'
                }`}
              >
                {/* Inner subtle folio frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#C89B50]/15"
                />

                <div className="relative space-y-3.5">
                  {/* Top Portrait + Identity Row */}
                  <div className="flex items-start gap-3.5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#8E6A37]/60 bg-[#120E0B]">
                      <img
                        src={portraitSrc}
                        alt={`${entry.name} — ${entry.characterClass}`}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          if (e.currentTarget.src !== meta.portraitSrc) {
                            e.currentTarget.src = meta.portraitSrc;
                          }
                        }}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1 pt-0.5">
                      <h3 className="truncate font-display text-base font-bold text-[#F8EBD0]">
                        {entry.name}
                      </h3>
                      <p
                        className="font-display text-sm font-bold tracking-wide"
                        style={{ color: meta.accentHex }}
                      >
                        {entry.characterClass}
                      </p>
                      <p className="truncate text-xs text-[#BFA984]">
                        {entry.origin}
                      </p>
                    </div>
                  </div>

                  {/* Mini RPG Stats */}
                  <div className="border-t border-[#7A5D35]/35 pt-3">
                    <CharacterStatBars stats={entry.stats} compact />
                  </div>

                  {/* Backstory Snippet (if saved) */}
                  {entry.backstory && (
                    <p className="line-clamp-2 border-t border-[#7A5D35]/35 pt-2.5 text-xs leading-relaxed text-[#DDD0B8]">
                      {entry.backstory}
                    </p>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="relative flex items-center justify-between gap-2 border-t border-[#7A5D35]/35 pt-3">
                  <button
                    type="button"
                    onClick={() => onViewCharacter(entry)}
                    className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#A67E3E]/65 bg-gradient-to-b from-[#2E2218] to-[#1D150F] px-3 py-1.5 text-xs font-medium text-[#F4E6CA] transition-all duration-150 hover:border-[#E2B866] hover:from-[#3B2C1F] hover:to-[#271C13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#E2B866]" aria-hidden="true" />
                    {isViewing ? 'Viewing' : 'View Card'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveFromDeck(entry.id)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#7E3A3F]/70 bg-[#231315]/90 px-3 py-1.5 text-xs font-medium text-[#F3D1D4] transition-colors duration-150 hover:border-[#C75B64] hover:bg-[#32191C] hover:text-[#FFF0F1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6828B] whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove from Deck
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
