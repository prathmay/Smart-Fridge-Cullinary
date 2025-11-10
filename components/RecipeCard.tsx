
import React from 'react';
import type { Recipe } from '../types';

const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 9.586V6z" clipRule="evenodd" /></svg>;
const FireIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM10 18a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg>;
const ChartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" /><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;


interface RecipeCardProps {
    recipe: Recipe;
    onSelectRecipe: (recipe: Recipe) => void;
    onAddToShoppingList: (item: string) => void;
    shoppingList: Set<string>;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSelectRecipe, onAddToShoppingList, shoppingList }) => {
    const missingIngredients = recipe.ingredients.filter(
        (ing) => !recipe.foundIngredients.includes(ing)
    );

    const difficultyColors = {
        Easy: 'text-green-600 bg-green-100',
        Medium: 'text-yellow-600 bg-yellow-100',
        Hard: 'text-red-600 bg-red-100',
    };

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col transition-transform transform hover:scale-105 hover:shadow-xl">
            <div className="p-6 flex-grow">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.recipeName}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1.5">
                        <ClockIcon />
                        <span>{recipe.prepTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <FireIcon />
                        <span className={`font-semibold px-2 py-0.5 rounded-full ${difficultyColors[recipe.difficulty]}`}>{recipe.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <ChartIcon />
                        <span>{recipe.calories} kcal</span>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Ingredients Needed:</h4>
                    <ul className="space-y-1">
                        {missingIngredients.map((item) => (
                            <li key={item} className="flex justify-between items-center text-sm text-gray-500">
                                <span>- {item}</span>
                                {!shoppingList.has(item) && (
                                    <button
                                        onClick={() => onAddToShoppingList(item)}
                                        className="text-teal-600 hover:text-teal-800 font-semibold flex items-center gap-1 text-xs bg-teal-50 hover:bg-teal-100 px-2 py-1 rounded-md"
                                    >
                                        <PlusIcon /> Add
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                    {missingIngredients.length === 0 && <p className="text-sm text-gray-500 italic">You have all the ingredients!</p>}
                </div>
            </div>
            <div className="p-6 bg-gray-50 mt-auto">
                <button
                    onClick={() => onSelectRecipe(recipe)}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105"
                >
                    Start Cooking
                </button>
            </div>
        </div>
    );
};
