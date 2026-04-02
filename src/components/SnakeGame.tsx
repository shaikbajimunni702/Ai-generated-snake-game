import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Activity, Play, RotateCcw, AlertTriangle } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 60;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  
  const directionRef = useRef(direction);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
    setHasStarted(true);
    containerRef.current?.focus();
  };

  const startGame = () => {
    if (!hasStarted) {
      resetGame();
    } else {
      setIsPaused(false);
    }
    containerRef.current?.focus();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) resetGame();
        else setIsPaused(p => !p);
        return;
      }

      if (isPaused || gameOver) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, gameOver]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [isPaused, gameOver, food, generateFood]);

  return (
    <div 
      className="flex flex-col items-center gap-6 outline-none relative"
      tabIndex={0}
      ref={containerRef}
    >
      <div className="absolute -top-3 -right-3 bg-cyan text-void px-2 py-1 text-xl font-bold z-10">
        [ENTITY_TRACKER_V1.0]
      </div>

      <div className="flex items-center justify-between w-full max-w-[400px] px-4 py-3 bg-void border-2 border-cyan border-glitch-alt">
        <div className="flex items-center gap-3">
          <Activity className="text-cyan w-8 h-8 animate-pulse" />
          <span 
            className="text-cyan text-4xl font-bold text-glitch-cyan glitch-anim tracking-widest"
            data-text={score.toString().padStart(4, '0')}
          >
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="text-magenta text-2xl uppercase tracking-widest">
          {gameOver ? 'ERR_CRITICAL' : isPaused && hasStarted ? 'SYS_HALT' : 'TRACKING'}
        </div>
      </div>

      <div className="relative bg-void border-2 border-cyan p-2 border-glitch-alt">
        <div 
          className="grid bg-void border border-cyan/30"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: '400px',
            height: '400px'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const snakeIndex = snake.findIndex(segment => segment.x === x && segment.y === y);
            const isSnakeHead = snakeIndex === 0;
            const isSnakeBody = snakeIndex > 0;
            const isFood = food.x === x && food.y === y;

            let cellClasses = "w-full h-full border border-cyan/[0.1] ";
            let cellStyle = {};

            if (isSnakeHead) {
              cellClasses += "bg-cyan z-10";
            } else if (isSnakeBody) {
              const opacity = Math.max(0.3, 1 - (snakeIndex / snake.length));
              cellClasses += "bg-cyan";
              cellStyle = { opacity: opacity };
            } else if (isFood) {
              cellClasses += "bg-magenta animate-pulse";
            }

            return (
              <div 
                key={i} 
                className={cellClasses}
                style={cellStyle}
              />
            );
          })}
        </div>

        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-void/90 flex flex-col items-center justify-center z-20 border-4 border-magenta m-2">
            {gameOver ? (
              <div className="text-center mb-6">
                <AlertTriangle className="w-16 h-16 text-yellow mx-auto mb-4 animate-pulse" />
                <h2 className="text-5xl font-bold text-magenta text-glitch-magenta mb-4 glitch-anim" data-text="CONNECTION LOST">CONNECTION LOST</h2>
                <p className="text-cyan text-3xl">BIOMASS: {score}</p>
              </div>
            ) : !hasStarted ? (
              <div className="text-center mb-6">
                <h2 className="text-5xl font-bold text-cyan text-glitch-cyan mb-4 glitch-anim" data-text="INITIALIZE">INITIALIZE</h2>
                <p className="text-magenta text-xl mb-1">INPUT: [W,A,S,D] OR [ARROWS]</p>
                <p className="text-magenta text-xl">INTERRUPT: [SPACE]</p>
              </div>
            ) : (
              <div className="text-center mb-6">
                <h2 className="text-5xl font-bold text-yellow mb-4 glitch-anim" data-text="SYSTEM HALTED">SYSTEM HALTED</h2>
              </div>
            )}
            
            <button
              onClick={gameOver ? resetGame : startGame}
              className="flex items-center gap-2 px-6 py-3 bg-void border-2 border-cyan text-cyan font-bold hover:bg-cyan hover:text-void transition-colors text-xl"
            >
              {gameOver ? <RotateCcw size={24} /> : <Play size={24} />}
              {gameOver ? 'REBOOT_SYS' : !hasStarted ? 'EXECUTE' : 'RESUME_OP'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
