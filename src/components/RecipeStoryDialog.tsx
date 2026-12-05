'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Info,
  Landmark,
  Sparkles,
  BookOpen,
  RefreshCw,
  AlertCircle,
  Tag,
  Utensils,
  Volume2,
  Square,
  Check,
} from 'lucide-react';
import { generateRecipeStory } from '@/ai/flows/recipe-story-flow';
import { db } from '@/lib/idb';
import { cn } from '@/lib/utils';
import { getCountryFlag } from '@/lib/country-flags';
import {
  STORY_CACHE_KEY,
  buildStoryCacheKey,
  markStoryAsRead,
  type CachedRecipeStory,
} from '@/lib/recipe-story-cache';

export interface StoryTargetRecipe {
  id?: string;
  title: string;
  country?: string;
  description?: string;
}

interface CountryInfoGlowButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isRead?: boolean;
  title?: string;
  className?: string;
}

/**
 * Bouton (i) placé à côté du badge pays :
 * - Non lu : pastille dorée illuminée pour attirer l'œil
 * - Déjà lu : pastille calme émeraude pour marquer la progression
 */
export function CountryInfoGlowButton({
  onClick,
  isRead = false,
  title,
  className,
}: CountryInfoGlowButtonProps) {
  const effectiveTitle =
    title ||
    (isRead
      ? 'Histoire déjà lue (cliquer pour relire)'
      : 'Découvrir l’histoire de ce plat');

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      title={effectiveTitle}
      aria-label={effectiveTitle}
      className={cn(
        'relative inline-flex items-center justify-center h-5 w-5 rounded-full shrink-0 cursor-pointer transition-all hover:scale-110 active:scale-95',
        isRead
          ? 'bg-black/65 text-emerald-300 border border-emerald-400/60 shadow-xs hover:bg-black/80'
          : 'bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-500 text-amber-950 border border-white/80 animate-info-glow',
        className
      )}
    >
      <Info className="h-3 w-3 stroke-[2.6]" />
      {isRead && (
        <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 border border-black/70" />
      )}
    </button>
  );
}

interface RecipeStoryDialogProps {
  recipe: StoryTargetRecipe | null;
  onClose: () => void;
}

export function RecipeStoryDialog({ recipe, onClose }: RecipeStoryDialogProps) {
  const [story, setStory] = React.useState<CachedRecipeStory | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const [speechSupported, setSpeechSupported] = React.useState(false);
  const memoryCacheRef = React.useRef<Record<string, CachedRecipeStory>>({});
  const activeKeyRef = React.useRef<string>('');

  React.useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  const stopSpeech = React.useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsSpeaking(false);
  }, []);

  const loadOrGenerateStory = React.useCallback(
    async (target: StoryTargetRecipe, forceRefresh = false) => {
      stopSpeech();
      const country = target.country?.trim() || 'International';
      const cacheKey = buildStoryCacheKey(target.title, country);
      activeKeyRef.current = cacheKey;

      setError(null);

      // 1. Check in-memory cache first (0 ms)
      if (!forceRefresh && memoryCacheRef.current[cacheKey]) {
        setStory(memoryCacheRef.current[cacheKey]);
        setIsLoading(false);
        markStoryAsRead(target.title, country).catch(() => {});
        return;
      }

      // 2. Check IndexedDB cache (offline-capable)
      if (!forceRefresh) {
        try {
          const allCached = (await db.get<Record<string, CachedRecipeStory>>(STORY_CACHE_KEY)) || {};
          memoryCacheRef.current = { ...allCached, ...memoryCacheRef.current };
          if (allCached[cacheKey]) {
            if (activeKeyRef.current === cacheKey) {
              setStory(allCached[cacheKey]);
              setIsLoading(false);
              markStoryAsRead(target.title, country).catch(() => {});
            }
            return;
          }
        } catch {
          // Non-blocking fallback
        }
      }

      // 3. Call Server Action (checks shared Firestore cache first, then Groq AI + saves to Firestore)
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setStory(null);
        setIsLoading(false);
        setError(
          "Vous êtes hors-ligne. Connectez-vous une première fois pour consulter l'histoire de ce plat (elle sera ensuite conservée hors-ligne)."
        );
        return;
      }

      setStory(null);
      setIsLoading(true);

      try {
        const result = await generateRecipeStory({
          title: target.title,
          country,
          description: target.description,
          forceRefresh,
        });

        const entry: CachedRecipeStory = {
          ...result,
          savedAt: new Date().toISOString(),
        };

        memoryCacheRef.current[cacheKey] = entry;
        try {
          const existing = (await db.get<Record<string, CachedRecipeStory>>(STORY_CACHE_KEY)) || {};
          await db.set(STORY_CACHE_KEY, { ...existing, [cacheKey]: entry });
        } catch {
          // Ignore IDB write failures silently
        }

        if (activeKeyRef.current === cacheKey) {
          setStory(entry);
          markStoryAsRead(target.title, country).catch(() => {});
        }
      } catch (err) {
        if (activeKeyRef.current === cacheKey) {
          setError(
            err instanceof Error
              ? err.message
              : "Impossible de charger l'histoire de ce plat pour le moment."
          );
        }
      } finally {
        if (activeKeyRef.current === cacheKey) {
          setIsLoading(false);
        }
      }
    },
    [stopSpeech]
  );

  React.useEffect(() => {
    if (!recipe) {
      activeKeyRef.current = '';
      setStory(null);
      setError(null);
      setIsLoading(false);
      stopSpeech();
      return;
    }
    loadOrGenerateStory(recipe, false);
  }, [recipe, loadOrGenerateStory, stopSpeech]);

  // Cancel speech on unmount
  React.useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const handleToggleSpeech = () => {
    if (!recipe || !story || !speechSupported) return;

    if (isSpeaking) {
      stopSpeech();
      return;
    }

    const countryLabel = recipe.country?.trim() || 'International';
    const parts = [
      `${recipe.title}, spécialité de ${countryLabel}.`,
      story.eraBadge ? `Époque et origine : ${story.eraBadge}.` : '',
      `Histoire et origine. ${story.historicalOrigin}`,
      story.nameOrigin ? `Origine du nom. ${story.nameOrigin}` : '',
      `Tradition et culture. ${story.culturalAnecdote}`,
      story.servingTradition ? `Comment le déguster sur place. ${story.servingTradition}` : '',
    ].filter(Boolean);

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(parts.join(' '));
      utterance.lang = 'fr-FR';
      utterance.rate = 0.98;
      const voices = window.speechSynthesis.getVoices();
      const frenchVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
      if (frenchVoice) {
        utterance.voice = frenchVoice;
      }
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const handleClose = () => {
    stopSpeech();
    onClose();
  };

  const countryName = recipe?.country?.trim() || 'International';
  const flagInfo = getCountryFlag(countryName);

  return (
    <Dialog open={!!recipe} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="w-[94vw] max-w-md rounded-2xl p-0 overflow-hidden border border-amber-500/30 shadow-2xl">
        {recipe && (
          <>
            <DialogHeader
              className={cn(
                'px-5 pt-5 pb-4 border-b border-border/60 text-left',
                flagInfo ? `bg-gradient-to-r ${flagInfo.colors}` : 'bg-amber-500/10'
              )}
            >
              <div className="flex items-center gap-2 flex-wrap mb-1.5 pr-6">
                <Badge
                  variant="secondary"
                  className="text-xs font-semibold gap-1.5 bg-background/85 backdrop-blur-sm border border-border/50"
                >
                  {flagInfo && <span className="text-sm leading-none">{flagInfo.emoji}</span>}
                  <span>{countryName}</span>
                </Badge>
                {story?.eraBadge && (
                  <Badge className="text-[10px] font-bold gap-1 bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25">
                    <Landmark className="h-3 w-3 shrink-0" />
                    <span>{story.eraBadge}</span>
                  </Badge>
                )}
                {story && !isLoading && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium gap-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                  >
                    <Check className="h-2.5 w-2.5" />
                    <span>Lu</span>
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-lg sm:text-xl font-black text-foreground leading-snug">
                {recipe.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Origine historique, culture &amp; dégustation locale
              </DialogDescription>
            </DialogHeader>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3.5">
              {isLoading && (
                <div className="py-8 flex flex-col items-center justify-center text-center gap-3 animate-in fade-in duration-200">
                  <div className="h-11 w-11 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <Sparkles className="h-5 w-5 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      Voyage dans l&apos;histoire culinaire...
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Recherche des origines de {recipe.title} ({countryName})
                    </p>
                  </div>
                </div>
              )}

              {!isLoading && error && (
                <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">{error}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-full h-8 text-xs gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => loadOrGenerateStory(recipe, true)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Réessayer
                  </Button>
                </div>
              )}

              {!isLoading && !error && story && (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-1 duration-200">
                  {/* 1. Aspect historique obligatoire */}
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      <Landmark className="h-3.5 w-3.5 shrink-0" />
                      <span>Histoire &amp; Origine</span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      {story.historicalOrigin}
                    </p>
                  </div>

                  {/* 2. Étymologie / Origine du nom */}
                  {story.nameOrigin && story.nameOrigin.trim().length > 0 && (
                    <div className="p-3 rounded-xl bg-secondary/50 border border-border/60 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                        <Tag className="h-3.5 w-3.5 shrink-0" />
                        <span>Origine du nom</span>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {story.nameOrigin}
                      </p>
                    </div>
                  )}

                  {/* 3. Tradition culturelle */}
                  <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-foreground/80">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>Tradition &amp; Culture</span>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {story.culturalAnecdote}
                    </p>
                  </div>

                  {/* 4. Comment le déguster sur place */}
                  {story.servingTradition && story.servingTradition.trim().length > 0 && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                        <Utensils className="h-3.5 w-3.5 shrink-0" />
                        <span>Comment le déguster sur place</span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                        {story.servingTradition}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="px-5 py-3 bg-muted/30 border-t border-border/60 flex flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {story && !isLoading && speechSupported && (
                  <Button
                    type="button"
                    variant={isSpeaking ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'h-8 px-3 text-xs gap-1.5 rounded-full',
                      isSpeaking && 'bg-amber-600 hover:bg-amber-700 text-white'
                    )}
                    onClick={handleToggleSpeech}
                    title={isSpeaking ? 'Arrêter la lecture audio' : 'Écouter l’histoire à voix haute'}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Arrêter</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Écouter</span>
                      </>
                    )}
                  </Button>
                )}
                {story && !isLoading && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2.5 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                    onClick={() => loadOrGenerateStory(recipe, true)}
                    title="Générer un nouvel éclairage historique"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span className="hidden sm:inline">Actualiser</span>
                  </Button>
                )}
              </div>
              <Button type="button" size="sm" className="rounded-full px-5" onClick={handleClose}>
                Fermer
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
