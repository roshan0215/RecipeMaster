'use client';

import { useState, useEffect } from 'react';

export default function CookingTimer({ duration, label }) {
  const [timeLeft, setTimeLeft] = useState(duration * 60); // Convert to seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    let interval = null;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => {
          if (timeLeft <= 1) {
            setIsCompleted(true);
            setIsRunning(false);
            // Show notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`Timer Complete: ${label}`, {
                body: 'Your cooking timer has finished!',
                icon: '/favicon.ico'
              });
            }
            // Play sound (optional)
            playAlertSound();
            return 0;
          }
          return timeLeft - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setIsCompleted(true);
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, label]);

  const playAlertSound = () => {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.1;
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(duration * 60);
    setIsCompleted(false);
  };

  return (
    <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-lg border-2 transition-all ${
      isCompleted 
        ? 'bg-green-100 border-green-400 text-green-700' 
        : isRunning 
        ? 'bg-primary-100 border-primary-400 text-primary-700 timer-ring' 
        : 'bg-gray-100 border-gray-300 text-gray-700'
    }`}>
      <div className="flex items-center space-x-2">
        <span className="font-mono text-sm font-bold">
          {formatTime(timeLeft)}
        </span>
        <span className="text-xs">
          {label}
        </span>
      </div>
      
      <div className="flex space-x-1">
        {!isRunning && !isCompleted && (
          <button
            onClick={startTimer}
            className="w-6 h-6 flex items-center justify-center bg-green-500 text-white rounded hover:bg-green-600 transition-colors touch-target"
          >
            ▶
          </button>
        )}
        
        {isRunning && (
          <button
            onClick={pauseTimer}
            className="w-6 h-6 flex items-center justify-center bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors touch-target"
          >
            ⏸
          </button>
        )}
        
        <button
          onClick={resetTimer}
          className="w-6 h-6 flex items-center justify-center bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors touch-target"
        >
          ↻
        </button>
      </div>
      
      {isCompleted && (
        <span className="text-green-600 font-bold">✓</span>
      )}
    </div>
  );
}
