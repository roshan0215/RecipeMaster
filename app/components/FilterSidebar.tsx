'use client';

export default function FilterSidebar({ filters, onFiltersChange }) {
  const updateFilter = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Filters</h3>
      
      {/* Cooking Time Filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cooking Time
        </label>
        <select
          value={filters.cookingTime}
          onChange={(e) => updateFilter('cookingTime', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">Any time</option>
          <option value="15">15 minutes or less</option>
          <option value="30">30 minutes or less</option>
          <option value="60">1 hour or less</option>
          <option value="120">2 hours or less</option>
        </select>
      </div>

      {/* Difficulty Filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Difficulty
        </label>
        <div className="space-y-2">
          {['easy', 'medium', 'hard'].map((difficulty) => (
            <label key={difficulty} className="flex items-center">
              <input
                type="radio"
                name="difficulty"
                value={difficulty}
                checked={filters.difficulty === difficulty}
                onChange={(e) => updateFilter('difficulty', e.target.value)}
                className="mr-2 text-primary-500 focus:ring-primary-500"
              />
              <span className="capitalize">{difficulty}</span>
            </label>
          ))}
          <label className="flex items-center">
            <input
              type="radio"
              name="difficulty"
              value=""
              checked={filters.difficulty === ''}
              onChange={(e) => updateFilter('difficulty', e.target.value)}
              className="mr-2 text-primary-500 focus:ring-primary-500"
            />
            <span>Any difficulty</span>
          </label>
        </div>
      </div>

      {/* Cuisine Filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cuisine
        </label>
        <select
          value={filters.cuisine}
          onChange={(e) => updateFilter('cuisine', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">Any cuisine</option>
          <option value="Italian">Italian</option>
          <option value="Chinese">Chinese</option>
          <option value="Indian">Indian</option>
          <option value="Mexican">Mexican</option>
          <option value="Japanese">Japanese</option>
          <option value="Thai">Thai</option>
          <option value="French">French</option>
          <option value="Mediterranean">Mediterranean</option>
          <option value="American">American</option>
          <option value="Korean">Korean</option>
        </select>
      </div>

      {/* Dietary Preferences */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Dietary Preferences
        </label>
        <div className="space-y-2">
          {[
            'vegetarian',
            'vegan',
            'gluten-free',
            'dairy-free',
            'low-carb',
            'high-protein',
            'keto',
            'paleo'
          ].map((diet) => (
            <label key={diet} className="flex items-center">
              <input
                type="checkbox"
                checked={filters.dietary === diet}
                onChange={(e) => updateFilter('dietary', e.target.checked ? diet : '')}
                className="mr-2 text-primary-500 focus:ring-primary-500"
              />
              <span className="capitalize">{diet.replace('-', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Clear Filters */}
      <button
        onClick={() => onFiltersChange({
          cookingTime: '',
          difficulty: '',
          cuisine: '',
          dietary: ''
        })}
        className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
      >
        Clear All Filters
      </button>

      {/* Quick Filters */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Filters</h4>
        <div className="space-y-2">
          <button
            onClick={() => onFiltersChange({
              ...filters,
              cookingTime: '15',
              difficulty: 'easy'
            })}
            className="w-full text-left px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm"
          >
            🚀 Quick & Easy
          </button>
          <button
            onClick={() => onFiltersChange({
              ...filters,
              dietary: 'vegetarian'
            })}
            className="w-full text-left px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm"
          >
            🥬 Vegetarian
          </button>
          <button
            onClick={() => onFiltersChange({
              ...filters,
              dietary: 'high-protein'
            })}
            className="w-full text-left px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
          >
            💪 High Protein
          </button>
          <button
            onClick={() => onFiltersChange({
              ...filters,
              cookingTime: '30',
              difficulty: 'medium'
            })}
            className="w-full text-left px-3 py-2 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors text-sm"
          >
            👨‍🍳 Intermediate
          </button>
        </div>
      </div>
    </div>
  );
}
