
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Recipe } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const recipeSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.STRING, description: "A unique identifier for the recipe, like a slug." },
            recipeName: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ['Easy', 'Medium', 'Hard'] },
            prepTime: { type: Type.STRING, description: "e.g., '30 minutes'" },
            calories: { type: Type.NUMBER, description: "Approximate calorie count" },
            ingredients: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of ALL ingredients required for the recipe."
            },
            foundIngredients: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of ingredients for this recipe that were identified in the image."
            },
            steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Step-by-step instructions."
            },
        },
        required: ["id", "recipeName", "difficulty", "prepTime", "calories", "ingredients", "foundIngredients", "steps"],
    },
};

export async function getRecipesFromImage(base64Image: string, dietaryFilters: string[]): Promise<Recipe[]> {
    try {
        const dietaryPrompt = dietaryFilters.length > 0
            ? `Please adhere to the following dietary restrictions: ${dietaryFilters.join(', ')}.`
            : 'No specific dietary restrictions.';

        const prompt = `
            Analyze the ingredients in this image of a refrigerator.
            Based ONLY on the identified ingredients, suggest a list of 3 to 5 creative recipes.
            ${dietaryPrompt}
            For each recipe, provide a detailed breakdown.
            Crucially, identify which ingredients for each recipe are visibly present in the image ('foundIngredients') and which are other necessary pantry staples not seen but required ('ingredients' should list all).
            Ensure the output is a valid JSON array that strictly follows the provided schema.
        `;

        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image,
            },
        };

        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: 'application/json',
                responseSchema: recipeSchema,
            },
        });

        const jsonText = response.text.trim();
        const recipes = JSON.parse(jsonText) as Recipe[];
        
        // Sometimes the model might return an empty object or not an array, handle this.
        if (!Array.isArray(recipes)) {
          console.error("Gemini response is not an array:", recipes);
          throw new Error("AI failed to generate recipes in the correct format. Please try a different image.");
        }
      
        return recipes;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Could not get recipes from the image. The AI might be busy, or the image might be unclear. Please try again.");
    }
}

export async function getTextToSpeechAudio(text: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("No audio data received from Gemini TTS.");
        }
        return base64Audio;
    } catch (error) {
        console.error("Error calling Gemini TTS API:", error);
        throw new Error("Could not generate speech from text. Please try again.");
    }
}
