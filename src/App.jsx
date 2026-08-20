import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import FireworksCanvas from './components/FireworksCanvas.jsx';
import TopBar from './components/TopBar.jsx';
import BottomDock from './components/BottomDock.jsx';
import SkyTextWriter from './components/SkyTextWriter.jsx';
import SkylineSVG from './components/SkylineSVG.jsx';
import useFireworksAudio from './hooks/useFireworksAudio.js';

function generateStars(count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * 100,
      y: Math.random() * 60,
      size: ['star--sm', 'star--md', 'star--lg'][Math.floor(Math.random() * 3)],
      twinkle: ['star--t1', 'star--t2', 'star--t3'][Math.floor(Math.random() * 3)],
      delay: Math.random() * 5,
    });
  }
  return stars;
}

export default function App() {
  const [palette, setPalette] = useState('pakEmerald');
  const [burstType, setBurstType] = useState('crescent');
  const [burstSize, setBurstSize] = useState(120);
  const [gravity, setGravity] = useState(0.05);
  const [autoShow, setAutoShow] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const setTextActive = () => {};

  const stars = useMemo(() => generateStars(80), []);

  const audio = useFireworksAudio();
  const audioRef = useRef(audio);
  const setTextActiveRef = useRef(setTextActive);

  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);

  useEffect(() => {
    const handleBurstChange = (e) => setBurstType(e.detail);
    const handleAutoShow = () => setAutoShow(prev => !prev);
    window.addEventListener('change-burst-type', handleBurstChange);
    window.addEventListener('toggle-auto-show', handleAutoShow);
    return () => {
      window.removeEventListener('change-burst-type', handleBurstChange);
      window.removeEventListener('toggle-auto-show', handleAutoShow);
    };
  }, []);

  const handleCapture = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    const dpr = window.devicePixelRatio || 1;
    tempCtx.scale(dpr, dpr);

    tempCtx.drawImage(canvas, 0, 0, canvas.width / dpr, canvas.height / dpr);

    tempCtx.globalCompositeOperation = 'source-over';
    tempCtx.font = `bold ${14 * dpr}px 'Orbitron', sans-serif`;
    tempCtx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    tempCtx.textAlign = 'right';
    tempCtx.textBaseline = 'bottom';
    tempCtx.fillText('Jashan-e-Azadi | 14 August', canvas.width - 20 * dpr, canvas.height - 15 * dpr);

    const link = document.createElement('a');
    link.download = `jashan-e-azadi-${Date.now()}.png`;
    link.href = tempCanvas.toDataURL('image/png', 1.0);
    link.click();
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-midnight-deep">
      {/* Animated star field */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {stars.map((s, i) => (
          <span
            key={i}
            className={`star ${s.size} ${s.twinkle}`}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Skyline SVG (hidden, rendered to canvas) */}
      <div className="absolute inset-0 pointer-events-none opacity-0">
        <SkylineSVG />
      </div>

      {/* Main fireworks canvas */}
      <FireworksCanvas
        audioRef={audioRef}
        burstType={burstType}
        palette={palette}
        burstSize={burstSize}
        gravity={gravity}
        autoShow={autoShow}
        setTextActive={setTextActive}
        setTextActiveRef={setTextActiveRef}
      />

      {/* Vignette overlay */}
      <div className="vignette z-10" />

      {/* UI Overlay */}
      <TopBar
        autoShow={autoShow}
        setAutoShow={setAutoShow}
        volume={audio.volume}
        setVolume={audio.setVolume}
        muted={audio.muted}
        toggleMute={audio.toggleMute}
      />

      <SkyTextWriter />

      <BottomDock
        palette={palette}
        setPalette={setPalette}
        burstType={burstType}
        setBurstType={setBurstType}
        burstSize={burstSize}
        setBurstSize={setBurstSize}
        gravity={gravity}
        setGravity={setGravity}
        onCapture={handleCapture}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Keyboard hints - desktop only */}
      <div className="absolute bottom-3 left-3 z-30 hidden lg:block animate-fade-in" style={{ animationDelay: '0.8s' }}>
        <div className="glass rounded-xl px-3.5 py-2.5 space-y-1.5">
          <p className="text-[9px] text-white/20 font-bold tracking-[0.18em] uppercase mb-1.5">Controls</p>
          {[
            ['1-5', 'Switch type'],
            ['Space', 'Tri-burst'],
            ['F', 'Grand finale'],
            ['Click', 'Launch'],
            ['Drag', 'Rapid fire'],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center gap-2 text-[10px]">
              <span className="kbd-key">{key}</span>
              <span className="text-white/18">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
