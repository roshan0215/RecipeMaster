'use client';

import { useState } from 'react';
import { Search, Database, ExternalLink } from 'lucide-react';

interface MealDBSearchProps {
  onRecipeGenerated: (recipe: any) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function MealDBSearch({ onRecipeGenerated, isLoading, setIsLoading }: MealDBSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // Convert MealDB format to our recipe format
  const convertMealDBToRecipe = (meal: any) => {
    // Extract ingredients
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push({
          name: `${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`,
          quantity: measure?.trim() || '',
          substitutions: []
        });
      }
    }

    // Convert instructions to numbered steps
    const instructionText = meal.strInstructions || '';
    const instructionSteps = instructionText
      .split(/\r?\n/)
      .filter(step => step.trim().length > 10)
      .map((step, index) => ({
        step: index + 1,
        text: step.trim().replace(/^\d+\.?\s*/, ''), // Remove existing numbering
        timers: []
      }));

    return {
      title: meal.strMeal,
      cuisine: meal.strArea || 'International',
      ingredients,
      instructions: instructionSteps.length > 0 ? instructionSteps : [
        { step: 1, text: instructionText, timers: [] }
      ],
      cookingTime: 30, // Default since MealDB doesn't provide this
      difficulty: 'medium',
      nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 },
      source: 'themealdb',
      originalId: meal.idMeal,
      image: meal.strMealThumb,
      youtubeVideo: meal.strYoutube,
      tags: meal.strTags ? meal.strTags.split(',') : []
    };
  };

  const searchMealDB = async (query: string) => {
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
      const data = await response.json();
      return data.meals || [];
    } catch (error) {
      console.error('MealDB search error:', error);
      return [];
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isLoading) return;

    setIsLoading(true);
    
    try {
      const meals = await searchMealDB(searchQuery.trim());
      
      if (meals.length > 0) {
        const recipe = convertMealDBToRecipe(meals[0]);
        onRecipeGenerated(recipe);
        setSearchQuery('');
        setSuggestions([]);
      } else {
        alert('No recipes found for that dish. Try a different name or check spelling.');
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Failed to search recipes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = async (value: string) => {
    setSearchQuery(value);
    
    // Show suggestions as user types
    if (value.length > 2) {
      try {
        const meals = await searchMealDB(value);
        setSuggestions(meals.slice(0, 5)); // Show top 5 suggestions
      } catch (error) {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (meal: any) => {
    const recipe = convertMealDBToRecipe(meal);
    onRecipeGenerated(recipe);
    setSearchQuery('');
    setSuggestions([]);
  };

  const getRandomRecipe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
      const data = await response.json();
      
      if (data.meals && data.meals[0]) {
        const recipe = convertMealDBToRecipe(data.meals[0]);
        onRecipeGenerated(recipe);
      }
    } catch (error) {
      console.error('Random recipe error:', error);
      alert('Failed to get random recipe. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border-l-4 border-blue-500">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Database className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-800">Recipe Database Search</h2>
        </div>
        <p className="text-gray-600">Search thousands of real recipes from TheMealDB</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4 relative">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Search real recipes... (e.g., 'Chicken Curry', 'Chocolate Cake')"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
              disabled={isLoading}
            />
            
            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 mt-1">
                {suggestions.map((meal, index) => (
                  <button
                    key={meal.idMeal}
                    type="button"
                    onClick={() => selectSuggestion(meal)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center gap-3"
                  >
                    <img 
                      src={meal.strMealThumb} 
                      alt={meal.strMeal}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div>
                      <div className="font-medium text-gray-900">{meal.strMeal}</div>
                      <div className="text-sm text-gray-500">{meal.strArea} cuisine</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button
            type="submit"
            disabled={!searchQuery.trim() || isLoading}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Searching...</span>
              </div>
            ) : (
              'Find Recipe'
            )}
          </button>
          
          <button
            type="button"
            onClick={getRandomRecipe}
            disabled={isLoading}
            className="px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            title="Get Random Recipe"
          >
            🎲 Random
          </button>
        </div>
      </form>

      {/* Info Footer */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <Database className="w-4 h-4" />
          <span>Powered by TheMealDB</span>
        </div>
        <a 
          href="https://www.themealdb.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-1 hover:text-blue-500"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Visit TheMealDB</span>
        </a>
      </div>
    </div>
  );
}
