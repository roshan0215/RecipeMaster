'use client';

import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import PhotoUpload from './components/PhotoUpload';
import IngredientSearch from './components/IngredientSearch';
import CuisineExplorer from './components/CuisineExplorer';
import RecipeDisplay from './components/RecipeDisplay';
import FilterSidebar from './components/FilterSidebar';
import RecentRecipes from './components/RecentRecipes';
import VoiceMode from './components/VoiceMode';

export default function Home() {
  const [currentView, setCurrentView] = useState('home');
  const [currentRecipe, setCurrentRecipe] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    cookingTime: '',
    difficulty: '',
    cuisine: '',
    dietary: ''
  });
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [recentRecipes, setRecentRecipes] = useState([]);

  const [recipesViewTitle, setRecipesViewTitle] = useState('Recipe Suggestions');

  // Load recent recipes on component mount
  useEffect(() => {
    fetchRecentRecipes();
  }, []);

  // Debug current view changes
  useEffect(() => {
    console.log('Current view changed to:', currentView);
    console.log('Current recipe:', currentRecipe ? currentRecipe.title : 'None');
  }, [currentView, currentRecipe]);

  const fetchRecentRecipes = async () => {
    try {
      const response = await fetch('/api/recipes/recent/5');
      const data = await response.json();
      if (data.success) {
        setRecentRecipes(data.recipes);
      }
    } catch (error) {
      console.error('Error fetching recent recipes:', error);
    }
  };

  const handleRecipeGenerated = (recipe) => {
    console.log('handleRecipeGenerated called with:', recipe);
    setCurrentRecipe(recipe);
    setCurrentView('recipe');
    console.log('Current view set to recipe, currentRecipe set');
    // Add to recent recipes
    setRecentRecipes(prev => [recipe, ...prev.slice(0, 4)]);
  };

  const handleRecipesGenerated = (newRecipes) => {
    setRecipes(newRecipes);
    setRecipesViewTitle('Recipe Suggestions');
    setCurrentView('recipes');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setCurrentRecipe(null);
    setRecipes([]);
  };

  const handleViewRecipe = (recipe) => {
    setCurrentRecipe(recipe);
    setCurrentView('recipe');
  };

  const handleViewAllRecipes = async () => {
    try {
      const response = await fetch('/api/recipes');
      const data = await response.json();
      if (data.success) {
        setRecipes(data.recipes);
        setRecipesViewTitle('All Saved Recipes');
        setCurrentView('recipes');
      }
    } catch (error) {
      console.error('Error fetching all recipes:', error);
    }
  };

  const saveRecipe = async (recipe) => {
    try {
      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recipe),
      });
      const data = await response.json();
      if (data.success) {
        console.log('Recipe saved successfully!');
        fetchRecentRecipes(); // Refresh recent recipes
      }
    } catch (error) {
      console.error('Error saving recipe:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-green-50 text-gray-900">
      <Navbar 
        currentView={currentView}
        onBackToHome={handleBackToHome}
        isVoiceMode={isVoiceMode}
        onToggleVoiceMode={() => setIsVoiceMode(!isVoiceMode)}
      />

      <div className="container mx-auto px-4 py-8">
        {currentView === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Hero Section */}
              <div className="text-center mb-12">
                <h1 className="text-5xl font-bold text-gray-800 mb-4">
                  Recipe<span className="text-primary-500">Master</span>
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  Discover amazing recipes with AI-powered assistance
                </p>
              </div>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
                <PhotoUpload 
                  onRecipeGenerated={handleRecipeGenerated}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                />
                <IngredientSearch 
                  onRecipesGenerated={handleRecipesGenerated}
                  onRecipeGenerated={handleRecipeGenerated}
                  filters={filters}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                />
                <CuisineExplorer 
                  onRecipeGenerated={handleRecipeGenerated}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                />
              </div>

              {/* Recent Recipes */}
              <RecentRecipes 
                recipes={recentRecipes}
                onViewRecipe={handleViewRecipe}
                onViewAllRecipes={handleViewAllRecipes}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <FilterSidebar 
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>
          </div>
        )}

        {currentView === 'recipe' && currentRecipe && (
          <div className="max-w-4xl mx-auto">
            {isVoiceMode ? (
              <VoiceMode 
                recipe={currentRecipe}
                onExitVoiceMode={() => setIsVoiceMode(false)}
              />
            ) : (
              <RecipeDisplay 
                recipe={currentRecipe}
                onSave={() => saveRecipe(currentRecipe)}
                onToggleVoiceMode={() => setIsVoiceMode(true)}
              />
            )}
          </div>
        )}

        {currentView === 'recipes' && (
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800">{recipesViewTitle}</h2>
              <button
                onClick={handleBackToHome}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Back to Home
              </button>
            </div>
            
            {recipes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No recipes found</h3>
                <p className="text-gray-500">
                  {recipesViewTitle === 'All Saved Recipes' 
                    ? 'You haven\'t saved any recipes yet. Generate and save some recipes to see them here!'
                    : 'No recipe suggestions available. Try adjusting your search criteria.'
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe, index) => (
                <div
                  key={index}
                  className="recipe-card bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer"
                  onClick={() => handleViewRecipe(recipe)}
                >
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      {recipe.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {recipe.cuisine} • {recipe.cookingTime} min • {recipe.difficulty}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {recipe.ingredients.slice(0, 3).map((ingredient, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary-100 text-primary-700 text-sm rounded"
                        >
                          {ingredient.name}
                        </span>
                      ))}
                      {recipe.ingredients.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded">
                          +{recipe.ingredients.length - 3} more
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        {recipe.instructions.length} steps
                      </span>
                      <span className="text-primary-500 font-medium">
                        View Recipe →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
