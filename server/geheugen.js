// WERKGEHEUGEN VAN DE SERVER (2 dec 2026, vraag eigenaar: "houdt het geheugen van de server het?").
// Alle gegevens van het CRM staan in het werkgeheugen. Raakt dat vol, dan zet de hosting
// (Render) de server stop en start hem opnieuw: een minuut onbereikbaar, er gaat niets
// verloren. Tot nu toe mat niets dat; je merkte het pas aan een herstart.
// Hier: elke minuut meten, ALLEEN in het geheugen (niets opslaan — een meting mag geen enkel
// scherm laten verversen), en de hoogste stand van de laatste 24 uur onthouden.
// De grens is het geheugen van het abonnement: GEHEUGEN_LIMIET_MB (standaard 512 MB).
const MB = 1048576;
const UUR = 3600000;
export const GEHEUGEN_LET = 0.70;   // vanaf hier: let op
export const GEHEUGEN_FOUT = 0.85;  // vanaf hier: bijna vol

export function geheugenLimietMB() {
  const n = Number(process.env.GEHEUGEN_LIMIET_MB);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 512;
}

// Hoogste stand per klokuur; 25 vakjes dekken altijd de laatste 24 uur.
const perUur = new Map();
export function meetGeheugen(nu = Date.now(), rssBytes = process.memoryUsage().rss) {
  const mb = Math.round(rssBytes / MB);
  const uur = Math.floor(nu / UUR);
  if (!(perUur.get(uur) >= mb)) perUur.set(uur, mb);
  for (const u of perUur.keys()) if (u < uur - 24) perUur.delete(u);
  return mb;
}

/** Stand van nu + hoogste stand van de laatste 24 uur (sinds de laatste start). */
export function geheugenStand(nu = Date.now()) {
  const rssMB = meetGeheugen(nu);
  let piekMB = rssMB;
  for (const mb of perUur.values()) if (mb > piekMB) piekMB = mb;
  return { rssMB, piekMB, limietMB: geheugenLimietMB() };
}

/** Puur: goed / let / fout bij een stand. Gedeeld door het overzicht, /status en het alarm. */
export function geheugenOordeel(g) {
  if (!g || !(g.limietMB > 0) || typeof g.rssMB !== 'number') return { stand: 'goed', bekend: false, pct: null, piekPct: null };
  const piek = typeof g.piekMB === 'number' ? Math.max(g.piekMB, g.rssMB) : g.rssMB;
  const deel = g.rssMB / g.limietMB;
  const piekDeel = piek / g.limietMB;
  const stand = deel >= GEHEUGEN_FOUT ? 'fout' : (deel >= GEHEUGEN_LET || piekDeel >= GEHEUGEN_LET) ? 'let' : 'goed';
  return { stand, bekend: true, pct: Math.round(deel * 100), piekPct: Math.round(piekDeel * 100), piekMB: piek, piekBijnaVol: piekDeel >= GEHEUGEN_FOUT };
}

let timer = null;
export function startGeheugenMeting() {
  if (timer) return;
  meetGeheugen();
  timer = setInterval(() => { try { meetGeheugen(); } catch { /* meten mag nooit iets breken */ } }, 60 * 1000);
  if (timer.unref) timer.unref();
}

// Alleen voor de tests: de onthouden standen wissen.
export function _wisGeheugenMetingen() { perUur.clear(); }
