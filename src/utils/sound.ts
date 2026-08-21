// Web Audio API Synthesizer for healing cat sounds and cozy ambience

let audioCtx: AudioContext | null = null;
let currentAmbienceSource: { stop: () => void } | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// 1. Cat Meow Sound Effect
export function playMeowSound(tone: 'sweet' | 'cheerful' | 'soft' | 'tsundere' = 'sweet') {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);

    if (tone === 'cheerful') {
      // High pitched playful meow (520Hz -> 880Hz -> 650Hz)
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(650, now + 0.35);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (tone === 'tsundere') {
      // Slightly shorter, crisp meow (600Hz -> 750Hz -> 450Hz)
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.linearRampToValueAtTime(750, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.28);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (tone === 'soft') {
      // Low gentle gentle purr-meow (380Hz -> 500Hz -> 360Hz)
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.linearRampToValueAtTime(520, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.45);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.start(now);
      osc.stop(now + 0.5);
    } else {
      // Sweet standard meow
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.linearRampToValueAtTime(720, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.38);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.42);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
  } catch (err) {
    console.warn('Audio play error', err);
  }
}

// 2. Petting Sparkle Chime / Purr Pulse
export function playPetChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const note = notes[Math.floor(Math.random() * notes.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, now);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.38);
  } catch (e) {
    console.warn('Sound error', e);
  }
}

// 3. Munching / Snack Crunchy Sound
export function playSnackMunchSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const startTime = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + Math.random() * 80, startTime);
      osc.frequency.exponentialRampToValueAtTime(150, startTime + 0.08);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.1);
    }
  } catch (e) {
    console.warn('Sound error', e);
  }
}

// 4. Quest Complete Fanfare
export function playQuestSuccessFanfare() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, d: 0.12 }, // C5
      { f: 659.25, d: 0.12 }, // E5
      { f: 783.99, d: 0.12 }, // G5
      { f: 1046.5, d: 0.35 }, // C6
    ];

    let t = now;
    melody.forEach(({ f, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + d);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + d);
      t += d * 0.85;
    });
  } catch (e) {
    console.warn('Sound error', e);
  }
}

// 5. Cozy Ambience Generator (Continuous synthesized sound)
export function playAmbience(type: 'purr' | 'rain' | 'fireplace' | 'cozy_room' | 'musicbox' | 'none') {
  if (currentAmbienceSource) {
    try {
      currentAmbienceSource.stop();
    } catch {
      // ignore
    }
    currentAmbienceSource = null;
  }

  if (type === 'none') return;

  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    if (type === 'purr') {
      // Low oscillating rumble (35Hz-60Hz) with 24Hz modulation
      const osc = ctx.createOscillator();
      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();
      const mainGain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(42, ctx.currentTime);

      modOsc.type = 'sine';
      modOsc.frequency.setValueAtTime(22, ctx.currentTime);
      modGain.gain.setValueAtTime(15, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(120, ctx.currentTime);

      modOsc.connect(osc.frequency);
      osc.connect(filter);
      filter.connect(mainGain);
      mainGain.gain.setValueAtTime(0.14, ctx.currentTime);
      mainGain.connect(ctx.destination);

      osc.start();
      modOsc.start();

      currentAmbienceSource = {
        stop: () => {
          try {
            osc.stop();
            modOsc.stop();
          } catch {}
        },
      };
    } else if (type === 'rain') {
      // Pink/Brownish noise filtered for gentle raindrops
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start();

      currentAmbienceSource = {
        stop: () => {
          try {
            whiteNoise.stop();
          } catch {}
        },
      };
    } else if (type === 'fireplace') {
      // Crackling warm low noise
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start();

      currentAmbienceSource = {
        stop: () => {
          try {
            whiteNoise.stop();
          } catch {}
        },
      };
    } else if (type === 'cozy_room') {
      // Warm gentle drone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(220.0, ctx.currentTime); // A3

      gain.gain.setValueAtTime(0.04, ctx.currentTime);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      currentAmbienceSource = {
        stop: () => {
          try {
            osc1.stop();
            osc2.stop();
          } catch {}
        },
      };
    }
  } catch (err) {
    console.warn('Ambience playback error', err);
  }
}
