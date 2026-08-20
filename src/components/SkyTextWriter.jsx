import { useState, useCallback } from 'react';
import { Send, Type } from 'lucide-react';

export default function SkyTextWriter() {
  const [text, setText] = useState('');
  const [active, setActive] = useState(false);

  const handleIgnite = useCallback(() => {
    if (!text.trim() || active) return;
    setActive(true);
    window.dispatchEvent(new CustomEvent('ignite-sky-text', { detail: text.trim() }));
    setTimeout(() => setActive(false), 8500);
  }, [text, active]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleIgnite();
    }
  }, [handleIgnite]);

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-40 bottom-[130px] sm:bottom-[150px] animate-fade-in-up"
      style={{ animationDelay: '0.3s' }}
    >
      <div className={`glass-bright rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 flex items-center gap-2.5 shadow-2xl shadow-black/40 transition-all duration-300 ${active ? 'glow-border active' : 'glow-border'}`}>
        {/* Icon */}
        <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-300 ${
          active
            ? 'bg-emerald/15 border border-emerald/25 animate-pulse-glow'
            : 'bg-emerald/8 border border-emerald/12'
        }`}>
          <Type className={`w-3.5 h-3.5 transition-colors duration-300 ${active ? 'text-emerald-glow' : 'text-emerald/60'}`} />
        </div>

        {/* Input */}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 12))}
          onKeyDown={handleKeyDown}
          placeholder="Write in the sky..."
          maxLength={12}
          className="bg-transparent text-sm text-white placeholder-white/20 outline-none w-28 sm:w-44 font-display font-medium tracking-wider"
        />

        {/* Ignite Button */}
        <button
          onClick={handleIgnite}
          disabled={!text.trim() || active}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-bold tracking-wider transition-all duration-250 cursor-pointer ${
            active
              ? 'bg-emerald/15 text-emerald-glow border border-emerald/25 animate-pulse-glow'
              : text.trim()
              ? 'bg-emerald/10 text-emerald-soft border border-emerald/15 hover:bg-emerald/20 hover:text-emerald-glow hover:border-emerald/30 hover:shadow-lg hover:shadow-emerald/10'
              : 'bg-white/3 text-white/12 border border-white/4 cursor-not-allowed'
          }`}
        >
          <Send className="w-3 h-3" />
          <span className="hidden sm:inline">{active ? 'LIVE' : 'IGNITE'}</span>
        </button>
      </div>
    </div>
  );
}
