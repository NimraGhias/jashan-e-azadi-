const POOL_SIZE = 5000;

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.life = 0;
    this.maxLife = 1;
    this.color = '#ffffff';
    this.r = 255;
    this.g = 255;
    this.b = 255;
    this.size = 2;
    this.type = 'spark';
    this.gravity = 0.05;
    this.drag = 0.99;
    this.decay = 0.015;
    this.trail = [];
    this.trailLength = 0;
    this.active = false;
    this.targetX = null;
    this.targetY = null;
    this.arrived = false;
    this.sparkTimer = 0;
    this.secondaryBurst = false;
    this.angle = 0;
    this.angularVel = 0;
    this.alive = false;
  }

  init(config) {
    this.x = config.x || 0;
    this.y = config.y || 0;
    this.vx = config.vx || 0;
    this.vy = config.vy || 0;
    this.life = config.life || 1;
    this.maxLife = this.life;
    this.r = config.r ?? 255;
    this.g = config.g ?? 255;
    this.b = config.b ?? 255;
    this.color = config.color || `rgb(${this.r},${this.g},${this.b})`;
    this.size = config.size || 2;
    this.type = config.type || 'spark';
    this.gravity = config.gravity ?? 0.05;
    this.drag = config.drag ?? 0.99;
    this.decay = config.decay ?? 0.015;
    this.trailLength = config.trailLength || 0;
    this.trail = [];
    this.active = true;
    this.targetX = config.targetX ?? null;
    this.targetY = config.targetY ?? null;
    this.arrived = false;
    this.sparkTimer = 0;
    this.secondaryBurst = config.secondaryBurst || false;
    this.angle = config.angle || 0;
    this.angularVel = config.angularVel || 0;
    this.alive = true;
    return this;
  }
}

class ParticlePool {
  constructor(size = POOL_SIZE) {
    this.pool = [];
    this.size = size;
    for (let i = 0; i < size; i++) {
      this.pool.push(new Particle());
    }
  }

  acquire(config) {
    for (let i = 0; i < this.pool.length; i++) {
      if (!this.pool[i].alive) {
        return this.pool[i].init(config);
      }
    }
    return null;
  }

  release(particle) {
    particle.alive = false;
    particle.active = false;
  }

  forEach(fn) {
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].alive) {
        fn(this.pool[i], i);
      }
    }
  }

  getActiveCount() {
    let count = 0;
    for (let i = 0; i < this.pool.length; i++) {
      if (this.pool[i].alive) count++;
    }
    return count;
  }

  clear() {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].alive = false;
      this.pool[i].active = false;
    }
  }
}

function updateParticle(p, dt) {
  if (!p.alive) return;

  p.life -= p.decay * dt * 60;
  if (p.life <= 0) {
    p.alive = false;
    p.active = false;
    return;
  }

  if (p.trailLength > 0) {
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > p.trailLength) {
      p.trail.shift();
    }
  }

  if (p.targetX !== null && p.targetY !== null && !p.arrived) {
    const dx = p.targetX - p.x;
    const dy = p.targetY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 5) {
      p.arrived = true;
      p.x = p.targetX;
      p.y = p.targetY;
      p.vx = 0;
      p.vy = 0;
    } else {
      // Slow down as we approach target
      const targetSpeed = Math.min(Math.max(dist * 0.08, 1), 6);
      p.vx += (dx / dist) * 0.6;
      p.vy += (dy / dist) * 0.6;
      const curSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (curSpeed > targetSpeed) {
        p.vx = (p.vx / curSpeed) * targetSpeed;
        p.vy = (p.vy / curSpeed) * targetSpeed;
      }
    }
  }

  p.vy += p.gravity * dt * 60;
  p.vx *= p.drag;
  p.vy *= p.drag;
  p.x += p.vx * dt * 60;
  p.y += p.vy * dt * 60;
  p.angle += p.angularVel * dt * 60;

  p.sparkTimer += dt;
}

function renderParticle(ctx, p) {
  if (!p.alive) return;

  const alpha = Math.max(0, p.life / p.maxLife);
  const size = p.size * (0.4 + alpha * 0.6);

  // Trail
  if (p.trail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(p.trail[0].x, p.trail[0].y);
    for (let i = 1; i < p.trail.length; i++) {
      ctx.lineTo(p.trail[i].x, p.trail[i].y);
    }
    ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = `rgba(${p.r},${p.g},${p.b},${alpha * 0.5})`;
    ctx.lineWidth = Math.max(1, size * 0.6);
    ctx.stroke();
  }

  // Outer glow
  if (alpha > 0.3 && p.type !== 'dust') {
    ctx.beginPath();
    ctx.arc(p.x, p.y, size * 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha * 0.1})`;
    ctx.fill();
  }

  // Core
  ctx.beginPath();
  ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha})`;
  ctx.fill();

  // Bright center
  if (alpha > 0.5) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.4})`;
    ctx.fill();
  }
}

export { ParticlePool, updateParticle, renderParticle };
