'use server';
/**
 * @fileOverview AI flow to generate the historical and cultural story behind a dish.
 * Uses a shared Firestore collection (`recipe_stories`) via Admin SDK so the first user
 * who discovers a dish caches it for everyone, while falling back cleanly if Admin env
 * credentials are unavailable locally.
 */

import {
  RecipeStoryInputSchema,
  RecipeStoryOutputSchema,
  type RecipeStoryInput,
  type RecipeStoryOutput,
} from '@/ai/types';
import { groqChatJson, getPreferredTextModel } from '@/ai/groq';
import { adminDb } from '@/lib/firebase-admin';

const STORY_MODEL_CANDIDATES = [
  'llama-3.3-70b-versatile',
  'qwen/qwen3.8-27b',
  'llama-3.1-8b-instant',
];

const FIRESTORE_COLLECTION = 'recipe_stories';

function buildFirestoreDocId(title: string, country: string): string {
  const raw = `${title}__${country}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (raw || 'recipe_story').slice(0, 120);
}

async function readSharedStoryFromFirestore(docId: string): Promise<RecipeStoryOutput | null> {
  try {
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500));
    const readPromise = (async () => {
      const snap = await adminDb.collection(FIRESTORE_COLLECTION).doc(docId).get();
      if (!snap.exists) return null;
      const data = snap.data();
      // Only reuse shared entries that already include historicalOrigin AND servingTradition
      if (!data?.historicalOrigin || !data?.servingTradition) return null;
      return RecipeStoryOutputSchema.parse(data);
    })();
    return await Promise.race([readPromise, timeoutPromise]);
  } catch {
    return null;
  }
}

async function writeSharedStoryToFirestore(
  docId: string,
  story: RecipeStoryOutput,
  meta: { title: string; country: string }
): Promise<void> {
  try {
    const cleanPayload = JSON.parse(
      JSON.stringify({
        ...story,
        title: meta.title,
        country: meta.country,
        updatedAt: new Date().toISOString(),
      })
    );
    await adminDb.collection(FIRESTORE_COLLECTION).doc(docId).set(cleanPayload, { merge: true });
  } catch {
    // Non-blocking: local IndexedDB cache still saves the result client-side
  }
}

export async function generateRecipeStory(
  input: RecipeStoryInput
): Promise<RecipeStoryOutput> {
  const parsed = RecipeStoryInputSchema.parse(input);
  const docId = buildFirestoreDocId(parsed.title, parsed.country);

  // 1. Check shared Firestore cache first unless user requested refresh
  if (!parsed.forceRefresh) {
    const shared = await readSharedStoryFromFirestore(docId);
    if (shared) {
      return shared;
    }
  }

  // 2. Generate with Groq AI
  const systemPrompt = [
    'Tu es un historien de la gastronomie et conteur culinaire passionné.',
    'Ton objectif est de raconter en français l’histoire vraie et captivante d’un plat du monde.',
    '',
    'RÈGLES STRICTES :',
    '1. TU DOIS TOUJOURS CITER L’ASPECT HISTORIQUE DU PLAT : époque ou siècle approximatif, région/ville d’origine, contexte historique (migrations, échanges commerciaux, cour royale, cuisine populaire, invention accidentelle, etc.).',
    '2. Reste factuel : n’invente pas de fausses légendes présentées comme des faits si l’origine est débattue (précise alors brièvement les hypothèses reconnues).',
    '3. Précise toujours comment le plat se déguste traditionnellement sur place (accompagnement, boisson, pain, ustensile ou rituel convivial).',
    '4. Rédige dans un français fluide, vivant et accessible (pas de jargon académique lourd).',
    '5. Réponds UNIQUEMENT avec un objet JSON valide respectant exactement le schéma suivant :',
    '{',
    '  "eraBadge": "Courte étiquette ex: XIXe siècle • Naples (ou Antiquité • Levant)",',
    '  "historicalOrigin": "3 à 4 phrases centrées sur l’histoire, l’époque d’apparition et le contexte historique du plat.",',
    '  "nameOrigin": "1 à 2 phrases sur l’étymologie ou la signification du nom du plat (si pertinente).",',
    '  "culturalAnecdote": "2 à 3 phrases sur son évolution et son importance culturelle.",',
    '  "servingTradition": "2 à 3 phrases expliquant comment le déguster sur place (accompagnements, boisson traditionnelle, pain, rituel de service)."',
    '}',
  ].join('\n');

  const userPrompt = [
    `Plat : ${parsed.title}`,
    `Origine géographique / Pays : ${parsed.country}`,
    ...(parsed.description ? [`Description courte : ${parsed.description}`] : []),
    '',
    'Présente l’histoire de ce plat en mettant clairement en avant son aspect historique (siècle/époque, contexte d’origine, évolution), son ancrage culturel, et la façon traditionnelle de le déguster sur place.',
  ].join('\n');

  const candidateModels = Array.from(
    new Set([getPreferredTextModel(), ...STORY_MODEL_CANDIDATES].filter(Boolean))
  );

  let lastError: unknown = null;

  for (const model of candidateModels) {
    try {
      const res = await groqChatJson<RecipeStoryOutput>({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.45,
        max_tokens: 1100,
        response_format: { type: 'json_object' },
      });

      const validated = RecipeStoryOutputSchema.parse(res);
      if (validated.historicalOrigin && validated.historicalOrigin.trim().length > 20) {
        // 3. Persist to shared Firestore cache in background (non-blocking)
        await writeSharedStoryToFirestore(docId, validated, {
          title: parsed.title,
          country: parsed.country,
        });
        return validated;
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(
    lastError instanceof Error
      ? lastError.message
      : "Impossible de charger l'histoire de ce plat pour le moment."
  );
}
