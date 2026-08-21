import { describe, it, expect } from 'vitest';

export interface IngredientRequirement {
  ingredientId: string;
  name: string;
  quantityPerUnit: number;
}

export function calculateBatchIngredients(ingredients: IngredientRequirement[], batchSize: number) {
  return ingredients.map((ing) => ({
    ...ing,
    totalRequired: ing.quantityPerUnit * batchSize,
  }));
}

describe('Recipe / BOM Calculation Tests', () => {
  it('calculates total ingredients required for multiple Cappuccinos accurately', () => {
    const cappuccinoRecipe: IngredientRequirement[] = [
      { ingredientId: 'coffee-1', name: 'Coffee Beans', quantityPerUnit: 18 }, // grams
      { ingredientId: 'milk-1', name: 'Milk', quantityPerUnit: 150 }, // ml
      { ingredientId: 'sugar-1', name: 'Sugar', quantityPerUnit: 5 }, // grams
    ];

    const batch = calculateBatchIngredients(cappuccinoRecipe, 3); // 3 Cappuccinos

    expect(batch.find((i) => i.name === 'Coffee Beans')?.totalRequired).toBe(54);
    expect(batch.find((i) => i.name === 'Milk')?.totalRequired).toBe(450);
    expect(batch.find((i) => i.name === 'Sugar')?.totalRequired).toBe(15);
  });
});
