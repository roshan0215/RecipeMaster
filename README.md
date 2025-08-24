# RecipeMaster MVP - AI-Powered Recipe Discovery

A complete full-stack application that uses AI to help you discover, create, and cook recipes with advanced features like photo recognition, voice-guided cooking, and smart ingredient suggestions.

## Features

### 🍽️ Core Features
- **Photo-to-Recipe Recognition**: Upload a photo of food and get the complete recipe instantly
- **Ingredient-Based Search**: Enter available ingredients and get recipe suggestions
- **Cultural Cuisine Exploration**: Discover authentic recipes from different cuisines
- **Smart Leftover Optimization**: Transform leftovers into new delicious meals

### 🎤 Voice-Powered Cooking
- **Hands-Free Voice Mode**: Navigate recipes with voice commands
- **Text-to-Speech**: Have recipe steps read aloud while cooking
- **Voice Commands**: "Next step", "Repeat", "Start timer", etc.

### ⏱️ Smart Cooking Tools
- **Built-in Timers**: Automatic timer detection from recipe steps
- **Multiple Timers**: Run several cooking timers simultaneously
- **Browser Notifications**: Get alerts when timers complete

### 🔍 Advanced Filtering
- **Time-Based Filtering**: Find recipes by cooking time
- **Difficulty Levels**: Filter by easy, medium, or hard recipes
- **Dietary Preferences**: Vegetarian, vegan, gluten-free, keto, etc.
- **Cuisine Types**: Filter by Italian, Chinese, Indian, Mexican, etc.

### 🔄 Smart Substitutions
- **Ingredient Alternatives**: Get substitution suggestions for any ingredient
- **Impact Analysis**: Understand how substitutions affect the dish
- **Conversion Ratios**: Exact measurements for substitutions

## Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type-safe development
- **Web Speech API** - Voice recognition and text-to-speech

### Backend
- **Node.js + Express** - Server runtime and framework
- **SQLite** - Lightweight database for recipe storage
- **Multer** - File upload handling
- **Google Gemini 1.5 Flash** - AI-powered recipe generation

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Google Gemini API key

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
PORT=5000
```

**Get your Gemini API key:**
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy and paste it into your `.env` file

### 3. Run the Application

**Option 1: Run both frontend and backend together**
```bash
npm run dev:full
```

**Option 2: Run separately**
```bash
# Terminal 1 - Backend server
npm run server

# Terminal 2 - Frontend development server
npm run dev
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage Guide

### Photo Recognition
1. Click "Photo Recognition" card on homepage
2. Upload or drag & drop a food image
3. Wait for AI analysis
4. View the complete recipe with ingredients and steps

### Ingredient Search
1. Click "Ingredient Search" card
2. Type ingredients you have available
3. Select from autocomplete suggestions
4. Apply filters if desired
5. Click "Find Recipes" to get suggestions

### Voice Mode
1. Open any recipe
2. Click "Voice Mode" button
3. Use voice commands:
   - "Next step" - Move to next instruction
   - "Previous step" - Go back one step
   - "Repeat" - Read current step again
   - "Ingredients" - List all ingredients
   - "Timer 5 minutes" - Start a cooking timer
   - "Exit" - Leave voice mode

### Cultural Exploration
1. Click "Explore Cuisines" card
2. Select a specific cuisine or click "Surprise Me!"
3. Discover authentic recipes with cultural context

### Smart Substitutions
1. In any recipe view, click the 🔄 button next to ingredients
2. View substitution options with impact analysis
3. Get exact conversion ratios

## API Endpoints

### Gemini AI Routes (`/api/gemini/`)
- `POST /identify-food` - Analyze food photos
- `POST /suggest-recipes` - Get recipes from ingredients
- `POST /explore-cuisine` - Discover cuisine-specific recipes
- `POST /optimize-leftovers` - Transform leftovers
- `POST /substitutions` - Get ingredient substitutions

### Recipe Management (`/api/recipes/`)
- `GET /` - Get all recipes
- `GET /:id` - Get specific recipe
- `POST /` - Save new recipe
- `GET /search/:query` - Search recipes
- `GET /recent/:limit` - Get recent recipes

## Database Schema

### Recipes Table
```sql
CREATE TABLE recipes (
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
);
```

## Project Structure

```
Peddiehacks2025/
├── app/                    # Next.js App Router
│   ├── components/         # React components
│   │   ├── Navbar.tsx
│   │   ├── PhotoUpload.tsx
│   │   ├── IngredientSearch.tsx
│   │   ├── CuisineExplorer.tsx
│   │   ├── RecipeDisplay.tsx
│   │   ├── VoiceMode.tsx
│   │   ├── CookingTimer.tsx
│   │   ├── FilterSidebar.tsx
│   │   └── RecentRecipes.tsx
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Homepage
├── server/                 # Backend Express server
│   ├── routes/             # API routes
│   │   ├── gemini.js       # AI integration
│   │   └── recipes.js      # Recipe management
│   ├── database/           # Database setup
│   │   └── db.js           # SQLite configuration
│   └── index.js            # Server entry point
├── package.json            # Dependencies and scripts
├── next.config.js          # Next.js configuration
├── tailwind.config.js      # Tailwind CSS config
└── README.md               # This file
```

## Development Features

### Hot Reload
The development setup includes hot reload for both frontend and backend changes.

### Error Handling
Comprehensive error handling for:
- API failures
- Invalid file uploads
- Network connectivity issues
- Voice recognition errors

### Responsive Design
The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

### Browser Compatibility
Supports modern browsers with:
- Web Speech API (Chrome, Edge, Safari)
- File upload via drag & drop
- Local storage for preferences

## Deployment

### Frontend (Vercel)
```bash
npm run build
# Deploy to Vercel
```

### Backend (Railway/Render)
```bash
# Set environment variables
# Deploy server/ directory
```

### Database
SQLite database is automatically created on first run. For production, consider:
- PostgreSQL
- MySQL
- MongoDB

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For questions or issues:
1. Check the console logs for error details
2. Verify your Gemini API key is correct
3. Ensure all dependencies are installed
4. Check that both frontend and backend servers are running

## Demo Features for Hackathon

The application includes several "wow factor" features perfect for demonstration:

1. **Photo Magic**: Take a picture of any dish → instant complete recipe
2. **Voice Cooking**: Completely hands-free cooking experience
3. **Smart AI**: Ingredient-based suggestions with intelligence
4. **Cultural Discovery**: Explore authentic world cuisines
5. **Leftover Genius**: Transform leftovers into gourmet meals

Perfect for showing the power of AI in everyday cooking!
