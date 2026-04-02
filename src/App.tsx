import React from 'react';
import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-void crt text-cyan font-digital flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="static-noise"></div>
      
      <div className="absolute top-4 left-4 z-20">
        <h1 className="text-3xl font-bold text-glitch-cyan glitch-anim screen-tear" data-text="SYS_OVERRIDE // TERM_0x0A">
          SYS_OVERRIDE // TERM_0x0A
        </h1>
        <p className="text-magenta text-xl animate-pulse mt-1">STATUS: COMPROMISED</p>
      </div>

      <div className="z-10 flex flex-col xl:flex-row items-center justify-center gap-16 w-full max-w-6xl mt-16 screen-tear">
        
        {/* Left side: Game */}
        <div className="flex-1 flex justify-center xl:justify-end w-full">
          <SnakeGame />
        </div>

        {/* Right side: Music Player */}
        <div className="flex-1 flex justify-center xl:justify-start w-full">
          <MusicPlayer />
        </div>

      </div>
    </div>
  );
}
