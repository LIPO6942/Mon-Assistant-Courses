import { z } from 'zod';

export const categories = [
  'Fruits et Légumes',
  'Viandes et Poissons',
  'Produits Laitiers & Oeufs',
  'Boulangerie & Pâtisserie',
  'Épicerie Salée',
  'Épicerie Sucrée',
  'Boissons',
  'Surgelés',
  'Maison',
  'Autre',
] as const;
export type Category = typeof categories[number];

export const GenerateShoppingListInputSchema = z.object({
  prompt: z.string().describe('The user request, like "ingredients for a cake"'),
});
export type GenerateShoppingListInput = z.infer<typeof GenerateShoppingListInputSchema>;

export const GenerateShoppingListOutputSchema = z.object({
  items: z.array(z.object({
    name: z.string().describe("The name of the shopping item."),
    category: z.enum(categories).describe("The category of the item."),
    price: z.number().describe("An estimated price for the item in the local currency."),
    unit: z.string().describe("The unit of measurement (e.g., 'kg', 'L', 'pcs').")
  })).describe("The array of generated shopping list items.")
});
export type GenerateShoppingListOutput = z.infer<typeof GenerateShoppingListOutputSchema>;


export const SuggestRecipeInputSchema = z.object({
  ingredients: z.array(z.string()).describe("The list of ingredients the user has."),
  keyIngredients: z.array(z.string()).optional().describe("Optional key ingredients like chicken, beef, fish, eggs, etc."),
});
export type SuggestRecipeInput = z.infer<typeof SuggestRecipeInputSchema>;

export const SuggestRecipeOutputSchema = z.object({
  title: z.string().catch("Recette Maison").describe("The name of the recipe."),
  description: z.string().catch("").describe("A short, enticing description of the dish."),
  country: z.string().catch("International").describe("The country of origin of the recipe."),
  portions: z.coerce.number().int().optional().describe("The number of people the recipe is for."),
  ingredients: z.array(z.object({
    name: z.string().describe("The name of the ingredient."),
    quantity: z.union([z.number(), z.string()]).transform((val) => {
      if (typeof val === 'number') return val;
      const parsed = parseFloat(val);
      return isNaN(parsed) ? 1 : parsed;
    }).catch(1).describe("The numeric quantity of the ingredient."),
    unit: z.string().catch('').describe("The unit of measurement (e.g., 'g', 'ml', 'pcs').")
  })).catch([]).describe("The list of ingredients for the recipe."),
  preparation: z.string().optional().describe("Minimal preparation instructions."),
  calories: z.coerce.number().optional().describe("Total calories for the dish."),
  preparationTime: z.coerce.number().int().optional().describe("The estimated total preparation time in minutes."),
  isEconomical: z.boolean().optional().describe("A boolean indicating if the recipe is considered cheap to prepare."),
  isMainDish: z.boolean().optional().describe("A boolean indicating if this is the main consistent dish."),
  imageUrl: z.string().optional().describe("An optional URL to an image of the dish."),
  searchUrl: z.string().optional().describe("A URL to search for this recipe online."),
  searchLinks: z.array(z.object({
    label: z.string(),
    url: z.string()
  })).optional().describe("Multiple specialized search links."),
});
export type SuggestRecipeOutput = z.infer<typeof SuggestRecipeOutputSchema>;

export const SuggestRecipesOutputSchema = z.object({
  recipes: z.array(SuggestRecipeOutputSchema),
});
export type SuggestRecipesOutput = z.infer<typeof SuggestRecipesOutputSchema>;


// Types for Nutritional Guide
export const NutritionalGuideInputSchema = z.object({
  condition: z.string().describe('The health condition or dietary restriction selected by the user (e.g., "Cholestérol élevé", "Carence en Fer").'),
  query: z.string().describe('The user\'s question about a meal, ingredient, or type of dish (e.g., "un plat de riz", "poulet", "salade").'),
});
export type NutritionalGuideInput = z.infer<typeof NutritionalGuideInputSchema>;

export const NutritionalGuideOutputSchema = z.object({
  advice: z.string().describe("Provide detailed, personalized nutritional advice in Markdown format. The advice should be proactive and easy to understand. Structure it with headings, bold text, and lists. Include sections for 'Aliments à privilégier', 'Aliments à limiter/éviter', 'Substitutions saines', 'Associations bénéfiques', and 'Modes de cuisson' where applicable."),
});
export type NutritionalGuideOutput = z.infer<typeof NutritionalGuideOutputSchema>;

// Types for Recipe Cultural & Historical Story
export const RecipeStoryInputSchema = z.object({
  title: z.string().describe('The name of the dish.'),
  country: z.string().describe('The country or culinary region of the dish.'),
  description: z.string().optional().describe('Optional short description of the dish.'),
  forceRefresh: z.boolean().optional().describe('Bypass server Firestore cache to regenerate a fresh angle.'),
});
export type RecipeStoryInput = z.infer<typeof RecipeStoryInputSchema>;

export const RecipeStoryOutputSchema = z.object({
  eraBadge: z.string().catch('').describe('Short historical period and origin tag, e.g. "XIXe siècle • Naples".'),
  historicalOrigin: z.string().describe('Historical background, era, and origin of the dish (3-4 clear sentences in French).'),
  nameOrigin: z.string().optional().describe('Etymology or meaning of the dish name (1-2 sentences in French).'),
  culturalAnecdote: z.string().describe('Cultural tradition, evolution, or how the dish is enjoyed locally (2-3 sentences in French).'),
  servingTradition: z.string().optional().describe('Traditional accompaniments, drinks, bread, or local dining ritual when enjoying the dish on site (1-3 sentences in French).'),
});
export type RecipeStoryOutput = z.infer<typeof RecipeStoryOutputSchema>;
