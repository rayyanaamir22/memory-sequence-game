// Short synthesised beeps, so there are no audio files to load. [frequency, seconds]
const NOTES = {
  right: [[520, 0.06], [700, 0.08]],
  wrong: [[200, 0.1], [140, 0.14]],
  win: [[523, 0.1], [659, 0.1], [784, 0.25]],
};
let ctx;

export function play(name) {
  if (!navigator.userActivation?.hasBeenActive) return; // browsers block audio before a click
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime;
    for (const [freq, len] of NOTES[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + len + 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + len + 0.06);
      t += len;
    }
  } catch {
    // No audio available.
  }
}
