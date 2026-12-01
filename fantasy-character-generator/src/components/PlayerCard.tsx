import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCw,
  ScrollText,
} from 'lucide-react';
import { CharacterStatBars } from './CharacterStatBars';
import { ClassPortrait } from './ClassPortrait';
import type { ClassMetadata, FantasyCharacter } from '../data/fantasyGenerator';

interface PlayerCardProps {
  character: FantasyCharacter;
  classMeta: ClassMetadata;
  isGeneratingPortrait: boolean;
  portraitError: string | null;
  isGeneratingBackstory: boolean;
  backstoryError: string | null;
  isSavedInDeck: boolean;
  deckFeedback: string | null;
  copied: boolean;
  onGenerateCharacter: () => void;
  onGeneratePortrait: () => void;
  onGenerateBackstory: () => void;
  onSaveToDeck: () => void;
  onCopyDetails: () => void;
}

function CornerFiligree({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
    >
      <path
        d="M3 37V14C3 7.925 7.925 3 14 3H37"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeOpacity="0.75"
      />
      <path
        d="M8 31V15C8 11.134 11.134 8 15 8H31"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <circle cx="8" cy="8" r="2.4" fill="currentColor" fillOpacity="0.8" />
    </svg>
  );
}

export function PlayerCard({
  character,
  classMeta,
  isGeneratingPortrait,
  portraitError,
  isGeneratingBackstory,
  backstoryError,
  isSavedInDeck,
  deckFeedback,
  copied,
  onGenerateCharacter,
  onGeneratePortrait,
  onGenerateBackstory,
  onSaveToDeck,
  onCopyDetails,
}: PlayerCardProps) {
  const hasCustomPortrait = Boolean(character.portraitUrl);

  return (
    <section
      aria-live="polite"
      aria-label="Player Card"
      className="journal-surface relative rounded-2xl border-2 border-[#A67D3E]/70 p-5 shadow-[0_26px_64px_rgba(0,0,0,0.8),0_0_42px_rgba(196,144,62,0.14),inset_0_1px_0_rgba(255,234,184,0.16)] sm:p-7"
    >
      {/* Inner metallic brass frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#D4A853]/25"
      />

      {/* Decorative Metallic Corner Filigree */}
      <CornerFiligree className="pointer-events-none absolute top-2 left-2 h-8 w-8 text-[#E1B663]" />
      <CornerFiligree className="pointer-events-none absolute top-2 right-2 h-8 w-8 rotate-90 text-[#E1B663]" />
      <CornerFiligree className="pointer-events-none absolute bottom-2 right-2 h-8 w-8 rotate-180 text-[#E1B663]" />
      <CornerFiligree className="pointer-events-none absolute bottom-2 left-2 h-8 w-8 -rotate-90 text-[#E1B663]" />

      <div
        key={character.id}
        className="animate-character-reveal relative grid grid-cols-1 items-stretch gap-6 md:grid-cols-12 md:gap-7"
      >
        {/* Left Portrait & Portrait Controls Column */}
        <div className="flex flex-col gap-3 md:col-span-5">
          <div className="flex-1">
            <ClassPortrait
              classMeta={classMeta}
              characterName={character.name}
              customPortraitUrl={character.portraitUrl}
              isLoading={isGeneratingPortrait}
            />
          </div>

          {portraitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#7E3A3F] bg-[#241315] px-3 py-2.5 text-xs leading-relaxed text-[#F5D8DA]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#E6828B]"
                aria-hidden="true"
              />
              <span>{portraitError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onGeneratePortrait}
            disabled={isGeneratingPortrait}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#A67E3E]/70 bg-gradient-to-b from-[#2E2218] to-[#1D150F] px-4 py-2 text-sm font-medium text-[#F4E6CA] shadow-[inset_0_1px_0_rgba(244,216,158,0.16),0_4px_12px_rgba(0,0,0,0.4)] transition-all duration-150 hover:border-[#E2B866] hover:from-[#3B2C1F] hover:to-[#271C13] hover:shadow-[inset_0_1px_0_rgba(244,216,158,0.25),0_0_18px_rgba(212,168,83,0.22)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
          >
            {isGeneratingPortrait ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin text-[#E2B866]"
                  aria-hidden="true"
                />
                Generating...
              </>
            ) : hasCustomPortrait ? (
              <>
                <RotateCw className="h-4 w-4 text-[#E2B866]" aria-hidden="true" />
                Regenerate Portrait
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 text-[#E2B866]" aria-hidden="true" />
                Generate Portrait
              </>
            )}
          </button>
        </div>

        {/* Right Identity, Stats, Backstory & Card Actions */}
        <div className="flex flex-col justify-between gap-4 md:col-span-7">
          <div className="space-y-4">
            {/* Core Identity: Mystical Character Name & Fantasy Class */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-8">
                <span className="block text-xs font-medium tracking-wider text-[#BFA984]">
                  Name
                </span>
                <h2 className="mt-1 font-display bg-gradient-to-b from-[#FFF2CE] via-[#E5BB68] to-[#B88439] bg-clip-text text-2xl font-bold tracking-tight text-transparent drop-shadow-[0_1px_8px_rgba(212,168,83,0.22)] text-balance sm:text-3xl">
                  {character.name}
                </h2>
              </div>

              <div className="sm:col-span-4 sm:text-right">
                <span className="block text-xs font-medium tracking-wider text-[#BFA984]">
                  Class
                </span>
                <p
                  className="mt-1 font-display text-xl font-bold tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-2xl"
                  style={{ color: classMeta.accentHex }}
                >
                  {character.characterClass}
                </p>
              </div>
            </div>

            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#7A5D35]/40 pt-3.5 text-xs text-[#D8C7A8] sm:text-sm">
              <span>{classMeta.epithet}</span>
              <span aria-hidden="true" className="text-[#8E6A37]">
                ·
              </span>
              <span>From {character.origin}</span>
            </div>

            {/* Character Lore & Equipment */}
            <dl className="grid grid-cols-1 gap-3.5 border-t border-[#7A5D35]/40 pt-3.5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-[#BFA984]">Specialty</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#F2E7D0]">
                  {classMeta.specialty}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#BFA984]">Equipment</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#F2E7D0]">
                  {classMeta.signatureGear}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-[#BFA984]">
                  Distinguishing Trait
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#F2E7D0]">
                  {character.trait}
                </dd>
              </div>
            </dl>

            {/* RPG Stats: Health, Mana, Strength */}
            <div className="border-t border-[#7A5D35]/40 pt-3.5">
              <CharacterStatBars stats={character.stats} />
            </div>

            {/* Character Backstory Parchment Panel */}
            <div className="rounded-xl border border-[#8E6A37]/45 bg-[#150F0B]/80 p-4 shadow-[inset_0_1px_12px_rgba(0,0,0,0.45)]">
              <h3 className="font-display text-sm font-bold tracking-wide text-[#E5BB68]">
                Character Backstory
              </h3>

              <div className="mt-2 min-h-[2.5rem]">
                {isGeneratingBackstory ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 text-sm text-[#D8C7A8]"
                  >
                    <Loader2
                      className="h-4 w-4 animate-spin text-[#E2B866]"
                      aria-hidden="true"
                    />
                    <span>Inscribing origin story...</span>
                  </div>
                ) : backstoryError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#F5D8DA]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E6828B]"
                      aria-hidden="true"
                    />
                    <span>{backstoryError}</span>
                  </div>
                ) : character.backstory ? (
                  <p className="text-sm leading-relaxed text-[#F4E8D1]">
                    {character.backstory}
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-[#A89677]">
                    No origin story inscribed yet. Click Generate Backstory to reveal this character&apos;s past.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Save Confirmation Banner */}
          {deckFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-lg border border-[#6E8B5B]/60 bg-[#182214]/90 px-3.5 py-2 text-xs font-medium text-[#D6E8CA]"
            >
              <Check className="h-4 w-4 shrink-0 text-[#9BB88C]" aria-hidden="true" />
              <span>{deckFeedback}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#7A5D35]/40 pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onGenerateCharacter}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#D8AD5C]/80 bg-gradient-to-b from-[#8A6128] via-[#6F4B1C] to-[#543712] px-5 py-2.5 text-sm font-semibold text-[#FFF4DC] shadow-[inset_0_1px_0_rgba(255,235,186,0.3),0_6px_16px_rgba(0,0,0,0.45)] transition-all duration-150 hover:border-[#F0C97A] hover:from-[#A37432] hover:via-[#845A22] hover:to-[#664316] hover:shadow-[inset_0_1px_0_rgba(255,240,200,0.4),0_0_22px_rgba(212,168,83,0.3)] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0C97A] whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-4 w-4 text-[#FFE6AE]" aria-hidden="true" />
                Generate Character
              </button>

              <button
                type="button"
                onClick={onGenerateBackstory}
                disabled={isGeneratingBackstory}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#A67E3E]/70 bg-gradient-to-b from-[#2E2218] to-[#1D150F] px-4 py-2.5 text-sm font-medium text-[#F4E6CA] shadow-[inset_0_1px_0_rgba(244,216,158,0.16),0_4px_12px_rgba(0,0,0,0.4)] transition-all duration-150 hover:border-[#E2B866] hover:from-[#3B2C1F] hover:to-[#271C13] hover:shadow-[inset_0_1px_0_rgba(244,216,158,0.25),0_0_18px_rgba(212,168,83,0.22)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
              >
                {isGeneratingBackstory ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin text-[#E2B866]"
                      aria-hidden="true"
                    />
                    Generating...
                  </>
                ) : (
                  <>
                    <ScrollText className="h-4 w-4 text-[#E2B866]" aria-hidden="true" />
                    Generate Backstory
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSaveToDeck}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#A67E3E]/70 bg-gradient-to-b from-[#2E2218] to-[#1D150F] px-4 py-2.5 text-sm font-medium text-[#F4E6CA] shadow-[inset_0_1px_0_rgba(244,216,158,0.16),0_4px_12px_rgba(0,0,0,0.4)] transition-all duration-150 hover:border-[#E2B866] hover:from-[#3B2C1F] hover:to-[#271C13] hover:shadow-[inset_0_1px_0_rgba(244,216,158,0.25),0_0_18px_rgba(212,168,83,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
              >
                {isSavedInDeck ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 text-[#9BB88C]" aria-hidden="true" />
                    Save to Deck
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4 text-[#E2B866]" aria-hidden="true" />
                    Save to Deck
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onCopyDetails}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#7A5D35]/55 bg-[#1B140F]/90 px-3.5 py-2 text-xs font-medium text-[#DFCEB0] transition-colors duration-150 hover:border-[#C59B52] hover:bg-[#261C15] hover:text-[#FFF4DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#9BB88C]" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#C89B50]" aria-hidden="true" />
                  Copy Summary
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
