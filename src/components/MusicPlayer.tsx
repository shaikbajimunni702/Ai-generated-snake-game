import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Radio } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "AUDIO_FEED_01.WAV",
    artist: "UNKNOWN_ORIGIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "CORRUPTED_SECTOR.DAT",
    artist: "SYS_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "NEURAL_LINK_TEST.MP3",
    artist: "SUBJECT_89",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
    };

    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - bounds.left) / bounds.width;
    audioRef.current.currentTime = percent * audioRef.current.duration;
  };

  return (
    <div className="bg-void border-2 border-magenta p-6 w-full max-w-sm border-glitch flex flex-col gap-6 relative">
      <div className="absolute -top-3 -left-3 bg-magenta text-void px-2 py-1 text-xl font-bold">
        [AUDIO_DECODER_V2.1]
      </div>
      
      <div className="flex items-center gap-4 mt-2">
        <div className="w-16 h-16 border-2 border-cyan flex items-center justify-center bg-void">
          <Radio className="text-cyan w-8 h-8 animate-pulse" />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-magenta text-3xl font-bold truncate text-glitch-magenta glitch-anim" data-text={currentTrack.title}>
            {currentTrack.title}
          </h3>
          <p className="text-cyan text-xl truncate">SRC: {currentTrack.artist}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xl text-yellow mb-1">
          <span>DECRYPTING...</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div 
          className="h-6 border-2 border-cyan bg-void cursor-pointer relative"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-magenta transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t-2 border-cyan pt-4">
        <button 
          onClick={toggleMute}
          className="p-2 text-cyan hover:text-magenta hover:bg-cyan/20 transition-colors border-2 border-transparent hover:border-cyan"
        >
          {isMuted ? <VolumeX size={32} /> : <Volume2 size={32} />}
        </button>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handlePrev}
            className="p-2 text-magenta hover:text-cyan hover:bg-magenta/20 transition-colors border-2 border-transparent hover:border-magenta"
          >
            <SkipBack size={36} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-16 h-16 border-2 border-cyan bg-void flex items-center justify-center text-cyan hover:bg-cyan hover:text-void transition-colors"
          >
            {isPlaying ? <Pause size={36} /> : <Play size={36} className="ml-1" />}
          </button>
          
          <button 
            onClick={handleNext}
            className="p-2 text-magenta hover:text-cyan hover:bg-magenta/20 transition-colors border-2 border-transparent hover:border-magenta"
          >
            <SkipForward size={36} />
          </button>
        </div>
        
        <div className="w-12"></div>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        preload="metadata"
      />
    </div>
  );
}
