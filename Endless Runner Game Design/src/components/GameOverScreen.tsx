import { useState } from 'react';
import { RotateCcw, Home, Trophy, Sparkles } from 'lucide-react';

interface GameOverScreenProps {
  distance: number;
  bestDistance: number;
  isNewHighScore: boolean;
  onRestart: () => void;
  onHome: () => void;
  onAddToLeaderboard: (name: string, distance: number) => void;
}

export function GameOverScreen({
  distance,
  bestDistance,
  isNewHighScore,
  onRestart,
  onHome,
  onAddToLeaderboard,
}: GameOverScreenProps) {
  const [showNameInput, setShowNameInput] = useState(isNewHighScore);
  const [playerName, setPlayerName] = useState('');

  const handleSubmit = () => {
    if (playerName.trim()) {
      onAddToLeaderboard(playerName.trim(), distance);
      setShowNameInput(false);
    }
  };

  const handleSkip = () => {
    setShowNameInput(false);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full max-w-md mx-auto px-8">
      {/* Game Over Title */}
      <h2 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-400 neon-text mb-8">
        GAME OVER
      </h2>

      {/* New High Score Badge */}
      {isNewHighScore && !showNameInput && (
        <div className="mb-6 px-6 py-3 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-2 border-yellow-400 flex items-center gap-2 neon-glow animate-pulse">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <span className="text-yellow-400 font-bold">NEW HIGH SCORE!</span>
          <Sparkles className="w-5 h-5 text-yellow-400" />
        </div>
      )}

      {/* Stats */}
      {!showNameInput && (
        <div className="mb-12 w-full max-w-xs">
          <div className="mb-8 text-center">
            <p className="text-purple-300/70 text-sm mb-2">DISTANCE</p>
            <p className="text-6xl font-bold text-white neon-text">{distance}m</p>
          </div>

          <div className="flex items-center justify-center gap-2 text-purple-300/60">
            <Trophy className="w-4 h-4" />
            <p className="text-sm">Best: {bestDistance}m</p>
          </div>
        </div>
      )}

      {/* Name Input for High Score */}
      {showNameInput && (
        <div className="mb-12 w-full max-w-xs">
          <div className="mb-6 text-center">
            <p className="text-purple-300/70 text-sm mb-2">YOUR DISTANCE</p>
            <p className="text-5xl font-bold text-white neon-text mb-6">{distance}m</p>
          </div>

          <p className="text-purple-300 text-center mb-4">Enter your name for the leaderboard:</p>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Player Name"
            maxLength={15}
            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border-2 border-purple-500/50 text-white placeholder-purple-300/30 focus:outline-none focus:border-purple-400 neon-border mb-4"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={!playerName.trim()}
              className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed neon-glow"
            >
              SUBMIT
            </button>
            <button
              onClick={handleSkip}
              className="px-6 py-3 rounded-xl bg-slate-900/50 hover:bg-slate-800/70 text-purple-400 font-bold transition-all neon-border"
            >
              SKIP
            </button>
          </div>
        </div>
      )}

      {/* Buttons */}
      {!showNameInput && (
        <div className="space-y-4 w-full max-w-xs">
          <button
            onClick={onRestart}
            className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg transition-all flex items-center justify-center gap-2 neon-glow"
          >
            <RotateCcw className="w-5 h-5" />
            RESTART
          </button>

          <button
            onClick={onHome}
            className="w-full py-4 px-8 rounded-2xl bg-slate-900/50 hover:bg-slate-800/70 text-purple-400 font-bold text-lg transition-all flex items-center justify-center gap-2 neon-border"
          >
            <Home className="w-5 h-5" />
            HOME
          </button>
        </div>
      )}
    </div>
  );
}
