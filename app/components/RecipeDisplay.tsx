'use client';

import { useState, useEffect } from 'react';
import CookingTimer from './CookingTimer';
import MarkdownRenderer from './MarkdownRenderer';
import RecipeChat from './RecipeChat';

export default function RecipeDisplay({ recipe, onSave, onToggleVoiceMode }) {
  const [currentRecipe, setCurrentRecipe] = useState(recipe);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [substitutions, setSubstitutions] = useState({});
  const [showNutrition, setShowNutrition] = useState(false);
  const [showRawResponse, setShowRawResponse] = useState(false);
  const [showChat, setShowChat] = useState(false);

  // Update current recipe when prop changes
  useEffect(() => {
    console.log('RecipeDisplay received recipe:', recipe);
    console.log('Recipe instructions:', recipe?.instructions);
    
    // Ensure the recipe has the required structure
    if (recipe && !recipe.instructions) {
      console.warn('Recipe missing instructions, adding empty array');
      recipe.instructions = [];
    }
    
    setCurrentRecipe(recipe);
  }, [recipe]);

  const handleRecipeModified = (modifiedRecipe) => {
    setCurrentRecipe(modifiedRecipe);
    // Optionally save the modified recipe
    if (onSave) {
      onSave(modifiedRecipe);
    }
  };

  // Load substitutions for ingredients
  const loadSubstitution = async (ingredient) => {
    try {
      const response = await fetch('http://localhost:5000/api/gemini/substitutions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ingredient: ingredient.name,
          recipeType: currentRecipe.title
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSubstitutions(prev => ({
          ...prev,
          [ingredient.name]: data.substitutions
        }));
      }
    } catch (error) {
      console.error('Error loading substitutions:', error);
    }
  };

  const toggleStepComplete = (stepIndex) => {
    const newCompleted = new Set(completedSteps);
    if (newCompleted.has(stepIndex)) {
      newCompleted.delete(stepIndex);
    } else {
      newCompleted.add(stepIndex);
    }
    setCompletedSteps(newCompleted);
  };

  const nextStep = () => {
    if (currentStep < (currentRecipe.instructions?.length || 0) - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Extract timers from instruction text
  const extractTimers = (text) => {
    const timeRegex = /(\d+)\s*(minutes?|mins?|hours?|hrs?)/gi;
    const matches = text.match(timeRegex);
    return matches ? matches.map(match => {
      const [, number, unit] = match.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
      const minutes = unit.toLowerCase().includes('hour') ? parseInt(number) * 60 : parseInt(number);
      return { duration: minutes, label: match };
    }) : [];
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">{currentRecipe.title}</h1>
            <div className="flex flex-wrap gap-4 text-primary-100">
              <span>🍳 {currentRecipe.cuisine}</span>
              <span>⏱️ {currentRecipe.cookingTime} min</span>
              <span>📊 {currentRecipe.difficulty}</span>
              <span>👥 {currentRecipe.instructions?.length || 0} steps</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowChat(true)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              💬 Modify Recipe
            </button>
            <button
              onClick={onToggleVoiceMode}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              🎤 Voice Mode
            </button>
            <button
              onClick={onSave}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              💾 Save Recipe
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
        {/* Ingredients Panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Ingredients</h2>
            <div className="space-y-3">
              {currentRecipe.ingredients.map((ingredient, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-medium text-gray-800">
                        {ingredient.name}
                      </span>
                      {ingredient.quantity && (
                        <span className="text-gray-600 ml-2">
                          ({ingredient.quantity})
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => loadSubstitution(ingredient)}
                      className="text-sm text-primary-500 hover:text-primary-600"
                    >
                      🔄
                    </button>
                  </div>
                  
                  {substitutions[ingredient.name] && (
                    <div className="mt-2 text-sm text-gray-600 bg-white p-2 rounded border">
                      <strong>Substitutions:</strong>
                      <div className="mt-1 text-xs">{substitutions[ingredient.name]}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Nutrition Info */}
            <div className="mt-6">
              <button
                onClick={() => setShowNutrition(!showNutrition)}
                className="w-full text-left font-semibold text-gray-800 mb-2 hover:text-primary-500"
              >
                📊 Nutrition Info {showNutrition ? '▲' : '▼'}
              </button>
              {showNutrition && currentRecipe.nutrition && (
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between">
                    <span>Calories:</span>
                    <span>{currentRecipe.nutrition.calories || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Protein:</span>
                    <span>{currentRecipe.nutrition.protein || 'N/A'}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Carbs:</span>
                    <span>{currentRecipe.nutrition.carbs || 'N/A'}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fat:</span>
                    <span>{currentRecipe.nutrition.fat || 'N/A'}g</span>
                  </div>
                  {currentRecipe.nutrition.fiber && (
                    <div className="flex justify-between">
                      <span>Fiber:</span>
                      <span>{currentRecipe.nutrition.fiber}g</span>
                    </div>
                  )}
                  {currentRecipe.nutrition.sodium && (
                    <div className="flex justify-between">
                      <span>Sodium:</span>
                      <span>{currentRecipe.nutrition.sodium}mg</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Instructions Panel */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Instructions</h2>
            <div className="text-sm text-gray-600">
              Step {currentStep + 1} of {currentRecipe.instructions?.length || 0}
            </div>
          </div>

          {/* Current Step Display */}
          <div className="bg-primary-50 rounded-lg p-6 mb-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold">
                {currentStep + 1}
              </div>
              <div className="flex-1">
                <div className="text-lg text-gray-800 leading-relaxed">
                  <MarkdownRenderer 
                    content={(() => {
                      const instructions = currentRecipe.instructions || [];
                      const instruction = instructions[currentStep];
                      console.log('Rendering step:', currentStep, 'instruction:', instruction);
                      return instruction?.text || 'No instruction available';
                    })()} 
                    className="text-lg"
                  />
                </div>
                
                {/* Timers for current step */}
                {currentRecipe.instructions[currentStep]?.text && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {extractTimers(currentRecipe.instructions[currentStep].text).map((timer, idx) => (
                      <CookingTimer
                        key={idx}
                        duration={timer.duration}
                        label={timer.label}
                      />
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => toggleStepComplete(currentStep)}
                className={`flex-shrink-0 w-8 h-8 rounded-full border-2 transition-colors ${
                  completedSteps.has(currentStep)
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-gray-300 hover:border-green-400'
                }`}
              >
                {completedSteps.has(currentStep) && '✓'}
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={previousStep}
              disabled={currentStep === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              ← Previous
            </button>
            
            <div className="flex space-x-2">
              {(currentRecipe.instructions || []).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentStep
                      ? 'bg-primary-500'
                      : completedSteps.has(index)
                      ? 'bg-green-400'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              disabled={currentStep === (currentRecipe.instructions?.length || 0) - 1}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                currentStep === (currentRecipe.instructions?.length || 0) - 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-primary-500 text-white hover:bg-primary-600'
              }`}
            >
              Next →
            </button>
          </div>

          {/* All Steps Overview */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800">All Steps</h3>
            {(currentRecipe.instructions || []).map((instruction, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  index === currentStep
                    ? 'border-primary-500 bg-primary-50'
                    : completedSteps.has(index)
                    ? 'border-green-400 bg-green-50'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                }`}
                onClick={() => setCurrentStep(index)}
              >
                <div className="flex items-start space-x-3">
                  <span className="font-bold text-gray-600 text-sm">
                    {index + 1}.
                  </span>
                  <div className="text-gray-700 flex-1">
                    <MarkdownRenderer 
                      content={instruction.text} 
                      className="text-sm"
                    />
                  </div>
                  {completedSteps.has(index) && (
                    <span className="text-green-500">✓</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Raw AI Response Section */}
          {recipe.rawResponse && (
            <div className="mt-8">
              <button
                onClick={() => setShowRawResponse(!showRawResponse)}
                className="w-full text-left font-semibold text-gray-800 mb-2 hover:text-primary-500 transition-colors"
              >
                🤖 View Full AI Response {showRawResponse ? '▲' : '▼'}
              </button>
              {showRawResponse && (
                <div className="bg-gray-50 rounded-lg p-6 border">
                  <div className="text-sm text-gray-600 mb-3">
                    Complete response from Gemini AI with full formatting:
                  </div>
                  <MarkdownRenderer 
                    content={recipe.rawResponse} 
                    className="max-h-96 overflow-y-auto"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recipe Chat Modal */}
      <RecipeChat 
        recipe={currentRecipe}
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        onRecipeModified={handleRecipeModified}
      />
    </div>
  );
}
