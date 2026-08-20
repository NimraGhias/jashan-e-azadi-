import { useState } from 'react';
import { Maximize, Minimize, Volume2, VolumeX, Zap, Radio } from 'lucide-react';

export default function TopBar({ autoShow, setAutoShow, volume, setVolume, muted, toggleMute }) {
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setFullscreen(false));
    }
  };

  return (
    <header className="absolute top-0 left-0 right-0 z-50 animate-slide-in-top">
      <div className="glass-bright rounded-b-2xl mx-2 sm:mx-4 mt-2 sm:mt-3 overflow-hidden relative">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 relative z-10">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald/8 border border-emerald/15 overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-5.5 sm:h-5.5 relative z-10" fill="none">
                <path d="M12.5 2C8 2 5 6 5 11c0 3.5 2 6.5 5 8v3l2.5-2L15 22v-3c3-1.5 5-4.5 5-8 0-5-3-9-7.5-9z" fill="#00c853" opacity="0.9"/>
                <polygon points="16,5 16.8,7.5 19.5,7.5 17.3,9 18.1,11.5 16,10 13.9,11.5 14.7,9 12.5,7.5 15.2,7.5" fill="#fff" transform="scale(0.55) translate(14, 1)"/>
              </svg>
            </div>
            <div>
              <h1 className="font-display text-sm sm:text-base font-bold neon-text select-none leading-tight">
                JASHAN-E-AZADI
              </h1>
              <p className="text-[9px] sm:text-[10px] text-white/20 font-medium tracking-[0.25em] uppercase">
                14 August Celebration
              </p>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Grand Finale */}
            <button
              onClick={() => setAutoShow(!autoShow)}
              className={`group relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                autoShow
                  ? 'bg-emerald/15 text-emerald-glow border border-emerald/25 neon-badge animate-pulse-glow'
                  : 'glass glass-hover text-white/45 hover:text-white/85'
              }`}
              title="Grand Finale (F)"
            >
              {autoShow ? (
                <Radio className="w-3.5 h-3.5 animate-pulse" />
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{autoShow ? 'LIVE' : 'Finale'}</span>
            </button>

            {/* Divider */}
            <div className="w-px h-5 bg-gradient-to-b from-transparent via-white/10 to-transparent hidden sm:block" />

            {/* Volume */}
            <div className="flex items-center gap-1.5 glass rounded-xl px-2.5 py-1.5">
              <button
                onClick={toggleMute}
                className="text-white/35 hover:text-emerald-glow transition-colors duration-200 cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-14 sm:w-20"
              />
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-gradient-to-b from-transparent via-white/10 to-transparent hidden sm:block" />

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="glass glass-hover rounded-xl p-2 text-white/35 hover:text-emerald-glow transition-all duration-200 cursor-pointer"
              title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom accent line */}
        <div className="h-px gradient-accent" />
      </div>
    </header>
  );
}
