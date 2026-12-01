export type FantasyClass =
  | 'Mage'
  | 'Rogue'
  | 'Warrior'
  | 'Archer'
  | 'Paladin'
  | 'Necromancer';

export interface ClassMetadata {
  name: FantasyClass;
  epithet: string;
  specialty: string;
  signatureGear: string;
  portraitSrc: string;
  accentHex: string;
}

export interface CharacterStats {
  health: number;
  mana: number;
  strength: number;
}

export interface FantasyCharacter {
  id: string;
  name: string;
  characterClass: FantasyClass;
  origin: string;
  trait: string;
  stats: CharacterStats;
  generatedAt: number;
  portraitUrl?: string;
  portraitCount?: number;
  backstory?: string;
  backstoryCount?: number;
}

export const FANTASY_CLASSES: readonly ClassMetadata[] = [
  {
    name: 'Mage',
    epithet: 'Keeper of the Arcane Lattice',
    specialty: 'Elemental invocation and runic wardcraft',
    signatureGear: 'Amber-crowned ash staff and spellweave mantle',
    portraitSrc: '/src/assets/images/class_mage_portrait_1795801311532.jpg',
    accentHex: '#D4A853',
  },
  {
    name: 'Rogue',
    epithet: 'Walker of Unlit Alleys',
    specialty: 'Silent infiltration and precision strikes',
    signatureGear: 'Balanced dirk, lockpicks, and oiled leather shroud',
    portraitSrc: '/src/assets/images/class_rogue_portrait_1795801311668.jpg',
    accentHex: '#C6923A',
  },
  {
    name: 'Warrior',
    epithet: 'Bulwark of the Iron Vanguard',
    specialty: 'Frontline discipline and heavy blade mastery',
    signatureGear: 'Forged steel plate and rune-etched greatsword',
    portraitSrc: '/src/assets/images/class_warrior_portrait_1795801312863.jpg',
    accentHex: '#B89B72',
  },
  {
    name: 'Archer',
    epithet: 'Watcher of the Deepwood',
    specialty: 'Long-range marksmanship and woodland tracking',
    signatureGear: 'Carved yew longbow and silver-fletched quiver',
    portraitSrc: '/src/assets/images/class_archer_portrait_1795801313007.jpg',
    accentHex: '#8DA47E',
  },
  {
    name: 'Paladin',
    epithet: 'Oathbearer of the Dawn',
    specialty: 'Radiant defense and consecrated judgment',
    signatureGear: 'Sun-crested tower shield and consecrated longsword',
    portraitSrc: '/src/assets/images/class_paladin_portrait_1795801313335.jpg',
    accentHex: '#E0BA6E',
  },
  {
    name: 'Necromancer',
    epithet: 'Archivist of the Pale Veil',
    specialty: 'Soul-binding liturgy and bone-warding rituals',
    signatureGear: 'Silver-bound ossuary grimoire and censer',
    portraitSrc: '/src/assets/images/class_necromancer_portrait_1795801314906.jpg',
    accentHex: '#9FA8B8',
  },
] as const;

export const CLASS_LOOKUP: Record<FantasyClass, ClassMetadata> = FANTASY_CLASSES.reduce(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<FantasyClass, ClassMetadata>,
);

export const VALID_CLASS_NAMES = new Set<string>(
  FANTASY_CLASSES.map((c) => c.name),
);

const FIRST_NAME_PREFIXES = [
  'Ael', 'Al', 'Ar', 'Bael', 'Bel', 'Bor', 'Cael', 'Cor', 'Dae', 'Dor',
  'El', 'Eir', 'Fae', 'Fen', 'Gal', 'Gar', 'Hal', 'Hel', 'Ily', 'Is',
  'Jor', 'Kael', 'Kor', 'Lir', 'Lor', 'Ly', 'Mal', 'Mor', 'Nae', 'Nor',
  'Or', 'Oph', 'Pyr', 'Quel', 'Rha', 'Row', 'Sae', 'Sel', 'Sor', 'Syl',
  'Thal', 'Ther', 'Tor', 'Val', 'Var', 'Vey', 'Vor', 'Wyr', 'Xan', 'Zeph',
];

const FIRST_NAME_CORES = [
  'a', 'an', 'ar', 'e', 'en', 'er', 'i', 'il', 'in', 'ir',
  'o', 'or', 'u', 'ul', 'yn', 'yr', 'ae', 'ia', 'io', 'ou',
];

const FIRST_NAME_SUFFIXES = [
  'ador', 'ael', 'and', 'anth', 'ar', 'ath', 'born', 'dell', 'dor', 'dras',
  'driel', 'en', 'eon', 'gard', 'gorn', 'ian', 'iel', 'ion', 'ir', 'is',
  'khar', 'kor', 'las', 'len', 'lin', 'mir', 'mon', 'nor', 'nys', 'or',
  'os', 'rak', 'ren', 'ric', 'riel', 'rion', 'ros', 'thar', 'thas', 'vain',
  'van', 'var', 'ven', 'ver', 'viel', 'vyr', 'wen', 'wick', 'wyn', 'zor',
];

const SURNAME_PREFIXES = [
  'Ash', 'Black', 'Briar', 'Cinder', 'Cold', 'Crow', 'Dawn', 'Deep', 'Dusk', 'Elder',
  'Ember', 'Frost', 'Gale', 'Gild', 'Grim', 'Hawk', 'Hollow', 'Iron', 'Mist', 'Moon',
  'Night', 'Oak', 'Raven', 'Red', 'Rime', 'Shadow', 'Silver', 'Star', 'Stone', 'Storm',
  'Sun', 'Thorn', 'Vale', 'West', 'White', 'Wild', 'Winter', 'Wolf',
];

const SURNAME_SUFFIXES = [
  'bane', 'blade', 'born', 'brook', 'crest', 'crown', 'fall', 'fang', 'ford', 'garde',
  'grove', 'hart', 'haven', 'hearth', 'helm', 'hold', 'keeper', 'mane', 'moor', 'ridge',
  'river', 'rock', 'runner', 'song', 'spire', 'stride', 'vale', 'ward', 'watch', 'weaver',
  'wind', 'wood',
];

const ORIGINS = [
  'Highgate Citadel',
  'Ashenvale Reach',
  'Sunken Isles of Myr',
  'Frostspire Hold',
  'Thornmere March',
  'Obsidian Coast',
  'Sunless Hollow',
  'Alderford Abbey',
  'Silverwind Crossing',
  'Cinderpeak Bastion',
  'Duskwatch Priory',
  'Briarwood Wastes',
];

const TRAITS = [
  'Speaks only in measured whispers before battle',
  'Carries an unmarked brass compass that points toward danger',
  'Never refuses hospitality under a stormlit roof',
  'Keeps a leather-bound ledger of every oath sworn',
  'Reads ancient runic stone as effortlessly as common script',
  'Prefers night marches and quiet campfires',
  'Bears a scarred signet ring from a fallen house',
  'Studies celestial charts before every major crossing',
  'Maintains blades and staves with ritual precision',
  'Remembers the true names of old borderland forts',
];

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildFantasyName(): string {
  const prefix = pickRandom(FIRST_NAME_PREFIXES);
  const useCore = Math.random() > 0.45;
  const core = useCore ? pickRandom(FIRST_NAME_CORES) : '';
  const suffix = pickRandom(FIRST_NAME_SUFFIXES);
  const rawFirst = `${prefix}${core}${suffix}`;
  const firstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase();

  let surnamePrefix = pickRandom(SURNAME_PREFIXES);
  let surnameSuffix = pickRandom(SURNAME_SUFFIXES);
  while (surnamePrefix.toLowerCase() === surnameSuffix.toLowerCase()) {
    surnameSuffix = pickRandom(SURNAME_SUFFIXES);
  }
  const surname = `${surnamePrefix}${surnameSuffix}`;

  return `${firstName} ${surname}`;
}

export function generateUniqueName(usedNames: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = buildFantasyName();
    if (!usedNames.has(candidate)) {
      usedNames.add(candidate);
      return candidate;
    }
  }
  const fallback = `${buildFantasyName()} of ${pickRandom(ORIGINS)}`;
  usedNames.add(fallback);
  return fallback;
}

export function rollCharacterStats(): CharacterStats {
  return {
    health: randomInt(50, 200),
    mana: randomInt(30, 150),
    strength: randomInt(10, 100),
  };
}

export function generateRandomCharacter(usedNames: Set<string>): FantasyCharacter {
  const classMeta = pickRandom(FANTASY_CLASSES);
  const name = generateUniqueName(usedNames);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    characterClass: classMeta.name,
    origin: pickRandom(ORIGINS),
    trait: pickRandom(TRAITS),
    stats: rollCharacterStats(),
    generatedAt: Date.now(),
  };
}
