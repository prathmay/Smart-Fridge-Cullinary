
import React from 'react';
import type { DietaryOption } from '../types';

interface SidebarProps {
    options: DietaryOption[];
    selected: Set<string>;
    onChange: (option: DietaryOption) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ options, selected, onChange }) => {
    return (
        <aside className="w-full md:w-64 lg:w-72 bg-white p-6 border-r border-gray-200 flex-shrink-0 shadow-md md:shadow-none">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Dietary Options</h2>
            <div className="space-y-3">
                {options.map((option) => (
                    <label key={option.id} className="flex items-center space-x-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={selected.has(option.id)}
                            onChange={() => onChange(option)}
                            className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span className="text-gray-700">{option.label}</span>
                    </label>
                ))}
            </div>
        </aside>
    );
};
