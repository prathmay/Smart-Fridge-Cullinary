
import React, { useState, useCallback, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { ImageUploader } from './components/ImageUploader';
import { RecipeGrid } from './components/RecipeGrid';
import { CookingMode } from './components/CookingMode';
import { ShoppingList } from './components/ShoppingList';
import { getRecipesFromImage } from './services/geminiService';
import type { Recipe, DietaryOption } from './types';
import { DIETARY_OPTIONS } from './constants';

const ChefHatIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 2a6 6 0 00-6 6c0 1.579.615 3.033 1.666 4.144A5.99 5.99 0 005 18h10a5.99 5.99 0 00-1.666-5.856C15.385 11.033 16 9.579 16 8a6 6 0 00-6-6zm-2.5 9a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm5 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
        <path d="M3.293 18.707A1 1 0 012 18V7a1 1 0 011-1h14a1 1 0 011 1v11a1 1 0 01-1.707.707L10 12.414l-6.707 6.293z" />
    </svg>
);

export default function App() {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [recipes, setRecipes] = useState<Recipe[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dietaryFilters, setDietaryFilters] = useState<Set<string>>(new Set());
    const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
    const [shoppingList, setShoppingList] = useState<Set<string>>(new Set());
    const [activeTab, setActiveTab] = useState<'recipes' | 'shopping-list'>('recipes');

    // FIX: Refactored to correctly handle async logic, loading state, and errors.
    const handleFindRecipes = useCallback(async () => {
        if (!imageFile) {
            setError('Please upload an image first.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setRecipes(null);

        const reader = new FileReader();
        reader.readAsDataURL(imageFile);
        reader.onload = async () => {
            try {
                const base64Image = (reader.result as string).split(',')[1];
                const filters = Array.from(dietaryFilters);
                const result = await getRecipesFromImage(base64Image, filters);
                setRecipes(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            } finally {
                setIsLoading(false);
            }
        };
        reader.onerror = () => {
            setError('Failed to read the image file.');
            setIsLoading(false);
        };
    }, [imageFile, dietaryFilters]);

    const handleFilterChange = (option: DietaryOption) => {
        setDietaryFilters(prev => {
            const newFilters = new Set(prev);
            if (newFilters.has(option.id)) {
                newFilters.delete(option.id);
            } else {
                newFilters.add(option.id);
            }
            return newFilters;
        });
    };

    const addToShoppingList = (item: string) => {
        setShoppingList(prev => new Set(prev).add(item));
    };
    
    const removeFromShoppingList = (item: string) => {
        setShoppingList(prev => {
            const newList = new Set(prev);
            newList.delete(item);
            return newList;
        });
    };

    const clearShoppingList = () => {
        setShoppingList(new Set());
    };

    const memoizedShoppingList = useMemo(() => Array.from(shoppingList), [shoppingList]);
    
    const resetState = () => {
        setImageFile(null);
        setRecipes(null);
        setIsLoading(false);
        setError(null);
        setSelectedRecipe(null);
        setActiveTab('recipes');
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 font-sans">
            {selectedRecipe && (
                <CookingMode
                    recipe={selectedRecipe}
                    onClose={() => setSelectedRecipe(null)}
                />
            )}

            <Sidebar
                options={DIETARY_OPTIONS}
                selected={dietaryFilters}
                onChange={handleFilterChange}
            />

            <main className="flex-1 p-4 sm:p-6 lg:p-8">
                <header className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-4">
                       <div className="bg-teal-600 p-2 rounded-lg shadow-md">
                           <ChefHatIcon />
                       </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Culinary AI</h1>
                            <p className="text-sm text-gray-500">Your Smart Fridge Assistant</p>
                        </div>
                    </div>
                    {(recipes || memoizedShoppingList.length > 0) && (
                         <button onClick={resetState} className="text-sm bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow transition-transform transform hover:scale-105">
                            Start Over
                        </button>
                    )}
                </header>

                <div className="mb-6">
                    <div className="flex border-b border-gray-200">
                        <button
                            onClick={() => setActiveTab('recipes')}
                            className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${activeTab === 'recipes' ? 'border-b-2 border-teal-500 text-teal-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Recipes
                        </button>
                        <button
                            onClick={() => setActiveTab('shopping-list')}
                            className={`py-2 px-4 text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${activeTab === 'shopping-list' ? 'border-b-2 border-teal-500 text-teal-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Shopping List
                            {memoizedShoppingList.length > 0 && <span className="bg-teal-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{memoizedShoppingList.length}</span>}
                        </button>
                    </div>
                </div>

                {activeTab === 'recipes' && (
                    <>
                        {!recipes && (
                             <ImageUploader
                                imageFile={imageFile}
                                setImageFile={setImageFile}
                                onAnalyze={handleFindRecipes}
                                isLoading={isLoading}
                            />
                        )}
                        {isLoading && !recipes && (
                            <div className="text-center p-10">
                                <p className="text-teal-600 font-semibold">Analyzing your ingredients and cooking up some ideas...</p>
                            </div>
                        )}
                        {error && <div className="text-center p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}
                        {recipes && (
                            <RecipeGrid
                                recipes={recipes}
                                onSelectRecipe={setSelectedRecipe}
                                onAddToShoppingList={addToShoppingList}
                                shoppingList={shoppingList}
                            />
                        )}
                    </>
                )}

                {activeTab === 'shopping-list' && (
                    <ShoppingList 
                        items={memoizedShoppingList} 
                        onRemove={removeFromShoppingList}
                        onClear={clearShoppingList}
                    />
                )}
            </main>
        </div>
    );
}
