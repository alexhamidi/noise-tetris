'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Settings, X, Trophy } from 'lucide-react';
import Board from '../components/Board';
import Upcoming from '../components/Upcoming';
import Score from '../components/Score';
import { useTetris } from '../hooks/useTetris';

export default function Home() {
  const [boardHeight, setBoardHeight] = useState(10);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTrophyOpen, setIsTrophyOpen] = useState(false);

  // Load board height from local storage
  useEffect(() => {
    const saved = localStorage.getItem('tetris-board-height');
    if (saved) {
      setBoardHeight(parseInt(saved, 10));
    }
  }, []);

  // Save board height to local storage
  useEffect(() => {
    localStorage.setItem('tetris-board-height', boardHeight.toString());
  }, [boardHeight]);

  const {
    grid,
    activePiece,
    nextPieces,
    isGameOver,
    score,
    highScore,
    bounceTrigger,
    isSweeping,
    movePlayer,
    dropPlayer,
    playerRotate,
    keyUp,
    resetGame,
    bgNoise
  } = useTetris(boardHeight);

  // Focus handling to caption keyboard events
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSettingsOpen && !isTrophyOpen && !isGameOver) {
      containerRef.current?.focus();
    }
  }, [isSettingsOpen, isTrophyOpen, isGameOver]);

  // Ensure focus is kept or listen on window
  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen || isTrophyOpen || isGameOver) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft') movePlayer(-1);
      else if (e.key === 'ArrowRight') movePlayer(1);
      else if (e.key === 'ArrowDown') dropPlayer();
      else if (e.key === 'ArrowUp') playerRotate();
    };

    const handleWindowKeyUp = (e: KeyboardEvent) => {
      if (isSettingsOpen || isTrophyOpen || isGameOver) return;
      keyUp({ keyCode: e.keyCode });
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    window.addEventListener('keyup', handleWindowKeyUp);
    return () => {
      window.removeEventListener('keydown', handleWindowKeyDown);
      window.removeEventListener('keyup', handleWindowKeyUp);
    };
  }, [movePlayer, dropPlayer, playerRotate, keyUp, isSettingsOpen, isTrophyOpen, isGameOver]);

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-white overflow-hidden p-8"
      style={{
        '--block-size': `calc(85vh / ${boardHeight})`
      } as React.CSSProperties}
    >
      {/* Settings Button */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="absolute top-6 left-6 p-2 rounded-full hover:bg-gray-100 transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-gray-200 z-50 cursor-pointer"
        aria-label="Settings"
      >
        <Settings
          size={24}
          className="text-gray-600 group-hover:rotate-90 transition-transform duration-500"
        />
      </button>

      {/* Trophy Button */}
      <button
        onClick={() => setIsTrophyOpen(true)}
        className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-gray-200 z-50 cursor-pointer"
        aria-label="High Scores"
      >
        <Trophy
          size={24}
          className="text-gray-600 group-hover:scale-110 transition-transform duration-300"
        />
      </button>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white p-8 w-full max-w-md relative shadow-[16px_16px_0px_0px_rgba(0,0,0,0.05)]">
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-black uppercase tracking-tighter mb-6" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
              Settings
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold mb-3">
                  Board Height
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[10, 20].map((h, i) => (
                    <button
                      key={h}
                      onClick={() => {
                        setBoardHeight(h);
                        setIsSettingsOpen(false);
                      }}
                      className={`py-3 px-4 border-2 border-black font-bold transition-all ${boardHeight === h
                        ? 'bg-black text-white translate-x-1 translate-y-1 shadow-none'
                        : 'bg-white text-black hover:bg-gray-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none'
                        }`}
                      style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}
                    >
                      {i === 0 ? 'Small' : 'Tall'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t-2 border-black/5">
                <p className="text-[10px] text-gray-400 font-medium">
                  Changing height will reset the current game.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trophy Modal */}
      {isTrophyOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white p-12 w-full max-w-md relative shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] text-center">
            <button
              onClick={() => setIsTrophyOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex justify-center mb-6">
              <div className="p-6 bg-yellow-400 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <Trophy size={48} className="text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-black uppercase tracking-widest mb-2" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
              High Score
            </h2>

            <div className="text-8xl font-black tabular-nums tracking-tighter text-black my-8" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
              {highScore.toLocaleString()}
            </div>

            <button
              onClick={() => setIsTrophyOpen(false)}
              className="w-full py-4 bg-black text-white font-black uppercase tracking-widest hover:bg-gray-800 transition-colors shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]"
              style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[150] flex items-center justify-center p-4">
          <div className="bg-white p-12 w-full max-w-md relative shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] text-center animate-in zoom-in-95 duration-300">
            <h2 className="text-6xl font-black uppercase tracking-tighter mb-2 text-red-600" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
              Oops!
            </h2>
            <p className="text-sm uppercase tracking-[0.3em] font-bold text-gray-400 mb-8">
              Game Over
            </p>

            <div className="space-y-1 mb-10">
              <p className="text-xs uppercase tracking-widest font-black text-gray-400">Final Score</p>
              <div className="text-7xl font-black tabular-nums tracking-tighter text-black" style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}>
                {score.toLocaleString()}
              </div>
            </div>

            <button
              onClick={() => resetGame()}
              className="w-full py-6 bg-black text-white font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] active:translate-x-1 active:translate-y-1 active:shadow-none"
              style={{ fontFamily: '"Comic Sans MS", "Comic Neue", cursive' }}
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Play area Group */}
        <Board grid={grid} activePiece={activePiece} bounceTrigger={bounceTrigger} isSweeping={isSweeping} bgNoise={bgNoise} />
        <Upcoming nextPieces={nextPieces} bgNoise={bgNoise} boardHeight={boardHeight} />
      </div>
    </main>
  );
}
