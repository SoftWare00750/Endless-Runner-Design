import { Volume2, VolumeX, Trophy } from 'lucide-react';

interface MainMenuProps {
  onPlay: () => void;
  onViewLeaderboard: () => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

export function MainMenu({ onPlay, onViewLeaderboard, isSoundEnabled, onToggleSound }: MainMenuProps) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full max-w-md mx-auto px-8">
      {/* Sound toggle in corner */}
      <button
        onClick={onToggleSound}
        className="absolute top-6 right-6 p-3 rounded-full bg-slate-900/50 hover:bg-slate-800/70 transition-all neon-border"
        aria-label="Toggle sound"
      >
        {isSoundEnabled ? (
          <Volume2 className="w-6 h-6 text-purple-400" />
        ) : (
          <VolumeX className="w-6 h-6 text-purple-400" />
        )}
      </button>

      {/* Game Logo */}
      <div className="mb-16 text-center">
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 neon-text mb-4">
          NEON
        </h1>
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 neon-text">
          DASH RUN
        </h1>
        <div className="mt-4 h-1 w-32 mx-auto bg-gradient-to-r from-transparent via-purple-500 to-transparent neon-glow"></div>
      </div>

      {/* Buttons */}
      <div className="space-y-4 w-full max-w-xs">
        <button
          onClick={onPlay}
          className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xl transition-all transform hover:scale-105 neon-glow"
        >
          PLAY
        </button>

        <button
          onClick={onViewLeaderboard}
          className="w-full py-4 px-8 rounded-2xl bg-slate-900/50 hover:bg-slate-800/70 text-purple-400 font-bold text-lg transition-all flex items-center justify-center gap-2 neon-border"
        >
          <Trophy className="w-5 h-5" />
          LEADERBOARD
        </button>
      </div>

      {/* Subtitle */}
      <p className="mt-12 text-purple-300/60 text-sm text-center">
        Swipe to move • Dodge obstacles • Collect energy
      </p>
    </div>
  );
}
