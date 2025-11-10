
export interface Recipe {
    id: string;
    recipeName: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    prepTime: string;
    calories: number;
    ingredients: string[];
    foundIngredients: string[];
    steps: string[];
}

export interface DietaryOption {
    id: string;
    label: string;
}
