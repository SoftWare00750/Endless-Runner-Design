import { Play, RotateCcw, Home } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function PauseMenu({ onResume, onRestart, onHome }: PauseMenuProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-50">
      {/* Semi-transparent overlay */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

      {/* Menu content */}
      <div className="relative z-10 flex flex-col items-center justify-center max-w-md mx-auto px-8">
        <h2 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 neon-text mb-12">
          PAUSED
        </h2>

        <div className="space-y-4 w-full max-w-xs">
          <button
            onClick={onResume}
            className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg transition-all flex items-center justify-center gap-2 neon-glow"
          >
            <Play className="w-5 h-5" />
            RESUME
          </button>

          <button
            onClick={onRestart}
            className="w-full py-4 px-8 rounded-2xl bg-slate-900/50 hover:bg-slate-800/70 text-purple-400 font-bold text-lg transition-all flex items-center justify-center gap-2 neon-border"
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
      </div>
    </div>
  );
}
