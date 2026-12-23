// Sons sintetizados: nada de ficheiros
let ac, ganho, mudo = false, ruido;
export function espertar() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); ganho = ac.createGain(); ganho.gain.value = .8; ganho.connect(ac.destination); ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); }
export const silencio = m => { if (m !== undefined) mudo = m; return mudo; };
function clac(f, freq, dur, corpo) {
  if (!ac || mudo || ac.state !== 'running') return; const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = ruido; n.playbackRate.value = .8 + Math.random() * .5; b.type = 'bandpass'; b.frequency.value = freq * (.85 + Math.random() * .3); b.Q.value = 2.4; g.gain.setValueAtTime(f * 1.5, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); n.connect(b).connect(g).connect(ganho); n.start(t, Math.random() * .1, dur + .02);
  if (corpo) { const o = ac.createOscillator(), h = ac.createGain(); o.frequency.setValueAtTime(corpo * (.9 + Math.random() * .2), t); o.frequency.exponentialRampToValueAtTime(corpo * .6, t + dur); h.gain.setValueAtTime(f * .35, t); h.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(h).connect(ganho); o.start(t); o.stop(t + dur); }
}
function nota(fr, t0, d, v = .12, tipo = 'triangle') { if (!ac || mudo) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ganho); o.start(t); o.stop(t + d + .02); }
export const golpe = (f, dado) => dado ? clac(f * .8, 3400, .035, 900) : clac(f, 1500, .06, 190);
export const axitada = e => clac(.12 + e * .4, 1900 + Math.random() * 1700, .035, 420);
export const pousa = () => clac(1, 420, .13, 95);
export const tic = () => clac(.16, 2600, .02, 0);
export const ben = () => [523, 659, 784].forEach((f, i) => nota(f, i * .07, .25));
export const mal = () => [233, 175].forEach((f, i) => nota(f, i * .16, .34, .14, 'sawtooth'));
export const vitoria = () => [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, i * .1, .5, .13));
