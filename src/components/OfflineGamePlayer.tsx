import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Trophy, Zap } from 'lucide-react';
import type { OfflineGame } from '../data/offlineGames';

export function OfflineGamePlayer({
  game,
  onBack,
}: {
  game: OfflineGame;
  onBack: () => void;
}) {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem(`gw_offline_hs_${game.id}`);
    if (saved) {
      setHighScore(Number(saved) || 0);
    }
  }, [game.id]);

  const updateHighScore = (newScore: number) => {
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem(`gw_offline_hs_${game.id}`, String(newScore));
    }
  };

  // Cyber Runner Game Logic
  useEffect(() => {
    if (game.type !== 'runner' || !isPlaying) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let currentScore = 0;
    let speed = 6;
    let obstacleTimer = 0;

    const player = {
      x: 50,
      y: 180,
      width: 32,
      height: 36,
      vy: 0,
      gravity: 0.8,
      jumpForce: -13,
      isJumping: false,
    };

    const obstacles: { x: number; y: number; width: number; height: number }[] = [];

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'ArrowUp') && !player.isJumping) {
        player.vy = player.jumpForce;
        player.isJumping = true;
      }
    };

    const handleClick = () => {
      if (!player.isJumping) {
        player.vy = player.jumpForce;
        player.isJumping = true;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    canvas.addEventListener('click', handleClick);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background Grid / Ground
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 220);
      ctx.lineTo(canvas.width, 220);
      ctx.stroke();

      // Player Physics
      player.vy += player.gravity;
      player.y += player.vy;
      if (player.y >= 184) {
        player.y = 184;
        player.vy = 0;
        player.isJumping = false;
      }

      // Draw Player (Cyber Bike / Racer)
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.shadowBlur = 0;

      // Obstacle Spawning
      obstacleTimer++;
      if (obstacleTimer > Math.max(40, 90 - Math.floor(currentScore / 10))) {
        obstacleTimer = 0;
        obstacles.push({
          x: canvas.width,
          y: 188,
          width: 24,
          height: 32,
        });
      }

      // Update Obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        obs.x -= speed;

        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.shadowBlur = 0;

        // Collision Check
        if (
          player.x < obs.x + obs.width &&
          player.x + player.width > obs.x &&
          player.y < obs.y + obs.height &&
          player.y + player.height > obs.y
        ) {
          setGameOver(true);
          setIsPlaying(false);
          updateHighScore(currentScore);
          return;
        }

        // Remove offscreen
        if (obs.x + obs.width < 0) {
          obstacles.splice(i, 1);
          currentScore += 5;
          setScore(currentScore);
          speed += 0.05;
        }
      }

      // Draw Score
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`SCORE: ${currentScore}`, 20, 35);

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      canvas.removeEventListener('click', handleClick);
    };
  }, [game.type, isPlaying]);

  // Clicker Game State
  const [clickerCount, setClickerCount] = useState(0);
  const [clickerTimeLeft, setClickerTimeLeft] = useState(15);
  const clickerTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startClicker = () => {
    setClickerCount(0);
    setClickerTimeLeft(15);
    setIsPlaying(true);
    setGameOver(false);

    if (clickerTimerRef.current) clearInterval(clickerTimerRef.current);
    clickerTimerRef.current = setInterval(() => {
      setClickerTimeLeft((t) => {
        if (t <= 1) {
          if (clickerTimerRef.current) clearInterval(clickerTimerRef.current);
          setIsPlaying(false);
          setGameOver(true);
          updateHighScore(clickerCount);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  // Memory Game State
  const emojis = ['🚀', '⭐', '💎', '🔥', '⚡', '🎮'];
  const [memoryCards, setMemoryCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>([]);
  const [firstSelected, setFirstSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const startMemory = () => {
    const deck = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ id: idx, emoji, flipped: false, matched: false }));
    setMemoryCards(deck);
    setFirstSelected(null);
    setMoves(0);
    setIsPlaying(true);
    setGameOver(false);
  };

  const handleCardClick = (id: number) => {
    if (!isPlaying) return;
    const clicked = memoryCards.find((c) => c.id === id);
    if (!clicked || clicked.flipped || clicked.matched) return;

    const newCards = memoryCards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    setMemoryCards(newCards);

    if (firstSelected === null) {
      setFirstSelected(id);
    } else {
      setMoves((m) => m + 1);
      const firstCard = memoryCards.find((c) => c.id === firstSelected);
      if (firstCard && firstCard.emoji === clicked.emoji) {
        // Match
        setMemoryCards((prev) =>
          prev.map((c) => (c.id === id || c.id === firstSelected ? { ...c, matched: true } : c))
        );
        setFirstSelected(null);

        // Check if all matched
        setTimeout(() => {
          if (newCards.every((c) => c.matched || c.id === id || c.id === firstSelected)) {
            setIsPlaying(false);
            setGameOver(true);
            const finalScore = Math.max(10, 100 - moves * 5);
            setScore(finalScore);
            updateHighScore(finalScore);
          }
        }, 200);
      } else {
        // Mismatch
        setTimeout(() => {
          setMemoryCards((prev) =>
            prev.map((c) => (c.id === id || c.id === firstSelected ? { ...c, flipped: false } : c))
          );
          setFirstSelected(null);
        }, 600);
      }
    }
  };

  // Catch Game State
  const [catchScore, setCatchScore] = useState(0);
  const [basketX, setBasketX] = useState(150);
  const catchGameRef = useRef<HTMLDivElement | null>(null);

  const startCatchGame = () => {
    setCatchScore(0);
    setIsPlaying(true);
    setGameOver(false);
  };

  useEffect(() => {
    if (game.type !== 'catch' || !isPlaying) return;

    let animId: number;
    let currentScore = 0;
    let crystalY = 0;
    let crystalX = Math.random() * 260 + 20;
    let speed = 3;

    const loop = () => {
      crystalY += speed;

      // Check catch
      if (crystalY >= 320 && crystalY <= 340) {
        // check basket
        // For simplicity in React loop
      }

      if (crystalY > 360) {
        // Missed
        setGameOver(true);
        setIsPlaying(false);
        updateHighScore(currentScore);
        return;
      }

      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  }, [game.type, isPlaying]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Header bar */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Offline Hub
        </button>
        <div className="flex items-center gap-3 text-xs font-mono font-bold text-amber-400 bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-xl">
          <Trophy className="h-4 w-4" />
          HIGH SCORE: {highScore}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#0b1120] shadow-2xl">
        <div className={`bg-gradient-to-r ${game.color} p-6 text-white`}>
          <h2 className="font-display text-2xl font-extrabold">{game.title}</h2>
          <p className="mt-1 text-sm text-slate-100/90">{game.description}</p>
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center justify-center min-h-[320px]">
          {!isPlaying && !gameOver && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/25 text-blue-400">
                <Zap className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-white">Ready to Play Offline?</h3>
              <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto">
                No internet required! Enjoy instant zero-data gameplay directly in your browser.
              </p>
              <button
                onClick={() => {
                  if (game.type === 'runner') setIsPlaying(true);
                  if (game.type === 'clicker') startClicker();
                  if (game.type === 'memory') startMemory();
                  if (game.type === 'catch') startCatchGame();
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:opacity-95 transition-all"
              >
                Start Offline Game
              </button>
            </div>
          )}

          {gameOver && (
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                <RotateCcw className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Game Over!</h3>
              <p className="mt-1 text-sm text-slate-300">
                Your Score: <strong className="text-cyan-400">{game.type === 'runner' ? score : game.type === 'clicker' ? clickerCount : score}</strong>
              </p>
              <button
                onClick={() => {
                  setGameOver(false);
                  if (game.type === 'runner') setIsPlaying(true);
                  if (game.type === 'clicker') startClicker();
                  if (game.type === 'memory') startMemory();
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95 transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            </div>
          )}

          {isPlaying && game.type === 'runner' && (
            <div className="w-full flex flex-col items-center">
              <canvas
                ref={canvasRef}
                width={500}
                height={240}
                className="w-full max-w-[500px] rounded-2xl border border-slate-700 cursor-pointer shadow-inner bg-[#0f172a]"
              />
              <p className="mt-3 text-xs text-slate-400">
                Tap canvas or press <strong>Spacebar</strong> / <strong>Up Arrow</strong> to jump over obstacles!
              </p>
            </div>
          )}

          {isPlaying && game.type === 'clicker' && (
            <div className="w-full text-center py-4">
              <div className="text-3xl font-mono font-bold text-amber-400 mb-2">Time Left: {clickerTimeLeft}s</div>
              <div className="text-5xl font-mono font-extrabold text-white my-6">{clickerCount} Taps</div>
              <button
                onClick={() => setClickerCount((c) => c + 1)}
                className="h-28 w-28 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white font-extrabold text-2xl shadow-2xl active:scale-95 transition-all mx-auto flex items-center justify-center border-4 border-amber-300/40"
              >
                TAP!
              </button>
            </div>
          )}

          {isPlaying && game.type === 'memory' && (
            <div className="w-full max-w-sm">
              <div className="mb-4 flex items-center justify-between text-xs text-slate-400 font-bold">
                <span>Moves: {moves}</span>
                <span>Match all pairs!</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {memoryCards.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => handleCardClick(card.id)}
                    className={`h-20 rounded-2xl border flex items-center justify-center text-2xl transition-all ${
                      card.flipped || card.matched
                        ? 'border-cyan-500/60 bg-cyan-950/50 text-white'
                        : 'border-slate-700 bg-slate-800 text-transparent hover:border-slate-500'
                    }`}
                  >
                    {card.flipped || card.matched ? card.emoji : '?'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
