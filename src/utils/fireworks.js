const PALETTES = {
  pakEmerald: [
    { r: 0, g: 200, b: 83 },
    { r: 0, g: 255, b: 136 },
    { r: 255, g: 255, b: 255 },
    { r: 0, g: 180, b: 70 },
    { r: 100, g: 255, b: 180 },
  ],
  cyberpunk: [
    { r: 255, g: 0, b: 255 },
    { r: 0, g: 255, b: 255 },
    { r: 255, g: 50, b: 100 },
    { r: 100, g: 0, b: 255 },
    { r: 0, g: 200, b: 255 },
  ],
  chamakGold: [
    { r: 255, g: 215, b: 0 },
    { r: 255, g: 180, b: 0 },
    { r: 255, g: 240, b: 100 },
    { r: 200, g: 150, b: 0 },
    { r: 255, g: 255, b: 180 },
  ],
  rainbow: [
    { r: 255, g: 0, b: 0 },
    { r: 255, g: 127, b: 0 },
    { r: 255, g: 255, b: 0 },
    { r: 0, g: 255, b: 0 },
    { r: 0, g: 0, b: 255 },
    { r: 139, g: 0, b: 255 },
  ],
};

function pickColor(palette) {
  const colors = PALETTES[palette] || PALETTES.pakEmerald;
  return colors[Math.floor(Math.random() * colors.length)];
}

function createRocket(pool, x, targetX, targetY, palette, config = {}) {
  const color = pickColor(palette);
  const burstSize = config.burstSize || 120;
  const gravity = config.gravity ?? 0.05;

  const rocket = pool.acquire({
    x,
    y: config.startY || window.innerHeight,
    vx: 0,
    vy: -(8 + Math.random() * 4),
    life: 1.2,
    r: color.r, g: color.g, b: color.b,
    color: `rgb(${color.r},${color.g},${color.b})`,
    size: 3,
    type: 'rocket',
    gravity: 0.02,
    drag: 0.995,
    decay: 0.008,
    trailLength: 12,
    targetX,
    targetY,
  });

  if (rocket) {
    rocket._burstSize = burstSize;
    rocket._palette = palette;
    rocket._gravity = gravity;
    rocket._burstType = config.burstType || 'random';
  }

  return rocket;
}

function explodeCrescent(pool, x, y, palette, config) {
  const points = [];
  const outerR = 65, innerR = 48;

  // Full outer circle
  for (let a = 0; a < Math.PI * 2; a += 0.06) {
    points.push({
      x: Math.cos(a) * outerR,
      y: Math.sin(a) * outerR,
    });
  }

  // Inner crescent cutout (offset to create crescent shape)
  for (let a = Math.PI * 0.3; a < Math.PI * 1.7; a += 0.06) {
    points.push({
      x: Math.cos(a) * innerR + 18,
      y: Math.sin(a) * innerR,
    });
  }

  // Star (5-pointed)
  const starCx = 38, starCy = -8;
  const starR = 20;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? starR : starR * 0.45;
    points.push({
      x: starCx + Math.cos(angle) * r,
      y: starCy + Math.sin(angle) * r,
    });
  }

  const count = config.burstSize || 120;
  const gravity = config.gravity ?? 0.05;

  for (let i = 0; i < count; i++) {
    const pt = points[i % points.length];
    const color = pickColor(palette);
    pool.acquire({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      vx: (pt.x * 0.12) + (Math.random() - 0.5) * 0.5,
      vy: (pt.y * 0.12) + (Math.random() - 0.5) * 0.5,
      life: 2.5 + Math.random(),
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 2.5 + Math.random() * 1.5,
      type: 'spark',
      gravity: gravity * 0.5,
      drag: 0.985,
      decay: 0.006,
      trailLength: 8,
    });
  }
}

function explodeWillow(pool, x, y, palette, config) {
  const count = config.burstSize || 100;
  const gravity = config.gravity ?? 0.05;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
    const speed = 2 + Math.random() * 5;
    const color = { r: 0, g: 180 + Math.random() * 75, b: 50 + Math.random() * 50 };

    pool.acquire({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 3 + Math.random() * 2,
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 1.5 + Math.random() * 2,
      type: 'willow',
      gravity: gravity * 2.5,
      drag: 0.97,
      decay: 0.004,
      trailLength: 20,
    });
  }
}

function explodePalm(pool, x, y, palette, config) {
  const count = config.burstSize || 150;
  const gravity = config.gravity ?? 0.05;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 4 + Math.random() * 8;
    const color = pickColor(palette);

    pool.acquire({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 1.5 + Math.random() * 1,
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 2 + Math.random() * 2,
      type: 'spark',
      gravity: gravity * 1.5,
      drag: 0.98,
      decay: 0.01,
      trailLength: 6,
      secondaryBurst: Math.random() < 0.3,
    });
  }

  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    const color = { r: 255, g: 215 + Math.random() * 40, b: 0 };

    pool.acquire({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 2 + Math.random() * 1.5,
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 1 + Math.random(),
      type: 'glitter',
      gravity: gravity * 0.8,
      drag: 0.99,
      decay: 0.007,
      trailLength: 3,
    });
  }
}

function explodeRing(pool, x, y, palette, config) {
  const rings = 2 + Math.floor(Math.random() * 2);
  const gravity = config.gravity ?? 0.05;
  const baseCount = config.burstSize || 80;

  for (let r = 0; r < rings; r++) {
    const radius = 30 + r * 30;
    const count = Math.floor(baseCount / rings);
    const ringColor = r % 2 === 0
      ? { r: 255, g: 0, b: 255 }
      : { r: 0, g: 255, b: 255 };

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = (radius / 60) * 3;

      pool.acquire({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 2 + Math.random(),
        r: ringColor.r, g: ringColor.g, b: ringColor.b,
        color: `rgb(${ringColor.r},${ringColor.g},${ringColor.b})`,
        size: 2 + Math.random(),
        type: 'spark',
        gravity: gravity * 0.3,
        drag: 0.985,
        decay: 0.007,
        trailLength: 6,
      });
    }
  }
}

function explodeCrackle(pool, x, y, palette, config) {
  const count = config.burstSize || 80;
  const gravity = config.gravity ?? 0.05;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    const color = pickColor(palette);

    pool.acquire({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.5 + Math.random() * 1.5,
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 2 + Math.random() * 2,
      type: 'crackle',
      gravity: gravity,
      drag: 0.975,
      decay: 0.008,
      trailLength: 4,
      secondaryBurst: true,
    });
  }
}

function spawnCrackleBurst(pool, x, y, palette, config) {
  const count = 8 + Math.floor(Math.random() * 12);
  const gravity = config.gravity ?? 0.05;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    const color = pickColor(palette);

    pool.acquire({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.8,
      r: color.r, g: color.g, b: color.b,
      color: `rgb(${color.r},${color.g},${color.b})`,
      size: 1 + Math.random() * 1.5,
      type: 'spark',
      gravity: gravity,
      drag: 0.98,
      decay: 0.02,
      trailLength: 2,
    });
  }
}

function createBurst(pool, x, y, type, palette, config) {
  switch (type) {
    case 'crescent': return explodeCrescent(pool, x, y, palette, config);
    case 'willow': return explodeWillow(pool, x, y, palette, config);
    case 'palm': return explodePalm(pool, x, y, palette, config);
    case 'ring': return explodeRing(pool, x, y, palette, config);
    case 'crackle': return explodeCrackle(pool, x, y, palette, config);
    default: {
      const types = ['crescent', 'willow', 'palm', 'ring', 'crackle'];
      createBurst(pool, x, y, types[Math.floor(Math.random() * types.length)], palette, config);
      break;
    }
  }
}

function createTriBurst(pool, x, y, palette, config) {
  const offsets = [
    { dx: 0, dy: -40 },
    { dx: -50, dy: 20 },
    { dx: 50, dy: 20 },
  ];
  const types = ['crescent', 'palm', 'ring'];

  offsets.forEach((off, i) => {
    setTimeout(() => {
      createBurst(pool, x + off.dx, y + off.dy, types[i], palette, config);
    }, i * 150);
  });
}

export { PALETTES, createRocket, createBurst, createTriBurst, spawnCrackleBurst, pickColor };
