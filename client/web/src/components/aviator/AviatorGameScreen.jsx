import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext'; // use socket from context
import './aviator.css';
import MovingDotsCircle from './MovingDotsCircle';

const AviatorGameScreen = () => {
  const socket = useSocket(); // Get the shared socket instance
  const [multiplier, setMultiplier] = useState(1.0);
  const [isFlying, setIsFlying] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const [crashPoint, setCrashPoint] = useState(null);
  const [isBetPlaced, setIsBetPlaced] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (socket) {
      socket.on('roundStart', (data) => {
        setMultiplier(1.0);
        setCrashPoint(data.crashPoint);
        setCrashed(false);
        setIsFlying(true);
      });

      socket.on('multiplierUpdate', (data) => {
        setMultiplier(parseFloat(data.multiplier.toFixed(2)));
      });

      socket.on('roundCrash', (data) => {
        setCrashed(true);
        setIsFlying(false);
        setCrashPoint(data.multiplier);
      });
    }

    // Cleanup socket listeners when component unmounts or when socket is disconnected
    return () => {
      if (socket) {
        socket.off('roundStart');
        socket.off('multiplierUpdate');
        socket.off('roundCrash');
        console.log('Removed socket event listeners');
      }
    };
  }, [socket]);

  useEffect(() => {
    // Disconnect socket when navigating away from the game route
    if (location.pathname !== '/aviator') {
      if (socket) {
        socket.disconnect();
        console.log('Disconnected from game server on route change');
      }
    }
  }, [location.pathname, socket]);

  const handleBet = () => {
    if (socket) {
      socket.emit('placeBet', { userId: '12345', betAmount: 50 });
      setIsBetPlaced(true);
    }
  };

  const handleCashOut = () => {
    if (socket) {
      socket.emit('cashOut', { userId: '12345' });
    }
  };

  const videoRef = useRef(null);
  
    const handleVideoEnd = () => {
      const video = videoRef.current;
    };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-gray-900 text-white p-4">
      {/* 🔝 Top Bar */}
      <div className="flex justify-between items-center mb-4">
        <div className="text-lg font-bold">AVIATOR</div>
      </div>

      {/* ✈️ Game Display */}
      <div className="relative h-[300px] w-full rounded-lg overflow-hidden">
        <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnd}
        className="top-0 left-0 w-full h-screen absolute object-cover z-0"
      >
        <source src="/aviator.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
        {/* Multiplier Text */}
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-4xl font-bold text-red-500">
          {multiplier.toFixed(2)}x
        </div>

        {/* Plane Animation */}
        <div className="absolute w-full h-full">
          <div
            className="absolute left-0"
            style={{
              animation: isFlying
                ? 'curveFly 4s linear forwards'
                : crashed
                ? 'flyAway 1s ease-in forwards'
                : '',
            }}
          >
            {/* Smoke Trail */}
            <div className="absolute top-0 right-[-30px] border opacity-30 h-screen" />
            {/* Smog Effect */}
            <div
              className="absolute top-0 right-[-30px]"
              style={{
                width: 0,
                height: 0,
                borderLeft: '500px solid transparent',
                borderBottom: '300px solid rgba(79, 70, 229, 0.3)',
              }}
            ></div>
            {/* Plane */}
            <img
              src="/aviator.png"
              alt="Plane"
              className="w-24 relative z-10"
              style={{ transform: 'translate(100%, -100%)' }}
            />
          </div>
        </div>
      </div>

      {/* 🎰 Bet Section */}
      <div className="bg-gray-800 p-4 rounded-lg mb-6 mt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex space-x-2 items-center">
            <label>₹</label>
            <input
              type="number"
              value={50}
              readOnly
              className="bg-gray-700 p-1 rounded text-white w-24"
            />
          </div>
          {!isBetPlaced ? (
            <button
              className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded"
              onClick={handleBet}
            >
              BET
            </button>
          ) : (
            <button
              className="bg-yellow-500 hover:bg-yellow-600 px-6 py-2 rounded"
              onClick={handleCashOut}
            >
              CASHOUT
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AviatorGameScreen;