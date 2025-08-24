const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const router = express.Router();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Configure multer for image uploads
const upload = multer({
  dest: path.join(__dirname, '../uploads/'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Helper function to convert image to base64
const imageToBase64 = (imagePath) => {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer.toString('base64');
  } catch (error) {
    throw new Error('Failed to convert image to base64');
  }
};

// Helper function to call Gemini API
const callGeminiAPI = async (prompt, image = null) => {
  try {
    const parts = [{ text: prompt }];
    
    if (image) {
      parts.push({
        inline_data: {
          mime_type: "image/jpeg",
          data: image
        }
      });
    }

    const payload = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192, // Increased from 2048 to allow much longer responses
      }
    };

    const response = await axios.post(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, payload, {
      headers: {
        'Content-Type': 'application/json',
      }
    });

    return response.data.candidates[0]?.content?.parts[0]?.text || 'No response generated';
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    throw error;
  }
};

// Parse recipe text into structured format
const parseRecipeText = (text) => {
  try {
    // Clean up the text first
    const cleanText = text
      .replace(/\*\*/g, '') // Remove markdown bold
      .replace(/\*/g, '') // Remove markdown italic
      .replace(/#{1,6}\s*/g, '') // Remove markdown headers
      .trim();
    
    const lines = cleanText.split('\n').filter(line => line.trim());
    
    let title = '';
    let ingredients = [];
    let instructions = [];
    let cookingTime = 30;
    let difficulty = 'medium';
    let nutrition = {};
    
    let currentSection = '';
    
    for (let line of lines) {
      const lowerLine = line.toLowerCase().trim();
      
      // Enhanced title extraction to match all possible formats from our prompts
      if (lowerLine.includes('recipe name:') || lowerLine.includes('name:') || lowerLine.includes('recipe:') || lowerLine.includes('dish:')) {
        title = line.replace(/recipe name:|name:|recipe:|dish:/i, '').trim();
        // Remove any remaining formatting or extra text
        title = title.replace(/^\s*[-•*]\s*/, '').replace(/\[.*?\]/g, '').trim();
      } else if (!title && lines.indexOf(line) === 0 && line.trim().length > 0 && !lowerLine.includes(':')) {
        // If no title found yet and first line doesn't contain a colon, use it as title
        title = line.trim().replace(/^\s*[-•*]\s*/, '').replace(/\[.*?\]/g, '').trim();
      } else if (lowerLine.includes('ingredients:') || lowerLine.includes('additional ingredients:')) {
        currentSection = 'ingredients';
      } else if (lowerLine.includes('instructions:') || lowerLine.includes('steps:') || lowerLine.includes('method:')) {
        currentSection = 'instructions';
      } else if (lowerLine.includes('nutritional info') || lowerLine.includes('nutrition')) {
        currentSection = 'nutrition';
      } else if (lowerLine.includes('time:') || lowerLine.includes('cooking time:')) {
        const timeMatch = line.match(/(\d+)/);
        if (timeMatch) cookingTime = parseInt(timeMatch[1]);
      } else if (lowerLine.includes('difficulty:')) {
        if (lowerLine.includes('easy')) difficulty = 'easy';
        else if (lowerLine.includes('hard') || lowerLine.includes('difficult')) difficulty = 'hard';
      } else if (currentSection === 'ingredients' && line.trim().startsWith('-')) {
        const ingredientText = line.replace(/^[-•*]\s*/, '').trim();
        if (ingredientText) {
          ingredients.push({
            name: ingredientText,
            quantity: '',
            substitutions: []
          });
        }
      } else if (currentSection === 'instructions' && line.trim().match(/^\d+\./)) {
        // ONLY accept numbered steps like "1. " - ignore everything else
        let cleanStepText = line
          .replace(/^\s*\d+\.\s*/, '') // Remove numbered steps like "1. "
          .trim();
        
        if (cleanStepText && !cleanStepText.toLowerCase().includes('nutritional') && 
            !cleanStepText.toLowerCase().includes('calories') &&
            !cleanStepText.toLowerCase().includes('protein') &&
            !cleanStepText.toLowerCase().includes('carbs') &&
            !cleanStepText.toLowerCase().includes('fat:') &&
            cleanStepText.length > 5) { // Only add if there's actual cooking content
          instructions.push({
            step: instructions.length + 1,
            text: cleanStepText,
            timers: []
          });
        }
      } else if (currentSection === 'nutrition') {
        // Handle individual lines like "CALORIES: 550"
        if (lowerLine.includes('calories:')) {
          nutrition.calories = parseInt(line.replace(/calories:/i, '').trim()) || 0;
        } else if (lowerLine.includes('protein:')) {
          nutrition.protein = parseInt(line.replace(/protein:/i, '').replace('g', '').trim()) || 0;
        } else if (lowerLine.includes('carbs:')) {
          nutrition.carbs = parseInt(line.replace(/carbs:/i, '').replace('g', '').trim()) || 0;
        } else if (lowerLine.includes('fat:')) {
          nutrition.fat = parseInt(line.replace(/fat:/i, '').replace('g', '').trim()) || 0;
        } else if (lowerLine.includes('fiber:')) {
          nutrition.fiber = parseInt(line.replace(/fiber:/i, '').replace('g', '').trim()) || 0;
        } else if (lowerLine.includes('sodium:')) {
          nutrition.sodium = parseInt(line.replace(/sodium:/i, '').replace('mg', '').trim()) || 0;
        }
        
        // Handle single-line format like "CALORIES: 550-600 PROTEIN: 40g CARBS: 25g FAT: 35g FIBER: 3g SODIUM: 600mg"
        if (lowerLine.includes('calories:') && lowerLine.includes('protein:')) {
          // Parse the entire nutrition line
          const caloriesMatch = line.match(/calories:\s*(\d+)(?:-\d+)?/i);
          const proteinMatch = line.match(/protein:\s*(\d+)g?/i);
          const carbsMatch = line.match(/carbs:\s*(\d+)g?/i);
          const fatMatch = line.match(/fat:\s*(\d+)g?/i);
          const fiberMatch = line.match(/fiber:\s*(\d+)g?/i);
          const sodiumMatch = line.match(/sodium:\s*(\d+)mg?/i);
          
          if (caloriesMatch) nutrition.calories = parseInt(caloriesMatch[1]) || 0;
          if (proteinMatch) nutrition.protein = parseInt(proteinMatch[1]) || 0;
          if (carbsMatch) nutrition.carbs = parseInt(carbsMatch[1]) || 0;
          if (fatMatch) nutrition.fat = parseInt(fatMatch[1]) || 0;
          if (fiberMatch) nutrition.fiber = parseInt(fiberMatch[1]) || 0;
          if (sodiumMatch) nutrition.sodium = parseInt(sodiumMatch[1]) || 0;
        }
      }
    }
    
    // If no structured data found, try to extract title from content
    if (!title || title === '' || title.toLowerCase() === 'recipe') {
      // Look for the first meaningful line that could be a dish name
      const potentialTitles = lines.filter(line => {
        const l = line.toLowerCase().trim();
        return l.length > 3 && 
               l.length < 80 && 
               !l.includes('ingredients') && 
               !l.includes('instructions') && 
               !l.includes('step') && 
               !l.includes('minutes') &&
               !l.includes('difficulty') &&
               !l.includes('cuisine') &&
               !l.startsWith('-') &&
               !l.match(/^\d+\./) &&
               line.trim() !== '';
      });
      
      if (potentialTitles.length > 0) {
        title = potentialTitles[0].trim().replace(/^\s*[-•*]\s*/, '').replace(/\[.*?\]/g, '').trim();
      } else {
        title = 'Delicious Recipe';
      }
    }
    
    if (ingredients.length === 0) {
      ingredients = [{ name: 'Various ingredients as mentioned in description', quantity: '', substitutions: [] }];
    }
    
    if (instructions.length === 0) {
      instructions = [{ step: 1, text: text.slice(0, 200) + '...', timers: [] }];
    }

    return {
      title,
      ingredients,
      instructions,
      cookingTime,
      difficulty,
      nutrition: Object.keys(nutrition).length > 0 ? nutrition : { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 },
      cuisine: 'International'
    };
  } catch (error) {
    console.error('Recipe parsing error:', error);
    return {
      title: 'Recipe',
      ingredients: [{ name: 'See description', quantity: '', substitutions: [] }],
      instructions: [{ step: 1, text: text, timers: [] }],
      cookingTime: 30,
      difficulty: 'medium',
      nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 },
      cuisine: 'International'
    };
  }
};

// Photo-to-recipe recognition endpoint
router.post('/identify-food', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imagePath = req.file.path;
    const base64Image = imageToBase64(imagePath);
    
    const prompt = `You are a professional chef and recipe expert. Analyze this food image and provide a detailed, authentic recipe. Follow this EXACT format:

RECIPE NAME: [Full dish name]

CUISINE: [Type of cuisine - Italian, Chinese, etc.]

COOKING TIME: [Total time in minutes]

DIFFICULTY: [easy/medium/hard]

INGREDIENTS:
- [Exact quantity] [ingredient name] ([any notes about preparation])
- [Exact quantity] [ingredient name] ([any notes about preparation])
[Continue for ALL ingredients - be comprehensive]

INSTRUCTIONS:
1. [First step - be specific and detailed]
2. [Second step - include techniques and timing]
3. [Third step - continue with clear instructions]
[Continue numbering steps sequentially - do NOT use dashes or bullets]

COOKING TIPS:
- [Professional tips for best results]
- [Common mistakes to avoid]
- [Variations or substitutions]

NUTRITIONAL INFO:
CALORIES: [number per serving]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

Be extremely detailed and specific. Include exact measurements, cooking temperatures, timing, and professional techniques. Make this restaurant-quality detailed.`;

    const response = await callGeminiAPI(prompt, base64Image);
    const parsedRecipe = parseRecipeText(response);
    
    // Clean up uploaded file
    fs.unlinkSync(imagePath);
    
    res.json({
      success: true,
      recipe: {
        ...parsedRecipe,
        source: 'photo_recognition',
        rawResponse: response
      }
    });
  } catch (error) {
    console.error('Photo identification error:', error);
    
    // Clean up file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      error: 'Failed to identify food',
      message: error.message
    });
  }
});

// Ingredient-based recipe suggestions
router.post('/suggest-recipes', async (req, res) => {
  try {
    const { ingredients, filters = {} } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Please provide a list of ingredients' });
    }

    let prompt = `You are a professional chef. I have these ingredients: ${ingredients.join(', ')}

Create 3-5 detailed recipes using these ingredients. For each recipe, follow this EXACT format:

=== RECIPE 1 ===
RECIPE NAME: [Full recipe name]
CUISINE: [Type]
TIME: [Total minutes] 
DIFFICULTY: [easy/medium/hard]
MATCHED INGREDIENTS: [List which of my ingredients you used]
MISSING INGREDIENTS: [List what I need to buy]

COMPLETE INGREDIENT LIST:
- [Exact quantity] [ingredient name] ([preparation notes])
[List ALL ingredients with precise measurements]

DETAILED INSTRUCTIONS:
1. [First step with specific techniques, temperatures, timing]
2. [Second step with comprehensive details and pro tips]
3. [Continue with numbered steps - NO dashes or bullets]
[Use ONLY numbered steps 1, 2, 3, etc. - be extremely detailed]

COOKING NOTES:
- [Professional tips and techniques]
- [What to look for/avoid]

NUTRITIONAL INFO:
CALORIES: [number per serving]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

=== RECIPE 2 ===
[Repeat format for each recipe]

Prioritize recipes using the most of my available ingredients. Be extremely detailed with measurements, techniques, and timing. Include professional cooking tips and visual cues for each step.`;

    // Add filters to prompt
    if (filters.cookingTime) {
      prompt += ` Only suggest recipes that take ${filters.cookingTime} minutes or less.`;
    }
    
    if (filters.difficulty) {
      prompt += ` Focus on ${filters.difficulty} difficulty recipes.`;
    }
    
    if (filters.cuisine) {
      prompt += ` Focus on ${filters.cuisine} cuisine.`;
    }
    
    if (filters.dietary) {
      prompt += ` Make sure recipes are ${filters.dietary}.`;
    }

    const response = await callGeminiAPI(prompt);
    
    // Parse multiple recipes from response
    const recipes = [];
    // Split by recipe separators - handle both numbered and === formats
    const sections = response.split(/=== RECIPE \d+ ===|Recipe \d+:|RECIPE \d+:/gi).filter(s => s.trim());
    
    sections.forEach((section, index) => {
      if (section.trim()) {
        const parsedRecipe = parseRecipeText(section);
        parsedRecipe.source = 'ingredient_search';
        parsedRecipe.matchedIngredients = ingredients.filter(ing => 
          section.toLowerCase().includes(ing.toLowerCase())
        );
        recipes.push(parsedRecipe);
      }
    });

    res.json({
      success: true,
      recipes: recipes.length > 0 ? recipes : [parseRecipeText(response)],
      rawResponse: response
    });
  } catch (error) {
    console.error('Recipe suggestion error:', error);
    res.status(500).json({
      error: 'Failed to suggest recipes',
      message: error.message
    });
  }
});

// Cultural exploration endpoint
router.post('/explore-cuisine', async (req, res) => {
  try {
    const { cuisine, difficulty = 'any' } = req.body;
    
    if (!cuisine) {
      return res.status(400).json({ error: 'Please specify a cuisine to explore' });
    }

    const prompt = `You are a cultural cuisine expert and professional chef specializing in ${cuisine} cooking. Create an authentic ${cuisine} recipe perfect for home cooking.

RECIPE NAME: [Authentic dish name with pronunciation if needed]

CULTURAL BACKGROUND:
[2-3 sentences about the dish's history and cultural significance]

CUISINE: ${cuisine}

COOKING TIME: [Total minutes including prep]

DIFFICULTY: ${difficulty !== 'any' ? difficulty : '[easy/medium/hard]'}

AUTHENTIC INGREDIENTS:
- [Exact quantity] [ingredient name] ([where to find if specialty ingredient])
- [Continue with ALL ingredients - include authentic substitutions if needed]

TRADITIONAL COOKING METHOD:
1. [First step with traditional techniques and cultural cooking methods]
2. [Second step with specific temperatures, timing, and authentic techniques]  
3. [Third step explaining WHY certain steps are done this way in the culture]
[Continue with numbered steps 4, 5, 6, etc. - NO bullets or dashes]

CULTURAL COOKING TIPS:
- [Traditional techniques passed down through generations]
- [What makes this dish authentically ${cuisine}]
- [Common mistakes non-native cooks make]
- [Regional variations if applicable]

SERVING SUGGESTIONS:
- [How it's traditionally served]
- [Traditional accompaniments]
- [Cultural dining etiquette if relevant]

CHEF'S NOTES:
- [Professional tips for authentic flavors]
- [Ingredient substitutions while maintaining authenticity]
- [Storage and reheating advice]

NUTRITIONAL INFO:
CALORIES: [number per serving]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

Focus on authentic flavors, traditional techniques, and cultural context while being practical for home cooks. Be extremely detailed about techniques that create authentic flavors.`;

    const response = await callGeminiAPI(prompt);
    const parsedRecipe = parseRecipeText(response);
    parsedRecipe.source = 'cultural_exploration';
    parsedRecipe.cuisine = cuisine;

    res.json({
      success: true,
      recipe: parsedRecipe,
      rawResponse: response
    });
  } catch (error) {
    console.error('Cultural exploration error:', error);
    res.status(500).json({
      error: 'Failed to explore cuisine',
      message: error.message
    });
  }
});

// Leftover optimization endpoint
router.post('/optimize-leftovers', async (req, res) => {
  try {
    const { leftovers } = req.body;
    
    if (!leftovers || !Array.isArray(leftovers) || leftovers.length === 0) {
      return res.status(400).json({ error: 'Please provide a list of leftover items' });
    }

    const prompt = `You are a creative chef specializing in transforming leftovers into gourmet meals. I have these leftover items: ${leftovers.join(', ')}.

Create 3 innovative recipes that transform these leftovers into completely new, delicious dishes. For each recipe, follow this EXACT format:

=== RECIPE 1 ===
RECIPE NAME: [Creative name for the transformed dish]
CUISINE: [Style/type of cuisine]
TIME: [Total cooking time in minutes]
DIFFICULTY: [easy/medium/hard]

LEFTOVER USAGE: [How each leftover is specifically used and transformed]

ADDITIONAL INGREDIENTS:
- [Exact quantity] [ingredient name] ([purpose])
- [Continue with all needed ingredients]

INSTRUCTIONS:
1. [First step showing how to prepare and transform the leftover items]
2. [Second step with creative cooking techniques and flavor enhancement]  
3. [Third step with professional tips for disguising/elevating leftover taste]
4. [Continue with numbered steps - use ONLY numbers 1, 2, 3, etc.]

CHEF'S TRANSFORMATION SECRETS:
[2-3 professional tips for making leftovers taste restaurant-fresh]

NUTRITIONAL INFO:
CALORIES: [number per serving]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

=== RECIPE 2 ===
[Repeat exact format]

=== RECIPE 3 ===
[Repeat exact format]

Focus on completely reinventing these leftovers into restaurant-quality dishes. Use professional cooking techniques to transform flavors and textures. Be extremely creative with flavor combinations.`;

    const response = await callGeminiAPI(prompt);
    
    // Parse multiple recipes from response
    const recipes = [];
    // Split by recipe separators that match our prompt format
    const sections = response.split(/=== RECIPE \d+ ===|=== LEFTOVER TRANSFORMATION \d+ ===/gi).filter(s => s.trim());
    
    sections.forEach((section) => {
      if (section.trim()) {
        const parsedRecipe = parseRecipeText(section);
        parsedRecipe.source = 'leftover_optimization';
        parsedRecipe.usedLeftovers = leftovers;
        recipes.push(parsedRecipe);
      }
    });

    res.json({
      success: true,
      recipes: recipes.length > 0 ? recipes : [parseRecipeText(response)],
      rawResponse: response
    });
  } catch (error) {
    console.error('Leftover optimization error:', error);
    res.status(500).json({
      error: 'Failed to optimize leftovers',
      message: error.message
    });
  }
});

// Smart substitutions endpoint
router.post('/substitutions', async (req, res) => {
  try {
    const { ingredient, recipeType = 'general cooking' } = req.body;
    
    if (!ingredient) {
      return res.status(400).json({ error: 'Please specify an ingredient' });
    }

    const prompt = `Quick substitutes for "${ingredient}" in ${recipeType}:

1. BEST: [name] - Use [ratio] - [1 line impact]
2. GOOD: [name] - Use [ratio] - [1 line impact]  
3. EMERGENCY: [name] - Use [ratio] - [1 line impact]

Keep each substitute to ONE line only.`;

    const response = await callGeminiAPI(prompt);

    res.json({
      success: true,
      ingredient,
      substitutions: response,
      rawResponse: response
    });
  } catch (error) {
    console.error('Substitution error:', error);
    res.status(500).json({
      error: 'Failed to get substitutions',
      message: error.message
    });
  }
});

// Parse structured modification response
const parseModificationResponse = (text) => {
  const lines = text.split('\n').filter(line => line.trim());
  const modification = {
    title: null,
    summary: '',
    ingredientsToRemove: [],
    ingredientsToAdd: [],
    ingredientsToModify: [],
    instructionsModified: {},
    cookingTime: null,
    difficulty: null,
    cuisine: null,
    nutrition: {}
  };

  let currentSection = '';

  for (const line of lines) {
    const lowerLine = line.toLowerCase().trim();
    
    if (lowerLine.includes('modified_recipe_title:')) {
      modification.title = line.replace(/modified_recipe_title:/i, '').trim();
    } else if (lowerLine.includes('modification_summary:')) {
      modification.summary = line.replace(/modification_summary:/i, '').trim();
    } else if (lowerLine.includes('ingredients_to_remove:')) {
      currentSection = 'remove';
    } else if (lowerLine.includes('ingredients_to_add:')) {
      currentSection = 'add';
    } else if (lowerLine.includes('ingredients_to_modify:')) {
      currentSection = 'modify';
    } else if (lowerLine.includes('instructions_modified:')) {
      currentSection = 'instructions';
    } else if (lowerLine.includes('nutrition_info:')) {
      currentSection = 'nutrition';
    } else if (lowerLine.includes('cooking_time:')) {
      const time = line.replace(/cooking_time:/i, '').trim();
      if (time !== 'UNCHANGED') {
        modification.cookingTime = parseInt(time) || null;
      }
    } else if (lowerLine.includes('difficulty:')) {
      const diff = line.replace(/difficulty:/i, '').trim();
      if (diff !== 'UNCHANGED') {
        modification.difficulty = diff;
      }
    } else if (lowerLine.includes('cuisine:')) {
      const cuisine = line.replace(/cuisine:/i, '').trim();
      if (cuisine !== 'UNCHANGED') {
        modification.cuisine = cuisine;
      }
    } else if (currentSection === 'remove' && line.trim().startsWith('-')) {
      modification.ingredientsToRemove.push(line.replace(/^[-•*]\s*/, '').trim());
    } else if (currentSection === 'add' && line.trim().startsWith('-')) {
      modification.ingredientsToAdd.push(line.replace(/^[-•*]\s*/, '').trim());
    } else if (currentSection === 'modify' && line.trim().startsWith('-')) {
      modification.ingredientsToModify.push(line.replace(/^[-•*]\s*/, '').trim());
    } else if (currentSection === 'instructions' && line.includes(':')) {
      const [stepKey, stepText] = line.split(':', 2);
      modification.instructionsModified[stepKey.trim()] = stepText.trim();
    } else if (currentSection === 'nutrition') {
      if (lowerLine.includes('calories:')) {
        modification.nutrition.calories = parseInt(line.replace(/calories:/i, '').trim()) || 0;
      } else if (lowerLine.includes('protein:')) {
        modification.nutrition.protein = parseInt(line.replace(/protein:/i, '').replace('g', '').trim()) || 0;
      } else if (lowerLine.includes('carbs:')) {
        modification.nutrition.carbs = parseInt(line.replace(/carbs:/i, '').replace('g', '').trim()) || 0;
      } else if (lowerLine.includes('fat:')) {
        modification.nutrition.fat = parseInt(line.replace(/fat:/i, '').replace('g', '').trim()) || 0;
      } else if (lowerLine.includes('fiber:')) {
        modification.nutrition.fiber = parseInt(line.replace(/fiber:/i, '').replace('g', '').trim()) || 0;
      } else if (lowerLine.includes('sodium:')) {
        modification.nutrition.sodium = parseInt(line.replace(/sodium:/i, '').replace('mg', '').trim()) || 0;
      }
    }
  }

  return modification;
};

// AI Recipe Chat/Modification endpoint
router.post('/chat-recipe', async (req, res) => {
  try {
    const { recipe, modification, userMessage } = req.body;
    
    if (!recipe || !userMessage) {
      return res.status(400).json({ error: 'Please provide both recipe and modification request' });
    }

    const prompt = `You are a professional chef helping modify recipes. The user has this recipe:

CURRENT RECIPE: "${recipe.title}"
CUISINE: ${recipe.cuisine || 'Not specified'}
INGREDIENTS: ${recipe.ingredients.map(ing => `- ${ing.name}`).join('\n')}
INSTRUCTIONS: ${recipe.instructions.map((step, i) => `${i + 1}. ${step.text}`).join('\n')}

USER REQUEST: "${userMessage}"

Provide a structured modification that can be directly applied. Use this EXACT format:

MODIFIED_RECIPE_TITLE: [New title if changed, or original title]

MODIFICATION_SUMMARY: [Brief explanation of changes]

INGREDIENTS_TO_REMOVE:
- [ingredient name]
- [ingredient name]

INGREDIENTS_TO_ADD:
- [quantity] [ingredient name]
- [quantity] [ingredient name]

INGREDIENTS_TO_MODIFY:
- [original ingredient] → [new quantity] [modified ingredient]

INSTRUCTIONS_MODIFIED:
STEP_2: [New instruction for step 2 if modified]
STEP_5: [New instruction for step 5 if modified]
NEW_STEP_7: [Completely new step to add]

COOKING_TIME: [new time in minutes, or UNCHANGED]
DIFFICULTY: [easy/medium/hard, or UNCHANGED]
CUISINE: [new cuisine type, or UNCHANGED]

NUTRITIONAL INFO:
CALORIES: [number]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

Be precise and specific. Only include sections that actually change.`;

    const response = await callGeminiAPI(prompt);
    
    // Parse the structured response into actionable data
    const modificationData = parseModificationResponse(response);

    res.json({
      success: true,
      originalRecipe: recipe,
      modification: userMessage,
      modificationData,
      aiResponse: response,
      rawResponse: response
    });
  } catch (error) {
    console.error('Recipe chat error:', error);
    res.status(500).json({
      error: 'Failed to process recipe modification',
      message: error.message
    });
  }
});

// Direct recipe search endpoint
router.post('/search-recipe', async (req, res) => {
  try {
    const { dishName } = req.body;
    
    if (!dishName || typeof dishName !== 'string' || dishName.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide a dish name to search for' });
    }

    const cleanDishName = dishName.trim();

    const prompt = `You are a professional chef and cookbook author. Create a complete, authentic recipe for "${cleanDishName}". 

Follow this EXACT format:

RECIPE NAME: [Full authentic name of the dish]

CUISINE: [Type of cuisine - Italian, Chinese, Indian, etc.]

COOKING TIME: [Total time in minutes]

DIFFICULTY: [easy/medium/hard]

INGREDIENTS:
- [Exact quantity] [ingredient name] ([preparation notes if needed])
- [Exact quantity] [ingredient name] ([preparation notes if needed])
[List ALL ingredients needed with precise measurements]

INSTRUCTIONS:
1. [First step with specific techniques, temperatures, and timing]
2. [Second step with detailed cooking instructions and tips]
3. [Third step with professional techniques and visual cues]
[Continue with numbered steps 4, 5, 6, etc. - be extremely detailed]

COOKING TIPS:
- [Professional tips for perfect results]
- [Common mistakes to avoid]
- [Variations or substitutions]

NUTRITIONAL INFO:
CALORIES: [number per serving]
PROTEIN: [number]g
CARBS: [number]g
FAT: [number]g
FIBER: [number]g
SODIUM: [number]mg

IMPORTANT: Each nutrition value MUST be on its own separate line exactly as shown above.

CULTURAL NOTES:
[Brief background about the dish's origin and significance]

Be extremely detailed with measurements, techniques, temperatures, and timing. Include professional cooking tips and authentic preparation methods. Make this restaurant-quality detailed.`;

    const response = await callGeminiAPI(prompt);
    const parsedRecipe = parseRecipeText(response);
    parsedRecipe.source = 'direct_search';
    parsedRecipe.searchQuery = cleanDishName;

    res.json({
      success: true,
      recipe: {
        ...parsedRecipe,
        rawResponse: response
      }
    });
  } catch (error) {
    console.error('Recipe search error:', error);
    res.status(500).json({
      error: 'Failed to search for recipe',
      message: error.message
    });
  }
});

// Convert MealDB recipe using Gemini AI
router.post('/convert-mealdb', async (req, res) => {
  try {
    const { mealData } = req.body;

    if (!mealData) {
      return res.status(400).json({
        error: 'MealDB recipe data is required'
      });
    }

    const prompt = `Please convert this MealDB recipe into a standardized text format that matches our app's structure.

MealDB Recipe JSON:
${JSON.stringify(mealData, null, 2)}

Please format it EXACTLY like this example (use this exact format and structure):

RECIPE NAME: ${mealData.strMeal || 'Recipe Name'}

Cooking Time: [extract from instructions or estimate - just the number like 30]
Difficulty: [Easy/Medium/Hard based on complexity]

Ingredients:
- [ingredient 1 with amount and unit]
- [ingredient 2 with amount and unit]
- [continue for all ingredients]

Instructions:
1. [First clear cooking step]
2. [Second clear cooking step]
3. [Continue with numbered steps]

NUTRITIONAL INFO:
Calories: [estimate per serving]
Protein: [estimate in grams]
Carbs: [estimate in grams]
Fat: [estimate in grams]
Fiber: [estimate in grams]
Sodium: [estimate in milligrams]

CRITICAL FORMATTING RULES:
1. Extract ingredients from strIngredient1-20 and strMeasure1-20 fields
2. Format ingredients EXACTLY as "- [Ingredient Name] [Amount][Unit]" (e.g., "- Chicken Breast 500g", "- Sugar 2 tbs")
3. Do NOT put numbers or units in the ingredient name itself
4. Split the long strInstructions text into logical numbered steps
5. Use realistic nutrition estimates for the dish type
6. Set difficulty based on cooking complexity (Desserts=Easy, Meat dishes=Medium, Complex techniques=Hard)
7. Extract cooking time from instructions or estimate based on dish type
8. Number instructions starting from 1.
9. Make each instruction step actionable and clear
10. NEVER mix measurements into ingredient names - keep them separate
11. NUTRITION FORMAT: Each nutrition value MUST be on its own line with format "Calories: 550" (no ranges, no extra text)

EXAMPLE ingredient format:
- Flour 200g  (NOT "Flour 200 g" or "Flour200g")
- Butter 2 tbs  (NOT "Butter2tbs" or "Butter 2tbs")
- Chicken Breast 1 lb  (NOT "ChickenBreast1lb")

Return ONLY the formatted text above, no extra commentary.`;

    const response = await callGeminiAPI(prompt);
    console.log('Gemini raw response for MealDB conversion:', response);
    
    // Use the existing parseRecipeText function
    const convertedRecipe = parseRecipeText(response);
    
    // Add the missing properties that RecipeDisplay expects
    const finalRecipe = {
      id: mealData.idMeal,
      title: convertedRecipe.title,
      image: mealData.strMealThumb,
      servings: 4,
      cookingTime: convertedRecipe.cookingTime.toString(),
      difficulty: convertedRecipe.difficulty.charAt(0).toUpperCase() + convertedRecipe.difficulty.slice(1),
      cuisine: mealData.strArea || 'International',
      tags: mealData.strTags ? mealData.strTags.split(',').map(tag => tag.trim()) : [],
      ingredients: convertedRecipe.ingredients.map(ing => {
        // Better ingredient parsing - extract amount and unit from name if they got mixed in
        let name = ing.name;
        let amount = ing.quantity || '';
        let unit = '';
        
        // Look for patterns like "Sugar 4 tbs" or "Sugar 4tbs" in the name
        const measurePattern = /^(.+?)\s+(\d+(?:\.\d+)?)\s*(\w+)?$/;
        const match = name.match(measurePattern);
        
        if (match) {
          name = match[1].trim(); // The ingredient name
          amount = match[2]; // The number
          unit = match[3] || ''; // The unit (tbs, g, etc.)
        } else {
          // Try to extract trailing numbers/units from name
          const trailingPattern = /^(.+?)\s+(\d+(?:\.\d+)?\w*)$/;
          const trailingMatch = name.match(trailingPattern);
          
          if (trailingMatch) {
            name = trailingMatch[1].trim();
            const amountUnit = trailingMatch[2];
            // Split number from unit
            const numMatch = amountUnit.match(/^(\d+(?:\.\d+)?)(.*)$/);
            if (numMatch) {
              amount = numMatch[1];
              unit = numMatch[2] || '';
            }
          }
        }
        
        return {
          name: name.trim(),
          quantity: amount && unit ? `${amount} ${unit}` : (amount || ''),
          substitutions: []
        };
      }),
      instructions: convertedRecipe.instructions.map(inst => ({
        step: inst.step,
        text: inst.text,
        timers: []
      })),
      nutrition: {
        calories: convertedRecipe.nutrition.calories || 0,
        protein: convertedRecipe.nutrition.protein || 0,
        carbs: convertedRecipe.nutrition.carbs || 0,
        fat: convertedRecipe.nutrition.fat || 0,
        fiber: convertedRecipe.nutrition.fiber || 0,
        sodium: convertedRecipe.nutrition.sodium || 0
      },
      source: mealData.strSource || 'TheMealDB.com'
    };

    console.log('Final converted recipe:', JSON.stringify(finalRecipe, null, 2));

    res.json({
      success: true,
      recipe: finalRecipe
    });
  } catch (error) {
    console.error('MealDB conversion error:', error);
    res.status(500).json({
      error: 'Failed to convert MealDB recipe',
      message: error.message
    });
  }
});

module.exports = router;
