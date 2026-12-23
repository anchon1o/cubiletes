// Mesa + móbiles: a mesa manda e os móbiles son mandos. Canle Supabase Realtime, sen táboas.
const URL_SB = 'https://pmvbllviitutbnoqpnrs.supabase.co';
const CHAVE_SB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtdmJsbHZpaXR1dGJub3FwbnJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk4MTE3NTAsImV4cCI6MjEwNTM4Nzc1MH0.5WMnLv9oY3PXXLjCrxukt6qu2xkNwOvrkbcxYqUrdgo';
export const enVista = () => !!window.claude; // dentro dun artefacto non hai rede exterior
const proba = () => new URLSearchParams(location.search).has('proba'); // ?proba → entre pestanas do mesmo navegador
function guion(src) { return new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }
export async function canle(codigo, recibe) {
  if (proba()) { const bc = new BroadcastChannel('cubilete-' + codigo); bc.onmessage = e => recibe(e.data); return { envia: m => bc.postMessage(m), pecha: () => bc.close() }; }
  if (enVista()) throw Error('vista');
  if (!window.supabase) await guion('./lib/supabase.js');
  const sb = window.__sbCub = window.__sbCub || window.supabase.createClient(URL_SB, CHAVE_SB, { auth: { persistSession: false } });
  const ch = sb.channel('cubilete-' + codigo, { config: { broadcast: { self: false, ack: false } } });
  ch.on('broadcast', { event: 'm' }, ({ payload }) => recibe(payload));
  await new Promise((ok, mal) => { const t = setTimeout(() => mal(Error('rede')), 9000); ch.subscribe(st => { if (st === 'SUBSCRIBED') { clearTimeout(t); ok(); } else if (st === 'CHANNEL_ERROR') { clearTimeout(t); mal(Error('rede')); } }); });
  return { envia: m => ch.send({ type: 'broadcast', event: 'm', payload: m }), pecha: () => sb.removeChannel(ch) };
}
export const codigoNovo = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ', v = crypto.getRandomValues(new Uint32Array(4)); return [...v].map(x => a[x % a.length]).join(''); };
export async function qr(texto) { if (!window.qrcode) await guion('./lib/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(texto); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }
