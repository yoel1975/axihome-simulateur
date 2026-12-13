// Serveur relais de l'assistant du simulateur (Cloudflare Worker).
// Garde la clé de l'IA secrète : la page envoie la question et le texte du simulateur, le serveur ajoute
// les consignes et appelle Claude. Non déployé : à mettre en ligne seulement avec l'accord d'AXIHOME.
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '../assistant/prompt.mjs';

const ALLOWED_ORIGINS = ['https://simulateur.axihome.co.il'];
const MAX_MESSAGES = 12, MAX_CHARS = 600, MAX_PAGE = 20000;
const PER_IP_PER_HOUR = 30;
const hits = new Map(); // limite simple par adresse IP (par instance ; compléter par une règle Cloudflare)

const cors = origin => ({
  'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});
const json = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(request, env) {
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
    last.content = '<page_simulateur>\n' + page + '\n</page_simulateur>\n\n' + last.content;

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const response = await client.beta.messages.create({
        model: env.MODEL || 'claude-opus-5-5',
        max_tokens: 2000,
        output_config: { effort: 'low' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
        messages: msgs
      });
      if (response.stop_reason === 'refusal') return json({ error: 'refused' }, 502, origin);
      const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      return json({ text }, 200, origin);
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 503, origin);
      return json({ error: 'upstream' }, 502, origin);
    }
  }
};
