import re,sys
repo='/home/user/axihome-simulateur/'
html=open(repo+'index.html').read().replace('<script type="module" src="assistant/assistant.mjs"></script>','')
prompt=open(repo+'assistant/prompt.mjs').read().replace('export const','const')
asst=open(repo+'assistant/assistant.mjs').read()
asst=re.sub(r"^import .*?;\n","",asst,flags=re.M)
html=html.replace('<title>Simulateur AXIHOME</title>','<title>Maquette assistant IA du simulateur</title>\n<meta name="claude:search" content="Maquette privée du simulateur d\'achat immobilier AXIHOME avec un assistant de discussion. Le visiteur règle son apport, son crédit et ses loyers, puis pose ses questions à l\'assistant qui explique les champs et commente les résultats en français, anglais ou hébreu.">',1)
html=html.replace('</style>\n</head>','.proto{display:none!important}\n.mock{position:relative;z-index:11;background:#9F200F;color:#fff;text-align:center;font:600 14px var(--body);padding:8px 12px}\n</style>\n</head>',1)
html=html.replace('<body>\n','<body>\n<div class="mock">Maquette de test, non publiée : l\'assistant répond avec Claude via votre compte. Version générique (sans bien choisi), barèmes du 24/11/2026. <button type="button" onclick="var b=document.getElementById(\'axa-btn\');if(b&&!b.hidden&&b.isConnected){b.click()}else{var a=document.getElementById(\'axa\');a&&a.scrollIntoView({behavior:\'smooth\',block:\'center\'})}" style="margin-inline-start:8px;background:#fff;color:#9F200F;border:0;border-radius:999px;padding:6px 14px;font:700 14px var(--body);cursor:pointer">Ouvrir l\'assistant</button></div>\n',1)
# logo distant bloqué dans l'aperçu : texte à la place
html=re.sub(r'<img src="https://static\.wixstatic\.com[^>]*>','<strong style="font:700 24px var(--display);color:#00050B;line-height:68px">AXIHOME</strong>',html,count=1)
backend='''<script>
{
  let samplePromise = null;
  const getSample = () => samplePromise || (samplePromise = window.claude && window.claude.use ? window.claude.use("sample") : Promise.resolve(null));
  window.AXI_ASSISTANT = { inline: 'auto', ask: async ({system, messages}) => {
    const sample = await getSample();
    if (!sample) throw new Error("sample indisponible");
    const msgs = messages.map((m, i) => i === 0 ? {role: m.role, content: "<consignes>\\n" + system + "\\n</consignes>\\n\\n" + m.content} : m);
    const r = await sample(msgs, {cache: false, modelTier: "default"});
    return r.text;
  }};
}
</script>
<script>
(() => {
'''+prompt+'\n'+asst+'''
})();
</script>
'''
html=html.replace('</body>',backend+'</body>',1)
assert 'AXI_ASSISTANT' in html and 'SYSTEM_PROMPT' in html
open('/home/user/build/maquette-assistant.html','w').write(html)
print(len(html))
