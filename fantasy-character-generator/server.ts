import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_CLASSES = new Set([
  'Mage',
  'Rogue',
  'Warrior',
  'Archer',
  'Paladin',
  'Necromancer',
]);

const BACKSTORY_THEMES = [
  'an ancient fallen kingdom and a forgotten royal oath',
  'a dormant magical relic awakened during a catastrophic storm',
  'a mysterious past forged in the ruins of a lost civilization',
  'a legendary twilight battle where they were the sole survivor',
  'a hidden destiny foretold by shattered astronomical tablets',
  'a clandestine guild betrayal that forced them into exile',
];

const CLASS_VISUAL_GUIDES: Record<string, string> = {
  Mage:
    'a charismatic fantasy arcane wizard wearing midnight-indigo hooded robes trimmed with gold runes, holding a glowing amber crystal staff with swirling elemental sparks around one hand',
  Rogue:
    'a sly fantasy rogue assassin in weathered dark leather armor and a shadowed cloak, holding a gleaming steel dagger with subtle poison vials on the belt',
  Warrior:
    'a battle-hardened fantasy fighter in heavy brushed-steel plate armor with fur-trimmed pauldrons, resting a rune-forged greatsword over one shoulder',
  Archer:
    'a keen-eyed fantasy forest ranger archer in moss-green leather and traveler cloak, drawing a carved yew longbow with fletched arrows in a shoulder quiver',
  Paladin:
    'a noble radiant paladin knight in gleaming silver and burnished gold plate armor, carrying a sun-crested shield and glowing consecrated longsword',
  Necromancer:
    'a mysterious fantasy necromancer scholar in tattered slate-black vestments, holding an ancient bone-and-silver grimoire surrounded by pale spectral wisps',
};

const VARIATION_STYLES = [
  'three-quarter heroic bust portrait, warm rim lighting, confident expression',
  'dynamic angled action pose, dramatic golden backlighting, determined gaze',
  'front-facing character selection portrait, crisp cel-shaded highlights, subtle smirk',
  'cinematic low-angle bust framing, atmospheric arcane embers in the background',
  'stylized RPG hero card pose, vivid contrast lighting, expressive facial detail',
];

function sanitizeField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function buildPortraitPrompt(
  name: string,
  characterClass: string,
  origin: string,
  trait: string,
  variation: number,
): string {
  const classGuide =
    CLASS_VISUAL_GUIDES[characterClass] ??
    `a heroic fantasy ${characterClass.toLowerCase()} adventurer`;
  const variationGuide =
    VARIATION_STYLES[Math.abs(variation) % VARIATION_STYLES.length];

  const contextParts = [
    `Create a stylized cartoon and video game character portrait of "${name}", a fantasy ${characterClass}.`,
    `Appearance: ${classGuide}.`,
    origin ? `Homeland influence: subtle aesthetic nods to ${origin}.` : '',
    trait ? `Personality hint: ${trait}.` : '',
    `Composition & lighting: ${variationGuide}.`,
    'Art style: vibrant modern RPG video game concept art and stylized cartoon illustration, expressive character silhouette, crisp clean linework, rich painterly cel-shading, dark obsidian charcoal backdrop so the character stands out clearly.',
    'Strict framing rules: single character bust portrait centered in frame, head and shoulders clearly visible, no text, no letters, no UI borders, no watermarks.',
  ].filter(Boolean);

  return contextParts.join(' ');
}

function extractApiError(
  err: unknown,
  fallbackMessage = 'Unable to complete request right now. Please try again.',
): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : fallbackMessage;
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected or lacks permission. Please verify your API key in Settings > Secrets.',
    };
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('billing') ||
    lower.includes('429')
  ) {
    return {
      status: 429,
      message:
        'API quota exceeded or requires a billing-enabled API key in Settings > Secrets.',
    };
  }

  return {
    status: 502,
    message: fallbackMessage,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/generate-portrait', async (req, res) => {
    const name = sanitizeField(req.body?.name, 100);
    const characterClass = sanitizeField(req.body?.characterClass, 40);
    const origin = sanitizeField(req.body?.origin, 100);
    const trait = sanitizeField(req.body?.trait, 200);
    const variation =
      typeof req.body?.variation === 'number' && Number.isFinite(req.body.variation)
        ? Math.floor(req.body.variation)
        : 0;

    if (!name) {
      res.status(400).json({ error: 'Character name is required.' });
      return;
    }

    if (!ALLOWED_CLASSES.has(characterClass)) {
      res.status(400).json({ error: 'Invalid character class.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = buildPortraitPrompt(
        name,
        characterClass,
        origin,
        trait,
        variation,
      );

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: '1:1',
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      let imageDataUrl: string | null = null;

      for (const part of parts) {
        if (part.inlineData?.data) {
          const mimeType = part.inlineData.mimeType ?? 'image/png';
          if (mimeType.startsWith('image/')) {
            imageDataUrl = `data:${mimeType};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!imageDataUrl) {
        res.status(502).json({
          error: 'No image was returned by the model. Please try regenerating.',
        });
        return;
      }

      res.json({ imageUrl: imageDataUrl });
    } catch (error) {
      const { status, message } = extractApiError(
        error,
        'Unable to generate portrait right now. Please try again.',
      );
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/generate-backstory', async (req, res) => {
    const name = sanitizeField(req.body?.name, 100);
    const characterClass = sanitizeField(req.body?.characterClass, 40);
    const origin = sanitizeField(req.body?.origin, 100);
    const trait = sanitizeField(req.body?.trait, 200);
    const previousBackstory = sanitizeField(req.body?.previousBackstory, 600);
    const variation =
      typeof req.body?.variation === 'number' && Number.isFinite(req.body.variation)
        ? Math.floor(req.body.variation)
        : 0;

    if (!name) {
      res.status(400).json({ error: 'Character name is required.' });
      return;
    }

    if (!ALLOWED_CLASSES.has(characterClass)) {
      res.status(400).json({ error: 'Invalid character class.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const themeHint =
        BACKSTORY_THEMES[Math.abs(variation) % BACKSTORY_THEMES.length];

      const promptParts = [
        `Write a creative fantasy origin story for ${name}, a ${characterClass}.`,
        origin ? `Their homeland is ${origin}.` : '',
        trait ? `Notable trait: ${trait}.` : '',
        `Weave in fantasy elements centered around ${themeHint}.`,
        previousBackstory
          ? `Do not repeat or paraphrase this previous backstory: "${previousBackstory}". Invent a completely different past.`
          : '',
      ].filter(Boolean);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptParts.join(' '),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a master fantasy lorekeeper. Write an evocative fantasy character backstory in strictly 1 to 2 sentences. Refer to the character by their given name and reflect their class naturally. Output plain prose only without markdown, headings, bullet points, or quotation marks.',
        },
      });

      const backstory = response.text?.trim();
      if (!backstory) {
        res.status(502).json({
          error: 'No backstory was returned by the model. Please try again.',
        });
        return;
      }

      res.json({ backstory });
    } catch (error) {
      const { status, message } = extractApiError(
        error,
        'Unable to generate backstory right now. Please try again.',
      );
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
