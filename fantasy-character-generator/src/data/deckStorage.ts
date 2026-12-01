import {
  CLASS_LOOKUP,
  VALID_CLASS_NAMES,
  type FantasyCharacter,
  type FantasyClass,
} from './fantasyGenerator';

const DECK_STORAGE_KEY = 'fantasy_character_deck_v1';

function isValidStat(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}

function isSafePortraitUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return (
    value.startsWith('/src/assets/images/') ||
    value.startsWith('data:image/')
  );
}

function sanitizeStoredCharacter(raw: unknown): FantasyCharacter | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;

  if (typeof record.id !== 'string' || !record.id.trim()) return null;
  if (typeof record.name !== 'string' || !record.name.trim()) return null;
  if (
    typeof record.characterClass !== 'string' ||
    !VALID_CLASS_NAMES.has(record.characterClass)
  ) {
    return null;
  }

  const statsRaw = record.stats as Record<string, unknown> | undefined;
  if (!statsRaw || typeof statsRaw !== 'object') return null;

  if (
    !isValidStat(statsRaw.health, 50, 200) ||
    !isValidStat(statsRaw.mana, 30, 150) ||
    !isValidStat(statsRaw.strength, 10, 100)
  ) {
    return null;
  }

  const characterClass = record.characterClass as FantasyClass;
  const classMeta = CLASS_LOOKUP[characterClass];

  return {
    id: record.id.trim(),
    name: record.name.trim(),
    characterClass,
    origin:
      typeof record.origin === 'string' && record.origin.trim()
        ? record.origin.trim()
        : 'Unknown Lands',
    trait:
      typeof record.trait === 'string' && record.trait.trim()
        ? record.trait.trim()
        : classMeta.specialty,
    stats: {
      health: Math.round(statsRaw.health),
      mana: Math.round(statsRaw.mana),
      strength: Math.round(statsRaw.strength),
    },
    generatedAt:
      typeof record.generatedAt === 'number' && Number.isFinite(record.generatedAt)
        ? record.generatedAt
        : Date.now(),
    portraitUrl: isSafePortraitUrl(record.portraitUrl)
      ? record.portraitUrl
      : undefined,
    portraitCount:
      typeof record.portraitCount === 'number' && Number.isFinite(record.portraitCount)
        ? record.portraitCount
        : undefined,
    backstory:
      typeof record.backstory === 'string' && record.backstory.trim()
        ? record.backstory.trim()
        : undefined,
    backstoryCount:
      typeof record.backstoryCount === 'number' &&
      Number.isFinite(record.backstoryCount)
        ? record.backstoryCount
        : undefined,
  };
}

export function loadDeckFromStorage(): FantasyCharacter[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(DECK_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seenIds = new Set<string>();
    const validCharacters: FantasyCharacter[] = [];

    for (const item of parsed) {
      const sanitized = sanitizeStoredCharacter(item);
      if (sanitized && !seenIds.has(sanitized.id)) {
        seenIds.add(sanitized.id);
        validCharacters.push(sanitized);
      }
    }

    return validCharacters;
  } catch {
    return [];
  }
}

export function saveDeckToStorage(deck: FantasyCharacter[]): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(deck));
    return true;
  } catch {
    // Retry without heavy inline data URLs if storage quota is exceeded
    try {
      const compactDeck = deck.map((entry) => ({
        ...entry,
        portraitUrl:
          entry.portraitUrl && entry.portraitUrl.startsWith('data:image/')
            ? undefined
            : entry.portraitUrl,
      }));
      window.localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(compactDeck));
      return true;
    } catch {
      return false;
    }
  }
}

export function compressPortraitForStorage(dataUrl: string): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || typeof document === 'undefined') {
    return Promise.resolve(dataUrl);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 440;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
