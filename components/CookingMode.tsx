
import React, { useState } from 'react';
import type { Recipe } from '../types';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const SpeakerIcon = ({ isSpeaking }: { isSpeaking: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {isSpeaking ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        )}
    </svg>
);


interface CookingModeProps {
    recipe: Recipe;
    onClose: () => void;
}

export const CookingMode: React.FC<CookingModeProps> = ({ recipe, onClose }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const { isSpeaking, isLoading, speak, cancel } = useTextToSpeech();

    const nextStep = () => {
        if (currentStep < recipe.steps.length - 1) {
            setCurrentStep(currentStep + 1);
            cancel();
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
            cancel();
        }
    };

    const handleSpeak = () => {
        if (isSpeaking || isLoading) {
            cancel();
        } else {
            speak(recipe.steps[currentStep]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[90vh] max-h-[700px] flex flex-col relative overflow-hidden">
                <header className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800 truncate">{recipe.recipeName}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                        <CloseIcon />
                    </button>
                </header>

                <div className="flex-grow p-6 md:p-8 flex flex-col justify-center items-center text-center overflow-y-auto">
                    <div className="mb-4">
                        <span className="text-sm font-semibold text-teal-600 bg-teal-100 px-3 py-1 rounded-full">
                            Step {currentStep + 1} of {recipe.steps.length}
                        </span>
                    </div>
                    <p className="text-2xl md:text-4xl font-light text-gray-700 leading-relaxed">
                        {recipe.steps[currentStep]}
                    </p>
                </div>
                
                <footer className="p-4 border-t bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <button
                        onClick={handleSpeak}
                        disabled={isLoading}
                        className={`flex items-center gap-2 font-semibold py-2 px-4 rounded-lg transition-colors disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 ${isSpeaking ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}
                    >
                        <SpeakerIcon isSpeaking={isSpeaking} />
                        {isLoading ? 'Loading...' : isSpeaking ? 'Stop' : 'Read Aloud'}
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={prevStep}
                            disabled={currentStep === 0}
                            className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-gray-700 font-bold py-2 px-6 rounded-lg transition"
                        >
                            Prev
                        </button>
                        <button
                            onClick={nextStep}
                            disabled={currentStep === recipe.steps.length - 1}
                            className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg transition"
                        >
                            Next
                        </button>
                    </div>
                </footer>
            </div>
            {/* FIX: Removed non-standard "jsx" prop from style tag to resolve TS error */}
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
