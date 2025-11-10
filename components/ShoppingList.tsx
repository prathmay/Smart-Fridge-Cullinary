
import React from 'react';

const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>;

interface ShoppingListProps {
    items: string[];
    onRemove: (item: string) => void;
    onClear: () => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({ items, onRemove, onClear }) => {
    if (items.length === 0) {
        return (
            <div className="text-center p-10 bg-white rounded-lg shadow">
                <p className="text-gray-500">Your shopping list is empty.</p>
                <p className="text-sm text-gray-400 mt-2">Add missing ingredients from recipe cards.</p>
            </div>
        );
    }
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Shopping List</h2>
                <button onClick={onClear} className="text-sm text-red-500 hover:text-red-700 font-semibold">
                    Clear All
                </button>
            </div>
            <ul className="divide-y divide-gray-200">
                {items.map((item) => (
                    <li key={item} className="py-3 flex justify-between items-center">
                        <span className="text-gray-700">{item}</span>
                        <button 
                            onClick={() => onRemove(item)} 
                            className="text-gray-400 hover:text-red-500"
                            aria-label={`Remove ${item}`}
                        >
                            <TrashIcon />
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};
