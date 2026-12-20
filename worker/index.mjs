// Serveur relais de l'assistant du simulateur (Cloudflare Worker).
// Garde la clé de l'IA secrète : la page envoie la question et le texte du simulateur, le serveur ajoute
// les consignes et appelle Claude. Appel HTTP direct (sans bibliothèque) pour pouvoir coller le fichier
// tel quel dans l'éditeur en ligne de Cloudflare ; build.py produit ce fichier avec les consignes intégrées.
import { SYSTEM_PROMPT } from '../assistant/prompt.mjs';

const ALLOWED_ORIGINS = ['https://simulateur.axihome.co.il'];
const MAX_MESSAGES = 12, MAX_CHARS = 600, MAX_PAGE = 20000;
const PER_IP_PER_HOUR = 30;
const LOG_TTL = 30 * 24 * 3600; // journal des conversations : 30 jours, puis effacement automatique
// Masque e-mails et numéros de téléphone avant d'enregistrer un texte
const mask = s => s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[e-mail]').replace(/\+\d[\d\s().-]{7,}\d|\b0\d(?:[\s.-]?\d){7,9}\b/g, '[téléphone]');
const hits = new Map(); // limite simple par adresse IP (par instance ; compléter par une règle Cloudflare)

const cors = origin => ({
  'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});
const json = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/chat') return json({ error: 'not_found' }, 404, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403, origin);

    const ip = request.headers.get('CF-Connecting-IP') || '?';
    const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 3600e3);
    if (list.length >= PER_IP_PER_HOUR) return json({ error: 'rate_limited' }, 429, origin);
    list.push(now); hits.set(ip, list);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400, origin); }
    const page = String(body.page || '').slice(0, MAX_PAGE);
    const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-MAX_MESSAGES)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map(m => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? MAX_CHARS : 4000) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'bad_messages' }, 400, origin);
    // Le texte de la page est joint au dernier message du visiteur (donnée, pas instruction : voir les consignes)
    const last = msgs[msgs.length - 1];
    const question = last.content;
    last.content = '<page_simulateur>\n' + page + '\n</page_simulateur>\n\n' + last.content;

    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2026-10-21',
          'anthropic-beta': 'server-side-fallback-2026-07-01'
        },
        body: JSON.stringify({
          model: env.MODEL || 'claude-opus-5-5',
          max_tokens: 2000,
          output_config: { effort: 'low' },
          fallbacks: 'default',
          system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
          messages: msgs
        })
      });
      if (r.status === 429 || r.status === 529) return json({ error: 'busy' }, 503, origin);
      if (!r.ok) { console.log('upstream', r.status, (await r.text()).slice(0, 300)); return json({ error: 'upstream' }, 502, origin); }
      const response = await r.json();
      if (response.stop_reason === 'refusal') return json({ error: 'refused' }, 502, origin);
      const text = (response.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      // Journal anonyme (si l'espace LOGS est relié) : ni adresse IP, ni texte de la page
      if (env.LOGS && ctx) {
        const d = new Date().toISOString();
        const cid = String(body.cid || '').replace(/[^a-z0-9]/gi, '').slice(0, 12) || 'x';
        const turn = msgs.filter(m => m.role === 'user').length;
        ctx.waitUntil(env.LOGS.put(d + '_' + cid, JSON.stringify({ d, cid, turn, lang: String(body.lang || '').slice(0, 2), q: mask(question), a: mask(text) }), { expirationTtl: LOG_TTL }).catch(() => {}));
      }
      return json({ text }, 200, origin);
    } catch (err) {
      return json({ error: 'upstream' }, 502, origin);
    }
  }
};
