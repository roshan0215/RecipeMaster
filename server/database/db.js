const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'recipes.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeTables();
  }
});

// Initialize database tables
function initializeTables() {
  const createRecipesTable = `
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      cuisine TEXT,
      ingredients TEXT, -- JSON string
      instructions TEXT, -- JSON string
      nutrition TEXT, -- JSON string
      cooking_time INTEGER,
      difficulty TEXT,
      source TEXT,
      image_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createFavoritesTable = `
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id)
    )
  `;

  db.run(createRecipesTable, (err) => {
    if (err) {
      console.error('Error creating recipes table:', err.message);
    } else {
      console.log('✅ Recipes table ready');
    }
  });

  db.run(createFavoritesTable, (err) => {
    if (err) {
      console.error('Error creating favorites table:', err.message);
    } else {
      console.log('✅ Favorites table ready');
    }
  });
}

// Database helper functions
const dbHelpers = {
  // Save a recipe
  saveRecipe: (recipe) => {
    return new Promise((resolve, reject) => {
      const stmt = `
        INSERT INTO recipes (title, cuisine, ingredients, instructions, nutrition, cooking_time, difficulty, source, image_path)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(stmt, [
        recipe.title,
        recipe.cuisine,
        JSON.stringify(recipe.ingredients),
        JSON.stringify(recipe.instructions),
        JSON.stringify(recipe.nutrition),
        recipe.cookingTime,
        recipe.difficulty,
        recipe.source,
        recipe.imagePath
      ], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...recipe });
        }
      });
    });
  },

  // Get all recipes
  getAllRecipes: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM recipes ORDER BY created_at DESC', [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const recipes = rows.map(row => ({
            id: row.id,
            title: row.title,
            cuisine: row.cuisine,
            ingredients: JSON.parse(row.ingredients || '[]'),
            instructions: JSON.parse(row.instructions || '[]'),
            nutrition: JSON.parse(row.nutrition || '{}'),
            cookingTime: row.cooking_time,
            difficulty: row.difficulty,
            source: row.source,
            imagePath: row.image_path,
            createdAt: row.created_at
          }));
          resolve(recipes);
        }
      });
    });
  },

  // Get recipe by ID
  getRecipeById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM recipes WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          const recipe = {
            id: row.id,
            title: row.title,
            cuisine: row.cuisine,
            ingredients: JSON.parse(row.ingredients || '[]'),
            instructions: JSON.parse(row.instructions || '[]'),
            nutrition: JSON.parse(row.nutrition || '{}'),
            cookingTime: row.cooking_time,
            difficulty: row.difficulty,
            source: row.source,
            imagePath: row.image_path,
            createdAt: row.created_at
          };
          resolve(recipe);
        } else {
          resolve(null);
        }
      });
    });
  },

  // Search recipes
  searchRecipes: (query) => {
    return new Promise((resolve, reject) => {
      const searchQuery = `%${query}%`;
      db.all(
        'SELECT * FROM recipes WHERE title LIKE ? OR cuisine LIKE ? ORDER BY created_at DESC',
        [searchQuery, searchQuery],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            const recipes = rows.map(row => ({
              id: row.id,
              title: row.title,
              cuisine: row.cuisine,
              ingredients: JSON.parse(row.ingredients || '[]'),
              instructions: JSON.parse(row.instructions || '[]'),
              nutrition: JSON.parse(row.nutrition || '{}'),
              cookingTime: row.cooking_time,
              difficulty: row.difficulty,
              source: row.source,
              imagePath: row.image_path,
              createdAt: row.created_at
            }));
            resolve(recipes);
          }
        }
      );
    });
  }
};

module.exports = { db, dbHelpers };
