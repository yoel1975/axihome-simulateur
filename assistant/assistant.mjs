// Assistant IA du simulateur AXIHOME : bouton flottant et fenêtre de discussion.
// Aucune clé d'IA dans la page. Deux façons de répondre :
//  - production : window.AXI_ASSISTANT = { endpoint: "https://…/chat" } (serveur relais, dossier worker/)
//  - maquette : window.AXI_ASSISTANT = { ask: async ({system, messages}) => "texte" }
// Option inline: true : la fenêtre est intégrée dans la page, sous le titre, au lieu d'une bulle flottante.
// Sans l'une ou l'autre, le bouton n'apparaît pas.
import { SYSTEM_PROMPT, TARGETS } from './prompt.mjs?v=2026121405';

const CFG = window.AXI_ASSISTANT || {};
const WHATSAPP = '972548060794';
const MAX_TURNS = 20;          // messages du visiteur par session
const MAX_CHARS = 600;         // longueur maximale d'une question

const UI = {
  fr: {
    open: 'Une question ? Demandez à l\'assistant', mob: 'Demandez de l\'aide à l\'assistant', title: 'Assistant AXIHOME', close: 'Fermer',
    hello: 'Bonjour ! Je peux vous aider sur : le simulateur et vos résultats, les étapes d\'un achat en Israël, la taxe d\'acquisition (y compris pour les olim), le prêt immobilier, l\'impôt sur les loyers, la location courte durée, la revente et la plus-value, la succession et la donation, la rénovation urbaine.',
    chips: ['Expliquez-moi mon résultat', 'Les étapes d\'un achat', 'Taxe d\'acquisition', 'Avantages olim', 'Impôt sur les loyers', 'Revente et plus-value'],
    ph: 'Votre question…', send: 'Envoyer', thinking: 'L\'assistant réfléchit…',
    legal: 'Réponses indicatives générées par IA, à vérifier. Ni conseil financier, fiscal ou juridique, ni offre de crédit. N\'indiquez pas vos coordonnées ici.',
    see: 'Voir dans le simulateur', wa: 'Écrire à un conseiller sur WhatsApp', form: 'Être accompagné par AXIHOME',
    waText: 'Bonjour, j\'ai utilisé le simulateur AXIHOME et j\'aimerais en parler avec un conseiller.',
    err: 'Désolé, l\'assistant ne répond pas pour le moment. Vous pouvez écrire à un conseiller sur WhatsApp.',
    limit: 'Vous avez atteint le nombre de questions pour cette visite. Un conseiller peut poursuivre avec vous sur WhatsApp.'
  },
  en: {
    open: 'Questions? Ask the assistant', mob: 'Ask the assistant for help', title: 'AXIHOME assistant', close: 'Close',
    hello: 'Hello! I can help with: the simulator and your results, the steps of buying in Israel, purchase tax (including for olim), mortgages, tax on rental income, short-term rentals, resale and capital gains tax, inheritance and gifts, urban renewal.',
    chips: ['Explain my result', 'Steps to buy', 'Purchase tax', 'Olim benefits', 'Tax on rent', 'Resale & capital gains'],
    ph: 'Your question…', send: 'Send', thinking: 'The assistant is thinking…',
    legal: 'Indicative AI-generated answers, to be checked. Not financial, tax or legal advice, nor a loan offer. Do not share your contact details here.',
    see: 'Show in the simulator', wa: 'Message an advisor on WhatsApp', form: 'Get support from AXIHOME',
    waText: 'Hello, I used the AXIHOME simulator and would like to talk to an advisor.',
    err: 'Sorry, the assistant is not available right now. You can message an advisor on WhatsApp.',
    limit: 'You have reached the number of questions for this visit. An advisor can continue with you on WhatsApp.'
  },
  he: {
    open: 'יש שאלה? שאלו את העוזר', mob: 'קבלו עזרה מהעוזר', title: 'העוזר של AXIHOME', close: 'סגירה',
    hello: 'שלום! אפשר לשאול אותי על הסימולטור והתוצאות שלכם, שלבי קניית דירה, מס רכישה (כולל לעולים חדשים), משכנתא, מס על שכר דירה, השכרה לטווח קצר, מס שבח במכירה, ירושה ומתנה, והתחדשות עירונית.',
    chips: ['מה אומרת התוצאה שלי?', 'שלבי קניית דירה', 'מס רכישה', 'הטבות לעולים', 'מס על שכר דירה', 'מכירה ומס שבח'],
    ph: 'השאלה שלכם…', send: 'שליחה', thinking: 'העוזר חושב…',
    legal: 'תשובות אינדיקטיביות שנוצרו בבינה מלאכותית, יש לבדוק אותן. אין לראות בהן ייעוץ פיננסי, מיסויי או משפטי או הצעת אשראי. אין לכתוב כאן פרטים אישיים.',
    see: 'להצגה בסימולטור', wa: 'לכתוב ליועץ בוואטסאפ', form: 'ליווי של AXIHOME',
    waText: 'שלום, השתמשתי בסימולטור של AXIHOME ואשמח לדבר עם יועץ.',
    err: 'מצטערים, העוזר לא זמין כרגע. אפשר לכתוב ליועץ בוואטסאפ.',
    limit: 'הגעתם למספר השאלות המרבי לביקור הזה. יועץ יוכל להמשיך איתכם בוואטסאפ.'
  }
};
const lang = () => (UI[document.documentElement.lang] ? document.documentElement.lang : 'fr');
const T = () => UI[lang()];

// Texte de la page vu par le visiteur, avec ses saisies : c'est la seule source de chiffres de l'assistant.
function pageSnapshot() {
  const wrap = document.querySelector('.wrap');
  const clone = wrap.cloneNode(true);
  clone.querySelectorAll('form, .proto, [hidden], script, style, #axa').forEach(n => n.remove());
  const text = (clone.innerText || clone.textContent || '').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  const st = document.querySelector('input[name=status]:checked');
  const stLbl = st ? st.parentElement.textContent.trim() : '';
  const val = id => { const e = document.getElementById(id); return e && e.value ? e.value : '—'; };
  const closed = [...document.querySelectorAll('.wrap details')].filter(d => !d.open)
    .map(d => (d.querySelector('summary') || {}).textContent || '').map(s => s.trim()).filter(Boolean);
  return 'Langue de la page : ' + lang() + '\n'
    + 'Saisies du visiteur : profil = ' + stLbl + ' ; revenu net mensuel = ' + val('income')
    + ' ; rénovation = ' + val('reno') + ' ; ameublement = ' + val('furn') + '\n'
    + (closed.length ? 'Sections repliées par le visiteur : ' + closed.join(', ') + '\n' : '')
    + '\n' + text;
}

// Identifiant aléatoire de la conversation (non lié à la personne) : permet de relire les échanges dans l'ordre
const CID = Math.random().toString(36).slice(2, 10);
async function askBackend(messages) {
  const page = pageSnapshot();
  if (typeof CFG.ask === 'function') {
    // Maquette : le texte de la page est joint au dernier message
    const msgs = messages.map((m, i) => i === messages.length - 1
      ? { role: 'user', content: '<page_simulateur>\n' + page + '\n</page_simulateur>\n\n' + m.content } : m);
    return CFG.ask({ system: SYSTEM_PROMPT, messages: msgs });
  }
  const r = await fetch(CFG.endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lang: lang(), cid: CID, page, messages })
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  return j.text;
}

const CSS = `
#axa-btn{position:fixed;inset-inline-end:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:50;display:flex;align-items:center;gap:8px;
  background:#087EA7;color:#fff;border:2px solid #fff;border-radius:999px;padding:12px 18px;font:600 15px var(--body);box-shadow:0 6px 20px rgba(8,126,167,.45);cursor:pointer;animation:axa-pulse 2s ease-out 1s 3}
#axa-btn svg{flex:0 0 auto}
#axa-btn:hover{background:#06698C}
@keyframes axa-pulse{0%{box-shadow:0 6px 20px rgba(8,126,167,.45),0 0 0 0 rgba(8,126,167,.55)}100%{box-shadow:0 6px 20px rgba(8,126,167,.45),0 0 0 16px rgba(8,126,167,0)}}
@media (prefers-reduced-motion:reduce){#axa-btn{animation:none}}
#axa{position:fixed;inset-inline-end:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:51;width:min(360px,calc(100vw - 32px));height:min(480px,calc(100dvh - 120px));
  display:flex;flex-direction:column;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);overflow:hidden}
#axa[hidden],#axa-btn[hidden]{display:none}
#axa header{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#F5EBE9;color:#00050B;border-bottom:1px solid #e6d6d2}
#axa header strong{font:600 16px var(--display);flex:1}
#axa header button{background:transparent;border:0;font-size:22px;line-height:1;color:#00050B;cursor:pointer;padding:4px 8px;border-radius:8px}
#axa-log{position:relative;flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.axa-m{max-width:88%;padding:10px 12px;border-radius:14px;font-size:15px;line-height:1.45;white-space:normal;overflow-wrap:anywhere}
.axa-m p{margin:0 0 6px}.axa-m p:last-child{margin:0}.axa-m ul{margin:4px 0;padding-inline-start:18px}
.axa-bot{align-self:flex-start;background:var(--card)}
.axa-me{align-self:flex-end;background:#087EA7;color:#fff}
.axa-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.axa-acts button,.axa-acts a{font:600 13px var(--body);padding:7px 11px;border-radius:999px;border:1.5px solid #9F200F;color:#9F200F;background:transparent;text-decoration:none;cursor:pointer}
.axa-acts a.wa{border-color:#1f7a4d;color:#1f7a4d}
.axa-chips{display:flex;flex-wrap:wrap;gap:6px}
.axa-chips button{font:500 13px var(--body);padding:7px 11px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer}
.axa-dots{color:var(--muted);font-size:14px}
#axa form{display:flex;align-items:flex-end;gap:8px;padding:8px 10px;border-top:1px solid var(--line)}
#axa textarea{flex:1;resize:none;font:16px/1.3 var(--body);height:40px;min-height:40px;padding:9px 11px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--fg);max-height:84px;box-sizing:border-box}
#axa form button{align-self:flex-end;height:40px;background:#087EA7;color:#fff;border:0;border-radius:12px;padding:0 14px;font:600 14px var(--body);cursor:pointer}
#axa form button:disabled{opacity:.5;cursor:default}
#axa .axa-legal{margin:0;padding:0 12px 10px;font-size:11.5px;line-height:1.35;color:var(--muted)}
.axa-flash{outline:3px solid #FAAC9B !important;outline-offset:4px;border-radius:8px;transition:outline-color .3s}
#axa.axa-inline{position:static;width:auto;height:min(420px,70vh);margin:18px 0 22px;box-shadow:0 4px 18px rgba(0,0,0,.12)}
#axa.axa-inline header button{display:none}
#axa-btn small{display:none}
@media (max-width:560px){#axa:not(.axa-inline){inset-inline-end:8px;width:calc(100vw - 16px);height:max(320px,min(50dvh,430px))}
#axa header{padding:6px 10px 6px 12px}#axa header strong{font-size:15px}#axa header button{padding:2px 8px}#axa-log{padding:10px;gap:8px}.axa-m{font-size:14px;padding:8px 10px}#axa form{padding:6px 8px}#axa .axa-legal{font-size:10px;line-height:1.25;padding:0 10px 5px}#axa-btn>span{display:none}#axa-btn{padding:14px}
#axa-btn small{display:block;position:absolute;bottom:calc(100% + 8px);inset-inline-end:0;background:#fff;color:#00050B;border:1px solid #e0cbc6;border-radius:10px;padding:6px 10px;font:600 13px var(--body);white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.15)}
#axa-btn small::after{content:"";position:absolute;top:100%;inset-inline-end:18px;border:6px solid transparent;border-top-color:#fff}}
`;

const ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1.2" fill="currentColor"/><circle cx="12" cy="10.5" r="1.2" fill="currentColor"/><circle cx="15" cy="10.5" r="1.2" fill="currentColor"/></svg>';

function el(tag, attrs, text) {
  const e = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
  if (text != null) e.textContent = text;
  return e;
}

// Texte de l'IA -> paragraphes, listes, gras. Tout passe par textContent (jamais de HTML venu de l'IA).
function renderRich(box, text) {
  const inline = (parent, s) => s.split(/(\*\*[^*]+\*\*)/).forEach(part => {
    if (/^\*\*[^*]+\*\*$/.test(part)) parent.appendChild(el('strong', {}, part.slice(2, -2)));
    else if (part) parent.appendChild(document.createTextNode(part));
  });
  let ul = null;
  text.split('\n').map(l => l.trim()).forEach(line => {
    if (!line) { ul = null; return; }
    if (/^[-•]\s+/.test(line)) {
      if (!ul) { ul = el('ul'); box.appendChild(ul); }
      const li = el('li'); inline(li, line.replace(/^[-•]\s+/, '')); ul.appendChild(li);
    } else { ul = null; const p = el('p'); inline(p, line); box.appendChild(p); }
  });
}

function highlight(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const d = target.closest('details'); if (d) d.open = true;
  const box = target.closest('.field, .result, .cover, table, h2') || target;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.classList.add('axa-flash');
  setTimeout(() => box.classList.remove('axa-flash'), 2600);
  if (target.matches('input, textarea')) setTimeout(() => target.focus({ preventScroll: true }), 500);
}

function init() {
  if (!CFG.endpoint && typeof CFG.ask !== 'function') return;
  document.head.appendChild(el('style', {}, CSS));

  const btn = el('button', { id: 'axa-btn', type: 'button' });
  btn.innerHTML = ICON;
  const btnLbl = el('span'); const btnMob = el('small', { 'aria-hidden': 'true' }); btn.append(btnLbl, btnMob);

  const panel = el('section', { id: 'axa', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'axa-title', hidden: '' });
  const head = el('header');
  const title = el('strong', { id: 'axa-title' });
  const close = el('button', { type: 'button' }, '×');
  head.append(title, close);
  const log = el('div', { id: 'axa-log', 'aria-live': 'polite' });
  const form = el('form');
  const input = el('textarea', { rows: '1', maxlength: String(MAX_CHARS) });
  const send = el('button', { type: 'submit' });
  form.append(input, send);
  const legal = el('p', { class: 'axa-legal' });
  panel.append(head, log, form, legal);
  // inline: 'auto' = fenêtre flottante, sauf si la page est affichée dans un cadre plus haut que l'écran
  // (aperçu intégré) : un élément flottant y serait collé tout en bas de la page, hors de vue.
  const tallFrame = window.innerHeight > (screen.availHeight || screen.height || 0) + 80;
  const INLINE = CFG.inline === 'auto' ? tallFrame : !!CFG.inline;
  if (INLINE) {
    panel.classList.add('axa-inline'); panel.removeAttribute('hidden'); panel.setAttribute('role', 'region');
    const anchor = document.querySelector('.wrap > header');
    anchor ? anchor.after(panel) : document.querySelector('.wrap').prepend(panel);
  } else document.body.append(btn, panel);

  const history = [];   // {role, content} sans le texte de la page
  let turns = 0;
  try { turns = +(sessionStorage.getItem('axa-turns') || 0); } catch (e) { /* stockage indisponible */ }
  let busy = false;

  function applyTexts() {
    const t = T();
    btnLbl.textContent = t.open; btnMob.textContent = t.mob; btn.setAttribute('aria-label', t.open);
    title.textContent = t.title; close.setAttribute('aria-label', t.close);
    input.placeholder = t.ph; send.textContent = t.send; legal.textContent = t.legal;
  }

  function addMsg(role, text) {
    const m = el('div', { class: 'axa-m ' + (role === 'user' ? 'axa-me' : 'axa-bot'), dir: 'auto' });
    if (role === 'user') m.textContent = text;
    else {
      const acts = [];
      const clean = text.replace(/\[\[(voir:[a-z]+|whatsapp|formulaire)\]\]/g, (_, a) => { acts.push(a); return ''; }).trim();
      renderRich(m, clean);
      const t = T();
      const box = el('div', { class: 'axa-acts' });
      [...new Set(acts)].slice(0, 3).forEach(a => {
        if (a.startsWith('voir:')) {
          const id = TARGETS[a.slice(5)]; const tg = id && document.getElementById(id); if (!tg || tg.closest('[hidden]')) return;
          const b = el('button', { type: 'button' }, t.see);
          b.addEventListener('click', () => { if (window.innerWidth < 760) toggle(false); highlight(id); });
          box.appendChild(b);
        } else if (a === 'whatsapp') box.appendChild(waLink());
        else if (a === 'formulaire') {
          const b = el('button', { type: 'button' }, t.form);
          b.addEventListener('click', () => { toggle(false); highlight('lead'); });
          box.appendChild(b);
        }
      });
      if (box.childNodes.length) m.appendChild(box);
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight;
    return m;
  }

  function waLink() {
    const a = el('a', { class: 'wa', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(T().waText) }, T().wa);
    return a;
  }

  function welcome() {
    log.textContent = '';
    addMsg('assistant', T().hello);
    const chips = el('div', { class: 'axa-chips' });
    T().chips.forEach(c => {
      const b = el('button', { type: 'button' }, c);
      b.addEventListener('click', () => { chips.remove(); ask(c); });
      chips.appendChild(b);
    });
    log.appendChild(chips);
  }

  async function ask(q) {
    q = q.trim().slice(0, MAX_CHARS);
    if (!q || busy) return;
    if (turns >= MAX_TURNS) {
      const m = addMsg('assistant', T().limit); const box = el('div', { class: 'axa-acts' }); box.appendChild(waLink()); m.appendChild(box); return;
    }
    busy = true; send.disabled = true;
    log.querySelectorAll('.axa-chips').forEach(c => c.remove());
    addMsg('user', q);
    history.push({ role: 'user', content: q });
    const wait = el('div', { class: 'axa-m axa-bot axa-dots' }, T().thinking);
    log.appendChild(wait); log.scrollTop = log.scrollHeight;
    try {
      const text = await askBackend(history.slice(-12));
      wait.remove();
      history.push({ role: 'assistant', content: text });
      const ans = addMsg('assistant', text);
      // Montrer le début de la réponse (et non les boutons qui la terminent)
      log.scrollTop = Math.max(0, ans.offsetTop - 8);
      turns++; try { sessionStorage.setItem('axa-turns', String(turns)); } catch (e) {}
    } catch (e) {
      wait.remove(); history.pop();
      const m = addMsg('assistant', T().err); const box = el('div', { class: 'axa-acts' }); box.appendChild(waLink()); m.appendChild(box);
    }
    busy = false; send.disabled = false; input.focus();
  }

  function toggle(open) {
    if (INLINE) return;
    panel.hidden = !open; btn.hidden = open;
    if (open) { if (!log.childNodes.length) welcome(); setTimeout(() => input.focus(), 50); }
    else btn.focus();
  }

  btn.addEventListener('click', () => toggle(true));
  close.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  form.addEventListener('submit', e => { e.preventDefault(); const q = input.value; input.value = ''; input.style.height = ''; ask(q); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 84) + 'px'; });
  // Le simulateur change de langue sans recharger : on suit l'attribut lang de la page
  new MutationObserver(() => { applyTexts(); if (!history.length && !panel.hidden) welcome(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  applyTexts();
  if (INLINE) welcome();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
