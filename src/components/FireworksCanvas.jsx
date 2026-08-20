import { useRef, useEffect, useCallback } from 'react';
import { ParticlePool, updateParticle, renderParticle } from '../utils/particles.js';
import { createRocket, createBurst, createTriBurst, spawnCrackleBurst } from '../utils/fireworks.js';
import { textToPoints, ensureFont } from '../utils/textToPoints.js';
import useAnimationFrame from '../hooks/useAnimationFrame.js';

const BURST_TYPES = ['crescent', 'willow', 'palm', 'ring', 'crackle'];

function drawSkyline(ctx, width, height, glowR, glowG, glowB, glowA) {
  const skylineHeight = height * 0.18;
  const skylineY = height - skylineHeight;
  const baseColor = '#0d1117';
  const unit = width / 1200;
  const hRatio = skylineHeight / 200;

  ctx.save();

  // Skyline base fill
  ctx.fillStyle = '#06090f';
  ctx.fillRect(0, skylineY, width, skylineHeight);

  ctx.fillStyle = baseColor;

  const drawBuilding = (x, y, w, h) => {
    ctx.fillRect(x * unit, skylineY + y * hRatio, w * unit, h * hRatio);
  };

  // Minar-e-Pakistan
  const minX = 180 * unit;
  const minBaseY = skylineY + skylineHeight;
  ctx.fillRect(minX - 3 * unit, minBaseY - 160 * hRatio, 6 * unit, 160 * hRatio);
  ctx.fillRect(minX - 12 * unit, minBaseY - 38 * hRatio, 24 * unit, 10 * hRatio);
  ctx.beginPath();
  ctx.ellipse(minX, minBaseY - 40 * hRatio, 6 * unit, 8 * hRatio, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(minX - 30 * unit, minBaseY - 15 * hRatio, 60 * unit, 15 * hRatio);

  // Faisal Mosque
  const mosqueX = 550 * unit;
  ctx.beginPath();
  ctx.moveTo(mosqueX - 50 * unit, minBaseY);
  ctx.lineTo(mosqueX, minBaseY - 50 * hRatio);
  ctx.lineTo(mosqueX + 50 * unit, minBaseY);
  ctx.fill();
  ctx.fillRect(mosqueX - 55 * unit, minBaseY - 5 * hRatio, 110 * unit, 5 * hRatio);
  ctx.fillRect(mosqueX - 60 * unit, minBaseY - 65 * hRatio, 4 * unit, 65 * hRatio);
  ctx.beginPath();
  ctx.ellipse(mosqueX - 58 * unit, minBaseY - 68 * hRatio, 3 * unit, 5 * hRatio, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(mosqueX + 56 * unit, minBaseY - 65 * hRatio, 4 * unit, 65 * hRatio);
  ctx.beginPath();
  ctx.ellipse(mosqueX + 58 * unit, minBaseY - 68 * hRatio, 3 * unit, 5 * hRatio, 0, 0, Math.PI * 2);
  ctx.fill();

  // City buildings
  const buildings = [
    [30, 120, 25, 80], [60, 100, 20, 100], [85, 130, 30, 70],
    [120, 110, 18, 90], [145, 140, 22, 60],
    [250, 115, 28, 85], [285, 135, 20, 65], [310, 100, 15, 100],
    [330, 125, 25, 75], [365, 145, 18, 55], [390, 110, 22, 90],
    [650, 120, 22, 80], [680, 105, 18, 95], [705, 130, 28, 70],
    [740, 115, 15, 85], [760, 140, 20, 60],
    [830, 110, 25, 90], [860, 130, 20, 70], [890, 100, 18, 100],
    [915, 120, 30, 80], [955, 140, 22, 60], [985, 115, 15, 85],
    [1010, 135, 25, 65], [1045, 120, 20, 80], [1075, 145, 18, 55],
    [1100, 110, 22, 90], [1130, 130, 30, 70], [1165, 120, 20, 80],
  ];
  buildings.forEach(([bx, by, bw, bh]) => drawBuilding(bx, by, bw, bh));
  drawBuilding(450, 75, 10, 125);
  drawBuilding(1050, 80, 8, 120);

  // Dynamic glow from fireworks
  if (glowA > 0.01) {
    ctx.fillStyle = `rgba(${glowR},${glowG},${glowB},${glowA * 0.25})`;
    ctx.fillRect(0, skylineY, width, skylineHeight);

    // Water reflection
    ctx.save();
    ctx.globalAlpha = glowA * 0.12;
    ctx.scale(1, -0.35);
    ctx.translate(0, -(height + skylineHeight * 0.65));
    ctx.fillStyle = `rgb(${glowR},${glowG},${glowB})`;
    ctx.fillRect(0, skylineY, width, skylineHeight);
    ctx.restore();
  }

  // Water gradient
  const waterGrad = ctx.createLinearGradient(0, skylineY + skylineHeight * 0.9, 0, height);
  waterGrad.addColorStop(0, `rgba(${glowR},${glowG},${glowB},${glowA * 0.1})`);
  waterGrad.addColorStop(1, '#06090f');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, skylineY + skylineHeight * 0.9, width, skylineHeight * 0.1);

  ctx.restore();
}

export default function FireworksCanvas({
  audioRef,
  burstType,
  palette,
  burstSize,
  gravity,
  autoShow,
  setTextActive,
  setTextActiveRef,
}) {
  const canvasRef = useRef(null);
  const poolRef = useRef(new ParticlePool(5000));
  const rocketsRef = useRef([]);
  const textParticlesRef = useRef([]);
  const autoShowTimerRef = useRef(0);
  const dragRef = useRef(null);
  const glowRef = useRef({ r: 0, g: 200, b: 83, a: 0 });

  const handleTextIgnite = useCallback((text) => {
    if (!text || !canvasRef.current) return;

    // Wait for Orbitron font to load, then render
    ensureFont().then(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const points = textToPoints(text, w, h);
      const pool = poolRef.current;

      if (points.length === 0) return;

      // Clear old text particles
      textParticlesRef.current.forEach(p => pool.release(p));
      textParticlesRef.current = [];

      // Launch fireworks from bottom to each text point
      points.forEach((pt, i) => {
        const wave = Math.floor(i / 10);
        const delay = wave * 0.03;

        const launchX = w * 0.1 + Math.random() * w * 0.8;
        const launchY = h + 10;

        const p = pool.acquire({
          x: launchX,
          y: launchY,
          vx: (pt.x - launchX) * 0.012 + (Math.random() - 0.5) * 0.8,
          vy: -(14 + Math.random() * 5),
          life: 7,
          r: 0, g: 255, b: 136,
          color: 'rgb(0,255,136)',
          size: 5 + Math.random() * 2,
          type: 'textTarget',
          gravity: 0,
          drag: 0.993,
          decay: 0.0015,
          trailLength: 18,
          targetX: pt.x,
          targetY: pt.y,
        });
        if (p) {
          p._textDelay = delay;
          p._textTimer = 0;
          textParticlesRef.current.push(p);
        }
      });

      audioRef.current?.launchSound?.();
      setTextActive?.(true);
      setTextActiveRef?.(true);
    });
  }, [audioRef, setTextActive, setTextActiveRef]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const num = parseInt(e.key);
      if (num >= 1 && num <= 5) {
        window.dispatchEvent(new CustomEvent('change-burst-type', { detail: BURST_TYPES[num - 1] }));
      }
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        const w = window.innerWidth;
        const h = window.innerHeight;
        createTriBurst(poolRef.current, w / 2, h * 0.35, palette, { burstSize, gravity });
        audioRef.current?.explosionSound?.();
      }
      if (e.key === 'f' || e.key === 'F') {
        window.dispatchEvent(new CustomEvent('toggle-auto-show'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [palette, burstSize, gravity, audioRef]);

  // Sky text event
  useEffect(() => {
    const onIgnite = (e) => handleTextIgnite(e.detail);
    window.addEventListener('ignite-sky-text', onIgnite);
    return () => window.removeEventListener('ignite-sky-text', onIgnite);
  }, [handleTextIgnite]);

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Click to launch
  const handleCanvasClick = useCallback((e) => {
    if (dragRef.current?.active) return;
    const x = e.clientX;
    const y = e.clientY;
    const rocket = createRocket(poolRef.current, x, x, y * 0.7, palette, { burstSize, gravity, burstType });
    if (rocket) {
      rocketsRef.current.push(rocket);
      audioRef.current?.launchSound?.();
    }
  }, [palette, burstSize, gravity, burstType, audioRef]);

  // Drag to rapid-fire
  const handleMouseDown = useCallback((e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, active: false };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!dragRef.current) return;
    if (Math.abs(e.clientX - dragRef.current.x) + Math.abs(e.clientY - dragRef.current.y) > 12) {
      dragRef.current.active = true;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
      const rocket = createRocket(poolRef.current, e.clientX, e.clientX + (Math.random() - 0.5) * 40, e.clientY * 0.6, palette, {
        burstSize: Math.floor(burstSize * 0.3),
        gravity,
        burstType,
      });
      if (rocket) {
        rocketsRef.current.push(rocket);
        audioRef.current?.launchSound?.();
      }
    }
  }, [palette, burstSize, gravity, burstType, audioRef]);

  const handleMouseUp = useCallback(() => { dragRef.current = null; }, []);

  // Touch support
  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      const rocket = createRocket(poolRef.current, touch.clientX, touch.clientX, touch.clientY * 0.7, palette, { burstSize, gravity, burstType });
      if (rocket) {
        rocketsRef.current.push(rocket);
        audioRef.current?.launchSound?.();
      }
    }
  }, [palette, burstSize, gravity, burstType, audioRef]);

  // Attach DOM listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onClick = (e) => { if (e.target === canvas) handleCanvasClick(e); };
    const onDown = (e) => { if (e.target === canvas) handleMouseDown(e); };
    const onMove = (e) => handleMouseMove(e);
    const onUp = () => handleMouseUp();
    const onTouch = (e) => { if (e.target === canvas) handleTouchStart(e); };

    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onTouch, { passive: false });

    return () => {
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('touchstart', onTouch);
    };
  }, [handleCanvasClick, handleMouseDown, handleMouseMove, handleMouseUp, handleTouchStart]);

  // Main render loop - NO React state updates here
  useAnimationFrame((dt) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Semi-transparent fill for trail fade effect
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(6, 9, 15, 0.2)';
    ctx.fillRect(0, 0, w, h);

    // Redraw skyline each frame (it's lightweight)
    const glow = glowRef.current;
    drawSkyline(ctx, w, h, glow.r, glow.g, glow.b, glow.a);

    // Switch to additive blending for bright particles
    ctx.globalCompositeOperation = 'lighter';

    // Auto-show mode
    if (autoShow) {
      autoShowTimerRef.current += dt;
      if (autoShowTimerRef.current > 0.5 + Math.random() * 0.5) {
        autoShowTimerRef.current = 0;
        const rx = w * 0.1 + Math.random() * w * 0.8;
        const ry = h * 0.1 + Math.random() * h * 0.45;
        const rocket = createRocket(poolRef.current, rx, rx, ry, palette, { burstSize, gravity });
        if (rocket) {
          rocketsRef.current.push(rocket);
          audioRef.current?.launchSound?.();
        }
      }
    }

    // Update rockets
    const toRemove = [];
    for (let i = 0; i < rocketsRef.current.length; i++) {
      const r = rocketsRef.current[i];
      if (!r.alive) { toRemove.push(i); continue; }
      updateParticle(r, dt);
      renderParticle(ctx, r);

      if (r.targetX !== null && r.targetY !== null) {
        const dist = Math.hypot(r.targetX - r.x, r.targetY - r.y);
        const speed = Math.hypot(r.vx, r.vy);
        if (dist < 20 || speed < 1) {
          createBurst(poolRef.current, r.x, r.y, r._burstType || 'random', r._palette || palette, {
            burstSize: r._burstSize || burstSize,
            gravity: r._gravity || gravity,
          });
          audioRef.current?.explosionSound?.();
          if (r._burstType === 'crackle' || Math.random() < 0.3) {
            setTimeout(() => audioRef.current?.crackleSound?.(), 100 + Math.random() * 200);
          }
          poolRef.current.release(r);
          toRemove.push(i);
        }
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) {
      rocketsRef.current.splice(toRemove[i], 1);
    }

    // Calculate dominant glow color (no React state)
    let tR = 0, tG = 0, tB = 0, cnt = 0;

    // Update all pool particles
    poolRef.current.forEach((p) => {
      if (p.type === 'textTarget') return;
      updateParticle(p, dt);
      renderParticle(ctx, p);

      if (p.alive && p.secondaryBurst && p.type === 'crackle' && p.sparkTimer > 0.3 && Math.random() < 0.08) {
        spawnCrackleBurst(poolRef.current, p.x, p.y, palette, { gravity });
        p.secondaryBurst = false;
        audioRef.current?.crackleSound?.();
      }
      if (p.alive && p.secondaryBurst && p.type === 'spark' && p.life / p.maxLife < 0.5 && Math.random() < 0.05) {
        spawnCrackleBurst(poolRef.current, p.x, p.y, palette, { gravity });
        p.secondaryBurst = false;
      }

      if (p.alive) { tR += p.r; tG += p.g; tB += p.b; cnt++; }
    });

    // Smooth glow update (ref, not state)
    if (cnt > 0) {
      const a = Math.min(1, cnt / 200);
      glow.r += (Math.floor(tR / cnt) - glow.r) * 0.05;
      glow.g += (Math.floor(tG / cnt) - glow.g) * 0.05;
      glow.b += (Math.floor(tB / cnt) - glow.b) * 0.05;
      glow.a += (a - glow.a) * 0.05;
    } else {
      glow.a *= 0.98;
    }

    // Text particles — bright neon green, large and clear
    const tp = textParticlesRef.current;
    for (let i = tp.length - 1; i >= 0; i--) {
      const p = tp[i];
      if (!p.alive) { tp.splice(i, 1); continue; }
      p._textTimer = (p._textTimer || 0) + dt;

      if (p._textTimer < p._textDelay) { continue; }

      if (!p.arrived) {
        updateParticle(p, dt);
      } else {
        const elapsed = p._textTimer - p._textDelay;

        if (elapsed < 6.5) {
          // Holding phase — locked in place, gentle sparkle
          p.x += (p.targetX - p.x) * 0.3;
          p.y += (p.targetY - p.y) * 0.3;
          p.vx = 0;
          p.vy = 0;
          // Tiny twinkle
          if (Math.random() < 0.03) {
            p.x += (Math.random() - 0.5) * 0.8;
            p.y += (Math.random() - 0.5) * 0.8;
          }
        } else if (elapsed < 7) {
          // Wobble phase — particles start to shake loose
          if (!p._dissolveStarted) {
            p._dissolveStarted = true;
            const angle = Math.random() * Math.PI * 2;
            const push = 1.5 + Math.random() * 2.5;
            p.vx = Math.cos(angle) * push;
            p.vy = Math.sin(angle) * push - 1;
            p.gravity = 0.02;
            p.drag = 0.98;
            p.decay = 0.012;
          }
          updateParticle(p, dt);
        } else {
          // Scatter phase — drifting away, fading fast
          p.gravity = 0.04;
          p.drag = 0.99;
          p.decay = 0.015;
          updateParticle(p, dt);
        }
      }

      if (p.alive) {
        const alpha = Math.max(0, p.life / p.maxLife);
        const sz = p.size * (0.6 + alpha * 0.4);

        // Wide glow halo
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz * 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,255,136,${alpha * 0.06})`;
        ctx.fill();

        // Mid glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,255,136,${alpha * 0.15})`;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180,255,210,${alpha})`;
        ctx.fill();

        // White hot center
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85})`;
        ctx.fill();
      }
    }
  });

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full cursor-crosshair"
      style={{ touchAction: 'none' }}
    />
  );
}
