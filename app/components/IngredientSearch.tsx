'use client';

import { useState, useEffect } from 'react';

export default function IngredientSearch({ onRecipesGenerated, onRecipeGenerated, filters, isLoading, setIsLoading }) {
  const [ingredients, setIngredients] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [searchMode, setSearchMode] = useState('ingredients'); // 'ingredients' or 'recipe'
  const [randomRecipe, setRandomRecipe] = useState(null);
  
  const [suggestions] = useState([
    'chicken', 'rice', 'tomatoes', 'onions', 'garlic', 'cheese', 'eggs', 'pasta',
    'beef', 'potatoes', 'carrots', 'mushrooms', 'bell peppers', 'spinach', 'salmon'
  ]);

  const popularRecipes = [
    'Chicken Stir Fry', 'Spaghetti Carbonara', 'Beef Tacos', 'Caesar Salad',
    'Chicken Curry', 'Fish and Chips', 'Margherita Pizza', 'Pad Thai',
    'Chicken Tikka Masala', 'Beef Stroganoff', 'Greek Salad', 'Fried Rice'
  ];

  // Get a random recipe from MealDB on component mount
  useEffect(() => {
    fetchRandomRecipe();
  }, []);

  const fetchRandomRecipe = async () => {
    try {
      console.log('Fetching random recipe from MealDB...');
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
      const data = await response.json();
      console.log('MealDB response:', data);
      if (data.meals && data.meals[0]) {
        setRandomRecipe(data.meals[0]);
        console.log('Random recipe set:', data.meals[0].strMeal);
      }
    } catch (error) {
      console.error('Error fetching random recipe:', error);
    }
  };

  const convertMealDBToRecipe = async (meal) => {
    try {
      console.log('Converting MealDB recipe using Gemini:', meal.strMeal);
      const response = await fetch('http://localhost:5000/api/gemini/convert-mealdb', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mealData: meal }),
      });

      const data = await response.json();
      
      if (data.success) {
        console.log('Gemini converted recipe:', data.recipe);
        
        // Ensure instructions have the correct property name
        if (data.recipe.instructions) {
          data.recipe.instructions = data.recipe.instructions.map(inst => ({
            ...inst,
            text: inst.text || inst.instruction || '' // Handle both property names
          }));
        }
        
        return data.recipe;
      } else {
        throw new Error(data.error || 'Failed to convert recipe');
      }
    } catch (error) {
      console.error('Error converting MealDB recipe:', error);
      // Fallback to simple conversion if Gemini fails
      return {
        id: meal.idMeal,
        title: meal.strMeal,
        image: meal.strMealThumb,
        servings: 4,
        cookingTime: '30',
        difficulty: 'Medium',
        cuisine: meal.strArea || 'International',
        tags: meal.strTags ? meal.strTags.split(',') : [],
        ingredients: [{ name: 'See original recipe for ingredients', quantity: '', substitutions: [] }],
        instructions: [{ step: 1, text: meal.strInstructions || 'No instructions available', timers: [] }],
        nutrition: {
          calories: 350,
          protein: 25,
          carbs: 30,
          fat: 15,
          fiber: 5,
          sodium: 800
        },
        source: `MealDB - ${meal.strSource || 'TheMealDB.com'}`
      };
    }
  };

  const addIngredient = (ingredient) => {
    if (ingredient && !ingredients.includes(ingredient.toLowerCase())) {
      setIngredients([...ingredients, ingredient.toLowerCase()]);
      setInputValue('');
    }
  };

  const removeIngredient = (index) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      if (searchMode === 'ingredients') {
        addIngredient(inputValue.trim());
      } else {
        searchDirectRecipe();
      }
    }
  };

  const searchRecipes = async () => {
    if (ingredients.length === 0) {
      alert('Please add at least one ingredient');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/gemini/suggest-recipes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ingredients,
          filters
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        onRecipesGenerated(data.recipes);
      } else {
        throw new Error(data.error || 'Failed to get recipe suggestions');
      }
    } catch (error) {
      console.error('Recipe search error:', error);
      alert('Failed to find recipes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const searchDirectRecipe = async () => {
    if (!inputValue.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/search-recipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          dishName: inputValue.trim(),
          filters: {
            cookingTime: filters.cookingTime,
            difficulty: filters.difficulty,
            cuisine: filters.cuisine,
            dietary: filters.dietary
          }
        }),
      });

      const data = await response.json();
      
      if (data.success && onRecipeGenerated) {
        onRecipeGenerated(data.recipe);
        setInputValue('');
      } else {
        throw new Error(data.error || 'Failed to generate recipe');
      }
    } catch (error) {
      console.error('Direct recipe search error:', error);
      alert('Failed to generate recipe. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRandomRecipe = async () => {
    console.log('Random recipe clicked, randomRecipe:', randomRecipe);
    if (randomRecipe && onRecipeGenerated) {
      setIsLoading(true);
      try {
        const convertedRecipe = await convertMealDBToRecipe(randomRecipe);
        console.log('Converted recipe:', convertedRecipe);
        onRecipeGenerated(convertedRecipe);
        fetchRandomRecipe(); // Get a new random recipe for next time
      } catch (error) {
        console.error('Error handling random recipe:', error);
        alert('Failed to load random recipe. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      console.log('Missing randomRecipe or onRecipeGenerated:', { randomRecipe: !!randomRecipe, onRecipeGenerated: !!onRecipeGenerated });
    }
  };

  const handlePopularRecipe = (recipeName) => {
    setInputValue(recipeName);
    setSearchMode('recipe');
  };

  const filteredSuggestions = searchMode === 'ingredients' 
    ? suggestions.filter(s => 
        s.toLowerCase().includes(inputValue.toLowerCase()) && 
        !ingredients.includes(s.toLowerCase())
      )
    : popularRecipes.filter(r => 
        r.toLowerCase().includes(inputValue.toLowerCase())
      );

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="text-center mb-4">
        <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
          <span className="text-2xl">🔍</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Recipe Finder</h3>
        <p className="text-gray-600">Search by ingredients or dish name</p>
      </div>

      {/* Search Mode Toggle */}
      <div className="flex mb-4 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setSearchMode('ingredients')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            searchMode === 'ingredients'
              ? 'bg-white text-secondary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          🥘 Ingredients
        </button>
        <button
          onClick={() => setSearchMode('recipe')}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            searchMode === 'recipe'
              ? 'bg-white text-secondary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          🍽️ Recipe Name
        </button>
      </div>

      {/* Input Field */}
      <div className="relative mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={searchMode === 'ingredients' 
            ? "Type an ingredient..." 
            : "Type a dish name (e.g., 'Chicken Curry')..."
          }
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-transparent"
        />
        
        {/* Suggestions Dropdown */}
        {inputValue && filteredSuggestions.length > 0 && (
          <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-lg max-h-40 overflow-y-auto">
            {filteredSuggestions.slice(0, 5).map((suggestion, index) => (
              <button
                key={index}
                onClick={() => searchMode === 'ingredients' 
                  ? addIngredient(suggestion) 
                  : handlePopularRecipe(suggestion)
                }
                className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Ingredients (only show in ingredient mode) */}
      {searchMode === 'ingredients' && ingredients.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {ingredients.map((ingredient, index) => (
              <span
                key={index}
                className="ingredient-tag inline-flex items-center px-3 py-1 bg-secondary-100 text-secondary-700 rounded-full text-sm"
              >
                {ingredient}
                <button
                  onClick={() => removeIngredient(index)}
                  className="ml-2 text-secondary-500 hover:text-secondary-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search Button */}
      <button
        onClick={searchMode === 'ingredients' ? searchRecipes : searchDirectRecipe}
        disabled={isLoading || (searchMode === 'ingredients' ? ingredients.length === 0 : !inputValue.trim())}
        className={`w-full py-3 rounded-lg font-medium transition-all mb-3 ${
          isLoading || (searchMode === 'ingredients' ? ingredients.length === 0 : !inputValue.trim())
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-secondary-500 text-white hover:bg-secondary-600 btn-pulse'
        }`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="spinner mr-2"></div>
            {searchMode === 'ingredients' ? 'Finding Recipes...' : 'Generating Recipe...'}
          </div>
        ) : searchMode === 'ingredients' ? (
          `Find Recipes (${ingredients.length} ingredients)`
        ) : (
          'Generate Recipe'
        )}
      </button>

      {/* Random Recipe Button (MealDB Feature) */}
      {randomRecipe && onRecipeGenerated && (
        <button
          onClick={handleRandomRecipe}
          disabled={isLoading}
          className="w-full py-2 px-4 bg-gradient-to-r from-orange-400 to-pink-500 text-white rounded-lg font-medium hover:from-orange-500 hover:to-pink-600 transition-all disabled:opacity-50"
        >
          🎲 Try "{randomRecipe.strMeal}" (Random)
        </button>
      )}
    </div>
  );
}
