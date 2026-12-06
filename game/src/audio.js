// Tiny procedural sounds through WebAudio: no audio files, nothing fetched. Every sound
// is a short oscillator blip, so the game stays silent until the player first clicks
// (browsers only allow audio after a gesture) and a mute toggle silences it all.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = AudioContext ? new AudioContext() : null;
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') void context.resume();
    return context;
  }

  /** One soft note: a sine that rises a little, then fades. */
  function note(frequency, start, length, volume) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start);
    oscillator.frequency.linearRampToValueAtTime(frequency * 1.06, ctx.currentTime + start + length);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(ctx.currentTime + start);
    oscillator.stop(ctx.currentTime + start + length + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** Wakes the audio context on the first click, without playing anything. */
    unlock() {
      ensure();
    },
    click() {
      note(660, 0, 0.07, 0.08);
    },
    pickup() {
      note(523, 0, 0.1, 0.1);
      note(784, 0.08, 0.14, 0.1);
    },
    use() {
      note(392, 0, 0.09, 0.1);
      note(330, 0.07, 0.12, 0.09);
    },
    denied() {
      note(196, 0, 0.16, 0.09);
    },
    step() {
      note(220, 0, 0.05, 0.03);
    },
    /** The lamp catches: a rising little arpeggio. */
    triumph() {
      note(523, 0, 0.16, 0.11);
      note(659, 0.12, 0.16, 0.11);
      note(784, 0.24, 0.2, 0.11);
      note(1047, 0.38, 0.42, 0.12);
    },
  };
}
