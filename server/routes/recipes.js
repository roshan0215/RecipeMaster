const express = require('express');
const { dbHelpers } = require('../database/db');
const router = express.Router();

// Get all recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await dbHelpers.getAllRecipes();
    res.json({ success: true, recipes });
  } catch (error) {
    console.error('Get recipes error:', error);
    res.status(500).json({ error: 'Failed to fetch recipes', message: error.message });
  }
});

// Get recipe by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const recipe = await dbHelpers.getRecipeById(id);
    
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    
    res.json({ success: true, recipe });
  } catch (error) {
    console.error('Get recipe error:', error);
    res.status(500).json({ error: 'Failed to fetch recipe', message: error.message });
  }
});

// Save a recipe
router.post('/', async (req, res) => {
  try {
    const recipe = req.body;
    
    // Validate required fields
    if (!recipe.title) {
      return res.status(400).json({ error: 'Recipe title is required' });
    }
    
    const savedRecipe = await dbHelpers.saveRecipe(recipe);
    res.status(201).json({ success: true, recipe: savedRecipe });
  } catch (error) {
    console.error('Save recipe error:', error);
    res.status(500).json({ error: 'Failed to save recipe', message: error.message });
  }
});

// Search recipes
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const recipes = await dbHelpers.searchRecipes(query);
    res.json({ success: true, recipes, query });
  } catch (error) {
    console.error('Search recipes error:', error);
    res.status(500).json({ error: 'Failed to search recipes', message: error.message });
  }
});

// Get recent recipes
router.get('/recent/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const recipes = await dbHelpers.getAllRecipes();
    const recentRecipes = recipes.slice(0, limit);
    res.json({ success: true, recipes: recentRecipes });
  } catch (error) {
    console.error('Get recent recipes error:', error);
    res.status(500).json({ error: 'Failed to fetch recent recipes', message: error.message });
  }
});

module.exports = router;
