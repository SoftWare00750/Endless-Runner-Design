import { useState, useEffect, useRef, useCallback } from 'react';
import { Pause, Zap, ArrowUp, ArrowDown, Shield, Magnet, TrendingUp } from 'lucide-react';
import { GameStats } from '../App';

interface GameplayScreenProps {
  onPause: () => void;
  onGameOver: (stats: GameStats) => void;
  isSoundEnabled: boolean;
}

type ObstacleType = 'normal' | 'jump' | 'slide';
type PlayerAction = 'running' | 'jumping' | 'sliding';
type PowerUpType = 'shield' | 'magnet' | 'multiplier';

interface Obstacle {
  id: number;
  lane: number;
  position: number; // Y position from bottom in pixels
  type: ObstacleType;
}

interface EnergyOrb {
  id: number;
  lane: number;
  position: number;
  collected: boolean;
}

interface PowerUp {
  id: number;
  lane: number;
  position: number;
  type: PowerUpType;
  collected: boolean;
}

interface ActivePowerUp {
  type: PowerUpType;
  endTime: number;
}

// Game constants
const LANES = 3;
const LANE_WIDTH = 100;
const GAME_HEIGHT = 600;
const PLAYER_Y = 80;
const BASE_SPEED = 4;
const SPEED_INCREMENT = 0.001;
const MAX_SPEED = 10;
const SPAWN_Y = GAME_HEIGHT;
const MIN_SPAWN_INTERVAL = 1000; // ms
const MAX_SPAWN_INTERVAL = 2000; // ms
const MIN_ORB_INTERVAL = 1500;
const MAX_ORB_INTERVAL = 3000;
const MIN_POWERUP_INTERVAL = 8000;
const MAX_POWERUP_INTERVAL = 15000;
const COLLISION_THRESHOLD = 40;
const COLLECTION_THRESHOLD = 50;
const ENERGY_PER_ORB = 25;
const DASH_DURATION = 3000;
const JUMP_DURATION = 400;
const SLIDE_DURATION = 400;
const SHIELD_DURATION = 5000;
const MAGNET_DURATION = 7000;
const MULTIPLIER_DURATION = 6000;
const MAGNET_RANGE = 150;

export function GameplayScreen({ onPause, onGameOver, isSoundEnabled }: GameplayScreenProps) {
  const [distance, setDistance] = useState(0);
  const [score, setScore] = useState(0);
  const [currentLane, setCurrentLane] = useState(1);
  const [playerAction, setPlayerAction] = useState<PlayerAction>('running');
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [energyOrbs, setEnergyOrbs] = useState<EnergyOrb[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);
  const [speed, setSpeed] = useState(BASE_SPEED);
  const [energyLevel, setEnergyLevel] = useState(0);
  const [isDashing, setIsDashing] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  const gameLoopRef = useRef<number>();
  const lastUpdateRef = useRef<number>(Date.now());
  const nextObstacleSpawnRef = useRef<number>(Date.now() + MIN_SPAWN_INTERVAL);
  const nextOrbSpawnRef = useRef<number>(Date.now() + MIN_ORB_INTERVAL);
  const nextPowerUpSpawnRef = useRef<number>(Date.now() + MIN_POWERUP_INTERVAL);
  const obstacleIdRef = useRef(0);
  const orbIdRef = useRef(0);
  const powerUpIdRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const actionTimeoutRef = useRef<NodeJS.Timeout>();
  const dashTimeoutRef = useRef<NodeJS.Timeout>();

  // Check if a power-up is active
  const hasPowerUp = useCallback((type: PowerUpType): boolean => {
    return activePowerUps.some(p => p.type === type);
  }, [activePowerUps]);

  // Get remaining time for a power-up
  const getPowerUpTimeRemaining = useCallback((type: PowerUpType): number => {
    const powerUp = activePowerUps.find(p => p.type === type);
    if (!powerUp) return 0;
    return Math.max(0, Math.ceil((powerUp.endTime - Date.now()) / 1000));
  }, [activePowerUps]);

  // Player actions
  const jump = useCallback(() => {
    if (playerAction === 'running') {
      setPlayerAction('jumping');
      if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
      actionTimeoutRef.current = setTimeout(() => {
        setPlayerAction('running');
      }, JUMP_DURATION);
    }
  }, [playerAction]);

  const slide = useCallback(() => {
    if (playerAction === 'running') {
      setPlayerAction('sliding');
      if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
      actionTimeoutRef.current = setTimeout(() => {
        setPlayerAction('running');
      }, SLIDE_DURATION);
    }
  }, [playerAction]);

  const changeLane = useCallback((direction: number) => {
    setCurrentLane((prev) => Math.max(0, Math.min(LANES - 1, prev + direction)));
  }, []);

  const activateDash = useCallback(() => {
    if (energyLevel >= 100 && !isDashing) {
      setIsDashing(true);
      setEnergyLevel(0);
      if (dashTimeoutRef.current) clearTimeout(dashTimeoutRef.current);
      dashTimeoutRef.current = setTimeout(() => {
        setIsDashing(false);
      }, DASH_DURATION);
    }
  }, [energyLevel, isDashing]);

  const activatePowerUp = useCallback((type: PowerUpType) => {
    const now = Date.now();
    let duration = 0;
    
    switch (type) {
      case 'shield':
        duration = SHIELD_DURATION;
        break;
      case 'magnet':
        duration = MAGNET_DURATION;
        break;
      case 'multiplier':
        duration = MULTIPLIER_DURATION;
        break;
    }

    setActivePowerUps(prev => {
      // Remove existing power-up of same type and add new one
      const filtered = prev.filter(p => p.type !== type);
      return [...filtered, { type, endTime: now + duration }];
    });
  }, []);

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;
      
      switch (e.key) {
        case 'ArrowLeft':
          changeLane(-1);
          break;
        case 'ArrowRight':
          changeLane(1);
          break;
        case 'ArrowUp':
        case ' ':
          e.preventDefault();
          jump();
          break;
        case 'ArrowDown':
          slide();
          break;
        case 'Shift':
          activateDash();
          break;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isGameOver) return;
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || isGameOver) return;

      const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
      const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);

      if (absDeltaX > 50 && absDeltaX > absDeltaY) {
        // Horizontal swipe
        changeLane(deltaX > 0 ? 1 : -1);
      } else if (absDeltaY > 50 && absDeltaY > absDeltaX) {
        // Vertical swipe
        if (deltaY < 0) {
          jump();
        } else {
          slide();
        }
      } else if (absDeltaX < 20 && absDeltaY < 20) {
        // Tap
        jump();
      }

      touchStartRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [jump, slide, changeLane, activateDash, isGameOver]);

  // Spawn obstacle
  const spawnObstacle = useCallback(() => {
    const types: ObstacleType[] = ['normal', 'jump', 'slide'];
    const lane = Math.floor(Math.random() * LANES);
    const type = types[Math.floor(Math.random() * types.length)];

    const newObstacle: Obstacle = {
      id: obstacleIdRef.current++,
      lane,
      position: SPAWN_Y,
      type,
    };

    setObstacles((prev) => [...prev, newObstacle]);
    nextObstacleSpawnRef.current = Date.now() + MIN_SPAWN_INTERVAL + Math.random() * (MAX_SPAWN_INTERVAL - MIN_SPAWN_INTERVAL);
  }, []);

  // Spawn energy orb
  const spawnEnergyOrb = useCallback(() => {
    const lane = Math.floor(Math.random() * LANES);

    const newOrb: EnergyOrb = {
      id: orbIdRef.current++,
      lane,
      position: SPAWN_Y,
      collected: false,
    };

    setEnergyOrbs((prev) => [...prev, newOrb]);
    nextOrbSpawnRef.current = Date.now() + MIN_ORB_INTERVAL + Math.random() * (MAX_ORB_INTERVAL - MIN_ORB_INTERVAL);
  }, []);

  // Spawn power-up
  const spawnPowerUp = useCallback(() => {
    const lane = Math.floor(Math.random() * LANES);
    const types: PowerUpType[] = ['shield', 'magnet', 'multiplier'];
    const type = types[Math.floor(Math.random() * types.length)];

    const newPowerUp: PowerUp = {
      id: powerUpIdRef.current++,
      lane,
      position: SPAWN_Y,
      type,
      collected: false,
    };

    setPowerUps((prev) => [...prev, newPowerUp]);
    nextPowerUpSpawnRef.current = Date.now() + MIN_POWERUP_INTERVAL + Math.random() * (MAX_POWERUP_INTERVAL - MIN_POWERUP_INTERVAL);
  }, []);

  // Check collision
  const checkCollision = useCallback((obstacle: Obstacle): boolean => {
    // Invincible during dash or with shield
    if (isDashing || hasPowerUp('shield')) return false;

    const obstacleY = obstacle.position;
    const playerIsInLane = obstacle.lane === currentLane;

    // Check if obstacle is at player position
    if (playerIsInLane && obstacleY <= PLAYER_Y + COLLISION_THRESHOLD && obstacleY >= PLAYER_Y - COLLISION_THRESHOLD) {
      // Check if player performed correct action
      if (obstacle.type === 'normal') {
        return true; // Always collides with normal obstacles in same lane
      } else if (obstacle.type === 'jump' && playerAction !== 'jumping') {
        return true; // Must jump over jump obstacles
      } else if (obstacle.type === 'slide' && playerAction !== 'sliding') {
        return true; // Must slide under slide obstacles
      }
    }

    return false;
  }, [currentLane, playerAction, isDashing, hasPowerUp]);

  // Main game loop
  useEffect(() => {
    if (isGameOver) return;

    const gameLoop = () => {
      const now = Date.now();
      const deltaTime = now - lastUpdateRef.current;
      lastUpdateRef.current = now;

      // Update active power-ups (remove expired ones)
      setActivePowerUps(prev => prev.filter(p => p.endTime > now));

      // Update speed
      setSpeed((prev) => Math.min(MAX_SPEED, prev + SPEED_INCREMENT * deltaTime));

      // Calculate score multiplier
      const scoreMultiplier = (isDashing ? 2 : 1) * (hasPowerUp('multiplier') ? 3 : 1);

      // Update distance and score
      const distanceIncrement = speed * (deltaTime / 16);
      setDistance((prev) => prev + distanceIncrement);
      setScore((prev) => prev + scoreMultiplier * Math.floor(distanceIncrement));

      // Spawn obstacles
      if (now >= nextObstacleSpawnRef.current) {
        spawnObstacle();
      }

      // Spawn energy orbs
      if (now >= nextOrbSpawnRef.current) {
        spawnEnergyOrb();
      }

      // Spawn power-ups
      if (now >= nextPowerUpSpawnRef.current && distance > 100) {
        spawnPowerUp();
      }

      // Update obstacles
      setObstacles((prev) => {
        const updated = prev.map((obs) => ({
          ...obs,
          position: obs.position - speed * (deltaTime / 16),
        }));

        // Check collisions
        for (const obs of updated) {
          if (checkCollision(obs)) {
            setIsGameOver(true);
            onGameOver({ distance: Math.floor(distance), energyLevel });
            return prev;
          }
        }

        // Remove off-screen obstacles
        return updated.filter((obs) => obs.position > -100);
      });

      // Update energy orbs
      setEnergyOrbs((prev) => {
        const updated = prev.map((orb) => ({
          ...orb,
          position: orb.position - speed * (deltaTime / 16),
        }));

        // Check collection
        for (const orb of updated) {
          if (!orb.collected) {
            let shouldCollect = false;
            
            // Normal collection - player in same lane
            if (orb.lane === currentLane &&
                orb.position <= PLAYER_Y + COLLECTION_THRESHOLD &&
                orb.position >= PLAYER_Y - COLLECTION_THRESHOLD) {
              shouldCollect = true;
            }
            
            // Magnet power-up - collect from nearby lanes
            if (hasPowerUp('magnet')) {
              const laneDistance = Math.abs(orb.lane - currentLane) * LANE_WIDTH;
              const verticalDistance = Math.abs(orb.position - PLAYER_Y);
              const totalDistance = Math.sqrt(laneDistance * laneDistance + verticalDistance * verticalDistance);
              
              if (totalDistance <= MAGNET_RANGE) {
                shouldCollect = true;
              }
            }
            
            if (shouldCollect) {
              orb.collected = true;
              setEnergyLevel((prev) => Math.min(100, prev + ENERGY_PER_ORB));
            }
          }
        }

        // Remove off-screen orbs
        return updated.filter((orb) => orb.position > -100);
      });

      // Update power-ups
      setPowerUps((prev) => {
        const updated = prev.map((powerUp) => ({
          ...powerUp,
          position: powerUp.position - speed * (deltaTime / 16),
        }));

        // Check collection
        for (const powerUp of updated) {
          if (!powerUp.collected &&
              powerUp.lane === currentLane &&
              powerUp.position <= PLAYER_Y + COLLECTION_THRESHOLD &&
              powerUp.position >= PLAYER_Y - COLLECTION_THRESHOLD) {
            powerUp.collected = true;
            activatePowerUp(powerUp.type);
          }
        }

        // Remove off-screen power-ups
        return updated.filter((powerUp) => powerUp.position > -100);
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [speed, distance, energyLevel, isDashing, isGameOver, currentLane, spawnObstacle, spawnEnergyOrb, spawnPowerUp, checkCollision, onGameOver, hasPowerUp, activatePowerUp]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
      if (dashTimeoutRef.current) clearTimeout(dashTimeoutRef.current);
    };
  }, []);

  const getLaneX = (lane: number) => {
    return (lane - 1) * LANE_WIDTH;
  };

  const getPowerUpIcon = (type: PowerUpType) => {
    switch (type) {
      case 'shield':
        return <Shield className="w-5 h-5 text-white" strokeWidth={2.5} />;
      case 'magnet':
        return <Magnet className="w-5 h-5 text-white" strokeWidth={2.5} />;
      case 'multiplier':
        return <TrendingUp className="w-5 h-5 text-white" strokeWidth={2.5} />;
    }
  };

  const getPowerUpColor = (type: PowerUpType) => {
    switch (type) {
      case 'shield':
        return 'from-blue-400 to-cyan-400';
      case 'magnet':
        return 'from-violet-400 to-purple-400';
      case 'multiplier':
        return 'from-amber-400 to-orange-400';
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Dash overlay */}
      {isDashing && (
        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/20 via-pink-500/20 to-purple-500/20 animate-pulse pointer-events-none z-10" />
      )}

      {/* Shield overlay */}
      {hasPowerUp('shield') && (
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 via-cyan-500/10 to-blue-500/10 pointer-events-none z-10" />
      )}

      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex-1" />

          {/* Distance */}
          <div className="text-center">
            <p className={`text-3xl font-bold ${isDashing ? 'text-yellow-400 neon-text' : 'text-white neon-text'}`}>
              {Math.floor(distance)}m
            </p>
          </div>

          {/* Pause */}
          <div className="flex-1 flex justify-end">
            <button
              onClick={onPause}
              className="p-3 rounded-full bg-slate-900/50 hover:bg-slate-800/70 transition-all neon-border"
              aria-label="Pause"
            >
              <Pause className="w-6 h-6 text-purple-400" />
            </button>
          </div>
        </div>

        {/* Energy bar */}
        <div className="max-w-md mx-auto mt-4">
          <div className="relative h-3 bg-slate-900/50 rounded-full overflow-hidden neon-border">
            <div
              className="absolute h-full bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 neon-glow transition-all duration-300"
              style={{ width: `${energyLevel}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <p className="text-purple-300/60 text-xs">ENERGY</p>
            {energyLevel >= 100 && (
              <button
                onClick={activateDash}
                className="text-yellow-400 text-xs font-bold flex items-center gap-1 animate-pulse"
              >
                <Zap className="w-3 h-3" />
                TAP OR SHIFT
              </button>
            )}
          </div>
        </div>

        {/* Active Power-ups */}
        {activePowerUps.length > 0 && (
          <div className="max-w-md mx-auto mt-3 flex gap-2 justify-center">
            {activePowerUps.map((powerUp) => (
              <div
                key={powerUp.type}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r ${getPowerUpColor(powerUp.type)} neon-glow`}
              >
                {getPowerUpIcon(powerUp.type)}
                <span className="text-white text-xs font-bold">
                  {getPowerUpTimeRemaining(powerUp.type)}s
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Game canvas */}
      <div className="absolute inset-0 flex items-end justify-center pb-32">
        <div className="relative" style={{ width: `${LANES * LANE_WIDTH}px`, height: `${GAME_HEIGHT}px` }}>
          {/* Lane dividers */}
          <div className="absolute inset-0 flex">
            {Array.from({ length: LANES }).map((_, i) => (
              <div key={i} className="flex-1 border-l border-r border-purple-500/20" />
            ))}
          </div>

          {/* Moving lines effect */}
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 h-1 bg-purple-500/30"
                style={{
                  top: `${((i * 12.5 + (distance * 0.5) % 100))}%`,
                }}
              />
            ))}
          </div>

          {/* Player */}
          <div
            className="absolute transition-all duration-200 ease-out"
            style={{
              left: `${getLaneX(currentLane) + LANE_WIDTH / 2 - 20}px`,
              bottom: `${PLAYER_Y}px`,
              transform: playerAction === 'jumping' ? 'translateY(-60px)' : playerAction === 'sliding' ? 'translateY(15px)' : 'translateY(0)',
            }}
          >
            <div
              className={`rounded-lg transition-all ${
                isDashing 
                  ? 'bg-gradient-to-br from-yellow-400 to-orange-500 neon-glow' 
                  : hasPowerUp('shield')
                  ? 'bg-gradient-to-br from-blue-400 to-cyan-400 neon-glow'
                  : 'bg-gradient-to-br from-purple-500 to-pink-500'
              }`}
              style={{
                width: '40px',
                height: playerAction === 'sliding' ? '24px' : '40px',
              }}
            />
            {/* Shield effect ring */}
            {hasPowerUp('shield') && (
              <div className="absolute inset-0 -m-2 rounded-full border-2 border-blue-400 animate-pulse" />
            )}
            {/* Magnet effect ring */}
            {hasPowerUp('magnet') && (
              <div className="absolute inset-0 -m-3 rounded-full border-2 border-purple-400 animate-ping" />
            )}
          </div>

          {/* Obstacles */}
          {obstacles.map((obstacle) => (
            <div
              key={obstacle.id}
              className="absolute transition-opacity"
              style={{
                left: `${getLaneX(obstacle.lane) + LANE_WIDTH / 2 - 20}px`,
                bottom: `${obstacle.position}px`,
              }}
            >
              {obstacle.type === 'normal' && (
                <div className="relative">
                  <div className="w-10 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg shadow-lg" />
                  <div className="absolute inset-0 bg-red-600/30 rounded-lg blur-md -z-10" />
                </div>
              )}
              {obstacle.type === 'jump' && (
                <div className="relative flex items-center justify-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-lg shadow-lg flex items-center justify-center">
                    <ArrowUp className="w-5 h-5 text-white" strokeWidth={3} />
                  </div>
                  <div className="absolute inset-0 bg-cyan-600/30 rounded-lg blur-md -z-10" />
                </div>
              )}
              {obstacle.type === 'slide' && (
                <div className="relative flex items-center justify-center" style={{ marginBottom: '35px' }}>
                  <div className="w-10 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg shadow-lg flex items-center justify-center">
                    <ArrowDown className="w-5 h-5 text-white" strokeWidth={3} />
                  </div>
                  <div className="absolute inset-0 bg-emerald-600/30 rounded-lg blur-md -z-10" />
                </div>
              )}
            </div>
          ))}

          {/* Energy orbs - now same color as player */}
          {energyOrbs.filter(orb => !orb.collected).map((orb) => (
            <div
              key={orb.id}
              className="absolute"
              style={{
                left: `${getLaneX(orb.lane) + LANE_WIDTH / 2 - 16}px`,
                bottom: `${orb.position}px`,
              }}
            >
              <div className="relative">
                <div className="absolute inset-0 w-8 h-8 rounded-full bg-purple-400/30 animate-ping" />
                <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 neon-glow animate-pulse" />
              </div>
            </div>
          ))}

          {/* Power-ups */}
          {powerUps.filter(p => !p.collected).map((powerUp) => (
            <div
              key={powerUp.id}
              className="absolute"
              style={{
                left: `${getLaneX(powerUp.lane) + LANE_WIDTH / 2 - 18}px`,
                bottom: `${powerUp.position}px`,
              }}
            >
              <div className="relative">
                <div className={`absolute inset-0 w-9 h-9 rounded-lg bg-gradient-to-br ${getPowerUpColor(powerUp.type)} opacity-30 blur-md animate-pulse`} />
                <div className={`relative w-9 h-9 rounded-lg bg-gradient-to-br ${getPowerUpColor(powerUp.type)} neon-glow flex items-center justify-center shadow-lg`}>
                  {getPowerUpIcon(powerUp.type)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      {distance < 50 && (
        <div className="absolute bottom-8 left-0 right-0 text-center z-20 px-4">
          <p className="text-purple-300/70 text-sm">
            Swipe ← → to change lanes • Swipe ↑ to jump • Swipe ↓ to slide
          </p>
          <p className="text-purple-300/50 text-xs mt-1">
            Collect purple orbs to fill energy • Grab power-ups for special abilities!
          </p>
        </div>
      )}
    </div>
  );
}
