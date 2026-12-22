// Daily read-only check of the public game and its two Cloudflare Workers.
// At most two requests per service, so the Free plan is never at stake.
// SITE_URL, DUELS_URL and LEADERBOARD_URL allow tests against another host.
// EXPECT_VERSION=1 also compares the public version with the local config.js.
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const site = process.env.SITE_URL || 'https://www.pickleballrulesquiz.com';
const duels =
  process.env.DUELS_URL || 'https://prq-duels.carolestromboni.workers.dev';
const leaderboard =
  process.env.LEADERBOARD_URL ||
  'https://prq-leaderboard.carolestromboni.workers.dev';
const retryDelay = Number(process.env.RETRY_MS ?? 20000);

async function get(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}
const must = (ok, message) => {
  if (!ok) throw new Error(message);
};
const versionOf = (text) => text.match(/version: "([^"]+)"/)?.[1];

async function page(path) {
  const html = await (await get(site + path)).text();
  must(html.includes('app.bundle.js'), 'la page ne charge pas le jeu');
}

const checks = {
  'Jeu en anglais': () => page('/'),
  'Jeu en français': () => page('/fr.html'),
  'Code du jeu': async () => {
    const js = await (await get(site + '/app.bundle.js')).text();
    must(js.includes('WT_CONFIG'), 'fichier du jeu incomplet');
  },
  'Questions': async () => {
    const bank = await (await get(site + '/content.json')).json();
    must(bank.items?.length === 200, `${bank.items?.length} questions au lieu de 200`);
  },
  'Version publiée': async () => {
    const live = versionOf(await (await get(site + '/config.js')).text());
    must(live, 'version introuvable');
    if (!process.env.EXPECT_VERSION) return;
    const local = versionOf(
      await readFile(new URL('../config.js', import.meta.url), 'utf8')
    );
    must(live === local, `${live} en ligne, ${local} dans main`);
  },
  // A random player has no history: two indexed reads, nothing written.
  'Défis entre amis': async () => {
    const res = await get(duels + '/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://www.pickleballrulesquiz.com' },
      body: JSON.stringify({ secret: randomUUID() })
    });
    must(Array.isArray((await res.json()).rows), 'réponse inattendue');
  },
  'Classement': async () => {
    const data = await (await get(leaderboard + '/leaderboard?window=all')).json();
    must(data.ok === true && Array.isArray(data.top), 'réponse inattendue');
  }
};

async function run([name, check]) {
  for (let attempt = 1; ; attempt++) {
    try {
      await check();
      console.log(`OK     ${name}`);
      return true;
    } catch (error) {
      const reason = error.cause?.code || error.message;
      if (attempt === 2) {
        console.log(`PANNE  ${name} : ${reason}`);
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }
}

const results = await Promise.all(Object.entries(checks).map(run));
if (results.includes(false)) process.exitCode = 1;
