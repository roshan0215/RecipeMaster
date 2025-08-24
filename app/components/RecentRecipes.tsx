'use client';

export default function RecentRecipes({ recipes, onViewRecipe, onViewAllRecipes }) {
  if (!recipes || recipes.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Recipes</h3>
        <p className="text-gray-600 text-center py-8">
          No recent recipes yet. Generate your first recipe above!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Recipes</h3>
      <div className="space-y-4">
        {recipes.map((recipe, index) => (
          <div
            key={index}
            className="recipe-card border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-primary-300 transition-all"
            onClick={() => onViewRecipe(recipe)}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 mb-1">
                  {recipe.title}
                </h4>
                <div className="flex flex-wrap gap-2 text-sm text-gray-600 mb-2">
                  <span>🍳 {recipe.cuisine}</span>
                  <span>⏱️ {recipe.cookingTime} min</span>
                  <span>📊 {recipe.difficulty}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {recipe.ingredients.slice(0, 3).map((ingredient, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                    >
                      {ingredient.name}
                    </span>
                  ))}
                  {recipe.ingredients.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      +{recipe.ingredients.length - 3}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0 ml-4">
                <span className="text-primary-500 hover:text-primary-600">
                  →
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {recipes.length === 5 && (
        <div className="text-center mt-4">
          <button 
            className="text-primary-500 hover:text-primary-600 text-sm"
            onClick={onViewAllRecipes}
          >
            View all recipes →
          </button>
        </div>
      )}
    </div>
  );
}
