'use client';

import { useState, useEffect } from 'react';
import { Search, Info, Zap } from 'lucide-react';

interface IngredientInfoProps {
  ingredient?: string;
  onClose?: () => void;
}

export default function IngredientInfo({ ingredient, onClose }: IngredientInfoProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [productInfo, setProductInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const searchIngredient = async (query: string) => {
    setIsLoading(true);
    try {
      // Search Open Food Facts API
      const response = await fetch(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&json=1&page_size=1`
      );
      const data = await response.json();
      
      if (data.products && data.products.length > 0) {
        const product = data.products[0];
        setProductInfo({
          name: product.product_name || query,
          brand: product.brands,
          nutrition: product.nutriments || {},
          ingredients: product.ingredients_text,
          image: product.image_url,
          labels: product.labels,
          categories: product.categories
        });
      } else {
        setProductInfo(null);
        alert('No nutritional information found for this ingredient.');
      }
    } catch (error) {
      console.error('Ingredient search error:', error);
      alert('Failed to search ingredient information.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchIngredient(searchQuery.trim());
    }
  };

  // Auto-search if ingredient prop is provided
  useEffect(() => {
    if (ingredient) {
      setSearchQuery(ingredient);
      searchIngredient(ingredient);
    }
  }, [ingredient]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Info className="w-6 h-6 text-green-500" />
          <h3 className="text-xl font-bold text-gray-800">Ingredient Information</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        )}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ingredient nutritional info..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!searchQuery.trim() || isLoading}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Product Information */}
      {productInfo && (
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            {productInfo.image && (
              <img 
                src={productInfo.image} 
                alt={productInfo.name}
                className="w-20 h-20 object-cover rounded"
              />
            )}
            <div>
              <h4 className="font-semibold text-lg">{productInfo.name}</h4>
              {productInfo.brand && (
                <p className="text-gray-600">Brand: {productInfo.brand}</p>
              )}
              {productInfo.categories && (
                <p className="text-sm text-gray-500">Categories: {productInfo.categories}</p>
              )}
            </div>
          </div>

          {/* Nutrition Facts */}
          {productInfo.nutrition && Object.keys(productInfo.nutrition).length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-semibold mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                Nutrition Facts (per 100g)
              </h5>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {productInfo.nutrition.energy && (
                  <div className="flex justify-between">
                    <span>Energy:</span>
                    <span>{Math.round(productInfo.nutrition.energy)} kJ</span>
                  </div>
                )}
                {productInfo.nutrition['energy-kcal'] && (
                  <div className="flex justify-between">
                    <span>Calories:</span>
                    <span>{Math.round(productInfo.nutrition['energy-kcal'])} kcal</span>
                  </div>
                )}
                {productInfo.nutrition.proteins && (
                  <div className="flex justify-between">
                    <span>Protein:</span>
                    <span>{productInfo.nutrition.proteins}g</span>
                  </div>
                )}
                {productInfo.nutrition.carbohydrates && (
                  <div className="flex justify-between">
                    <span>Carbs:</span>
                    <span>{productInfo.nutrition.carbohydrates}g</span>
                  </div>
                )}
                {productInfo.nutrition.fat && (
                  <div className="flex justify-between">
                    <span>Fat:</span>
                    <span>{productInfo.nutrition.fat}g</span>
                  </div>
                )}
                {productInfo.nutrition.fiber && (
                  <div className="flex justify-between">
                    <span>Fiber:</span>
                    <span>{productInfo.nutrition.fiber}g</span>
                  </div>
                )}
                {productInfo.nutrition.sodium && (
                  <div className="flex justify-between">
                    <span>Sodium:</span>
                    <span>{(productInfo.nutrition.sodium * 1000).toFixed(0)}mg</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Labels/Certifications */}
          {productInfo.labels && (
            <div>
              <h5 className="font-semibold mb-2">Labels & Certifications:</h5>
              <p className="text-sm text-gray-600">{productInfo.labels}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500 text-center">
        Powered by Open Food Facts - The free food database
      </div>
    </div>
  );
}
