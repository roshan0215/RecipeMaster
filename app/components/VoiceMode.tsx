'use client';

import { useState, useEffect } from 'react';
import MarkdownRenderer from './MarkdownRenderer';

export default function VoiceMode({ recipe, onExitVoiceMode }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event) => {
        const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
        handleVoiceCommand(command);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }

    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, []);

  // Read step when currentStep changes
  useEffect(() => {
    if (recipe?.instructions && recipe.instructions[currentStep]) {
      readCurrentStep();
    }
  }, [currentStep]);

  const handleVoiceCommand = (command) => {
    console.log('Voice command:', command);
    
    if (command.includes('next') || command.includes('continue')) {
      nextStep();
    } else if (command.includes('previous') || command.includes('back')) {
      previousStep();
    } else if (command.includes('repeat') || command.includes('again')) {
      readCurrentStep();
    } else if (command.includes('exit') || command.includes('stop')) {
      onExitVoiceMode();
    } else if (command.includes('ingredients')) {
      readIngredients();
    } else if (command.includes('timer') || command.includes('time')) {
      const timeMatch = command.match(/(\d+)\s*(minutes?|mins?)/);
      if (timeMatch) {
        const minutes = parseInt(timeMatch[1]);
        startVoiceTimer(minutes);
      }
    }
  };

  const readCurrentStep = () => {
    if (recipe.instructions[currentStep]) {
      // Strip markdown formatting for speech
      const cleanText = recipe.instructions[currentStep].text
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
        .replace(/\*(.*?)\*/g, '$1') // Remove italic
        .replace(/#{1,6}\s/g, '') // Remove headers
        .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links, keep text
        .replace(/`(.*?)`/g, '$1') // Remove code formatting
        .replace(/\n+/g, ' ') // Replace line breaks with spaces
        .trim();
      
      speak(`Step ${currentStep + 1}: ${cleanText}`);
    }
  };

  const readIngredients = () => {
    const ingredientList = recipe.ingredients.map(ing => ing.name).join(', ');
    speak(`Ingredients needed: ${ingredientList}`);
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      // Stop current speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onstart = () => setIsReading(true);
      utterance.onend = () => setIsReading(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognition && !isListening) {
      recognition.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  };

  const nextStep = () => {
    if (currentStep < recipe.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      speak('You have completed all steps! Congratulations!');
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      speak('You are at the first step.');
    }
  };

  const startVoiceTimer = (minutes) => {
    speak(`Starting timer for ${minutes} minutes`);
    setTimeout(() => {
      speak('Timer finished!');
      // Could trigger a notification here
    }, minutes * 60 * 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-blue-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className={`w-16 h-16 rounded-full border-4 border-white flex items-center justify-center text-2xl ${
              isListening ? 'voice-active bg-red-500' : 'bg-purple-600'
            }`}>
              🎤
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Voice Cooking Mode</h1>
          <p className="text-purple-200">{recipe.title}</p>
        </div>

        {/* Current Step Display */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 mb-8">
          <div className="text-center mb-6">
            <div className="text-6xl font-bold text-purple-300 mb-2">
              {currentStep + 1}
            </div>
            <div className="text-xl text-purple-200">
              of {recipe.instructions.length} steps
            </div>
          </div>
          
          <div className="text-2xl leading-relaxed text-center mb-6 text-white">
            <MarkdownRenderer 
              content={recipe.instructions[currentStep]?.text || ''} 
              className="text-white text-2xl"
              textColor="light"
            />
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-2 mb-6">
            <div
              className="bg-purple-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / recipe.instructions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Voice Controls */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={previousStep}
            disabled={currentStep === 0}
            className={`touch-target p-4 rounded-xl text-lg font-medium transition-all ${
              currentStep === 0
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-white/20 hover:bg-white/30'
            }`}
          >
            ← Previous
          </button>
          
          <button
            onClick={readCurrentStep}
            className="touch-target p-4 bg-blue-600 hover:bg-blue-700 rounded-xl text-lg font-medium transition-all"
          >
            🔊 Repeat
          </button>
          
          <button
            onClick={readIngredients}
            className="touch-target p-4 bg-green-600 hover:bg-green-700 rounded-xl text-lg font-medium transition-all"
          >
            📝 Ingredients
          </button>
          
          <button
            onClick={nextStep}
            disabled={currentStep === recipe.instructions.length - 1}
            className={`touch-target p-4 rounded-xl text-lg font-medium transition-all ${
              currentStep === recipe.instructions.length - 1
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            Next →
          </button>
        </div>

        {/* Voice Control Toggle */}
        <div className="text-center mb-8">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`touch-target px-8 py-4 rounded-xl text-xl font-bold transition-all ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 voice-active'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isListening ? '🛑 Stop Listening' : '🎤 Start Voice Commands'}
          </button>
        </div>

        {/* Voice Commands Help */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Voice Commands:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>"Next step" - Go to next instruction</div>
            <div>"Previous step" - Go back one step</div>
            <div>"Repeat" - Read current step again</div>
            <div>"Ingredients" - List all ingredients</div>
            <div>"Timer 5 minutes" - Start a timer</div>
            <div>"Exit" - Leave voice mode</div>
          </div>
        </div>

        {/* Exit Button */}
        <div className="text-center">
          <button
            onClick={onExitVoiceMode}
            className="px-8 py-3 bg-gray-600 hover:bg-gray-700 rounded-xl text-lg font-medium transition-all"
          >
            Exit Voice Mode
          </button>
        </div>

        {/* Status Indicators */}
        <div className="fixed bottom-4 right-4 space-y-2">
          {isListening && (
            <div className="bg-red-500 text-white px-4 py-2 rounded-lg voice-active">
              🎤 Listening...
            </div>
          )}
          {isReading && (
            <div className="bg-blue-500 text-white px-4 py-2 rounded-lg">
              🔊 Speaking...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
