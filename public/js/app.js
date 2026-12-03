// ---------- Helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Dunne outline-iconen (Lucide-stijl) — strak en zakelijk, geen emoji.
const ICON_PATHS = {
  // 'search' ontbrak (28 sep 2026, audit): het zoekveld in Berichten had een lege plek links.
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-8 8"/>',
  check: '<path d="M5 12l4 4L19 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  whatsapp: '<path d="M3 21l1.7-5A8 8 0 1 1 8 19.3z"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  pin: '<path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  // Punaise (vastpinnen), los van 'pin' (= locatie/kaartspeld).
  punaise: '<path d="M12 17v5"/><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M5 4h3l1.5 5-2 1.5a11 11 0 0 0 5 5l1.5-2 5 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 1-2z"/>',
  tag: '<path d="M3 7v5l8 8 6-6-8-8H3z"/><circle cx="7" cy="11" r="1"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-2.5 2.5-2-2 2.5-2.5z"/>',
  bolt: '<path d="M13 3 4 14h6l-1 7 9-11h-6z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
  paperclip: '<path d="M21 11.5 12 20a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.5-5 6-5s6 2 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.5"/>',
  message: '<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12z"/>',
  reply: '<path d="M9 7 4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 5 5v1"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18 9l-4.2 1.3L12 15l-1.8-4.7L6 9l4.2-1.3z"/><path d="M18 14l.8 2 .2.8-2-.8z"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  box: '<path d="m3 7 9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 0M7 21c0-5 10-5 10 0"/>',
  merge: '<path d="M7 21V8M7 8 4 11M7 8l3 3"/><path d="M17 21v-7a4 4 0 0 0-4-4H7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  activity: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
  'chevron-right': '<path d="M9 5l7 7-7 7"/>',
};
function icon(name, size = 16) {
  const p = ICON_PATHS[name];
  if (!p) return '';
  return `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
}
// Outline-icoon dat past bij een herkomst-bron (whatsapp/mail/telefoon/overig).
function sourceIcon(label) {
  const l = (label || '').toLowerCase();
  if (l.includes('groep') || l.includes('whatsapp') || l.includes('app')) return icon('whatsapp');
  if (l.includes('mail')) return icon('mail');
  if (l.includes('telefoon') || l.includes('bel')) return icon('phone');
  return icon('tag');
}

async function api(path, method = 'GET', body) {
  // Instellingen-bewaking: onthoud NU in welk blok het laatst is geklikt (alleen als dat net
  // gebeurde) — tegen de tijd dat het antwoord er is kan de gebruiker al ergens anders zijn.
  // Bewust via window: deze functie draait al vóórdat de variabelen verderop bestaan.
  const instKaart = Date.now() - (window._instKaartAt || 0) < 120000 ? (window._instKaart || null) : null;
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Geen verbinding (mobiel bereik weg, server herstart): geen Engelse "Failed to
    // fetch" meer, maar een eerlijke melding — en de aanroeper weet dat er NIETS is
    // opgeslagen (audit 18 aug, "soms een foutmelding bij statuswissel").
    throw new Error('Geen verbinding — de wijziging is niet opgeslagen. Probeer het zo opnieuw.');
  }
  // Sessie verlopen: naar het inlogscherm. De aanroeper mag dan niet doorlopen met
  // "undefined" (gaf een Engelse JS-fout in de rode balk) — deze belofte lost nooit
  // op; de pagina navigeert toch weg.
  if (res.status === 401) {
    // Eén keer wegsturen: kiest de gebruiker "blijven" (er stond nog iets niet-opgeslagens),
    // dan niet bij elke verversing opnieuw vragen — wel zeggen wat er aan de hand is.
    if (!window._sessieVerlopen) {
      window._sessieVerlopen = true; window.location.href = '/';
      setTimeout(() => { try { toast('Je bent uitgelogd (sessie verlopen). Kopieer wat je nog nodig hebt en ververs daarna de pagina om opnieuw in te loggen.', true); } catch { /* pagina is al weg */ } }, 1500);
    }
    return new Promise(() => {});
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (data && data.error) {
      // Status + volledige serverantwoord mee op de fout (bv. 409 met de huidige waarden).
      const fout = new Error(data.error); fout.status = res.status; fout.data = data; throw fout;
    }
    // Geen JSON terug (bv. 502 tijdens een herstart van de server): eerlijk zeggen.
    throw new Error(res.status >= 500 ? 'De server is even niet bereikbaar (herstart?) — probeer het over een halve minuut opnieuw.' : 'Er ging iets mis');
  }
  // Instellingen: een geslaagde PATCH (of een POST naar een instellingen-route) betekent dat
  // het blok waarin op Opslaan is geklikt nu bewaard is — niet meer "nog niet opgeslagen".
  if (state.view === 'settings' && (method === 'PATCH' || method === 'PUT' || (method === 'POST' && /instellingen|settings/.test(path)))) {
    try { if (instKaart) instellingenBewaard(instKaart); } catch { /* bewaking mag een opslag nooit breken */ }
  }
  // De knoppen "automatische WhatsApp-berichten" volgen de drie kaarten die hetzelfde regelen.
  if (state.view === 'settings' && method === 'PATCH' && path === '/api/settings' && body && (body.autoReply || body.appointmentMsg || body.followUp)) {
    try { waAutoVerversen(); } catch { /* alleen weergave */ }
  }
  return data ?? {};
}

function toast(msg, isError = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast' + (isError ? ' err' : '');
  t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
  t.hidden = false;
  clearTimeout(toast._t);
  // Foutmeldingen langer laten staan (audit 16 sep): 3 s was te kort om een
  // servertekst te lezen; tikken op de melding sluit hem meteen.
  t.onclick = () => { t.hidden = true; };
  toast._t = setTimeout(() => (t.hidden = true), isError ? 7000 : 3000);
}

// Toast met een "Ongedaan maken"-knop die een actie terugdraait. Verdwijnt na ms (default 8s).
// Toast met een eigen actieknop (bv. "Kaart openen").
function toastActie(msg, label, fn, ms = 9000) {
  const t = $('#toast');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span><button type="button" class="toast-undo">${esc(label)}</button>`;
  t.hidden = false;
  clearTimeout(toast._t);
  const close = () => { t.hidden = true; t.textContent = ''; };
  toast._t = setTimeout(close, ms);
  const btn = $('.toast-undo', t);
  if (btn) btn.onclick = async () => { clearTimeout(toast._t); close(); try { await fn(); } catch (e) { toast(e.message, true); } };
}
function toastUndo(msg, undoFn, ms = 8000) {
  const t = $('#toast');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span><button type="button" class="toast-undo">Ongedaan maken</button>`;
  t.hidden = false;
  clearTimeout(toast._t);
  const close = () => { t.hidden = true; t.textContent = ''; };
  toast._t = setTimeout(close, ms);
  const btn = $('.toast-undo', t);
  if (btn) btn.onclick = async () => { clearTimeout(toast._t); close(); try { await undoFn(); } catch (e) { toast(e.message, true); } };
}

// DUBBELKLIK-REM (28 sep 2026, audit functies#3): een knop die iets AANMAAKT,
// VERSTUURT of GOEDKEURT staat uit zolang zijn verzoek loopt. Twee snelle klikken
// gaven twee opdrachten, twee facturen (verbruikte factuurnummers) of een rode
// "Al verwerkt" over de echte melding heen. Werkt ook voor niet-knoppen (data-bezig).
// Vroege return-paden ("Titel verplicht") geven de knop in finally weer vrij.
async function eenKeer(btn, fn) {
  if (!btn) return fn();
  if (btn.disabled || btn.dataset.bezig === '1') return undefined;
  btn.dataset.bezig = '1';
  if ('disabled' in btn) btn.disabled = true;
  try { return await fn(); }
  finally { delete btn.dataset.bezig; if ('disabled' in btn) btn.disabled = false; }
}

// Eigen invoervenster i.p.v. de kale browser-prompt() (keuze eigenaar 16 sep): met
// titel, uitleg, validatie en een nette annuleerknop. Ligt BOVEN een eventueel open
// venster (factuur-editor), dus het bestaande scherm blijft staan. Geeft null bij annuleren.
function vraagTekst({ titel = 'Invoer', uitleg = '', label = '', waarde = '', placeholder = '', type = 'text', knop = 'OK', valideer = null } = {}) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'mini-dialog-root';
    wrap.innerHTML = `<div class="mini-dialog" role="dialog" aria-modal="true" aria-labelledby="md-titel">
      <h3 id="md-titel">${esc(titel)}</h3>${uitleg ? `<p class="muted small">${esc(uitleg)}</p>` : ''}
      <label>${esc(label)}<input id="md-input" type="${esc(type)}" value="${esc(waarde)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>
      <div class="md-fout muted small" id="md-fout" hidden></div>
      <div class="modal-actions"><span></span><div class="right"><button type="button" class="btn" id="md-cancel">Annuleren</button><button type="button" class="btn btn-primary" id="md-ok">${esc(knop)}</button></div></div>
    </div>`;
    document.body.appendChild(wrap);
    const input = wrap.querySelector('#md-input'); const fout = wrap.querySelector('#md-fout');
    // Weghalen MET dezelfde capture-vlag als hieronder bij het toevoegen (28 sep 2026,
    // audit): zonder `true` bleef de luisteraar hangen en slikte hij elke volgende
    // Escape in — daarna sloot geen enkel venster of fotoviewer meer met Esc.
    const sluit = (v) => { wrap.remove(); document.removeEventListener('keydown', toets, true); resolve(v); };
    const ok = () => {
      const v = input.value.trim();
      const probleem = valideer ? valideer(v) : (v ? '' : 'Vul iets in');
      if (probleem) { fout.textContent = probleem; fout.hidden = false; input.focus(); return; }
      sluit(v);
    };
    const toets = (e) => { if (e.key === 'Escape') { e.stopPropagation(); sluit(null); } else if (e.key === 'Enter' && document.activeElement === input) { e.preventDefault(); ok(); } };
    document.addEventListener('keydown', toets, true);
    wrap.querySelector('#md-cancel').onclick = () => sluit(null);
    wrap.querySelector('#md-ok').onclick = ok;
    wrap.onclick = (e) => { if (e.target === wrap) sluit(null); };
    setTimeout(() => { input.focus(); input.select(); }, 30);
  });
}

// BETAALD-KEUZE BIJ VERSTUREN (3 okt 2026, wens eigenaar): facturen staan standaard op
// betaald, maar dat klopt niet altijd. Daarom vraagt élke verzending van een FACTUUR
// (e-mail, WhatsApp, opnieuw versturen) eerst: "Kan deze factuur als betaald worden
// verstuurd?". Geeft true (betaald), false (nog niet betaald) of null (geannuleerd).
// De server past de keuze toe vóór PDF en tekst worden gemaakt.
// Trustpilot (5 okt 2026): bij een factuur PER E-MAIL staat er een vinkje "Trustpilot-
// uitnodiging meesturen" (alleen als het adres is ingesteld). De keuze komt in `uit.trustpilot`.
function vraagBetaaldBijVersturen({ nummer = '', bedrag = null, doel = '', kanaal = 'e-mail', huidig = '', alVerstuurd = false, trustpilotAl = '', uit = {} } = {}) {
  const tp = (state.meta && state.meta.trustpilot) || {};
  const tpTonen = kanaal === 'e-mail' && tp.aan;
  const tpAan = tpTonen && tp.standaardAan && !trustpilotAl;
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'mini-dialog-root';
    const bedragTxt = bedrag !== null && bedrag !== undefined && bedrag !== '' ? ` · € ${Number(bedrag).toFixed(2).replace('.', ',')}` : '';
    const nu = huidig === 'betaald' ? 'staat nu op <strong>Betaald</strong>' : huidig ? 'staat nu op <strong>Nog niet betaald</strong>' : '';
    wrap.innerHTML = `<div class="mini-dialog bk-dialog" role="dialog" aria-modal="true" aria-labelledby="bk-titel">
      <h3 id="bk-titel">Kan deze factuur als betaald worden verstuurd?</h3>
      <p class="muted small">Factuur ${esc(nummer || '(nieuw)')}${esc(bedragTxt)} · via ${esc(kanaal)}${doel ? ` naar ${esc(doel)}` : ''}${nu ? ` · ${nu}` : ''}</p>
      ${alVerstuurd ? '<p class="bk-let-op small">Let op: deze factuur is al eerder verstuurd. De klant krijgt nu een nieuwe versie.</p>' : ''}
      <div class="bk-keuzes">
        <button type="button" class="bk-keuze bk-ja${huidig === 'betaald' ? ' bk-huidig' : ''}" id="bk-ja"><strong>✓ Ja, is betaald</strong><span>De klant krijgt hem als voldaan ("Betaald op …", geen betaalverzoek). Telt mee als omzet.</span></button>
        <button type="button" class="bk-keuze bk-nee${huidig && huidig !== 'betaald' ? ' bk-huidig' : ''}" id="bk-nee"><strong>Nee, nog niet betaald</strong><span>De klant krijgt een betaalverzoek met vervaldatum. Staat open bij Facturen; je kunt later een herinnering sturen of op ✓ Betaald klikken.</span></button>
      </div>
      ${tpTonen ? `<label class="bk-tp"><input type="checkbox" id="bk-tp" ${tpAan ? 'checked' : ''}> <span><strong>Trustpilot-uitnodiging meesturen</strong> — de klant krijgt daarna van Trustpilot een verzoek om een review.${trustpilotAl ? ` <em>Al uitgenodigd op ${esc(fmtDateShort(trustpilotAl))}.</em>` : ''}</span></label>` : ''}
      <div class="modal-actions"><span></span><div class="right"><button type="button" class="btn" id="bk-cancel">Annuleren</button></div></div>
    </div>`;
    document.body.appendChild(wrap);
    const sluit = (v) => { uit.trustpilot = v !== null && !!(wrap.querySelector('#bk-tp') || {}).checked; wrap.remove(); document.removeEventListener('keydown', toets, true); resolve(v); };
    const toets = (e) => { if (e.key === 'Escape') { e.stopPropagation(); sluit(null); } };
    document.addEventListener('keydown', toets, true);
    wrap.querySelector('#bk-ja').onclick = () => sluit(true);
    wrap.querySelector('#bk-nee').onclick = () => sluit(false);
    wrap.querySelector('#bk-cancel').onclick = () => sluit(null);
    wrap.onclick = (e) => { if (e.target === wrap) sluit(null); };
    setTimeout(() => { const b = wrap.querySelector('.bk-huidig') || wrap.querySelector('#bk-ja'); if (b) b.focus(); }, 30);
  });
}
const betaaldToast = (keuze) => (keuze === true ? ' als betaald' : keuze === false ? ' met betaalverzoek (staat open)' : '');

// Bouwt een "Zet in Google Agenda"-link (opent Google met een vooraf ingevuld event).
// De afspraaktijd is lokale NL-tijd; we geven 'm zo door + ctz=Europe/Amsterdam zodat
// Google de juiste tijd toont (geen UTC-verschuiving).
function googleCalUrl({ title, at, end, details, location }) {
  const m = String(at || '').match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return '#';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  const p = (n) => String(n).padStart(2, '0');
  const fmt = (dt) => `${dt.getUTCFullYear()}${p(dt.getUTCMonth() + 1)}${p(dt.getUTCDate())}T${p(dt.getUTCHours())}${p(dt.getUTCMinutes())}00`;
  // Eindtijd: gebruik de opgegeven eindtijd als die geldig is en ná de begintijd ligt,
  // anders standaard +1 uur.
  const em = String(end || '').match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  let endDt = em ? new Date(Date.UTC(+em[1], +em[2] - 1, +em[3], +em[4], +em[5])) : null;
  if (!endDt || endDt.getTime() <= d.getTime()) endDt = new Date(d.getTime() + 60 * 60000);
  const pr = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Keyservice afspraak',
    dates: `${fmt(d)}/${fmt(endDt)}`,
    details: details || '',
    location: location || '',
    ctz: 'Europe/Amsterdam',
  });
  return 'https://calendar.google.com/calendar/render?' + pr.toString();
}

// Verwijderde opdracht(en) terughalen uit de prullenbak (voor de undo-knop).
async function restoreOrders(ids) {
  // Eerlijk melden (24 nov 2026): voorheen stond er altijd "Teruggehaald", ook als het niet lukte.
  let gelukt = 0; let fout = '';
  for (const id of ids) { try { await api(`/api/trash/${id}/restore`, 'POST'); gelukt++; } catch (err) { fout = err.message || 'onbekende fout'; } }
  if (gelukt === ids.length) toast(ids.length > 1 ? `${ids.length} teruggehaald` : 'Teruggehaald');
  else if (!gelukt) toast(`Terughalen is niet gelukt: ${fout}`, true);
  else toast(`${gelukt} van ${ids.length} teruggehaald — de rest lukte niet: ${fout}`, true);
  loadBoard();
}

// Herkomst-bron: rustige kleurklasse (pill) op basis van trefwoorden in de naam.
// Geen emoji-iconen (conform design-systeem) — alleen een subtiele kleur.
function sourceMeta(label) {
  const l = (label || '').toLowerCase();
  if (l.includes('groep')) return { icon: '', cls: 'src-groep' };
  if (l.includes('whatsapp') || l.includes('app')) return { icon: '', cls: 'src-whatsapp' };
  if (l.includes('mail')) return { icon: '', cls: 'src-email' };
  if (l.includes('telefoon') || l.includes('bel')) return { icon: '', cls: 'src-telefoon' };
  return { icon: '', cls: '' };
}

// Label voor het "afkomstig uit groep"-chipje. De vertrouwde "Raf Breda"-groep
// houdt het korte label "DRS"; andere opdracht-groepen (bv. "opdrachten tilburg
// omgeving") tonen hun ÉCHTE groepsnaam i.p.v. verkeerd "DRS".
function orderGroupLabel(o) {
  const g = String(o.originGroup || '').trim();
  if (!g) return 'Opdrachtgroep';
  const gl = g.toLowerCase();
  if (gl.includes('raf breda') || gl.includes('drs')) return 'DRS';
  return g.length > 24 ? g.slice(0, 22) + '…' : g;
}

// Bepaalt via welk kanaal een opdracht binnenkwam (voor de hoofdmenu's E-mail / WhatsApp).
function orderChannel(o) {
  const l = (o.source || '').toLowerCase();
  if (l.includes('mail')) return 'email';
  if (l.includes('whatsapp') || l.includes('app') || l.includes('groep')) return 'whatsapp';
  return 'other';
}

// ---------- State ----------
// view begint op 'overview' (28 sep 2026, audit): index.html toont Start als eerste
// scherm, maar hier stond 'board' — de live-verversing hield dan het verborgen bord
// bij en Start werd na het openen van de app nooit meer bijgewerkt.
const state = { me: null, meta: null, monteurs: [], orders: [], view: 'overview', channel: 'all' };

const statusLabel = (key) => (state.meta.statusLabels && state.meta.statusLabels[key]) || key;
const statusColor = (key) => {
  const s = (state.meta.statuses || []).find((x) => x.key === key);
  return s ? s.color : '#94a3b8';
};

// ---------- Rechten (spiegel van server/auth.js) ----------
// Rol = basisprofiel; de beheerder kan per gebruiker functies aan/uit zetten.
const ROLE_PERM_DEFAULTS = {
  admin:     { inbox: true,  orders: true,  deleteOrders: true,  customers: true,  invoicesAll: true,  finance: true,  conversie: true, system: true,  settings: true,  hardDelete: true },
  assistent: { inbox: true,  orders: true,  deleteOrders: true,  customers: true,  invoicesAll: true,  finance: false, conversie: true, system: false, settings: false, hardDelete: false },
  monteur:   { inbox: false, orders: false, deleteOrders: false, customers: false, invoicesAll: false, finance: false, conversie: false, system: false, settings: false, hardDelete: false },
};
function hasPerm(key) {
  if (!state.me) return false;
  if (state.me.role === 'admin') return true;
  const o = state.me.perms && typeof state.me.perms[key] === 'boolean' ? state.me.perms[key] : undefined;
  if (o !== undefined) return o;
  return !!(ROLE_PERM_DEFAULTS[state.me.role] || {})[key];
}

// ---------- Init ----------
(async function init() {
  const me = await api('/api/me');
  if (!me || !me.user) { window.location.href = '/'; return; }
  state.me = me.user; state.meta = me.meta;
  toonTestBalk();
  // Bovenbalk: zoeken werkt op elk scherm; de stand van de koppelingen elke 5 minuten bijwerken.
  try { initGlobalSearch(); laadTopKoppel(); setInterval(() => { if (!document.hidden) laadTopKoppel(); }, 5 * 60000); } catch { /* de bovenbalk mag het starten nooit breken */ }
  $('#userName').textContent = `${me.user.name} · ${me.user.role}`;
  $('#avatar').textContent = (me.user.name || '?').trim().charAt(0).toUpperCase();
  $('#aiMode').textContent = me.meta.aiMode === 'ai' ? 'AI actief' : 'AI: demo';

  // Admin-onderdelen: weg voor wie het recht niet heeft. Een element met
  // data-need="finance" (enz.) blijft staan als dat recht per gebruiker aanstaat.
  if (me.user.role !== 'admin') $$('.admin-only').forEach((el) => { const need = el.dataset.need; if (!need || !need.split('|').some(hasPerm)) el.remove(); });
  if (me.user.role === 'monteur') $$('.kantoor-only').forEach((el) => el.remove());
  toonCampagnesMenu();
  // Zijbalk volgt dezelfde rechten als het mobiele menu (navItems): geen menu-item
  // dat op een 403 uitkomt (audit 16 sep).
  if (me.user.role !== 'admin') {
    const eis = { inbox: 'inbox', trash: 'deleteOrders', customers: 'customers', monteurs: 'customers' };
    $$('.nav-item[data-view]').forEach((el) => { const need = eis[el.dataset.view]; if (need && !hasPerm(need)) el.hidden = true; });
  }
  if (me.user.role === 'monteur') {
    $$('.perm-write').forEach((el) => (el.hidden = true));
    // Noodroute (10 sep): een GEKOPPELDE monteur mag zelf een opdracht plakken of
    // aanmaken (ligt de bridge stil, dan komt de DRS-opdracht niet vanzelf binnen).
    // De server hangt zo'n kaart automatisch aan hemzelf.
    if (me.user.monteurId) ['#newOrderBtn', '#pasteOrderBtn'].forEach((s) => { const el = $(s); if (el) el.hidden = false; });
    // Monteur ziet alleen zijn eigen werk: Opdrachten + Agenda + eigen Facturen
    // (+ Inbox als de beheerder dat recht heeft aangezet).
    // Berichten mag sinds 15 aug óók voor de monteur — de server geeft hem alleen
    // gesprekken van zijn eigen klanten (en geen onbekende nummers).
    const monteurAllowed = ['board', 'agenda', 'invoices', 'chats'];
    if (hasPerm('inbox')) monteurAllowed.push('inbox');
    // Knoppen zonder data-view (zoals Zoeken in de onderbalk) blijven staan — die
    // verdwenen eerst mee omdat 'undefined' nooit in de lijst zit (audit 18 aug).
    $$('.nav-item, .bn-item').forEach((el) => { if (el.dataset.view && !monteurAllowed.includes(el.dataset.view)) el.hidden = true; });
    // Facturen in de onderbalk (punt 4): zijn dagafsluiting hoort op één tik te zitten.
    const bnInv = $('#bnInvoices'); if (bnInv) bnInv.hidden = false;
  }

  ruimMenuGroepenOp();
  bindNav();
  bindButtons();
  document.body.dataset.view = state.view; // CSS per scherm klopt ook vóór de eerste menuklik
  // Monteur start op zijn opdrachten (Overzicht is voor hem verborgen).
  if (me.user.role === 'monteur') goView('board');
  syncPush(); // dood push-abonnement stil herstellen (fire-and-forget)
  // Meldingen nog niet aan op dit toestel? Balk met één knop (alle rollen). Start wacht
  // er kort op (max 300 ms) zodat de balk niet ná de eerste tekening alles omlaag duwt.
  window._pushHintKlaar = checkPushHint();
  laadMededelingen().catch(() => {});
  await refreshAll();
  // Na een zelf-herlaad (nieuwe versie) terug naar hetzelfde scherm (28 sep 2026).
  await herstelPlekNaHerlaad();
  // Deeplink vanuit een pushmelding: /?open=<opdracht-id> opent direct die opdracht.
  try {
    const openId = new URLSearchParams(location.search).get('open');
    if (openId) { history.replaceState({}, '', location.pathname); setTimeout(() => { try { openOrderModal(openId); } catch { /* kaart bestaat niet meer */ } }, 600); }
    // /?drsrapport=1 (avondherinnering / dubbel-alarm) opent het DRS-rapport.
    if (new URLSearchParams(location.search).get('drsrapport') && state.meta?.drsRapport) { history.replaceState({}, '', location.pathname); setTimeout(() => openDrsRapport(), 600); }
  } catch { /* geen deeplink */ }
  // Terugkomst van de Google Agenda-koppeling.
  try {
    const gp = new URLSearchParams(location.search).get('google');
    if (gp) {
      history.replaceState({}, '', location.pathname);
      if (gp === 'verbonden') { toast('Google Agenda verbonden'); goView('settings'); }
      else if (gp === 'geweigerd') toast('Google-koppeling geweigerd', true);
      else if (gp === 'fout') toast('Google-koppeling mislukt — probeer opnieuw', true);
    }
  } catch { /* geen probleem */ }
  refreshWaStatus();
  setInterval(() => { if (!document.hidden) refreshWaStatus(); }, 60000);
  startLiveUpdates();
  maybeMorningDigest();
})();

// Voorkeur: opent de status-scan elke ochtend vanzelf? STANDAARD UIT. Het venster
// popte vroeger elke dag ongevraagd open en was nergens uit te zetten; nu kiest de
// gebruiker dat zelf (vinkje in de status-scan zelf, opgeslagen in de browser).
function digestAutoOn() {
  try { return localStorage.getItem('ks_digestAuto') === '1'; } catch { return false; }
}

// Toont de status-scan één keer per dag automatisch (ochtend-samenvatting) voor
// admin/assistent — alleen als de gebruiker dat expliciet heeft aangezet. De knop
// "Status-scan" blijft altijd gewoon werken.
function maybeMorningDigest() {
  if (state.me.role === 'monteur') return;
  if (!digestAutoOn()) return;
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (localStorage.getItem('ks_lastDigest') === today) return;
    localStorage.setItem('ks_lastDigest', today);
  } catch { return; }
  setTimeout(() => { if ($('#modalRoot').hidden) openDigestModal(); }, 1500);
}

// Live-updates: checkt elke 5s of er iets veranderd is op de server en ververst
// dan automatisch de huidige weergave — geen handmatig verversen nodig.
let _lastPulse = null;
// Onthoud wanneer de gebruiker voor het laatst scrollde/tikte/typte, zodat we het
// scherm niet midden in een swipe/scroll opnieuw opbouwen (voorkomt schokkerig gevoel).
window._lastInteract = 0;
['touchstart', 'touchmove', 'pointerdown', 'wheel', 'scroll', 'keydown'].forEach((ev) =>
  window.addEventListener(ev, () => { window._lastInteract = Date.now(); }, { passive: true, capture: true }));
// Welk deel van elk scherm tekent de pulse opnieuw? (28 sep 2026, audit) Alleen een
// invoerveld/keuzelijst BINNEN dat deel houdt de verversing tegen. Voorheen stopte
// ELK veld met focus alles — een gekozen bord-filter (een <select> houdt op de pc de
// focus) of een leeg zoekveld bevroor het bord én de tellers tot je ergens anders
// klikte. De velden in de schermkop (#boardSearch, filters, #inboxFilter, #chatZoek,
// #globalSearch, #wr-offset) worden nooit hertekend en blokkeren dus niet meer.
const PULSE_HERTEKEN = { overview: '.ov-dyn', board: '#board', inbox: '#reviewList', customers: '#customerList', chats: '#chatList, #chatPane' };
function isInvoerVeld(a) { return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); }
function veldInHertekenGebied(view) {
  const a = document.activeElement;
  if (!isInvoerVeld(a) || ['cpText', 'cpZoekIn', 'cpSjZoek'].includes(a.id)) return false; // het chat-typveld en de zoekvelden van het gesprek worden nooit hertekend
  const sel = PULSE_HERTEKEN[view];
  return !!(sel && a.closest && a.closest(sel));
}
// ZELF-VERVERSING NA EEN DEPLOY (18 aug; 28 sep 2026 rustiger): een nieuwe versie wordt
// niet meer midden in het lezen ingeladen, maar zodra de app naar de achtergrond gaat
// (ander tabblad/app), bij terugkomst, of na 10 minuten zonder aanraking. Daarna zet
// de app je terug op hetzelfde scherm, dezelfde kolom en dezelfde scrollhoogte —
// voorheen sprong elke open telefoon na een deploy terug naar Start.
// Staat er ergens iets dat is ingetypt maar nog niet is opgeslagen/verstuurd? Gebruikt voor
// de zelf-verversing na een update én voor de vraag van de browser bij het sluiten of
// verversen van het tabblad (24 nov 2026: zonder dit was het werk zonder melding weg).
// `herlaad`: bij een verversing blijven concepten van gesprekken en inbox-correcties bewaard
// (sessionStorage); die hoeven een verversing dus niet tegen te houden. Een concept in een
// gesprek dat NIET open staat houdt nooit iets tegen (anders bleef de vraag de hele dag komen).
function ietsOnbewaard({ herlaad = false } = {}) {
  try {
    if (!$('#modalRoot')?.hidden && modalHeeftWijzigingen()) return 'een open venster';
    if (($('#cpText')?.value || '').trim()) return 'een getypt bericht';
    if (state.view === 'chats' && _chatActive && (_chatBijlagen[_chatActive] || []).length) return 'een bijlage die nog niet is verstuurd';
    if (state.view === 'settings' && instellingenGewijzigd().length) return 'Instellingen';
    if (!herlaad && invoerSnapshot($('#reviewList')).length) return 'een correctie in de inbox';
    if (($('#tkSnelTitel')?.value || '').trim()) return 'een nieuwe taak';
  } catch { /* twijfel = niets tegenhouden */ }
  return '';
}
// Een tel:/mailto:-link of een download verlaat de pagina niet, maar Chrome/Android vuurt er
// wél beforeunload voor af: de monteur met een getypte notitie kreeg dan "Site verlaten?" bij
// Bellen. Na zo'n klik vragen we daarom even niet.
document.addEventListener('click', (e) => {
  const a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
  const h = a.getAttribute('href') || '';
  if (/^(tel:|mailto:|sms:|whatsapp:|geo:|maps:)/i.test(h) || a.hasAttribute('download') || /^\/api\/backup\/download/.test(h)) window._geenVerlaatVraagTot = Date.now() + 2500;
}, true);
window.addEventListener('beforeunload', (e) => {
  if (window._appReloading || window._uitloggen) return;
  if (Date.now() < (window._geenVerlaatVraagTot || 0)) return;
  if (!ietsOnbewaard()) return;
  e.preventDefault(); e.returnValue = '';   // de browser toont zijn eigen vraag "Site verlaten?"
});
function veiligOmTeHerladen() {
  if (window._dragging || !$('#modalRoot')?.hidden) return false;
  if (($('#cpText')?.value || '').trim()) return false;
  if (ietsOnbewaard({ herlaad: true })) return false;
  if (boardSel.size || inboxSel.size) return false;
  // Instellingen: vaak half ingevulde (nog niet opgeslagen) velden zonder focus.
  if (state.view === 'settings') return false;
  // Hier bewust de BREDE check: nooit herladen terwijl er ergens een veld focus heeft.
  if (isInvoerVeld(document.activeElement)) return false;
  return true;
}
function bewaarPlek() {
  try {
    sessionStorage.setItem('ksHerlaadPlek', JSON.stringify({ at: Date.now(), view: state.view, channel: state.channel, boardTab: state.boardTab || '', y: window.scrollY, inboxFilter: $('#inboxFilter')?.value || '' }));
  } catch { /* geen opslag: dan gewoon Start */ }
}
function probeerHerladen(nu = false) {
  if (!window._nieuweVersie || window._appReloading) return;
  const stil = Date.now() - (window._lastInteract || 0) > 10 * 60000;
  if (!nu && !document.hidden && !stil) return;
  if (!veiligOmTeHerladen()) return;
  window._appReloading = true;
  bewaarPlek();
  if (document.hidden) { location.reload(); return; }
  toast('Nieuwe versie van het CRM — het scherm ververst zich even…');
  setTimeout(() => location.reload(), 1500);
}
async function herstelPlekNaHerlaad() {
  let plek = null;
  try { plek = JSON.parse(sessionStorage.getItem('ksHerlaadPlek') || 'null'); sessionStorage.removeItem('ksHerlaadPlek'); } catch { return; }
  if (!plek || !plek.view || Date.now() - (plek.at || 0) > 5 * 60000) return;
  // Alleen een scherm dat deze rol ook via het menu kan openen.
  const menu = $(`.nav-item[data-view="${plek.view}"]`) || $(`.bn-item[data-view="${plek.view}"]`);
  if (!menu || menu.hidden || (plek.view === 'settings' && !hasPerm('settings'))) return;
  if (plek.boardTab) state.boardTab = plek.boardTab;
  const inf = $('#inboxFilter');
  if (plek.inboxFilter && inf && [...inf.options].some((o) => o.value === plek.inboxFilter)) inf.value = plek.inboxFilter;
  const tab = (plek.channel && $(`.nav-item[data-view="${plek.view}"][data-channel="${plek.channel}"]`)) || $(`.nav-item[data-view="${plek.view}"]`);
  try {
    if (plek.view !== state.view || (plek.channel || 'all') !== (state.channel || 'all')) await showView(plek.view, tab);
    if (plek.view === 'board' && ['email', 'whatsapp'].includes(plek.channel) && state.channel !== plek.channel) await zetBoardKanaal(plek.channel);
    else await window._viewLaad;
  } catch { return; }
  // Pas ná het laden scrollen, anders klemt de browser de positie op een nog lege pagina.
  if (plek.y > 0) requestAnimationFrame(() => window.scrollTo(0, plek.y));
}
async function startLiveUpdates() {
  const tick = async () => {
    // Tabblad/PWA op de achtergrond: niets ophalen (28 sep 2026). Bij terugkomst volgt
    // meteen één ronde (visibilitychange hieronder).
    if (document.hidden) return;
    // Niet verversen tijdens slepen.
    if (window._dragging) return;
    try {
      const p = await api('/api/pulse');
      if (!p) return;
      // Slepen begonnen terwijl de pulse onderweg was? Dan nu niets hertekenen.
      if (window._dragging) { window._boardRenderNaSleep = true; return; }
      // Nieuwe versie op de server (deploy geweest)? Zie probeerHerladen.
      if (p.appV) {
        if (!window._appV) window._appV = p.appV;
        else if (window._appV !== p.appV) { window._nieuweVersie = true; probeerHerladen(); }
      }
      if (window._appReloading) return;
      // Kolommen gewijzigd door een collega (hernoemd/toegevoegd)? Kolomlijst verversen,
      // anders geeft slepen naar de nieuwe kolom "Ongeldige status" (audit 18 aug).
      if (p.metaV) {
        if (!window._metaV) window._metaV = p.metaV;
        else if (window._metaV !== p.metaV) { window._metaV = p.metaV; refreshMeta().then(() => { if (state.view === 'board') loadBoard(); }).catch(() => {}); }
      }
      // Tellers ALTIJD bijwerken — ook met een open venster of een veld met focus
      // (28 sep 2026: een factuur-venster kon de Inbox-/Berichten-teller minutenlang bevriezen).
      const badge = $('#inboxBadge');
      if (badge) { badge.textContent = p.pendingReviews; badge.hidden = p.pendingReviews === 0; }
      const bn = $('#bnInboxBadge'); if (bn) { bn.textContent = p.pendingReviews; bn.hidden = p.pendingReviews === 0; }
      // Berichten-badge = aantal GESPREKKEN met ongelezen berichten (zelfde bron als de
      // groene tellers in de lijst; voorheen streden twee tellers met elkaar om dit vak).
      const ong = p.chatsOngelezen ?? p.newChats ?? 0;
      const cb = $('#chatBadge');
      if (cb) { cb.textContent = ong; cb.hidden = !ong; }
      const bnc = $('#bnChatBadge');
      if (bnc) { bnc.textContent = ong; bnc.hidden = !ong; }
      const drsB = $('#drsReportBadge');
      if (drsB) { const n = p.drsTeMelden || 0; drsB.textContent = n; drsB.hidden = !n; }
      // Nieuwe (of door de beheerder ingetrokken) mededeling → de balk bovenaan bijwerken.
      if ((p.meded || '') !== (window._mededSleutel ?? '')) laadMededelingen().catch(() => {});
      // Mailbox bijna vol? Rood lampje in de zijbalk (verdwijnt vanzelf na opruimen).
      const mw = $('#mailboxWarn');
      if (mw) {
        if (typeof p.mailboxPct === 'number') { mw.textContent = `Mailbox ${p.mailboxBox || ''} ${p.mailboxPct}% VOL — ruim op!`; mw.hidden = false; }
        else mw.hidden = true;
      }
      if (_lastPulse === null) { _lastPulse = p.v; return; }
      // Alleen de inhoud verversen als er écht iets veranderd is.
      if (p.v === _lastPulse) return;
      // Geen rustig moment? Dan de inhoud nu overslaan — _lastPulse blijft staan, dus
      // de volgende ronde probeert het opnieuw. Niet tijdens een open venster, vlak na
      // scrollen/tikken (vooral mobiel) of met een veld met focus in het deel dat
      // opnieuw getekend wordt.
      if (!$('#modalRoot').hidden) return;
      if (Date.now() - (window._lastInteract || 0) < 2500) return;
      if (veldInHertekenGebied(state.view)) return;
      // Bezig met een bulk-selectie? Dan het bord met rust laten tot je klaar bent —
      // anders schuift alles onder je vingers weg terwijl je aan het aanvinken bent.
      if (state.view === 'board' && boardSel.size) return;
      // Inbox: selectie of half ingetypte correctie open? Dan óók met rust laten.
      if (state.view === 'inbox' && (inboxSel.size || inboxHeeftBewerking())) return;
      const stilFout = (e) => console.warn('[pulse] verversen mislukt:', e?.message);
      if (state.view === 'overview') loadOverview().catch(stilFout);
      else if (state.view === 'board') loadBoard().catch(stilFout);
      else if (state.view === 'inbox') loadInbox().catch(stilFout);
      else if (state.view === 'customers') loadCustomers().catch(stilFout);
      else if (state.view === 'chats') loadChats(true).catch(stilFout);
      _lastPulse = p.v;
    } catch { /* offline: volgende keer opnieuw */ }
  };
  window._pulseTick = tick; // voor de browser-test en de terugkomst-ronde
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { probeerHerladen(true); return; }
    if (window._nieuweVersie) probeerHerladen(true);
    tick(); // terug in beeld: meteen bijwerken i.p.v. tot 5 s oude gegevens
  });
  tick();
  setInterval(tick, 5000);
}

// Toont of de WhatsApp-bridge nog draait (groen) of stil ligt (rood).
async function refreshWaStatus() {
  const el = $('#waStatus');
  if (!el) return;
  try {
    const s = await api('/api/whatsapp/status');
    // Gedeeld met o.a. de verbindingstest-tabel: is de bridge levend of niet.
    window._waBridgeOnline = s.configured ? !!s.online : null;
    if (!s.configured) { el.hidden = true; return; } // nooit gekoppeld: niks tonen
    el.hidden = false;
    if (s.online) {
      el.textContent = 'WhatsApp: actief';
      // Diagnose in de tooltip: wanneer kwam het laatste bericht BINNEN? Zo zie je
      // meteen of ontvangen ook echt werkt (en niet alleen het proces draait).
      el.title = s.lastIncomingAgeMin != null ? `Laatste bericht ontvangen: ${s.lastIncomingAgeMin} min geleden` : '';
      el.classList.remove('wa-down'); el.classList.add('wa-up');
    } else {
      const mins = s.ageSeconds ? Math.round(s.ageSeconds / 60) : '?';
      el.textContent = `WhatsApp: GESTOPT (${mins} min stil)`;
      el.classList.remove('wa-up'); el.classList.add('wa-down');
    }
  } catch { el.hidden = true; }
}

async function refreshMeta() {
  const me = await api('/api/me');
  if (me && me.meta) state.meta = me.meta;
}

function bindNav() {
  $$('.nav-item').forEach((tab) => tab.addEventListener('click', () => showView(tab.dataset.view, tab)));
  // Onderbalk (mobiel): zelfde acties + een zoek-knop die de command palette opent.
  $$('.bn-item').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.action === 'search') { openCommandPalette(); return; }
    showView(b.dataset.view, b);
  }));
  $('#logoutBtn').addEventListener('click', async () => {
    // Eerst vragen als er nog iets openstaat: na het uitloggen is het niet meer op te slaan.
    const wat = ietsOnbewaard();
    if (wat && !confirm(`Er staat nog iets dat niet is opgeslagen (${wat}).\n\nOK = toch uitloggen (het gaat verloren).\nAnnuleren = blijven.`)) return;
    window._uitloggen = true;
    try { sessionStorage.removeItem('ksChatConcept'); sessionStorage.removeItem('ksChatBijlagen'); sessionStorage.removeItem('ksInboxGetypt'); _inboxGetypt.clear(); } catch { /* niets te wissen */ }
    await api('/api/logout', 'POST'); window.location.href = '/';
  });
  $('#accountBtn').addEventListener('click', openAccountModal);
  const themeBtn = $('#themeBtn');
  if (themeBtn) {
    const syncLabel = () => { themeBtn.textContent = document.documentElement.dataset.theme === 'dark' ? 'Lichte modus' : 'Nachtmodus'; };
    syncLabel();
    themeBtn.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      if (dark) { delete document.documentElement.dataset.theme; try { localStorage.setItem('ks_theme', 'light'); } catch {} }
      else { document.documentElement.dataset.theme = 'dark'; try { localStorage.setItem('ks_theme', 'dark'); } catch {} }
      syncLabel();
    });
  }
}

// ---------- Berichten-scherm (7 aug 2026): alle klantgesprekken op één plek ----------
// Links de gesprekken (nieuwste bovenaan, ongelezen-teller), rechts het gekozen gesprek
// als chat met een verstuur-balk. Op mobiel: lijst -> tik -> gesprek vult het scherm,
// terugknop linksboven. Versturen loopt via de beveiligde wachtrij op de server; de
// historie is dezelfde als "Alles van deze klant" op de kaart, dus alles blijft gekoppeld.
let _chatActive = null;         // customerId van het open gesprek
let _chatList = [];             // laatste lijst (voor naam/kaart in de kop)
let _lastChatListHtml = '';     // geknipper-vangrail (zelfde patroon als het bord)
let _lastChatMsgsHtml = '';
// TABBLADEN IN HET GESPREK (1 dec 2026, wens eigenaar "duidelijk zien of het gesprek via WhatsApp
// of via e-mail loopt"): per gesprek de gekozen tab — 'whatsapp' | 'email' | 'alles'. De tab
// bepaalt ook waarlangs je antwoord gaat (WhatsApp-tab = appje, E-mail-tab = e-mail).
const _chatTab = {};
function chatStatusChip(s) {
  if (s === 'queued') return '<span class="inv-st verzonden" title="Staat klaar; de wachtrij verstuurt hem zo">wachtrij</span>';
  if (s === 'sent') return '<span class="inv-st betaald" title="Verstuurd">✓</span>';
  if (s === 'failed') return '<span class="inv-st verlopen" title="Versturen is niet gelukt">mislukt</span>';
  return '';
}
async function loadChats(fromPulse) {
  const wrap = $('#chatsWrap');
  if (!wrap) return;
  if (!wrap.dataset.init) {
    wrap.dataset.init = '1';
    wrap.innerHTML = `<div id="chatStatusBar" class="chat-statusbar" hidden></div><div class="chats-layout" id="chatsLayout"><aside class="chat-list-kolom"><div class="chat-zoek">${icon('search', 13)}<input id="chatZoek" type="search" placeholder="Zoek klant, nummer of opdracht" autocomplete="off"></div><div id="chatFilters" class="chat-filters" role="tablist" aria-label="Gesprekken filteren"></div><div id="chatList" class="chat-list"></div></aside><section id="chatPane" class="chat-pane"><div class="cp-empty muted">Kies links een gesprek</div></section></div>`;
    // Zoeken filtert de lijst lokaal (naam / telefoon / e-mail / opdrachttitel), 150 ms debounce.
    let zoekTimer = null;
    $('#chatZoek').oninput = () => { clearTimeout(zoekTimer); zoekTimer = setTimeout(() => { _lastChatListHtml = ''; tekenChatLijst(_chatList); }, 150); };
    bindChatVeeg();
  }
  if (!fromPulse) renderChatStatus();
  // Op de TELEFOON begint het scherm altijd met de lijst: het open gesprek van de
  // vorige keer zou anders de hele lijst verbergen en je weet niet meer waar je bent.
  // Op desktop (twee kolommen) blijft het open gesprek juist netjes staan.
  if (!fromPulse && _chatActive && window.matchMedia('(max-width: 820px)').matches) {
    _chatActive = null; _lastChatMsgsHtml = ''; _chatHist = null; chatHistorieWeg();
    const p = $('#chatPane'); if (p) { p.innerHTML = '<div class="cp-empty muted">Kies een gesprek</div>'; delete p.dataset.chat; delete p.dataset.tab; }
  }
  $('#chatsLayout')?.classList.toggle('active-chat', !!_chatActive);
  syncChatStatusBar();
  if (!fromPulse && state.me?.role !== 'monteur') api('/api/chats/seen', 'POST').catch(() => {});   // teamteller: niet voor de monteur (gaf elke keer een 403)
  let list;
  try { list = await api('/api/chats'); } catch { return; }
  if (!Array.isArray(list)) return;
  _chatList = list;
  // Open gesprek met precies één nieuw bericht van de klant: dan weten we het kanaal al en hoeft
  // de teller niet eerst even op te lichten. In alle andere gevallen beslist renderChatPane
  // (met de verse berichten erbij).
  { const open = _chatActive ? list.find((c) => c.id === _chatActive) : null; if (open && open.unread === 1 && !open.lastOut && open.lastKanaal) leesOpenGesprek({ kanalen: [open.lastKanaal === 'email' ? 'email' : 'whatsapp'] }); }
  // Zelfde betekenis als de pulse-badge: aantal gesprekken met iets ongelezens.
  const ongelezenChats = list.filter((c) => c.unread > 0).length;
  const badge = $('#chatBadge');
  if (badge) { badge.textContent = ongelezenChats; badge.hidden = ongelezenChats === 0; }
  const bnc = $('#bnChatBadge');
  if (bnc) { bnc.textContent = ongelezenChats; bnc.hidden = ongelezenChats === 0; }
  tekenChatLijst(list);
  zetChatHoogte();
  if (_chatActive) renderChatPane(!fromPulse);
}
// Het gesprek dat OPEN staat en waar je naar kijkt is gelezen (2 dec 2026): een nieuw bericht
// erin maakte het gesprek "ongelezen" en telde mee in de teller, tot je wegklikte en terugkwam.
// Alleen als het venster echt voor staat (niet op een ander tabblad of programma), en nooit bij
// een gesprek dat je zelf op ongelezen hebt gezet.
// EN ALLEEN ALS HET NIEUWE BERICHT OOK ECHT IN BEELD STAAT (naloop 2 dec): staat het tabblad
// E-mail open en komt er een appje binnen, of lees je een stuk terug, dan zie je het nieuwe
// bericht niet — dan blijft het gesprek ongelezen tot je naar dat tabblad gaat of naar beneden
// scrolt. `opt.kanalen` = de kanalen van de ongelezen berichten als de aanroeper die al weet;
// anders komen ze uit de zojuist opgehaalde geschiedenis.
let _chatLeesBezig = false;
function leesOpenGesprek(opt = {}) {
  if (!_chatActive || state.view !== 'chats' || document.visibilityState !== 'visible' || !document.hasFocus()) return false;
  const pane = $('#chatPane'); if (!pane || pane.dataset.chat !== _chatActive) return false;
  const item = _chatList.find((c) => c.id === _chatActive);
  if (!item || !(item.unread > 0) || item.handOngelezen) return false;
  const tab = pane.dataset.tab || 'alles';
  let kanalen = opt.kanalen;
  if (!kanalen) {
    if (!_chatHist || _chatHist.cid !== _chatActive) return false;
    const inkomend = ((_chatHist.h && _chatHist.h.items) || []).filter((t) => t.channel !== 'systeem' && !t.outgoing);
    if (inkomend.length < item.unread) return false;            // niet alles opgehaald: niet gokken
    kanalen = inkomend.slice(-item.unread).map((t) => (t.channel === 'email' ? 'email' : 'whatsapp'));
  }
  if (!kanalen.length || (tab !== 'alles' && kanalen.some((k) => k !== tab))) return false;
  const box = $('#cpMsgs'); if (!box || box.scrollHeight - box.scrollTop - box.clientHeight > 80) return false;   // je leest terug: het nieuwe bericht staat onder beeld
  item.unread = 0;
  if (!_chatLeesBezig) {
    _chatLeesBezig = true;
    api(`/api/chats/${encodeURIComponent(_chatActive)}/read`, 'POST').catch(() => {}).finally(() => { _chatLeesBezig = false; });
  }
  return true;
}
function leesOpenGesprekEnToon(opt) { if (!leesOpenGesprek(opt)) return false; _lastChatListHtml = ''; tekenChatLijst(_chatList); zetChatBadges(); return true; }
// Terug in het venster: eerst de berichten vers ophalen (de controle hierboven draait daarna vanzelf).
window.addEventListener('focus', () => { if (state.view === 'chats' && _chatActive && $('#chatPane')?.dataset.chat === _chatActive) renderChatPane(false); });
// Gesprekkenlijst tekenen, met het zoekfilter (23 sep 2026: "zoeken naar klanten in
// Berichten, subtiel"). Telefoon genormaliseerd (+31 ↔ 06) zodat een nummer altijd matcht.
function chatMatcht(c, q) {
  if (!q) return true;
  const hooi = `${c.name || ''} ${c.phone || ''} ${c.email || ''} ${c.orderTitle || ''} ${c.lastBody || ''}`.toLowerCase();
  if (hooi.includes(q)) return true;
  const qd = q.replace(/\D/g, '').replace(/^(0031|31)/, '0');
  if (qd.length < 4) return false;
  const tel = String(c.phone || c.id || '').replace(/\D/g, '').replace(/^(0031|31)/, '0');
  return tel.includes(qd);
}
// ---- Gesprekkenlijst in WhatsApp-stijl (20 okt 2026, wens eigenaar: "op mijn telefoon zie
// ik niet welke berichten open staan … maak het zoals WhatsApp"). Rondje met initialen,
// naam + tijd, vinkjes bij ons laatste bericht, groene teller bij ongelezen, en
// filterknoppen Alle / Ongelezen / Wacht op antwoord.
let _chatFilter = 'alle';
// Getypte, nog niet verstuurde tekst per gesprek. Staat ook in sessionStorage, zodat een
// verversing (F5 of de zelf-verversing na een update) hem niet kwijtmaakt.
const _chatConcept = (() => { try { const o = JSON.parse(sessionStorage.getItem('ksChatConcept') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } })();
function bewaarChatConcept() { try { sessionStorage.setItem('ksChatConcept', JSON.stringify(_chatConcept)); } catch { /* geen opslag: dan alleen in dit scherm */ } }
const CHAT_AVATAR_KLEUREN = ['#00a884', '#4a7fd6', '#c2554f', '#d4893a', '#8e6cd1', '#3f9d6b', '#cc5f8f', '#2b9fb3', '#b08d57', '#6b7fa3'];
function chatInitialen(naam) {
  const woorden = String(naam || '').replace(/\b(b\.?v\.?|v\.?o\.?f\.?|n\.?v\.?)\b/gi, '').split(/[\s\-–—&,.]+/).filter((w) => /[a-zà-ÿ]/i.test(w));
  if (!woorden.length) return '';
  const eerste = woorden[0][0];
  const tweede = woorden.length > 1 ? woorden[woorden.length - 1][0] : (woorden[0][1] || '');
  return (eerste + tweede).toUpperCase();
}
function chatAvatarHTML(c) {
  const ini = c.nieuw ? '' : chatInitialen(c.name);
  if (!ini) return `<span class="ci-av ci-av-leeg" aria-hidden="true">${icon('user', 26)}</span>`;
  let h = 0; for (const ch of String(c.name || c.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="ci-av" style="background:${CHAT_AVATAR_KLEUREN[h % CHAT_AVATAR_KLEUREN.length]}" aria-hidden="true">${esc(ini)}</span>`;
}
// Tijd zoals WhatsApp: vandaag "19:42", gisteren "gisteren", deze week de dag, daarna de datum.
function chatTijd(at) {
  const d = new Date(at || 0);
  if (!at || isNaN(d)) return '';
  const nu = new Date();
  const dagStart = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const verschil = Math.round((dagStart(nu) - dagStart(d)) / 86400000);
  if (verschil <= 0) return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (verschil === 1) return 'gisteren';
  if (verschil < 7) return d.toLocaleDateString('nl-NL', { weekday: 'long' });
  const dm = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  return d.getFullYear() === nu.getFullYear() ? dm : `${dm}-${String(d.getFullYear()).slice(2)}`;
}
function chatVinkjeHTML(c) {
  switch (c.lastTick) {
    case 'mislukt': return '<span class="ci-tick ci-tick-fout" title="Niet bezorgd">!</span>';
    case 'wachtrij': return `<span class="ci-tick" title="Staat klaar voor verzending">${icon('clock', 13)}</span>`;
    case 'gelezen': return '<span class="ci-tick ci-tick-blauw" title="Gelezen">✓✓</span>';
    case 'afgeleverd': return '<span class="ci-tick" title="Afgeleverd">✓✓</span>';
    case 'verstuurd': return '<span class="ci-tick" title="Verstuurd">✓</span>';
    case 'mail': return `<span class="ci-tick ci-tick-mail" title="Verstuurd per e-mail">${icon('mail', 13)}</span>`;
    default: return c.lastOut ? '<span class="ci-tick" title="Verstuurd">✓</span>' : '';
  }
}
function chatFilterTellers(list) {
  return { ongelezen: list.filter((c) => c.unread > 0).length, wacht: list.filter((c) => c.wacht).length };
}
// Loopt dit gesprek (ook) via dit kanaal? Voor de filters WhatsApp / E-mail (2 dec 2026).
function chatHeeftKanaal(c, kanaal) {
  const kn = Array.isArray(c.kanalen) && c.kanalen.length ? c.kanalen : [c.lastKanaal || 'whatsapp'];
  return kn.includes(kanaal);
}
function tekenChatFilters(list) {
  const el = $('#chatFilters'); if (!el) return;
  const t = chatFilterTellers(list || []);
  const knoppen = [['alle', 'Alle', 0], ['ongelezen', 'Ongelezen', t.ongelezen]];
  if (state.me?.role !== 'monteur') knoppen.push(['wacht', 'Wacht op antwoord', t.wacht]);
  knoppen.push(['whatsapp', 'WhatsApp', 0], ['email', 'E-mail', 0]);
  const html = knoppen.map(([k, l, n]) => `<button type="button" class="chat-filter${_chatFilter === k ? ' active' : ''}" data-f="${k}" role="tab" aria-selected="${_chatFilter === k}">${l}${n ? ` <span class="chat-filter-n">${n}</span>` : ''}</button>`).join('');
  if (el.innerHTML !== html) {
    el.innerHTML = html;
    $$('.chat-filter', el).forEach((b) => b.onclick = () => { _chatFilter = b.dataset.f; _lastChatListHtml = ''; tekenChatLijst(_chatList); $('#chatList') && ($('#chatList').scrollTop = 0); });
  }
}
// De twee tellers (zijbalk + onderbalk) uit de lijst zelf: aantal gesprekken met iets ongelezens.
function zetChatBadges() {
  const n = (_chatList || []).filter((c) => c.unread > 0).length;
  for (const b of [$('#chatBadge'), $('#bnChatBadge')]) if (b) { b.textContent = n; b.hidden = n === 0; }
}
// VEGEN EN HERTEKENEN (2 dec 2026, eindcontrole). Een aanraking blijft horen bij het element waar
// hij begon. Wordt dat element intussen vervangen (live-verversing, antwoord van de server), dan
// komt het loslaten nooit meer bij de lijst of het gesprek aan: de veeg ging verloren, het
// gesprek bleef scheef staan en de sleepvlag hield 20 seconden lang ELKE verversing tegen.
// Daarom (1) luisteren bewegen en loslaten op het aangeraakte element ZELF en (2) wacht het
// hertekenen tot de vinger los is.
let _chatLijstVinger = 0;          // wanneer kwam er een vinger op een rij van de lijst (0 = geen)
let _chatVeegSinds = 0;            // wanneer begon een veeg in de lijst of in het gesprek (0 = geen)
let _chatLijstNaVeeg = false;      // de lijst moet opnieuw getekend worden zodra de vinger los is
let _chatPaneNaVeeg = false;       // idem voor de berichten van het open gesprek
function chatVingerOpLijst() { return !!_chatLijstVinger && Date.now() - _chatLijstVinger < 15000; }
function chatVeegBezig() { return !!_chatVeegSinds && Date.now() - _chatVeegSinds < 20000; }
function chatNaVeeg(wacht = 0) {
  setTimeout(() => {
    if (chatVeegBezig() || chatVingerOpLijst()) return;
    if (_chatLijstNaVeeg) { _chatLijstNaVeeg = false; _lastChatListHtml = ''; tekenChatLijst(_chatList); }
    if (_chatPaneNaVeeg) { _chatPaneNaVeeg = false; if (_chatActive && state.view === 'chats') renderChatPane(false, { uitCache: true }); }
  }, wacht);
}
// Bewegen/loslaten volgen op het aangeraakte element. Geeft een functie terug die de luisteraars weghaalt.
function volgAanraking(doel, opBeweeg, opEinde) {
  if (!doel || !doel.addEventListener) return () => {};
  const los = () => { doel.removeEventListener('touchmove', opBeweeg); doel.removeEventListener('touchend', klaar); doel.removeEventListener('touchcancel', klaar); };
  function klaar(e) { los(); opEinde(e.type === 'touchcancel'); }
  doel.addEventListener('touchmove', opBeweeg, { passive: false });
  doel.addEventListener('touchend', klaar); doel.addEventListener('touchcancel', klaar);
  return los;
}
// Wat doet een veeg over een gesprek in de lijst? (2 dec 2026) Naar RECHTS: gelezen/ongelezen.
// Naar LINKS: Afgehandeld als de klant wacht, anders vastpinnen/losmaken. Het label onder de
// rij laat tijdens het vegen zien wat er gaat gebeuren. Zelfde acties als het menu (⋯ / rechts
// klikken / lang indrukken), zodat het op de laptop precies zo werkt.
function chatVeegActies(c) {
  const kantoor = state.me?.role !== 'monteur';
  return {
    rechts: c.unread > 0 ? { actie: 'gelezen', label: 'Gelezen', icoon: 'check' } : { actie: 'ongelezen', label: 'Ongelezen', icoon: 'message' },
    links: (c.wacht && kantoor) ? { actie: 'afgehandeld', label: 'Afgehandeld', icoon: 'check' }
      : (c.vast ? { actie: 'los', label: 'Losmaken', icoon: 'pin' } : { actie: 'vast', label: 'Vastpinnen', icoon: 'pin' }),
  };
}
function tekenChatLijst(list) {
  tekenChatFilters(list);
  const q = ($('#chatZoek')?.value || '').trim().toLowerCase();
  const filter = _chatFilter === 'ongelezen' ? (c) => c.unread > 0
    : _chatFilter === 'wacht' ? (c) => c.wacht
      : _chatFilter === 'whatsapp' ? (c) => chatHeeftKanaal(c, 'whatsapp')
        : _chatFilter === 'email' ? (c) => chatHeeftKanaal(c, 'email')
          : () => true;
  const zichtbaar = (list || []).filter((c) => filter(c) && chatMatcht(c, q));
  const rij = (c) => {
    const ongelezen = c.unread > 0;
    const kanaal = !c.lastOut && c.lastKanaal === 'email' ? `<span class="ci-kanaal" title="E-mail">${icon('mail', 13)}</span>` : '';
    // Via welk kanaal loopt dit gesprek? Groen WhatsApp-icoon en/of blauwe envelop.
    const kn = Array.isArray(c.kanalen) && c.kanalen.length ? c.kanalen : [c.lastKanaal || 'whatsapp'];
    const kanalen = `<span class="ci-kanalen">${kn.includes('whatsapp') ? `<span class="ci-kn wa" title="WhatsApp">${icon('whatsapp', 12)}</span>` : ''}${kn.includes('email') ? `<span class="ci-kn mail" title="E-mail">${icon('mail', 12)}</span>` : ''}</span>`;
    // CONCEPT (zoals WhatsApp): je hebt in dit gesprek iets getypt dat nog NIET is verstuurd.
    // Alleen bij een gesprek dat niet open staat; duidelijk anders dan een echt bericht.
    const concept = c.id !== _chatActive ? String(_chatConcept[c.id] || '').trim() : '';
    const conceptBijl = c.id !== _chatActive ? (_chatBijlagen[c.id] || []).length : 0;
    const laatste = (concept || conceptBijl)
      ? `<span class="ci-concept" title="Nog niet verstuurd. Open het gesprek om het te versturen of weg te halen.">Concept:</span> ${esc(concept.replace(/\s+/g, ' ').slice(0, 80))}${conceptBijl ? `${concept ? ' · ' : ''}${conceptBijl === 1 ? '1 bijlage' : `${conceptBijl} bijlagen`} klaar om te versturen` : ''}`
      : `${chatVinkjeHTML(c)}${kanaal}${esc(c.lastBody || '')}`;
    const v = chatVeegActies(c);
    return `
    <div class="chat-rij${c.vast ? ' vast' : ''}" data-cid="${esc(c.id)}">
      <span class="ci-veeg ci-veeg-r" aria-hidden="true">${icon(v.rechts.icoon, 16)} ${v.rechts.label}</span><span class="ci-veeg ci-veeg-l" aria-hidden="true">${v.links.label} ${icon(v.links.icoon, 16)}</span>
      <button type="button" class="chat-item${ongelezen ? ' ongelezen' : ''}${c.wacht ? ' wacht' : ''}${c.id === _chatActive ? ' active' : ''}" data-cid="${esc(c.id)}">
        ${chatAvatarHTML(c)}
        <span class="ci-main">
          <span class="ci-top"><span class="ci-name">${esc(c.name)}</span>${kanalen}${c.vast ? `<span class="ci-vast" title="Vastgepind bovenaan">${icon('pin', 12)}</span>` : ''}<span class="ci-time">${esc(chatTijd(c.lastAt))}</span></span>
          <span class="ci-bottom"><span class="ci-last">${laatste}</span>${ongelezen ? `<span class="chat-unread" aria-label="${c.unread} ongelezen">${c.unread}</span>` : (c.wacht ? '<span class="ci-wacht" title="De klant wacht op een antwoord">wacht</span>' : '')}</span>
          ${c.orderTitle ? `<span class="ci-order">${icon('tag', 11)} ${esc(c.orderTitle)}</span>` : (c.nieuw ? '<span class="ci-order ci-nieuw">nieuw nummer — nog geen klant</span>' : '')}
        </span>
      </button>
      <button type="button" class="ci-meer" data-cid="${esc(c.id)}" title="Meer (gelezen/ongelezen, vastpinnen, afgehandeld)" aria-label="Meer acties voor ${esc(c.name)}">${icon('list', 15)}</button>
    </div>`;
  };
  const leeg = q ? `Geen gesprek gevonden voor "${esc(q)}".`
    : _chatFilter === 'ongelezen' ? 'Alles is gelezen.'
      : _chatFilter === 'wacht' ? 'Niemand wacht op een antwoord.'
        : _chatFilter === 'whatsapp' ? 'Nog geen gesprekken via WhatsApp.'
          : _chatFilter === 'email' ? 'Nog geen gesprekken via e-mail.'
            : 'Nog geen gesprekken. Zodra een klant appt of mailt, verschijnt het gesprek hier.';
  const listHtml = zichtbaar.length ? zichtbaar.map(rij).join('') : `<div class="chat-leeg muted small">${leeg}</div>`;
  const listEl = $('#chatList');
  if (listEl && listHtml !== _lastChatListHtml) {
    // Vinger op de lijst (of midden in een veeg)? Dan pas hertekenen als hij los is.
    if (chatVeegBezig() || chatVingerOpLijst()) { _chatLijstNaVeeg = true; bindChatLijst(); return; }
    _chatLijstNaVeeg = false;
    const scrollY = listEl.scrollTop;
    // ANKER: schuift er een gesprek van onderen naar boven (nieuw bericht), dan blijven de rijen
    // waar je naar kijkt op hun plek staan — anders tik of veeg je net de verkeerde.
    let ankers = [];
    if (scrollY > 0) {
      const top = listEl.getBoundingClientRect().top; const alle = [...listEl.querySelectorAll('.chat-rij')];
      for (let i = 0; i < alle.length && ankers.length < 4; i++) {
        const r = alle[i].getBoundingClientRect();
        if (r.bottom > top + 1) ankers.push({ cid: alle[i].dataset.cid, i, y: r.top - top });
      }
    }
    listEl.innerHTML = listHtml;
    listEl.scrollTop = scrollY;
    if (ankers.length) {
      const top = listEl.getBoundingClientRect().top; const nieuw = [...listEl.querySelectorAll('.chat-rij')];
      for (const a of ankers) {
        const j = nieuw.findIndex((el) => el.dataset.cid === a.cid);
        if (j < 0 || j < a.i) continue;            // weg, of zelf naar boven geschoven: de volgende rij is het anker
        const d = (nieuw[j].getBoundingClientRect().top - top) - a.y;
        if (Math.abs(d) > 0.5) listEl.scrollTop = scrollY + d;
        break;
      }
    }
    _lastChatListHtml = listHtml;
  }
  bindChatLijst();
}
// Eén keer gebonden op de lijst zelf (die blijft staan; alleen de inhoud wordt hertekend):
// tik = openen, ⋯-knop / rechts klikken / lang indrukken = menu, vegen = snelle actie.
function bindChatLijst() {
  const lijst = $('#chatList');
  if (!lijst || lijst._gebonden) return; lijst._gebonden = true;
  const cidVan = (el) => el && el.closest('[data-cid]')?.dataset.cid;
  lijst.addEventListener('click', (e) => {
    if (e.target.closest('[data-geveegd]')) { e.preventDefault(); e.stopPropagation(); return; }   // een veeg of lange druk is geen tik
    const meer = e.target.closest('.ci-meer');
    if (meer) { e.preventDefault(); const r = meer.getBoundingClientRect(); openChatMenu(meer.dataset.cid, r.left, r.bottom + 4); return; }
    const item = e.target.closest('.chat-item');
    if (item) openChat(item.dataset.cid);
  });
  // Laptop: rechts klikken op een gesprek opent hetzelfde menu.
  lijst.addEventListener('contextmenu', (e) => {
    const cid = cidVan(e.target); if (!cid) return;
    e.preventDefault();
    if (_chatMenuCid === cid) return;                // lang indrukken opende hem net al
    openChatMenu(cid, e.clientX, e.clientY);
  });
  // Telefoon: vegen (links/rechts) en lang indrukken.
  let rij = null, item = null, x0 = 0, y0 = 0, dx = 0, beslist = false, horiz = false, lang = null, langRij = null;
  const stopLang = () => { if (lang) { clearTimeout(lang); lang = null; } };
  const vrij = () => { window._dragging = false; window._dragSinds = 0; _chatVeegSinds = 0; };
  let losVorige = () => {};
  const beweeg = (e) => {
    if (!rij || !item) return;
    const t = e.touches[0]; if (!t) return;
    dx = t.clientX - x0; const dy = t.clientY - y0;
    if (!beslist && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      beslist = true; stopLang(); horiz = Math.abs(dx) > Math.abs(dy) * 1.3;
      if (horiz) { window._dragging = true; window._dragSinds = Date.now(); _chatVeegSinds = Date.now(); rij.classList.add('veegt'); } else { rij = null; return; }
    }
    if (horiz) {
      if (e.cancelable) e.preventDefault();
      const max = Math.min(160, rij.offsetWidth * 0.45); const d = Math.max(-max, Math.min(max, dx));
      item.style.transform = `translateX(${d}px)`;
      rij.classList.toggle('veeg-rechts', d > 0); rij.classList.toggle('veeg-links', d < 0); rij.classList.toggle('veeg-ver', Math.abs(dx) >= 80);
    }
  };
  const eind = (afbreken) => {
    _chatLijstVinger = 0;
    stopLang();
    if (langRij) { const lr = langRij; langRij = null; setTimeout(() => { delete lr.dataset.geveegd; }, 450); }
    const r = rij, it = item; rij = null; item = null;
    if (!r || !horiz) { chatNaVeeg(0); return; }
    horiz = false;
    const klaar = () => { r.classList.remove('veegt', 'veeg-rechts', 'veeg-links', 'veeg-ver'); };
    r.dataset.geveegd = '1'; setTimeout(() => { delete r.dataset.geveegd; }, 450);
    if (it) { it.style.transition = 'transform .18s ease'; it.style.transform = ''; }
    setTimeout(klaar, 190);
    vrij();
    chatNaVeeg(220);                       // wat tijdens de veeg is uitgesteld, nu alsnog tekenen
    if (afbreken || Math.abs(dx) < 80) return;
    const c = _chatList.find((x) => x.id === r.dataset.cid); if (!c) return;
    const v = chatVeegActies(c);
    chatActie(c.id, dx > 0 ? v.rechts.actie : v.links.actie);
  };
  lijst.addEventListener('touchstart', (e) => {
    // Liep er nog een aanraking (tweede vinger erbij)? Die eerst netjes afsluiten: alleen de
    // luisteraars weghalen liet de lijst "bevroren" achter (er werd niets meer bijgewerkt).
    stopLang(); losVorige(); losVorige = () => {};
    if (_chatLijstVinger || rij || langRij) eind(true);
    const r = e.target.closest('.chat-rij'); if (!r || e.touches.length !== 1 || e.target.closest('.ci-meer')) { rij = null; return; }
    const t = e.touches[0]; rij = r; item = r.querySelector('.chat-item'); x0 = t.clientX; y0 = t.clientY; dx = 0; beslist = false; horiz = false;
    if (item) item.style.transition = '';
    _chatLijstVinger = Date.now();
    losVorige = volgAanraking(e.target, beweeg, eind);
    const cid = r.dataset.cid;
    lang = setTimeout(() => {      // lang indrukken (zonder te bewegen) = menu
      lang = null; if (!rij || beslist) return;
      r.dataset.geveegd = '1'; langRij = r;      // blijft staan tot de vinger loslaat (anders opent het loslaten het gesprek)
      rij = null; openChatMenu(cid, x0, y0);
    }, 480);
  }, { passive: true });
}
// Menu bij een gesprek (los van de lijst, zodat een verversing van de lijst het niet wegveegt).
let _chatMenuCid = null; let _chatMenuTerug = null;
function sluitChatMenu(opt = {}) {
  const cid = _chatMenuCid; _chatMenuCid = null;
  const m = $('#chatMenu'); if (m) m.remove();
  // Met het toetsenbord gesloten (Esc)? Dan terug naar waar je was in de lijst.
  const terug = _chatMenuTerug; _chatMenuTerug = null;
  if (opt.focusTerug && cid) {
    const doel = (terug && terug.isConnected) ? terug : [...document.querySelectorAll('#chatList .chat-item')].find((el) => el.dataset.cid === cid);
    if (doel) doel.focus();
  }
}
function openChatMenu(cid, x, y) {
  const terugNaar = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  sluitChatMenu();
  const c = _chatList.find((k) => k.id === cid); if (!c) return;
  const kantoor = state.me?.role !== 'monteur';
  const isTel = cid.startsWith('tel:');
  const punten = [
    c.unread > 0 ? ['gelezen', 'check', 'Markeer als gelezen'] : ['ongelezen', 'message', 'Markeer als ongelezen'],
    c.vast ? ['los', 'pin', 'Losmaken (niet meer bovenaan)'] : ['vast', 'pin', 'Vastpinnen bovenaan'],
  ];
  if (c.wacht && kantoor) punten.push(['afgehandeld', 'check', 'Afgehandeld (geen antwoord nodig)']);
  if (c.orderId) punten.push(['opdracht', 'tag', 'Opdracht openen']);
  if (!isTel) punten.push(['dossier', 'user', 'Klantdossier openen']);
  if (c.phone) punten.push(['kopieer', 'copy', 'Telefoonnummer kopiëren']);
  const m = document.createElement('div');
  m.id = 'chatMenu'; m.className = 'chat-menu'; m.setAttribute('role', 'menu');
  m.innerHTML = `<div class="chat-menu-kop">${esc(c.name)}</div>${punten.map(([a, ic, l]) => `<button type="button" role="menuitem" data-actie="${a}">${icon(ic, 15)} <span>${l}</span></button>`).join('')}`;
  document.body.appendChild(m);
  // Binnen het scherm houden.
  const b = m.getBoundingClientRect();
  const links = Math.max(8, Math.min(x, window.innerWidth - b.width - 8));
  const boven = Math.max(8, Math.min(y, window.innerHeight - b.height - 8));
  m.style.left = `${links}px`; m.style.top = `${boven}px`;
  _chatMenuCid = cid; _chatMenuTerug = terugNaar;
  // Pijltjes omhoog/omlaag lopen door het menu.
  m.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const kn = $$('[data-actie]', m); const i = kn.indexOf(document.activeElement);
    kn[(i + (e.key === 'ArrowDown' ? 1 : -1) + kn.length) % kn.length]?.focus();
  });
  m.addEventListener('click', (e) => {
    const k = e.target.closest('[data-actie]'); if (!k) return;
    const a = k.dataset.actie; sluitChatMenu();
    if (a === 'opdracht') openOrderVers(c.orderId);
    else if (a === 'dossier') openCustomerDossier(cid);
    else if (a === 'kopieer') kopieerTelefoon(c.phone);
    else chatActie(cid, a);
  });
  $('[data-actie]', m)?.focus();
}
// Menu dicht bij: ernaast klikken/tikken, Esc, scrollen of een ander scherm.
document.addEventListener('pointerdown', (e) => { if (_chatMenuCid && !e.target.closest('#chatMenu')) sluitChatMenu(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && _chatMenuCid) { e.stopPropagation(); sluitChatMenu({ focusTerug: true }); } }, true);
window.addEventListener('scroll', () => { if (_chatMenuCid) sluitChatMenu(); }, true);
window.addEventListener('resize', () => { if (_chatMenuCid) sluitChatMenu(); });
async function kopieerTelefoon(nummer) {
  const n = String(nummer || '').trim(); if (!n) return;
  const gelukt = await kopieerNaarKlembord(n);
  toast(gelukt ? 'Telefoonnummer gekopieerd' : `Kopiëren lukte niet. Het nummer is ${n}`, !gelukt);
}
// Eén plek voor de acties op een gesprek (menu, vegen). Daarna de lijst opnieuw ophalen: de
// server is de baas over de volgorde (vastgepind bovenaan) en de tellers.
async function chatActie(cid, actie) {
  const c = _chatList.find((x) => x.id === cid); if (!c) return;
  const pad = `/api/chats/${encodeURIComponent(cid)}`;
  try {
    if (actie === 'gelezen') { await api(`${pad}/read`, 'POST'); c.unread = 0; c.handOngelezen = false; }
    else if (actie === 'ongelezen') { await api(`${pad}/ongelezen`, 'POST', {}); c.unread = Math.max(1, c.unread || 0); c.handOngelezen = true; toast('Gemarkeerd als ongelezen'); }
    else if (actie === 'vast' || actie === 'los') {
      await api(`${pad}/vastpinnen`, 'POST', { vast: actie === 'vast' });
      c.vast = actie === 'vast';
      toast(c.vast ? 'Vastgepind — dit gesprek blijft bovenaan staan' : 'Losgemaakt');
    } else if (actie === 'afgehandeld') {
      await api(`${pad}/afgehandeld`, 'POST', {});
      c.wacht = false; if (cid === _chatActive) $('#cpWacht')?.remove();
      toastUndo('Afgehandeld — staat niet meer bij "Wacht op antwoord"', async () => { await api(`${pad}/afgehandeld`, 'POST', { terug: true }); await loadChats(true); });
    } else return;
    _lastChatListHtml = ''; tekenChatLijst(_chatList); zetChatBadges();
    await loadChats(true);
  } catch (err) { toast(err.message, true); }
}
// Statusbalk boven Berichten (punt 9): bridge, officiële route, wachtrij en de
// pauzeknop — zichtbaar en bedienbaar voor wie de gevolgen draagt (ook de assistente).
async function renderChatStatus() {
  const bar = $('#chatStatusBar'); if (!bar || state.me.role === 'monteur') return;
  let s; try { s = await api('/api/whatsapp/status'); } catch { return; }
  const magPauze = ['admin', 'assistent'].includes(state.me.role);
  // Compact: op mobiel één regel ("● groepen ● klanten · Pauzeren"), op desktop voluit.
  bar.innerHTML = `
    <span title="Wegwerpnummer / bridge (groepen)"><span class="dot ${s.online ? 'ok' : ''}"></span><span class="lang">Wegwerpnummer (groepen): </span>${s.online ? 'groepen actief' : (s.configured ? 'groepen: bridge ligt stil' : 'groepen: niet gekoppeld')}</span>
    <span title="Officiële WhatsApp (klanten)"><span class="dot ${s.cloud ? 'ok' : ''}"></span><span class="lang">Officiële WhatsApp (klanten): </span>klanten ${s.cloud ? 'aan' : 'uit'}</span>
    ${s.wachtrij ? `<span>wachtrij <strong>${s.wachtrij}</strong></span>` : ''}
    ${s.paused ? '<span style="color:var(--danger);font-weight:600">PAUZE AAN</span>' : ''}
    ${magPauze ? `<button type="button" class="btn btn-sm" id="chatPauseBtn">${s.paused ? 'Pauze uit' : 'Pauzeren'}</button>` : ''}`;
  syncChatStatusBar();
  const pb = $('#chatPauseBtn');
  if (pb) pb.onclick = async () => {
    const naar = !s.paused;
    if (naar && !confirm('Wegwerpnummer pauzeren? Groeps- en monteursberichten blijven dan in de wachtrij staan tot je de pauze uitzet. Klantberichten via de officiële route lopen door.')) return;
    try { await api('/api/whatsapp/pause', 'POST', { paused: naar }); toast(naar ? 'Pauze aan' : 'Pauze uit — wachtrij loopt weer'); renderChatStatus(); }
    catch (err) { toast(err.message, true); }
  };
}
// Statusbalk alleen tonen als hij niet in de weg zit: op de telefoon nooit boven een
// OPEN gesprek (dan duwde hij de verstuurbalk onder de onderbalk uit beeld).
function syncChatStatusBar() {
  // GESPREK SCHERMVULLEND OP DE TELEFOON (punt 1, akkoord eigenaar 3 dec 2026): zolang een gesprek
  // open staat verdwijnen de Keyservice-balk bovenaan en het menu onderaan (CSS op body.chat-open,
  // alleen ≤ 820 px en alleen in Berichten). Terug = pijl, veeg vanaf de rand of de terug-knop.
  document.body.classList.toggle('chat-open', !!_chatActive && state.view === 'chats');
  const bar = $('#chatStatusBar'); if (!bar) return;
  if (!bar.innerHTML.trim() || state.me.role === 'monteur') { bar.hidden = true; zetChatHoogte(); return; }
  const mobiel = window.matchMedia('(max-width: 820px)').matches;
  bar.hidden = mobiel && !!_chatActive;
  zetChatHoogte();
}
// LAPTOP: lijst en gesprek lopen precies tot de onderkant van het venster. De hoogte hing aan
// een vast getal, waardoor de verstuurbalk op een gewoon laptopscherm net ONDER het beeld begon
// (eerst scrollen voor je kon typen). Nu gemeten: waar begint het gesprek op de pagina?
function zetChatHoogte() {
  const l = $('#chatsLayout'); if (!l) return;
  if (state.view !== 'chats' || window.matchMedia('(max-width: 820px)').matches) { l.style.removeProperty('--chat-boven'); l.style.removeProperty('--chat-lijst-boven'); return; }
  const boven = (el) => Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
  const pane = $('#chatPane'); const lijst = $('#chatList');
  if (pane && pane.offsetParent) l.style.setProperty('--chat-boven', `${boven(pane)}px`);
  if (lijst && lijst.offsetParent) l.style.setProperty('--chat-lijst-boven', `${boven(lijst)}px`);
}
window.addEventListener('resize', () => { if (state.view === 'chats') zetChatHoogte(); });
// ---------- TAKEN (8 sep 2026) — handmatig, geen AI, geen lead-koppeling ----------
const TAAK_URG = { hoog: 'Hoge urgentie', middel: 'Middel', laag: 'Lage urgentie' };
const TAAK_DUUR = { kort: 'Kort', middel: 'Middel', lang: 'Lang' };
let _takenFilter = 'alles';
// Sorteermodus (slim/handmatig/deadline/nieuw) — per toestel onthouden.
let _takenSorteer = 'slim';
try { _takenSorteer = localStorage.getItem('ksTakenSorteer') || 'slim'; } catch { /* geen opslag */ }
let _takenCache = [];
function taakDeadlineChip(t) {
  if (t.dagen === null || t.dagen === undefined) return '';
  const d = t.dagen;
  const cls = d <= 3 ? 'tk-dl-rood' : (d <= 14 ? 'tk-dl-oranje' : 'tk-dl');
  const tekst = d < 0 ? `${Math.abs(d)} dag${Math.abs(d) === 1 ? '' : 'en'} te laat` : d === 0 ? 'vandaag' : `nog ${d} dag${d === 1 ? '' : 'en'}`;
  const dt = new Date(t.deadline + 'T00:00:00');
  return `<span class="tk-tag ${cls}" title="Deadline ${dt.toLocaleDateString('nl-NL')}">${icon('clock', 11)} ${esc(tekst)}</span>`;
}
const TK_GRIP = '<svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true"><circle cx="4" cy="3" r="1.6"/><circle cx="10" cy="3" r="1.6"/><circle cx="4" cy="9" r="1.6"/><circle cx="10" cy="9" r="1.6"/><circle cx="4" cy="15" r="1.6"/><circle cx="10" cy="15" r="1.6"/></svg>';
function taakKaartHTML(t) {
  const klaar = t.status === 'klaar';
  const bezig = t.status === 'bezig';
  return `<div class="tk-kaart tk-${esc(t.urgentie)} ${klaar ? 'tk-klaar' : ''} ${bezig ? 'tk-bezig' : ''}" data-id="${esc(t.id)}">
    <label class="tk-check" title="${klaar ? 'Heropenen' : 'Afvinken'}"><input type="checkbox" class="tk-toggle" data-id="${esc(t.id)}" ${klaar ? 'checked' : ''}></label>
    <div class="tk-body">
      <div class="tk-titel">${esc(t.titel)}</div>
      ${t.omschrijving ? `<div class="tk-omschr">${esc(t.omschrijving)}</div>` : ''}
      <div class="tk-tags">
        ${klaar ? '' : `<button type="button" class="tk-tag tk-status-knop ${bezig ? 'is-bezig' : ''}" data-id="${esc(t.id)}" title="${bezig ? 'Terug naar open' : 'Markeer als bezig'}">${bezig ? icon('clock', 11) + ' Bezig' : '▶ Start'}</button>`}
        <span class="tk-tag tk-urg-${esc(t.urgentie)}">${TAAK_URG[t.urgentie] || t.urgentie}</span>
        <span class="tk-tag">${TAAK_DUUR[t.duur] || t.duur}</span>
        ${(t.toegewezen || []).length ? `<span class="tk-tag tk-wie">${esc(t.toegewezen.join(' + '))}</span>` : ''}
        ${taakDeadlineChip(t)}
        ${t.customerId || t.orderId ? `<span class="tk-tag tk-link">${icon('tag', 11)} ${esc(t.koppelLabel || 'gekoppeld')}</span>` : ''}
        ${t.categorie === 'prive' && (t.gedeeldMetNamen || []).length ? `<span class="tk-tag tk-gedeeld" title="Gedeelde privé-taak">${icon('users', 11)} ${esc(t.isEigenaar ? 'gedeeld met ' + t.gedeeldMetNamen.join(', ') : 'van ' + (t.eigenaarNaam || 'collega'))}</span>` : ''}
        ${(t.bijlagen || []).length ? `<span class="tk-tag tk-bijlage" title="Bijlages">${icon('paperclip', 11)} ${t.bijlagen.length}</span>` : ''}
      </div>
    </div>
    ${klaar ? '' : `<div class="tk-grip" title="Sleep om te sorteren" data-id="${esc(t.id)}">${TK_GRIP}</div>`}
  </div>`;
}
async function loadTaken() {
  const wrap = $('#takenWrap'); if (!wrap) return;
  const d = $('#takenDatum'); if (d) d.textContent = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  let lijst; try { lijst = await api(`/api/taken?sorteer=${encodeURIComponent(_takenSorteer)}`); } catch (err) { wrap.innerHTML = `<div class="empty">${esc(err.message)}</div>`; return; }
  _takenCache = Array.isArray(lijst) ? lijst : [];
  // Koppel-labels (klant/kaart) opzoeken zonder extra server-rondes waar het kan.
  for (const t of _takenCache) {
    if (t.orderId) { const o = (state.orders || []).find((x) => x.id === t.orderId); if (o) t.koppelLabel = o.title.slice(0, 40); }
    if (!t.koppelLabel && t.customerId) { const c = (state._klantenCache || []).find((x) => x.id === t.customerId); if (c) t.koppelLabel = c.name; }
  }
  renderTaken();
}
function renderTaken() {
  const wrap = $('#takenWrap'); if (!wrap) return;
  // Half getypte snel-taak + scrollpositie bewaren over de herbouw heen (audit 16 sep).
  const snelWas = $('#tkSnelTitel')?.value || '';
  const hadFocus = document.activeElement && document.activeElement.id === 'tkSnelTitel';
  const scrollWas = window.scrollY;
  // Ook de keuze Zakelijk/Privé en de urgentie onthouden: die sprongen bij elke hertekening
  // terug naar Zakelijk/Middel — een privé bedoelde taak werd zo zichtbaar voor het kantoor.
  // Ná een geslaagde toevoeging begint het formulier weer op Zakelijk/Middel (zo was het
  // altijd): anders werd de volgende taak ongemerkt óók Privé en zag de collega hem nooit.
  const keuzeWas = {}; if (!window._tkSnelKeuzeTerug) $$('#tkSnel .tk-keuze').forEach((g) => { const a = g.querySelector('.tk-opt.active'); if (a) keuzeWas[g.dataset.k] = a.dataset.v; });
  window._tkSnelKeuzeTerug = false;
  setTimeout(() => {
    const el = $('#tkSnelTitel'); if (el && snelWas && !el.value) { el.value = snelWas; if (hadFocus) el.focus(); }
    $$('#tkSnel .tk-keuze').forEach((g) => { const v = keuzeWas[g.dataset.k]; if (!v || !g.querySelector(`.tk-opt[data-v="${v}"]`)) return; g.querySelectorAll('.tk-opt').forEach((o) => o.classList.toggle('active', o.dataset.v === v)); });
    if (scrollWas) window.scrollTo(0, scrollWas);
  }, 0);
  const alles = _takenCache;
  const mijNaam = String(state.me.name || '').trim().split(/\s+/)[0].toLowerCase();
  const isMij = (t) => (t.toegewezen || []).some((n) => String(n).trim().split(/\s+/)[0].toLowerCase() === mijNaam);
  const f = _takenFilter;
  const zichtbaar = alles.filter((t) => f === 'alles' ? true
    : f === 'zakelijk' ? t.categorie === 'zakelijk'
    : f === 'prive' ? t.categorie === 'prive'
    : f === 'hoog' ? t.urgentie === 'hoog'
    : f === 'kort' ? t.duur === 'kort'
    : f === 'lang' ? t.duur === 'lang'
    : f === 'mij' ? isMij(t) : true);
  const open = alles.filter((t) => t.status !== 'klaar');
  const bezig = alles.filter((t) => t.status === 'bezig');
  const urgent = open.filter((t) => t.urgentie === 'hoog' || (t.dagen !== null && t.dagen !== undefined && t.dagen <= 3));
  const klaar = alles.filter((t) => t.status === 'klaar');
  const sorteerOpties = [['slim', 'Slim (urgentie + deadline)'], ['handmatig', 'Eigen volgorde (slepen)'], ['deadline', 'Deadline'], ['nieuw', 'Nieuwste eerst']];
  const chips = [['alles', 'Alles'], ['zakelijk', 'Zakelijk'], ['prive', 'Privé'], ['hoog', 'Hoge urgentie'], ['kort', 'Korte taken'], ['lang', 'Lange taken'], ['mij', 'Toegewezen aan mij']];
  const metDeadline = open.filter((t) => t.deadline).sort((a, b) => a.dagen - b.dagen);
  const deadlineBlok = metDeadline.length ? `<div class="tk-deadlines">${metDeadline.slice(0, 4).map((t) => `
      <div class="tk-dl-item ${t.dagen <= 3 ? 'rood' : (t.dagen <= 14 ? 'oranje' : '')}" data-open="${esc(t.id)}">
        <div class="tk-dl-kop">${esc(t.titel)}</div>
        <div class="tk-dl-groot">${t.dagen < 0 ? `${Math.abs(t.dagen)} dagen te laat` : t.dagen === 0 ? 'vandaag' : `nog ${t.dagen} dag${t.dagen === 1 ? '' : 'en'}`}</div>
        <div class="tk-dl-datum">${new Date(t.deadline + 'T00:00:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}</div>
      </div>`).join('')}</div>` : '';
  const kolom = (cat, label) => {
    const items = zichtbaar.filter((t) => t.categorie === cat);
    return `<div class="tk-kolom tk-kolom-${cat}">
      <div class="tk-kolom-kop"><span class="tk-dot"></span>${label} <span class="count">${items.filter((t) => t.status !== 'klaar').length}</span></div>
      ${items.length ? items.map(taakKaartHTML).join('') : '<div class="empty">Niets in deze lijst.</div>'}
    </div>`;
  };
  wrap.innerHTML = `
    <div class="tk-top">
      <div class="tk-tiles">
        <div class="tk-tile"><div class="num">${open.length - bezig.length}</div><div class="lbl">open</div></div>
        <div class="tk-tile tk-tile-bezig"><div class="num">${bezig.length}</div><div class="lbl">bezig</div></div>
        <div class="tk-tile tk-tile-urgent"><div class="num">${urgent.length}</div><div class="lbl">urgent</div></div>
        <div class="tk-tile tk-tile-klaar"><div class="num">${klaar.length}</div><div class="lbl">klaar</div></div>
      </div>
      <form class="tk-snel" id="tkSnel" autocomplete="off">
        <input id="tkSnelTitel" placeholder="+ taak: typ en druk op Enter" maxlength="160">
        <div class="tk-snel-opties">
          <span class="tk-keuze" data-k="categorie"><button type="button" class="tk-opt active" data-v="zakelijk">Zakelijk</button><button type="button" class="tk-opt" data-v="prive">Privé</button></span>
          <span class="tk-keuze" data-k="urgentie"><button type="button" class="tk-opt tk-opt-hoog" data-v="hoog">Hoog</button><button type="button" class="tk-opt tk-opt-middel active" data-v="middel">Middel</button><button type="button" class="tk-opt tk-opt-laag" data-v="laag">Laag</button></span>
          <button type="submit" class="btn btn-primary btn-sm">Toevoegen</button>
        </div>
      </form>
    </div>
    ${deadlineBlok}
    <div class="tk-chips">${chips.map(([k, l]) => `<button type="button" class="chip tk-chip ${f === k ? 'active' : ''}" data-f="${k}">${l}</button>`).join('')}
      <label class="tk-sorteer">Sorteer <select id="tkSorteer">${sorteerOpties.map(([v, l]) => `<option value="${v}" ${_takenSorteer === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    ${_takenSorteer === 'handmatig' ? '<div class="muted small tk-sleephint">Pak een opdracht bij de stippen rechts en sleep hem omhoog of omlaag.</div>' : ''}
    <div class="tk-kolommen">${kolom('zakelijk', 'Zakelijk')}${kolom('prive', 'Privé')}</div>`;
  $$('.tk-chip', wrap).forEach((b) => b.onclick = () => { _takenFilter = b.dataset.f; renderTaken(); });
  $('#tkSorteer').onchange = (e) => { zetTakenSorteer(e.target.value); loadTaken(); };
  // Status open ⇄ bezig met één tik (de kaart kleurt blauw zolang hij bezig is).
  $$('.tk-status-knop', wrap).forEach((b) => b.onclick = async (e) => {
    e.stopPropagation();
    const t = _takenCache.find((x) => x.id === b.dataset.id); if (!t) return;
    try { await api(`/api/taken/${t.id}`, 'PATCH', { status: t.status === 'bezig' ? 'open' : 'bezig' }); await loadTaken(); }
    catch (err) { toast(err.message, true); }
  });
  koppelTaakSlepen(wrap);
  $$('.tk-keuze', wrap).forEach((grp) => $$('.tk-opt', grp).forEach((b) => b.onclick = () => { $$('.tk-opt', grp).forEach((x) => x.classList.toggle('active', x === b)); }));
  $('#tkSnel').onsubmit = async (e) => {
    e.preventDefault();
    const titel = ($('#tkSnelTitel').value || '').trim();
    if (!titel) { $('#tkSnelTitel').focus(); toast('Typ eerst wat er moet gebeuren'); return; }
    const categorie = $('.tk-keuze[data-k="categorie"] .tk-opt.active')?.dataset.v || 'zakelijk';
    const urgentie = $('.tk-keuze[data-k="urgentie"] .tk-opt.active')?.dataset.v || 'middel';
    // Dubbele taak voorkomen (28 sep 2026, audit): het veld bleef na toevoegen gevuld
    // (renderTaken zet half getypte tekst terug) en een tweede Enter — ook tijdens het
    // verzoek — maakte dezelfde taak nog eens. Nu: één verzoek tegelijk, en het veld
    // leeg VÓÓR het hertekenen (anders zet renderTaken de oude tekst terug).
    if (window._tkSnelBezig) return;
    window._tkSnelBezig = true;
    try {
      await api('/api/taken', 'POST', { titel, categorie, urgentie });
      const veld = $('#tkSnelTitel'); if (veld && veld.value.trim() === titel) veld.value = '';
      window._tkSnelKeuzeTerug = true;
      toast('Taak toegevoegd'); await loadTaken(); $('#tkSnelTitel')?.focus();
    }
    catch (err) { toast(err.message, true); }
    finally { window._tkSnelBezig = false; }
  };
  $$('.tk-toggle', wrap).forEach((c) => c.addEventListener('change', async () => {
    const t = _takenCache.find((x) => x.id === c.dataset.id); if (!t) return;
    try { await api(`/api/taken/${t.id}/klaar`, 'POST', { klaar: c.checked }); await loadTaken(); }
    catch (err) { toast(err.message, true); c.checked = !c.checked; }
  }));
  $$('.tk-kaart .tk-body', wrap).forEach((el) => el.onclick = () => openTaakModal(el.closest('.tk-kaart').dataset.id));
  $$('.tk-dl-item', wrap).forEach((el) => el.onclick = () => openTaakModal(el.dataset.open));
  if (!_takenCache.length) wrap.insertAdjacentHTML('beforeend', '<div class="muted small" style="margin-top:8px">Nog geen taken. Typ hierboven je eerste taak.</div>');
}
function zetTakenSorteer(v) { _takenSorteer = v; try { localStorage.setItem('ksTakenSorteer', v); } catch { /* geen opslag */ } }
// Slepen om te sorteren: pak de kaart bij de stippen (muis óf vinger), schuif hem
// omhoog/omlaag binnen zijn kolom; loslaten bewaart de volgorde op de server en zet
// de sortering op "Eigen volgorde". Afgeronde kaarten blijven onderaan en doen niet mee.
function koppelTaakSlepen(wrap) {
  $$('.tk-grip', wrap).forEach((grip) => {
    grip.addEventListener('pointerdown', (e) => {
      const kaart = grip.closest('.tk-kaart'); const kolom = kaart && kaart.closest('.tk-kolom'); if (!kaart || !kolom) return;
      e.preventDefault();
      try { grip.setPointerCapture(e.pointerId); } catch { /* oude browser */ }
      kaart.classList.add('tk-sleept');
      window._dragging = true;
      const startY = e.clientY; let bewogen = false;
      const move = (ev) => {
        if (Math.abs(ev.clientY - startY) > 4) bewogen = true;
        if (!bewogen) return;
        if (ev.clientY > window.innerHeight - 70) window.scrollBy(0, 10); else if (ev.clientY < 90) window.scrollBy(0, -10);
        const anderen = $$('.tk-kaart:not(.tk-klaar)', kolom).filter((k) => k !== kaart);
        for (const ander of anderen) {
          const r = ander.getBoundingClientRect();
          if (ev.clientY < r.top + r.height / 2) { if (ander.previousElementSibling !== kaart) kolom.insertBefore(kaart, ander); return; }
        }
        const laatste = anderen[anderen.length - 1];
        if (laatste && laatste.nextElementSibling !== kaart) laatste.after(kaart);
      };
      const stop = async () => {
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', stop); document.removeEventListener('pointercancel', stop);
        try { grip.releasePointerCapture(e.pointerId); } catch { /* al los */ }
        kaart.classList.remove('tk-sleept'); window._dragging = false;
        if (!bewogen) return;
        const ids = $$('.tk-kaart:not(.tk-klaar)', kolom).map((k) => k.dataset.id);
        try {
          await api('/api/taken/volgorde', 'POST', { ids });
          if (_takenSorteer !== 'handmatig') { zetTakenSorteer('handmatig'); toast('Sortering staat nu op "Eigen volgorde"'); }
          await loadTaken();
        } catch (err) { toast(err.message, true); loadTaken(); }
      };
      // Op het document, niet op de greep: zo komt het loslaten óók aan als de
      // kaart intussen in de DOM verplaatst is (pointer-capture raakt dan kwijt).
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', stop); document.addEventListener('pointercancel', stop);
    });
  });
}
// Bijlage-strook van een taak: de gewone tegels (foto/video/bestand) + per bijlage
// een regel met naam en verwijderknop — kaarten hebben die knop niet, taken wel
// omdat een taak vaak wisselende werkbestanden draagt (bonnetje, schets, PDF).
function taakBijlagenHTML(t) {
  const atts = t.bijlagen || [];
  if (!atts.length) return '<div class="muted small">Nog geen foto’s of bestanden. Tik op + Toevoegen.</div>';
  return `<div class="attach-grid">${attachmentsHTML(atts)}</div>
    <div class="tk-att-lijst">${atts.map((a) => `<div class="tk-att-regel"><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc((a.filename || 'bestand').slice(0, 48))}</a><span class="muted small">${a.size ? Math.max(1, Math.round(a.size / 1024)) + ' kB' : ''}${a.uploadedBy ? ' · ' + esc(a.uploadedBy) : ''}</span><button type="button" class="btn btn-sm tk-att-del" data-att="${esc(a.id)}" title="Verwijderen">×</button></div>`).join('')}</div>`;
}
async function openTaakModal(id) {
  const t = _takenCache.find((x) => x.id === id); if (!t) return;
  // Koppel-opties: klanten (uit cache of ophalen) en kaarten (bord).
  if (!state._klantenCache) { try { state._klantenCache = await api('/api/customers'); } catch { state._klantenCache = []; } }
  if (!state.orders || !state.orders.length) { try { state.orders = await api('/api/orders'); } catch { /* laat leeg */ } }
  const klanten = (state._klantenCache || []).slice(0, 400);
  const kaarten = (state.orders || []).slice(0, 300);
  // Delen van een privé-taak (optioneel): alleen de eigenaar kiest met welke
  // collega's; een collega die 'm gedeeld kreeg mag bewerken/afvinken, niet delen/verwijderen.
  const eigenaar = t.isEigenaar !== false;
  let collegas = [];
  if (eigenaar) { try { collegas = await api('/api/taken/collegas'); } catch { collegas = []; } }
  // Toewijzen met vinkjes (14 sep): alle kantoor-accounts uit Gebruikers, jijzelf eerst.
  // Namen die niet (meer) bij een account horen blijven als extra vinkje staan.
  let kantoorLijst = [];
  try { kantoorLijst = await api('/api/taken/kantoor'); } catch { kantoorLijst = []; }
  const wieNu = t.toegewezen || [];
  const wieMatch = (naam) => kantoorLijst.some((u) => u.name === naam || String(u.name || '').split(/\s+/)[0].toLowerCase() === String(naam).split(/\s+/)[0].toLowerCase());
  const losseNamen = wieNu.filter((n) => !wieMatch(n));
  const wieOpties = [
    ...kantoorLijst.map((u) => ({ naam: u.name, label: `${u.name}${u.isMij ? ' (ik)' : ''}`, sub: u.role === 'admin' ? 'beheerder' : 'assistente', aan: wieNu.some((n) => n === u.name || String(n).split(/\s+/)[0].toLowerCase() === String(u.name).split(/\s+/)[0].toLowerCase()) })),
    ...losseNamen.map((n) => ({ naam: n, label: n, sub: 'geen account', aan: true })),
  ];
  const wieHTML = wieOpties.length
    ? `<div class="tk-deel-lijst" id="tk-wie-lijst">${wieOpties.map((o) => `<label class="tk-deel-opt"><input type="checkbox" class="tk-wie-opt" data-bewaak value="${esc(o.naam)}" ${o.aan ? 'checked' : ''}> ${esc(o.label)} <span class="muted small">(${esc(o.sub)})</span></label>`).join('')}</div>`
    : '<div class="muted small">Geen kantoor-accounts gevonden.</div>';
  const deelBlok = eigenaar ? `<div id="tk-deelblok" ${t.categorie === 'prive' ? '' : 'hidden'}>
      <div class="small" style="margin:4px 0 4px;font-weight:600">Delen met (optioneel)</div>
      ${collegas.length ? `<div class="tk-deel-lijst">${collegas.map((c) => `<label class="tk-deel-opt"><input type="checkbox" class="tk-deel" data-bewaak value="${esc(c.id)}" ${(t.gedeeldMet || []).includes(c.id) ? 'checked' : ''}> ${esc(c.name)} <span class="muted small">(${c.role === 'admin' ? 'beheerder' : 'assistente'})</span></label>`).join('')}</div>`
        : '<div class="muted small">Geen collega\'s om mee te delen (alleen kantoor-accounts).</div>'}
      <div class="muted small" style="margin-top:4px">Niet aangevinkt = alleen jij ziet deze taak. Gedeeld = die collega ziet 'm ook en kan 'm overnemen.</div>
    </div>` : (t.categorie === 'prive' ? `<div class="muted small">Privé-taak van ${esc(t.eigenaarNaam || 'een collega')}, met jou gedeeld. Je kunt 'm bewerken en afvinken.</div>` : '');
  const sel = (naam, opties, huidig) => `<select id="${naam}">${opties.map(([v, l]) => `<option value="${esc(v)}" ${v === huidig ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  modal(`
    <h2>${icon('tag', 16)} Taak</h2>
    <label>Titel <input id="tk-titel" value="${esc(t.titel)}" maxlength="160"></label>
    <label>Omschrijving <textarea id="tk-omschr" rows="3">${esc(t.omschrijving || '')}</textarea></label>
    <div class="row">
      <label>Categorie ${sel('tk-cat', [['zakelijk', 'Zakelijk'], ['prive', 'Privé (alleen voor mij, tenzij gedeeld)']], t.categorie)}</label>
      <label>Urgentie ${sel('tk-urg', [['hoog', 'Hoog'], ['middel', 'Middel'], ['laag', 'Laag']], t.urgentie)}</label>
    </div>
    ${deelBlok}
    <div class="row">
      <label>Duur ${sel('tk-duur', [['kort', 'Kort'], ['middel', 'Middel'], ['lang', 'Lang']], t.duur)}</label>
      <label>Deadline <input id="tk-deadline" type="date" value="${esc(t.deadline || '')}"></label>
    </div>
    <div class="row">
      <div><div class="small" style="margin:0 0 4px;font-weight:600">Toegewezen aan</div>${wieHTML}<div class="muted small" style="margin-top:4px">Vink aan wie dit oppakt. Meerdere mag. Zakelijke taken ziet het hele kantoor; "Toegewezen aan mij" filtert op deze vinkjes.</div></div>
      <label>Status ${sel('tk-status', [['open', 'Open'], ['bezig', 'Bezig'], ['klaar', 'Klaar']], t.status)}</label>
    </div>
    <div class="row">
      <label>Koppel aan klant ${sel('tk-klant', [['', '— geen —'], ...klanten.map((c) => [c.id, `${c.name || 'Klant'}${c.phone ? ' · ' + c.phone : ''}`])], t.customerId || '')}</label>
      <label>Koppel aan opdracht ${sel('tk-kaart', [['', '— geen —'], ...kaarten.map((o) => [o.id, o.title.slice(0, 60)])], t.orderId || '')}</label>
    </div>
    <label>Notities <textarea id="tk-notities" rows="3" placeholder="Eigen aantekeningen">${esc(t.notities || '')}</textarea></label>
    <div class="attach"><div class="thread-head">${icon('paperclip', 15)} Foto's &amp; bestanden<span id="tk-attcount">${(t.bijlagen || []).length ? ` (${t.bijlagen.length})` : ''}</span>
        <button class="btn btn-sm" id="tk-addfile" type="button" style="margin-left:auto">+ Toevoegen</button> <input type="file" id="tk-fileinput" accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" multiple hidden></div>
      <div id="tk-attwrap">${taakBijlagenHTML(t)}</div></div>
    <p class="muted small">Aangemaakt ${esc(fmtDateShort(t.aangemaaktOp))} door ${esc(t.eigenaarNaam || '')}${t.afgerondOp ? ` · afgerond ${esc(fmtDateShort(t.afgerondOp))}` : ''}</p>
    <div class="modal-actions">${eigenaar || t.categorie !== 'prive' ? '<button class="btn" id="tk-delete" style="color:var(--danger)">Verwijderen</button>' : '<span></span>'}<div class="right"><button class="btn" id="tk-cancel">Annuleren</button><button class="btn btn-primary" id="tk-save">Opslaan</button></div></div>`);
  $('#tk-cancel').onclick = closeModal;
  // Bijlages: uploaden (zelfde base64-pad als kaarten) en verwijderen; werkt de
  // kaart op de achtergrond bij zodat de teller klopt.
  const koppelBijlagen = () => {
    $$('.tk-att-del', $('#tk-attwrap')).forEach((b) => b.onclick = async () => {
      if (!confirm('Bijlage verwijderen?')) return;
      try { const upd = await api(`/api/taken/${t.id}/bijlage/${b.dataset.att}`, 'DELETE'); Object.assign(t, upd); $('#tk-attwrap').innerHTML = taakBijlagenHTML(t); $('#tk-attcount').textContent = t.bijlagen.length ? ` (${t.bijlagen.length})` : ''; koppelBijlagen(); loadTaken(); }
      catch (err) { toast(err.message, true); }
    });
  };
  koppelBijlagen();
  const tkFile = $('#tk-fileinput');
  $('#tk-addfile').onclick = () => tkFile.click();
  tkFile.onchange = async () => {
    const files = [...tkFile.files]; if (!files.length) return;
    toast(`${files.length} bestand(en) uploaden…`);
    let gelukt = 0, mislukt = 0, dubbel = 0, laatsteFout = '';
    for (const file of files) {
      try {
        const dataBase64 = await new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(fr.result); fr.onerror = reject; fr.readAsDataURL(file); });
        const upd = await api(`/api/taken/${t.id}/bijlage`, 'POST', { filename: file.name, mime: file.type, dataBase64 });
        if (upd.dubbel) dubbel++; else gelukt++;
        Object.assign(t, upd);
      } catch (err) { mislukt++; laatsteFout = err.message || 'uploaden mislukt'; }
    }
    tkFile.value = '';
    $('#tk-attwrap').innerHTML = taakBijlagenHTML(t); $('#tk-attcount').textContent = (t.bijlagen || []).length ? ` (${t.bijlagen.length})` : '';
    koppelBijlagen();
    if (mislukt) toast(gelukt ? `${gelukt} toegevoegd, ${mislukt} mislukt: ${laatsteFout}` : `Uploaden mislukt: ${laatsteFout}`, true);
    else if (dubbel && !gelukt) toast('Deze bijlage stond er al op');
    else toast(gelukt === 1 ? 'Toegevoegd' : `${gelukt} bestanden toegevoegd`);
    loadTaken();
  };
  const catSel = $('#tk-cat'); if (catSel) catSel.onchange = () => { const b = $('#tk-deelblok'); if (b) b.hidden = catSel.value !== 'prive'; };
  if ($('#tk-delete')) $('#tk-delete').onclick = async () => {
    if (!confirm('Taak verwijderen? Bijlagen bij deze taak gaan ook weg.')) return;
    try { await api(`/api/taken/${t.id}`, 'DELETE'); closeModal(); toast('Taak verwijderd'); loadTaken(); } catch (err) { toast(err.message, true); }
  };
  $('#tk-save').onclick = async () => {
    const body = {
      titel: $('#tk-titel').value, omschrijving: $('#tk-omschr').value, categorie: $('#tk-cat').value, urgentie: $('#tk-urg').value,
      duur: $('#tk-duur').value, deadline: $('#tk-deadline').value || null, toegewezen: $$('.tk-wie-opt:checked').map((c) => c.value), status: $('#tk-status').value,
      customerId: $('#tk-klant').value || null, orderId: $('#tk-kaart').value || null, notities: $('#tk-notities').value,
    };
    if (eigenaar) body.gedeeldMet = $$('.tk-deel:checked').map((c) => c.value);
    try { await api(`/api/taken/${t.id}`, 'PATCH', body); closeModal(); toast('Opgeslagen'); loadTaken(); } catch (err) { toast(err.message, true); }
  };
}
// "Vandaag"-blok op Start: urgente en verlopende taken (max 5).
// `vooraf` = al opgehaalde lijst (loadOverview haalt hem tegelijk met Start op en
// tekent dan zonder wachten — geen verspringen meer, 28 sep 2026).
async function vulTakenVandaag(vooraf) {
  let el = $('#takenVandaagBlok'); if (!el) return;
  if (window._startVeeg) { window._ovNaVeeg = true; return; }
  let lijst = vooraf;
  if (lijst === undefined) { try { lijst = await api('/api/taken/vandaag'); } catch { return; } el = $('#takenVandaagBlok'); if (!el) return; }
  const badge = $('#takenBadge'); if (badge) { const n = Array.isArray(lijst) ? lijst.length : 0; badge.textContent = n; badge.hidden = !n; }
  if (!Array.isArray(lijst) || !lijst.length) { el.innerHTML = ''; window._lastTakenBlokHtml = ''; return; }
  const takenBlokHtml = JSON.stringify(lijst.map((t) => [t.id, t.titel, t.urgentie, t.dagen]));
  if (takenBlokHtml === window._lastTakenBlokHtml && el.children.length) return;
  window._lastTakenBlokHtml = takenBlokHtml;
  el.innerHTML = `<div class="info-card ov-blok">
    <h3 style="margin:0 0 6px">${icon('list', 15)} Vandaag — taken (${lijst.length})</h3>
    <ul class="ov-list">${lijst.map((t) => `<li data-taak="${esc(t.id)}" class="ov-af-rij" data-veeg><span class="ov-af-tekst"><strong>${esc(t.titel)}</strong> <span class="muted">· ${TAAK_URG[t.urgentie] || t.urgentie}${t.dagen !== null && t.dagen !== undefined ? ` · ${t.dagen < 0 ? Math.abs(t.dagen) + ' dagen te laat' : t.dagen === 0 ? 'vandaag' : 'nog ' + t.dagen + ' dagen'}` : ''}</span></span>${afKnop(`data-taak-klaar="${esc(t.id)}"`, 'Taak klaar — afvinken')}</li>`).join('')}</ul></div>`;
  $$('li[data-taak]', el).forEach((li) => li.onclick = (e) => { if (e.target.closest('.af-knop')) return; goView('taken'); });
}
// Onbeantwoorde klantvragen op Start (punt 10).
async function vulOnbeantwoord(vooraf) {
  let el = $('#onbeantwoordBlok'); if (!el) return;
  if (window._startVeeg) { window._ovNaVeeg = true; return; }
  let lijst = vooraf;
  if (lijst === undefined) { try { lijst = await api('/api/chats/onbeantwoord?uren=2&start=1'); } catch { return; } el = $('#onbeantwoordBlok'); if (!el) return; }
  if (!Array.isArray(lijst) || !lijst.length) { el.innerHTML = ''; window._lastWachtHtml = ''; return; }
  const wachtVinger = JSON.stringify([window._wachtAlles, lijst.map((x) => [x.chatId, x.urenWachtend, x.tekst, x.kaart?.status])]);
  if (wachtVinger === window._lastWachtHtml && el.children.length) return;
  window._lastWachtHtml = wachtVinger;
  // 16 sep 2026: nieuwste eerst, wachttijd in dagen, kaart-context, knop "Afgehandeld"
  // (haalt het bericht weg zonder iets te sturen) en "Alles tonen" i.p.v. een vage "+ N meer".
  const wacht = (x) => x.urenWachtend >= 48 ? `${x.dagenWachtend} dagen` : `${x.urenWachtend} uur`;
  const toon = window._wachtAlles ? lijst : lijst.slice(0, 6);
  const statusLabel = (k) => { const st = (state.meta?.statuses || []).find((s) => s.key === k); return st ? st.label : k; };
  el.innerHTML = `<div class="info-card" style="margin-bottom:18px;border-left:4px solid var(--danger)">
    <h3 style="margin:0 0 6px">${icon('message', 15)} Wacht op antwoord (${lijst.length})</h3>
    <div class="muted small" style="margin-bottom:8px">Laatste klantbericht zonder antwoord van ons, langer dan 2 uur geleden. Geen antwoord nodig? Tik op <strong>Afgehandeld</strong>. Ouder dan de ingestelde termijn valt vanzelf af (Instellingen → Werkwijze).</div>
    <ul class="ov-list wacht-lijst">${toon.map((x) => `<li data-chat="${esc(x.chatId)}" data-veeg>
      <div style="display:flex;gap:8px;align-items:flex-start">
        <div style="flex:1;min-width:0"><strong>${esc(x.naam)}</strong> <span class="muted">· ${wacht(x)} · ${esc(x.kanaal === 'email' ? 'e-mail' : 'WhatsApp')}</span>${x.kaart ? `<br><span class="chip" style="font-size:10px;padding:1px 7px;margin-top:3px" title="${esc(x.kaart.title)}">${icon('tag', 10)} ${esc(x.kaart.title.slice(0, 40))} · ${esc(statusLabel(x.kaart.status))}</span>` : ''}<br><span class="muted small">${esc(x.tekst)}</span></div>
        <button type="button" class="btn btn-sm wacht-klaar" data-chat="${esc(x.chatId)}" title="Uit de lijst halen — er wordt niets verstuurd">Afgehandeld</button>
      </div></li>`).join('')}</ul>
    ${lijst.length > 6 ? `<button type="button" class="btn btn-sm" id="wachtAlles" style="margin-top:6px">${window._wachtAlles ? 'Minder tonen' : `Alle ${lijst.length} tonen`}</button>` : ''}</div>`;
  $$('li[data-chat]', el).forEach((li) => li.onclick = async (e) => { if (e.target.closest('.wacht-klaar')) return; goView('chats'); try { await loadChats(); } catch { /* lijst komt via de pulse */ } openChat(li.dataset.chat); });
  $$('.wacht-klaar', el).forEach((b) => b.onclick = async (e) => {
    e.stopPropagation();
    b.disabled = true;
    const cid = b.dataset.chat;
    try {
      await api(`/api/chats/${encodeURIComponent(cid)}/afgehandeld`, 'POST'); b.closest('li')?.remove();
      toastUndo('Afgehandeld — uit de lijst gehaald', async () => { await api(`/api/chats/${encodeURIComponent(cid)}/afgehandeld`, 'POST', { terug: true }); window._lastWachtHtml = ''; await vulOnbeantwoord(); if (state.view === 'overview') loadOverview().catch(() => {}); });
      vulOnbeantwoord();
    }
    catch (err) { toast(err.message, true); b.disabled = false; }
  });
  const alles = $('#wachtAlles'); if (alles) alles.onclick = () => { window._wachtAlles = !window._wachtAlles; vulOnbeantwoord(); };
}
const isMobielChat = () => window.matchMedia('(max-width: 820px)').matches;
// TERUG-KNOP VAN HET TOESTEL (2 dec 2026): op de telefoon sluit de terug-knop / de veeg vanaf
// de rand het open gesprek (voorheen verliet je er de hele app mee). Er staat daarvoor precies
// één eigen stap in de browsergeschiedenis zolang een gesprek open is.
let _chatHistorie = false; let _negeerPop = 0;
function chatHistoriePush() {
  if (_chatHistorie || !isMobielChat()) return;
  try { history.pushState({ ksChat: 1 }, ''); _chatHistorie = true; } catch { /* geen geschiedenis: dan werkt alleen de pijl */ }
}
function chatHistorieWeg() {
  if (!_chatHistorie) return;
  _chatHistorie = false; _negeerPop++;
  try { history.back(); } catch { _negeerPop = Math.max(0, _negeerPop - 1); }
  setTimeout(() => { _negeerPop = 0; }, 800);   // vangnet: een terug-stap die nooit aankomt mag de volgende niet opeten
}
// Ververst met een open gesprek? Dan staat de eigen stap nog in de geschiedenis: die ene stap
// terugzetten, anders doet de terug-knop later één keer niets.
try { if (history.state && history.state.ksChat) { _negeerPop++; history.back(); setTimeout(() => { _negeerPop = 0; }, 800); } } catch { _negeerPop = 0; }
window.addEventListener('popstate', () => {
  if (_negeerPop > 0) { _negeerPop--; return; }
  if (!_chatHistorie) return;
  // Staat er iets BOVEN het gesprek open (foto, venster, menu)? Dan sluit "terug" eerst dat,
  // en blijft het gesprek open (de stap in de geschiedenis wordt meteen teruggezet).
  const terugzetten = () => { try { history.pushState({ ksChat: 1 }, ''); } catch { _chatHistorie = false; } };
  if ($('.lightbox')) { $('.lightbox .lb-close')?.click(); terugzetten(); return; }
  if (_chatMenuCid || $('#cpSjabloonMenu')) { sluitChatMenu(); sluitChatSjablonen(); terugzetten(); return; }
  if (!$('#modalRoot')?.hidden) { sluitDoorGebruiker(); terugzetten(); return; }
  _chatHistorie = false;
  if (_chatActive && state.view === 'chats') sluitChat({ vanHistorie: true });
});

async function openChat(cid) {
  sluitChatMenu(); sluitChatSjablonen();
  _chatActive = cid;
  _lastChatMsgsHtml = '';
  if (_chatZoekIn.cid !== cid) _chatZoekIn = { cid: null, q: '', i: -1 };
  $('#chatsLayout')?.classList.add('active-chat');
  _lastChatListHtml = ''; tekenChatLijst(_chatList);
  chatHistoriePush();
  // Ook tel:-gesprekken hebben nu een leesmarkering (15 aug); na het lezen de lijst
  // verversen zodat de groene teller meteen verdwijnt in plaats van bij de volgende pulse.
  // 28 sep 2026: alléén de lijst bijwerken (teller op 0 + menubadges), niet de hele
  // loadChats-ronde — die haalde de volledige geschiedenis (tot 200 berichten) een
  // tweede keer op naast renderChatPane hieronder.
  api(`/api/chats/${encodeURIComponent(cid)}/read`, 'POST').then(() => {
    const item = _chatList.find((c) => c.id === cid);
    if (!item || !(item.unread || item.handOngelezen)) return;
    item.unread = 0; item.handOngelezen = false;
    _lastChatListHtml = ''; tekenChatLijst(_chatList);
    zetChatBadges();
  }).catch(() => {});
  syncChatStatusBar();
  renderChatPane(true);
}
function sluitChat(opt = {}) {
  sluitChatMenu(); sluitChatSjablonen();
  if (!opt.vanHistorie) chatHistorieWeg();
  _chatActive = null;
  _lastChatMsgsHtml = '';
  _chatHist = null;
  $('#chatsLayout')?.classList.remove('active-chat');
  const pane = $('#chatPane');
  if (pane) { pane.innerHTML = '<div class="cp-empty muted">Kies links een gesprek</div>'; delete pane.dataset.chat; delete pane.dataset.tab; pane.style.transform = ''; pane.style.transition = ''; }
  syncChatStatusBar();
  loadChats();
}

// ---------- hulpjes voor het gesprek ----------
let _chatHist = null;                              // { cid, h }: de laatst opgehaalde geschiedenis (snel wisselen van tabblad)
const _chatLimiet = {};                            // per gesprek: hoeveel berichten er zijn opgehaald ("oudere berichten laden")
let _chatZoekIn = { cid: null, q: '', i: -1 };     // zoeken BINNEN een gesprek (i = welke treffer; -1 = de nieuwste)
// Per gesprek: geüploade bestanden die met het volgende bericht meegaan. Staat (net als de
// getypte tekst) ook in sessionStorage, zodat een verversing ze niet kwijtmaakt.
const _chatBijlagen = (() => { try { const o = JSON.parse(sessionStorage.getItem('ksChatBijlagen') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } })();
function bewaarChatBijlagen() {
  try {
    for (const k of Object.keys(_chatBijlagen)) if (!Array.isArray(_chatBijlagen[k]) || !_chatBijlagen[k].length) delete _chatBijlagen[k];
    sessionStorage.setItem('ksChatBijlagen', JSON.stringify(_chatBijlagen));
  } catch { /* geen opslag: dan alleen in dit scherm */ }
}
const _chatUploadBezig = {};                       // per gesprek: hoeveel uploads er nog lopen
const CHAT_TABS = ['whatsapp', 'email', 'alles'];
const CHAT_STAP = 200; const CHAT_MAX = 2000;
// Datumregel tussen de berichten: Vandaag / Gisteren / dinsdag 1 december (met jaar als dat afwijkt).
function chatDagLabel(d) {
  const nu = new Date();
  const dagStart = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const verschil = Math.round((dagStart(nu) - dagStart(d)) / 86400000);
  if (verschil === 0) return 'Vandaag';
  if (verschil === 1) return 'Gisteren';
  const opt = { weekday: 'long', day: 'numeric', month: 'long' };
  if (d.getFullYear() !== nu.getFullYear()) opt.year = 'numeric';
  const tekst = d.toLocaleDateString('nl-NL', opt);
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}
// Een foto in de browser omzetten naar JPEG (max. breedte) → Blob. Nodig omdat WhatsApp alleen
// JPG/PNG tot 5 MB aanneemt; een foto van de telefoon is vaak groter of een ander formaat.
function fotoNaarJpegBlob(bestand, maxBreed = 2000, kwaliteit = 0.85) {
  return new Promise((klaar, fout) => {
    const url = URL.createObjectURL(bestand); const img = new Image();
    const mis = () => fout(new Error('Deze foto kan niet worden verwerkt. Kies een JPG of PNG (of maak een schermfoto van de foto).'));
    img.onload = () => {
      try {
        const schaal = Math.min(1, maxBreed / (img.naturalWidth || 1));
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.naturalWidth * schaal)); cv.height = Math.max(1, Math.round(img.naturalHeight * schaal));
        const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob((b) => (b ? klaar(b) : mis()), 'image/jpeg', kwaliteit);
      } catch { mis(); } finally { URL.revokeObjectURL(url); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); mis(); };
    img.src = url;
  });
}
// Standaardteksten (Instellingen → Opdrachten & bord → Snelle standaardantwoorden) met één tik in
// het typveld. {naam} wordt de naam van de klant.
function sluitChatSjablonen() { const m = $('#cpSjabloonMenu'); if (m) m.remove(); }
// Filteren (zoekveld in het paneel, of wat je achter de "/" typt) en met de pijltjes kiezen.
function filterChatSjablonen(q) {
  const m = $('#cpSjabloonMenu'); if (!m) return;
  const lijst = state.meta?.templates || []; const zoek = String(q || '').trim().toLowerCase();
  $$('.cp-sj-item', m).forEach((b) => { const t = lijst[Number(b.dataset.i)] || {}; b.hidden = !!zoek && !`${t.title} ${t.body}`.toLowerCase().includes(zoek); b.classList.remove('aan'); });
}
function stapChatSjabloon(stap) {
  const m = $('#cpSjabloonMenu'); if (!m) return;
  const zicht = $$('.cp-sj-item', m).filter((b) => !b.hidden); if (!zicht.length) return;
  const i = zicht.findIndex((b) => b.classList.contains('aan'));
  const j = i < 0 ? (stap > 0 ? 0 : zicht.length - 1) : (i + stap + zicht.length) % zicht.length;
  zicht.forEach((b, k) => b.classList.toggle('aan', k === j));
  zicht[j].scrollIntoView({ block: 'nearest' });
}
function kiesChatSjabloon() {            // Enter: de gemarkeerde tekst, anders de eerste zichtbare
  const m = $('#cpSjabloonMenu'); if (!m) return false;
  const zicht = $$('.cp-sj-item', m).filter((b) => !b.hidden);
  const k = zicht.find((b) => b.classList.contains('aan')) || zicht[0];
  if (k) k.click();
  return true;
}
function openChatSjablonen({ vervangSlash = false } = {}) {
  sluitChatSjablonen();
  const pane = $('#chatPane'); const veld = $('#cpText'); if (!pane || !veld) return;
  const lijst = state.meta?.templates || [];
  const info = _chatList.find((c) => c.id === _chatActive) || {};
  const klantNaam = (!info.name || info.nieuw || /^onbekende klant$/i.test(info.name)) ? 'klant' : info.name;
  const m = document.createElement('div');
  m.id = 'cpSjabloonMenu'; m.className = 'cp-sjabloonmenu';
  m.innerHTML = `
    <div class="cp-sj-kop"><strong>Standaardteksten</strong><button type="button" class="cp-sj-sluit" title="Sluiten" aria-label="Sluiten">${icon('x', 16)}</button></div>
    <div class="muted small cp-sj-uitleg">Tik op een tekst: hij komt in het typveld en je kunt hem nog aanpassen. Er gaat niets uit tot je op versturen tikt. Sneller: typ <strong>/</strong> in een leeg typveld.</div>
    ${lijst.length > 5 ? '<input type="text" id="cpSjZoek" class="cp-sj-zoek" placeholder="Zoek een tekst" autocomplete="off">' : ''}
    <div class="cp-sj-lijst">${lijst.length ? lijst.map((t, i) => `<button type="button" class="cp-sj-item" data-i="${i}"><strong>${esc(t.title || 'Tekst')}</strong><span>${esc(String(t.body || '').replace(/\s+/g, ' ').slice(0, 110))}</span></button>`).join('') : '<div class="muted small" style="padding:10px 2px">Er zijn nog geen standaardteksten.</div>'}</div>
    <div class="muted small cp-sj-voet">${hasPerm('settings') ? '<a href="#" id="cpSjBeheer">Teksten toevoegen of aanpassen</a> · ' : ''}<strong>{naam}</strong> in een tekst wordt de naam van de klant.</div>`;
  pane.appendChild(m);
  $('.cp-sj-sluit', m).onclick = sluitChatSjablonen;
  const beheer = $('#cpSjBeheer', m);
  if (beheer) beheer.onclick = (e) => { e.preventDefault(); sluitChatSjablonen(); goView('settings'); };
  const zoek = $('#cpSjZoek', m);
  if (zoek) {
    zoek.oninput = () => filterChatSjablonen(zoek.value);
    zoek.onkeydown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); stapChatSjabloon(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter') { e.preventDefault(); kiesChatSjabloon(); }
    };
  }
  if (vervangSlash) m.dataset.slash = '1';
  $$('.cp-sj-item', m).forEach((b) => b.onclick = () => {
    const t = lijst[Number(b.dataset.i)]; if (!t) return;
    const tekst = String(t.body || '').replace(/\{naam\}/gi, klantNaam);
    // Geopend met "/": de schuine streep (en wat je erachter typte om te zoeken) hoort niet in het bericht.
    const nu = vervangSlash ? veld.value.replace(/^\s*\/[^\n]*$/, '') : veld.value;
    veld.value = nu.trim() ? `${nu.replace(/\s+$/, '')}\n\n${tekst}` : tekst;
    veld.dispatchEvent(new Event('input', { bubbles: true }));
    sluitChatSjablonen();
    veld.focus(); veld.setSelectionRange(veld.value.length, veld.value.length);
  });
}
document.addEventListener('pointerdown', (e) => { if ($('#cpSjabloonMenu') && !e.target.closest('#cpSjabloonMenu, #cpSjabloon')) sluitChatSjablonen(); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#cpSjabloonMenu')) { e.stopPropagation(); sluitChatSjablonen(); $('#cpText')?.focus(); } }, true);

// Bijlagen die met het volgende bericht meegaan (foto of PDF).
function tekenChatBijlagen() {
  const el = $('#cpBijlagen'); if (!el) return;
  const lijst = _chatBijlagen[_chatActive] || [];
  const bezig = _chatUploadBezig[_chatActive] || 0;
  el.hidden = !lijst.length && !bezig;
  el.innerHTML = lijst.map((b, i) => `<span class="cp-bijl" title="${esc(b.filename || '')}">${/^image\//.test(b.mime || '') ? `<img src="${esc(b.url)}" alt="">` : icon('file', 18)}<span class="cp-bijl-naam">${esc((b.filename || 'bestand').slice(0, 26))}</span><button type="button" class="cp-bijl-weg" data-i="${i}" title="Niet meesturen" aria-label="Bijlage weghalen">${icon('x', 13)}</button></span>`).join('')
    + (bezig ? '<span class="cp-bijl cp-bijl-bezig">Uploaden…</span>' : '');
  $$('.cp-bijl-weg', el).forEach((k) => k.onclick = () => { const l = _chatBijlagen[_chatActive] || []; l.splice(Number(k.dataset.i), 1); bewaarChatBijlagen(); tekenChatBijlagen(); });
}
async function chatKiesBestanden(bestanden) {
  const cid = _chatActive; if (!cid) return;
  for (const f of [...bestanden]) {
    if ((_chatBijlagen[cid] || []).length >= 3) { toast('Je kunt hooguit 3 bestanden per bericht meesturen.', true); break; }
    const isFoto = /^image\//.test(f.type) || /\.(jpe?g|png|heic|heif|webp)$/i.test(f.name);
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    if (!isFoto && !isPdf) { toast(`"${f.name}" kan niet mee: alleen een foto of een PDF.`, true); continue; }
    _chatUploadBezig[cid] = (_chatUploadBezig[cid] || 0) + 1; tekenChatBijlagen();
    try {
      let blob = f; let mime = isPdf ? 'application/pdf' : f.type; let naam = f.name || (isPdf ? 'document.pdf' : 'foto.jpg');
      if (isFoto) {
        // Kleine JPG/PNG gaat ongewijzigd mee; al het andere wordt een JPEG die WhatsApp aanneemt.
        // Eerst kijken of het bestand ECHT een JPG/PNG is (een ander bestand met de naam .jpg
        // kwam anders als kapotte "foto" bij de klant aan).
        let echt = false;
        try { const b = new Uint8Array(await f.slice(0, 8).arrayBuffer()); echt = (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47); } catch { echt = false; }
        const direct = echt && /^image\/(jpeg|png)$/.test(f.type) && f.size <= 4.5 * 1024 * 1024;
        if (!direct) { blob = await fotoNaarJpegBlob(f); mime = 'image/jpeg'; naam = naam.replace(/\.[a-z0-9]+$/i, '') + '.jpg'; }
        if (blob.size > 5 * 1024 * 1024) { blob = await fotoNaarJpegBlob(f, 1400, 0.75); mime = 'image/jpeg'; }
      } else if (f.size > 25 * 1024 * 1024) throw new Error('Deze PDF is te groot (maximaal 25 MB).');
      let r;
      try { r = await fetch(`/api/chats/bijlage?filename=${encodeURIComponent(naam)}`, { method: 'POST', headers: { 'content-type': mime }, body: blob, credentials: 'same-origin' }); }
      catch { throw new Error(`Geen verbinding: "${naam}" is NIET toegevoegd. Probeer het zo opnieuw.`); }
      if (r.status === 401) {     // sessie verlopen: zelfde afhandeling als elders
        if (!window._sessieVerlopen) { window._sessieVerlopen = true; window.location.href = '/'; }
        throw new Error('Je bent uitgelogd (sessie verlopen). De bijlage is niet toegevoegd.');
      }
      let j = null; try { j = await r.json(); } catch { /* geen json */ }
      if (!r.ok || !j || !j.bijlage) throw new Error((j && j.error) || (r.status === 413 ? 'Dit bestand is te groot.' : 'Uploaden is niet gelukt. Probeer het opnieuw.'));
      (_chatBijlagen[cid] || (_chatBijlagen[cid] = [])).push(j.bijlage); bewaarChatBijlagen();
    } catch (err) { toast(err.message || 'Uploaden is niet gelukt.', true); }
    finally {
      _chatUploadBezig[cid] = Math.max(0, (_chatUploadBezig[cid] || 1) - 1); if (!_chatUploadBezig[cid]) delete _chatUploadBezig[cid];
      if (cid === _chatActive) tekenChatBijlagen(); else { _lastChatListHtml = ''; tekenChatLijst(_chatList); }
    }
  }
}
// Van tabblad wisselen (klik of veeg). `richting` = van welke kant de nieuwe berichten binnenschuiven.
function wisselChatTab(nieuw, richting = '') {
  const pane = $('#chatPane'); if (!pane || !_chatActive || !CHAT_TABS.includes(nieuw)) return;
  if (pane.dataset.tab === nieuw && pane.dataset.chat === _chatActive) return;
  _chatTab[_chatActive] = nieuw;
  delete pane.dataset.chat;   // helemaal opnieuw opbouwen: de verstuurbalk volgt het tabblad (getypte tekst blijft via het concept)
  pane.dataset.inkomst = richting;
  renderChatPane(true, { uitCache: true });
}
// VEGEN IN HET GESPREK (telefoon, 2 dec 2026): vanaf de linkerrand naar rechts = terug naar de
// lijst (het gesprek schuift met je vinger mee); in het midden links/rechts = ander tabblad
// (WhatsApp ↔ E-mail ↔ Alles). Omhoog/omlaag blijft gewoon scrollen.
function bindChatVeeg() {
  const pane = $('#chatPane'); const layout = $('#chatsLayout');
  if (!pane || !layout || pane._veeg) return; pane._veeg = true;
  let modus = '', x0 = 0, y0 = 0, dx = 0, t0 = 0, beslist = false, msgs = null;
  const buur = (stap) => { const i = CHAT_TABS.indexOf(pane.dataset.tab); return i < 0 ? null : (CHAT_TABS[i + stap] || null); };
  const vrij = () => { window._dragging = false; window._dragSinds = 0; _chatVeegSinds = 0; };
  let losVorige = () => {};
  pane.addEventListener('touchstart', (e) => {
    losVorige(); losVorige = () => {};
    if (modus) eind(true);        // tweede vinger tijdens een veeg: de veeg netjes terugzetten
    modus = '';
    if (!_chatActive || e.touches.length !== 1 || !isMobielChat() || pane.dataset.chat !== _chatActive) return;
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; t0 = Date.now(); beslist = false;
    if (x0 <= 28) modus = 'terug?';
    else if (e.target.closest('#cpMsgs') && !e.target.closest('video, audio, input, textarea, .att-video, .att-audio') && !_chatActive.startsWith('tel:')) modus = 'tab?';
    // Bewegen en loslaten volgen op het aangeraakte element zelf: wordt dat intussen vervangen
    // (nieuw bericht), dan komt het loslaten anders nooit aan en blijft het gesprek scheef staan.
    if (modus) losVorige = volgAanraking(e.target, beweeg, eind);
  }, { passive: true });
  const beweeg = (e) => {
    if (!modus) return;
    const t = e.touches[0]; if (!t) return;
    dx = t.clientX - x0; const dy = t.clientY - y0;
    if (!beslist) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      beslist = true;
      const horiz = Math.abs(dx) > Math.abs(dy) * 1.5;
      if (modus === 'terug?') modus = horiz && dx > 0 ? 'terug' : '';
      else modus = horiz ? 'tab' : '';
      if (!modus) return;
      window._dragging = true; window._dragSinds = Date.now(); _chatVeegSinds = Date.now();
      if (modus === 'terug') { layout.style.minHeight = `${pane.offsetHeight}px`; layout.classList.add('veegt'); pane.style.transition = ''; }
      else { msgs = $('#cpMsgs'); if (msgs) msgs.style.transition = ''; }
    }
    if (e.cancelable) e.preventDefault();
    if (modus === 'terug') pane.style.transform = `translateX(${Math.max(0, dx)}px)`;
    else if (modus === 'tab' && msgs) {
      const kan = !!buur(dx < 0 ? 1 : -1);
      const d = kan ? dx : dx * 0.2;           // geen tabblad in die richting: voelbaar "tegen de rand"
      msgs.style.transform = `translateX(${d}px)`; msgs.style.opacity = String(Math.max(0.35, 1 - Math.abs(d) / 420));
    }
  };
  const eind = (afbreken) => {
    const m = modus; modus = '';
    if (m !== 'terug' && m !== 'tab') return;
    vrij();
    if (m === 'terug') {
      const snel = dx / Math.max(1, Date.now() - t0) > 0.5;
      const door = !afbreken && (dx > pane.offsetWidth * 0.33 || (snel && dx > 50));
      pane.style.transition = 'transform .2s ease';
      pane.style.transform = door ? 'translateX(100%)' : '';
      setTimeout(() => {
        pane.style.transition = ''; if (door) pane.style.transform = '';
        layout.classList.remove('veegt'); layout.style.minHeight = '';
        if (door && _chatActive) sluitChat(); else chatNaVeeg(0);
      }, 210);
      return;
    }
    const el = msgs; msgs = null; if (!el) { chatNaVeeg(0); return; }
    const naar = !afbreken && Math.abs(dx) > 70 ? buur(dx < 0 ? 1 : -1) : null;
    el.style.transition = 'transform .14s ease, opacity .14s ease';
    if (!naar) { el.style.transform = ''; el.style.opacity = ''; chatNaVeeg(160); return; }
    el.style.transform = `translateX(${dx < 0 ? -100 : 100}%)`; el.style.opacity = '0';
    setTimeout(() => wisselChatTab(naar, dx < 0 ? 'rechts' : 'links'), 130);
  };
}

async function renderChatPane(scrollDown, opt = {}) {
  const pane = $('#chatPane');
  if (!pane || !_chatActive) return;
  const doel = _chatActive; // vasthouden: klikt de gebruiker tijdens de fetch een ander gesprek aan, dan gooien we dit antwoord weg
  const isTelChat = doel.startsWith('tel:');
  const limiet = _chatLimiet[doel] || CHAT_STAP;
  let h;
  if (opt.uitCache && _chatHist && _chatHist.cid === doel) h = _chatHist.h;
  else {
    // Onbekend nummer (nog geen klantrecord) heeft zijn eigen gesprek-route.
    const histUrl = isTelChat
      ? `/api/chats/nummer/${encodeURIComponent(doel.slice(4))}?limit=${limiet}`
      : `/api/customers/${doel}/history?limit=${limiet}`;
    try { h = await api(histUrl); } catch { return; }
    if (doel !== _chatActive) return; // verouderd antwoord — inmiddels ander gesprek open
    _chatHist = { cid: doel, h };
  }
  const info = _chatList.find((c) => c.id === _chatActive) || {};
  const alleMsgs = (h.items || []).filter((t) => t.channel !== 'systeem');
  const meerOuder = h.meer != null ? !!h.meer : (Number(h.total) || 0) > (h.items || []).length;
  const isMail = (t) => t.channel === 'email';
  const telefoon = info.phone || h.customer?.phone || '';
  const heeftTel = String(telefoon).replace(/\D/g, '').length >= 6;
  const heeftMail = /@/.test(String(info.email || h.customer?.email || ''));
  const laatsteIn = [...alleMsgs].reverse().find((t) => !t.outgoing);
  const aantalWa = alleMsgs.filter((t) => !isMail(t)).length;
  const aantalMail = alleMsgs.filter(isMail).length;
  // Welke tab? Gekozen → anders het kanaal waar de klant het laatst op schreef → anders het
  // enige kanaal met berichten. Een onbekend nummer (tel:) is altijd WhatsApp.
  // Staat dit gesprek al open, dan blijft de tab staan (ook als er intussen een bericht via het
  // andere kanaal binnenkomt) — anders zou de verstuurbalk niet meer bij de tab passen.
  let tab = isTelChat ? 'whatsapp' : (pane.dataset.chat === _chatActive && pane.dataset.tab) || _chatTab[_chatActive];
  if (!CHAT_TABS.includes(tab)) {
    tab = laatsteIn ? (isMail(laatsteIn) ? 'email' : 'whatsapp')
      : aantalMail && !aantalWa ? 'email'
      : aantalWa ? 'whatsapp'
      : heeftTel ? 'whatsapp' : heeftMail ? 'email' : 'alles';
  }
  const msgs = tab === 'whatsapp' ? alleMsgs.filter((t) => !isMail(t)) : tab === 'email' ? alleMsgs.filter(isMail) : alleMsgs;
  const tabsHtml = isTelChat ? '' : `<div class="cp-tabs" id="cpTabs" role="tablist">${[
    ['whatsapp', icon('whatsapp', 13), 'WhatsApp', aantalWa],
    ['email', icon('mail', 13), 'E-mail', aantalMail],
    ['alles', '', 'Alles', alleMsgs.length],
  ].map(([k, ic, naam, n]) => `<button type="button" role="tab" class="cp-tab cp-tab-${k}${tab === k ? ' aan' : ''}" data-cptab="${k}" aria-selected="${tab === k}">${ic}<span>${naam}</span><span class="cp-tab-n">${n}${meerOuder ? '+' : ''}</span></button>`).join('')}</div>`;
  // WhatsApp-stijl: tijd + bezorgvinkjes ÍN de bubbel (rechtsonder), net als in de app.
  const tikjes = (t) => {
    if (!t.outgoing) return '';
    if (t.waStatus === 'failed') return '<span class="wa-tick wa-fail" title="Niet bezorgd">!</span>';
    if (t.waStatus === 'queued') return '<span class="wa-tick" title="Staat klaar voor verzending">◷</span>';
    if (/afgeleverd|gelezen/i.test(t.waResult || '')) return '<span class="wa-tick wa-blue" title="Afgeleverd bij de klant">✓✓</span>';
    if (t.waStatus === 'sent') return '<span class="wa-tick" title="Verstuurd">✓</span>';
    return '';
  };
  // Mislukt? De reden hoort ZICHTBAAR onder de bubbel — niet alleen in een hover-tekst die op
  // de telefoon niet bestaat. Kan het veilig opnieuw (dat bepaalt de server), dan staat er een knop bij.
  const foutregel = (t) => {
    if (!(t.outgoing && t.waStatus === 'failed')) return '';
    const knop = t.opnieuwKan && t.outboxId && state.me?.role !== 'monteur' ? `<button type="button" class="wa-opnieuw" data-ob="${esc(t.outboxId)}">${icon('refresh', 12)} Opnieuw proberen</button>` : '';
    return (t.waResult || knop) ? `<div class="chat-meta wa-foutregel">${esc(String(t.waResult || 'Niet verstuurd').slice(0, 160))}${knop}</div>` : '';
  };
  const klok = (at) => { const d = new Date(at || 0); return isNaN(d) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  // Wie van ons stuurde dit? (server: door = { naam, automatisch })
  const doorWie = (t) => {
    if (!t.outgoing || !t.door) return '';
    const naam = t.door.automatisch ? 'automatisch' : String(t.door.naam || '').trim();
    return naam ? `<span class="wa-door" title="${t.door.automatisch ? 'Automatisch bericht van het CRM' : `Verstuurd door ${esc(naam)}`}">${esc(naam.slice(0, 22))} ·</span> ` : '';
  };
  // Hoort het gesprek bij meer dan één opdracht? Dan een regel op de plek waar het naar een
  // andere opdracht overgaat (in plaats van de titel boven élk bericht).
  const opdrachtenInBeeld = new Set(msgs.filter((t) => t.orderId).map((t) => t.orderId));
  const zq = (_chatZoekIn.cid === doel ? _chatZoekIn.q : '').trim().toLowerCase();
  const bouw = (zNu) => {
    let zTel = 0;
    const markeer = (tekst) => {
      if (!zq) return esc(tekst);
      const laag = tekst.toLowerCase(); let uit = ''; let p = 0;
      for (;;) {
        const i = laag.indexOf(zq, p); if (i < 0) break;
        uit += `${esc(tekst.slice(p, i))}<mark class="cz${zTel === zNu ? ' nu' : ''}" data-zi="${zTel}">${esc(tekst.slice(i, i + zq.length))}</mark>`;
        zTel++; p = i + zq.length;
      }
      return uit + esc(tekst.slice(p));
    };
    let vorigeDag = ''; let vorigeOpdracht = null;
    const rijen = msgs.map((t) => {
      const q = splitQuoted(t.body || '');
      const uit = !!t.outgoing;
      let voor = '';
      const d = new Date(t.at || 0);
      if (!isNaN(d)) { const dag = d.toDateString(); if (dag !== vorigeDag) { vorigeDag = dag; voor += `<div class="cp-dag"><span>${esc(chatDagLabel(d))}</span></div>`; } }
      if (opdrachtenInBeeld.size > 1 && t.orderId && t.orderId !== vorigeOpdracht) {
        vorigeOpdracht = t.orderId;
        voor += `<div class="cp-opdracht-sep"><a href="#" class="cp-orderlink" data-oid="${esc(t.orderId)}" title="Open deze opdracht">${icon('tag', 11)} Opdracht: ${esc(String(t.orderTitle || 'zonder titel').slice(0, 60))}</a></div>`;
      }
      // E-mail ziet er anders uit dan een appje: kopregel met envelop + onderwerp in de bubbel.
      const mailKop = isMail(t) ? `<div class="mail-kop">${icon('mail', 12)} <strong>E-mail</strong>${t.subject ? ` · ${esc(String(t.subject).slice(0, 90))}` : ''}</div>` : '';
      const kanaal = (tab === 'alles' && !isMail(t)) ? `<div class="chat-meta wa-label" ${uit ? 'style="justify-content:flex-end"' : ''}>${icon('whatsapp', 11)} WhatsApp</div>` : '';
      // Leeg bericht zonder bijlage (15 sep 2026): een oud emoji-duimpje (reactie) of
      // een sticker kwam binnen zonder tekst → wit vakje. Nieuwe reacties krijgen op de
      // server tekst; voor de oude staat hier tenminste een uitleg.
      const inhoud = q.text ? markeer(q.text) : (t.attachments && t.attachments.length ? '' : '<span class="muted">(bericht zonder tekst, bv. een emoji-reactie of sticker — kijk op de telefoon)</span>');
      const bubble = `<div class="chat-bubble" title="${esc((t.sender || '') + (t.waResult ? ' — ' + t.waResult : ''))}">${mailKop}${inhoud}${q.quoted ? `<button type="button" class="quote-toggle">${icon('message', 11)} toon eerdere berichten</button><div class="quoted-block" hidden>${esc(q.quoted)}</div>` : ''}${t.attachments && t.attachments.length ? `<div class="attach-grid" style="margin-top:8px">${attachmentsHTML(t.attachments)}</div>` : ''}<span class="wa-meta">${doorWie(t)}${klok(t.at)} ${tikjes(t)}</span></div>`;
      const mid = `${t.id || t.outboxId || ''}|${t.at || ''}|${uit ? 'u' : 'i'}|${String(t.body || '').length}`;
      return `${voor}<div class="chat-msg ${uit ? 'out' : 'in'}${isMail(t) ? ' mail' : ' wa'}" data-mid="${esc(mid)}">${kanaal}${bubble}${foutregel(t)}</div>`;
    }).join('');
    return { html: rijen, treffers: zTel };
  };
  let gebouwd = bouw(_chatZoekIn.i);
  if (zq) {
    // Welke treffer is "de huidige"? Standaard de nieuwste; nooit buiten het aantal.
    const n = gebouwd.treffers; const gewenst = n ? (_chatZoekIn.i < 0 || _chatZoekIn.i >= n ? n - 1 : _chatZoekIn.i) : -1;
    if (gewenst !== _chatZoekIn.i) { _chatZoekIn.i = gewenst; gebouwd = bouw(gewenst); }
  }
  const leegTekst = zq ? '' : (tab === 'whatsapp' ? `Nog geen WhatsApp-berichten met deze klant.${aantalMail ? ' Het gesprek loopt via e-mail — zie het tabblad E-mail.' : ''}` : tab === 'email' ? `Nog geen e-mails met deze klant.${aantalWa ? ' Het gesprek loopt via WhatsApp — zie het tabblad WhatsApp.' : ''}` : 'Nog geen berichten met deze klant.');
  const ouderKnop = meerOuder && limiet < CHAT_MAX ? `<div class="cp-ouder-rij"><button type="button" class="cp-ouder" id="cpOuder">Oudere berichten laden</button></div>` : '';
  const msgsHtml = ouderKnop + (msgs.length ? gebouwd.html : `<div class="muted small cp-leeg" style="padding:14px">${leegTekst}</div>`);
  const zetZoekTeller = (naarTreffer) => {
    // Er zijn nog oudere berichten die niet zijn opgehaald: dan zegt "niets gevonden" te veel.
    const kanOuder = !!zq && meerOuder && limiet < CHAT_MAX;
    const tel = $('#cpZoekTel'); if (tel) tel.textContent = zq ? (gebouwd.treffers ? `${_chatZoekIn.i + 1} van ${gebouwd.treffers}${kanOuder ? '+' : ''}` : (kanOuder ? `niet in de laatste ${alleMsgs.length}` : 'niets gevonden')) : '';
    const zo = $('#cpZoekOuder'); if (zo) zo.hidden = !kanOuder;
    if (naarTreffer && zq) $('#cpMsgs mark.cz.nu')?.scrollIntoView({ block: 'center' });
  };

  // Midden in een veeg (terug of ander tabblad)? Dan nu niets vervangen: het gesprek wordt
  // bijgewerkt zodra de vinger los is (de opgehaalde berichten staan al klaar in _chatHist).
  if (chatVeegBezig()) { _chatPaneNaVeeg = true; return; }
  _chatPaneNaVeeg = false;
  // ZELFDE gesprek al open? Dan alleen de BERICHTEN bijwerken — de kop en de
  // verstuurbalk blijven onaangeraakt, dus je getypte tekst en je cursor blijven
  // gewoon staan terwijl nieuwe berichten binnenstromen (net als in WhatsApp zelf).
  if (pane.dataset.chat === _chatActive) {
    const tabsEl = $('#cpTabs');
    if (tabsEl && tabsHtml && tabsEl.outerHTML !== tabsHtml) { tabsEl.outerHTML = tabsHtml; bindTabs(); }
    const box = $('#cpMsgs');
    if (msgsHtml !== _lastChatMsgsHtml) {
      const stondOnderaan = !box || (box.scrollHeight - box.scrollTop - box.clientHeight < 80);
      const vanOnder = box ? box.scrollHeight - box.scrollTop : 0;
      // ANKER (je leest een stuk terug): het bericht waar je naar kijkt blijft op zijn plek, ook
      // als er onderaan een nieuw bericht bijkomt en bovenaan het oudste uit beeld valt.
      let anker = null;
      if (box && !stondOnderaan && !scrollDown && !opt.ankerOnder) {
        const top = box.getBoundingClientRect().top;
        for (const el of box.querySelectorAll('.chat-msg[data-mid]')) { const r = el.getBoundingClientRect(); if (r.bottom > top + 1) { anker = { mid: el.dataset.mid, y: r.top - top }; break; } }
      }
      if (box) box.innerHTML = msgsHtml;
      _lastChatMsgsHtml = msgsHtml;
      if (box) {
        if (opt.ankerOnder) box.scrollTop = box.scrollHeight - vanOnder;           // oudere berichten erbij: je blijft staan waar je las
        else if (scrollDown || (stondOnderaan && !opt.naarTreffer)) box.scrollTop = box.scrollHeight;
        else if (anker) {
          const el = [...box.querySelectorAll('.chat-msg[data-mid]')].find((x) => x.dataset.mid === anker.mid);
          if (el) { const d = (el.getBoundingClientRect().top - box.getBoundingClientRect().top) - anker.y; if (Math.abs(d) > 0.5) box.scrollTop += d; }
        }
      }
    } else if (scrollDown && box) box.scrollTop = box.scrollHeight;
    zetZoekTeller(opt.naarTreffer);
    leesOpenGesprekEnToon();
    return;
  }

  // Ander gesprek (of eerste keer): alles opbouwen.
  // KANAALKEUZE: een gesprek dat via e-mail liep mag nooit stiekem een WhatsApp-appje worden.
  // In de tab WhatsApp of E-mail gaat je antwoord via DAT kanaal; in Alles kies je met de
  // kanaal-knop (standaard het kanaal van het laatste klantbericht).
  let kanaal = isTelChat ? 'whatsapp'
    : tab === 'whatsapp' ? (heeftTel ? 'whatsapp' : '')
    : tab === 'email' ? (heeftMail ? 'email' : '')
    : (laatsteIn?.channel === 'email' && heeftMail) ? 'email'
    : heeftTel ? 'whatsapp'
    : heeftMail ? 'email' : '';
  // Monteur leest mee maar typt niet zelf — versturen gaat via de kaart-knoppen.
  const magTypen = state.me?.role !== 'monteur';
  const kanSturen = magTypen && (isTelChat || !!kanaal);
  const naam = info.name || h.customer?.name || 'Klant';
  const kanaalKnopHtml = (!isTelChat && tab === 'alles' && heeftTel && heeftMail)
    ? `<button type="button" class="cp-kanaal" id="cpKanaal" title="Wissel tussen WhatsApp en e-mail"></button>`
    : kanaal === 'email' ? `<span class="cp-kanaal vast mail" title="Je antwoord gaat per e-mail${info.email ? ` naar ${esc(info.email)}` : ''}">${icon('mail', 12)}<span class="cp-kn-tekst"> e-mail</span></span>`
    : kanSturen ? `<span class="cp-kanaal vast" title="Je antwoord gaat via de officiële WhatsApp">${icon('whatsapp', 12)}<span class="cp-kn-tekst"> WhatsApp</span></span>` : '';
  const geenKanaalTekst = !magTypen
    ? 'Meelezen — versturen gaat via de knoppen op de opdracht (Onderweg, Factuur/Offerte, Review).'
    : tab === 'whatsapp' ? 'Geen telefoonnummer bekend — vul dat eerst in bij de klantgegevens, of antwoord in het tabblad E-mail.'
    : tab === 'email' ? 'Geen e-mailadres bekend — vul dat eerst in bij de klantgegevens, of antwoord in het tabblad WhatsApp.'
    : 'Deze klant heeft geen telefoonnummer of e-mailadres — vul dat eerst in bij de klantgegevens.';
  // DE OPDRACHT VAN DIT GESPREK: altijd één duidelijke knop in de kop (wens eigenaar 2 dec). De
  // lopende opdracht van de klant, anders de opdracht van het laatste bericht.
  const laatsteMetOpdracht = [...alleMsgs].reverse().find((t) => t.orderId);
  const opdrachtId = info.orderId || laatsteMetOpdracht?.orderId || '';
  const opdrachtTitel = info.orderId ? (info.orderTitle || '') : (laatsteMetOpdracht?.orderTitle || '');
  const zoekOpen = _chatZoekIn.cid === doel;
  pane.innerHTML = `
    <div class="cp-head">
      <button type="button" class="btn btn-sm cp-back" id="cpBack" title="Terug naar de lijst">←</button>
      ${chatAvatarHTML({ ...info, name: naam })}
      <div class="cp-who">${isTelChat ? `<strong class="cp-naam-vast">${esc(naam)}</strong>` : `<button type="button" class="cp-naam" id="cpNaam" title="Open het klantdossier">${esc(naam)}</button>`}${telefoon ? `<button type="button" class="cp-tel" id="cpTel" title="Tik om het telefoonnummer te kopiëren">${esc(telefoon)}</button>` : ''}</div>
      <button type="button" class="cp-ikoon${zoekOpen ? ' aan' : ''}" id="cpZoekKnop" title="Zoek in dit gesprek" aria-label="Zoek in dit gesprek">${icon('search', 16)}</button>
      ${opdrachtId ? `<button type="button" class="btn btn-sm cp-opdracht" id="cpCard" title="Open de opdracht${opdrachtTitel ? `: ${esc(opdrachtTitel)}` : ''}">${icon('tag', 13)} <span class="cp-op-woord">Opdracht</span>${opdrachtTitel ? `<span class="cp-op-titel">: ${esc(opdrachtTitel.slice(0, 34))}</span>` : ''}</button>` : ''}
    </div>
    ${tabsHtml}
    <div class="cp-zoekbalk" id="cpZoekBalk" ${zoekOpen ? '' : 'hidden'}>${icon('search', 14)}<input type="text" id="cpZoekIn" placeholder="Zoek in dit gesprek" autocomplete="off" value="${esc(zoekOpen ? _chatZoekIn.q : '')}"><span class="cp-zoek-tel muted small" id="cpZoekTel"></span><button type="button" class="cp-zoek-ouder" id="cpZoekOuder" title="Zoek ook in de oudere berichten van dit gesprek" hidden>ook ouder zoeken</button><button type="button" class="cp-ikoon" id="cpZoekVorige" title="Vorige (ouder)" aria-label="Vorige treffer">${icon('chevron-left', 16)}</button><button type="button" class="cp-ikoon" id="cpZoekVolgende" title="Volgende (nieuwer)" aria-label="Volgende treffer">${icon('chevron-right', 16)}</button><button type="button" class="cp-ikoon" id="cpZoekSluit" title="Zoeken sluiten" aria-label="Zoeken sluiten">${icon('x', 16)}</button></div>
    ${info.wacht && magTypen ? `<div class="cp-wacht" id="cpWacht"><span>${icon('clock', 13)} De klant wacht op een antwoord</span><button type="button" class="btn btn-sm" id="cpAfgehandeld" title="Geen antwoord nodig — haal hem uit &quot;Wacht op antwoord&quot;">✓ Afgehandeld</button></div>` : ''}
    <div class="cp-msgs cp-msgs-${tab}" id="cpMsgs">${msgsHtml}</div>
    ${kanSturen ? '<div class="cp-bijlagen" id="cpBijlagen" hidden></div>' : ''}
    <div class="cp-send">
      ${kanSturen
        ? `${kanaalKnopHtml}<button type="button" class="cp-ikoon" id="cpClip" title="Foto of PDF meesturen" aria-label="Foto of PDF meesturen">${icon('paperclip', 18)}</button><input type="file" id="cpFile" accept="image/*,application/pdf" multiple hidden><button type="button" class="cp-ikoon" id="cpSjabloon" title="Standaardtekst invoegen" aria-label="Standaardtekst invoegen">${icon('bolt', 18)}</button><textarea id="cpText" rows="1"></textarea><button class="btn cp-sendbtn" id="cpSend" title="Versturen">${icon('reply', 16)}</button>`
        : `<div class="muted small">${geenKanaalTekst}</div>`}
    </div>`;
  pane.dataset.chat = _chatActive;
  pane.dataset.tab = tab;
  _lastChatMsgsHtml = msgsHtml;
  function bindTabs() {
    $$('#cpTabs [data-cptab]').forEach((b) => b.onclick = () => {
      const huidig = pane.dataset.tab; if (b.dataset.cptab === huidig) return;
      wisselChatTab(b.dataset.cptab, CHAT_TABS.indexOf(b.dataset.cptab) > CHAT_TABS.indexOf(huidig) ? 'rechts' : 'links');
    });
  }
  bindTabs();
  const box = $('#cpMsgs');
  // Binnenschuiven na een wissel van tabblad.
  if (box && pane.dataset.inkomst) { box.classList.add(pane.dataset.inkomst === 'links' ? 'kom-links' : 'kom-rechts'); }
  delete pane.dataset.inkomst;
  if (box) {
    // Eén luisteraar voor alles in de berichten (de inhoud wordt bij elke verversing vervangen).
    box.addEventListener('click', (e) => {
      const link = e.target.closest('.cp-orderlink');
      if (link) { e.preventDefault(); openOrderVers(link.dataset.oid); return; }
      const ouder = e.target.closest('#cpOuder');
      if (ouder) { laadOuder(); return; }
      const opn = e.target.closest('.wa-opnieuw');
      if (opn) {
        eenKeer(opn, async () => {
          try { await api(`/api/chats/outbox/${encodeURIComponent(opn.dataset.ob)}/opnieuw`, 'POST', {}); toast('Het bericht staat opnieuw klaar om te versturen'); await renderChatPane(true); }
          catch (err) { toast(err.message, true); }
        });
      }
    });
    // Helemaal naar boven gescrold? Dan vanzelf de oudere berichten erbij.
    box.addEventListener('scroll', () => {
      if (box.scrollTop < 30 && $('#cpOuder') && !box.dataset.laadt) laadOuder();
      // Weer onderaan (je ziet het nieuwste bericht): dan is het gesprek gelezen.
      if (box.scrollHeight - box.scrollTop - box.clientHeight < 40) leesOpenGesprekEnToon();
    }, { passive: true });
    box.scrollTop = box.scrollHeight;
  }
  let ouderBezig = false;
  async function laadOuder() {
    if (ouderBezig || doel !== _chatActive) return;
    ouderBezig = true; if (box) box.dataset.laadt = '1';
    const k = $('#cpOuder'); if (k) { k.disabled = true; k.textContent = 'Laden…'; }
    _chatLimiet[doel] = Math.min(CHAT_MAX, (_chatLimiet[doel] || CHAT_STAP) + CHAT_STAP);
    try { await renderChatPane(false, { ankerOnder: true }); } finally { ouderBezig = false; if (box) delete box.dataset.laadt; }
  }
  // Concept per gesprek (24 nov 2026): wie halverwege een antwoord naar een ander gesprek
  // of terug naar de lijst ging, was zijn tekst kwijt. Nu staat hij er weer als je terugkomt.
  { const tv = $('#cpText'); const cid = _chatActive; if (tv) { if (_chatConcept[cid] && !tv.value) tv.value = _chatConcept[cid]; tv.addEventListener('input', () => {
    if (tv.value.trim()) _chatConcept[cid] = tv.value; else delete _chatConcept[cid]; bewaarChatConcept();
    const menu = $('#cpSjabloonMenu');
    if (/^\s*\/\s*$/.test(tv.value) && !menu) openChatSjablonen({ vervangSlash: true });
    else if (menu && menu.dataset.slash) {
      // Verder typen achter de "/" zoekt in de teksten; is de "/" weg, dan gaat het paneel dicht.
      const sl = /^\s*\/([^\n]*)$/.exec(tv.value);
      if (sl) { filterChatSjablonen(sl[1]); if (!$$('.cp-sj-item', menu).some((b) => !b.hidden)) sluitChatSjablonen(); }   // niets gevonden: het is een gewoon bericht
      else sluitChatSjablonen();
    }
  }); } }
  tekenChatBijlagen();
  $('#cpBack')?.addEventListener('click', () => sluitChat());
  const kaartKnop = $('#cpCard');
  if (kaartKnop) kaartKnop.onclick = () => openOrderVers(opdrachtId);
  const naamKnop = $('#cpNaam');
  if (naamKnop) naamKnop.onclick = () => openCustomerDossier(doel);
  const telKnop = $('#cpTel');
  if (telKnop) telKnop.onclick = () => kopieerTelefoon(telefoon);
  // ZOEKEN IN DIT GESPREK: de treffers worden geel; met de pijltjes loop je erdoorheen.
  const zoekBalk = $('#cpZoekBalk'); const zoekIn = $('#cpZoekIn');
  const zoekOpnieuw = (naarTreffer) => renderChatPane(false, { uitCache: true, naarTreffer });
  $('#cpZoekKnop').onclick = () => {
    const open = zoekBalk.hidden;
    zoekBalk.hidden = !open; $('#cpZoekKnop').classList.toggle('aan', open);
    if (open) { _chatZoekIn = { cid: doel, q: zoekIn.value, i: -1 }; zoekIn.focus(); zoekIn.select(); zoekOpnieuw(true); }
    else { _chatZoekIn = { cid: null, q: '', i: -1 }; zoekIn.value = ''; zoekOpnieuw(false); }
  };
  $('#cpZoekSluit').onclick = () => { if (!zoekBalk.hidden) $('#cpZoekKnop').click(); };
  let zoekTimer = null;
  zoekIn.oninput = () => { clearTimeout(zoekTimer); zoekTimer = setTimeout(() => { _chatZoekIn = { cid: doel, q: zoekIn.value, i: -1 }; zoekOpnieuw(true); }, 180); };
  const zoekStap = (stap) => {
    const n = $$('#cpMsgs mark.cz').length; if (!n) return;
    _chatZoekIn.i = ((_chatZoekIn.i < 0 ? n - 1 : _chatZoekIn.i) + stap + n) % n; zoekOpnieuw(true);
  };
  const zoekOuder = $('#cpZoekOuder');
  if (zoekOuder) zoekOuder.onclick = () => eenKeer(zoekOuder, async () => {
    _chatLimiet[doel] = CHAT_MAX; _chatZoekIn.i = -1;
    await renderChatPane(false, { ankerOnder: true, naarTreffer: true });
  });
  $('#cpZoekVorige').onclick = () => zoekStap(-1);
  $('#cpZoekVolgende').onclick = () => zoekStap(1);
  zoekIn.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); zoekStap(e.shiftKey ? 1 : -1); } else if (e.key === 'Escape') { e.stopPropagation(); $('#cpZoekSluit').click(); } };
  zetZoekTeller(false);
  // "Afgehandeld" (zelfde markering als op Start): geen antwoord nodig → uit "Wacht op antwoord".
  const afgKnop = $('#cpAfgehandeld');
  if (afgKnop) afgKnop.onclick = () => eenKeer(afgKnop, async () => {
    try {
      await api(`/api/chats/${encodeURIComponent(doel)}/afgehandeld`, 'POST', {});
      const it = _chatList.find((c) => c.id === doel); if (it) it.wacht = false;
      $('#cpWacht')?.remove();
      _lastChatListHtml = ''; tekenChatLijst(_chatList);
      toast('Afgehandeld — staat niet meer bij "Wacht op antwoord"');
    } catch (err) { toast(err.message, true); }
  });
  // Kanaal-knop + passende invoerhint. De knop toont ALTIJD waar het bericht heen gaat.
  const zetKanaalUi = () => {
    const veldEl = $('#cpText');
    if (veldEl) veldEl.placeholder = kanaal === 'email' ? 'Typ een e-mail…' : 'Typ een bericht';
    const kb = $('#cpKanaal');
    if (kb) { kb.textContent = kanaal === 'email' ? 'e-mail' : 'WhatsApp'; kb.classList.toggle('mail', kanaal === 'email'); }
  };
  zetKanaalUi();
  const kanaalKnop = $('#cpKanaal');
  if (kanaalKnop && kanaalKnop.tagName === 'BUTTON') kanaalKnop.onclick = () => { kanaal = kanaal === 'email' ? 'whatsapp' : 'email'; zetKanaalUi(); };
  // Paperclip: foto of PDF kiezen → uploaden → gaat mee met het volgende bericht.
  const clip = $('#cpClip'); const bestandVeld = $('#cpFile');
  if (clip && bestandVeld) {
    clip.onclick = () => bestandVeld.click();
    bestandVeld.onchange = async () => { const f = [...bestandVeld.files]; bestandVeld.value = ''; if (f.length) await chatKiesBestanden(f); };
  }
  const sjKnop = $('#cpSjabloon');
  if (sjKnop) sjKnop.onclick = () => { if ($('#cpSjabloonMenu')) sluitChatSjablonen(); else openChatSjablonen(); };
  const stuur = $('#cpSend');
  if (stuur) stuur.onclick = () => eenKeer(stuur, async () => {
    const veldNu = $('#cpText');
    const ruw = veldNu?.value || '';
    const getypt = ruw.trim();
    let text = getypt;
    const cidVerstuurd = _chatActive;   // vóór het wachten: intussen kan een ander gesprek open staan
    const bijl = (_chatBijlagen[cidVerstuurd] || []).slice();
    if (!text && !bijl.length) return;
    // Alleen een "/" is nooit een bericht: dat is de sneltoets voor de standaardteksten. Staat er
    // een bijlage klaar, dan gaat die zonder de "/" mee.
    if (text === '/') { if (!bijl.length) { if (!$('#cpSjabloonMenu')) openChatSjablonen({ vervangSlash: true }); return; } text = ''; sluitChatSjablonen(); }
    if (_chatUploadBezig[cidVerstuurd]) { toast('Even wachten: de bijlage wordt nog geüpload.'); return; }
    try {
      const sendUrl = isTelChat
        ? `/api/chats/nummer/${encodeURIComponent(cidVerstuurd.slice(4))}/send`
        : `/api/chats/${cidVerstuurd}/send`;
      const body = isTelChat ? { text } : { text, kanaal };
      if (bijl.length) body.bijlagen = bijl.map((b) => ({ file: b.file, filename: b.filename, mime: b.mime }));
      const r = await api(sendUrl, 'POST', body);
      // Alleen weghalen wat ECHT is verstuurd. Wie tijdens het versturen al doortypte (of nog een
      // foto koos), houdt dat: het stond er anders zonder melding niet meer.
      const veldLive = _chatActive === cidVerstuurd ? $('#cpText') : null;
      const nu = veldLive ? veldLive.value : String(_chatConcept[cidVerstuurd] || '');
      let rest = nu;
      if (nu.trim() === getypt) rest = '';
      else if (ruw && nu.startsWith(ruw)) rest = nu.slice(ruw.length).replace(/^\s+/, '');
      if (rest !== nu || !nu.trim()) {
        if (veldLive) { veldLive.value = rest; veldLive.style.height = ''; }
        if (rest.trim()) _chatConcept[cidVerstuurd] = rest; else delete _chatConcept[cidVerstuurd];
        bewaarChatConcept();
      }
      const over = (_chatBijlagen[cidVerstuurd] || []).filter((b) => !bijl.some((x) => x.file === b.file));
      if (over.length) _chatBijlagen[cidVerstuurd] = over; else delete _chatBijlagen[cidVerstuurd];
      bewaarChatBijlagen(); if (_chatActive === cidVerstuurd) tekenChatBijlagen();
      if (r.kanaal === 'email') toast('E-mail verstuurd');
      else if (r.nietVerstuurbaar) toast(`Dit appje gaat NIET uit: ${r.nietVerstuurbaar}`, true);
      await renderChatPane(true);
    } catch (err) { toast(err.message, true); }
  });
  leesOpenGesprekEnToon();      // net van tabblad gewisseld: staat het ongelezen bericht nu wél in beeld?
  const veld = $('#cpText');
  if (veld) veld.addEventListener('keydown', (e) => {
    // Staat het paneel met standaardteksten open? Dan kiest Enter een tekst (en verstuurt NIETS),
    // en lopen de pijltjes door de lijst.
    if ($('#cpSjabloonMenu')) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); stapChatSjabloon(e.key === 'ArrowDown' ? 1 : -1); return; }
      if (e.key === 'Enter' && !e.shiftKey) {
        if ($$('#cpSjabloonMenu .cp-sj-item').some((b) => !b.hidden)) { e.preventDefault(); kiesChatSjabloon(); return; }
        sluitChatSjablonen();      // geen tekst om te kiezen: Enter verstuurt gewoon
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); $('#cpSend')?.click(); }
  });
}

// Campagnes staan op de live-site uit tot de beheerder ze aanzet: zolang is het menu-item weg.
function campagnesAan() { return !state.meta || state.meta.campagnes !== false; }
function toonCampagnesMenu() { $$('[data-view="campagnes"]').forEach((el) => { el.style.display = campagnesAan() ? '' : 'none'; }); }
function showView(view, tab) {
  if (view === 'settings' && !hasPerm('settings')) { toast('Instellingen zijn alleen voor de beheerder', true); return; }
  if (view === 'campagnes' && !campagnesAan()) { toast('Campagnes staan nog uit. De beheerder zet ze aan in Instellingen → Berichten aan klanten.', true); return; }
  // Weg uit Instellingen terwijl er iets is ingevuld dat niet is opgeslagen? Eerst vragen
  // (24 nov 2026): elk blok heeft zijn eigen Opslaan-knop en dat vergeet je makkelijk.
  if (state.view === 'settings' && view !== 'settings') {
    const open = instellingenGewijzigd();
    if (open.length) {
      const blokken = [...new Set(open.map(instBlokNaam))].slice(0, 4).map((n) => `• ${n}`).join('\n');
      if (!confirm(`In Instellingen staat iets dat nog niet is opgeslagen:\n${blokken}\n\nOK = weggaan zonder opslaan.\nAnnuleren = blijven, zodat je in dat blok op Opslaan kunt klikken.`)) return;
      _instBegin.clear();
    }
  }
  const anderView = state.view !== view;
  // Weg uit Berichten met een open gesprek (telefoon): de eigen stap in de browsergeschiedenis
  // opruimen, anders doet de terug-knop op het volgende scherm één keer niets.
  if (state.view === 'chats' && view !== 'chats') { sluitChatMenu(); sluitChatSjablonen(); chatHistorieWeg(); document.body.classList.remove('chat-open'); }
  state.view = view;
  if (view !== 'assistant') ssPollActive = false; // statusscan-pollen stoppen buiten de AI-pagina
  // Koppelcode-timer stoppen buiten Instellingen (28 sep 2026): de view wordt alleen
  // verborgen, dus het kaartje bestond nog en de timer pollde op elk scherm door.
  // loadSettings start hem weer bij terugkomst.
  if (view !== 'settings' && window._pairTimer) { clearInterval(window._pairTimer); window._pairTimer = null; }
  // De drie board-menu's (Opdrachten/E-mail/WhatsApp) delen dezelfde weergave maar filteren op kanaal.
  state.channel = (tab && tab.dataset.channel) || 'all';
  syncBoardKanaal();
  $$('.nav-item').forEach((t) => t.classList.remove('active'));
  if (tab && tab.classList.contains('nav-item')) tab.classList.add('active');
  else $(`.nav-item[data-view="${view}"]`)?.classList.add('active');
  // Onderbalk (mobiel) active-markering synchroniseren.
  $$('.bn-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach((v) => (v.hidden = v.id !== `view-${view}`));
  document.body.dataset.view = view; // voor CSS per scherm (bv. de push-hintbalk niet in Berichten)
  { const zr = $('#gsResults'); if (zr) zr.hidden = true; }   // zoekresultaten van de bovenbalk dicht bij een ander scherm
  // Bij een ANDER scherm bovenaan beginnen. Zonder dit hield de pagina de scrollpositie
  // van het vorige scherm vast; is het nieuwe scherm korter, dan klemt de browser die
  // positie en zie je alles verspringen (voelt als een balk die beweegt).
  if (anderView) window.scrollTo(0, 0);
  // Inbox opnieuw geopend: weer met de eerste 60 beginnen ("Toon meer" geldt per bezoek).
  if (anderView && view === 'inbox') state._inboxOffset = 0;
  const active = $(`#view-${view}`);
  if (active) { active.classList.remove('fade-swap'); void active.offsetWidth; active.classList.add('fade-swap'); }
  const map = { overview: loadOverview, board: loadBoard, inbox: loadInbox, customers: loadCustomers, agenda: loadAgenda, assistant: loadAssistant, monteurs: loadMonteurs, trash: loadTrash, control: loadControl, subs: loadSubs, settings: loadSettings, users: loadUsers, invoices: loadInvoices, finance: loadFinance, chats: loadChats, taken: loadTaken, campagnes: loadCampagnes };
  // Elke laadfout ZICHTBAAR maken (audit 16 sep): voorheen bleef het scherm stil leeg.
  // De belofte gaat terug (en staat in window._viewLaad), zodat wie op het geladen
  // scherm wil wachten dat kan (bv. scrollpositie herstellen na een zelf-herlaad).
  const laad = Promise.resolve().then(map[view] || (() => {})).catch((err) => toast(`Kon dit scherm niet laden: ${err.message}`, true));
  window._viewLaad = laad;
  return laad;
}

// Markeer een opdracht als geopend/gezien (zet de statusstip op blauw).
async function markSeen(id) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return;
  // Niets te doen als al geopend én geen nieuwe klantreactie open staat.
  if (o.openedAt && !o.customerReplied) return;
  o.openedAt = o.openedAt || new Date().toISOString();
  o.customerReplied = false;
  o.unreadReplies = 0;
  const card = $(`.card[data-id="${id}"]`);
  if (card) {
    card.classList.remove('is-new', 'replied-alert');
    const dot = $('.state-dot', card);
    if (dot && !o.lastReplyAt) { dot.classList.remove('new'); dot.classList.add('opened'); }
    const banner = $('.reply-banner', card); if (banner) banner.remove();
    const corner = $('.reply-corner', card); if (corner) corner.remove();
  }
  try { await api(`/api/orders/${id}/seen`, 'POST'); } catch {}
}

// Korte groene puls op een element, om te tonen dat iets is opgeslagen/veranderd.
function flash(elOrSelector) {
  const el = typeof elOrSelector === 'string' ? $(elOrSelector) : elOrSelector;
  if (!el) return;
  el.classList.remove('flash-saved'); void el.offsetWidth; el.classList.add('flash-saved');
}

async function refreshAll() {
  try {
    state.monteurs = await api('/api/monteurs');
    fillMonteurFilter();
    await loadOverview();
    await refreshInboxBadge();
  } catch (err) {
    // Nooit stil doodlopen bij het opstarten (audit 16 sep): de live-updates hierna
    // moeten hoe dan ook starten, en de gebruiker hoort te weten wat er is.
    toast(`Laden mislukt: ${err.message} — probeer het zo opnieuw`, true);
  }
}

// Spring naar een weergave alsof je op het menu-item klikt (incl. actief-markering).
function goView(view) {
  const tab = $(`.nav-item[data-view="${view}"]`);
  return showView(view, tab);
}

// AI-dagcheck: laat de AI controleren of alle aanvragen van vandaag netjes verwerkt zijn.
async function openDailyCheck() {
  modal(`<h2>AI-dagcheck</h2><p class="muted small">De AI vergelijkt alle berichten van vandaag met de aangemaakte opdrachten… dit kan ~10-30 sec duren.</p><div id="dc-result" class="muted small">Bezig met controleren…</div><div class="modal-actions"><span></span><div class="right"><button class="btn btn-primary" id="dc-close">Sluiten</button></div></div>`);
  $('#dc-close').onclick = closeModal;
  try {
    const out = await api('/api/assistant/daily-check', 'POST', {});
    $('#dc-result').innerHTML = `<div class="analysis-box">${esc(out.text || '').replace(/\n/g, '<br>')}</div>${out.searched ? `<div class="muted small" style="margin-top:6px">Doorzocht: ${out.searched} berichten · ${esc(out.engine || '')}</div>` : ''}`;
  } catch (err) { $('#dc-result').innerHTML = `<div class="error small">${esc(err.message)}</div>`; }
}

// ---------- Slimme zoekbalk (Start): klanten, kaarten, facturen én berichten ----------
let _gsTimer = null;
function initGlobalSearch() {
  const inp = $('#globalSearch'); const box = $('#gsResults');
  if (!inp || !box) return;
  const doSearch = async () => {
    const q = inp.value.trim();
    if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    let r;
    try { r = await api('/api/search?q=' + encodeURIComponent(q)); }
    catch { return; }
    if (inp.value.trim() !== q) return; // verouderd antwoord (er is doorgetypt)
    const eur = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
    const sec = (titel, items) => items.length ? `<div class="gs-sec">${titel}</div>${items.join('')}` : '';
    const html = [
      sec('Klanten', r.customers.map((c) => `<button class="gs-row" data-t="cust" data-id="${esc(c.id)}"><strong>${esc(c.name)}</strong><span class="muted small">${esc([c.phone, c.address].filter(Boolean).join(' · '))}</span></button>`)),
      sec('Opdrachten', r.orders.map((o) => `<button class="gs-row" data-t="order" data-id="${esc(o.id)}"><strong>${esc(o.title || 'Zonder titel')}</strong><span class="muted small">${esc([o.customer, o.status, o.archived ? 'archief' : ''].filter(Boolean).join(' · '))}</span></button>`)),
      sec('Facturen & offertes', r.invoices.map((i) => `<button class="gs-row" data-t="inv" data-id="${esc(i.id)}"><strong>${esc(i.number)}</strong><span class="muted small">${esc([i.type === 'offerte' ? 'offerte' : 'factuur', i.customer, i.status].filter(Boolean).join(' · '))} · ${eur(i.totalIncl)}</span></button>`)),
      sec('Berichten', (r.messages || []).map((m, ix) => `<button class="gs-row" data-t="msg" data-ix="${ix}"><strong>${esc(m.sender || m.group || m.channel)}</strong><span class="muted small">${esc(fmtDate(m.at))} · ${esc(m.snippet)}</span></button>`)),
    ].join('');
    box.innerHTML = html || '<div class="muted small" style="padding:8px">Niets gevonden.</div>';
    box.hidden = false;
    $$('.gs-row', box).forEach((b) => b.onclick = async () => {
      const t = b.dataset.t;
      box.hidden = true;   // de lijst hangt onder de bovenbalk: na een keuze dicht
      if (t === 'cust') return openCustomerDossier(b.dataset.id);
      if (t === 'order') {
        return openOrderVers(b.dataset.id, { seen: true });
      }
      if (t === 'inv') return openStandaloneInvoice(b.dataset.id);
      if (t === 'msg') {
        const m = (r.messages || [])[Number(b.dataset.ix)]; if (!m) return;
        modal(`<h2>Bericht</h2><div class="muted small" style="margin-bottom:8px">${esc(m.sender || '')}${m.group ? ' · groep ' + esc(m.group) : ''} · ${esc(fmtDate(m.at))} · ${esc(m.channel)}</div><div class="analysis-box" style="white-space:pre-wrap">${esc(m.full || m.snippet)}</div><div class="modal-actions"><span></span><div class="right"><button class="btn" id="gs-inbox">Naar de inbox</button><button class="btn btn-primary" id="gs-close">Sluiten</button></div></div>`);
        $('#gs-close').onclick = closeModal;
        $('#gs-inbox').onclick = () => { closeModal(); goView('inbox'); };
      }
    });
  };
  inp.oninput = () => { clearTimeout(_gsTimer); _gsTimer = setTimeout(doSearch, 300); };
  inp.onkeydown = (e) => { if (e.key === 'Escape') { inp.value = ''; box.hidden = true; } };
  // Opnieuw in het veld klikken toont de laatste resultaten weer; ernaast klikken sluit ze.
  inp.onfocus = () => { if (box.innerHTML && inp.value.trim().length >= 2) box.hidden = false; };
  if (!initGlobalSearch._buiten) {
    initGlobalSearch._buiten = true;
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('.tb-zoek')) { const b = $('#gsResults'); if (b) b.hidden = true; } });
  }
}

// STAND VAN DE KOPPELINGEN in de bovenbalk (kantoor): één regel, klik = het hele overzicht.
// Alleen kijken — er verandert niets aan een koppeling.
async function laadTopKoppel() {
  const knop = $('#tbKoppel'); if (!knop) return;
  if (!state.me || state.me.role === 'monteur') { knop.hidden = true; return; }
  let d;
  try { d = await api('/api/koppelingen/status'); } catch { return; }
  if (!d || !Array.isArray(d.regels)) return;
  const fout = d.regels.filter((r) => r.stand === 'fout').length + ((d.instroom || {}).stand === 'fout' ? 1 : 0);
  const let_ = d.regels.filter((r) => r.stand === 'let').length + ((d.instroom || {}).stand === 'let' ? 1 : 0);
  const stand = fout ? 'fout' : let_ ? 'let' : 'goed';
  knop.className = 'tb-koppel tb-' + stand;
  $('#tbKoppelTekst').textContent = fout ? (fout === 1 ? '1 koppeling werkt niet' : `${fout} koppelingen werken niet`)
    : let_ ? (let_ === 1 ? '1 koppeling vraagt aandacht' : `${let_} koppelingen vragen aandacht`) : 'Alle koppelingen werken';
  knop.hidden = false;
  knop.onclick = () => openKoppelStatus();
}

// ---------- Overzicht / Home ----------
// RUSTIG START-SCHERM (28 sep 2026, audit): Start werd bij élke wijziging op de server
// (nieuwe activiteitregel, collega die iets opsloeg) helemaal opnieuw opgebouwd: zoekveld
// leeg, open zoekresultaten weg, dagoverzicht en weekrapport terug op "laden…", taken/
// wacht-op-antwoord 400 ms weg en weer terug — de pagina sprong tot 300 px. Nu staat er
// een vast SKELET (zoekveld, taken, wacht op antwoord, dagoverzicht, weekrapport) dat
// één keer getekend wordt; daarna worden alleen de blokken met een andere inhoud
// vervangen (elk met een eigen vingerafdruk). Kliks lopen via één gedelegeerde handler.
const _ovDelen = {};              // laatst getekende HTML per dynamisch blok
let _ovDagAt = 0, _ovWeekAt = 0;  // wanneer dagoverzicht/weekrapport voor het laatst zijn opgehaald
function zetOvDeel(id, html) {
  const el = document.getElementById(id);
  if (window._startVeeg) { window._ovNaVeeg = true; return; }   // niet onder de vinger vandaan hertekenen
  if (!el || (_ovDelen[id] === html && el.childNodes.length)) return;
  _ovDelen[id] = html;
  el.innerHTML = html;
}
// ---------- EERST DOEN: één werklijst bovenaan Start (24 nov 2026, herontwerp) ----------
// De server bepaalt de lijst met vaste regels (server/eerst-doen.js); hier alleen tekenen en
// naar de juiste plek gaan. Is er niets te doen, dan staat dat er ook — geen leeg gat.
// ---------- WAT IS ER VERANDERD? (24 nov 2026, herontwerp) ----------
// Wens eigenaar: na de vernieuwing moet iedereen alles terugvinden zoals gewend. Daarom een
// korte, wegklikbare uitleg per rol: op Start (kantoor) en boven het bord (monteur), en altijd
// terug te vinden via Account. Het is een gewone kaart in de pagina — geen venster dat je werk
// blokkeert. "Gezien" wordt per toestel onthouden (localStorage).
const NIEUW_VERSIE = '2026-12-3';   // Berichten zoals WhatsApp (vegen, menu per gesprek, standaardteksten, bijlagen)
function nieuwGezien() { try { return localStorage.getItem('ksNieuwGezien') === NIEUW_VERSIE; } catch { return false; } }
function nieuwPunten() {
  if (state.me && state.me.role === 'monteur') return [
    ['Berichten', 'Tussen de berichten staat nu de datum. Op de telefoon: veeg vanaf de linkerrand om terug te gaan naar de lijst, of gebruik de terug-knop van je telefoon. Een foto bekijk je groot: vegen voor de volgende, twee vingers om in te zoomen.'],
    ['Zoeken', 'Het zoekveld staat nu bovenaan (op de telefoon: op Start en onderin bij Zoek). Je zoekt op naam, 06-nummer, postcode of factuurnummer.'],
    ['Snel filteren', 'Boven je opdrachten staan knoppen: Klant reageerde, Spoed en Ligt stil.'],
    ['Mijn dag', 'Bovenaan je opdrachten staan je afspraken van vandaag, op tijd, met Bel en Route.'],
    ['Opdracht met tabbladen', 'Details · Gesprek · Foto\'s · Geschiedenis. Werkbon, Factuur en Onderweg staan nog steeds bovenaan én onderaan.'],
    ['Eén volgende stap', 'Bovenin een opdracht staat wat het systeem als volgende stap voorstelt, bijvoorbeeld Onderweg melden of Afronden.'],
    ['Factuur', 'Je kunt de reparatielocatie zelf invullen als die anders is dan het adres van de klant.'],
    ['Annuleren', 'Zet je een opdracht op Geannuleerd, kies dan kort de reden.'],
  ];
  const punten = [
    ['Zoeken, altijd bovenaan', 'Het zoekveld van Start staat nu bovenaan elk scherm: klant, 06-nummer, postcode of factuurnummer. Op de telefoon staat het op Start en onderin bij Zoek.'],
    ['Koppelingen in één oogopslag', 'Rechtsboven staat of alle koppelingen werken (mail, WhatsApp, website, agenda). Een klik toont het hele overzicht.'],
    ['Start in twee kolommen', 'Links wat je moet doen (Eerst doen, dagoverzicht, weekrapport), rechts vandaag (taken, afspraken, wie wacht op antwoord).'],
    ['Opdrachten: snel filteren', 'Boven het bord staan knoppen: Klant reageerde, Spoed, DRS, Eigen en Ligt stil. De keuzelijsten zijn er nog. De knoppen (Status-scan, DRS-rapport, Plak opdracht …) staan rechtsboven naast "+ Nieuwe opdracht".'],
    ['Inbox: lijst en bericht', 'Links de lijst, rechts het gekozen bericht met alle velden. Het vinkje voor bulk-acties staat in de lijst. Op de telefoon staat alles nog onder elkaar.'],
    ['Nieuw: mededeling aan het team', 'Beheerder en assistente: op Start de knop "Mededeling aan team". Het bericht staat bij de gekozen mensen bovenaan tot ze op Gelezen tikken; je ziet wie het gelezen heeft.'],
    ['Nieuw: campagne met opmaak', 'Bij een campagne kies je een van de drie vaste sjablonen (Schuifpuien, Kozijnonderhoud, Sloten & cilinders) of alleen tekst. Je kunt een eigen foto toevoegen en het voorbeeld bekijken op computer- en telefoonbreedte.'],
    ['Nieuw: afvinken op Start', 'Elke regel op Start heeft een vinkje (op de telefoon: wegvegen). Afgevinkt is weg van Start tot er iets nieuws bij komt; de opdracht of factuur zelf verandert niet. Terugzetten kan via "Ongedaan maken" of "afgevinkt · bekijken".'],
    ['Nieuw: Campagnes', 'E-mail naar bestaande klanten, onder Klanten & geld. Laat campagnes voorstellen, kies een doelgroep, lees de tekst na en verstuur of plan in. Er gaat niets uit zonder jouw klik, en je ziet daarna hoeveel reacties en opdrachten het opleverde.'],
    ['Menu', 'E-mail en WhatsApp staan niet meer los in het menu: het zijn de knoppen Alle · E-mail · WhatsApp boven het bord bij Opdrachten.'],
    ['Start: Eerst doen', 'Bovenaan staat één lijst met wat er nu moet gebeuren, het belangrijkste eerst. Een tik brengt je naar de juiste plek.'],
    ['Opdracht met tabbladen', 'Details · Gesprek · Foto\'s · Geschiedenis. Alle knoppen staan onderaan, in vaste groepjes: Klant · Werk · Planning · Meer. Opslaan bewaart alle tabbladen tegelijk.'],
    ['Eén volgende stap', 'Bovenin een opdracht staat de voorgestelde volgende stap (bijvoorbeeld Beantwoorden of Afspraak plannen).'],
    ['Annuleren met reden', 'Kies bij annuleren een reden. Op Cijfers zie je daarna waarom klanten afhaken.'],
    ['Factuur', 'Reparatielocatie is in te vullen in de factuur. Een verstuurde, betaalde factuur kun je corrigeren binnen hetzelfde nummer (knop Corrigeren, met reden).'],
  ];
  punten.unshift(
    ['Berichten: werkt nu als WhatsApp', 'Tussen de berichten staat de datum en onder ons eigen bericht wie het stuurde. De opdracht van het gesprek staat als blauwe knop bovenaan. Tik op de naam voor het klantdossier en op het nummer om het te kopiëren.'],
    ['Berichten: acties per gesprek', 'In de lijst: wijs een gesprek aan en klik op het knopje rechtsboven (of klik met rechts) voor Ongelezen, Vastpinnen en Afgehandeld. Op de telefoon: lang indrukken, of vegen — naar rechts is gelezen/ongelezen, naar links is afgehandeld of vastpinnen.'],
    ['Berichten: vegen in het gesprek (telefoon)', 'Veeg vanaf de linkerrand om terug te gaan naar de lijst; de terug-knop van je telefoon doet hetzelfde. Veeg in het midden naar links of rechts om te wisselen tussen WhatsApp, E-mail en Alles.'],
    ['Berichten: standaardteksten en bijlagen', 'Naast het typveld: de paperclip stuurt een foto of PDF mee (via WhatsApp of als e-mailbijlage), de bliksem zet een standaardtekst in het typveld. Sneller: typ / in een leeg typveld. Er gaat niets uit tot je op versturen tikt.'],
    ['Berichten: zoeken, oudere berichten, opnieuw proberen', 'Het vergrootglas zoekt binnen één gesprek. Scrol je naar boven, dan laadt het CRM oudere berichten. Staat er onder een mislukt appje "Opnieuw proberen", dan kun je het met één tik nog eens versturen.'],
  );
  punten.unshift(['WhatsApp naar klanten', 'Klanten krijgen WhatsApp alleen nog via het officiële nummer. Het wegwerpnummer leest de groepen en stuurt opdrachten door naar de monteur. Lukt een appje niet, dan staat in Berichten de reden erbij.']);
  if (hasPerm('settings')) punten.splice(1, 0, ['Een knop per automatisch WhatsApp-bericht', 'Instellingen → Berichten aan klanten → "Automatische WhatsApp-berichten": per bericht (ontvangstbevestiging, afspraak, herinnering, review, offerte, betaalherinnering) kies je of de klant het ook via WhatsApp krijgt.']);
  if (hasPerm('settings')) punten.push(['Instellingen', 'Kies links een onderwerp of zoek een instelling op een woord. Er is niets verdwenen.']);
  if (hasPerm('settings')) punten.push(['Twee merken', 'Elke opdracht hoort bij Key Service 24/7 of Schuifpuiservice. Vul bij Instellingen → Berichten aan klanten de reviewlink van Schuifpuiservice in.']);
  // Campagnes staan op de live-site nog uit: dan er ook niet over vertellen.
  return campagnesAan() ? punten : punten.filter((p) => !/campagne/i.test(p[0]));
}
function nieuwBalkHTML() {
  if (nieuwGezien()) return '';
  return `<div class="info-card nieuw-balk" id="nieuwBalk">
    <div class="nieuw-tekst"><strong>Het CRM is opnieuw ingedeeld.</strong> <span class="muted">Alles is er nog; het staat rustiger bij elkaar.</span></div>
    <div class="nieuw-knoppen"><button type="button" class="btn btn-sm btn-primary" data-nieuw="toon">Bekijk wat er anders is</button><button type="button" class="btn btn-sm" data-nieuw="weg">Sluiten</button></div>
  </div>`;
}
function nieuwSluit() {
  try { localStorage.setItem('ksNieuwGezien', NIEUW_VERSIE); } catch { /* privévenster: dan komt hij volgende keer terug */ }
  $$('#nieuwBalk').forEach((b) => b.remove());
  _lastMijnDagHtml = null;
}
function openWatIsNieuw() {
  const punten = nieuwPunten();
  modal(`<h2>Wat is er veranderd?</h2>
    <p class="muted small" style="margin:-6px 0 12px">Alles wat je gewend bent is er nog. Dit staat anders:</p>
    <ol class="nieuw-lijst">${punten.map(([t, u]) => `<li><strong>${esc(t)}</strong><span>${esc(u)}</span></li>`).join('')}</ol>
    <p class="muted small" style="margin-top:12px">Later nog eens lezen? Klik onderaan het menu op <strong>Account</strong> → <strong>Wat is er veranderd?</strong></p>
    <div class="modal-actions"><span></span><div class="right"><button class="btn btn-primary" id="nw-ok">Duidelijk</button></div></div>`);
  $('#nw-ok').onclick = () => { nieuwSluit(); closeModal(); };
}
// Eén klikafhandeling voor de balk, waar hij ook staat (Start of boven het bord).
document.addEventListener('click', (e) => {
  const k = e.target.closest('[data-nieuw]'); if (!k) return;
  if (k.dataset.nieuw === 'weg') nieuwSluit(); else openWatIsNieuw();
});
// AFVINKEN OP START (25 nov 2026, wens eigenaar): elk punt heeft een vinkje en is op de telefoon
// weg te vegen. Dat haalt het alleen van Start (de opdracht/factuur zelf verandert niet), het
// komt terug zodra er iets nieuws bij komt, en het is terug te zetten (melding + "N afgevinkt").
const afKnop = (attrs, titel) => `<button type="button" class="af-knop" ${attrs} title="${esc(titel)}" aria-label="${esc(titel)}">${icon('check', 15)}</button>`;
function eerstAfHTML(af) {
  if (!af || !af.length) return '';
  const open = !!window._eerstAfOpen;
  return `<div class="eerst-af">
    <button type="button" class="eerst-af-toon" id="eerstAfToon" aria-expanded="${open}">${icon('check', 12)} ${af.length} afgevinkt · ${open ? 'verbergen' : 'bekijken'}</button>
    ${open ? `<ul class="eerst-af-lijst">${af.map((p) => `<li><span class="eerst-af-tekst">${esc(p.titel)}${p.door || p.at ? ` <span class="muted small">· ${esc([p.door, p.at ? fmtDateShort(p.at) : ''].filter(Boolean).join(', '))}</span>` : ''}</span><button type="button" class="btn btn-sm" data-af-terug="${esc(p.sleutel)}">Terugzetten</button></li>`).join('')}</ul>` : ''}
  </div>`;
}
function eerstDoenHTML(lijst, af = []) {
  if (!lijst.length) return `<div class="info-card eerst-doen eerst-leeg"><div class="eerst-kop"><h3>Eerst doen</h3></div><div class="eerst-niets">${icon('check', 16)} Niets dat op je wacht. Alles is bij.</div>${eerstAfHTML(af)}</div>`;
  return `<div class="info-card eerst-doen">
    <div class="eerst-kop"><h3>Eerst doen</h3><span class="muted small">${lijst.length} ${lijst.length === 1 ? 'punt' : 'punten'} · belangrijkste bovenaan</span></div>
    <ul class="eerst-lijst">${lijst.map((p) => `
      <li class="eerst-item"${p.afvinkbaar ? ' data-veeg' : ''}><button type="button" class="eerst-rij" data-eerst="${esc(p.sleutel)}">
        <span class="eerst-stip eerst-${esc(p.ernst)}" aria-hidden="true"></span>
        <span class="eerst-midden"><strong>${esc(p.titel)}</strong>${p.uitleg ? `<span class="muted small">${esc(p.uitleg)}</span>` : ''}</span>
        <span class="btn btn-sm eerst-knop">${esc(p.knop || 'Bekijken')}</span>
      </button>${p.afvinkbaar ? afKnop(`data-af="${esc(p.sleutel)}"`, 'Afvinken: gedaan of niet nodig. Verdwijnt van Start tot er iets nieuws bij komt.') : ''}</li>`).join('')}
    </ul>${eerstAfHTML(af)}</div>`;
}
// Eén plek voor het afvinken zelf: de regel schuift weg, de server onthoudt het, en de melding
// heeft "Ongedaan maken". Mislukt het, dan staat de regel er gewoon weer.
async function startVinkAf(sleutel, ids, rij, tekst) {
  ids = (ids || []).filter(Boolean);
  if (!ids.length || (rij && rij.dataset.afBezig)) return;
  if (rij) { rij.dataset.afBezig = '1'; rij.classList.add('af-weg'); }
  try {
    await api('/api/start/afvinken', 'POST', { sleutel, ids });
    if (sleutel === 'dag') { if (!state._dagAf) state._dagAf = new Set(); ids.forEach((x) => state._dagAf.add(x)); }
    toastUndo(tekst || 'Afgevinkt — weg van Start', async () => { await api('/api/start/terugzetten', 'POST', { sleutel, ids }); if (sleutel === 'dag' && state._dagAf) ids.forEach((x) => state._dagAf.delete(x)); await startNaAf(); });
  } catch (err) {
    toast(err.message, true);
    if (rij && rij.isConnected) { rij.classList.remove('af-weg'); delete rij.dataset.afBezig; }
  }
  await startNaAf();
}
async function startNaAf() {
  if (window._dayovData) { window._lastDayovHtml = ''; tekenDagoverzicht(window._dayovData); }
  if (state.view === 'overview') await loadOverview().catch(() => {});
}
// Klik op een vinkje of op "Terugzetten" (ook aangeroepen na een veeg). true = afgehandeld.
function startAfKlik(doel) {
  const terug = doel.closest('[data-af-terug]');
  if (terug) { eenKeer(terug, async () => { try { await api('/api/start/terugzetten', 'POST', { sleutel: terug.dataset.afTerug }); toast('Teruggezet op Start'); } catch (err) { toast(err.message, true); } await startNaAf(); }); return true; }
  if (doel.closest('#eerstAfToon')) { window._eerstAfOpen = !window._eerstAfOpen; _ovDelen.eerstDoenBlok = ''; zetOvDeel('eerstDoenBlok', eerstDoenHTML(state._eerstDoen || [], state._eerstDoenAf || [])); return true; }
  if (doel.closest('#dagAfTerug')) { const ids = [...$$('#dayov-body [data-dag-af-id]')].map((x) => x.dataset.dagAfId).filter((x) => state._dagAf && state._dagAf.has(x)); eenKeer(doel.closest('#dagAfTerug'), async () => { try { await api('/api/start/terugzetten', 'POST', { sleutel: 'dag', ids }); ids.forEach((x) => state._dagAf.delete(x)); toast('Teruggezet'); } catch (err) { toast(err.message, true); } await startNaAf(); }); return true; }
  const k = doel.closest('.af-knop'); if (!k) return false;
  const rij = k.closest('[data-veeg]') || k.parentElement;
  if (k.dataset.af) {                       // een punt van Eerst doen, of één regel uit een lijstje
    const punt = (state._eerstDoen || []).find((p) => p.sleutel === k.dataset.af);
    const ids = k.dataset.afId ? [k.dataset.afId] : (punt ? punt.ids : []);
    startVinkAf(k.dataset.af, ids, rij, k.dataset.afId ? 'Afgevinkt — weg van Start' : `Afgevinkt: ${punt ? punt.titel : ''}`);
  } else if (k.dataset.dagAf) startVinkAf('dag', [k.dataset.dagAf], rij, 'Afgevinkt');
  else if (k.dataset.taakKlaar) taakKlaarOpStart(k.dataset.taakKlaar, rij);
  return true;
}
async function taakKlaarOpStart(tid, rij) {
  if (rij && rij.dataset.afBezig) return;
  if (rij) { rij.dataset.afBezig = '1'; rij.classList.add('af-weg'); }
  try {
    await api(`/api/taken/${encodeURIComponent(tid)}/klaar`, 'POST', { klaar: true });
    toastUndo('Taak afgevinkt', async () => { await api(`/api/taken/${encodeURIComponent(tid)}/klaar`, 'POST', { klaar: false }); window._lastTakenBlokHtml = ''; await vulTakenVandaag(); });
  } catch (err) { toast(err.message, true); if (rij && rij.isConnected) { rij.classList.remove('af-weg'); delete rij.dataset.afBezig; } }
  window._lastTakenBlokHtml = ''; await vulTakenVandaag();
}
// WEGVEGEN (telefoon): een regel met `data-veeg` naar links of rechts vegen = het vinkje van die
// regel. Eén luisteraar op het hele Start-scherm, zodat hij het vervangen van een blok overleeft.
// Tijdens het vegen wordt Start niet ververst (anders verdwijnt de regel onder je vinger).
function bindStartVeeg(panel) {
  if (panel._veegGebonden) return; panel._veegGebonden = true;
  let rij = null, x0 = 0, y0 = 0, dx = 0, beslist = false, horiz = false;
  const klaar = () => { window._startVeeg = false; window._dragging = false; window._dragSinds = 0; if (window._ovNaVeeg) { window._ovNaVeeg = false; if (state.view === 'overview') loadOverview().catch(() => {}); } };
  panel.addEventListener('touchstart', (e) => {
    const r = e.target.closest('[data-veeg]'); if (!r || !panel.contains(r) || e.touches.length !== 1 || r.dataset.afBezig) return;
    const t = e.touches[0]; rij = r; x0 = t.clientX; y0 = t.clientY; dx = 0; beslist = false; horiz = false; r.style.transition = '';
  }, { passive: true });
  panel.addEventListener('touchmove', (e) => {
    if (!rij) return;
    const t = e.touches[0]; dx = t.clientX - x0; const dy = t.clientY - y0;
    if (!beslist && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) { beslist = true; horiz = Math.abs(dx) > Math.abs(dy) * 1.3; if (horiz) { window._startVeeg = true; window._dragging = true; window._dragSinds = Date.now(); } else rij = null; }
    if (rij && horiz) { e.preventDefault(); rij.style.transform = `translateX(${dx}px)`; rij.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 320)); }
  }, { passive: false });
  const eind = (afbreken) => {
    const r = rij; rij = null; if (!r) return;
    const ver = !afbreken && horiz && Math.abs(dx) >= 90;
    r.style.transition = 'transform .16s ease, opacity .16s ease';
    if (ver) {
      r.dataset.geveegd = '1'; setTimeout(() => { delete r.dataset.geveegd; }, 500);
      r.style.transform = `translateX(${dx > 0 ? 110 : -110}%)`; r.style.opacity = '0';
      klaar();
      const knop = r.querySelector('.af-knop, .wacht-klaar');
      if (knop && knop.classList.contains('wacht-klaar')) knop.click(); else if (knop) startAfKlik(knop);
    } else { r.style.transform = ''; r.style.opacity = ''; if (horiz) { r.dataset.geveegd = '1'; setTimeout(() => { delete r.dataset.geveegd; }, 350); } klaar(); }
  };
  panel.addEventListener('touchend', () => eind(false));
  panel.addEventListener('touchcancel', () => eind(true));
  // Een veeg is geen tik: de klik die sommige telefoons erna nog sturen doet niets.
  panel.addEventListener('click', (e) => { const g = e.target.closest('[data-geveegd]'); if (g && !e.target.closest('.af-knop, .wacht-klaar')) { e.stopPropagation(); e.preventDefault(); } }, true);
}
// Sleutel van één regel uit "Jouw dag in één oogopslag" (dezelfde tekst = dezelfde sleutel).
function dagSleutel(soort, tekst) { const t = String(tekst || ''); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return `dag:${soort}:${h.toString(36)}${t.length.toString(36)}`; }
async function eerstDoenGa(p) {
  if (!p || !p.ga) return;
  const ga = p.ga;
  try {
    if (ga.open) { markSeen(ga.open); await openOrderVers(ga.open); return; }
    if (ga.factuur) { await openStandaloneInvoice(ga.factuur); return; }
    if (ga.actie === 'drsrapport') { await openDrsRapport(); return; }
    if (ga.actie === 'koppelstatus') { await openKoppelStatus(); return; }
    if (ga.col) { state.boardTab = ga.col; state._focusCol = ga.col; }
    if (ga.chatFilter) { _chatFilter = ga.chatFilter; _lastChatListHtml = ''; }
    if (ga.groep) { try { localStorage.setItem('ksInstellingenGroep', ga.groep); } catch { /* privévenster */ } }
    await goView(ga.view);
    if (ga.invFilter) { const sel = $('#invFilter'); if (sel && [...sel.options].some((o) => o.value === ga.invFilter)) { sel.value = ga.invFilter; renderInvoices(); } }
  } catch (err) { toast(err.message, true); }
}
async function loadOverview() {
  const kantoor = state.me.role !== 'monteur';
  // Taken en wacht-op-antwoord TEGELIJK met het overzicht ophalen en in één keer
  // tekenen: voorheen kwamen ze 400 ms later bovenaan binnen en duwden alles omlaag.
  // Een fout per blok laat Start nooit leeg (null = blok ongemoeid laten).
  const [d, taken, wacht, formulieren] = await Promise.all([
    api('/api/overview'),
    kantoor ? api('/api/taken/vandaag').catch(() => null) : null,
    kantoor ? api('/api/chats/onbeantwoord?uren=2&start=1').catch(() => null) : null,
    kantoor ? api('/api/formulieren/status').catch(() => null) : null,
  ]);
  const k = d.kpis;
  const first = (state.me.name || '').trim().split(' ')[0] || '';
  $('#overviewHi').textContent = first ? `Hoi ${first}` : 'Overzicht';
  $('#overviewDate').textContent = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const panel = $('#overviewPanel');
  const skelet = kantoor ? 'kantoor' : 'monteur';
  const skeletOntbreekt = () => panel.dataset.skelet !== skelet || !$('#ovKpis', panel);
  // De meldingen-balk boven Start eerst laten verschijnen (max 300 ms), anders
  // schuift hij ná de eerste tekening het hele scherm 58 px omlaag.
  if (skeletOntbreekt()) await Promise.race([window._pushHintKlaar, new Promise((r) => setTimeout(r, 300))]);
  if (skeletOntbreekt()) { // opnieuw kijken: een gelijktijdige aanroep kan het skelet al gezet hebben
    panel.innerHTML = `
    ${nieuwBalkHTML()}
    <div class="ov-raster"><div class="ov-links">
    <div id="eerstDoenBlok" class="ov-dyn"></div>
    ${kantoor ? `<div id="formulierAlarmBlok"></div>
    <div class="info-card" id="dayov">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h3 style="margin:0">${icon('sparkles', 16)} Jouw dag in één oogopslag</h3>
        <span class="muted small" id="dayov-meta" style="margin-left:auto"></span>
        <button class="btn btn-sm" id="dayov-refresh" title="Nieuwe AI-scan: WhatsApp tot 7 dagen + e-mail tot 14 dagen terug">${icon('refresh', 13)} Ververs</button>
      </div>
      <div id="dayov-body" class="muted small dayov-laden" style="margin-top:10px">Dagoverzicht laden…</div>
    </div>
    <div class="info-card" id="ovWeekrapport">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h3 style="margin:0">${icon('activity', 15)} Weekrapport</h3>
        <select id="wr-offset" style="max-width:170px;margin-left:auto"><option value="0">Deze week</option><option value="1">Vorige week</option><option value="2">2 weken terug</option></select>
      </div>
      <div id="wr-body" class="muted small wr-laden" style="margin-top:10px">Laden…</div>
    </div>` : ''}
    </div><div class="ov-rechts">
    ${kantoor ? '<div id="takenVandaagBlok"></div><div id="onbeantwoordBlok"></div>' : ''}
    <div class="ov-cols ov-dyn" id="ovLijsten"></div>
    </div></div>
    <div class="kpi-grid ov-dyn" id="ovKpis"></div>
    <div class="ov-cols ov-dyn" id="ovVerdeling"></div>`;
    panel.dataset.skelet = skelet;
    for (const key of Object.keys(_ovDelen)) delete _ovDelen[key];
    window._lastTakenBlokHtml = ''; window._lastWachtHtml = ''; window._lastDayovHtml = ''; window._lastWeekHtml = '';
    _ovDagAt = 0; _ovWeekAt = 0;
    // Eén gedelegeerde klik voor alle tegels/lijsten — overleeft het vervangen van een blok.
    panel.onclick = async (e) => {
      if (startAfKlik(e.target)) return;      // vinkje, "N afgevinkt" of "Terugzetten"
      const ed = e.target.closest('[data-eerst]');
      if (ed && panel.contains(ed)) { eerstDoenGa((state._eerstDoen || []).find((p) => p.sleutel === ed.dataset.eerst)); return; }
      const go = e.target.closest('[data-go]');
      if (go && panel.contains(go)) {
        const col = go.dataset.col;
        if (col) { state.boardTab = col; state._focusCol = col; } // open meteen de juiste kolom
        goView(go.dataset.go);
        return;
      }
      const op = e.target.closest('[data-open]');
      if (op && panel.contains(op)) {
        if (!state.orders.length) state.orders = await api('/api/orders');
        markSeen(op.dataset.open); openOrderModal(op.dataset.open);
      }
    };
    initGlobalSearch();
    bindStartVeeg(panel);
    const rf = $('#dayov-refresh');
    if (rf) rf.onclick = async () => { rf.disabled = true; rf.textContent = 'Scannen…'; await laadDagoverzicht(true); rf.disabled = false; rf.innerHTML = `${icon('refresh', 13)} Ververs`; };
    const wo = $('#wr-offset');
    if (wo) wo.onchange = () => laadWeekrapport(false);
  }
  const card = (num, label, view, cls = '', col = '') => `<button class="kpi-card ${cls}" data-go="${view}"${col ? ` data-col="${esc(col)}"` : ''}><span class="kpi-num">${num}</span><span class="kpi-label">${esc(label)}</span></button>`;
  const wa = d.whatsapp || {};
  // Elke regel in de lijstjes heeft een vinkje (`sleutel` = waar het bij hoort, zie start-af.js).
  const list = (arr, empty, sleutel = '') => arr.length
    ? `<ul class="ov-list">${arr.slice(0, 6).map((o) => `<li data-open="${o.id}" class="ov-af-rij"${sleutel ? ' data-veeg' : ''}><span class="ov-af-tekst">${esc(o.title)}${o.at ? ` <span class="muted">· ${fmtDate(o.at)}</span>` : ''}${o.customer ? ` <span class="muted">· ${esc(o.customer)}</span>` : ''}</span>${sleutel ? afKnop(`data-af="${sleutel}" data-af-id="${esc(o.afId || o.id)}"`, 'Afvinken — verdwijnt van Start') : ''}</li>`).join('')}${arr.length > 6 ? `<li class="muted small">+ ${arr.length - 6} meer…</li>` : ''}</ul>`
    : `<div class="muted small">${empty}</div>`;
  state._eerstDoen = Array.isArray(d.eerstDoen) ? d.eerstDoen : [];
  state._eerstDoenAf = Array.isArray(d.eerstDoenAf) ? d.eerstDoenAf : [];
  // Regels uit het dagoverzicht die (door wie dan ook op kantoor) zijn afgevinkt.
  const dagAfNu = Array.isArray(d.dagAf) ? d.dagAf : [];
  const dagAfAnders = !state._dagAf || state._dagAf.size !== dagAfNu.length || dagAfNu.some((x) => !state._dagAf.has(x));
  state._dagAf = new Set(dagAfNu);
  if (dagAfAnders && window._dayovData) { window._lastDayovHtml = ''; tekenDagoverzicht(window._dayovData); }
  zetOvDeel('eerstDoenBlok', eerstDoenHTML(state._eerstDoen, state._eerstDoenAf));
  zetOvDeel('ovKpis', `
      ${card(k.teControleren, 'Te controleren', 'inbox', k.teControleren ? 'kpi-attn' : '')}
      ${card(k.klantReacties, 'Klant reageerde', 'board', k.klantReacties ? 'kpi-attn' : '')}
      ${card(k.afsprakenVandaag, 'Afspraken vandaag', 'agenda')}
      ${card(k.nieuwVandaag, 'Nieuw vandaag', 'board', '', 'nieuw')}
      ${card(k.openOffertes, 'Open offertes', 'board', '', 'offerte_verzonden')}
      ${card(k.afgerondDezeWeek, 'Afgerond deze week', 'board', '', 'afgerond')}
      ${card(k.actief, 'Actieve opdrachten', 'board')}`);
  zetOvDeel('ovLijsten', `
      <div class="info-card"><h3>Afspraken vandaag</h3>${list(d.apptToday, 'Geen afspraken vandaag.', 'afspraakVandaag')}</div>
      <div class="info-card"><h3>Klant heeft gereageerd</h3>${list(d.repliedList, 'Niemand op dit moment.', 'reactie')}</div>
      <div class="info-card"><h3>Offerte blijft liggen (3+ dagen)</h3>${list(d.staleQuotes, 'Niets blijft liggen.', 'offertes')}</div>`);
  zetOvDeel('ovVerdeling', `
      <div class="info-card"><h3>Verdeling over kolommen</h3><div class="ov-bars">${d.byStatus.map((s) => `<div class="ov-bar" data-go="board" data-col="${esc(s.key)}"><span class="column-dot" style="background:${esc(statusColor(s.key))}"></span><span class="ov-bar-label">${esc(s.label)}</span><span class="ov-bar-count">${s.count}</span></div>`).join('')}</div></div>
      <div class="info-card"><h3>WhatsApp & recente activiteit</h3>
        <div class="ov-wa ${wa.online ? 'on' : 'off'}">${wa.online ? 'WhatsApp-bridge: actief' : (wa.configured ? 'WhatsApp-bridge: GESTOPT' : 'WhatsApp: niet gekoppeld')}</div>
        <ul class="ov-activity">${(d.activity || []).map((a) => `<li><span class="muted small">${fmtDate(a.at)}</span> ${esc(a.actor)} — ${esc(a.action)}${a.detail ? `: ${esc(a.detail)}` : ''}</li>`).join('') || '<li class="muted small">Nog geen activiteit.</li>'}</ul>
      </div>`);
  if (kantoor) {
    // Meegeleverde lijsten → synchroon getekend, in dezelfde beeldopbouw als de KPI's.
    if (formulieren) vulFormulierAlarm(formulieren);
    if (taken) vulTakenVandaag(taken);
    if (wacht) vulOnbeantwoord(wacht);
    // Dagoverzicht (server-cache, 1x/dag) en weekrapport NIET bij elke wijziging
    // opnieuw ophalen; hooguit stil (zonder "laden…") na 10 resp. 2 minuten.
    if (!_ovDagAt || Date.now() - _ovDagAt > 10 * 60000) laadDagoverzicht(false);
    if (!_ovWeekAt || Date.now() - _ovWeekAt > 2 * 60000) laadWeekrapport(!!_ovWeekAt);
  }
}
// ---------- AI-dagoverzicht (1x per dag gegenereerd, Ververs forceert) ----------
function tekenDagoverzicht(d) {
  const body = $('#dayov-body'); if (!body) return;
  if (window._startVeeg) { window._ovNaVeeg = true; return; }
  window._dayovData = d;   // bewaard: na afvinken/terugzetten opnieuw tekenen zonder nieuwe AI-scan
  const meta = $('#dayov-meta');
  if (meta && d.at) meta.textContent = `${d.engine ? `${modelNaam(d.engine)}${d.terugvalVan ? ` (i.p.v. ${modelNaam(d.terugvalVan)})` : ''} · ` : ''}gemaakt ${fmtDate(d.at)}`;
  const viewOf = { inbox: 'inbox', opdrachten: 'board', facturen: 'invoices', agenda: 'agenda', klanten: 'customers' };
  const prioDot = { hoog: '#ef4444', middel: '#f59e0b', laag: '#10b981' };
  // AFVINKEN (25 nov 2026): elke regel heeft een vinkje / is weg te vegen. Afgevinkt = verborgen
  // (voor het hele kantoor), terug te zetten met de regel onderaan. Dezelfde tekst = dezelfde sleutel.
  const af = state._dagAf || new Set();
  let verborgen = 0;
  const regel = (soort, sleutelTekst, binnen, extra = '') => {
    const k = dagSleutel(soort, sleutelTekst);
    if (af.has(k)) { verborgen++; return `<span hidden data-dag-af-id="${esc(k)}"></span>`; }
    return `<div class="dag-rij${extra ? ' ' + extra : ''}" data-veeg data-dag-af-id="${esc(k)}"><div class="dag-rij-tekst">${binnen}</div>${afKnop(`data-dag-af="${esc(k)}"`, 'Afvinken — gedaan of niet nodig')}</div>`;
  };
  let html;
  if (d.data) {
    const a = d.data;
    const acties = (a.acties || []).map((x) => regel('a', `${x.titel}|${x.waarom || ''}`, `
        <div class="dayov-act" data-go2="${esc(viewOf[x.waar] || 'board')}" style="display:flex;gap:9px;align-items:flex-start;padding:7px 8px;margin:2px -8px;border-radius:8px;cursor:pointer">
          <span style="width:9px;height:9px;border-radius:50%;background:${prioDot[x.prio] || prioDot.middel};margin-top:5px;flex:none"></span>
          <span style="color:var(--ink)"><strong>${esc(x.titel)}</strong>${x.waarom ? ` <span class="muted">— ${esc(x.waarom)}</span>` : ''}</span>
        </div>`));
    const actiesOver = (a.acties || []).length - acties.filter((x) => x.startsWith('<span hidden')).length;
    html = `
      ${a.kop ? `<div style="font-size:15.5px;color:var(--ink);font-weight:600;line-height:1.45;margin-bottom:10px">${esc(a.kop)}</div>` : ''}
      ${(a.acties || []).length ? `<div>${acties.join('')}${actiesOver ? '' : '<div class="muted small">Alle acties afgevinkt.</div>'}</div>` : '<div class="muted small">Geen acties — alles loopt.</div>'}
      ${(a.beantwoorden || []).length ? `
      <div style="margin-top:10px"><div class="small" style="font-weight:600;color:var(--accent);margin-bottom:4px">${icon('reply', 12)} Beantwoorden vandaag</div>
        ${a.beantwoorden.map((b) => regel('b', `${b.wie || ''}|${b.waarover || ''}`, `<div class="muted small" style="padding:2px 0">${b.kanaal === 'whatsapp' ? icon('whatsapp', 11) : icon('mail', 11)} <strong style="color:var(--ink)">${esc(b.wie || 'Onbekend')}</strong>${b.waarover ? ` — ${esc(b.waarover)}` : ''}${b.urgent ? ' <span style="color:#ef4444;font-weight:700">· urgent</span>' : ''}</div>`)).join('')}
      </div>` : ''}
      ${(a.kansen || []).length || (a.risicos || []).length ? `
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:10px">
        ${(a.kansen || []).length ? `<div style="flex:1;min-width:220px"><div class="small" style="font-weight:600;color:#0d7a43;margin-bottom:4px">Kansen</div>${a.kansen.map((k) => regel('k', k, `<div class="muted small" style="padding:2px 0">• ${esc(k)}</div>`)).join('')}</div>` : ''}
        ${(a.risicos || []).length ? `<div style="flex:1;min-width:220px"><div class="small" style="font-weight:600;color:#b45309;margin-bottom:4px">Let op</div>${a.risicos.map((k) => regel('r', k, `<div class="muted small" style="padding:2px 0">• ${esc(k)}</div>`)).join('')}</div>` : ''}
      </div>` : ''}`;
  } else {
    // Zonder AI: de feiten netjes tonen — nooit een leeg of kapot blok.
    const f = d.facts || {};
    const rows = [
      f.appts && f.appts.length ? `${f.appts.length} afspraak/afspraken vandaag` : 'Geen afspraken vandaag',
      f.pendingLeads ? `${f.pendingLeads} aanvraag/aanvragen te controleren in de inbox` : '',
      f.unanswered ? `${f.unanswered} klantreactie(s) onbeantwoord` : '',
      f.overdueCount ? `${f.overdueCount} factuur/facturen verlopen` : '',
    ].filter(Boolean);
    html = `${rows.map((r) => regel('f', r, `<div style="padding:2px 0">• ${esc(r)}</div>`)).join('')}<div class="muted small" style="margin-top:8px">${d.error === 'geen-ai'
      ? 'Zet de AI aan (ANTHROPIC_API_KEY) voor het volledige dagoverzicht met acties, kansen en risico’s.'
      : `AI-scan lukte niet: <strong>${esc(d.error || 'onbekende fout')}</strong> — klik op Ververs om het opnieuw te proberen.`}</div>`;
  }
  if (verborgen) html += `<div class="eerst-af dag-af"><button type="button" class="eerst-af-toon" id="dagAfTerug">${icon('check', 12)} ${verborgen} afgevinkt · terugzetten</button></div>`;
  body.classList.remove('dayov-laden');
  if (html === window._lastDayovHtml && body.childNodes.length) return; // niets veranderd: niet hertekenen
  window._lastDayovHtml = html;
  body.innerHTML = html;
  $$('.dayov-act', body).forEach((el) => {
    el.onmouseenter = () => { el.style.background = 'var(--panel-2, #f6f8fb)'; };
    el.onmouseleave = () => { el.style.background = ''; };
    el.onclick = () => goView(el.dataset.go2);
  });
}
async function laadDagoverzicht(refresh = false) {
  if (!$('#dayov')) return; // monteur-rol heeft dit blok niet (AVG)
  _ovDagAt = Date.now();
  try { tekenDagoverzicht(await api(`/api/day-overview${refresh ? '?refresh=1' : ''}`)); }
  catch (err) {
    // Een stille her-ophaling die mislukt laat het laatst getoonde overzicht staan.
    const b = $('#dayov-body');
    if (b && (refresh || !window._lastDayovHtml)) { b.classList.remove('dayov-laden'); b.textContent = 'Dagoverzicht niet beschikbaar: ' + err.message; window._lastDayovHtml = ''; }
  }
}
async function laadWeekrapport(stil = false) {
  const box = $('#wr-body'); const sel = $('#wr-offset');
  if (!box || !sel) return;
  _ovWeekAt = Date.now();
  if (!stil) { box.textContent = 'Laden…'; window._lastWeekHtml = ''; }
  const euro = (n) => '€ ' + Number(n || 0).toLocaleString('nl-NL', { maximumFractionDigits: 0 });
  const offset = sel.value;
  try {
    const r = await api('/api/report/week?offset=' + offset);
    if (sel.value !== offset) return; // inmiddels een andere week gekozen
    const range = `${new Date(r.weekStart).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })} t/m ${new Date(new Date(r.weekEnd).getTime() - 1).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}`;
    // De tabel staat in een eigen schuifvak (28 sep 2026): op de telefoon viel de
    // kolom "Nu actief" buiten de kaart en kon je niet opzij vegen.
    const html = `
        <div class="muted small" style="margin-bottom:8px">${esc(range)}</div>
        <div class="wr-kpis">
          <div class="wr-kpi"><span class="wr-num">${r.aanvragen}</span><span>aanvragen</span></div>
          <div class="wr-kpi"><span class="wr-num">${r.newOrders}</span><span>nieuwe opdrachten</span></div>
          <div class="wr-kpi"><span class="wr-num">${r.apptCount}</span><span>afspraken</span></div>
          <div class="wr-kpi"><span class="wr-num">${r.doneCount}</span><span>afgerond</span></div>
          ${r.zonderGeld ? '' : `<div class="wr-kpi"><span class="wr-num">${euro(r.omzet)}</span><span>omzet (excl. btw)</span></div>`}
          <div class="wr-kpi" title="Afgeronde opdrachten deze week gedeeld door nieuwe opdrachten deze week. Geen echte conversie (kan boven 100% komen) — die staat op Cijfers."><span class="wr-num">${r.conversie === null ? '—' : r.conversie + '%'}</span><span>afgerond t.o.v. nieuw</span></div>
        </div>
        <div class="wr-tabel"><table style="margin-top:12px"><thead><tr><th>Monteur</th><th>Afgerond</th>${r.zonderGeld ? '' : '<th>Omzet</th>'}<th>Afspraken</th><th>Nu actief</th></tr></thead>
        <tbody>${(r.perMonteur || []).map((m) => `<tr><td data-l="Monteur">${esc(m.name)}</td><td data-l="Afgerond">${m.afgerond}</td>${r.zonderGeld ? '' : `<td data-l="Omzet">${euro(m.omzet)}${m.zonderBedrag ? `<div class="muted small wr-zonder" title="Afgerond zonder factuur én zonder prijsveld">${m.zonderBedrag} zonder bedrag</div>` : ''}</td>`}<td data-l="Afspraken">${m.afspraken}</td><td data-l="Nu actief">${m.actief}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Nog geen monteurs</td></tr>'}</tbody></table></div>
        ${r.zonderGeld ? '' : `<p class="muted small" style="margin-top:8px">Omzet = de <strong>factuur</strong> van de afgeronde opdracht (excl. btw); zonder factuur telt het <strong>prijsveld</strong> zoals het is ingevuld (dat kan incl. btw zijn).${r.zonderBedrag ? ` <strong>${r.zonderBedrag} afgeronde opdracht(en) hebben nog geen factuur en geen prijs</strong> — die tellen als € 0. Maak de factuur of vul de prijs in.` : ''}</p>`}`;
    box.classList.remove('wr-laden');
    if (html === window._lastWeekHtml && box.childNodes.length) return;
    window._lastWeekHtml = html;
    box.innerHTML = html;
  } catch (err) { if (!stil) box.innerHTML = `<span class="error">${esc(err.message)}</span>`; }
}

// ---------- Source <select> (met 'andere bron toevoegen') ----------
function sourceSelect(selected, extraClass = '') {
  const sources = state.meta.sources || [];
  const has = selected && sources.includes(selected);
  const opts = sources.map((s) => `<option value="${esc(s)}" ${selected === s ? 'selected' : ''}>${esc(s)}</option>`).join('');
  const custom = !has && selected ? `<option value="${esc(selected)}" selected>${esc(selected)}</option>` : '';
  return `<select class="${extraClass}" data-source>${opts}${custom}<option value="__new__">Andere bron…</option></select>`;
}
function bindSourceSelect(sel) {
  if (!sel) return;
  sel.addEventListener('change', async () => {
    if (sel.value === '__new__') {
      const naam = await vraagTekst({ titel: 'Nieuwe herkomst-bron', label: 'Naam van de bron', placeholder: 'bv. DRS WhatsApp groep' });
      if (naam && naam.trim()) {
        const opt = document.createElement('option');
        opt.value = naam.trim(); opt.textContent = naam.trim();
        sel.insertBefore(opt, sel.querySelector('option[value="__new__"]'));
        sel.value = naam.trim();
      } else {
        sel.selectedIndex = 0;
      }
    }
  });
}

// ---------- Board ----------
// Eén filterlijst voor bron én monteur (17 aug, verzoek eigenaar): DRS-opdrachten,
// eigen Keyservice-opdrachten (website/mail/telefoon), of per monteur.
function fillMonteurFilter() {
  const sel = $('#boardMonteurFilter');
  // Een monteur ziet toch alleen zijn eigen kaarten: collega's in de lijst waren dode
  // opties die een leeg bord opleverden.
  const toonMonteurs = state.me?.role !== 'monteur' && (state.monteurs || []).length;
  sel.innerHTML = '<option value="">Alle opdrachten</option>' +
    `<optgroup label="Bron"><option value="src:drs">DRS-opdrachten</option><option value="src:eigen">Keyservice-opdrachten</option>${state.meta?.drsRapport ? '<option value="src:drsmelden">DRS: nog te melden</option>' : ''}</optgroup>` +
    (toonMonteurs ? `<optgroup label="Monteur">${state.monteurs.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</optgroup>` : '');
}

async function loadBoard() {
  // Periode-filter actief? Dan óók de ingeklapte (gearchiveerde) kaarten ophalen,
  // zodat een vandaag/deze-week binnengekomen aanvraag ALTIJD zichtbaar is — ook
  // als hij al is verwerkt naar Afgerond/Geannuleerd en de week is ingeklapt.
  const periode = $('#boardPeriodFilter')?.value || '';
  // De drie verzoeken TEGELIJK (28 sep 2026, audit): ze hangen niet van elkaar af,
  // en na elkaar kostte elke verversing op Render twee extra rondreizen.
  const statsP = state.me.role === 'monteur' ? null : api('/api/stats');
  if (statsP) statsP.catch(() => {});   // fout komt hieronder bij de await alsnog boven
  const [orders, archives] = await Promise.all([
    api(periode ? '/api/orders?includeArchived=1' : '/api/orders'),
    api('/api/archives'),
  ]);
  state.orders = orders;
  state.archives = archives;
  renderBoard();
  renderArchives();
  // Teller = de kaarten die écht op het bord staan (28 sep 2026, audit): /api/stats telde
  // ook alle ingeklapte weken mee ("1700 opdrachten" bij 83 op het bord) en is voor de
  // monteur bedrijfsbreed. De monteur krijgt alleen zijn eigen aantal, zonder de
  // leads/klanten-links (dat scherm zit niet in zijn menu).
  const opBord = (state.orders || []).filter((o) => !o.archivedWeek).length;
  const opBordTxt = `<span title="Actieve opdracht-kaarten op het bord (niet ingeklapt)">${opBord} opdracht${opBord === 1 ? '' : 'en'}</span>`;
  if (state.me.role === 'monteur') { $('#boardStats').innerHTML = opBordTxt; return; }
  const stats = await statsP;
  $('#boardStats').innerHTML =
    `${opBordTxt} · ` +
    `<span class="stat-link" data-go="customers" title="Contacten die nog geen klant zijn (eenmalige/aanvraag-contacten). Klik om te bekijken.">${stats.leads} leads</span> · ` +
    `<span class="stat-link" data-go="customers" title="Contacten met wie je zaken hebt gedaan. Klik om te bekijken.">${stats.customers} klanten</span>`;
  $$('#boardStats .stat-link').forEach((el) => el.onclick = () => showView(el.dataset.go));
}

// Ingeklapte week-agenda's onder het bord.
function renderArchives() {
  let wrap = $('#archiveWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'archiveWrap';
    wrap.className = 'archive-wrap';
    $('#view-board').appendChild(wrap);
  }
  const archives = state.archives || [];
  if (!archives.length) { wrap.innerHTML = ''; _lastArchHtml = ''; return; }
  // Zoeken/filteren actief? Dan toont dit blok de treffers uit ALLE ingeklapte weken.
  if (archiefZoekSleutel()) { zoekInArchief(); return; }
  // Ook hier: alleen hertekenen als er echt iets veranderd is — anders klapte elke
  // opengeklapte week-agenda bij iedere achtergrondwijziging weer dicht.
  const archVinger = JSON.stringify(archives.map((a) => [a.key, a.label, a.count]));
  if (archVinger === _lastArchHtml && wrap.children.length) return;
  _lastArchHtml = archVinger;
  wrap.innerHTML = `<h3 class="archive-title">${icon('box', 14)} Ingeklapte agenda's</h3>` +
    archives.map((a) => `
      <details class="archive"> <summary> ${esc(a.label)} <span class="count">${a.count}</span></summary> <div class="archive-body" data-week="${esc(a.key)}">Laden…</div> </details>`).join('');
  $$('.archive').forEach((d) => {
    d.addEventListener('toggle', async () => {
      if (!d.open) return;
      const body = $('.archive-body', d);
      const week = body.dataset.week;
      const orders = await api(`/api/orders?archivedWeek=${encodeURIComponent(week)}`);
      // Overzichtelijk: gegroepeerd per kolom (status), met kopjes en aantallen.
      const statuses = state.meta.statuses || [];
      const groups = statuses
        .map((st) => ({ st, items: orders.filter((o) => o.status === st.key) }))
        .filter((g) => g.items.length);
      body.innerHTML = groups.map((g) => `
        <div class="arch-group">
          <div class="arch-group-head"><span class="column-dot" style="background:${esc(g.st.color)}"></span> ${esc(g.st.label)} <span class="count">${g.items.length}</span></div>
          ${g.items.map((o) => `
            <div class="archive-item" data-id="${o.id}">
              <span class="dot" style="background:${esc(statusColor(o.status))}"></span>
              <strong>${esc(o.title)}</strong>
              <span class="muted small">${esc(o.customer?.name || '')}${o.customer?.phone ? ' · ' + esc(o.customer.phone) : ''}</span>
              <span class="muted small arch-when">${esc(fmtDateShort(o.createdAt))}</span>
            </div>`).join('')}
        </div>`).join('') || '<div class="muted small">Leeg</div>';
      $$('.archive-item', body).forEach((it) => it.onclick = () => openOrderModal(it.dataset.id, orders));
    });
  });
}

// ZOEKEN IN DE INGEKLAPTE AGENDA'S (5 okt 2026, wens eigenaar): de zoekbalk en het
// monteur/bron-filter op het bord keken alleen naar de open kaarten. Nu doorzoekt de
// server ook alle ingeklapte weken (GET /api/archives/zoek); weken met treffers klappen
// open en tonen alleen de gevonden opdrachten. Leeg zoekveld + geen filter = gewoon de
// weken zoals altijd.
let _archZoekGetoond = '';
function archiefZoekSleutel() {
  const q = ($('#boardSearch')?.value || '').trim();
  const mont = $('#boardMonteurFilter')?.value || '';
  if (q.length < 2 && !mont) return '';
  return JSON.stringify([q.toLowerCase(), mont, state.channel || 'all', (state.archives || []).map((a) => a.key + a.count).join(',')]);
}
async function zoekInArchief() {
  const wrap = $('#archiveWrap'); if (!wrap) return;
  const sleutel = archiefZoekSleutel();
  if (!sleutel) { if (_archZoekGetoond) { _archZoekGetoond = ''; _lastArchHtml = ''; renderArchives(); } return; }
  if (sleutel === _archZoekGetoond && wrap.children.length) return; // al getoond (pulse)
  _archZoekGetoond = sleutel;
  const q = ($('#boardSearch')?.value || '').trim();
  const mont = $('#boardMonteurFilter')?.value || '';
  const kanaal = state.channel === 'email' || state.channel === 'whatsapp' ? state.channel : '';
  let r;
  try { r = await api(`/api/archives/zoek?q=${encodeURIComponent(q)}&mont=${encodeURIComponent(mont)}&kanaal=${kanaal}`); }
  catch (err) { _archZoekGetoond = ''; wrap.innerHTML = `<h3 class="archive-title">${icon('box', 14)} Ingeklapte agenda's</h3><div class="muted small">Zoeken in de ingeklapte agenda's lukte niet: ${esc(err.message)}</div>`; return; }
  if (archiefZoekSleutel() !== sleutel) return; // inmiddels verder getypt
  _lastArchHtml = ''; // na het wissen van de zoekopdracht de gewone weken weer tekenen
  const wat = q.length >= 2 ? `"${esc(q)}"` : 'dit filter';
  const statuses = state.meta.statuses || [];
  const kop = `<h3 class="archive-title">${icon('box', 14)} Ingeklapte agenda's — ${r.totaal ? `<strong>${r.totaal}</strong> opdracht${r.totaal === 1 ? '' : 'en'} gevonden voor ${wat}` : `niets gevonden voor ${wat}`}${r.afgekapt ? ' (eerste 300 getoond — zoek specifieker)' : ''}</h3>`;
  wrap.innerHTML = kop + (r.weken || []).map((w) => {
    const groepen = statuses.map((st) => ({ st, items: w.items.filter((o) => o.status === st.key) })).filter((g) => g.items.length);
    const overig = w.items.filter((o) => !statuses.some((st) => st.key === o.status));
    if (overig.length) groepen.push({ st: { key: '', label: 'Overig', color: 'var(--line)' }, items: overig });
    return `<details class="archive archive-treffer" open><summary>${esc(w.label)} <span class="count">${w.gevonden} van ${w.count}</span></summary><div class="archive-body">
      ${groepen.map((g) => `<div class="arch-group"><div class="arch-group-head"><span class="column-dot" style="background:${esc(g.st.color)}"></span> ${esc(g.st.label)} <span class="count">${g.items.length}</span></div>
        ${g.items.map((o) => `<div class="archive-item" data-id="${esc(o.id)}"><span class="dot" style="background:${esc(statusColor(o.status))}"></span><strong>${esc(o.title)}</strong><span class="muted small">${esc(o.klant || '')}${o.telefoon ? ' · ' + esc(o.telefoon) : ''}</span><span class="muted small arch-when">${esc(fmtDateShort(o.createdAt))}</span></div>`).join('')}</div>`).join('')}
    </div></details>`;
  }).join('');
  $$('.archive-treffer .archive-item', wrap).forEach((it) => it.onclick = () => openOrderVers(it.dataset.id));
}

// Periode-grenzen (lokale tijd) voor het "binnengekomen in…"-filter op het bord.
function boardPeriodRange(keuze) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const dag = 86400000;
  const maandagVan = (ref) => { const m = new Date(ref); const wd = (m.getDay() + 6) % 7; m.setTime(m.getTime() - wd * dag); return m.getTime(); };
  if (keuze === 'vandaag') return [d0.getTime(), d0.getTime() + dag];
  if (keuze === 'gisteren') return [d0.getTime() - dag, d0.getTime()];
  if (keuze === 'week') return [maandagVan(d0), d0.getTime() + dag];
  if (keuze === 'vorigeweek') { const ma = maandagVan(d0); return [ma - 7 * dag, ma]; }
  if (keuze === 'maand') { const m = new Date(d0); m.setDate(1); return [m.getTime(), d0.getTime() + dag]; }
  return null;
}

// SNELFILTERS boven het bord (ontwerp nov 2026). "DRS" en "Eigen" zetten gewoon de bestaande
// keuzelijst; de drie andere zijn een extra doorsnede bovenop wat er al gekozen is.
const BOARD_STIL_DAGEN = 5;   // zelfde grens als de ochtendbriefing ("5+ dagen stil")
const boardIsOpen = (o) => !['afgerond', 'geannuleerd'].includes(o.status);
function boardSnelPast(o, soort) {
  if (soort === 'reactie') return (o.unreadReplies || 0) > 0 || !!o.customerReplied;
  if (soort === 'spoed') return !!o.urgent && boardIsOpen(o);
  if (soort === 'stil') return boardIsOpen(o) && Date.now() - new Date(o.updatedAt || o.createdAt || 0).getTime() > BOARD_STIL_DAGEN * 86400000;
  return true;
}
function tekenBoardSnel() {
  const el = $('#boardSnel'); if (!el) return;
  const mont = $('#boardMonteurFilter')?.value || '';
  const basis = state.orders.filter((o) => (state.channel === 'email' ? orderChannel(o) === 'email' : state.channel === 'whatsapp' ? orderChannel(o) === 'whatsapp' : true));
  const tel = (soort) => basis.filter((o) => boardSnelPast(o, soort)).length;
  const kantoor = state.me?.role !== 'monteur';
  const knop = (id, label, aan, n, titel) => `<button type="button" class="snel${aan ? ' on' : ''}" data-snel="${id}" aria-pressed="${aan ? 'true' : 'false'}"${titel ? ` title="${esc(titel)}"` : ''}>${esc(label)}${n ? ` <span class="snel-n">${n}</span>` : ''}</button>`;
  const html = [
    knop('', 'Alles', !state.boardSnel && !mont),
    knop('reactie', 'Klant reageerde', state.boardSnel === 'reactie', tel('reactie'), 'Opdrachten waar de klant het laatst iets heeft gestuurd'),
    knop('spoed', 'Spoed', state.boardSnel === 'spoed', tel('spoed')),
    kantoor ? knop('src:drs', 'DRS', mont === 'src:drs') : '',
    kantoor ? knop('src:eigen', 'Eigen', mont === 'src:eigen', 0, 'Keyservice-opdrachten: website, e-mail, telefoon') : '',
    knop('stil', 'Ligt stil', state.boardSnel === 'stil', tel('stil'), `Lopende opdrachten waar ${BOARD_STIL_DAGEN} dagen of langer niets mee is gedaan`),
  ].join('');
  if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
  if (!el.dataset.gebonden) {
    el.dataset.gebonden = '1';
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-snel]'); if (!b) return;
      const v = b.dataset.snel; const sel = $('#boardMonteurFilter');
      if (v === '') { state.boardSnel = ''; if (sel) sel.value = ''; }
      else if (v.startsWith('src:')) { if (sel) sel.value = sel.value === v ? '' : v; }
      else state.boardSnel = state.boardSnel === v ? '' : v;
      renderBoard(); zoekInArchief();
    });
  }
}
function filteredOrders() {
  const q = ($('#boardSearch').value || '').toLowerCase();
  const mont = $('#boardMonteurFilter').value;
  const bereik = boardPeriodRange($('#boardPeriodFilter')?.value || '');
  return state.orders.filter((o) => {
    if (state.channel === 'email' && orderChannel(o) !== 'email') return false;
    if (state.channel === 'whatsapp' && orderChannel(o) !== 'whatsapp') return false;
    // Bron-keuzes (src:…) of een specifieke monteur uit dezelfde lijst.
    if (mont === 'src:drs' && !o.isDrs) return false;
    if (mont === 'src:eigen' && o.isDrs) return false;
    if (mont === 'src:drsmelden') { const di = drsMeldInfo(o); if (!di || di.gemeld) return false; }
    if (mont && !mont.startsWith('src:') && o.monteurId !== mont) return false;
    if (bereik) {
      const t = new Date(o.createdAt || 0).getTime();
      if (!(t >= bereik[0] && t < bereik[1])) return false;
    }
    if (state.boardSnel && !boardSnelPast(o, state.boardSnel)) return false;
    if (q) {
      const threadTxt = (o.thread || []).map((t) => t.body || '').join(' ');
      const hay = `${o.title} ${o.description || ''} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.customer?.email || ''} ${o.customer?.address || ''} ${o.notes || ''} ${o.source || ''} ${threadTxt}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

// ---------- MIJN DAG (24 nov 2026, herontwerp): de monteur ziet bovenaan zijn bord meteen
// zijn afspraken van vandaag, op tijd, met Bellen / Navigeer / Openen. Alleen zijn eigen
// opdrachten (de server geeft hem niets anders). Kantoor heeft hiervoor Start en de Agenda.
let _lastMijnDagHtml = null;
function renderMijnDag() {
  const el = $('#mijnDag'); if (!el) return;
  if (!state.me || state.me.role !== 'monteur') { if (!el.hidden) { el.hidden = true; el.innerHTML = ''; } return; }
  const vandaag = lokaleDag();
  const morgen = new Date(Date.now() + 86400000).toLocaleDateString('sv-SE');
  const open = (state.orders || []).filter((o) => o.appointmentAt && !['afgerond', 'geannuleerd'].includes(o.status));
  const vd = open.filter((o) => String(o.appointmentAt).slice(0, 10) === vandaag).sort((a, b) => String(a.appointmentAt).localeCompare(String(b.appointmentAt)));
  const nMorgen = open.filter((o) => String(o.appointmentAt).slice(0, 10) === morgen).length;
  const tijd = (o) => String(o.appointmentAt).slice(11, 16);
  const rij = (o) => {
    const tel = o.intake?.phone || o.customer?.phone || '';
    const adres = o.intake?.address || o.customer?.address || '';
    return `<li class="md-rij">
      <button type="button" class="md-open" data-md-open="${esc(o.id)}">
        <span class="md-tijd">${esc(tijd(o))}</span>
        <span class="md-midden"><strong>${esc(o.title || 'Opdracht')}</strong><span class="muted small">${esc(o.customer?.name || '')}${adres ? ` · ${esc(adres)}` : ''}</span></span>
      </button>
      <span class="md-knoppen">
        ${tel ? `<a class="btn btn-sm" href="tel:${esc(String(tel).replace(/\s+/g, ''))}" aria-label="Bel de klant">${icon('phone', 14)} Bel</a>` : ''}
        ${adres ? `<a class="btn btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adres)}" aria-label="Navigeer naar het adres">${icon('pin', 14)} Route</a>` : ''}
      </span></li>`;
  };
  const html = `${nieuwBalkHTML()}<div class="info-card mijn-dag">
    <div class="eerst-kop"><h3>Mijn dag</h3><span class="muted small">${vd.length ? `${vd.length} ${vd.length === 1 ? 'afspraak' : 'afspraken'} vandaag` : 'geen afspraken vandaag'}${nMorgen ? ` · morgen ${nMorgen}` : ''}</span></div>
    ${vd.length ? `<ul class="md-lijst">${vd.map(rij).join('')}</ul>` : ''}</div>`;
  if (html === _lastMijnDagHtml && !el.hidden) return;
  _lastMijnDagHtml = html;
  el.innerHTML = html; el.hidden = false;
  el.onclick = (e) => { const b = e.target.closest('[data-md-open]'); if (b) { markSeen(b.dataset.mdOpen); openOrderModal(b.dataset.mdOpen); } };
}
function renderBoard() {
  const board = $('#board');
  // NIET tekenen tijdens slepen/vegen (13 sep): het gesleepte element zou uit de
  // pagina verdwijnen. Onthouden en na het loslaten alsnog verversen.
  if (window._dragging) { window._boardRenderNaSleep = true; return; }
  tekenBoardSnel();
  // Titel meebewegen met het gekozen hoofdmenu.
  const titles = { all: 'Opdrachten', email: 'E-mail — opdrachten', whatsapp: 'WhatsApp — opdrachten' };
  const h = $('#view-board h2'); if (h) h.textContent = titles[state.channel] || 'Opdrachten';
  renderMijnDag();
  const orders = filteredOrders();
  const statuses = state.meta.statuses || [];
  // Per kolom de kaarten + hun HTML één keer uitrekenen: nodig voor zowel de volledige
  // opbouw als het bijwerken per kaart (28 sep 2026, zie hieronder).
  const kolommen = statuses.map((st) => ({ st, items: orders.filter((o) => o.status === st.key).map((o) => ({ o, id: o.id, html: cardHTML(o) })) }));
  const perKolom = new Map(kolommen.map((k) => [k.st.key, k]));
  const colHTML = (st) => {
    const items = perKolom.get(st.key).items;
    return `
      <div class="column ${st.secondary ? 'column-secondary' : ''}" data-status="${esc(st.key)}"> <div class="column-head"> <span class="column-dot" style="background:${esc(st.color)}"></span> ${esc(st.label)}
          <span class="count">${items.length}</span> </div> <div class="column-cards" data-status="${esc(st.key)}"> ${items.map((it) => it.html).join('') || '<div class="empty">Leeg</div>'}
        </div> </div>`;
  };
  const primary = statuses.filter((s) => !s.secondary);
  const secondary = statuses.filter((s) => s.secondary);
  // Periode-filter actief? Toon een duidelijke balk met wat je nu ziet.
  const perKeuze = $('#boardPeriodFilter')?.value || '';
  const perLabels = { vandaag: 'vandaag', gisteren: 'gisteren', week: 'deze week', vorigeweek: 'vorige week', maand: 'deze maand' };
  const perBar = perKeuze ? `<div class="board-period-bar">${icon('clock', 13)} Je ziet alleen aanvragen die <strong>${perLabels[perKeuze] || perKeuze}</strong> zijn binnengekomen — over alle kolommen, ook al verwerkt (${orders.length}). <button type="button" class="chip" id="bp-clear">Filter uit</button></div>` : '';
  // Lege staat voor de monteur (punt 6): "geen werk" of "niet gekoppeld" moet je kunnen zien.
  let leegNote = '';
  if (state.me.role === 'monteur' && !orders.length) {
    leegNote = state.me.monteurId
      ? '<div class="board-leeg"><strong>Nog geen opdrachten aan jou toegewezen.</strong> Zodra kantoor een opdracht naar jou stuurt, verschijnt hij hier én als appje in je groep.</div>'
      : '<div class="board-leeg"><strong>Je account is nog niet gekoppeld aan een monteur.</strong> Daardoor zie je geen opdrachten. Vraag kantoor om je account bij Gebruikers aan jouw monteur-record te koppelen.</div>';
  }
  const nieuweHtml = perBar + leegNote +
    `<div class="board-row board-primary">${primary.map(colHTML).join('')}</div>` +
    (secondary.length ? `<div class="board-row board-secondary"><div class="board-sec-label">Afgehandeld</div><div class="board-sec-cols">${secondary.map(colHTML).join('')}</div></div>` : '');
  // Het "geraamte" van het bord: balken bovenaan + welke kolommen er zijn. Alleen als
  // dát verandert, wordt het bord nog in één keer opnieuw opgebouwd.
  const geraamte = perBar + leegNote + '|' + statuses.map((s) => [s.key, s.label, s.color, s.secondary ? 1 : 0].join('~')).join('|');
  // NIET OPNIEUW TEKENEN als er letterlijk niets veranderd is. Het bord werd tot nu toe
  // elke keer volledig herbouwd zodra de server ook maar íets opsloeg (ook een
  // achtergrondtaak). Dat gaf het "knipperen", liet de pagina verspringen onder de
  // onderbalk, en wiste je selectie. Zelfde HTML = scherm met rust laten.
  if (nieuweHtml === _lastBoardHtml && board.children.length) {
    // Zelfde HTML, maar een KPI-klik kan de gekozen kolom/tab hebben gewijzigd (audit 16 sep).
    setupBoardTabs();
    if (state._focusCol) {
      const colEl = $(`#board .column[data-status="${state._focusCol}"]`);
      if (colEl) { colEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); flash(colEl); }
      state._focusCol = null;
    }
    return;
  }
  _lastBoardHtml = nieuweHtml;
  bindBoardEvents();   // gedelegeerde luisteraars op #board (één keer)
  // Scrollposities onthouden (pagina + horizontaal gescrolde kolommenrij), zodat het
  // beeld niet wegspringt terwijl je aan het kijken of tikken bent.
  const paginaY = window.scrollY;
  // Mobiel (kolom-tabs): de bovenste zichtbare kaart onthouden, zodat een nieuwe kaart
  // bovenaan de kolom de lijst niet onder je vinger wegschuift (iOS kent geen
  // scroll-anchoring). Op de bovenkant van de pagina bewust niet: daar mag een nieuwe
  // kaart gewoon bovenaan verschijnen.
  const tabbed = board.classList.contains('tabbed');
  let anker = null;
  if (tabbed && paginaY > 0) {
    for (const c of board.querySelectorAll('.column.tab-active .card')) {
      const r = c.getBoundingClientRect();
      if (r.height && r.bottom > 60) { anker = { id: c.dataset.id, top: r.top }; break; }
    }
  }
  // PER KAART BIJWERKEN i.p.v. het hele bord vervangen (28 sep 2026, audit pc/mobiel/
  // schermcode). Eén gewijzigde kaart (bv. een collega opent een opdracht → stipkleur)
  // liet alle 100+ kaarten opnieuw parsen en indelen: 60-130 ms haperen op de pc,
  // 120-450 ms op een telefoon, alle rode tellers "popten" opnieuw en de kaart onder de
  // muis verloor zijn hover. Nu blijven ongewijzigde kaarten exact dezelfde elementen;
  // alleen nieuwe/gewijzigde kaarten worden vervangen en verplaatste kaarten verhuisd.
  // Kolommen/rijen blijven staan, dus hun scrollpositie en de actieve tab ook.
  if (geraamte === _lastBoardGeraamte && board.querySelector('.column-cards')) {
    const bestaand = new Map();
    board.querySelectorAll('.column-cards > .card[data-id]').forEach((el) => bestaand.set(el.dataset.id, el));
    for (const { st, items } of kolommen) {
      const lijst = board.querySelector(`.column-cards[data-status="${CSS.escape(st.key)}"]`);
      const tel = board.querySelector(`.column[data-status="${CSS.escape(st.key)}"] .column-head .count`);
      if (!lijst) continue;
      if (tel && tel.textContent !== String(items.length)) tel.textContent = String(items.length);
      let gewenst;
      if (!items.length) {
        gewenst = [lijst.querySelector(':scope > .empty') || maakBordElement('<div class="empty">Leeg</div>')];
      } else {
        gewenst = items.map(({ id, html }) => {
          const oud = bestaand.get(id);
          if (oud && oud._html === html) return oud;
          const el = maakBordElement(html); el._html = html;
          return el;
        });
      }
      gewenst.forEach((el, i) => { const huidig = lijst.children[i]; if (huidig !== el) lijst.insertBefore(el, huidig || null); });
      while (lijst.children.length > gewenst.length) lijst.lastElementChild.remove();
    }
  } else {
    // Eerste keer, of de kolommen zelf zijn veranderd: in één keer opbouwen.
    const rijX = [...board.querySelectorAll('.board-row')].map((r) => r.scrollLeft);
    const kolomY = [...board.querySelectorAll('.column-cards')].map((c) => c.scrollTop);
    board.innerHTML = nieuweHtml;
    _lastBoardGeraamte = geraamte;
    const htmlPerId = new Map();
    for (const k of kolommen) for (const it of k.items) htmlPerId.set(it.id, it.html);
    board.querySelectorAll('.column-cards > .card[data-id]').forEach((el) => { el._html = htmlPerId.get(el.dataset.id); });
    // De actieve tab METEEN weer zichtbaar maken (28 sep 2026, audit): in tab-modus zijn
    // alle kolommen verborgen behalve .tab-active. Zonder dit was de pagina na de
    // vervanging even ~300 px hoog, klemde de browser de scrollpositie naar 0 en sprong
    // het bord op de telefoon naar boven na vegen, Opslaan of een nieuwe aanvraag.
    if (tabbed) $$('#board .column').forEach((col) => col.classList.toggle('tab-active', col.dataset.status === state.boardTab));
    const rijen = [...board.querySelectorAll('.board-row')];
    rijX.forEach((x, i) => { if (rijen[i] && x) rijen[i].scrollLeft = x; });
    const kolomEls = [...board.querySelectorAll('.column-cards')];
    kolomY.forEach((y, i) => { if (kolomEls[i] && y) kolomEls[i].scrollTop = y; });
  }
  if (window.scrollY !== paginaY) window.scrollTo(0, paginaY);
  if (anker) {
    const terug = board.querySelector(`.column.tab-active .card[data-id="${CSS.escape(anker.id)}"]`);
    const r = terug && terug.getBoundingClientRect();
    if (r && r.height && Math.abs(r.top - anker.top) > 1) window.scrollTo(0, window.scrollY + (r.top - anker.top));
  }
  // Rode teller alleen laten "poppen" als hij écht omhoog ging (28 sep 2026): de
  // animatie stond op élke teller en liep bij iedere verversing opnieuw.
  const vorige = _bordTellers;
  _bordTellers = new Map();
  for (const o of orders) {
    const n = o.unreadReplies || 0;
    _bordTellers.set(o.id, n);
    if (vorige && n > (vorige.get(o.id) || 0)) board.querySelector(`.card[data-id="${CSS.escape(o.id)}"] .title-count`)?.classList.add('pop');
  }

  // Kaarten die niet meer op het bord staan (verwerkt/verwijderd) uit de selectie halen.
  const zichtbaar = new Set($$('#board .card-check').map((c) => c.dataset.id));
  for (const sid of [...boardSel]) if (!zichtbaar.has(sid)) boardSel.delete(sid);
  updateBoardBulk();

  // Prullenbak-dropzone (alleen voor wie mag verwijderen) — het slepen zelf zit in
  // bindBoardEvents(); hier alleen tonen/verbergen.
  const tz = $('#trashZone');
  if (tz) tz.hidden = state.me.role === 'monteur';

  setupBoardTabs();
  // Kwam je via een KPI/kolom-klik? Spring meteen naar die kolom (mobiel = tab, pc = scroll).
  if (state._focusCol) {
    const colEl = $(`#board .column[data-status="${state._focusCol}"]`);
    if (colEl) { colEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); flash(colEl); }
    state._focusCol = null;
  }
}
// Eén element uit een HTML-stukje (voor het bijwerken per kaart).
function maakBordElement(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
let _lastBoardGeraamte = '';
let _bordTellers = null;   // id -> aantal ongelezen bij de vorige tekening (pop alleen bij stijging)

// Mobiel: kolom-tabs bovenaan het bord (kies één kolom i.p.v. horizontaal scrollen).
function setupBoardTabs() {
  const board = $('#board');
  let tabs = $('#boardTabs');
  const isMobile = window.matchMedia('(max-width: 820px)').matches;
  if (!isMobile) { if (tabs) tabs.remove(); board.classList.remove('tabbed'); return; }
  const statuses = state.meta.statuses || [];
  const counts = {};
  filteredOrders().forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
  if (!tabs) { tabs = document.createElement('div'); tabs.id = 'boardTabs'; tabs.className = 'board-tabs'; board.parentNode.insertBefore(tabs, board); }
  if (!state.boardTab || !statuses.find((s) => s.key === state.boardTab)) state.boardTab = statuses[0]?.key;
  tabs.innerHTML = statuses.map((s) => `<button class="board-tab ${s.key === state.boardTab ? 'active' : ''}" data-tab="${esc(s.key)}"><span class="column-dot" style="background:${esc(s.color)}"></span>${esc(s.label)} <span class="count">${counts[s.key] || 0}</span></button>`).join('');
  board.classList.add('tabbed');
  try {
    if (state.me.role !== 'monteur' && !localStorage.getItem('ks_swipeHint')) {
      localStorage.setItem('ks_swipeHint', '1');
      setTimeout(() => toast('Tip: veeg een opdracht naar rechts = volgende kolom, naar links = vorige kolom. Verwijderen via het prullenbak-icoon op de opdracht.'), 800);
    }
  } catch {}
  const apply = () => $$('#board .column').forEach((col) => col.classList.toggle('tab-active', col.dataset.status === state.boardTab));
  apply();
  $$('.board-tab', tabs).forEach((b) => b.onclick = () => {
    state.boardTab = b.dataset.tab;
    $$('.board-tab', tabs).forEach((x) => x.classList.toggle('active', x === b));
    apply();
    // De tabs plakken nu onder de kopbalk (28 sep 2026). Wissel je van kolom terwijl je
    // diep in een lange kolom zit, dan naar het BEGIN van de nieuwe kolom springen —
    // anders landde je ergens midden/onderaan de nieuwe lijst.
    const tr = tabs.getBoundingClientRect(), br = board.getBoundingClientRect();
    if (br.top < tr.bottom) window.scrollTo(0, Math.max(0, window.scrollY + br.top - tr.bottom - 12));
  });
}

// Bord opnieuw indelen als de schermbreedte verandert (telefoon <-> pc / draaien).
window.addEventListener('resize', () => { if (state.view === 'board' && state.orders) setupBoardTabs(); });

// Verzet een opdracht naar de volgende kolom (voor swipe-rechts op mobiel).
// BEWUST GEEN bevestigingsvraag vooraf (dat vertraagt het werken op de telefoon):
// we onthouden de vorige kolom en bieden achteraf "Ongedaan maken" aan — hetzelfde
// patroon als de prullenbak. Zo is een per ongeluk geveegde kaart nooit een probleem.
function advanceStatus(id, dir = 1) {
  const o = state.orders.find((x) => x.id === id); if (!o) return;
  if (o._bezig) return; // tweede veeg terwijl de eerste nog onderweg is: negeren
  const keys = (state.meta.statuses || []).map((s) => s.key);
  const i = keys.indexOf(o.status);
  const j = i + dir;
  // Aan de rand van het bord is GEEN fout — dus geen rode balk (audit 18 aug).
  if (i < 0 || j < 0 || j >= keys.length) { toast(dir > 0 ? 'Staat al in de laatste kolom' : 'Staat al in de eerste kolom'); loadBoard(); return; }
  const next = keys[j];
  if (state.me.role === 'monteur' && noteRequiredKeys().includes(next) && !(o.notes || '').trim()) {
    toast('Vul eerst een korte notitie in — de opdracht gaat nu open');
    openOrderModal(id);
    setTimeout(() => { const s = $('#f-status'); if (s) s.value = next; ovNaarVeld('#f-notes'); }, 300);
    return;
  }
  const vorige = o.status;   // vóór de wijziging vastleggen — hier zet de undo-knop 'm op terug
  o.status = next;
  o._bezig = true;
  api(`/api/orders/${id}`, 'PATCH', { status: next })
    .then(() => {
      loadBoard();
      toastUndo('Verzet naar ' + statusLabel(next), async () => {
        await api(`/api/orders/${id}`, 'PATCH', { status: vorige });
        toast('Teruggezet naar ' + statusLabel(vorige));
        loadBoard();
      });
    })
    .catch((e) => { toast(e.message, true); loadBoard(); })
    .finally(() => { o._bezig = false; });
}

// Kaart naar een andere kolom (status) — gedeeld door slepen op de pc en vegen op mobiel.
async function verplaatsKaart(id, newStatus, { herladen = false } = {}) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) {
    // Kaart staat niet (meer) in het geheugen: verouderd bord. Niet stil niks doen.
    toast('Deze opdracht is intussen gewijzigd — het bord wordt ververst');
    loadBoard();
    return;
  }
  if (order.status === newStatus) return;
  // Monteur + kolom met verplichte notitie: niet tegen een 400 aanlopen, maar de
  // kaart openen met de cursor in het notitieveld (zelfde regel als in de modal).
  if (state.me.role === 'monteur' && noteRequiredKeys().includes(newStatus) && !(order.notes || '').trim()) {
    toast('Vul eerst een korte notitie in (wat is er gedaan/afgesproken) — de opdracht gaat nu open');
    openOrderModal(id);
    setTimeout(() => { const s = $('#f-status'); if (s) s.value = newStatus; ovNaarVeld('#f-notes'); }, 300);
    return;
  }
  // De kaart METEEN op zijn definitieve plek zetten (28 sep 2026, audit "kaart wordt
  // twee keer getekend en springt"): de server sorteert op updatedAt (nieuwste boven),
  // dus een verzette kaart hoort bovenaan de doelkolom. Voorheen landde hij eerst op
  // zijn oude sorteerplek (vaak onderaan, buiten beeld) en sprong hij na het volledig
  // opnieuw ophalen van het bord naar boven.
  order.status = newStatus;
  order.updatedAt = new Date().toISOString();
  state.orders = [order, ...state.orders.filter((o) => o !== order)];
  renderBoard();
  const moved = $(`#board .card[data-id="${id}"]`); if (moved) moved.classList.add('just-moved');
  try {
    const nieuw = await api(`/api/orders/${id}`, 'PATCH', { status: newStatus });
    // Het antwoord (zelfde vorm als de lijst) vervangt onze schatting; geen tweede
    // volledige ophaalronde. Tellers/archief volgen bij de eerstvolgende pulse.
    if (nieuw && nieuw.id === id) { const i = state.orders.findIndex((o) => o.id === id); if (i >= 0) state.orders[i] = nieuw; }
    toast('Status bijgewerkt');
    // Veranderde er tijdens het slepen iets anders op het bord? Dan nu alles ophalen.
    if (herladen) await loadBoard(); else renderBoard();
  }
  catch (err) { toast(err.message, true); loadBoard(); }
}
async function kaartNaarPrullenbak(id) {
  try { await api(`/api/orders/${id}`, 'DELETE'); loadBoard(); toastUndo('Naar prullenbak verplaatst', () => restoreOrders([id])); }
  catch (err) { toast(err.message, true); }
}

// SLEPEN OP DE PC (13 sep 2026) — eigen implementatie met pointer-events.
// Klacht eigenaar: "elke keer als ik een kaart sleep loopt hij vast". De oude
// versie gebruikte het ingebouwde HTML5-slepen van de browser. Dat is breekbaar:
// wordt het bord tijdens het slepen opnieuw opgebouwd (de 5-seconden-verversing
// zodra een collega, de bridge of een klant iets wijzigt — op een druk bord gebeurt
// dat continu), dan verdwijnt het gesleepte element uit de pagina, breekt de browser
// het slepen af en vuurt 'dragend' nooit: kaart blijft vervaagd hangen en het bord
// ververst niet meer. Nu: (1) wij slepen zelf een kopie mee met de muis,
// (2) renderBoard() tekent NIET tijdens het slepen maar daarna (zie renderBoard),
// (3) loslaten werkt altijd, ook als er niets onder de muis staat (dan gebeurt er
// gewoon niets). Vinger op mobiel blijft vegen (bindCardSwipe).
//
// GEDELEGEERD (28 sep 2026, audit): klik, prullenbak, vinkje, slepen (pc) en vegen
// (mobiel) hangen nu als één set luisteraars op #board i.p.v. 5-7 luisteraars per kaart
// na elke tekening. Daardoor kan renderBoard() kaarten per stuk vervangen zonder dat er
// luisteraars ontbreken of dubbel hangen. Telefoon/pc en de rol worden pas bij de
// gebeurtenis zelf bekeken (draaien/venster smaller maken werkt dus meteen).
function bindBoardEvents() {
  const board = $('#board');
  if (!board || board._gedelegeerd) return;
  board._gedelegeerd = true;
  const isMobiel = () => window.matchMedia('(max-width: 820px)').matches;
  const kaartVan = (e) => { const c = e.target.closest && e.target.closest('.card[data-id]'); return c && board.contains(c) ? c : null; };

  board.addEventListener('click', async (e) => {
    if (e.target.closest('#bp-clear')) { $('#boardPeriodFilter').value = ''; loadBoard(); return; }
    const el = kaartVan(e); if (!el) return;
    // Mini-prullenbak per kaart (met "Ongedaan maken")
    const trash = e.target.closest('.card-trash');
    if (trash) {
      e.stopPropagation();
      const id = trash.dataset.del;
      try { await api(`/api/orders/${id}`, 'DELETE'); loadBoard(); toastUndo('Naar prullenbak', () => restoreOrders([id])); }
      catch (err) { toast(err.message, true); }
      return;
    }
    // Klikken op selectievakje, of net na een swipe/sleep, opent de kaart niet.
    if (e.target.closest('.card-select') || el.dataset.swiped) return;
    markSeen(el.dataset.id); openOrderModal(el.dataset.id);
  });
  // Selectievakjes -> onthouden in het geheugen, zodat een verversing ze niet wist.
  board.addEventListener('change', (e) => {
    const c = e.target.closest('.card-check'); if (!c) return;
    if (c.checked) boardSel.add(c.dataset.id); else boardSel.delete(c.dataset.id);
    // De bewaarde HTML van deze kaart bijwerken (vinkje zit erin), anders zou de
    // volgende tekening de kaart onnodig vervangen.
    const kaart = c.closest('.card'); const o = state.orders.find((x) => x.id === c.dataset.id);
    if (kaart && o) kaart._html = cardHTML(o);
    updateBoardBulk();
  });

  // ---- pc: slepen met de muis ----
  board.addEventListener('pointerdown', (e) => {
    if (isMobiel() || e.button !== 0 || e.pointerType === 'touch') return;
    const card = kaartVan(e); if (!card) return;
    if (e.target.closest('.card-select, .card-trash, a, button, input, select, textarea')) return;
    const id = card.dataset.id;
    const x0 = e.clientX, y0 = e.clientY;
    const r0 = card.getBoundingClientRect();
    let bezig = false, ghost = null, doel = null, laatste = null, frame = 0;
    const kolomOnder = (ev) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      return { kolom: el && el.closest('#board .column'), prullenbak: el && el.closest('#trashZone') };
    };
    const markeer = (ev) => {
      const { kolom, prullenbak } = kolomOnder(ev);
      if (kolom !== doel) { $$('#board .column.drag-over').forEach((c) => c.classList.remove('drag-over')); if (kolom) kolom.classList.add('drag-over'); doel = kolom; }
      const tz = $('#trashZone'); if (tz) tz.classList.toggle('drag-over', !!prullenbak && !tz.hidden);
    };
    // Eén keer per beeldje bijwerken (28 sep 2026, audit "stroperig slepen"): de muis
    // vuurt vaker dan het scherm tekent; elementFromPoint + markeren per gebeurtenis
    // was verspilling. De kopie zelf staat zonder CSS-overgang direct onder de muis.
    const teken = () => {
      frame = 0;
      const ev = laatste; if (!ev || !ghost) return;
      ghost.style.transform = `translate(${ev.clientX - (x0 - r0.left)}px, ${ev.clientY - (y0 - r0.top)}px)`;
      markeer(ev);
      // Aan de rand van het scherm: meescrollen, anders kom je nooit bij Afgerond.
      if (ev.clientY > window.innerHeight - 60) window.scrollBy(0, 14);
      else if (ev.clientY < 70) window.scrollBy(0, -14);
      // Ook de VOLLE doelkolom scrolt mee als je bij haar boven-/onderrand hangt.
      const kolomLijst = doel?.querySelector('.column-cards');
      if (kolomLijst) { const kr = kolomLijst.getBoundingClientRect(); if (ev.clientY > kr.bottom - 40) kolomLijst.scrollTop += 12; else if (ev.clientY < kr.top + 40) kolomLijst.scrollTop -= 12; }
    };
    const move = (ev) => {
      if (!bezig) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;   // gewone klik
        bezig = true;
        window._dragging = true;
        window._dragSinds = Date.now();
        document.body.classList.add('board-dragging');
        card.classList.add('drag-src');
        ghost = card.cloneNode(true);
        ghost.className = 'card board-drag-ghost';
        ghost.style.width = `${r0.width}px`;
        document.body.appendChild(ghost);
      }
      ev.preventDefault();
      laatste = { clientX: ev.clientX, clientY: ev.clientY };
      if (!frame) frame = requestAnimationFrame(teken);
    };
    const stop = async (ev) => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', stop); document.removeEventListener('pointercancel', stop);
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      if (!bezig) return;   // niet gesleept -> de klik opent de kaart zoals altijd
      card.dataset.swiped = '1'; setTimeout(() => { delete card.dataset.swiped; }, 400);
      // Doel bepalen op de plek van het LOSLATEN zelf (niet het laatste getekende beeldje).
      const { kolom, prullenbak } = ev.type === 'pointercancel' ? {} : kolomOnder(ev);
      if (ghost) ghost.remove();
      card.classList.remove('drag-src');
      document.body.classList.remove('board-dragging');
      $$('#board .column.drag-over').forEach((c) => c.classList.remove('drag-over'));
      $('#trashZone')?.classList.remove('drag-over');
      window._dragging = false;
      const uitgesteld = !!window._boardRenderNaSleep;
      window._boardRenderNaSleep = false;
      if (prullenbak && state.me.role !== 'monteur') await kaartNaarPrullenbak(id);
      else if (kolom && kolom.dataset.status && kolom.dataset.status !== state.orders.find((o) => o.id === id)?.status) {
        // verplaatsKaart haalt na de wijziging het bord zelf opnieuw op als er tijdens het
        // slepen iets anders veranderde; anders alleen het eigen antwoord tekenen.
        await verplaatsKaart(id, kolom.dataset.status, { herladen: uitgesteld });
      } else if (uitgesteld) loadBoard();
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', stop);
    document.addEventListener('pointercancel', stop);
  });

  // ---- mobiel: vegen (rechts = volgende kolom, links = vorige kolom) ----
  // (Verwijderen gaat NIET via swipe — daarvoor is het prullenbak-knopje op de kaart.)
  let vCard = null, x0 = 0, y0 = 0, dx = 0, decided = false, horiz = false;
  const magVegen = () => isMobiel() && state.me.role !== 'monteur';
  const naVeeg = () => { if (window._boardRenderNaSleep) { window._boardRenderNaSleep = false; if (state.view === 'board') loadBoard(); } };
  board.addEventListener('touchstart', (e) => {
    if (!magVegen()) return;
    const card = kaartVan(e); if (!card) return;
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; decided = false; horiz = false;
    vCard = card;
    window._dragging = true;   // bord niet verversen midden in een veegbeweging
    card.style.transition = '';
  }, { passive: true });
  board.addEventListener('touchmove', (e) => {
    if (!vCard) return;
    const t = e.touches[0]; dx = t.clientX - x0; const dy = t.clientY - y0;
    if (!decided && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) { decided = true; horiz = Math.abs(dx) > Math.abs(dy); }
    if (horiz) { e.preventDefault(); vCard.style.transform = `translateX(${dx}px)`; vCard.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 360)); }
  }, { passive: false });
  // Vinger van het scherm zonder net touchend (bv. inkomend telefoontje): rem eraf.
  // Na een veeg/tik: een verversing die intussen is uitgesteld alsnog doen.
  board.addEventListener('touchcancel', () => {
    if (!vCard) return;
    window._dragging = false; vCard.style.transform = ''; vCard.style.opacity = ''; vCard = null; naVeeg();
  });
  board.addEventListener('touchend', () => {
    const card = vCard;
    if (!card) return;
    window._dragging = false;
    vCard = null;
    if (!(horiz && Math.abs(dx) >= 95)) setTimeout(naVeeg, 50);
    card.style.transition = 'transform .16s ease, opacity .16s ease';
    card.style.transform = ''; card.style.opacity = '';
    const id = card.dataset.id;
    if (horiz && Math.abs(dx) >= 95) {
      card.dataset.swiped = '1'; setTimeout(() => { delete card.dataset.swiped; }, 400);
      advanceStatus(id, dx > 0 ? 1 : -1); // rechts = volgende, links = vorige
    }
  });
}
// Vangnet: blijft de sleepvlag om wat voor reden dan ook langer dan 20 s staan
// (bv. venster verloor focus midden in een sleep), dan vrijgeven — anders stopt de
// verversing van het bord voorgoed. Precies de "vast"-klacht.
setInterval(() => {
  if (window._dragging && window._dragSinds && Date.now() - window._dragSinds > 20000) {
    window._dragging = false; window._dragSinds = 0;
    document.body.classList.remove('board-dragging');
    $$('.board-drag-ghost').forEach((g) => g.remove());
    $$('#board .card.drag-src').forEach((c) => c.classList.remove('drag-src'));
    if (window._boardRenderNaSleep) { window._boardRenderNaSleep = false; if (state.view === 'board') loadBoard(); }
    // Berichten: een veeg die nooit is afgerond mag het gesprek niet scheef laten staan.
    _chatVeegSinds = 0; _chatLijstVinger = 0;
    const cp = $('#chatPane'); if (cp) { cp.style.transform = ''; cp.style.transition = ''; }
    const cl = $('#chatsLayout'); if (cl) { cl.classList.remove('veegt'); cl.style.minHeight = ''; }
    const cm = $('#cpMsgs'); if (cm) { cm.style.transform = ''; cm.style.opacity = ''; cm.style.transition = ''; }
    $$('#chatList .chat-rij.veegt').forEach((r) => { r.classList.remove('veegt', 'veeg-rechts', 'veeg-links', 'veeg-ver'); const it = r.querySelector('.chat-item'); if (it) it.style.transform = ''; });
    chatNaVeeg(0);
  }
  // Staat er nog een uitgestelde hertekening van Berichten en is er geen vinger of veeg meer?
  // Dan alsnog tekenen (ook als de sleepvlag nooit aan stond).
  if ((_chatLijstNaVeeg || _chatPaneNaVeeg) && !chatVeegBezig() && !chatVingerOpLijst()) { _chatLijstVinger = 0; chatNaVeeg(0); }
}, 5000);

// SELECTIE LEEFT IN HET GEHEUGEN, niet alleen in de vinkjes op het scherm. Anders
// was je selectie weg zodra het bord opnieuw werd opgebouwd (dat gebeurt automatisch
// zodra er ergens iets verandert) — precies de klacht "na een halve minuut is mijn
// selectie verdwenen en kan ik niets meer toepassen".
const boardSel = new Set();
// Inbox-selectie (audit 16 sep): overleeft een verversing, net als boardSel.
const inboxSel = new Set();
// Staat er in de inbox een half ingetypte correctie (naam/telefoon/adres) open?
function inboxHeeftBewerking() { const a = document.activeElement; return !!(a && a.closest && a.closest('#reviewList') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'); }
let _lastBoardHtml = '';   // laatst getekende bord, om nutteloos hertekenen te herkennen
let _lastArchHtml = '';    // idem voor de ingeklapte week-agenda's
function selectedCardIds() { return [...boardSel]; }
function clearBoardSel() { boardSel.clear(); $$('.card-check').forEach((c) => (c.checked = false)); updateBoardBulk(); }
function updateBoardBulk() {
  const bar = $('#boardBulkBar'); if (!bar) return;
  const ids = selectedCardIds();
  bar.hidden = ids.length === 0;
  const c = $('#boardBulkCount'); if (c) c.textContent = `${ids.length} geselecteerd`;
}

function cardHTML(o) {
  const sm = sourceMeta(o.source);
  // Duidelijke, gekleurde status-pill vooraan zodat de status meteen opvalt.
  const stCol = statusColor(o.status);
  const meta = [`<span class="chip status-pill" style="color:${esc(stCol)};background:${esc(stCol)}1f;border-color:${esc(stCol)}66">${esc(statusLabel(o.status))}</span>`];
  meta.push(`<span class="chip ${sm.cls}">${sourceIcon(o.source)} ${esc(o.source || 'Handmatig')}</span>`);
  if (o.isDrs) { const gl = orderGroupLabel(o); meta.push(`<span class="chip chip-drs" title="Afkomstig uit WhatsApp-groep: ${esc(o.originGroup || 'opdrachtgroep')}">${esc(gl)}</span>`); }
  // DRS-rapport (16 okt): gemeld aan DRS? Zo zie je in één oogopslag wat er nog in het
  // dagrapport moet — en wat er al in stond (nooit twee keer betalen).
  const dmi = drsMeldInfo(o);
  if (dmi) meta.push(dmi.gemeld
    ? `<span class="chip chip-drs-ok" title="Al gemeld aan DRS als ${esc(DRS_KOPJE_EEN[dmi.cat])} op ${esc(drsKorteDatum(dmi.gemeld.datum))}${dmi.gemeld.door ? ' door ' + esc(dmi.gemeld.door) : ''}">${icon('check', 12)} DRS gemeld ${esc(drsKorteDatum(dmi.gemeld.datum))}</span>`
    : `<span class="chip chip-drs-melden" title="Nog niet aan DRS gemeld — komt in het DRS-rapport">DRS: nog melden</span>`);
  if (o.monteur) meta.push(`<span class="chip mont">${icon('wrench', 13)} ${esc(o.monteur.name)}</span>`);
  if (o.sentToMonteur) meta.push(`<span class="chip src-whatsapp" title="Verstuurd naar ${esc(o.sentToMonteur.monteurName)}">${icon('whatsapp', 13)} naar ${esc(o.sentToMonteur.monteurName)}</span>`);
  if (o.urgent) meta.push(`<span class="chip urgent">${icon('bolt', 13)} spoed</span>`);
  if (o.appointmentAt) meta.push(`<span class="chip">${icon('calendar', 13)} ${fmtDate(o.appointmentAt)}</span>`);
  if (o.snoozeDue) meta.push(`<span class="chip urgent" title="De opvolg-herinnering is verlopen — actie nodig">${icon('clock', 13)} opvolgen!</span>`);
  else if (o.snoozeAt) meta.push(`<span class="chip" title="Opvolg-herinnering ingesteld">${icon('clock', 13)} ${fmtDate(o.snoozeAt)}</span>`);
  if (o.attachments && o.attachments.length) meta.push(`<span class="chip">${icon('paperclip', 13)} ${o.attachments.length}</span>`);
  if (o.autoReplied) meta.push(`<span class="chip chip-ack" title="Automatische ontvangstbevestiging verstuurd">${icon('mail', 12)} bevestigd</span>`);
  if (o.offerteAkkoord) meta.push(`<span class="chip chip-akkoord" title="De klant tikte op ${esc(fmtDateShort(o.offerteAkkoord.at))} op de akkoordknop van offerte ${esc(o.offerteAkkoord.nummer || '')}${o.offerteAkkoord.naam ? ` (${esc(o.offerteAkkoord.naam)})` : ''}">${icon('check', 12)} offerte akkoord</span>`);
  // Suggesties (lead-instroom wetten): het systeem voegt nooit zelf samen of wijzigt
  // nooit zelf klantgegevens — deze chips vragen om een menselijke beslissing.
  if (o.mergeSuggestion) meta.push(`<span class="chip chip-sug" title="Mogelijk zelfde opdracht als een open opdracht van deze klant — open de opdracht om samen te voegen of te negeren">${icon('merge', 13)} dubbel?</span>`);
  if (o.dataSuggestions && o.dataSuggestions.length) meta.push(`<span class="chip chip-sug" title="Deze aanvraag wijkt af van het klantrecord — open de opdracht om bij te werken of te negeren">${icon('user', 13)} gegevens-check</span>`);
  if (o.customerIncomplete) meta.push(`<span class="chip urgent" title="Geen echte klantnaam in het bericht gevonden — vul de klantgegevens aan">${icon('user', 13)} klant onbekend</span>`);
  // Status-stip: beantwoord (groen) > geopend (blauw) > nieuw/ongelezen (geel).
  const st = o.lastReplyAt ? { c: 'replied', t: 'Beantwoord' }
    : o.openedAt ? { c: 'opened', t: 'Geopend' }
    : { c: 'new', t: 'Nieuw — nog niet bekeken' };
  const replyCount = o.unreadReplies || 0;
  const replyLabel = replyCount > 1 ? `${replyCount} nieuwe berichten` : 'Nieuw bericht';
  const canDel = state.me.role !== 'monteur';
  return `
    <div class="card ${o.urgent ? 'urgent' : ''} ${st.c === 'new' ? 'is-new' : ''} ${o.customerReplied ? 'replied-alert' : ''}" data-id="${o.id}" style="border-left-color:${esc(statusColor(o.status))}">
      ${canDel ? `<label class="card-select" title="Selecteren"><input type="checkbox" class="card-check" data-id="${o.id}"${boardSel.has(o.id) ? ' checked' : ''}></label>` : ''}
      ${canDel ? `<button class="card-trash" data-del="${o.id}" title="Naar prullenbak">${icon('trash', 14)}</button>` : ''}
      ${o.customerReplied ? `<div class="reply-banner">${icon('message', 12)} ${replyLabel}</div>` : ''}
      <div class="card-title"><span class="state-dot ${st.c}" title="${st.t}"></span><span class="card-title-txt">${esc(o.title)}</span>${replyCount ? `<span class="title-count" title="${replyLabel}">${replyCount}</span>` : ''}</div>
      ${o.customer ? `<div class="card-customer">${icon('user', 13)} ${esc(o.customer.name)}${o.customer.phone ? ' · ' + esc(o.customer.phone) : ''}</div>` : ''}
      ${o.customer && placeName(o.customer.address) ? `<div class="card-place">${icon('pin', 13)} ${esc(placeName(o.customer.address))}</div>` : ''}
      <div class="card-meta">${meta.join('')}</div>
      <div class="card-foot">${icon('clock', 12)} Binnen: ${esc(fmtDateShort(o.createdAt))}</div>
    </div>`;
}

function fmtDate(s) {
  if (!s) return '';
  const d = new Date(s);
  // Nooit de ruwe invoer teruggeven: deze tekst gaat op tientallen plekken het scherm in
  // (audit F3, 23 nov 2026). De server weigert zulke waarden nu ook.
  if (isNaN(d)) return esc(String(s).slice(0, 40));
  return d.toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// Haalt de plaatsnaam uit een adres ("Straat 12, 1234 AB Plaats" -> "Plaats").
// Valt terug op het laatste deel na een komma, of het adres zelf.
function placeName(addr) {
  if (!addr) return '';
  const s = String(addr).trim();
  const m = s.match(/\d{4}\s?[a-z]{2}\s+(.+)$/i); // tekst na de postcode = plaats
  if (m) return m[1].replace(/,.*$/, '').trim();
  const parts = s.split(',').map((x) => x.trim()).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : s;
}

// Splitst een e-mail/bericht in 'nieuwe tekst' en 'geciteerde tekst' (de >-regels en
// reply-headers eronder). Zo leest de historie als een nette chat — niet steeds de hele
// oude mail eronder geplakt. De geciteerde tekst gaat achter een "toon citaat"-knopje.
function splitQuoted(body) {
  const raw = (body || '').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');
  const markers = [
    /^\s*>/,                                       // geciteerde regel (Gmail e.d.)
    /^\s*-----.*schreef.*-----/i,                  // ons eigen citaat-formaat
    /^\s*Op .*schreef.*:\s*$/i,                    // Gmail NL: "Op … schreef …:"
    /^\s*On .*wrote:\s*$/i,                         // Gmail EN: "On … wrote:"
    /^\s*(Van|From|Verzonden|Sent):\s/i,           // Outlook header-blok
    /^\s*-{2,}\s*Oorspronkelijk bericht/i,         // Outlook NL
    /^\s*_{5,}\s*$/,                                // Outlook scheidingslijn
  ];
  let cut = -1;
  for (let i = 0; i < lines.length; i++) {
    if (markers.some((m) => m.test(lines[i]))) { cut = i; break; }
  }
  if (cut < 0) return { text: raw.trim(), quoted: '' };
  const text = lines.slice(0, cut).join('\n').trim();
  const quoted = lines.slice(cut).join('\n').replace(/^\s*>\s?/gm, '').trim();
  if (!text) return { text: quoted || raw.trim(), quoted: '' }; // alles was citaat → toch tonen
  return { text, quoted };
}

// Toont bijlagen als thumbnails (foto) of speler/bestand-tegels.
// LET OP video + audio: die kregen de klasse .att mee, en die is hard 76x76 px —
// een spraakbericht of filmpje was daardoor een onbruikbaar blokje (afspeelknop
// half afgesneden). Ze staan nu op een eigen regel over de volle breedte van de
// strook, met bestandsnaam erbij, zodat je ze gewoon kunt afspelen.
// Sommige oudere bijlages hebben alleen een mime en geen kind — daarom beide checken.
// Kapotte foto-tegel (15 aug): een HEIC-foto (iPhone-formaat) of een inmiddels
// opgeruimd bestand toonde een leeg blokje met vraagteken. HEIC kan een browser
// niet tekenen → nette bestands-tegel; laadt een gewone foto niet → zelfde terugval.
window.attImgKapot = (img) => {
  const a = img.closest('a'); if (!a) return;
  a.classList.remove('att-img'); a.classList.add('att-file');
  a.innerHTML = `${icon('file', 22)}<span>foto — tik om te openen</span>`;
};
// Aantal foto's op het tabblad en in het kopje bijwerken (bleef na toevoegen op het oude getal).
function ovFotoTeller(o) {
  const n = (o.attachments || []).length;
  const tab = $('#modal .ov-tab[data-ovtab="fotos"]');
  if (tab) { let b = tab.querySelector('.ov-tab-n'); if (n && !b) { b = document.createElement('span'); b.className = 'ov-tab-n'; tab.append(' ', b); } if (b) { if (n) b.textContent = n; else b.remove(); } }
  const kop = $('#modal .attach .thread-head'); if (kop && kop.childNodes[1]) kop.childNodes[1].textContent = ` Foto's & bestanden${n ? ` (${n})` : ''} `;
}
// FOTO WEGHALEN IN DE OPDRACHT (24 nov 2026, naloop): dat kon alleen via Instellingen →
// Foto's & video's beheren. Knop "Verwijderen…" zet de foto's in kiesstand: tik op de foto
// die weg moet → bevestigen → weg. De werkbon-handtekening weigert de server.
function ovBindFotoWeg(o) {
  const knop = $('#f-fotoweg'); const grid = $('#f-attachgrid'); if (!knop || !grid) return;
  const stand = (aan) => { grid.classList.toggle('att-kies-weg', aan); knop.textContent = aan ? 'Klaar' : 'Verwijderen…'; knop.classList.toggle('btn-danger', aan); let h = $('#f-fotoweg-hint'); if (aan && !h) { h = document.createElement('div'); h.id = 'f-fotoweg-hint'; h.className = 'muted small'; h.textContent = 'Tik op de foto of het bestand dat weg moet.'; grid.before(h); } else if (!aan && h) h.remove(); };
  knop.onclick = () => stand(!grid.classList.contains('att-kies-weg'));
  grid.addEventListener('click', async (e) => {
    if (!grid.classList.contains('att-kies-weg')) return;
    const tegel = e.target.closest('#f-attachgrid > *'); if (!tegel) return;
    e.preventDefault(); e.stopPropagation();
    const att = (o.attachments || [])[[...grid.children].indexOf(tegel)]; if (!att) return;
    if (!confirm(`"${att.filename || 'Dit bestand'}" van deze opdracht verwijderen?\n\nDit kan niet ongedaan worden gemaakt.`)) return;
    try {
      const bij = await api(`/api/orders/${o.id}/attachments/${att.id}`, 'DELETE');
      o.attachments = bij.attachments || [];
      grid.innerHTML = attachmentsHTML(o.attachments); ovFotoTeller(o);
      toast('Verwijderd'); if (!o.attachments.length) { stand(false); knop.remove(); }
      loadBoard();
    } catch (err) { toast(err.message, true); }
  }, true);
}
function attachmentsHTML(atts) {
  if (!atts || !atts.length) return '<div class="muted small">Nog geen foto’s of bestanden.</div>';
  const isKind = (a, soort) => a.kind === soort || new RegExp('^' + soort + '/').test(a.mime || '');
  return atts.map((a) => {
    const naam = a.filename || '';
    const heic = /\.hei[cf]($|\?)/i.test(naam || a.url || '') || /hei[cf]/i.test(a.mime || '');
    if (isKind(a, 'image') && heic) return `<a class="att att-file" href="${esc(a.url)}" target="_blank" rel="noopener" title="${esc(naam)}">${icon('image', 22)}<span>foto (iPhone-formaat)</span></a>`;
    if (isKind(a, 'image')) return `<a class="att att-img" href="${esc(a.url)}" target="_blank" rel="noopener" title="${esc(naam)}"><img src="${esc(a.url)}" loading="lazy" onerror="attImgKapot(this)"></a>`;
    // GEEN witruimte/regeleinden tussen deze tags: in de gesprekshistorie staat de
    // strook in een chat-bubbel met white-space:pre-wrap, en dan wordt elke regel
    // afbreking als lege regel getekend (gemeten: 527px i.p.v. 257px per bericht).
    if (isKind(a, 'video')) return `<div class="att-video" style="flex:1 1 100%;max-width:380px;min-width:0;white-space:normal"><video controls preload="metadata" playsinline style="width:100%;max-height:240px;border-radius:10px;background:#000;display:block"><source src="${esc(a.url)}"${a.mime ? ` type="${esc(a.mime)}"` : ''}></video><div class="muted small" style="display:flex;align-items:center;gap:6px;margin-top:3px">${icon('video', 13)}<a href="${esc(a.url)}" target="_blank" rel="noopener" style="color:inherit">${esc((naam || 'video').slice(0, 40))}</a></div></div>`;
    if (isKind(a, 'audio')) return `<div class="att-audio" style="flex:1 1 100%;max-width:380px;min-width:0;white-space:normal"><div class="muted small" style="display:flex;align-items:center;gap:6px;margin-bottom:3px">${icon('mic', 13)}${esc((naam || 'spraakbericht').slice(0, 40))}</div><audio controls preload="metadata" style="width:100%;display:block" src="${esc(a.url)}"></audio></div>`;
    return `<a class="att att-file" href="${esc(a.url)}" target="_blank" rel="noopener" title="${esc(naam)}">${icon('file', 22)}<span>${esc((naam || 'bestand').slice(0, 14))}</span></a>`;
  }).join('');
}

// Datum + tijd voltuit, bv. "31 mei 2026, 14:07"
function fmtDateShort(s) {
  if (!s) return '—';
  const d = new Date(s);
  if (isNaN(d)) return esc(String(s).slice(0, 40));
  return d.toLocaleString('nl-NL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Kolommen met verplichte monteur-notitie: uit de instelbare kolommen (vlag
// noteRequired) met de bekende sleutels als standaard — zelfde regel als de server.
function noteRequiredKeys() {
  const std = ['offerte_verzonden', 'afgerond', 'geannuleerd'];
  return (state.meta?.statuses || []).filter((s) => s.noteRequired === true || (s.noteRequired !== false && std.includes(s.key))).map((s) => s.key);
}
function statusOptionsHTML(selected) {
  const lijst = state.meta.statuses || [];
  let html = lijst.map((s) => `<option value="${esc(s.key)}" ${selected === s.key ? 'selected' : ''}>${esc(s.label)}</option>`).join('');
  // Huidige status niet (meer) in de kolommenlijst (kolom hernoemd/verwijderd, of
  // verouderde meta)? Dan als eigen optie tonen — anders viel de keuze stil terug op
  // de eerste kolom en verzette één klik op Opslaan de kaart ongemerkt naar "Nieuw".
  if (selected && !lijst.some((s) => s.key === selected)) html = `<option value="${esc(selected)}" selected>${esc(selected)} (onbekende kolom)</option>` + html;
  return html;
}

// ---------- Order modal ----------
// Kaarten samenvoegen: kies andere opdrachten (zelfde klant of handmatig) die in
// deze kaart moeten opgaan (historie + foto's komen samen).
// Opdracht naar een monteur(-groep) sturen.
function openSendMonteurModal(order) {
  const opts = state.monteurs.map((m) => `<option value="${m.id}" ${order.monteurId === m.id ? 'selected' : ''} ${!m.waGroup ? 'disabled' : ''}>${esc(m.name)}${m.waGroup ? ' — ' + esc(m.waGroup) : ' (geen WhatsApp-groep)'}</option>`).join('');
  const imgs = (order.attachments || []).filter((a) => /^image\//.test(a.mime || ''));
  // Foto's staan standaard AAN (28 sep 2026, "het CRM stuurt geen foto's meer mee"): wie
  // een opdracht doorstuurt wil de foto's er vrijwel altijd bij. Hooguit 6 als bijlage.
  const MAX_FOTOS = 6;
  const aan = new Set(imgs.slice(0, MAX_FOTOS).map((a) => a.id));
  const al = order.sentToMonteur;
  modal(`
    <h2>Naar monteur sturen</h2>
    <p class="muted small">De opdracht wordt als nette samenvatting naar de WhatsApp-groep van de monteur gestuurd via de bridge.</p>
    ${al ? `<div class="sm-al-verstuurd">Al verstuurd naar ${esc(al.monteurName || 'de monteur')} · ${fmtDateShort(al.at)}. Nogmaals versturen zet het bericht opnieuw in de groep.</div>` : ''}
    <label>Monteur <select id="sm-monteur" data-geen-wijziging>${opts || '<option>(geen monteurs)</option>'}</select></label>
    ${imgs.length ? `
    <label style="margin-top:10px">Foto's meesturen <span class="muted small">— staan aan; tik op een foto om hem weg te laten (max ${MAX_FOTOS})</span>
      <button type="button" class="btn btn-sm" id="sm-imgall" style="margin-left:8px">${aan.size ? 'geen' : 'alles'}</button></label>
    <div class="attach-grid" style="margin-top:6px">${imgs.map((a) => `
      <label class="sm-imgpick" style="position:relative;cursor:pointer;display:block">
        <input type="checkbox" class="sm-img" value="${esc(a.id)}" ${aan.has(a.id) ? 'checked' : ''} style="position:absolute;top:6px;left:6px;width:18px;height:18px;z-index:2;accent-color:var(--accent)">
        <img src="${esc(a.url)}" alt="" style="width:100%;height:90px;object-fit:cover;border-radius:8px;display:block;border:2px solid ${aan.has(a.id) ? 'var(--accent)' : 'transparent'}">
      </label>`).join('')}</div>` : ''}
    <p class="muted small">Heeft de monteur nog geen WhatsApp-groep? Stel die in bij Monteurs.</p>
    <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="sm-cancel">Annuleren</button> <button class="btn btn-primary" id="sm-send">Versturen</button> </div></div>`);
  // Aangevinkte foto krijgt een blauw kader (duidelijk op mobiel). Meer dan 6 kan niet
  // als bijlage — dan de laatste tik terugdraaien met uitleg i.p.v. stil afkappen.
  const kader = (c) => { c.nextElementSibling.style.borderColor = c.checked ? 'var(--accent)' : 'transparent'; };
  const allBtn = $('#sm-imgall');
  const knopTekst = () => { if (allBtn) allBtn.textContent = $$('.sm-img:checked').length ? 'geen' : 'alles'; };
  $$('.sm-img').forEach((c) => c.addEventListener('change', () => {
    if (c.checked && $$('.sm-img:checked').length > MAX_FOTOS) { c.checked = false; toast(`Hooguit ${MAX_FOTOS} foto's als bijlage — zet er eerst een uit.`, true); }
    kader(c); knopTekst();
  }));
  if (allBtn) allBtn.onclick = () => {
    const iets = $$('.sm-img:checked').length > 0;
    $$('.sm-img').forEach((c, i) => { c.checked = !iets && i < MAX_FOTOS; kader(c); });
    knopTekst();
  };
  $('#sm-cancel').onclick = () => openOrderModal(order.id);
  // Dubbelklik-rem (28 sep 2026): twee klikken zetten de opdracht twee keer in de groep.
  $('#sm-send').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const monteurId = $('#sm-monteur').value;
    if (!monteurId) return toast('Kies een monteur', true);
    const attachmentIds = $$('.sm-img:checked').map((c) => c.value);
    try {
      await api(`/api/orders/${order.id}/send-monteur`, 'POST', { monteurId, attachmentIds });
      closeModal(); toast(`In de wachtrij gezet${attachmentIds.length ? ` met ${attachmentIds.length} foto('s)` : ''} — wordt verstuurd`); loadBoard();
    } catch (err) { toast(err.message, true); }
  });
}

// Kwamen de foto's écht aan? De bridge (v10) meldt het terug — sinds de WhatsApp-Web-
// versies van 17 sep 2026 ging dat stil mis en leek alles verstuurd.
function fotoStatusHTML(s) {
  const f = s && s.fotos;
  if (!f || !f.gevraagd) return '';
  if (f.verstuurd >= f.gevraagd) return ` · ${f.gevraagd} foto${f.gevraagd === 1 ? '' : "'s"} ✓`;
  return ` · <span class="sm-foto-mislukt">foto's: ${f.verstuurd} van ${f.gevraagd} aangekomen</span>`;
}

async function openMergeModal(primary) {
  // Sinds de app op Start begint en een opdracht los wordt opgehaald (28 sep 2026),
  // kan state.orders nog leeg zijn — dan eerst de lijst laden (anders 0 kandidaten).
  if (!state.orders.length) { try { state.orders = await api('/api/orders'); } catch { /* lege lijst tonen */ } }
  // Kandidaten: andere actieve kaarten, dezelfde klant bovenaan.
  const others = state.orders.filter((o) => o.id !== primary.id);
  const sameCustomer = others.filter((o) => o.customerId && o.customerId === primary.customerId);
  const rest = others.filter((o) => !(o.customerId && o.customerId === primary.customerId));
  const row = (o, suggested) => `
    <label class="dup-row"><input type="checkbox" class="mg-pick" value="${o.id}" ${suggested ? 'checked' : ''}>
      <span><strong>${esc(o.title)}</strong> <span class="muted">· ${esc(o.customer?.name || '')} · ${esc(statusLabel(o.status))} · ${o.attachments?.length || 0} bijlagen</span></span></label>`;
  modal(`
    <h2>Opdrachten samenvoegen</h2>
    <p class="muted small">Alles wat je aanvinkt gaat op in deze opdracht: <strong>${esc(primary.title)}</strong> (${esc(primary.customer?.name || '')}). Gesprekshistorie en foto's worden gecombineerd; de andere opdrachten verdwijnen.</p>
    ${sameCustomer.length ? `<div class="muted small" style="margin:8px 0 4px">Zelfde klant — vink aan wat er echt bij hoort:</div>${sameCustomer.map((o) => row(o, false)).join('')}` : '<div class="muted small">Geen andere opdrachten van dezelfde klant gevonden.</div>'}
    ${rest.length ? `<details style="margin-top:10px"><summary class="muted small" style="cursor:pointer">Andere opdrachten tonen (${rest.length})</summary>${rest.slice(0, 40).map((o) => row(o, false)).join('')}</details>` : ''}
    <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="mg-cancel">Annuleren</button> <button class="btn btn-primary" id="mg-save">Samenvoegen</button> </div></div>`);
  $('#mg-cancel').onclick = () => openOrderModal(primary.id);
  $('#mg-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const ids = $$('.mg-pick:checked').map((c) => c.value);
    if (!ids.length) return toast('Selecteer minstens één opdracht', true);
    // Andere klant erbij? Dan expliciet bevestigen (punt 12) — anders belandt de
    // gesprekshistorie van klant B onder klant A.
    const vreemd = ids.map((i) => state.orders.find((o) => o.id === i)).filter((o) => o && o.customerId && primary.customerId && o.customerId !== primary.customerId);
    let force = false;
    if (vreemd.length) {
      if (!confirm(`LET OP: ${vreemd.length} gekozen opdracht(en) horen bij een ANDERE klant (${vreemd.map((o) => o.customer?.name || '?').join(', ')}). Hun gesprekshistorie komt dan onder ${primary.customer?.name || 'deze klant'} te staan.\n\nToch samenvoegen?`)) return;
      force = true;
    }
    try { await api('/api/orders/merge', 'POST', { primaryId: primary.id, mergeIds: ids, force }); closeModal(); toast(`${ids.length} opdracht(en) samengevoegd — de bronkaarten staan in de prullenbak`); loadBoard(); }
    catch (err) { toast(err.message, true); }
  });
}

// Eén opdracht VERS ophalen en openen (28 sep 2026, server-audit): voorheen haalde
// elke klik buiten het bord (zoekbalk, Facturen, dossier, Berichten …) ALLE
// opdrachten incl. archief op — bij een groot archief 18 MB en ~230 ms waarin de
// hele server stilstond. Nu één kaart via GET /api/orders/:id (zelfde rechten).
// ---------- OPDRACHTVENSTER: KOP, VOLGENDE STAP, TABBLADEN (23 nov 2026, herontwerp) ----------
// Wens eigenaar: geordender en rustiger, maar alles terug te vinden zoals gewend. Daarom:
//  - bovenaan in één oogopslag wat het is (titel, status, klant, telefoon, adres);
//  - ÉÉN voorgestelde volgende stap (de knop doet precies wat de bestaande knop doet);
//  - de inhoud in tabbladen (Details · Gesprek · Foto's · Geschiedenis) — alle velden en
//    knoppen bestaan nog en heten hetzelfde, Opslaan bewaart alle tabbladen tegelijk;
//  - de knoppen onderaan staan in vaste groepjes (Klant · Werk · Planning · Meer).
// De stap wordt met vaste regels bepaald (geen AI): zelfde opdracht = zelfde voorstel.
function ovVolgendeStap(o, { canWrite, isMonteur }) {
  if (!o) return null;
  const st = o.status;
  const dag = o.appointmentAt ? String(o.appointmentAt).slice(0, 10) : '';
  const vandaag = lokaleDag();
  if (canWrite && o.customerIncomplete) return { label: 'Klantgegevens aanvullen', uitleg: 'Er is nog geen echte klantnaam bekend.', veld: '#f-ccname' };
  if (canWrite && (o.unreadReplies || 0) > 0) return { label: 'Beantwoorden', uitleg: 'De klant heeft gereageerd.', klik: '#f-reply' };
  if (st === 'geannuleerd') return null;
  if (st === 'afgerond') return o.invoiceId ? null : { label: 'Factuur maken', uitleg: 'Afgerond, maar er is nog geen factuur.', klik: '#f-invoice' };
  if (dag) {
    if (isMonteur && dag === vandaag && !o.onderwegAt) return { label: 'Onderweg melden', uitleg: 'De klant krijgt bericht dat je eraan komt.', klik: '#f-onweg' };
    if (dag < vandaag || (isMonteur && dag === vandaag)) return { label: 'Afronden', uitleg: dag < vandaag ? 'De afspraak is geweest.' : 'Klaar met de klus?', afronden: true };
    return null;
  }
  if (st === 'nieuw' && canWrite && !o.sentToMonteur && !o.zelfAangemaaktDoorMonteur) return { label: 'Stuur naar monteur', uitleg: 'Nog niet naar een monteur gestuurd.', klik: '#f-send-monteur' };
  if (['nieuw', 'open', 'offerte_verzonden', 'afspraak_ingepland'].includes(st)) return { label: 'Afspraak plannen', uitleg: st === 'offerte_verzonden' ? 'Zodra de klant akkoord is.' : 'Er staat nog geen datum en tijd.', veld: '#f-appt' };
  return null;
}
// MERK en ANNULERINGSREDEN in het opdrachtvenster (24 nov 2026). De keuzelijsten komen van de
// server (state.meta.merken / annuleerRedenen); het systeem stelt voor, een mens beslist.
// TUSSENPERSOON (24 nov 2026, audit D1): het e-mailadres van deze aanvraag is van iemand die
// voor meerdere mensen mailt. Het is NIET als klantgegeven opgeslagen; kantoor beslist of
// dat adres voortaan altijd zo behandeld wordt. De monteur ziet geen naam van een andere klant.
function tussenpersoonBannerHTML(o, canWrite) {
  const h = o.tussenpersoonHint;
  const tekst = h.reden === 'lijst'
    ? `Deze aanvraag is doorgestuurd door een tussenpersoon (<strong>${esc(h.email)}</strong>). Dat adres is niet als klantgegeven opgeslagen.`
    : `Het e-mailadres <strong>${esc(h.email)}</strong> hoort ook bij ${canWrite && h.andereNaam ? `klant <strong>${esc(h.andereNaam)}</strong>` : 'een andere klant'}, met een andere naam en een ander nummer. Waarschijnlijk mailt iemand voor meerdere mensen. Het adres is <strong>niet</strong> als klantgegeven opgeslagen; de twee klanten zijn apart gebleven.`;
  const knoppen = canWrite ? `<span class="sug-actions">${h.reden === 'lijst' ? '' : '<button type="button" class="btn btn-sm" data-tp="toevoegen" title="Zet dit adres op de lijst Opdrachtgevers en tussenpersonen">Altijd zo behandelen</button> '}<button type="button" class="btn btn-sm" data-tp="negeren">Begrepen</button></span>` : '';
  return `<div class="sug-banner" id="tp-banner">${icon('user', 13)} ${tekst} ${knoppen}</div>`;
}
function merkNaamVan(key) { return ((state.meta?.merken || []).find((m) => m.key === key) || {}).naam || key || ''; }
function merkVeldHTML(o) {
  const merken = state.meta?.merken || [];
  if (!merken.length) return '';
  const auto = o.merkInfo && o.merkInfo.bron !== 'gekozen' ? o.merkInfo.key : (merken[0] || {}).key;
  return `<label title="Bepaalt naar welke reviewpagina de klant wordt gestuurd">Merk <select id="f-merk">
    <option value="">Automatisch — ${esc(merkNaamVan(o.merk ? ((merken[0] || {}).key) : auto))}</option>
    ${merken.map((m) => `<option value="${esc(m.key)}" ${o.merk === m.key ? 'selected' : ''}>${esc(m.naam)}</option>`).join('')}
  </select></label>`;
}
function annuleerRijHTML(o) {
  const redenen = state.meta?.annuleerRedenen || [];
  if (!redenen.length) return '';
  const gekozen = o.annulering && o.annulering.reden ? o.annulering.reden : '';
  const voorstel = !gekozen && o.annuleerInfo && o.annuleerInfo.bron === 'afgeleid' ? o.annuleerInfo.key : '';
  const naam = (k) => (redenen.find((r) => r.key === k) || {}).label || k;
  return `<div id="f-annuleer-rij" class="ov-annuleer" hidden>
    <label>Reden van annuleren <select id="f-annuleer"><option value="">— kies een reden —</option>${redenen.map((r) => `<option value="${esc(r.key)}" ${gekozen === r.key ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}</select></label>
    <div class="muted small" id="f-annuleer-hint">${voorstel ? `Voorstel uit de notitie: <strong>${esc(naam(voorstel))}</strong> <button type="button" class="btn btn-sm" id="f-annuleer-over" data-reden="${esc(voorstel)}">Overnemen</button>` : 'Zo zie je op Cijfers waarom klanten afhaken. Overslaan mag.'}</div>
  </div>`;
}
function ovKopHTML(o, { canWrite, isMonteur, kv, stap }) {
  const tel = kv.phone || '';
  const adres = kv.address || '';
  const naam = kv.name || 'Onbekende klant';
  const afspraak = o.appointmentAt ? fmtDateShort(o.appointmentAt) : '';
  const nFoto = (o.attachments || []).length;
  const nGesprek = (o.thread || []).length;
  const nNieuw = o.unreadReplies || 0;
  const tab = (key, label, n, extra = '') => `<button type="button" class="ov-tab" role="tab" data-ovtab="${key}" aria-selected="false">${label}${n ? ` <span class="ov-tab-n${extra}">${n}</span>` : ''}</button>`;
  return `
    <div class="ov-kop">
      <div class="ov-kop-rij">
        <h2 class="ov-titel">${esc(o.title || 'Opdracht')}</h2>
        <button type="button" class="ov-sluit" data-ovklik="f-cancel" aria-label="Sluiten" title="Sluiten">${icon('x', 18)}</button>
      </div>
      <div class="ov-chips">
        <span class="ov-chip" style="--kl:${esc(statusColor(o.status))}"><span class="ov-chip-dot"></span>${esc(statusLabel(o.status))}</span>
        ${o.urgent ? '<span class="ov-chip ov-chip-spoed">Spoed</span>' : ''}
        ${o.merkInfo && o.merkInfo.key !== 'keyservice' ? `<span class="ov-chip ov-chip-stil" title="Bepaalt naar welke reviewpagina de klant gaat">${esc(merkNaamVan(o.merkInfo.key))}</span>` : ''}
        ${o.monteur && o.monteur.name ? `<span class="ov-chip ov-chip-stil">${icon('user', 12)} ${esc(o.monteur.name)}</span>` : ''}
        ${afspraak ? `<span class="ov-chip ov-chip-stil">${icon('calendar', 12)} ${esc(afspraak)}</span>` : ''}
      </div>
      ${o.offerteAkkoord ? `<div class="ov-akkoord" id="ov-akkoord">${icon('check', 15)}<span><strong>Klant ging online akkoord</strong> met offerte ${esc(o.offerteAkkoord.nummer || '')} op ${esc(fmtDateShort(o.offerteAkkoord.at))}${o.offerteAkkoord.naam ? ` (${esc(o.offerteAkkoord.naam)})` : ''}.${['afspraak_ingepland', 'afgerond', 'geannuleerd'].includes(o.status) ? '' : ' Plan de afspraak in.'}</span></div>` : ''}
      <div class="ov-klant">
        <strong>${esc(naam)}</strong>
        ${tel ? `<a href="tel:${esc(String(tel).replace(/\s+/g, ''))}" class="ov-klant-link">${icon('phone', 13)} ${esc(tel)}</a>` : ''}
        ${adres ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adres)}" target="_blank" rel="noopener" class="ov-klant-link">${icon('pin', 13)} ${esc(adres)}</a>` : ''}
      </div>
      ${stap ? `<div class="ov-stap"><button type="button" class="btn btn-primary" id="ov-stap" data-vervolg="${esc(stap.klik || '')}">${esc(stap.label)}</button><span class="muted small">Volgende stap — ${esc(stap.uitleg)}</span></div>` : ''}
    </div>
    <div class="ov-tabs" role="tablist" aria-label="Onderdelen van de opdracht">
      ${tab('details', 'Details', 0)}${tab('gesprek', 'Gesprek', nNieuw || nGesprek, nNieuw ? ' nieuw' : '')}${tab('fotos', "Foto's", nFoto)}${tab('historie', 'Geschiedenis', 0)}
    </div>`;
}
// Geschiedenis: wat er met DEZE opdracht is gebeurd, uit de gegevens die er al zijn
// (tijdstempels op de opdracht + de systeemregels uit het gesprek). Niets nieuws opgeslagen.
function ovHistorieHTML(o) {
  const regels = [];
  const zet = (at, tekst) => { if (at && !isNaN(new Date(at)) && tekst) regels.push({ at, tekst }); };
  zet(o.createdAt, `Binnengekomen${o.source ? ` — ${o.source}` : ''}`);
  if (o.sentToMonteur) zet(o.sentToMonteur.at, `Verstuurd naar monteur ${o.sentToMonteur.monteurName || ''}${o.sentToMonteur.status === 'failed' ? ' (mislukt)' : ''}`);
  zet(o.quoteSentAt, 'Offerte verstuurd');
  zet(o.onderwegAt, 'Klant gemeld dat de monteur onderweg is');
  zet(o.completedAt, 'Afgerond');
  zet(o.cancelledAt, 'Geannuleerd');
  zet(o.trustpilotAt, 'Trustpilot-uitnodiging verstuurd');
  if (typeof o.reviewRequested === 'string') zet(o.reviewRequested, 'Review gevraagd');
  if (o.aiStatusChange && o.aiStatusChange.at) zet(o.aiStatusChange.at, 'Status aangepast op voorstel van de AI-statusscan');
  for (const [soort, v] of Object.entries(o.drsGemeld || {})) if (v && v.at && v.via !== 'aangenomen') zet(v.at, `Gemeld aan DRS als ${soort}`);
  (o.thread || []).filter((t) => t.channel === 'systeem' && t.at).forEach((t) => zet(t.at, String(t.body || '').split('\n')[0].slice(0, 220)));
  regels.sort((a, b) => new Date(a.at) - new Date(b.at));
  const laatste = o.updatedAt && !isNaN(new Date(o.updatedAt)) ? `<p class="muted small ov-hist-voet">Laatst bijgewerkt: ${esc(fmtDateShort(o.updatedAt))}</p>` : '';
  if (!regels.length) return `<div class="ov-leeg muted">Nog geen gebeurtenissen vastgelegd.</div>${laatste}`;
  return `<ol class="ov-hist">${regels.map((r) => `<li><span class="ov-hist-wanneer">${esc(fmtDateShort(r.at))}</span><span class="ov-hist-wat">${esc(r.tekst)}</span></li>`).join('')}</ol>${laatste}`;
}
function ovToonTab(tab) {
  const m = $('#modal'); if (!m) return;
  const panelen = $$('.ov-paneel', m);
  if (!panelen.some((p) => p.dataset.ovp === tab)) tab = 'details';
  panelen.forEach((p) => { p.hidden = p.dataset.ovp !== tab; });
  $$('.ov-tab', m).forEach((b) => { const aan = b.dataset.ovtab === tab; b.classList.toggle('active', aan); b.setAttribute('aria-selected', aan ? 'true' : 'false'); });
  m.dataset.ovtab = tab;
  // Het gesprek begint bij het nieuwste bericht (kan pas als het tabblad zichtbaar is).
  if (tab === 'gesprek') { const c = $('#f-chat'); if (c && !c.dataset.gescrold) { c.scrollTop = c.scrollHeight; c.dataset.gescrold = '1'; } }
}
// Een veld tonen dat op een ander tabblad staat (bv. vanuit een melding of de volgende stap).
function ovNaarVeld(sel) {
  const el = $(sel); if (!el) return null;
  const p = el.closest('.ov-paneel'); if (p && p.hidden) ovToonTab(p.dataset.ovp);
  el.scrollIntoView({ block: 'center' });
  try { el.focus({ preventScroll: true }); } catch { /* veld kan uitgeschakeld zijn */ }
  return el;
}
function ovBindTabs(o, { stap, isMonteur, begin }) {
  const m = $('#modal'); if (!m) return;
  $$('.ov-tab', m).forEach((b) => { b.onclick = () => ovToonTab(b.dataset.ovtab); });
  $$('[data-ovklik]', m).forEach((b) => { b.onclick = () => $(`#${b.dataset.ovklik}`)?.click(); });
  // Een groepje zonder knoppen (bv. geen recht op die acties) laat geen los kopje achter.
  $$('.ov-actiegroep', m).forEach((g) => { g.hidden = !g.querySelector('.ov-actieknoppen .btn'); });
  // Tussenpersoon-melding: kantoor handelt hem af zonder het venster te sluiten.
  $$('#tp-banner [data-tp]', m).forEach((k) => { k.onclick = () => eenKeer(k, async () => {
    try {
      await api(`/api/orders/${o.id}/tussenpersoon`, 'POST', { actie: k.dataset.tp });
      delete o.tussenpersoonHint; const bn = $('#tp-banner', m); if (bn) bn.remove();
      toast(k.dataset.tp === 'toevoegen' ? 'Dit adres wordt voortaan nooit meer als klantgegeven gebruikt' : 'Melding weggehaald');
    } catch (err) { toast(err.message, true); }
  }); });
  // Reden van annuleren: alleen in beeld als de status op Geannuleerd staat.
  const anRij = $('#f-annuleer-rij', m), stSel = $('#f-status', m);
  if (anRij && stSel) {
    const toon = () => { anRij.hidden = stSel.value !== 'geannuleerd'; };
    toon(); stSel.addEventListener('change', toon);
    const over = $('#f-annuleer-over', m);
    if (over) over.onclick = () => { $('#f-annuleer').value = over.dataset.reden; $('#f-annuleer-hint').textContent = 'Overgenomen — klik Opslaan om het te bewaren.'; modalMarkeerVuil(); };
  }
  ovToonTab(begin || 'details');
  const knop = $('#ov-stap');
  if (knop && stap) knop.onclick = () => {
    if (stap.klik) { $(stap.klik)?.click(); return; }
    if (stap.veld) { const el = ovNaarVeld(stap.veld); if (el && stap.veld === '#f-appt' && el.showPicker) { try { el.showPicker(); } catch { /* niet elke browser */ } } return; }
    if (stap.afronden) ovAfronden(isMonteur);
  };
}
// Afronden vanuit de kop of de snelbalk: status op Afgerond en opslaan. De monteur moet eerst
// kort opschrijven wat er is gedaan (zelfde regel als bij Opslaan).
function ovAfronden(isMonteur) {
  const sel = $('#f-status'); if (!sel) return;
  if (![...sel.options].some((x) => x.value === 'afgerond')) return toast('Kolom "Afgerond" bestaat niet (meer)', true);
  sel.value = 'afgerond'; sel.dispatchEvent(new Event('change'));
  if (isMonteur && !($('#f-notes').value || '').trim()) { toast('Vul eerst een korte notitie in (wat is er gedaan) — dan pas Afgerond'); ovNaarVeld('#f-notes'); return; }
  $('#f-save')?.click();
}
async function openOrderVers(id, { seen = false } = {}) {
  try {
    const o = await api(`/api/orders/${encodeURIComponent(id)}`);
    const i = state.orders.findIndex((x) => x.id === id);
    if (i >= 0) { state.orders[i] = o; if (seen) markSeen(id); openOrderModal(id); } // bord-kopie meteen bijgewerkt
    else {
      // Niet op het bord (archief): "gezien" direct op de server zetten (markSeen kent hem niet).
      if (seen && (!o.openedAt || o.customerReplied)) api(`/api/orders/${o.id}/seen`, 'POST').catch(() => {});
      openOrderModal(id, [o]);
    }
  } catch (err) { toast(err.message || 'Opdracht niet gevonden — misschien staat hij in de prullenbak.', true); }
}

function openOrderModal(id, pool) {
  const list = pool || state.orders;
  const o = id ? list.find((x) => x.id === id) : null;
  if (id && !o && !pool) {
    // Kaart (nog) niet in het geheugen (net aangemaakt, archief, andere collega)? Eerst
    // ophalen — voorheen kreeg je stilletjes een LEEG nieuw-formulier en daarmee een
    // dubbele kaart (audit 16 sep). Sinds 28 sep 2026 alleen DEZE kaart ophalen.
    openOrderVers(id);
    return;
  }
  const canWrite = state.me.role !== 'monteur';
  const isMonteur = state.me.role === 'monteur';
  const monteurOpts = '<option value="">— geen monteur —</option>' +
    state.monteurs.map((m) => `<option value="${m.id}" ${(o ? o.monteurId === m.id : (isMonteur && state.me.monteurId === m.id)) ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
  // Klantvelden tonen wat DEZE aanvraag gebruikt (order.intake, terugval klantrecord) —
  // precies wat de monteur-dispatch (buildMonteurMessage) ook kiest. Voorheen toonde
  // het venster het klantrecord en stuurde dat bij elke Opslaan als intake mee: het
  // aanvraag-adres werd stil overschreven en de monteur reed naar het oude adres
  // (28 sep 2026, audit; LEAD-INSTROOM WET 3).
  // MONTEUR: hij wijzigt alleen het klantrecord (de intake-kopie blijft aan kantoor),
  // dus hij ziet ook het klantrecord — anders leek zijn correctie na heropenen weg.
  const it = (o && o.intake && canWrite) ? o.intake : {};
  const kv = {
    name: (it.name && !/^onbekende klant$/i.test(it.name) ? it.name : '') || o?.customer?.name || '',
    phone: it.phone || o?.customer?.phone || '',
    email: it.email || o?.customer?.email || '',
    address: it.address || o?.customer?.address || '',
  };
  const kvWijkt = !!(o && canWrite && o.customer && ['name', 'phone', 'email', 'address'].some((k) => kv[k] !== (o.customer[k] || '')));
  // Kop van het venster: één voorgestelde volgende stap (zie ovVolgendeStap).
  const stap = o ? ovVolgendeStap(o, { canWrite, isMonteur }) : null;

  modal(`
    ${o ? ovKopHTML(o, { canWrite, isMonteur, kv, stap }) : '<h2>Nieuwe opdracht</h2>'}
    ${o && isMonteur ? `<div class="snelbalk">
      ${(o.intake?.phone || o.customer?.phone) ? `<a class="btn sb" href="tel:${esc(String(o.intake?.phone || o.customer.phone).replace(/\s+/g, ''))}">${icon('phone', 15)} Bellen</a><a class="btn sb" target="_blank" rel="noopener" href="https://wa.me/${esc(String(o.intake?.phone || o.customer.phone).replace(/\D/g, '').replace(/^0/, '31'))}">${icon('whatsapp', 15)} Appen</a>` : ''}
      ${(o.intake?.address || o.customer?.address) ? `<a class="btn sb" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.intake?.address || o.customer.address)}">${icon('pin', 15)} Navigeer</a>` : `<button type="button" class="btn sb" onclick="toast('Geen adres bekend — vul het adres in bij de klantgegevens hieronder', true); ovNaarVeld('#f-ccaddress')" title="Geen adres bekend">${icon('pin', 15)} Navigeer <span class="muted small">(geen adres)</span></button>`}
      <button type="button" class="btn sb" data-sb="f-werkbon">${icon('tag', 15)} Werkbon${o.werkbon ? ' ✓' : ''}</button>
      <button type="button" class="btn sb" data-sb="f-invoice">${icon('mail', 15)} Factuur</button>
      <button type="button" class="btn sb" data-sb="f-onweg">${icon('pin', 15)} Onderweg${o.onderwegAt ? ' ✓' : ''}</button>
      ${o.status !== 'afgerond' ? `<button type="button" class="btn sb sb-afgerond" id="sb-afgerond">✓ Afgerond</button>` : ''}
    </div>` : ''}
    ${o && o.customerIncomplete ? `<div class="sug-banner sug-warn">${icon('user', 13)} <strong>Klant onbekend — aanvullen.</strong> Er is geen echte klantnaam in het bericht gevonden (de afzender is nooit automatisch de klant). Vul hieronder de klantgegevens aan.</div>` : ''}
    ${o && o.mergeSuggestion ? `<div class="sug-banner">${icon('merge', 13)} Mogelijk zelfde opdracht als de open opdracht <strong>${esc(o.mergeSuggestion.title)}</strong> van deze klant. Niets is automatisch samengevoegd. ${canWrite ? `<span class="sug-actions"><button type="button" class="btn btn-sm" id="sug-merge-do">Samenvoegen</button> <button type="button" class="btn btn-sm" id="sug-merge-no">Negeren</button></span>` : ''}</div>` : ''}
    ${o && o.dataSuggestions && o.dataSuggestions.length ? `<div class="sug-banner">${icon('user', 13)} <strong>Deze aanvraag wijkt af van het klantrecord.</strong> Niets is automatisch gewijzigd; de opdracht gebruikt de gegevens uit de aanvraag.${o.dataSuggestions.map((sg) => `<div class="sug-row">${esc(sg.field)}: <span class="muted">"${esc(sg.from ?? sg.current ?? '—')}"</span> → <strong>"${esc(sg.to ?? sg.value ?? '')}"</strong>${canWrite && (sg.to ?? sg.value) ? ` <span class="sug-actions"><button type="button" class="btn btn-sm sug-apply" data-field="${esc(sg.field)}">Bijwerken</button> <button type="button" class="btn btn-sm sug-skip" data-field="${esc(sg.field)}">Negeren</button></span>` : ''}</div>`).join('')}</div>` : ''}
    ${o && o.tussenpersoonHint ? tussenpersoonBannerHTML(o, canWrite) : ''}
    <div class="ov-paneel" data-ovp="details">
    ${o && o.sentToMonteur ? `<div class="sent-monteur">${icon('whatsapp', 13)} Verstuurd naar monteur ${esc(o.sentToMonteur.monteurName)} · ${fmtDateShort(o.sentToMonteur.at)}${o.sentToMonteur.status === 'sent' ? ' ✓' : o.sentToMonteur.status === 'failed' ? ' (mislukt)' : ' (wachtrij)'}${fotoStatusHTML(o.sentToMonteur)}</div>` : ''}
    ${o && canWrite ? drsKaartRegel(o) : ''}
    <label>Titel <input id="f-title" value="${esc(o?.title || '')}" ${isMonteur && o ? 'disabled' : ''} placeholder="bv. Rhenen — cilinderslot vervangen"></label>
    <div class="form-sec">${icon('user', 13)} Klantgegevens</div> ${!o ? `
      <div class="row"> <label>Klantnaam <input id="f-cname" placeholder="Naam klant"></label> <label>Telefoon <input id="f-cphone" placeholder="06-…"></label> </div> <div class="row"> <label>E-mail klant <input id="f-cemail" placeholder="optioneel"></label> <label>Adres <input id="f-caddress" placeholder="Straat, postcode, plaats"></label> </div> ` : `
      <div class="row"> <label>Klantnaam <input id="f-ccname" value="${esc(kv.name)}"></label> <label>Telefoon <input id="f-ccphone" value="${esc(kv.phone)}" placeholder="06-…"></label> </div> <div class="row"> <label>E-mail <input id="f-ccemail" value="${esc(kv.email)}" placeholder="e-mailadres klant (nodig voor de factuur)"></label> <label>Adres <input id="f-ccaddress" value="${esc(kv.address)}"></label> </div>${kvWijkt ? `<div class="muted small" style="margin:-4px 0 8px">Deze velden tonen de gegevens van <strong>déze aanvraag</strong> (die gebruikt de monteur). Wat je hier wijzigt, geldt voor deze opdracht én het klantrecord.</div>` : ''}${o.customer?.phone ? `<div class="muted small" style="margin:-4px 0 10px"><a href="tel:${esc(String(o.customer.phone).replace(/\s+/g, ''))}">${icon('phone', 12)} Bel ${esc(o.customer.phone)}</a></div>` : ''}`}
    <div class="form-sec">${icon('calendar', 13)} Planning &amp; status</div> <div class="row"> <label class="status-field-label">${icon('tag', 13)} Status <select id="f-status" class="status-field">${statusOptionsHTML(o?.status)}</select></label> <label>Monteur <select id="f-monteur" ${isMonteur ? 'disabled' : ''}>${monteurOpts}</select></label> </div>${o ? annuleerRijHTML(o) : ''} <div class="row"> <label>Afspraak begin <input id="f-appt" type="datetime-local" step="1800" value="${o?.appointmentAt ? esc(o.appointmentAt.slice(0,16)) : ''}"></label> <label>Afspraak eind <input id="f-appt-end" type="datetime-local" step="1800" value="${o?.appointmentEndAt ? esc(o.appointmentEndAt.slice(0,16)) : ''}"></label> </div>${o && o.appointmentAt && canWrite ? `<button type="button" class="btn btn-sm" id="f-cancel-appt" style="margin:0 0 8px;color:var(--danger);border-color:var(--danger)">${icon('x', 13)} Afspraak annuleren (uit agenda + Google Agenda)</button>` : ''}${o && o.googleSyncError ? `<div class="muted small" style="margin:0 0 8px;padding:8px 10px;border-left:3px solid var(--danger);background:var(--danger-soft, rgba(220,53,69,.08))"><strong>Niet in Google Agenda.</strong> ${esc(o.googleSyncError)} — ga naar Instellingen → Koppelingen en klik "Controleer &amp; herstel nu".</div>` : ''} <div class="row"> <label>Prijs <input id="f-price" value="${esc(o?.price || '')}" ${isMonteur ? 'disabled' : ''} placeholder="€"></label> <span></span> </div> ${canWrite ? (o ? `<div class="row"><label>Herkomst (bron) ${sourceSelect(o.source || 'Handmatig')}</label>${merkVeldHTML(o)}</div>` : `<label>Herkomst (bron) ${sourceSelect('Handmatig')}</label>`) : ''}
    <div class="form-sec">${icon('message', 13)} Intern</div> <label>Notities <textarea id="f-notes" rows="3" placeholder="Interne notities">${esc(o?.notes || '')}</textarea></label> ${canWrite ? `<label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="f-urgent" data-bewaak style="width:auto" ${o?.urgent ? 'checked' : ''}>Spoed</label>` : ''}
    </div>
    ${o ? '<div class="ov-paneel" data-ovp="fotos" hidden>' : ''}
    ${o ? `
      <div class="attach"> <div class="thread-head">${icon('paperclip', 15)} Foto's &amp; bestanden${o.attachments && o.attachments.length ? ` (${o.attachments.length})` : ''}
          ${o.attachments && o.attachments.length ? `<button class="btn btn-sm" id="f-fotoweg" type="button" style="margin-left:auto" title="Een foto of bestand van deze opdracht weghalen">Verwijderen…</button>` : ''}
          <button class="btn btn-sm" id="f-addfile" type="button"${o.attachments && o.attachments.length ? '' : ' style="margin-left:auto"'}>+ Toevoegen</button> <input type="file" id="f-fileinput" accept="image/*,video/*,application/pdf" multiple hidden> </div> <div class="attach-grid" id="f-attachgrid">${attachmentsHTML(o.attachments)}</div> </div>` : ''}
    ${o ? '</div>' : ''}
    ${o ? '<div class="ov-paneel" data-ovp="gesprek" hidden>' : ''}
    ${o && o.thread && o.thread.length ? `
      <div class="thread">
        <div class="thread-head"><span class="thread-titel">${icon('message', 16)} Gesprekshistorie</span> <span class="thread-count">${o.thread.length}</span>${o.thread.length ? `<span class="thread-last muted">laatste: ${fmtDate(o.thread[o.thread.length - 1].at)}</span>` : ''}<input id="f-chatsearch" type="search" placeholder="Zoeken…" style="margin-left:8px;max-width:120px;padding:4px 9px;font-size:12px" title="Zoek in de berichten hieronder">${o.customerId ? `<button type="button" class="btn btn-sm" id="f-history" style="margin-left:6px" title="Alle WhatsApp- en e-mailberichten van deze klant, over alle opdrachten heen — gewoon terugscrollen">${icon('clock', 12)} Alles van deze klant</button>` : ''}</div>
        <div class="chat" id="f-chat">
          ${o.thread.map((t) => {
            const q = splitQuoted(t.body || '');
            // FormSubmit-notificaties (van de website) standaard inklappen — de directe
            // CRM-aanvraag is leidend; de FormSubmit-kopie is alleen back-up.
            const isForm = /formsubmit\.co/i.test(t.sender || '') || /submitted your form on|formsubmit/i.test(t.body || '');
            const meta = `<div class="chat-meta">${t.outgoing ? icon('reply', 12) : sourceIcon(t.channel)} ${esc(t.sender || (t.outgoing ? 'Keyservice' : 'Klant'))} · ${fmtDate(t.at)}${canWrite && t.id ? ` <button type="button" class="chat-del" data-thr="${esc(t.id)}" title="Dit bericht uit de historie verwijderen">${icon('x', 12)}</button>` : ''}</div>`;
            const bubble = `<div class="chat-bubble">${esc(q.text)}${q.quoted ? `<button type="button" class="quote-toggle">${icon('message', 11)} toon eerdere berichten</button><div class="quoted-block" hidden>${esc(q.quoted)}</div>` : ''}${t.attachments && t.attachments.length ? `<div class="attach-grid" style="margin-top:8px">${attachmentsHTML(t.attachments)}</div>` : ''}</div>`;
            if (isForm) return `<div class="chat-msg in form-msg" data-thr="${esc(t.id || '')}"><details class="form-collapse"><summary class="muted small">${icon('mail', 12)} FormSubmit-kopie (website) · ${fmtDate(t.at)} — klik om te tonen</summary>${meta}${bubble}</details></div>`;
            return `<div class="chat-msg ${t.outgoing ? 'out' : 'in'}" data-thr="${esc(t.id || '')}">${meta}${bubble}</div>`;
          }).join('')}
        </div>
      </div>` : ''}
    ${o && !(o.thread && o.thread.length) ? '<div class="ov-leeg muted">Nog geen berichten bij deze opdracht.</div>' : ''}
    ${o && canWrite ? `<div class="ov-antwoord"><button type="button" class="btn btn-primary" data-ovklik="f-reply">${icon('reply', 14)} Beantwoorden</button><span class="muted small">Per e-mail of WhatsApp — je kiest in het volgende venster.</span></div>` : ''}
    ${o ? '</div>' : ''}
    ${o ? `<div class="ov-paneel" data-ovp="historie" hidden>${ovHistorieHTML(o)}</div>` : ''}
    ${o ? `<div class="ov-acties" aria-label="Acties bij deze opdracht">
      <div class="ov-actiegroep"><span class="ov-actiekop">Klant</span><div class="ov-actieknoppen">` : ''} ${o && canWrite ? `<button class="btn" id="f-reply">${icon('reply', 14)} Snel antwoord</button>` : ''} ${o ? `<button class="btn" id="f-onweg" title="Stuur de klant een mail + appje dat de monteur nu onderweg is">${icon('pin', 14)} Onderweg${o.onderwegAt ? ' ✓' : ''}</button>` : ''} ${o && canWrite && o.status === 'afgerond' && state.meta?.trustpilot?.aan ? `<button class="btn" id="f-trustpilot" title="Stuur de klant een bedankmailtje met de Trustpilot-uitnodiging (BCC) — jij beslist per klant">${icon('sparkles', 14)} Trustpilot${o.trustpilotAt || o.customer?.trustpilotUitgenodigdAt ? ' ✓' : ''}</button>` : ''} ${o ? `</div></div>
      <div class="ov-actiegroep"><span class="ov-actiekop">Werk</span><div class="ov-actieknoppen">` : ''} ${o && canWrite ? `<button class="btn" id="f-send-monteur">${icon('whatsapp', 14)} ${o.sentToMonteur ? 'Opnieuw naar monteur' : 'Stuur naar monteur'}</button>` : ''} ${o ? `<button class="btn" id="f-werkbon">${icon('tag', 14)} Werkbon${o.werkbon ? ' ✓' : ''}</button>` : ''} ${o ? `<button class="btn" id="f-quote">${icon('file', 14)} Offerte</button>` : ''} ${o ? `<button class="btn" id="f-invoice">${icon('mail', 14)} Factuur</button>` : ''} ${o ? `</div></div>
      <div class="ov-actiegroep"><span class="ov-actiekop">Planning</span><div class="ov-actieknoppen">` : ''} ${o && (o.intake?.address || o.customer?.address) ? `<a class="btn" id="f-nav" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.intake?.address || o.customer.address)}" title="Navigeer naar het adres van déze aanvraag">${icon('pin', 14)} Navigeer</a>` : ''} ${o ? `<a class="btn" id="f-gcal" target="_blank" rel="noopener" title="Afspraak in Google Agenda zetten">${icon('calendar', 14)} Google Agenda</a>` : ''} ${o && canWrite ? `<button class="btn" id="f-snooze">${icon('clock', 14)} Herinnering</button>` : ''} ${o ? '</div></div>' : ''}
      ${o && canWrite ? '<div class="ov-actiegroep"><span class="ov-actiekop">Meer</span><div class="ov-actieknoppen">' : ''} ${o && canWrite ? `<button class="btn" id="f-merge">${icon('merge', 14)} Samenvoegen</button>` : ''} ${o && canWrite ? '</div></div>' : ''}
    ${o ? '</div>' : ''}
    <div class="modal-actions"> ${o && canWrite ? '<button class="btn btn-danger" id="f-delete">Verwijderen</button>' : '<span></span>'}
      <div class="right"> <button class="btn" id="f-cancel">Sluiten</button> <button class="btn btn-primary" id="f-save">Opslaan</button> </div> </div> `);
  // De knoppen staan op een VASTE plek onderaan de opdracht (28 sep 2026, wens eigenaar:
  // "als ik scroll gaan die knoppen allemaal mee"). Het plakkende knoppenblok van 16 sep
  // (.modal-actions-vast) schoof op de pc met 13 knoppen over de halve inhoud heen.
  if (o) {
    // Terug uit een vervolgvenster van DEZE opdracht? Dan op dezelfde plek verder
    // (28 sep 2026). Een andere/nieuw geopende opdracht begint altijd bovenaan.
    $('#modal').dataset.kaart = o.id;
    const ks = _kaartScroll; _kaartScroll = null;
    // Tabbladen: een klantreactie die nog niet gelezen is → meteen het gesprek; terug uit een
    // vervolgvenster → hetzelfde tabblad als waar je was.
    ovBindTabs(o, { stap, isMonteur, begin: (ks && ks.id === o.id && ks.tab) || ((o.unreadReplies || 0) > 0 ? 'gesprek' : 'details') });
    if (ks && ks.id === o.id) { $('#modalRoot').scrollTop = ks.root; $('#modal').scrollTop = ks.sheet; }
  }
  bindSourceSelect($('#modal [data-source]'));
  // Suggestie-knoppen (lead-instroom wetten): de mens beslist, het systeem nooit.
  // Knoppen bestaan alleen voor kantoor (canWrite). Zonder deze guard brak de hele
  // kaart-modal voor een MONTEUR af op een null.onclick — geen Onderweg/Afgerond/
  // Werkbon/Opslaan meer op elke kaart met samenvoeg-suggestie (browser-audit 16 sep).
  if (o && o.mergeSuggestion && $('#sug-merge-do') && $('#sug-merge-no')) {
    $('#sug-merge-do').onclick = async () => {
      if (!confirm(`Deze opdracht samenvoegen met "${o.mergeSuggestion.title}"? De berichten en bijlages gaan mee naar die opdracht.`)) return;
      try { await api('/api/orders/merge', 'POST', { primaryId: o.mergeSuggestion.orderId, mergeIds: [o.id] }); toast('Opdrachten samengevoegd'); closeModal(); loadBoard(); }
      catch (err) { toast(err.message, true); }
    };
    $('#sug-merge-no').onclick = async () => {
      try { await api(`/api/orders/${o.id}/merge-suggestion`, 'POST', {}); toast('Suggestie weggehaald'); closeModal(); loadBoard(); }
      catch (err) { toast(err.message, true); }
    };
  }
  if (o && o.dataSuggestions && o.dataSuggestions.length) {
    $$('.sug-apply', $('#modal')).forEach((btn) => btn.onclick = async () => {
      try { await api(`/api/orders/${o.id}/data-suggestion`, 'POST', { field: btn.dataset.field, action: 'apply' }); toast('Klantrecord bijgewerkt'); closeModal(); loadBoard(); }
      catch (err) { toast(err.message, true); }
    });
    $$('.sug-skip', $('#modal')).forEach((btn) => btn.onclick = async () => {
      try { await api(`/api/orders/${o.id}/data-suggestion`, 'POST', { field: btn.dataset.field, action: 'skip' }); toast('Suggestie genegeerd'); closeModal(); loadBoard(); }
      catch (err) { toast(err.message, true); }
    });
  }
  // Status-veld laten opvallen: kader kleurt mee met de gekozen status.
  {
    const stEl = $('#f-status');
    if (stEl) {
      const paint = () => { const c = statusColor(stEl.value); stEl.style.borderColor = c; stEl.style.boxShadow = `0 0 0 3px ${c}22`; };
      paint(); stEl.addEventListener('change', paint);
    }
  }
  // Eindtijd automatisch op +1 uur zetten zodra je een begintijd kiest (en de eindtijd
  // nog leeg is of vóór de begintijd ligt). Je kunt 'm daarna altijd handmatig aanpassen.
  {
    const apptEl = $('#f-appt'), apptEndEl = $('#f-appt-end');
    if (apptEl && apptEndEl) apptEl.addEventListener('change', () => {
      if (!apptEl.value) return;
      if (!apptEndEl.value || apptEndEl.value <= apptEl.value) {
        const d = new Date(apptEl.value);
        d.setMinutes(d.getMinutes() + 60);
        const p = (n) => String(n).padStart(2, '0');
        apptEndEl.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
      }
    });
  }
  // Gesprek meteen naar het nieuwste bericht scrollen.
  const chat = $('#f-chat'); if (chat && chat.offsetParent) { chat.scrollTop = chat.scrollHeight; chat.dataset.gescrold = '1'; }
  // Zoeken in de gesprekshistorie: filtert live de berichten (werkt óók in de
  // "Alles van deze klant"-weergave, want het kijkt naar wat er nu in de chat staat).
  {
    const zoek = $('#f-chatsearch');
    if (zoek && chat) zoek.addEventListener('input', () => {
      const q = zoek.value.toLowerCase().trim();
      $$('.chat-msg', chat).forEach((m) => { m.style.display = !q || m.textContent.toLowerCase().includes(q) ? '' : 'none'; });
      if (!q) chat.scrollTop = chat.scrollHeight;
    });
  }
  // VOLLEDIGE klanthistorie in het chat-blok: één klik toont alle WhatsApp- en
  // e-mailberichten van deze klant over ALLE kaarten heen (incl. losse inbox-
  // berichten), chronologisch met datum-scheiders en een kaart-label. Nog een
  // klik en je bent terug bij alleen deze kaart.
  {
    const histBtn = $('#f-history');
    if (histBtn && chat && o) {
      let origHTML = null;
      histBtn.onclick = async () => {
        if (origHTML !== null) {
          chat.innerHTML = origHTML; origHTML = null;
          histBtn.innerHTML = `${icon('clock', 12)} Alles van deze klant`;
          chat.scrollTop = chat.scrollHeight;
          return;
        }
        histBtn.disabled = true;
        try {
          const h = await api(`/api/customers/${o.customerId}/history`);
          origHTML = chat.innerHTML;
          let lastDay = '';
          chat.innerHTML = (h.items || []).map((t) => {
            const day = String(t.at || '').slice(0, 10);
            const sep = day && day !== lastDay ? `<div class="muted small" style="text-align:center;margin:10px 0 4px">— ${esc(new Date(day + 'T12:00:00').toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))} —</div>` : '';
            if (day) lastDay = day;
            const label = t.standalone
              ? '<span class="chip" style="font-size:10px;padding:1px 7px">los bericht (inbox)</span>'
              : (t.orderId && t.orderId !== o.id ? `<span class="chip" style="font-size:10px;padding:1px 7px" title="Uit een andere opdracht van deze klant">${esc((t.orderTitle || 'andere opdracht').slice(0, 40))}</span>` : '');
            const q = splitQuoted(t.body || '');
            return `${sep}<div class="chat-msg ${t.outgoing ? 'out' : 'in'}"><div class="chat-meta">${t.outgoing ? icon('reply', 12) : sourceIcon(t.channel)} ${esc(t.sender || (t.outgoing ? 'Keyservice' : 'Klant'))} · ${fmtDate(t.at)} ${label}</div><div class="chat-bubble">${esc(q.text)}${t.attachments && t.attachments.length ? `<div class="attach-grid" style="margin-top:8px">${attachmentsHTML(t.attachments)}</div>` : ''}</div></div>`;
          }).join('') || '<div class="empty">Geen berichten gevonden voor deze klant.</div>';
          histBtn.innerHTML = `${icon('clock', 12)} Alleen deze opdracht`;
          chat.scrollTop = chat.scrollHeight;
        } catch (err) { toast(err.message, true); }
        finally { histBtn.disabled = false; }
      };
    }
  }
  // Los bericht uit de historie verwijderen (opschonen van spam/verkeerd toegevoegd).
  // GEDELEGEERD op de chat-container: overleeft ook het heen-en-weer wisselen van
  // "Alles van deze klant" (innerHTML-vervanging zou losse knop-handlers doden).
  if (chat && o) chat.addEventListener('click', async (e) => {
    const b = e.target.closest('.chat-del');
    if (!b) return;
    e.stopPropagation();
    if (!confirm('Dit bericht uit de gesprekshistorie verwijderen?')) return;
    try {
      await api(`/api/orders/${o.id}/thread/${b.dataset.thr}`, 'DELETE');
      o.thread = (o.thread || []).filter((t) => t.id !== b.dataset.thr);
      b.closest('.chat-msg')?.remove();
      toast('Bericht verwijderd uit historie');
    } catch (err) { toast(err.message, true); }
  });
  if (o && $('#f-reply')) $('#f-reply').onclick = () => openReplyModal({ name: o.customer?.name, email: o.customer?.email, phone: o.intake?.phone || o.customer?.phone, orderId: o.id, title: o.title, thread: o.thread || [] });
  // "Zet in Google Agenda": gebruikt de actuele velden in het formulier op het moment van klikken.
  if (o) { const g = $('#f-gcal'); if (g) g.onclick = (e) => {
    const appt = $('#f-appt')?.value;
    if (!appt) { e.preventDefault(); toast('Vul eerst een afspraak (datum/tijd) in', true); return; }
    const det = [o.customer?.phone ? 'Tel: ' + o.customer.phone : '', $('#f-notes')?.value || '', 'Via Keyservice CRM'].filter(Boolean).join('\n');
    g.href = googleCalUrl({ title: $('#f-title')?.value || o.title, at: appt, end: $('#f-appt-end')?.value, details: det, location: o.customer?.address || '' });
  }; }
  if (o && canWrite) $('#f-merge').onclick = () => openMergeModal(o);
  if (o && canWrite) bindDrsKaartRegel(o);
  if (o && canWrite) $('#f-send-monteur').onclick = () => openSendMonteurModal(o);
  if (o && canWrite && $('#f-snooze')) $('#f-snooze').onclick = () => openSnoozeModal(o);
  if (o && $('#f-werkbon')) $('#f-werkbon').onclick = () => openWerkbonModal(o);
  if (o && $('#f-invoice')) $('#f-invoice').onclick = () => openInvoiceModal(o);
  if (o && $('#f-quote')) $('#f-quote').onclick = () => openInvoiceModal(o, 'offerte');
  // Snelbalk (monteur, punt 1 + 2): de knoppen bovenaan doen hetzelfde als die onderaan.
  $$('.snelbalk [data-sb]').forEach((b) => b.onclick = () => $(`#${b.dataset.sb}`)?.click());
  const sbAf = $('#sb-afgerond');
  if (sbAf && o) sbAf.onclick = () => ovAfronden(true);
  // Notitie-hint bij de statuskeuze zelf (punt 8) — niet pas bij Opslaan.
  if (o && isMonteur && $('#f-status')) $('#f-status').addEventListener('change', () => {
    if (noteRequiredKeys().includes($('#f-status').value) && !($('#f-notes').value || '').trim()) { toast('Voor deze kolom is een notitie nodig — vul hierboven kort in wat er is gedaan/afgesproken'); ovNaarVeld('#f-notes'); }
  });
  // TRUSTPILOT (5 okt 2026): per afgeronde klant zelf kiezen — bedankmailtje met de
  // Trustpilot-uitnodiging in BCC. Al eerder gedaan → eerst vragen.
  // Knop vooraf vastpakken: ev.currentTarget is na een await leeg (gaf "Cannot set
  // properties of null" NA een geslaagde verzending — 6 okt 2026).
  if (o && $('#f-trustpilot')) $('#f-trustpilot').onclick = (ev) => { const tpKnop = ev.currentTarget; return eenKeer(tpKnop, async () => {
    const mail = o.intake?.email || o.customer?.email || '';
    if (!mail) { toast('Deze klant heeft geen e-mailadres — Trustpilot werkt alleen via e-mail. Vul het e-mailadres in en sla eerst op.', true); return; }
    const al = o.trustpilotAt || o.customer?.trustpilotUitgenodigdAt;
    if (!confirm(al ? `Deze klant is al uitgenodigd voor Trustpilot (${fmtDateShort(al)}). Toch nog een keer sturen naar ${mail}?` : `Trustpilot-uitnodiging sturen naar ${mail}?\n\nDe klant krijgt een kort bedankmailtje; Trustpilot stuurt daarna zelf het reviewverzoek.`)) return;
    try {
      const r = await api(`/api/orders/${o.id}/trustpilot`, 'POST', { force: !!al });
      toast(`Trustpilot-uitnodiging verstuurd naar ${r.to}`);
      o.trustpilotAt = new Date().toISOString();
      if (tpKnop) tpKnop.innerHTML = `${icon('sparkles', 14)} Trustpilot ✓`;
    } catch (err) { toast(err.message, true); }
  }); };
  if (o && $('#f-onweg')) $('#f-onweg').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    // Vooraf laten zien via welk kanaal het gaat (punt 7) — en stoppen als er niets is.
    const tel = (o.intake?.phone || o.customer?.phone || '').replace(/\D/g, '');
    const mail = (o.intake?.email || o.customer?.email || '').trim();
    if (tel.length < 6 && !mail) { toast('Deze klant heeft geen telefoonnummer én geen e-mailadres — vul dat eerst in bij de klantgegevens.', true); return; }
    const via = [tel.length >= 6 ? `WhatsApp naar ${o.intake?.phone || o.customer?.phone}` : '', mail ? `e-mail naar ${mail}` : ''].filter(Boolean).join(' + ');
    if (!confirm(`Klant laten weten dat de monteur nu onderweg is?\n\nGaat via: ${via}${o.onderwegAt ? '\n(Er is al eerder een onderweg-bericht gestuurd.)' : ''}`)) return;
    try { const r = await api(`/api/orders/${o.id}/onderweg`, 'POST', {}); toast(r.summary || 'Onderweg-bericht verstuurd'); closeModal(); loadBoard(); }
    catch (err) { toast(err.message, true); }
  });
  // Afspraak annuleren: haalt de datum weg (verdwijnt uit de agenda + Google Agenda) en
  // brengt desgewenst de klant op de hoogte. De opdracht zelf blijft bestaan.
  if (o && canWrite && $('#f-cancel-appt')) $('#f-cancel-appt').onclick = () => {
    // Eén duidelijk venster (audit 16 sep) i.p.v. twee systeem-popups waarvan de
    // tweede "Annuleren" iets anders betekende dan de eerste.
    const heeftContact = !!(o.customer?.email || o.customer?.phone || o.intake?.phone || o.intake?.email);
    modal(`<h2>${icon('calendar', 16)} Afspraak annuleren</h2>
      <p class="muted small">De afspraak van <strong>${esc(fmtDateShort(o.appointmentAt))}</strong> wordt uit de agenda en uit Google Agenda gehaald. De opdracht zelf blijft gewoon staan.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:10px"><input type="checkbox" id="ca-notify" style="width:auto" ${heeftContact ? 'checked' : 'disabled'}> Klant een annuleringsbericht sturen${heeftContact ? '' : ' <span class="muted small">(geen e-mail of 06 bekend)</span>'}</label>
      <div class="modal-actions"><span></span><div class="right"><button class="btn" id="ca-terug">Terug</button><button class="btn btn-danger" id="ca-ok">Afspraak annuleren</button></div></div>`);
    $('#ca-terug').onclick = () => openOrderModal(o.id);
    $('#ca-ok').onclick = async () => {
      const notifyCustomer = !!$('#ca-notify')?.checked;
      $('#ca-ok').disabled = true;
      try {
        await api(`/api/orders/${o.id}`, 'PATCH', { appointmentAt: null, appointmentEndAt: null, notifyCustomer });
        toast(notifyCustomer ? 'Afspraak geannuleerd — klant wordt op de hoogte gebracht' : 'Afspraak geannuleerd');
        closeModal();
        loadBoard();
      } catch (err) { toast(err.message, true); $('#ca-ok').disabled = false; }
    };
  };

  // Bijlagen toevoegen
  if (o) {
    const fileInput = $('#f-fileinput');
    $('#f-addfile').onclick = () => fileInput.click();
    ovBindFotoWeg(o);
    fileInput.onchange = async () => {
      const files = [...fileInput.files];
      if (!files.length) return;
      toast(`${files.length} bestand(en) uploaden…`);
      // Voortgang OP DE KNOP (28 sep 2026, audit mobiel): een gewone melding is in een open
      // venster onzichtbaar, dus een telefoonfoto van enkele MB uploadde seconden lang
      // zonder enig teken en mensen tikten nog eens. Knop uit tot klaar (finally).
      const knop = $('#f-addfile');
      const knopTekst = knop ? knop.textContent : '';
      if (knop) knop.disabled = true;
      let gelukt = 0; let mislukt = 0; let laatsteFout = '';
      try {
      for (const [nr, file] of files.entries()) {
        if (knop) knop.textContent = files.length > 1 ? `Uploaden ${nr + 1}/${files.length}…` : 'Uploaden…';
        try {
          const dataBase64 = await new Promise((resolve, reject) => {
            const fr = new FileReader();
            fr.onload = () => resolve(fr.result);
            fr.onerror = reject;
            fr.readAsDataURL(file);
          });
          const updated = await api(`/api/orders/${o.id}/attachments`, 'POST', { filename: file.name, mime: file.type, dataBase64 });
          o.attachments = updated.attachments || [];
          gelukt++;
        } catch (err) { mislukt++; laatsteFout = err.message || 'uploaden mislukt'; }
      }
      } finally {
        fileInput.value = '';
        if (knop) {
          knop.disabled = false;
          knop.textContent = gelukt && !mislukt ? 'Toegevoegd ✓' : knopTekst;
          if (gelukt && !mislukt) setTimeout(() => { if (knop.isConnected && !knop.disabled) knop.textContent = knopTekst; }, 1800);
        }
      }
      const grid = $('#f-attachgrid');   // kan weg zijn als het venster intussen dicht ging
      if (grid) { grid.innerHTML = attachmentsHTML(o.attachments); flash(grid); }
      ovFotoTeller(o);
      // Eerlijke melding: hier stond altijd "Toegevoegd", óók als élke upload faalde
      // (die foutmelding werd meteen overschreven).
      if (mislukt) toast(gelukt ? `${gelukt} toegevoegd, ${mislukt} mislukt: ${laatsteFout}` : `Uploaden mislukt: ${laatsteFout}`, true);
      else toast(gelukt === 1 ? 'Toegevoegd' : `${gelukt} bestanden toegevoegd`);
      loadBoard();
    };
  }

  $('#f-cancel').onclick = closeModal;
  // Beginstand van het formulier (28 sep 2026, audit pc/functies): bij Opslaan gaan
  // ALLEEN de velden mee die de gebruiker echt wijzigde — voorheen ging alles mee en
  // zette een gewone Opslaan de status/notitie/klantgegevens die een collega of de
  // monteur intussen had aangepast stil terug. `basis` (de waarde die dit venster
  // zag) laat de server per veld een conflict herkennen (409).
  const leesForm = () => ({
    status: $('#f-status')?.value ?? '',
    notes: $('#f-notes')?.value ?? '',
    title: $('#f-title')?.value ?? '',
    monteurId: $('#f-monteur')?.value || null,
    price: $('#f-price')?.value ?? '',
    source: $('#modal [data-source]')?.value || 'Handmatig',
    urgent: $('#f-urgent')?.checked || false,
    cc: { name: $('#f-ccname')?.value ?? '', phone: $('#f-ccphone')?.value ?? '', email: $('#f-ccemail')?.value ?? '', address: $('#f-ccaddress')?.value ?? '' },
  });
  const begin = leesForm();
  $('#f-save').onclick = (e) => eenKeer(e.currentTarget, async () => {
    // "Opslaan en doorgaan" (vraag bij een vervolgknop): alleen als déze opslag slaagt.
    const vervolgNaOpslaan = _naOpslaanVervolg; _naOpslaanVervolg = '';
    // Monteur: verplichte notitie voordat een opdracht naar offerte/afgerond/geannuleerd gaat.
    const noteRequired = noteRequiredKeys();
    if (isMonteur && o && $('#f-status').value !== o.status && noteRequired.includes($('#f-status').value) && !($('#f-notes').value || '').trim()) {
      toast('Vul eerst een notitie in (wat is er gedaan/afgesproken) voordat je deze status kiest.', true);
      ovNaarVeld('#f-notes');
      return;
    }
    const nu = leesForm();
    const payload = {};
    const basis = {};
    // Veld meesturen: nieuwe kaart altijd, bestaande alleen bij wijziging (+ basis).
    const zet = (k, waarde, was, wasOpServer) => {
      if (o && waarde === was) return;
      payload[k] = waarde;
      if (o) basis[k] = wasOpServer ?? null;
    };
    zet('status', nu.status, begin.status, o?.status);
    zet('notes', nu.notes, begin.notes, o?.notes);
    if (o && $('#f-merk') && $('#f-merk').value !== (o.merk || '')) payload.merk = $('#f-merk').value;
    if (o && $('#f-annuleer') && nu.status === 'geannuleerd' && $('#f-annuleer').value !== ((o.annulering && o.annulering.reden) || '')) payload.annuleerReden = $('#f-annuleer').value;
    // Afspraakvelden ALLEEN meesturen als ze echt gewijzigd zijn (audit 18 aug): de
    // server ziet een meegestuurde afspraak als "afspraak gezet" en draaide dan bij
    // elke gewone opslag opnieuw de bevestiging + monteur-dispatch.
    const apptNu = $('#f-appt').value || null;
    const apptWas = o?.appointmentAt ? o.appointmentAt.slice(0, 16) : null;
    zet('appointmentAt', apptNu, apptWas, o?.appointmentAt);
    const apptEindNu = $('#f-appt-end') ? ($('#f-appt-end').value || null) : null;
    const apptEindWas = o?.appointmentEndAt ? o.appointmentEndAt.slice(0, 16) : null;
    zet('appointmentEndAt', apptEindNu, apptEindWas, o?.appointmentEndAt);
    // Titel: bij een NIEUWE kaart altijd meesturen — ook voor de gekoppelde monteur
    // (noodroute). Die zat voorheen achter canWrite, waardoor de monteur op Opslaan
    // altijd "Titel verplicht" kreeg en nooit een kaart kon maken (audit 16 sep 2026).
    if (!o || canWrite) zet('title', nu.title, begin.title, o?.title);
    if (canWrite) {
      zet('monteurId', nu.monteurId, begin.monteurId, o?.monteurId);
      zet('price', nu.price, begin.price, o?.price);
      zet('source', nu.source, begin.source, o?.source);
      zet('urgent', nu.urgent, begin.urgent, !!o?.urgent);
    }
    let klantFout = '';   // mislukte klant-update onthouden: nooit "Opgeslagen" liegen
    try {
      if (o) {
        // Klantgegevens op de kaart bewerkt? Dan gaan ALLEEN de gewijzigde velden naar
        // order.intake (de gegevens van déze aanvraag, die de monteur krijgt) ÉN naar
        // het klantrecord. Niets gewijzigd = geen van beide aanraken (WET 3: nooit
        // stil overschrijven — voorheen ging het klantrecord bij elke Opslaan als
        // intake mee en verdween het aanvraag-adres; 28 sep 2026).
        // Ook de MONTEUR mag de contactgegevens van zijn eigen klant bijwerken (server
        // staat dat sinds 17 aug toe) — hij moet een e-mailadres kunnen invullen om te
        // factureren. Alleen de intake-kopie op de kaart blijft aan kantoor.
        const cp = {};
        if (o.customer) for (const k of ['name', 'phone', 'email', 'address']) if (nu.cc[k] !== begin.cc[k]) cp[k] = nu.cc[k];
        const klantGewijzigd = Object.keys(cp).length > 0;
        if (canWrite && klantGewijzigd) payload.intake = { ...cp };
        if (!Object.keys(payload).length && !klantGewijzigd) { modalSchoon(); closeModal(); toast('Geen wijzigingen'); return; }
        if (Object.keys(payload).length) {
          try {
            const bijgewerkt = await api(`/api/orders/${o.id}`, 'PATCH', { ...payload, basis });
            const i = state.orders.findIndex((x) => x.id === o.id); if (i >= 0 && bijgewerkt && bijgewerkt.id) state.orders[i] = bijgewerkt;
          } catch (err) {
            if (err.status === 409 || /intussen door iemand anders gewijzigd/.test(err.message || '')) {
              if (confirm(`${err.message}\n\nVenster nu herladen met de nieuwste versie? (Annuleren = blijven: je getypte tekst blijft staan, en nogmaals Opslaan overschrijft dan bewust de wijziging van de ander.)`)) { modalSchoon(); closeModal(); openOrderVers(o.id); }
              // Blijven: neem de huidige serverwaarden als nieuwe basis, anders gaf elke
              // volgende Opslaan opnieuw 409 en kon je alleen nog herladen (tekst kwijt).
              else if (err.data && err.data.huidig) Object.assign(o, err.data.huidig);
              return;
            }
            throw err;
          }
        }
        // Het klantrecord kan apart mislukken (bv. geen recht op Klanten, of een
        // serverfout). Die fout werd hier stil weggegooid en het scherm zei tóch
        // "Opgeslagen" — de gebruiker dacht dat de gegevens klopten terwijl ze weg
        // waren. De kaart zelf slaan we wél gewoon op, maar we melden het eerlijk.
        if (o.customer && klantGewijzigd) {
          try { await api(`/api/customers/${o.customer.id}`, 'PATCH', cp); }
          catch (err) { klantFout = err.message || 'klantgegevens niet opgeslagen'; }
        }
      } else {
        payload.customerName = $('#f-cname').value;
        payload.customerPhone = $('#f-cphone').value;
        payload.customerEmail = $('#f-cemail').value;
        payload.customerAddress = $('#f-caddress').value;
        if (!payload.title) return toast('Titel verplicht', true);
        if (!payload.customerName && !payload.customerPhone) return toast('Klantnaam of telefoon verplicht', true);
        await api('/api/orders', 'POST', payload);
      }
      // Ging de klant-update mis? Dan blijft het scherm open (je typwerk blijft staan)
      // en zie je de échte foutmelding van de server i.p.v. "Opgeslagen".
      if (klantFout) { toast('Opdracht opgeslagen, maar de klantgegevens NIET: ' + klantFout, true); loadBoard(); return; }
      modalSchoon(); closeModal(); toast('Opgeslagen'); loadBoard();
      if (o && vervolgNaOpslaan) {
        // Verse opdracht openen (met wat net is opgeslagen) en de gekozen knop indrukken.
        await openOrderVers(o.id);
        const knop = document.querySelector(vervolgNaOpslaan);
        if (knop) knop.click();
      }
    } catch (err) { toast(err.message, true); }
  });
  if (o && canWrite) $('#f-delete').onclick = async () => {
    if (!confirm('Opdracht verwijderen?')) return;
    try { await api(`/api/orders/${o.id}`, 'DELETE'); closeModal(); loadBoard(); toastUndo('Verwijderd', () => restoreOrders([o.id])); }
    catch (err) { toast(err.message, true); }
  };
}

// ---------- Inbox / reviews ----------
async function refreshInboxBadge() {
  try {
    const stats = await api('/api/stats');
    const n = stats.pendingReviews;
    const badge = $('#inboxBadge');
    if (badge) { badge.textContent = n; badge.hidden = n === 0; }
    const bn = $('#bnInboxBadge');
    if (bn) { bn.textContent = n; bn.hidden = n === 0; }
  } catch {}
}

const INBOX_PAGE = 60; // aantal berichten per keer renderen (voorkomt vastlopen)
let _lastInboxHtml = '';   // laatst getekende inbox, om nutteloos hertekenen te herkennen
// Getypte, nog niet verwerkte correcties per bericht|veld. Bij het verlaten van de pagina
// (verversen) gaan ze naar sessionStorage en komen ze daarna terug.
const _inboxGetypt = new Map();
try {
  const b = JSON.parse(sessionStorage.getItem('ksInboxGetypt') || 'null'); sessionStorage.removeItem('ksInboxGetypt');
  if (b && Date.now() - b.at < 15 * 60000 && Array.isArray(b.lijst)) for (const x of b.lijst) if (x && x.sleutel) _inboxGetypt.set(x.sleutel, x);
} catch { /* niets terug te zetten */ }
// Wat nu in de lijst staat opnieuw meten en onthouden (vóór de lijst wordt vervangen).
function inboxOnthoudGetypt(list, filter) {
  if (!list) return;
  const inBeeld = new Set($$('.review', list).map((r) => r.dataset.id));
  for (const k of [..._inboxGetypt.keys()]) if (inBeeld.has(k.split('|')[0])) _inboxGetypt.delete(k);
  for (const x of invoerSnapshot(list)) _inboxGetypt.set(x.sleutel, { ...x, filter: state._inboxVorigFilter || filter });
}
window.addEventListener('pagehide', () => {
  try {
    inboxOnthoudGetypt($('#reviewList'), $('#inboxFilter')?.value || 'pending');
    if (_inboxGetypt.size) sessionStorage.setItem('ksInboxGetypt', JSON.stringify({ at: Date.now(), lijst: [..._inboxGetypt.values()] }));
  } catch { /* geen opslag */ }
});
async function loadInbox(append = false) {
  append = append === true; // als change-handler krijgt hij een Event mee — dat is géén "Toon meer"
  const filter = $('#inboxFilter')?.value || 'pending';
  // "TOON MEER" BLIJFT STAAN (28 sep 2026, audit): een verversing haalde altijd weer
  // alleen de eerste 60 op — na "Toon meer" klapte de lijst bij elke wijziging terug
  // en sprong je duizenden pixels omhoog. Nu: evenveel ophalen als er al stonden
  // (zelfde filter; de server begrenst op 500). Ander filter = weer bij 60 beginnen.
  const alGetoond = state._inboxFilterVan === filter ? (state._inboxOffset || 0) : 0;
  state._inboxFilterVan = filter;
  if (!append) state._inboxOffset = 0;
  const offset = state._inboxOffset || 0;
  const limit = append ? INBOX_PAGE : Math.min(500, Math.max(INBOX_PAGE, alGetoond));
  const resp = await api(`/api/reviews?status=${filter}&limit=${limit}&offset=${offset}`);
  const reviews = resp.items || [];
  const total = resp.total || reviews.length;
  // Eigen teller op "Geen aanvraag" (punt 13): zichtbaar in de keuzelijst, ook vanaf
  // Te controleren — zo verdwijnt een verkeerd ingedeelde klantmail niet geruisloos.
  if (!append) {
    api('/api/reviews?status=overige&limit=1').then((r) => {
      const opt = $('#inboxFilter option[value="overige"]');
      if (opt) opt.textContent = `Geen aanvraag (geklets, leveranciers)${r?.total ? ` · ${r.total}` : ''}${r?.onvolledig ? ` · ${r.onvolledig} onvolledig` : ''}`;
      // Melding bovenaan Te controleren: onvolledige DRS-berichten (4 okt 2026).
      let ban = $('#inboxOnvolledig');
      const tonen = r?.onvolledig && ($('#inboxFilter')?.value || 'pending') !== 'overige';
      if (!tonen) { if (ban) ban.remove(); return; }
      if (!ban) { ban = document.createElement('div'); ban.id = 'inboxOnvolledig'; ban.className = 'inbox-onvolledig'; $('#reviewList')?.before(ban); }
      ban.innerHTML = `<span><strong>${r.onvolledig} onvolledig${r.onvolledig === 1 ? '' : 'e'} bericht${r.onvolledig === 1 ? '' : 'en'} uit de opdracht-groep</strong> — staat bij "Geen aanvraag" (geen opdracht gemaakt). Even controleren of het toch een klus is.</span><button type="button" class="btn btn-sm" id="inboxOnvolledigBtn">Bekijken</button>`;
      $('#inboxOnvolledigBtn').onclick = () => { const f = $('#inboxFilter'); if (f) { f.value = 'overige'; loadInbox(); } };
    }).catch(() => {});
  }
  state._inboxOffset = offset + reviews.length;
  const list = $('#reviewList');
  const bulkBar = $('#bulkBar');
  // Bulk-balk en "alle geklets afwijzen"-knop alleen tonen wanneer relevant.
  if (bulkBar && state.me.role !== 'monteur') bulkBar.hidden = reviews.length === 0;
  // Op de prullenbak-weergave verbergen we approve/afwijs-acties; toon evt. 'legen'.
  const inTrash = filter === 'rejected';
  // "Accepteer boven drempel" werkt alleen op Te controleren — dus ook alleen dáár
  // tonen (op Overige leek de knop niets te doen terwijl hij elders kaarten maakte).
  ['#bulkApproveBtn', '#bulkApprovePct', '#bulkRejectBtn', '#rejectAllOverigeBtn', '#rejectAllPendingBtn'].forEach((sel) => { const e = $(sel); if (e) e.style.display = inTrash ? 'none' : (sel.includes('Overige') ? (filter === 'overige' ? '' : 'none') : (sel.includes('Pending') || sel.includes('Approve')) ? (filter === 'pending' ? '' : 'none') : ''); });
  if ($('#emptyRejectedBtn')) $('#emptyRejectedBtn').style.display = (inTrash && hasPerm('inbox')) ? '' : 'none';
  if ($('#selectAll')) $('#selectAll').checked = false;
  // Mobiel: bulkbalk ingeklapt achter één knop (keuze eigenaar 16 sep) — je scrolde
  // anders bij elk bezoek eerst langs 400 px knoppen.
  const bb = $('#bulkBar');
  if (bb && !bb.querySelector('.bulk-toggle')) {
    const tg = document.createElement('button'); tg.type = 'button'; tg.className = 'btn btn-sm bulk-toggle'; tg.textContent = 'Bulk-acties';
    tg.onclick = () => { bb.classList.toggle('open'); tg.textContent = bb.classList.contains('open') ? 'Bulk-acties verbergen' : 'Bulk-acties'; };
    bb.prepend(tg);
  }
  updateBulkCount();
  if (!append && !reviews.length) {
    if (bulkBar) bulkBar.hidden = true;
    // Ook bij een LEEG filter eerst onthouden wat er in de vorige lijst was getypt (anders was
    // een correctie weg zodra je even naar een leeg filter keek).
    inboxOnthoudGetypt(list, filter); state._inboxVorigFilter = filter;
    _lastInboxHtml = ''; // anders zou een latere verversing de oude lijst als 'ongewijzigd' zien
    list.innerHTML = filter === 'rejected'
      ? '<div class="empty">De inbox-prullenbak is leeg.</div>'
      : filter === 'overige'
      ? '<div class="empty">Niets bij "Geen aanvraag" — geen geklets of leveranciersmail.</div>'
      : '<div class="empty">Geen berichten om te controleren. Goed bezig!</div>';
    inboxLijstTeken();   // lege lijst: de indeling lijst + bericht gaat uit
    return;
  }
  // Selectie leeft in inboxSel (Set) en wordt in reviewHTML als checked teruggezet —
  // zoals boardSel op het bord (audit 16 sep: 12 vinkjes weg bij één nieuw bericht).
  const rowsHTML = reviews.map(reviewHTML).join('');
  // Niets veranderd? Dan de lijst met rust laten. Anders werd de inbox bij élke
  // achtergrondwijziging opnieuw opgebouwd: half ingetypte klantcorrecties weg,
  // "Toon meer" weer dichtgeklapt en het scherm dat zichtbaar verspringt.
  const inboxVinger = `${filter}\n${rowsHTML}`;
  if (!append && inboxVinger === _lastInboxHtml && list.children.length) return;
  // Lijst + bericht (pc): daar schuift niet de pagina maar het bericht-vlak zelf. Onthoud waar
  // de gebruiker in het open bericht was, zodat een verversing hem niet naar boven gooit.
  const splitActief = !!($('#inboxSplit')?.classList.contains('aan') && $('#inboxLijst') && $('#inboxLijst').offsetParent !== null);
  const berichtScroll = splitActief ? list.scrollTop : 0; const openWas = state._inboxOpen;
  if (!append) _lastInboxHtml = inboxVinger;
  if (append) {
    // Vingerafdruk bijwerken i.p.v. wissen: anders tekende de volgende verversing
    // altijd opnieuw (en klapte de lijst terug).
    $('#inboxMoreWrap')?.remove(); list.insertAdjacentHTML('beforeend', rowsHTML);
    _lastInboxHtml = _lastInboxHtml ? _lastInboxHtml + rowsHTML : '';
  } else {
    // Leespositie vasthouden: het bovenste zichtbare bericht blijft op dezelfde plek
    // staan, ook als er bovenaan een nieuw bericht bij komt (Safari kent geen
    // scroll-anchoring; alle elementen zijn na het vervangen nieuw).
    let anker = null;
    if (!splitActief && window.scrollY > 0) {   // in de lijst+bericht-indeling zijn de andere berichten verborgen
      for (const el of list.querySelectorAll('.review')) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 60) { anker = { id: el.dataset.id, top: r.top }; break; }
      }
    }
    // Correcties in ándere berichten niet weggooien — ook niet als je even een ander filter
    // bekijkt (dan staat het bericht tijdelijk niet in beeld; _inboxGetypt onthoudt het).
    inboxOnthoudGetypt(list, filter);
    list.innerHTML = rowsHTML;
    invoerTerugzetten(list, [..._inboxGetypt.values()]);
    // Bericht weg uit hetzelfde filter (goedgekeurd/afgewezen)? Dan hoeft zijn correctie niet bewaard.
    for (const [k, x] of [..._inboxGetypt]) if (x.filter === filter && !list.querySelector(`.review[data-id="${CSS.escape(k.split('|')[0])}"]`)) _inboxGetypt.delete(k);
    state._inboxVorigFilter = filter;
    if (anker) {
      const terug = list.querySelector(`.review[data-id="${CSS.escape(anker.id)}"]`);
      if (terug) { const d = terug.getBoundingClientRect().top - anker.top; if (Math.abs(d) > 1) window.scrollTo(0, window.scrollY + d); }
    }
  }
  reviews.forEach((r) => bindReview(r));
  if (!append) for (const sid of [...inboxSel]) if (!reviews.some((r) => r.id === sid)) inboxSel.delete(sid); // verwerkte items uit de selectie
  $$('.r-select').forEach((c) => c.addEventListener('change', () => { if (c.checked) inboxSel.add(c.dataset.id); else inboxSel.delete(c.dataset.id); updateBulkCount(); }));
  // "Toon meer"-knop als er nog berichten resteren.
  const shown = state._inboxOffset || 0;
  if (shown < total) {
    list.insertAdjacentHTML('beforeend', `<div id="inboxMoreWrap" style="text-align:center;margin:14px 0"><button class="btn" id="inboxMore">Toon meer (${total - shown} van ${total} resterend)</button></div>`);
    $('#inboxMore').onclick = () => loadInbox(true);
  }
  inboxLijstTeken();
  if (splitActief && berichtScroll && state._inboxOpen === openWas) list.scrollTop = berichtScroll;
}

// INBOX ALS LIJST + BERICHT (ontwerp nov 2026). De berichten zelf (met hun velden en knoppen)
// blijven precies zoals ze waren in #reviewList; links komt een korte lijst en op de pc is
// alleen het gekozen bericht in beeld. Op de telefoon verandert er niets (alles onder elkaar).
function inboxKortTijd(iso) {
  const d = new Date(iso); if (!iso || Number.isNaN(d.getTime())) return '';
  const nu = new Date(); const zelfdeDag = d.toDateString() === nu.toDateString();
  return zelfdeDag ? d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
}
function inboxKies(id, { scroll = true } = {}) {
  const list = $('#reviewList'); if (!list) return;
  const rijen = $$('.review', list); if (!rijen.length) return;
  const doel = rijen.find((r) => r.dataset.id === id) || rijen[0];
  state._inboxOpen = doel.dataset.id;
  rijen.forEach((r) => r.classList.toggle('open', r === doel));
  $$('#inboxLijst .il-item').forEach((b) => { const aan = b.dataset.id === state._inboxOpen; b.classList.toggle('on', aan); b.setAttribute('aria-selected', aan ? 'true' : 'false'); });
  if (scroll && $('#inboxSplit')?.classList.contains('aan')) list.scrollTop = 0;
}
function inboxLijstTeken() {
  const split = $('#inboxSplit'); const lijst = $('#inboxLijst'); const list = $('#reviewList');
  if (!split || !lijst || !list) return;
  const rijen = $$('.review', list);
  split.classList.toggle('aan', rijen.length > 0);
  if (!rijen.length) { lijst.innerHTML = ''; return; }
  const meer = $('#inboxMore', list);
  // Leespositie in de lijst vasthouden: komt er bovenaan een bericht bij, dan blijft het
  // bovenste zichtbare bericht op dezelfde plek staan (anders sprong de lijst naar boven).
  let anker = null;
  if (lijst.scrollTop > 0) {
    const boven = lijst.getBoundingClientRect().top;
    for (const el of lijst.querySelectorAll('.il-item')) { const r = el.getBoundingClientRect(); if (r.bottom > boven + 4) { anker = { id: el.dataset.id, afstand: r.top - boven }; break; } }
  }
  lijst.innerHTML = rijen.map((r) => {
    const d = r.dataset; const vink = $('.r-select', r);
    return `<div class="il-item" role="option" tabindex="0" data-id="${esc(d.id)}">
      ${vink && state.me.role !== 'monteur' ? `<input type="checkbox" class="il-vink" aria-label="Selecteren" ${vink.checked ? 'checked' : ''}>` : ''}
      <span class="il-stip" style="background:${esc(d.ilKleur || '#667085')}" aria-hidden="true"></span>
      <span class="il-midden"><span class="il-naam">${esc(d.ilNaam || 'Onbekend')}${d.ilPlaats ? ` <span class="il-plaats">· ${esc(d.ilPlaats)}</span>` : ''}</span><span class="il-tekst">${esc(d.ilTekst || '')}</span></span>
      <span class="il-rechts"><span>${esc(d.ilBron || '')}</span><span>${esc(inboxKortTijd(d.ilTijd))}</span></span></div>`;
  }).join('') + (meer ? `<div class="il-meer"><button type="button" class="btn btn-sm" id="inboxMoreLijst">${esc(meer.textContent)}</button></div>` : '');
  if (anker) {
    const terug = lijst.querySelector(`.il-item[data-id="${CSS.escape(anker.id)}"]`);
    if (terug) lijst.scrollTop += (terug.getBoundingClientRect().top - lijst.getBoundingClientRect().top) - anker.afstand;
  }
  if (!lijst.dataset.gebonden) {
    lijst.dataset.gebonden = '1';
    lijst.addEventListener('click', (e) => {
      if (e.target.closest('#inboxMoreLijst')) { $('#inboxMore')?.click(); return; }
      const item = e.target.closest('.il-item'); if (!item) return;
      const vink = e.target.closest('.il-vink');
      if (vink) {   // vinkje in de lijst = het vinkje van het bericht zelf (bulk-acties werken daarop)
        const echte = $(`#reviewList .review[data-id="${CSS.escape(item.dataset.id)}"] .r-select`);
        if (echte) { echte.checked = vink.checked; echte.dispatchEvent(new Event('change', { bubbles: true })); }
        return;
      }
      inboxKies(item.dataset.id);
    });
    lijst.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('il-item')) { e.preventDefault(); inboxKies(e.target.dataset.id); } });
  }
  inboxKies(state._inboxOpen, { scroll: false });
}

function selectedReviewIds() {
  return $$('.r-select:checked').map((c) => c.dataset.id);
}
function updateBulkCount() {
  const n = selectedReviewIds().length;
  const el = $('#bulkCount'); if (el) el.textContent = n ? `${n} geselecteerd` : '';
}

function reviewHTML(r) {
  const s = r.suggestion || {};
  const m = r.message || {};
  const conf = Math.round((s.confidence || 0) * 100);
  const monteurOpts = '<option value="">— monteur later —</option>' + state.monteurs.map((mo) => `<option value="${mo.id}">${esc(mo.name)}</option>`).join('');
  const defaultSource = r.drsBron ? 'DRS e-mail' : r.channel === 'whatsapp' ? 'Keyservice WhatsApp' : r.channel === 'email' ? 'Keyservice e-mail' : 'Handmatig';
  // Voor de lijst links (ontwerp nov 2026): wie, waar het over gaat, via welke weg en wanneer.
  const ilNaam = (s.customerName || m.sender || 'Onbekend').trim();
  const ilPlaats = ((s.customerAddress || '').match(/\b\d{4}\s?[A-Z]{2}\s+([^,]+)$/i) || (s.customerAddress || '').match(/,\s*([^,\d][^,]*)$/) || [])[1] || '';
  const ilTekst = (s.problem || m.subject || m.body || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const ilBron = m.group ? 'groep' : r.channel === 'whatsapp' ? 'WhatsApp' : r.channel === 'email' ? (/website/i.test(m.mailbox || '') ? 'Website' : 'E-mail') : 'Handmatig';
  return `
    <div class="review" data-id="${r.id}" data-il-naam="${esc(ilNaam)}" data-il-plaats="${esc(ilPlaats.trim())}" data-il-tekst="${esc(ilTekst)}" data-il-bron="${esc(ilBron)}" data-il-tijd="${esc(m.receivedAt || '')}" data-il-kleur="${esc(statusColor(s.status))}" data-il-zeker="${conf}" style="border-left-color:${esc(statusColor(s.status))}"> <div class="review-top"> <div> <label class="bulk-check" style="margin-right:8px"><input type="checkbox" class="r-select" data-id="${r.id}" ${inboxSel.has(r.id) ? 'checked' : ''}></label><strong>${sourceIcon(r.channel)} ${esc(m.sender || 'Onbekend')}</strong> ${m.group ? `<span class="chip src-groep">${icon('users', 13)} ${esc(m.group)}</span>` : ''}${m.mailbox ? `<span class="chip" title="Bron/route waarlangs dit binnenkwam">${icon('mail', 12)} ${esc(m.mailbox)}</span>` : ''}${r.knownCustomer ? `<span class="chip" style="background:#e7f0fe;color:#1d4ed8" title="Afzender herkend op telefoonnummer/e-mailadres">${icon('user', 12)} Bekende klant: ${esc(r.knownCustomer.name || 'zonder naam')}${r.knownCustomer.openOrderTitle ? ` — open opdracht: ${esc(r.knownCustomer.openOrderTitle)}` : ''}</span>` : ''}${r.autoOvergeslagen ? `<span class="chip" style="background:#fef3c7;color:#92400e" title="Waarom dit bericht niet automatisch een opdracht werd">Niet automatisch: ${esc(r.autoOvergeslagen)}</span>` : ''}${r.onvolledigeOpdracht && r.status === 'overige' ? `<span class="chip chip-onvolledig" title="Bericht uit de opdracht-groep met een deel van de klantgegevens — geen opdracht gemaakt">Onvolledige opdracht? Controleer</span>` : ''}
          <div class="muted small">${esc(m.subject || '')} · ${fmtDate(m.receivedAt)}</div> </div> <div class="small muted" style="text-align:right">AI-zekerheid ${conf}%<br> <span class="confidence"><div style="width:${conf}%;background:${conf>=70?'#10b981':conf>=40?'#f59e0b':'#ef4444'}"></div></span> <div class="muted small">${s.engine && s.engine !== 'regels' ? 'AI: ' + esc(s.engine) : ''}</div> </div> </div> ${s.aiNotOrder ? '<div class="not-order-warn">⚠ AI denkt dat dit GEEN klantopdracht is (bv. incasso/leverancier/reclame)</div>' : ''} <div class="review-msg">${esc(m.body || '')}</div> ${m.attachments && m.attachments.length ? `<div class="attach-grid" style="margin:8px 0">${attachmentsHTML(m.attachments)}</div>` : ''} <div class="small"><strong>AI herkende:</strong> ${esc(s.reasoning || '')}${s.aiStatus && s.aiStatus !== s.status ? ` <em>(AI-categorie: ${esc(statusLabel(s.aiStatus))})</em>` : ''}</div> <div class="review-actions r-velden"> <label class="small" style="margin:0">Kolom<select class="r-status" style="margin-top:3px">${statusOptionsHTML(s.status)}</select></label> <label class="small" style="margin:0">Klant<input class="r-cname" value="${esc(s.customerName || '')}" style="margin-top:3px"></label> <label class="small" style="margin:0">Telefoon<input class="r-cphone" value="${esc(s.customerPhone || '')}" style="margin-top:3px"></label> <label class="small" style="margin:0">E-mail<input class="r-cemail" value="${esc(s.customerEmail || '')}" style="margin-top:3px"></label> <label class="small" style="margin:0">Adres<input class="r-caddress" value="${esc(s.customerAddress || '')}" style="margin-top:3px"></label> <label class="small" style="margin:0">Herkomst${sourceSelect(defaultSource, 'r-source')}</label> <label class="small" style="margin:0">Monteur<select class="r-monteur" style="margin-top:3px">${monteurOpts}</select></label> </div> <label class="small" style="margin:10px 0 0">Probleem / omschrijving<textarea class="r-problem" rows="2" style="margin-top:3px">${esc(s.problem || '')}</textarea></label> <div class="review-actions" style="margin-top:10px">${r.status === 'rejected'
      ? `<button class="btn r-restore">${icon('reply', 14)} Terugzetten</button>${hasPerm('inbox') ? '<button class="btn btn-danger r-perm">Definitief verwijderen</button>' : ''}`
      : `<button class="btn r-reply">${icon('reply', 14)} Snel antwoord</button> <button class="btn btn-success r-approve">Goedkeuren</button> <button class="btn btn-danger r-reject">Afwijzen</button>`} </div> </div>`;
}

function bindReview(r) {
  const el = $(`.review[data-id="${r.id}"]`);
  bindSourceSelect($('[data-source]', el));
  // Prullenbak-acties (afgewezen berichten)
  const restoreBtn = $('.r-restore', el);
  if (restoreBtn) restoreBtn.onclick = async () => {
    try { await api(`/api/reviews/${r.id}/restore`, 'POST'); toast('Teruggezet naar Te controleren'); loadInbox(); refreshInboxBadge(); }
    catch (err) { toast(err.message, true); }
  };
  const permBtn = $('.r-perm', el);
  if (permBtn) permBtn.onclick = async () => {
    if (!confirm('Definitief verwijderen? Dit kan niet ongedaan worden gemaakt.')) return;
    try { await api(`/api/reviews/${r.id}`, 'DELETE'); toast('Definitief verwijderd'); loadInbox(); }
    catch (err) { toast(err.message, true); }
  };
  if (!$('.r-approve', el)) return; // afgewezen-weergave: geen verdere knoppen
  // Dubbelklik-rem (28 sep 2026): de tweede klik gaf een rode "Al verwerkt" over de
  // echte melding heen.
  $('.r-approve', el).onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try {
      const r2 = await api(`/api/reviews/${r.id}/approve`, 'POST', {
        status: $('.r-status', el).value,
        customerName: $('.r-cname', el).value,
        customerPhone: $('.r-cphone', el).value,
        customerEmail: $('.r-cemail', el).value,
        customerAddress: $('.r-caddress', el).value,
        description: $('.r-problem', el).value,
        source: $('[data-source]', el).value,
        monteurId: $('.r-monteur', el).value || null,
      });
      // Eerlijk melden wat er gebeurde (punt 11): binnen het samenvoegvenster is de
      // aanvraag aan een BESTAANDE kaart gehangen — geen nieuwe kaart op het bord.
      const gehangen = r2?.review?.mergedIntoOrder;
      const kaartId = gehangen || r2?.order?.id;
      const openKaart = () => { goView('board'); setTimeout(() => openOrderModal(kaartId), 700); };
      if (gehangen) toastActie(`Toegevoegd aan bestaande opdracht "${(r2.order?.title || '').slice(0, 40)}" (zelfde klant, binnen het samenvoegvenster)`, 'Opdracht openen', openKaart);
      else toastActie('Opdracht aangemaakt', 'Opdracht openen', openKaart);
      loadInbox(); refreshInboxBadge();
    } catch (err) { toast(err.message, true); }
  });
  // 1-KLIK AFWIJZEN (keuze eigenaar 16 sep): direct weg, met "Ongedaan maken" en
  // "Reden toevoegen" in de melding. De reden was toch al optioneel.
  $('.r-reject', el).onclick = async () => {
    const knop = $('.r-reject', el); knop.disabled = true;
    try {
      await api(`/api/reviews/${r.id}/reject`, 'POST', {});
      toastRejected(r);
      loadInbox(); refreshInboxBadge();
    } catch (err) { toast(err.message, true); knop.disabled = false; }
  };
  $('.r-reply', el).onclick = () => openReplyModal({
    name: $('.r-cname', el).value,
    email: $('.r-cemail', el).value,
    phone: $('.r-cphone', el).value,
    channel: r.channel,
    title: r.suggestion?.title,
    thread: r.message ? [{ sender: r.message.sender, body: r.message.body, at: r.message.receivedAt, channel: r.channel }] : [],
  });
}

// ---------- Customers ----------
let _lastCustHtml = '';   // laatst getekende klantentabel (geknipper-vangrail, zoals het bord)
async function loadCustomers() {
  state._customers = await api('/api/customers');
  renderCustomers();
}
// Tekstvergelijking voor zoekvelden: gewoon "bevat", plus een variant zonder spaties
// zodat een postcode als "3911AB" ook "3911 AB" vindt (en andersom).
function txtHit(hay, q) {
  const h = String(hay || '').toLowerCase();
  if (h.includes(q)) return true;
  const strip = (s) => s.replace(/\s+/g, '');
  return strip(h).includes(strip(q));
}

function renderCustomers() {
  const q = ($('#customerSearch').value || '').toLowerCase().trim();
  // Zoekt op naam, telefoon, e-mail, notities én adres — inclusief PLAATS en POSTCODE,
  // ook als die alleen op de opdrachtkaarten staan (searchPlaces van de server).
  const list = (state._customers || []).filter((c) => !q
    || txtHit(`${c.name} ${c.phone} ${c.email} ${c.address || ''} ${c.notes || ''} ${c.searchPlaces || ''}`, q));
  const canWrite = state.me.role !== 'monteur';
  const lastCell = (c) => {
    if (!c.lastOrder) return '<span class="muted small">—</span>';
    const lo = c.lastOrder;
    const when = lo.at ? fmtDateShort(lo.at) : '';
    const col = statusColor(lo.status);
    return `<span class="cust-last" data-open="${esc(lo.id)}" title="${esc(lo.title)} — open opdracht">
      <span class="chip status-pill" style="color:${esc(col)};background:${esc(col)}1f;border-color:${esc(col)}66">${esc(lo.statusLabel)}</span>
      <span class="muted small" style="display:block;margin-top:2px">${esc(lo.title.slice(0, 28))}${when ? ' · ' + esc(when) : ''}</span></span>`;
  };
  const eurC = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
  const custHtml = `
    <table><thead><tr> <th>Naam</th><th>Type</th><th>Telefoon</th><th>Laatste status</th><th>Opdrachten</th><th title="Verzonden + betaalde facturen, incl. btw (offertes tellen niet mee)">Gefactureerd</th>${canWrite ? '<th></th>' : ''}
    </tr></thead><tbody> ${list.map((c) => `<tr> <td><strong class="cust-open" data-dossier="${esc(c.id)}" style="cursor:pointer;color:var(--accent)" title="Open het klantdossier (alles van deze klant op één scherm)">${esc(c.name)}</strong>${c.address ? `<div class="muted small">${esc(c.address)}</div>` : ''}${c.email ? `<div class="muted small">${esc(c.email)}</div>` : ''}</td> <td><span class="tag ${c.type === 'lead' ? 'lead' : 'klant'}">${c.type === 'lead' ? 'nog geen klant' : esc(c.type)}</span></td> <td>${esc(c.phone || '')}</td> <td>${lastCell(c)}</td> <td>${c.orderCount}${c.activeCount ? ` <span class="muted small">(${c.activeCount} actief)</span>` : ''}</td> <td>${c.invoiceCount ? `<span class="cust-invoiced">${eurC(c.invoicedTotal)}<div class="muted small">${c.invoiceCount} factuur${c.invoiceCount > 1 ? 'en' : ''}</div></span>` : '<span class="muted small">—</span>'}</td> ${canWrite ? `<td style="white-space:nowrap"><button class="btn btn-sm btn-primary" data-neworder="${c.id}">+ Opdracht</button> <button class="btn btn-sm" data-edit="${c.id}">Bewerk</button></td>` : ''}
    </tr>`).join('') || `<tr><td colspan="7" class="empty">Geen klanten</td></tr>`}
    </tbody></table>`;
  // Niets veranderd (ook het zoekfilter niet — dat zit in de HTML)? Dan de tabel met
  // rust laten (28 sep 2026): voorheen werd hij bij elke achtergrondwijziging volledig
  // vervangen en per rij opnieuw gekoppeld.
  const custEl = $('#customerList');
  if (custHtml === _lastCustHtml && custEl.children.length) return;
  _lastCustHtml = custHtml;
  custEl.innerHTML = custHtml;
  $$('[data-edit]').forEach((b) => b.onclick = () => openCustomerModal(state._customers.find((c) => c.id === b.dataset.edit)));
  $$('[data-neworder]').forEach((b) => b.onclick = () => openNewOrderForCustomer(state._customers.find((c) => c.id === b.dataset.neworder)));
  $$('.cust-open[data-dossier]').forEach((el) => { el.onclick = () => openCustomerDossier(el.dataset.dossier); const cel = el.closest('td'); if (cel) { cel.style.cursor = 'pointer'; cel.onclick = (e) => { if (!e.target.closest('button,a')) openCustomerDossier(el.dataset.dossier); }; } });
  $$('.cust-last[data-open]').forEach((el) => el.onclick = async () => {
    openOrderVers(el.dataset.open, { seen: true });
  });
}

// KLANTDOSSIER: alles van één klant op één scherm — gegevens, kaarten, facturen,
// omzet-totalen — met snelknoppen voor een nieuwe factuur/offerte/opdracht.
async function openCustomerDossier(custId) {
  try {
    const d = await api(`/api/customers/${custId}/dossier`);
    const c = d.customer;
    const eurD = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
    const canWrite = state.me.role !== 'monteur';
    // Status-badges in vaste kleurcodes (zoals een boekhoudpakket): in één oogopslag
    // zie je of een factuur nog open staat, betaald is of een offerte nog loopt.
    const badge = (txt, kleur) => `<span class="dos-badge" style="border:1px solid ${kleur};color:${kleur}">${esc(txt)}</span>`;
    const invBadges = (i) => {
      if (i.type === 'offerte') {
        return { concept: badge('Concept', '#8a93a3'), verzonden: badge('Verzonden', '#1d4ed8'), goedgekeurd: badge('Akkoord', '#0d7a43'), afgekeurd: badge('Afgewezen', '#b42318') }[i.status] || '';
      }
      if (i.status === 'betaald') return badge('Betaald', '#0d7a43');
      if (i.status === 'verzonden') return `${badge('Verzonden', '#0d7a43')}${badge('Nog niet betaald', '#b45309')}`;
      return badge('Concept', '#8a93a3');
    };
    const facturen = d.invoices.filter((i) => i.type !== 'offerte');
    const offertes = d.invoices.filter((i) => i.type === 'offerte');
    const sectie = (titel, aantal, inhoud) => `
      <div class="dos-card">
        <div class="dos-card-head">${esc(titel)}${aantal ? `<span class="dos-count">${aantal}</span>` : ''}</div>
        ${inhoud}
      </div>`;
    modal(`
      <h2 style="margin-bottom:14px">${icon('user', 16)} ${esc(c.name)}</h2>
      <div class="dos-top">
        <div class="dos-card dos-contact">
          <div style="font-size:17px;font-weight:600;color:var(--ink);margin-bottom:8px">${esc(c.name)}</div>
          ${c.address ? `<div class="muted" style="line-height:1.5">${esc(c.address)}</div>` : ''}
          <div style="margin-top:10px;display:flex;flex-direction:column;gap:5px">
            ${c.email ? `<div>${icon('mail', 13)} <a href="mailto:${esc(c.email)}" style="color:var(--accent);text-decoration:none">${esc(c.email)}</a></div>` : ''}
            ${c.phone ? `<div>${icon('phone', 13)} <a href="tel:${esc(c.phone)}" style="color:var(--accent);text-decoration:none">${esc(c.phone)}</a></div>` : ''}
            ${c.address ? `<div>${icon('pin', 13)} <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:none">Google Maps</a></div>` : ''}
          </div>
          ${c.notes ? `<div class="muted small" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line-soft,#e5e7eb)">${esc(c.notes)}</div>` : ''}
        </div>
        <div class="dos-card dos-kpi">
          <div class="dos-kpi-row"><span>Openstaand bedrag:</span><strong style="color:${d.totals.open ? '#b45309' : 'var(--ink)'}">${eurD(d.totals.open)}</strong></div>
          <div class="dos-kpi-row"><span>Totale omzet:</span><strong style="color:#0d7a43">${eurD(d.totals.paid)}</strong></div>
          <div class="dos-kpi-row"><span>Aantal facturen:</span><strong>${d.totals.invoiceCount}</strong></div>
          <div class="dos-kpi-row"><span>Aantal opdrachten:</span><strong>${d.totals.orders}</strong></div>
          ${d.totals.customerSince ? `<div class="dos-kpi-row"><span>Klant sinds:</span><strong>${fmtDateShort(d.totals.customerSince)}</strong></div>` : ''}
        </div>
      </div>

      <div class="dos-card" id="dos-ai" style="margin-bottom:12px">
        <div class="dos-card-head" style="display:flex;align-items:center;gap:8px">${icon('sparkles', 14)} AI-samenvatting
          <button class="btn btn-sm" id="dos-ai-btn" style="margin-left:auto">${c.aiSummary ? 'Vernieuwen' : 'Maak samenvatting'}</button>
        </div>
        <div id="dos-ai-body">${c.aiSummary ? `<div style="white-space:pre-wrap">${esc(c.aiSummary.text)}</div><div class="muted small" style="margin-top:6px">Gemaakt ${fmtDate(c.aiSummary.at)}</div>` : '<div class="muted small">Nog geen samenvatting — één klik en de AI vat alle opdrachten, facturen en gesprekken van deze klant samen.</div>'}</div>
      </div>

      ${sectie('Laatste facturen', facturen.length, facturen.length ? `
        <table class="dos-table"><thead><tr><th style="width:110px">Datum</th><th>Omschrijving</th><th style="text-align:right">Bedrag</th></tr></thead><tbody>
        ${facturen.slice(0, 8).map((i) => `<tr class="dos-row" data-inv="${esc(i.id)}">
          <td class="muted small">${fmtDateShort(i.sentAt || i.createdAt)}<div>${esc(i.number || '')}</div></td>
          <td>${esc(i.orderTitle || 'Factuur')}<div style="margin-top:3px">${invBadges(i)}</div></td>
          <td style="text-align:right;white-space:nowrap"><strong>${eurD(i.totalIncl)}</strong></td>
        </tr>`).join('')}</tbody></table>` : '<div class="dos-empty">Nog geen facturen</div>')}

      ${sectie('Laatste offertes', offertes.length, offertes.length ? `
        <table class="dos-table"><thead><tr><th style="width:110px">Datum</th><th>Omschrijving</th><th style="text-align:right">Bedrag</th></tr></thead><tbody>
        ${offertes.slice(0, 6).map((i) => `<tr class="dos-row" data-inv="${esc(i.id)}">
          <td class="muted small">${fmtDateShort(i.sentAt || i.createdAt)}<div>${esc(i.number || '')}</div></td>
          <td>${esc(i.orderTitle || 'Offerte')}<div style="margin-top:3px">${invBadges(i)}</div></td>
          <td style="text-align:right;white-space:nowrap"><strong>${eurD(i.totalIncl)}</strong></td>
        </tr>`).join('')}</tbody></table>` : '<div class="dos-empty">Nog geen offertes</div>')}

      ${sectie('Opdrachten', d.orders.length, d.orders.length ? `
        <table class="dos-table"><thead><tr><th style="width:110px">Datum</th><th>Opdracht</th><th style="text-align:right">Status</th></tr></thead><tbody>
        ${d.orders.slice(0, 10).map((o) => `<tr class="dos-row" data-order="${esc(o.id)}">
          <td class="muted small">${fmtDateShort(o.createdAt)}</td>
          <td>${esc(o.title)}${o.archivedWeek ? ' <span class="muted small">(archief)</span>' : ''}${o.appointmentAt ? `<div class="muted small">afspraak ${esc(String(o.appointmentAt).replace('T', ' ').slice(0, 16))}</div>` : ''}</td>
          <td style="text-align:right"><span class="dos-badge" style="border:1px solid ${esc(statusColor(o.status))};color:${esc(statusColor(o.status))}">${esc(statusLabel(o.status))}</span></td>
        </tr>`).join('')}</tbody></table>` : '<div class="dos-empty">Nog geen opdrachten</div>')}

      ${sectie('Laatste gesprekken', d.totals.messageCount, (d.berichten || []).length ? `
        <div style="max-height:220px;overflow-y:auto">${d.berichten.map((b) => `
          <div class="dos-msg" data-order="${esc(b.orderId)}">
            <div class="muted small">${b.outgoing ? icon('reply', 11) : sourceIcon(b.channel)} ${esc(b.outgoing ? 'Wij' : (b.sender || 'Klant'))} · ${fmtDate(b.at)} <span style="opacity:.7">· ${esc((b.orderTitle || '').slice(0, 28))}</span></div>
            <div style="margin-top:2px">${esc(b.body)}${b.body.length >= 180 ? '…' : ''}</div>
          </div>`).join('')}</div>` : '<div class="dos-empty">Nog geen gesprekken</div>')}

      <div class="modal-actions"><span></span><div class="right">
        <button class="btn" id="dos-invoice">+ Factuur</button>
        <button class="btn" id="dos-quote">+ Offerte</button>
        ${canWrite ? '<button class="btn" id="dos-order">+ Opdracht</button><button class="btn" id="dos-edit">Bewerken</button>' : ''}
        <button class="btn btn-primary" id="dos-close">Sluiten</button>
      </div></div>`);
    $('#dos-close').onclick = closeModal;
    // AI-samenvatting: één klik en de AI vat de hele klant samen (blijft bewaard).
    const aiBtn = $('#dos-ai-btn');
    if (aiBtn) aiBtn.onclick = async () => {
      aiBtn.disabled = true; aiBtn.textContent = 'AI leest alles…';
      try {
        const r = await api(`/api/customers/${custId}/summary`, 'POST', {});
        $('#dos-ai-body').innerHTML = `<div style="white-space:pre-wrap">${esc(r.summary.text)}</div><div class="muted small" style="margin-top:6px">Gemaakt ${fmtDate(r.summary.at)}</div>`;
        aiBtn.textContent = 'Vernieuwen';
      } catch (err) { toast(err.message, true); aiBtn.textContent = 'Opnieuw proberen'; }
      aiBtn.disabled = false;
    };
    const editBtn = $('#dos-edit'); if (editBtn) editBtn.onclick = () => openCustomerModal((state._customers || []).find((x) => x.id === custId) || c);
    const ordBtn = $('#dos-order'); if (ordBtn) ordBtn.onclick = () => openNewOrderForCustomer(c);
    $('#dos-invoice').onclick = (ev) => eenKeer(ev.currentTarget, async () => { try { const r = await api('/api/invoices', 'POST', { customerId: custId, type: 'factuur' }); openStandaloneInvoice((r.invoice || r).id); } catch (err) { toast(err.message, true); } });
    $('#dos-quote').onclick = (ev) => eenKeer(ev.currentTarget, async () => { try { const r = await api('/api/invoices', 'POST', { customerId: custId, type: 'offerte' }); openStandaloneInvoice((r.invoice || r).id); } catch (err) { toast(err.message, true); } });
    $$('.dos-row[data-order], .dos-msg[data-order]').forEach((el) => el.onclick = async () => {
      openOrderVers(el.dataset.order, { seen: true });
    });
    $$('.dos-row[data-inv]').forEach((el) => el.onclick = () => openStandaloneInvoice(el.dataset.inv));
  } catch (err) { toast(err.message, true); }
}

// PLAK-OPDRACHT (noodroute): kopieer het DRS-bericht uit WhatsApp, plak het hier, en
// het CRM haalt de klantgegevens eruit en maakt direct een kaart. Gebouwd toen het
// bridge-nummer tijdelijk geblokkeerd was, maar ook daarna handig als vangnet.
function openPasteOrderModal() {
  modal(`
    <h2>Opdracht plakken</h2>
    <p class="muted small">Kopieer het hele bericht uit de WhatsApp-groep (met Naam, Adres, Woonplaats, Telefoon en Opmerkingen) en plak het hieronder. De kaart-titel begint automatisch met de plaatsnaam.</p>
    <label>WhatsApp-bericht <textarea id="po-text" rows="10" placeholder="Hallo Abdel Rafour. We sturen je de volgende klant...\n\nNaam: ...\nAdres: ...\nWoonplaats: ...\nTelefoon: ...\nOpmerkingen: ..."></textarea></label>
    <div class="modal-actions"><span></span><div class="right">
      <button class="btn" id="po-cancel">Annuleren</button>
      <button class="btn btn-primary" id="po-save">Maak opdracht</button>
    </div></div>`);
  $('#po-cancel').onclick = closeModal;
  $('#po-save').onclick = async () => {
    const text = $('#po-text').value.trim();
    if (!text) return toast('Plak eerst het bericht', true);
    const btn = $('#po-save'); btn.disabled = true; btn.textContent = 'Bezig…';
    const maak = async (force) => {
      const o = await api('/api/orders/paste', 'POST', force ? { text, force: true } : { text });
      closeModal(); toast(`Opdracht aangemaakt: ${o.title}`);
      await loadBoard();
      openOrderModal(o.id);
    };
    try { await maak(false); }
    catch (err) {
      // Staat deze opdracht er waarschijnlijk al (audit 16 okt)? Eerst laten zien, dan bewust kiezen.
      if (err.status === 409 && err.data?.dubbel) {
        const d = err.data.dubbel;
        if (confirm(`${err.message}\n\nToch een NIEUWE opdracht maken? (Twee opdrachten voor dezelfde klus = twee keer naar de monteur en twee keer een DRS-fee.)`)) {
          try { await maak(true); return; } catch (e2) { toast(e2.message, true); }
        } else if (d.soort === 'opdracht' && d.orderId && state.me?.role !== 'monteur') { closeModal(); openOrderVers(d.orderId); return; }
      } else toast(err.message, true);
      btn.disabled = false; btn.textContent = 'Maak opdracht';
    }
  };
}

// Maak een nieuwe opdracht voor een BESTAANDE klant (uit het klantenbestand).
function openNewOrderForCustomer(c) {
  if (!c) return;
  modal(`
    <h2>Nieuwe opdracht voor ${esc(c.name)}</h2>
    <p class="muted small">${esc(c.phone || '')}${c.email ? ' · ' + esc(c.email) : ''}${c.address ? ' · ' + esc(c.address) : ''}</p>
    <label>Titel <input id="no-title" placeholder="bv. Cilinderslot vervangen"></label>
    <div class="row"><label>Status <select id="no-status">${statusOptionsHTML()}</select></label><label>Herkomst ${sourceSelect('Handmatig')}</label></div>
    <label>Omschrijving <textarea id="no-desc" rows="3" placeholder="Wat moet er gebeuren?"></textarea></label>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="no-cancel">Annuleren</button><button class="btn btn-primary" id="no-save">Opdracht aanmaken</button></div></div>`);
  bindSourceSelect($('#modal [data-source]'));
  $('#no-cancel').onclick = closeModal;
  $('#no-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const title = $('#no-title').value.trim();
    if (!title) return toast('Titel verplicht', true);
    try {
      await api('/api/orders', 'POST', { title, status: $('#no-status').value, description: $('#no-desc').value, source: $('#modal [data-source]')?.value || 'Handmatig', customerId: c.id });
      modalSchoon(); closeModal(); toast('Opdracht aangemaakt'); goView('board');
    } catch (err) { toast(err.message, true); }
  });
}
// ---------- KLANTIMPORT (CSV/Excel) ----------
// Bestand kiezen -> voorbeeld + automatisch herkende kolommen -> zelf bijstellen ->
// importeren. Dedupe op e-mail/telefoon; bestaande klanten worden nooit overschreven.
const IMPORT_FIELD_LABELS = { skip: '— overslaan —', name: 'Naam', phone: 'Telefoon', email: 'E-mail', address: 'Adres', postcode: 'Postcode', city: 'Plaats', notes: 'Notities' };
// ---------- Foto's & video's beheren (schijfruimte makkelijk vrijmaken) ----------
// Toont ALLE bijlages (kaarten incl. prullenbak + losse inbox-berichten) op
// grootte gesorteerd, met vinkjes en een bulk-verwijderknop. Werkbon-hand-
// tekeningen worden door de server al buiten deze lijst gehouden.
function fmtBytes(n) {
  if (!n) return '0 KB';
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
  return Math.round(n / 1024) + ' KB';
}
async function openAttachmentManager() {
  modal(`
    <h2>${icon('paperclip', 16)} Foto's &amp; video's beheren</h2>
    <p class="muted small">Elke tegel is één bestand op de server. Staat een foto op meerdere plekken (opdracht, gesprek, los bericht), dan zie je "op 2 plekken" — verwijderen haalt hem overal weg. Werkbon-handtekeningen staan hier bewust niet bij, die blijven altijd bewaard.</p>
    <div id="am-schijf" class="muted small" style="margin:6px 0 8px"></div>
    <div id="am-toolbar" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0">
      <label style="margin:0"><input type="checkbox" id="am-all" style="width:auto"> Alles selecteren</label>
      <select id="am-filter" data-geen-wijziging style="max-width:240px">
        <option value="all">Alle bijlages</option>
        <option value="done">Alleen afgeronde/geannuleerde opdrachten</option>
        <option value="old14">Ouder dan 14 dagen</option>
        <option value="old30">Ouder dan 30 dagen</option>
        <option value="old60">Ouder dan 60 dagen</option>
        <option value="old90">Ouder dan 90 dagen</option>
        <option value="old180">Ouder dan 180 dagen</option>
        <option value="video">Alleen video's</option>
        <option value="los">Alleen losse berichten (geen opdracht)</option>
        <option value="missing">Kapotte verwijzingen (bestand ontbreekt)</option>
      </select>
      <span class="muted small" id="am-summary" style="margin-left:auto"></span>
    </div>
    <div id="am-grid" style="max-height:50vh;overflow-y:auto;border:1px solid var(--line-soft,#e5e7eb);border-radius:8px;padding:10px">Laden…</div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="am-cancel">Sluiten</button><button class="btn btn-danger" id="am-delete" disabled>Verwijder geselecteerde</button></div></div>`);
  $('#am-cancel').onclick = closeModal;
  let items = [];
  const selected = new Set();
  const zichtbaar = () => {
    const f = $('#am-filter').value;
    const m = /^old(\d+)$/.exec(f);
    const cutoff = m ? Date.now() - Number(m[1]) * 86400000 : 0;
    return items.filter((x) => {
      if (f === 'done') return ['afgerond', 'geannuleerd'].includes(x.orderStatus);
      if (m) return x.at && new Date(x.at).getTime() < cutoff;
      if (f === 'video') return x.kind === 'video';
      if (f === 'los') return !x.orderId;
      if (f === 'missing') return !!x.missing;
      return true;
    });
  };
  const updateSummary = () => {
    const sel = items.filter((x) => selected.has(x.id));
    const shown = zichtbaar();
    $('#am-summary').textContent = sel.length
      ? `${sel.length} geselecteerd — ${fmtBytes(sel.reduce((s, x) => s + (x.size || 0), 0))}`
      : `${shown.length} van ${items.length} bestand(en) — ${fmtBytes(shown.reduce((s, x) => s + (x.missing ? 0 : (x.size || 0)), 0))}`;
    $('#am-delete').disabled = sel.length === 0;
    $('#am-delete').textContent = sel.length ? `Verwijder ${sel.length} geselecteerde` : 'Verwijder geselecteerde';
  };
  const renderSchijf = (schijf) => {
    const el = $('#am-schijf'); if (!el) return;
    if (!schijf) { el.innerHTML = ''; return; }
    const delen = [];
    if (schijf.dubbeleBestanden) delen.push(`<strong>${schijf.dubbeleBestanden} dubbel(e) bestand(en)</strong> met identieke inhoud (${fmtBytes(schijf.dubbelBytes)})`);
    if (schijf.wees) delen.push(`${schijf.wees} weesbestand(en) zonder verwijzing (${fmtBytes(schijf.weesBytes)})`);
    if (schijf.ontbrekend) delen.push(`${schijf.ontbrekend} kapotte verwijzing(en) — bestand is al weg (filter "Kapotte verwijzingen")`);
    if (!delen.length) { el.innerHTML = `${icon('check', 12)} Geen dubbele of overbodige bestanden op de server.`; return; }
    const winst = (schijf.dubbelBytes || 0) + (schijf.weesBytes || 0);
    el.innerHTML = `${delen.join(' · ')}${winst && state.me?.role === 'admin' ? ` <button type="button" class="btn btn-sm btn-primary" id="am-dedupe" style="margin-left:6px">Opschonen — ${fmtBytes(winst)} vrijmaken</button>` : ''}`;
    const b = $('#am-dedupe');
    if (b) b.onclick = async () => {
      if (!confirm(`Dubbele bestanden samenvoegen en weesbestanden verwijderen (${fmtBytes(winst)})? Geen enkele opdracht raakt een foto kwijt: verwijzingen worden omgezet naar het bewaarde bestand.`)) return;
      b.disabled = true; b.textContent = 'Bezig…';
      try {
        const r = await api('/api/attachments/dedupe', 'POST', { wees: true });
        toast(`${r.dubbeleBestanden} dubbel(e) samengevoegd, ${r.wees?.n || 0} wees weg — ${fmtBytes(r.vrijgemaaktTotaal)} vrijgemaakt`);
        await laad();
      } catch (err) { toast(err.message, true); b.disabled = false; }
    };
  };
  const renderGrid = () => {
    const shown = zichtbaar();
    $('#am-grid').innerHTML = shown.length ? `<div class="attach-grid">${shown.map((x) => `
      <label class="am-item" style="position:relative;cursor:pointer;display:block">
        <input type="checkbox" class="am-pick" data-id="${esc(x.id)}" ${selected.has(x.id) ? 'checked' : ''} style="position:absolute;top:6px;left:6px;width:18px;height:18px;z-index:2;accent-color:var(--danger)">
        ${x.plekken > 1 ? `<span class="chip" style="position:absolute;top:6px;right:6px;z-index:2;font-size:10px;padding:1px 6px" title="Dit bestand staat op ${x.plekken} plekken (opdracht/gesprek/los bericht)">op ${x.plekken} plekken</span>` : ''}
        ${x.missing ? `<div style="width:100%;height:90px;border-radius:8px;background:var(--panel-2,#f6f8fb);display:flex;align-items:center;justify-content:center;border:2px solid transparent;color:var(--danger)" title="Bestand ontbreekt op de server">${icon('x', 26)}</div>`
          : x.kind === 'image' ? `<img src="${esc(x.url)}" loading="lazy" style="width:100%;height:90px;object-fit:cover;border-radius:8px;display:block;border:2px solid transparent">` : `<div style="width:100%;height:90px;border-radius:8px;background:var(--panel-2,#f6f8fb);display:flex;align-items:center;justify-content:center;border:2px solid transparent">${icon(x.kind === 'video' ? 'video' : 'file', 26)}</div>`}
        <div class="muted small" style="margin-top:3px;line-height:1.3" title="${esc(x.orderTitle)}">${esc((x.orderTitle || '').slice(0, 22))}<br>${x.missing ? 'bestand ontbreekt' : fmtBytes(x.size)} · ${fmtDateShort(x.at)}</div>
      </label>`).join('')}</div>` : '<div class="empty">Niets gevonden voor dit filter.</div>';
    $$('.am-pick', $('#am-grid')).forEach((c) => {
      const box = c.closest('.am-item');
      if (c.checked && box) box.querySelector('img,div').style.borderColor = 'var(--danger)';
      c.addEventListener('change', () => {
        if (c.checked) selected.add(c.dataset.id); else selected.delete(c.dataset.id);
        const el = box.querySelector('img,div'); if (el) el.style.borderColor = c.checked ? 'var(--danger)' : 'transparent';
        updateSummary();
      });
    });
    updateSummary();
  };
  $('#am-filter').onchange = () => { $('#am-all').checked = false; renderGrid(); };
  $('#am-all').onchange = () => {
    const visible = zichtbaar();
    if ($('#am-all').checked) visible.forEach((x) => selected.add(x.id));
    else visible.forEach((x) => selected.delete(x.id));
    renderGrid();
  };
  $('#am-delete').onclick = async () => {
    const toDelete = items.filter((x) => selected.has(x.id));
    if (!toDelete.length) return;
    const plekken = toDelete.reduce((s, x) => s + (x.plekken || 1), 0);
    if (!confirm(`${toDelete.length} bestand(en) definitief verwijderen (${fmtBytes(toDelete.reduce((s, x) => s + (x.size || 0), 0))})?${plekken > toDelete.length ? ` Ze verdwijnen van alle ${plekken} plekken (opdracht, gesprek, los bericht).` : ''} Dit kan niet ongedaan worden gemaakt.`)) return;
    const btn = $('#am-delete'); btn.disabled = true; btn.textContent = 'Bezig…';
    try {
      const r = await api('/api/attachments/bulk-delete', 'POST', { items: toDelete.map((x) => ({ id: x.id, file: x.file })) });
      toast(`${r.removed} bestand(en) verwijderd — ${fmtBytes(r.freedBytes)} vrijgemaakt`);
      items = items.filter((x) => !selected.has(x.id));
      selected.clear();
      $('#am-all').checked = false;
      renderGrid();
    } catch (err) { toast(err.message, true); btn.disabled = false; }
  };
  const laad = async () => {
    const r = await api('/api/attachments/browse');
    items = (r.items || []).sort((a, b) => (b.size || 0) - (a.size || 0));
    renderSchijf(r.schijf);
    renderGrid();
  };
  try { await laad(); } catch (err) { $('#am-grid').innerHTML = `<div class="empty">${esc(err.message)}</div>`; }
}

function openImportModal() {
  modal(`
    <h2>${icon('users', 16)} Klanten importeren</h2>
    <p class="muted small">Kies een <strong>.csv</strong>- of <strong>Excel</strong>-bestand (bv. je export uit Rompslomp of Excel-lijst). Je krijgt eerst een voorbeeld te zien en kunt per kolom aangeven wat erin staat — pas daarna wordt er echt geïmporteerd. Bestaande klanten (zelfde e-mail of telefoonnummer) worden <strong>nooit overschreven</strong>: alleen lege velden worden aangevuld.</p>
    <input type="file" id="imp-file" accept=".csv,.xlsx,.xls,.ods,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="margin-top:8px">
    <div id="imp-preview" style="margin-top:12px"></div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="imp-cancel">Sluiten</button><button class="btn btn-primary" id="imp-go" disabled>Importeren</button></div></div>`);
  $('#imp-cancel').onclick = closeModal;
  let importState = null;
  $('#imp-file').addEventListener('change', async () => {
    const f = $('#imp-file').files[0];
    if (!f) return;
    $('#imp-preview').innerHTML = '<div class="muted small">Bestand lezen…</div>';
    try {
      const fd = new FormData();
      fd.append('bestand', f);
      const r = await fetch('/api/customers/import-preview', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Upload mislukt');
      importState = j;
      const selects = j.headers.map((h, idx) => {
        const chosen = Object.entries(j.mapping || {}).find(([, v]) => v === idx)?.[0] || 'skip';
        return `<th style="min-width:120px"><div class="muted small" style="font-weight:400">${esc(h || `kolom ${idx + 1}`)}</div>
          <select class="imp-map" data-col="${idx}" style="margin-top:3px;font-size:12px">${Object.entries(IMPORT_FIELD_LABELS).map(([k, l]) => `<option value="${k}" ${k === chosen ? 'selected' : ''}>${l}</option>`).join('')}</select></th>`;
      }).join('');
      $('#imp-preview').innerHTML = `
        <div class="muted small" style="margin-bottom:6px"><strong>${j.total}</strong> rijen gevonden. Controleer of elke kolom goed herkend is:</div>
        <div class="table-wrap" style="overflow-x:auto"><table style="font-size:12.5px"><thead><tr>${selects}</tr></thead>
        <tbody>${j.sample.map((row) => `<tr>${j.headers.map((_, i) => `<td>${esc(String(row[i] || '').slice(0, 40))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      const go = $('#imp-go');
      go.disabled = false;
      go.textContent = `Importeer ${j.total} rijen`;
    } catch (err) { $('#imp-preview').innerHTML = `<div class="empty">${esc(err.message)}</div>`; }
  });
  $('#imp-go').onclick = async () => {
    if (!importState) return;
    const mapping = {};
    $$('.imp-map').forEach((s) => { if (s.value !== 'skip' && mapping[s.value] === undefined) mapping[s.value] = Number(s.dataset.col); });
    if (mapping.name === undefined && mapping.phone === undefined && mapping.email === undefined) return toast('Wijs minimaal de kolom Naam, Telefoon of E-mail aan', true);
    const go = $('#imp-go'); go.disabled = true; go.textContent = 'Bezig met importeren…';
    try {
      const r = await api('/api/customers/import', 'POST', { importId: importState.importId, mapping });
      closeModal();
      toast(`Import klaar: ${r.added} nieuw, ${r.filled} aangevuld, ${r.dup} dubbel en ${r.empty} leeg overgeslagen`);
      loadCustomers();
    } catch (err) { toast(err.message, true); go.disabled = false; go.textContent = 'Importeren'; }
  };
}

// ---------- CAMPAGNES (stap 3, nov 2026) ----------
// E-mail naar bestaande klanten. Vaste afspraken (zie server/campagnes.js): de AI stelt voor,
// een mens beslist; WIE de mail krijgt volgt uit vaste regels; er gaat niets uit zonder een
// klik op "Nu versturen" of "Inplannen". Dit scherm toont alleen wat de server teruggeeft.
let _cmp = { data: null, voorstellen: null, timer: null };
const CMP_STATUS = { concept: 'Concept', gepland: 'Ingepland', bezig: 'Bezig met versturen', gepauzeerd: 'Gepauzeerd', verstuurd: 'Verstuurd', gestopt: 'Gestopt' };
const cmpDatum = (iso) => (iso ? new Date(iso).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
function cmpStatusHTML(c) {
  const extra = c.status === 'gepland' ? ` · ${esc(cmpDatum(c.geplandOp))}` : c.status === 'bezig' || c.status === 'gepauzeerd' ? ` · ${c.verstuurd} van ${c.aantal}` : '';
  return `<span class="cmp-status cmp-${esc(c.status)}">${esc(CMP_STATUS[c.status] || c.status)}${extra}</span>`;
}
function cmpResultaatHTML(c) {
  const r = c.resultaat; if (!r) return '';
  const stuk = [`<strong>${r.verstuurd}</strong> verstuurd`];
  if (c.mislukt) stuk.push(`<span class="cmp-fout">${c.mislukt} mislukt</span>`);
  stuk.push(`<strong>${r.reacties}</strong> ${r.reacties === 1 ? 'reactie' : 'reacties'}`, `<strong>${r.opdrachten}</strong> nieuwe ${r.opdrachten === 1 ? 'opdracht' : 'opdrachten'}`);
  if (r.afgemeld) stuk.push(`${r.afgemeld} afgemeld`);
  if ('omzet' in r && r.omzet > 0) stuk.push(`<span class="cv-geld">€ ${Number(r.omzet).toFixed(2).replace('.', ',')} omzet excl. btw</span>`);
  return `<div class="cmp-res">${stuk.join(' · ')}${c.proef ? ' <span class="cmp-proef">proef — er is niets echt verstuurd</span>' : ''}</div>`;
}
async function loadCampagnes() {
  if (state.me.role === 'monteur') return;
  clearTimeout(_cmp.timer);
  const d = await api('/api/campagnes'); _cmp.data = d;
  const t = d.telling;
  $('#cmpInfo').innerHTML = `${t.metMail} klanten met een e-mailadres${t.afgemeld ? ` · ${t.afgemeld} afgemeld` : ''} · vandaag ${d.vandaagVerstuurd} van hooguit ${d.instellingen.perDag} verstuurd · een klant krijgt hooguit één campagne per ${d.instellingen.rustDagen} dagen`
    + (d.testomgeving ? '<br><strong>Testomgeving:</strong> een campagne loopt hier helemaal door, maar er wordt niets echt verstuurd.' : !d.kanVersturen ? '<br><strong>Let op:</strong> e-mail versturen is nog niet ingesteld; een campagne telt dan alleen wat er verstuurd zou zijn.' : '')
    + (hasPerm('settings') ? ' <button type="button" class="linkbtn" id="cmpInstBtn">Grenzen aanpassen</button>' : '');
  if ($('#cmpInstBtn')) $('#cmpInstBtn').onclick = openCampagneInstellingen;
  const lijst = d.campagnes || [];
  $('#cmpLijst').innerHTML = lijst.length ? `<div class="info-card cmp-kaart"><h3>Campagnes</h3><ul class="cmp-rijen">${lijst.map((c) => `
      <li class="cmp-rij" data-cmp="${esc(c.id)}" tabindex="0" role="button">
        <div class="cmp-rij-hoofd"><span class="cmp-naam">${esc(c.naam)}</span>${c.bron === 'ai' ? '<span class="cmp-bron" title="Voorgesteld door de AI, nagekeken door een mens">AI-voorstel</span>' : c.bron === 'automatisch' ? '<span class="cmp-bron" title="Door het CRM klaargezet op vaste regels. Er gaat niets uit zonder dat iemand hem naleest en verstuurt.">Automatisch klaargezet</span>' : ''}${cmpStatusHTML(c)}</div>
        <div class="muted small">${esc(c.doelgroepNaam)}${c.onderwerp ? ` · “${esc(c.onderwerp)}”` : ''}${c.door ? ` · ${esc(c.door)}` : ''}</div>
        ${c.melding ? `<div class="cmp-melding">${esc(c.melding)}</div>` : ''}${cmpResultaatHTML(c)}
      </li>`).join('')}</ul></div>`
    : '<div class="info-card cmp-leeg"><h3>Nog geen campagnes</h3><p class="muted">Klik op <strong>Stel campagnes voor</strong> om te zien welke mailing nu de moeite waard is, of begin zelf met <strong>+ Nieuwe campagne</strong>.</p></div>';
  $$('#cmpLijst .cmp-rij').forEach((el) => { const open = () => openCampagne(el.dataset.cmp); el.onclick = open; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }; });
  $('#cmpNieuwBtn').onclick = () => openCampagneConcept(null);
  $('#cmpVoorstelBtn').onclick = (ev) => eenKeer(ev.currentTarget, laadCampagneVoorstellen);
  tekenCampagneVoorstellen();
  // Loopt er een campagne? Dan het overzicht elke 10 seconden bijwerken zolang dit scherm open is.
  if (lijst.some((c) => c.status === 'bezig')) _cmp.timer = setTimeout(() => { if (state.view === 'campagnes' && $('#modalRoot').hidden && !document.hidden) loadCampagnes().catch(() => {}); }, 10000);
}
async function laadCampagneVoorstellen() {
  const vak = $('#cmpVoorstellen');
  vak.innerHTML = '<div class="info-card cmp-kaart"><h3>Voorstellen</h3><p class="muted small">Het klantenbestand wordt bekeken (alleen aantallen per doelgroep, geen namen of adressen)… dit kan een halve minuut duren.</p></div>';
  try { _cmp.voorstellen = await api('/api/campagnes/voorstellen', 'POST', {}); }
  catch (err) { _cmp.voorstellen = null; vak.innerHTML = ''; toast(err.message, true); return; }
  tekenCampagneVoorstellen();
}
function tekenCampagneVoorstellen() {
  const vak = $('#cmpVoorstellen'); const v = _cmp.voorstellen;
  if (!vak) return;
  if (!v) { vak.innerHTML = ''; return; }
  if (!v.voorstellen.length) { vak.innerHTML = '<div class="info-card cmp-kaart"><h3>Voorstellen</h3><p class="muted">Er is nu geen doelgroep die groot genoeg is voor een campagne (te weinig klanten met een e-mailadres, of iedereen kreeg onlangs al een mail).</p></div>'; return; }
  vak.innerHTML = `<div class="info-card cmp-kaart"><div class="cmp-kop"><h3>Voorstellen</h3><span class="muted small">${v.bron === 'ai' ? 'Bedacht door de AI op basis van aantallen per doelgroep — geen klantgegevens gedeeld.' : 'Op basis van vaste regels (de AI staat uit of was niet bereikbaar).'} Een voorstel verstuurt niets: jij maakt er een concept van.</span><button type="button" class="btn btn-sm" id="cmpVoorstelWeg">Sluiten</button></div>
    <div class="cmp-voorstellen">${v.voorstellen.map((x, i) => `
      <div class="cmp-voorstel">
        <div class="cmp-rij-hoofd"><span class="cmp-naam">${esc(x.titel)}</span><span class="cmp-status">${esc(x.doelgroepNaam)} · ${x.bereikbaar} ${x.bereikbaar === 1 ? 'ontvanger' : 'ontvangers'}${x.sjabloon && x.sjabloon !== 'tekst' ? ` · sjabloon ${esc((((_cmp.data || {}).sjablonen || []).find((y) => y.key === x.sjabloon) || {}).naam || x.sjabloon)}` : ''}</span></div>
        <p class="cmp-waarom">${esc(x.waarom)}</p>
        ${x.moment ? `<p class="muted small">Beste moment: ${esc(x.moment)}</p>` : ''}
        <details class="cmp-tekst"><summary>Onderwerp: “${esc(x.onderwerp)}” — lees de tekst</summary><pre>${esc(x.tekst)}</pre></details>
        <div class="cmp-knoppen"><button type="button" class="btn btn-sm" data-vst="${i}">Maak hier een concept van</button></div>
      </div>`).join('')}</div></div>`;
  $('#cmpVoorstelWeg').onclick = () => { _cmp.voorstellen = null; tekenCampagneVoorstellen(); };
  $$('#cmpVoorstellen [data-vst]').forEach((b) => b.onclick = () => eenKeer(b, async () => {
    const x = v.voorstellen[Number(b.dataset.vst)];
    try {
      const c = await api('/api/campagnes', 'POST', { naam: x.titel, onderwerp: x.onderwerp, tekst: x.tekst, doelgroep: x.doelgroep, params: x.params || {}, waarom: x.waarom, bron: x.bron, opmaak: { sjabloon: x.sjabloon || 'tekst', kop: x.kop || '', knopTekst: x.knopTekst || '' } });
      toast('Concept gemaakt — lees het na voordat je verstuurt');
      await loadCampagnes(); openCampagne(c.id);
    } catch (err) { toast(err.message, true); }
  }));
}
// Een foto verkleinen in de browser (max. breedte, JPEG) → base64 zonder voorvoegsel.
function verkleinFoto(bestand, maxBreed = 1200, kwaliteit = 0.82) {
  return new Promise((klaar, fout) => {
    const url = URL.createObjectURL(bestand); const img = new Image();
    img.onload = () => {
      try {
        const schaal = Math.min(1, maxBreed / (img.naturalWidth || 1));
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.naturalWidth * schaal)); cv.height = Math.max(1, Math.round(img.naturalHeight * schaal));
        const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0, cv.width, cv.height);
        klaar(cv.toDataURL('image/jpeg', kwaliteit).replace(/^data:[^,]*,/, ''));
      } catch (e) { fout(new Error('Deze foto kan niet worden verwerkt. Kies een JPG of PNG.')); } finally { URL.revokeObjectURL(url); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); fout(new Error('Deze foto kan niet worden gelezen. Kies een JPG of PNG.')); };
    img.src = url;
  });
}
async function openCampagne(cid) {
  let c;
  try { c = await api(`/api/campagnes/${cid}`); } catch (err) { toast(err.message, true); return; }
  if (c.status === 'concept') openCampagneConcept(c); else openCampagneVerloop(c);
}
// CONCEPT: doelgroep, onderwerp, tekst. Hier wordt niets verstuurd tot iemand onderaan klikt.
function openCampagneConcept(c) {
  const d = _cmp.data || { doelgroepen: [] };
  const dg = d.doelgroepen;
  const nu = c || { naam: '', onderwerp: '', tekst: 'Beste {naam},\n\n', doelgroep: 'alle', params: {} };
  modal(`
    <h2>${c ? 'Campagne — concept' : 'Nieuwe campagne'}</h2>
    ${nu.waarom ? `<div class="cmp-waarom-blok"><strong>${nu.bron === 'ai' ? 'Waarom de AI dit voorstelt' : 'Waarom dit voorstel'}:</strong> ${esc(nu.waarom)}</div>` : ''}
    <label>Naam (alleen voor jullie zelf) <input id="cm-naam" value="${esc(nu.naam || '')}" placeholder="bv. Schuifpui-onderhoud voorjaar"></label>
    <div class="form-sec">Naar wie</div>
    <div class="row"><label>Doelgroep <select id="cm-doelgroep">${dg.map((x) => `<option value="${esc(x.key)}" ${x.key === nu.doelgroep ? 'selected' : ''}>${esc(x.naam)}</option>`).join('')}</select></label>
      <label id="cm-maanden-wrap" hidden>Aantal maanden <input id="cm-maanden" type="number" min="1" max="120" value="${esc(String((nu.params && nu.params.maanden) || ''))}"></label>
      <label id="cm-plaats-wrap" hidden>Plaats <input id="cm-plaats" value="${esc((nu.params && nu.params.plaats) || '')}" placeholder="bv. Rhenen"></label></div>
    <div class="muted small" id="cm-dg-uitleg"></div>
    <div id="cm-wie" class="cmp-wie" data-geen-wijziging><span class="muted small">Ontvangers tellen…</span></div>
    <div class="form-sec">Het bericht</div>
    <label>Onderwerp <input id="cm-onderwerp" value="${esc(nu.onderwerp || '')}" maxlength="200" placeholder="bv. Loopt uw schuifpui nog soepel?"></label>
    <label>Bericht <textarea id="cm-tekst" rows="9">${esc(nu.tekst || '')}</textarea></label>
    <div class="muted small"><code>{naam}</code> wordt de naam van de klant, <code>{plaats}</code> de woonplaats. De handtekening en een afmeldlink komen er vanzelf onder.</div>
    <div class="form-sec">Opmaak</div>
    <div class="cmp-sj" id="cm-sjablonen">${(d.sjablonen || []).map((x) => `<button type="button" class="cmp-sj-knop${x.key === ((nu.opmaak || {}).sjabloon || 'tekst') ? ' aan' : ''}" data-sj="${esc(x.key)}" title="${esc(x.uitleg)}"><span class="cmp-sj-kleur" style="background:${esc(x.kleur || '#c9cfd9')}"></span>${esc(x.naam)}</button>`).join('')}</div>
    <div id="cm-opmaak" hidden>
      <label>Kop bovenaan de mail <input id="cm-kop" maxlength="90" value="${esc((nu.opmaak || {}).kop || '')}" placeholder="bv. Loopt uw schuifpui nog soepel?"></label>
      <div class="row"><label>Tekst op de knop <input id="cm-knoptekst" maxlength="40" value="${esc((nu.opmaak || {}).knopTekst || '')}"></label>
        <label>Wat doet de knop <select id="cm-knopsoort">${[['aanvraag', 'Klant vraagt contact aan → nieuwe opdracht in het CRM'], ['bel', `Belt ons${(d.bedrijf || {}).telefoon ? ` (${(d.bedrijf || {}).telefoon})` : ''}`], ...((d.bedrijf || {}).whatsapp ? [['whatsapp', 'Stuurt ons een WhatsApp']] : []), ['mail', 'Mailt ons'], ['site', 'Opent de website'], ['geen', 'Geen knop']].map(([k, l]) => `<option value="${k}" ${k === ((nu.opmaak || {}).knopSoort || 'aanvraag') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
      <div class="cmp-foto" data-geen-wijziging><input type="file" id="cm-foto" accept="image/jpeg,image/png,image/webp,image/*" hidden>
        <button type="button" class="btn btn-sm" id="cm-fotobtn">${icon('image', 13)} Eigen foto bovenaan…</button>
        <span class="muted small" id="cm-fotostatus">${c && c.foto ? 'Er staat een foto bovenaan de mail.' : 'Optioneel. Bijvoorbeeld een foto van jullie werk.'}</span>
        <button type="button" class="btn btn-sm" id="cm-fotoweg" ${c && c.foto ? '' : 'hidden'}>Foto weghalen</button></div>
    </div>
    <div class="cmp-vb-balk" data-geen-wijziging><button type="button" class="btn btn-sm" id="cm-vb-knop">Voorbeeld bekijken</button>
      <span class="cmp-vb-maat" id="cm-vb-maat" hidden><button type="button" class="btn btn-sm aan" data-vbm="pc">Computer</button><button type="button" class="btn btn-sm" data-vbm="tel">Telefoon</button></span></div>
    <div id="cm-vb" class="cmp-vb" hidden></div>
    <div class="cmp-ai" data-geen-wijziging>
      <input id="cm-wens" placeholder="Wat moet de AI doen? bv. korter, of: nodig uit voor een onderhoudsbeurt" aria-label="Wens voor de AI">
      <button type="button" class="btn btn-sm" id="cm-ai">${icon('sparkles', 13)} AI: schrijf of verbeter</button>
    </div>
    <div class="row cmp-test" data-geen-wijziging style="align-items:flex-end"><label>Eerst een testmail naar <input id="cm-test" type="email" value="${esc(state.me.email || '')}"></label><button type="button" class="btn" id="cm-testbtn" style="align-self:flex-end">Stuur testmail</button></div>
    <div class="modal-actions">
      ${c ? '<button class="btn btn-danger" id="cm-del">Verwijderen</button>' : '<span></span>'}
      <div class="right"><button class="btn" id="cm-cancel">Sluiten</button><button class="btn" id="cm-save">Opslaan</button><button class="btn" id="cm-plan">Inplannen…</button><button class="btn btn-primary" id="cm-nu">Nu versturen…</button></div>
    </div>`);
  let id = c ? c.id : '';
  const params = () => { const k = $('#cm-doelgroep').value; const x = dg.find((y) => y.key === k) || {}; return x.param === 'maanden' ? { maanden: Number($('#cm-maanden').value) || (x.standaard || {}).maanden || 12 } : x.param === 'plaats' ? { plaats: $('#cm-plaats').value.trim() } : {}; };
  // OPMAAK: één van de vaste sjablonen (of alleen tekst). Kiezen vult de standaardteksten van dat
  // sjabloon in — maar alleen waar nog niets eigens staat.
  const sjLijst = d.sjablonen || [];
  const sjNu = () => ($('#cm-sjablonen .cmp-sj-knop.aan') || {}).dataset?.sj || 'tekst';
  const opmaak = () => (sjNu() === 'tekst' ? { sjabloon: 'tekst' } : { sjabloon: sjNu(), kop: $('#cm-kop').value.trim(), knopTekst: $('#cm-knoptekst').value.trim(), knopSoort: $('#cm-knopsoort').value });
  const isStandaard = (veld, waarde) => { const w = String(waarde || '').trim(); return !w || w === 'Beste {naam},' || sjLijst.some((x) => String(x[veld] || '').trim() === w); };
  const kiesSjabloon = (key, vullen) => {
    const sj = sjLijst.find((x) => x.key === key) || { key: 'tekst' };
    $$('#cm-sjablonen .cmp-sj-knop').forEach((k) => k.classList.toggle('aan', k.dataset.sj === sj.key));
    $('#cm-opmaak').hidden = sj.key === 'tekst';
    if (vullen && sj.key !== 'tekst') {
      if (isStandaard('onderwerp', $('#cm-onderwerp').value)) $('#cm-onderwerp').value = sj.onderwerp;
      if (isStandaard('tekst', $('#cm-tekst').value)) $('#cm-tekst').value = sj.tekst;
      if (isStandaard('kop', $('#cm-kop').value)) $('#cm-kop').value = sj.kop;
      if (isStandaard('knopTekst', $('#cm-knoptekst').value)) $('#cm-knoptekst').value = sj.knopTekst;
    }
    if (!$('#cm-vb').hidden) toonVoorbeeld();
  };
  const invoer = () => ({ naam: $('#cm-naam').value.trim() || $('#cm-onderwerp').value.trim(), onderwerp: $('#cm-onderwerp').value.trim(), tekst: $('#cm-tekst').value, doelgroep: $('#cm-doelgroep').value, params: params(), opmaak: opmaak() });
  // VOORBEELD: de mail zoals de klant hem ziet (met een voorbeeldnaam), op computer- of telefoonbreedte.
  let vbMaat = 'pc';
  const toonVoorbeeld = async () => {
    const vak = $('#cm-vb'); if (!vak) return;
    vak.hidden = false; $('#cm-vb-maat').hidden = false; $('#cm-vb-knop').textContent = 'Voorbeeld vernieuwen';
    try {
      const v = await api('/api/campagnes/voorbeeld-html', 'POST', { id, onderwerp: $('#cm-onderwerp').value, tekst: $('#cm-tekst').value, opmaak: opmaak() });
      if (!$('#cm-vb')) return;
      if (v.html) {
        vak.innerHTML = `<iframe title="Voorbeeld van de mail" sandbox="allow-same-origin" style="width:${vbMaat === 'tel' ? '375px' : '100%'}"></iframe>`;
        vak.querySelector('iframe').srcdoc = v.html;
      } else vak.innerHTML = `<div class="cmp-vb-tekst">${esc(v.tekst || '')}</div><div class="muted small" style="margin-top:6px">Een gewone mail: jullie handtekening komt er nog onder.</div>`;
    } catch (err) { vak.innerHTML = `<span class="error small">${esc(err.message)}</span>`; }
  };
  let telTimer = null; let aantalNu = 0;
  const tel = () => { clearTimeout(telTimer); telTimer = setTimeout(async () => {
    const vak = $('#cm-wie'); if (!vak) return;
    try {
      const v = await api('/api/campagnes/voorbeeld', 'POST', { doelgroep: $('#cm-doelgroep').value, params: params() });
      if (!$('#cm-wie')) return;
      aantalNu = v.aantal;
      const af = v.afgevallen; const redenen = [[af.geenEmail, 'zonder e-mailadres'], [af.afgemeld, 'afgemeld'], [af.rust, 'kreeg onlangs al een campagne'], [af.nietAangekomen, 'adres kwam eerder terug'], [af.tussenpersoon, 'adres van een tussenpersoon'], [af.dubbelAdres, 'zelfde adres als een andere klant']].filter((x) => x[0]).map((x) => `${x[0]} ${x[1]}`);
      vak.innerHTML = `<div><strong>${v.aantal}</strong> ${v.aantal === 1 ? 'klant krijgt' : 'klanten krijgen'} deze mail${redenen.length ? ` <span class="muted small">· niet: ${esc(redenen.join(', '))}</span>` : ''}</div>
        ${v.aantal ? `<details><summary class="small">Bekijk wie${v.aantal > v.ontvangers.length ? ` (eerste ${v.ontvangers.length})` : ''}</summary><ul class="cmp-ontv">${v.ontvangers.map((o) => `<li>${esc(o.naam || 'Onbekende klant')} <span class="muted small">· ${esc(o.email)}${o.plaats ? ' · ' + esc(o.plaats) : ''}</span></li>`).join('')}</ul></details>` : ''}`;
    } catch (err) { vak.innerHTML = `<span class="error small">${esc(err.message)}</span>`; }
  }, 250); };
  const toonParam = () => { const x = dg.find((y) => y.key === $('#cm-doelgroep').value) || {}; $('#cm-maanden-wrap').hidden = x.param !== 'maanden'; $('#cm-plaats-wrap').hidden = x.param !== 'plaats'; if (x.param === 'maanden' && !$('#cm-maanden').value) $('#cm-maanden').value = (x.standaard || {}).maanden || 12; $('#cm-dg-uitleg').textContent = x.uitleg || ''; };
  toonParam(); tel();
  kiesSjabloon(sjNu(), false);
  $$('#cm-sjablonen .cmp-sj-knop').forEach((k) => (k.onclick = () => { if (k.classList.contains('aan')) return; kiesSjabloon(k.dataset.sj, true); modalMarkeerVuil(); }));
  $('#cm-vb-knop').onclick = () => toonVoorbeeld();
  $$('#cm-vb-maat [data-vbm]').forEach((k) => (k.onclick = () => { vbMaat = k.dataset.vbm; $$('#cm-vb-maat [data-vbm]').forEach((x) => x.classList.toggle('aan', x === k)); const fr = $('#cm-vb iframe'); if (fr) fr.style.width = vbMaat === 'tel' ? '375px' : '100%'; }));
  // EIGEN FOTO bovenaan: het scherm verkleint hem eerst (max 1200 px breed), zodat de mail licht blijft.
  $('#cm-fotobtn').onclick = () => $('#cm-foto').click();
  $('#cm-foto').onchange = async () => {
    const bestand = $('#cm-foto').files && $('#cm-foto').files[0]; $('#cm-foto').value = '';
    if (!bestand) return;
    const st = $('#cm-fotostatus'); st.textContent = 'Foto wordt klaargemaakt…';
    try {
      const data = await verkleinFoto(bestand, 1200, 0.82);
      if (!(await bewaar(true))) { st.textContent = 'Vul eerst een onderwerp of bericht in.'; return; }
      await api(`/api/campagnes/${id}/foto`, 'POST', { mime: 'image/jpeg', dataBase64: data });
      if (!$('#cm-fotostatus')) return;
      $('#cm-fotostatus').textContent = 'Er staat een foto bovenaan de mail.'; $('#cm-fotoweg').hidden = false; toast('Foto toegevoegd');
      toonVoorbeeld();
    } catch (err) { if ($('#cm-fotostatus')) $('#cm-fotostatus').textContent = 'De foto is niet toegevoegd.'; toast(err.message, true); }
  };
  $('#cm-fotoweg').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try { await api(`/api/campagnes/${id}/foto`, 'DELETE'); $('#cm-fotostatus').textContent = 'Optioneel. Bijvoorbeeld een foto van jullie werk.'; $('#cm-fotoweg').hidden = true; toast('Foto weggehaald'); if (!$('#cm-vb').hidden) toonVoorbeeld(); } catch (err) { toast(err.message, true); }
  });
  $('#cm-doelgroep').onchange = () => { toonParam(); tel(); };
  $('#cm-maanden').oninput = tel; $('#cm-plaats').oninput = tel;
  // Opslaan (maakt het concept aan als het er nog niet is). Geeft true/false terug.
  const bewaar = async (stil) => {
    const b = invoer();
    if (!b.onderwerp && !b.tekst.trim() && !b.naam) { toast('Vul eerst een onderwerp of een bericht in', true); return false; }
    try {
      if (id) await api(`/api/campagnes/${id}`, 'PATCH', b); else id = (await api('/api/campagnes', 'POST', b)).id;
      modalSchoon();
      if (!stil) toast('Concept opgeslagen — er is niets verstuurd');
      return true;
    } catch (err) { toast(err.message, true); return false; }
  };
  $('#cm-cancel').onclick = () => { if (sluitDoorGebruiker()) loadCampagnes().catch(() => {}); };
  $('#cm-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => { if (await bewaar(false)) { closeModal(); loadCampagnes().catch(() => {}); } });
  if ($('#cm-del')) $('#cm-del').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    if (!confirm('Dit concept verwijderen? Er is nog niets verstuurd.')) return;
    try { await api(`/api/campagnes/${id}`, 'DELETE'); modalSchoon(); closeModal(); toast('Concept verwijderd'); loadCampagnes().catch(() => {}); } catch (err) { toast(err.message, true); }
  });
  $('#cm-ai').onclick = (ev) => { const knop = ev.currentTarget; eenKeer(knop, async () => {
    const oud = knop.innerHTML; knop.textContent = 'De AI schrijft…';
    try {
      const r = await api('/api/campagnes/ai-tekst', 'POST', { wens: $('#cm-wens').value, doelgroep: $('#cm-doelgroep').value, onderwerp: $('#cm-onderwerp').value, tekst: $('#cm-tekst').value, opmaak: opmaak() });
      if (!$('#cm-tekst')) return;
      // Nooit stil overschrijven: de vorige tekst kan met één klik terug.
      const vorige = { o: $('#cm-onderwerp').value, t: $('#cm-tekst').value, k: $('#cm-kop').value, kn: $('#cm-knoptekst').value };
      $('#cm-onderwerp').value = r.onderwerp; $('#cm-tekst').value = r.tekst; modalMarkeerVuil();
      if (r.kop) $('#cm-kop').value = r.kop;
      if (r.knopTekst) $('#cm-knoptekst').value = r.knopTekst;
      if (!$('#cm-vb').hidden) toonVoorbeeld();
      toast('Tekst van de AI ingevuld — lees hem na');
      let terug = $('#cm-ai-terug'); if (!terug) { terug = document.createElement('button'); terug.type = 'button'; terug.className = 'btn btn-sm'; terug.id = 'cm-ai-terug'; terug.textContent = 'Vorige tekst terug'; knop.after(terug); }
      terug.onclick = () => { $('#cm-onderwerp').value = vorige.o; $('#cm-tekst').value = vorige.t; $('#cm-kop').value = vorige.k; $('#cm-knoptekst').value = vorige.kn; terug.remove(); if (!$('#cm-vb').hidden) toonVoorbeeld(); };
    } catch (err) { toast(err.message, true); }
    finally { if (knop.isConnected) knop.innerHTML = oud; }
  }); };
  $('#cm-testbtn').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const naar = $('#cm-test').value.trim(); if (!naar) return toast('Vul een e-mailadres in voor de testmail', true);
    if (!(await bewaar(true))) return;
    try { await api(`/api/campagnes/${id}/test`, 'POST', { naar }); toast(`Testmail verstuurd naar ${naar}`); } catch (err) { toast(err.message, true); }
  });
  // VERSTUREN / INPLANNEN: eerst opslaan, dan een duidelijke laatste vraag. Pas na "ja" gaat er iets uit.
  const start = async (op) => {
    if (!$('#cm-onderwerp').value.trim() || !$('#cm-tekst').value.trim()) return toast('Vul eerst een onderwerp en een bericht in', true);
    if (!(await bewaar(true))) return;
    // Het aantal in de vraag is het aantal van DIT moment (vers opgehaald), en de server weigert
    // als het bij het starten toch anders is: er gaat nooit meer uit dan hier is bevestigd.
    try { aantalNu = (await api('/api/campagnes/voorbeeld', 'POST', { doelgroep: $('#cm-doelgroep').value, params: params() })).aantal; } catch (err) { return toast(err.message, true); }
    if (!aantalNu) { tel(); return toast('Er is niemand in deze doelgroep om naar te sturen — kijk bij de ontvangers waarom', true); }
    const wanneer = op ? `op ${cmpDatum(op)}` : 'nu';
    if (!confirm(`Deze campagne ${wanneer} versturen naar ${aantalNu} ${aantalNu === 1 ? 'klant' : 'klanten'}?\n\nOnderwerp: ${$('#cm-onderwerp').value.trim()}\n\nDit is niet terug te draaien voor wie de mail al heeft gekregen. ${(_cmp.data || {}).testomgeving ? '(Testomgeving: er wordt niets echt verstuurd.)' : ''}\n\nOK = ja, versturen.  Annuleren = nog niet.`)) return;
    try {
      const r = await api(`/api/campagnes/${id}/start`, 'POST', op ? { op, verwacht: aantalNu } : { verwacht: aantalNu });
      closeModal(); toast(r.status === 'gepland' ? `Ingepland voor ${cmpDatum(r.geplandOp)}` : `Gestart: ${r.aantal} ${r.aantal === 1 ? 'mail gaat' : 'mails gaan'} met tussenpozen de deur uit`);
      await loadCampagnes(); openCampagne(id);
    } catch (err) { toast(err.message, true); tel(); }
  };
  $('#cm-nu').onclick = (ev) => eenKeer(ev.currentTarget, () => start(null));
  $('#cm-plan').onclick = async () => {
    const morgen = new Date(Date.now() + 86400000); morgen.setHours(10, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    const std = `${morgen.getFullYear()}-${pad(morgen.getMonth() + 1)}-${pad(morgen.getDate())}T10:00`;
    const v = await vraagTekst({ titel: 'Campagne inplannen', uitleg: 'Kies de dag en het tijdstip. Er wordt alleen tussen 09:00 en 20:00 uur verstuurd.', label: 'Versturen op', waarde: std, type: 'datetime-local', knop: 'Verder', valideer: (x) => (!x || Number.isNaN(new Date(x).getTime()) ? 'Kies een dag en een tijd' : new Date(x).getTime() < Date.now() + 60000 ? 'Kies een moment in de toekomst' : '') });
    if (v) start(new Date(v).toISOString());
  };
}
// GESTART / KLAAR: voortgang, wie hem kreeg en wat het opleverde.
function openCampagneVerloop(c) {
  const r = c.resultaat || {};
  const kan = (a) => ({ pauze: ['bezig', 'gepland'].includes(c.status), hervat: c.status === 'gepauzeerd', stop: ['bezig', 'gepland', 'gepauzeerd'].includes(c.status), concept: ['gepland', 'gepauzeerd'].includes(c.status) && !c.verstuurd, ronde: c.status === 'bezig' && c.wacht > 0 })[a];
  const lab = { wacht: 'wacht', verstuurd: 'verstuurd', mislukt: 'mislukt', overgeslagen: 'overgeslagen' };
  modal(`
    <h2>${esc(c.naam)}</h2>
    <div class="cmp-rij-hoofd" style="margin-bottom:10px">${cmpStatusHTML(c)}<span class="muted small">${esc(c.doelgroepNaam)}${c.gestartDoor ? ` · gestart door ${esc(c.gestartDoor)}` : ''}${c.gestartOp ? ` · ${esc(cmpDatum(c.gestartOp))}` : ''}</span></div>
    ${c.melding ? `<div class="cmp-melding">${esc(c.melding)}</div>` : ''}
    ${c.proef ? '<div class="cmp-melding">Proef: er wordt hier niets echt verstuurd (testomgeving of e-mail niet ingesteld).</div>' : ''}
    <div class="cmp-tegels">
      <div><strong>${c.verstuurd}</strong><span>verstuurd</span></div><div><strong>${c.wacht}</strong><span>wacht nog</span></div>
      <div><strong>${c.overgeslagen}</strong><span>overgeslagen</span></div><div><strong>${c.mislukt}</strong><span>mislukt</span></div>
      ${r.kliks != null ? `<div title="Hoeveel ontvangers op de knop in de mail tikten. Bij benadering: een virusscanner die de link uit zichzelf opent telt niet mee."><strong id="cv-kliks">${r.kliks}</strong><span>klikten op de knop</span></div>` : ''}
      ${r.aanvragen != null ? `<div title="Hoeveel ontvangers via de knop om contact vroegen. Elke aanvraag staat als opdracht op het bord (bron: Campagne)."><strong id="cv-aanvragen">${r.aanvragen}</strong><span>aanvragen via de knop</span></div>` : ''}
      <div><strong>${r.reacties ?? 0}</strong><span>reacties (14 d)</span></div><div><strong>${r.opdrachten ?? 0}</strong><span>nieuwe opdrachten (30 d)</span></div>
      ${'omzet' in r ? `<div class="cv-geld"><strong>€ ${Number(r.omzet || 0).toFixed(0)}</strong><span>omzet excl. btw</span></div>` : ''}
    </div>
    <details class="cmp-tekst"><summary>Onderwerp: “${esc(c.onderwerp)}” — lees de tekst</summary><pre>${esc(c.tekst)}</pre></details>
    <details class="cmp-tekst"><summary>Ontvangers (${c.aantal})</summary><ul class="cmp-ontv">${(c.ontvangers || []).map((o) => `<li><span class="cmp-o cmp-o-${esc(o.status)}">${esc(lab[o.status] || o.status)}</span> ${esc(o.naam || 'Onbekende klant')} <span class="muted small">· ${esc(o.email)}${o.fout ? ' · ' + esc(o.fout) : ''}</span></li>`).join('')}</ul></details>
    <div class="modal-actions"><span></span><div class="right">
      ${kan('concept') ? '<button class="btn" data-cmpa="concept" title="Terug naar concept om nog iets te wijzigen (er is nog niets verstuurd)">Terug naar concept</button>' : ''}
      ${kan('ronde') ? '<button class="btn" data-cmpa="ronde" title="De volgende reeks nu versturen (zelfde grenzen: alleen overdag en het dagmaximum)">Volgende reeks nu</button>' : ''}
      ${kan('pauze') ? '<button class="btn" data-cmpa="pauze">Pauzeren</button>' : ''}${kan('hervat') ? '<button class="btn btn-primary" data-cmpa="hervat">Hervatten</button>' : ''}
      ${kan('stop') ? '<button class="btn btn-danger" data-cmpa="stop">Stoppen</button>' : ''}
      <button class="btn" id="cv-close">Sluiten</button></div></div>`);
  $('#cv-close').onclick = () => { closeModal(); loadCampagnes().catch(() => {}); };
  $$('#modal [data-cmpa]').forEach((b) => b.onclick = () => eenKeer(b, async () => {
    const a = b.dataset.cmpa;
    if (a === 'stop' && !confirm(`Deze campagne stoppen? De ${c.wacht} ${c.wacht === 1 ? 'mail die nog wacht gaat' : 'mails die nog wachten gaan'} dan niet meer uit. Dit kan niet worden hervat.`)) return;
    try {
      if (a === 'ronde') { const u = await api('/api/campagnes/ronde', 'POST', {}); toast(u.reden && !u.verstuurd ? `Nu niet: ${u.reden}` : `${u.verstuurd || 0} verstuurd`); }
      else await api(`/api/campagnes/${c.id}/${a}`, 'POST', {});
      await loadCampagnes(); openCampagne(c.id);
    } catch (err) { toast(err.message, true); }
  }));
}
async function openCampagneInstellingen() {
  const i = (_cmp.data || {}).instellingen || { rustDagen: 30, perDag: 200 };
  modal(`<h2>Grenzen voor campagnes</h2>
    <p class="muted small">Deze grenzen beschermen je klanten tegen te veel mail en je e-mailadres tegen een spamstempel.</p>
    <div class="row"><label>Rust per klant (dagen) <input id="ci-rust" type="number" min="0" max="365" value="${esc(String(i.rustDagen))}"></label>
      <label>Hooguit per dag <input id="ci-dag" type="number" min="10" max="1000" value="${esc(String(i.perDag))}"></label></div>
    <div class="muted small">Rust: een klant die een campagne kreeg, krijgt de volgende pas na dit aantal dagen. Per dag: wat er meer is, gaat de volgende dag verder. Er wordt alleen tussen 09:00 en 20:00 uur verstuurd.</div>
    <label style="margin-top:12px">WhatsApp-nummer voor de knop in een sjabloon <input id="ci-wa" inputmode="tel" value="${esc(i.whatsapp || '')}" placeholder="bv. 06 12345678 — leeg = geen WhatsApp-knop"></label>
    <div class="muted small">Vul je hier een nummer in, dan kun je bij een sjabloon kiezen voor de knop "Stuurt ons een WhatsApp".</div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="ci-cancel">Annuleren</button><button class="btn btn-primary" id="ci-save">Opslaan</button></div></div>`);
  $('#ci-cancel').onclick = closeModal;
  $('#ci-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try { await api('/api/campagnes/instellingen', 'POST', { rustDagen: Number($('#ci-rust').value), perDag: Number($('#ci-dag').value), whatsapp: $('#ci-wa').value.trim() }); modalSchoon(); closeModal(); toast('Grenzen opgeslagen'); loadCampagnes().catch(() => {}); } catch (err) { toast(err.message, true); }
  });
}

// ---------- E-MAILCAMPAGNE ----------
// Selecteer klanten (huidig zoekresultaat of alle klanten met e-mail), schrijf één
// bericht ({naam} wordt per klant ingevuld) en het CRM verstuurt netjes met
// tussenpozen — met testmail vooraf en een nette afmeld-voet eronder.
function openCampaignModal() {
  const all = (state._customers || []).filter((c) => c.email && !c.campaignOptOut);
  const q = ($('#customerSearch')?.value || '').toLowerCase();
  const filtered = all.filter((c) => !q || `${c.name} ${c.phone} ${c.email} ${c.address || ''}`.toLowerCase().includes(q));
  if (!all.length) return toast('Geen klanten met een e-mailadres gevonden', true);
  modal(`
    <h2>${icon('mail', 16)} E-mail naar klanten sturen</h2>
    <p class="muted small cmp-tip">Nieuw: bij <strong>Campagnes</strong> in het menu kies je een doelgroep, plan je in en zie je wat het opleverde. Dit venster is voor een snelle mail naar een zoekresultaat.</p>
    <p class="muted small">Schrijf één bericht; <code>{naam}</code> wordt automatisch de klantnaam. Onderaan komt de huisstijl-handtekening + een nette afmeldregel. Verstuurd met tussenpozen (geen spam-gedrag).</p>
    <label>Naar wie
      <select id="cp-who">
        <option value="filter" ${q ? 'selected' : ''}>Huidig zoekresultaat (${filtered.length} klanten met e-mail)</option>
        <option value="all" ${q ? '' : 'selected'}>Alle klanten met e-mail (${all.length})</option>
      </select></label>
    <label>Onderwerp <input id="cp-subject" placeholder="bv. Zomeractie: gratis slotcheck"></label>
    <label>Bericht <textarea id="cp-body" rows="7" placeholder="Beste {naam},&#10;&#10;..."></textarea></label>
    <div class="row" style="align-items:flex-end"><label>Eerst testen naar <input id="cp-test" type="email" value="${esc(state.me?.email || '')}"></label><button class="btn" id="cp-testbtn" style="align-self:flex-end">Stuur testmail</button></div>
    <div id="cp-progress" class="muted small" style="margin-top:8px"></div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="cp-cancel">Annuleren</button><button class="btn btn-primary" id="cp-send">Versturen</button></div></div>`);
  $('#cp-cancel').onclick = closeModal;
  $('#cp-testbtn').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const to = $('#cp-test').value.trim();
    if (!to) return toast('Vul een testadres in', true);
    try { await api('/api/campaign/send', 'POST', { subject: $('#cp-subject').value, body: $('#cp-body').value, test: to }); toast(`Testmail verstuurd naar ${to}`); }
    catch (err) { toast(err.message, true); }
  });
  $('#cp-send').onclick = async () => {
    const doel = $('#cp-who').value === 'all' ? all : filtered;
    const subject = $('#cp-subject').value.trim();
    const body = $('#cp-body').value.trim();
    if (!subject || !body) return toast('Vul onderwerp en bericht in', true);
    if (!doel.length) return toast('Geen klanten in deze selectie', true);
    if (!confirm(`Deze e-mail nu naar ${doel.length} klanten sturen?\n\nOnderwerp: ${subject}`)) return;
    const btn = $('#cp-send'); btn.disabled = true;
    let sent = 0; let skipped = 0; let failed = 0;
    const prog = $('#cp-progress');
    try {
      for (let i = 0; i < doel.length; i += 50) {
        prog.textContent = `Versturen… ${Math.min(i, doel.length)} van ${doel.length}`;
        const r = await api('/api/campaign/send', 'POST', { subject, body, customerIds: doel.slice(i, i + 50).map((c) => c.id) });
        sent += r.sent || 0; skipped += r.skipped || 0; failed += (r.failed || []).length;
      }
      closeModal();
      toast(`Campagne klaar: ${sent} verstuurd${skipped ? `, ${skipped} overgeslagen` : ''}${failed ? `, ${failed} MISLUKT (zie logboek)` : ''}`);
    } catch (err) { toast(err.message, true); btn.disabled = false; prog.textContent = ''; }
  };
}

function openCustomerModal(c) {
  modal(`
    <h2>${c ? 'Klant bewerken' : 'Nieuwe klant'}</h2> <label>Naam <input id="c-name" value="${esc(c?.name || '')}"></label> <div class="row"> <label>Telefoon <input id="c-phone" value="${esc(c?.phone || '')}"></label> <label>E-mail <input id="c-email" value="${esc(c?.email || '')}"></label> </div> <label>Adres <input id="c-address" value="${esc(c?.address || '')}"></label> <label>Type <select id="c-type"> <option value="lead" ${c?.type==='lead'?'selected':''}>Lead</option> <option value="klant" ${c?.type==='klant'?'selected':''}>Klant</option> </select></label> <label>Notities <textarea id="c-notes" rows="2">${esc(c?.notes || '')}</textarea></label> <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="c-optout" data-bewaak style="width:auto" ${c?.campaignOptOut ? 'checked' : ''}> Geen campagne-mails sturen (klant is afgemeld)</label> <div class="modal-actions"> ${c ? '<button class="btn btn-danger" id="c-del">Verwijderen</button>' : '<span></span>'}
      <div class="right"><button class="btn" id="c-cancel">Annuleren</button><button class="btn btn-primary" id="c-save">Opslaan</button></div> </div>`);
  $('#c-cancel').onclick = closeModal;
  $('#c-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const payload = { name: $('#c-name').value, phone: $('#c-phone').value, email: $('#c-email').value, address: $('#c-address').value, type: $('#c-type').value, notes: $('#c-notes').value, campaignOptOut: $('#c-optout').checked };
    if (!payload.name) return toast('Naam verplicht', true);
    try {
      if (c) await api(`/api/customers/${c.id}`, 'PATCH', payload);
      else await api('/api/customers', 'POST', payload);
      closeModal(); toast('Opgeslagen'); loadCustomers();
    } catch (err) { toast(err.message, true); }
  });
  if (c) $('#c-del').onclick = async () => {
    if (!confirm('Klant verwijderen?')) return;
    try { await api(`/api/customers/${c.id}`, 'DELETE'); closeModal(); toast('Verwijderd'); loadCustomers(); }
    catch (err) { toast(err.message, true); }
  };
}

// ---------- Monteurs ----------
async function loadMonteurs() {
  state.monteurs = await api('/api/monteurs');
  fillMonteurFilter();
  const canWrite = state.me.role !== 'monteur';
  const fmtAppt = (s) => s ? new Date(s).toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  $('#monteurList').innerHTML = state.monteurs.map((m) => `
    <div class="info-card">
      <h3>${icon('wrench', 15)} ${esc(m.name)}</h3>
      <div class="muted small">${esc(m.phone || '')}${m.email ? ' · ' + esc(m.email) : ''}${m.waGroup ? ' · groep: ' + esc(m.waGroup) : ' · <span style="color:var(--danger)">geen WhatsApp-groep</span>'}</div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="chip chip-click" data-mfilter="active" data-mid="${m.id}" data-mname="${esc(m.name)}">${m.activeCount} actief</span>
        <span class="chip chip-click" data-mfilter="sent" data-mid="${m.id}" data-mname="${esc(m.name)}">${m.sentCount || 0} verstuurd</span>
        <span class="chip chip-click" data-mfilter="done" data-mid="${m.id}" data-mname="${esc(m.name)}">${m.doneCount || 0} afgerond</span>
      </div>
      ${m.upcoming && m.upcoming.length ? `<div style="margin-top:12px"><div class="muted small" style="font-weight:500;margin-bottom:4px">Komende afspraken</div>${m.upcoming.slice(0, 5).map((o) => `<div class="mont-line" data-open="${o.id}"><strong>${esc(fmtAppt(o.at))}</strong> — ${esc(o.title)} <span class="muted">· ${esc(o.statusLabel)}</span></div>`).join('')}</div>` : ''}
      ${m.orders && m.orders.length ? `<details style="margin-top:10px"><summary class="muted small" style="cursor:pointer">Alle ${m.orders.length} actieve opdrachten</summary>${m.orders.map((o) => `<div class="mont-line" data-open="${o.id}">${esc(o.title)} <span class="muted">· ${esc(o.statusLabel)}${o.appointmentAt ? ' · ' + esc(fmtAppt(o.appointmentAt)) : ''}</span></div>`).join('')}</details>` : ''}
      ${canWrite ? `<div style="margin-top:12px"><button class="btn btn-sm" data-medit="${m.id}">Bewerk</button> <button class="btn btn-sm btn-danger" data-mdel="${m.id}">Verwijder</button></div>` : ''}
    </div>`).join('') || '<div class="empty">Nog geen monteurs</div>';
  $$('#monteurList .mont-line[data-open]').forEach((el) => el.onclick = async () => { if (!state.orders.length) state.orders = await api('/api/orders'); markSeen(el.dataset.open); openOrderModal(el.dataset.open); });
  $$('#monteurList .chip-click[data-mfilter]').forEach((el) => el.onclick = () => openMonteurOrders(el.dataset.mid, el.dataset.mname, el.dataset.mfilter));
  $$('[data-medit]').forEach((b) => b.onclick = () => openMonteurModal(state.monteurs.find((m) => m.id === b.dataset.medit)));
  $$('[data-mdel]').forEach((b) => b.onclick = async () => {
    if (!confirm('Monteur verwijderen?\n\nAl zijn opdrachten blijven bestaan, maar staan daarna zonder monteur. Dit kan niet ongedaan worden gemaakt.')) return;
    try { await api(`/api/monteurs/${b.dataset.mdel}`, 'DELETE'); toast('Verwijderd'); loadMonteurs(); }
    catch (err) { toast(err.message, true); }
  });
}

// Toont alle opdrachten van een monteur in een categorie (actief/verstuurd/afgerond),
// elk klikbaar om de kaart te openen. Geopend via de klikbare pillen op de monteur-kaart.
async function openMonteurOrders(mId, mName, filter) {
  const titles = { active: 'Actieve opdrachten', sent: 'Verstuurd naar monteur', done: 'Afgeronde opdrachten' };
  modal(`<h2>${esc(mName)} — ${esc(titles[filter] || 'Opdrachten')}</h2><div id="mo-list" class="muted small">Laden…</div><div class="modal-actions"><span></span><div class="right"><button class="btn" id="mo-close">Sluiten</button></div></div>`);
  $('#mo-close').onclick = closeModal;
  const fmtAppt = (s) => s ? new Date(s).toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  try {
    const data = await api(`/api/monteurs/${mId}/orders`);
    const list = data[filter] || [];
    if (!list.length) { $('#mo-list').textContent = 'Geen opdrachten in deze categorie.'; return; }
    $('#mo-list').innerHTML = list.map((o) => `
      <div class="mont-line" data-open="${o.id}" style="padding:10px 0;border-bottom:1px solid var(--line-soft)">
        <div><strong>${esc(o.title)}</strong> <span class="muted">· ${esc(o.statusLabel)}</span>${o.archived ? ' <span class="chip" style="font-size:10px">ingeklapt</span>' : ''}</div>
        <div class="muted small">${o.customer ? esc(o.customer) : ''}${o.address ? ' · ' + esc(o.address) : ''}${o.appointmentAt ? ' · ' + esc(fmtAppt(o.appointmentAt)) : ''}</div>
      </div>`).join('');
    $$('#mo-list .mont-line[data-open]').forEach((el) => el.onclick = async () => {
      openOrderVers(el.dataset.open, { seen: true });
    });
  } catch (err) { $('#mo-list').innerHTML = `<span class="error">${esc(err.message)}</span>`; }
}

// Snelle telefonische intake: compact formulier voor tijdens een telefoongesprek.
// Alleen de essentie (naam/tel/plaats/probleem) — de rest vul je later aan op de kaart.
function openPhoneIntakeModal() {
  const monteurOpts = '<option value="">— monteur later —</option>' + state.monteurs.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
  modal(`
    <h2>Telefonische aanvraag</h2>
    <p class="muted small">Noteer snel de essentie tijdens het gesprek. Aanvullen kan later op de opdracht.</p>
    <div class="row"><label>Naam klant <input id="pi-name" placeholder="naam"></label><label>Telefoon <input id="pi-phone" placeholder="06-…"></label></div>
    <label>Plaats of adres <input id="pi-address" placeholder="bv. Breda, of straat + postcode"></label>
    <label>Wat is het probleem? <textarea id="pi-problem" rows="3" placeholder="bv. buitengesloten, cilinder vervangen, schuifpui klemt…"></textarea></label>
    <div class="row"><label>Monteur <select id="pi-monteur">${monteurOpts}</select></label><label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:24px"><input type="checkbox" id="pi-urgent" data-bewaak style="width:auto"> Spoed</label></div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="pi-cancel">Annuleren</button><button class="btn btn-primary" id="pi-save">Opdracht aanmaken</button></div></div>`);
  $('#pi-name').focus();
  $('#pi-cancel').onclick = closeModal;
  $('#pi-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const name = $('#pi-name').value.trim();
    const problem = $('#pi-problem').value.trim();
    if (!name && !$('#pi-phone').value.trim()) return toast('Vul minimaal een naam of telefoonnummer in', true);
    const place = $('#pi-address').value.trim();
    try {
      await api('/api/orders', 'POST', {
        title: `${problem ? problem.split('\n')[0].slice(0, 60) : 'Telefonische aanvraag'}${place ? ' - ' + placeName(place) : ''}`,
        description: problem,
        status: 'nieuw',
        source: 'Telefoon',
        customerName: name || 'Onbekend (telefoon)',
        customerPhone: $('#pi-phone').value.trim(),
        customerAddress: place,
        monteurId: $('#pi-monteur').value || null,
        urgent: $('#pi-urgent').checked,
      });
      closeModal(); toast('Opdracht aangemaakt'); loadBoard();
    } catch (err) { toast(err.message, true); }
  });
}

// Opvolg-herinnering (snooze): kies wanneer deze kaart terug moet komen.
// Op het gekozen moment krijg je een pushmelding en een "opvolgen!"-vlag op de kaart.
function openSnoozeModal(o) {
  const pad = (n) => String(n).padStart(2, '0');
  const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const at = (daysAhead, hour) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(hour, 0, 0, 0); return toLocal(d); };
  const nextMonday = () => { const d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); d.setHours(9, 0, 0, 0); return toLocal(d); };
  modal(`
    <h2>${icon('clock', 16)} Herinnering — ${esc(o.title)}</h2>
    <p class="muted small">Wanneer moet deze opdracht terugkomen? Je krijgt dan een pushmelding en de opdracht krijgt een "opvolgen!"-vlag.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
      <button class="btn sn-q" data-at="${at(0, 16)}">Vanmiddag 16:00</button>
      <button class="btn sn-q" data-at="${at(1, 9)}">Morgen 09:00</button>
      <button class="btn sn-q" data-at="${at(2, 9)}">Over 2 dagen</button>
      <button class="btn sn-q" data-at="${nextMonday()}">Volgende week ma</button>
    </div>
    <label>Of kies zelf <input id="sn-custom" type="datetime-local" value="${esc((o.snoozeAt || '').slice(0, 16))}"></label>
    <div class="modal-actions">
      ${o.snoozeAt || o.snoozeDue ? '<button class="btn btn-danger" id="sn-clear">Herinnering weghalen</button>' : '<span></span>'}
      <div class="right"><button class="btn" id="sn-cancel">Annuleren</button><button class="btn btn-primary" id="sn-save">Instellen</button></div>
    </div>`);
  const set = async (val) => {
    try {
      await api(`/api/orders/${o.id}`, 'PATCH', { snoozeAt: val });
      toast(val ? 'Herinnering ingesteld' : 'Herinnering weggehaald');
      closeModal(); loadBoard();
    } catch (err) { toast(err.message, true); }
  };
  $$('.sn-q').forEach((b) => b.onclick = () => set(b.dataset.at));
  $('#sn-save').onclick = () => { const v = $('#sn-custom').value; if (!v) return toast('Kies een moment', true); set(v); };
  if ($('#sn-clear')) $('#sn-clear').onclick = () => set(null);
  $('#sn-cancel').onclick = () => openOrderModal(o.id);   // terug naar de opdracht, niet alles dicht
}

// ---------- Werkbon (uitgevoerd werk + materialen + handtekening klant) ----------
function openWerkbonModal(o) {
  const wb = o.werkbon || {};
  modal(`
    <h2>${icon('tag', 16)} Werkbon — ${esc(o.title)}</h2>
    <p class="muted small">Vul in wat er is gedaan. De klant kan hieronder tekenen. De werkbon blijft op de opdracht bewaard en kun je overnemen in de factuur.</p>
    <label>Uitgevoerd werk <textarea id="wb-work" rows="4" placeholder="bv. Loopwagens schuifpui vervangen (2x), rail gereinigd en afgesteld">${esc(wb.work || '')}</textarea></label>
    <label>Gebruikte materialen / onderdelen <textarea id="wb-mat" rows="2" placeholder="bv. 2x loopwagen GU 9-146, siliconenspray">${esc(wb.materials || '')}</textarea></label>
    <label>Handtekening klant ${wb.signatureAttachmentId ? '<span class="muted small">(al gezet — opnieuw tekenen vervangt)</span>' : ''}</label>
    <canvas id="wb-sign" width="600" height="160" style="width:100%;height:120px;border:1.5px dashed var(--border);border-radius:10px;background:#fff;touch-action:none"></canvas>
    <button type="button" class="btn btn-sm" id="wb-clear" style="margin-top:6px">Handtekening wissen</button>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="wb-cancel">Annuleren</button><button class="btn btn-primary" id="wb-save">Werkbon opslaan</button></div></div>`);
  // Simpel teken-canvas (muis + touch).
  const cv = $('#wb-sign'); const ctx = cv.getContext('2d');
  // Scherp op retina: canvas-bitmap op de echte pixelmaat van het vak (audit 16 sep).
  { const r = cv.getBoundingClientRect(); const dpr = Math.min(3, window.devicePixelRatio || 1); if (r.width) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); } }
  ctx.lineWidth = Math.max(2.2, cv.width / 260); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
  let drawing = false; let drew = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) * (cv.width / r.width), y: (p.clientY - r.top) * (cv.height / r.height) }; };
  // Bewegen op het DOCUMENT (net als bij bord-slepen): even buiten het vak = lijn
  // loopt gewoon door i.p.v. afbreken. ALLEEN tijdens het tekenen (28 sep 2026, audit):
  // voorheen bleven bij elk openen vier luisteraars op het document achter, waaronder een
  // niet-passieve touchmove die daarna élke veeg in de app eerst op JavaScript liet wachten.
  const move = (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
  const end = () => {
    drawing = false;
    document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', end);
    document.removeEventListener('touchmove', move); document.removeEventListener('touchend', end); document.removeEventListener('touchcancel', end);
  };
  const start = (e) => {
    drawing = true; drew = true; modalMarkeerVuil(); const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault();
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', end);
    document.addEventListener('touchmove', move, { passive: false }); document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  };
  cv.addEventListener('mousedown', start);
  cv.addEventListener('touchstart', start, { passive: false });
  $('#wb-clear').onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); drew = false; };
  $('#wb-cancel').onclick = () => openOrderModal(o.id);
  $('#wb-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try {
      let signatureAttachmentId = '';
      if (drew) {
        const dataBase64 = cv.toDataURL('image/png');
        const updated = await api(`/api/orders/${o.id}/attachments`, 'POST', { filename: `handtekening-${new Date().toISOString().slice(0, 10)}.png`, mime: 'image/png', dataBase64 });
        const atts = updated.attachments || [];
        signatureAttachmentId = atts.length ? (atts[atts.length - 1].id || '') : '';
      }
      const updatedOrder = await api(`/api/orders/${o.id}/werkbon`, 'POST', { work: $('#wb-work').value, materials: $('#wb-mat').value, signatureAttachmentId });
      const idx = state.orders.findIndex((x) => x.id === o.id); if (idx >= 0) state.orders[idx] = updatedOrder;
      // Terug naar de KAART (punt 3): de factuur is de volgende stap, niet het bord.
      toast('Werkbon opgeslagen — nu de factuur?'); openOrderModal(o.id); loadBoard();
    } catch (err) { toast(err.message, true); }
  });
}

// ---------- Factuur (regels, btw, versturen als PDF) ----------
// ---------- Factuur/offerte-editor (vanaf kaart óf losstaand) ----------
// type = 'factuur' of 'offerte' — telt alleen bij het AANMAKEN; bestaat er al een
// gekoppeld document, dan opent gewoon dat document (type wijzigt nooit stiekem).
function openInvoiceModal(o, type = 'factuur') {
  api(`/api/orders/${o.id}/invoice`).then(({ invoice, settings, priceList = [], bundles = [], documenten = [], reparatieAdresStandaard = '' }) => {
    if (documentKiezen(o, type, invoice)) return kiesDocument(o, type, { invoice, documenten });
    renderInvoiceEditor({
      inv: invoice || { lines: [], btwPct: settings.btwPct, note: '', status: 'concept', type },
      customer: o.customer || {}, order: o, contextTitle: o.title, werkbon: o.werkbon || null, priceList, bundles,
      reparatieAdresStandaard,
      haalRepStandaard: () => api(`/api/orders/${o.id}/invoice`).then((d) => d.reparatieAdresStandaard || ''),
      save: (body) => api(`/api/orders/${o.id}/invoice`, 'POST', { ...body, type }),
      after: () => loadBoard(),
    });
  }).catch((err) => toast(err.message, true));
}
// Eerst kiezen of meteen de editor? (26 okt 2026, wens eigenaar: ook een monteur moet bij een
// bestaande, afgeronde klant een NIEUWE offerte of factuur kunnen maken.) De knoppen openden
// altijd het éne gekoppelde document: de betaalde factuur van de oude klus, en bij "Offerte"
// zelfs die factuur. Meteen de editor alleen bij de gewone gang van zaken: nog geen document,
// of een lopende opdracht met een bewerkbaar document van hetzelfde soort.
function documentKiezen(o, type, invoice) {
  if (!invoice) return false;
  const vast = (invoice.status === 'betaald' && !!invoice.sentAt) || ['goedgekeurd', 'afgekeurd', 'oninbaar'].includes(invoice.status);
  return ['afgerond', 'geannuleerd'].includes(o.status) || invoice.type !== type || vast;
}
// Keuzevenster: bestaande facturen/offertes van deze klant (openen = bekijken/wijzigen) of
// een nieuwe. Een nieuwe is LOS (niet aan deze opdracht): een afgeronde opdracht blijft zo
// ongemoeid (status, DRS-fee, opvolging), en wie hem maakt ziet hem altijd terug bij Facturen.
function kiesDocument(o, type, { invoice, documenten = [] }) {
  const klant = o.customer?.name || o.intake?.name || 'deze klant';
  const andere = type === 'offerte' ? 'factuur' : 'offerte';
  const naam = (t) => (t === 'offerte' ? 'Offerte' : 'Factuur');
  const eurD = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
  const stTekst = (d) => (d.type === 'offerte'
    ? ({ concept: 'Concept', verzonden: 'Verzonden', goedgekeurd: 'Akkoord', afgekeurd: 'Afgewezen' }[d.status])
    : ({ concept: 'Concept', verzonden: 'Nog niet betaald', betaald: d.sentAt ? 'Betaald' : 'Betaald (nog niet verstuurd)', oninbaar: 'Afgeschreven' }[d.status])) || d.status;
  // Factuur gevraagd terwijl er een offerte aan de opdracht hangt: de juiste weg is die offerte
  // omzetten (blijft aan de opdracht gekoppeld, nooit twee facturen uit één offerte).
  const vanOfferte = type === 'factuur' && invoice && invoice.type === 'offerte' && invoice.status !== 'afgekeurd' ? invoice : null;
  modal(`
    <h2 data-dockeuze>${icon(type === 'offerte' ? 'file' : 'mail', 16)} ${naam(type)} — ${esc(klant)}</h2>
    <p class="muted small">${documenten.length ? `Deze klant heeft al ${documenten.length === 1 ? 'een factuur of offerte' : `${documenten.length} facturen/offertes`}. Tik erop om te bekijken of te wijzigen, of maak een nieuwe.` : 'Maak een nieuwe factuur of offerte voor deze klant.'}${['afgerond', 'geannuleerd'].includes(o.status) ? ' De afgeronde opdracht zelf blijft zoals hij is.' : ''}</p>
    <div class="doc-keuze-acties">
      ${vanOfferte ? `<button class="btn btn-primary" id="dk-van-offerte">Factuur maken van offerte ${esc(vanOfferte.number || '')}</button>` : ''}
      <button class="btn${vanOfferte ? '' : ' btn-primary'}" id="dk-nieuw">+ Nieuwe ${naam(type).toLowerCase()}</button>
      <button class="btn" id="dk-nieuw-ander">+ Nieuwe ${naam(andere).toLowerCase()}</button>
    </div>
    <div class="doc-keuze-lijst" id="dk-lijst">${documenten.map((d) => `
      <button type="button" class="doc-keuze-rij" data-inv="${esc(d.id)}">
        <span class="doc-keuze-kop"><strong>${naam(d.type)} ${esc(d.number)}</strong> <span class="inv-st ${esc(d.status)}">${esc(stTekst(d))}</span></span>
        <span class="muted small">${esc(fmtDateShort(d.sentAt || d.createdAt))} · ${eurD(d.totalIncl)} · ${d.bijDezeOpdracht ? 'bij deze opdracht' : d.orderTitle ? esc(d.orderTitle.slice(0, 40)) : 'los'}${d.vergrendeld ? ` · vergrendeld (wijzigen via Kopieer${d.type !== 'offerte' && pinKnopMag() ? ' of Corrigeren' : ''})` : ''}</span>
      </button>`).join('')}</div>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="dk-sluit">Sluiten</button></div></div>`);
  $('#dk-sluit').onclick = closeModal;
  $$('#dk-lijst .doc-keuze-rij').forEach((b) => { b.onclick = () => openStandaloneInvoice(b.dataset.inv); });
  const nieuw = (t) => (ev) => eenKeer(ev.currentTarget, async () => {
    try { const r = await api('/api/invoices', 'POST', { customerId: o.customerId, type: t }); openStandaloneInvoice((r.invoice || r).id); }
    catch (err) { toast(err.message, true); }
  });
  $('#dk-nieuw').onclick = nieuw(type);
  $('#dk-nieuw-ander').onclick = nieuw(andere);
  const vo = $('#dk-van-offerte');
  if (vo) vo.onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try {
      const f = await api(`/api/invoices/${vanOfferte.id}/copy`, 'POST', { type: 'factuur' });
      toast(f.bestaand ? `Factuur ${f.number} bestond al — geopend` : `Factuur ${f.number} aangemaakt`);
      openStandaloneInvoice(f.id);
    } catch (err) { toast(err.message, true); }
  });
}

// TRUSTPILOT VANAF EEN FACTUUR (6 okt 2026): knop naast Review in de lijst én in de editor.
// Alleen kantoor en alleen als het BCC-adres is ingesteld. Al uitgenodigd → eerst vragen.
function trustpilotKnopMag() {
  return state.me && state.me.role !== 'monteur' && !!state.meta?.trustpilot?.aan;
}
// VASTPINNEN (16 okt 2026): beheerder + assistente zetten een belangrijke factuur/offerte
// bovenaan. Vastpinnen vraagt een optionele reden; losmaken gaat direct (makkelijk terug).
function pinKnopMag() {
  return !!state.me && (state.me.role === 'admin' || state.me.role === 'assistent');
}
// AFSCHRIJVEN / ONINBAAR (16 okt 2026, keuze A van de eigenaar): een open factuur waarvan
// je het geld niet meer verwacht. Blijft bewaard, telt niet meer als openstaand, krijgt geen
// herinneringen en is geen omzet. Terugzetten kan altijd. Werkt voor één of meerdere.
async function schrijfFacturenAf(lijst) {
  const eurA = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
  const totaal = lijst.reduce((t, i) => t + (Number(i.totalIncl) || 0), 0);
  const een = lijst.length === 1;
  const reden = await vraagTekst({
    titel: een ? `Factuur ${lijst[0].number || ''} afschrijven` : `${lijst.length} facturen afschrijven`,
    uitleg: `${een ? 'Deze factuur' : 'Deze facturen'} (${eurA(totaal)}) ${een ? 'telt' : 'tellen'} daarna niet meer als openstaand, ${een ? 'krijgt' : 'krijgen'} geen herinneringen meer en ${een ? 'is' : 'zijn'} geen omzet. ${een ? 'Hij blijft' : 'Ze blijven'} bewaard; terugzetten naar open kan altijd.`,
    label: 'Reden (optioneel)', placeholder: 'bv. klant reageert niet meer', knop: een ? 'Afschrijven' : `Alle ${lijst.length} afschrijven`, valideer: () => '',
  });
  if (reden === null) return 0;
  let gelukt = 0; const fouten = [];
  for (const i of lijst) {
    try { await api(`/api/invoices/${i.id}/status`, 'POST', { status: 'oninbaar', reden }); gelukt++; }
    catch (err) { fouten.push(`${i.number || i.id}: ${err.message}`); }
  }
  if (fouten.length) toast(`${gelukt} van ${lijst.length} afgeschreven. Niet gelukt: ${fouten.slice(0, 3).join(' · ')}`, true);
  else toast(een ? 'Afgeschreven — telt niet meer als openstaand' : `${gelukt} facturen afgeschreven`);
  return gelukt;
}
async function zetFactuurPin(invId, pin, { nummer = '', notitie = '' } = {}) {
  let reden = '';
  if (pin) {
    reden = await vraagTekst({
      titel: `${nummer ? nummer + ' ' : ''}vastpinnen`,
      uitleg: 'Vastgepind staat altijd bovenaan bij Facturen, voor jou én je collega. Waarom is hij belangrijk? (mag leeg blijven)',
      label: 'Reden (optioneel)', waarde: notitie, placeholder: 'bv. klant belt vrijdag terug', knop: 'Vastpinnen', valideer: () => '',
    });
    if (reden === null) return null;
  }
  const r = await api(`/api/invoices/${invId}/pin`, 'POST', pin ? { pin: true, notitie: reden } : { pin: false });
  toast(pin ? 'Vastgepind — staat nu bovenaan' : 'Losgemaakt');
  return r;
}
async function stuurTrustpilotFactuur(invId, alDatum, btn, klaar) {
  if (!confirm(alDatum ? `Deze klant is al uitgenodigd voor Trustpilot (${fmtDateShort(alDatum)}). Toch nog een keer sturen?` : 'Trustpilot-uitnodiging sturen?\n\nDe klant krijgt een kort bedankmailtje; Trustpilot stuurt daarna zelf het reviewverzoek.')) return;
  const oud = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Versturen…'; }
  const stuur = (force) => api(`/api/invoices/${invId}/trustpilot`, 'POST', { force });
  try {
    let r;
    try { r = await stuur(!!alDatum); }
    catch (err) {
      // Klant al via een andere factuur/opdracht uitgenodigd → server meldt dat; eerst vragen.
      if (!/al uitgenodigd/i.test(err.message) || !confirm(`${err.message}\n\nToch nog een keer sturen?`)) throw err;
      r = await stuur(true);
    }
    toast(`Trustpilot-uitnodiging verstuurd naar ${r.to}`);
    if (btn) { btn.disabled = false; btn.innerHTML = `${icon('sparkles', 13)} Trustpilot ✓`; btn.dataset.al = r.trustpilotAt || ''; }
    if (klaar) klaar(r);
  } catch (err) { toast(err.message, true); if (btn) { btn.disabled = false; btn.innerHTML = oud; } }
}
function openStandaloneInvoice(invId) {
  api(`/api/invoices/${invId}`).then(({ invoice, customer, order, priceList = [], bundles = [], reparatieAdresStandaard = '' }) => {
    renderInvoiceEditor({
      inv: invoice, customer: customer || {}, order: order || null, contextTitle: order?.title || (customer?.name || ''), werkbon: order?.werkbon || null, priceList, bundles,
      reparatieAdresStandaard,
      haalRepStandaard: () => api(`/api/invoices/${invoice.id}`).then((d) => d.reparatieAdresStandaard || ''),
      save: (body) => api(`/api/invoices/${invoice.id}`, 'PATCH', body),
      // Ook Cijfers bijwerken als de factuur vanaf daar is geopend ("Facturen deze maand").
      after: () => { if (state._invoices) loadInvoices(); if (state.view === 'finance') loadFinance().catch(() => {}); },
    });
  }).catch((err) => toast(err.message, true));
}

// PDF delen (mobiel: native deel-menu -> WhatsApp / Bestanden / Mail) of anders
// downloaden (desktop). Werkt voor facturen én offertes.
async function shareInvoicePdf(invId, label, btn) {
  const safe = String(label || 'document').replace(/[^\w\-. ]+/g, '').trim() || 'document';
  const prev = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Bezig…'; }
  try {
    const resp = await fetch(`/api/invoices/${invId}/pdf`, { credentials: 'same-origin' });
    if (!resp.ok) throw new Error('PDF ophalen mislukt');
    const blob = await resp.blob();
    const file = new File([blob], `${safe}.pdf`, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: safe, text: `${safe} — Keyservice` }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; /* anders: downloaden */ }
    }
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = objUrl; a.download = `${safe}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
    toast('PDF gedownload');
  } catch (err) { toast(err.message || 'Delen mislukt', true); }
  finally { if (btn) { btn.disabled = false; btn.textContent = prev; } }
}

// Factuur/offerte (opnieuw) versturen naar de klant. Vraagt naar het e-mailadres
// (voorgevuld met het huidige/laatst gebruikte) zodat een verkeerd adres direct te
// corrigeren is. Mag zo vaak als nodig; een betaalde factuur blijft betaald.
// Bij een FACTUUR (opts.factuur) volgt daarna de betaald-keuze (3 okt 2026).
async function resendInvoice(invId, label, prefillEmail, after, opts = {}) {
  const to = await vraagTekst({ titel: `${label} versturen`, uitleg: 'Controleer het e-mailadres van de klant voordat je verstuurt.', label: 'E-mailadres', waarde: prefillEmail || '', type: 'email', knop: opts.factuur ? 'Volgende' : 'Versturen', valideer: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'Dit is geen geldig e-mailadres' });
  if (to === null) return; // geannuleerd
  const addr = to.trim();
  let keuze = null;
  if (opts.factuur) {
    keuze = await vraagBetaaldBijVersturen({ nummer: opts.nummer, bedrag: opts.bedrag, doel: addr, kanaal: 'e-mail', huidig: opts.status, alVerstuurd: true, trustpilotAl: opts.trustpilotAl || '', uit: opts.uit = {} });
    if (keuze === null) return;
  }
  try {
    const r = await api(`/api/invoices/${invId}/send`, 'POST', keuze === null ? { to: addr } : { to: addr, betaald: keuze, trustpilot: !!(opts.uit && opts.uit.trustpilot) });
    toast(`Verstuurd naar ${r.invoice?.sentTo || addr}${betaaldToast(keuze)}${r.trustpilot ? ' + Trustpilot-uitnodiging' : ''}`);
    if (after) after();
  } catch (err) { toast(err.message, true); }
}

function renderInvoiceEditor(ctx) {
  const { inv, customer, priceList, bundles = [] } = ctx;
  const isQuote = inv.type === 'offerte';
  const woord = isQuote ? 'Offerte' : 'Factuur';
  // Vergrendeld = verstuurd én betaald, of goedgekeurde offerte. Een betaalde factuur
  // die nog niet is verstuurd (standaard betaald, 20 sep 2026) blijft gewoon bewerkbaar.
  const vast = (inv.status === 'betaald' && !!inv.sentAt) || inv.status === 'goedgekeurd';
  // CORRIGEREN BINNEN HETZELFDE NUMMER (23 nov 2026, wens eigenaar): kantoor mag een
  // vergrendelde FACTUUR met een reden corrigeren. ctx.correctie = { reden } zet de velden
  // voor deze ene bewerking open; de eerste keer opslaan stuurt de reden mee en daarna is
  // de factuur weer vergrendeld. Een goedgekeurde offerte blijft dicht.
  const magCorrigeren = vast && !isQuote && inv.status === 'betaald' && pinKnopMag();
  const corr = magCorrigeren && ctx.correctie && ctx.correctie.reden ? ctx.correctie : null;
  const locked = vast && !corr;
  // Reparatielocatie (23 nov 2026): staat op de PDF; standaard het adres van de opdracht,
  // anders van de klant. Alleen een AFWIJKEND adres wordt op de factuur zelf bewaard.
  let repStandaard = String(ctx.reparatieAdresStandaard || '');
  const laatsteCorr = (inv.correcties || []).slice(-1)[0] || null;
  const betaaldOngestuurd = inv.status === 'betaald' && !inv.sentAt;
  const toExcl = (l) => l.priceExcl !== undefined ? l.priceExcl : Math.round(((l.priceIncl || 0) / (1 + (Number(inv.btwPct) || 21) / 100)) * 100) / 100;
  inv.lines = (inv.lines || []).map((l) => ({ ...l, priceExcl: toExcl(l) }));
  if (!inv.lines.length) inv.lines = [{ description: '', qty: 1, priceExcl: 0 }];
  const eur = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
  const stLabel = betaaldOngestuurd ? 'Betaald ✓ (nog niet verstuurd)' : ({ concept: 'Concept', verzonden: 'Verzonden — nog niet betaald', betaald: 'Betaald ✓', goedgekeurd: 'Goedgekeurd ✓', afgekeurd: 'Afgekeurd' }[inv.status] || inv.status);
  const lineRow = (l, i) => `
    <div class="inv-line" data-i="${i}" style="display:flex;gap:6px;margin-bottom:6px;align-items:center">
      <input class="il-desc" value="${esc(l.description || '')}" placeholder="Omschrijving" style="flex:3">
      <input class="il-qty" type="number" min="0" step="1" value="${esc(String(l.qty ?? 1))}" style="width:64px" title="Aantal">
      <input class="il-price" type="number" min="0" step="0.01" value="${esc(String(l.priceExcl ?? 0))}" style="width:96px" title="Prijs per stuk (EXCL. btw)">
      <button type="button" class="btn btn-sm il-del" title="Regel weghalen">${icon('x', 12)}</button>
    </div>`;
  modal(`
    <h2>${icon('mail', 16)} ${woord} — ${esc(customer.name || ctx.contextTitle || '')}</h2>
    <p class="muted small">${inv.number ? `Nummer <strong>${esc(inv.number)}</strong> · status: <strong>${esc(stLabel)}</strong>${inv.sentTo ? ` · verstuurd naar ${esc(inv.sentTo)}` : ''}` : `Nieuw${isQuote ? ' concept' : ''} — het ${woord.toLowerCase()}nummer wordt bij opslaan toegekend.`} Prijzen voer je <strong>EXCL. btw</strong> in; de btw komt erbovenop.${locked ? ' <strong>Dit document is vergrendeld.</strong>' : ''}</p>
    ${inv.akkoordKlant ? `<div class="ov-akkoord" id="inv-akkoord">${icon('check', 15)}<span><strong>Klant ging online akkoord</strong> op ${esc(fmtDateShort(inv.akkoordKlant.at))}${inv.akkoordKlant.naam ? ` (${esc(inv.akkoordKlant.naam)})` : ''} — via de knop in de mail of het appje.</span></div>` : ''}
    ${locked && magCorrigeren ? `<div class="inv-corr-rij"><span class="muted small">Zit er een fout in? Je kunt deze factuur corrigeren; het nummer blijft hetzelfde.</span><button type="button" class="btn btn-sm" id="inv-corr" data-geen-focus>${icon('edit', 13)} Corrigeren</button></div>` : ''}
    ${corr ? `<div class="inv-corr-melding" id="inv-corr-melding"><strong>Je corrigeert deze factuur. Het nummer blijft ${esc(inv.number || '')}.</strong><span class="muted small">Reden: ${esc(corr.reden)}. Status, betaaldatum en verzenddatum blijven staan; op de PDF komt "Gecorrigeerde versie". Stuur de factuur na het opslaan opnieuw naar de klant.</span></div>` : ''}
    ${!corr && inv.gecorrigeerdAt ? `<div class="inv-gecorr-regel muted small" id="inv-gecorr">Gecorrigeerd op ${esc(fmtDateShort(inv.gecorrigeerdAt))}${laatsteCorr ? `${laatsteCorr.door ? ' door ' + esc(laatsteCorr.door) : ''}${laatsteCorr.reden ? ' — ' + esc(laatsteCorr.reden) : ''}` : ''}${(inv.correcties || []).length > 1 ? ` (${inv.correcties.length} correcties)` : ''}</div>` : ''}
    ${customer.id ? `<details class="pl-collapse" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600;padding:8px 0">${icon('user', 13)} Klantgegevens${customer.name ? ' — ' + esc(customer.name) : ''} (klik om te wijzigen)</summary>
      <div class="row" style="margin-top:8px"><label>Naam <input id="cust-name" value="${esc(customer.name || '')}"></label><label>Telefoon <input id="cust-phone" value="${esc(customer.phone || '')}"></label></div>
      <div class="row"><label>E-mail <input id="cust-email" value="${esc(customer.email || '')}"></label><label>Adres (straat, postcode, plaats) <input id="cust-address" value="${esc(customer.address || '')}"></label></div>
      <button type="button" class="btn btn-sm" id="cust-save">Klantgegevens opslaan</button><span class="muted small" style="margin-left:8px">Wijzigingen gelden voor deze klant overal in het CRM.</span>
    </details>` : ''}
    <div class="inv-rep">
      <label>Reparatielocatie <input id="inv-rep" value="${esc(inv.reparatieAdres || repStandaard)}" maxlength="200" placeholder="Straat en huisnummer, postcode, plaats" autocomplete="off" ${locked ? 'disabled' : ''}></label>
      <div class="muted small">Staat zo op de PDF. Leeg laten = adres van de opdracht of de klant.</div>
    </div>
    ${bundles.length && !locked ? `<details class="pl-collapse" open style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:600;padding:8px 0">${icon('tag', 13)} Pakketten — één klik voegt meerdere regels toe</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${bundles.map((bn, bi) => { const tot = (bn.lines || []).reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.priceExcl) || 0), 0); return `<button type="button" class="chip bn-add" data-bi="${bi}" title="${esc((bn.lines || []).map((l) => l.description).join(' · '))}" style="cursor:pointer;border-color:var(--brand,#2563eb)">${icon('tag', 12)} ${esc(bn.name.slice(0, 40))} · ${bn.lines.length} regels · ${eur(tot)}</button>`; }).join('')}</div></details>` : ''}
    ${priceList.length && !locked ? `<details class="pl-collapse" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600;padding:8px 0">${icon('tag', 13)} Prijzenlijst — klik om te openen en snel toe te voegen</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${priceList.map((p, pi) => `<button type="button" class="chip pl-add" data-pi="${pi}" title="€ ${Number(p.priceExcl).toFixed(2)} excl. btw" style="cursor:pointer">${esc(p.description.slice(0, 44))} · ${eur(p.priceExcl)}</button>`).join('')}</div></details>` : ''}
    <div id="inv-lines">${inv.lines.map(lineRow).join('')}</div>
    ${locked ? '' : `<button type="button" class="btn btn-sm" id="il-add">+ Regel toevoegen</button>
    ${ctx.werkbon?.work ? `<button type="button" class="btn btn-sm" id="il-werkbon">Werkbon overnemen als regel</button>` : ''}
    ${hasPerm('settings') ? `<button type="button" class="btn btn-sm" id="il-to-pricelist" title="Alle regels hierboven toevoegen aan je vaste prijzenlijst">${icon('tag', 12)} Regels → prijslijst</button>
    <button type="button" class="btn btn-sm" id="il-to-bundle" title="Deze regels bewaren als pakket, om ze later met één klik toe te voegen">${icon('tag', 12)} Regels → pakket</button>` : ''}
    <button type="button" class="btn btn-sm" id="il-refresh-prices" title="Regels bijwerken naar de huidige prijzen uit je prijslijst (op omschrijving)">${icon('refresh', 12)} Prijzen bijwerken</button>`}
    <div class="row" style="margin-top:10px"> <label>Btw-tarief <select id="inv-btw" ${locked ? 'disabled' : ''}><option value="21" ${Number(inv.btwPct) === 21 ? 'selected' : ''}>21%</option><option value="9" ${Number(inv.btwPct) === 9 ? 'selected' : ''}>9%</option><option value="0" ${Number(inv.btwPct) === 0 ? 'selected' : ''}>0%</option></select></label>
      <label>Opmerking op de ${esc(woord.toLowerCase())} <input id="inv-note" value="${esc(inv.note || '')}" placeholder="optioneel" ${locked ? 'disabled' : ''}></label> </div>
    <div class="row"> <label>Korting <select id="inv-disc-type" ${locked ? 'disabled' : ''}><option value="" ${!inv.discount ? 'selected' : ''}>Geen korting</option><option value="pct" ${inv.discount?.type === 'pct' ? 'selected' : ''}>Percentage (%)</option><option value="bedrag" ${inv.discount?.type === 'bedrag' ? 'selected' : ''}>Vast bedrag (excl. btw)</option></select></label>
      <label>Kortingswaarde <input id="inv-disc-val" type="number" min="0" step="0.01" value="${esc(String(inv.discount?.value ?? ''))}" placeholder="bv. 10" ${locked ? 'disabled' : ''}></label> </div>
    ${locked || corr ? (inv.signature ? `<div style="margin:10px 0"><div class="muted small">Handtekening voor akkoord:</div><img src="${esc(inv.signature)}" alt="handtekening" style="max-width:200px;border:1px solid var(--line-soft, #e5e7eb);border-radius:6px;background:#fff"></div>` : '') : `
    <details class="pl-collapse" style="margin:12px 0" ${state.me?.role === 'monteur' ? 'open' : ''}><summary style="cursor:pointer;font-weight:600;padding:8px 0">${icon('edit', 13)} Handtekening voor akkoord${inv.signature ? ' — gezet ✓' : ' (optioneel)'}</summary>
      <p class="muted small" style="margin:6px 0">Laat de klant hier tekenen; de handtekening komt op de PDF als bewijs van akkoord. Werkt ook zonder werkbon.</p>
      <canvas id="inv-sig" width="360" height="120" style="border:1px solid var(--line-soft, #cbd5e1);border-radius:8px;background:#fff;touch-action:none;max-width:100%;cursor:crosshair"></canvas>
      <div style="margin-top:6px"><button type="button" class="btn btn-sm" id="inv-sig-clear">Wissen</button><span class="muted small" id="inv-sig-status" style="margin-left:8px">${inv.signature ? 'Er staat al een handtekening — teken opnieuw om te vervangen, of Wissen om te verwijderen.' : ''}</span></div>
    </details>`}
    <div id="inv-totals" class="muted small" style="margin:8px 0;font-size:14px"></div>
    <div class="modal-actions">
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${corr ? '<span class="muted small" style="align-self:center">Sla de correctie op, of sluit het venster om niets te wijzigen.</span>' : `
        ${inv.id && !isQuote && inv.status === 'verzonden' ? `<button class="btn btn-success" id="inv-paid">✓ Betaald</button><button class="btn" id="inv-remind">${icon('bell', 13)} Herinnering</button>` : ''}
        ${inv.id && !isQuote && inv.status === 'concept' ? `<button class="btn btn-success" id="inv-paid">✓ Betaald</button>` : ''}
        ${inv.id && !isQuote && inv.status === 'verzonden' && pinKnopMag() ? `<button class="btn" id="inv-afschrijf" title="Verwacht je dit geld niet meer? Telt daarna niet meer als openstaand en krijgt geen herinneringen">Afschrijven</button>` : ''}
        ${inv.id && !isQuote && inv.status === 'oninbaar' ? `<span class="inv-st oninbaar" style="align-self:center">Afgeschreven${inv.oninbaar?.reden ? ': ' + esc(inv.oninbaar.reden) : ''}</span>${pinKnopMag() ? `<button class="btn btn-success" id="inv-paid">✓ Toch betaald</button><button class="btn" id="inv-heropen">Terug naar open</button>` : ''}` : ''}
        ${inv.id && !isQuote && inv.status === 'betaald' ? `<button class="btn" id="inv-unpaid" title="${inv.sentAt ? 'Terug naar Verzonden — de factuur staat dan open en kan herinnerd worden' : 'Terug naar Concept — de factuur staat dan open'}">Nog niet betaald</button>` : ''}
        ${inv.id && !isQuote && (inv.sentAt || inv.status === 'betaald') && trustpilotKnopMag() ? `<button class="btn" id="inv-tp" title="${inv.trustpilotAt ? 'Al uitgenodigd op ' + esc(fmtDateShort(inv.trustpilotAt)) : 'Stuur de klant een bedankmailtje met de Trustpilot-uitnodiging (BCC)'}">${icon('sparkles', 13)} Trustpilot${inv.trustpilotAt ? ' ✓' : ''}</button>` : ''}
        ${inv.id && isQuote && inv.status === 'verzonden' ? `<button class="btn btn-success" id="inv-accept">✓ Goedgekeurd</button><button class="btn btn-danger" id="inv-reject">✗ Afgekeurd</button><button class="btn" id="inv-qremind" title="Vriendelijke herinnering: per e-mail met PDF, of via WhatsApp als de klant alleen een 06 heeft">${icon('bell', 13)} Herinnering${inv.quoteFollowupCount ? ` (${inv.quoteFollowupCount}x)` : ''}</button>` : ''}
        ${inv.id && isQuote && (inv.status === 'goedgekeurd' || inv.status === 'verzonden') ? `<button class="btn" id="inv-tofactuur">${inv.convertedInvoiceId ? '→ Open factuur' : '→ Maak factuur'}</button>` : ''}
        ${inv.id ? `<button class="btn" id="inv-copy">${icon('merge', 13)} Kopieer</button>` : ''}
        ${inv.id && pinKnopMag() ? `<button class="btn${inv.vastgepind ? ' inv-pin-aan' : ''}" id="inv-pin" title="${inv.vastgepind ? 'Vastgepind — staat bovenaan bij Facturen. Klik om los te maken.' : 'Bovenaan zetten bij Facturen (voor jou en je collega)'}">${icon('punaise', 13)} ${inv.vastgepind ? 'Losmaken' : 'Vastpinnen'}</button>` : ''}
        ${inv.id && !locked && (state.me?.role === 'admin' || inv.status === 'concept' || (inv.status === 'betaald' && !inv.sentAt)) ? `<button class="btn btn-danger" id="inv-del">${icon('trash', 13)} Verwijder</button>` : ''}`}
      </div>
      <div class="right">
        ${inv.id ? `<a class="btn" target="_blank" rel="noopener" href="/api/invoices/${inv.id}/pdf">${icon('eye', 14)} PDF openen</a>` : ''}
        ${inv.id ? `<button class="btn" id="inv-share">${icon('paperclip', 14)} Delen / opslaan</button>` : ''}
        ${inv.id && locked ? `<button class="btn" id="inv-resend">${icon('mail', 14)} Verstuur opnieuw</button>` : ''}
        <button class="btn" id="inv-cancel">Sluiten</button>
        ${locked ? '' : `<button class="btn${corr ? ' btn-primary' : ''}" id="inv-save">${corr ? 'Correctie opslaan' : inv.id && inv.status === 'concept' ? 'Concept opslaan' : 'Opslaan'}</button>
        ${inv.status === 'oninbaar' || corr ? '' : `<button class="btn btn-primary" id="inv-send">${inv.sentAt ? 'Opnieuw versturen' : 'Versturen naar klant'}</button>
        <button class="btn" id="inv-send-wa" title="Stuur de PDF als WhatsApp-bericht naar de klant">${icon('whatsapp', 14)} Via WhatsApp</button>`}`}
      </div>
    </div>`);
  const readLines = () => $$('#inv-lines .inv-line').map((row) => ({
    description: $('.il-desc', row).value, qty: Number($('.il-qty', row).value) || 0, priceExcl: Number($('.il-price', row).value) || 0,
  })).filter((l) => l.description || l.priceExcl > 0);
  const readDiscount = () => {
    const type = $('#inv-disc-type')?.value || '';
    const value = Number($('#inv-disc-val')?.value) || 0;
    return type && value > 0 ? { type, value } : null;
  };
  const renderTotals = () => {
    const btw = Number($('#inv-btw').value);
    const sub = readLines().reduce((s, l) => s + l.qty * l.priceExcl, 0);
    // Zelfde rekenwijze als de server: korting van het subtotaal EXCL btw af,
    // daarna de btw over het verlaagde bedrag.
    const d = readDiscount();
    const korting = d ? (d.type === 'pct' ? sub * Math.min(100, d.value) / 100 : Math.min(d.value, sub)) : 0;
    const excl = sub - korting;
    const btwBedrag = excl * (btw / 100);
    $('#inv-totals').innerHTML = `${korting > 0 ? `Subtotaal: <strong>${eur(sub)}</strong> · korting${d.type === 'pct' ? ` (${d.value}%)` : ''}: <strong>- ${eur(korting)}</strong> · ` : ''}Totaal excl. btw: <strong>${eur(excl)}</strong> · btw ${btw}%: <strong>${eur(btwBedrag)}</strong> · <span style="font-size:16px">Totaal incl. btw: <strong>${eur(excl + btwBedrag)}</strong></span>`;
  };
  if ($('#inv-disc-type')) $('#inv-disc-type').onchange = renderTotals;
  if ($('#inv-disc-val')) $('#inv-disc-val').oninput = renderTotals;
  const bindRows = () => {
    $$('#inv-lines input').forEach((i) => i.oninput = renderTotals);
    $$('#inv-lines .il-del').forEach((b) => b.onclick = () => { b.closest('.inv-line').remove(); renderTotals(); });
  };
  bindRows(); renderTotals();
  $('#inv-btw').onchange = renderTotals;
  if ($('#il-add')) $('#il-add').onclick = () => { $('#inv-lines').insertAdjacentHTML('beforeend', lineRow({ description: '', qty: 1, priceExcl: 0 }, 99)); bindRows(); renderTotals(); };
  $$('.pl-add').forEach((b) => b.onclick = () => { const p = priceList[Number(b.dataset.pi)]; if (!p) return; $('#inv-lines').insertAdjacentHTML('beforeend', lineRow({ description: p.description, qty: 1, priceExcl: p.priceExcl }, 99)); bindRows(); renderTotals(); });
  // Pakket: voeg ALLE regels van het pakket in één keer toe (arbeid + producten los).
  $$('.bn-add').forEach((b) => b.onclick = () => {
    const bn = (ctx.bundles || [])[Number(b.dataset.bi)]; if (!bn) return;
    // Een lege eerste regel (het standaard-lege concept) eerst opruimen.
    const first = $('#inv-lines .inv-line');
    if (first && !$('.il-desc', first).value.trim() && !(Number($('.il-price', first).value) > 0)) first.remove();
    for (const l of bn.lines || []) $('#inv-lines').insertAdjacentHTML('beforeend', lineRow({ description: l.description, qty: l.qty ?? 1, priceExcl: l.priceExcl ?? 0 }, 99));
    bindRows(); renderTotals(); toast(`Pakket "${bn.name}" toegevoegd (${bn.lines.length} regels)`);
  });
  // Alle huidige regels opslaan in de vaste prijslijst (losse producten).
  if ($('#il-to-pricelist')) $('#il-to-pricelist').onclick = async () => {
    const items = readLines(); if (!items.length) { toast('Geen regels om op te slaan', true); return; }
    try { const r = await api('/api/pricelist/add', 'POST', { items }); toast(`${r.added} nieuw in de prijslijst opgeslagen (${items.length} regel(s) verwerkt)`); }
    catch (err) { toast(err.message, true); }
  };
  // Alle huidige regels opslaan als pakket (bundel) onder een naam naar keuze.
  if ($('#il-to-bundle')) $('#il-to-bundle').onclick = async () => {
    const items = readLines(); if (!items.length) { toast('Geen regels om op te slaan', true); return; }
    const name = await vraagTekst({ titel: 'Regels opslaan als pakket', uitleg: 'Een pakket voegt deze regels voortaan met één klik toe aan een factuur of offerte.', label: 'Naam van het pakket', waarde: ctx.contextTitle || '', placeholder: 'bv. Hefschuifpui complete reparatie', knop: 'Opslaan' });
    if (!name || !name.trim()) return;
    try { await api('/api/bundles/add', 'POST', { name: name.trim(), lines: items }); toast(`Pakket "${name.trim()}" opgeslagen — voortaan één klik`); }
    catch (err) { toast(err.message, true); }
  };
  // PRIJZEN BIJWERKEN: regels die al op dit concept staan krijgen de HUIDIGE prijs uit
  // de prijslijst (match op omschrijving). Een bestaand document verandert nooit vanzelf
  // — je ziet eerst wat er wijzigt en bevestigt zelf.
  if ($('#il-refresh-prices')) $('#il-refresh-prices').onclick = () => {
    const norm = (d) => String(d || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const prijs = new Map((priceList || []).map((p) => [norm(p.description), Number(p.priceExcl) || 0]));
    const wijzigingen = [];
    for (const row of $$('#inv-lines .inv-line')) {
      const d = norm($('.il-desc', row).value);
      const nieuw = prijs.get(d);
      if (nieuw === undefined) continue;
      const oud = Number($('.il-price', row).value) || 0;
      if (oud !== nieuw) wijzigingen.push({ row, oud, nieuw, desc: $('.il-desc', row).value });
    }
    if (!wijzigingen.length) return toast('Alle regels staan al op de huidige prijslijst-prijzen');
    const eur = (n) => '€ ' + Number(n).toFixed(2).replace('.', ',');
    const lijst = wijzigingen.slice(0, 8).map((w) => `• ${w.desc}: ${eur(w.oud)} → ${eur(w.nieuw)}`).join('\n');
    if (!confirm(`${wijzigingen.length} regel(s) bijwerken naar de huidige prijslijst?\n\n${lijst}${wijzigingen.length > 8 ? `\n… en nog ${wijzigingen.length - 8}` : ''}`)) return;
    for (const w of wijzigingen) $('.il-price', w.row).value = w.nieuw;
    bindRows(); renderTotals();
    toast(`${wijzigingen.length} regel(s) bijgewerkt — vergeet niet op te slaan`);
  };
  if ($('#il-werkbon')) $('#il-werkbon').onclick = () => { $('#inv-lines').insertAdjacentHTML('beforeend', lineRow({ description: (ctx.werkbon.work || '').replace(/\s+/g, ' ').slice(0, 200), qty: 1, priceExcl: 0 }, 99)); bindRows(); renderTotals(); };
  // Handtekening-canvas: teken direct op de factuur/offerte (los van een werkbon).
  let sigDrawn = false;   // klant heeft nu getekend
  let sigCleared = false; // klant heeft "Wissen" gebruikt (bestaande weghalen)
  const sigCanvas = $('#inv-sig');
  if (sigCanvas) {
    const cctx = sigCanvas.getContext('2d');
    cctx.lineWidth = 2; cctx.lineCap = 'round'; cctx.strokeStyle = '#111827';
    let drawing = false, lastX = 0, lastY = 0;
    const pos = (e) => { const r = sigCanvas.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (sigCanvas.width / r.width), y: (t.clientY - r.top) * (sigCanvas.height / r.height) }; };
    const start = (e) => { e.preventDefault(); drawing = true; const p = pos(e); lastX = p.x; lastY = p.y; };
    const move = (e) => { if (!drawing) return; e.preventDefault(); const p = pos(e); cctx.beginPath(); cctx.moveTo(lastX, lastY); cctx.lineTo(p.x, p.y); cctx.stroke(); lastX = p.x; lastY = p.y; sigDrawn = true; sigCleared = false; const st = $('#inv-sig-status'); if (st) st.textContent = ''; };
    // pointerup op window alleen tijdens het tekenen (28 sep 2026, audit): voorheen bleef er
    // bij elk openen van de editor een luisteraar op window achter.
    const end = () => { drawing = false; window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    const startMet = (e) => { start(e); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); };
    sigCanvas.addEventListener('pointerdown', startMet); sigCanvas.addEventListener('pointermove', move);
    if ($('#inv-sig-clear')) $('#inv-sig-clear').onclick = () => { cctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height); sigDrawn = false; sigCleared = true; const st = $('#inv-sig-status'); if (st) st.textContent = inv.signature ? 'Handtekening wordt verwijderd bij opslaan.' : ''; };
  }
  const readSignature = () => {
    if (sigDrawn && sigCanvas) return sigCanvas.toDataURL('image/png');
    if (sigCleared) return '';
    return undefined; // niet aangeraakt = bestaande handtekening behouden
  };
  // Reparatielocatie: staat het veld (nog) op de standaard, dan sturen we LEEG mee — de
  // factuur blijft dan het adres van de opdracht/klant volgen in plaats van het te bevriezen.
  const readRep = () => { const el = $('#inv-rep'); if (!el) return undefined; const v = el.value.trim(); return v === repStandaard ? '' : v; };
  const saveConcept = async () => {
    const body = { lines: readLines(), btwPct: Number($('#inv-btw').value), note: $('#inv-note').value, discount: readDiscount() || {} };
    const rep = readRep();
    if (rep !== undefined) body.reparatieAdres = rep;
    const sig = readSignature();
    if (sig !== undefined) body.signature = sig;
    if (corr) body.correctie = { reden: corr.reden };
    return ctx.save(body);
  };
  // WAARSCHUWING (op verzoek Abdel): een al VERZONDEN factuur/offerte wijzig je niet
  // zomaar — de klant heeft al een andere versie ontvangen. Wijzigen mag, maar pas
  // na deze bewuste bevestiging (en het wordt in het logboek vastgelegd).
  const confirmEditIfSent = () => !!corr || !inv.sentAt
    || confirm(`LET OP: deze ${woord.toLowerCase()} is al verstuurd naar de klant. Wijzigen kan tot verwarring leiden — netter is een kopie (of bij een fout een creditregel). Toch wijzigen?`);
  const done = (msg) => { toast(msg); closeModal(); if (ctx.after) ctx.after(); };
  // NIET-OPGESLAGEN REGELS NOOIT STIL KWIJT (audit 3 okt 2026): "✓ Betaald", "Nog niet
  // betaald", Herinnering, Goedgekeurd, Kopieer en Maak factuur werkten met de OPGESLAGEN
  // versie en sloten het venster — nieuwe regels/prijzen waren weg (of de klant kreeg de
  // oude PDF). Nu: is er iets gewijzigd, dan eerst opslaan (met de bekende waarschuwing
  // bij een al verstuurd document). Geeft false als de gebruiker annuleert.
  const standNu = () => JSON.stringify({ l: readLines(), b: $('#inv-btw') && $('#inv-btw').value, n: $('#inv-note') && $('#inv-note').value, d: readDiscount(), s: readSignature() !== undefined, r: readRep() || '' });
  const beginStand = standNu();
  // Zelfde vergelijking voor de vraag "Wijzigingen opslaan?" bij sluiten (24 nov 2026).
  if (!locked) _modalVuilCheck = () => !!$('#inv-save') && standNu() !== beginStand;
  const bewaarEerst = async () => {
    if (locked || !inv.id || standNu() === beginStand) return true;
    if (!confirmEditIfSent()) return false;
    await saveConcept();
    return true;
  };
  // De klantgegevens in dit venster hebben een eigen knop. Typte je daar een nieuw e-mailadres
  // en klikte je meteen op Versturen, dan ging de factuur naar het OUDE adres (24 nov 2026,
  // naloop). Daarom: is het klantblok gewijzigd, dan wordt het bij Opslaan/Versturen eerst
  // bewaard. Geeft false als dat niet lukt (dan gaat de handeling niet door).
  const klantblokGewijzigd = () => !!$('#cust-save') && ['name', 'phone', 'email', 'address'].some((k) => { const el = $('#cust-' + k); return !!el && el.value.trim() !== String(customer[k] || '').trim(); });
  const klantblokEerst = async () => (klantblokGewijzigd() ? bewaarKlantblok() : true);
  const bewaarKlantblok = async () => {
    const cp = { name: $('#cust-name').value, phone: $('#cust-phone').value, email: $('#cust-email').value, address: $('#cust-address').value };
    if (!cp.name.trim()) { toast('Naam mag niet leeg zijn', true); return false; }
    try {
      const oudAdres = String(customer.address || '').trim();
      const updated = await api(`/api/customers/${customer.id}`, 'PATCH', cp);
      Object.assign(customer, { name: updated.name, phone: updated.phone, email: updated.email, address: updated.address });
      const sum = $('#modal details summary'); if (sum) sum.innerHTML = `${icon('user', 13)} Klantgegevens — ${esc(customer.name)} (klik om te wijzigen)`;
      const h = $('#modal h2'); if (h) h.innerHTML = `${icon('mail', 16)} ${woord} — ${esc(customer.name)}`;
      let melding = 'Klantgegevens opgeslagen';
      // Het klantadres kan de standaard voor de reparatielocatie zijn. Stond het veld nog op
      // de oude standaard, dan gaat het mee; een zelf ingevuld adres blijft staan. Is het
      // klantadres gewijzigd maar staat er een ander adres als reparatielocatie (dat van de
      // opdracht, of zelf ingevuld), dan zeggen we dat erbij — anders verwacht je het nieuwe
      // adres op de PDF.
      if (ctx.haalRepStandaard && $('#inv-rep')) {
        try {
          const nieuw = String(await ctx.haalRepStandaard() || '');
          const el = $('#inv-rep');
          if (el && el.value.trim() === repStandaard) { el.value = nieuw; el.defaultValue = nieuw; }
          repStandaard = nieuw;
          const nieuwAdres = String(updated.address || '').trim();
          if (el && nieuwAdres !== oudAdres && el.value.trim() && el.value.trim() !== nieuwAdres) melding = 'Klantgegevens opgeslagen. Let op: de reparatielocatie hieronder is niet meegewijzigd.';
        } catch { /* veld blijft zoals het was */ }
      }
      toast(melding);
      // De velden staan nu gelijk aan wat bewaard is: geen "niet opgeslagen" meer voor dit blok.
      ['name', 'phone', 'email', 'address'].forEach((k) => { const el = $('#cust-' + k); if (el) { el.value = customer[k] || ''; el.defaultValue = el.value; } });
      return true;
    } catch (err) { toast(err.message, true); return false; }
  };
  if ($('#cust-save')) $('#cust-save').onclick = (ev) => eenKeer(ev.currentTarget, bewaarKlantblok);
  $('#inv-cancel').onclick = closeModal;
  if ($('#inv-share')) $('#inv-share').onclick = (e) => shareInvoicePdf(inv.id, `${woord}-${inv.number || ''}${customer.name ? ' ' + customer.name : ''}`, e.currentTarget);
  if ($('#inv-resend')) $('#inv-resend').onclick = () => resendInvoice(inv.id, `${woord} ${inv.number || ''}`, customer.email || inv.sentTo || '', () => { closeModal(); if (ctx.after) ctx.after(); }, { factuur: !isQuote, nummer: inv.number, bedrag: inv.totalIncl, status: inv.status, trustpilotAl: inv.trustpilotAt || customer.trustpilotUitgenodigdAt || '' });
  // Corrigeren: eerst de reden vragen (eigen venster, geen prompt), dan dezelfde editor
  // opnieuw tekenen met de velden open. Annuleren laat alles zoals het was.
  if ($('#inv-corr')) $('#inv-corr').onclick = async () => {
    const reden = await vraagTekst({
      titel: `Factuur ${inv.number || ''} corrigeren`,
      uitleg: 'Deze factuur is al verstuurd en staat op betaald. Je past hem aan onder hetzelfde nummer; op de PDF komt "Gecorrigeerde versie". Stuur hem daarna opnieuw naar de klant.',
      label: 'Wat was er fout?', placeholder: 'bv. verkeerd aantal cilinders', knop: 'Corrigeren',
      valideer: (v) => (v.length < 3 ? 'Geef kort aan wat er fout was (minimaal 3 tekens).' : v.length > 200 ? 'Houd het kort (maximaal 200 tekens).' : ''),
    });
    if (reden === null) return;
    // Wat er al in de regels is getypt (die velden staan ook vergrendeld open) gaat mee.
    const regelsNu = readLines();
    renderInvoiceEditor({ ...ctx, inv: { ...inv, lines: regelsNu.length ? regelsNu : inv.lines }, correctie: { reden } });
  };
  if ($('#inv-save')) $('#inv-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => { if (!confirmEditIfSent()) return; if (!(await klantblokEerst())) return;
    // Lege nieuwe factuur/offerte (24 nov 2026): één tik op Opslaan maakte een genummerde
    // factuur van € 0 (bij "standaard betaald" zelfs als betaald). Eerst vragen.
    if (!inv.id && !readLines().length && !confirm(`Deze ${isQuote ? 'offerte' : 'factuur'} heeft nog geen regels.\n\nToch opslaan? Er wordt dan een ${isQuote ? 'offerte' : 'factuur'}nummer gebruikt.\n\nOK = toch opslaan.  Annuleren = eerst regels invullen.`)) return;
    try {
    // Melding op het ANTWOORD van de server (28 sep 2026, audit): een nieuwe factuur
    // krijgt bij standaardBetaald meteen 'betaald', terwijl hier "Concept opgeslagen"
    // stond (de knop heette bij een nieuwe factuur ook "Concept opslaan").
    const saved = await saveConcept();
    // Correctie opgeslagen: de factuur is weer vergrendeld. Het venster blijft open en
    // toont de verse stand ("Gecorrigeerd op …") met de knop "Verstuur opnieuw".
    if (corr) {
      // De server legt alleen een correctie vast als er echt iets is veranderd.
      const gewijzigd = !!(saved && saved.gecorrigeerdAt && saved.gecorrigeerdAt !== inv.gecorrigeerdAt);
      toast(gewijzigd ? `Correctie opgeslagen — het nummer blijft ${inv.number || ''}` : 'Er is niets gewijzigd — de factuur is gebleven zoals hij was');
      if (ctx.after) ctx.after();
      openStandaloneInvoice(inv.id);
      return;
    }
    const st = (saved && saved.status) || inv.status;
    done(inv.sentAt ? 'Gewijzigd opgeslagen (vastgelegd in het logboek)' : st === 'betaald' ? `${woord} opgeslagen (staat op betaald)` : st === 'concept' ? 'Concept opgeslagen' : `${woord} opgeslagen`); } catch (err) { toast(err.message, true); } });
  // Totaal incl. btw zoals het NU in het scherm staat (voor de betaald-vraag).
  const totaalNu = () => { const t = $('#inv-totals strong:last-child'); const m = t && t.textContent.match(/([\d.,]+)/); return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : (inv.totalIncl ?? null); };
  const tpKeuze = {};
  if ($('#inv-send')) $('#inv-send').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    if (!(await klantblokEerst())) return;
    if (!customer.email) { toast('Deze klant heeft nog geen e-mailadres — vul dat eerst in (op de opdracht of bij Klanten).', true); return; }
    let keuze = null;
    if (isQuote) {
      if (!confirm(inv.sentAt
        ? `LET OP: deze ${woord.toLowerCase()} is al eerder verstuurd. Je verstuurt nu een NIEUWE versie (eventuele wijzigingen vervangen wat de klant heeft). Doorgaan naar ${customer.email}?`
        : `${woord} nu versturen naar ${customer.email}?`)) return;
    } else {
      keuze = await vraagBetaaldBijVersturen({ nummer: inv.number, bedrag: totaalNu(), doel: customer.email, kanaal: 'e-mail', huidig: inv.id ? inv.status : '', alVerstuurd: !!inv.sentAt, trustpilotAl: inv.trustpilotAt || customer.trustpilotUitgenodigdAt || (ctx.order && ctx.order.trustpilotAt) || '', uit: tpKeuze });
      if (keuze === null) return;
    }
    try {
      const saved = await saveConcept();
      const r = await api(`/api/invoices/${saved.id}/send`, 'POST', keuze === null ? {} : { betaald: keuze, trustpilot: !!tpKeuze.trustpilot });
      done(`${woord} verstuurd naar de klant${betaaldToast(keuze)}${r && r.trustpilot ? ' + Trustpilot-uitnodiging' : ''}`);
    } catch (err) { toast(err.message, true); }
  });
  // Versturen via WhatsApp: de PDF gaat als bijlage mee naar het 06 van de klant.
  if ($('#inv-send-wa')) $('#inv-send-wa').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    if (!(await klantblokEerst())) return;
    const tel = (ctx.order && ctx.order.intake && ctx.order.intake.phone) || customer.phone || '';
    if (!tel) { toast('Deze klant heeft nog geen telefoonnummer — vul dat eerst in.', true); return; }
    let keuze = null;
    if (isQuote) {
      if (!confirmEditIfSent()) return;
      if (!confirm(`${woord} als PDF via WhatsApp sturen naar ${tel}?`)) return;
    } else {
      keuze = await vraagBetaaldBijVersturen({ nummer: inv.number, bedrag: totaalNu(), doel: tel, kanaal: 'WhatsApp', huidig: inv.id ? inv.status : '', alVerstuurd: !!inv.sentAt });
      if (keuze === null) return;
    }
    try {
      const saved = await saveConcept();
      await api(`/api/invoices/${saved.id}/send-whatsapp`, 'POST', keuze === null ? {} : { betaald: keuze });
      done(`${woord}${betaaldToast(keuze)} klaargezet voor WhatsApp naar ${tel} — in de wachtrij. Bezorgstatus zie je in Berichten; mislukt het, dan krijg je een melding.`);
    } catch (err) { toast(err.message, true); }
  });
  const statusBtn = (sel, status, msg) => { if ($(sel)) $(sel).onclick = (ev) => eenKeer(ev.currentTarget, async () => { try { if (!await bewaarEerst()) return; await api(`/api/invoices/${inv.id}/status`, 'POST', { status }); done(msg); } catch (err) { toast(err.message, true); } }); };
  statusBtn('#inv-paid', 'betaald', 'Gemarkeerd als betaald ✓');
  // "Nog niet betaald": verstuurd → Verzonden (open, herinnerbaar); nooit verstuurd → Concept.
  if ($('#inv-tp')) $('#inv-tp').onclick = (e) => stuurTrustpilotFactuur(inv.id, e.currentTarget.dataset.al || inv.trustpilotAt || '', e.currentTarget, (r) => { inv.trustpilotAt = r.trustpilotAt || inv.trustpilotAt; });
  // Vastpinnen vanuit het venster: venster blijft open, knop wisselt, lijst ververst op de achtergrond.
  if ($('#inv-pin')) $('#inv-pin').onclick = (ev) => { const b = ev.currentTarget; eenKeer(b, async () => {
    try {
      const r = await zetFactuurPin(inv.id, !inv.vastgepind, { nummer: inv.number, notitie: inv.vastgepind?.notitie || '' });
      if (!r) return;
      inv.vastgepind = r.vastgepind || undefined;
      b.innerHTML = `${icon('punaise', 13)} ${inv.vastgepind ? 'Losmaken' : 'Vastpinnen'}`;
      b.classList.toggle('inv-pin-aan', !!inv.vastgepind);
      b.title = inv.vastgepind ? 'Vastgepind — staat bovenaan bij Facturen. Klik om los te maken.' : 'Bovenaan zetten bij Facturen (voor jou en je collega)';
      if ($('#invoiceList')) loadInvoices().catch(() => {});
    } catch (err) { toast(err.message, true); }
  }); };
  statusBtn('#inv-unpaid', inv.sentAt ? 'verzonden' : 'concept', 'Gemarkeerd als nog niet betaald');
  statusBtn('#inv-reject', 'afgekeurd', 'Offerte afgekeurd');
  statusBtn('#inv-heropen', 'verzonden', 'Terug naar open — telt weer als openstaand');
  if ($('#inv-afschrijf')) $('#inv-afschrijf').onclick = (ev) => { const b = ev.currentTarget; eenKeer(b, async () => {
    try {
      if (!await bewaarEerst()) return;
      if (await schrijfFacturenAf([{ id: inv.id, number: inv.number, totalIncl: totaalNu() }])) done('Afgeschreven — telt niet meer als openstaand');
    } catch (err) { toast(err.message, true); }
  }); };
  // Goedkeuren: als er automatisch een factuur-concept van wordt gemaakt, dat meteen melden.
  if ($('#inv-accept')) $('#inv-accept').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try {
      if (!await bewaarEerst()) return;
      const r = await api(`/api/invoices/${inv.id}/status`, 'POST', { status: 'goedgekeurd' });
      if (r && r.autoInvoice) toast(`Offerte goedgekeurd ✓ — factuur-concept ${r.autoInvoice.number} klaargezet`);
      else toast('Offerte goedgekeurd ✓');
      closeModal(); if (ctx.after) ctx.after();
    } catch (err) { toast(err.message, true); }
  });
  if ($('#inv-remind')) $('#inv-remind').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    if (!confirm(`Vriendelijke betaalherinnering sturen naar ${inv.sentTo || customer.email}?`)) return;
    try { if (!await bewaarEerst()) return; const rh = await api(`/api/invoices/${inv.id}/remind`, 'POST', {}); done(`Herinnering verstuurd${Array.isArray(rh.via) && rh.via.length ? ` via ${rh.via.join(' en ')}` : ''}`); } catch (err) { toast(err.message, true); }
  });
  if ($('#inv-qremind')) $('#inv-qremind').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const doel = customer.email || customer.phone || 'de klant';
    if (!confirm(`Vriendelijke offerte-herinnering sturen naar ${doel}? (E-mail met PDF; staat de offerte-herinnering via WhatsApp aan, dan ook een appje.)`)) return;
    try {
      if (!await bewaarEerst()) return;
      const r = await api(`/api/invoices/${inv.id}/quote-followup`, 'POST', {});
      done(`Herinnering verstuurd via ${r.via === 'whatsapp' ? 'WhatsApp' : r.via === 'e-mail + WhatsApp' ? 'e-mail en WhatsApp' : 'e-mail'}`);
    } catch (err) { toast(err.message, true); }
  });
  if ($('#inv-copy')) $('#inv-copy').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    try { if (!await bewaarEerst()) return; const copy = await api(`/api/invoices/${inv.id}/copy`, 'POST', {}); toast(`Gekopieerd → ${copy.number}`); closeModal(); openStandaloneInvoice(copy.id); } catch (err) { toast(err.message, true); }
  });
  if ($('#inv-tofactuur')) $('#inv-tofactuur').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    // Bestaat de factuur van deze offerte al, dan opent de knop die (geen tweede nummer).
    if (!inv.convertedInvoiceId && !confirm('Van deze offerte een factuur maken (nieuw factuurnummer)?')) return;
    try { if (!await bewaarEerst()) return; const f = await api(`/api/invoices/${inv.id}/copy`, 'POST', { type: 'factuur' }); toast(f.bestaand ? `Factuur ${f.number} bestond al — geopend` : `Factuur ${f.number} aangemaakt`); closeModal(); openStandaloneInvoice(f.id); } catch (err) { toast(err.message, true); }
  });
  if ($('#inv-del')) $('#inv-del').onclick = async () => {
    if (!confirm(`${woord} ${inv.number} definitief verwijderen?`)) return;
    try { await api(`/api/invoices/${inv.id}`, 'DELETE'); done(`${woord} verwijderd`); } catch (err) { toast(err.message, true); }
  };
}

// Nieuwe losse factuur/offerte: eerst klant kiezen (bestaand of nieuw).
function openNewInvoiceFlow(type) {
  const woord = type === 'offerte' ? 'Offerte' : 'Factuur';
  api('/api/customers').then((alle) => {
    // Meest recente klanten bovenaan (26 okt 2026): zonder zoekterm zag je de 8 OUDSTE.
    const customers = alle.slice().sort((a, b) => String(b.lastOrder?.at || b.createdAt || '').localeCompare(String(a.lastOrder?.at || a.createdAt || '')));
    // Een monteur zonder klanten-recht kan geen nieuwe klant aanmaken (server: 403) — dan
    // ook geen knop die op een foutmelding uitloopt.
    const monteur = state.me?.role === 'monteur';
    const nieuweKlantMag = !monteur || hasPerm('customers');
    modal(`
      <h2>${icon('mail', 16)} Nieuwe ${esc(woord.toLowerCase())} — kies de klant</h2>
      ${monteur ? '<p class="muted small">Je ziet de klanten van je eigen opdrachten, ook van afgeronde.</p>' : ''}
      <label>Zoek bestaande klant <input id="ni-search" data-geen-wijziging placeholder="Typ naam, telefoon, e-mail of plaats…" autocomplete="off"></label>
      <div id="ni-results" style="max-height:260px;overflow:auto;margin:6px 0 12px"></div>
      ${nieuweKlantMag ? `<details id="ni-newcust"><summary style="cursor:pointer;font-weight:600;padding:6px 0">+ Of maak een nieuwe klant</summary>
        <div class="row"><label>Naam <input id="ni-name"></label><label>Telefoon <input id="ni-phone"></label></div>
        <div class="row"><label>E-mail <input id="ni-email"></label><label>Adres (straat, postcode, plaats) <input id="ni-address"></label></div>
        <button class="btn btn-primary" id="ni-create" style="margin-top:8px">${esc(woord)} maken voor nieuwe klant</button>
      </details>` : ''}
      <div class="modal-actions"><span></span><div class="right"><button class="btn" id="ni-cancel">Annuleren</button></div></div>`);
    // Eén slot voor alle klant-tegels + "nieuwe klant" (28 sep 2026): een dubbelklik
    // (of twee tegels snel na elkaar) gaf twee facturen met verbruikte nummers.
    let bezig = false;
    const start = async (payload) => {
      if (bezig) return; bezig = true;
      const knop = $('#ni-create'); if (knop) knop.disabled = true;
      try { const { invoice } = await api('/api/invoices', 'POST', { type, ...payload }); modalSchoon(); closeModal(); openStandaloneInvoice(invoice.id); }
      catch (err) { toast(err.message, true); }
      finally { bezig = false; if (knop && knop.isConnected) knop.disabled = false; }
    };
    const renderResults = () => {
      const q = ($('#ni-search').value || '').toLowerCase().trim();
      const hits = !q ? customers.slice(0, 8) : customers.filter((c) => `${c.name} ${c.phone} ${c.email} ${c.address || ''} ${c.searchPlaces || ''}`.toLowerCase().includes(q)).slice(0, 12);
      $('#ni-results').innerHTML = hits.length ? hits.map((c) => `
        <div class="ni-hit" data-id="${esc(c.id)}" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:5px;cursor:pointer">
          <strong>${esc(c.name || 'Onbekend')}</strong> <span class="muted small">${esc(c.phone || '')}${c.email ? ' · ' + esc(c.email) : ''}${c.address ? ' · ' + esc(c.address) : ''}</span>
          ${c.lastOrder ? `<div class="muted small">Laatste opdracht: ${esc(String(c.lastOrder.title || '').slice(0, 60))} (${esc(c.lastOrder.statusLabel || c.lastOrder.status || '')})</div>` : ''}
        </div>`).join('') : `<div class="muted small" style="padding:6px">Geen klant gevonden${nieuweKlantMag ? ' — maak hieronder een nieuwe aan' : ''}.</div>`;
      $$('.ni-hit').forEach((el) => el.onclick = () => start({ customerId: el.dataset.id }));
    };
    renderResults();
    $('#ni-search').oninput = renderResults;
    $('#ni-search').focus();
    if ($('#ni-create')) $('#ni-create').onclick = () => start({ newCustomer: { name: $('#ni-name').value, phone: $('#ni-phone').value, email: $('#ni-email').value, address: $('#ni-address').value } });
    $('#ni-cancel').onclick = closeModal;
  }).catch((err) => toast(err.message, true));
}

// ---------- Prullenbak ----------
// ---------- AI Assistent (vraagbaak) ----------
async function loadAssistant() {
  const groups = await api('/api/assistant/groups').catch(() => []);
  const examples = [
    'Welke klanten hebben een offerte gekregen maar nog geen factuur?',
    'Welke opdrachten zijn volgens de groepsberichten afgerond maar staan nog niet op Afgerond?',
    'Welke facturen staan nog open en hoe lang al?',
    'Hoeveel omzet is er genoemd in de groep van Youssef de afgelopen 30 dagen?',
    'Vergelijk deze maand met vorige maand: omzet, kosten en aantal opdrachten.',
    'Welke klanten hebben meerdere opdrachten gehad? Wie is mijn beste klant?',
    'Wat is er besproken over de schuifpui-opdracht van mevrouw Jansen?',
    'Welke afspraken staan er deze week en zijn ze allemaal bevestigd?',
  ];
  $('#assistantPanel').innerHTML = `
    <div class="info-card">
      <p class="muted small" style="margin:-2px 0 10px">De assistent kijkt standaard naar <strong>álles</strong>: je opdrachtkaarten, facturen &amp; offertes, klanten en cijfers — plus het WhatsApp- en e-mailverkeer. Zo kan hij ook vergelijken ("welke opdrachten zijn volgens de groep afgerond maar staan nog op In behandeling?").</p>
      <div class="row">
        <label>Wat mag hij doorzoeken <select id="as-scope">
          <option value="all" selected>Alles — dashboard + berichten</option>
          <option value="messages">Alleen WhatsApp &amp; e-mail</option>
        </select></label>
        <label>AI-niveau <select id="as-model">
          <option value="sonnet" selected>Standaard (Sonnet) — snel</option>
          <option value="opus">Hoogste niveau (Opus) — scherper, duurder</option>
        </select></label>
      </div>
      <div class="row">
        <label>Zoeken in groep <select id="as-group"><option value="">Alle groepen + e-mail</option>${groups.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}</select></label>
        <label>Periode berichten <select id="as-days"><option value="0">Alles</option><option value="7">laatste 7 dagen</option><option value="30" selected>laatste 30 dagen</option><option value="90">laatste 90 dagen</option></select></label>
      </div>
      <label>Je vraag <textarea id="as-q" rows="3" placeholder="bv. Welke klanten hebben een offerte gekregen maar nog geen factuur?"></textarea></label>
      <div class="as-examples">${examples.map((e) => `<button type="button" class="chip as-ex">${esc(e)}</button>`).join('')}</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="as-ask">${icon('sparkles', 14)} Vraag de AI</button><button class="btn" id="as-new" title="Geheugen wissen en met een schone lei beginnen">Nieuw gesprek</button></div>
      <p class="muted small" style="margin:8px 0 0">De assistent onthoudt dit gesprek: je kunt gewoon <strong>doorvragen</strong> ("en van die drie, wie heeft nog niet betaald?"). Kaartnummers in het antwoord zijn <strong>klikbaar</strong> — die openen direct de opdracht.</p>
      <div id="as-answer" style="margin-top:16px"></div>
    </div>
    <div class="info-card" style="margin-top:18px">
      <h3>${icon('activity', 15)} AI-statusscan — sorteer alles in één keer</h3>
      <p class="muted small">De AI scant al je lopende opdrachten én de groeps-/e-mailberichten. Hij snapt de werkwijze: opdracht binnen → monteur stuurt 's avonds een rapport in de monteursgroep → kantoor koppelt terug in de Raf Breda-groep. Je krijgt <strong>(1)</strong> statusvoorstellen (afgerond / geannuleerd / offerte / afspraak) en <strong>(2)</strong> opdrachten die nog <strong>teruggekoppeld</strong> moeten worden in de Raf Breda-groep, met kant-en-klare tekst om te plakken.</p>
      <div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
        <label style="margin:0">Periode berichten <select id="ss-days"><option value="14">laatste 14 dagen</option><option value="30" selected>laatste 30 dagen</option><option value="90">laatste 90 dagen</option></select></label>
        <button class="btn btn-primary" id="ss-run">Statusscan starten</button>
      </div>
      ${state.me.role === 'admin' ? `<label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:10px"><input type="checkbox" id="ss-auto" style="width:auto"> Elke nacht automatisch scannen (resultaat ligt 's ochtends klaar)</label>` : ''}
      <div id="ss-result" style="margin-top:14px"></div>
    </div>`;
  // Nachtelijke auto-scan (alleen admin): huidige stand laden + direct opslaan bij wijzigen.
  if ($('#ss-auto')) {
    api('/api/settings').then((st) => { const el = $('#ss-auto'); if (el) el.checked = !!st.autoScan?.enabled; }).catch(() => {});
    $('#ss-auto').onchange = async () => {
      try { await api('/api/settings', 'PATCH', { autoScan: { enabled: $('#ss-auto').checked, hour: 5 } }); toast($('#ss-auto').checked ? 'Nachtelijke scan aan (rond 05:00)' : 'Nachtelijke scan uit'); }
      catch (err) { toast(err.message, true); const el = $('#ss-auto'); if (el) el.checked = !el.checked; }   // mislukt = schakelaar terug
    };
  }
  $$('.as-ex').forEach((b) => b.onclick = () => { $('#as-q').value = b.textContent; });
  $('#ss-run').onclick = async () => {
    try { await api('/api/assistant/status-scan/start', 'POST', { days: Number($('#ss-days').value) }); }
    catch (err) { return toast(err.message, true); }
    ssPollActive = true; pollStatusScan();
  };
  // Bij openen: laatste resultaat tonen + verder pollen als er nog een scan loopt.
  ssPollActive = true; pollStatusScan();
  renderAsChat();
  $('#as-new').onclick = () => { _asChat = []; renderAsChat(); toast('Nieuw gesprek gestart — geheugen gewist'); };
  $('#as-ask').onclick = async () => {
    const question = $('#as-q').value.trim();
    if (!question) return toast('Stel eerst een vraag', true);
    const btn = $('#as-ask'); btn.disabled = true; btn.innerHTML = 'Bezig met zoeken…';
    const scope = $('#as-scope')?.value || 'all';
    renderAsChat(`De AI doorzoekt ${scope === 'all' ? 'je dashboard én de berichten' : 'de berichten'}${_asChat.length ? ' (mét het gesprek tot nu toe)' : ''}… dit kan bij een grote vraag 1 à 2 minuten duren.`);
    try {
      const out = await api('/api/assistant/ask', 'POST', {
        question, group: $('#as-group').value, days: Number($('#as-days').value),
        scope, model: $('#as-model')?.value || 'sonnet',
        history: _asChat.map((t) => ({ q: t.q, a: t.a })),
      });
      _asChat.push({ q: question, a: out.text, meta: `Doorzocht: ${out.dashboardIncluded ? 'dashboard + ' : ''}${out.searched || 0} berichten · ${out.engine || ''}` });
      $('#as-q').value = '';
      renderAsChat();
    } catch (err) { renderAsChat('', err.message); }
    btn.disabled = false; btn.innerHTML = `${icon('sparkles', 14)} Vraag de AI`;
  };
}

// Gesprek met de assistent (blijft staan zolang je niet op "Nieuw gesprek" klikt of herlaadt).
let _asChat = [];
// Kaartnummers (#a1b2c3) in een AI-antwoord klikbaar maken: klik = kaart openen.
function linkifyCardRefs(escapedText) {
  return escapedText.replace(/#([a-z0-9]{6})\b/gi, '<button type="button" class="chip as-cardref" data-ref="$1">#$1</button>');
}
function renderAsChat(busyText = '', errText = '') {
  const box = $('#as-answer'); if (!box) return;
  let html = _asChat.map((t) => `
    <div class="as-turn">
      <div class="as-q"><strong>Jij:</strong> ${esc(t.q)}</div>
      <div class="analysis-box">${linkifyCardRefs(esc(t.a)).replace(/\n/g, '<br>')}</div>
      ${t.meta ? `<div class="muted small" style="margin-top:4px">${esc(t.meta)}</div>` : ''}
    </div>`).join('');
  if (busyText) html += `<div class="muted small">${esc(busyText)}</div>`;
  if (errText) html += `<div class="error small">${esc(errText)}</div>`;
  box.innerHTML = html;
  $$('#as-answer .as-cardref').forEach((b) => b.onclick = async () => {
    const ref = (b.dataset.ref || '').toLowerCase();
    if (!state.orders.length) state.orders = await api('/api/orders').catch(() => []);
    let ord = state.orders.find((o) => o.id.toLowerCase().endsWith(ref));
    if (!ord) { // ook het archief doorzoeken
      const all = await api('/api/orders?includeArchived=1').catch(() => []);
      ord = (all || []).find((o) => o.id.toLowerCase().endsWith(ref));
      if (ord) { openOrderModal(ord.id, all); return; }
    }
    if (!ord) return toast('Opdracht niet gevonden (misschien verwijderd)', true);
    markSeen(ord.id); openOrderModal(ord.id);
  });
  const last = box.querySelector('.as-turn:last-of-type, .muted.small:last-child, .error');
  if (last) last.scrollIntoView({ block: 'nearest' });
}

// Achtergrond-statusscan: pollt de server (scan loopt door ook als je wegswipet)
// en toont het laatst opgehaalde resultaat. Stopt zodra je de pagina verlaat.
let ssPollActive = false;
async function pollStatusScan() {
  const btn = $('#ss-run'); const box = $('#ss-result');
  if (!btn || !box) { ssPollActive = false; return; } // pagina verlaten
  let data;
  try { data = await api('/api/assistant/status-scan/result'); }
  catch { if (ssPollActive) setTimeout(pollStatusScan, 4000); return; }
  if (data.running) {
    btn.disabled = true; btn.textContent = 'Bezig met scannen…';
    if (!box.innerHTML.includes('ss-item')) box.innerHTML = '<div class="muted small">De AI leest alle opdrachten en groepsberichten op de achtergrond… je kunt gerust wegklikken, het loopt door.</div>';
    if (ssPollActive) setTimeout(pollStatusScan, 3000);
    return;
  }
  btn.disabled = false; btn.textContent = 'Statusscan starten';
  if (data.last) renderStatusScan(data.last);
}

function renderStatusScan(out) {
  const box = $('#ss-result'); if (!box) return;
  const sugg = out.suggestions || [];
  const todo = out.needsDrsUpdate || [];
  const when = out.at ? `<div class="muted small" style="margin-bottom:8px">Laatste scan: ${esc(fmtDate(out.at))} · ${out.cards || 0} opdrachten en ${out.scanned || 0} berichten doorzocht${out.engine ? ' · ' + esc(out.engine) : ''}</div>` : '';
  // Bron-telling: laat zien of de monteursrapporten überhaupt binnenkomen. 0 = probleem aan
  // de WhatsApp-kant (bridge/groep), niet aan de AI.
  let src = '';
  if (out.sources) {
    const s = out.sources;
    const warn = (s.monteur || 0) === 0;
    src = `<div class="muted small" style="margin-bottom:8px${warn ? ';color:var(--danger)' : ''}">Berichten: ${s.monteur || 0} uit monteursgroep · ${s.drs || 0} uit DRS/Raf Breda · ${s.email || 0} e-mail · ${s.overig || 0} overig.${warn ? ' ⚠ 0 monteursrapporten binnen — de dagrapporten bereiken het CRM niet. Controleer of het wegwerp-nummer in de monteursgroep zit én of de bridge die groep doorstuurt (GROUP_FILTER leeg laten). Zonder deze rapporten kan de AI de opdrachten niet sorteren.' : ''}</div>`;
  }
  let html = when + src;
  if (out.error) html += `<div class="error small">Laatste scan mislukt: ${esc(out.error)}</div>`;
  // Reeds toegepaste voorstellen (deze scan) blijven zichtbaar als "toegepast" tot je opnieuw scant.
  const appliedSet = new Set((out.appliedIds || []).map(String));
  const openSugg = sugg.filter((s) => !appliedSet.has(String(s.orderId)));
  const doneSugg = sugg.filter((s) => appliedSet.has(String(s.orderId)));
  if (openSugg.length) {
    html += `<div class="ss-bulkbar"><span class="muted small">${openSugg.length} statusvoorstel(len) open</span><button class="btn btn-sm btn-success" id="ss-apply-all">Alles toepassen</button></div>` + openSugg.map((s) => `
      <div class="ss-item" data-oid="${esc(s.orderId)}">
        <div><strong>${esc(s.title)}</strong>: ${esc(s.fromLabel)} → <strong>${esc(s.toLabel)}</strong></div>
        <div class="muted small">${esc(s.reason)}</div>
        ${s.evidence ? `<div class="muted small" style="font-style:italic">"${esc(s.evidence.slice(0, 160))}"</div>` : ''}
        ${s.waarschuwing ? `<div class="drs-waarschuwing">${icon('bell', 12)} ${esc(s.waarschuwing)}</div>` : ''}
        <div style="margin-top:6px;display:flex;gap:6px"><button class="btn btn-sm btn-success ss-apply" data-id="${s.orderId}" data-to="${esc(s.to)}" data-ev="${esc((s.evidence || '').slice(0, 200))}"${s.waarschuwing ? ' data-letop="1"' : ''}>Toepassen</button><button class="btn btn-sm ss-ignore">Negeren</button></div>
      </div>`).join('');
  }
  if (doneSugg.length) {
    html += `<details style="margin:10px 0"><summary class="muted small" style="cursor:pointer">✓ ${doneSugg.length} al toegepast in deze scan (klik om te tonen)</summary>${doneSugg.map((s) => `
      <div class="ss-item" style="opacity:.6"><div><strong>${esc(s.title)}</strong>: ${esc(s.fromLabel)} → <strong>${esc(s.toLabel)}</strong> <span class="chip" style="color:var(--ok)">toegepast ✓</span></div></div>`).join('')}</details>`;
  }
  if (todo.length) {
    html += `<div class="ss-drs-head"><strong>${icon('whatsapp', 14)} Nog terugkoppelen in de Raf Breda-groep (${todo.length})</strong><div class="muted small">Deze opdrachten hebben een bekende uitkomst, maar lijken nog niet teruggekoppeld in de DRS-groep. Kopieer de tekst en plak die in WhatsApp.</div></div>` + todo.map((t) => `
      <div class="ss-item ss-drs" data-id="${esc(t.orderId)}">
        <div><strong>${esc(t.title)}</strong>${t.address ? ` <span class="muted small">· ${esc(t.address)}</span>` : ''} <span class="muted small">(${esc(t.statusLabel)})</span></div>
        <div class="muted small">${esc(t.reason)}</div>
        ${t.suggestedText ? `<div class="ss-drs-text">${esc(t.suggestedText)}</div>` : ''}
        <div style="margin-top:6px;display:flex;gap:6px">${t.suggestedText ? `<button class="btn btn-sm btn-primary ss-copy" data-text="${esc(t.suggestedText)}">Kopieer tekst</button>` : ''}${state.meta?.drsRapport ? '<button class="btn btn-sm ss-drs-gemeld" title="Vinkt de opdracht af als gemeld aan DRS — komt dan niet meer in het DRS-rapport">✓ Gemeld aan DRS</button>' : ''}<button class="btn btn-sm ss-ignore">Klaar / negeren</button></div>
      </div>`).join('');
  }
  if (out.note && (sugg.length || todo.length)) html += `<div class="muted small" style="margin-bottom:8px">${esc(out.note)}</div>`;
  if (!sugg.length && !todo.length) html += `<div class="muted small">${esc(out.note || 'Geen wijzigingen voorgesteld. De AI vond in het CRM geen duidelijk bewijs (een bericht of monteursmelding) om een opdracht te verplaatsen. Staat er tóch een opdracht in de verkeerde status? Dan mist de AI het bewijs — bijvoorbeeld omdat de "klaar"-melding van de monteur alleen in de WhatsApp-groep staat en niet in het CRM. Zet die opdracht dan handmatig goed, of laat de monteursgroep meelezen.')}</div>`;
  if (out.rawSample) html += `<details style="margin-top:8px"><summary class="muted small" style="cursor:pointer">Technische details (ruwe AI-antwoord, voor debugging)</summary><pre style="white-space:pre-wrap;font-size:11px;background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px;max-height:300px;overflow:auto">${esc(out.rawSample)}</pre></details>`;
  box.innerHTML = html;
  $$('.ss-apply').forEach((b) => b.onclick = async () => {
    try {
      await api(`/api/orders/${b.dataset.id}`, 'PATCH', { status: b.dataset.to, aiSuggested: true, aiEvidence: b.dataset.ev || '' });
      await api('/api/assistant/status-scan/applied', 'POST', { orderId: b.dataset.id }).catch(() => {});
      toast('Status bijgewerkt'); pollStatusScan(); loadBoard();
    } catch (err) { toast(err.message, true); }
  });
  if ($('#ss-apply-all')) $('#ss-apply-all').onclick = async () => {
    // Voorstellen met een DRS-waarschuwing (mogelijk dubbel) gaan nooit in bulk mee.
    const items = $$('.ss-apply').filter((b) => !b.dataset.letop);
    const letop = $$('.ss-apply').length - items.length;
    if (!items.length) return toast(letop ? 'Alleen voorstellen met een waarschuwing over — beoordeel die per stuk' : 'Niets toe te passen', !!letop);
    if (!confirm(`${items.length} statuswijziging(en) in één keer toepassen?${letop ? `\n\n${letop} voorstel(len) met een waarschuwing (mogelijk dubbel aan DRS) slaan we over — beoordeel die per stuk.` : ''}`)) return;
    let ok = 0; let mislukt = 0; let laatsteFout = ''; const done = [];
    for (const b of items) {
      // Zelfde velden als de losse knop: anders mist de "Toch niet"-terugdraaiknop juist hier.
      try { await api(`/api/orders/${b.dataset.id}`, 'PATCH', { status: b.dataset.to, aiSuggested: true, aiEvidence: b.dataset.ev || '' }); ok++; done.push(b.dataset.id); }
      catch (err) { mislukt++; laatsteFout = err.message || ''; }
    }
    await api('/api/assistant/status-scan/applied', 'POST', { orderIds: done }).catch(() => {});
    // Eerlijk: nooit groen "0 bijgewerkt" als alles mislukte.
    if (mislukt) toast(`${ok} bijgewerkt, ${mislukt} mislukt${laatsteFout ? ': ' + laatsteFout : ''}`, true);
    else toast(`${ok} opdracht(en) bijgewerkt`);
    pollStatusScan(); loadBoard();
  };
  $$('.ss-ignore').forEach((b) => b.onclick = () => b.closest('.ss-item').remove());
  // Zelfde vinkje als in het DRS-rapport (16 okt): voorheen haalde "Klaar" de regel alleen
  // uit beeld en bewaarde niets — dan kon dezelfde opdracht later nóg eens gemeld worden.
  $$('.ss-drs-gemeld').forEach((b) => b.onclick = () => eenKeer(b, async () => {
    const rijEl = b.closest('.ss-item');
    try { await api(`/api/orders/${rijEl.dataset.id}/drs-gemeld`, 'POST', { gemeld: true }); toast('Afgevinkt als gemeld aan DRS'); rijEl.remove(); }
    catch (err) { toast(err.message, true); }
  }));
  $$('.ss-copy').forEach((b) => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.text); toast('Tekst gekopieerd — plak in de Raf Breda-groep'); b.textContent = 'Gekopieerd ✓'; }
    catch { toast('Kopiëren niet gelukt', true); }
  });
}

// ---------- Agenda ----------
async function loadAgenda() {
  const [agenda, orders] = await Promise.all([api('/api/agenda'), api('/api/orders')]);
  state._agenda = agenda;
  state.orders = orders; // zodat het openen van een kaart de volledige opdracht heeft
  renderAgenda();
}
// Het agenda-filter kent naast Alles/DRS/Keyservice ook elke monteur (17 aug,
// verzoek eigenaar: "de agenda van Youssef apart kunnen zien").
function vulAgendaScope() {
  const sel = $('#agendaScope');
  if (!sel || sel.dataset.gevuld === JSON.stringify((state.monteurs || []).map((m) => m.id))) return;
  const huidig = sel.value;
  sel.innerHTML = '<option value="all">Alle afspraken</option>'
    + '<option value="drs">Alleen DRS</option><option value="eigen">Alleen Keyservice</option>'
    + ((state.me?.role !== 'monteur' && (state.monteurs || []).length) ? `<optgroup label="Monteur">${state.monteurs.map((m) => `<option value="m:${m.id}">${esc(m.name)}</option>`).join('')}</optgroup>` : '');
  sel.dataset.gevuld = JSON.stringify((state.monteurs || []).map((m) => m.id));
  if ([...sel.options].some((o) => o.value === huidig)) sel.value = huidig;
}
function renderAgenda() {
  vulAgendaScope();
  const scope = $('#agendaScope')?.value || 'all';
  let items = state._agenda || [];
  if (scope === 'drs') items = items.filter((a) => a.isDrs);
  else if (scope === 'eigen') items = items.filter((a) => !a.isDrs);
  else if (scope.startsWith('m:')) items = items.filter((a) => a.monteurId === scope.slice(2));
  const wrap = $('#agendaList');
  // BELANGRIJK: één afspraak met een onleesbare datum mag NOOIT de hele agenda leeg
  // maken. We slaan zulke afspraken over (en tellen ze) i.p.v. te crashen op toISOString().
  const parse = (d) => { const x = new Date(d); return isNaN(x.getTime()) ? null : x; };
  let skipped = 0;
  items = items.filter((a) => { if (parse(a.at)) return true; skipped++; return false; });
  const skipNote = skipped ? `<div class="muted small" style="margin-bottom:10px">${skipped} afspraak/afspraken met een onleesbare datum overgeslagen.</div>` : '';
  if (!items.length) { wrap.innerHTML = skipNote + '<div class="empty">Geen afspraken gepland.</div>'; return; }
  // Groeperen per dag (datum als sleutel).
  // Dag-sleutel in LOKALE (Nederlandse) tijd (28 sep 2026, audit): toISOString() gaf de
  // UTC-datum, waardoor een afspraak om 00:30 onder de vorige dag stond en "Vandaag"
  // tussen 00:00 en 02:00 nog naar gisteren wees. a.at is lokale tijd zonder zone.
  const lokaleDag = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const fmtDay = (k) => new Date(k + 'T12:00').toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  const dayKey = (d) => lokaleDag(parse(d));
  const fmtTime = (d) => parse(d).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  const todayKey = lokaleDag(new Date());
  const groups = {};
  for (const a of items) { const k = dayKey(a.at); (groups[k] = groups[k] || []).push(a); }
  const dayBlock = (k) => `
    <div class="agenda-day">
      <div class="agenda-day-head">${k === todayKey ? '<span class="agenda-today">Vandaag</span> ' : ''}${esc(fmtDay(k))}<span class="count">${groups[k].length}</span></div>
      ${groups[k].map((a) => `
        <div class="agenda-item" data-open="${a.id}">
          <div class="agenda-time">${esc(fmtTime(a.at))}${a.endAt ? '<span class="agenda-endtime">' + esc(fmtTime(a.endAt)) + '</span>' : ''}</div>
          <div class="agenda-body">
            <div class="agenda-title"><span class="dot" style="background:${esc(statusColor(a.status))}"></span>${esc(a.title)} ${a.isDrs ? `<span class="chip src-whatsapp" title="${esc(a.originGroup || '')}">${esc(orderGroupLabel(a))}</span>` : ''}</div>
            <div class="muted small">${esc(a.customer || '')}${a.phone ? ' · ' + esc(a.phone) : ''}${a.address ? ' · ' + esc(a.address) : ''}</div>
            <div class="muted small">${esc(a.statusLabel)}${a.monteur ? ' · monteur ' + esc(a.monteur) : ' · geen monteur'}</div>
            <div style="display:flex;gap:14px;flex-wrap:wrap">
              ${a.address ? `<a class="agenda-gcal" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(a.address)}">${icon('pin', 12)} Navigeer</a>` : ''}
              <a class="agenda-gcal" target="_blank" rel="noopener" href="${esc(googleCalUrl({ title: a.title, at: a.at, location: a.address, details: a.phone ? 'Tel: ' + a.phone : '' }))}">${icon('calendar', 12)} Zet in Google Agenda</a>
            </div>
          </div>
        </div>`).join('')}
    </div>`;
  const allKeys = Object.keys(groups).sort();
  const upcoming = allKeys.filter((k) => k >= todayKey);          // vandaag + toekomst
  const past = allKeys.filter((k) => k < todayKey).reverse();      // voorbij: nieuwste eerst
  const pastCount = past.reduce((n, k) => n + groups[k].length, 0);
  let html = skipNote + (upcoming.length ? upcoming.map(dayBlock).join('')
    : '<div class="empty" style="margin-bottom:10px">Geen openstaande afspraken meer.</div>');
  if (past.length) {
    html += `<details class="agenda-past"><summary>${icon('clock', 13)} Afgelopen afspraken (${pastCount}) — klik om te tonen</summary>${past.map(dayBlock).join('')}</details>`;
  }
  wrap.innerHTML = html;
  $$('.agenda-item[data-open]').forEach((el) => el.onclick = (e) => { if (e.target.closest('.agenda-gcal')) return; markSeen(el.dataset.open); openOrderModal(el.dataset.open); });
}

async function loadTrash() {
  state._trash = await api('/api/trash');
  renderTrash();
}
function renderTrash() {
  const isAdmin = hasPerm('hardDelete'); // recht 'definitief verwijderen'
  const q = ($('#trashSearch')?.value || '').toLowerCase();
  const items = (state._trash || []).filter((o) => {
    if (!q) return true;
    const threadTxt = (o.thread || []).map((t) => t.body || '').join(' ');
    const hay = `${o.title} ${o.description || ''} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.customer?.email || ''} ${o.customer?.address || ''} ${o.notes || ''} ${o.source || ''} ${threadTxt}`.toLowerCase();
    return hay.includes(q);
  });
  $('#trashList').innerHTML = items.length ? items.map((o) => `
    <div class="info-card"> <h3>${esc(o.title)}</h3> <div class="muted small">${esc(o.customer?.name || '')}${o.customer?.phone ? ' · ' + esc(o.customer.phone) : ''}</div> <div class="muted small" style="margin-top:4px">Verwijderd door ${esc(o.deletedBy || '?')} · ${fmtDateShort(o.deletedAt)}</div> <div style="margin-top:12px;display:flex;gap:6px"> <button class="btn btn-sm" data-restore="${o.id}">${icon('reply', 13)} Terughalen</button> ${isAdmin ? `<button class="btn btn-sm btn-danger" data-perm="${o.id}">Definitief</button>` : ''}
      </div> </div>`).join('') : `<div class="empty">${q ? 'Niets gevonden in de prullenbak.' : 'De prullenbak is leeg.'}</div>`;
  $$('[data-restore]').forEach((b) => b.onclick = async () => {
    try { await api(`/api/trash/${b.dataset.restore}/restore`, 'POST'); toast('Teruggehaald'); loadTrash(); }
    catch (err) { toast(err.message, true); }
  });
  $$('[data-perm]').forEach((b) => b.onclick = async () => {
    if (!confirm('Definitief verwijderen? Dit kan niet ongedaan worden gemaakt.')) return;
    try { await api(`/api/trash/${b.dataset.perm}`, 'DELETE'); toast('Definitief verwijderd'); loadTrash(); }
    catch (err) { toast(err.message, true); }
  });
}

async function openMonteurModal(m) {
  // Google-agenda's ophalen (alleen tonen als de koppeling actief is).
  let calField = '';
  try {
    const g = await api('/api/google/status');
    if (g.connected) {
      const opts = ['<option value="">— geen (gebruik standaardagenda) —</option>']
        .concat((g.calendars || []).map((c) => `<option value="${esc(c.id)}" ${m?.calendarId === c.id ? 'selected' : ''}>${esc(c.name)}${c.primary ? ' (hoofd)' : ''}</option>`)).join('');
      calField = `<label>Google Agenda van deze monteur <select id="m-cal">${opts}</select><span class="muted small">Afspraken van deze monteur komen in deze agenda.</span></label>`;
    } else if (g.configured) {
      calField = `<p class="muted small">Wil je afspraken in de Google Agenda van deze monteur? Verbind eerst Google Agenda bij <strong>Instellingen</strong>.</p>`;
    }
  } catch { /* google-status optioneel */ }
  modal(`
    <h2>${m ? 'Monteur bewerken' : 'Nieuwe monteur'}</h2> <label>Naam <input id="m-name" value="${esc(m?.name || '')}"></label> <div class="row"> <label>Telefoon <input id="m-phone" value="${esc(m?.phone || '')}"></label> <label>E-mail <input id="m-email" value="${esc(m?.email || '')}"></label> </div> <label>WhatsApp-groep (voor opdrachten) <input id="m-wagroup" value="${esc(m?.waGroup || '')}" placeholder="exacte naam van de WhatsApp-groep"></label> ${calField} <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="m-cancel">Annuleren</button><button class="btn btn-primary" id="m-save">Opslaan</button> </div></div>`);
  // Automatische review per monteur aan/uit — los van de algemene instelling.
  const revWrap = document.createElement('label');
  revWrap.style.cssText = 'display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:4px';
  revWrap.innerHTML = `<input type="checkbox" id="m-reviewauto" data-bewaak style="width:auto"${m?.reviewAuto === false ? '' : ' checked'}> Automatisch review vragen na een afgeronde opdracht van deze monteur`;
  const acties = $('#modal .modal-actions');
  if (acties) acties.parentNode.insertBefore(revWrap, acties);
  $('#m-cancel').onclick = closeModal;
  $('#m-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const payload = { name: $('#m-name').value, phone: $('#m-phone').value, email: $('#m-email').value, waGroup: $('#m-wagroup').value, reviewAuto: !!$('#m-reviewauto')?.checked };
    if ($('#m-cal')) payload.calendarId = $('#m-cal').value;
    if (!payload.name) return toast('Naam verplicht', true);
    try {
      if (m) await api(`/api/monteurs/${m.id}`, 'PATCH', payload);
      else await api('/api/monteurs', 'POST', payload);
      closeModal(); toast('Opgeslagen'); loadMonteurs();
    } catch (err) { toast(err.message, true); }
  });
}

// ---------- AI control panel ----------
async function loadControl() {
  const stats = await api('/api/stats');
  const settings = await api('/api/settings');
  const ai = stats.ai;
  const pct = settings.aiAutoApproveThreshold ? Math.round(settings.aiAutoApproveThreshold * 100) : 0;
  $('#controlPanel').innerHTML = `
    <div class="stat-grid"> <div class="stat"><div class="num">${ai.mode === 'ai' ? 'AI' : 'Demo'}</div><div class="lbl">Categorisatie-modus</div></div> <div class="stat"><div class="num">${ai.handled}</div><div class="lbl">Berichten verwerkt</div></div> <div class="stat"><div class="num">${ai.accuracy === null ? '—' : ai.accuracy + '%'}</div><div class="lbl">Juist ingedeeld (na controle)</div></div> <div class="stat"><div class="num">${ai.corrected}</div><div class="lbl">Door mens gecorrigeerd</div></div> <div class="stat"><div class="num">${stats.pendingReviews}</div><div class="lbl">Wacht op controle</div></div> </div> <div class="info-card" style="max-width:680px"> <h3>Automatisch goedkeuren (zonder controle)</h3> <p class="muted small">Hoe zeker moet de AI zijn voordat een aanvraag <strong>vanzelf</strong> een opdracht wordt en naar de monteur gaat — zonder dat iemand kijkt? Standaard geldt dit voor opdracht-groepen (DRS) en het eigen websiteformulier. Met het vinkje hieronder ook voor losse e-mails en 1-op-1 WhatsApp-berichten. Nooit voor reacties op onze eigen mails, leveranciers- of reclamemail, of aanvragen zonder contactgegevens. Zet op 0% om alles handmatig te controleren. <em>De knop "Accepteer boven drempel" in de Inbox keurt eenmalig de lijst goed die je op dat moment ziet.</em></p> <label>Vanzelf goedkeuren vanaf: <strong id="threshLbl">${pct}%</strong> <input type="range" id="threshold" min="0" max="100" step="5" value="${pct}"></label> <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin:8px 0"><input type="checkbox" id="autoAllChannels" style="width:auto" ${settings.autoApproveAllChannels ? 'checked' : ''}> Ook losse e-mails en 1-op-1 WhatsApp-berichten automatisch goedkeuren boven de drempel</label> <button class="btn btn-primary" id="saveThreshold">Opslaan</button> <div class="muted small" style="margin-top:8px">${pct ? `Nu: aanvragen met minimaal ${pct}% AI-zekerheid worden vanzelf een opdracht${settings.autoApproveAllChannels ? ' — via alle kanalen' : ' — alleen uit opdracht-groepen en het websiteformulier'}.` : 'Nu: 0% — alles wordt handmatig gecontroleerd.'}</div> </div> ${ai.mode === 'demo' ? '<p class="muted small" style="max-width:680px;margin-top:14px">De AI draait nu in <strong>demo-modus</strong> (regels). Vul een Claude API-sleutel in (<code>ANTHROPIC_API_KEY</code>) voor slimmere categorisatie. Zie docs/INTEGRATIES.md.</p>' : '<p class="muted small" style="margin-top:14px">Slimme AI (Claude) is actief.</p>'}
    <div class="info-card" style="max-width:680px;margin-top:16px"> <h3>Wekelijkse agenda inklappen</h3> <p class="muted small">Gebeurt automatisch elke zondag na 23:59. Opdrachten van de afgelopen week worden ingeklapt onder een agenda-bundel — behalve openstaande/nieuwe opdrachten en afspraken die ná die week vallen. Je kunt het ook nu handmatig uitvoeren.</p> <button class="btn" id="runArchive">${icon('box', 14)} Nu de afgelopen week inklappen</button> </div> <div class="info-card" style="max-width:680px;margin-top:16px"> <h3>Systeemcheck</h3> <p class="muted small">Test of e-mail (ontvangen/versturen) en de AI nog werken. Draait ook automatisch elke 6 uur.</p> <div id="healthList">Laden…</div> <button class="btn" id="runHealth" style="margin-top:10px">${icon('refresh', 14)} Nu opnieuw testen</button> </div> <div class="info-card" style="max-width:680px;margin-top:16px"> <h3>Afwijzingen & feedback (waar de AI van leert)</h3> <p class="muted small">De laatste afwijzingen met reden. De AI krijgt deze mee om dezelfde fouten te vermijden.</p> <div id="feedbackList" class="feedback-list">Laden…</div> </div> `;
  loadFeedbackList();
  loadHealth();
  $('#runHealth').onclick = () => loadHealth(true);
  const range = $('#threshold');
  range.oninput = () => ($('#threshLbl').textContent = range.value + '%');
  $('#saveThreshold').onclick = async () => {
    try {
      await api('/api/settings', 'PATCH', { aiAutoApproveThreshold: Number(range.value) / 100, autoApproveAllChannels: !!$('#autoAllChannels')?.checked });
      toast(Number(range.value) ? `Opgeslagen: vanaf ${range.value}% vanzelf goedkeuren${$('#autoAllChannels')?.checked ? ', via alle kanalen' : ''}` : 'Opgeslagen: alles handmatig (0%)');
      loadControl();
    } catch (err) { toast(err.message, true); }
  };
  $('#runArchive').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    if (!confirm('Alle afgehandelde opdrachten van de afgelopen week nu inklappen? Ze verdwijnen van het bord en staan daarna onder "Ingeklapte agenda\'s".')) return;
    try {
      const r = await api('/api/archives/run', 'POST');
      toast(r.archived > 0 ? `${r.archived} opdrachten ingeklapt onder "${r.week.label}"` : 'Niets om in te klappen (al gedaan of niets passend)');
    } catch (err) { toast(err.message, true); }
  });
}

async function loadFeedbackList() {
  const el = $('#feedbackList');
  if (!el) return;
  const fb = await api('/api/feedback');
  const tools = state.me.role === 'admin'
    ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn btn-sm btn-danger" id="fb-clear-today">Leervoorbeelden van vandaag wissen</button><button class="btn btn-sm btn-danger" id="fb-clear-all">Alle leervoorbeelden wissen</button></div>`
    : '';
  if (!fb.length) { el.innerHTML = tools + '<div class="muted small">Nog geen afwijzingen.</div>'; bindFbTools(); return; }
  el.innerHTML = tools + fb.map((f) => `
    <div class="feedback-item"> <div><strong>${esc(f.reason)}</strong>${f.shouldBe ? ` <span class="chip"> ${esc(f.shouldBe)}</span>` : ''}
        <span class="muted small">· ${esc(f.by)} · ${fmtDateShort(f.at)}</span>
        <button class="btn btn-sm fb-del" data-id="${f.id}" title="Dit leervoorbeeld verwijderen" style="float:right">verwijder</button></div> ${f.note ? `<div class="small">${esc(f.note)}</div>` : ''}
      ${f.sample ? `<div class="muted small" style="margin-top:3px">“${esc(f.sample.slice(0, 120))}…”</div>` : ''}
    </div>`).join('');
  $$('.fb-del').forEach((b) => b.onclick = async () => {
    if (!confirm('Dit leervoorbeeld verwijderen? De AI leert er dan niet meer van.')) return;
    try { await api(`/api/feedback/${b.dataset.id}`, 'DELETE'); toast('Verwijderd'); loadFeedbackList(); }
    catch (err) { toast(err.message, true); }
  });
  bindFbTools();
}
function bindFbTools() {
  $('#fb-clear-today')?.addEventListener('click', async () => {
    if (!confirm('Alle leervoorbeelden van VANDAAG wissen? (handig na een verkeerde bulk-actie)')) return;
    try { const r = await api('/api/feedback/clear-today', 'POST'); toast(`${r.removed} gewist`); loadFeedbackList(); }
    catch (err) { toast(err.message, true); }
  });
  $('#fb-clear-all')?.addEventListener('click', async () => {
    if (!confirm('ALLE AI-leervoorbeelden wissen en schoon beginnen? Dit kan niet ongedaan worden gemaakt.')) return;
    try { const r = await api('/api/feedback/clear-all', 'POST'); toast(`${r.removed} gewist — schoon begonnen`); loadFeedbackList(); }
    catch (err) { toast(err.message, true); }
  });
}

async function loadHealth(run = false) {
  const el = $('#healthList');
  if (!el) return;
  el.innerHTML = '<div class="muted small">Testen…</div>';
  try {
    const h = await api('/api/health' + (run ? '?run=1' : ''));
    const row = (label, c) => `<div class="health-row"><span class="hdot ${c.ok ? 'ok' : 'bad'}"></span><strong>${label}</strong><span class="muted small">${esc(c.detail || '')}</span></div>`;
    el.innerHTML = `
      <div class="health-summary ${h.allOk ? 'ok' : 'bad'}">${h.allOk ? 'Alle systemen werken' : 'Aandacht nodig'} <span class="muted small">· ${fmtDateShort(h.at)}</span></div> ${row('Database', h.database)}
      ${row('E-mail ontvangen (IMAP)', h.imap)}
      ${row('E-mail versturen (SMTP)', h.smtp)}
      ${row('AI (Claude)', h.ai)}`;
  } catch (err) { el.innerHTML = `<div class="error small">${esc(err.message)}</div>`; }
}

// ---------- Facturen ----------
async function loadInvoices() {
  // "Nog te factureren" hoort bij het OPHALEN, niet bij het tekenen (28 sep 2026): het
  // werd bij elke toets in het zoekveld opnieuw opgehaald en kwam pas na de lijst
  // binnen, waardoor alles ~80 px omlaag sprong. Nu tegelijk ophalen en bewaren.
  const [inv, todo] = await Promise.all([api('/api/invoices'), api('/api/invoices/todo').catch(() => null)]);
  state._invoices = inv;
  state._invTodo = Array.isArray(todo) ? todo : [];
  renderInvoices();
}
function invTodoHTML(todo) {
  if (!todo || !todo.length) return '';
  // INGEKLAPT tenzij je hem zelf openzet: 45 regels duwden de hele facturenlijst
  // weg. De keuze wordt onthouden per gebruiker (localStorage).
  let open = false; try { open = localStorage.getItem('ks_todoOpen') === '1'; } catch { /* geen opslag */ }
  return `
        <details class="info-card todo-blok" style="margin-bottom:14px;border-left:4px solid var(--warn,#f59e0b)"${open ? ' open' : ''}>
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">
            ${icon('tag', 14)} Nog te factureren <span class="chip" style="font-size:11px">${todo.length}</span>
            <span class="muted small" style="font-weight:400;margin-left:auto">${open ? 'klik om te sluiten' : 'klik om te openen'}</span>
          </summary>
          <p class="muted small" style="margin:8px 0">Afgeronde opdrachten waar nog géén factuur voor is gemaakt.</p>
          ${todo.slice(0, 15).map((t) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line-soft,#e5e7eb)">
              <span>${esc(t.title)}${t.customerName ? ` <span class="muted small">— ${esc(t.customerName)}</span>` : ''}<span class="muted small" style="display:block">afgerond ${fmtDateShort(t.completedAt)}${t.price ? ' · ' + esc(t.price) : ''}</span></span>
              <button class="btn btn-sm btn-primary todo-inv" data-cust="${esc(t.customerId)}" data-order="${esc(t.id)}"${t.leegFactuurId ? ` data-inv="${esc(t.leegFactuurId)}"` : ''}>${t.leegFactuurId ? 'Factuur afmaken' : 'Maak factuur'}</button>
            </div>`).join('')}
          ${todo.length > 15 ? `<div class="muted small" style="margin-top:6px">+ nog ${todo.length - 15} oudere…</div>` : ''}
        </details>`;
}
function renderInvoices() {
  const wrap = $('#invoiceList'); if (!wrap) return;
  const f = $('#invFilter')?.value || 'all';
  const all = state._invoices || [];
  const eur = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
  // Verlopen = verzonden factuur voorbij de ÉCHTE vervaldatum (dueAt komt van de
  // server en volgt de ingestelde betaaltermijn — niet meer een vaste 7 dagen).
  const isOverdue = (i) => (i.type !== 'offerte') && i.status === 'verzonden'
    && ((i.dueAt && new Date(i.dueAt).getTime() < Date.now())
      || (!i.dueAt && i.sentAt && (Date.now() - new Date(i.sentAt).getTime()) > 7 * 86400000));
  // TELLER = alleen openstaande facturen van max. 2 maanden oud (16 okt 2026, wens
  // eigenaar): oude, waarschijnlijk nooit meer te innen facturen vertroebelden het getal.
  // Datum = dezelfde die in de lijst staat (verstuurd, anders aangemaakt). De oudere staan
  // apart vermeld en zijn te bekijken met het filter "Open, ouder dan 2 mnd".
  const grens = new Date(); grens.setMonth(grens.getMonth() - 2);
  const isOpen = (i) => i.type !== 'offerte' && i.status === 'verzonden';
  const isOudOpen = (i) => isOpen(i) && new Date(i.sentAt || i.createdAt) < grens;
  let items = all;
  if (f === 'factuur') items = all.filter((i) => i.type !== 'offerte');
  else if (f === 'offerte') items = all.filter((i) => i.type === 'offerte');
  else if (f === 'verlopen') items = all.filter((i) => isOverdue(i) && !isOudOpen(i));
  else if (f === 'oud') items = all.filter(isOudOpen);
  else if (f === 'vastgepind') items = all.filter((i) => i.vastgepind);
  else if (f === 'akkoord') items = all.filter((i) => i.akkoordKlant);
  else if (f !== 'all') items = all.filter((i) => i.status === f);
  // Vastgepinde bovenaan (laatst vastgepind eerst); de rest houdt de gewone volgorde.
  const pinAt = (i) => (i.vastgepind ? String(i.vastgepind.at || '1') : '');
  items = [...items].sort((a, b) => (pinAt(b) > pinAt(a) ? 1 : pinAt(b) < pinAt(a) ? -1 : 0));
  // ZOEKEN (15 aug): op klantnaam, factuurnummer, kaarttitel, e-mail of telefoon —
  // telefoon genormaliseerd (+31 ↔ 06), zodat elk formaat gewoon gevonden wordt.
  const q = ($('#invSearch')?.value || '').trim().toLowerCase();
  if (q) {
    const qDigits = q.replace(/\D/g, '').replace(/^(0031|31)/, '0');
    items = items.filter((i) => {
      const hooi = `${i.number || ''} ${i.customerName || ''} ${i.orderTitle || ''} ${i.customerEmail || ''} ${i.sentTo || ''} ${i.customerAddress || ''}`.toLowerCase();
      if (hooi.includes(q)) return true;
      if (!qDigits || qDigits.length < 4) return false;
      const tel = String(i.customerPhone || '').replace(/\D/g, '').replace(/^(0031|31)/, '0');
      return tel.includes(qDigits);
    });
  }
  const som = (lijst) => lijst.reduce((s, i) => s + (i.totalIncl || 0), 0);
  const openRecent = all.filter((i) => isOpen(i) && !isOudOpen(i));
  const oudOpen = all.filter(isOudOpen);
  const open = som(openRecent);
  const paid = som(all.filter((i) => i.type !== 'offerte' && i.status === 'betaald'));
  const overdueCount = openRecent.filter(isOverdue).length;
  const aantalVast = all.filter((i) => i.vastgepind).length;
  const afgeschreven = all.filter((i) => i.type !== 'offerte' && i.status === 'oninbaar');
  let html = `<div class="muted small inv-teller" style="margin-bottom:12px">Openstaand <span title="Alleen openstaande facturen van de laatste 2 maanden">(laatste 2 mnd)</span>: <strong>${eur(open)}</strong>${openRecent.length ? ` <span class="muted">(${openRecent.length})</span>` : ''}${overdueCount ? ` · <span style="color:var(--danger);font-weight:600">${overdueCount} verlopen</span>` : ''}${hasPerm('finance') ? ` · Betaald: <strong>${eur(paid)}</strong>` : ''} · Totaal: ${all.length}${aantalVast ? ` · <button type="button" class="linkbtn inv-teller-vast">${icon('punaise', 12)} ${aantalVast} vastgepind</button>` : ''}
      ${oudOpen.length || afgeschreven.length ? `<div class="inv-teller-oud">Niet meegeteld: ${oudOpen.length ? `<button type="button" class="linkbtn inv-teller-oud-knop">${oudOpen.length} open ${oudOpen.length === 1 ? 'factuur' : 'facturen'} ouder dan 2 maanden (${eur(som(oudOpen))})</button>` : ''}${oudOpen.length && afgeschreven.length ? ' · ' : ''}${afgeschreven.length ? `<button type="button" class="linkbtn inv-teller-af-knop">${afgeschreven.length} afgeschreven (${eur(som(afgeschreven))})</button>` : ''}</div>` : ''}</div>
    <div id="invTodoWrap">${invTodoHTML(state._invTodo)}</div>`;
  // Filter "ouder dan 2 mnd": in één keer afschrijven (kantoor).
  if (f === 'oud' && pinKnopMag() && items.some((i) => isOudOpen(i))) {
    const oudInBeeld = items.filter((i) => isOudOpen(i));
    html += `<div class="info-card inv-bulk-af"><span>${oudInBeeld.length} open ${oudInBeeld.length === 1 ? 'factuur' : 'facturen'} ouder dan 2 maanden (${eur(som(oudInBeeld))}). Komt dit geld niet meer binnen?</span><button type="button" class="btn btn-sm" id="invBulkAf">Alle ${oudInBeeld.length} afschrijven</button></div>`;
  }
  if (!items.length) html += '<div class="empty">Niets in deze weergave. Maak er één met de knoppen rechtsboven, of via de knop Factuur op een opdracht.</div>';
  html += items.map((i) => {
    const quote = i.type === 'offerte';
    const overdue = isOverdue(i);
    const stLabel = overdue ? 'Nog niet betaald — VERLOPEN' : ({ concept: 'Concept', verzonden: quote ? 'Verzonden' : 'Verzonden — nog niet betaald', betaald: i.sentAt ? 'Betaald ✓' : 'Betaald ✓ (nog niet verstuurd)', goedgekeurd: 'Goedgekeurd ✓', afgekeurd: 'Afgekeurd', oninbaar: 'Afgeschreven (oninbaar)' }[i.status] || i.status);
    const vast = i.vastgepind;
    return `
    <div class="info-card inv-rij${vast ? ' inv-vast' : ''}" data-inv="${esc(i.id)}" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div>
        ${vast ? `<div class="inv-vast-kop">${icon('punaise', 12)} Vastgepind${vast.notitie ? `: <span class="inv-vast-notitie">${esc(vast.notitie)}</span>` : ''} <span class="muted small">— ${esc(vast.door || '')}${vast.at ? ', ' + esc(fmtDateShort(vast.at)) : ''}</span></div>` : ''}
        <div>${quote ? `<span class="chip" style="font-size:11px">OFFERTE</span> ` : ''}<strong>${esc(i.number)}</strong> · ${esc(i.customerName || 'klant')} <span class="muted small">${i.orderTitle ? '— ' + esc(i.orderTitle) : '(losstaand)'}</span></div>
        <div class="muted small">${esc(new Date(i.sentAt || i.createdAt).toLocaleDateString('nl-NL'))} · <span class="inv-st ${overdue ? 'verlopen' : esc(i.status)}">${esc(stLabel)}</span>${i.sentTo ? ` · naar ${esc(i.sentTo)}` : ''}${i.remindCount ? ` · ${i.remindCount}× herinnerd` : ''}${i.akkoordKlant ? ` · <span class="inv-akkoord" title="De klant tikte op ${esc(fmtDateShort(i.akkoordKlant.at))} op de akkoordknop${i.akkoordKlant.naam ? ` (${esc(i.akkoordKlant.naam)})` : ''}">online akkoord door klant</span>` : ''}${i.gecorrigeerdAt ? ` · <span class="inv-gecorr" title="Gecorrigeerd op ${esc(fmtDateShort(i.gecorrigeerdAt))}${(i.correcties || []).length ? ' — ' + esc(i.correcties[i.correcties.length - 1].reden || '') : ''}. Het factuurnummer is hetzelfde gebleven.">gecorrigeerd</span>` : ''}${i.bounce ? ` · <span class="inv-bounce" title="${esc(i.bounce.reden || '')}">mail NIET aangekomen — adres controleren</span>` : ''}${i.oninbaar ? ` · <span class="muted">afgeschreven ${esc(fmtDateShort(i.oninbaar.at))}${i.oninbaar.door ? ' door ' + esc(i.oninbaar.door) : ''}${i.oninbaar.reden ? ' — ' + esc(i.oninbaar.reden) : ''}</span>` : ''}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        <strong style="font-size:15px">${eur(i.totalIncl)}</strong>
        <button class="btn btn-sm btn-primary inv-edit" data-id="${esc(i.id)}">Openen</button>
        <a class="btn btn-sm" target="_blank" rel="noopener" href="/api/invoices/${esc(i.id)}/pdf">PDF</a>
        <button class="btn btn-sm inv-share" data-id="${esc(i.id)}" data-label="${esc((quote ? 'Offerte' : 'Factuur') + '-' + i.number + (i.customerName ? ' ' + i.customerName : ''))}">${icon('paperclip', 13)} Deel</button>
        ${i.sentAt ? `<button class="btn btn-sm inv-resend" data-id="${esc(i.id)}" data-label="${esc((quote ? 'Offerte' : 'Factuur') + ' ' + i.number)}" data-email="${esc(i.customerEmail || i.sentTo || '')}" data-factuur="${quote ? '' : '1'}" data-nummer="${esc(i.number || '')}" data-bedrag="${esc(String(i.totalIncl ?? ''))}" data-status="${esc(i.status)}" data-tp="${esc(i.trustpilotAt || '')}" title="Opnieuw naar de klant mailen (bv. verkeerd adres)">${icon('mail', 13)} Opnieuw</button>` : ''}
        ${i.orderId ? `<button class="btn btn-sm inv-open" data-oid="${esc(i.orderId)}">Opdracht</button>` : ''}
        ${!quote && (i.sentAt || i.status === 'betaald') ? `<button class="btn btn-sm inv-review" data-id="${esc(i.id)}" title="${i.reviewRequestedAt ? 'Al gevraagd op ' + esc(fmtDateShort(i.reviewRequestedAt)) : 'Vraag de klant om een Google-review (mail + WhatsApp)'}">${icon('sparkles', 13)} Review${i.reviewRequestedAt ? ' ✓' : ''}</button>` : ''}
        ${!quote && (i.sentAt || i.status === 'betaald') && trustpilotKnopMag() ? `<button class="btn btn-sm inv-tp" data-id="${esc(i.id)}" data-al="${esc(i.trustpilotAt || '')}" title="${i.trustpilotAt ? 'Al uitgenodigd op ' + esc(fmtDateShort(i.trustpilotAt)) : 'Stuur de klant een bedankmailtje met de Trustpilot-uitnodiging (BCC)'}">${icon('sparkles', 13)} Trustpilot${i.trustpilotAt ? ' ✓' : ''}</button>` : ''}
        ${!quote && (i.status === 'verzonden' || i.status === 'concept' || (i.status === 'oninbaar' && pinKnopMag())) ? `<button class="btn btn-sm btn-success inv-mark" data-id="${esc(i.id)}">✓ Betaald</button>` : ''}
        ${!quote && pinKnopMag() && isOudOpen(i) ? `<button class="btn btn-sm inv-afschrijf" data-id="${esc(i.id)}" title="Verwacht je dit geld niet meer? Afschrijven: telt niet meer als openstaand, geen herinneringen meer">Afschrijven</button>` : ''}
        ${!quote && pinKnopMag() && i.status === 'oninbaar' ? `<button class="btn btn-sm inv-heropen" data-id="${esc(i.id)}" data-status="verzonden" title="Weer als openstaand tellen">Terug naar open</button>` : ''}
        ${!quote && i.status === 'betaald' ? `<button class="btn btn-sm inv-unmark" data-id="${esc(i.id)}" data-status="${i.sentAt ? 'verzonden' : 'concept'}" title="De factuur staat dan weer open">Nog niet betaald</button>` : ''}
        ${quote && i.status === 'verzonden' ? `<button class="btn btn-sm btn-success inv-ok" data-id="${esc(i.id)}">✓ Goedgekeurd</button>` : ''}
        ${pinKnopMag() ? `<button class="btn btn-sm inv-pin${vast ? ' inv-pin-aan' : ''}" data-id="${esc(i.id)}" data-pin="${vast ? '0' : '1'}" data-nummer="${esc(i.number || '')}" data-notitie="${esc(vast?.notitie || '')}" title="${vast ? 'Losmaken — gaat terug naar de gewone volgorde' : 'Bovenaan zetten (voor jou en je collega)'}">${icon('punaise', 13)} ${vast ? 'Losmaken' : 'Vastpinnen'}</button>` : ''}
      </div>
    </div>`;
  }).join('');
  wrap.innerHTML = html;
  $$('.inv-pin', wrap).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    try { if (await zetFactuurPin(b.dataset.id, b.dataset.pin === '1', { nummer: b.dataset.nummer, notitie: b.dataset.notitie })) await loadInvoices(); }
    catch (err) { toast(err.message, true); }
  }));
  const zetFilter = (w) => { const sel = $('#invFilter'); if (sel) { sel.value = w; renderInvoices(); } };
  const oudKnop = $('.inv-teller-oud-knop', wrap); if (oudKnop) oudKnop.onclick = () => zetFilter('oud');
  const vastKnop = $('.inv-teller-vast', wrap); if (vastKnop) vastKnop.onclick = () => zetFilter('vastgepind');
  const afKnop = $('.inv-teller-af-knop', wrap); if (afKnop) afKnop.onclick = () => zetFilter('oninbaar');
  $$('.inv-afschrijf', wrap).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    const i = all.find((x) => x.id === b.dataset.id); if (!i) return;
    if (await schrijfFacturenAf([i])) await loadInvoices();
  }));
  const bulkAf = $('#invBulkAf', wrap);
  if (bulkAf) bulkAf.onclick = () => eenKeer(bulkAf, async () => {
    if (await schrijfFacturenAf(items.filter((i) => isOudOpen(i)))) await loadInvoices();
  });
  $$('.inv-edit').forEach((b) => b.onclick = () => openStandaloneInvoice(b.dataset.id));
  $$('.inv-share').forEach((b) => b.onclick = (e) => shareInvoicePdf(b.dataset.id, b.dataset.label, e.currentTarget));
  $$('.inv-resend').forEach((b) => b.onclick = () => resendInvoice(b.dataset.id, b.dataset.label, b.dataset.email, () => loadInvoices(), { factuur: !!b.dataset.factuur, nummer: b.dataset.nummer, bedrag: b.dataset.bedrag === '' ? null : Number(b.dataset.bedrag), status: b.dataset.status, trustpilotAl: b.dataset.tp || '' }));
  $$('.inv-open').forEach((b) => b.onclick = () => openOrderVers(b.dataset.oid));
  // Zelf een review vragen bij een verzonden factuur — het moment waarop de klus af is.
  $$('.inv-review').forEach((b) => b.onclick = async () => {
    const alGedaan = b.textContent.includes('✓');
    if (!confirm(alGedaan ? 'Er is al een review gevraagd voor deze opdracht. Nog een keer sturen?' : 'De klant nu een review-verzoek sturen (per e-mail en WhatsApp, voor zover bekend)?')) return;
    b.disabled = true; const oud = b.innerHTML; b.textContent = 'Versturen…';
    try {
      const r = await api(`/api/invoices/${b.dataset.id}/review-request`, 'POST', { force: alGedaan });
      toast(`Review gevraagd via ${(r.via || []).join(' + ') || 'e-mail'} — ${r.to}${r.merkNaam ? ` · reviewpagina ${r.merkNaam}` : ''}`);
      loadInvoices();
    } catch (err) { toast(err.message, true); b.disabled = false; b.innerHTML = oud; }
  });
  $$('.inv-tp').forEach((b) => b.onclick = () => stuurTrustpilotFactuur(b.dataset.id, b.dataset.al, b, () => loadInvoices()));
  const quickStatus = (sel, status, msg, vraag = '') => $$(sel).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    if (vraag && !confirm(vraag)) return;
    try { await api(`/api/invoices/${b.dataset.id}/status`, 'POST', { status: b.dataset.status || status }); toast(msg); loadInvoices(); }
    catch (err) { toast(err.message, true); }
  }));
  quickStatus('.inv-mark', 'betaald', 'Betaald ✓');
  quickStatus('.inv-unmark', 'verzonden', 'Gemarkeerd als nog niet betaald');
  quickStatus('.inv-heropen', 'verzonden', 'Terug naar open — telt weer als openstaand');
  // NOG TE FACTUREREN: afgeronde kaarten zonder factuur — nooit meer omzet vergeten.
  // (Getekend in de HTML hierboven uit state._invTodo; hier alleen de knoppen.)
  const box = $('#invTodoWrap');
  const det = box && $('.todo-blok', box);
  if (det) det.addEventListener('toggle', () => {
    try { localStorage.setItem('ks_todoOpen', det.open ? '1' : '0'); } catch { /* geen opslag */ }
    const hint = $('summary .muted', det); if (hint) hint.textContent = det.open ? 'klik om te sluiten' : 'klik om te openen';
  });
  if (box) $$('.todo-inv', box).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    // Lege factuur van een eerdere klik? Die afmaken i.p.v. een nieuw nummer (28 sep 2026).
    if (b.dataset.inv) return openStandaloneInvoice(b.dataset.inv);
    try {
      const r = await api('/api/invoices', 'POST', { customerId: b.dataset.cust, orderId: b.dataset.order, type: 'factuur' });
      openStandaloneInvoice((r.invoice || r).id);
    } catch (err) { toast(err.message, true); }
  }));
  quickStatus('.inv-ok', 'goedgekeurd', 'Offerte goedgekeurd ✓', 'Deze offerte op Goedgekeurd zetten?\n\nDe offerte is daarna niet meer te wijzigen. Als dat zo is ingesteld, staat er meteen een factuurconcept klaar.');
}

// Leesbare modelnaam ("claude-opus-5-5" → "Opus 5.5").
function modelNaam(id) {
  const m = String(id || '').replace(/^ai:/, '');
  if (/opus-5-5/.test(m)) return 'Opus 5.5';
  if (/opus-5\b|opus-5$/.test(m)) return 'Opus 5';
  if (/sonnet-5-5/.test(m)) return 'Sonnet 5.5';
  if (/sonnet-5/.test(m)) return 'Sonnet 5';
  if (/haiku-5/.test(m)) return 'Haiku 5.5';
  if (/haiku/.test(m)) return 'Haiku 4.5';
  return m;
}
// ---------- Cijfers / Financiën ----------
const eurF = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
// Datum van VANDAAG in de tijdzone van de browser (niet UTC — 's nachts na 00:00 gaf
// toISOString() nog gisteren, dus een boeking op de 1e belandde in de vorige maand).
const lokaleDag = () => new Date().toLocaleDateString('sv-SE');
// ---------- Filters op Cijfers (2 okt 2026, wens eigenaar "slimme filters") ----------
// Eén balk voor de hele pagina: monteur / bron / website. Werkt op Conversie én op de
// omzet. Keuze per toestel onthouden (localStorage ksCijfersFilter).
function cijfersFilter() {
  if (!state._cf) {
    try { state._cf = JSON.parse(localStorage.getItem('ksCijfersFilter') || '{}') || {}; } catch { state._cf = {}; }
  }
  return state._cf;
}
function zetCijfersFilter(f) {
  state._cf = { monteur: f.monteur || '', bron: f.bron || '', website: f.website || '' };
  try { localStorage.setItem('ksCijfersFilter', JSON.stringify(state._cf)); } catch { /* geen opslag */ }
}
function cijfersFilterQs() {
  const f = cijfersFilter(); const p = new URLSearchParams();
  for (const k of ['monteur', 'bron', 'website']) if (f[k]) p.set(k, f[k]);
  const q = p.toString();
  return q ? `&${q}` : '';
}
function cijfersFilterTekst() {
  const f = cijfersFilter(); const o = (state._conversie && state._conversie.opties) || {};
  const delen = [];
  if (f.monteur) delen.push(f.monteur === 'geen' ? 'zonder monteur' : `monteur ${((o.monteurs || []).find((m) => m.id === f.monteur) || {}).naam || 'onbekend'}`);
  if (f.bron) delen.push(f.bron === 'eigen' ? 'eigen leads (zonder DRS)' : `bron ${f.bron}`);
  if (f.website) delen.push(`website ${f.website}`);
  return delen.join(' · ');
}
function renderCijfersFilter() {
  const el = $('#cijfersFilter'); if (!el) return;
  const c = state._conversie && !state._conversie._error ? state._conversie : null;
  const o = (c && c.opties) || { monteurs: ((state._finance && state._finance.monteurs) || []).map((m) => ({ id: m.id, naam: m.name })), bronnen: [], websites: [] };
  const f = cijfersFilter();
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === (cur || '') ? 'selected' : ''}>${esc(l)}</option>`;
  // Een opgeslagen keuze die (nog) niet in de lijst staat blijft zichtbaar.
  const metHuidig = (lijst, cur) => (cur && !lijst.includes(cur) ? [...lijst, cur] : lijst);
  // Opgeslagen monteur die niet (meer) in de lijst staat: zichtbaar houden, anders filtert
  // de pagina onzichtbaar op een verwijderde monteur (audit 3 okt).
  const monteurOpties = [...(o.monteurs || [])];
  if (f.monteur && f.monteur !== 'geen' && !monteurOpties.some((m) => m.id === f.monteur)) monteurOpties.push({ id: f.monteur, naam: 'Verwijderde monteur' });
  const bronnen = metHuidig(o.bronnen || [], f.bron && f.bron !== 'eigen' ? f.bron : '');
  const websites = metHuidig(o.websites || [], f.website);
  const actief = !!(f.monteur || f.bron || f.website);
  el.innerHTML = `
    <div class="cf-rij">
      <span class="cf-titel">Filter</span>
      <label>Monteur <select id="cfMonteur">${opt('', 'Alle monteurs', f.monteur)}${monteurOpties.map((m) => opt(m.id, m.naam, f.monteur)).join('')}${opt('geen', 'Zonder monteur', f.monteur)}</select></label>
      <label>Bron <select id="cfBron">${opt('', 'Alle bronnen', f.bron)}${opt('eigen', 'Eigen leads (zonder DRS)', f.bron)}${bronnen.map((b) => opt(b, b, f.bron)).join('')}</select></label>
      <label>Website <select id="cfWebsite">${opt('', websites.length ? 'Alle websites' : 'Nog geen website-leads', f.website)}${websites.map((w) => opt(w, w, f.website)).join('')}</select></label>
      ${actief ? '<button class="btn btn-sm" id="cfWis" type="button">Wis filters</button>' : ''}
    </div>
    ${actief ? `<div class="cf-actief small">Je ziet nu alleen: <strong>${esc(cijfersFilterTekst())}</strong>. ${f.monteur && f.monteur !== 'geen' ? 'Bij een monteurfilter tellen alleen kosten die aan die monteur hangen; algemene kosten (zoals Google Ads) vallen weg.' : 'Kosten die niet bij een opdracht horen (zoals Google Ads) tellen bij een bron- of websitefilter niet mee.'}</div>` : ''}`;
  const wissel = () => {
    const nieuw = { monteur: $('#cfMonteur').value, bron: $('#cfBron').value, website: $('#cfWebsite').value };
    // Een website kiezen = vanzelf een website-lead; een tegenstrijdige bron vervalt.
    if (nieuw.website && nieuw.bron && !['Website', 'eigen'].includes(nieuw.bron)) nieuw.bron = '';
    zetCijfersFilter(nieuw);
    loadFinance().catch((err) => toast(err.message, true));
  };
  ['#cfMonteur', '#cfBron', '#cfWebsite'].forEach((sel) => { $(sel).onchange = wissel; });
  if ($('#cfWis')) $('#cfWis').onclick = () => { zetCijfersFilter({}); loadFinance().catch((err) => toast(err.message, true)); };
}
async function loadFinance() {
  if (!$('#finMonth').value) $('#finMonth').value = lokaleDag().slice(0, 7);
  const qs = cijfersFilterQs();
  // Zonder het recht "cijfers" (23 nov 2026): alleen de conversie, zonder omzet. De server
  // stuurt de bedragen dan ook niet mee; hier verdwijnen de knoppen en kolommen.
  const geld = hasPerm('finance');
  const [fin, cv, fo] = await Promise.all([
    geld ? api(`/api/finance?month=${$('#finMonth').value}${qs}`) : Promise.resolve(null),
    api(`/api/conversie?dagen=${conversieDagen()}${qs}`).catch((e) => ({ _error: e.message })),
    geld ? api(`/api/finance/facturen-omzet?maand=${$('#finMonth').value}`).catch((e) => ({ _error: e.message })) : Promise.resolve(null),
  ]);
  state._finance = fin; state._conversie = cv; state._factOmzet = fo;
  const view = $('#view-finance');
  if (view) {
    view.classList.toggle('zonder-geld', !geld);
    const uitleg = view.querySelector('.view-head .muted');
    if (uitleg && !geld) uitleg.textContent = 'Conversie: hoeveel aanvragen een opdracht worden. Filter hieronder op monteur, bron of website.';
  }
  renderCijfersFilter();
  renderConversie();
  if (geld) { renderFacturenOmzet(); renderFinance(); }
  else { ['#financePanel', '#facturenOmzetPanel'].forEach((sel) => { const el = $(sel); if (el) el.innerHTML = ''; }); }
}
// ---------- FACTUREN DEZE MAAND (23 nov 2026, besluit eigenaar) ----------
// "Omzet moet zijn verstuurde facturen, met daarnaast welke facturen zijn betaald." Een blok
// boven "Omzet en kosten" met twee tabbladen: Verstuurd (standaard) en Betaald. Het volgt de
// maandkiezer van de pagina; de boekingen eronder blijven zoals ze zijn. Klik op een regel
// opent de factuur.
function renderFacturenOmzet() {
  const el = $('#facturenOmzetPanel'); if (!el) return;
  const d = state._factOmzet;
  if (!d || d._error) {
    el.innerHTML = `<div class="info-card fo-card"><h3>Facturen deze maand</h3><div class="muted small">${esc((d && d._error) || 'Kon de facturen van deze maand niet laden.')}</div></div>`;
    return;
  }
  const tab = state._foTab === 'betaald' ? 'betaald' : 'verstuurd';
  const blok = d[tab] || { aantal: 0, exclBtw: 0, inclBtw: 0, facturen: [] };
  const open = d.openstaand || { aantal: 0, inclBtw: 0 };
  const dag = (iso) => { const t = new Date(iso); return isNaN(t) ? '' : t.toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit' }); };
  const f = cijfersFilter();
  const filterActief = !!(f.monteur || f.bron || f.website);
  const tabKnop = (naam, label, n) => `<button type="button" role="tab" class="fo-tab${tab === naam ? ' on' : ''}" data-tab="${naam}" aria-selected="${tab === naam}">${label} <span class="fo-tab-n">${n}</span></button>`;
  const rijen = (blok.facturen || []).map((x) => `
        <button type="button" class="fo-rij" data-inv="${esc(x.id)}" title="Factuur openen">
          <span class="fo-nr">${esc(x.number)}</span>
          <span class="fo-klant">${esc(x.klant || 'klant')}${tab === 'verstuurd' && x.status !== 'betaald' ? ' <span class="inv-st verzonden">nog niet betaald</span>' : ''}</span>
          <span class="fo-datum muted small">${esc(dag(tab === 'betaald' ? x.paidAt : x.sentAt))}</span>
          <strong class="fo-bedrag">${eurF(x.exclBtw)}</strong>
        </button>`).join('');
  el.innerHTML = `
    <div class="info-card fo-card">
      <div class="fo-kop">
        <h3>Facturen deze maand <span class="muted small">— ${esc(d.maand)}</span></h3>
        <div class="fo-tabs" role="tablist">${tabKnop('verstuurd', 'Verstuurd', (d.verstuurd || {}).aantal || 0)}${tabKnop('betaald', 'Betaald', (d.betaald || {}).aantal || 0)}</div>
      </div>
      <div class="muted small fo-uitleg">Verstuurd = facturen die in deze maand naar de klant zijn gegaan. Betaald = facturen die in deze maand op betaald zijn gezet.${filterActief ? ' Het filter hierboven geldt niet voor dit blok: je ziet alle facturen.' : ''}</div>
      <div class="fo-cijfers">
        <div class="fo-getal"><div class="num" id="foAantal">${blok.aantal}</div><div class="lbl">${tab === 'betaald' ? 'Betaalde facturen' : 'Verstuurde facturen'}</div></div>
        <div class="fo-getal"><div class="num" id="foOmzet">${eurF(blok.exclBtw)}</div><div class="lbl">${tab === 'betaald' ? 'Omzet betaalde facturen' : 'Omzet verstuurde facturen'} <span class="fin-btw">excl. btw</span></div><div class="muted small">${eurF(blok.inclBtw)} incl. btw</div></div>
        ${tab === 'verstuurd' ? `<div class="fo-getal"><div class="num" id="foOpen">${open.aantal}</div><div class="lbl">Daarvan nog niet betaald</div><div class="muted small">${eurF(open.inclBtw)} incl. btw</div></div>` : ''}
      </div>
      ${rijen ? `<div class="fo-lijst" id="foLijst">${rijen}</div>${blok.aantal > (blok.facturen || []).length ? `<div class="muted small" style="margin-top:6px">De nieuwste ${(blok.facturen || []).length} van ${blok.aantal} staan in de lijst; de totalen tellen ze allemaal mee.</div>` : ''}`
    : `<div class="muted small fo-leeg">${tab === 'betaald' ? 'In deze maand zijn nog geen facturen op betaald gezet.' : 'In deze maand zijn nog geen facturen verstuurd.'}</div>`}
    </div>`;
  $$('.fo-tab', el).forEach((b) => { b.onclick = () => { state._foTab = b.dataset.tab; renderFacturenOmzet(); }; });
  $$('.fo-rij', el).forEach((b) => { b.onclick = () => openStandaloneInvoice(b.dataset.inv); });
}
function renderFinance() {
  const d = state._finance; if (!d) return;
  const r = d.report;
  const maxTrend = Math.max(1, ...d.trend.map((t) => Math.max(t.income, t.expense)));
  const bar = (val, color) => `<div style="height:6px;border-radius:3px;background:${color};width:${Math.round((val / maxTrend) * 100)}%;min-width:2px"></div>`;
  const catRows = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:4px 0"><span class="muted small">${esc(k)}</span><strong>${eurF(v)}</strong></div>`).join('') || '<span class="muted small">Nog niets</span>';
  // Vergelijking met de maand ervoor (de trend eindigt op de gekozen maand).
  const vorig = d.trend.length >= 2 ? d.trend[d.trend.length - 2] : null;
  const vsVorig = (nu, vorige) => {
    if (!vorig) return '';
    const diff = Math.round((nu - vorige) * 100) / 100;
    const kleur = diff >= 0 ? 'var(--ok)' : 'var(--danger)';
    return `<div class="fin-vorig muted small">vorige maand ${eurF(vorige)} <span style="color:${kleur}">${diff >= 0 ? '+' : '−'}${eurF(Math.abs(diff)).replace('€ ', '€')}</span></div>`;
  };
  $('#financePanel').innerHTML = `
    <h3 class="fin-kop">Omzet en kosten — ${esc(r.month)}${r.gefilterd ? ' <span class="chip cf-chip">gefilterd</span>' : ''}</h3>
    <div class="muted small fin-uitleg">Omzet = betaalde facturen (bedrag <strong>excl. btw</strong>, op de betaaldatum) + handmatige boekingen. Btw is geen omzet: die draag je af.</div>
    <div class="stat-grid" style="margin-bottom:16px">
      <div class="stat"><div class="num" style="color:var(--ok)">${eurF(r.income)}</div><div class="lbl">Omzet deze maand <span class="fin-btw">excl. btw</span></div>${vsVorig(r.income, vorig ? vorig.income : 0)}</div>
      <div class="stat"><div class="num" style="color:var(--danger)">${eurF(r.expense)}</div><div class="lbl">Kosten deze maand</div>${vorig ? `<div class="fin-vorig muted small">vorige maand ${eurF(vorig.expense)}</div>` : ''}</div>
      <div class="stat"><div class="num" style="color:${r.profit >= 0 ? 'var(--ok)' : 'var(--danger)'}">${eurF(r.profit)}</div><div class="lbl">Winst (${r.marginPct}% marge)</div>${vsVorig(r.profit, vorig ? vorig.profit : 0)}</div>
      <div class="stat"><div class="num">${r.count}</div><div class="lbl">Boekingen</div></div>
    </div>
    <div class="settings-grid" style="margin-bottom:16px">
      <div class="info-card"><h3>Omzet per categorie <span class="fin-btw">excl. btw</span></h3>${catRows(r.incomeByCat)}${Object.keys(r.byHerkomst || {}).length ? `<hr style="border:none;border-top:1px solid var(--line-soft);margin:10px 0"><div class="muted small" style="margin-bottom:4px">Per bron (waar kwam de opdracht vandaan):</div>${catRows(r.byHerkomst)}` : ''}${Object.keys(r.byWebsite || {}).length ? `<hr style="border:none;border-top:1px solid var(--line-soft);margin:10px 0"><div class="muted small" style="margin-bottom:4px">Per website:</div>${catRows(r.byWebsite)}` : ''}</div>
      <div class="info-card"><h3>Kosten per categorie</h3>${catRows(r.expenseByCat)}</div>
    </div>
    ${r.monteurRows.length ? `<div class="info-card" style="margin-bottom:16px"><h3>Per monteur</h3>
      <table><thead><tr><th>Monteur</th><th>Omzet <span class="fin-btw">excl. btw</span></th><th title="Aantal omzet-boekingen (meestal: betaalde facturen)">Facturen</th><th>Kosten</th><th>Netto</th></tr></thead><tbody>
      ${r.monteurRows.map((m) => `<tr><td><strong>${esc(m.name)}</strong></td><td>${eurF(m.income)}</td><td>${m.aantal || 0}</td><td>${eurF(m.expense)}</td><td><strong style="color:${m.net >= 0 ? 'var(--ok)' : 'var(--danger)'}">${eurF(m.net)}</strong></td></tr>`).join('')}
      </tbody></table></div>` : ''}
    <div class="info-card" style="margin-bottom:16px"><h3>Verloop (laatste 6 maanden)</h3>
      <div class="fin-trend">${d.trend.map((t) => `
        <div class="fin-trend-item">
          <div class="muted small fin-trend-maand">${esc(t.month.slice(5))}/${esc(t.month.slice(2, 4))}</div>
          <div class="fin-trend-bars">${bar(t.income, 'var(--ok)')}${bar(t.expense, 'var(--danger)')}</div>
          <div class="muted small fin-trend-winst">${eurF(t.profit)}</div>
        </div>`).join('')}</div>
      <div class="muted small" style="margin-top:8px">Groen = omzet (excl. btw) · rood = kosten · getal = winst</div>
    </div>
    <div class="info-card"><h3>Boekingen (${r.month})</h3>
      ${r.entries.length ? `<table><thead><tr><th>Datum</th><th>Soort</th><th>Categorie</th><th>Monteur/bron</th><th>Notitie</th><th style="text-align:right">Bedrag</th><th></th></tr></thead><tbody>
      ${r.entries.map((e) => `<tr>
        <td>${esc(e.date.slice(8) + '-' + e.date.slice(5, 7))}</td>
        <td><span class="chip" style="color:${e.kind === 'income' ? 'var(--ok)' : 'var(--danger)'}">${e.kind === 'income' ? 'in' : 'uit'}</span></td>
        <td>${esc(e.category)}</td>
        <td class="muted small">${esc(e.monteurName || e.source || '')}${e.auto ? ' <span class="chip" style="font-size:10px;padding:1px 7px" title="Automatisch geboekt door het systeem (factuur/DRS-fee/vaste kosten)">automatisch</span>' : ''}</td>
        <td class="muted small">${esc((e.note || '').slice(0, 40))}</td>
        <td style="text-align:right"><strong style="color:${e.kind === 'income' ? 'var(--ok)' : 'var(--danger)'}">${e.kind === 'income' ? '+' : '−'}${eurF(e.amount).replace('€ ', '€')}</strong></td>
        <td><button class="btn btn-sm fin-del" data-id="${esc(e.id)}" title="Verwijderen">${icon('x', 12)}</button></td>
      </tr>`).join('')}
      </tbody></table>` : '<div class="empty">Nog geen boekingen deze maand. Voeg een inkomst of uitgave toe met de knoppen rechtsboven.</div>'}
    </div>`;
  $$('.fin-del').forEach((b) => b.onclick = async () => {
    if (!confirm('Deze boeking verwijderen?')) return;
    try { await api(`/api/finance/${b.dataset.id}`, 'DELETE'); loadFinance(); } catch (err) { toast(err.message, true); }
  });
}
// ---------- CONVERSIE (20 sep 2026): van aanvraag naar uitgevoerde opdracht ----------
// Bovenaan Cijfers. Periode (30/90/365 dagen) wordt per toestel onthouden.
function conversieDagen() {
  try { const v = Number(localStorage.getItem('ksConversieDagen')); if ([7, 14, 30, 90, 365].includes(v)) return v; } catch { /* geen opslag */ }
  return 30;
}
const pctF = (v) => (v === null || v === undefined ? '–' : `${String(v).replace('.', ',')}%`);
// Waarom haken klanten af? (24 nov 2026) — over dezelfde opdrachten als het getal "verloren".
// De reden komt van wie annuleerde, anders uit de notitie (vaste trefwoorden, geen AI).
function annuleringenHTML(a) {
  if (!a || !a.totaal) return '';
  const max = Math.max(1, ...a.redenen.map((r) => r.aantal));
  const rij = (r) => `<div class="cv-status-rij an-rij${r.key === 'onbekend' ? ' an-onbekend' : ''}"><span class="cv-status-lbl">${esc(r.label)}</span><div class="cv-balk"><div class="cv-balk-vul" style="width:${Math.max(2, Math.round((r.aantal / max) * 100))}%;background:${r.key === 'onbekend' ? 'var(--line)' : 'var(--danger)'}"></div></div><span class="cv-status-n"><strong>${r.aantal}</strong> <span class="muted small">${r.pct}%</span></span></div>`;
  return `<div class="info-card cv-card an-card" id="annuleringenKaart" style="margin-bottom:18px">
    <h3>Waarom haken klanten af?</h3>
    <div class="muted small" style="margin:-4px 0 10px">${a.totaal} geannuleerde ${a.totaal === 1 ? 'opdracht' : 'opdrachten'} in deze periode${a.gekozen ? ` · bij ${a.gekozen} is de reden gekozen` : ''}${a.afgeleid ? ` · bij ${a.afgeleid} afgeleid uit de notitie` : ''}.</div>
    ${a.redenen.map(rij).join('')}
    ${a.onbekend ? `<div class="muted small" style="margin-top:8px">Bij ${a.onbekend} staat geen reden. Kies bij annuleren een reden in de opdracht (Details → Status), dan wordt dit overzicht compleet.</div>` : ''}
  </div>`;
}
function renderConversie() {
  const el = $('#conversiePanel'); if (!el) return;
  const c = state._conversie;
  if (!c || c._error) { el.innerHTML = `<div class="info-card cv-card" style="margin-bottom:16px"><h3>Conversie</h3><div class="muted small">${esc((c && c._error) || 'Kon de conversiecijfers niet laden.')}</div></div>`; return; }
  const t = c.totaal; const v = c.vorige;
  const dagen = c.periode.dagen;
  const deltaHtml = (nu, vorige, eenheid = '', hogerIsGoed = true) => {
    if (nu === null || vorige === null || nu === undefined || vorige === undefined) return '<span class="cv-delta muted">geen vergelijking</span>';
    const d = Math.round((nu - vorige) * 10) / 10;
    if (!d) return '<span class="cv-delta muted">gelijk aan vorige periode</span>';
    const goed = hogerIsGoed ? d > 0 : d < 0;
    return `<span class="cv-delta ${goed ? 'cv-goed' : 'cv-slecht'}">${d > 0 ? '+' : '−'}${String(Math.abs(d)).replace('.', ',')}${eenheid} t.o.v. vorige ${dagen} dagen</span>`;
  };
  const beslist = t.gewonnen + t.verloren;
  const balk = (aantal, totaal, kleur) => `<div class="cv-balk"><div class="cv-balk-vul" style="width:${totaal ? Math.max(2, Math.round((aantal / totaal) * 100)) : 0}%;background:${kleur}"></div></div>`;
  const kleurStatus = (k) => (k === 'afgerond' ? 'var(--ok)' : k === 'geannuleerd' ? 'var(--danger)' : k === 'nieuw' ? 'var(--warn)' : 'var(--accent)');
  const rijen = (lijst, kop) => lijst.length ? `
    <table class="cv-tabel"><thead><tr><th>${esc(kop)}</th><th>Binnen</th><th title="Afgerond of afspraak ingepland">Gewonnen</th><th title="Geannuleerd">Verloren</th><th>Open</th><th class="cv-th-conv">Conversie</th><th class="cv-geld" title="Omzet van de afgeronde opdrachten (factuur, anders prijsveld)">Omzet <span class="fin-btw">excl. btw</span></th></tr></thead><tbody>
    ${lijst.map((b) => `<tr>
      <td><strong>${esc(b.naam)}</strong></td><td>${b.binnen}</td><td class="cv-ok">${b.gewonnen}${b.afspraak ? `<span class="muted small"> (${b.afspraak} afspr.)</span>` : ''}</td><td class="cv-danger">${b.verloren}</td><td class="muted">${b.open}</td>
      <td><div class="cv-conv"><span class="cv-conv-pct">${pctF(b.conversie)}</span>${balk(b.conversie || 0, 100, b.conversie === null ? 'var(--line)' : b.conversie >= 60 ? 'var(--ok)' : b.conversie >= 35 ? 'var(--warn)' : 'var(--danger)')}</div>${b.gewonnen + b.verloren < 5 && b.conversie !== null ? '<div class="muted small">weinig beslist</div>' : ''}</td>
      <td class="cv-geld">${eurF(b.omzet)}</td>
    </tr>`).join('')}
    </tbody></table>` : '<div class="muted small">Nog geen gegevens.</div>';
  const maxWeek = Math.max(1, ...c.perWeek.map((w) => w.binnen));
  const weekHtml = c.perWeek.map((w) => {
    const h = (n) => `${Math.round((n / maxWeek) * 100)}%`;
    const d = new Date(w.week + 'T00:00:00Z');
    const lbl = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
    return `<div class="cv-week" title="Week van ${lbl}: ${w.binnen} binnen, ${w.gewonnen} gewonnen, ${w.verloren} verloren, ${w.open} open">
      <div class="cv-week-kolom"><div class="cv-week-stapel" style="height:${h(w.binnen)}">
        <div style="flex:${w.open};background:var(--line)"></div><div style="flex:${w.verloren};background:var(--danger)"></div><div style="flex:${w.gewonnen};background:var(--ok)"></div>
      </div></div>
      <div class="cv-week-n">${w.binnen || ''}</div>
      <div class="cv-week-lbl muted small">${lbl}</div>
    </div>`;
  }).join('');
  const b = c.briefing;
  const briefingTekst = b && b.tekst ? esc(b.tekst).split('\n').map((r) => (/^\s*[-•]\s*/.test(r) ? `<li>${r.replace(/^\s*[-•]\s*/, '')}</li>` : r.trim() ? `<p>${r}</p>` : '')).join('').replace(/(<li>.*?<\/li>)+/g, (m) => `<ul>${m}</ul>`) : '';
  const isAdmin = state.me && state.me.role === 'admin';
  el.innerHTML = `
    <div class="cv-kop">
      <div><h3 class="fin-kop" style="margin:0">Conversie — van aanvraag naar opdracht${c.gefilterd ? ' <span class="chip cf-chip">gefilterd</span>' : ''}</h3>
        <div class="muted small">Alles wat als nieuwe opdracht binnenkwam in de laatste ${dagen} dagen, en wat ervan geworden is.</div></div>
      <label class="cv-periode">Periode <select id="cvDagen">${[7, 14, 30, 90, 365].map((n) => `<option value="${n}" ${n === dagen ? 'selected' : ''}>${n === 365 ? 'Laatste jaar' : n === 30 ? 'Laatste maand (30 dagen)' : `Laatste ${n} dagen`}</option>`).join('')}</select></label>
    </div>
    <details class="pl-collapse cv-uitleg"><summary>Hoe wordt dit berekend?</summary>
      <ul>
        <li><strong>Binnengekomen</strong> = elke opdracht die in deze periode als nieuw is binnengekomen (ook als hij inmiddels is afgerond of geannuleerd). De prullenbak telt niet mee.</li>
        <li><strong>Gewonnen</strong> = de opdracht is <strong>afgerond</strong> óf er is een <strong>afspraak ingepland</strong>. Een ingeplande afspraak is een "ja" van de klant en telt dus als conversie.</li>
        <li><strong>Verloren</strong> = geannuleerd.</li>
        <li><strong>Nog open</strong> = nieuw, in behandeling of offerte verzonden: de klant heeft nog niet beslist.</li>
        <li><strong>Conversie (van beslist)</strong> = gewonnen gedeeld door (gewonnen + verloren). Voorbeeld: 8 gewonnen en 2 verloren = 80%. Dit is het eerlijkste getal, want open aanvragen tellen niet mee.</li>
        <li><strong>Conversie van alles</strong> = gewonnen gedeeld door binnengekomen. Voorbeeld: 8 gewonnen van 12 binnengekomen = 67%. Dit getal stijgt vanzelf als open aanvragen later alsnog worden gewonnen.</li>
        <li class="cv-geld"><strong>Omzet</strong> telt alleen op écht afgeronde opdrachten (factuur excl. btw, anders het prijsveld).</li>
      </ul>
    </details>
    <div class="stat-grid cv-stats">
      <div class="stat cv-stat-groot"><div class="num" style="color:${t.conversie === null ? 'inherit' : t.conversie >= 60 ? 'var(--ok)' : t.conversie >= 35 ? 'var(--warn)' : 'var(--danger)'}">${pctF(t.conversie)}</div><div class="lbl">Conversie (van beslist)</div><div class="muted small">${t.gewonnen} gewonnen van ${beslist} beslist</div>${deltaHtml(t.conversie, v.conversie, ' pt')}${c.zonderDrs && c.zonderDrs.binnen && c.zonderDrs.binnen !== t.binnen ? `<div class="cv-zonder-drs small" title="DRS-opdrachten krijg je toegewezen en zijn dus bijna altijd gewonnen. Dit is je conversie op eigen leads (website, e-mail, telefoon, WhatsApp).">Zonder DRS: <strong>${pctF(c.zonderDrs.conversie)}</strong> <span class="muted">(${c.zonderDrs.gewonnen} van ${c.zonderDrs.gewonnen + c.zonderDrs.verloren} beslist)</span></div>` : ''}</div>
      <div class="stat"><div class="num">${t.binnen}</div><div class="lbl">Binnengekomen</div>${deltaHtml(t.binnen, v.binnen)}</div>
      <div class="stat"><div class="num" style="color:var(--ok)">${t.gewonnen}</div><div class="lbl">Gewonnen</div><div class="muted small">${t.afgerond} afgerond · ${t.afspraak} afspraak ingepland · ${pctF(t.conversieTotaal)} van alles</div></div>
      <div class="stat"><div class="num" style="color:var(--danger)">${t.verloren}</div><div class="lbl">Verloren (geannuleerd)</div><div class="muted small">${pctF(t.binnen ? Math.round((t.verloren / t.binnen) * 1000) / 10 : null)} van alles</div></div>
      <div class="stat"><div class="num">${t.open}</div><div class="lbl">Nog open</div><div class="muted small">${c.stil ? `${c.stil} al 14+ dagen stil` : 'geen stilliggers'}</div></div>
    </div>
    ${annuleringenHTML(c.annuleringen)}
    <div class="settings-grid cv-grid">
      <div class="info-card cv-card"><h3>Waar staan ze nu?</h3>
        ${c.perStatus.length ? c.perStatus.map((s) => `<div class="cv-status-rij"><span class="cv-status-lbl">${esc(s.label)}</span>${balk(s.count, t.binnen, kleurStatus(s.key))}<span class="cv-status-n"><strong>${s.count}</strong> <span class="muted small">${pctF(s.pct)}</span></span></div>`).join('') : '<div class="muted small">Geen aanvragen in deze periode.</div>'}
      </div>
      <div class="info-card cv-card"><h3>Doorlooptijd en waarde</h3>
        <div class="cv-feit"><span class="muted small">Aanvraag → afgerond (mediaan)</span><strong>${c.doorlooptijd.afgerondMediaan === null ? '–' : `${String(c.doorlooptijd.afgerondMediaan).replace('.', ',')} d`}</strong></div>
        <div class="cv-feit"><span class="muted small">Aanvraag → afgerond (gemiddeld)</span><strong>${c.doorlooptijd.afgerondGem === null ? '–' : `${String(c.doorlooptijd.afgerondGem).replace('.', ',')} d`}</strong></div>
        <div class="cv-feit"><span class="muted small">Aanvraag → geannuleerd (gemiddeld)</span><strong>${c.doorlooptijd.geannuleerdGem === null ? '–' : `${String(c.doorlooptijd.geannuleerdGem).replace('.', ',')} d`}</strong></div>
        <div class="cv-feit cv-geld"><span class="muted small">Omzet uit afgeronde opdrachten (excl. btw)</span><strong>${eurF(c.waarde.omzetAfgerond)}</strong></div>
        <div class="cv-feit cv-geld"><span class="muted small">Per afgeronde opdracht</span><strong>${c.waarde.perAfgerond === null ? '–' : eurF(c.waarde.perAfgerond)}</strong></div>
        <div class="cv-feit cv-geld"><span class="muted small">Per binnengekomen aanvraag</span><strong>${c.waarde.perAanvraag === null ? '–' : eurF(c.waarde.perAanvraag)}</strong></div>
        ${c.waarde.afgerondZonderFactuur ? `<div class="muted small" style="margin-top:6px">${c.waarde.afgerondZonderFactuur} afgeronde opdracht(en) zonder factuur in het CRM<span class="cv-geld"> — omzet is daardoor onvolledig</span>.</div>` : ''}
      </div>
    </div>
    <div class="settings-grid cv-grid">
      <div class="info-card cv-card"><h3>Per bron</h3>${rijen(c.perBron, 'Bron')}</div>
      <div class="info-card cv-card"><h3>Per monteur</h3>${rijen(c.perMonteur, 'Monteur')}</div>
    </div>
    ${(c.perWebsite || []).length ? `<div class="info-card cv-card"><h3>Per website</h3>${rijen(c.perWebsite, 'Website')}</div>` : ''}
    <div class="info-card cv-card"><h3>Per week binnengekomen (laatste ${c.perWeek.length} weken)</h3>
      <div class="cv-weken">${weekHtml}</div>
      <div class="muted small" style="margin-top:8px">Hoogte = aantal aanvragen die week · groen = gewonnen (afgerond of afspraak) · rood = geannuleerd · grijs = nog open</div>
    </div>
    <div class="info-card cv-card cv-briefing"><div class="cv-briefing-kop"><h3>Wekelijkse AI-briefing</h3>
      ${isAdmin ? '<button class="btn btn-sm" id="cvBriefingBtn">Nieuwe analyse</button>' : ''}</div>
      ${b && b.tekst ? `<div class="muted small">${esc(fmtDateShort(b.at))} · ${b.bron === 'ai' ? 'AI-duiding' : 'op basis van de cijfers (AI niet beschikbaar)'}</div><div class="cv-briefing-tekst">${briefingTekst}</div>`
        : '<div class="muted small">Nog geen briefing. Elke maandagochtend maakt het systeem er automatisch één; met de knop maak je hem nu.</div>'}
      <div class="cv-patronen"><div class="muted small" style="margin-bottom:4px">Herkende patronen (${dagen} dagen):</div><ul>${c.patronen.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    </div>`;
  $('#cvDagen').onchange = async () => {
    try { localStorage.setItem('ksConversieDagen', $('#cvDagen').value); } catch { /* geen opslag */ }
    try { state._conversie = await api(`/api/conversie?dagen=${$('#cvDagen').value}${cijfersFilterQs()}`); renderConversie(); } catch (err) { toast(err.message, true); }
  };
  if ($('#cvBriefingBtn')) $('#cvBriefingBtn').onclick = async () => {
    const btn = $('#cvBriefingBtn'); btn.disabled = true; btn.textContent = 'Analyseren…';
    try {
      await api('/api/conversie/briefing', 'POST', {});
      state._conversie = await api(`/api/conversie?dagen=${conversieDagen()}${cijfersFilterQs()}`);
      renderConversie(); toast('Briefing bijgewerkt');
    } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Nieuwe analyse'; }
  };
}
function openFinanceEntry(kind) {
  const d = state._finance || { monteurs: [], categories: { income: [], expense: [] }, quickExpenses: [] };
  const income = kind === 'income';
  const cats = income ? d.categories.income : d.categories.expense;
  const quick = income ? [] : (d.quickExpenses || []);
  modal(`
    <h2>${icon(income ? 'tag' : 'mail', 16)} ${income ? 'Inkomst' : 'Uitgave'} toevoegen</h2>
    ${quick.length ? `<div class="muted small" style="margin-bottom:4px">Snel invoeren:</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${quick.map((q, i) => `<button type="button" class="chip fq" data-i="${i}" style="cursor:pointer">${esc(q.category)} · ${eurF(q.amount)}</button>`).join('')}</div>` : ''}
    <div class="row"> <label>Bedrag (€) <input id="fe-amount" type="number" min="0" step="0.01" placeholder="0,00"></label> <label>Datum <input id="fe-date" type="date" value="${lokaleDag()}"></label> </div>
    <div class="row"> <label>Categorie <select id="fe-cat">${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label> <label>Monteur (optioneel) <select id="fe-monteur"><option value="">— geen —</option>${(d.monteurs || []).map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label> </div>
    ${income ? `<label>Bron <select id="fe-source"><option value="">— kies —</option><option>DRS</option><option>Schuifpui</option><option>Overig</option></select></label>` : ''}
    <label>Notitie (optioneel) <input id="fe-note" placeholder="bv. Youssef 50% van omzet week 28"></label>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="fe-cancel">Annuleren</button><button class="btn btn-primary" id="fe-save">Boeken</button></div></div>`);
  $$('.fq').forEach((b) => b.onclick = () => { const q = quick[Number(b.dataset.i)]; if (!q) return; $('#fe-amount').value = q.amount; $('#fe-cat').value = q.category; $('#fe-note').value = q.note || ''; });
  $('#fe-cancel').onclick = closeModal;
  $('#fe-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const payload = { kind, amount: Number($('#fe-amount').value), date: $('#fe-date').value, category: $('#fe-cat').value, monteurId: $('#fe-monteur').value || null, note: $('#fe-note').value };
    if (income) payload.source = $('#fe-source')?.value || '';
    if (!(payload.amount > 0)) { toast('Vul een bedrag in', true); return; }
    try {
      const r = await api('/api/finance', 'POST', payload);
      // Lijkt dit dezelfde boeking als eentje die er al staat (bv. de DRS-fee die de
      // automatische ronde al had geboekt)? Dan wél boeken, maar het wel even zeggen.
      if (r && r.duplicateWarning) toast(`Geboekt — LET OP: ${r.duplicateWarning}`, true);
      else toast(income ? 'Inkomst geboekt' : 'Uitgave geboekt');
      closeModal(); loadFinance();
    }
    catch (err) { toast(err.message, true); }
  });
}


// TERUGWERKEND boeken: alle betaalde facturen + afgeronde DRS-klussen uit het
// verleden alsnog in de cijfers zetten. Je ziet eerst wát er geboekt wordt, met
// een waarschuwing als je datzelfde bedrag die maand al handmatig hebt geboekt.
function openBackfillModal() {
  const defSince = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  modal(`
    <h2>${icon('tag', 16)} Historie alsnog boeken</h2>
    <p class="muted small">Het systeem boekt normaal alleen vanaf het moment dat automatisch boeken aanstond. Hiermee haal je het verleden alsnog op: elke <strong>betaalde factuur</strong> als omzet (excl. btw) en elke <strong>afgeronde DRS-klus</strong> als fee. Niets wordt geboekt tot jij op de knop drukt.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin:10px 0">
      <label style="margin:0">Vanaf datum <input id="bf-since" type="date" value="${esc(defSince)}" data-geen-wijziging></label>
      <button class="btn" id="bf-load">Bekijken</button>
      <span class="muted small" id="bf-summary" style="margin-left:auto"></span>
    </div>
    <div id="bf-list" style="max-height:44vh;overflow-y:auto"></div>
    <div class="modal-actions"><label style="margin:0;font-weight:400"><input type="checkbox" id="bf-all" style="width:auto"> Alles selecteren</label><div class="right"><button class="btn" id="bf-cancel">Sluiten</button><button class="btn btn-primary" id="bf-book" disabled>Boek geselecteerde</button></div></div>`);
  $('#bf-cancel').onclick = closeModal;
  let items = [];
  const upd = () => {
    const sel = $$('.bf-c:checked').map((c) => items[Number(c.dataset.i)]);
    const inc = sel.filter((x) => x.kind === 'income').reduce((s, x) => s + x.amount, 0);
    const exp = sel.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
    $('#bf-summary').innerHTML = sel.length
      ? `${sel.length} geselecteerd · omzet <strong style="color:var(--ok)">${eurF(inc)}</strong> · kosten <strong style="color:var(--danger)">${eurF(exp)}</strong>`
      : `${items.length} gevonden`;
    $('#bf-book').disabled = !sel.length;
    $('#bf-book').textContent = sel.length ? `Boek ${sel.length} regel(s)` : 'Boek geselecteerde';
  };
  const load = async () => {
    $('#bf-list').innerHTML = '<div class="muted small">Zoeken…</div>';
    try {
      const r = await api(`/api/finance/autosync/preview?since=${encodeURIComponent($('#bf-since').value)}`);
      items = r.items || [];
      if (!items.length) { $('#bf-list').innerHTML = '<div class="empty">Niets te boeken — alles uit deze periode staat al in de cijfers.</div>'; $('#bf-summary').textContent = ''; $('#bf-book').disabled = true; return; }
      $('#bf-list').innerHTML = `
        ${r.totals.duplicates ? `<div class="sug-banner sug-warn" style="margin-bottom:8px">${icon('user', 13)} <strong>${r.totals.duplicates} regel(s) lijken al handmatig geboekt</strong> (zelfde bedrag in dezelfde maand). Die staan hieronder <strong>uitgevinkt</strong> — check ze zelf voordat je boekt.</div>` : ''}
        ${items.map((x, i) => `
        <label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line-soft,#e5e7eb);border-radius:8px;margin-bottom:5px;font-weight:400">
          <input type="checkbox" class="bf-c" data-i="${i}" style="width:auto;margin-top:3px" ${x.possibleDuplicate ? '' : 'checked'}>
          <span style="flex:1">
            <strong style="color:${x.kind === 'income' ? 'var(--ok)' : 'var(--danger)'}">${x.kind === 'income' ? '+' : '−'}${eurF(x.amount)}</strong>
            <span class="muted small">· ${esc(x.date)} · ${esc(x.category)}${x.monteurName ? ' · ' + esc(x.monteurName) : ''}</span>
            <div class="muted small">${esc((x.note || '').slice(0, 90))}</div>
            ${x.possibleDuplicate ? `<div class="small" style="color:#b45309">⚠ Mogelijk al geboekt: ${esc(x.possibleDuplicate.date)} — ${esc((x.possibleDuplicate.note || x.possibleDuplicate.category || '').slice(0, 60))}</div>` : ''}
          </span>
        </label>`).join('')}`;
      $$('.bf-c').forEach((c) => c.onchange = upd);
      upd();
    } catch (err) { $('#bf-list').innerHTML = `<div class="empty">${esc(err.message)}</div>`; }
  };
  $('#bf-load').onclick = load;
  $('#bf-all').onchange = () => { $$('.bf-c').forEach((c) => { c.checked = $('#bf-all').checked; }); upd(); };
  $('#bf-book').onclick = async () => {
    const refs = $$('.bf-c:checked').map((c) => items[Number(c.dataset.i)].sourceRef);
    if (!refs.length) return;
    if (!confirm(`${refs.length} regel(s) definitief in de cijfers boeken?`)) return;
    const btn = $('#bf-book'); btn.disabled = true; btn.textContent = 'Boeken…';
    try {
      const r = await api('/api/finance/autosync/apply', 'POST', { refs });
      toast(`Geboekt: ${r.income} omzet-regel(s), ${r.fees} fee-regel(s)`);
      closeModal(); loadFinance();
    } catch (err) { toast(err.message, true); btn.disabled = false; upd(); }
  };
  load();
}

// Omzet importeren uit monteursrapporten (WhatsApp): kies de bedragen en boek ze.
function openImportIncome() {
  const month = $('#finMonth').value || new Date().toISOString().slice(0, 7);
  api(`/api/finance/suggest-income?month=${month}`).then(({ suggestions }) => {
    modal(`
      <h2>${icon('whatsapp', 16)} Omzet uit monteursrapporten — ${esc(month)}</h2>
      <p class="muted small">Bedragen uit de monteursrapporten van deze maand. Vink aan wat je wilt boeken en kies per regel of het <strong>omzet</strong> of <strong>kosten</strong> zijn — de eerste gok komt uit het woord achter het bedrag ("pin" = omzet, "lips kosten" = kosten), maar jij beslist.</p>
      ${suggestions.length ? `<div style="max-height:340px;overflow:auto;margin:8px 0">${suggestions.map((s, i) => `
        <label style="display:flex;gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:5px;font-weight:400">
          <input type="checkbox" class="imp-c" data-i="${i}" style="width:auto" checked>
          <span style="flex:1"><strong>${eurF(s.amount)}</strong> <span class="muted small">· ${esc(s.monteurName || '')} · ${esc(s.date)}</span><div class="muted small">${esc((s.context || '').slice(0, 90))}</div></span>
          <select class="imp-kind" data-i="${i}" style="width:auto;max-width:120px;font-size:13px">
            <option value="income" ${s.guess === 'income' ? 'selected' : ''}>Omzet</option>
            <option value="expense" ${s.guess === 'cost' ? 'selected' : ''}>Kosten</option>
          </select>
        </label>`).join('')}</div>
        <div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label style="margin:0;font-weight:400"><input type="checkbox" id="imp-all" style="width:auto"> Alles selecteren</label></div>
        <div class="modal-actions"><span class="muted small" id="imp-count"></span><div class="right"><button class="btn" id="imp-cancel">Annuleren</button><button class="btn" id="imp-dismiss" title="Deze bedragen zijn geen omzet — niet meer voorstellen">Weiger geselecteerde</button><button class="btn btn-primary" id="imp-save">Boek geselecteerde</button></div></div>`
        : '<div class="empty" style="margin:16px 0">Geen (nieuwe) bedragen gevonden in de monteursrapporten van deze maand.</div><div class="modal-actions"><span></span><div class="right"><button class="btn" id="imp-cancel">Sluiten</button></div></div>'}`);
    const upd = () => {
      const gekozen = $$('.imp-c:checked').map((c) => ({ s: suggestions[Number(c.dataset.i)], kind: ($(`.imp-kind[data-i="${c.dataset.i}"]`) || {}).value || 'income' }));
      const omzet = gekozen.filter((x) => x.kind === 'income').reduce((t, x) => t + (x.s.amount || 0), 0);
      const kosten = gekozen.filter((x) => x.kind === 'expense').reduce((t, x) => t + (x.s.amount || 0), 0);
      const sel = gekozen;
      if ($('#imp-count')) $('#imp-count').innerHTML = sel.length
        ? `${sel.length} geselecteerd · omzet <strong>${eurF(omzet)}</strong>${kosten ? ` · kosten <strong>${eurF(kosten)}</strong>` : ''}`
        : `${suggestions.length} gevonden`;
      if ($('#imp-save')) { $('#imp-save').disabled = !sel.length; $('#imp-dismiss').disabled = !sel.length; }
    };
    $$('.imp-c').forEach((c) => c.onchange = upd);
    $$('.imp-kind').forEach((c) => c.onchange = upd);
    upd();
    if ($('#imp-all')) $('#imp-all').onchange = () => { $$('.imp-c').forEach((c) => { c.checked = $('#imp-all').checked; }); upd(); };
    $('#imp-cancel').onclick = closeModal;
    if ($('#imp-dismiss')) $('#imp-dismiss').onclick = async () => {
      const refs = $$('.imp-c:checked').map((c) => suggestions[Number(c.dataset.i)].ref);
      if (!refs.length) { toast('Vink eerst bedragen aan', true); return; }
      if (!confirm(`${refs.length} bedrag(en) weigeren? Ze worden nooit meer voorgesteld.`)) return;
      try { const r = await api('/api/finance/dismiss-income', 'POST', { refs }); toast(`${r.dismissed} bedrag(en) geweigerd`); closeModal(); }
      catch (err) { toast(err.message, true); }
    };
    if ($('#imp-save')) $('#imp-save').onclick = async () => {
      // De keuze omzet/kosten gaat MEE naar de server; die respecteert 'kind' boven de
      // automatische gok, zodat een verkeerde gok altijd te overrulen is.
      const items = $$('.imp-c:checked').map((c) => ({ ...suggestions[Number(c.dataset.i)], kind: ($(`.imp-kind[data-i="${c.dataset.i}"]`) || {}).value || 'income' }));
      if (!items.length) { toast('Vink minstens één bedrag aan', true); return; }
      const nOmzet = items.filter((x) => x.kind === 'income').length;
      const nKosten = items.length - nOmzet;
      try {
        const r = await api('/api/finance/import-income', 'POST', { items });
        const delen = [nOmzet ? `${nOmzet} omzet` : '', nKosten ? `${nKosten} kosten` : ''].filter(Boolean).join(' + ');
        toast(`${r.booked} boeking(en) toegevoegd (${delen})${r.skipped ? ` · ${r.skipped} overgeslagen (stond er al in)` : ''}`);
        closeModal(); loadFinance();
      }
      catch (err) { toast(err.message, true); }
    };
  }).catch((err) => toast(err.message, true));
}

// Vaste (terugkerende) kosten + gemiddelde kosten per klus + wekelijks CEO-rapport.
function openFinanceSettings() {
  const d = state._finance; if (!d) return;
  const s = d.settings;
  const recRow = (r) => `
    <div class="rec-row" data-id="${esc(r.id)}" style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
      <input class="rec-label" value="${esc(r.label)}" placeholder="Naam" style="flex:2">
      <input class="rec-amount" type="number" min="0" step="0.01" value="${esc(String(r.amount))}" style="width:100px" title="Bedrag">
      <select class="rec-period" style="width:110px"><option value="month" ${r.period === 'month' ? 'selected' : ''}>per maand</option><option value="week" ${r.period === 'week' ? 'selected' : ''}>per week</option></select>
      <label style="display:flex;align-items:center;gap:5px;margin:0;font-weight:400"><input type="checkbox" class="rec-active" data-bewaak style="width:auto" ${r.active ? 'checked' : ''}>aan</label>
      <button type="button" class="btn btn-sm rec-del">${icon('x', 12)}</button>
    </div>`;
  modal(`
    <h2>${icon('tag', 16)} Vaste kosten &amp; CEO-rapport</h2>
    <h3 style="margin:0 0 6px">Automatisch boeken</h3>
    <p class="muted small" style="margin-bottom:8px">Het systeem boekt zelf: elke <strong>betaalde factuur</strong> als omzet (excl. btw, juiste bron + monteur) en per <strong>afgeronde DRS-opdracht</strong> automatisch de vaste fee. Nooit dubbel; handmatig corrigeren blijft mogelijk.</p>
    <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="fs-autosync" data-bewaak style="width:auto" ${s.autoSync !== false ? 'checked' : ''}> Automatisch boeken aanzetten</label>
    <label>Fee per afgeronde DRS-opdracht (€) <input id="fs-drsfee" type="number" min="0" step="0.5" value="${esc(String(s.drsFeePerJob ?? 42.5))}" style="max-width:130px"></label>
    <hr style="border:none;border-top:1px solid var(--line-soft);margin:14px 0">
    <label>Gemiddelde kosten per schuifpui-klus (€) <input id="fs-avg" type="number" min="0" step="1" value="${esc(String(s.avgJobCost))}"><span class="muted small">Voor winstschatting en AI-context.</span></label>
    <h3 style="margin:14px 0 6px">Terugkerende kosten (worden automatisch geboekt)</h3>
    <p class="muted small" style="margin-bottom:8px">Bijvoorbeeld Google Ads €2000/maand en marketingfee DRS €65/week. Ze worden aan het begin van elke periode automatisch in de cijfers gezet.</p>
    <div id="rec-rows">${(s.recurring || []).map(recRow).join('')}</div>
    <button type="button" class="btn btn-sm" id="rec-add">+ Vaste kostenpost</button>
    <h3 style="margin:16px 0 6px">Wekelijks CEO-rapport per e-mail</h3>
    <p class="muted small" style="margin-bottom:8px">Elke maandagochtend automatisch: omzet, kosten, winst, nieuwe aanvragen, openstaande facturen en aandachtspunten.</p>
    <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="wr-enabled" data-bewaak style="width:auto" ${s.weeklyReport.enabled ? 'checked' : ''}> Wekelijks rapport aanzetten</label>
    <div class="row"><label>Naar e-mailadres <input id="wr-email" value="${esc(s.weeklyReport.email)}" placeholder="jij@keyservice247.nl"></label><label>Uur (maandag) <input id="wr-hour" type="number" min="0" max="23" value="${esc(String(s.weeklyReport.hour))}" style="max-width:90px"></label></div>
    <button type="button" class="btn btn-sm" id="wr-test">Stuur nu een test-rapport</button>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="fs-cancel">Annuleren</button><button class="btn btn-primary" id="fs-save">Opslaan</button></div></div>`);
  const bindRec = () => $$('#rec-rows .rec-del').forEach((b) => b.onclick = () => { b.closest('.rec-row').remove(); modalMarkeerVuil(); });
  bindRec();
  $('#rec-add').onclick = () => { $('#rec-rows').insertAdjacentHTML('beforeend', recRow({ id: 'rec_' + Date.now(), label: '', amount: 0, period: 'month', active: true })); bindRec(); };
  const collect = () => ({
    autoSync: $('#fs-autosync').checked,
    drsFeePerJob: Number($('#fs-drsfee').value) || 0,
    avgJobCost: Number($('#fs-avg').value) || 0,
    recurring: $$('#rec-rows .rec-row').map((r) => ({ id: r.dataset.id, label: $('.rec-label', r).value, amount: Number($('.rec-amount', r).value) || 0, period: $('.rec-period', r).value, active: $('.rec-active', r).checked, category: $('.rec-label', r).value })).filter((r) => r.label),
    weeklyReport: { enabled: $('#wr-enabled').checked, email: $('#wr-email').value, hour: Number($('#wr-hour').value) || 8 },
  });
  $('#wr-test').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const to = $('#wr-email').value.trim();
    if (!to) { toast('Vul eerst een e-mailadres in', true); return; }
    try { await api('/api/finance/settings', 'POST', collect()); await api('/api/finance/weekly-report/test', 'POST', { to }); toast('Test-rapport verstuurd — check je mail'); }
    catch (err) { toast(err.message, true); }
  });
  $('#fs-cancel').onclick = closeModal;
  $('#fs-save').onclick = async () => {
    try { await api('/api/finance/settings', 'POST', collect()); toast('Opgeslagen'); closeModal(); loadFinance(); }
    catch (err) { toast(err.message, true); }
  };
}


// ---------- Abonnementen & verbruik ----------
async function loadSubs() {
  const d = await api('/api/subscriptions');
  const u = d.usage;
  $('#subsPanel').innerHTML = `
    <div class="stat-grid"> <div class="stat"><div class="num">${u.calls}</div><div class="lbl">AI-aanroepen deze maand (${esc(u.month)})</div></div> <div class="stat"><div class="num">$${u.estimatedCostUsd.toFixed(2)}</div><div class="lbl">Geschatte AI-kosten (indicatie)</div></div> <div class="stat"><div class="num">${(u.inputTokens + u.outputTokens).toLocaleString('nl-NL')}</div><div class="lbl">Tokens verbruikt</div></div> </div>
    ${(u.perModel && u.perModel.length) ? `<div class="muted small" style="margin:-6px 0 8px"><strong>Per model deze maand:</strong> ${u.perModel.map((p) => `${esc(p.label || p.tier)}: ${p.calls}× · ${(p.inputTokens + p.outputTokens).toLocaleString('nl-NL')} tokens · ~$${p.estCostUsd.toFixed(2)}`).join(' &nbsp;·&nbsp; ')}</div>` : ''}
    <p class="muted small" style="margin:0 0 16px">De AI-kosten zijn een <strong>schatting</strong> van het verbruik via dit dashboard (Haiku 5.5 voor sorteren per bericht, Sonnet 5.5 voor de statusscan/assistent, Opus 5.5 voor het dagoverzicht). Het officiële verbruik/tegoed zie je altijd in de <strong>Claude Console</strong> → Usage.</p> <div class="card-grid"> ${d.services.map((s) => `
        <div class="info-card"> <h3>${esc(s.name)}</h3> <div class="muted small">${esc(s.what)}</div> <div style="margin:8px 0"><span class="chip">${esc(s.cost)}</span></div> <div class="small">${esc(s.note)}</div> ${s.manageUrl ? `<div style="margin-top:10px"><a class="btn btn-sm" href="${esc(s.manageUrl)}" target="_blank" rel="noopener">Beheer / verbruik </a></div>` : ''}
        </div>`).join('')}
    </div>`;
}

// ---------- Instellingen (kolommen + bronnen) ----------
function renderAnalysis(a) {
  const el = $('#analyzeResult');
  if (!el || !a || !a.text) return;
  // Simpele opmaak: kopjes vetter, regels behouden.
  const html = esc(a.text).replace(/\n/g, '<br>').replace(/(\d+\.\s[^<]+)/g, '<strong>$1</strong>');
  el.innerHTML = `<div class="analysis-box">${html}</div><div class="muted small" style="margin-top:8px">Gebaseerd op ${a.total || a.analyzed || '?'} berichten · ${fmtDateShort(a.at)}</div>`;
}

async function loadSettings() {
  const s = await api('/api/settings');
  // Wat de gebruiker in andere blokken heeft getypt en nog niet heeft opgeslagen, overleeft
  // het opnieuw opbouwen (na "Kolommen opslaan" was dat allemaal weg). Alleen velden met een id.
  const paneel = $('#settingsPanel');
  const openstaand = instellingenGewijzigd().map((el) => ({ plek: instPlek(el), waarde: instWaarde(el), vink: el.type === 'checkbox' || el.type === 'radio' })).filter((x) => x.plek);
  await loadSettingsHtml(s);
  for (const x of openstaand) {
    const el = paneel && instOpPlek(paneel, x.plek);
    if (!el || !instTelt(el)) continue;
    const nu = instWaarde(el);
    if (nu === x.waarde) continue;                 // was dit blok: nu gewoon opgeslagen
    _instBegin.set(el, nu);                        // beginwaarde = wat de server nu zegt
    if (x.vink) el.checked = x.waarde === 'true'; else el.value = x.waarde;
  }
  // Admin-onderdelen die pas nu gerenderd zijn (bv. Google-kaart) alsnog wegfilteren
  // voor een assistente met instellingen-recht (audit 16 sep).
  if (state.me.role !== 'admin') $$('#settingsPanel .admin-only').forEach((el) => { const need = el.dataset.need; if (!need || !hasPerm(need)) el.remove(); });
}
async function loadSettingsHtml(s) {
  $('#settingsPanel').innerHTML = `
    <div class="sg-nav">
      <button class="chip sg-chip on" data-g="alles">Alles</button>
      <button class="chip sg-chip" data-g="bericht">${icon('mail', 12)} Automatische berichten</button>
      <button class="chip sg-chip" data-g="facturen">${icon('tag', 12)} Facturen</button>
      <button class="chip sg-chip" data-g="werk">${icon('wrench', 12)} Werkwijze &amp; bord</button>
      <button class="chip sg-chip" data-g="koppel">${icon('calendar', 12)} Koppelingen</button>
      <button class="chip sg-chip" data-g="ai">${icon('sparkles', 12)} AI</button>
      <button class="chip sg-chip" data-g="systeem">${icon('shield', 12)} Systeem &amp; back-ups</button>
    </div>
    <div data-sg="systeem" class="info-card" style="margin-bottom:18px"> <h3>Hoe alles werkt &amp; is verbonden</h3>
      <p class="muted small">Alle routes waarlangs iets binnenkomt of de deur uitgaat, en waar het in het CRM belandt. Bijgewerkt 18 augustus 2026.</p>
      <div class="flow-box">
        <div class="flow-line"><strong>Websiteformulier:</strong> keyservice247.nl / schuifpuiservice.com / stadssites → <strong>rechtstreeks</strong> naar het CRM (geen mail nodig) → AI deelt in → boven de drempel automatisch een opdracht + ontvangstbevestiging, anders <strong>Inbox / AI</strong>. Vangnet: komt dezelfde lead alleen via de FormSubmit-mail binnen, dan krijg je een melding.</div>
        <div class="flow-line"><strong>E-mail:</strong> klant mailt <code>info@keyservice247.nl</code> → <strong>IMAP</strong> leest mailbox <code>${esc(s.imapAddress || 'niet ingesteld')}</code> (+ extra postbussen) → AI deelt in → Inbox / AI → goedkeuren → opdracht. Een <em>antwoord</em> van een klant (Re:) hangt automatisch aan de lopende opdracht; leveranciers-/webshopmail gaat stil naar "Geen aanvraag".</div>
        <div class="flow-line"><strong>WhatsApp — klanten (officieel, Meta):</strong> klant appt <strong>0317 234 000</strong> → Meta-webhook → CRM. Bekende klant met open opdracht → in de kaart-historie; anders Inbox of Berichten. Alles wat het CRM naar een <em>klant</em> stuurt (bevestigingen, herinneringen, Onderweg, facturen/offertes, reviews, chat) gaat via deze officiële route; buiten het 24-uursvenster automatisch als goedgekeurd sjabloon.</div>
        <div class="flow-line"><strong>WhatsApp — groepen (wegwerpnummer + bridge op de VPS):</strong> DRS-groep en monteursgroepen → bridge → CRM → AI deelt in → boven de drempel automatisch een opdracht, anders Inbox. De bridge <em>leest</em> vooral; hij verstuurt alleen groepsberichten (opdrachten naar monteurs, CRM-meldingen) en werkt zichzelf elke 6 uur bij.</div>
        <div class="flow-line"><strong>Naar monteur:</strong> goedkeuren (of automatisch) → dispatch-regels (welke monteur, welke dagen, trefwoorden) → wachtrij → bridge → WhatsApp-groep van de monteur + opdracht op zíjn bord in het CRM. Snelheidsrem: max 2 berichten per 20 seconden, dubbelen eruit, verlopen items vervallen.</div>
        <div class="flow-line"><strong>Berichten-scherm:</strong> alle klantgesprekken op één plek (WhatsApp + e-mail). Antwoorden via het kanaal waarmee de klant kwam (kanaal-knop); e-mail = echte reply vanaf <code>${esc(s.sendAddress || 'niet ingesteld')}</code> met threading; alles komt óók op de opdracht. Monteur leest alleen mee bij eigen klanten.</div>
        <div class="flow-line"><strong>Automatisch:</strong> afspraakbevestiging + herinnering (mail én WhatsApp), Onderweg-knop, review-verzoek na afronden, betaal- en offerteherinneringen, ochtendbriefing, nachtelijke statusscan op dagrapporten, Google Agenda-sync, wekelijkse AI-controle, schijf- en mailbox-bewaking, watchdog op e-mail/AI/WhatsApp.</div>
      </div>
      <p class="muted small" style="margin-top:10px">Verzendadres (SMTP): <strong>${esc(s.sendAddress || 'niet ingesteld in Render')}</strong> · Inkomende mailbox (IMAP): <strong>${esc(s.imapAddress || 'niet ingesteld')}</strong></p>
    </div>
    <div data-sg="systeem" class="info-card" style="margin-bottom:18px"> <h3>Back-ups &amp; veiligheid</h3>
      <p class="muted small">Alle gegevens staan op de blijvende schijf van de server en worden <strong>automatisch elke 6 uur</strong> geback-upt (laatste 60 bewaard). Maak af en toe ook een kopie op je eigen computer — dan ben je veilig, zelfs als de server uitvalt.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <a class="btn btn-primary" href="/api/backup/download">Download back-up (kopie op je pc)</a>
        <button class="btn" id="backupNow">Nu een back-up maken</button>
      </div>
      <div id="backupList" class="muted small" style="margin-top:12px">Back-ups laden…</div>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Schijfruimte</h3>
      <div id="diskUsage" class="muted small">Laden…</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn" id="pruneBackups">Back-ups opruimen (houd de 5 nieuwste)</button>
      </div>
      <p class="muted small" style="margin-top:8px">Loopt de schijf vol? De foto-opschoning staat bij "Opslag &amp; opschonen" (Systeem-pil). Blijft het krap, vergroot dan de schijf in het <strong>Render-dashboard → jouw service → Disks</strong> (± $0,25 per GB per maand) — dat is veiliger dan agressief opruimen. Onder de 150 MB vrij krijg je automatisch een alarm.</p>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Off-site back-up per e-mail</h3>
      <p class="muted small">Stuurt automatisch een volledige kopie van alle gegevens als bijlage naar je e-mail, zodat er altijd een back-up <strong>buiten</strong> de server staat. Standaard <strong>2x per maand</strong> (op de 1e en de 15e). Los daarvan maakt het CRM zelf elke 6 uur een back-up op de server — die blijven daar staan en komen niet in je mail.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="bm-enabled" style="width:auto" ${s.backupMail?.enabled ? 'checked' : ''}> Back-up-mail aanzetten</label>
      <div class="row">
        <label>Hoe vaak <select id="bm-freq">${[['halfmaand', '2x per maand (1e en 15e)'], ['week', 'Elke week (maandag)'], ['dag', 'Elke dag']].map(([k, l]) => `<option value="${k}" ${(s.backupMail?.frequentie || 'halfmaand') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Tijdstip (uur) <input id="bm-hour" type="number" min="0" max="23" value="${esc(String(s.backupMail?.hour ?? 6))}" style="max-width:120px"></label>
      </div>
      <label>E-mailadres <input id="bm-email" type="email" value="${esc(s.backupMail?.email || '')}" placeholder="bv. ${esc(state.me?.email || 'jij@voorbeeld.nl')}"></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-primary" id="saveBackupMail">Opslaan</button>
        <button class="btn" id="testBackupMail">Stuur nu een testmail</button>
      </div>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px" id="koppelOverzichtKaart"><h3>Alle koppelingen in één oogopslag</h3><div id="koppelOverzicht" class="muted small">Laden…</div></div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px" id="formulierenKaart"><h3>Website-formulieren</h3><div class="muted small">Laden…</div></div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px;border-left:4px solid var(--danger)"> <h3>${icon('whatsapp', 15)} Wegwerpnummer pauzeren (noodrem)</h3>
      <p class="muted small">Is het <strong>wegwerpnummer</strong> (tijdelijk) geblokkeerd? Zet dit vinkje AAN: de bridge krijgt dan een lege wachtrij, zodat er via dat nummer niets meer uitgaat (groeps- en monteursberichten). Wat klaarstond blijft bewaard en gaat vanzelf alsnog uit zodra je de pauze uitzet. <strong>De officiële WhatsApp-route (klantberichten, facturen, bevestigingen) loopt gewoon door</strong> — die staat los van dit nummer. Ontvangen blijft ook gewoon werken.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="wa-pause" style="width:auto" ${s.whatsappPaused ? 'checked' : ''}> Uitgaande berichten via het wegwerpnummer pauzeren</label>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px"> <h3>${icon('whatsapp', 15)} Officiële WhatsApp (Meta) voor klantberichten</h3>
      <p class="muted small"><strong>Vaste regel:</strong> een klant krijgt WhatsApp-berichten van het CRM <strong>alleen via dit officiële nummer</strong> (facturen, offertes, bevestigingen, herinneringen, antwoorden). Het wegwerpnummer leest alleen de groepen en stuurt opdrachten door naar de monteur — daar gaat nooit een klantbericht meer vanaf. Lukt een bericht niet via Meta, dan probeert het CRM het nog twee keer en zet het daarna op <strong>mislukt</strong> met de reden erbij (te zien in Berichten).</p>
      ${s.whatsappCloudReady
        ? `<label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="wa-cloud-send" style="width:auto" ${s.whatsappCloudSend ? 'checked' : ''}> WhatsApp naar klanten versturen (officieel nummer)</label>
        <p class="muted small" style="margin:4px 0 0">Laat dit aan staan. Uit = er gaat <strong>geen enkel</strong> WhatsApp-bericht naar klanten (e-mail werkt wel). Alleen bedoeld als noodknop.</p>
        <label style="margin-top:10px">Sjabloon voor klanten buiten het 24-uursvenster
          <input id="wa-cloud-template" value="${esc(s.whatsappCloudTemplate ?? 'keyservice_bericht')}" placeholder="keyservice_bericht" style="max-width:280px">
        </label>
        <p class="muted small" style="margin:4px 0 0">Heeft een klant langer dan 24 uur niets gestuurd, dan eist Meta een vooraf goedgekeurd sjabloon. Het CRM verpakt je bericht dan automatisch in dit sjabloon. Maak het aan in WhatsApp-beheer → Berichtsjablonen (naam exact gelijk); leeg laten = uit.</p>
        <p class="muted small" id="wa-vaste-regel" style="margin:10px 0 0">${icon('check', 13)} Wegwerpnummer: alleen groepen lezen en opdrachten doorsturen. Dit is geen instelling meer maar staat vast.</p>`
        : `<p class="muted small" style="margin:0"><strong>Nog niet ingesteld.</strong> Vul op de server eerst <code>WHATSAPP_CLOUD_TOKEN</code>, <code>WHATSAPP_PHONE_ID</code> en <code>WHATSAPP_APP_SECRET</code> in; daarna verschijnt hier de aan/uit-knop.</p>`}
      <div style="margin-top:12px"><button class="btn btn-sm" id="wa-cloud-test">Koppeling testen</button></div>
      <div id="wa-cloud-testout" style="margin-top:8px"></div>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px" id="wa-pair-card"></div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px"> <h3>${icon('whatsapp', 15)} WhatsApp-verbinding testen</h3>
      <p class="muted small">Stuur een testbericht naar je <strong>eigen 06-nummer</strong>. Het gaat via het officiële nummer, net als elk bericht aan een klant. Heb je de laatste 24 uur zelf <strong>niet</strong> naar het bedrijfsnummer geappt, dan gaat het als <strong>sjabloon</strong> — zo test je meteen of het sjabloon bij Meta is goedgekeurd. Hieronder zie je wat er gebeurde: <em>verzonden als sjabloon</em> en daarna <em>afgeleverd</em> = goed; <strong>MISLUKT</strong> met de reden = niet goed.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">
        <label style="margin:0;flex:1;min-width:180px">Telefoonnummer <input id="wt-phone" placeholder="bv. 0612345678"></label>
        <button class="btn btn-primary" id="wt-send" style="align-self:flex-end">Stuur testbericht</button>
        <button class="btn" id="wt-refresh" style="align-self:flex-end" title="Status verversen">${icon('refresh', 14)}</button>
      </div>
      <div id="wt-status" style="margin-top:12px"></div>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px"> <h3>${icon('users', 15)} WhatsApp-groepen koppelen (bij WhatsApp-storing)</h3>
      <p class="muted small">WhatsApp verandert soms z'n binnenkant, waardoor de bridge de <strong>groepsnaam</strong> niet meer kan ophalen en een opdracht binnenkomt als "groep 1203…". Koppel hieronder het nummer aan de echte naam — dan herkent het CRM de opdracht-groep weer en werkt automatisch doorsturen. Zet de naam die je hier geeft ook in het opdracht-groepen-veld (bv. "Raf breda").</p>
      <div id="ga-seen" class="small" style="margin:8px 0"></div>
      <div id="ga-rows"></div>
      <button type="button" class="btn btn-sm" id="ga-add" style="margin-top:6px">+ Koppeling toevoegen</button>
      <div style="margin-top:12px"><button class="btn btn-primary" id="ga-save">Koppelingen opslaan</button></div>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px"> <h3>${icon('bell', 15)} Meldingen op je telefoon</h3>
      <p class="muted small">Krijg een pushmelding op dit toestel zodra er een nieuwe aanvraag of een reactie van een klant binnenkomt — ook als de CRM dicht is. Zet het per toestel aan (telefoon én pc kan allebei). <strong>Assistentes en monteurs</strong> zetten het zelf aan via de knop <strong>Account</strong> (of de balk bovenaan hun scherm); een monteur krijgt alleen meldingen over zijn eigen opdrachten (toegewezen, reactie van zijn klant, afspraak).</p>
      <div id="pushPanel" class="muted small" style="margin-top:10px">Laden…</div>
    </div>
    <div data-sg="koppel" class="info-card admin-only" style="margin-bottom:18px"> <h3>${icon('calendar', 15)} Google Agenda — directe 2-weg koppeling</h3>
      <p class="muted small">Verbind één Google-account. Afspraken die je in het dashboard inplant, verschijnen <strong>direct</strong> in Google Agenda (en passen mee bij wijzigen/annuleren). Wijs per monteur een agenda toe bij <strong>Monteurs</strong>, dan komt elke afspraak in de agenda van de juiste monteur.</p>
      <div id="googlePanel" class="muted small" style="margin-top:10px">Status laden…</div>
    </div>
    <div data-sg="koppel" class="info-card" style="margin-bottom:18px"> <h3>Agenda via abonnementslink (alleen-lezen, alternatief)</h3>
      <p class="muted small">Liever geen koppeling? Abonneer Google Agenda op onderstaande link, dan verschijnen alle CRM-afspraken automatisch (Google ververst periodiek, dus iets vertraagd). In Google Agenda: <strong>Andere agenda's → Via URL → plak de link</strong>.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
        <input id="calUrl" type="text" readonly value="${esc(location.origin + '/api/calendar.ics?token=' + (s.calendarToken || ''))}" style="flex:1;min-width:220px;font-size:12px">
        <button class="btn" id="copyCalUrl">Kopieer link</button>
      </div>
      <p class="muted small" style="margin-top:8px">Houd deze link privé (geeft toegang tot je afspraken). Losse afspraak nú toevoegen kan ook met de knop <strong>"Google Agenda"</strong> op een opdracht/agenda-item.</p>
    </div>
    <div data-sg="werk" class="info-card" style="margin-bottom:18px"> <h3>WhatsApp: uit welke groep(en) opdrachten?</h3> <p class="muted small">Alleen berichten uit deze groep(en) worden opdrachten (bv. de DRS / "Raf Breda"-groep). Berichten uit andere groepen gaan naar <strong>Overige</strong> en worden nooit een opdracht. Meerdere namen? Scheid met komma's. Leeg = alle groepen.</p> <input id="waOrderGroups" type="text" value="${esc(s.whatsappOrderGroups || '')}" placeholder="bv. Raf Breda, DRS"> <div style="margin-top:12px"><button class="btn btn-primary" id="saveWaGroups">Opslaan</button></div> </div>
    <div data-sg="werk" class="info-card" style="margin-bottom:18px"> <h3>E-mailfilter: bestellingen &amp; leveranciers</h3>
      <p class="muted small">Mails waarvan de <strong>afzender of het onderwerp</strong> een van deze woorden bevat (bv. orderbevestigingen, facturen van webshops, verzendberichten, no-reply-post) gaan <strong>stil naar Overige</strong> — nooit een lead, nooit een melding. Website-aanvragen worden hier nooit door tegengehouden. Eigen woorden toevoegen: één per regel of met komma's.</p>
      <textarea id="emailFilters" rows="3" placeholder="bv. bol.com, mijn leverancier bv">${esc(s.emailFilters || '')}</textarea>
      <p class="muted small" style="margin-top:6px">Standaard al actief: ${esc(s.emailFiltersDefault || '')}</p>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveEmailFilters">Filter opslaan</button></div> </div>
    <div data-sg="inbox" class="info-card" style="margin-bottom:18px" id="tussenpersonenKaart"> <h3>Opdrachtgevers en tussenpersonen</h3>
      <p class="muted small">Stuurt een <strong>vastgoedbeheerder, VvE of opdrachtgever</strong> klussen voor anderen door? Zet zijn e-mailadres hier. Dat adres wordt dan <strong>nooit als klantgegeven</strong> gebruikt: elke huurder of bewoner blijft een eigen klant, met zijn eigen naam op de factuur. De opdracht zelf onthoudt het adres wel, dus een factuur of bevestiging kan er gewoon naartoe.</p>
      <textarea id="tussenpersonen" rows="3" placeholder="één per regel, bv. beheer@vastgoedkantoor.nl of vastgoedkantoor.nl">${esc((s.tussenpersonen || []).join('\n'))}</textarea>
      <p class="muted small" style="margin-top:6px">Een e-mailadres of een eigen domein. Een domein als gmail.com kan niet: dan wordt geen enkele klant meer op zijn e-mail herkend.</p>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveTussenpersonen">Lijst opslaan</button></div> </div>
    <div data-sg="systeem" class="info-card" style="margin-bottom:18px"> <h3>Foto's en filmpjes automatisch opruimen</h3>
      <p class="muted small">Draait vanzelf om de paar dagen en ruimt twee dingen op: <strong>(1)</strong> alle foto's en filmpjes van <strong>afgeronde of geannuleerde</strong> opdrachten, een paar dagen na het afronden; <strong>(2)</strong> alle foto's en filmpjes <strong>ouder dan</strong> de ingestelde termijn, ook op lopende opdrachten en losse berichten. Opdrachten, klantgegevens, facturen, PDF's en <strong>werkbon-handtekeningen blijven altijd bewaard</strong>.</p>
      <div class="row" style="align-items:center;flex-wrap:wrap;gap:12px"><label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ac-enabled" style="width:auto" ${s.attachmentCleanup?.enabled !== false ? 'checked' : ''}>Aan</label>
      <label>Om de … dagen <input id="ac-interval" type="number" min="1" max="30" value="${esc(String(s.attachmentCleanup?.intervalDays ?? 3))}" style="max-width:110px"></label>
      <label>Afgerond/geannuleerd: na … dagen <input id="ac-done" type="number" min="0" max="3650" value="${esc(String(s.attachmentCleanup?.doneDays ?? 3))}" style="max-width:110px"></label>
      <label>Alles ouder dan … dagen <input id="ac-days" type="number" min="7" max="3650" value="${esc(String(s.attachmentCleanup?.days ?? 30))}" style="max-width:110px"></label></div>
      <div class="muted small" style="margin-top:8px" id="ac-laatste">${s.attachmentCleanupLaatste ? `Laatste ronde: ${esc(fmtDateShort(s.attachmentCleanupLaatste.at))} — ${s.attachmentCleanupLaatste.removed} foto('s)/filmpje(s) weg (${s.attachmentCleanupLaatste.afgerond} afgehandeld, ${s.attachmentCleanupLaatste.verouderd} verouderd), ${s.attachmentCleanupLaatste.echtWeg} bestand(en) van schijf.` : 'Nog niet gedraaid.'}</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="saveAttCleanup">Opslaan</button><button class="btn" id="runAttCleanup">Nu opruimen</button></div>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Foto's &amp; video's nu opruimen</h3>
      <p class="muted small">Wil je niet wachten op de automatische opschoning? Blader hier door alle foto's/video's van al je opdrachten, vink aan wat weg mag en verwijder in één keer — handig als de schijf snel vrij moet.</p>
      <button class="btn" id="openAttMgr">${icon('paperclip', 14)} Foto's &amp; video's beheren</button>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>E-mail handtekening</h3>
      <p class="muted small">Elke mail vanuit het dashboard krijgt automatisch een <strong>mooie HTML-handtekening</strong> in de huisstijl: logo, naam, functie en contactgegevens met de blauwe accentbalk. De platte tekst hieronder blijft als reserve voor mail-apps zonder opmaak. Check hoe het eruitziet via de testmail-knoppen hieronder.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="hs-enabled" style="width:auto" ${s.htmlSignature?.enabled !== false ? 'checked' : ''}> Mooie HTML-handtekening aanzetten</label>
      <div class="row"> <label>Naam <input id="hs-name" value="${esc(s.htmlSignature?.name || '')}"></label> <label>Functie <input id="hs-role" value="${esc(s.htmlSignature?.role || '')}" placeholder="Eigenaar | Key Service 24/7"></label> </div>
      <div class="row"> <label>Slogan <input id="hs-tagline" value="${esc(s.htmlSignature?.tagline || '')}" placeholder="Service is key"></label> <label>Tel / WhatsApp <input id="hs-phone" value="${esc(s.htmlSignature?.phone || '')}"></label> </div>
      <div class="row"> <label>E-mail <input id="hs-email" value="${esc(s.htmlSignature?.email || '')}"></label> <label>Website <input id="hs-website" value="${esc(s.htmlSignature?.website || '')}"></label> </div>
      <label style="margin-top:8px">Platte tekst-handtekening (reserve) <textarea id="emailSignature" rows="3" style="margin-top:6px">${esc(s.emailSignature || '')}</textarea></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveSignature">Handtekening opslaan</button></div>
      <div style="border-top:1px solid var(--line-soft);margin:16px 0 0;padding-top:12px"><strong>Handtekening per medewerker</strong>
        <p class="muted small" style="margin:4px 0 8px">Mailt de assistente of een monteur vanuit het CRM (antwoord, snel antwoord, Berichten, factuur), dan staat er automatisch <strong>haar of zijn eigen naam</strong> onder — in dezelfde mooie huisstijl. De functie vul je hier in (leeg = standaard per rol); telefoon en e-mail zijn van het bedrijf, tenzij je hier een eigen nummer invult. Met de testmail zie je precies wat de klant ziet.</p>
        <div id="sigPerUser" class="muted small">Laden…</div>
      </div> </div>
    <div data-sg="facturen" class="info-card" style="margin-bottom:18px"> <h3>${icon('tag', 15)} Factuurgegevens (op elke factuur-PDF)</h3>
      <p class="muted small">Deze bedrijfsgegevens komen op elke factuur die je vanuit een opdracht verstuurt (knop <strong>Factuur</strong>). Het logo staat er automatisch op. Prijzen voer je <strong>excl. btw</strong> in.</p>
      <div class="row"> <label>Bedrijfsnaam <input id="is-name" value="${esc(s.invoiceSettings?.companyName || '')}"></label> <label>Telefoon <input id="is-phone" value="${esc(s.invoiceSettings?.phone || '')}"></label> </div>
      <div class="row"> <label>Adres (straat, postcode, plaats) <input id="is-address" value="${esc(s.invoiceSettings?.address || '')}"></label> <label>Website <input id="is-web" value="${esc(s.invoiceSettings?.website || '')}"></label> </div>
      <div class="row"> <label>KvK-nummer <input id="is-kvk" value="${esc(s.invoiceSettings?.kvk || '')}"></label> <label>BTW-nummer <input id="is-btwnr" value="${esc(s.invoiceSettings?.btwNr || '')}"></label> </div>
      <div class="row"> <label>IBAN <input id="is-iban" value="${esc(s.invoiceSettings?.iban || '')}" placeholder="NL00 BANK 0000 0000 00"></label> <label>BIC <input id="is-bic" value="${esc(s.invoiceSettings?.bic || '')}" placeholder="BUNQNL2A"></label> </div>
      <div class="row"> <label>E-mail op factuur <input id="is-email" value="${esc(s.invoiceSettings?.email || '')}"></label> <span></span> </div>
      <div class="row"> <label>Betaaltermijn (dagen) <input id="is-days" type="number" min="1" max="90" value="${esc(String(s.invoiceSettings?.paymentDays ?? 7))}" style="max-width:110px"></label> <label>Standaard btw-tarief <select id="is-btw"><option value="21" ${Number(s.invoiceSettings?.btwPct ?? 21) === 21 ? 'selected' : ''}>21%</option><option value="9" ${Number(s.invoiceSettings?.btwPct) === 9 ? 'selected' : ''}>9%</option><option value="0" ${Number(s.invoiceSettings?.btwPct) === 0 ? 'selected' : ''}>0%</option></select></label> </div>
      <div style="border-top:1px solid var(--line-soft,#e5e7eb);margin:12px 0 10px;padding-top:10px"><strong>Nieuwe facturen</strong>
        <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:6px"><input type="checkbox" id="is-standaardbetaald" style="width:auto" ${s.invoiceSettings?.standaardBetaald !== false ? 'checked' : ''}>Nieuwe factuur staat <strong>standaard op Betaald</strong></label>
        <p class="muted small" style="margin:4px 0 8px">Vrijwel elke klus wordt direct afgerekend; zo scheelt het per factuur een klik. De knop heet dan "Nog niet betaald" voor de uitzondering. Bij élke verzending naar de klant vraagt het CRM bovendien: "Kan deze factuur als betaald worden verstuurd?" — kies je "Nee", dan gaat hij met betaalverzoek en staat hij open. Een betaalde factuur die nog niet is verstuurd blijft gewoon bewerkbaar; de omzet gaat automatisch naar Cijfers. Facturen uit een offerte beginnen altijd als concept.</p>
      </div>
      <div style="border-top:1px solid var(--line-soft,#e5e7eb);margin:12px 0 10px;padding-top:10px"><strong>Automatische betaalherinnering</strong>
        <p class="muted small" style="margin:4px 0 8px">Verzonden facturen die na de vervaldatum nog openstaan krijgen vanzelf een vriendelijke herinnering (zelfde mail als de knop, met PDF). Zet eerst alle al betaalde facturen op "Betaald" — anders krijgt een klant onterecht een herinnering.</p>
        <div class="row" style="align-items:center"><label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="is-autoremind" style="width:auto" ${s.invoiceSettings?.autoRemind ? 'checked' : ''}>Aan</label>
        <label>Dagen ná vervaldatum <input id="is-remind-after" type="number" min="1" max="60" value="${esc(String(s.invoiceSettings?.remindAfterDays ?? 3))}" style="max-width:100px"></label></div>
        <div class="row"><label>Herhaal om de (dagen) <input id="is-remind-repeat" type="number" min="2" max="60" value="${esc(String(s.invoiceSettings?.remindRepeatDays ?? 7))}" style="max-width:100px"></label>
        <label>Maximaal aantal herinneringen <input id="is-remind-max" type="number" min="1" max="5" value="${esc(String(s.invoiceSettings?.remindMax ?? 2))}" style="max-width:100px"></label></div>
      </div>
      <div style="border-top:1px solid var(--line-soft,#e5e7eb);margin:12px 0 10px;padding-top:10px"><strong>Offertes</strong>
        <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:6px"><input type="checkbox" id="is-autofactuur" style="width:auto" ${s.invoiceSettings?.autoInvoiceOnAccept !== false ? 'checked' : ''}>Bij <strong>Goedgekeurd</strong> automatisch een factuur-concept klaarzetten (niet versturen)</label>
        <p class="muted small" style="margin:4px 0 8px">Zo hoef je na akkoord alleen nog de factuur te controleren en versturen — je vergeet nooit meer te factureren.</p>
        <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="is-autoquote" style="width:auto" ${s.invoiceSettings?.autoQuoteFollowup ? 'checked' : ''}>Verzonden offerte die blijft liggen automatisch opvolgen (vriendelijke mail met de offerte)</label>
        <p class="muted small" style="margin:4px 0 6px">Staat dit aan, dan neemt deze opvolging het over van de algemene "follow-up op offertes" (Automatische berichten) voor opdrachten mét een CRM-offerte — een klant krijgt nooit twee herinneringen.</p>
        <div class="row" style="margin-top:6px"><label>Dagen na versturen <input id="is-quote-after" type="number" min="1" max="60" value="${esc(String(s.invoiceSettings?.quoteFollowupAfterDays ?? 3))}" style="max-width:100px"></label></div>
        <p class="muted small" id="is-quote-uitleg" style="margin:4px 0 0">De klant krijgt <strong>één</strong> herinnering per offerte — en nooit meer dan één automatische herinnering per 30 dagen, ook niet bij meerdere offertes. Staat de klant al ingepland, is hij al geholpen of heeft hij gereageerd, dan gaat er niets. Herinneringen gaan alleen overdag (09:00–20:00).</p>
      </div>
      <label>Garantie-regel (dik gedrukt op de factuur) <input id="is-warranty" value="${esc(s.invoiceSettings?.warranty || '')}"></label>
      <label>Juridische tekst (kleine lettertjes onderaan) <textarea id="is-legal" rows="3">${esc(s.invoiceSettings?.legal || '')}</textarea></label>
      <label>Voettekst op de factuur <input id="is-footer" value="${esc(s.invoiceSettings?.footer || '')}"></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveInvoiceSettings">Factuurgegevens opslaan</button></div>
    </div>
    <div data-sg="facturen" class="info-card" id="akkoordKaart" style="margin-bottom:18px" data-geen-wijziging> <h3>${icon('check', 15)} Offerte online goedkeuren (akkoordknop)</h3>
      <p class="muted small">Staat dit aan, dan krijgt de klant bij elke offerte (mail, WhatsApp, herinnering en de downloadpagina) een knop <strong>"Ja, ik ga akkoord"</strong>. Tikt hij daarop, dan staat de offerte op <strong>Goedgekeurd</strong>, staat het factuur-concept klaar (als dat hierboven aan staat), krijgt de opdracht "Klant reageerde" en krijg je een melding. Daarna plan je zelf de afspraak in. De link openen keurt nog niets goed; alleen de knop op die pagina. Een verlopen of afgekeurde offerte kan niet meer online worden goedgekeurd.</p>
      <p class="muted small"><strong>Zelf testen:</strong> zet dit aan, maak een offerte voor jezelf (met je eigen e-mailadres), verstuur hem en tik in de mail op de groene knop.</p>
      <div class="wa-auto-lijst"><label class="wa-auto-rij"><input type="checkbox" id="akkoord-aan" ${s.offerteAkkoord?.aan ? 'checked' : ''}><span><strong>Akkoordknop in offertes</strong><span class="muted small" id="akkoord-uitleg">${s.offerteAkkoord?.aan ? 'Aan: nieuwe offertes en herinneringen krijgen de knop.' : 'Uit: offertes gaan zonder knop, zoals altijd.'}</span></span></label></div>
    </div>
    <div data-sg="facturen" class="info-card" style="margin-bottom:18px"> <h3>${icon('tag', 15)} Prijslijst — vaste producten &amp; werkzaamheden</h3>
      <p class="muted small">Vul hier je vaste producten en werkzaamheden in mét prijs (<strong>excl. btw</strong>). De monteur klikt ze in de factuur met één tik aan — geen getyp meer. Bijvoorbeeld: "Voorrijkosten", "Afstellen sluitingen", "ROTO sluitingsmechanisme". <strong>Deze lijst is de baas:</strong> wijzig je hier een prijs, dan gaan pakketten met exact dezelfde omschrijving automatisch mee. Facturen en offertes die al bestaan blijven staan zoals ze zijn — die werk je bij met de knop <strong>"Prijzen bijwerken"</strong> in de editor.</p>
      <div id="plRows">${(s.priceList || []).map((p) => `
        <div class="pl-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center">
          <input class="pl-desc" value="${esc(p.description)}" placeholder="Omschrijving" style="flex:3">
          <input class="pl-price" type="number" min="0" step="0.01" value="${esc(String(p.priceExcl))}" style="width:110px" title="Prijs excl. btw">
          <button type="button" class="btn btn-sm pl-del">${icon('x', 12)}</button>
        </div>`).join('')}</div>
      <button type="button" class="btn btn-sm" id="plAdd">+ Product/werkzaamheid toevoegen</button>
      <div style="margin-top:12px"><button class="btn btn-primary" id="savePriceList">Prijslijst opslaan</button></div>
    </div>
    <div data-sg="facturen" class="info-card" style="margin-bottom:18px"> <h3>${icon('tag', 15)} Pakketten — één knop, meerdere regels</h3>
      <p class="muted small">Een pakket voegt in één klik <strong>meerdere</strong> factuurregels toe, met arbeid en producten apart. Bijvoorbeeld "Hefschuifpui complete reparatie" = loopwagens + hefsluiting + arbeid, elk met eigen prijs. Handig maken kan ook rechtstreeks vanuit een factuur: vul de regels in en klik <strong>"Regels → pakket"</strong>.</p>
      <div id="bnRows">${(s.priceBundles || []).map((bn) => `
        <div class="bn-block" data-id="${esc(bn.id || '')}" style="border:1px solid var(--line-soft,#e5e7eb);border-radius:8px;padding:10px;margin-bottom:10px">
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><input class="bn-name" value="${esc(bn.name)}" placeholder="Naam van het pakket" style="flex:3;font-weight:600"><button type="button" class="btn btn-sm bn-del" title="Pakket verwijderen">${icon('trash', 12)}</button></div>
          <div class="bn-lines">${(bn.lines || []).map((l) => `
            <div class="bn-line" style="display:flex;gap:6px;margin-bottom:4px;align-items:center">
              <input class="bnl-desc" value="${esc(l.description)}" placeholder="Omschrijving" style="flex:3">
              <input class="bnl-qty" type="number" min="0" step="1" value="${esc(String(l.qty ?? 1))}" style="width:60px" title="Aantal">
              <input class="bnl-price" type="number" min="0" step="0.01" value="${esc(String(l.priceExcl ?? 0))}" style="width:96px" title="Prijs excl. btw">
              <button type="button" class="btn btn-sm bnl-del">${icon('x', 12)}</button>
            </div>`).join('')}</div>
          <button type="button" class="btn btn-sm bnl-add">+ Regel</button>
        </div>`).join('')}</div>
      <button type="button" class="btn btn-sm" id="bnAdd">+ Pakket toevoegen</button>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveBundles">Pakketten opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>${icon('whatsapp', 15)} WhatsApp-melding bij nieuwe aanvragen (team)</h3>
      <p class="muted small">Krijg een WhatsApp-seintje zodra er iets nieuws in het CRM staat: een <strong>nieuwe aanvraag om te controleren</strong> of een <strong>klantreactie</strong> op een lopende opdracht. Aanbevolen: maak een WhatsApp-groep (bv. "CRM meldingen") met het <strong>wegwerp-nummer</strong> en je assistente erin — dan ziet het hele team het. Max 1 melding per 2 minuten; drukte wordt gebundeld ("+N andere").</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ca-enabled" style="width:auto" ${s.crmAlerts?.enabled ? 'checked' : ''}> Meldingen aanzetten</label>
      <label>WhatsApp-groep (naam, wegwerp-nummer moet lid zijn) <input id="ca-group" value="${esc(s.crmAlerts?.group || 'CRM meldingen')}" placeholder="CRM meldingen"></label>
      <label>Óf 1-op-1 naar dit nummer (laat leeg om de groep te gebruiken) <input id="ca-phone" value="${esc(s.crmAlerts?.phone || '')}" placeholder="bv. 0612345678 of +31612345678"></label>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ca-replies" style="width:auto" ${s.crmAlerts?.notifyReplies !== false ? 'checked' : ''}> Ook melden bij klantreacties op lopende opdrachten</label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveCrmAlerts">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>${icon('mail', 15)} Testmail — zie hoe het bij de klant binnenkomt</h3>
      <p class="muted small">Stuur een automatische mail met <strong>voorbeeldgegevens</strong> naar een eigen adres, zodat je de opmaak ziet zoals de klant 'm krijgt. Er gaat niets naar echte klanten.</p>
      <label>Stuur test naar (e-mailadres) <input id="tm-to" type="email" value="${esc(state.me?.email || '')}" placeholder="jouw@email.nl"></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn btn-sm tm-send" data-type="ontvangstbevestiging">Ontvangstbevestiging</button>
        <button class="btn btn-sm tm-send" data-type="afspraak">Afspraakbevestiging</button>
        <button class="btn btn-sm tm-send" data-type="herinnering">Herinnering</button>
        <button class="btn btn-sm tm-send" data-type="review">Review-verzoek</button>
        <button class="btn btn-sm tm-send" data-type="annulering">Annulering</button>
      </div>
    </div>
    <div data-sg="bericht" class="info-card" id="waAutoKaart" style="margin-bottom:18px" data-geen-wijziging> <h3>${icon('whatsapp', 15)} Automatische WhatsApp-berichten: wat staat aan?</h3>
      <p class="muted small">Per bericht kies je hier of de klant het <strong>ook via WhatsApp</strong> krijgt. Een knop omzetten wordt meteen bewaard. Alles gaat via het officiële nummer, nooit via het wegwerpnummer. De teksten zelf pas je aan in de kaarten hieronder.</p>
      ${(s.whatsappCloudReady && s.whatsappCloudSend) ? '' : `<p class="small" id="waAutoWaarschuwing" style="color:var(--danger);margin:0 0 8px">${state.meta?.omgeving === 'test' ? 'Testomgeving: er gaat hier geen WhatsApp naar buiten. Je kunt de knoppen wel instellen.' : 'Let op: het officiële WhatsApp-nummer staat uit of is niet ingesteld (Instellingen → Koppelingen). Zolang dat zo is gaat er geen WhatsApp naar klanten.'}</p>`}
      <div class="wa-auto-lijst">${(s.whatsappAutoLijst || []).map((x) => `<label class="wa-auto-rij"><input type="checkbox" class="schakel" data-wa-auto="${esc(x.key)}" ${(s.whatsappAuto || {})[x.key] ? 'checked' : ''}><span><strong>${esc(x.naam)}</strong><span class="muted small">${esc(x.uitleg)}</span></span></label>`).join('')}</div>
      <p class="muted small" style="margin:10px 0 0">Niet in deze lijst (dat zijn geen automatische berichten, maar een knop waar iemand zelf op drukt): factuur of offerte via WhatsApp, het onderweg-bericht en een getypt antwoord.</p>
    </div>
    <div data-sg="bericht" class="info-card admin-only" id="campagneAanKaart" style="margin-bottom:18px" data-geen-wijziging> <h3>${icon('mail', 15)} E-mailcampagnes: aan of uit</h3>
      <p class="muted small">Met Campagnes mail je bestaande klanten (onderhoud, actie, herinnering). Zolang dit uit staat is het menu <strong>Campagnes</strong> er niet en gaat er niets uit. Stuur eerst een proefmail aan jezelf om te zien hoe zo'n mail bij een klant aankomt. Ook als het aan staat geldt: er gaat nooit iets uit zonder dat iemand zelf op versturen klikt.</p>
      <div class="row" style="align-items:flex-end;gap:8px;flex-wrap:wrap">
        <label style="flex:1;min-width:220px;margin:0">Proefmail naar <input id="cmp-proef-naar" type="email" value="${esc(state.me?.email || '')}" placeholder="jouw e-mailadres" data-geen-wijziging></label>
        <button type="button" class="btn" id="cmp-proef-btn">Stuur mij een proefmail</button>
      </div>
      ${s.campagnesKanVersturen ? '' : `<p class="muted small" style="margin:6px 0 0">${state.meta?.omgeving === 'test' ? 'De testomgeving verstuurt geen e-mail; op de live-site werkt de proefmail wel. Het voorbeeld van een mail zie je hier in het scherm bij Campagnes.' : 'E-mail versturen is nog niet ingesteld; de proefmail kan nu niet uit.'}</p>`}
      <div class="wa-auto-lijst" style="margin-top:10px"><label class="wa-auto-rij"><input type="checkbox" id="cmp-aan" ${s.campagnesAan ? 'checked' : ''}><span><strong>Campagnes aanzetten</strong><span class="muted small" id="cmp-aan-uitleg">${s.campagnesAan ? 'Aan: het menu Campagnes staat onder Klanten & geld (beheerder en assistente).' : 'Uit: het menu Campagnes is verborgen en er wordt niets verstuurd.'}</span></span></label></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>Automatische ontvangstbevestiging (e-mail)</h3>
      <p class="muted small">Stuurt automatisch een mailtje naar een nieuwe klant die per e-mail een aanvraag doet — bv. met het verzoek alvast foto's en adres te sturen. Alleen bij echte aanvragen, max. 1x per klant. (Handtekening wordt eronder gezet.)</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ar-enabled" style="width:auto" ${s.autoReply?.enabled ? 'checked' : ''}> Automatische ontvangstbevestiging aanzetten</label>
      <label>Onderwerp <input id="ar-subject" value="${esc(s.autoReply?.subject || '')}"></label>
      <label>Bericht <textarea id="ar-body" rows="6">${esc(s.autoReply?.body || '')}</textarea></label>
      <label>Voetregel onder élke automatische klantmail <textarea id="ar-disclaimer" rows="3" placeholder="Leeg = geen voetregel">${esc(s.autoReply?.disclaimer ?? '')}</textarea></label>
      <div class="muted small" style="margin-top:-6px;margin-bottom:8px">Staat automatisch onder de ontvangstbevestiging, afspraakbevestiging, herinneringen, follow-ups, review-verzoeken, betaalherinneringen en offerte-opvolging. Zo weet een klant die al in behandeling is dat het een automatisch bericht is. Klanten met een lopende opdracht krijgen de ontvangstbevestiging sowieso niet meer.</div>
      <div class="form-sec">Ook via WhatsApp</div>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ar-wa-enabled" style="width:auto" ${s.autoReply?.whatsappEnabled ? 'checked' : ''}> Ontvangstbevestiging ook via WhatsApp sturen</label>
      <label>WhatsApp-bericht <textarea id="ar-wa-body" rows="3" maxlength="600">${esc(s.autoReply?.whatsappBody || '')}</textarea></label>
      <div class="muted small" style="margin-top:-6px;margin-bottom:8px">Gaat via de officiële WhatsApp naar elke nieuwe aanvraag met een 06-nummer: meteen bij een eigen appje en bij het websiteformulier, en bij een losse e-mail zodra jullie de aanvraag goedkeuren (dan is het nummer gecontroleerd). Nooit bij DRS (groep of DRS-mail) of een tussenpersoon, nooit als de klant al een lopende opdracht heeft, hooguit één keer per uur per nummer. Het bericht loopt via de gewone wachtrij.</div>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveAutoReply">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>Automatische follow-up op offertes</h3>
      <p class="muted small">Staat een offerte langer dan het ingestelde aantal dagen open zonder reactie van de klant? Dan stuurt het systeem automatisch een vriendelijke herinnering — <strong>één keer</strong>, en een klant krijgt nooit meer dan één automatische herinnering per 30 dagen (ook niet bij meerdere opdrachten of offertes). Staat de klant al ingepland of heeft hij gereageerd, dan gaat er niets. <strong>Nooit dubbel:</strong> heeft de opdracht een offerte uit het CRM en staat bij Facturen "offerte automatisch opvolgen" aan, dan doet díe het (met de offerte als bijlage) en slaat deze follow-up de opdracht over.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="fu-email" style="width:auto" ${s.followUp?.emailEnabled ? 'checked' : ''}> Follow-up via <strong>e-mail</strong> aanzetten</label>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="fu-whatsapp" style="width:auto" ${s.followUp?.whatsappEnabled ? 'checked' : ''}> Follow-up via <strong>WhatsApp</strong> aanzetten</label>
      <label>Na hoeveel dagen zonder reactie? <input id="fu-days" type="number" min="1" max="30" value="${esc(String(s.followUp?.days || 3))}" style="max-width:120px"></label>
      <label>E-mail onderwerp <input id="fu-emailSubject" value="${esc(s.followUp?.emailSubject || '')}"></label>
      <label>E-mail bericht <textarea id="fu-emailBody" rows="5">${esc(s.followUp?.emailBody || '')}</textarea></label>
      <label>WhatsApp bericht <textarea id="fu-whatsappBody" rows="3">${esc(s.followUp?.whatsappBody || '')}</textarea></label>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Follow-up: gemaild, maar geen reactie</h3>
      <p class="muted small">Heeft een klant op onze e-mail nog niet gereageerd na X dagen? Dan stuurt het systeem automatisch een vriendelijke herinnering via e-mail (1x per opdracht). Geldt niet voor offertes (die hierboven) of ingeplande afspraken.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="fu-noreply" style="width:auto" ${s.followUp?.noReplyEnabled ? 'checked' : ''}> Follow-up op gemailde klanten zonder reactie aanzetten</label>
      <label>Na hoeveel dagen zonder reactie? <input id="fu-noReplyDays" type="number" min="1" max="30" value="${esc(String(s.followUp?.noReplyDays || 3))}" style="max-width:120px"></label>
      <label>E-mail onderwerp <input id="fu-noReplySubject" value="${esc(s.followUp?.noReplyEmailSubject || '')}"></label>
      <label>E-mail bericht <textarea id="fu-noReplyBody" rows="5">${esc(s.followUp?.noReplyEmailBody || '')}</textarea></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveFollowUp">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>${icon('calendar', 15)} Afspraakbevestiging &amp; herinnering (automatisch)</h3>
      <p class="muted small">Plan je op een opdracht een afspraak in? Dan krijgt de klant automatisch een bevestiging met datum en tijd — en optioneel een herinnering vooraf (minder no-shows). Gebruik <code>{naam}</code>, <code>{datum}</code>, <code>{tijdblok}</code> (bv. "tussen 15:00 en 18:00") en <code>{dag}</code> in de teksten; die worden automatisch ingevuld. <code>{dag}</code> wordt vanzelf "vandaag", "morgen", "overmorgen" of de dagnaam — typ dus nooit zelf "morgen" in de herinnering, want die klopt niet bij een zelfde-dag-afspraak. We werken met tijdsblokken van 3 uur. <code>{tijd}</code> mag ook — die toont nu óók het hele blok. E-mail heeft voorrang; geen e-mailadres bekend, dan WhatsApp.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ab-email" style="width:auto" ${s.appointmentMsg?.emailEnabled ? 'checked' : ''}> Bevestiging via <strong>e-mail</strong></label>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ab-whatsapp" style="width:auto" ${s.appointmentMsg?.whatsappEnabled ? 'checked' : ''}> Bevestiging via <strong>WhatsApp</strong></label>
      <label>Lengte tijdsblok (uren) — de monteur komt binnen dit blok langs <input id="ab-block" type="number" min="1" max="8" value="${esc(String(s.appointmentMsg?.blockHours ?? 3))}" style="max-width:120px"><span class="muted small">Bij een afspraak om 15:00 en blok van 3 uur toont de klant "tussen 15:00 en 18:00". Zet je op de opdracht zelf een eindtijd, dan gebruikt de bevestiging díe.</span></label>
      <label>E-mail onderwerp <input id="ab-subject" value="${esc(s.appointmentMsg?.emailSubject || '')}"></label>
      <label>E-mail bericht <textarea id="ab-body" rows="5">${esc(s.appointmentMsg?.emailBody || '')}</textarea></label>
      <label>WhatsApp bericht <textarea id="ab-wabody" rows="3">${esc(s.appointmentMsg?.whatsappBody || '')}</textarea></label>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="ab-reminder" style="width:auto" ${s.appointmentMsg?.reminderEnabled ? 'checked' : ''}> Herinnering vooraf aanzetten</label>
      <label>Hoeveel uur vóór de afspraak? <input id="ab-hours" type="number" min="1" max="72" value="${esc(String(s.appointmentMsg?.reminderHours ?? 24))}" style="max-width:120px"></label>
      <label>Herinnering (tekst) <textarea id="ab-rembody" rows="3">${esc(s.appointmentMsg?.reminderBody || '')}</textarea></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveApptMsg">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>${icon('pin', 15)} "Monteur onderweg"-bericht (knop op de opdracht)</h3>
      <p class="muted small">Met de knop <strong>Onderweg</strong> op een opdracht krijgt de klant direct een mail én een appje dat de monteur eraan komt. Gebruik <code>{naam}</code> en <code>{monteur}</code> in de tekst.</p>
      <label>E-mail onderwerp <input id="ow-subject" value="${esc(s.onderwegMsg?.emailSubject || '')}"></label>
      <label>E-mail bericht <textarea id="ow-body" rows="5">${esc(s.onderwegMsg?.emailBody || '')}</textarea></label>
      <label>WhatsApp-bericht <textarea id="ow-wabody" rows="3">${esc(s.onderwegMsg?.whatsappBody || '')}</textarea></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveOnderweg">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>Review-verzoek na afronding (automatisch)</h3>
      <p class="muted small">Zodra een opdracht op <strong>Afgerond</strong> staat, krijgt de klant na het ingestelde aantal uren automatisch een vriendelijk mailtje met jullie review-link (bv. Google). Goede reviews = meer klanten. Gebruik <code>{naam}</code> en <code>{link}</code> in de tekst.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="rr-enabled" style="width:auto" ${s.reviewRequest?.enabled ? 'checked' : ''}> Review-verzoek aanzetten</label>
      <div class="row">
        <label>Review-link Key Service 24/7 <input id="rr-link" value="${esc(s.reviewRequest?.link || '')}" placeholder="https://g.page/r/… (jullie Google-review-link)"></label>
        <label>Review-link Schuifpuiservice <input id="rr-link-schuif" value="${esc(s.reviewRequest?.linkSchuifpui || '')}" placeholder="leeg = dezelfde link als hierboven"></label>
        <label>Na hoeveel uur? <input id="rr-hours" type="number" min="1" max="240" value="${esc(String(s.reviewRequest?.delayHours ?? 24))}" style="max-width:120px"></label>
      </div>
      <label>Onderwerp <input id="rr-subject" value="${esc(s.reviewRequest?.subject || '')}"></label>
      <label>Bericht <textarea id="rr-body" rows="6">${esc(s.reviewRequest?.body || '')}</textarea></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveReview">Opslaan</button></div>
    </div>
    <div data-sg="bericht" class="info-card" style="margin-bottom:18px"> <h3>Trustpilot-uitnodiging (jij kiest per klant)</h3>
      <p class="muted small">Plak hier jullie unieke Trustpilot-adres (Trustpilot → Uitnodigen → <em>Automatic / BCC</em>, eindigt op <code>@invite.trustpilot.com</code>). Het CRM zet dat adres <strong>alleen</strong> in BCC als jij dat kiest: met het vinkje "Trustpilot-uitnodiging meesturen" bij het mailen van een factuur, of met de knop <strong>Trustpilot</strong> op een afgeronde opdracht. Trustpilot stuurt de klant daarna zelf het reviewverzoek. Werkt alleen voor klanten met een e-mailadres.</p>
      <label>Trustpilot BCC-adres <input id="tp-bcc" value="${esc(s.trustpilot?.bcc || '')}" placeholder="naam+code@invite.trustpilot.com" autocomplete="off"></label>
      <label>Trustpilot BCC-adres Schuifpuiservice <input id="tp-bcc-schuif" value="${esc(s.trustpilot?.bccSchuifpui || '')}" placeholder="leeg = hetzelfde adres als hierboven" autocomplete="off"></label>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="tp-standaard" style="width:auto" ${s.trustpilot?.standaardAan ? 'checked' : ''}> Vinkje bij de factuurmail standaard aan (klanten die al zijn uitgenodigd nooit)</label>
      <label>Onderwerp bedankmailtje (knop op de opdracht) <input id="tp-subject" value="${esc(s.trustpilot?.subject || '')}"></label>
      <label>Tekst bedankmailtje <textarea id="tp-body" rows="5">${esc(s.trustpilot?.body || '')}</textarea></label>
      <div class="muted small">Gebruik <code>{naam}</code> voor de naam van de klant. Je handtekening komt er automatisch onder.</div>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveTrustpilot">Opslaan</button></div>
    </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>Bedrijfsprofiel — wat de AI over jullie moet weten</h3> <p class="muted small">Beschrijf hoe Keyservice werkt: diensten, prijzen, aanpak, toon. De AI krijgt dit bij ELKE aanvraag en elk concept-antwoord mee, zodat het past bij jullie werkwijze.</p> <textarea id="companyProfile" rows="8" style="margin-top:6px">${esc(s.companyProfile || '')}</textarea> <div style="margin-top:12px"><button class="btn btn-primary" id="saveProfile">Bedrijfsprofiel opslaan</button></div> </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>Verkeer analyseren</h3> <p class="muted small">Laat de AI het binnengekomen WhatsApp/e-mail-verkeer bestuderen: veelgevraagde diensten, terugkerende patronen en verbeterpunten. (Kost een paar cent per analyse.)</p> <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"> <label style="margin:0">Periode <select id="analyzeDays" style="margin-top:3px"><option value="7">laatste 7 dagen</option><option value="30" selected>laatste 30 dagen</option><option value="90">laatste 90 dagen</option></select></label> <button class="btn btn-primary" id="runAnalyze" style="align-self:flex-end">Analyse starten</button> </div> <div id="analyzeResult" style="margin-top:14px"></div> </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>AI laten leren filteren</h3> <p class="muted small">Laat de AI uit het echte verkeer afleiden wat wél en niet een opdracht is, en voeg die filterregels toe aan het bedrijfsprofiel. Daarna filtert de inbox scherper.</p> <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"> <label style="margin:0">Periode <select id="learnDays" style="margin-top:3px"><option value="7">laatste 7 dagen</option><option value="30" selected>laatste 30 dagen</option><option value="90">laatste 90 dagen</option></select></label> <button class="btn btn-primary" id="runLearn" style="align-self:flex-end">Filterregels leren &amp; toevoegen</button> </div> <div id="learnResult" style="margin-top:14px"></div> </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>${icon('sparkles', 15)} AI-ochtendbriefing</h3>
      <p class="muted small">Elke ochtend één bericht met wat er vandaag speelt: <strong>afspraken van vandaag</strong> (met tijd en of ze bevestigd zijn), alles wat <strong>om actie vraagt</strong> (onbeantwoorde klantreacties, nieuwe aanvragen, stille offertes, verlopen facturen, stilliggende opdrachten), de <strong>cijfers van deze week</strong> — afgesloten met 2-3 zinnen AI-advies waar de focus moet liggen. Via WhatsApp gaat de briefing naar dezelfde groep of het nummer van de <strong>WhatsApp-meldingen</strong> (Automatische berichten-pil); die meldingen hoeven daarvoor niet aan te staan. Kost ongeveer 1 cent per briefing.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="mb-enabled" style="width:auto" ${s.morningBriefing?.enabled ? 'checked' : ''}> Ochtendbriefing aanzetten</label>
      <div class="row">
        <label>Tijdstip (uur) <input id="mb-hour" type="number" min="0" max="23" value="${esc(String(s.morningBriefing?.hour ?? 7))}" style="max-width:110px"></label>
        <label>Kanaal <select id="mb-channel">
          <option value="whatsapp" ${(s.morningBriefing?.channel || 'whatsapp') === 'whatsapp' ? 'selected' : ''}>WhatsApp</option>
          <option value="email" ${s.morningBriefing?.channel === 'email' ? 'selected' : ''}>E-mail</option>
          <option value="beide" ${s.morningBriefing?.channel === 'beide' ? 'selected' : ''}>Allebei</option>
        </select></label>
      </div>
      <div class="row">
        <label>E-mailadres (bij kanaal e-mail) <input id="mb-email" type="email" value="${esc(s.morningBriefing?.email || '')}" placeholder="leeg = adres van de back-up-mail"></label>
        <label>Toon <select id="mb-tone">
          <option value="coachend" ${(s.morningBriefing?.tone || 'coachend') === 'coachend' ? 'selected' : ''}>Coachend — met advies</option>
          <option value="zakelijk" ${s.morningBriefing?.tone === 'zakelijk' ? 'selected' : ''}>Zakelijk-kort — alleen feiten</option>
        </select></label>
      </div>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="mb-weekdays" style="width:auto" ${s.morningBriefing?.weekdaysOnly !== false ? 'checked' : ''}> Alleen werkdagen (ma t/m vr)</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-primary" id="saveMorningBrief">Opslaan</button>
        <button class="btn" id="testMorningBrief">Stuur nu een test</button>
      </div>
    </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>${icon('activity', 15)} Wekelijkse AI-controle — wat blijft er liggen?</h3>
      <p class="muted small">Elke <strong>maandagochtend</strong> één bericht met alles wat scheef staat of blijven liggen is: afgeronde opdrachten <strong>zonder factuur</strong>, afspraken die al geweest zijn maar waarvan de opdracht nog open staat, <strong>vergeten inbox-leads</strong> (2+ dagen), offertes 7+ dagen stil, verlopen facturen en opdrachten die 14+ dagen niet zijn aangeraakt — met kort AI-advies wat je het eerst oppakt. Gaat via hetzelfde kanaal als de ochtendbriefing (WhatsApp-meldingen en/of e-mail).</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="wc-enabled" style="width:auto" ${s.weeklyAiCheck?.enabled ? 'checked' : ''}> Wekelijkse controle aanzetten</label>
      <div class="row"><label>Tijdstip maandag (uur) <input id="wc-hour" type="number" min="0" max="23" value="${esc(String(s.weeklyAiCheck?.hour ?? 8))}" style="max-width:110px"></label></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-primary" id="saveWeeklyCheck">Opslaan</button>
        <button class="btn" id="testWeeklyCheck">Stuur nu een test</button>
      </div>
    </div>
    <div data-sg="ai" class="info-card" style="margin-bottom:18px"> <h3>${icon('sparkles', 15)} AI-dagoverzicht (Start-pagina)</h3>
      <p class="muted small">Het blok "Jouw dag in één oogopslag" bovenaan Start scant elke dag het échte verkeer (<strong>WhatsApp tot 7 dagen</strong>, <strong>e-mail tot 14 dagen</strong> terug) plus alle opdrachten, afspraken en facturen — en zet daar de belangrijkste acties, kansen en risico's uit op een rij. Wordt 1x per dag gemaakt; met de Ververs-knop op Start forceer je een nieuwe scan.</p>
      <label>AI-niveau <select id="ov-model">
        <option value="opus" ${s.aiOverviewModel !== 'standaard' ? 'selected' : ''}>Opus 5.5 (standaard) — scherpst, ± €0,20 per keer</option>
        <option value="standaard" ${s.aiOverviewModel === 'standaard' ? 'selected' : ''}>Sonnet 5.5 — goedkoper, ± €0,10 per keer</option>
      </select></label>
      <p class="muted small" style="margin:8px 0 0">De ochtendbriefing gebruikt hetzelfde overzicht, dus die leest óók WhatsApp en e-mail. Werkt Opus 5.5 even niet, dan schakelt het CRM vanzelf over naar Opus 5 of Sonnet 5.5 — het overzicht valt nooit stil.</p>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="saveOvModel">Opslaan</button><button class="btn" id="testAiModellen" title="Stuurt één piepkleine vraag naar elk AI-model (kost minder dan 1 cent)">${icon('check', 13)} Test AI-modellen</button></div>
      <div id="aiModelTest" class="muted small" style="margin-top:10px"></div>
    </div>
    <div data-sg="werk" class="info-card" style="margin-bottom:18px"> <h3>Opdrachten naar monteur (WhatsApp)</h3> <p class="muted small">Stuur opdrachten naar de WhatsApp-groep van een monteur. Handmatig via de knop op een opdracht, of automatisch volgens onderstaande regels. Koppel eerst per monteur een WhatsApp-groep (bij Monteurs).</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="md-auto" style="width:auto"> Automatisch versturen aanzetten</label>
      <div class="row"> <label>Welke monteur (auto) <select id="md-monteur"></select></label> <label>Wanneer <select id="md-trigger"><option value="approved">zodra ik de opdracht goedkeur</option><option value="appointment">zodra een afspraak is ingepland</option><option value="intake">volautomatisch — meteen bij binnenkomst</option></select></label> </div>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:6px"><input type="checkbox" id="md-onlydrs" style="width:auto"> Alleen opdrachten uit de opdracht-groepen (hieronder ingesteld)</label>
      <div style="margin:8px 0 0;padding:10px 12px;background:var(--bg-soft, #f6f8fb);border-radius:8px">
        <label style="margin:0;font-size:13px;font-weight:600">Opdracht-groepen (WhatsApp) — worden automatisch doorgestuurd</label>
        <p class="muted small" style="margin:2px 0 6px">Alle groepen hier tellen als opdracht-groep en worden net als "Raf Breda" volautomatisch doorgestuurd naar de monteur. Meerdere? Scheid met komma's. Leeg = alle groepen.</p>
        <input id="md-ordergroups" type="text" value="${esc(s.whatsappOrderGroups || '')}" placeholder="bv. Raf Breda, opdrachten tilburg omgeving" style="width:100%">
        <div id="md-groupcheck" class="small" style="margin-top:8px"></div>
      </div>
      <p class="muted small" id="md-hint" style="margin:6px 0 0"></p>
      <label style="margin:10px 0 4px">Alleen op deze dagen versturen</label>
      <div id="md-days" style="display:flex;gap:6px;flex-wrap:wrap"></div>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Trefwoord-routering (naar een specifieke monteur)</h3>
      <p class="muted small">Bevat de opdracht een bepaald woord (bv. <strong>schuifpui</strong>), stuur 'm dan naar een andere monteur-groep i.p.v. de standaard. Handig om bv. alle schuifpui-klussen naar Abdel te sturen. Regels gaan vóór de standaardmonteur.</p>
      <div id="md-routes"></div>
      <button class="btn btn-sm" id="md-addroute" type="button" style="margin-top:6px">+ Regel toevoegen</button>
      <hr style="border:none;border-top:1px solid var(--line-soft);margin:16px 0">
      <h3 style="font-size:14px">Automatische terugkoppeling (via controle-groep)</h3>
      <p class="muted small">Krijgt een DRS-opdracht een uitkomst (Afgerond / Geannuleerd / Afspraak / Offerte)? Dan gaat er automatisch een WhatsApp-bericht naar de groep van de gekozen monteur (bv. <strong>Abdel</strong>), die het controleert en zelf doorstuurt naar de DRS-groep. Er wordt dus <strong>nooit</strong> rechtstreeks in de DRS-groep gepost. Werkt ook bij "Alles toepassen" in de AI-statusscan en bulk-statuswijzigingen.</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="tk-enabled" style="width:auto" ${s.terugkoppeling?.enabled ? 'checked' : ''}> Automatische terugkoppeling aanzetten</label>
      <label>Naar de groep van <select id="tk-monteur"></select></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="md-save">Verstuur-instellingen opslaan</button></div>
    </div>
    <div data-sg="werk" class="info-card" style="margin-bottom:18px"> <h3>${icon('users', 15)} Zelfde-moment-aanvragen automatisch samenvoegen</h3>
      <p class="muted small">Vraagt dezelfde klant kort na elkaar (nogmaals) iets aan — tweede appje, foto's erbij, of via de website én DRS tegelijk — dan hangt de goedgekeurde aanvraag <strong>automatisch aan de bestaande open opdracht</strong>, met een zichtbare systeemnotitie. Is de open opdracht ouder dan dit venster, dan wordt het gewoon een nieuwe opdracht met een samenvoeg-suggestie (jij beslist). Zet op <strong>0</strong> om alles weer handmatig te doen.</p>
      <label>Venster (uren) <input id="amw-hours" type="number" min="0" max="72" value="${esc(String(s.autoMergeWindowHours ?? 6))}" style="max-width:120px"></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveAutoMerge">Opslaan</button></div>
    </div>
    <div data-sg="werk" class="info-card admin-only" style="margin-bottom:18px"> <h3>${icon('list', 15)} DRS-rapport (dagrapport aan DRS)</h3>
      <p class="muted small">Elke afgeronde DRS-opdracht kost een fee. Het DRS-rapport (knop op het bord) toont alleen wat nog <strong>niet</strong> gemeld is en voorkomt dat een opdracht twee keer als afgerond wordt gemeld. Het rapport dat in de DRS-groep verschijnt, leest het CRM ook terug: opdrachten worden vanzelf afgevinkt en bij een dubbele melding krijgt kantoor direct een melding.</p>
      <label style="margin-bottom:4px">Standaard in het rapport</label>
      <div class="drs-kopjes" id="dr-kopjes">${Object.entries(DRS_KOPJE_LABEL).map(([c, l]) => `<label class="drs-chipkeuze"><input type="checkbox" value="${c}" ${(s.drsRapport?.kopjes || Object.keys(DRS_KOPJE_LABEL)).includes(c) ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div>
      <p class="muted small" style="margin-top:2px">Elk aangevinkt kopje krijgt op het bord ook het label <strong>DRS gemeld</strong> of <strong>DRS: nog melden</strong> (Offerte = kolom "Offerte verzonden", Afspraken = "Afspraak ingepland").</p>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:10px"><input type="checkbox" id="dr-herinnering" style="width:auto" ${s.drsRapport?.herinnering === false ? '' : 'checked'}> 's Avonds een melding als er nog DRS-opdrachten te melden zijn</label>
      <label>Tijdstip (uur) <input id="dr-uur" type="number" min="12" max="23" value="${esc(String(s.drsRapport?.herinneringUur ?? 21))}" style="max-width:120px"></label>
      <label>Wie plaatsen het rapport in de groep? <input id="dr-afzenders" value="${esc((s.drsRapport?.afzenders || []).join(', '))}" placeholder="bv. Noura, Key service 24/7"></label>
      <p class="muted small" style="margin-top:2px">Namen zoals ze in WhatsApp staan, met komma's. "Key service" en de namen van de kantoor-accounts tellen al vanzelf mee. Lijstjes van anderen (bv. DRS zelf) worden nooit als ons rapport afgevinkt.</p>
      <label>E-mailadres(sen) waarmee DRS opdrachten mailt <input id="dr-email" value="${esc((s.drsRapport?.emailAfzenders || []).join(', '))}" placeholder="bv. planning@drs.nl of alleen drs.nl"></label>
      <p class="muted small" style="margin-top:2px">Een aanvraag die van dit adres komt, wordt bij goedkeuren een <strong>DRS-opdracht</strong> (bron "DRS e-mail") — dan staat hij in het DRS-rapport en telt de fee in Cijfers.</p>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveDrsRapport">Opslaan</button></div>
    </div>
    <div data-sg="werk" class="info-card" style="margin-bottom:18px"> <h3>${icon('message', 15)} "Wacht op antwoord" op Start</h3>
      <p class="muted small">Het blok toont klantberichten waar wij langer dan 2 uur niet op hebben gereageerd. Berichten ouder dan deze termijn vallen automatisch af; met de knop <strong>Afgehandeld</strong> haal je een bericht eerder weg. Een opdracht die na het bericht is afgerond of geannuleerd telt ook als afgehandeld.</p>
      <label>Maximaal dagen terug <input id="woa-dagen" type="number" min="1" max="60" value="${esc(String(s.wachtOpAntwoordDagen ?? 14))}" style="max-width:120px"></label>
      <div style="margin-top:12px"><button class="btn btn-primary" id="saveWachtOpAntwoord">Opslaan</button></div>
    </div>
    <div data-sg="werk" class="settings-grid"> <div class="info-card"> <h3>Kolommen (statussen)</h3> <p class="muted small">Sleep niet — gebruik de volgorde van boven naar beneden. Wijzig naam of kleur, voeg toe of verwijder.</p> <div id="statusRows"></div> <button class="btn btn-sm" id="addStatus">+ Kolom toevoegen</button> <div style="margin-top:14px"><button class="btn btn-primary" id="saveStatuses">Kolommen opslaan</button></div> </div> <div class="info-card"> <h3>Herkomst-bronnen</h3> <p class="muted small">De plekken waar opdrachten vandaan komen (bv. Keyservice e-mail, DRS WhatsApp groep).</p> <div id="sourceRows"></div> <button class="btn btn-sm" id="addSource">+ Bron toevoegen</button> <div style="margin-top:14px"><button class="btn btn-primary" id="saveSources">Bronnen opslaan</button></div> </div> </div> <div data-sg="werk" class="info-card" style="margin-top:18px"> <h3>Snelle standaardantwoorden</h3> <p class="muted small">Vaste teksten (offertes, info-verzoeken, opvolging) die je team met één klik gebruikt bij een bericht.</p> <div id="tmplRows"></div> <button class="btn btn-sm" id="addTmpl">+ Sjabloon toevoegen</button> <div style="margin-top:14px"><button class="btn btn-primary" id="saveTmpls">Sjablonen opslaan</button></div> </div>`;

  // INSTELLINGEN OPNIEUW GEORDEND (23 nov 2026, wens eigenaar: "een lange lijst opties,
  // in pil-knoppen verdeeld maar toch ongeorganiseerd"). Nu: links een vaste lijst met
  // acht onderwerpen (met een regel uitleg) en een zoekveld; rechts alleen de instellingen
  // van dat onderwerp, in een vaste, logische volgorde. ER VERDWIJNT GEEN ENKELE OPTIE:
  // elke kaart wordt alleen verplaatst. Een kaart die hieronder niet genoemd wordt houdt
  // haar oude groep en komt achteraan — zo kan er nooit iets zoekraken.
  {
    const GROEPEN = [
      ['werk', 'Opdrachten & bord', 'Kolommen, doorsturen naar de monteur, samenvoegen, standaardantwoorden, DRS-rapport'],
      ['inbox', 'Aanvragen & inbox', 'Wat een aanvraag wordt: WhatsApp-groepen, e-mailfilter, websiteformulieren'],
      ['bericht', 'Berichten aan klanten', 'Bevestigingen, herinneringen, opvolging, reviews en de handtekening'],
      ['facturen', 'Facturen & prijzen', 'Gegevens op de factuur, prijslijst, pakketten, betaalherinnering'],
      ['team', 'Meldingen voor het team', 'Meldingen op de telefoon, WhatsApp-melding, ochtendbriefing, weekcontrole'],
      ['ai', 'AI', 'Wat de AI over het bedrijf weet, verkeer analyseren, dagoverzicht'],
      ['koppel', 'Koppelingen', 'WhatsApp en Google Agenda'],
      ['systeem', 'Systeem & back-ups', 'Back-ups, foto\'s opruimen, hoe alles verbonden is'],
    ];
    // Welke kaart hoort waar en in welke volgorde — herkend aan een stuk van de titel
    // (of aan het id, met een # ervoor).
    const INDELING = {
      werk: ['Kolommen (statussen)', 'Opdrachten naar monteur', 'Zelfde-moment-aanvragen', 'Wacht op antwoord', 'Snelle standaardantwoorden', 'DRS-rapport'],
      inbox: ['uit welke groep', 'E-mailfilter', 'Opdrachtgevers en tussenpersonen', 'Website-formulieren'],
      bericht: ['Automatische WhatsApp-berichten', 'E-mailcampagnes', 'ontvangstbevestiging', 'Afspraakbevestiging', 'Monteur onderweg', 'follow-up op offertes', 'Review-verzoek', 'Trustpilot', 'E-mail handtekening', 'Testmail'],
      facturen: ['Factuurgegevens', 'Offerte online goedkeuren', 'Prijslijst', 'Pakketten'],
      team: ['Meldingen op je telefoon', 'WhatsApp-melding bij nieuwe aanvragen', 'ochtendbriefing', 'Wekelijkse AI-controle'],
      ai: ['Bedrijfsprofiel', 'Verkeer analyseren', 'AI laten leren filteren', 'AI-dagoverzicht'],
      koppel: ['Alle koppelingen in één oogopslag', 'Officiële WhatsApp', 'Wegwerpnummer pauzeren', '#wa-pair-card', 'WhatsApp-verbinding testen', 'WhatsApp-groepen koppelen', 'Google Agenda', 'abonnementslink'],
      systeem: ['Back-ups', 'automatisch opruimen', 'Hoe alles werkt'],
    };
    const paneel = $('#settingsPanel');
    const kaarten = $$('#settingsPanel [data-sg]').filter((el) => el.parentElement === paneel);
    const titelVan = (el) => ((el.querySelector('h3') || {}).textContent || '').replace(/\s+/g, ' ').trim();
    const plek = (el) => {
      const titel = titelVan(el).toLowerCase();
      for (const [g] of GROEPEN) {
        const lijst = INDELING[g];
        for (let n = 0; n < lijst.length; n++) {
          const zoek = lijst[n];
          if (zoek[0] === '#' ? el.id === zoek.slice(1) : (titel && titel.includes(zoek.toLowerCase()))) return { g, n };
        }
      }
      return { g: GROEPEN.some(([k]) => k === el.dataset.sg) ? el.dataset.sg : 'systeem', n: 999 };
    };
    const metPlek = kaarten.map((el, i) => ({ el, i, ...plek(el) }));
    const oudeNav = $('#settingsPanel .sg-nav'); if (oudeNav) oudeNav.remove();
    const wrap = document.createElement('div'); wrap.className = 'inst';
    const nav = document.createElement('aside'); nav.className = 'inst-nav';
    nav.innerHTML = `<input id="instZoek" type="search" placeholder="Zoek een instelling…" autocomplete="off" aria-label="Zoek een instelling">
      ${GROEPEN.map(([k, naam, uitleg]) => `<button type="button" class="sg-chip inst-item" data-g="${k}"><strong>${esc(naam)}</strong><span>${esc(uitleg)}</span></button>`).join('')}
      <button type="button" class="sg-chip inst-item inst-alles" data-g="alles"><strong>Alles onder elkaar</strong><span>Elke instelling op één lange pagina</span></button>`;
    const inhoud = document.createElement('div'); inhoud.className = 'inst-inhoud';
    inhoud.innerHTML = '<button type="button" class="btn btn-sm inst-terug" id="instTerug">← Alle instellingen</button><div class="inst-kop"><h3 id="instKop"></h3><div id="instUitleg" class="muted small"></div></div><div id="instLeeg" class="muted" hidden>Geen instelling gevonden. Probeer een ander woord.</div>';
    for (const [k, naam] of GROEPEN) {
      const head = document.createElement('div');
      head.className = 'form-sec inst-groepkop'; head.dataset.sgkop = k; head.textContent = naam; head.hidden = true;
      inhoud.appendChild(head);
      metPlek.filter((x) => x.g === k).sort((a, b) => a.n - b.n || a.i - b.i).forEach((x) => { x.el.dataset.sg = k; inhoud.appendChild(x.el); });
    }
    wrap.appendChild(nav); wrap.appendChild(inhoud); paneel.appendChild(wrap);
  }
  // Eén onderwerp tegelijk. "Alles onder elkaar" toont alles, met kopjes per onderwerp.
  const applySGroup = (g, scroll) => {
    const wrap = $('#settingsPanel .inst');
    const bekend = $$('#settingsPanel .sg-chip').some((c) => c.dataset.g === g);
    if (!bekend) g = 'werk';
    $$('#settingsPanel [data-sg]').forEach((el) => { el.style.display = (g === 'alles' || el.dataset.sg === g) ? '' : 'none'; });
    $$('#settingsPanel .inst-groepkop').forEach((el) => { el.hidden = g !== 'alles'; });
    $$('#settingsPanel .sg-chip').forEach((c) => c.classList.toggle('on', c.dataset.g === g));
    const knop = $(`#settingsPanel .sg-chip[data-g="${g}"]`);
    if ($('#instKop')) $('#instKop').textContent = knop ? knop.querySelector('strong').textContent : '';
    if ($('#instUitleg')) $('#instUitleg').textContent = knop ? knop.querySelector('span').textContent : '';
    if ($('#instLeeg')) $('#instLeeg').hidden = true;
    state._sgroup = g;
    try { localStorage.setItem('ksInstellingenGroep', g); } catch { /* privémodus */ }
    if (scroll) {
      if (wrap) wrap.classList.add('inst-open'); // telefoon: van de lijst naar het onderwerp
      state._instOpen = true;
      const p = $('#settingsPanel'); if (p) p.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  };
  $$('#settingsPanel .sg-chip').forEach((c) => c.onclick = () => { const z = $('#instZoek'); if (z) z.value = ''; applySGroup(c.dataset.g, true); });
  if ($('#instTerug')) $('#instTerug').onclick = () => { const w = $('#settingsPanel .inst'); if (w) w.classList.remove('inst-open'); state._instOpen = false; const z = $('#instZoek'); if (z && z.value) { z.value = ''; applySGroup(localStorage.getItem('ksInstellingenGroep') || 'werk', false); if (w) w.classList.remove('inst-open'); state._instOpen = false; } window.scrollTo(0, 0); };
  // Zoeken door ALLE instellingen: toont de kaarten waar het woord in voorkomt.
  if ($('#instZoek')) $('#instZoek').oninput = () => {
    const q = $('#instZoek').value.trim().toLowerCase();
    const wrap = $('#settingsPanel .inst');
    if (q.length < 2) { applySGroup(state._sgroup || 'werk'); return; }
    let n = 0; const groepenMet = new Set();
    $$('#settingsPanel [data-sg]').forEach((el) => {
      const raak = (el.textContent || '').toLowerCase().includes(q) || [...el.querySelectorAll('input[placeholder], textarea[placeholder]')].some((v) => (v.placeholder || '').toLowerCase().includes(q));
      el.style.display = raak ? '' : 'none'; if (raak) { n++; groepenMet.add(el.dataset.sg); }
    });
    $$('#settingsPanel .inst-groepkop').forEach((el) => { el.hidden = !groepenMet.has(el.dataset.sgkop); });
    $$('#settingsPanel .sg-chip').forEach((c) => c.classList.remove('on'));
    $('#instKop').textContent = `Gevonden: ${n}`; $('#instUitleg').textContent = `Instellingen waarin "${$('#instZoek').value.trim()}" voorkomt`;
    $('#instLeeg').hidden = n > 0;
    if (wrap) wrap.classList.add('inst-open');
  };
  // Opent op het laatst gekozen onderwerp; de eerste keer op "Opdrachten & bord".
  let bewaard = ''; try { bewaard = localStorage.getItem('ksInstellingenGroep') || ''; } catch { /* stil */ }
  applySGroup(state._sgroup || bewaard || 'werk');
  // Na Opslaan wordt dit scherm opnieuw opgebouwd: op de telefoon blijf je dan in het
  // onderwerp waar je was, in plaats van terug te vallen op de lijst.
  if (state._instOpen) { const w = $('#settingsPanel .inst'); if (w) w.classList.add('inst-open'); }

  $('#saveApptMsg').onclick = async () => {
    const appointmentMsg = {
      emailEnabled: $('#ab-email').checked, whatsappEnabled: $('#ab-whatsapp').checked,
      blockHours: Math.max(1, Math.min(8, Number($('#ab-block').value) || 3)),
      emailSubject: $('#ab-subject').value, emailBody: $('#ab-body').value, whatsappBody: $('#ab-wabody').value,
      reminderEnabled: $('#ab-reminder').checked, reminderHours: Number($('#ab-hours').value) || 24,
      reminderEmailSubject: 'Herinnering: uw afspraak — Keyservice', reminderBody: $('#ab-rembody').value,
    };
    try { await api('/api/settings', 'PATCH', { appointmentMsg }); toast('Afspraakberichten opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  // --- Koppelcode (6 aug 2026) ---
  // Opnieuw koppelen kon alleen via de VPS-console: daar valt niets uit te kopiëren en
  // verloopt de code terwijl je je telefoon zoekt. De bridge stuurt hem nu hierheen.
  // Het kaartje blijft onzichtbaar zolang er niets te koppelen valt.
  const pairLaad = async () => {
    const kaart = $('#wa-pair-card');
    if (!kaart) return;
    let p = null;
    try { p = await api('/api/whatsapp/pairing'); } catch { /* niet erg */ }
    // Geen koppeling nodig, óf alleen een QR zonder code: kaartje verbergen. Wij
    // koppelen uitsluitend met de 8-tekens code.
    if (!p || !p.actief || (!p.code && !p.fout)) { kaart.style.display = 'none'; kaart.innerHTML = ''; return; }
    kaart.style.display = '';
    kaart.style.borderLeft = '4px solid var(--accent, #1b4fa8)';
    // QR bewust NIET meer tonen (10 aug): koppelen gaat bij ons altijd via de CODE.
    // Het QR-blok gaf alleen verwarring en duwde de code uit beeld.
    const qrSrc = '';
    kaart.innerHTML = `<h3>${icon('whatsapp', 15)} WhatsApp koppelen</h3>
      ${p.fout ? `<p class="muted small" style="color:var(--danger)">${esc(p.fout)}</p>` : ''}
      ${p.code ? `<p class="muted small">Op de telefoon van het WhatsApp-nummer: <strong>WhatsApp → Instellingen → Gekoppelde apparaten → Apparaat koppelen → Koppelen met telefoonnummer</strong>, en tik deze code in:</p>
        <div id="pair-code" style="font-size:clamp(24px,7vw,34px);font-weight:700;letter-spacing:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;margin:10px 0;word-break:break-all;line-height:1.2">${esc(p.code)}</div>
        <p class="muted small">${p.verlopen ? 'Deze code is waarschijnlijk verlopen — er verschijnt vanzelf een nieuwe.' : `Aangemaakt ${p.seconden}s geleden. Een code is ongeveer 4 minuten geldig.`}</p>` : ''}
      ${qrSrc ? `<p class="muted small" style="margin-top:10px">Of scan deze code met je telefoon:</p>
        <img src="${qrSrc}" alt="QR-code om te koppelen" loading="lazy"
             onerror="this.style.display='none'"
             style="width:min(220px,60vw);height:auto;aspect-ratio:1;background:#fff;padding:8px;border-radius:8px;max-width:100%">` : ''}
      <div style="margin-top:12px"><button class="btn" id="pair-refresh">Verversen</button></div>`;
    const knop = $('#pair-refresh');
    if (knop) knop.onclick = pairLaad;
  };

  const wtRender = (items) => {
    // EERLIJKE STATUS (10 aug). "verstuurd ✓" betekende bij de officiële route alleen
    // dat Meta het bericht had aangenomen — niet dat de klant het kreeg. Dat verschil
    // moet zichtbaar zijn, anders denk je dat een bericht aankwam terwijl dat niet zo is.
    const chip = (i) => {
      if (i.status === 'queued') return '<span class="inv-st verzonden">wachtrij</span>';
      if (i.status === 'failed') return '<span class="inv-st verlopen">MISLUKT</span>';
      if (i.status !== 'sent') return esc(i.status);
      const r = String(i.lastResult || '');
      if (/gelezen/i.test(r)) return '<span class="inv-st betaald">gelezen ✓✓</span>';
      if (/afgeleverd/i.test(r)) return '<span class="inv-st betaald">afgeleverd ✓</span>';
      if (/geen bezorgbevestiging/i.test(r)) return '<span class="inv-st verzonden" title="Meta nam hem aan maar heeft de bezorging nooit bevestigd">verstuurd (onbevestigd)</span>';
      if (/wacht op bezorgbevestiging|aangenomen/i.test(r)) return '<span class="inv-st verzonden" title="Meta heeft hem aangenomen; bezorging nog niet bevestigd">onderweg…</span>';
      return '<span class="inv-st betaald">verstuurd ✓</span>';
    };
    // Ligt de bridge stil terwijl er wachtrij-items zijn? Zeg dat er dan gewoon bij —
    // een neutrale "wachtrij"-chip wekt anders de indruk dat het vanzelf goedkomt.
    const bridgeStil = window._waBridgeOnline === false && items.some((i) => i.status === 'queued');
    const stilBalk = bridgeStil ? '<div class="muted small" style="color:var(--danger);margin-bottom:6px">De bridge (wegwerpnummer) ligt stil — wachtrij-items voor groepen versturen nu niet. Koppel de bridge op de VPS opnieuw.</div>' : '';
    $('#wt-status').innerHTML = stilBalk + (items.length ? `<table><thead><tr><th>Tijd</th><th>Naar</th><th>Status</th><th>Door</th></tr></thead><tbody>${items.map((i) => `<tr><td class="muted small">${esc(fmtDate(i.createdAt))}</td><td>${esc(i.to)}</td><td>${chip(i)}${i.lastResult ? `<div class="muted small">${esc(i.lastResult)}</div>` : ''}</td><td class="muted small">${esc(i.by)}</td></tr>`).join('')}</tbody></table>` : '<span class="muted small">Nog geen berichten in de wachtrij.</span>');
  };

  // --- Groep-koppelingen (id -> naam) ---
  const gaRow = (a = {}) => `<div class="ga-row" style="display:flex;gap:8px;margin-bottom:6px;align-items:center">
    <input class="ga-id" placeholder="groep-nummer (bv. 120363177872957422)" value="${esc(a.id || '')}" style="flex:1">
    <span class="muted">→</span>
    <input class="ga-name" placeholder="naam (bv. Raf breda)" value="${esc(a.name || '')}" style="flex:1">
    <button type="button" class="btn btn-sm ga-del" title="Weg">${icon('x', 13)}</button></div>`;
  const gaBindDel = () => $$('#ga-rows .ga-del').forEach((b) => b.onclick = () => b.closest('.ga-row').remove());
  const gaRender = (aliases) => { $('#ga-rows').innerHTML = (aliases && aliases.length ? aliases : [{}]).map(gaRow).join(''); gaBindDel(); };
  gaRender(s.groupAliases || []);
  $('#ga-add').onclick = () => { $('#ga-rows').insertAdjacentHTML('beforeend', gaRow()); gaBindDel(); };
  $('#ga-save').onclick = async () => {
    const groupAliases = $$('#ga-rows .ga-row').map((r) => ({ id: $('.ga-id', r).value.trim(), name: $('.ga-name', r).value.trim() })).filter((a) => a.id && a.name);
    try { await api('/api/settings', 'PATCH', { groupAliases }); toast('Groep-koppelingen opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  // Toon recent geziene groepen (vooral "groep <id>" zonder naam) zodat je makkelijk kunt koppelen.
  api('/api/whatsapp/seen-groups').then((groups) => {
    const el = $('#ga-seen'); if (!el) return;
    const unnamed = (groups || []).filter((g) => g.isIdOnly && !g.aliasName);
    if (!groups || !groups.length) { el.innerHTML = '<span class="muted">Nog geen WhatsApp-groepen gezien.</span>'; return; }
    el.innerHTML = '<div class="muted" style="margin-bottom:4px">Recent geziene groepen:</div>' + groups.slice(0, 8).map((g) => {
      const digits = g.digits;
      const label = g.aliasName ? `<span style="color:var(--ok)">✓ ${esc(g.aliasName)}</span>` : (g.isIdOnly ? `<span style="color:var(--danger)">nog niet gekoppeld</span>` : '');
      return `<div style="display:flex;align-items:center;gap:8px;padding:2px 0"><code style="font-size:11px">${esc(g.group.length > 30 ? g.group.slice(0, 28) + '…' : g.group)}</code> ${label} ${g.isIdOnly && !g.aliasName ? `<button type="button" class="btn btn-sm ga-quick" data-id="${esc(digits)}">koppel</button>` : ''}</div>`;
    }).join('');
    $$('#ga-seen .ga-quick').forEach((b) => b.onclick = () => { $('#ga-rows').insertAdjacentHTML('beforeend', gaRow({ id: b.dataset.id })); gaBindDel(); const rows = $$('#ga-rows .ga-row'); rows[rows.length - 1]?.querySelector('.ga-name')?.focus(); });
  }).catch(() => {});
  const wtLoad = async () => { try { wtRender(await api('/api/whatsapp/outbox-status')); } catch { /* stil */ } };
  wtLoad();
  // Koppelcode meteen tonen, en elke 15 seconden bijwerken zolang dit scherm openstaat —
  // een code is maar een paar minuten geldig, dus verversen moet vanzelf gaan.
  pairLaad();
  if (window._pairTimer) clearInterval(window._pairTimer);
  // Alleen zolang Instellingen écht in beeld is (28 sep 2026): showView stopt de timer
  // bij het verlaten; deze check is het vangnet.
  window._pairTimer = setInterval(() => { if ($('#wa-pair-card') && state.view === 'settings' && !document.hidden) pairLaad(); else if (state.view !== 'settings') { clearInterval(window._pairTimer); window._pairTimer = null; } }, 15000);
  $('#wt-refresh').onclick = wtLoad;
  $('#wt-send').onclick = async () => {
    const phone = $('#wt-phone').value.trim();
    if (!phone) return toast('Vul eerst een telefoonnummer in', true);
    try {
      await api('/api/whatsapp/test', 'POST', { phone });
      toast('Testbericht klaargezet — het gaat binnen ~20 sec via het officiële nummer');
      await wtLoad();
      setTimeout(wtLoad, 25000); setTimeout(wtLoad, 60000); // na de verzendronde (elke 20 s) nog eens verversen
    } catch (err) { toast(err.message, true); }
  };
  $('#saveOnderweg').onclick = async () => {
    const onderwegMsg = { emailSubject: $('#ow-subject').value, emailBody: $('#ow-body').value, whatsappBody: $('#ow-wabody').value };
    try { await api('/api/settings', 'PATCH', { onderwegMsg }); toast('Onderweg-bericht opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  if ($('#saveTrustpilot')) $('#saveTrustpilot').onclick = async () => {
    const trustpilot = { bcc: $('#tp-bcc').value.trim(), bccSchuifpui: $('#tp-bcc-schuif') ? $('#tp-bcc-schuif').value.trim() : '', standaardAan: $('#tp-standaard').checked, subject: $('#tp-subject').value, body: $('#tp-body').value };
    if (trustpilot.bcc && !/^[^@\s]+@invite\.trustpilot\.com$/i.test(trustpilot.bcc)) return toast('Dit is geen Trustpilot-adres — het moet eindigen op @invite.trustpilot.com', true);
    try { await api('/api/settings', 'PATCH', { trustpilot }); toast(trustpilot.bcc ? 'Trustpilot opgeslagen' : 'Trustpilot uitgezet (geen adres)'); if (typeof refreshMeta === 'function') refreshMeta(); } catch (err) { toast(err.message, true); }
  };
  $('#saveReview').onclick = async () => {
    const reviewRequest = { enabled: $('#rr-enabled').checked, link: $('#rr-link').value.trim(), linkSchuifpui: $('#rr-link-schuif') ? $('#rr-link-schuif').value.trim() : '', delayHours: Number($('#rr-hours').value) || 24, subject: $('#rr-subject').value, body: $('#rr-body').value };
    if (reviewRequest.enabled && !reviewRequest.link) return toast('Vul eerst de review-link in', true);
    try { await api('/api/settings', 'PATCH', { reviewRequest }); toast('Review-verzoek opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveProfile').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { companyProfile: $('#companyProfile').value }); toast('Bedrijfsprofiel opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveWaGroups').onclick = async () => {
    try {
      await api('/api/settings', 'PATCH', { whatsappOrderGroups: $('#waOrderGroups').value }); toast('WhatsApp opdracht-groepen opgeslagen');
      // Hetzelfde gegeven staat ook in het blok "Automatisch naar monteur": dat veld bijwerken,
      // anders zet een latere Opslaan daar stil de OUDE groepen terug.
      const tweede = $('#md-ordergroups'); if (tweede) { tweede.value = $('#waOrderGroups').value; tweede.defaultValue = tweede.value; _instBegin.delete(tweede); tweede.dispatchEvent(new Event('input')); }
    }
    catch (err) { toast(err.message, true); }
  };
  if ($('#saveTussenpersonen')) $('#saveTussenpersonen').onclick = (e) => eenKeer(e.currentTarget, async () => {
    try { await api('/api/settings', 'PATCH', { tussenpersonen: $('#tussenpersonen').value.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean) }); toast('Lijst opgeslagen'); }
    catch (err) { toast(err.message, true); }
  });
  $('#saveEmailFilters').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { emailFilters: $('#emailFilters').value }); toast('E-mailfilter opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  const acLees = () => ({ enabled: $('#ac-enabled').checked, days: Number($('#ac-days').value) || 30, doneDays: Math.max(0, Number($('#ac-done').value) || 0), intervalDays: Number($('#ac-interval').value) || 3, mediaOnly: true });
  $('#saveAttCleanup').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { attachmentCleanup: acLees() }); toast('Opschoning opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#runAttCleanup').onclick = async () => {
    const c = acLees();
    if (!confirm(`Nu opruimen met deze instellingen? Foto's en filmpjes van afgeronde/geannuleerde opdrachten (ouder dan ${c.doneDays} dagen) en alles ouder dan ${c.days} dagen worden definitief verwijderd.`)) return;
    const b = $('#runAttCleanup'); b.disabled = true; b.textContent = 'Bezig…';
    try {
      await api('/api/settings', 'PATCH', { attachmentCleanup: c });
      const r = await api('/api/attachments/cleanup-run', 'POST', {});
      toast(`${r.removed} foto('s)/filmpje(s) opgeruimd — ${r.echtWeg} bestand(en) van schijf`);
      loadSettings();
    } catch (err) { toast(err.message, true); b.disabled = false; b.textContent = 'Nu opruimen'; }
  };
  $('#openAttMgr').onclick = openAttachmentManager;
  laadSigPerUser();
  laadKoppelOverzicht('#koppelOverzicht');
  laadFormulierStatus();
  $('#saveSignature').onclick = async () => {
    const htmlSignature = {
      enabled: $('#hs-enabled').checked,
      name: $('#hs-name').value, role: $('#hs-role').value, tagline: $('#hs-tagline').value,
      phone: $('#hs-phone').value, email: $('#hs-email').value, website: $('#hs-website').value,
    };
    try { await api('/api/settings', 'PATCH', { emailSignature: $('#emailSignature').value, htmlSignature }); await refreshMeta(); toast('Handtekening opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveInvoiceSettings').onclick = async () => {
    const invoiceSettings = {
      companyName: $('#is-name').value, phone: $('#is-phone').value, address: $('#is-address').value,
      website: $('#is-web').value, kvk: $('#is-kvk').value, btwNr: $('#is-btwnr').value,
      iban: $('#is-iban').value, bic: $('#is-bic').value, email: $('#is-email').value,
      paymentDays: Number($('#is-days').value) || 7, btwPct: Number($('#is-btw').value),
      warranty: $('#is-warranty').value, legal: $('#is-legal').value, footer: $('#is-footer').value,
      autoRemind: $('#is-autoremind').checked,
      remindAfterDays: Number($('#is-remind-after').value) || 3,
      remindRepeatDays: Number($('#is-remind-repeat').value) || 7,
      remindMax: Number($('#is-remind-max').value) || 2,
      autoInvoiceOnAccept: $('#is-autofactuur').checked,
      standaardBetaald: $('#is-standaardbetaald').checked,
      autoQuoteFollowup: $('#is-autoquote').checked,
      quoteFollowupAfterDays: Number($('#is-quote-after').value) || 3,
    };
    try { await api('/api/settings', 'PATCH', { invoiceSettings }); toast('Factuurgegevens opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  // Prijslijst: rijen toevoegen/weghalen + opslaan.
  const bindPl = () => $$('#plRows .pl-del').forEach((b) => b.onclick = () => b.closest('.pl-row').remove());
  bindPl();
  $('#plAdd').onclick = () => { $('#plRows').insertAdjacentHTML('beforeend', `<div class="pl-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center"><input class="pl-desc" placeholder="Omschrijving" style="flex:3"><input class="pl-price" type="number" min="0" step="0.01" value="0" style="width:110px" title="Prijs excl. btw"><button type="button" class="btn btn-sm pl-del">${icon('x', 12)}</button></div>`); bindPl(); };
  $('#savePriceList').onclick = async () => {
    const priceList = $$('#plRows .pl-row').map((r) => ({ description: $('.pl-desc', r).value, priceExcl: Number($('.pl-price', r).value) || 0 })).filter((p) => p.description);
    try {
      const r = await api('/api/settings', 'PATCH', { priceList });
      const sy = r?.priceSync;
      toast(sy ? `Prijslijst opgeslagen — ${sy.changed} regel(s) in pakketten meegewijzigd (${sy.bundles.join(', ')})` : 'Prijslijst opgeslagen');
    }
    catch (err) { toast(err.message, true); }
  };
  // Pakketten (bundels) beheren in Instellingen.
  const bnLineRow = () => `<div class="bn-line" style="display:flex;gap:6px;margin-bottom:4px;align-items:center"><input class="bnl-desc" placeholder="Omschrijving" style="flex:3"><input class="bnl-qty" type="number" min="0" step="1" value="1" style="width:60px" title="Aantal"><input class="bnl-price" type="number" min="0" step="0.01" value="0" style="width:96px" title="Prijs excl. btw"><button type="button" class="btn btn-sm bnl-del">${icon('x', 12)}</button></div>`;
  const bindBn = () => {
    $$('#bnRows .bn-del').forEach((b) => b.onclick = () => b.closest('.bn-block').remove());
    $$('#bnRows .bnl-del').forEach((b) => b.onclick = () => b.closest('.bn-line').remove());
    $$('#bnRows .bnl-add').forEach((b) => b.onclick = () => { b.closest('.bn-block').querySelector('.bn-lines').insertAdjacentHTML('beforeend', bnLineRow()); bindBn(); });
  };
  bindBn();
  if ($('#bnAdd')) $('#bnAdd').onclick = () => { $('#bnRows').insertAdjacentHTML('beforeend', `<div class="bn-block" style="border:1px solid var(--line-soft,#e5e7eb);border-radius:8px;padding:10px;margin-bottom:10px"><div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><input class="bn-name" placeholder="Naam van het pakket" style="flex:3;font-weight:600"><button type="button" class="btn btn-sm bn-del">${icon('trash', 12)}</button></div><div class="bn-lines">${bnLineRow()}</div><button type="button" class="btn btn-sm bnl-add">+ Regel</button></div>`); bindBn(); };
  if ($('#saveBundles')) $('#saveBundles').onclick = async () => {
    const priceBundles = $$('#bnRows .bn-block').map((blk) => ({
      id: blk.dataset.id || '',
      name: $('.bn-name', blk).value,
      lines: $$('.bn-line', blk).map((r) => ({ description: $('.bnl-desc', r).value, qty: Number($('.bnl-qty', r).value) || 1, priceExcl: Number($('.bnl-price', r).value) || 0 })).filter((l) => l.description),
    })).filter((b) => b.name && b.lines.length);
    try { await api('/api/settings', 'PATCH', { priceBundles }); toast('Pakketten opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveCrmAlerts').onclick = async () => {
    const crmAlerts = { enabled: $('#ca-enabled').checked, group: $('#ca-group').value, phone: $('#ca-phone').value, notifyReplies: $('#ca-replies').checked };
    try { await api('/api/settings', 'PATCH', { crmAlerts }); toast('WhatsApp-meldingen opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveAutoMerge').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { autoMergeWindowHours: Number($('#amw-hours').value) }); toast('Samenvoeg-venster opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  if ($('#saveDrsRapport')) $('#saveDrsRapport').onclick = async () => {
    const kopjes = $$('#dr-kopjes input').filter((x) => x.checked).map((x) => x.value);
    if (!kopjes.length) return toast('Kies minstens één kopje', true);
    try {
      const r = await api('/api/drs-rapport/instellingen', 'POST', { kopjes, herinnering: $('#dr-herinnering').checked, herinneringUur: Number($('#dr-uur').value), afzenders: $('#dr-afzenders').value, emailAfzenders: $('#dr-email').value });
      if (state.meta?.drsRapport) state.meta.drsRapport.kopjes = r.kopjes;
      try { localStorage.removeItem(DRS_KOPJES_OPSLAG); localStorage.removeItem('ksDrsKopjes'); } catch { /* geen opslag */ }
      if (state._drs) state._drs.kopjes = null;
      toast('DRS-rapport-instellingen opgeslagen');
    } catch (err) { toast(err.message, true); }
  };
  $('#saveWachtOpAntwoord').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { wachtOpAntwoordDagen: Number($('#woa-dagen').value) }); toast('Termijn "Wacht op antwoord" opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#testAiModellen').onclick = async () => {
    const btn = $('#testAiModellen'); const box = $('#aiModelTest');
    btn.disabled = true; const oud = btn.innerHTML; btn.textContent = 'Testen…';
    box.textContent = 'Elk model krijgt één korte vraag…';
    try {
      const r = await api('/api/ai/modeltest', 'POST', {});
      box.innerHTML = `<table class="ai-modeltest"><tbody>${(r.modellen || []).map((m) => `<tr>
        <td>${m.ok ? '<span class="inv-st betaald">werkt ✓</span>' : '<span class="inv-st verlopen">werkt niet</span>'}</td>
        <td><strong>${esc(m.naam || m.model)}</strong><div class="muted small">${esc(m.rol)}</div></td>
        <td class="muted small">${m.ok ? `${(m.ms / 1000).toFixed(1).replace('.', ',')} s` : `${esc(m.fout || '')}${m.terugval && m.terugval.length ? `<br>Geen probleem: het CRM gebruikt dan automatisch ${esc(m.terugval.map(modelNaam).join(' of '))}.` : ''}`}</td>
      </tr>`).join('')}</tbody></table>`;
    } catch (err) { box.innerHTML = `<span class="error">${esc(err.message)}</span>`; }
    finally { btn.disabled = false; btn.innerHTML = oud; }
  };
  $('#saveOvModel').onclick = async () => {
    try { await api('/api/settings', 'PATCH', { aiOverviewModel: $('#ov-model').value }); toast('AI-dagoverzicht-instelling opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveMorningBrief').onclick = async () => {
    const morningBriefing = {
      enabled: $('#mb-enabled').checked,
      hour: Number($('#mb-hour').value),
      weekdaysOnly: $('#mb-weekdays').checked,
      channel: $('#mb-channel').value,
      email: $('#mb-email').value.trim(),
      tone: $('#mb-tone').value,
    };
    try { await api('/api/settings', 'PATCH', { morningBriefing }); toast('Ochtendbriefing opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#testMorningBrief').onclick = async () => {
    const btn = $('#testMorningBrief');
    btn.disabled = true; const old = btn.textContent; btn.textContent = 'Versturen…';
    try {
      // Eerst opslaan wat er nu staat, zodat de test de zichtbare instellingen gebruikt.
      const morningBriefing = { enabled: $('#mb-enabled').checked, hour: Number($('#mb-hour').value), weekdaysOnly: $('#mb-weekdays').checked, channel: $('#mb-channel').value, email: $('#mb-email').value.trim(), tone: $('#mb-tone').value };
      await api('/api/settings', 'PATCH', { morningBriefing });
      const r = await api('/api/morning-briefing/test', 'POST', {});
      toast(`Test-briefing verstuurd via ${(r.via || []).map((v) => v === 'whatsapp' ? 'WhatsApp' : 'e-mail').join(' + ')}`);
    } catch (err) { toast(err.message, true); }
    finally { btn.disabled = false; btn.textContent = old; }
  };
  if ($('#wa-pause')) $('#wa-pause').onchange = async () => {
    const aan = $('#wa-pause').checked;
    try { await api('/api/settings', 'PATCH', { whatsappPaused: aan }); toast(aan ? 'WhatsApp-verzending GEPAUZEERD — er gaat niets meer uit' : 'Pauze eraf — wachtrij gaat weer lopen'); }
    catch (err) { toast(`NIET opgeslagen: ${err.message}`, true); const el = $('#wa-pause'); if (el) el.checked = !aan; }   // schakelaar mag nooit iets anders tonen dan de echte stand
  };
  if ($('#wa-cloud-send')) $('#wa-cloud-send').onchange = async () => {
    const aan = $('#wa-cloud-send').checked;
    if (!aan && !confirm('WhatsApp naar klanten uitzetten?\n\nEr gaat dan geen enkel WhatsApp-bericht meer naar klanten: geen facturen, bevestigingen, herinneringen of antwoorden. Het wegwerpnummer neemt dit NIET over. E-mail blijft werken.')) { $('#wa-cloud-send').checked = true; return; }
    try { await api('/api/settings', 'PATCH', { whatsappCloudSend: aan }); toast(aan ? 'Klanten krijgen weer WhatsApp via het officiële nummer' : 'UIT: er gaat nu geen WhatsApp naar klanten', !aan); }
    catch (err) { toast(`NIET opgeslagen: ${err.message}`, true); const el = $('#wa-cloud-send'); if (el) el.checked = !aan; }
  };
  if ($('#wa-cloud-test')) $('#wa-cloud-test').onclick = async () => {
    const uit = $('#wa-cloud-testout');
    uit.innerHTML = '<span class="muted small">Bezig met controleren bij Meta…</span>';
    try {
      const r = await api('/api/whatsapp/cloud-test', 'POST');
      const vink = (aan, label) => `<div class="muted small">${aan ? '✓' : '✗'} ${esc(label)}</div>`;
      uit.innerHTML = `<div class="info-card" style="padding:10px;border-left:4px solid ${r.ok ? 'var(--ok,#10b981)' : 'var(--danger)'}">
        <strong>${r.ok ? 'Koppeling werkt' : 'Koppeling werkt nog niet'}</strong>
        <p class="muted small" style="margin:6px 0">${esc(r.uitleg || '')}</p>
        ${vink(r.token, 'WHATSAPP_CLOUD_TOKEN in Render')}
        ${vink(r.phoneId, 'WHATSAPP_PHONE_ID in Render')}
        ${vink(r.appSecret, 'WHATSAPP_APP_SECRET in Render (nodig om berichten te ONTVANGEN)')}
        ${(r.abonnement || []).map((ab) => `<div class="muted small" style="margin-top:4px">${/GEREPAREERD|stond al goed/.test(ab.status) ? '✓' : '✗'} Ontvangst-abonnement account ${esc(String(ab.account))}: ${esc(ab.status)}</div>`).join('')}
        ${r.kwaliteit ? `<div class="muted small" style="margin-top:4px">Kwaliteitsscore bij Meta: ${esc(r.kwaliteit)}</div>` : ''}
      </div>`;
    } catch (err) { uit.innerHTML = `<span class="error small">${esc(err.message)}</span>`; }
  };
  // Akkoordknop in offertes (27 nov 2026): de schakelaar bewaart zichzelf.
  if ($('#akkoord-aan')) $('#akkoord-aan').onchange = async () => {
    const el = $('#akkoord-aan'); const aan = el.checked;
    try {
      const r = await api('/api/offerte-akkoord/instelling', 'POST', { aan });
      const u = $('#akkoord-uitleg'); if (u) u.textContent = r.aan ? 'Aan: nieuwe offertes en herinneringen krijgen de knop.' : 'Uit: offertes gaan zonder knop, zoals altijd.';
      toast(r.aan ? 'Akkoordknop staat aan' : 'Akkoordknop staat uit');
    } catch (err) { toast(`NIET opgeslagen: ${err.message}`, true); el.checked = !aan; }
  };
  // E-mailcampagnes: proefmail aan jezelf en de aan/uit-knop (alleen de beheerder).
  if ($('#cmp-proef-btn')) $('#cmp-proef-btn').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const naar = ($('#cmp-proef-naar').value || '').trim();
    if (!naar) { toast('Vul het e-mailadres in waar de proefmail naartoe moet', true); $('#cmp-proef-naar').focus(); return; }
    try { await api('/api/campagnes/proefmail', 'POST', { naar }); toast(`Proefmail verstuurd naar ${naar} — kijk in je mailbox (ook op je telefoon)`); }
    catch (err) { toast(err.message, true); }
  });
  if ($('#cmp-aan')) $('#cmp-aan').onchange = async () => {
    const el = $('#cmp-aan'); const aan = el.checked;
    if (aan && !confirm('Campagnes aanzetten?\n\nHet menu Campagnes verschijnt bij de beheerder en de assistente. Er gaat nog steeds niets uit zonder dat iemand zelf op versturen klikt.')) { el.checked = false; return; }
    try {
      const r = await api('/api/campagnes/aan', 'POST', { aan });
      if (state.meta) state.meta.campagnes = !!r.aan;
      toonCampagnesMenu();
      const u = $('#cmp-aan-uitleg'); if (u) u.textContent = r.aan ? 'Aan: het menu Campagnes staat onder Klanten & geld (beheerder en assistente).' : 'Uit: het menu Campagnes is verborgen en er wordt niets verstuurd.';
      toast(r.aan ? 'Campagnes staan aan' : 'Campagnes staan uit');
    } catch (err) { toast(`NIET opgeslagen: ${err.message}`, true); el.checked = !aan; }
  };
  // Een knop per automatisch WhatsApp-bericht: omzetten = meteen bewaard; mislukt = knop terug.
  $$('[data-wa-auto]').forEach((el) => { el.onchange = async () => {
    const soort = el.dataset.waAuto; const aan = el.checked;
    try {
      const r = await api('/api/whatsapp/automatisch', 'POST', { soort, aan });
      waAutoToon(r.stand);
      toast(`${el.closest('label')?.querySelector('strong')?.textContent || 'Bericht'} via WhatsApp: ${aan ? 'aan' : 'uit'}`);
    } catch (err) { toast(`NIET opgeslagen: ${err.message}`, true); el.checked = !aan; }
  }; });
  if ($('#wa-cloud-template')) $('#wa-cloud-template').onchange = async () => {
    try { await api('/api/settings', 'PATCH', { whatsappCloudTemplate: $('#wa-cloud-template').value.trim() }); toast('Sjabloonnaam opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveWeeklyCheck').onclick = async () => {
    const weeklyAiCheck = { enabled: $('#wc-enabled').checked, hour: Number($('#wc-hour').value) };
    try { await api('/api/settings', 'PATCH', { weeklyAiCheck }); toast('Wekelijkse controle opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#testWeeklyCheck').onclick = async () => {
    const btn = $('#testWeeklyCheck');
    btn.disabled = true; const old = btn.textContent; btn.textContent = 'Controleren…';
    try {
      const r = await api('/api/weekly-check/test', 'POST', {});
      toast(`Test-controle (${r.findings ?? 0} bevinding(en)) verstuurd via ${(r.via || []).map((v) => v === 'whatsapp' ? 'WhatsApp' : 'e-mail').join(' + ')}`);
    } catch (err) { toast(err.message, true); }
    finally { btn.disabled = false; btn.textContent = old; }
  };
  $$('.tm-send').forEach((btn) => btn.onclick = async () => {
    const to = ($('#tm-to')?.value || '').trim();
    if (!to) { toast('Vul eerst een e-mailadres in', true); $('#tm-to')?.focus(); return; }
    const type = btn.dataset.type;
    btn.disabled = true; const old = btn.textContent; btn.textContent = 'Versturen…';
    try { await api('/api/test-mail', 'POST', { to, type }); toast(`Testmail (${old}) verstuurd naar ${to} — check ook je spam`); }
    catch (err) { toast(err.message, true); }
    finally { btn.disabled = false; btn.textContent = old; }
  });
  $('#saveAutoReply').onclick = async () => {
    const autoReply = { enabled: $('#ar-enabled').checked, subject: $('#ar-subject').value, body: $('#ar-body').value, disclaimer: $('#ar-disclaimer')?.value ?? '', whatsappEnabled: !!$('#ar-wa-enabled')?.checked, whatsappBody: $('#ar-wa-body')?.value ?? '' };
    try { await api('/api/settings', 'PATCH', { autoReply }); toast('Ontvangstbevestiging opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#saveBackupMail').onclick = async () => {
    const backupMail = { enabled: $('#bm-enabled').checked, email: $('#bm-email').value.trim(), hour: Number($('#bm-hour').value), frequentie: $('#bm-freq').value };
    if (backupMail.enabled && !backupMail.email) return toast('Vul een e-mailadres in', true);
    try { await api('/api/settings', 'PATCH', { backupMail }); toast('Back-up-mail opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#testBackupMail').onclick = async () => {
    const email = $('#bm-email').value.trim();
    if (!email) return toast('Vul eerst een e-mailadres in', true);
    const btn = $('#testBackupMail'); btn.disabled = true; btn.textContent = 'Versturen…';
    try { const r = await api('/api/backup/mail', 'POST', { email }); toast(`Back-up verstuurd naar ${r.to}`); }
    catch (err) { toast(err.message, true); }
    btn.disabled = false; btn.textContent = 'Stuur nu een testmail';
  };
  $('#saveFollowUp').onclick = async () => {
    const followUp = { emailEnabled: $('#fu-email').checked, whatsappEnabled: $('#fu-whatsapp').checked, days: Number($('#fu-days').value) || 3, emailSubject: $('#fu-emailSubject').value, emailBody: $('#fu-emailBody').value, whatsappBody: $('#fu-whatsappBody').value, noReplyEnabled: $('#fu-noreply').checked, noReplyDays: Number($('#fu-noReplyDays').value) || 3, noReplyEmailSubject: $('#fu-noReplySubject').value, noReplyEmailBody: $('#fu-noReplyBody').value };
    try { await api('/api/settings', 'PATCH', { followUp }); toast('Follow-up opgeslagen'); }
    catch (err) { toast(err.message, true); }
  };
  $('#copyCalUrl')?.addEventListener('click', async () => {
    const v = $('#calUrl').value;
    try { await navigator.clipboard.writeText(v); toast('Agenda-link gekopieerd'); }
    catch { $('#calUrl').select(); if (document.execCommand('copy')) toast('Agenda-link gekopieerd'); else toast('Kopiëren lukt hier niet — de link is geselecteerd, kopieer hem zelf (lang drukken → Kopieer)', true); }
  });

  // Google Agenda 2-weg: status, verbinden, standaardagenda, loskoppelen.
  const loadGoogle = async () => {
    const box = $('#googlePanel'); if (!box) return;
    let g; try { g = await api('/api/google/status'); } catch { box.innerHTML = '<span class="error">Status ophalen mislukt.</span>'; return; }
    if (!g.configured) {
      box.innerHTML = `<div class="error">Nog niet ingesteld op de server. Voeg <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code> en <code>APP_URL</code> toe op Render. Vraag het stappenplan op.</div>`;
      return;
    }
    if (!g.connected) {
      // "Blijft ontkoppelen": als Google er meermaals met ~een week ertussen uit gooit,
      // is dat de 7-dagen-limiet van een app die nog op Testing staat. Dan tonen we de
      // ECHTE oplossing i.p.v. alleen een verbind-knop waarmee je in een lus blijft.
      const uitlegTesting = `
        <div class="info-card" style="border-left:4px solid var(--danger);margin:10px 0;padding:12px">
          <strong>Waarom dit steeds opnieuw gebeurt${g.disconnectCount ? ` (${g.disconnectCount}x)` : ''}</strong>
          <p class="muted small" style="margin:6px 0">Jullie Google-app staat nog op <strong>"Testing"</strong>. Google trekt de toegang dan automatisch na <strong>7 dagen</strong> in — hoe vaak je ook opnieuw koppelt. Dit ligt niet aan het CRM.</p>
          <p class="muted small" style="margin:6px 0"><strong>Definitieve oplossing (eenmalig, 2 minuten):</strong></p>
          <ol class="muted small" style="margin:6px 0 0;padding-left:18px">
            <li>Ga naar <a href="https://console.cloud.google.com/apis/credentials/consent" target="_blank" rel="noopener">console.cloud.google.com → OAuth consent screen</a></li>
            <li>Kies bovenaan hetzelfde project als waarmee je de koppeling hebt gemaakt</li>
            <li>Staat er <em>Publishing status: Testing</em>? Klik dan op <strong>PUBLISH APP</strong> → bevestigen (<em>In production</em>)</li>
            <li>Kom hier terug en verbind nog één keer opnieuw — daarna blijft hij staan</li>
          </ol>
          <p class="muted small" style="margin:8px 0 0">Een waarschuwing "niet-geverifieerde app" is normaal en onschadelijk: je bent zelf de eigenaar. Klik "Geavanceerd → doorgaan".</p>
        </div>`;
      box.innerHTML = `<div style="margin-bottom:10px">Status: <strong style="color:var(--danger)">niet verbonden</strong>${g.disconnectReason ? ` — ${esc(g.disconnectReason)}` : ''}</div>
        ${g.testingVermoeden ? uitlegTesting : ''}
        <a class="btn btn-primary" href="/api/google/auth">${icon('calendar', 14)} Verbind Google Agenda</a>
        ${!g.testingVermoeden && g.disconnectCount >= 1 ? `<p class="muted small" style="margin-top:10px">Gaat de koppeling er vaker uit? Controleer of jullie Google-app op <strong>"In production"</strong> staat — op "Testing" trekt Google de toegang elke 7 dagen in. Zie <a href="https://console.cloud.google.com/apis/credentials/consent" target="_blank" rel="noopener">OAuth consent screen</a>.</p>` : ''}`;
      return;
    }
    const opts = (g.calendars || []).map((c) => `<option value="${esc(c.id)}" ${c.id === g.defaultCalendarId ? 'selected' : ''}>${esc(c.name)}${c.primary ? ' (hoofd)' : ''}</option>`).join('');
    box.innerHTML = `
      <div style="margin-bottom:8px">Status: <strong style="color:var(--ok,#10b981)">verbonden</strong>${g.email ? ` — ${esc(g.email)}` : ''}</div>
      ${g.error ? `<div class="error small">Let op: ${esc(g.error)}</div>` : ''}
      <label style="display:block;margin:8px 0">Standaardagenda (voor opdrachten zonder gekoppelde monteur)
        <select id="g-defcal" style="margin-top:4px">${opts || '<option value="primary">primary</option>'}</select></label>
      <label style="display:block;margin:12px 0 0">Welke afspraken gaan naar Google Agenda?
        <select id="g-mode" style="margin-top:4px">
          <option value="alles">Alle afspraken</option>
          <option value="monteurs">Alleen van gekozen monteurs</option>
          <option value="schuifpui">Alleen schuifpui-klussen</option>
          <option value="monteurs+schuifpui">Gekozen monteurs én schuifpui-klussen</option>
        </select></label>
      <div id="g-mont-wrap" hidden style="margin-top:8px">
        <div class="muted small" style="margin-bottom:4px">Van welke monteurs?</div>
        <div id="g-monteurs" style="display:flex;flex-wrap:wrap;gap:10px"></div>
      </div>
      <p class="muted small" style="margin:6px 0 0">Stond eerder vast op "alleen Abdel of schuifpui" — daardoor kwam de ene afspraak er wel in en de andere niet.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn btn-sm btn-primary" id="g-savemode">Keuze opslaan</button>
        <button class="btn btn-sm" id="g-savecal">Standaardagenda opslaan</button>
        <button class="btn btn-sm" id="g-syncnow">Controleer &amp; herstel nu</button>
        <a class="btn btn-sm" href="/api/google/auth">Opnieuw verbinden</a>
        <button class="btn btn-sm btn-danger" id="g-disconnect">Loskoppelen</button>
      </div>
      <div id="g-syncresult" style="margin-top:10px"></div>
      <p class="muted small" style="margin-top:8px">Tip: maak in Google Agenda per monteur een aparte agenda (of deel hun agenda met dit account) en koppel die bij <strong>Monteurs → monteur bewerken</strong>.</p>`;
    // Sync-regel invullen en opslaan.
    const gs = (await api('/api/settings').catch(() => ({}))).googleSync || { mode: 'alles', monteurIds: [] };
    $('#g-mode').value = gs.mode || 'alles';
    const monteurs = state.monteurs || [];
    $('#g-monteurs').innerHTML = monteurs.map((m) => `<label style="display:flex;align-items:center;gap:6px;font-size:14px"><input type="checkbox" class="g-mont" value="${esc(m.id)}" style="width:auto"${(gs.monteurIds || []).includes(m.id) ? ' checked' : ''}> ${esc(m.name)}</label>`).join('') || '<span class="muted small">Nog geen monteurs</span>';
    const toonMont = () => { $('#g-mont-wrap').hidden = !String($('#g-mode').value).includes('monteurs'); };
    toonMont();
    $('#g-mode').onchange = toonMont;
    $('#g-savemode').onclick = async () => {
      const googleSync = { mode: $('#g-mode').value, monteurIds: $$('.g-mont:checked').map((c) => c.value), keywords: gs.keywords || 'schuifpui, schuifdeur, schuifwand, schuifsysteem' };
      try { await api('/api/settings', 'PATCH', { googleSync }); toast('Opgeslagen — nieuwe en gewijzigde afspraken volgen deze keuze'); }
      catch (err) { toast(err.message, true); }
    };
    $('#g-savecal').onclick = async () => {
      try { await api('/api/google/default-calendar', 'POST', { calendarId: $('#g-defcal').value }); toast('Standaardagenda opgeslagen'); _instBegin.delete($('#g-defcal')); }
      catch (err) { toast(err.message, true); }
    };
    // "Controleer & herstel nu": laat per komende afspraak zien of hij in Google staat,
    // en zo niet WAAROM — de sync-fout stond tot nu toe onzichtbaar in de database,
    // waardoor de koppeling "verbonden maar kapot" leek.
    $('#g-syncnow').onclick = async () => {
      const uit = $('#g-syncresult');
      uit.innerHTML = '<span class="muted small">Bezig — alle komende afspraken worden nu gecontroleerd en waar nodig opnieuw gezet…</span>';
      try {
        const r = await api('/api/google/sync-now', 'POST');
        if (!(r.afspraken || []).length) { uit.innerHTML = '<span class="muted small">Geen komende afspraken gevonden om te controleren.</span>'; return; }
        const chip = (a) => a.gesynct ? '<span class="inv-st betaald">in agenda ✓</span>'
          : a.fout ? '<span class="inv-st verlopen">FOUT</span>'
          : `<span class="inv-st verzonden">overgeslagen door regel "${esc(r.regel)}"</span>`;
        uit.innerHTML = `<table><thead><tr><th>Afspraak</th><th>Wanneer</th><th>Monteur</th><th>Google</th></tr></thead><tbody>
          ${r.afspraken.map((a) => `<tr><td>${esc(a.title)}</td><td class="muted small">${esc(fmtDate(a.at))}</td><td class="muted small">${esc(a.monteur || '—')}</td><td>${chip(a)}${a.fout ? `<div class="muted small" style="color:var(--danger)">${esc(a.fout)}</div>` : ''}</td></tr>`).join('')}
        </tbody></table>
        ${r.afspraken.some((a) => !a.gesynct && !a.fout) ? '<p class="muted small" style="margin-top:6px">Overgeslagen afspraken vallen buiten je sync-keuze hierboven. Zet de keuze op "Alle afspraken" en klik opnieuw als je ze wél in de agenda wilt.</p>' : ''}`;
      } catch (err) { uit.innerHTML = `<span class="error small">${esc(err.message)}</span>`; }
    };
    $('#g-disconnect').onclick = async () => {
      if (!confirm('Google Agenda loskoppelen? Bestaande events blijven in Google staan, maar worden niet meer bijgewerkt.')) return;
      try { await api('/api/google/disconnect', 'POST'); toast('Losgekoppeld'); loadGoogle(); }
      catch (err) { toast(err.message, true); }
    };
  };
  loadGoogle();
  loadPush();
  const loadBackups = async () => {
    try {
      const r = await api('/api/backups');
      const list = r.backups || [];
      $('#backupList').innerHTML = list.length
        ? `<div style="margin-bottom:6px">Laatste back-ups (${list.length}) — je kunt er eentje terugzetten:</div>` + list.slice(0, 8).map((b) => `<div style="display:flex;align-items:center;gap:8px;padding:4px 0"><span style="flex:1">${esc(fmtDate(b.at))} — ${(b.size / 1024).toFixed(0)} kB</span><button class="btn btn-sm bk-restore" data-name="${esc(b.name)}">Terugzetten</button></div>`).join('')
        : 'Nog geen back-ups (de eerste wordt automatisch gemaakt).';
      $$('#backupList .bk-restore').forEach((btn) => btn.onclick = async () => {
        if (!confirm('LET OP: dit vervangt ALLE huidige gegevens door deze back-up.\n\nDe huidige stand wordt eerst automatisch veilig weggezet, maar wijzigingen ná deze back-up gaan verloren.\n\nDoorgaan?')) return;
        try {
          const res = await api('/api/backup/restore', 'POST', { name: btn.dataset.name });
          toast(`Teruggezet: ${res.customers} klanten, ${res.orders} opdrachten`);
          setTimeout(() => location.reload(), 1200);
        } catch (err) { toast(err.message, true); }
      });
    } catch { $('#backupList').textContent = ''; }
  };
  loadBackups();
  $('#backupNow').onclick = async () => {
    try { await api('/api/backups/now', 'POST'); toast('Back-up gemaakt'); loadBackups(); }
    catch (err) { toast(err.message, true); }
  };
  // Schijfruimte-overzicht: wat neemt hoeveel in + hoeveel is vrij.
  const loadDisk = async () => {
    try {
      const du = await api('/api/disk-usage');
      const row = (label, val) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:2px 0"><span>${label}</span><strong>${val}</strong></div>`;
      $('#diskUsage').innerHTML =
        row(`Foto's & bestanden (${du.uploads.count})`, `${du.uploads.mb} MB`) +
        row(`Back-ups (${du.backups.count})`, `${du.backups.mb} MB`) +
        (du.storage === 'sqlite'
          ? row('Database (SQLite — snel, per record)', `${du.sqliteMb} MB`) + row('Terugvalkopie (db.json)', `${du.dbMb} MB`)
          : row('Database (db.json)', `${du.dbMb} MB`)) +
        (du.freeMb != null ? row('Vrije ruimte op de schijf', `${du.freeMb >= 1024 ? (du.freeMb / 1024).toFixed(1) + ' GB' : du.freeMb + ' MB'}${du.freeMb < 300 ? ' ⚠' : ''}`) : '');
    } catch { $('#diskUsage').textContent = 'Kon schijfruimte niet uitlezen.'; }
  };
  loadDisk();
  $('#pruneBackups').onclick = async () => {
    if (!confirm('Oude back-ups verwijderen en alleen de 5 nieuwste bewaren?')) return;
    try { const r = await api('/api/backups/prune', 'POST', { keep: 5 }); toast(`${r.removed} back-up(s) opgeruimd`); loadBackups(); loadDisk(); }
    catch (err) { toast(err.message, true); }
  };

  // Monteur-verstuurinstellingen
  const md = s.monteurDispatch || { autoEnabled: false, days: [], autoMonteurId: '', trigger: 'approved', onlyDrs: true };
  $('#md-auto').checked = !!md.autoEnabled;
  $('#md-trigger').value = md.trigger || 'approved';
  $('#md-onlydrs').checked = md.onlyDrs !== false;
  // Korte uitleg bij de gekozen stand.
  const hints = {
    approved: 'Half-automatisch: je controleert de opdracht en zodra jij goedkeurt gaat hij naar de monteur.',
    appointment: 'De opdracht gaat naar de monteur zodra er een afspraakdatum is ingepland.',
    intake: 'Volautomatisch: zodra een opdracht binnenkomt wordt hij meteen aangemaakt én naar de monteur gestuurd (geen handmatige stap).',
  };
  const setHint = () => { $('#md-hint').textContent = hints[$('#md-trigger').value] || ''; };
  setHint();
  $('#md-trigger').addEventListener('change', setHint);
  // monteurs vullen
  const mons = await api('/api/monteurs').catch(() => []);
  // Live groep-controle: laat per BEKENDE WhatsApp-groep zien of hij met de huidige
  // veldinhoud wordt herkend als opdracht-groep. Eén typefout (bv. "30km" i.p.v.
  // "30 KM") betekent anders dat opdrachten stilletjes in Overige belanden — dat
  // maakt dit blokje direct zichtbaar, al tijdens het typen.
  const normG = (v) => String(v || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const gcMatches = (conf, name) => {
    const allow = String(conf || '').split(',').map(normG).filter(Boolean);
    if (!allow.length) return true; // leeg veld = alle groepen
    return allow.some((a) => normG(name).includes(a));
  };
  const monteurGroups = new Set(mons.map((m) => normG(m.waGroup)).filter(Boolean));
  let _knownGroups = [];
  const renderGroupCheck = () => {
    const el = $('#md-groupcheck'); if (!el) return;
    if (!_knownGroups.length) { el.innerHTML = ''; return; }
    const conf = $('#md-ordergroups') ? $('#md-ordergroups').value : '';
    el.innerHTML = '<div class="muted" style="margin-bottom:4px">Controle — zo herkent het systeem je groepen op dit moment:</div>' + _knownGroups.map((g) => {
      if (monteurGroups.has(normG(g))) return `<div style="padding:2px 0"><span class="muted">•</span> ${esc(g)} <span class="muted">— monteursgroep (hoort geen vinkje te hebben)</span></div>`;
      const ok = gcMatches(conf, g);
      return `<div style="padding:2px 0">${ok ? '<span style="color:var(--ok);font-weight:700">✓</span>' : '<span style="color:var(--danger);font-weight:700">✗</span>'} ${esc(g)} <span class="muted">${ok ? '— wordt opdracht + doorgestuurd' : '— wordt NIET herkend: gaat naar Overige (geen opdracht, geen monteur!)'}</span></div>`;
    }).join('');
  };
  api('/api/assistant/groups').then((g) => { _knownGroups = g || []; renderGroupCheck(); }).catch(() => {});
  if ($('#md-ordergroups')) $('#md-ordergroups').addEventListener('input', renderGroupCheck);
  $('#md-monteur').innerHTML = '<option value="">— kies monteur —</option>' + mons.map((m) => `<option value="${m.id}" ${md.autoMonteurId === m.id ? 'selected' : ''}>${esc(m.name)}${m.waGroup ? '' : ' (geen groep!)'}</option>`).join('');
  // Terugkoppeling: controle-monteur (bv. Abdel) wiens groep de terugkoppeling ontvangt.
  $('#tk-monteur').innerHTML = '<option value="">— kies monteur —</option>' + mons.map((m) => `<option value="${m.id}" ${s.terugkoppeling?.monteurId === m.id ? 'selected' : ''}>${esc(m.name)}${m.waGroup ? '' : ' (geen groep!)'}</option>`).join('');
  // dagen als knopjes
  const dayNames = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  $('#md-days').innerHTML = dayNames.map((d, i) => `<button type="button" class="day-toggle ${(md.days || []).includes(i) ? 'on' : ''}" data-day="${i}">${d}</button>`).join('');
  $$('#md-days .day-toggle').forEach((b) => b.onclick = () => b.classList.toggle('on'));
  // Trefwoord-routering: rijen met trefwoord -> monteur.
  const monteurOptsFor = (sel) => '<option value="">— kies monteur —</option>' + mons.map((m) => `<option value="${m.id}" ${sel === m.id ? 'selected' : ''}>${esc(m.name)}${m.waGroup ? '' : ' (geen groep!)'}</option>`).join('');
  const routeRow = (r = {}) => `<div class="md-route" style="display:flex;gap:8px;margin-bottom:6px;align-items:center">
    <input class="md-route-kw" placeholder="trefwoord, bv. schuifpui" value="${esc(r.keyword || '')}" style="flex:1">
    <span class="muted small">→</span>
    <select class="md-route-mon" style="flex:1">${monteurOptsFor(r.monteurId)}</select>
    <button type="button" class="btn btn-sm md-route-del" title="Verwijder">${icon('x', 13)}</button></div>`;
  const renderRoutes = (routes) => { $('#md-routes').innerHTML = (routes || []).map(routeRow).join(''); bindRouteDel(); };
  const bindRouteDel = () => $$('#md-routes .md-route-del').forEach((b) => b.onclick = () => b.closest('.md-route').remove());
  renderRoutes(md.keywordRoutes || []);
  $('#md-addroute').onclick = () => { $('#md-routes').insertAdjacentHTML('beforeend', routeRow()); bindRouteDel(); };
  $('#md-save').onclick = async () => {
    const days = $$('#md-days .day-toggle.on').map((b) => Number(b.dataset.day));
    const keywordRoutes = $$('#md-routes .md-route').map((row) => ({
      keyword: $('.md-route-kw', row).value.trim(),
      monteurId: $('.md-route-mon', row).value,
    })).filter((r) => r.keyword && r.monteurId);
    const cfg = { autoEnabled: $('#md-auto').checked, days, autoMonteurId: $('#md-monteur').value, trigger: $('#md-trigger').value, onlyDrs: $('#md-onlydrs').checked, keywordRoutes };
    if (cfg.autoEnabled && !cfg.autoMonteurId) return toast('Kies eerst een monteur', true);
    if (cfg.autoEnabled && !days.length) return toast('Kies minstens één dag (anders wordt er nooit verstuurd)', true);
    const terugkoppeling = { enabled: $('#tk-enabled').checked, monteurId: $('#tk-monteur').value };
    if (terugkoppeling.enabled && !terugkoppeling.monteurId) return toast('Kies de monteur voor de terugkoppeling', true);
    const whatsappOrderGroups = $('#md-ordergroups') ? $('#md-ordergroups').value : undefined;
    const payload = { monteurDispatch: cfg, terugkoppeling };
    if (whatsappOrderGroups !== undefined) payload.whatsappOrderGroups = whatsappOrderGroups;
    try {
      await api('/api/settings', 'PATCH', payload);
      // Houd het losse veld hierboven in sync als het zichtbaar is.
      if (whatsappOrderGroups !== undefined && $('#waOrderGroups')) { $('#waOrderGroups').value = whatsappOrderGroups; _instBegin.delete($('#waOrderGroups')); }
      toast('Verstuur-instellingen opgeslagen');
    }
    catch (err) { toast(err.message, true); }
  };
  // Laatste analyse tonen indien aanwezig.
  (async () => {
    try { const last = await api('/api/analyze/last'); if (last && last.text) renderAnalysis(last); } catch {}
  })();
  $('#runAnalyze').onclick = async () => {
    const btn = $('#runAnalyze'); btn.disabled = true; btn.textContent = 'Bezig met analyseren…';
    $('#analyzeResult').innerHTML = '<div class="muted small">De AI bestudeert de berichten… dit kan ~10-30 sec duren.</div>';
    try {
      const out = await api('/api/analyze', 'POST', { days: Number($('#analyzeDays').value) });
      renderAnalysis(out);
    } catch (err) { $('#analyzeResult').innerHTML = `<div class="error small">${esc(err.message)}</div>`; }
    btn.disabled = false; btn.textContent = 'Analyse starten';
  };
  $('#runLearn').onclick = async () => {
    // De AI voegt regels toe aan het OPGESLAGEN bedrijfsprofiel en het veld wordt daarna
    // ververst: een niet-opgeslagen wijziging in dat veld zou dan stil verdwijnen.
    const profiel = $('#companyProfile');
    if (profiel && _instBegin.has(profiel) && _instBegin.get(profiel) !== profiel.value) { toast('Sla eerst je wijziging in het bedrijfsprofiel op (knop "Bedrijfsprofiel opslaan") — anders gaat die verloren.', true); return; }
    const btn = $('#runLearn'); btn.disabled = true; btn.textContent = 'Bezig met leren…';
    $('#learnResult').innerHTML = '<div class="muted small">De AI bestudeert het verkeer en stelt filterregels op… ~10-30 sec.</div>';
    try {
      const out = await api('/api/learn-filter', 'POST', { days: Number($('#learnDays').value) });
      $('#learnResult').innerHTML = `<div class="analysis-box">${esc(out.rules).replace(/\n/g, '<br>')}</div><div class="muted small" style="margin-top:8px">Toegevoegd aan het bedrijfsprofiel. De AI gebruikt dit nu bij het filteren.</div>`;
      // Profielveld bijwerken zodat je de toevoeging direct ziet.
      if ($('#companyProfile')) { $('#companyProfile').value = out.companyProfile; _instBegin.delete($('#companyProfile')); }
      toast('Filterregels toegevoegd aan bedrijfsprofiel');
    } catch (err) { $('#learnResult').innerHTML = `<div class="error small">${esc(err.message)}</div>`; }
    btn.disabled = false; btn.textContent = 'Filterregels leren & toevoegen';
  };

  const statusRows = $('#statusRows');
  const renderStatusRow = (st = { key: '', label: '', color: '#64748b' }) => {
    const row = document.createElement('div');
    row.className = 'editor-row';
    row.dataset.key = st.key || '';
    // Vlaggen die je hier niet ziet gaan ongewijzigd mee (30 okt 2026): zonder "secondary"
    // klapten Afgerond/Geannuleerd na zondag niet meer in.
    if (typeof st.secondary === 'boolean') row.dataset.secondary = st.secondary ? '1' : '0';
    if (typeof st.noteRequired === 'boolean') row.dataset.noteRequired = st.noteRequired ? '1' : '0';
    row.innerHTML = `<input type="color" value="${esc(st.color || '#64748b')}"><input type="text" value="${esc(st.label || '')}" placeholder="Kolomnaam"><button class="btn btn-sm btn-danger" title="Kolom verwijderen" aria-label="Kolom verwijderen">${icon('trash', 13)}</button>`;
    row.querySelector('button').onclick = async () => {
      // Bord nog niet geladen (app begint op Start)? Eerst de opdrachten ophalen, anders
      // zei de waarschuwing altijd "0 opdrachten" (28 sep 2026, review).
      if (!(state.orders || []).length) { try { state.orders = await api('/api/orders'); } catch { /* zonder telling */ } }
      const n = (state.orders || []).filter((o) => o.status === row.dataset.key).length;
      if (!confirm(`Kolom "${row.querySelector('input[type=text]').value || 'zonder naam'}" verwijderen?${n ? ` Er staan ${n} opdracht(en) in — die krijgen daarna "onbekende kolom".` : ''} Pas na "Kolommen opslaan" is het definitief.`)) return;
      row.remove();
    };
    statusRows.appendChild(row);
  };
  (s.statuses || []).forEach(renderStatusRow);
  $('#addStatus').onclick = () => renderStatusRow();
  $('#saveStatuses').onclick = async () => {
    const statuses = $$('#statusRows .editor-row').map((row) => ({
      key: row.dataset.key || undefined,
      label: row.querySelector('input[type=text]').value,
      color: row.querySelector('input[type=color]').value,
      ...(row.dataset.secondary ? { secondary: row.dataset.secondary === '1' } : {}),
      ...(row.dataset.noteRequired ? { noteRequired: row.dataset.noteRequired === '1' } : {}),
    })).filter((x) => x.label.trim());
    if (!statuses.length) return toast('Minimaal één kolom nodig', true);
    try { await api('/api/settings', 'PATCH', { statuses }); await refreshMeta(); toast('Kolommen opgeslagen'); loadSettings(); }
    catch (err) { toast(err.message, true); }
  };

  const sourceRows = $('#sourceRows');
  const renderSourceRow = (val = '') => {
    const row = document.createElement('div');
    row.className = 'editor-row';
    row.innerHTML = `<input type="text" value="${esc(val)}" placeholder="Bijv. DRS WhatsApp groep"><button class="btn btn-sm btn-danger" title="Bron verwijderen" aria-label="Bron verwijderen">${icon('trash', 13)}</button>`;
    row.querySelector('button').onclick = () => row.remove();
    sourceRows.appendChild(row);
  };
  (s.sources || []).forEach(renderSourceRow);
  $('#addSource').onclick = () => renderSourceRow();
  $('#saveSources').onclick = async () => {
    const sources = $$('#sourceRows .editor-row input').map((i) => i.value).filter((v) => v.trim());
    if (!sources.length) return toast('Minimaal één bron nodig', true);
    try { await api('/api/settings', 'PATCH', { sources }); await refreshMeta(); toast('Bronnen opgeslagen'); loadSettings(); }
    catch (err) { toast(err.message, true); }
  };

  // Sjablonen (standaardantwoorden)
  const tmplRows = $('#tmplRows');
  const renderTmpl = (t = { id: '', title: '', body: '' }) => {
    const row = document.createElement('div');
    row.className = 'tmpl-row';
    row.dataset.id = t.id || '';
    row.innerHTML = `
      <div class="editor-row"><input type="text" class="t-title" value="${esc(t.title || '')}" placeholder="Titel van het antwoord"><button class="btn btn-sm btn-danger" title="Standaardantwoord verwijderen" aria-label="Standaardantwoord verwijderen">${icon('trash', 13)}</button></div> <textarea class="t-body" rows="4" placeholder="De standaardtekst…">${esc(t.body || '')}</textarea>`;
    row.querySelector('button').onclick = () => row.remove();
    tmplRows.appendChild(row);
  };
  (s.templates || []).forEach(renderTmpl);
  $('#addTmpl').onclick = () => renderTmpl();
  $('#saveTmpls').onclick = async () => {
    const templates = $$('#tmplRows .tmpl-row').map((row) => ({
      id: row.dataset.id || undefined,
      title: row.querySelector('.t-title').value,
      body: row.querySelector('.t-body').value,
    })).filter((t) => t.title.trim() || t.body.trim());
    try { await api('/api/settings', 'PATCH', { templates }); await refreshMeta(); toast('Sjablonen opgeslagen'); loadSettings(); }
    catch (err) { toast(err.message, true); }
  };
}

// ---------- Push-meldingen ----------
function urlBase64ToUint8Array(base64) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

// ZELFHERSTEL (15 aug, "meldingen doen het ineens niet meer"): een push-abonnement
// kan stil sterven — telefoon opnieuw ingesteld, browserdata gewist, abonnement
// verlopen en door de server opgeruimd. Daarom bij elke start van de app: staat de
// toestemming op "granted", meld het toestel dan opnieuw aan bij de server (idempotent).
// Bestaat er lokaal geen abonnement meer, maak het dan stil opnieuw aan (zonder popup —
// de toestemming staat immers al).
async function syncPush() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission !== 'granted') return;
    // Bewust uitgezet? Dan NIET stil weer aanzetten (review-audit 15 aug).
    if (localStorage.getItem('ksPushUit') === '1') return;
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { publicKey } = await api('/api/push/key');
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
    }
    await api('/api/push/subscribe', 'POST', sub.toJSON());
  } catch { /* stil: meldingen zijn een extraatje, nooit de app blokkeren */ }
}

// HANDTEKENING PER MEDEWERKER (23 sep 2026): per account functie/telefoon/e-mail,
// voorbeeld van de platte tekst en een testmail in naam van die persoon.
// ---------- WEBSITE-FORMULIEREN (6 okt 2026): komen aanvragen van de sites binnen? ----------
// Op Start alleen een balk als er iets aan de hand is (FormSubmit wil een activatie, of
// de FormSubmit-mailbox wordt niet gelezen); het volledige overzicht staat in
// Instellingen → Koppelingen.
function vulFormulierAlarm(st) {
  const el = $('#formulierAlarmBlok'); if (!el) return;
  const open = st.activatiesOpen || [];
  const regels = [];
  if (open.length) regels.push(`FormSubmit wacht op <strong>${open.length} bevestiging${open.length === 1 ? '' : 'en'}</strong> (${esc(open.map((a) => a.site).join(', '))}). Tot je die klikt komen van die website(s) géén FormSubmit-mails binnen.`);
  if (st.mailboxen && st.mailboxen.length && !st.leestDoelBox) regels.push(`De reserve-route werkt nog niet: FormSubmit mailt naar <strong>${esc(st.doel)}</strong>, maar die mailbox is niet aan het CRM gekoppeld. Aanvragen komen wel binnen via de directe route.`);
  const html = regels.length ? `<div class="info-card form-alarm" style="margin-bottom:18px"><h3 style="margin:0 0 6px">${icon('mail', 15)} Website-formulieren: actie nodig</h3>${regels.map((r) => `<p class="small" style="margin:4px 0">${r}</p>`).join('')}<button class="btn btn-sm btn-primary" id="formAlarmOpen" type="button">Bekijken en oplossen</button></div>` : '';
  if (el.dataset.html === html) return;
  el.dataset.html = html; el.innerHTML = html;
  if ($('#formAlarmOpen')) $('#formAlarmOpen').onclick = () => { try { localStorage.setItem('ksInstellingenGroep', 'koppel'); } catch { /* geen opslag */ } showView('settings'); };
}
// ---------- ALLE KOPPELINGEN IN ÉÉN OOGOPSLAG (24 nov 2026) ----------
// De server beoordeelt (server/koppelingen.js); hier alleen tonen: per koppeling een stip,
// in gewone taal wat er aan de hand is en — als er iets mis is — wat je moet doen.
function koppelOverzichtHTML(d) {
  if (!d || !Array.isArray(d.regels)) return '<div class="muted small">Kon de koppelingen niet laden.</div>';
  const woord = { goed: 'werkt', let: 'let op', fout: 'werkt niet', uit: 'uit' };
  const kop = d.stand === 'goed' ? `<div class="ko-kop ko-goed">${icon('check', 15)} Alles werkt.</div>`
    : d.stand === 'let' ? '<div class="ko-kop ko-let">Er is iets om naar te kijken.</div>'
      : '<div class="ko-kop ko-fout">Er werkt iets niet.</div>';
  const rij = (r) => `<li class="ko-rij ko-${esc(r.stand)}" data-ko="${esc(r.sleutel)}">
      <span class="ko-stip" aria-hidden="true"></span>
      <span class="ko-midden"><strong>${esc(r.naam)}</strong><span class="ko-uitleg">${esc(r.uitleg)}</span>${r.watNu && r.stand !== 'goed' ? `<span class="ko-watnu"><em>Wat nu:</em> ${esc(r.watNu)}</span>` : ''}</span>
      <span class="ko-woord">${esc(woord[r.stand] || r.stand)}</span></li>`;
  const ins = d.instroom || {};
  return `${kop}
    <div class="ko-instroom ko-${esc(ins.stand || 'goed')}"><span class="ko-stip" aria-hidden="true"></span><span>${esc(ins.uitleg || '')}</span></div>
    <ul class="ko-lijst">${d.regels.map(rij).join('')}</ul>
    <div class="ko-voet"><span class="muted small">Bijgewerkt ${esc(fmtDate(d.at))}</span> <button type="button" class="btn btn-sm" data-ko-ververs>Ververs</button></div>`;
}
async function laadKoppelOverzicht(sel) {
  const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return null;
  let d = null;
  try { d = await api('/api/koppelingen/status'); } catch (err) { el.innerHTML = `<div class="error small">${esc(err.message)}</div>`; return null; }
  el.classList.remove('muted', 'small');
  el.innerHTML = koppelOverzichtHTML(d);
  const knop = el.querySelector('[data-ko-ververs]');
  if (knop) knop.onclick = () => eenKeer(knop, () => laadKoppelOverzicht(el));
  return d;
}
async function openKoppelStatus() {
  modal(`<h2>Koppelingen</h2>
    <p class="muted small" style="margin:-6px 0 12px">Werkt alles, en wanneer kwam er voor het laatst iets binnen?</p>
    <div id="koppelStatusVenster" class="muted small">Laden…</div>
    <div class="modal-actions"><span></span><div class="right">${hasPerm('settings') ? '<button class="btn" id="ko-inst">Naar Instellingen → Koppelingen</button>' : ''}<button class="btn btn-primary" id="ko-sluit">Sluiten</button></div></div>`);
  $('#ko-sluit').onclick = closeModal;
  if ($('#ko-inst')) $('#ko-inst').onclick = () => { try { localStorage.setItem('ksInstellingenGroep', 'koppel'); } catch { /* privévenster */ } closeModal(); goView('settings'); };
  await laadKoppelOverzicht('#koppelStatusVenster');
}
async function laadFormulierStatus() {
  const el = $('#formulierenKaart'); if (!el) return;
  let st;
  try { st = await api('/api/formulieren/status'); } catch (err) { el.innerHTML = `<h3>Website-formulieren</h3><div class="muted small">Status laden lukte niet: ${esc(err.message)}</div>`; return; }
  const wanneer = (t) => (t ? esc(fmtDateShort(t)) : 'nooit');
  const open = st.activatiesOpen || [];
  const gekoppeld = (st.mailboxen || []).includes(st.doel);
  const status = gekoppeld
    ? '<span style="color:var(--ok)">gekoppeld ✓</span>'
    : st.viaDoorsturen ? '<span style="color:var(--ok)">komt binnen via doorsturen ✓</span>' : '<span style="color:var(--danger)">NIET gekoppeld</span>';
  el.innerHTML = `<h3>${icon('mail', 15)} Website-formulieren — komen de aanvragen binnen?</h3>
    <p class="muted small">Elke website stuurt een aanvraag op twee manieren: <strong>rechtstreeks naar het CRM</strong> (de hoofdroute) én via <strong>FormSubmit</strong> als e-mail naar <strong>${esc(st.doel)}</strong> (reserve). Beide worden samen één aanvraag in de Inbox.</p>
    ${open.length ? `<div class="form-alarm" style="padding:10px 12px;border-radius:10px;margin:8px 0"><strong>FormSubmit wacht op bevestiging</strong> — klik per website één keer op <em>Activeren</em> (opent FormSubmit) en daarna op <em>Gedaan</em>:
      ${open.map((a) => `<div class="form-act-rij"><span><strong>${esc(a.site)}</strong> <span class="muted small">${esc(fmtDateShort(a.at))}</span></span>${a.link ? `<a class="btn btn-sm btn-primary" href="${esc(a.link)}" target="_blank" rel="noopener">Activeren</a>` : '<span class="muted small">geen link gevonden — zoek de mail "Activate FormSubmit" in ' + esc(st.doel) + '</span>'}<button class="btn btn-sm form-act-klaar" data-sleutel="${esc(a.sleutel)}" type="button">Gedaan</button></div>`).join('')}</div>` : ''}
    <div class="form-box-status"><div><strong>Reserve-mailbox ${esc(st.doel)}:</strong> ${status}</div>
      <div class="muted small">Het CRM leest: ${st.mailboxen.length ? esc(st.mailboxen.join(', ')) : 'geen mailbox (IMAP niet ingesteld)'} · laatste mailcontrole ${st.imapLaatstOk ? esc(fmtDateShort(st.imapLaatstOk)) : 'onbekend'}</div></div>
    ${!st.leestDoelBox ? `<div class="form-stappen"><strong>Zo koppel je hem (2 minuten, eenmalig):</strong>
      <ol>
        <li>Ga naar <strong>dashboard.render.com</strong> → open de dienst <strong>keyservice-crm</strong> → links <strong>Environment</strong>.</li>
        <li>Staat er al een regel <code>IMAP_INGEST_ACCOUNTS</code>? Klik op <strong>Edit</strong> en zet achter de bestaande waarde: <code>,${esc(st.doel)}:WACHTWOORD</code><br>Staat hij er niet? Klik <strong>Add Environment Variable</strong> → Key <code>IMAP_INGEST_ACCOUNTS</code> → Value <code>${esc(st.doel)}:WACHTWOORD</code>.</li>
        <li>WACHTWOORD = het wachtwoord van de mailbox ${esc(st.doel)} (hetzelfde als in je mail-app). Klik <strong>Save Changes</strong> (vraagt Render hoe: kies de optie met <em>deploy</em>). Het CRM herstart vanzelf (± 2 minuten).</li>
        <li>Kom hier terug: er staat dan "gekoppeld ✓". Het CRM kijkt één keer 30 dagen terug en haalt aanvragen op die de directe route ooit misten (label TERUGGEVONDEN).</li>
      </ol></div>` : ''}
    <label class="form-toggle"><input type="checkbox" id="fsAlleenFormulieren" ${st.alleenFormulieren ? 'checked' : ''}> Uit ${esc(st.doel)} <strong>alleen FormSubmit-mails</strong> verwerken (aanbevolen — de rest van die mailbox blijft buiten het CRM)</label>
    ${st.teruggevonden30 ? `<p class="small" style="margin:6px 0">${st.teruggevonden30} gemiste aanvraag/aanvragen teruggevonden (30 d) — staan in de Inbox met label TERUGGEVONDEN.</p>` : ''}
    <div class="form-sites">${(st.sites || []).map((s) => `<div class="form-site"><div class="form-site-naam">${esc(s.site)}</div>
      <div class="form-site-regels"><span>Direct: <strong>${wanneer(s.direct.laatste)}</strong> <span class="muted">· ${s.direct.aantal30}× in 30 d</span></span>
      <span>FormSubmit: <strong>${wanneer(s.formsubmit.laatste)}</strong> <span class="muted">· ${s.formsubmit.aantal30}× in 30 d</span></span>
      ${s.zonderKopie30 && st.leestDoelBox ? `<span style="color:var(--warn)">${s.zonderKopie30}× zonder FormSubmit-kopie</span>` : ''}</div></div>`).join('') || '<div class="muted small">Nog geen website-aanvragen gezien.</div>'}</div>
    <p class="muted small" style="margin-top:8px">"Direct" = de aanvraag kwam rechtstreeks van de website (de hoofdroute; werkt dit, dan mis je niets). "FormSubmit" = de reserve-kopie per e-mail; die vangt aanvragen op die de directe route missen, bv. als het CRM net een update krijgt.</p>`;
  $$('.form-act-klaar', el).forEach((b) => b.onclick = async () => {
    try { await api('/api/formulieren/activatie/afgehandeld', 'POST', { sleutel: b.dataset.sleutel }); toast('Gemarkeerd als gedaan'); laadFormulierStatus(); } catch (err) { toast(err.message, true); }
  });
  const tg = $('#fsAlleenFormulieren', el);
  if (tg) tg.onchange = async () => {
    try { await api('/api/settings', 'PATCH', { formSubmitBox: { alleenFormulieren: tg.checked } }); toast(tg.checked ? 'Alleen FormSubmit-mails uit die mailbox' : 'Alle mail uit die mailbox komt in het CRM'); } catch (err) { toast(err.message, true); tg.checked = !tg.checked; }
  };
}
async function laadSigPerUser() {
  const box = $('#sigPerUser'); if (!box) return;
  let users = [];
  try { users = await api('/api/users'); } catch (err) { box.innerHTML = `<span class="error">${esc(err.message)}</span>`; return; }
  const rolLabel = { admin: 'Beheerder', assistent: 'Assistente', monteur: 'Monteur' };
  const rijen = await Promise.all(users.map(async (u) => {
    let vb = null;
    try { vb = await api(`/api/users/${u.id}/handtekening`); } catch { /* geen voorbeeld */ }
    return { u, vb };
  }));
  box.innerHTML = rijen.map(({ u, vb }) => `
    <div class="sig-user" data-uid="${esc(u.id)}">
      <div class="sig-user-kop"><strong>${esc(u.name)}</strong> <span class="muted small">· ${esc(rolLabel[u.role] || u.role)} · ${esc(u.email || '')}</span></div>
      <div class="row"><label>Naam in de mail <input class="su-naam" value="${esc(u.sigNaam || '')}" placeholder="${esc(u.name)}"></label>
        <label>Functie <input class="su-functie" value="${esc(u.functie || '')}" placeholder="${u.role === 'assistent' ? 'Assistente | Key Service 24/7' : u.role === 'monteur' ? 'Monteur | Key Service 24/7' : 'bv. Eigenaar | Key Service 24/7'}"></label></div>
      <div class="row"><label>Eigen telefoon (leeg = bedrijf) <input class="su-tel" value="${esc(u.sigTel || '')}" placeholder="${esc(state.settings?.htmlSignature?.phone || '085 060 2359')}"></label>
        <label>Eigen e-mail (leeg = bedrijf) <input class="su-email" value="${esc(u.sigEmail || '')}" placeholder="${esc(state.settings?.htmlSignature?.email || 'info@keyservice247.nl')}"></label></div>
      <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:6px"><input type="checkbox" class="su-uit" style="width:auto" ${u.sigUit ? 'checked' : ''}> Vaste bedrijfshandtekening gebruiken (geen eigen naam)</label>
      <div class="sig-user-vb muted small">Onder mails van ${esc(u.name)} komt nu:<br><span class="sig-user-tekst" style="white-space:pre-line;color:var(--ink-soft)">${esc(vb?.tekst || '')}</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn btn-sm btn-primary su-save">Opslaan</button><button class="btn btn-sm su-test">${icon('mail', 13)} Testmail als ${esc((u.name || '').split(' ')[0])}</button></div>
    </div>`).join('');
  $$('#sigPerUser .su-save').forEach((b) => b.onclick = async () => {
    const row = b.closest('.sig-user'); const uid = row.dataset.uid;
    const payload = { sigNaam: $('.su-naam', row).value, functie: $('.su-functie', row).value, sigTel: $('.su-tel', row).value, sigEmail: $('.su-email', row).value, sigUit: $('.su-uit', row).checked };
    try {
      await api(`/api/users/${uid}`, 'PATCH', payload);
      const vb = await api(`/api/users/${uid}/handtekening`);
      $('.sig-user-tekst', row).textContent = vb.tekst || '';
      toast('Handtekening opgeslagen');
      if (uid === state.me?.id) await refreshMeta();
    } catch (err) { toast(err.message, true); }
  });
  $$('#sigPerUser .su-test').forEach((b) => b.onclick = async () => {
    const row = b.closest('.sig-user'); const uid = row.dataset.uid;
    const to = await vraagTekst({ titel: 'Testmail versturen', uitleg: 'De mail gaat met de handtekening van deze medewerker naar het adres hieronder (niet naar een klant).', label: 'Naar e-mailadres', waarde: ($('#tm-to')?.value || state.me?.email || ''), type: 'email', knop: 'Versturen', valideer: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'Dit is geen geldig e-mailadres' });
    if (to === null) return;
    b.disabled = true; const oud = b.innerHTML; b.textContent = 'Versturen…';
    try { await api('/api/test-mail', 'POST', { to: to.trim(), type: 'handtekening', userId: uid }); toast(`Testmail verstuurd naar ${to.trim()} — check ook je spam`); }
    catch (err) { toast(err.message, true); }
    finally { b.disabled = false; b.innerHTML = oud; }
  });
}

// Wat krijg je op je telefoon? Verschilt per rol (server/push.js bepaalt wie wat krijgt).
function pushUitlegVoorRol() {
  const rol = state.me?.role;
  if (rol === 'monteur') return 'Je krijgt een melding zodra er een <strong>opdracht aan jou</strong> wordt toegewezen, als <strong>je klant reageert</strong> en als een <strong>afspraak</strong> wordt ingepland, verzet of geannuleerd. Tikken op de melding opent de opdracht.';
  return 'Je krijgt een melding bij een <strong>nieuwe aanvraag</strong>, een <strong>reactie van een klant</strong> en bij alarmen (bridge, e-mail). Zet het per toestel aan — telefoon én pc kan allebei.';
}
// Meldingen nog niet aan op dit toestel? Toon één rustige balk boven Start/het bord
// (alle rollen — de assistente en de monteur komen anders nooit in Instellingen).
// TESTOMGEVING (23 nov 2026): een vaste balk bovenaan, zodat niemand denkt dat dit de
// echte CRM is. De server zet dan alle koppelingen uit (zie server/omgeving.js).
function toonTestBalk() {
  if (!state.meta || state.meta.omgeving !== 'test' || document.getElementById('testBalk')) return;
  const el = document.createElement('div');
  el.id = 'testBalk'; el.className = 'test-balk';
  el.innerHTML = '<strong>Testomgeving</strong> — verzonnen klanten. Er wordt niets verstuurd: geen mail, geen WhatsApp.';
  const anker = document.getElementById('pushHint');
  if (anker && anker.parentNode) anker.parentNode.insertBefore(el, anker); else document.body.prepend(el);
  document.title = 'TEST — ' + document.title;
}

// ---------- MEDEDELINGEN AAN HET TEAM (26 nov 2026, wens eigenaar) ----------
// De beheerder zet een bericht bovenaan bij het team (zoals "Wat is er veranderd?"); het blijft
// staan tot je op Gelezen tikt. De balk staat boven elk scherm, zodat ook de monteur (die op zijn
// opdrachten begint) het ziet.
async function laadMededelingen() {
  const d = await api('/api/mededelingen');
  tekenMededelingen(d.mijn || []);
  return d;
}
function tekenMededelingen(lijst) {
  const vak = $('#mededelingBalk'); if (!vak) return;
  window._mededSleutel = lijst.map((m) => m.id).join(',');
  if (!lijst.length) { vak.hidden = true; vak.innerHTML = ''; return; }
  vak.innerHTML = lijst.map((m) => `<div class="meded-kaart${m.belangrijk ? ' belangrijk' : ''}" data-meded="${esc(m.id)}">
      <div class="meded-inhoud"><strong>${esc(m.titel)}</strong>${m.tekst ? `<div class="meded-tekst">${esc(m.tekst)}</div>` : ''}<span class="muted small">${esc([m.door, fmtDateShort(m.at)].filter(Boolean).join(' · '))}</span></div>
      <button type="button" class="btn btn-sm btn-primary" data-meded-gelezen="${esc(m.id)}">Gelezen</button></div>`).join('');
  vak.hidden = false;
  $$('[data-meded-gelezen]', vak).forEach((k) => (k.onclick = () => eenKeer(k, async () => {
    try { const r = await api(`/api/mededelingen/${encodeURIComponent(k.dataset.mededGelezen)}/gelezen`, 'POST', {}); tekenMededelingen(r.mijn || []); } catch (err) { toast(err.message, true); }
  })));
}
// Kantoor (beheerder + assistente): een mededeling plaatsen en zien wie eerdere berichten las.
async function openMededelingen() {
  let d; try { d = await api('/api/mededelingen'); } catch (err) { toast(err.message, true); return; }
  const rij = (m) => `<li class="mdl-rij${m.actief ? '' : ' uit'}"><div class="mdl-rij-kop"><strong>${esc(m.titel)}</strong><span class="muted small">voor ${esc(m.voorNaam)} · ${esc(fmtDateShort(m.at))}${m.totEnMet ? ` · t/m ${esc(m.totEnMet.split('-').reverse().join('-'))}` : ''}${m.ingetrokkenAt ? ' · ingetrokken' : (m.actief ? '' : ' · verlopen')}</span></div>
      ${m.tekst ? `<div class="mdl-rij-tekst">${esc(m.tekst)}</div>` : ''}
      <div class="muted small">Gelezen door ${m.lezers.gelezen.length} van ${m.lezers.aantal}${m.lezers.gelezen.length ? `: ${esc(m.lezers.gelezen.join(', '))}` : ''}${m.lezers.nogNiet.length ? ` · nog niet: ${esc(m.lezers.nogNiet.join(', '))}` : ''}</div>
      ${m.actief && m.magWeg !== false ? `<button type="button" class="btn btn-sm" data-mdl-weg="${esc(m.id)}">Intrekken</button>` : ''}</li>`;
  modal(`<h2>Mededeling aan het team</h2>
    <p class="muted small">Het bericht staat bij de gekozen mensen bovenaan het scherm tot ze op <strong>Gelezen</strong> tikken. Wie meldingen aan heeft staan, krijgt het ook op de telefoon.</p>
    <label>Titel <input id="mdl-titel" maxlength="120" placeholder="bv. Vrijdag 5 december zijn we om 15:00 dicht"></label>
    <label>Bericht (optioneel) <textarea id="mdl-tekst" rows="3" maxlength="2000" placeholder="Een korte toelichting"></textarea></label>
    <div class="row"><label>Voor wie <select id="mdl-voor"><option value="iedereen">Iedereen</option><option value="kantoor">Alleen kantoor</option><option value="monteurs">Alleen de monteurs</option></select></label>
      <label>Zichtbaar t/m (optioneel) <input id="mdl-tot" type="date"></label></div>
    <label class="check"><input type="checkbox" id="mdl-belangrijk" data-bewaak> Belangrijk (rood gemarkeerd)</label>
    <div class="modal-actions"><span></span><div class="right"><button class="btn" id="mdl-cancel">Sluiten</button><button class="btn btn-primary" id="mdl-save">Plaatsen</button></div></div>
    <div class="form-sec">Eerder geplaatst</div>
    <ul class="mdl-lijst" id="mdl-lijst">${(d.alle || []).map(rij).join('') || '<li class="muted small">Nog geen mededelingen.</li>'}</ul>`);
  const bindWeg = () => $$('#mdl-lijst [data-mdl-weg]').forEach((k) => (k.onclick = () => eenKeer(k, async () => {
    if (!confirm('Deze mededeling intrekken? Hij verdwijnt bij iedereen die hem nog niet las.')) return;
    try { const r = await api(`/api/mededelingen/${encodeURIComponent(k.dataset.mdlWeg)}`, 'DELETE'); $('#mdl-lijst').innerHTML = (r.alle || []).map(rij).join(''); bindWeg(); toast('Mededeling ingetrokken'); laadMededelingen().catch(() => {}); } catch (err) { toast(err.message, true); }
  })));
  bindWeg();
  $('#mdl-cancel').onclick = () => sluitDoorGebruiker();
  $('#mdl-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const titel = $('#mdl-titel').value.trim(); if (!titel) { toast('Vul een korte titel in', true); $('#mdl-titel').focus(); return; }
    try {
      await api('/api/mededelingen', 'POST', { titel, tekst: $('#mdl-tekst').value, voor: $('#mdl-voor').value, totEnMet: $('#mdl-tot').value, belangrijk: $('#mdl-belangrijk').checked });
      modalSchoon(); closeModal(); toast('Mededeling geplaatst'); laadMededelingen().catch(() => {});
    } catch (err) { toast(err.message, true); }
  });
}
async function checkPushHint() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'denied') return;
    if (localStorage.getItem('ksPushUit') === '1' || localStorage.getItem('ksPushHintWeg') === '1') return;
    const reg = await navigator.serviceWorker.ready;
    if (await reg.pushManager.getSubscription()) return;
    const bar = document.getElementById('pushHint'); if (!bar) return;
    bar.innerHTML = `<span>${icon('bell', 14)} <strong>Meldingen op dit toestel staan uit.</strong> ${state.me?.role === 'monteur' ? 'Zet ze aan om een seintje te krijgen bij een nieuwe opdracht voor jou.' : 'Zet ze aan om nieuwe aanvragen en klantreacties direct te zien.'}</span>
      <span class="push-hint-knoppen"><button class="btn btn-sm btn-primary" id="pushHintAan">Meldingen aanzetten</button><button class="btn btn-sm btn-ghost" id="pushHintWeg" title="Niet meer tonen op dit toestel">Later</button></span>`;
    bar.hidden = false;
    $('#pushHintAan').onclick = async () => { await enablePush(); const r = await navigator.serviceWorker.ready; if (await r.pushManager.getSubscription()) bar.hidden = true; };
    $('#pushHintWeg').onclick = () => { try { localStorage.setItem('ksPushHintWeg', '1'); } catch { /* geen opslag */ } bar.hidden = true; };
  } catch { /* meldingen zijn een extraatje */ }
}

async function loadPush() {
  const box = $('#pushPanel'); if (!box) return;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    box.innerHTML = '<span class="muted">Dit toestel/browser ondersteunt geen pushmeldingen. Op iPhone: voeg de CRM eerst toe aan je beginscherm (deel-knop → "Zet op beginscherm") en open hem vandaaruit.</span>';
    return;
  }
  let active = false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    active = !!sub;
  } catch { /* negeren */ }
  const denied = Notification.permission === 'denied';
  // Wat de SERVER weet is de waarheid: die moet toestellen hebben om aan te leveren.
  const srv = await api('/api/push/status').catch(() => null);
  const rolTxt = srv && srv.perRol ? ` (beheer ${srv.perRol.admin || 0} · assistente ${srv.perRol.assistent || 0} · monteur ${srv.perRol.monteur || 0})` : '';
  const srvRegel = srv ? (state.me?.role === 'monteur'
    ? `Jouw aangemelde toestellen: <strong>${srv.mine}</strong>${srv.mine === 0 ? ' — <span class="error">je krijgt nu geen meldingen; zet ze hieronder aan</span>' : ''}`
    : `Aangemeld bij de server: <strong>${srv.devices}</strong> toestel${srv.devices === 1 ? '' : 'len'}${rolTxt} · van jou: <strong>${srv.mine}</strong>${srv.devices === 0 ? ' — <span class="error">niemand krijgt nu meldingen; zet ze hieronder (weer) aan</span>' : ''}`) : '';
  box.innerHTML = `
    <div style="margin-bottom:4px">Status op dit toestel: <strong>${active ? 'aan' : 'uit'}</strong>${denied ? ' — <span class="error">meldingen geblokkeerd in je browserinstellingen</span>' : ''}</div>
    ${srvRegel ? `<div class="muted small" style="margin-bottom:8px">${srvRegel}</div>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${active
        ? '<button class="btn" id="push-off">Meldingen uitzetten</button><button class="btn btn-sm" id="push-test">Stuur testmelding</button>'
        : `<button class="btn btn-primary" id="push-on" ${denied ? 'disabled' : ''}>${icon('bell', 14)} Meldingen aanzetten</button>`}
    </div>`;
  if ($('#push-on')) $('#push-on').onclick = enablePush;
  if ($('#push-off')) $('#push-off').onclick = disablePush;
  if ($('#push-test')) $('#push-test').onclick = async () => {
    try { const r = await api('/api/push/test', 'POST'); toast(r.sent ? `Testmelding verstuurd naar ${r.sent} toestel${r.sent === 1 ? '' : 'len'} van jou` : (r.doelen ? 'Versturen mislukt — zet meldingen uit en weer aan' : 'Geen toestel van jou aangemeld — zet meldingen eerst aan')); }
    catch (err) { toast(err.message, true); }
  };
}

async function enablePush() {
  try {
    localStorage.removeItem('ksPushUit');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Meldingen niet toegestaan', true); return; }
    const reg = await navigator.serviceWorker.ready;
    const { publicKey } = await api('/api/push/key');
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
    await api('/api/push/subscribe', 'POST', sub.toJSON());
    toast('Meldingen aan op dit toestel');
    const bar = document.getElementById('pushHint'); if (bar) bar.hidden = true;
    loadPush();
  } catch (err) { toast('Aanzetten mislukt: ' + err.message, true); }
}

async function disablePush() {
  try {
    localStorage.setItem('ksPushUit', '1'); // syncPush mag hem niet stil weer aanzetten
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) { await api('/api/push/unsubscribe', 'POST', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    toast('Meldingen uit op dit toestel');
    loadPush();
  } catch (err) { toast(err.message, true); }
}

// ---------- Users (admin) ----------
// Labels + uitleg van alle instelbare rechten (volgorde = weergavevolgorde).
const PERM_LABELS = [
  ['inbox', 'Inbox / AI-wachtrij behandelen', 'Aanvragen goedkeuren en afwijzen'],
  ['orders', 'Opdrachten aanmaken & bewerken', 'Ook samenvoegen en bijlagen beheren'],
  ['deleteOrders', 'Naar prullenbak + terughalen', 'Opdrachten verwijderen (niet definitief)'],
  ['customers', 'Klanten & monteurs beheren', 'Gegevens bewerken, samenvoegen, toevoegen'],
  ['invoicesAll', 'Alle facturen & offertes zien', 'Uit = alleen eigen facturen (monteur-stand)'],
  ['finance', 'Cijfers bekijken & boeken', 'Omzet, kosten en winst — gevoelige informatie'],
  ['conversie', 'Conversie bekijken', 'Aanvraag → opdracht, in aantallen en procenten. Zonder omzet of winst.'],
  ['system', 'AI-controle & Abonnementen', 'Systeembewaking en kosten-overzicht'],
  ['settings', 'Instellingen wijzigen', 'Automatische berichten, factuurgegevens, AI, enz.'],
  ['hardDelete', 'Definitief verwijderen', 'Prullenbak legen — onomkeerbaar'],
];
async function loadUsers() {
  const users = await api('/api/users');
  state._users = users;
  const roleName = { admin: 'Beheerder', assistent: 'Assistent', monteur: 'Monteur' };
  const permCount = (u) => {
    if (u.role === 'admin') return 'alles';
    const eff = PERM_LABELS.filter(([k]) => (u.perms && typeof u.perms[k] === 'boolean') ? u.perms[k] : (ROLE_PERM_DEFAULTS[u.role] || {})[k]).length;
    return `${eff} van ${PERM_LABELS.length} functies${u.perms && Object.keys(u.perms).length ? ' · aangepast' : ''}`;
  };
  $('#userList').innerHTML = `
    <table><thead><tr><th>Naam</th><th>E-mail</th><th>Rol</th><th>Rechten</th><th></th></tr></thead><tbody> ${users.map((u) => `<tr> <td><strong>${esc(u.name)}</strong>${u.id === state.me.id ? ' <span class="muted small">(jij)</span>' : ''}</td><td>${esc(u.email)}</td> <td><span class="tag ${esc(u.role)}">${esc(roleName[u.role] || u.role)}</span></td> <td class="muted small">${permCount(u)}</td> <td style="white-space:nowrap"><button class="btn btn-sm" data-uedit="${u.id}">Rechten &amp; rol</button> ${u.id !== state.me.id ? `<button class="btn btn-sm btn-danger" data-udel="${u.id}">Verwijder</button>` : ''}</td> </tr>`).join('')}
    </tbody></table>`;
  $$('[data-udel]').forEach((b) => b.onclick = async () => {
    if (!confirm('Gebruiker verwijderen?')) return;
    try { await api(`/api/users/${b.dataset.udel}`, 'DELETE'); toast('Verwijderd'); loadUsers(); }
    catch (err) { toast(err.message, true); }
  });
  $$('[data-uedit]').forEach((b) => b.onclick = () => openUserPermsModal(state._users.find((u) => u.id === b.dataset.uedit)));
}

// Rechten & rol per gebruiker: rol = basisprofiel, vinkjes = fijnafstelling.
function openUserPermsModal(u) {
  if (!u) return;
  const monteurOpts = (state.monteurs || []).map((m) => `<option value="${m.id}" ${u.monteurId === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
  const effective = (role, k) => (u.perms && typeof u.perms[k] === 'boolean') ? u.perms[k] : (ROLE_PERM_DEFAULTS[role] || {})[k];
  const rows = (role) => PERM_LABELS.map(([k, label, sub]) => `
    <label class="perm-row" style="display:flex;align-items:flex-start;gap:10px;flex-direction:row;padding:9px 0;border-bottom:1px solid var(--line-soft);margin:0">
      <input type="checkbox" class="up-perm" data-bewaak data-k="${k}" style="width:auto;margin-top:3px" ${effective(role, k) ? 'checked' : ''} ${role === 'admin' ? 'checked disabled' : ''}>
      <span><strong style="font-weight:600">${esc(label)}</strong><br><span class="muted small">${esc(sub)}</span></span>
    </label>`).join('');
  modal(`
    <h2>${icon('user', 16)} ${esc(u.name)} — rechten &amp; rol</h2>
    <p class="muted small">De rol is het basisprofiel; met de vinkjes stel je per gebruiker bij. De gebruiker ziet de wijziging na opnieuw inloggen of verversen.</p>
    <div class="row">
      <label>Rol <select id="up-role">
        <option value="assistent" ${u.role === 'assistent' ? 'selected' : ''}>Assistent</option>
        <option value="monteur" ${u.role === 'monteur' ? 'selected' : ''}>Monteur</option>
        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Beheerder (altijd alles)</option>
      </select></label>
      <label id="up-monteur-wrap" ${u.role !== 'monteur' ? 'hidden' : ''}>Gekoppelde monteur <select id="up-monteur"><option value="">— kies monteur —</option>${monteurOpts}</select></label>
    </div>
    <div class="form-sec">${icon('mail', 13)} Naam onder uitgaande e-mail</div>
    <label>Functie van deze persoon <input id="up-functie" value="${esc(u.functie || '')}" placeholder="bv. Monteur | Key Service 24/7">
      <span class="muted small">Staat onder mails die déze gebruiker verstuurt (eigen naam + deze functie). Leeg = standaard per rol ("Assistente | Key Service 24/7"). Meer opties (eigen telefoon, testmail) bij Instellingen → E-mail handtekening.</span></label>
    <div class="form-sec">${icon('shield', 13)} Functies</div>
    <div id="up-perms">${rows(u.role)}</div>
    <button type="button" class="btn btn-sm" id="up-reset" style="margin-top:10px">Terug naar standaard van de rol</button>
    <div class="form-sec">${icon('tag', 13)} Wachtwoord</div>
    <label>Nieuw wachtwoord (leeg = niet wijzigen) <input id="up-pass" type="text" placeholder="minimaal 6 tekens"></label>
    <div class="modal-actions"><span></span><div class="right">
      <button class="btn" id="up-cancel">Annuleren</button>
      <button class="btn btn-primary" id="up-save">Opslaan</button>
    </div></div>`);
  const refreshRows = () => { $('#up-perms').innerHTML = rows($('#up-role').value); };
  $('#up-role').addEventListener('change', () => {
    $('#up-monteur-wrap').hidden = $('#up-role').value !== 'monteur';
    refreshRows(); // nieuwe rol = nieuwe standaard-vinkjes
  });
  $('#up-reset').onclick = refreshRows;
  $('#up-cancel').onclick = closeModal;
  $('#up-save').onclick = async () => {
    const role = $('#up-role').value;
    const payload = { role, monteurId: role === 'monteur' ? $('#up-monteur').value : null, functie: $('#up-functie').value.trim() };
    if (role === 'monteur' && !payload.monteurId) return toast('Kies welke monteur dit account is', true);
    if (role !== 'admin') {
      const perms = {}; const defs = ROLE_PERM_DEFAULTS[role] || {};
      $$('#up-perms .up-perm').forEach((c) => { if (c.checked !== !!defs[c.dataset.k]) perms[c.dataset.k] = c.checked; });
      payload.perms = Object.keys(perms).length ? perms : null; // null = precies de rol-standaard
    }
    const pass = $('#up-pass').value.trim();
    if (pass) { if (pass.length < 6) return toast('Wachtwoord minimaal 6 tekens', true); payload.newPassword = pass; }
    try { await api(`/api/users/${u.id}`, 'PATCH', payload); closeModal(); toast('Opgeslagen'); loadUsers(); }
    catch (err) { toast(err.message, true); }
  };
}
function openUserModal() {
  const monteurOpts = (state.monteurs || []).map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
  modal(`
    <h2>Nieuwe gebruiker</h2> <label>Naam <input id="u-name"></label> <label>E-mail <input id="u-email" type="email"></label> <label>Wachtwoord <input id="u-pass" type="text" placeholder="minimaal 6 tekens"></label> <label>Rol <select id="u-role"> <option value="assistent">Assistent (alles behalve gebruikersbeheer)</option> <option value="monteur">Monteur (ziet alleen eigen opdrachten)</option> <option value="admin">Admin (volledige toegang)</option> </select></label> <label id="u-monteur-wrap" hidden>Welke monteur is dit account? <select id="u-monteur"><option value="">— kies monteur —</option>${monteurOpts}</select></label> <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="u-cancel">Annuleren</button><button class="btn btn-primary" id="u-save">Aanmaken</button> </div></div>`);
  const syncMonteur = () => { $('#u-monteur-wrap').hidden = $('#u-role').value !== 'monteur'; };
  $('#u-role').addEventListener('change', syncMonteur); syncMonteur();
  $('#u-cancel').onclick = closeModal;
  $('#u-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const role = $('#u-role').value;
    const payload = { name: $('#u-name').value, email: $('#u-email').value, password: $('#u-pass').value, role, monteurId: role === 'monteur' ? $('#u-monteur').value : null };
    if (!payload.name || !payload.email || payload.password.length < 6) return toast('Vul alles in (wachtwoord min. 6 tekens)', true);
    if (role === 'monteur' && !payload.monteurId) return toast('Kies welke monteur dit account is', true);
    try { await api('/api/users', 'POST', payload); closeModal(); toast('Gebruiker aangemaakt'); loadUsers(); }
    catch (err) { toast(err.message, true); }
  });
}

// ---------- Afwijzen met feedback (AI laten leren) ----------
const REJECT_REASONS = [
  'Geen echte opdracht (spam/reclame)',
  'Dubbel — bestaat al',
  'Verkeerde categorie ingeschat',
  'Klantgegevens niet kloppend',
  'Geen klantaanvraag (intern/leverancier)',
  'Anders',
];
// Melding na 1-klik afwijzen: Ongedaan maken (terugzetten) of Reden toevoegen (opent
// het oude venster, dat de reden achteraf op de afwijzing zet).
function toastRejected(r) {
  const t = $('#toast');
  t.className = 'toast';
  t.innerHTML = `<span>Afgewezen</span><button type="button" class="toast-undo" id="tr-undo">Ongedaan maken</button><button type="button" class="toast-undo" id="tr-reason">Reden toevoegen</button>`;
  t.hidden = false;
  clearTimeout(toast._t);
  const close = () => { t.hidden = true; t.textContent = ''; };
  toast._t = setTimeout(close, 9000);
  $('#tr-undo', t).onclick = async () => { clearTimeout(toast._t); close(); try { await api(`/api/reviews/${r.id}/restore`, 'POST', {}); toast('Teruggezet'); loadInbox(); refreshInboxBadge(); } catch (e) { toast(e.message, true); } };
  $('#tr-reason', t).onclick = () => { clearTimeout(toast._t); close(); openRejectModal(r, true); };
}
function openRejectModal(r, achteraf = false) {
  const statusOpts = '<option value="">— n.v.t. —</option>' + statusOptionsHTML('');
  modal(`
    <h2>Afwijzen</h2> <p class="muted small">Je kunt direct afwijzen. Feedback geven is optioneel, maar helpt de AI leren en is zichtbaar voor het team.</p> <label>Reden (optioneel) <select id="rj-reason"><option value="">— geen reden —</option>${REJECT_REASONS.map((x) => `<option>${esc(x)}</option>`).join('')}</select></label> <label>Had eigenlijk moeten zijn (optioneel) <select id="rj-should">${statusOpts}</select></label> <label>Uitleg (optioneel) <textarea id="rj-note" rows="3" placeholder="Bv. dit was een nieuwsbrief van een leverancier, geen klant."></textarea></label> <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="rj-cancel">Annuleren</button> <button class="btn btn-danger" id="rj-save">Afwijzen</button> </div></div>`);
  $('#rj-cancel').onclick = closeModal;
  $('#rj-save').onclick = async () => {
    try {
      await api(`/api/reviews/${r.id}/${achteraf ? 'reject-reason' : 'reject'}`, 'POST', {
        reason: $('#rj-reason').value,
        shouldBe: $('#rj-should').value ? statusLabel($('#rj-should').value) : '',
        note: $('#rj-note').value,
      });
      closeModal(); toast(achteraf ? 'Reden opgeslagen — de AI leert ervan' : 'Afgewezen'); loadInbox(); refreshInboxBadge();
    } catch (err) { toast(err.message, true); }
  };
}

// ---------- Beantwoorden (echte conversatie) ----------
function openReplyModal(ctx = {}) {
  const templates = state.meta.templates || [];
  const opts = '<option value="">— kies standaardtekst —</option>' + templates.map((t, i) => `<option value="${i}">${esc(t.title)}</option>`).join('');
  const canSend = state.meta.canSendEmail && ctx.email;
  const thread = ctx.thread || [];
  // Onderwerp wordt "Re: <titel>" zodat het een doorlopend gesprek is.
  const subj = ctx.title ? (/^re:/i.test(ctx.title) ? ctx.title : 'Re: ' + ctx.title) : 'Re: uw aanvraag bij Keyservice';
  // Laatste klantbericht om te citeren (zodat het als antwoord leest).
  const lastMsg = [...thread].reverse().find((t) => t.body);
  const sig = (state.meta.emailSignature || '').trim();
  const threadHTML = thread.length
    ? `<div class="reply-thread">${thread.slice(-6).map((t) => `
        <div class="reply-msg-row"><span class="reply-who">${esc(t.sender || 'Klant')}</span> <span class="muted small">${fmtDate(t.at)}</span><div class="reply-msg-txt">${esc(splitQuoted(t.body || '').text.slice(0, 600))}</div></div>`).join('')}</div>`
    : '<div class="muted small">Nog geen eerdere berichten.</div>';

  modal(`
    <h2>Beantwoorden${ctx.name ? ' — ' + esc(ctx.name) : ''}</h2>
    <p class="muted small">${ctx.email ? esc(ctx.email) : 'Geen e-mailadres bekend'}</p>
    <div class="reply-head">Gesprek</div>
    ${threadHTML}
    <div class="row" style="margin-top:12px"> <label>Aan <input id="rep-to" value="${esc(ctx.email || '')}" placeholder="e-mailadres klant"></label> <label>Onderwerp <input id="rep-subject" value="${esc(subj)}"></label> </div>
    <label>WhatsApp-nummer <input id="rep-phone" value="${esc(ctx.phone || '')}" placeholder="06-nummer klant (voor Via WhatsApp)" inputmode="tel"></label>
    <label>Sjabloon invoegen <select id="rep-select">${opts}</select></label>
    <label>Jouw antwoord <textarea id="rep-body" rows="7" placeholder="Typ hier je antwoord aan de klant…"></textarea></label>
    <label style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:4px"><input type="checkbox" id="rep-quote" style="width:auto"> Vorig bericht citeren onder mijn antwoord</label>
    ${sig ? `<p class="muted small" style="margin:8px 0 0">Onder je antwoord komt automatisch:<br><span style="white-space:pre-line;color:var(--ink-soft)">${esc(sig)}</span></p>` : ''}
    <div class="modal-actions"> ${ctx.orderId ? `<button class="btn" id="rep-ai">${icon('sparkles', 14)} AI-concept</button>` : '<span></span>'}
      <div class="right"> <button class="btn" id="rep-close">Sluiten</button> <button class="btn" id="rep-copy">${icon('copy', 14)} Kopieer</button> ${ctx.email ? `<a class="btn" id="rep-mail" href="#" target="_blank" rel="noopener">${icon('mail', 14)} Open in e-mail</a>` : ''}
        <button class="btn ${canSend ? '' : 'btn-primary'}" id="rep-wa">${icon('whatsapp', 14)} Via WhatsApp</button>
        ${canSend ? '<button class="btn btn-primary" id="rep-send">Per e-mail</button>' : ''}
      </div> </div>
    <p class="muted small" id="rep-hint" style="margin-top:10px">${
      canSend ? '“Per e-mail” verstuurt direct met je naam en handtekening; “Via WhatsApp” zet alleen je antwoord (zonder handtekening) in de WhatsApp-wachtrij. Het gesprek blijft op de opdracht bewaard.'
      : ctx.email ? 'E-mail direct versturen staat nog uit (SMTP): gebruik “Via WhatsApp”, “Open in e-mail” of kopieer de tekst.'
      : 'Geen e-mailadres bekend — verstuur je antwoord “Via WhatsApp”.'
    }</p> `);

  // Bouwt de volledige tekst: jouw antwoord + nette handtekening + (optioneel) citaat.
  const fullText = () => {
    let t = $('#rep-body').value.trim();
    if (sig) t += `\n\n${sig}`;
    if ($('#rep-quote')?.checked && lastMsg) {
      const when = fmtDate(lastMsg.at);
      const quoted = splitQuoted(lastMsg.body || '').text.split('\n').map((l) => '> ' + l).join('\n');
      t += `\n\n----- Op ${when} schreef ${lastMsg.sender || 'de klant'}: -----\n${quoted}`;
    }
    return t;
  };

  const aiBtn = $('#rep-ai');
  if (aiBtn) aiBtn.onclick = async () => {
    if (($('#rep-body').value || '').trim() && !confirm('Je hebt al een antwoord getypt. Vervangen door het AI-concept?')) return;
    aiBtn.disabled = true; aiBtn.textContent = 'Bezig…';
    try {
      const out = await api(`/api/orders/${ctx.orderId}/suggest-reply`, 'POST');
      if (out.text) { $('#rep-body').value = out.text; flash('#rep-body'); toast('Concept ingevuld'); }
      else toast('Geen concept (zet de AI aan)', true);
    } catch (err) { toast(err.message, true); }
    aiBtn.disabled = false; aiBtn.innerHTML = `${icon('sparkles', 14)} AI-concept`;
  };
  // Bewust GEEN automatisch AI-concept bij openen: het antwoordvak blijft leeg totdat
  // je zelf op "AI-concept" klikt. Scheelt ook AI-kosten bij elk antwoord.
  // Sjabloon kiezen → tekst in het antwoordvak zetten (bestaande tekst wordt vervangen na bevestiging).
  const tplSel = $('#rep-select');
  if (tplSel) tplSel.onchange = () => {
    const i = tplSel.value;
    if (i === '') return;
    const tpl = templates[Number(i)];
    if (!tpl) return;
    const bodyEl = $('#rep-body');
    if (bodyEl.value.trim() && !confirm('Het antwoordvak wordt vervangen door dit sjabloon. Doorgaan?')) {
      tplSel.value = ''; return;
    }
    bodyEl.value = tpl.body || '';
    flash('#rep-body');
    tplSel.value = ''; // terug naar "kies standaardtekst" zodat je 'm opnieuw kunt kiezen
  };
  $('#rep-close').onclick = closeModal;
  $('#rep-copy').onclick = async () => {
    const t = fullText();
    try { await navigator.clipboard.writeText(t); toast('Tekst gekopieerd'); }
    catch { const b = $('#rep-body'); const eigen = b.value; b.value = t; b.select(); const gelukt = document.execCommand('copy'); b.value = eigen; if (gelukt) toast('Tekst gekopieerd'); else toast('Kopiëren lukt hier niet — selecteer de tekst en kopieer hem zelf', true); }
  };
  const mailBtn = $('#rep-mail');
  if (mailBtn) mailBtn.onclick = () => {
    mailBtn.href = `mailto:${encodeURIComponent($('#rep-to').value)}?subject=${encodeURIComponent($('#rep-subject').value)}&body=${encodeURIComponent(fullText())}`;
  };
  // VIA WHATSAPP (2 okt 2026, keuze eigenaar): alleen het getypte antwoord — een
  // e-mailhandtekening of citaat hoort niet in een appje. Gaat via de normale
  // WhatsApp-wachtrij (pauzeknop/snelheidsrem gelden); bij een opdracht komt het ook
  // in het gesprek op de kaart.
  const waBtn = $('#rep-wa');
  if (waBtn) waBtn.onclick = () => eenKeer(waBtn, async () => {
    const text = $('#rep-body').value.trim();
    if (!text) return toast('Typ eerst een antwoord', true);
    const phone = $('#rep-phone').value.trim();
    if (phone.replace(/\D/g, '').length < 6) { toast('Vul eerst het 06-nummer van de klant in', true); $('#rep-phone').focus(); return; }
    try {
      const out = ctx.orderId
        ? await api(`/api/orders/${ctx.orderId}/whatsapp-antwoord`, 'POST', { text, phone })
        : await api(`/api/chats/nummer/${encodeURIComponent(phone)}/send`, 'POST', { text });
      modalSchoon(); closeModal();
      if (out.nietVerstuurbaar) toast(`Dit appje gaat NIET uit: ${out.nietVerstuurbaar}`, true);
      else toast('In de WhatsApp-wachtrij gezet — wordt zo verstuurd');
      if (ctx.orderId) loadBoard();
    } catch (err) { toast(err.message, true); }
  });
  const sendBtn = $('#rep-send');
  if (sendBtn) sendBtn.onclick = async () => {
    if (!$('#rep-body').value.trim()) return toast('Typ eerst een antwoord', true);
    sendBtn.disabled = true;
    try {
      await api('/api/send-reply', 'POST', {
        to: $('#rep-to').value, subject: $('#rep-subject').value, text: fullText(), orderId: ctx.orderId || null,
      });
      closeModal(); toast('Verstuurd'); loadBoard();
    } catch (err) { toast(err.message, true); sendBtn.disabled = false; }
  };
}

// ---------- Account / wachtwoord ----------
function openAccountModal() {
  modal(`
    <h2>Mijn account</h2> <p class="muted small">${esc(state.me.name)} · ${esc(state.me.email)} · rol: ${esc(state.me.role)}</p>
    <p style="margin:0 0 4px"><button type="button" class="btn btn-sm" id="acc-nieuw">Wat is er veranderd?</button></p>
    <h3 style="margin:16px 0 6px;font-size:15px">${icon('bell', 14)} Meldingen op dit toestel</h3>
    <p class="muted small" style="margin:0 0 8px">${pushUitlegVoorRol()}</p>
    <div id="pushPanel" class="muted small">Laden…</div>
    <h3 style="margin:16px 0 10px;font-size:15px">Wachtwoord wijzigen</h3> <label>Huidig wachtwoord <input id="p-cur" type="password"></label> <label>Nieuw wachtwoord <input id="p-new" type="password" placeholder="minimaal 6 tekens"></label> <label>Herhaal nieuw wachtwoord <input id="p-new2" type="password"></label> <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="p-cancel">Sluiten</button><button class="btn btn-primary" id="p-save">Wijzigen</button> </div></div>`);
  loadPush();
  $('#acc-nieuw').onclick = () => openWatIsNieuw();
  $('#p-cancel').onclick = closeModal;
  $('#p-save').onclick = async () => {
    const cur = $('#p-cur').value, n1 = $('#p-new').value, n2 = $('#p-new2').value;
    if (n1.length < 6) return toast('Nieuw wachtwoord minimaal 6 tekens', true);
    if (n1 !== n2) return toast('Wachtwoorden komen niet overeen', true);
    try { await api('/api/me/password', 'POST', { currentPassword: cur, newPassword: n1 }); closeModal(); toast('Wachtwoord gewijzigd'); }
    catch (err) { toast(err.message, true); }
  };
}

// ---------- Bericht handmatig toevoegen ----------
function openSimulateModal() {
  modal(`
    <h2>Bericht handmatig toevoegen</h2> <p class="muted small">Handig om een bericht uit je <strong>WhatsApp-groep</strong> door te zetten: kopieer het en plak het hieronder. De AI deelt het daarna in.</p> <label>Kanaal <select id="s-channel"> <option value="whatsapp">WhatsApp</option><option value="email">E-mail</option> </select></label> <label>Afzender (naam / nummer / e-mail) <input id="s-sender" placeholder="Jan Jansen of 06-12345678"></label> <label>Groep (optioneel) <input id="s-group" placeholder="bv. DRS WhatsApp groep"></label> <label>Onderwerp (bij e-mail) <input id="s-subject" placeholder="Offerte aanvraag voordeurslot"></label> <label>Bericht <textarea id="s-body" rows="4" placeholder="Hoi, ik ben buitengesloten en kom mijn huis niet in. Kunnen jullie snel langskomen?"></textarea></label> <div class="modal-actions"><span></span><div class="right"> <button class="btn" id="s-cancel">Annuleren</button><button class="btn btn-primary" id="s-save">Versturen</button> </div></div>`);
  $('#s-cancel').onclick = closeModal;
  $('#s-save').onclick = (ev) => eenKeer(ev.currentTarget, async () => {
    const payload = { channel: $('#s-channel').value, sender: $('#s-sender').value, group: $('#s-group').value, subject: $('#s-subject').value, body: $('#s-body').value };
    if (!payload.body) return toast('Bericht verplicht', true);
    try { await api('/api/simulate', 'POST', payload); closeModal(); toast('Bericht ontvangen — zie Inbox'); refreshInboxBadge(); if (state.view === 'inbox') loadInbox(); }
    catch (err) { toast(err.message, true); }
  });
}

// ---------- Status-scan (digest) ----------
async function openDigestModal() {
  modal('<h2>Status-scan</h2><p class="muted small">Bezig met scannen…</p>');
  let d;
  try { d = await api('/api/digest'); }
  catch (err) { modal(`<h2>Status-scan</h2><p class="error">${esc(err.message)}</p><div class="modal-actions"><span></span><div class="right"><button class="btn" onclick="closeModal()">Sluiten</button><button class="btn btn-primary" onclick="openDigestModal()">Opnieuw proberen</button></div></div>`); return; }
  const list = (arr, emptyTxt) => arr.length
    ? `<ul class="digest-list">${arr.map((o) => `<li data-open="${o.id}">${esc(o.title)}${o.customer ? ` <span class="muted">· ${esc(o.customer)}</span>` : ''}</li>`).join('')}</ul>`
    : `<div class="muted small">${emptyTxt}</div>`;
  // Variant met afspraaktijd erbij.
  const apptList = (arr, emptyTxt) => arr.length
    ? `<ul class="digest-list">${arr.map((o) => `<li data-open="${o.id}"><strong>${fmtDate(o.at)}</strong> — ${esc(o.title)}${o.customer ? ` <span class="muted">· ${esc(o.customer)}</span>` : ''}</li>`).join('')}</ul>`
    : `<div class="muted small">${emptyTxt}</div>`;
  const statusBar = Object.values(d.byStatus).map((s) => `<span class="chip">${esc(s.label)}: <strong>${s.count}</strong></span>`).join(' ');
  modal(`
    <h2>Status-scan</h2> <p class="muted small">${d.total} actieve opdrachten · ${d.pendingReviews} wachten in de inbox</p> <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px">${statusBar}</div>
    <div class="digest-block"><h3>Afspraken vandaag (${d.todayAppointments?.length || 0})</h3>${apptList(d.todayAppointments || [], 'Geen afspraken vandaag.')}</div>
    <div class="digest-block"><h3>Afspraken deze week (${d.weekAppointments?.length || 0})</h3>${apptList(d.weekAppointments || [], 'Geen afspraken deze week.')}</div>
    <div class="digest-block"><h3>Klant heeft gereageerd (${d.customerReplied.length})</h3>${list(d.customerReplied, 'Niemand op dit moment.')}</div>
    <div class="digest-block"><h3>Wacht op ons antwoord (${d.awaitingReply.length})</h3>${list(d.awaitingReply, 'Niets openstaand.')}</div>
    <div class="digest-block"><h3>Offerte blijft liggen — 3+ dagen geen reactie (${d.staleQuotes?.length || 0})</h3>${list(d.staleQuotes || [], 'Geen offertes blijven liggen.')}</div>
    <div class="digest-block"><h3>Nog niet bekeken (${d.neverOpened.length})</h3>${list(d.neverOpened, 'Alles is bekeken.')}</div>
    <div class="digest-block"><h3>Lang stil (5+ dagen) (${d.stale.length})</h3>${list(d.stale, 'Niets blijft liggen.')}</div>
    <label class="muted small" style="display:flex;align-items:center;gap:8px;flex-direction:row;margin-top:12px"><input type="checkbox" id="dg-auto" style="width:auto"${digestAutoOn() ? ' checked' : ''}> Dit scherm elke ochtend automatisch openen</label>
    <div class="modal-actions"><span></span><div class="right"><button class="btn btn-primary" id="dg-close">Sluiten</button></div></div> `);
  $('#dg-close').onclick = closeModal;
  // Hier zet de gebruiker het automatisch openen aan of uit (standaard uit).
  const dgAuto = $('#dg-auto');
  if (dgAuto) dgAuto.onchange = () => {
    try {
      localStorage.setItem('ks_digestAuto', dgAuto.checked ? '1' : '0');
      // Vandaag is de scan al bekeken (je staat er nu in te kijken), dus zetten we
      // de dagvlag meteen. Anders sprong het venster bij de eerstvolgende verversing
      // dezelfde dag alsnog open — precies het gedrag waar de klacht over ging.
      if (dgAuto.checked) localStorage.setItem('ks_lastDigest', new Date().toISOString().slice(0, 10));
    } catch {}
    toast(dgAuto.checked ? 'Status-scan opent voortaan elke ochtend automatisch' : 'Automatisch openen staat uit');
  };
  $$('[data-open]', $('#modal')).forEach((li) => li.onclick = () => { const id = li.dataset.open; closeModal(); markSeen(id); openOrderModal(id); });
}

// ---------- DRS-RAPPORT (16 okt 2026, casus 4879 NB Etten-Leur twee keer gemeld) ----------
// Elke afgeronde DRS-opdracht kost een fee en DRS factureert op ons dagrapport. Dit venster
// toont alleen wat nog NIET gemeld is, maakt de tekst klaar (met klantnaam, wens van DRS) en
// vinkt na het plaatsen af. Een opdracht die al als afgerond gemeld is komt hier nooit meer
// terug. Het rapport dat in de DRS-groep verschijnt wordt óók door het CRM gelezen
// (vangnet): dat vinkt vanzelf af en geeft een alarm bij een dubbele melding.
const DRS_KOPJE_LABEL = { afgerond: 'Afgerond', geannuleerd: 'Geannuleerd', offerte: 'Offerte', afspraak: 'Afspraken' };
// In een zin over één opdracht: "gemeld aan DRS als Afspraak" (niet "als Afspraken").
const DRS_KOPJE_EEN = { ...DRS_KOPJE_LABEL, afspraak: 'Afspraak' };
const DRS_DAGEN = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
function drsKorteDatum(datum) {
  const m = String(datum || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  return `${DRS_DAGEN[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()].slice(0, 2).toLowerCase()} ${m[3]}-${m[2]}`;
}
function drsKop(datum) {
  const m = String(datum || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${DRS_DAGEN[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]} ${m[3]}-${m[2]}` : '';
}
// null = niet van toepassing (geen DRS of status hoort niet in het rapport).
function drsMeldInfo(o) {
  const kopjes = state.meta?.drsRapport?.kopjes;
  if (!kopjes || !o || !o.isDrs || !o.drsCat || !kopjes.includes(o.drsCat)) return null;
  return { cat: o.drsCat, gemeld: (o.drsGemeld && o.drsGemeld[o.drsCat]) || null };
}
const DRS_VIA = { crm: 'via het DRS-rapport in het CRM', groep: 'gelezen uit het rapport in de DRS-groep', handmatig: 'met de hand aangevinkt', aangenomen: 'bij de start als gemeld aangenomen' };
// Tekst in hetzelfde formaat als het dagrapport in de groep (*vet* = WhatsApp-opmaak).
function drsRapportTekst(datum, regels) {
  const delen = [`*${drsKop(datum)}*`];
  for (const cat of Object.keys(DRS_KOPJE_LABEL)) {
    const lijst = regels.filter((r) => r.cat === cat).map((r) => String(r.regel || '').replace(/\s*\n+\s*/g, ' ').trim()).filter(Boolean);
    if (lijst.length) delen.push(`*${DRS_KOPJE_LABEL[cat]}:*\n\n${lijst.join('\n\n')}`);
  }
  return delen.join('\n\n');
}
async function kopieerNaarKlembord(tekst, terugvalVeld) {
  try { await navigator.clipboard.writeText(tekst); return true; }
  catch {
    try { if (terugvalVeld) { terugvalVeld.removeAttribute('readonly'); terugvalVeld.value = tekst; terugvalVeld.select(); const ok = document.execCommand('copy'); terugvalVeld.setAttribute('readonly', ''); return ok; } }
    catch { /* niets */ }
    return false;
  }
}
// Keuze per toestel in het venster. Nieuwe sleutel sinds 24 okt 2026 (Offerte en Afspraken
// standaard erbij): een oude keuze van vóór die tijd zou ze op dit toestel blijven verbergen.
const DRS_KOPJES_OPSLAG = 'ksDrsKopjesV2';
function drsKopjesKeuze(standaard) {
  try {
    localStorage.removeItem('ksDrsKopjes');
    const k = JSON.parse(localStorage.getItem(DRS_KOPJES_OPSLAG) || 'null');
    if (Array.isArray(k) && k.length) return k.filter((x) => DRS_KOPJE_LABEL[x]);
  } catch { /* geen opslag */ }
  return standaard || Object.keys(DRS_KOPJE_LABEL);
}
async function openDrsRapport() {
  const st = state._drs = state._drs || {};
  // Bij herladen vanuit het venster zelf de lijst laten staan (geen flits); anders "Bezig…".
  if (!$('#modal [data-drs]')) modal('<h2 data-drs>DRS-rapport</h2><p class="muted small">Bezig met ophalen…</p>');
  let d;
  try {
    const kopjes = st.kopjes || drsKopjesKeuze(state.meta?.drsRapport?.kopjes);
    d = await api(`/api/drs-rapport?kopjes=${encodeURIComponent(kopjes.join(','))}`);
  } catch (err) {
    modal(`<h2>DRS-rapport</h2><p class="error">${esc(err.message)}</p><div class="modal-actions"><span></span><div class="right"><button class="btn" onclick="closeModal()">Sluiten</button><button class="btn btn-primary" onclick="openDrsRapport()">Opnieuw proberen</button></div></div>`);
    return;
  }
  // Intussen een ánder venster geopend? Dan dat niet overschrijven (review 16 okt).
  if (!$('#modal [data-drs]') || $('#modalRoot').hidden) return;
  st.data = d; st.kopjes = d.kopjes; st.datum = st.datum && st.datumVoor === d.datum ? st.datum : d.datum; st.datumVoor = d.datum;
  // Vinkjes: recente opdrachten aan, oudere (>2 dagen, misschien al met de hand gemeld) uit.
  // Eerder gemaakte keuzes en aangepaste regels BLIJVEN bij herladen (review 16 okt: anders
  // stond een bewust uitgevinkte opdracht ineens weer aangevinkt).
  const oud = st.keuze;
  st.keuze = new Map(d.items.map((i) => { const k = `${i.orderId}|${i.cat}`; return [k, (oud && oud.get(k)) || { aan: !i.ouder, regel: i.regel }]; }));
  tekenDrsRapport();
}
function tekenDrsRapport() {
  const st = state._drs; const d = st.data;
  const sleutel = (i) => `${i.orderId}|${i.cat}`;
  const rij = (i) => {
    const k = st.keuze.get(sleutel(i)) || { aan: false, regel: i.regel };
    return `<div class="drs-rij${i.waarschuwingen.length ? ' drs-let-op' : ''}" data-k="${esc(sleutel(i))}" data-geen-wijziging>
      <label class="drs-vink"><input type="checkbox" class="drs-aan" ${k.aan ? 'checked' : ''} aria-label="Meenemen in het rapport"></label>
      <div class="drs-rij-in">
        <input class="drs-regel" value="${esc(k.regel)}" aria-label="Regel in het rapport">
        <div class="muted small">${esc(DRS_KOPJE_LABEL[i.cat])}${i.sindsDatum ? ` op ${esc(drsKorteDatum(i.sindsDatum))}` : ''}${i.ingeklapt ? ' · al ingeklapt' : ''} · <button type="button" class="linkbtn drs-open" data-id="${esc(i.orderId)}">opdracht</button> · <button type="button" class="linkbtn drs-al" title="Staat al in een eerder rapport (bv. zelf getypt) — vink af zonder hem nu te melden">was al gemeld</button></div>
        ${i.waarschuwingen.map((w) => `<div class="drs-waarschuwing">${icon('bell', 12)} ${esc(w)}</div>`).join('')}
      </div>
    </div>`;
  };
  const recent = d.items.filter((i) => !i.ouder); const ouder = d.items.filter((i) => i.ouder);
  const perKopje = (lijst) => Object.keys(DRS_KOPJE_LABEL).filter((c) => lijst.some((i) => i.cat === c))
    .map((c) => `<h3 class="drs-kopje">${esc(DRS_KOPJE_LABEL[c])} <span class="muted small">(${lijst.filter((i) => i.cat === c).length})</span></h3>${lijst.filter((i) => i.cat === c).map(rij).join('')}`).join('');
  const alarmen = (d.alarmen || []).map((a) => `<div class="drs-alarm" data-alarm="${esc(a.id)}">
      <div><strong>${a.mogelijk ? 'Mogelijk dubbel' : 'Dubbel'} gemeld aan DRS:</strong> ${esc(a.uitleg || `${a.postcode} ${a.plaats || ''}`)} — in het rapport van ${esc(drsKorteDatum(a.datum))}.${a.terugkijken ? ' <span class="muted small">(gevonden bij het terugkijken)</span>' : ''}<div class="muted small">${a.mogelijk ? 'Controleer of het om dezelfde klus gaat.' : 'Laat DRS weten dat het om één opdracht gaat, anders betaal je twee keer.'}</div></div>
      <div class="drs-alarm-knoppen">${a.orderId ? `<button type="button" class="btn btn-sm drs-open" data-id="${esc(a.orderId)}">Opdracht</button>` : ''}<button type="button" class="btn btn-sm drs-alarm-ok">Afgehandeld</button></div>
    </div>`).join('');
  const kopjesKeuze = Object.entries(DRS_KOPJE_LABEL).map(([c, l]) => `<label class="drs-chipkeuze"><input type="checkbox" class="drs-kopje-keuze" value="${c}" ${st.kopjes.includes(c) ? 'checked' : ''}> ${esc(l)}</label>`).join('');
  const maandNaam = d.maand ? new Date(`${d.maand.maand}-15T12:00:00Z`).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }) : '';
  const VIA_KORT = { crm: 'CRM', groep: 'uit de groep', handmatig: 'met de hand' };
  const geschiedenis = (d.rapporten || []).map((r) => `<div class="drs-hist">
      <div><strong>${esc(drsKorteDatum(r.datum))}</strong> · ${esc(VIA_KORT[r.via] || r.via)}${r.door ? ` · ${esc(r.door)}` : ''} · ${r.aantal} regel(s)${r.afgerond ? `, ${r.afgerond} afgerond` : ''}${r.dubbel ? ` · <span class="drs-rood">${r.dubbel} dubbel</span>` : ''}${r.ongedaan ? ' · <span class="muted">ongedaan gemaakt</span>' : ''}
      ${(r.regels || []).filter((x) => x.uitkomst && !/^gemeld$/.test(x.uitkomst)).slice(0, 6).map((x) => `<div class="muted small">${esc(x.postcode || '')} ${esc(x.uitkomst)}</div>`).join('')}</div>
      ${r.via === 'crm' && !r.ongedaan ? `<button type="button" class="btn btn-sm drs-ongedaan" data-r="${esc(r.id)}" title="Vinkjes van dit rapport terugzetten (bv. per ongeluk afgevinkt)">Ongedaan</button>` : ''}
    </div>`).join('') || '<div class="muted small">Nog geen rapporten.</div>';
  const maandLijst = (d.maand?.rijen || []).map((x) => `<div class="small">${esc(drsKorteDatum(x.datum))} — ${esc(x.regel)}</div>`).join('');
  modal(`
    <h2 data-drs>DRS-rapport</h2>
    <p class="muted small">Alleen DRS-opdrachten die nog <strong>niet</strong> aan DRS gemeld zijn. Wat al als afgerond gemeld is, komt hier nooit meer terug — zo betaal je nooit twee keer. Plaats je het rapport in de DRS-groep, dan leest het CRM het ook terug en vinkt het vanzelf af.</p>
    ${alarmen}
    <div class="drs-balk" data-geen-wijziging>
      <label>Datum in de kop <input type="date" id="drsDatum" value="${esc(st.datum)}"></label>
      <div class="drs-kopjes">${kopjesKeuze}</div>
    </div>
    ${d.items.length ? `${perKopje(recent)}${ouder.length ? `<details class="drs-ouder"${recent.length ? '' : ' open'}><summary>Ouder dan 2 dagen — controleer of deze al gemeld zijn (${ouder.length})</summary><p class="muted small">Staan standaard uit. Wel gemeld? Tik op "was al gemeld". Nog niet? Vink aan om mee te nemen.</p>${perKopje(ouder)}</details>` : ''}`
      : `<div class="drs-leeg">${icon('check', 16)} Alles is gemeld — er staat niets meer open voor DRS${st.kopjes.length < 4 ? ' (in de gekozen kopjes)' : ''}.</div>`}
    ${d.items.length ? `<label class="muted small" style="margin-top:12px">Voorbeeld — zo komt het in de groep</label>
    <div data-geen-wijziging><textarea id="drsTekst" rows="9" readonly></textarea></div>
    <div id="drsNaKopie" class="drs-nakopie" hidden>
      <div><strong>Gekopieerd ✓</strong> Plak het rapport in de DRS-groep (lang drukken → Plakken). Staat het erin?</div>
      <div class="drs-nakopie-knoppen"><button type="button" class="btn btn-success" id="drsGeplaatst">✓ Geplaatst — vink af</button><button type="button" class="btn" id="drsNogNiet">Nog niet</button></div>
    </div>` : ''}
    <details class="drs-geschiedenis"><summary>Geschiedenis en controle DRS-factuur</summary>
      ${d.maand ? `<p><strong>${esc(maandNaam)}:</strong> ${d.maand.afgerond} opdracht(en) als afgerond gemeld aan DRS. Vergelijk dit met de factuur van DRS.</p>${maandLijst ? `<details><summary class="small">Toon de lijst</summary>${maandLijst}</details>` : ''}` : ''}
      <h3 class="drs-kopje">Laatste rapporten</h3>${geschiedenis}
    </details>
    <div class="modal-actions"><button class="btn" id="drsSluit">Sluiten</button><div class="right">${d.items.length ? `<span class="muted small" id="drsTelling"></span><button class="btn btn-primary" id="drsKopieer">${icon('copy', 14)} Kopieer rapport</button>` : ''}</div></div>`);
  const m = $('#modal');
  const gekozen = () => d.items.filter((i) => (st.keuze.get(sleutel(i)) || {}).aan).map((i) => ({ orderId: i.orderId, cat: i.cat, regel: (st.keuze.get(sleutel(i)) || {}).regel || i.regel }));
  const ververs = () => {
    const g = gekozen();
    const t = $('#drsTekst'); if (t) t.value = g.length ? drsRapportTekst(st.datum, g) : '';
    const tel = $('#drsTelling'); if (tel) tel.textContent = g.length ? `${g.length} opdracht(en)` : 'niets aangevinkt';
    const kb = $('#drsKopieer'); if (kb) kb.disabled = !g.length;
  };
  ververs();
  $('#drsSluit').onclick = closeModal;
  $('#drsDatum').onchange = (e) => { if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) { st.datum = e.target.value; ververs(); } };
  $$('.drs-kopje-keuze', m).forEach((c) => c.onchange = () => {
    const k = $$('.drs-kopje-keuze', m).filter((x) => x.checked).map((x) => x.value);
    if (!k.length) { c.checked = true; return toast('Kies minstens één kopje', true); }
    st.kopjes = k; try { localStorage.setItem(DRS_KOPJES_OPSLAG, JSON.stringify(k)); } catch { /* geen opslag */ }
    openDrsRapport();
  });
  $$('.drs-rij', m).forEach((r) => {
    const k = st.keuze.get(r.dataset.k);
    $('.drs-aan', r).onchange = (e) => { k.aan = e.target.checked; ververs(); };
    $('.drs-regel', r).oninput = (e) => { k.regel = e.target.value; ververs(); };
    $('.drs-al', r).onclick = (ev) => { const b = ev.currentTarget; eenKeer(b, async () => {
      const [orderId, cat] = r.dataset.k.split('|');
      // Eerst vragen (24 nov 2026): de knop staat vlak naast "opdracht" en één tik haalde de
      // opdracht voorgoed uit het rapport, zonder dat hij aan DRS gemeld werd.
      if (!confirm(`"${k.regel}"\n\nAfvinken als AL GEMELD aan DRS? Hij komt dan niet meer in het rapport.\n\nOK = ja, was al gemeld.  Annuleren = laten staan.`)) return;
      try { await api('/api/drs-rapport/markeer', 'POST', { via: 'handmatig', items: [{ orderId, cat, regel: k.regel }] }); toast('Afgevinkt als al gemeld'); openDrsRapport(); }
      catch (err) { toast(err.message, true); }
    }); };
  });
  $$('.drs-open', m).forEach((b) => b.onclick = () => { closeModal(); openOrderVers(b.dataset.id); });
  $$('.drs-alarm-ok', m).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    try { await api(`/api/drs-rapport/alarm/${b.closest('[data-alarm]').dataset.alarm}/afgehandeld`, 'POST', {}); openDrsRapport(); }
    catch (err) { toast(err.message, true); }
  }));
  $$('.drs-ongedaan', m).forEach((b) => b.onclick = () => eenKeer(b, async () => {
    if (!confirm('De vinkjes van dit rapport terugzetten? De opdrachten staan daarna weer bij "nog te melden". Doe dit alleen als het rapport NIET in de groep is geplaatst.')) return;
    try { const r = await api('/api/drs-rapport/ongedaan', 'POST', { rapportId: b.dataset.r }); toast(`${r.teruggezet} opdracht(en) teruggezet`); openDrsRapport(); }
    catch (err) { toast(err.message, true); }
  }));
  const kopieer = $('#drsKopieer');
  if (kopieer) kopieer.onclick = async () => {
    // Kopiëren meteen in de tik (iOS staat het klembord alleen toe bij een directe tik).
    const tekst = $('#drsTekst').value;
    const gelukt = await kopieerNaarKlembord(tekst, $('#drsTekst'));
    // Lukt kopiëren niet (oudere telefoon)? Dan zelf selecteren — de "Geplaatst"-knop blijft
    // bruikbaar (review 16 okt: anders kon je niet meer afvinken).
    if (!gelukt) { const t = $('#drsTekst'); if (t) { t.focus(); t.select(); } toast('Kopiëren lukte niet automatisch — de tekst is geselecteerd: kopieer hem zelf (lang drukken → Kopiëren)', true); }
    st.gekopieerd = { tekst, items: gekozen(), datum: st.datum };
    $('#drsNaKopie').hidden = false;
    $('#drsNaKopie').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const geplaatst = $('#drsGeplaatst');
  if (geplaatst) geplaatst.onclick = () => eenKeer(geplaatst, async () => {
    const g = st.gekopieerd; if (!g || !g.items.length) return;
    try {
      const r = await api('/api/drs-rapport/markeer', 'POST', { items: g.items, datum: g.datum, tekst: g.tekst });
      // Het rapport kan al via de groep zijn teruggelezen (dan heeft het CRM ze al afgevinkt).
      toast(r.gemarkeerd ? `${r.gemarkeerd} opdracht(en) afgevinkt als gemeld aan DRS${r.alGemeld ? ` (${r.alGemeld} stond(en) al afgevinkt uit de groep)` : ''}` : r.alGemeld ? 'Al afgevinkt — het rapport is al uit de DRS-groep gelezen ✓' : 'Niets nieuws af te vinken');
      st.gekopieerd = null; st.datum = null; st.keuze = null;
      openDrsRapport();
      if (state.view === 'board') loadBoard().catch(() => {});
    } catch (err) { toast(err.message, true); }
  });
  const nogNiet = $('#drsNogNiet');
  if (nogNiet) nogNiet.onclick = () => { $('#drsNaKopie').hidden = true; toast('Niets afgevinkt. Het CRM vinkt ze ook vanzelf af zodra het rapport in de groep staat.'); };
}
// Regel in de opdracht: "Gemeld aan DRS" + vinkje (alleen kantoor, alleen DRS).
function drsKaartRegel(o) {
  const di = drsMeldInfo(o);
  if (!di) return '';
  const g = di.gemeld;
  return `<div class="drs-kaart ${g ? 'gemeld' : ''}" id="f-drs">${g
    ? `${icon('check', 14)} <span>Gemeld aan DRS als <strong>${esc(DRS_KOPJE_EEN[di.cat])}</strong> op ${esc(drsKorteDatum(g.datum))}${g.door ? ` door ${esc(g.door)}` : ''} <span class="muted small">(${esc(DRS_VIA[g.via] || g.via || '')})</span></span> <button type="button" class="btn btn-sm" id="f-drs-uit" title="Alleen als hij NIET in een rapport heeft gestaan">Ongedaan</button>`
    : `<span><strong>Nog niet gemeld aan DRS</strong> als ${esc(DRS_KOPJE_EEN[di.cat])} — komt in het DRS-rapport.</span> <button type="button" class="btn btn-sm" id="f-drs-aan" title="Staat al in een rapport (bv. zelf getypt)">✓ Is al gemeld</button>`}</div>`;
}
function bindDrsKaartRegel(o) {
  const zet = (gemeld) => (ev) => { const b = ev.currentTarget; eenKeer(b, async () => {
    if (!gemeld && !confirm('Vinkje "gemeld aan DRS" weghalen? Doe dit alleen als deze opdracht NIET in een rapport aan DRS heeft gestaan — anders meld je hem dubbel.')) return;
    try {
      const r = await api(`/api/orders/${o.id}/drs-gemeld`, 'POST', { cat: o.drsCat, gemeld });
      o.drsGemeld = r.drsGemeld || undefined;
      const el = $('#f-drs'); if (el) { el.outerHTML = drsKaartRegel(o); bindDrsKaartRegel(o); }
      toast(gemeld ? 'Afgevinkt als gemeld aan DRS' : 'Vinkje weggehaald — staat weer bij "nog te melden"');
      if (state.view === 'board') loadBoard().catch(() => {});
    } catch (err) { toast(err.message, true); }
  }); };
  const aan = $('#f-drs-aan'); if (aan) aan.onclick = zet(true);
  const uit = $('#f-drs-uit'); if (uit) uit.onclick = zet(false);
}

// ---------- Dubbele klanten samenvoegen ----------
async function openDuplicatesModal() {
  modal('<h2>Dubbele klanten</h2><p class="muted small">Zoeken naar dubbele klanten…</p>');
  let groups;
  try { groups = await api('/api/customers/duplicates'); }
  catch (err) { modal(`<h2>Dubbele klanten</h2><p class="error">${esc(err.message)}</p><div class="modal-actions"><span></span><div class="right"><button class="btn" onclick="closeModal()">Sluiten</button></div></div>`); return; }
  if (!groups.length) {
    modal('<h2>Dubbele klanten</h2><p>Geen dubbele klanten gevonden.</p><div class="modal-actions"><span></span><div class="right"><button class="btn btn-primary" id="d-close">Sluiten</button></div></div>');
    $('#d-close').onclick = closeModal; return;
  }
  const blocks = groups.map((grp, gi) => `
    <div class="dup-group"> <div class="muted small">Mogelijke dezelfde klant:</div> ${grp.map((c, ci) => `
        <label class="dup-row"> <input type="radio" name="primary-${gi}" value="${c.id}" ${ci === 0 ? 'checked' : ''}> <span><strong>${esc(c.name)}</strong> · ${esc(c.email || '')} ${esc(c.phone || '')} <span class="muted">(${c.orderCount} opdrachten)</span></span> </label>`).join('')}
      <button class="btn btn-sm btn-primary" data-merge="${gi}">Samenvoegen tot gekozen klant</button> </div>`).join('');
  modal(`<h2>Dubbele klanten (${groups.length})</h2> <p class="muted small">Kies per groep de juiste hoofdklant en voeg samen. Opdrachten worden verplaatst.</p> ${blocks}
    <div class="modal-actions"><span></span><div class="right"><button class="btn btn-primary" id="d-close">Sluiten</button></div></div>`);
  $('#d-close').onclick = closeModal;
  $$('[data-merge]').forEach((b) => b.onclick = async () => {
    const gi = b.dataset.merge;
    const primaryId = $(`input[name="primary-${gi}"]:checked`).value;
    const mergeIds = groups[gi].map((c) => c.id);
    const blijft = (groups[gi].find((c) => c.id === primaryId) || {}).name || 'de gekozen klant';
    if (!confirm(`${mergeIds.length} klanten samenvoegen tot één?\n\nAlle opdrachten, facturen en berichten gaan naar "${blijft}". De andere klant${mergeIds.length > 2 ? 'en verdwijnen' : ' verdwijnt'}. Dit kan niet ongedaan worden gemaakt.`)) return;
    try {
      const r = await api('/api/customers/merge', 'POST', { primaryId, mergeIds });
      toast(`Samengevoegd (${r.movedOrders} opdrachten verplaatst)`);
      openDuplicatesModal();
      if (state.view === 'customers') loadCustomers();
    } catch (err) { toast(err.message, true); }
  });
}

// ---------- Buttons & modal infra ----------
function bindButtons() {
  $('#drsReportBtn')?.addEventListener('click', () => openDrsRapport());
  $('#newOrderBtn')?.addEventListener('click', () => openOrderModal());
  $('#phoneOrderBtn')?.addEventListener('click', openPhoneIntakeModal);
  $('#newCustomerBtn')?.addEventListener('click', () => openCustomerModal());
  $('#importCustomersBtn')?.addEventListener('click', openImportModal);
  $('#campaignBtn')?.addEventListener('click', openCampaignModal);
  $('#newMonteurBtn')?.addEventListener('click', () => openMonteurModal());
  $('#newUserBtn')?.addEventListener('click', () => openUserModal());
  $('#simulateBtn')?.addEventListener('click', () => openSimulateModal());
  $('#pasteOrderBtn')?.addEventListener('click', openPasteOrderModal);
  $('#boardSearch')?.addEventListener('input', () => { clearTimeout(window._boardZoekT); window._boardZoekT = setTimeout(() => { renderBoard(); zoekInArchief(); }, 180); }); // debounce (audit 16 sep); ook in de ingeklapte agenda's (5 okt)
  // Periode wisselen = opnieuw laden (mét of zonder ingeklapte kaarten), niet alleen filteren.
  $('#boardPeriodFilter')?.addEventListener('change', loadBoard);
  $('#boardMonteurFilter')?.addEventListener('change', () => { renderBoard(); zoekInArchief(); });
  $('#customerSearch')?.addEventListener('input', renderCustomers);
  $('#trashSearch')?.addEventListener('input', renderTrash);
  $('#agendaScope')?.addEventListener('change', renderAgenda);
  $('#invFilter')?.addEventListener('change', renderInvoices);
  $('#invSearch')?.addEventListener('input', () => { clearTimeout(window._invZoekT); window._invZoekT = setTimeout(renderInvoices, 150); }); // debounce (28 sep 2026)
  $('#attachMgrBtn')?.addEventListener('click', openAttachmentManager); // punt 18: ook buiten Instellingen
  $('#newInvoiceBtn')?.addEventListener('click', () => openNewInvoiceFlow('factuur'));
  $('#newQuoteBtn')?.addEventListener('click', () => openNewInvoiceFlow('offerte'));
  $('#finMonth')?.addEventListener('change', loadFinance);
  $('#finAddIncome')?.addEventListener('click', () => openFinanceEntry('income'));
  $('#finAddExpense')?.addEventListener('click', () => openFinanceEntry('expense'));
  $('#finImport')?.addEventListener('click', openImportIncome);
  $('#finBackfill')?.addEventListener('click', openBackfillModal);
  $('#finSettings')?.addEventListener('click', openFinanceSettings);
  $('#inboxFilter')?.addEventListener('change', () => loadInbox());
  $('#selectAll')?.addEventListener('change', (e) => {
    // Ook de selectie zelf bijwerken (inboxSel): zonder dat verdwenen alle vinkjes bij de
    // eerstvolgende verversing en liep het scherm gewoon door met verversen.
    $$('.r-select').forEach((c) => { c.checked = e.target.checked; if (c.checked) inboxSel.add(c.dataset.id); else inboxSel.delete(c.dataset.id); });
    $$('#inboxLijst .il-vink').forEach((c) => { c.checked = e.target.checked; });
    updateBulkCount();
  });
  $('#bulkRejectBtn')?.addEventListener('click', async () => {
    const ids = selectedReviewIds();
    if (!ids.length) return toast('Selecteer eerst berichten', true);
    if (!confirm(`${ids.length} geselecteerde berichten afwijzen? Dit traint ook de AI.`)) return;
    try { const r = await api('/api/reviews/bulk-reject', 'POST', { ids }); toast(`${r.count} afgewezen`); loadInbox(); refreshInboxBadge(); }
    catch (err) { toast(err.message, true); }
  });
  $('#rejectAllOverigeBtn')?.addEventListener('click', async () => {
    if (!confirm('ALLE berichten in "Overige" (geklets) afwijzen? Dit traint de AI dat dit geen opdrachten zijn.')) return;
    try { const r = await api('/api/reviews/bulk-reject', 'POST', { scope: 'overige' }); toast(`${r.count} geklets afgewezen`); loadInbox(); refreshInboxBadge(); }
    catch (err) { toast(err.message, true); }
  });
  $('#rejectAllPendingBtn')?.addEventListener('click', async () => {
    if (!confirm('ALLE berichten in "Te controleren" afwijzen? Gebruik dit om een achterstand op te ruimen — het traint de AI dat dit geen opdrachten waren.')) return;
    try { const r = await api('/api/reviews/bulk-reject', 'POST', { scope: 'pending' }); toast(`${r.count} afgewezen`); loadInbox(); refreshInboxBadge(); }
    catch (err) { toast(err.message, true); }
  });
  $('#emptyRejectedBtn')?.addEventListener('click', async () => {
    if (!confirm('De inbox-prullenbak definitief legen? Dit kan niet ongedaan worden gemaakt.')) return;
    try { const r = await api('/api/reviews/empty-rejected', 'POST'); toast(`${r.removed} definitief verwijderd`); loadInbox(); }
    catch (err) { toast(err.message, true); }
  });
  $('#bulkApproveBtn')?.addEventListener('click', async () => {
    const pct = Number($('#bulkApprovePct').value);
    if (!confirm(`Alle inbox-berichten met AI-zekerheid van ${pct}% of hoger goedkeuren?\n\nElk bericht wordt een opdracht en gaat — als dat zo is ingesteld — meteen door naar de monteur.`)) return;
    try { const r = await api('/api/reviews/bulk-approve', 'POST', { minConfidence: pct }); toast(r.count ? `${r.count} goedgekeurd (≥${pct}%)` : 'Geen berichten boven de drempel'); loadInbox(); refreshInboxBadge(); loadBoard(); }
    catch (err) { toast(err.message, true); }
  });
  $('#cleanupBtn')?.addEventListener('click', async () => {
    if (!confirm('De inbox opschonen? Geklets wordt verplaatst naar "Overige", echte aanvragen blijven staan.')) return;
    try { const r = await api('/api/reviews/recategorize', 'POST'); toast(r.moved ? `${r.moved} geklets verplaatst naar Overige` : 'Niets te verplaatsen'); loadInbox(); refreshInboxBadge(); }
    catch (err) { toast(err.message, true); }
  });
  $('#digestBtn')?.addEventListener('click', openDigestModal);
  $('#ovDigestBtn')?.addEventListener('click', openDigestModal);
  $('#ovDailyCheck')?.addEventListener('click', openDailyCheck);
  $('#mededelingBtn')?.addEventListener('click', () => openMededelingen());
  $('#collapseBtnFoot')?.addEventListener('click', () => $('#collapseBtn')?.click()); // mobiel: onderaan het bord
  $('#collapseBtn')?.addEventListener('click', async () => {
    const naam = state.channel === 'email' ? 'E-mail' : state.channel === 'whatsapp' ? 'WhatsApp' : 'Alle';
    // Alleen afgehandeld of een afspraak van vandaag of eerder — open opdrachten blijven
    // staan (audit 16 okt: de knop klapte alles in, ook lopende klussen). Zelfde regel als de server.
    const vandaag = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
    const afgehandeld = new Set((state.meta?.statuses || []).filter((x) => x.secondary).map((x) => x.key).concat(['afgerond', 'geannuleerd']));
    const zichtbaar = filteredOrders();
    const klaar = zichtbaar.filter((o) => afgehandeld.has(o.status) || (o.status === 'afspraak_ingepland' && o.appointmentAt && String(o.appointmentAt).slice(0, 10) <= vandaag));
    if (!klaar.length) return toast('Er staan geen afgehandelde opdrachten om in te klappen (open opdrachten blijven altijd staan)', true);
    if (!confirm(`${klaar.length} afgehandelde opdracht(en) van "${naam}" nu inklappen in een gedateerde bundel?${zichtbaar.length > klaar.length ? ` De ${zichtbaar.length - klaar.length} open opdracht(en) blijven op het bord staan.` : ''} Je vindt ze terug onder "Ingeklapte agenda's".`)) return;
    try {
      const r = await api('/api/archives/collapse', 'POST', { channel: state.channel, ids: klaar.map((o) => o.id) });
      loadBoard();
      if (r.count && r.key) {
        toastUndo(`${r.count} opdracht(en) ingeklapt`, async () => { await api('/api/archives/uncollapse', 'POST', { key: r.key }); toast('Inklappen ongedaan gemaakt'); loadBoard(); }, 12000);
      } else { toast('Niets ingeklapt'); }
    } catch (err) { toast(err.message, true); }
  });
  $('#boardBulkDelete')?.addEventListener('click', async () => {
    const ids = selectedCardIds();
    if (!ids.length) return;
    if (!confirm(`${ids.length} opdracht(en) naar de prullenbak verplaatsen?`)) return;
    const knop = $('#boardBulkDelete'); knop.disabled = true;
    try { let n = 0; for (const id of ids) { await api(`/api/orders/${id}`, 'DELETE'); n++; knop.textContent = `${n} van ${ids.length}…`; } clearBoardSel(); loadBoard(); toastUndo(`${ids.length} naar prullenbak`, () => restoreOrders(ids)); }
    catch (err) { toast(err.message, true); }
    finally { knop.disabled = false; knop.textContent = 'Naar prullenbak'; }
  });
  // Status-kiezer vullen + bulk-status toepassen op alle geselecteerde kaarten.
  const bulkSel = $('#boardBulkStatus');
  if (bulkSel) bulkSel.innerHTML = statusOptionsHTML();
  $('#boardBulkApply')?.addEventListener('click', async () => {
    const ids = selectedCardIds();
    const status = $('#boardBulkStatus')?.value;
    if (!ids.length || !status) return;
    const label = statusLabel(status);
    if (!confirm(`${ids.length} opdracht(en) op "${label}" zetten?`)) return;
    let ok = 0; let mislukt = 0; let laatsteFout = '';
    const knop = $('#boardBulkApply'); knop.disabled = true; const knopTekst = knop.textContent;
    for (const id of ids) { try { await api(`/api/orders/${id}`, 'PATCH', { status }); ok++; } catch (err) { mislukt++; laatsteFout = err.message || ''; } knop.textContent = `${ok + mislukt} van ${ids.length}…`; }
    knop.disabled = false; knop.textContent = knopTekst;
    if (mislukt) toast(`${ok} opdracht(en) → ${label}, ${mislukt} mislukt${laatsteFout ? ': ' + laatsteFout : ''}`, true);
    else toast(`${ok} opdracht(en) → ${label}`);
    clearBoardSel();
    loadBoard();
  });
  $('#boardBulkClear')?.addEventListener('click', clearBoardSel);
  $('#dupBtn')?.addEventListener('click', openDuplicatesModal);
  $('#emptyTrashBtn')?.addEventListener('click', async () => {
    if (!confirm('De hele prullenbak definitief legen?')) return;
    try { const r = await api('/api/trash/empty', 'POST'); toast(`${r.removed} opdrachten verwijderd`); loadTrash(); }
    catch (err) { toast(err.message, true); }
  });
}

function modal(html) {
  // Opent er vanuit een OPDRACHT een vervolgvenster (werkbon, monteur, samenvoegen,
  // afspraak annuleren …)? Dan de scrollstand van die opdracht onthouden, zodat
  // "Terug/Annuleren" weer op dezelfde plek uitkomt (28 sep 2026, audit schermcode).
  const mEl = $('#modal');
  if (!$('#modalRoot').hidden && mEl.dataset.kaart) _kaartScroll = { id: mEl.dataset.kaart, root: $('#modalRoot').scrollTop, sheet: mEl.scrollTop, tab: mEl.dataset.ovtab || '' };
  delete mEl.dataset.kaart; delete mEl.dataset.ovtab;
  $('#modal').innerHTML = html;
  $('#modalRoot').hidden = false;
  $('#modalRoot').scrollTop = 0;
  // Op mobiel is #modal ZELF de scroller (bottom-sheet). Die hield zijn oude stand
  // als er vanuit een gescrold venster een vervolgvenster opende (Snel antwoord,
  // factuur, werkbon …) → nieuw venster halverwege/onderaan (28 sep 2026, audit).
  $('#modal').scrollTop = 0;
  // Nieuw venster = schone lei voor de "niet opgeslagen"-controle (sluitDoorGebruiker).
  modalSchoon();
  // ECHTE scroll-lock (iOS): body vastpinnen op de huidige scrollpositie.
  // Zonder dit schilderde Safari de vaste onderbalk soms op de oude positie
  // ("zwevende balk") en sprong de pagina na sluiten naar boven. Alleen de
  // positie bewaren bij de EERSTE modal (modal() wordt soms geketend aangeroepen).
  if (!document.body.classList.contains('modal-open')) {
    const y = window.scrollY || 0;
    document.body.dataset.lockY = String(y);
    document.body.style.top = `-${y}px`;
  }
  document.body.classList.add('modal-open'); // achtergrond vastzetten
  $('.modal-backdrop').onclick = () => sluitDoorGebruiker();
  // Toegankelijkheid (audit 16 sep): dialoog-semantiek + focus naar het eerste veld;
  // bij sluiten terug naar de knop die het venster opende.
  const m = $('#modal'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  if (!document.body.classList.contains('modal-focus-bewaard')) { modal._opener = document.activeElement; document.body.classList.add('modal-focus-bewaard'); }
  // [data-geen-focus]: een knop die niet vanzelf de focus mag krijgen (bv. "Corrigeren" op een
  // vergrendelde factuur — een losse Enter moet daar niets in gang zetten).
  const eerste = m.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=file]), textarea, select, button.btn-primary, button:not([data-geen-focus])');
  if (eerste && !window.matchMedia('(max-width: 820px)').matches) setTimeout(() => eerste.focus({ preventScroll: true }), 30);
}
function closeModal() {
  // Geen venster open (bv. Escape op een gewone pagina)? Dan óók niet scrollen —
  // anders sprong de pagina naar boven.
  if ($('#modalRoot').hidden) return;
  _kaartScroll = null; // venster dicht = volgende opdracht begint gewoon bovenaan
  const m = $('#modal'); m.style.transform = ''; m.style.transition = ''; delete m.dataset.kaart;
  $('#modalRoot').hidden = true; m.innerHTML = '';
  document.body.classList.remove('modal-open');
  // Scrollpositie exact herstellen (zie modal()).
  const y = Number(document.body.dataset.lockY || 0);
  document.body.style.top = '';
  delete document.body.dataset.lockY;
  window.scrollTo(0, y);
  document.body.classList.remove('modal-focus-bewaard');
  const op = modal._opener; modal._opener = null;
  if (op && op.isConnected && typeof op.focus === 'function') { try { op.focus({ preventScroll: true }); } catch { /* stil */ } }
}

// NIET-OPGESLAGEN-CONTROLE (28 sep 2026, audit pc/mobiel/functies): Esc, een klik
// naast het venster of omlaag vegen gooide getypte notities/factuurregels zonder
// vraag weg. We houden bij welke velden de GEBRUIKER aanraakte (echte input/change-
// events; waarden die de code zelf invult tellen niet) en vergelijken die bij het
// sluiten met hun beginwaarde (defaultValue/defaultSelected uit de HTML).
// Bewust NIET in closeModal(): die wordt ook na een geslaagde Opslaan/Verwijderen
// e.d. aangeroepen en moet dan zonder vraag sluiten. Alleen de "per ongeluk"-paden
// (Esc, achtergrond, veeg) lopen via sluitDoorGebruiker(); de knoppen Opslaan/
// Sluiten werken direct. Vinkjes (foto-keuze, "alles selecteren") en zoek-/filter-
// velden (type=search of [data-geen-wijziging]) tellen niet mee.
var _modalAangeraakt = new Set(); // var: modal() kan in theorie vóór deze regel draaien
var _kaartScroll = null;          // scrollstand van de opdracht onder een vervolgvenster (zie modal())
var _modalExtraVuil = false;      // iets gewijzigd dat geen invoerveld is (bv. een handtekening getekend)
var _modalVuilCheck = null;       // eigen controle van een venster (bv. de factuur-editor: regels uit een pakket)
function modalSchoon() { if (_modalAangeraakt) _modalAangeraakt.clear(); _modalExtraVuil = false; _modalVuilCheck = null; }
function modalMarkeerVuil() { _modalExtraVuil = true; }
function veldGewijzigd(el) {
  if (!el || !el.isConnected || el.disabled) return false;
  if (el.closest('[data-geen-wijziging]')) return false;
  if (el.tagName === 'SELECT') {
    const opts = [...el.options];
    if (!opts.length) return false;
    const heeftDefault = opts.some((x) => x.defaultSelected);
    return opts.some((x, i) => x.selected !== (heeftDefault ? x.defaultSelected : i === 0));
  }
  if (el.tagName === 'TEXTAREA') return el.value !== el.defaultValue;
  if (el.tagName === 'INPUT') {
    // Een vinkje dat bij de gegevens hoort (bv. Spoed) draagt data-bewaak; keuzevinkjes niet.
    if (el.type === 'checkbox' && el.hasAttribute('data-bewaak')) return el.checked !== el.defaultChecked;
    if (['search', 'file', 'hidden', 'checkbox', 'radio', 'range', 'button', 'submit'].includes(el.type)) return false;
    return el.value !== el.defaultValue;
  }
  return false;
}
// GETYPTE INVOER OVERLEEFT EEN HERTEKENING (24 nov 2026, naloop). Een lijst of paneel dat
// opnieuw wordt opgebouwd (inbox na goedkeuren van een ánder bericht, Instellingen na het
// opslaan van één blok) gooide alles weg wat ergens anders al was ingetypt. Snapshot vóór,
// terugzetten ná — alleen als de server intussen niet zelf een andere waarde heeft.
function invoerSleutel(v, bereik) {
  if (v.id) return '#' + v.id;
  const rij = v.closest('[data-id]');
  const kl = [...v.classList].find((c) => /^[a-z]+-[a-z]/.test(c));
  return rij && bereik.contains(rij) && kl ? `${rij.dataset.id}|${kl}` : '';
}
const invoerBegin = (v) => (v.tagName === 'SELECT' ? (([...v.options].find((o) => o.defaultSelected) || v.options[0] || {}).value || '') : v.defaultValue);
function invoerSnapshot(bereik) {
  if (!bereik) return [];
  return $$('input, textarea, select', bereik).filter(veldGewijzigd)
    .map((v) => ({ sleutel: invoerSleutel(v, bereik), waarde: v.value, begin: invoerBegin(v) })).filter((x) => x.sleutel);
}
function invoerTerugzetten(bereik, lijst) {
  if (!bereik) return;
  for (const x of lijst || []) {
    let v = null;
    if (x.sleutel[0] === '#') v = bereik.querySelector('#' + CSS.escape(x.sleutel.slice(1)));
    else { const [rid, kl] = x.sleutel.split('|'); const rij = bereik.querySelector(`[data-id="${CSS.escape(rid)}"]`); v = rij && rij.querySelector('.' + CSS.escape(kl)); }
    if (!v || v === document.activeElement || invoerBegin(v) !== x.begin) continue; // server heeft een andere waarde: die wint
    v.value = x.waarde;
  }
}

// INSTELLINGEN: wat is er aangeraakt en nog niet opgeslagen? Elk blok heeft een eigen
// Opslaan-knop; wie na het typen een ander menu koos, was zijn invoer zonder melding kwijt.
// We onthouden per veld de waarde van vóór de eerste aanraking (veel velden worden na het
// tekenen nog door code gevuld, dus de HTML-beginwaarde zegt hier niets).
const _instBegin = new Map();     // veld → waarde vóór de eerste aanraking door de gebruiker
const instWaarde = (el) => (el.type === 'checkbox' || el.type === 'radio' ? String(el.checked) : el.value);
// Geen instelling die je moet opslaan: testadres/-nummer, keuzelijst van een actie, kopieerveld,
// en schakelaars die zichzelf meteen opslaan.
// De knoppen "automatische WhatsApp-berichten" en de drie vinkjes die hetzelfde regelen
// (ontvangstbevestiging, afspraakbevestiging, opvolging) lopen gelijk met de server.
function waAutoToon(stand) {
  if (!stand) return;
  $$('[data-wa-auto]').forEach((el) => { if (el.dataset.waAuto in stand) el.checked = !!stand[el.dataset.waAuto]; });
  const koppel = { ontvangst: '#ar-wa-enabled', afspraak: '#ab-whatsapp', opvolging: '#fu-whatsapp' };
  for (const [k, sel] of Object.entries(koppel)) { const el = $(sel); if (el && k in stand) { if (_instBegin.has(el) && _instBegin.get(el) !== instWaarde(el)) continue; el.checked = !!stand[k]; _instBegin.delete(el); } }
}
async function waAutoVerversen() { if (!$('[data-wa-auto]')) return; try { waAutoToon((await api('/api/whatsapp/automatisch')).stand); } catch { /* volgende keer */ } }
const INST_GEEN = new Set(['instZoek', 'tm-to', 'wt-phone', 'analyzeDays', 'learnDays', 'calUrl', 'wa-pause', 'wa-cloud-send', 'wa-bridge-groepen', 'wa-cloud-template', 'fsAlleenFormulieren']);
const instTelt = (el) => !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !['search', 'file', 'button', 'submit', 'hidden'].includes(el.type) && !el.readOnly && !INST_GEEN.has(el.id) && !el.hasAttribute('data-geen-wijziging') && !el.closest('[data-geen-wijziging]');
// Vaste plek van een veld binnen Instellingen: zijn id, of (rijen zonder id, zoals kolommen en
// de prijslijst) de titel van het blok + soort veld + het hoeveelste het is.
function instPlek(el) {
  if (el.id) return '#' + el.id;
  const k = el.closest('.info-card'); if (!k) return '';
  const soort = el.tagName + '.' + [...el.classList].join('.') + ':' + (el.type || '');
  const zelfde = [...k.querySelectorAll(el.tagName)].filter((x) => !x.id && x.tagName + '.' + [...x.classList].join('.') + ':' + (x.type || '') === soort);
  return `${instBlokNaam(el)}|${soort}|${zelfde.indexOf(el)}`;
}
function instOpPlek(paneel, plek) {
  if (plek[0] === '#') return paneel.querySelector('#' + CSS.escape(plek.slice(1)));
  const [titel, soort, nr] = plek.split('|');
  const k = [...paneel.querySelectorAll('.info-card')].find((x) => instBlokNaam(x.querySelector('h3') || x) === titel); if (!k) return null;
  const tag = soort.split('.')[0];
  return [...k.querySelectorAll(tag)].filter((x) => !x.id && x.tagName + '.' + [...x.classList].join('.') + ':' + (x.type || '') === soort)[Number(nr)] || null;
}
{
  const p = document.getElementById('settingsPanel');
  if (p) {
    const voor = (e) => { const el = e.target; if (instTelt(el) && !_instBegin.has(el)) _instBegin.set(el, instWaarde(el)); };
    p.addEventListener('focusin', voor, true);
    p.addEventListener('pointerdown', voor, true);
    // Een vinkje dat via zijn label wordt aangetikt krijgt geen pointerdown op het veld zelf:
    // dan is dit de eerste keer dat we het zien, en is het zojuist omgezet.
    p.addEventListener('change', (e) => { const el = e.target; if (!e.isTrusted || !instTelt(el) || _instBegin.has(el)) return; _instBegin.set(el, el.type === 'checkbox' ? String(!el.checked) : el.value); }, true);
    // In welk blok (of welke medewerker-rij) is het laatst iets gedaan? Dát deel geldt na een
    // geslaagde opslag als bewaard. Ook een schakelaar die zichzelf opslaat telt (change).
    const zetKaart = (e) => { if (!e.target || !e.target.closest) return; const b = e.target.closest('.sig-user, .info-card'); if (b) { window._instKaart = b; window._instKaartAt = Date.now(); } };
    p.addEventListener('click', zetKaart, true); p.addEventListener('change', zetKaart, true);
  }
}
function instellingenGewijzigd() {
  const uit = [];
  for (const [el, begin] of _instBegin) {
    if (!el.isConnected) { _instBegin.delete(el); continue; }
    if (instWaarde(el) !== begin) uit.push(el);
  }
  return uit;
}
// Na een geslaagde opslag gelden de velden van dát blok als bewaard.
function instellingenBewaard(kaart) {
  for (const el of [..._instBegin.keys()]) if (!el.isConnected || (kaart && kaart.contains(el))) _instBegin.delete(el);
}
const instBlokNaam = (el) => { const k = el.closest('.info-card'); return ((k && k.querySelector('h3') && k.querySelector('h3').textContent) || 'een blok').trim().replace(/\s+/g, ' ').slice(0, 60); };
function modalHeeftWijzigingen() {
  if ($('#modalRoot').hidden) return false;
  if (_modalExtraVuil) return true;
  if (_modalVuilCheck) { try { if (_modalVuilCheck()) return true; } catch { /* venster intussen vervangen */ } }
  return [...(_modalAangeraakt || [])].some(veldGewijzigd);
}
{
  const m = document.getElementById('modal');
  const noteer = (e) => { if (e.isTrusted && e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) _modalAangeraakt.add(e.target); };
  if (m) { m.addEventListener('input', noteer, true); m.addEventListener('change', noteer, true); }
}
// Sluiten op initiatief van de gebruiker (Esc / achtergrond / veeg). Geeft true als
// het venster dicht is, false als de gebruiker koos om te blijven.
function sluitDoorGebruiker() {
  if ($('#modalRoot').hidden) return true;
  if (!modalHeeftWijzigingen()) { closeModal(); return true; }
  // Er is iets gewijzigd: het venster blijft open tot de gebruiker gekozen heeft.
  vraagSluiten().then((keuze) => {
    if (keuze === 'weg') { modalSchoon(); closeModal(); }
    else if (keuze === 'opslaan') { const b = modalBewaarKnop(); if (b) b.click(); }
  });
  return false;
}

// WIJZIGINGEN OPSLAAN? (24 nov 2026, klacht eigenaar: "als ik iets wijzig en op het kruisje
// of op Sluiten klik krijg ik geen vraag of ik wil opslaan"). Tot nu toe vroegen alleen Esc,
// klik ernaast en omlaag vegen iets; ruim dertig Sluiten-/Annuleren-knoppen sloten direct.
// Nu geldt overal hetzelfde: is er iets gewijzigd, dan eerst kiezen — Opslaan, Niet opslaan
// of Terug. Eén vangst op het venster zelf, zodat ook een knop die later wordt toegevoegd
// meedoet zolang zijn id eindigt op -cancel / -close / -sluit (of hij data-sluit draagt).
function modalBewaarKnop() {
  // De knop die het venster opslaat: in de knoppenrij onderaan, met "opslaan" in de tekst.
  // Niet altijd de blauwe knop (in de factuur is dat "Versturen"); daarom op tekst, met de
  // blauwe knop als voorkeur.
  // ALLEEN een echte opslaan-knop (id eindigt op -save): in de factuur staat ook "Delen /
  // opslaan" (de PDF delen) — die werd gekozen, waardoor "Opslaan" in de vraag de PDF deelde
  // en niets bewaarde (review 25 nov 2026).
  const knoppen = $$('#modal .modal-actions button').filter((k) => !k.disabled && k.offsetParent !== null && /-save$/.test(k.id || '') && /opslaan|bewaren/i.test(k.textContent || ''));
  return knoppen.find((k) => k.classList.contains('btn-primary')) || knoppen[0] || null;
}
// VERVOLGKNOPPEN in het opdrachtvenster (Werkbon, Factuur, Stuur naar monteur, Snel antwoord
// …) vervangen het venster; getypte invoer was dan weg, ook na "Terug". Geeft de selector
// terug waarmee dezelfde knop ná het opslaan opnieuw te vinden is ('' = geen vervolgknop).
const VERVOLG_IDS = ['f-reply', 'f-merge', 'f-send-monteur', 'f-snooze', 'f-werkbon', 'f-invoice', 'f-quote', 'f-cancel-appt', 'f-onweg', 'sug-merge-do', 'sug-merge-no'];
function vervolgKnopSelector(el) {
  if (!el || !$('#modal').dataset.kaart) return '';
  if (VERVOLG_IDS.includes(el.id)) return `#${el.id}`;
  if (el.id === 'ov-stap') return el.dataset.vervolg || '';
  if (el.dataset && el.dataset.sb && VERVOLG_IDS.includes(el.dataset.sb)) return `#${el.dataset.sb}`;
  if (el.dataset && el.dataset.ovklik && VERVOLG_IDS.includes(el.dataset.ovklik)) return `#${el.dataset.ovklik}`;
  for (const c of ['sug-apply', 'sug-skip']) if (el.classList.contains(c)) return `#modal .${c}[data-field="${CSS.escape(el.dataset.field || '')}"]`;
  return '';
}
var _naOpslaanVervolg = '';        // na een geslaagde Opslaan: opdracht opnieuw openen en deze knop indrukken
function isSluitKnop(el) {
  if (!el) return false;
  const id = el.id || '';
  return /(^|-)(cancel|close|sluit)$/i.test(id) || /Sluit$/.test(id) || id === 'ca-terug' || el.classList.contains('ov-sluit') || el.hasAttribute('data-sluit');
}
let _sluitVraagOpen = null;
function vraagSluiten({ vervolg = false } = {}) {
  if (_sluitVraagOpen && document.getElementById('sluitVraag')) return _sluitVraagOpen;   // alleen als de vraag er echt nog staat
  _sluitVraagOpen = new Promise((resolve) => {
    const kanOpslaan = !!modalBewaarKnop();
    const wrap = document.createElement('div');
    wrap.className = 'mini-dialog-root'; wrap.id = 'sluitVraag';
    // `vervolg`: de gebruiker klikte een knop die een ander venster opent (bv. Werkbon).
    const titel = vervolg ? 'Eerst opslaan?' : kanOpslaan ? 'Wijzigingen opslaan?' : 'Sluiten zonder op te slaan?';
    const uitleg = vervolg ? 'Je hebt iets gewijzigd dat nog niet is opgeslagen. Zonder opslaan gaat dat verloren.' : kanOpslaan ? 'Je hebt iets gewijzigd dat nog niet is opgeslagen.' : 'Wat je hebt ingevuld gaat dan verloren.';
    wrap.innerHTML = `<div class="mini-dialog" role="alertdialog" aria-modal="true" aria-labelledby="sv-titel">
      <h3 id="sv-titel">${titel}</h3>
      <p class="muted small">${uitleg}</p>
      <div class="sv-knoppen">
        ${kanOpslaan ? `<button type="button" class="btn btn-primary" id="sv-opslaan">${vervolg ? 'Opslaan en doorgaan' : 'Opslaan'}</button>` : ''}
        <button type="button" class="btn${kanOpslaan ? '' : ' btn-danger'}" id="sv-weg">${vervolg ? 'Doorgaan zonder opslaan' : kanOpslaan ? 'Niet opslaan' : 'Ja, sluiten'}</button>
        <button type="button" class="btn" id="sv-terug">Terug</button>
      </div></div>`;
    document.body.appendChild(wrap);
    const klaar = (keuze) => { wrap.remove(); document.removeEventListener('keydown', toets, true); _sluitVraagOpen = null; resolve(keuze); };
    // Esc = terug naar het venster (nooit per ongeluk weggooien). Capture + stop: de
    // gewone Esc-afhandeling van het venster eronder mag dit niet óók nog zien.
    const toets = (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); klaar('blijf'); } };
    document.addEventListener('keydown', toets, true);
    wrap.querySelector('#sv-terug').onclick = () => klaar('blijf');
    wrap.querySelector('#sv-weg').onclick = () => klaar('weg');
    if (kanOpslaan) wrap.querySelector('#sv-opslaan').onclick = () => klaar('opslaan');
    wrap.onclick = (e) => { if (e.target === wrap) klaar('blijf'); };
    setTimeout(() => { const eerste = wrap.querySelector(kanOpslaan ? '#sv-opslaan' : '#sv-terug'); if (eerste) eerste.focus(); }, 30);
  });
  return _sluitVraagOpen;
}
{
  const m = document.getElementById('modal');
  if (m) m.addEventListener('click', (e) => {
    // Alleen een échte klik van de gebruiker: een klik die code zelf doet (na de keuze, of het
    // kruisje dat de knop Sluiten aanroept) moet gewoon doorlopen.
    if (!e.isTrusted) return;
    const knop = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (!knop || !m.contains(knop) || !modalHeeftWijzigingen()) return;
    const vervolg = isSluitKnop(knop) ? '' : vervolgKnopSelector(knop);
    if (!isSluitKnop(knop) && !vervolg) return;
    e.preventDefault(); e.stopImmediatePropagation();
    vraagSluiten({ vervolg: !!vervolg }).then((keuze) => {
      // Sluitknop: de wijziging mag weg. Vervolgknop: NIET wissen — breekt de gebruiker het
      // vervolg af (bv. "Klant laten weten?" → Annuleren), dan staat zijn tekst er nog en moet
      // sluiten daarna gewoon weer vragen. (Een programmatische klik passeert deze bewaking.)
      if (keuze === 'weg') { if (!vervolg) modalSchoon(); knop.click(); }
      else if (keuze === 'opslaan') {
        const b = modalBewaarKnop(); if (!b) return;
        _naOpslaanVervolg = vervolg;                             // '' bij een gewone sluitknop
        b.click();
      }
    });
  }, true);
}

// Bottom-sheet: op mobiel sluit je een venster door het balkje/de titel bovenaan
// vast te pakken en omlaag te swipen (zoals je van apps gewend bent).
(() => {
  const sheet = document.getElementById('modal');
  const rootEl = document.getElementById('modalRoot');
  if (!sheet || !rootEl) return;
  let startY = 0, dragging = false, dy = 0;
  sheet.addEventListener('touchstart', (e) => {
    if (window.innerWidth > 820 || rootEl.hidden) return;
    const t = e.touches[0];
    const rect = sheet.getBoundingClientRect();
    if (t.clientY - rect.top > 64) return; // alleen de bovenste strook (balkje/titel)
    // Alleen als de sheet BOVENAAN staat (28 sep 2026, audit mobiel): de titel plakt,
    // dus "bovenste strook" was altijd raak — wie omlaag veegde om terug omhoog te
    // scrollen, sloot het venster (en verloor zijn getypte notitie).
    if (sheet.scrollTop > 0) return;
    startY = t.clientY; dragging = true; dy = 0;
    sheet.style.transition = 'none';
  }, { passive: true });
  sheet.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    dy = Math.max(0, e.touches[0].clientY - startY);
    sheet.style.transform = dy ? `translateY(${dy}px)` : '';
    if (dy) e.preventDefault(); // tijdens het slepen niet ook nog scrollen
  }, { passive: false });
  const endDrag = () => {
    if (!dragging) return; dragging = false;
    sheet.style.transition = 'transform .18s ease';
    // Niet-opgeslagen invoer? Eerst vragen (ná het loslaten, nooit midden in het
    // gebaar); kiest de gebruiker "blijven", dan veert de sheet terug.
    if (dy > 110 && !modalHeeftWijzigingen()) {
      modalSchoon();
      sheet.style.transform = 'translateY(105%)';
      setTimeout(closeModal, 170); // closeModal ruimt transform/transition op
    } else {
      // Terugveren; was het een sluit-veeg mét wijzigingen, dan nu de vraag (Opslaan /
      // Niet opslaan / Terug) — het venster blijft staan tot er gekozen is.
      const wildeSluiten = dy > 110;
      sheet.style.transform = '';
      setTimeout(() => { sheet.style.transition = ''; }, 200);
      if (wildeSluiten) sluitDoorGebruiker();
    }
  };
  sheet.addEventListener('touchend', endDrag);
  sheet.addEventListener('touchcancel', endDrag);
})();

// Menu rechtsboven (mobiel): alle pagina's als nette knoppen in een sheet,
// plus Nachtmodus/Account/Uitloggen (die staan op mobiel niet in de bovenbalk).
function openNavMenu() {
  const items = navItems();
  modal(`<h2>${icon('list', 16)} Menu</h2>
    <div class="nav-menu-grid">${items.map((n) => `<button type="button" class="btn nav-menu-item" data-view="${esc(n.view)}">${icon(n.ic || 'list', 15)} ${esc(n.label)}</button>`).join('')}</div>
    <div class="form-sec">${icon('user', 13)} Account</div>
    <div class="nav-menu-grid">
      <button type="button" class="btn nav-menu-item" id="nm-theme">${icon('clock', 15)} Nachtmodus</button>
      <button type="button" class="btn nav-menu-item" id="nm-account">${icon('user', 15)} Account</button>
      <button type="button" class="btn nav-menu-item" id="nm-logout">${icon('x', 15)} Uitloggen</button>
    </div>
    <div class="modal-actions"><div class="right"><button class="btn" id="nm-close">Sluiten</button></div></div>`);
  $$('#modal .nav-menu-item[data-view]').forEach((b) => b.onclick = () => { closeModal(); goView(b.dataset.view); });
  const relay = (sel, target) => { const el = $(sel); if (el) el.onclick = () => { closeModal(); const t = document.getElementById(target); if (t) t.click(); }; };
  relay('#nm-theme', 'themeBtn'); relay('#nm-account', 'accountBtn'); relay('#nm-logout', 'logoutBtn');
  $('#nm-close').onclick = closeModal;
}
{ const b = document.getElementById('navMenuBtn'); if (b) b.onclick = openNavMenu; }
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('.lightbox')) return; // open foto-viewer handelt zijn eigen Esc af
  // Esc in een zoekveld binnen het venster wist alleen dat veld (browser-gedrag),
  // niet het hele venster (28 sep 2026).
  const a = document.activeElement;
  if (a && a.tagName === 'INPUT' && a.type === 'search' && a.closest('#modal') && a.value) return;
  sluitDoorGebruiker();
});
// Sneltoets: druk "/" om direct in de zoekbalk van de huidige weergave te springen.
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey) return;
  const a = document.activeElement;
  if (a && ['INPUT', 'TEXTAREA', 'SELECT'].includes(a.tagName)) return;
  if (!$('#modalRoot').hidden) return;
  const view = $(`#view-${state.view}`);
  const search = view && $('input[type=search]', view);
  if (search) { e.preventDefault(); search.focus(); }
});

// Command palette: Ctrl/⌘+K -> overal zoeken (opdrachten, klanten) en snel navigeren.
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCommandPalette(); }
});
// Typveld in Berichten groeit mee met de tekst (max 120 px), audit 16 sep.
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t && t.id === 'cpText') { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; }
});
// Eén lijst met alle pagina's — gebruikt door het zoekvenster ("Ga naar") én het
// menu rechtsboven, zodat ze nooit uit elkaar lopen. Rechten-gestuurd: een
// assistente met het recht "Cijfers" krijgt die pagina hier vanzelf bij.
// KANAAL OP HET BORD (23 nov 2026): "E-mail" en "WhatsApp" waren aparte menu-items voor
// hetzelfde bord. Nu drie knoppen boven het bord; het menu is daardoor twee regels korter
// en op de telefoon is de keuze er voor het eerst ook.
// Een groepskopje in de zijbalk zonder zichtbare menu-items eronder verdwijnt (bijvoorbeeld
// "Team & hulp" bij een monteur).
function ruimMenuGroepenOp() {
  $$('.sidebar .nav-sep').forEach((sep) => {
    let el = sep.nextElementSibling; let zichtbaar = false;
    while (el && !el.classList.contains('nav-sep')) { if (el.classList.contains('nav-item') && !el.hidden) { zichtbaar = true; break; } el = el.nextElementSibling; }
    sep.hidden = !zichtbaar;
  });
}
function syncBoardKanaal() {
  $$('#boardKanaal .seg-knop').forEach((b) => b.classList.toggle('on', (b.dataset.kanaal || 'all') === (state.channel || 'all')));
}
async function zetBoardKanaal(kanaal) {
  state.channel = ['email', 'whatsapp'].includes(kanaal) ? kanaal : 'all';
  syncBoardKanaal();
  try { await loadBoard(); } catch (e) { toast(e.message, true); }
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('#boardKanaal .seg-knop');
  if (b) zetBoardKanaal(b.dataset.kanaal);
});

function navItems() {
  const monteur = state.me.role === 'monteur';
  const nav = [];
  // Zelfde volgorde als de zijbalk op de pc (23 nov 2026): dagelijks werk, klanten & geld,
  // team & hulp, beheer.
  if (!monteur) nav.push({ label: 'Overzicht', view: 'overview', ic: 'activity' });
  if (hasPerm('inbox')) nav.push({ label: 'Inbox / AI', view: 'inbox', ic: 'mail' });
  nav.push({ label: 'Opdrachten', view: 'board', ic: 'list' });
  nav.push({ label: 'Berichten', view: 'chats', ic: 'whatsapp' }); // ook monteur (meelezen, eigen klanten)
  nav.push({ label: 'Agenda', view: 'agenda', ic: 'calendar' });
  if (!monteur) nav.push({ label: 'Taken', view: 'taken', ic: 'list' });
  if (hasPerm('customers')) nav.push({ label: 'Klanten', view: 'customers', ic: 'users' });
  nav.push({ label: 'Facturen', view: 'invoices', ic: 'file' });
  if (!monteur) nav.push({ label: 'Campagnes', view: 'campagnes', ic: 'mail' });
  if (hasPerm('finance') || hasPerm('conversie')) nav.push({ label: 'Cijfers', view: 'finance', ic: 'activity' });
  if (hasPerm('customers')) nav.push({ label: 'Monteurs', view: 'monteurs', ic: 'wrench' });
  if (!monteur) nav.push({ label: 'AI Assistent', view: 'assistant', ic: 'sparkles' });
  if (hasPerm('deleteOrders')) nav.push({ label: 'Prullenbak', view: 'trash', ic: 'trash' });
  if (hasPerm('settings')) nav.push({ label: 'Instellingen', view: 'settings', ic: 'wrench' });
  if (state.me.role === 'admin') nav.push({ label: 'Gebruikers', view: 'users', ic: 'user' });
  if (hasPerm('system')) nav.push({ label: 'AI-controle', view: 'control', ic: 'shield' }, { label: 'Abonnementen', view: 'subs', ic: 'refresh' });
  return nav;
}

async function openCommandPalette() {
  if ($('#cmdPalette')) return;
  const [orders, customers] = await Promise.all([api('/api/orders').catch(() => []), api('/api/customers').catch(() => [])]);
  state.orders = orders; // zodat een gekozen opdracht netjes opent
  const nav = navItems().map((n) => ({ label: n.label, view: n.view, type: 'view' }));
  const root = document.createElement('div'); root.id = 'cmdPalette'; root.className = 'cmd-root';
  root.innerHTML = `<div class="cmd-box"><input id="cmd-input" class="cmd-input" placeholder="Zoek opdracht of klant, of ga naar…" autocomplete="off" spellcheck="false"><div id="cmd-results" class="cmd-results"></div><div class="cmd-hint">↑ ↓ kiezen · Enter openen · Esc sluiten</div></div>`;
  document.body.appendChild(root);
  const input = $('#cmd-input', root);
  let items = []; let sel = 0;
  const render = () => {
    const q = input.value.toLowerCase().trim();
    const res = nav.filter((n) => !q || n.label.toLowerCase().includes(q));
    if (q) {
      orders.filter((o) => `${o.title} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.customer?.email || ''}`.toLowerCase().includes(q)).slice(0, 7)
        .forEach((o) => res.push({ type: 'order', label: o.title, sub: o.customer?.name || '', id: o.id }));
      customers.filter((c) => `${c.name} ${c.email || ''} ${c.phone || ''}`.toLowerCase().includes(q)).slice(0, 5)
        .forEach((c) => res.push({ type: 'customer', label: c.name, sub: c.email || c.phone || '', obj: c }));
    }
    items = res; if (sel >= items.length) sel = 0;
    $('#cmd-results', root).innerHTML = items.map((it, i) =>
      `<div class="cmd-item ${i === sel ? 'sel' : ''}" data-i="${i}"><span class="cmd-type">${it.type === 'view' ? 'Ga naar' : it.type === 'order' ? 'Opdracht' : 'Klant'}</span> ${esc(it.label)}${it.sub ? ` <span class="muted">· ${esc(it.sub)}</span>` : ''}</div>`
    ).join('') || '<div class="cmd-empty muted small">Geen resultaten</div>';
  };
  const close = () => { root.remove(); document.removeEventListener('keydown', onKey, true); };
  const choose = (it) => { close(); if (!it) return; if (it.type === 'view') goView(it.view); else if (it.type === 'order') { markSeen(it.id); openOrderModal(it.id); } else openCustomerModal(it.obj); };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(items[sel]); }
  };
  input.addEventListener('input', () => { sel = 0; render(); });
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('click', (e) => { const it = e.target.closest('.cmd-item'); if (it) choose(items[Number(it.dataset.i)]); else if (e.target === root) close(); });
  render(); input.focus();
}

// ---------- Foto-viewer (lightbox) ----------
// Toont een foto schermvullend met kruisje, Esc om te sluiten en pijltjes ← → tussen foto's.
// Telefoon (2 dec 2026): vegen links/rechts = vorige/volgende foto, omlaag vegen = sluiten,
// twee vingers = inzoomen, dubbel tikken = in-/uitzoomen, ingezoomd met één vinger schuiven.
function openLightbox(images, start = 0) {
  if (!images || !images.length) return;
  let i = Math.max(0, Math.min(start, images.length - 1));
  const multi = images.length > 1;
  const root = document.createElement('div');
  root.className = 'lightbox';
  root.innerHTML = `
    <button class="lb-close" title="Sluiten (Esc)">${icon('x', 24)}</button>
    ${multi ? `<button class="lb-nav lb-prev" title="Vorige (←)">${icon('chevron-left', 30)}</button>` : ''}
    <img class="lb-img" src="" alt="" draggable="false">
    ${multi ? `<button class="lb-nav lb-next" title="Volgende (→)">${icon('chevron-right', 30)}</button>` : ''}
    <div class="lb-counter"></div>`;
  document.body.appendChild(root);
  const imgEl = $('.lb-img', root);
  const counter = $('.lb-counter', root);
  let schaal = 1, tx = 0, ty = 0;
  const zet = (vloeiend) => {
    imgEl.style.transition = vloeiend ? 'transform .16s ease, opacity .16s ease' : '';
    imgEl.style.transform = (schaal === 1 && !tx && !ty) ? '' : `translate(${tx}px, ${ty}px) scale(${schaal})`;
  };
  const herstel = (vloeiend) => { schaal = 1; tx = 0; ty = 0; imgEl.style.opacity = ''; root.style.background = ''; zet(vloeiend); };
  const show = () => { herstel(false); imgEl.src = images[i].url; counter.textContent = multi ? `${i + 1} / ${images.length}` : ''; };
  const close = () => { root.remove(); document.removeEventListener('keydown', onKey); };
  const prev = () => { i = (i - 1 + images.length) % images.length; show(); };
  const next = () => { i = (i + 1) % images.length; show(); };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'ArrowLeft' && multi) prev();
    else if (e.key === 'ArrowRight' && multi) next();
  };
  $('.lb-close', root).onclick = close;
  $('.lb-prev', root)?.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
  $('.lb-next', root)?.addEventListener('click', (e) => { e.stopPropagation(); next(); });
  // Aanraken: de klik die een telefoon na een tik nog stuurt mag de foto niet sluiten (anders
  // kun je nooit dubbel tikken om in te zoomen). Met de muis sluit een klik zoals altijd.
  let laatsteAanraking = 0;
  root.addEventListener('click', (e) => {
    if (e.target === imgEl && Date.now() - laatsteAanraking < 700) return;
    if (e.target === root || e.target === imgEl) close();
  });
  let modus = '', x0 = 0, y0 = 0, dx = 0, dy = 0, afstand0 = 0, schaal0 = 1, tx0 = 0, ty0 = 0, laatsteTik = 0, tikX = 0, tikY = 0, bewogen = false;
  const afstand = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  root.addEventListener('touchstart', (e) => {
    laatsteAanraking = Date.now();
    if (e.target.closest('.lb-close, .lb-nav')) { modus = ''; return; }
    if (e.touches.length === 2) { modus = 'knijp'; afstand0 = afstand(e.touches) || 1; schaal0 = schaal; bewogen = true; return; }
    if (e.touches.length !== 1) return;
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; dy = 0; tx0 = tx; ty0 = ty; bewogen = false;
    modus = schaal > 1 ? 'schuif' : 'veeg';
    imgEl.style.transition = '';
  }, { passive: true });
  root.addEventListener('touchmove', (e) => {
    if (!modus) return;
    e.preventDefault();                       // de pagina erachter mag niet meescrollen of inzoomen
    if (modus === 'knijp' && e.touches.length === 2) {
      schaal = Math.max(1, Math.min(5, schaal0 * (afstand(e.touches) / afstand0)));
      if (schaal === 1) { tx = 0; ty = 0; }
      zet(false); return;
    }
    if (e.touches.length !== 1) return;
    const t = e.touches[0]; dx = t.clientX - x0; dy = t.clientY - y0;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) bewogen = true;
    if (modus === 'schuif') { tx = tx0 + dx; ty = ty0 + dy; zet(false); }
    else if (modus === 'veeg') {
      if (Math.abs(dx) >= Math.abs(dy)) { tx = multi ? dx : dx * 0.25; ty = 0; }
      else { tx = 0; ty = Math.max(0, dy); root.style.background = `rgba(15, 18, 24, ${Math.max(0.35, 0.88 - ty / 500)})`; }
      zet(false);
    }
  }, { passive: false });
  root.addEventListener('touchend', (e) => {
    laatsteAanraking = Date.now();
    const m = modus;
    if (m === 'knijp') { if (e.touches.length) return; modus = ''; if (schaal < 1.08) herstel(true); return; }
    modus = '';
    if (m === 'veeg') {
      if (multi && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); return; }
      if (dy > 90 && dy > Math.abs(dx)) { close(); return; }
      herstel(true);
    }
    // Dubbel tikken op de foto: inzoomen op die plek, of terug naar passend.
    if (!bewogen && e.target === imgEl) {
      const nu = Date.now();
      if (nu - laatsteTik < 320 && Math.abs(x0 - tikX) < 30 && Math.abs(y0 - tikY) < 30) {
        laatsteTik = 0;
        if (schaal > 1) herstel(true);
        else { const r = imgEl.getBoundingClientRect(); schaal = 2.5; tx = (r.left + r.width / 2 - x0) * 1.5; ty = (r.top + r.height / 2 - y0) * 1.5; zet(true); }
      } else { laatsteTik = nu; tikX = x0; tikY = y0; }
    }
  });
  root.addEventListener('touchcancel', () => { modus = ''; if (schaal === 1) herstel(true); });
  document.addEventListener('keydown', onKey);
  show();
}

// Geciteerde tekst (oude mail onder een bericht) in-/uitklappen in de gesprekshistorie.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.quote-toggle');
  if (!btn) return;
  const blk = btn.nextElementSibling;
  if (!blk || !blk.classList.contains('quoted-block')) return;
  const hidden = blk.hasAttribute('hidden');
  if (hidden) { blk.removeAttribute('hidden'); btn.innerHTML = `${icon('message', 11)} eerdere berichten verbergen`; }
  else { blk.setAttribute('hidden', ''); btn.innerHTML = `${icon('message', 11)} toon eerdere berichten`; }
});

// Klik op een foto-bijlage opent de viewer i.p.v. de losse afbeelding in een nieuw tabblad.
// Alle foto's in dezelfde bijlage-grid vormen samen de galerij (pijltjes bladeren erdoorheen).
document.addEventListener('click', (e) => {
  const a = e.target.closest('.att-img');
  if (!a) return;
  e.preventDefault();
  const grid = a.closest('#cpMsgs') || a.closest('.attach-grid') || document;
  const imgs = $$('.att-img', grid).map((el) => ({ url: el.getAttribute('href'), name: el.getAttribute('title') || '' }));
  const idx = imgs.findIndex((x) => x.url === a.getAttribute('href'));
  openLightbox(imgs.length ? imgs : [{ url: a.getAttribute('href') }], Math.max(0, idx));
});
