import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { MyDeckSection } from './components/MyDeckSection';
import { PlayerCard } from './components/PlayerCard';
import {
  compressPortraitForStorage,
  loadDeckFromStorage,
  saveDeckToStorage,
} from './data/deckStorage';
import {
  CLASS_LOOKUP,
  FANTASY_CLASSES,
  generateRandomCharacter,
  type FantasyCharacter,
} from './data/fantasyGenerator';

const MAX_HISTORY = 4;
const WORKBENCH_BG_SRC = '/src/assets/images/alchemist_workbench_bg_1795802955206.jpg';

export default function App() {
  const [deck, setDeck] = useState<FantasyCharacter[]>(() => loadDeckFromStorage());

  const usedNamesRef = useRef<Set<string>>(
    new Set(deck.map((entry) => entry.name)),
  );
  const portraitAbortRef = useRef<AbortController | null>(null);
  const backstoryAbortRef = useRef<AbortController | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const activeCharacterIdRef = useRef<string>('');

  const [character, setCharacter] = useState<FantasyCharacter>(() =>
    generateRandomCharacter(usedNamesRef.current),
  );
  const [history, setHistory] = useState<FantasyCharacter[]>([]);
  const [generatedCount, setGeneratedCount] = useState(1);
  const [copied, setCopied] = useState(false);

  const [isGeneratingPortrait, setIsGeneratingPortrait] = useState(false);
  const [portraitError, setPortraitError] = useState<string | null>(null);

  const [isGeneratingBackstory, setIsGeneratingBackstory] = useState(false);
  const [backstoryError, setBackstoryError] = useState<string | null>(null);

  const [deckFeedback, setDeckFeedback] = useState<string | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  activeCharacterIdRef.current = character.id;

  useEffect(() => {
    saveDeckToStorage(deck);
  }, [deck]);

  useEffect(() => {
    return () => {
      portraitAbortRef.current?.abort();
      backstoryAbortRef.current?.abort();
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const classMeta = CLASS_LOOKUP[character.characterClass];
  const isSavedInDeck = deck.some(
    (entry) =>
      entry.id === character.id ||
      entry.name.toLowerCase() === character.name.toLowerCase(),
  );

  const showDeckFeedback = (message: string) => {
    setDeckFeedback(message);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setDeckFeedback(null);
      feedbackTimerRef.current = null;
    }, 3200);
  };

  const cancelInFlightRequests = () => {
    if (portraitAbortRef.current) {
      portraitAbortRef.current.abort();
      portraitAbortRef.current = null;
    }
    if (backstoryAbortRef.current) {
      backstoryAbortRef.current.abort();
      backstoryAbortRef.current = null;
    }
    setIsGeneratingPortrait(false);
    setPortraitError(null);
    setIsGeneratingBackstory(false);
    setBackstoryError(null);
    setDeckFeedback(null);
  };

  const handleGenerateCharacter = () => {
    cancelInFlightRequests();
    const previous = character;
    const nextCharacter = generateRandomCharacter(usedNamesRef.current);

    setCharacter(nextCharacter);
    setGeneratedCount((count) => count + 1);
    setCopied(false);
    setHistory((prev) =>
      [previous, ...prev.filter((item) => item.id !== previous.id)].slice(
        0,
        MAX_HISTORY,
      ),
    );
  };

  const handleSelectCharacter = (entry: FantasyCharacter) => {
    if (entry.id === character.id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    cancelInFlightRequests();
    const current = character;
    setCharacter(entry);
    setCopied(false);
    setHistory((prev) =>
      [
        current,
        ...prev.filter((item) => item.id !== entry.id && item.id !== current.id),
      ].slice(0, MAX_HISTORY),
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleSaveToDeck = async () => {
    const snapshot = { ...character };
    const existingIndex = deck.findIndex(
      (entry) =>
        entry.id === snapshot.id ||
        entry.name.toLowerCase() === snapshot.name.toLowerCase(),
    );

    if (existingIndex !== -1) {
      const existing = deck[existingIndex];
      const hasUpdates =
        existing.portraitUrl !== snapshot.portraitUrl ||
        existing.backstory !== snapshot.backstory;

      if (!hasUpdates) {
        showDeckFeedback(`${snapshot.name} is already saved in My Deck.`);
        return;
      }

      const compactPortrait = snapshot.portraitUrl
        ? await compressPortraitForStorage(snapshot.portraitUrl)
        : undefined;
      const updatedEntry: FantasyCharacter = {
        ...snapshot,
        portraitUrl: compactPortrait,
      };

      setDeck((prev) =>
        prev.map((item, idx) => (idx === existingIndex ? updatedEntry : item)),
      );
      showDeckFeedback(`Updated ${snapshot.name} in My Deck.`);
      return;
    }

    const compactPortrait = snapshot.portraitUrl
      ? await compressPortraitForStorage(snapshot.portraitUrl)
      : undefined;
    const entryToSave: FantasyCharacter = {
      ...snapshot,
      portraitUrl: compactPortrait,
    };

    setDeck((prev) => {
      const duplicate = prev.some(
        (item) =>
          item.id === entryToSave.id ||
          item.name.toLowerCase() === entryToSave.name.toLowerCase(),
      );
      if (duplicate) return prev;
      return [entryToSave, ...prev];
    });
    showDeckFeedback(`${snapshot.name} saved to My Deck.`);
  };

  const handleRemoveFromDeck = (id: string) => {
    setDeck((prev) => prev.filter((entry) => entry.id !== id));
    setDeckFeedback(null);
  };

  const requestPortrait = async (targetCharacter: FantasyCharacter) => {
    if (portraitAbortRef.current) {
      portraitAbortRef.current.abort();
    }

    const controller = new AbortController();
    portraitAbortRef.current = controller;
    const targetId = targetCharacter.id;
    const nextVariation = targetCharacter.portraitCount ?? 0;

    setIsGeneratingPortrait(true);
    setPortraitError(null);

    try {
      const response = await fetch('/api/generate-portrait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: targetCharacter.name,
          characterClass: targetCharacter.characterClass,
          origin: targetCharacter.origin,
          trait: targetCharacter.trait,
          variation: nextVariation,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        imageUrl?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.imageUrl) {
        throw new Error(
          payload?.error ?? 'Unable to generate portrait. Please try again.',
        );
      }

      if (activeCharacterIdRef.current !== targetId) {
        return;
      }

      setCharacter((prev) => {
        if (prev.id !== targetId) return prev;
        return {
          ...prev,
          portraitUrl: payload.imageUrl,
          portraitCount: (prev.portraitCount ?? 0) + 1,
        };
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (activeCharacterIdRef.current !== targetId) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to generate portrait. Please try again.';
      setPortraitError(message);
    } finally {
      if (portraitAbortRef.current === controller) {
        portraitAbortRef.current = null;
        setIsGeneratingPortrait(false);
      }
    }
  };

  const requestBackstory = async (targetCharacter: FantasyCharacter) => {
    if (backstoryAbortRef.current) {
      backstoryAbortRef.current.abort();
    }

    const controller = new AbortController();
    backstoryAbortRef.current = controller;
    const targetId = targetCharacter.id;
    const nextVariation = targetCharacter.backstoryCount ?? 0;

    setIsGeneratingBackstory(true);
    setBackstoryError(null);

    try {
      const response = await fetch('/api/generate-backstory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: targetCharacter.name,
          characterClass: targetCharacter.characterClass,
          origin: targetCharacter.origin,
          trait: targetCharacter.trait,
          previousBackstory: targetCharacter.backstory,
          variation: nextVariation,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        backstory?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.backstory) {
        throw new Error(
          payload?.error ?? 'Unable to generate backstory. Please try again.',
        );
      }

      if (activeCharacterIdRef.current !== targetId) {
        return;
      }

      setCharacter((prev) => {
        if (prev.id !== targetId) return prev;
        return {
          ...prev,
          backstory: payload.backstory,
          backstoryCount: (prev.backstoryCount ?? 0) + 1,
        };
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (activeCharacterIdRef.current !== targetId) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to generate backstory. Please try again.';
      setBackstoryError(message);
    } finally {
      if (backstoryAbortRef.current === controller) {
        backstoryAbortRef.current = null;
        setIsGeneratingBackstory(false);
      }
    }
  };

  const handleGeneratePortrait = () => {
    void requestPortrait(character);
  };

  const handleGenerateBackstory = () => {
    void requestBackstory(character);
  };

  const handleCopyDetails = async () => {
    const lines = [
      `${character.name} — ${character.characterClass}`,
      `Health: ${character.stats.health} · Mana: ${character.stats.mana} · Strength: ${character.stats.strength}`,
      `Origin: ${character.origin}`,
      `Specialty: ${classMeta.specialty}`,
      `Trait: ${character.trait}`,
      character.backstory ? `Backstory: ${character.backstory}` : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0E0B09] text-[#F4E8D1]">
      {/* Textured Ancient Alchemist Workbench Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        {!bgFailed && (
          <img
            src={WORKBENCH_BG_SRC}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0B09]/85 via-[#120D0A]/65 to-[#0B0907]/92" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(214, 158, 68, 0.14), transparent 55%), radial-gradient(circle at 82% 76%, rgba(122, 166, 148, 0.08), transparent 45%)',
          }}
        />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Workshop Masthead */}
        <header className="flex flex-col gap-2 border-b border-[#6B512D]/45 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="font-display bg-gradient-to-b from-[#FFF1CC] via-[#E4BA68] to-[#B68236] bg-clip-text text-2xl font-bold tracking-tight text-transparent drop-shadow-[0_2px_10px_rgba(212,168,83,0.2)] text-balance sm:text-3xl lg:text-4xl">
              Fantasy Character Generator
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#CFC0A4]">
              Inscribe a new adventurer with a unique fantasy name and one of six classic orders:{' '}
              {FANTASY_CLASSES.map((c) => c.name).join(', ')}.
            </p>
          </div>
          <div className="text-xs text-[#C2AE8B] tabular-nums whitespace-nowrap shrink-0">
            Generated this session: {generatedCount}
          </div>
        </header>

        {/* Bordered Fantasy RPG Player Card */}
        <PlayerCard
          character={character}
          classMeta={classMeta}
          isGeneratingPortrait={isGeneratingPortrait}
          portraitError={portraitError}
          isGeneratingBackstory={isGeneratingBackstory}
          backstoryError={backstoryError}
          isSavedInDeck={isSavedInDeck}
          deckFeedback={deckFeedback}
          copied={copied}
          onGenerateCharacter={handleGenerateCharacter}
          onGeneratePortrait={handleGeneratePortrait}
          onGenerateBackstory={handleGenerateBackstory}
          onSaveToDeck={() => void handleSaveToDeck()}
          onCopyDetails={handleCopyDetails}
        />

        {/* Saved My Deck Collection */}
        <MyDeckSection
          deck={deck}
          activeCharacterId={character.id}
          onViewCharacter={handleSelectCharacter}
          onRemoveFromDeck={handleRemoveFromDeck}
        />

        {/* Recent Session Rolls */}
        {history.length > 0 && (
          <section
            aria-label="Previous Characters"
            className="space-y-3 border-t border-[#6B512D]/35 pt-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold tracking-wide text-[#DFC89F]">
                Previously Recorded
              </h3>
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[#BFA984] transition-colors hover:text-[#FFF4DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear History
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {history.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleSelectCharacter(entry)}
                  className="flex min-h-[72px] cursor-pointer flex-col justify-between rounded-xl border border-[#6E522D]/50 bg-[#18120D]/90 p-4 text-left shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-all duration-150 hover:border-[#C59B52]/75 hover:bg-[#231A13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B866]"
                >
                  <span className="truncate font-display text-sm font-bold text-[#F5E7CC]">
                    {entry.name}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5 text-xs text-[#BFA984]">
                    <span style={{ color: CLASS_LOOKUP[entry.characterClass].accentHex }}>
                      {entry.characterClass}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{entry.origin}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
