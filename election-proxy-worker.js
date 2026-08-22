/**
 * Proxy verso l'API Anthropic per il simulatore elettorale.
 * La chiave API vive SOLO qui (come secret di Cloudflare), mai nel browser.
 *
 * Deploy:
 *   1. npm install -g wrangler
 *   2. wrangler login
 *   3. wrangler secret put ANTHROPIC_API_KEY   (incolla la chiave da console.anthropic.com)
 *   4. wrangler secret put APP_SECRET           (una stringa a caso, es. generata con `openssl rand -hex 16`)
 *   5. wrangler deploy
 *
 * Nel file HTML, imposta:
 *   API_PROXY_URL  = l'URL che wrangler ti stampa dopo il deploy
 *   APP_SECRET     = la stessa stringa scelta al punto 4
 */

export default {
  async fetch(request, env) {
    // Preflight CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() });
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: corsHeaders() });
    }

    // Barriera minima anti-abuso: richiede un header segreto condiviso.
    // Non è sicurezza vera (chi legge il JS del sito lo trova), ma scoraggia
    // scraping/bot casuali che altrimenti ti userebbero il budget API.
    const provided = request.headers.get('X-App-Secret');
    if (!env.APP_SECRET || provided !== env.APP_SECRET) {
      return new Response('Forbidden', { status: 403, headers: corsHeaders() });
    }

    let body;
    try {
      body = await request.text();
    } catch (e) {
      return new Response('Bad request', { status: 400, headers: corsHeaders() });
    }

    const text = await anthropicRes.text();
    return new Response(text, {
      status: anthropicRes.status,
      headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
    });

    
  },
};

function corsHeaders() {
  return {
    // In produzione, sostituisci '*' con il tuo dominio esatto (es. 'https://tuosito.it')
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-App-Secret',
  };
}
