# RecipeMaster MVP - Quick Setup Guide

## 🚀 Getting Started (5 minutes)

### 1. Get Your FREE Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the generated key

### 2. Set Up Environment
Open the `.env` file and replace `your_gemini_api_key_here` with your actual API key:
```
GEMINI_API_KEY=AIzaSyAbc123...your_actual_key_here
```

### 3. Start the Application

**Windows Users:**
- Double-click `start.bat` to run both servers automatically

**Or manually:**
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend  
npm run dev
```

### 4. Open Your Browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🎯 Demo Features

### Photo Recognition
1. Take a photo of any dish (pizza, salad, etc.)
2. Upload it in the app
3. Get instant recipe with ingredients and steps!

### Voice Cooking Mode
1. Open any recipe
2. Click "Voice Mode" 
3. Say "next step", "repeat", "ingredients"
4. Cook hands-free!

### Smart Ingredient Search
1. Type ingredients you have: "chicken, rice, onions"
2. Get 3-5 recipe suggestions
3. See what ingredients you're missing

### Cultural Explorer
1. Click any cuisine button (Italian, Thai, etc.)
2. Get authentic recipes with cultural context
3. Try "Surprise Me!" for random discoveries

## 🔧 Troubleshooting

**API Key Issues:**
- Make sure your key starts with "AIzaSy"
- No spaces or quotes around the key
- Save the .env file after editing

**Port Conflicts:**
- Frontend runs on :3000
- Backend runs on :5000
- Make sure these ports are free

**Voice Mode Not Working:**
- Use Chrome or Edge browser
- Allow microphone permissions
- Try refreshing the page

## 📱 Mobile Friendly
The app works great on phones and tablets too!

## 🎉 You're Ready!
Start cooking with AI assistance! The app will guide you through everything.
