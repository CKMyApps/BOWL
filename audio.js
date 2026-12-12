const soundToggle = document.getElementById('sound');
const melody = [72, 0, 76, 79, 81, 79, 76, 0, 69, 0, 72, 76, 79, 76, 72, 0,
  65, 0, 69, 72, 76, 72, 69, 0, 67, 71, 74, 77, 76, 74, 71, 0];
const bass = [48, 45, 41, 43];
let audioContext;
let loop;
let soundEnabled = false;
try { soundEnabled = localStorage.getItem('bowl-sound') === 'on'; } catch {}
function soundLabel() {
  soundToggle.textContent = t(soundEnabled ? 'Sound On' : 'Sound Off');
  soundToggle.setAttribute('aria-pressed', soundEnabled);
}
function note(pitch, type, time, volume, length) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + length);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(time);
  oscillator.stop(time + length);
}
async function startMusic() {
  if (!soundEnabled || loop || document.hidden) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audioContext ??= new Audio();
  await audioContext.resume().catch(() => {});
  if (!soundEnabled || loop || document.hidden || audioContext.state !== 'running') return;
  let step = 0;
  let next = audioContext.currentTime + 0.04;
  loop = setInterval(() => {
    while (next < audioContext.currentTime + 0.12) {
      if (melody[step]) note(melody[step], 'square', next, 0.028, 0.12);
      if (step % 2 === 0) note(bass[Math.floor(step / 8)], 'triangle', next, 0.07, 0.18);
      step = (step + 1) % melody.length;
      next += 0.155;
    }
  }, 40);
}
function stopMusic() {
  clearInterval(loop);
  loop = undefined;
  audioContext?.suspend().catch(() => {});
}
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  try { localStorage.setItem('bowl-sound', soundEnabled ? 'on' : 'off'); } catch {}
  soundLabel();
  if (soundEnabled) startMusic();
  else stopMusic();
});
document.addEventListener('click', startMusic);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMusic();
  else startMusic();
});
soundLabel();
