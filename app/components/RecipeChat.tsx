'use client';

import { useState } from 'react';
import { Send, MessageCircle, X } from 'lucide-react';

interface Recipe {
  title: string;
  cuisine?: string;
  ingredients: Array<{ name: string; quantity?: string; substitutions?: string[] }>;
  instructions: Array<{ step: number; text: string; timers?: any[] }>;
  cookingTime?: number;
  difficulty?: string;
  nutrition?: { calories?: number; protein?: number; carbs?: number; fat?: number; fiber?: number; sodium?: number };
}

interface RecipeChatProps {
  recipe: Recipe;
  isOpen: boolean;
  onClose: () => void;
  onRecipeModified?: (modifiedRecipe: Recipe) => void;
}

export default function RecipeChat({ recipe, isOpen, onClose, onRecipeModified }: RecipeChatProps) {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ type: 'user' | 'ai'; content: string; modificationData?: any }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingModification, setPendingModification] = useState<any>(null);

  const quickPrompts = [
    "Make this less spicy",
    "Americanize this dish", 
    "Make it Indian-style",
    "Healthier version",
    "Vegetarian alternative",
    "Faster cooking method"
  ];

  const applyModifications = (modificationData: any) => {
    let modifiedRecipe = { ...recipe };

    // Apply title change
    if (modificationData.title) {
      modifiedRecipe.title = modificationData.title;
    }

    // Apply ingredient modifications
    if (modificationData.ingredientsToRemove?.length > 0) {
      modifiedRecipe.ingredients = modifiedRecipe.ingredients.filter(
        ing => !modificationData.ingredientsToRemove.some((toRemove: string) => 
          ing.name.toLowerCase().includes(toRemove.toLowerCase())
        )
      );
    }

    if (modificationData.ingredientsToAdd?.length > 0) {
      const newIngredients = modificationData.ingredientsToAdd.map((ing: string) => ({
        name: ing,
        quantity: '',
        substitutions: []
      }));
      modifiedRecipe.ingredients = [...modifiedRecipe.ingredients, ...newIngredients];
    }

    // Apply instruction modifications
    if (modificationData.instructionsModified && Object.keys(modificationData.instructionsModified).length > 0) {
      Object.entries(modificationData.instructionsModified).forEach(([stepKey, stepText]: [string, any]) => {
        if (stepKey.startsWith('STEP_')) {
          const stepNum = parseInt(stepKey.replace('STEP_', '')) - 1;
          if (modifiedRecipe.instructions[stepNum]) {
            modifiedRecipe.instructions[stepNum].text = stepText;
          }
        } else if (stepKey.startsWith('NEW_STEP_')) {
          const newStep = {
            step: modifiedRecipe.instructions.length + 1,
            text: stepText,
            timers: []
          };
          modifiedRecipe.instructions.push(newStep);
        }
      });
    }

    // Apply other properties
    if (modificationData.cookingTime) {
      modifiedRecipe.cookingTime = modificationData.cookingTime;
    }
    if (modificationData.difficulty) {
      modifiedRecipe.difficulty = modificationData.difficulty;
    }
    if (modificationData.cuisine) {
      modifiedRecipe.cuisine = modificationData.cuisine;
    }
    if (modificationData.nutrition && Object.keys(modificationData.nutrition).length > 0) {
      modifiedRecipe.nutrition = { ...modifiedRecipe.nutrition, ...modificationData.nutrition };
    }

    return modifiedRecipe;
  };

  const handleSendMessage = async (messageText: string = message) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = messageText.trim();
    setChatHistory(prev => [...prev, { type: 'user', content: userMessage }]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/gemini/chat-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipe,
          userMessage
        }),
      });

      if (!response.ok) throw new Error('Failed to get AI response');

      const data = await response.json();
      
      // Add AI response with modification data
      setChatHistory(prev => [...prev, { 
        type: 'ai', 
        content: data.aiResponse,
        modificationData: data.modificationData 
      }]);
      
      // Set pending modification if available
      if (data.modificationData) {
        setPendingModification(data.modificationData);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setChatHistory(prev => [...prev, { 
        type: 'ai', 
        content: 'Sorry, I had trouble processing your request. Please try again.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl h-96 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-600">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Chat about "{recipe.title}"
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Quick Prompts */}
        {chatHistory.length === 0 && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-600">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick suggestions:</p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleSendMessage(prompt)}
                  className="px-3 py-1 text-xs bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded-full hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors"
                  disabled={isLoading}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatHistory.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Ask me to modify this recipe!</p>
              <p className="text-sm mt-1">Try "make this less spicy" or "vegetarian version"</p>
            </div>
          ) : (
            chatHistory.map((msg, index) => (
              <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.type === 'user' 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}>
                  <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Apply Changes Button */}
        {pendingModification && onRecipeModified && (
          <div className="px-4 py-3 bg-orange-50 dark:bg-orange-900/20 border-t border-orange-200 dark:border-orange-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  Modification ready to apply
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  {pendingModification.summary || 'Recipe changes are ready'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPendingModification(null)}
                  className="px-3 py-1 text-xs text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-800 rounded"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => {
                    const modifiedRecipe = applyModifications(pendingModification);
                    onRecipeModified(modifiedRecipe);
                    setPendingModification(null);
                    onClose();
                  }}
                  className="px-3 py-1 text-xs bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-600">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me to modify this recipe..."
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!message.trim() || isLoading}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
