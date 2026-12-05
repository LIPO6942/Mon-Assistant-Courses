'use client';

import * as React from 'react';
import { db } from '@/lib/idb';
import type { RecipeStoryOutput } from '@/ai/types';

export const STORY_CACHE_KEY = 'recipe_stories_v2';
const STORY_READ_IDB_KEY = 'recipe_stories_read_v1';
const STORY_READ_LS_KEY = 'mac_recipe_stories_read_v1';
const STORY_READ_EVENT = 'mac-recipe-story-read';

export interface CachedRecipeStory extends RecipeStoryOutput {
  savedAt: string;
}

export function buildStoryCacheKey(title: string, country?: string): string {
  const normTitle = (title || '').toLowerCase().trim();
  const normCountry = (country || 'International').toLowerCase().trim();
  return `${normTitle}__${normCountry}`;
}

function getReadKeysFromLocalStorage(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORY_READ_LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : [];
  } catch {
    return [];
  }
}

export async function loadReadStoryKeys(): Promise<Set<string>> {
  const lsKeys = getReadKeysFromLocalStorage();
  try {
    const idbKeys = await db.get<string[]>(STORY_READ_IDB_KEY);
    const merged = Array.from(new Set([...lsKeys, ...(Array.isArray(idbKeys) ? idbKeys : [])]));
    return new Set(merged);
  } catch {
    return new Set(lsKeys);
  }
}

export async function markStoryAsRead(title: string, country?: string): Promise<Set<string>> {
  const key = buildStoryCacheKey(title, country);
  const current = await loadReadStoryKeys();
  if (!current.has(key)) {
    current.add(key);
    const asArray = Array.from(current);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORY_READ_LS_KEY, JSON.stringify(asArray));
      } catch {
        // ignore quota issues
      }
    }
    try {
      await db.set(STORY_READ_IDB_KEY, asArray);
    } catch {
      // ignore IDB issues
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<string[]>(STORY_READ_EVENT, { detail: asArray }));
    }
  }
  return current;
}

/**
 * Hook réactif (SSR-safe) retournant l'ensemble des clés d'histoires déjà lues.
 */
export function useReadRecipeStories(): Set<string> {
  const [readKeys, setReadKeys] = React.useState<Set<string>>(() => new Set());

  React.useEffect(() => {
    let active = true;
    loadReadStoryKeys().then((keys) => {
      if (active) setReadKeys(keys);
    });

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<string[]>;
      if (Array.isArray(custom.detail)) {
        setReadKeys(new Set(custom.detail));
      }
    };

    window.addEventListener(STORY_READ_EVENT, handleUpdate);
    return () => {
      active = false;
      window.removeEventListener(STORY_READ_EVENT, handleUpdate);
    };
  }, []);

  return readKeys;
}
