// Test: BERICHTEN-SCHERM (7 aug 2026) — alle klantgesprekken op één plek.
//
// Bewaakt drie dingen die niet stilletjes kapot mogen:
// 1. Versturen loopt ALTIJD via de beveiligde wachtrij (pauzeknop/snelheidsrem gelden),
//    en het bericht komt óók als notitie op de nieuwste open kaart (alles gekoppeld).
// 2. De gesprekkenlijst en de historie kloppen (in- en uitgaand, geen dubbelen).
// 3. Alleen admin/assistent mogen erin; een monteur niet (die ziet alleen eigen kaarten).
//
// Draaien: DATA_DIR=<vers> INGEST_TOKEN=test123 SESSION_SECRET=test PORT=3127 node server/index.js &
//          node test/chat-test.mjs
const BASE = 'http://localhost:3127';
const TOKEN = 'test123';

let cookie = '';
let passed = 0, failed = 0; const bad = [];
function ok(name, cond, extra = '') {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; bad.push(name); console.log(`  ✗ FAIL: ${name}${extra ? ' — ' + extra : ''}`); }
}
async function api(method, path, body, useToken = false) {
  const headers = { 'content-type': 'application/json' };
  if (useToken) headers['x-ingest-token'] = TOKEN;
  if (cookie && !useToken) headers.cookie = cookie;
  const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const setC = r.headers.get('set-cookie');
  if (setC) cookie = setC.split(';')[0];
  let json = null; try { json = await r.json(); } catch { /* leeg */ }
  return { status: r.status, json };
}

console.log('\n== Setup ==');
const login = await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
ok('inloggen', login.status === 200);
await api('PATCH', '/api/settings', { whatsappOrderGroups: 'raf breda', autoMergeWindowHours: 0 });
const mont = await api('POST', '/api/monteurs', { name: 'Youssef', phone: '0687654321', waGroup: 'Youssef Keyservice247' });
await api('PATCH', '/api/settings', { monteurDispatch: { autoEnabled: true, days: [0, 1, 2, 3, 4, 5, 6], autoMonteurId: mont.json.id, trigger: 'intake', onlyDrs: true } });

// Een klant komt binnen via de DRS-groep -> kaart + klant bestaan.
console.log('\n== Gesprek ontstaat uit een binnengekomen aanvraag ==');
await api('POST', '/api/ingest/whatsapp', {
  group: 'groep 120363177872957422', name: 'Chat Klant',
  body: 'Chat Klant, Teststraat 1, 3911 AB Rhenen, 0655512399, slot klemt, graag langskomen',
  externalId: 'chat1',
}, true);
const chats1 = await api('GET', '/api/chats');
ok('gesprekkenlijst bereikbaar', chats1.status === 200 && Array.isArray(chats1.json));
const gesprek = (chats1.json || []).find((c) => (c.phone || '').includes('0655512399'));
ok('klant staat in de gesprekkenlijst', !!gesprek, JSON.stringify((chats1.json || []).map((c) => c.name)));
ok('open kaart is gekoppeld aan het gesprek', !!gesprek?.orderId, JSON.stringify(gesprek));
ok('laatste bericht is het binnengekomen appje', /slot klemt/i.test(gesprek?.lastBody || ''));

console.log('\n== Versturen: via de beveiligde wachtrij én op de kaart ==');
const stuur = await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'Goedemorgen! We kunnen vanmiddag om 14:00 langskomen. Schikt dat?' });
ok('versturen lukt', stuur.status === 200 && stuur.json?.ok, JSON.stringify(stuur.json));
ok('bericht gekoppeld aan de open kaart', stuur.json?.orderId === gesprek.orderId);
const wachtrij = await api('GET', '/api/whatsapp/outbox-status?full=1');
const item = (wachtrij.json || []).find((o) => /vanmiddag om 14:00/.test(o.text || ''));
ok('bericht staat in de ECHTE wachtrij (zelfde vangrails als altijd)', !!item && item.status === 'queued', JSON.stringify(item));
const orders = (await api('GET', '/api/orders')).json || [];
const kaart = orders.find((o) => o.id === gesprek.orderId);
ok('bericht staat ook als uitgaand in de kaart-historie', (kaart?.thread || []).some((t) => t.outgoing && /vanmiddag om 14:00/.test(t.body || '')));

const hist = await api('GET', `/api/customers/${gesprek.id}/history?limit=50`);
const uitgaand = (hist.json?.items || []).filter((t) => /vanmiddag om 14:00/.test(t.body || ''));
ok('historie toont het bericht PRECIES één keer (geen dubbel wachtrij+kaart)', uitgaand.length === 1, `${uitgaand.length}x`);
ok('met verzendstatus erbij', uitgaand[0]?.waStatus === 'queued', JSON.stringify(uitgaand[0]?.waStatus));

console.log('\n== Vangrails ==');
const pauze = await api('PATCH', '/api/settings', { whatsappPaused: true });
ok('pauzeknop aan te zetten', pauze.status === 200);
const stuur2 = await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'Tweede bericht tijdens de pauze' });
// De pauzeknop legt alleen het wegwerpnummer (groepen) stil. Een klantbericht gaat via het
// officiële nummer; het scherm krijgt te horen als dát nu niet kan (hier: niet ingesteld).
ok('pauze van het wegwerpnummer raakt een klantbericht niet; het scherm hoort wél of het uit kan', stuur2.json?.ok && stuur2.json?.paused === false && /officiële WhatsApp-nummer/.test(stuur2.json?.nietVerstuurbaar || ''), JSON.stringify(stuur2.json));
await api('PATCH', '/api/settings', { whatsappPaused: false });
const leeg = await api('POST', `/api/chats/${gesprek.id}/send`, { text: '   ' });
ok('leeg bericht wordt geweigerd', leeg.status === 400);
const kloi = await api('POST', '/api/chats/bestaat-niet/send', { text: 'x' });
ok('onbekende klant -> nette 404', kloi.status === 404);
// Klant zonder (geldig) nummer -> duidelijke uitleg.
const zonderNr = await api('POST', '/api/customers', { name: 'Zonder Nummer', email: 'zn@example.nl' });
const znId = (zonderNr.json?.id) || (zonderNr.json?.customer?.id);
const stuur3 = await api('POST', `/api/chats/${znId}/send`, { text: 'Hallo?' });
ok('klant zonder nummer -> uitleg i.p.v. stille fout', stuur3.status === 400 && /telefoonnummer/i.test(stuur3.json?.error || ''), JSON.stringify(stuur3.json));

console.log('\n== Gelezen-teller ==');
// Klant reageert 1-op-1 -> unread loopt op; lezen zet hem op 0.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Chat Klant', body: 'Ja dat schikt!\nTelefoon: +31655512399', externalId: 'chat2',
}, true);
const chats2 = await api('GET', '/api/chats');
const g2 = (chats2.json || []).find((c) => c.id === gesprek.id);
ok('klantreactie telt als ongelezen', (g2?.unread || 0) >= 1, JSON.stringify(g2?.unread));
ok('reactie staat in het gesprek als laatste bericht', /dat schikt/i.test(g2?.lastBody || ''));
await api('POST', `/api/chats/${gesprek.id}/read`, {});
const chats3 = await api('GET', '/api/chats');
ok('na openen: teller op nul', ((chats3.json || []).find((c) => c.id === gesprek.id)?.unread || 0) === 0);

console.log('\n== Onbekend nummer: appje is METEEN zichtbaar in Berichten ==');
// Een 1-op-1 appje van een onbekend nummer maakt (WET regel 5) géén klant aan — maar
// het gesprek moet wél direct in de lijst staan, anders "verdwijnt" het voor de gebruiker.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Piet Onbekend', body: 'Hallo, wat kost een cilinderslot vervangen?\nTelefoon: +31688877766', externalId: 'chat-onb-1',
}, true);
const chatsO = await api('GET', '/api/chats');
const onb = (chatsO.json || []).find((c) => String(c.id).startsWith('tel:') && (c.phone || '').includes('688877766'));
ok('onbekend nummer staat in de gesprekkenlijst', !!onb, JSON.stringify((chatsO.json || []).map((c) => c.id)));
ok('met de profielnaam van de afzender', /Piet Onbekend/i.test(onb?.name || ''), onb?.name);
const kl0 = (await api('GET', '/api/customers')).json || [];
ok('er is GEEN klantrecord aangemaakt (WET regel 5)', !kl0.some((c) => (c.phone || '').includes('688877766')));
const histO = await api('GET', `/api/chats/nummer/${encodeURIComponent(onb.phone)}`);
ok('gesprek toont het binnengekomen appje', (histO.json?.items || []).some((t) => /cilinderslot vervangen/i.test(t.body || '')));
const stuurO = await api('POST', `/api/chats/nummer/${encodeURIComponent(onb.phone)}/send`, { text: 'Dat kost vanaf 95 euro incl. montage.' });
ok('terugsturen naar onbekend nummer lukt', stuurO.status === 200 && stuurO.json?.ok, JSON.stringify(stuurO.json));
const histO2 = await api('GET', `/api/chats/nummer/${encodeURIComponent(onb.phone)}`);
ok('antwoord staat in het gesprek met verzendstatus', (histO2.json?.items || []).some((t) => t.outgoing && /95 euro/.test(t.body || '') && t.waStatus === 'queued'));
const kl1 = (await api('GET', '/api/customers')).json || [];
ok('ook na versturen nog steeds geen klantrecord', !kl1.some((c) => (c.phone || '').includes('688877766')));

console.log('\n== Officiële Meta-route: nummer staat OP het bericht (niet in de tekst) ==');
// De bridge plakt "Telefoon: +31…" onder de body; Meta doet dat NIET en geeft het
// alleen als veld mee. Zonder opslaan viel zo'n appje overal buiten en leek het weg.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Meta Klant', body: 'Goedemiddag, mijn voordeur klemt. Kunt u langskomen?',
  fromPhone: '0699911122', externalId: 'chat-meta-1',
}, true);
const chatsM = await api('GET', '/api/chats');
const mChat = (chatsM.json || []).find((c) => (c.phone || '').includes('699911122'));
ok('appje zonder telefoonregel in de tekst is TOCH zichtbaar', !!mChat, JSON.stringify((chatsM.json || []).map((c) => `${c.id}:${c.phone}`)));
ok('met de tekst van de klant erbij', /voordeur klemt/i.test(mChat?.lastBody || ''));
const histM = await api('GET', `/api/chats/nummer/${encodeURIComponent(mChat.phone)}`);
ok('het gesprek is te openen', (histM.json?.items || []).some((t) => /voordeur klemt/i.test(t.body || '')));

console.log('\n== Melding-teller: nieuwe klantappjes ==');
// Verse installatie: zonder ooit-geopend-markering telt hij bewust NIETS (audit 12
// aug — anders staat er "3000 nieuw" bij de eerste keer). Eerst openen, dan tellen.
const puls0 = await api('GET', '/api/pulse');
ok('vóór de eerste keer openen: teller op nul (geen oude berg)', (puls0.json?.newChats || 0) === 0, JSON.stringify(puls0.json?.newChats));
await api('POST', '/api/chats/seen', {});
await api('POST', '/api/ingest/whatsapp', { name: 'Meta Klant', body: 'Nog een vraagje!', fromPhone: '0699911122', externalId: 'chat-meta-1b' }, true);
const puls1 = await api('GET', '/api/pulse');
ok('pulse telt nieuwe klantappjes', (puls1.json?.newChats || 0) >= 1, JSON.stringify(puls1.json?.newChats));
await api('POST', '/api/chats/seen', {});
const puls2 = await api('GET', '/api/pulse');
ok('na openen van Berichten staat de teller op nul', (puls2.json?.newChats || 0) === 0, JSON.stringify(puls2.json?.newChats));
await api('POST', '/api/ingest/whatsapp', { name: 'Meta Klant', body: 'Bent u er nog?', fromPhone: '0699911122', externalId: 'chat-meta-2' }, true);
const puls3 = await api('GET', '/api/pulse');
ok('nieuw appje laat de teller weer oplopen', (puls3.json?.newChats || 0) >= 1, JSON.stringify(puls3.json?.newChats));

console.log('\n== Ruis hoort NIET in de gesprekkenlijst ==');
// WhatsApp stuurt zelf systeemmeldingen door en gebruikt interne codes van 15-18
// cijfers (LID's). Die stonden als "klanten" in de lijst en verdrongen de echte
// gesprekken; versturen gaf dan "Ongeldig nummer".
await api('POST', '/api/ingest/whatsapp', {
  name: '236206105329815', body: '[e2e_notification] Telefoon: +236206105329815', externalId: 'ruis-1',
}, true);
await api('POST', '/api/ingest/whatsapp', {
  name: 'LID Nummer', body: 'Bericht van een interne code\nTelefoon: +187419588604031', externalId: 'ruis-2',
}, true);
const chatsR = await api('GET', '/api/chats');
const lijstR = chatsR.json || [];
ok('systeemmelding [e2e_notification] staat NIET in de lijst',
  !lijstR.some((c) => /e2e_notification/i.test(c.lastBody || '')), JSON.stringify(lijstR.map((c) => c.lastBody).slice(0, 5)));
ok('interne WhatsApp-code (15+ cijfers) wordt geen gesprek',
  !lijstR.some((c) => String(c.phone || '').replace(/\D/g, '').length > 13), JSON.stringify(lijstR.map((c) => c.phone)));
ok('echte klantgesprekken staan er nog gewoon in', lijstR.some((c) => (c.phone || '').includes('0655512399')));

console.log('\n== Klant-link naar een bijlage (voor PDF via WhatsApp) ==');
// Ondertekende link: zonder inloggen te openen, maar alleen met de juiste handtekening.
const ordersU = (await api('GET', '/api/orders')).json || [];
const metBijlage = ordersU.find((o) => (o.attachments || []).length) || null;
let upFile = metBijlage?.attachments?.[0]?.file;
if (!upFile) {
  const up = await api('POST', `/api/orders/${ordersU[0].id}/attachments`, { filename: 'test.pdf', mime: 'application/pdf', dataBase64: Buffer.from('%PDF-1.4 test').toString('base64') });
  upFile = (up.json?.attachments || []).slice(-1)[0]?.file;
}
const zonderSig = await fetch(`${BASE}/uploads/${upFile}`, { redirect: 'manual' });
ok('zonder handtekening of login: geen toegang', zonderSig.status !== 200, String(zonderSig.status));
const fouteSig = await fetch(`${BASE}/uploads/${upFile}?sig=${'a'.repeat(32)}`, { redirect: 'manual' });
ok('met verkeerde handtekening: geen toegang', fouteSig.status !== 200, String(fouteSig.status));

console.log('\n== Beveiligde bijlage-link (audit 12 aug) ==');
// Constant-tijd-vergelijking mag het gedrag niet veranderen: goede sig werkt nog.
const ordU = (await api('GET', '/api/orders')).json || [];
const metB = ordU.find((o) => (o.attachments || []).length);
if (metB) {
  const f = metB.attachments[0].file;
  // De handtekening kunnen we hier niet berekenen (secret op de server), maar een
  // sig van verkeerde LENGTE mag nooit een 500 geven.
  const kort = await fetch(`${BASE}/uploads/${f}?sig=abc`, { redirect: 'manual' });
  ok('te korte handtekening -> nette weigering, geen crash', kort.status !== 200 && kort.status < 500, String(kort.status));
}

console.log('\n== Afspraakbevestiging: e-mail EN WhatsApp tegelijk (12 aug) ==');
// Klant mét e-mail én 06: voorheen kreeg die alleen e-mail. Nu hoort er ALTIJD ook
// een appje in de wachtrij te staan. (SMTP is hier niet geconfigureerd, dus de
// e-mailtak faalt stil — het appje mag daar nooit van afhangen.)
await api('PATCH', '/api/settings', { appointmentMsg: { emailEnabled: true, whatsappEnabled: true, emailSubject: 'Afspraak', emailBody: 'Bevestiging {datum}', whatsappBody: 'Bevestiging appje {datum}', reminderEnabled: false, reminderHours: 24, reminderEmailSubject: 'Herinnering', reminderBody: 'Herinnering {datum}' } });
const bevKlant = await api('POST', '/api/orders', { customerName: 'Bevestiging Klant', customerPhone: '0644332211', customerEmail: 'bevestiging@example.nl', title: 'Rhenen — bevestigingstest' });
await api('PATCH', `/api/orders/${bevKlant.json.id}`, { appointmentAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16) });
await new Promise((r) => setTimeout(r, 600));
const wachtrijBev = (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || [];
ok('klant mét e-mailadres krijgt TOCH een WhatsApp-bevestiging in de wachtrij',
  wachtrijBev.some((o) => (o.text || '').includes('Bevestiging appje')), JSON.stringify(wachtrijBev.map((o) => o.text).slice(0, 5)));

console.log('\n== Ongelezen ZONDER open kaart + tel:-gesprek (15 aug) ==');
// Het gemelde geval: klant met alleen AFGERONDE kaarten appt → moet gewoon een groene
// teller geven (leunde eerst op order.unreadReplies en bleef dus 0). En een onbekend
// nummer (tel:-gesprek) had een hardcoded 0 — ook dat telt nu echt.
await api('PATCH', `/api/orders/${gesprek.orderId}`, { status: 'afgerond' });
await api('POST', `/api/chats/${gesprek.id}/read`, {}); // schone start voor deze klant
await api('POST', '/api/ingest/whatsapp', {
  name: 'Chat Klant', body: 'Kunt u nog een reservesleutel bijmaken?\nTelefoon: +31655512399', externalId: 'chat-naklus-1',
}, true);
const chatsNa = await api('GET', '/api/chats');
const gNa = (chatsNa.json || []).find((c) => c.id === gesprek.id);
ok('appje ná afgeronde kaart telt als ongelezen', (gNa?.unread || 0) >= 1, JSON.stringify(gNa?.unread));
const pulsNa = await api('GET', '/api/pulse');
ok('pulse telt gesprekken met ongelezen (menubadge)', (pulsNa.json?.chatsOngelezen || 0) >= 1, JSON.stringify(pulsNa.json?.chatsOngelezen));
await api('POST', `/api/chats/${gesprek.id}/read`, {});
const chatsNa2 = await api('GET', '/api/chats');
ok('na lezen: teller weer op nul', ((chatsNa2.json || []).find((c) => c.id === gesprek.id)?.unread || 0) === 0);
// tel:-gesprek: ná ons eerdere antwoord (dat telt als gelezen) stuurt Piet iets nieuws.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Piet Onbekend', body: 'Oke doe maar, wanneer kunt u?\nTelefoon: +31688877766', externalId: 'chat-onb-2',
}, true);
const chatsT = await api('GET', '/api/chats');
const telChat = (chatsT.json || []).find((c) => String(c.id).startsWith('tel:') && (c.phone || '').includes('688877766'));
ok('tel:-gesprek heeft een échte ongelezen-teller', (telChat?.unread || 0) >= 1, JSON.stringify(telChat));
const leesT = await api('POST', `/api/chats/${encodeURIComponent(telChat.id)}/read`, {});
ok('tel:-gesprek lezen lukt', leesT.status === 200, JSON.stringify(leesT.json));
const chatsT2 = await api('GET', '/api/chats');
ok('tel:-teller na lezen op nul', ((chatsT2.json || []).find((c) => c.id === telChat.id)?.unread || 0) === 0);

console.log('\n== Eigen antwoord telt als gelezen (15 aug) ==');
// Wie zelf antwoordt hoeft het gesprek niet ook nog te "openen" — de badge hoort dan weg.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Chat Klant', body: 'Nog een vraag over de sleutel\nTelefoon: +31655512399', externalId: 'chat-eigen-1',
}, true);
const chatsE1 = await api('GET', '/api/chats');
ok('nieuw appje telt eerst als ongelezen', ((chatsE1.json || []).find((c) => c.id === gesprek.id)?.unread || 0) >= 1);
await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'De reservesleutel ligt klaar, u kunt hem morgen ophalen.' });
const chatsE2 = await api('GET', '/api/chats');
ok('na ons eigen antwoord: badge weg zonder extra klik', ((chatsE2.json || []).find((c) => c.id === gesprek.id)?.unread || 0) === 0, JSON.stringify((chatsE2.json || []).find((c) => c.id === gesprek.id)?.unread));

console.log('\n== Automatisch bericht veegt de badge NIET weg (review-audit 15 aug) ==');
// Klantvraag om 14:00 + afspraakherinnering/bevestiging om 18:00 → vraag blijft ongelezen.
await api('POST', '/api/ingest/whatsapp', {
  name: 'Bevestiging Klant', body: 'Kunnen jullie iets eerder komen?\nTelefoon: +31644332211', externalId: 'chat-auto-1',
}, true);
const bevChat = ((await api('GET', '/api/chats')).json || []).find((c) => (c.phone || '').includes('644332211'));
ok('klantvraag telt als ongelezen', (bevChat?.unread || 0) >= 1, JSON.stringify(bevChat?.unread));
// Nieuwe afspraak zetten -> automatische bevestiging (outgoing thread-entry "Keyservice (afspraakbevestiging)").
await api('PATCH', `/api/orders/${bevKlant.json.id}`, { appointmentAt: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16) });
await new Promise((r) => setTimeout(r, 600));
const bevChat2 = ((await api('GET', '/api/chats')).json || []).find((c) => (c.phone || '').includes('644332211'));
ok('na automatische bevestiging: vraag NOG STEEDS ongelezen', (bevChat2?.unread || 0) >= 1, JSON.stringify(bevChat2?.unread));

console.log('\n== Kanaalkeuze: e-mail wordt nooit stiekem WhatsApp ==');
// Zonder SMTP hoort de e-mailkeuze een nette uitleg te geven — nooit stil een appje sturen.
const mailPoging = await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'Dit hoort per mail te gaan', kanaal: 'email' });
ok('kanaal e-mail zonder SMTP -> nette uitleg (geen stil WhatsApp-appje)', mailPoging.status === 503 && /SMTP|E-mail/i.test(mailPoging.json?.error || ''), JSON.stringify(mailPoging.json));
const wachtrijNaMail = (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || [];
ok('de e-mailpoging staat NIET in de WhatsApp-wachtrij', !wachtrijNaMail.some((o) => /hoort per mail/i.test(o.text || '')));

console.log('\n== Rechten: monteur ziet alleen eigen klanten ==');
// Monteur mag sinds 15 aug in Berichten, maar UITSLUITEND met klanten van zijn eigen
// opdrachten — geen andermans gesprekken, geen onbekende nummers (lead-verkeer).
await api('POST', '/api/users', { name: 'Monteur Test', email: 'monteurtest@keyservice.nl', password: 'monteur123', role: 'monteur' });
const adminCookie = cookie;
cookie = '';
const ml = await api('POST', '/api/login', { email: 'monteurtest@keyservice.nl', password: 'monteur123' });
ok('monteur kan inloggen', ml.status === 200);
const mChats = await api('GET', '/api/chats');
ok('monteur: gesprekkenlijst bereikbaar', mChats.status === 200 && Array.isArray(mChats.json));
ok('monteur zonder gekoppelde klanten: lege lijst (niet andermans gesprekken)', (mChats.json || []).length === 0, JSON.stringify((mChats.json || []).map((c) => c.id)));
ok('monteur: versturen naar andermans klant geweigerd', (await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'x' })).status === 403);
ok('monteur: onbekende nummers (tel:) blijven verborgen', !(mChats.json || []).some((c) => String(c.id).startsWith('tel:')));
cookie = adminCookie;
// Monteur MÉT gekoppelde klant: meelezen mag, zelf typen niet (16 aug, besluit
// eigenaar — klantcommunicatie in eigen woorden blijft bij kantoor; de monteur
// verstuurt alleen via de vaste kaart-knoppen).
await api('POST', '/api/users', { name: 'Monteur Gekoppeld', email: 'monteur2@keyservice.nl', password: 'monteur123', role: 'monteur', monteurId: mont.json.id });
// De kaart stond eerder in de test op afgerond — voor de monteur telt alleen een
// LOPENDE opdracht, dus eerst weer openzetten.
await api('PATCH', `/api/orders/${gesprek.orderId}`, { monteurId: mont.json.id, status: 'nieuw' });
cookie = '';
await api('POST', '/api/login', { email: 'monteur2@keyservice.nl', password: 'monteur123' });
const m2Chats = await api('GET', '/api/chats');
ok('gekoppelde monteur ZIET het gesprek van zijn lopende klus', (m2Chats.json || []).some((c) => c.id === gesprek.id), JSON.stringify((m2Chats.json || []).map((c) => c.id)));
const m2Stuur = await api('POST', `/api/chats/${gesprek.id}/send`, { text: 'eigen tekstje' });
ok('gekoppelde monteur mag NIET zelf typen (vaste knoppen wél)', m2Stuur.status === 403 && /knoppen|kaart/i.test(m2Stuur.json?.error || ''), JSON.stringify(m2Stuur.json));
cookie = adminCookie;
// Klus afgerond -> het gesprek blijft nog 14 DAGEN zichtbaar (punt 5, 18 aug: bij het
// factureren wil hij nog teruglezen wat er is afgesproken); oude klussen van maanden
// terug blijven wél buiten beeld (monteurChatKlanten kijkt naar updatedAt).
await api('PATCH', `/api/orders/${gesprek.orderId}`, { status: 'afgerond' });
cookie = '';
await api('POST', '/api/login', { email: 'monteur2@keyservice.nl', password: 'monteur123' });
const m2Chats2 = await api('GET', '/api/chats');
ok('na afronden: gesprek blijft 14 dagen zichtbaar (net afgerond = zichtbaar)', (m2Chats2.json || []).some((c) => c.id === gesprek.id), JSON.stringify((m2Chats2.json || []).map((c) => c.id)));
// Klantgegevens (17 aug): monteur mag contactgegevens van ZIJN klant bijwerken
// (e-mail toevoegen om een factuur te sturen) — andermans klanten niet.
const m2Patch = await api('PATCH', `/api/customers/${gesprek.id}`, { email: 'chatklant@example.nl' });
ok('monteur mag e-mail van eigen klant toevoegen', m2Patch.status === 200 && m2Patch.json?.email === 'chatklant@example.nl', JSON.stringify(m2Patch.json));
const m2PatchVreemd = await api('PATCH', `/api/customers/${znId}`, { email: 'hack@example.nl' });
ok('monteur mag andermans klant NIET bewerken', m2PatchVreemd.status === 403, JSON.stringify(m2PatchVreemd.json));
cookie = adminCookie;

console.log('\n== Wacht op antwoord (16 sep 2026): afgehandeld-knop, gesloten kaart, termijn ==');
const wk = await api('POST', '/api/customers', { name: 'Wacht Klant', phone: '0611223344' });
await api('POST', '/api/ingest/whatsapp', { from: '31611223344@c.us', fromPhone: '31611223344', name: 'Wacht Klant', body: 'Is het slot al binnen?\nTelefoon: +31611223344', externalId: 'wa-wacht-1' }, true);
let wacht = (await api('GET', '/api/chats/onbeantwoord?uren=0')).json || [];
const wItem = wacht.find((x) => x.chatId === wk.json.id);
ok('onbeantwoord appje van bekende klant staat in de lijst', !!wItem, JSON.stringify(wacht.map((x) => x.chatId)));
ok('item draagt dagenWachtend + tekst', !!wItem && typeof wItem.dagenWachtend === 'number' && /slot al binnen/.test(wItem.tekst));
ok('nieuwste staat bovenaan (oplopende wachttijd)', wacht.every((x, i) => i === 0 || x.urenWachtend >= wacht[i - 1].urenWachtend));
const afg = await api('POST', `/api/chats/${wk.json.id}/afgehandeld`, {});
wacht = (await api('GET', '/api/chats/onbeantwoord?uren=0')).json || [];
ok('"Afgehandeld" haalt het gesprek uit de lijst', afg.status === 200 && !wacht.some((x) => x.chatId === wk.json.id));
await new Promise((r) => setTimeout(r, 1100));
await api('POST', '/api/ingest/whatsapp', { from: '31611223344@c.us', fromPhone: '31611223344', name: 'Wacht Klant', body: 'En de sleutels?\nTelefoon: +31611223344', externalId: 'wa-wacht-2' }, true);
wacht = (await api('GET', '/api/chats/onbeantwoord?uren=0')).json || [];
ok('een NIEUW bericht ná "afgehandeld" komt gewoon terug', wacht.some((x) => x.chatId === wk.json.id));
const wKaart = await api('POST', '/api/orders', { customerId: wk.json.id, title: 'Rhenen — slot wachtklant', status: 'nieuw' });
wacht = (await api('GET', '/api/chats/onbeantwoord?uren=0')).json || [];
const wItem2 = wacht.find((x) => x.chatId === wk.json.id);
ok('open kaart van de klant gaat als context mee', !!wItem2 && wItem2.kaart && wItem2.kaart.id === wKaart.json.id, JSON.stringify(wItem2?.kaart));
await new Promise((r) => setTimeout(r, 1100));
await api('PATCH', `/api/orders/${wKaart.json.id}`, { status: 'geannuleerd', notes: 'klant belde af' });
wacht = (await api('GET', '/api/chats/onbeantwoord?uren=0')).json || [];
ok('kaart geannuleerd ná het bericht = afgehandeld (uit de lijst)', !wacht.some((x) => x.chatId === wk.json.id), JSON.stringify(wacht.map((x) => x.chatId)));
const woa = await api('PATCH', '/api/settings', { wachtOpAntwoordDagen: 7 });
const woaGet = await api('GET', '/api/settings');
ok('termijn instelbaar (7 dagen) en terug te lezen', woa.status === 200 && woaGet.json.wachtOpAntwoordDagen === 7, String(woaGet.json.wachtOpAntwoordDagen));
const woaFout = await api('PATCH', '/api/settings', { wachtOpAntwoordDagen: 0 });
ok('ongeldige termijn valt terug op 14', woaFout.status === 200 && (await api('GET', '/api/settings')).json.wachtOpAntwoordDagen === 14);

console.log('\n== Snel antwoord via WhatsApp (2 okt 2026) ==');
// Vanuit de opdracht een appje sturen: via de gewone wachtrij, naar het nummer van
// DEZE aanvraag (intake gaat voor het klantrecord), en als notitie op de kaart.
cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
const saKlant = await api('POST', '/api/customers', { name: 'Snel Antwoord', phone: '0611112222' });
const saKaart = await api('POST', '/api/orders', { customerId: saKlant.json.id, title: 'Utrecht — schuifpui loopt zwaar', status: 'nieuw' });
await api('PATCH', `/api/orders/${saKaart.json.id}`, { intake: { phone: '0633334444' } });
const saLeeg = await api('POST', `/api/orders/${saKaart.json.id}/whatsapp-antwoord`, { text: '  ' });
ok('leeg antwoord geweigerd', saLeeg.status === 400);
const saFoutNr = await api('POST', `/api/orders/${saKaart.json.id}/whatsapp-antwoord`, { text: 'Hoi', phone: '12' });
ok('ongeldig nummer geweigerd met uitleg', saFoutNr.status === 400 && /06-nummer/.test(saFoutNr.json?.error || ''), JSON.stringify(saFoutNr.json));
const saOk = await api('POST', `/api/orders/${saKaart.json.id}/whatsapp-antwoord`, { text: 'We komen morgen tussen 10 en 12 uur.' });
ok('antwoord geaccepteerd, naar het nummer van DEZE aanvraag (intake)', saOk.status === 200 && saOk.json?.phone === '0633334444', JSON.stringify(saOk.json));
const saQ = ((await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []).find((x) => x.id === saOk.json?.id);
ok('staat in de gewone WhatsApp-wachtrij (klant-DM, gekoppeld aan de opdracht)', !!saQ && saQ.group === '__klant_dm__' && saQ.orderId === saKaart.json.id && saQ.status === 'queued', JSON.stringify(saQ));
const saNa = (await api('GET', '/api/orders')).json.find((o) => o.id === saKaart.json.id);
ok('als uitgaande WhatsApp-notitie in het gesprek op de kaart', (saNa.thread || []).some((t) => t.channel === 'whatsapp' && t.outgoing && t.outboxId === saOk.json.id && /morgen/.test(t.body)));
ok('kaart van Nieuw naar In behandeling (zoals bij een e-mailantwoord)', saNa.status === 'open', saNa.status);
await api('POST', '/api/login', { email: 'monteur2@keyservice.nl', password: 'monteur123' });
const saMont = await api('POST', `/api/orders/${saKaart.json.id}/whatsapp-antwoord`, { text: 'test' });
ok('monteur mag geen vrij antwoord typen (403)', saMont.status === 403, String(saMont.status));
cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });

console.log('\n== Gesprekkenlijst in WhatsApp-stijl (20 okt 2026) ==');
{
  const wk = await api('POST', '/api/customers', { name: 'Wacht Klant', phone: '0612121299' });
  await api('POST', '/api/ingest/whatsapp', { name: 'Wacht Klant', body: 'Wij gaan akkoord!\n\nOp di 20 okt 2026 om 18:06 schreef Keyservice <info@keyservice247.nl>:\n> Beste klant, hierbij de offerte', fromPhone: '0612121299', externalId: 'wa-stijl-1' }, true);
  let lijst = (await api('GET', '/api/chats')).json;
  let rij = lijst.find((c) => c.id === wk.json.id);
  ok('voorbeeldregel zonder geciteerde mailtekst', rij?.lastBody === 'Wij gaan akkoord!', JSON.stringify(rij?.lastBody));
  ok('klant had het laatste woord → wacht op antwoord', rij?.wacht === true && rij?.lastOut === false && rij?.lastTick === '', JSON.stringify(rij));
  ok('kanaal van het laatste bericht = WhatsApp', rij?.lastKanaal === 'whatsapp');
  await api('POST', `/api/chats/${wk.json.id}/send`, { text: 'Top, we plannen het in!' });
  lijst = (await api('GET', '/api/chats')).json;
  rij = lijst.find((c) => c.id === wk.json.id);
  ok('na ons antwoord: niet meer "wacht", vinkje = wachtrij', rij?.wacht === false && rij?.lastOut === true && rij?.lastTick === 'wachtrij', JSON.stringify({ w: rij?.wacht, t: rij?.lastTick }));
  // Bridge meldt "verstuurd" → vinkje ✓
  const item = ((await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []).find((x) => x.customerId === wk.json.id || /plannen het in/.test(x.text || ''));
  await api('POST', `/api/outbox/${item.id}/done`, { ok: true }, true);
  rij = (await api('GET', '/api/chats')).json.find((c) => c.id === wk.json.id);
  ok('verstuurd door de bridge → vinkje "verstuurd"', rij?.lastTick === 'verstuurd', rij?.lastTick);
  // Nieuw klantbericht met het bridge-telefoonregeltje → niet in de voorbeeldregel.
  await api('POST', '/api/ingest/whatsapp', { name: 'Wacht Klant', body: 'Nog één vraag: hoe laat ongeveer?\nTelefoon: +31612121299', fromPhone: '0612121299', externalId: 'wa-stijl-2' }, true);
  rij = (await api('GET', '/api/chats')).json.find((c) => c.id === wk.json.id);
  ok('voorbeeldregel zonder het "Telefoon:"-regeltje van de bridge', rij?.lastBody === 'Nog één vraag: hoe laat ongeveer?', JSON.stringify(rij?.lastBody));
  const afg = await api('POST', `/api/chats/${wk.json.id}/afgehandeld`, {});
  rij = (await api('GET', '/api/chats')).json.find((c) => c.id === wk.json.id);
  ok('"Afgehandeld" haalt hem uit wacht op antwoord', afg.status === 200 && rij?.wacht === false);
}

// ---------------------------------------------------------------------------------------
// 2 dec 2026 — klacht eigenaar: "de badge toont een getal dat nooit weggaat".
// De teller op het menu (pulse.chatsOngelezen) hoort per definitie het aantal regels met een
// groene teller in de gesprekkenlijst te zijn. Hij telde e-mails van bekende klanten mee waar
// in de lijst geen regel bij stond: niets om te openen, dus de teller bleef staan.
console.log('\n== Teller op het menu = de lijst (2 dec 2026) ==');
const metTeller = async () => ((await api('GET', '/api/chats')).json || []).filter((c) => c.unread > 0);
const badge = async () => (await api('GET', '/api/pulse')).json?.chatsOngelezen;
const leesAlles = async () => { for (const c of await metTeller()) await api('POST', '/api/chats/' + encodeURIComponent(c.id) + '/read', {}); };
cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
const ik = (await api('GET', '/api/me')).json;
const mijnNaam = ik?.user?.name || ik?.name || '';
{
  await leesAlles();
  ok('uitgangspunt: alles gelezen → teller 0 en geen enkele regel met een teller', (await badge()) === 0 && (await metTeller()).length === 0, JSON.stringify([await badge(), (await metTeller()).map((c) => c.id)]));

  // 1. Klant met ALLEEN een e-mailadres stuurt een e-mail (staat nog in de inbox).
  const piet = (await api('POST', '/api/customers', { name: 'Piet Mail', email: 'pietmail@example.nl' })).json;
  await api('POST', '/api/ingest/email', { from: 'Piet Mail <pietmail@example.nl>', subject: 'Slot kapot', text: 'Mijn voordeurslot is kapot. Kunt u deze week langskomen?', externalId: '<teller-m1@example.nl>' }, true);
  let rijen = await metTeller();
  ok('e-mail van een bekende klant: er staat een REGEL met een teller in de lijst', rijen.length === 1 && rijen[0].id === piet.id && rijen[0].unread === 1, JSON.stringify(rijen.map((c) => [c.id, c.unread])));
  ok('teller op het menu = aantal regels met een teller = 1', (await badge()) === 1, String(await badge()));
  ok('de regel zegt dat het gesprek via e-mail loopt', rijen[0]?.lastKanaal === 'email' && (rijen[0]?.kanalen || []).includes('email') && /voordeurslot/.test(rijen[0]?.lastBody || ''), JSON.stringify(rijen[0]));
  const pietHist = (await api('GET', '/api/customers/' + piet.id + '/history')).json;
  ok('het gesprek is te openen en toont de e-mail', (pietHist.items || []).some((t) => t.channel === 'email' && /voordeurslot/.test(t.body || '')));
  await api('POST', '/api/chats/' + piet.id + '/read', {});
  ok('na openen: teller op het menu 0 en geen regel meer met een teller', (await badge()) === 0 && (await metTeller()).length === 0, JSON.stringify([await badge(), (await metTeller()).map((c) => c.id)]));

  // 2. Twee klantrecords met HETZELFDE e-mailadres: de e-mail hoort bij het eerste record. Dat
  //    had geen regel; de zichtbare regel (van het tweede) stond op 0 en openen hielp niet.
  const jan1 = (await api('POST', '/api/customers', { name: 'Jan Oud', email: 'jandubbel@example.nl' })).json;
  const jan2 = (await api('POST', '/api/customers', { name: 'Jan Nieuw', email: 'jandubbel@example.nl', phone: '0612345611' })).json;
  await api('POST', '/api/chats/' + jan2.id + '/send', { text: 'Goedemiddag, wij bellen u morgen terug.' });
  await api('POST', '/api/ingest/email', { from: 'Jan <jandubbel@example.nl>', subject: 'Vraag over de afspraak', text: 'Hoe laat komen jullie morgen precies langs?', externalId: '<teller-m2@example.nl>' }, true);
  rijen = await metTeller();
  ok('dubbele klant met hetzelfde adres: precies één regel met een teller, en die is te openen', rijen.length === 1 && rijen[0].id === jan1.id, JSON.stringify(rijen.map((c) => [c.id, c.name, c.unread])));
  ok('teller op het menu telt dezelfde regel', (await badge()) === 1, String(await badge()));
  await api('POST', '/api/chats/' + jan2.id + '/read', {});
  ok('het ANDERE record openen haalt de teller niet weg (het bericht hoort bij het eerste)', (await badge()) === 1 && (await metTeller()).length === 1);
  await api('POST', '/api/chats/' + jan1.id + '/read', {});
  ok('de regel met de teller openen: teller 0', (await badge()) === 0 && (await metTeller()).length === 0, JSON.stringify([await badge(), (await metTeller()).map((c) => c.id)]));

  // 3. WhatsApp blijft kloppen: bekende klant en onbekend nummer.
  const wa = (await api('POST', '/api/customers', { name: 'Teller WhatsApp', phone: '0612345622' })).json;
  await api('POST', '/api/ingest/whatsapp', { name: 'Teller WhatsApp', body: 'Kunt u mij even terugbellen?', fromPhone: '0612345622', externalId: 'teller-wa-1' }, true);
  await api('POST', '/api/ingest/whatsapp', { name: 'Vreemd Nummer', body: 'Wat kost een nieuw slot?', fromPhone: '0612345633', externalId: 'teller-wa-2' }, true);
  rijen = await metTeller();
  ok('WhatsApp van een bekende klant en van een onbekend nummer: twee regels met een teller', rijen.length === 2 && rijen.some((c) => c.id === wa.id) && rijen.some((c) => String(c.id).startsWith('tel:') && /612345633/.test(c.phone)), JSON.stringify(rijen.map((c) => c.id)));
  ok('teller op het menu = 2', (await badge()) === 2, String(await badge()));
  await leesAlles();
  ok('alles geopend: teller 0', (await badge()) === 0 && (await metTeller()).length === 0);

  console.log('\n== Met de hand op ongelezen zetten (2 dec 2026) ==');
  const o1 = await api('POST', '/api/chats/' + piet.id + '/ongelezen', {});
  let rij = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === piet.id);
  ok('gesprek op ongelezen gezet: teller minstens 1 en het veld handOngelezen', o1.status === 200 && o1.json?.ok === true && rij?.unread >= 1 && rij?.handOngelezen === true, JSON.stringify([o1.json, rij?.unread, rij?.handOngelezen]));
  ok('en het telt mee op het menu', (await badge()) === 1, String(await badge()));
  await api('POST', '/api/chats/' + piet.id + '/ongelezen', { terug: true });
  rij = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === piet.id);
  ok('"terug" haalt de markering weg', rij?.unread === 0 && rij?.handOngelezen === false && (await badge()) === 0);
  await api('POST', '/api/chats/' + piet.id + '/ongelezen', {});
  await api('POST', '/api/chats/' + piet.id + '/read', {});
  rij = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === piet.id);
  ok('het gesprek openen haalt de markering ook weg', rij?.unread === 0 && rij?.handOngelezen === false && (await badge()) === 0, JSON.stringify(rij));
  const telId = encodeURIComponent('tel:0612345633');
  const o2 = await api('POST', '/api/chats/' + telId + '/ongelezen', {});
  rij = ((await api('GET', '/api/chats')).json || []).find((c) => String(c.id).startsWith('tel:') && /612345633/.test(c.phone));
  ok('werkt ook voor een onbekend nummer (tel:)', o2.status === 200 && rij?.handOngelezen === true && rij?.unread >= 1, JSON.stringify([o2.json, rij]));
  await api('POST', '/api/chats/' + encodeURIComponent(rij.id) + '/read', {});
  ok('onbekend gesprek → 404, ongeldig nummer → 400', (await api('POST', '/api/chats/bestaat-niet/ongelezen', {})).status === 404 && (await api('POST', '/api/chats/' + encodeURIComponent('tel:12') + '/ongelezen', {})).status === 400);

  console.log('\n== Vastpinnen (2 dec 2026) ==');
  const lijstVoor = (await api('GET', '/api/chats')).json || [];
  ok('uitgangspunt: Piet staat NIET bovenaan en is niet vastgepind', lijstVoor[0]?.id !== piet.id && lijstVoor.find((c) => c.id === piet.id)?.vast === false && lijstVoor.find((c) => c.id === piet.id)?.vastAt === null);
  const v1 = await api('POST', '/api/chats/' + piet.id + '/vastpinnen', { vast: true });
  let lijst = (await api('GET', '/api/chats')).json || [];
  ok('vastgepind: antwoord { ok, vast } en het gesprek staat bovenaan', v1.status === 200 && v1.json?.ok === true && v1.json?.vast === true && lijst[0]?.id === piet.id && lijst[0]?.vast === true && !Number.isNaN(new Date(lijst[0]?.vastAt).getTime()), JSON.stringify([v1.json, lijst[0]?.id, lijst[0]?.vastAt]));
  await api('POST', '/api/chats/' + wa.id + '/vastpinnen', { vast: true });
  lijst = (await api('GET', '/api/chats')).json || [];
  ok('twee vastgepind: de laatst vastgepinde eerst, daarna de rest op nieuwste', lijst[0]?.id === wa.id && lijst[1]?.id === piet.id && lijst.slice(2).every((c, i, a) => !c.vast && (!i || String(a[i - 1].lastAt) >= String(c.lastAt))), JSON.stringify(lijst.slice(0, 4).map((c) => [c.name, c.vast])));
  ok('zonder "vast" → 400 met uitleg', (await api('POST', '/api/chats/' + piet.id + '/vastpinnen', {})).status === 400);
  const los = await api('POST', '/api/chats/' + wa.id + '/vastpinnen', { vast: false });
  lijst = (await api('GET', '/api/chats')).json || [];
  ok('losmaken: weer op zijn gewone plek', los.json?.vast === false && lijst.find((c) => c.id === wa.id)?.vast === false && lijst[0]?.id === piet.id);
  const vTel = await api('POST', '/api/chats/' + telId + '/vastpinnen', { vast: true });
  ok('een onbekend nummer (tel:) is ook vast te pinnen', vTel.status === 200 && ((await api('GET', '/api/chats')).json || []).find((c) => String(c.id).startsWith('tel:') && /612345633/.test(c.phone))?.vast === true);
  // Hooguit 10: er staan er nu 2 (Piet + tel:); nog 8 erbij lukt, de elfde niet.
  const extra = [];
  for (let i = 0; i < 9; i++) extra.push((await api('POST', '/api/customers', { name: 'Pin Klant ' + i, phone: '06123470' + String(10 + i) })).json.id);
  const uitslagen = [];
  for (const cid of extra) uitslagen.push(await api('POST', '/api/chats/' + cid + '/vastpinnen', { vast: true }));
  ok('tien vastgepind lukt', uitslagen.slice(0, 8).every((r) => r.status === 200));
  ok('de elfde wordt geweigerd met uitleg in gewone taal', uitslagen[8].status === 400 && /hooguit 10/.test(uitslagen[8].json?.error || '') && /los/.test(uitslagen[8].json?.error || ''), JSON.stringify(uitslagen[8].json));
  ok('een al vastgepind gesprek nog eens vastpinnen mag gewoon (telt niet dubbel)', (await api('POST', '/api/chats/' + piet.id + '/vastpinnen', { vast: true })).status === 200);
  for (const cid of extra.slice(0, 8)) await api('POST', '/api/chats/' + cid + '/vastpinnen', { vast: false });
  await api('POST', '/api/chats/' + telId + '/vastpinnen', { vast: false });

  // Review 2 dec 2026: een vastgepind gesprek met een ONBEKEND nummer (een nieuwe aanvraag)
  // raakte zijn speld kwijt zodra het nummer een klant werd — de regel "tel:" verdwijnt dan uit
  // de lijst, maar de speld bleef onzichtbaar een van de 10 plekken bezet houden. Na tien van
  // zulke aanvragen kon niemand meer iets vastpinnen en was er geen regel om los te maken.
  console.log('\n== Onbekend nummer wordt klant: de markeringen verhuizen mee ==');
  {
    const lijstNu = async () => (await api('GET', '/api/chats')).json || [];
    const appje = (nr, i) => api('POST', '/api/ingest/whatsapp', { name: 'Nieuwe Aanvrager ' + i, body: 'Hallo, kunt u langskomen? (' + i + ')\nTelefoon: +31' + nr.slice(1), fromPhone: nr, externalId: 'tel-wordt-klant-' + i }, true);
    const nrs = Array.from({ length: 9 }, (_, i) => '06555010' + String(10 + i));
    for (let i = 0; i < nrs.length; i++) await appje(nrs[i], i);
    const telVan = (nr) => encodeURIComponent('tel:' + nr);
    const regelTel = async (nr) => (await lijstNu()).find((c) => String(c.id).startsWith('tel:') && c.phone === nr);
    ok('uitgangspunt: negen gesprekken met een onbekend nummer', (await lijstNu()).filter((c) => String(c.id).startsWith('tel:') && nrs.includes(c.phone)).length === 9);
    // 1. Speld + "ongelezen" op een onbekend nummer, daarna wordt het nummer een klant.
    await api('POST', '/api/chats/' + telVan(nrs[0]) + '/read', {});
    const pin0 = await api('POST', '/api/chats/' + telVan(nrs[0]) + '/vastpinnen', { vast: true });
    await api('POST', '/api/chats/' + telVan(nrs[0]) + '/ongelezen', {});
    const voorRij = await regelTel(nrs[0]);
    const k0 = (await api('POST', '/api/customers', { name: 'Aanvrager Nul', phone: nrs[0] })).json;
    let na = await lijstNu();
    const naRij = na.find((c) => c.id === k0.id);
    ok('het gesprek staat nu onder de klant; de regel "tel:" is weg', !!naRij && !na.some((c) => String(c.id).startsWith('tel:') && c.phone === nrs[0]), JSON.stringify(na.filter((c) => c.phone === nrs[0]).map((c) => c.id)));
    ok('de speld is mee verhuisd (zelfde tijdstip) en staat nog steeds bovenaan', pin0.status === 200 && voorRij?.vast === true && naRij?.vast === true && naRij?.vastAt === voorRij?.vastAt && na[0]?.id === k0.id, JSON.stringify([voorRij?.vastAt, naRij?.vast, naRij?.vastAt, na[0]?.id]));
    ok('"met de hand op ongelezen" is ook mee verhuisd en telt op het menu', naRij?.handOngelezen === true && naRij?.unread >= 1 && (await badge()) === (await metTeller()).length, JSON.stringify([naRij?.handOngelezen, naRij?.unread]));
    await api('POST', '/api/chats/' + k0.id + '/read', {});
    // 2. Al GELEZEN berichten van een onbekend nummer lichten niet opnieuw op als het een klant wordt.
    await api('POST', '/api/chats/' + telVan(nrs[1]) + '/read', {});
    const badgeVoor = await badge();
    const k1 = (await api('POST', '/api/customers', { name: 'Aanvrager Een', phone: nrs[1] })).json;
    const rij1 = (await lijstNu()).find((c) => c.id === k1.id);
    ok('gelezen blijft gelezen: de klant-regel heeft geen teller en het menu verandert niet', !!rij1 && rij1.unread === 0 && (await badge()) === badgeVoor, JSON.stringify([rij1?.unread, badgeVoor, await badge()]));
    // 3. Het gemelde vastlopen: tien spelden, waarvan de meeste op een onbekend nummer; daarna
    //    worden die nummers klant. Elke speld moet zichtbaar blijven en los te maken zijn.
    await leesAlles();
    const rest = nrs.slice(2); // zeven nummers
    const pins = [];
    for (const nr of rest) pins.push(await api('POST', '/api/chats/' + telVan(nr) + '/vastpinnen', { vast: true }));
    const stand = (await lijstNu()).filter((c) => c.vast).length; // Piet + Aanvrager Nul + zeven
    const klantIds = [];
    for (let i = 0; i < rest.length; i++) klantIds.push((await api('POST', '/api/customers', { name: 'Aanvrager ' + (i + 2), phone: rest[i] })).json.id);
    na = await lijstNu();
    ok('zeven vastgepinde aanvragen worden klant: alle spelden blijven ZICHTBAAR', pins.every((r) => r.status === 200) && stand === 9 && na.filter((c) => c.vast).length === 9 && klantIds.every((cid) => na.find((c) => c.id === cid)?.vast === true) && !na.some((c) => String(c.id).startsWith('tel:') && c.vast), JSON.stringify([stand, na.filter((c) => c.vast).map((c) => c.id)]));
    const tiende = await api('POST', '/api/chats/' + k1.id + '/vastpinnen', { vast: true });
    const elfde = await api('POST', '/api/chats/' + wa.id + '/vastpinnen', { vast: true });
    ok('de tiende lukt, de elfde niet — en er staan er ook echt tien in de lijst', tiende.status === 200 && elfde.status === 400 && (await lijstNu()).filter((c) => c.vast).length === 10, JSON.stringify([tiende.status, elfde.status, (await lijstNu()).filter((c) => c.vast).length]));
    for (const cid of klantIds) await api('POST', '/api/chats/' + cid + '/vastpinnen', { vast: false });
    const naLos = await api('POST', '/api/chats/' + wa.id + '/vastpinnen', { vast: true });
    ok('na het losmaken van de zichtbare spelden is er weer plek (geen onzichtbare spelden)', naLos.status === 200 && (await lijstNu()).filter((c) => c.vast).length === 4, JSON.stringify([naLos.json, (await lijstNu()).filter((c) => c.vast).map((c) => c.name)]));
    // 4. Een scherm dat nog de oude regel "tel:" toont: de actie komt bij de klant terecht.
    const oudeRegel = await api('POST', '/api/chats/' + telVan(nrs[0]) + '/vastpinnen', { vast: false });
    ok('losmaken via de oude regel (tel:) maakt de speld van de klant los', oudeRegel.status === 200 && (await lijstNu()).find((c) => c.id === k0.id)?.vast === false);
    ok('een onbekend nummer zonder gesprek is niet vast te pinnen (404)', (await api('POST', '/api/chats/' + encodeURIComponent('tel:0655501999') + '/vastpinnen', { vast: true })).status === 404);
    await api('POST', '/api/chats/' + wa.id + '/vastpinnen', { vast: false });
    await api('POST', '/api/chats/' + k1.id + '/vastpinnen', { vast: false });
    await leesAlles();
    ok('opgeruimd: alleen Piet staat nog vast, teller 0', (await lijstNu()).filter((c) => c.vast).map((c) => c.id).join() === piet.id && (await badge()) === 0, JSON.stringify((await lijstNu()).filter((c) => c.vast).map((c) => c.name)));
  }

  console.log('\n== Monteur: eigen lijst met markeringen, alleen voor eigen klanten ==');
  // gesprek.id is de klant van de (pas afgeronde) klus van de gekoppelde monteur.
  cookie = ''; await api('POST', '/api/login', { email: 'monteur2@keyservice.nl', password: 'monteur123' });
  const mLijst0 = (await api('GET', '/api/chats')).json || [];
  ok('monteur ziet zijn gesprek, niet vastgepind (de speld van kantoor is niet de zijne)', mLijst0.some((c) => c.id === gesprek.id) && mLijst0.every((c) => c.vast === false), JSON.stringify(mLijst0.map((c) => [c.id, c.vast])));
  ok('monteur: teller = zijn eigen lijst', (await badge()) === mLijst0.filter((c) => c.unread > 0).length);
  await api('POST', '/api/chats/' + gesprek.id + '/read', {});
  const mPin = await api('POST', '/api/chats/' + gesprek.id + '/vastpinnen', { vast: true });
  const mOng = await api('POST', '/api/chats/' + gesprek.id + '/ongelezen', {});
  const mLijst1 = (await api('GET', '/api/chats')).json || [];
  ok('monteur pint en markeert zijn eigen gesprek', mPin.status === 200 && mOng.status === 200 && mLijst1.find((c) => c.id === gesprek.id)?.vast === true && mLijst1.find((c) => c.id === gesprek.id)?.handOngelezen === true, JSON.stringify(mLijst1.find((c) => c.id === gesprek.id)));
  ok('en dat telt op ZIJN menu', (await badge()) === 1, String(await badge()));
  ok('monteur: andermans klant → 403', (await api('POST', '/api/chats/' + piet.id + '/vastpinnen', { vast: true })).status === 403 && (await api('POST', '/api/chats/' + piet.id + '/ongelezen', {})).status === 403);
  ok('monteur: onbekend nummer (tel:) → 403', (await api('POST', '/api/chats/' + telId + '/vastpinnen', { vast: true })).status === 403 && (await api('POST', '/api/chats/' + telId + '/ongelezen', {})).status === 403);
  cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
  const kLijst = (await api('GET', '/api/chats')).json || [];
  ok('kantoor merkt er niets van: niet vastgepind, niet op ongelezen, teller 0', kLijst.find((c) => c.id === gesprek.id)?.vast === false && kLijst.find((c) => c.id === gesprek.id)?.handOngelezen === false && (await badge()) === 0, JSON.stringify(kLijst.find((c) => c.id === gesprek.id)));

  console.log('\n== Klanten samenvoegen neemt ALLE markeringen mee (ook die van de monteur) ==');
  await api('POST', '/api/chats/' + gesprek.id + '/vastpinnen', { vast: true });   // kantoor pint ook
  await api('POST', '/api/chats/' + gesprek.id + '/ongelezen', {});                 // en zet op ongelezen
  const hoofd = (await api('POST', '/api/customers', { name: 'Hoofd Klant', email: 'hoofdklant@example.nl' })).json;
  const voeg = await api('POST', '/api/customers/merge', { primaryId: hoofd.id, mergeIds: [gesprek.id] });
  const kNa = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === hoofd.id);
  ok('kantoor: speld en "ongelezen" staan nu bij de hoofdklant', voeg.status === 200 && kNa?.vast === true && kNa?.handOngelezen === true && !((await api('GET', '/api/chats')).json || []).some((c) => c.id === gesprek.id), JSON.stringify(kNa));
  cookie = ''; await api('POST', '/api/login', { email: 'monteur2@keyservice.nl', password: 'monteur123' });
  const mNa = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === hoofd.id);
  ok('monteur: zijn EIGEN speld en "ongelezen" zijn mee verhuisd (stonden een niveau dieper)', mNa?.vast === true && mNa?.handOngelezen === true, JSON.stringify(mNa));
  cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
  await api('POST', '/api/chats/' + hoofd.id + '/read', {});
  await api('POST', '/api/chats/' + hoofd.id + '/vastpinnen', { vast: false });
  await api('POST', '/api/chats/' + piet.id + '/vastpinnen', { vast: false });

  console.log('\n== Gesprek: meer laden, wie verstuurde het, verzendstatus bij automatische berichten ==');
  const h1 = (await api('GET', '/api/customers/' + hoofd.id + '/history')).json;
  ok('klant in het antwoord draagt ook telefoon en e-mail', h1.customer?.id === hoofd.id && typeof h1.customer?.phone === 'string' && h1.customer?.email === 'hoofdklant@example.nl', JSON.stringify(h1.customer));
  ok('alles past: meer = false', h1.meer === false && h1.total === h1.items.length);
  const vanMij = h1.items.find((t) => t.outgoing && /reservesleutel ligt klaar/.test(t.body || ''));
  ok('door een collega verstuurd: door = { naam, automatisch: false } (het veld sender blijft zoals het was)', !!mijnNaam && vanMij?.door?.naam === mijnNaam && vanMij?.door?.automatisch === false && [mijnNaam, 'chat (' + mijnNaam + ')'].includes(vanMij?.sender), JSON.stringify([mijnNaam, vanMij?.door, vanMij?.sender]));
  ok('binnengekomen berichten hebben geen "door"', h1.items.filter((t) => !t.outgoing).every((t) => t.door === undefined));
  // Automatische afspraakbevestiging (Bevestiging Klant): de regel in de opdracht had geen
  // koppeling met het wachtrij-item, dus je zag nooit of het appje was aangekomen.
  const bevId = ((await api('GET', '/api/chats')).json || []).find((c) => (c.phone || '').includes('644332211'))?.id;
  const h2 = (await api('GET', '/api/customers/' + bevId + '/history')).json;
  const autoRij = h2.items.filter((t) => t.outgoing && /Bevestiging appje/.test(t.body || ''));
  ok('automatisch bericht: door = { naam: null, automatisch: true }', autoRij.length >= 1 && autoRij.every((t) => t.door?.automatisch === true && t.door?.naam === null), JSON.stringify(autoRij.map((t) => t.door)));
  ok('en de verzendstatus van het wachtrij-item staat nu op de zichtbare regel', autoRij.every((t) => !!t.outboxId && ['queued', 'sent', 'failed'].includes(t.waStatus)), JSON.stringify(autoRij.map((t) => [t.outboxId, t.waStatus])));
  ok('zonder dat het bericht er dubbel staat', new Set(autoRij.map((t) => t.outboxId)).size === autoRij.length && h2.items.filter((t) => t.outgoing && /Bevestiging appje/.test(t.body || '')).length === autoRij.length);
  // Los wachtrij-bericht (klant zonder open opdracht): outboxId = het id van de regel.
  const losStuur = await api('POST', '/api/chats/' + wa.id + '/send', { text: 'Wij bellen u vanmiddag terug.' });
  const h3 = (await api('GET', '/api/customers/' + wa.id + '/history')).json;
  const losRij = h3.items.find((t) => /vanmiddag terug/.test(t.body || ''));
  ok('los bericht uit de wachtrij: outboxId erbij, status en afzender', losRij?.outboxId === losStuur.json?.id && losRij?.id === losStuur.json?.id && losRij?.waStatus === 'queued' && losRij?.door?.naam === mijnNaam && losRij?.door?.automatisch === false, JSON.stringify(losRij));
  // Meer laden: 23 berichten, het scherm vraagt er 20.
  for (let i = 0; i < 22; i++) await api('POST', '/api/ingest/whatsapp', { name: 'Teller WhatsApp', body: 'Bericht nummer ' + i + ' over de schuifpui', fromPhone: '0612345622', externalId: 'meer-' + i }, true);
  const h4 = (await api('GET', '/api/customers/' + wa.id + '/history?limit=20')).json;
  ok('limit=20: de nieuwste 20, total = alles, meer = true', h4.items.length === 20 && h4.total >= 24 && h4.meer === true && /nummer 21/.test(h4.items[h4.items.length - 1].body), JSON.stringify([h4.items.length, h4.total, h4.meer]));
  ok('limit wordt begrensd: onder de 20 wordt 20, tot 2000 mag', (await api('GET', '/api/customers/' + wa.id + '/history?limit=3')).json.items.length === 20 && (await api('GET', '/api/customers/' + wa.id + '/history?limit=2000')).json.meer === false);
  for (let i = 0; i < 22; i++) await api('POST', '/api/ingest/whatsapp', { name: 'Vreemd Nummer', body: 'Vraag nummer ' + i + ' over het slot', fromPhone: '0612345633', externalId: 'meer-tel-' + i }, true);
  await api('POST', '/api/chats/nummer/0612345633/send', { text: 'Wij komen morgen bij u langs.' });
  const n1 = (await api('GET', '/api/chats/nummer/0612345633?limit=20')).json;
  ok('onbekend nummer: zelfde limit, total en meer', n1.items.length === 20 && n1.total === 24 && n1.meer === true, JSON.stringify([n1.items.length, n1.total, n1.meer]));
  const n2 = (await api('GET', '/api/chats/nummer/0612345633')).json;
  const nUit = n2.items.find((t) => t.outgoing);
  ok('onbekend nummer: standaard alles, uitgaand met door + outboxId', n2.meer === false && n2.items.length === 24 && nUit?.outboxId === nUit?.id && nUit?.door?.naam === mijnNaam && nUit?.waStatus === 'queued', JSON.stringify([n2.items.length, nUit]));
  await leesAlles();
  // Eindcontrole 2 dec: een te lang bericht wordt GEWEIGERD (met uitleg), nooit stil afgekapt.
  const voorLang = ((await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []).length;
  const lang = 'A'.repeat(4500) + 'EINDE';
  const teLang = await api('POST', '/api/chats/' + wa.id + '/send', { text: lang });
  ok('WhatsApp-bericht boven de 4000 tekens → 400 met uitleg (niet afgekapt)', teLang.status === 400 && /te lang voor WhatsApp/.test(teLang.json?.error || '') && /4505/.test(teLang.json?.error || ''), JSON.stringify(teLang.json));
  const teLangTel = await api('POST', '/api/chats/nummer/0612345633/send', { text: lang });
  ok('idem naar een onbekend nummer', teLangTel.status === 400 && /te lang/.test(teLangTel.json?.error || ''));
  ok('er is niets in de wachtrij gezet', ((await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []).length === voorLang);
  const precies = await api('POST', '/api/chats/' + wa.id + '/send', { text: 'B'.repeat(3995) + 'EINDE' });
  const itPrecies = ((await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []).find((o) => o.id === precies.json?.id);
  ok('precies 4000 tekens gaat wél, compleet', precies.status === 200 && !!itPrecies && itPrecies.text.length === 4000 && itPrecies.text.endsWith('EINDE'), JSON.stringify([precies.status, itPrecies && itPrecies.text.length]));
}

console.log(`\n========== RESULTAAT: ${passed} geslaagd, ${failed} gefaald ==========`);
if (bad.length) { console.log('Gefaald:', bad.join(' | ')); process.exit(1); }
process.exit(0);
