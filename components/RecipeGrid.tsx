
import React from 'react';
import type { Recipe } from '../types';
import { RecipeCard } from './RecipeCard';

interface RecipeGridProps {
    recipes: Recipe[];
    onSelectRecipe: (recipe: Recipe) => void;
    onAddToShoppingList: (item: string) => void;
    shoppingList: Set<string>;
}

export const RecipeGrid: React.FC<RecipeGridProps> = ({ recipes, onSelectRecipe, onAddToShoppingList, shoppingList }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
                <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onSelectRecipe={onSelectRecipe}
                    onAddToShoppingList={onAddToShoppingList}
                    shoppingList={shoppingList}
                />
            ))}
        </div>
    );
};
