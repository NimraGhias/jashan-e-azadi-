import { Palette, Download, ChevronUp, ChevronDown, Sparkles, Wind, Circle } from 'lucide-react';

const PALETTES = [
  { id: 'pakEmerald', label: 'Pak Emerald', colors: ['#00c853', '#ffffff'] },
  { id: 'cyberpunk', label: 'Cyberpunk', colors: ['#ff00ff', '#00ffff'] },
  { id: 'chamakGold', label: 'Chamak Gold', colors: ['#ffd700', '#ff9500'] },
  { id: 'rainbow', label: 'Rainbow', colors: ['#ff0000', '#ffff00', '#00ff00', '#0000ff', '#8b00ff'] },
];

const BURST_TYPES = [
  { id: 'crescent', label: 'Crescent', desc: 'Moon & Star' },
  { id: 'willow', label: 'Willow', desc: 'Drooping Trails' },
  { id: 'palm', label: 'Palm', desc: 'Golden Burst' },
  { id: 'ring', label: 'Ring', desc: 'Concentric Rings' },
  { id: 'crackle', label: 'Crackle', desc: 'Glitter Storm' },
];

export default function BottomDock({
  palette,
  setPalette,
  burstType,
  setBurstType,
  burstSize,
  setBurstSize,
  gravity,
  setGravity,
  onCapture,
  collapsed,
  setCollapsed,
}) {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-50 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="mx-auto flex items-center gap-1.5 glass-bright rounded-t-xl px-4 py-1.5 text-white/25 hover:text-white/50 transition-all duration-300 sm:hidden cursor-pointer"
      >
        {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        <span className="text-[9px] tracking-[0.15em] uppercase font-semibold">Controls</span>
      </button>

      <div className={`glass-bright mx-2 sm:mx-4 mb-2 sm:mb-3 rounded-2xl overflow-hidden transition-all duration-400 ease-out relative ${collapsed ? 'max-h-0 opacity-0 mb-0 mx-0 sm:mx-0' : 'max-h-[320px] opacity-100'}`}>
        <div className="px-4 py-3 sm:px-5 sm:py-4 space-y-3 relative z-10">

          {/* Section: Color Palette */}
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <div className="flex items-center justify-center w-5 h-5 rounded-md bg-emerald/8">
                <Palette className="w-2.5 h-2.5 text-emerald/60" />
              </div>
              <span className="text-[10px] text-white/25 font-bold tracking-[0.18em] uppercase">Palette</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPalette(p.id)}
                  className={`group flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-250 cursor-pointer ${
                    palette === p.id
                      ? 'glass-bright text-white border border-emerald/20 shadow-lg shadow-emerald/5'
                      : 'text-white/35 hover:text-white/65 hover:bg-white/4 border border-transparent'
                  }`}
                >
                  <span className="flex -space-x-1">
                    {p.colors.slice(0, 3).map((c, i) => (
                      <span
                        key={i}
                        className={`palette-swatch ${palette === p.id ? 'active' : ''}`}
                        style={{
                          backgroundColor: c,
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          border: `2px solid ${palette === p.id ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'}`,
                          boxShadow: palette === p.id ? `0 0 6px ${c}40` : 'none',
                          transition: 'all 0.2s',
                          transform: palette === p.id ? 'scale(1.1)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </span>
                  <span className="hidden sm:inline text-[11px]">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

          {/* Section: Burst Type */}
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <div className="flex items-center justify-center w-5 h-5 rounded-md bg-emerald/8">
                <Sparkles className="w-2.5 h-2.5 text-emerald/60" />
              </div>
              <span className="text-[10px] text-white/25 font-bold tracking-[0.18em] uppercase">Burst Type</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {BURST_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setBurstType(t.id)}
                  className={`group flex flex-col items-center gap-0.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-250 min-w-[65px] cursor-pointer ${
                    burstType === t.id
                      ? 'glass-bright text-emerald-glow border border-emerald/20 shadow-lg shadow-emerald/8'
                      : 'text-white/35 hover:text-white/65 hover:bg-white/4 border border-transparent'
                  }`}
                >
                  <span className="text-[11px] font-bold">{t.label}</span>
                  <span className="text-[8px] text-white/15 group-hover:text-white/25 hidden sm:block">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

          {/* Section: Parameters + Capture */}
          <div className="flex items-end gap-4 sm:gap-6 flex-wrap">
            <div className="flex-1 min-w-[140px] sm:min-w-[200px]">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="flex items-center justify-center w-5 h-5 rounded-md bg-emerald/8">
                  <Circle className="w-2.5 h-2.5 text-emerald/60" />
                </div>
                <span className="text-[10px] text-white/25 font-bold tracking-[0.18em] uppercase">Burst Size</span>
                <span className="ml-auto text-[10px] text-emerald/50 tabular-nums font-semibold">{burstSize}</span>
              </div>
              <input
                type="range"
                min="10"
                max="300"
                value={burstSize}
                onChange={(e) => setBurstSize(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="flex-1 min-w-[140px] sm:min-w-[200px]">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="flex items-center justify-center w-5 h-5 rounded-md bg-emerald/8">
                  <Wind className="w-2.5 h-2.5 text-emerald/60" />
                </div>
                <span className="text-[10px] text-white/25 font-bold tracking-[0.18em] uppercase">Gravity</span>
                <span className="ml-auto text-[10px] text-emerald/50 tabular-nums font-semibold">{gravity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.3"
                step="0.01"
                value={gravity}
                onChange={(e) => setGravity(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <button
              onClick={onCapture}
              className="group flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold glass glass-hover text-white/50 hover:text-emerald-glow transition-all duration-250 cursor-pointer"
              title="Capture Wallpaper (PNG)"
            >
              <Download className="w-3.5 h-3.5 group-hover:scale-110 transition-transform duration-200" />
              <span className="hidden sm:inline">Capture</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
