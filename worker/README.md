# Serveur relais de l'assistant (non déployé)

Rôle : garder la clé de l'IA hors de la page. La page `simulateur.axihome.co.il` envoie la question et le texte
du simulateur ; ce serveur ajoute les consignes (`../assistant/prompt.mjs`) et appelle Claude.

Mise en ligne (après accord d'AXIHOME, compte Cloudflare et clé Anthropic) :
1. `npm install`
2. `npx wrangler secret put ANTHROPIC_API_KEY`
3. `npx wrangler deploy`
4. Dans `index.html`, avant `assistant/assistant.mjs` :
   `<script>window.AXI_ASSISTANT = { endpoint: "https://axihome-assistant.<compte>.workers.dev/chat" };</script>`

Garde-fous : origine limitée au simulateur, 30 questions par heure et par adresse IP, questions de 600 caractères au plus,
12 derniers messages seulement, aucune donnée enregistrée. Ajouter une limite de dépense mensuelle dans la console Anthropic.
