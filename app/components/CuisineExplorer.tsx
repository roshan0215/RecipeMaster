'use client';

import { useState } from 'react';

export default function CuisineExplorer({ onRecipeGenerated, isLoading, setIsLoading }) {
  const [selectedCuisine, setSelectedCuisine] = useState('');
  
  const cuisines = [
    { name: 'Italian', emoji: '🍝', color: 'bg-red-100 text-red-700' },
    { name: 'Chinese', emoji: '🥢', color: 'bg-yellow-100 text-yellow-700' },
    { name: 'Indian', emoji: '🍛', color: 'bg-orange-100 text-orange-700' },
    { name: 'Mexican', emoji: '🌮', color: 'bg-green-100 text-green-700' },
    { name: 'Japanese', emoji: '🍱', color: 'bg-pink-100 text-pink-700' },
    { name: 'Thai', emoji: '🍜', color: 'bg-purple-100 text-purple-700' },
    { name: 'French', emoji: '🥐', color: 'bg-blue-100 text-blue-700' },
    { name: 'Mediterranean', emoji: '🫒', color: 'bg-teal-100 text-teal-700' },
  ];

  const exploreCuisine = async (cuisine) => {
    setIsLoading(true);
    setSelectedCuisine(cuisine);
    
    try {
      const response = await fetch('http://localhost:5000/api/gemini/explore-cuisine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cuisine,
          difficulty: 'any'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        onRecipeGenerated(data.recipe);
      } else {
        throw new Error(data.error || 'Failed to get cuisine recipe');
      }
    } catch (error) {
      console.error('Cuisine exploration error:', error);
      alert('Failed to explore cuisine. Please try again.');
    } finally {
      setIsLoading(false);
      setSelectedCuisine('');
    }
  };

  const getRandomRecipe = async () => {
    const randomCuisine = cuisines[Math.floor(Math.random() * cuisines.length)];
    await exploreCuisine(randomCuisine.name);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
      <div className="text-center mb-4">
        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
          <span className="text-2xl">🌍</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Explore Cuisines</h3>
        <p className="text-gray-600">Discover recipes from around the world</p>
      </div>

      {/* Cuisine Grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {cuisines.map((cuisine, index) => (
          <button
            key={index}
            onClick={() => exploreCuisine(cuisine.name)}
            disabled={isLoading}
            className={`p-3 rounded-lg text-sm font-medium transition-all hover:shadow-md ${
              selectedCuisine === cuisine.name
                ? 'ring-2 ring-purple-500'
                : ''
            } ${cuisine.color} ${
              isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
            }`}
          >
            <div className="text-lg mb-1">{cuisine.emoji}</div>
            <div>{cuisine.name}</div>
          </button>
        ))}
      </div>

      {/* Random Recipe Button */}
      <button
        onClick={getRandomRecipe}
        disabled={isLoading}
        className={`w-full py-3 rounded-lg font-medium transition-all ${
          isLoading
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-purple-500 text-white hover:bg-purple-600 btn-pulse'
        }`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="spinner mr-2"></div>
            {selectedCuisine ? `Exploring ${selectedCuisine}...` : 'Exploring...'}
          </div>
        ) : (
          '🎲 Surprise Me!'
        )}
      </button>

      {/* Leftover Mode Button */}
      <button
        onClick={() => {
          const leftovers = prompt('What leftovers do you have? (comma-separated)');
          if (leftovers) {
            optimizeLeftovers(leftovers.split(',').map(item => item.trim()));
          }
        }}
        disabled={isLoading}
        className="w-full mt-2 py-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors font-medium"
      >
        ♻️ Leftover Magic
      </button>
    </div>
  );

  async function optimizeLeftovers(leftovers) {
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/gemini/optimize-leftovers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ leftovers }),
      });

      const data = await response.json();
      
      if (data.success && data.recipes.length > 0) {
        onRecipeGenerated(data.recipes[0]); // Show first recipe suggestion
      } else {
        throw new Error(data.error || 'Failed to optimize leftovers');
      }
    } catch (error) {
      console.error('Leftover optimization error:', error);
      alert('Failed to optimize leftovers. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }
}
