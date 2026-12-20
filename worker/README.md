# Serveur relais de l'assistant

Rôle : garder la clé de l'IA hors de la page. La page `simulateur.axihome.co.il` envoie la question et le texte
du simulateur ; ce serveur ajoute les consignes (`../assistant/prompt.mjs`) et appelle Claude.

Mise en ligne (tableau de bord Cloudflare, sans outil à installer) :
1. `python3 worker/build.py` produit `worker/dist/worker.js` (consignes intégrées).
2. Cloudflare > Workers > Créer un Worker « axihome-assistant », coller `dist/worker.js` dans l'éditeur, déployer.
3. Paramètres du Worker > Variables et secrets : secret `ANTHROPIC_API_KEY` (clé Anthropic), variable `MODEL` facultative.
4. Dans `index.html` : `window.AXI_ASSISTANT = { endpoint: "https://axihome-assistant.<compte>.workers.dev/chat" }`.
À chaque modification des consignes : relancer build.py et recoller le fichier.

Garde-fous : origine limitée au simulateur, 30 questions par heure et par adresse IP, questions de 600 caractères au plus,
12 derniers messages seulement, aucune donnée enregistrée. Crédits API limités au forfait (pas de carte = pas de dépense).

## Journal des conversations (relecture)
- Espace KV Cloudflare « axihome-assistant-logs », relié au worker sous le nom `LOGS` (Paramètres > Liaisons).
- Chaque échange est enregistré 30 jours (effacement automatique) : date, identifiant aléatoire de conversation, numéro du message, langue, question et réponse. Ni adresse IP, ni texte de la page ; e-mails et téléphones masqués.
- Sans liaison `LOGS`, rien n'est enregistré.
