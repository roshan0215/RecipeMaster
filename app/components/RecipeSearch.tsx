'use client';

import { useState } from 'react';
import { Search, ChefHat } from 'lucide-react';

interface RecipeSearchProps {
  onRecipeGenerated: (recipe: any) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function RecipeSearch({ onRecipeGenerated, isLoading, setIsLoading }: RecipeSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isLoading) return;

    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/gemini/search-recipe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dishName: searchQuery.trim() }),
      });

      const data = await response.json();
      
      if (data.success && data.recipe) {
        onRecipeGenerated(data.recipe);
        setSearchQuery(''); // Clear search after successful generation
      } else {
        throw new Error(data.error || 'Failed to find recipe');
      }
    } catch (error) {
      console.error('Recipe search error:', error);
      alert('Failed to find recipe. Please try a different dish name.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSearch = (dishName: string) => {
    setSearchQuery(dishName);
    // Trigger search immediately
    setTimeout(() => {
      handleSearch({ preventDefault: () => {} } as React.FormEvent);
    }, 100);
  };

  const popularDishes = [
    'Chicken Tikka Masala',
    'Spaghetti Carbonara', 
    'Beef Tacos',
    'Chicken Fried Rice',
    'Margherita Pizza',
    'Caesar Salad'
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          <ChefHat className="w-6 h-6 text-orange-500" />
          <h2 className="text-2xl font-bold text-gray-800">Recipe Search</h2>
        </div>
        <p className="text-gray-600">Search for any recipe by dish name</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type any dish name... (e.g., 'Pepper Chicken', 'Chocolate Cake')"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 placeholder-gray-500"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={!searchQuery.trim() || isLoading}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Searching...</span>
              </div>
            ) : (
              'Get Recipe'
            )}
          </button>
        </div>
      </form>

      {/* Quick Search Suggestions */}
      <div>
        <p className="text-sm text-gray-600 mb-3">Try these popular dishes:</p>
        <div className="flex flex-wrap gap-2">
          {popularDishes.map((dish, index) => (
            <button
              key={index}
              onClick={() => handleQuickSearch(dish)}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-orange-100 text-gray-700 hover:text-orange-700 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {dish}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
