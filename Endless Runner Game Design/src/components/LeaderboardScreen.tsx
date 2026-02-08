import { ArrowLeft, Trophy, Medal, Award } from 'lucide-react';
import { LeaderboardEntry } from '../App';

interface LeaderboardScreenProps {
  leaderboard: LeaderboardEntry[];
  onBack: () => void;
}

export function LeaderboardScreen({ leaderboard, onBack }: LeaderboardScreenProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="w-6 h-6 text-yellow-400" />;
      case 1:
        return <Medal className="w-6 h-6 text-slate-300" />;
      case 2:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="text-purple-400 font-bold text-lg">#{index + 1}</span>;
    }
  };

  return (
    <div className="flex flex-col w-full h-full max-w-md mx-auto px-8 py-8">
      {/* Header */}
      <div className="flex items-center mb-8">
        <button
          onClick={onBack}
          className="p-3 rounded-full bg-slate-900/50 hover:bg-slate-800/70 transition-all neon-border"
          aria-label="Back to menu"
        >
          <ArrowLeft className="w-6 h-6 text-purple-400" />
        </button>
        <h2 className="flex-1 text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 neon-text">
          LEADERBOARD
        </h2>
        <div className="w-12"></div> {/* Spacer for centering */}
      </div>

      {/* Leaderboard entries */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {leaderboard.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Trophy className="w-16 h-16 text-purple-400/30 mb-4" />
            <p className="text-purple-300/50">No records yet</p>
            <p className="text-purple-300/30 text-sm mt-2">Play the game to set a high score!</p>
          </div>
        ) : (
          leaderboard.map((entry, index) => (
            <div
              key={`${entry.name}-${entry.distance}-${index}`}
              className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                index === 0
                  ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-2 border-yellow-400/50 neon-glow'
                  : 'bg-slate-900/50 border-2 border-purple-500/30 neon-border'
              }`}
            >
              {/* Rank */}
              <div className="flex items-center justify-center w-10">
                {getRankIcon(index)}
              </div>

              {/* Player Info */}
              <div className="flex-1">
                <p className={`font-bold ${index === 0 ? 'text-yellow-400' : 'text-white'}`}>
                  {entry.name}
                </p>
                <p className="text-purple-300/50 text-sm">{formatDate(entry.date)}</p>
              </div>

              {/* Distance */}
              <div className="text-right">
                <p className={`font-bold text-lg ${index === 0 ? 'text-yellow-400' : 'text-purple-300'}`}>
                  {entry.distance}m
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Back button at bottom */}
      <button
        onClick={onBack}
        className="mt-6 w-full py-4 px-8 rounded-2xl bg-slate-900/50 hover:bg-slate-800/70 text-purple-400 font-bold text-lg transition-all neon-border"
      >
        BACK TO MENU
      </button>
    </div>
  );
}
