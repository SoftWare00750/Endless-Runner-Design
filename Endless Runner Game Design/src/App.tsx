import { useState, useEffect } from 'react';
import { MainMenu } from './components/MainMenu';
import { GameplayScreen } from './components/GameplayScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { PauseMenu } from './components/PauseMenu';

type GameState = 'menu' | 'playing' | 'paused' | 'gameover' | 'leaderboard';

export interface GameStats {
  distance: number;
  energyLevel: number;
}

export interface LeaderboardEntry {
  name: string;
  distance: number;
  date: string;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [currentStats, setCurrentStats] = useState<GameStats>({ distance: 0, energyLevel: 0 });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Load leaderboard from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('neonDashLeaderboard');
    if (saved) {
      try {
        setLeaderboard(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load leaderboard', e);
      }
    }
  }, []);

  // Save leaderboard to localStorage whenever it changes
  useEffect(() => {
    if (leaderboard.length > 0) {
      localStorage.setItem('neonDashLeaderboard', JSON.stringify(leaderboard));
    }
  }, [leaderboard]);

  const handlePlayGame = () => {
    setCurrentStats({ distance: 0, energyLevel: 0 });
    setGameState('playing');
  };

  const handlePauseGame = () => {
    setGameState('paused');
  };

  const handleResumeGame = () => {
    setGameState('playing');
  };

  const handleGameOver = (stats: GameStats) => {
    setCurrentStats(stats);
    setGameState('gameover');
  };

  const handleReturnToMenu = () => {
    setGameState('menu');
  };

  const handleViewLeaderboard = () => {
    setGameState('leaderboard');
  };

  const handleAddToLeaderboard = (name: string, distance: number) => {
    const newEntry: LeaderboardEntry = {
      name,
      distance,
      date: new Date().toISOString(),
    };
    
    const newLeaderboard = [...leaderboard, newEntry]
      .sort((a, b) => b.distance - a.distance)
      .slice(0, 5);
    
    setLeaderboard(newLeaderboard);
  };

  const isNewHighScore = (distance: number): boolean => {
    if (leaderboard.length < 5) return true;
    return distance > leaderboard[leaderboard.length - 1].distance;
  };

  const getBestDistance = (): number => {
    if (leaderboard.length === 0) return 0;
    return leaderboard[0].distance;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950">
      {/* Animated background stars effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="stars"></div>
        <div className="stars2"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {gameState === 'menu' && (
          <MainMenu
            onPlay={handlePlayGame}
            onViewLeaderboard={handleViewLeaderboard}
            isSoundEnabled={isSoundEnabled}
            onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)}
          />
        )}

        {gameState === 'playing' && (
          <GameplayScreen
            onPause={handlePauseGame}
            onGameOver={handleGameOver}
            isSoundEnabled={isSoundEnabled}
          />
        )}

        {gameState === 'paused' && (
          <PauseMenu
            onResume={handleResumeGame}
            onRestart={handlePlayGame}
            onHome={handleReturnToMenu}
          />
        )}

        {gameState === 'gameover' && (
          <GameOverScreen
            distance={currentStats.distance}
            bestDistance={getBestDistance()}
            isNewHighScore={isNewHighScore(currentStats.distance)}
            onRestart={handlePlayGame}
            onHome={handleReturnToMenu}
            onAddToLeaderboard={handleAddToLeaderboard}
          />
        )}

        {gameState === 'leaderboard' && (
          <LeaderboardScreen
            leaderboard={leaderboard}
            onBack={handleReturnToMenu}
          />
        )}
      </div>

      {/* Neon glow styles */}
      <style>{`
        @keyframes starfield {
          from { transform: translateY(0); }
          to { transform: translateY(-100%); }
        }
        
        .stars, .stars2 {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 200%;
          background: transparent;
        }
        
        .stars {
          background-image: 
            radial-gradient(2px 2px at 20px 30px, #eee, transparent),
            radial-gradient(2px 2px at 60px 70px, #fff, transparent),
            radial-gradient(1px 1px at 50px 50px, #ddd, transparent),
            radial-gradient(1px 1px at 130px 80px, #fff, transparent),
            radial-gradient(2px 2px at 90px 10px, #fff, transparent);
          background-repeat: repeat;
          background-size: 200px 200px;
          animation: starfield 50s linear infinite;
          opacity: 0.3;
        }
        
        .stars2 {
          background-image: 
            radial-gradient(1px 1px at 10px 10px, #eee, transparent),
            radial-gradient(1px 1px at 150px 150px, #fff, transparent),
            radial-gradient(1px 1px at 60px 170px, #ddd, transparent),
            radial-gradient(2px 2px at 175px 180px, #fff, transparent);
          background-repeat: repeat;
          background-size: 250px 250px;
          animation: starfield 100s linear infinite;
          opacity: 0.2;
        }
        
        .neon-text {
          text-shadow: 
            0 0 10px rgba(168, 85, 247, 0.8),
            0 0 20px rgba(168, 85, 247, 0.6),
            0 0 30px rgba(168, 85, 247, 0.4);
        }
        
        .neon-border {
          box-shadow: 
            0 0 10px rgba(168, 85, 247, 0.5),
            0 0 20px rgba(168, 85, 247, 0.3),
            inset 0 0 10px rgba(168, 85, 247, 0.2);
        }
        
        .neon-glow {
          box-shadow: 
            0 0 5px rgba(168, 85, 247, 0.5),
            0 0 10px rgba(168, 85, 247, 0.4),
            0 0 20px rgba(168, 85, 247, 0.3);
        }
      `}</style>
    </div>
  );
}
