function createNoiseBuffer(ctx, duration = 1) {
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playLaunch(ctx, master) {
  const now = ctx.currentTime;

  // Rising whistle — sine sweep upward
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(1800, now + 0.35);
  osc.frequency.exponentialRampToValueAtTime(2200, now + 0.5);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0, now);
  oscGain.gain.linearRampToValueAtTime(0.12, now + 0.02);
  oscGain.gain.setValueAtTime(0.12, now + 0.3);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  osc.connect(oscGain);
  oscGain.connect(master);
  osc.start(now);
  osc.stop(now + 0.6);

  // Breath noise — filtered hiss
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.5);

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(600, now);
  bandpass.frequency.exponentialRampToValueAtTime(3000, now + 0.4);
  bandpass.Q.value = 3;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0, now);
  noiseGain.gain.linearRampToValueAtTime(0.05, now + 0.03);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);
  noise.stop(now + 0.55);
}

function playExplosion(ctx, master) {
  const now = ctx.currentTime;

  // Deep thud — low sine dropping
  const osc1 = ctx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(100, now);
  osc1.frequency.exponentialRampToValueAtTime(28, now + 0.25);

  const g1 = ctx.createGain();
  g1.gain.setValueAtTime(0.4, now);
  g1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc1.connect(g1);
  g1.connect(master);
  osc1.start(now);
  osc1.stop(now + 0.45);

  // Sub bass
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(55, now);
  osc2.frequency.exponentialRampToValueAtTime(20, now + 0.2);

  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.25, now);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  osc2.connect(g2);
  g2.connect(master);
  osc2.start(now);
  osc2.stop(now + 0.35);

  // Air burst — short noise burst shaped like a real bang
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.6);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(2000, now);
  lowpass.frequency.exponentialRampToValueAtTime(200, now + 0.35);

  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0, now);
  g3.gain.linearRampToValueAtTime(0.3, now + 0.005);
  g3.gain.setValueAtTime(0.3, now + 0.02);
  g3.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

  noise.connect(lowpass);
  lowpass.connect(g3);
  g3.connect(master);
  noise.start(now);
  noise.stop(now + 0.5);
}

function playCrackle(ctx, master) {
  const now = ctx.currentTime;
  const count = 4 + Math.floor(Math.random() * 5);

  for (let i = 0; i < count; i++) {
    const t = now + i * 0.025 + Math.random() * 0.015;
    const dur = 0.015 + Math.random() * 0.035;

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur + 0.005);

    // Each crackle has its own filter character
    const filter = ctx.createBiquadFilter();
    filter.type = Math.random() > 0.5 ? 'bandpass' : 'highpass';
    filter.frequency.value = 1500 + Math.random() * 5000;
    filter.Q.value = 1 + Math.random() * 3;

    const g = ctx.createGain();
    const peak = 0.04 + Math.random() * 0.06;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(filter);
    filter.connect(g);
    g.connect(master);
    noise.start(t);
    noise.stop(t + dur + 0.005);
  }
}

export { playLaunch, playExplosion, playCrackle };
