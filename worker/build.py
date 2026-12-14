# Produit worker/dist/worker.js : un seul fichier (consignes intégrées) à coller dans l'éditeur Cloudflare.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
prompt = open(os.path.join(here, '..', 'assistant', 'prompt.mjs')).read()
prompt = re.sub(r'\nexport const TARGETS[\s\S]*$', '\n', prompt).replace('export const SYSTEM_PROMPT', 'const SYSTEM_PROMPT')
worker = open(os.path.join(here, 'index.mjs')).read()
worker = re.sub(r"^import \{ SYSTEM_PROMPT \}.*\n", "", worker, flags=re.M)
os.makedirs(os.path.join(here, 'dist'), exist_ok=True)
open(os.path.join(here, 'dist', 'worker.js'), 'w').write(prompt + '\n' + worker)
