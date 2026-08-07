export interface FoodDbEntry {
  name: string;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** A small built-in reference database for quick-add search. Users can still log any custom food/calorie amount. */
export const foodDatabase: FoodDbEntry[] = [
  { name: "Chicken breast, grilled", servingLabel: "100 g", calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 },
  { name: "Brown rice, cooked", servingLabel: "1 cup", calories: 216, proteinG: 5, carbsG: 45, fatG: 1.8 },
  { name: "White rice, cooked", servingLabel: "1 cup", calories: 205, proteinG: 4.3, carbsG: 45, fatG: 0.4 },
  { name: "Egg, whole", servingLabel: "1 large", calories: 72, proteinG: 6.3, carbsG: 0.4, fatG: 4.8 },
  { name: "Egg whites", servingLabel: "1 cup", calories: 126, proteinG: 26, carbsG: 1.8, fatG: 0.4 },
  { name: "Oatmeal, cooked", servingLabel: "1 cup", calories: 166, proteinG: 6, carbsG: 28, fatG: 3.6 },
  { name: "Banana", servingLabel: "1 medium", calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4 },
  { name: "Apple", servingLabel: "1 medium", calories: 95, proteinG: 0.5, carbsG: 25, fatG: 0.3 },
  { name: "Greek yogurt, plain nonfat", servingLabel: "1 cup", calories: 133, proteinG: 23, carbsG: 9, fatG: 0.4 },
  { name: "Whey protein shake", servingLabel: "1 scoop", calories: 120, proteinG: 24, carbsG: 3, fatG: 1.5 },
  { name: "Salmon, baked", servingLabel: "100 g", calories: 208, proteinG: 20, carbsG: 0, fatG: 13 },
  { name: "Broccoli, steamed", servingLabel: "1 cup", calories: 55, proteinG: 3.7, carbsG: 11, fatG: 0.6 },
  { name: "Sweet potato, baked", servingLabel: "1 medium", calories: 103, proteinG: 2.3, carbsG: 24, fatG: 0.2 },
  { name: "Almonds", servingLabel: "28 g (1 oz)", calories: 164, proteinG: 6, carbsG: 6, fatG: 14 },
  { name: "Peanut butter", servingLabel: "2 tbsp", calories: 188, proteinG: 8, carbsG: 6, fatG: 16 },
  { name: "Avocado", servingLabel: "1/2 medium", calories: 120, proteinG: 1.5, carbsG: 6, fatG: 11 },
  { name: "Whole wheat bread", servingLabel: "1 slice", calories: 81, proteinG: 4, carbsG: 14, fatG: 1.1 },
  { name: "Ground beef, 90% lean, cooked", servingLabel: "100 g", calories: 176, proteinG: 20, carbsG: 0, fatG: 10 },
  { name: "Tofu, firm", servingLabel: "100 g", calories: 144, proteinG: 15, carbsG: 3, fatG: 8 },
  { name: "Milk, 2%", servingLabel: "1 cup", calories: 122, proteinG: 8, carbsG: 12, fatG: 4.8 },
  { name: "Protein bar", servingLabel: "1 bar", calories: 220, proteinG: 20, carbsG: 24, fatG: 8 },
  { name: "Pasta, cooked", servingLabel: "1 cup", calories: 221, proteinG: 8, carbsG: 43, fatG: 1.3 },
  { name: "Black beans, cooked", servingLabel: "1 cup", calories: 227, proteinG: 15, carbsG: 41, fatG: 0.9 },
  { name: "Olive oil", servingLabel: "1 tbsp", calories: 119, proteinG: 0, carbsG: 0, fatG: 14 },
  { name: "Cottage cheese, low-fat", servingLabel: "1 cup", calories: 163, proteinG: 28, carbsG: 6, fatG: 2.3 },
];
