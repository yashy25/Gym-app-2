// A small built-in reference table so the calorie tracker can suggest
// calorie/macro values as the user types a food name. Values are approximate
// per typical serving. This keeps the tracker useful without requiring a
// paid third-party nutrition API key.
const FOODS = [
  { name: 'Chicken breast (grilled, 100g)', calories: 165, proteinG: 31, carbsG: 0, fatsG: 3.6 },
  { name: 'Brown rice (1 cup cooked)', calories: 216, proteinG: 5, carbsG: 45, fatsG: 1.8 },
  { name: 'White rice (1 cup cooked)', calories: 205, proteinG: 4.2, carbsG: 45, fatsG: 0.4 },
  { name: 'Egg (large, whole)', calories: 78, proteinG: 6, carbsG: 0.6, fatsG: 5 },
  { name: 'Oatmeal (1 cup cooked)', calories: 166, proteinG: 6, carbsG: 28, fatsG: 3.6 },
  { name: 'Banana (medium)', calories: 105, proteinG: 1.3, carbsG: 27, fatsG: 0.4 },
  { name: 'Apple (medium)', calories: 95, proteinG: 0.5, carbsG: 25, fatsG: 0.3 },
  { name: 'Greek yogurt (170g, plain)', calories: 100, proteinG: 17, carbsG: 6, fatsG: 0.7 },
  { name: 'Whey protein shake (1 scoop)', calories: 120, proteinG: 24, carbsG: 3, fatsG: 1.5 },
  { name: 'Salmon (grilled, 100g)', calories: 208, proteinG: 20, carbsG: 0, fatsG: 13 },
  { name: 'Broccoli (1 cup, steamed)', calories: 55, proteinG: 3.7, carbsG: 11, fatsG: 0.6 },
  { name: 'Sweet potato (medium, baked)', calories: 103, proteinG: 2.3, carbsG: 24, fatsG: 0.2 },
  { name: 'Avocado (half)', calories: 120, proteinG: 1.5, carbsG: 6, fatsG: 11 },
  { name: 'Almonds (28g / 1oz)', calories: 164, proteinG: 6, carbsG: 6, fatsG: 14 },
  { name: 'Peanut butter (2 tbsp)', calories: 190, proteinG: 8, carbsG: 6, fatsG: 16 },
  { name: 'Whole wheat bread (1 slice)', calories: 81, proteinG: 4, carbsG: 14, fatsG: 1.1 },
  { name: 'Steak, sirloin (100g)', calories: 206, proteinG: 29, carbsG: 0, fatsG: 9 },
  { name: 'Protein bar (1 bar)', calories: 200, proteinG: 20, carbsG: 22, fatsG: 7 },
  { name: 'Pasta (1 cup cooked)', calories: 221, proteinG: 8, carbsG: 43, fatsG: 1.3 },
  { name: 'Milk, whole (1 cup)', calories: 149, proteinG: 8, carbsG: 12, fatsG: 8 },
];

function searchFoods(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return FOODS.slice(0, 10);
  return FOODS.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 15);
}

module.exports = { FOODS, searchFoods };
