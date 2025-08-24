'use client';

import { useState } from 'react';

export default function Navbar({ currentView, onBackToHome, isVoiceMode, onToggleVoiceMode }) {
  return (
    <nav className="bg-white shadow-lg border-b-2 border-primary-100">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={onBackToHome}
          >
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="text-xl font-bold text-gray-800">
              Recipe<span className="text-primary-500">Master</span>
            </span>
          </div>

          {/* Navigation Items */}
          <div className="flex items-center space-x-4">
            {currentView !== 'home' && (
              <button
                onClick={onBackToHome}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                ← Back to Home
              </button>
            )}
            
            {/* Voice Mode Toggle */}
            <button
              onClick={onToggleVoiceMode}
              className={`px-4 py-2 rounded-lg transition-colors ${
                isVoiceMode 
                  ? 'bg-primary-500 text-white voice-active' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isVoiceMode ? '🎤 Voice ON' : '🎤 Voice Mode'}
            </button>

            {/* Menu Icon for Mobile */}
            <button className="md:hidden p-2 text-gray-600 hover:text-gray-800">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
