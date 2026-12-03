// Test: KLANTEN ALLEEN VIA HET OFFICIËLE WHATSAPP-NUMMER (27 nov 2026, vaste regel eigenaar:
// "het moet via de officiële weg en niet via het wegwerpnummer; het wegwerpnummer wordt alleen
// gebruikt om groepen uit te lezen en opdrachten door te sturen").
// Bewaakt:
//   1. een klantbericht komt NOOIT in de wachtrij van de bridge (wegwerpnummer);
//   2. het gaat via Meta; lukt dat niet, dan probeert het CRM het zelf nog twee keer en zet het
//      daarna op mislukt — nooit alsnog via de bridge (ook niet na een latere weigering);
//   3. staat het officiële nummer uit, dan staat er binnen 10 minuten waarom het niet weg kon;
//   4. er is een knop per automatisch WhatsApp-bericht; betaal- en offerteherinnering volgen die.
//   5. (2 dec 2026) "Opnieuw proberen" bij een mislukt bericht: een nieuw bericht via het
//      officiële nummer, precies één keer, nooit bij dubbel/ingetrokken/geweigerd/factuur;
//   6. (2 dec 2026) een foto of PDF meesturen vanuit Berichten: binnen 24 uur als foto/document,
//      daarbuiten als sjabloon met een ondertekende link — ook zonder tekst.
// Start ZELF een nep-Meta (poort 2659) en de CRM-server (poort 3159). Er gaat niets naar buiten.
import { spawn } from 'node:child_process';
import http from 'node:http';
import crypto from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let passed = 0, failed = 0; const bad = [];
function ok(name, cond, extra = '') { if (cond) { passed++; console.log(`  ✓ ${name}`); } else { failed++; bad.push(name); console.log(`  ✗ FAIL: ${name}${extra ? ' — ' + extra : ''}`); } }
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

const PORT = 3159, META = 2659, BASE = `http://127.0.0.1:${PORT}`, SECRET = 'appsecret-test', TOKEN = 'test123';

// ---------- nep-Meta ----------
const ontvangen = []; let metaStuk = false; let teller = 0;
const meta = http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => { body += c; });
  req.on('end', () => {
    res.setHeader('content-type', 'application/json');
    // Media ophalen (foto's die een klant stuurt): eerst het adres, dan het bestand zelf.
    const mediaBestand = req.url.match(/^\/media\/([\w-]+)$/);
    if (req.method === 'GET' && mediaBestand) { res.setHeader('content-type', 'image/jpeg'); res.end(Buffer.from(`nep-foto-${mediaBestand[1]}-${'x'.repeat(200)}`)); return; }
    const mediaId = req.url.match(/^\/(foto[\w-]+)$/);
    if (req.method === 'GET' && mediaId) { res.end(JSON.stringify({ url: `http://127.0.0.1:${META}/media/${mediaId[1]}`, mime_type: 'image/jpeg' })); return; }
    if (req.method !== 'POST' || !/\/messages$/.test(req.url)) { res.end(JSON.stringify({ data: [] })); return; }
    let json = {}; try { json = JSON.parse(body); } catch { /* leeg */ }
    if (metaStuk) { res.statusCode = 500; res.end(JSON.stringify({ error: { message: 'nagebootste storing bij Meta', code: 131000 } })); return; }
    const id = `wamid.TEST${++teller}`;
    ontvangen.push({ id, naar: json.to, soort: json.type, tekst: json.text?.body || JSON.stringify(json.template || {}), link: json.image?.link || json.document?.link || '', bestand: json.document?.filename || '' });
    res.end(JSON.stringify({ messages: [{ id }] }));
  });
});
await new Promise((r) => meta.listen(META, '127.0.0.1', r));

// ---------- CRM-server ----------
const DATA = mkdtempSync(join(tmpdir(), 'crm-waroute-'));
const srv = spawn('node', ['server/index.js'], {
  env: { ...process.env, PORT: String(PORT), DATA_DIR: DATA, INGEST_TOKEN: TOKEN, SESSION_SECRET: 'test', WA_ROUTE_TEST: '1',
    WHATSAPP_CLOUD_TOKEN: 'nep-token', WHATSAPP_PHONE_ID: 'PID', WHATSAPP_APP_SECRET: SECRET, WHATSAPP_CLOUD_API_TEST: `http://127.0.0.1:${META}`,
    OMGEVING: '', SMTP_HOST: '', IMAP_HOST: '', ANTHROPIC_API_KEY: '', APP_URL: BASE },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = ''; srv.stdout.on('data', (d) => { log += d; }); srv.stderr.on('data', (d) => { log += d; });
const stop = () => { try { srv.kill(); } catch { /* al weg */ } try { meta.close(); } catch { /* al weg */ } };
process.on('exit', stop);
for (let i = 0; i < 60; i++) { try { if ((await fetch(`${BASE}/api/pulse`)).status) break; } catch { /* nog niet op */ } await slaap(250); }

let cookie = '';
async function api(method, path, body, ingest = false) {
  const r = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json', ...(ingest ? { 'x-ingest-token': TOKEN } : { cookie }) }, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
  let json = null; try { json = await r.json(); } catch { /* geen json */ }
  return { status: r.status, json };
}
const login = (email, password) => api('POST', '/api/login', { email, password });
const heleWachtrij = async () => (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || [];
const alles = async () => (await api('GET', '/api/whatsapp/outbox-status')).json || [];
const vind = async (id) => (await alles()).find((o) => o.id === id) || (await heleWachtrij()).find((o) => o.id === id);
const ronde = (extra = {}) => api('POST', '/api/whatsapp/test-ronde', { nu: true, ...extra });

try {
  await login('admin@keyservice.nl', 'admin123');
  const inst = (await api('GET', '/api/settings')).json;
  console.log('\n== Uitgangspunt ==');
  ok('officiële route staat AAN zodra hij is ingesteld (geen losse schakelaar nodig)', inst.whatsappCloudReady === true && inst.whatsappCloudSend === true, JSON.stringify([inst.whatsappCloudReady, inst.whatsappCloudSend]));
  ok('"wegwerpnummer alleen voor groepen" is geen instelling meer maar staat vast', inst.bridgeGroupsOnly === true);
  await api('PATCH', '/api/settings', { bridgeGroupsOnly: false });
  ok('de oude schakelaar uitzetten heeft geen effect', (await api('GET', '/api/settings')).json.bridgeGroupsOnly === true);

  const klant = (await api('POST', '/api/customers', { name: 'Proef Klant', phone: '0612340001' })).json;
  const opdracht = (await api('POST', '/api/orders', { customerId: klant.id, title: 'Testdorp — slot vervangen', status: 'open' })).json;

  console.log('\n== Een klantbericht gaat via Meta ==');
  const a1 = await api('POST', `/api/orders/${opdracht.id}/whatsapp-antwoord`, { text: 'Goedemiddag, wij komen morgen langs.', phone: '0612340001' });
  ok('antwoord klaargezet, zonder waarschuwing', a1.status === 200 && a1.json.ok && !a1.json.nietVerstuurbaar, JSON.stringify(a1.json));
  await ronde();
  const i1 = await vind(a1.json.id);
  ok('verstuurd via het officiële nummer', i1 && i1.status === 'sent' && ontvangen.some((m) => /31612340001|0612340001/.test(String(m.naar))), JSON.stringify([i1 && i1.status, i1 && i1.lastResult, ontvangen]));

  console.log('\n== Storing bij Meta: zelf opnieuw proberen, daarna eerlijk mislukt ==');
  metaStuk = true; const voor = ontvangen.length;
  const a2 = await api('POST', `/api/orders/${opdracht.id}/whatsapp-antwoord`, { text: 'Tweede bericht tijdens een storing.', phone: '0612340001' });
  await ronde();
  const p1 = await vind(a2.json.id);
  ok('na 1 mislukte poging: nog in de wachtrij, met uitleg en een wachttijd', p1 && p1.status === 'queued' && /opnieuw geprobeerd \(1\/3\)/.test(p1.lastResult || ''), JSON.stringify(p1 && [p1.status, p1.lastResult]));
  await ronde(); await ronde();
  const p3 = await vind(a2.json.id);
  ok('na 3 pogingen: MISLUKT met de reden erbij', p3 && p3.status === 'failed' && /3x geprobeerd/.test(p3.lastResult || '') && /storing/.test(p3.lastResult || ''), JSON.stringify(p3 && [p3.status, p3.lastResult]));
  ok('er is tijdens de storing niets afgeleverd', ontvangen.length === voor);
  metaStuk = false;

  console.log('\n== Meta weigert achteraf: definitief, nooit alsnog via de bridge ==');
  const a3 = await api('POST', `/api/orders/${opdracht.id}/whatsapp-antwoord`, { text: 'Derde bericht dat later wordt geweigerd.', phone: '0612340001' });
  await ronde();
  const voorWeigering = await vind(a3.json.id);
  const wamid = ontvangen[ontvangen.length - 1].id;
  const stBody = JSON.stringify({ entry: [{ changes: [{ value: { statuses: [{ id: wamid, status: 'failed', errors: [{ code: 131026, title: 'Message undeliverable' }] }] } }] }] });
  const sig = 'sha256=' + crypto.createHmac('sha256', SECRET).update(stBody).digest('hex');
  const wh = await fetch(`${BASE}/api/ingest/whatsapp/cloud`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hub-signature-256': sig }, body: stBody });
  await slaap(400);
  const naWeigering = await vind(a3.json.id);
  ok('weigering van Meta zet het bericht op MISLUKT (niet terug in de wachtrij)', wh.status === 200 && voorWeigering.status === 'sent' && naWeigering.status === 'failed' && /niet bezorgd/.test(naWeigering.lastResult || ''), JSON.stringify([voorWeigering.status, naWeigering.status, naWeigering.lastResult]));

  console.log('\n== Officieel nummer uit: er gaat niets uit, en dat staat erbij ==');
  await api('PATCH', '/api/settings', { whatsappCloudSend: false });
  const voorUit = ontvangen.length;
  const a4 = await api('POST', `/api/orders/${opdracht.id}/whatsapp-antwoord`, { text: 'Vierde bericht terwijl het officiële nummer uit staat.', phone: '0612340001' });
  ok('het scherm krijgt meteen te horen dat dit appje niet uitgaat', a4.status === 200 && /officiële WhatsApp-nummer staat uit/.test(a4.json.nietVerstuurbaar || ''), JSON.stringify(a4.json));
  // Groepsbericht naast het klantbericht: alleen dat mag naar de bridge.
  const mont = (await api('POST', '/api/monteurs', { name: 'Proef Monteur', waGroup: 'Proefgroep monteur', phone: '0612349999' })).json;
  const naarMonteur = await api('POST', `/api/orders/${opdracht.id}/send-monteur`, { monteurId: mont.id });
  ok('opdracht naar de monteursgroep klaargezet', naarMonteur.status === 200, JSON.stringify(naarMonteur.json).slice(0, 160));
  await slaap(21000); // snelheidsrem van de bridge-wachtrij
  const bridge = (await api('GET', '/api/outbox', null, true)).json || [];
  ok('de bridge krijgt de OPDRACHT voor de monteursgroep', bridge.some((o) => o.group === 'Proefgroep monteur'), JSON.stringify(bridge.map((o) => [o.group, o.by])));
  ok('de bridge krijgt GEEN ENKEL klantbericht (ook nu het officiële nummer uit staat)', !bridge.some((o) => !o.group || o.group === '__klant_dm__'), JSON.stringify(bridge.map((o) => [o.group, o.by])));
  const wachtend = await vind(a4.json.id);
  ok('het klantbericht staat nog klaar (wacht op het officiële nummer)', wachtend && wachtend.status === 'queued');
  await ronde({ oud: [a4.json.id] });
  const na10 = await vind(a4.json.id);
  ok('na 10 minuten: MISLUKT met de reden "officiële nummer staat uit"', na10 && na10.status === 'failed' && /staat uit/.test(na10.lastResult || '') && /nooit via het wegwerpnummer/.test(na10.lastResult || ''), JSON.stringify(na10 && [na10.status, na10.lastResult]));
  ok('en er is niets bij Meta aangekomen', ontvangen.length === voorUit);
  const kop = (await api('GET', '/api/koppelingen/status')).json;
  const regel = (kop.regels || []).find((r) => r.sleutel === 'waOfficieel');
  ok('het koppelingen-overzicht waarschuwt dat klanten geen WhatsApp krijgen', regel && regel.stand === 'let' && /geen WhatsApp/.test(regel.uitleg), JSON.stringify(regel));
  await api('PATCH', '/api/settings', { whatsappCloudSend: true });

  console.log('\n== Een knop per automatisch WhatsApp-bericht ==');
  const k0 = (await api('GET', '/api/whatsapp/automatisch')).json;
  ok('acht berichten, elk met naam en uitleg', (k0.lijst || []).length === 8 && k0.lijst.every((x) => x.key && x.naam && x.uitleg), JSON.stringify((k0.lijst || []).map((x) => x.key)));
  ok('standaard: wat nieuw is staat UIT (ontvangst, betaalherinnering), wat al ging blijft AAN (review, offerte)', k0.stand.ontvangst === false && k0.stand.betaal === false && k0.stand.review === true && k0.stand.offerte === true, JSON.stringify(k0.stand));
  ok('annulering en herinnering volgen standaard de afspraakbevestiging', k0.stand.annulering === k0.stand.afspraak && k0.stand.herinnering === k0.stand.afspraak, JSON.stringify(k0.stand));
  const k1 = await api('POST', '/api/whatsapp/automatisch', { soort: 'afspraak', aan: !k0.stand.afspraak });
  ok('afspraakbevestiging omzetten laat annulering en herinnering staan', k1.status === 200 && k1.json.stand.afspraak === !k0.stand.afspraak && k1.json.stand.annulering === k0.stand.annulering && k1.json.stand.herinnering === k0.stand.herinnering, JSON.stringify(k1.json.stand));
  await api('POST', '/api/whatsapp/automatisch', { soort: 'afspraak', aan: k0.stand.afspraak });
  const kOntv = await api('POST', '/api/whatsapp/automatisch', { soort: 'ontvangst', aan: true });
  ok('de knop "ontvangstbevestiging" is dezelfde instelling als in de kaart eronder', kOntv.json.stand.ontvangst === true && (await api('GET', '/api/settings')).json.autoReply.whatsappEnabled === true);
  await api('POST', '/api/whatsapp/automatisch', { soort: 'ontvangst', aan: false });
  ok('onbekend bericht → 400', (await api('POST', '/api/whatsapp/automatisch', { soort: 'bestaatniet', aan: true })).status === 400);
  ok('zonder aan/uit → 400', (await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal' })).status === 400);
  ok('instellingen geven de knoppen mee', (() => true)() && typeof (await api('GET', '/api/settings')).json.whatsappAuto?.betaal === 'boolean');

  console.log('\n== Betaalherinnering via WhatsApp (klant met alleen een telefoonnummer) ==');
  let f = (await api('POST', '/api/invoices', { customerId: klant.id, type: 'factuur' })).json; f = f.invoice || f;
  await api('PATCH', `/api/invoices/${f.id}`, { lines: [{ description: 'Cilinder', qty: 1, priceExcl: 100 }], btwPct: 21 });
  await api('POST', `/api/invoices/${f.id}/status`, { status: 'verzonden' });
  const h0 = await api('POST', `/api/invoices/${f.id}/remind`, {});
  ok('knop UIT: geen appje, nette melding (geen e-mailadres)', h0.status === 400 && /e-mailadres/.test(h0.json.error || ''), JSON.stringify(h0.json));
  await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal', aan: true });
  const h1 = await api('POST', `/api/invoices/${f.id}/remind`, {});
  ok('knop AAN: herinnering gaat via WhatsApp', h1.status === 200 && (h1.json.via || []).join() === 'WhatsApp', JSON.stringify(h1.json).slice(0, 200));
  const hItem = (await heleWachtrij()).find((o) => o.by === 'betaalherinnering');
  ok('appje staat klaar met het factuurnummer en een link naar de factuur', hItem && hItem.phone === '0612340001' && hItem.text.includes(f.number) && /\/bon\/[^/\s]+\/[0-9a-f]{24}/.test(hItem.text), hItem && hItem.text);
  const link = hItem ? (hItem.text.match(/https?:\/\/\S+\/bon\/\S+/) || [''])[0] : '';
  ok('de link in het appje opent de factuur zonder inlog', !!link && (await fetch(link)).status === 200, link);
  ok('teller van de herinneringen opgehoogd', ((await api('GET', `/api/invoices/${f.id}`)).json.invoice || {}).remindCount === 1);
  await ronde();
  ok('de herinnering is via het officiële nummer verstuurd', ((await vind(hItem.id)) || {}).status === 'sent');
  await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal', aan: false });

  console.log('\n== Offerte-herinnering volgt haar eigen knop ==');
  const klant2 = (await api('POST', '/api/customers', { name: 'Offerte Klant', phone: '0612340002' })).json;
  let off = (await api('POST', '/api/invoices', { customerId: klant2.id, type: 'offerte' })).json; off = off.invoice || off;
  await api('PATCH', `/api/invoices/${off.id}`, { lines: [{ description: 'Reparatie', qty: 1, priceExcl: 300 }], btwPct: 21 });
  await api('POST', `/api/invoices/${off.id}/status`, { status: 'verzonden' });
  await api('POST', '/api/whatsapp/automatisch', { soort: 'offerte', aan: false });
  const o0 = await api('POST', `/api/invoices/${off.id}/quote-followup`, {});
  ok('knop UIT + alleen een telefoonnummer: uitleg waar je het aanzet', o0.status === 400 && /staat uit/.test(o0.json.error || ''), JSON.stringify(o0.json));
  await api('POST', '/api/whatsapp/automatisch', { soort: 'offerte', aan: true });
  const o1 = await api('POST', `/api/invoices/${off.id}/quote-followup`, {});
  ok('knop AAN: herinnering via WhatsApp', o1.status === 200 && o1.json.via === 'whatsapp', JSON.stringify(o1.json).slice(0, 160));

  console.log('\n== Review-verzoek volgt zijn eigen knop ==');
  const rr = (await api('GET', '/api/settings')).json.reviewRequest || {};
  await api('PATCH', '/api/settings', { reviewRequest: { ...rr, link: 'https://voorbeeld.test/review' } });
  await api('POST', '/api/whatsapp/automatisch', { soort: 'review', aan: false });
  const r0 = await api('POST', `/api/invoices/${f.id}/review-request`, {});
  ok('knop UIT + alleen een telefoonnummer: geen appje, uitleg', r0.status === 400 && /WhatsApp staat uit/.test(r0.json.error || ''), JSON.stringify(r0.json));
  ok('er staat geen review-appje klaar', !(await heleWachtrij()).some((o) => /review/i.test(o.by || '')));
  await api('POST', '/api/whatsapp/automatisch', { soort: 'review', aan: true });
  const r1 = await api('POST', `/api/invoices/${f.id}/review-request`, {});
  ok('knop AAN: review-verzoek gaat als appje (ook zonder mailinstelling)', r1.status === 200 && (await heleWachtrij()).some((o) => o.by === 'review-verzoek' && o.phone === '0612340001'), JSON.stringify(r1.json).slice(0, 200));

  console.log('\n== Foto\'s van de klant komen op de opdracht (28 nov 2026) ==');
  const webhook = async (bericht) => {
    const b = JSON.stringify({ object: 'whatsapp_business_account', entry: [{ id: '1', changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', metadata: { phone_number_id: 'PID' }, contacts: [{ profile: { name: bericht.naam || 'Foto Klant' }, wa_id: bericht.from }], messages: [{ from: bericht.from, id: bericht.id, timestamp: String(Math.floor(Date.now() / 1000)), ...(bericht.foto ? { type: 'image', image: { id: bericht.foto, mime_type: 'image/jpeg' } } : { type: 'text', text: { body: bericht.tekst } }) }] } }] }] });
    return fetch(`${BASE}/api/ingest/whatsapp/cloud`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-hub-signature-256': 'sha256=' + crypto.createHmac('sha256', SECRET).update(b).digest('hex') }, body: b });
  };
  const haalOrder = async (oid) => { const j = (await api('GET', `/api/orders/${oid}`)).json; return j.order || j; };
  // Klant stuurt zijn vraag en daarna drie foto's — er bestaat nog GEEN opdracht.
  await webhook({ from: '31612347777', id: 'wamid.F0', tekst: 'Goedemiddag, mijn schuifpui klemt en sluit niet meer. Kunt u langskomen? Kamperlaan 5, 3911 AA Rhenen' });
  await slaap(700);
  for (const n of [1, 2, 3]) { await webhook({ from: '31612347777', id: `wamid.F${n}`, foto: `foto${n}` }); await slaap(500); }
  await slaap(600);
  const revs = ((await api('GET', '/api/reviews?limit=80')).json.items || []);
  const vraag = revs.find((r) => /schuifpui klemt/.test(JSON.stringify(r)));
  ok('de vraag van de klant staat in de inbox', !!vraag, JSON.stringify(revs.map((r) => r.status)).slice(0, 200));
  const goed = await api('POST', `/api/reviews/${vraag.id}/approve`, {});
  const oFoto = await haalOrder(goed.json?.order?.id || goed.json?.orderId || goed.json?.id);
  ok('goedkeuren: de drie foto\'s die de klant al had gestuurd staan op de opdracht (tabblad Foto\'s)', goed.status === 200 && (oFoto.attachments || []).length === 3 && oFoto.attachments.every((a) => /image/.test(a.mime || '')), JSON.stringify({ s: goed.status, n: (oFoto.attachments || []).length }));
  ok('en ze staan in het gesprek van de opdracht, op volgorde', (oFoto.thread || []).filter((t) => (t.attachments || []).length).length === 3 && (oFoto.thread || []).every((t, i, arr) => !i || String(arr[i - 1].at || '') <= String(t.at || '')));
  await webhook({ from: '31612347777', id: 'wamid.F4', foto: 'foto4' }); await slaap(900);
  ok('een foto NA het aanmaken komt er ook bij (bestond al)', ((await haalOrder(oFoto.id)).attachments || []).length === 4);
  // Handmatig aangemaakte opdracht voor een klant die al foto's had geappt.
  for (const n of [5, 6]) { await webhook({ from: '31612348888', id: `wamid.G${n}`, foto: `foto${n}`, naam: 'Hand Klant' }); await slaap(500); }
  const hand = (await api('POST', '/api/orders', { customerName: 'Hand Klant', customerPhone: '0612348888', title: 'Rhenen — met de hand aangemaakt' })).json;
  ok('opdracht met de hand aangemaakt: de eerder geappte foto\'s staan er meteen op', ((await haalOrder(hand.id)).attachments || []).length === 2);
  ok('foto\'s van een ANDER nummer komen er niet bij', !((await haalOrder(hand.id)).attachments || []).some((a) => (oFoto.attachments || []).some((b) => b.file === a.file)));
  // Inhaalslag: opdracht bestond al zonder telefoonnummer; het nummer komt er later bij.
  for (const n of [7, 8]) { await webhook({ from: '31612349999', id: `wamid.H${n}`, foto: `foto${n}`, naam: 'Inhaal Klant' }); await slaap(500); }
  const inh = (await api('POST', '/api/orders', { customerName: 'Inhaal Klant', title: 'Rhenen — inhaalslag' })).json;
  await api('PATCH', `/api/customers/${inh.customerId}`, { phone: '0612349999' });
  ok('uitgangspunt inhaalslag: de opdracht heeft nog geen foto\'s', ((await haalOrder(inh.id)).attachments || []).length === 0);
  const ih = await api('POST', '/api/whatsapp/test-fotos-inhaal', {});
  ok('eenmalige inhaalslag zet de twee foto\'s alsnog op de lopende opdracht', ih.status === 200 && ih.json.fotos === 2 && ((await haalOrder(inh.id)).attachments || []).length === 2, JSON.stringify(ih.json));
  ok('nog een keer draaien voegt niets dubbel toe', (await api('POST', '/api/whatsapp/test-fotos-inhaal', {})).json.fotos === 0 && ((await haalOrder(inh.id)).attachments || []).length === 2 && ((await haalOrder(oFoto.id)).attachments || []).length === 4);

  // ---------- ONTVANGSTBEVESTIGING VOOR IEDEREEN (1 dec 2026, wens eigenaar) ----------
  console.log('\n== Ontvangstbevestiging: ook een e-mail-aanvraag krijgt het appje (via Meta) ==');
  {
    const ar = (await api('GET', '/api/settings')).json.autoReply;
    ok('in de tests (demo-login) blijft de bevestiging standaard uit — alleen de live-site zet hem eenmalig aan', ar.whatsappEnabled === false, JSON.stringify(ar.whatsappEnabled));
    await api('PATCH', '/api/settings', { autoReply: { ...ar, whatsappEnabled: true } });
    await api('POST', '/api/ingest/email', { from: 'Mail Klant <mailklant-e2e@example.nl>', subject: 'Cilinder vervangen', text: 'Goedemiddag, wilt u mijn cilinder vervangen? Mijn nummer is 06 1235 0001. Adres: Dorpsweg 3, 3911 AA Rhenen.', externalId: 'wab-e2e' }, true);
    const bev = async () => (await heleWachtrij()).filter((x) => x.by === 'ontvangstbevestiging' && /612350001/.test(x.phone || ''));
    ok('bij binnenkomst van de e-mail nog geen appje', (await bev()).length === 0);
    const rv = ((await api('GET', '/api/reviews?status=pending&limit=500')).json.items || []).find((r) => /cilinder vervangen/i.test(JSON.stringify(r)));
    const goedE = rv ? await api('POST', `/api/reviews/${rv.id}/approve`, {}) : null;
    const [item] = await bev();
    ok('na goedkeuren staat er precies één bevestiging klaar', !!goedE && goedE.status === 200 && (await bev()).length === 1, JSON.stringify(item || {}).slice(0, 200));
    const voor = ontvangen.length;
    await ronde();
    const naarMeta = ontvangen.slice(voor).filter((m) => /31612350001/.test(m.naar || ''));
    ok('het appje gaat via de OFFICIËLE WhatsApp (Meta) de deur uit', naarMeta.length === 1 && !!item && (await vind(item.id)).status === 'sent', JSON.stringify({ meta: naarMeta, st: item && (await vind(item.id)).status }));
    ok('en nooit via het wegwerpnummer (bridge)', !((await api('GET', '/api/outbox', null, true)).json || []).some((o) => /612350001/.test(o.phone || '')));
    await api('PATCH', '/api/settings', { autoReply: { ...ar, whatsappEnabled: false } });
  }

  // ---------- OPNIEUW PROBEREN (2 dec 2026) ----------
  console.log('\n== Opnieuw proberen: een nieuw bericht via het officiële nummer, precies één keer ==');
  const histVan = async (cid) => ((await api('GET', '/api/customers/' + cid + '/history?limit=2000')).json || {}).items || [];
  const opnieuw = (oid) => api('POST', '/api/chats/outbox/' + oid + '/opnieuw', {});
  const naarMetaSinds = (vanaf, nummer) => ontvangen.slice(vanaf).filter((m) => String(m.naar) === nummer);
  const brugKlant = async () => ((await api('GET', '/api/outbox', null, true)).json || []).filter((o) => !o.group || o.group === '__klant_dm__');
  {
    const kO = (await api('POST', '/api/customers', { name: 'Opnieuw Klant', phone: '0612360001' })).json;
    metaStuk = true;
    const s1 = await api('POST', '/api/chats/' + kO.id + '/send', { text: 'Dit bericht mislukt eerst drie keer.' });
    await ronde(); await ronde(); await ronde();
    const mis = await vind(s1.json.id);
    ok('uitgangspunt: drie keer geprobeerd, bericht staat op MISLUKT', mis && mis.status === 'failed' && /3x geprobeerd/.test(mis.lastResult || ''), JSON.stringify(mis && [mis.status, mis.lastResult]));
    let rij = (await histVan(kO.id)).find((t) => /mislukt eerst drie keer/.test(t.body || ''));
    ok('in het gesprek: mislukt, met het wachtrij-id en "opnieuw kan"', rij && rij.waStatus === 'failed' && rij.outboxId === s1.json.id && rij.opnieuwKan === true, JSON.stringify(rij));
    metaStuk = false;
    const voor = ontvangen.length;
    // Dubbele klik: twee aanvragen tegelijk → precies één nieuw bericht.
    const [k1, k2] = await Promise.all([opnieuw(s1.json.id), opnieuw(s1.json.id)]);
    const gelukt = [k1, k2].filter((r) => r.status === 200); const geweigerd = [k1, k2].filter((r) => r.status === 409);
    ok('dubbele klik: één keer { ok, id } en één keer 409 met uitleg', gelukt.length === 1 && geweigerd.length === 1 && gelukt[0].json.ok === true && /^out_/.test(gelukt[0].json.id || '') && gelukt[0].json.id !== s1.json.id && /al opnieuw verstuurd/.test(geweigerd[0].json.error || ''), JSON.stringify([k1, k2]));
    ok('een derde keer: ook 409', (await opnieuw(s1.json.id)).status === 409);
    const nieuwId = gelukt[0].json.id;
    const wachtend = (await heleWachtrij()).filter((o) => /mislukt eerst drie keer/.test(o.text || ''));
    ok('er staat precies één nieuw bericht klaar (klant-DM, verwijst naar het oude)', wachtend.length === 1 && wachtend[0].id === nieuwId && wachtend[0].group === '__klant_dm__' && wachtend[0].opnieuwVan === s1.json.id && !wachtend[0].cloudPogingen, JSON.stringify(wachtend));
    ok('het komt NIET in de wachtrij van het wegwerpnummer', (await brugKlant()).length === 0);
    await ronde(); await ronde();
    const af = naarMetaSinds(voor, '31612360001').filter((m) => /mislukt eerst drie keer/.test(m.tekst));
    ok('bij Meta afgeleverd: precies één keer', af.length === 1 && ((await vind(nieuwId)) || {}).status === 'sent', JSON.stringify([af.length, (await vind(nieuwId) || {}).status]));
    const rijen = (await histVan(kO.id)).filter((t) => /mislukt eerst drie keer/.test(t.body || ''));
    ok('in het gesprek staat het bericht één keer, nu met de nieuwe status', rijen.length === 1 && rijen[0].outboxId === nieuwId && rijen[0].waStatus === 'sent' && rijen[0].opnieuwKan === undefined, JSON.stringify(rijen));
    ok('een verstuurd bericht is niet opnieuw te versturen', (await opnieuw(nieuwId)).status === 409);

    // Bericht dat ook in het gesprek van een OPDRACHT staat (a2, "snel antwoord", 3x mislukt).
    const voor2 = ontvangen.length;
    const r2 = await opnieuw(a2.json.id);
    let rij2 = (await histVan(klant.id)).filter((t) => /Tweede bericht tijdens een storing/.test(t.body || ''));
    ok('bericht op een opdracht: de regel in het gesprek wijst nu naar het nieuwe bericht', r2.status === 200 && rij2.length === 1 && rij2[0].outboxId === r2.json.id && rij2[0].waStatus === 'queued' && rij2[0].standalone === false, JSON.stringify([r2.json, rij2]));
    await ronde(); await ronde();
    rij2 = (await histVan(klant.id)).filter((t) => /Tweede bericht tijdens een storing/.test(t.body || ''));
    ok('en gaat precies één keer de deur uit', naarMetaSinds(voor2, '31612340001').filter((m) => /Tweede bericht tijdens een storing/.test(m.tekst)).length === 1 && rij2.length === 1 && rij2[0].waStatus === 'sent', JSON.stringify(rij2));

    // Wat NIET opnieuw mag.
    const geweigerdMeta = await opnieuw(a3.json.id);
    const rij3 = (await histVan(klant.id)).find((t) => /Derde bericht dat later wordt geweigerd/.test(t.body || ''));
    ok('definitieve weigering van WhatsApp: niet opnieuw (409 met uitleg), "opnieuw kan" = nee', geweigerdMeta.status === 409 && /definitief geweigerd/.test(geweigerdMeta.json.error || '') && rij3 && rij3.waStatus === 'failed' && rij3.opnieuwKan === false, JSON.stringify([geweigerdMeta.json, rij3 && [rij3.waStatus, rij3.opnieuwKan]]));
    const d1 = await api('POST', '/api/chats/' + kO.id + '/send', { text: 'Twee keer precies hetzelfde.' });
    const d2 = await api('POST', '/api/chats/' + kO.id + '/send', { text: 'Twee keer precies hetzelfde.' });
    await ronde();
    const dub = [await vind(d1.json.id), await vind(d2.json.id)].find((o) => o && o.status === 'failed');
    const dubUit = dub ? await opnieuw(dub.id) : null;
    ok('dubbel bericht: blijft dubbel, niet opnieuw (409)', !!dub && /^dubbel/.test(dub.lastResult || '') && dubUit.status === 409 && /dubbel/.test(dubUit.json.error || ''), JSON.stringify([dub && dub.lastResult, dubUit && dubUit.json]));
    ok('onbekend bericht → 404', (await opnieuw('out_bestaatniet')).status === 404);
    // Factuur via WhatsApp die mislukt: opnieuw versturen hoort vanuit de factuur.
    let f2 = (await api('POST', '/api/invoices', { customerId: kO.id, type: 'factuur' })).json; f2 = f2.invoice || f2;
    await api('PATCH', '/api/invoices/' + f2.id, { lines: [{ description: 'Slot', qty: 1, priceExcl: 80 }], btwPct: 21 });
    metaStuk = true;
    const fw = await api('POST', '/api/invoices/' + f2.id + '/send-whatsapp', {});
    await ronde(); await ronde(); await ronde();
    metaStuk = false;
    const fItem = (await alles()).find((o) => o.by === 'factuur-whatsapp' && o.status === 'failed');
    const fUit = fItem ? await opnieuw(fItem.id) : null;
    ok('mislukte factuur via WhatsApp: niet hier opnieuw, wél uitleg "vanuit de factuur"', fw.status === 200 && !!fItem && fUit.status === 409 && /vanuit de factuur/.test(fUit.json.error || ''), JSON.stringify([fw.json, fItem && fItem.lastResult, fUit && fUit.json]));
    // Officiële nummer uit: opnieuw proberen heeft geen zin, en dat staat erbij.
    metaStuk = true;
    const s4 = await api('POST', '/api/chats/' + kO.id + '/send', { text: 'Mislukt, daarna staat het nummer uit.' });
    await ronde(); await ronde(); await ronde();
    metaStuk = false;
    await api('PATCH', '/api/settings', { whatsappCloudSend: false });
    const uitRij = (await histVan(kO.id)).find((t) => /daarna staat het nummer uit/.test(t.body || ''));
    const uitPoging = await opnieuw(s4.json.id);
    ok('officiële nummer uit: 409 met de reden, en "opnieuw kan" = nee', uitPoging.status === 409 && /officiële WhatsApp-nummer staat uit/.test(uitPoging.json.error || '') && uitRij && uitRij.opnieuwKan === false, JSON.stringify([uitPoging.json, uitRij && uitRij.opnieuwKan]));
    await api('PATCH', '/api/settings', { whatsappCloudSend: true });
    ok('nummer weer aan: nu kan het wél', (await opnieuw(s4.json.id)).status === 200);
    await ronde(); await ronde();
  }

  // ---------- OPNIEUW PROBEREN: EEN AUTOMATISCH BERICHT ALLEEN ZOLANG HET NOG KLOPT ----------
  // Review 2 dec 2026: een offerte-herinnering die tijdens een storing mislukte bleef
  // "opnieuw te proberen" nadat de klant akkoord was gegaan — de gewone knop weigert dan (400),
  // maar deze route stuurde de oude tekst alsnog. Zelfde gat bij een betaalde factuur, een
  // gesloten opdracht en een verzette afspraak.
  console.log('\n== Opnieuw proberen: een automatisch bericht alleen zolang de aanleiding nog klopt ==');
  {
    // De volledige wachtrij toont alleen wat nog KLAARSTAAT: het bericht vastpakken vóór de
    // mislukte rondes; de uitkomst daarna per id ophalen.
    const klaar = async (test) => (await heleWachtrij()).find(test);
    const drieKeerMis = async () => { metaStuk = true; await ronde(); await ronde(); await ronde(); metaStuk = false; };
    const regel = async (cid, oid) => (await histVan(cid)).find((t) => t.outboxId === oid);
    const maakOfferte = async (cid) => {
      let o = (await api('POST', '/api/invoices', { customerId: cid, type: 'offerte' })).json; o = o.invoice || o;
      await api('PATCH', '/api/invoices/' + o.id, { lines: [{ description: 'Schuifpui herstellen', qty: 1, priceExcl: 250 }], btwPct: 21 });
      await api('POST', '/api/invoices/' + o.id + '/status', { status: 'verzonden' });
      return o;
    };
    await api('POST', '/api/whatsapp/automatisch', { soort: 'offerte', aan: true });

    // 1. Offerte-herinnering mislukt, daarna keurt de klant de offerte goed.
    const kA = (await api('POST', '/api/customers', { name: 'Akkoord Klant', phone: '0612370001' })).json;
    const offA = await maakOfferte(kA.id);
    metaStuk = true;
    const fuA = await api('POST', '/api/invoices/' + offA.id + '/quote-followup', {});
    const itA = await klaar((o) => o.by === 'offerte-opvolging' && o.invoiceRef === offA.id);
    await drieKeerMis();
    const misA = await vind(itA.id);
    ok('uitgangspunt: de offerte-herinnering is 3x mislukt', fuA.status === 200 && misA && misA.status === 'failed' && /3x geprobeerd/.test(misA.lastResult || ''), JSON.stringify([fuA.status, misA && [misA.status, misA.lastResult]]));
    ok('zolang de offerte open staat mag hij opnieuw ("opnieuw kan" = ja)', ((await regel(kA.id, itA.id)) || {}).opnieuwKan === true, JSON.stringify(await regel(kA.id, itA.id)));
    const goed = await api('POST', '/api/invoices/' + offA.id + '/status', { status: 'goedgekeurd' });
    ok('offerte goedgekeurd; de gewone knop "Herinnering" weigert nu (400)', goed.status === 200 && (await api('POST', '/api/invoices/' + offA.id + '/quote-followup', {})).status === 400, JSON.stringify(goed.json).slice(0, 120));
    const voorA = ontvangen.length;
    const uitA = await opnieuw(itA.id);
    ok('GEEN herinnering na akkoord: "Opnieuw proberen" weigert ook (409, uitleg in gewone taal)', uitA.status === 409 && /niet meer van toepassing/.test(uitA.json.error || '') && /akkoord/.test(uitA.json.error || ''), JSON.stringify(uitA.json));
    ok('en in het gesprek staat "opnieuw kan" = nee', ((await regel(kA.id, itA.id)) || {}).opnieuwKan === false, JSON.stringify(await regel(kA.id, itA.id)));
    await ronde(); await ronde();
    ok('er is niets naar de klant gegaan en er staat niets klaar', naarMetaSinds(voorA, '31612370001').length === 0 && !(await heleWachtrij()).some((o) => o.opnieuwVan === itA.id), JSON.stringify(naarMetaSinds(voorA, '31612370001')));

    // 2. Niet te streng: een herinnering voor een offerte die nog open staat gaat wél opnieuw.
    const kB = (await api('POST', '/api/customers', { name: 'Open Offerte Klant', phone: '0612370002' })).json;
    const offB = await maakOfferte(kB.id);
    metaStuk = true;
    await api('POST', '/api/invoices/' + offB.id + '/quote-followup', {});
    const itB = await klaar((o) => o.by === 'offerte-opvolging' && o.invoiceRef === offB.id);
    await drieKeerMis();
    const voorB = ontvangen.length;
    const uitB = await opnieuw(itB.id);
    await ronde(); await ronde();
    ok('offerte staat nog open: de mislukte herinnering gaat wél opnieuw, precies één keer', uitB.status === 200 && naarMetaSinds(voorB, '31612370002').length === 1 && ((await vind(uitB.json.id)) || {}).status === 'sent', JSON.stringify([uitB.json, naarMetaSinds(voorB, '31612370002').length]));

    // 3. Betaalherinnering mislukt, daarna is de factuur betaald.
    let fC = (await api('POST', '/api/invoices', { customerId: kA.id, type: 'factuur' })).json; fC = fC.invoice || fC;
    await api('PATCH', '/api/invoices/' + fC.id, { lines: [{ description: 'Cilinder', qty: 1, priceExcl: 90 }], btwPct: 21 });
    await api('POST', '/api/invoices/' + fC.id + '/status', { status: 'verzonden' });
    await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal', aan: true });
    metaStuk = true;
    const hC = await api('POST', '/api/invoices/' + fC.id + '/remind', {});
    const itC = await klaar((o) => o.by === 'betaalherinnering' && o.invoiceRef === fC.id);
    await drieKeerMis();
    await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal', aan: false });
    const kanVoor = ((await regel(kA.id, itC && itC.id)) || {}).opnieuwKan;
    await api('POST', '/api/invoices/' + fC.id + '/status', { status: 'betaald' });
    const voorC = ontvangen.length;
    const uitC = await opnieuw(itC.id);
    await ronde();
    ok('betaalherinnering: opnieuw kan zolang de factuur open staat, niet meer na betaling (409 "al betaald")', hC.status === 200 && ((await vind(itC.id)) || {}).status === 'failed' && kanVoor === true && uitC.status === 409 && /al betaald/.test(uitC.json.error || '') && ((await regel(kA.id, itC.id)) || {}).opnieuwKan === false && naarMetaSinds(voorC, '31612370001').length === 0, JSON.stringify([hC.status, kanVoor, uitC.json]));

    // 4. Opdracht gesloten: de mislukte herinnering is vanaf dat moment ingetrokken, ook al
    //    staat de offerte zelf nog open.
    const kD = (await api('POST', '/api/customers', { name: 'Gesloten Klant', phone: '0612370004' })).json;
    const oD = (await api('POST', '/api/orders', { customerId: kD.id, title: 'Testdorp — offerte op een opdracht', status: 'open' })).json;
    const offD = (await api('POST', '/api/orders/' + oD.id + '/invoice', { type: 'offerte', lines: [{ description: 'Hefschuifpui', qty: 1, priceExcl: 400 }], btwPct: 21 })).json || {};
    await api('POST', '/api/invoices/' + offD.id + '/status', { status: 'verzonden' });
    metaStuk = true;
    const fuD = await api('POST', '/api/invoices/' + offD.id + '/quote-followup', {});
    const itD = await klaar((o) => o.by === 'offerte-opvolging' && o.invoiceRef === offD.id);
    await drieKeerMis();
    const kanD = ((await histVan(kD.id)).find((t) => t.outboxId === (itD && itD.id)) || {}).opnieuwKan;
    const dichtD = await api('PATCH', '/api/orders/' + oD.id, { status: 'geannuleerd' });
    const itD2 = await vind(itD.id);
    const offDna = ((await api('GET', '/api/invoices/' + offD.id)).json || {}).invoice || {};
    const voorD = ontvangen.length;
    const uitD = await opnieuw(itD.id);
    await ronde();
    ok('opdracht geannuleerd: de al mislukte herinnering is ingetrokken en gaat niet alsnog (409)', offD && offD.type === 'offerte' && fuD.status === 200 && kanD === true && dichtD.status === 200 && offDna.status === 'verzonden' && itD2.status === 'failed' && /3x geprobeerd/.test(itD2.lastResult || '') && uitD.status === 409 && /ingetrokken/.test(uitD.json.error || '') && naarMetaSinds(voorD, '31612370004').length === 0, JSON.stringify([fuD.status, kanD, dichtD.status, offDna.status, itD2 && [itD2.status, itD2.lastResult], uitD.json]));

    // 5. Afspraakbevestiging mislukt, daarna wordt de afspraak verzet.
    const am0 = (await api('GET', '/api/settings')).json.appointmentMsg || {};
    await api('PATCH', '/api/settings', { appointmentMsg: { ...am0, emailEnabled: false, whatsappEnabled: true, whatsappBody: 'Uw afspraak staat op {datum}.', reminderEnabled: false } });
    const kE = (await api('POST', '/api/customers', { name: 'Afspraak Klant', phone: '0612370005' })).json;
    const oE = (await api('POST', '/api/orders', { customerId: kE.id, title: 'Testdorp — afspraak verzetten', status: 'open' })).json;
    const over = (dagen) => new Date(Date.now() + dagen * 86400000).toISOString().slice(0, 11) + '10:00';
    const bevestigingen = async () => (await heleWachtrij()).filter((o) => o.by === 'afspraakbevestiging' && o.orderId === oE.id);
    metaStuk = true;
    await api('PATCH', '/api/orders/' + oE.id, { appointmentAt: over(2) });
    await slaap(400);
    const [bev1] = await bevestigingen();
    await drieKeerMis();
    ok('uitgangspunt: de afspraakbevestiging is mislukt en mag opnieuw zolang de afspraak zo staat', bev1 && ((await vind(bev1.id)) || {}).status === 'failed' && !!bev1.afspraakAt && ((await regel(kE.id, bev1.id)) || {}).opnieuwKan === true, JSON.stringify([bev1 && [bev1.status, bev1.afspraakAt], await regel(kE.id, bev1 && bev1.id)]));
    // Verzet terwijl de bevestiging via WhatsApp UIT staat: er komt geen nieuw bericht, maar het
    // oude noemt nu een tijd die niet meer klopt.
    await api('PATCH', '/api/settings', { appointmentMsg: { ...am0, emailEnabled: false, whatsappEnabled: false, reminderEnabled: false } });
    await api('PATCH', '/api/orders/' + oE.id, { appointmentAt: over(3) });
    await slaap(300);
    const voorE = ontvangen.length;
    const uitE1 = await opnieuw(bev1.id);
    ok('afspraak verzet: de oude bevestiging gaat niet alsnog (409 "verzet"), "opnieuw kan" = nee', (await bevestigingen()).length === 0 && uitE1.status === 409 && /verzet/.test(uitE1.json.error || '') && ((await regel(kE.id, bev1.id)) || {}).opnieuwKan === false, JSON.stringify([uitE1.json, (await bevestigingen()).length]));
    // Terug naar de oorspronkelijke tijd: dan klopt het bericht weer.
    await api('PATCH', '/api/orders/' + oE.id, { appointmentAt: over(2) });
    await slaap(300);
    ok('afspraak terug op de oude tijd: het bericht klopt weer en mag opnieuw', ((await regel(kE.id, bev1.id)) || {}).opnieuwKan === true);
    // Verzet met de bevestiging AAN: er komt een nieuwe bevestiging; de oude mislukte is achterhaald.
    await api('PATCH', '/api/settings', { appointmentMsg: { ...am0, emailEnabled: false, whatsappEnabled: true, whatsappBody: 'Uw afspraak staat op {datum}.', reminderEnabled: false } });
    await api('PATCH', '/api/orders/' + oE.id, { appointmentAt: over(4) });
    await slaap(400);
    const bevs = await bevestigingen();
    const uitE2 = await opnieuw(bev1.id);
    await ronde(); await ronde();
    const naE = naarMetaSinds(voorE, '31612370005');
    ok('nieuwe bevestiging voor de nieuwe tijd: de oude is ingetrokken (409) en de klant krijgt precies één bericht', bevs.length === 1 && bevs[0].id !== bev1.id && uitE2.status === 409 && /ingetrokken/.test(uitE2.json.error || '') && naE.length === 1 && ((await vind(bevs[0].id)) || {}).status === 'sent', JSON.stringify([bevs.map((b) => [b.status, b.afspraakAt]), uitE2.json, naE.length]));
    // Opdracht afgerond: een bevestiging van die afspraak heeft geen zin meer.
    metaStuk = true;
    await api('PATCH', '/api/orders/' + oE.id, { appointmentAt: over(5) });
    await slaap(400);
    const [bev3] = await bevestigingen();
    await drieKeerMis();
    const kan3 = ((await regel(kE.id, bev3 && bev3.id)) || {}).opnieuwKan;
    await api('PATCH', '/api/orders/' + oE.id, { status: 'afgerond', notes: 'Klaar.' });
    const uitE3 = await opnieuw(bev3.id);
    ok('opdracht afgerond: de mislukte afspraakbevestiging gaat niet alsnog (409)', bev3 && ((await vind(bev3.id)) || {}).status === 'failed' && kan3 === true && uitE3.status === 409 && /afgerond/.test(uitE3.json.error || ''), JSON.stringify([kan3, uitE3.json]));
    await api('PATCH', '/api/settings', { appointmentMsg: am0 });
    ok('geen van deze berichten kwam in de wachtrij van het wegwerpnummer', (await brugKlant()).length === 0);
    await ronde(); await ronde();
  }

  // ---------- FOTO OF PDF MEESTUREN VANUIT BERICHTEN (2 dec 2026) ----------
  console.log('\n== Bijlage vanuit Berichten: uploaden ==');
  const upload = async (buf, mime, naam, metCookie = true) => {
    const r = await fetch(BASE + '/api/chats/bijlage?filename=' + encodeURIComponent(naam), { method: 'POST', headers: { 'content-type': mime, ...(metCookie ? { cookie } : {}) }, body: buf });
    let j = null; try { j = await r.json(); } catch { /* geen json */ }
    return { status: r.status, json: j };
  };
  const jpg = (n) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('nep-jpeg-' + n + '-' + 'x'.repeat(300))]);
  const pdf = (n) => Buffer.from('%PDF-1.4\n% nep-pdf ' + n + '\n' + 'y'.repeat(300));
  const png = (n) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from('nep-png-' + n + '-' + 'z'.repeat(300))]);
  {
    const u1 = await upload(jpg(1), 'image/jpeg', 'schuifpui voor.jpg');
    const b1 = u1.json && u1.json.bijlage;
    ok('JPG uploaden: { bijlage: { file, filename, mime, size, url, kind } }', u1.status === 200 && b1 && /^att_[\w.]+\.jpg$/.test(b1.file) && b1.filename === 'schuifpui voor.jpg' && b1.mime === 'image/jpeg' && b1.size === jpg(1).length && b1.url === '/uploads/' + b1.file && b1.kind === 'image', JSON.stringify(u1.json));
    ok('uploaden verstuurt nog niets', !(await heleWachtrij()).some((o) => (o.media || []).some((m) => m.file === b1.file)));
    const uw = await upload(Buffer.from('RIFFxxxxWEBP' + 'w'.repeat(100)), 'image/webp', 'plaatje.webp');
    ok('webp wordt geweigerd met de afgesproken tekst', uw.status === 400 && uw.json.error === 'Alleen een foto (JPG of PNG) of een PDF kan worden meegestuurd.', JSON.stringify(uw.json));
    ok('video en JSON ook', (await upload(Buffer.from('video'), 'video/mp4', 'film.mp4')).status === 400 && (await upload(Buffer.from('{}'), 'application/json', 'x.json')).status === 400);
    const groot = await upload(Buffer.alloc(5 * 1024 * 1024 + 10, 1), 'image/jpeg', 'groot.jpg');
    ok('foto groter dan 5 MB → 413 met uitleg', groot.status === 413 && /5 MB/.test(groot.json.error || ''), JSON.stringify(groot.json));
    const grootPdf = await upload(Buffer.alloc(25 * 1024 * 1024 + 10, 1), 'application/pdf', 'groot.pdf');
    ok('PDF groter dan 25 MB → 413 met uitleg', grootPdf.status === 413 && /25 MB/.test(grootPdf.json.error || ''), JSON.stringify(grootPdf.json));
    ok('PDF van 6 MB mag wel', (await upload(Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(6 * 1024 * 1024, 2)]), 'application/pdf', 'tekening.pdf')).status === 200);
    // Eindcontrole 2 dec: de INHOUD moet kloppen met het soort bestand (een PDF met de naam .jpg
    // kwam anders als kapotte "foto" bij de klant aan).
    const nep = await upload(pdf('vermomd'), 'image/jpeg', 'document.jpg');
    ok('een PDF die zich als JPG voordoet → 400 met uitleg', nep.status === 400 && /geen echte JPG, PNG of PDF/.test(nep.json?.error || ''), JSON.stringify(nep.json));
    ok('platte tekst als PNG en als PDF → 400', (await upload(Buffer.from('gewoon tekst '.repeat(30)), 'image/png', 'x.png')).status === 400 && (await upload(Buffer.from('gewoon tekst '.repeat(30)), 'application/pdf', 'x.pdf')).status === 400);
    ok('leeg bestand → 400', (await upload(Buffer.alloc(0), 'image/png', 'leeg.png')).status === 400);
    ok('zonder inlog → 401', (await upload(jpg(99), 'image/jpeg', 'x.jpg', false)).status === 401);

    console.log('\n== Bijlage BINNEN 24 uur: als foto/document, met een link die werkt ==');
    // "Foto Klant" (31612347777) appte zojuist zelf: het venster staat open. Hij heeft een lopende opdracht.
    const fotoKlantId = oFoto.customerId;
    let voor = ontvangen.length;
    const st1 = await api('POST', '/api/chats/' + fotoKlantId + '/send', { text: 'Dit is het nieuwe slot.', bijlagen: [{ file: b1.file, filename: b1.filename, mime: b1.mime }] });
    ok('versturen met tekst + foto: klaargezet', st1.status === 200 && st1.json.ok && !st1.json.nietVerstuurbaar, JSON.stringify(st1.json));
    const q1 = (await heleWachtrij()).find((o) => o.id === st1.json.id);
    ok('wachtrij-item: klant-DM met media en de vlag chatBijlage; het adres is door de server opgebouwd', q1 && q1.group === '__klant_dm__' && q1.chatBijlage === true && q1.media.length === 1 && q1.media[0].file === b1.file && q1.media[0].url === '/uploads/' + b1.file && q1.media[0].mime === 'image/jpeg', JSON.stringify(q1));
    await ronde();
    let uit = naarMetaSinds(voor, '31612347777');
    const foto = uit.find((m) => m.soort === 'image');
    ok('Meta krijgt eerst de tekst en dan de foto als type "image"', uit.length === 2 && uit[0].soort === 'text' && uit[0].tekst === 'Dit is het nieuwe slot.' && !!foto, JSON.stringify(uit));
    ok('de link is ondertekend en wijst naar het bestand', !!foto && foto.link.startsWith(BASE + '/uploads/' + b1.file + '?sig=') && /sig=[0-9a-f]{32}$/.test(foto.link), foto && foto.link);
    const opgehaald = foto ? await fetch(foto.link) : null;
    ok('de link geeft het bestand zonder inlog (200, zelfde inhoud)', !!opgehaald && opgehaald.status === 200 && Buffer.from(await opgehaald.arrayBuffer()).equals(jpg(1)));
    ok('zonder handtekening blijft het bestand dicht', (await fetch(BASE + '/uploads/' + b1.file, { redirect: 'manual' })).status !== 200);
    const oNa = await haalOrder(oFoto.id);
    const notitie = (oNa.thread || []).find((t) => t.outboxId === st1.json.id);
    ok('in het gesprek van de opdracht staat de foto bij het bericht', notitie && notitie.outgoing && (notitie.attachments || []).length === 1 && notitie.attachments[0].file === b1.file && notitie.attachments[0].kind === 'image' && notitie.attachments[0].filename === 'schuifpui voor.jpg', JSON.stringify(notitie));
    const hRij = (await histVan(fotoKlantId)).find((t) => t.outboxId === st1.json.id);
    ok('en in Berichten: één regel, met bijlage, status en afzender', hRij && hRij.waStatus === 'sent' && (hRij.attachments || []).length === 1 && hRij.attachments[0].url === '/uploads/' + b1.file && hRij.door && hRij.door.automatisch === false && !!hRij.door.naam, JSON.stringify(hRij));

    // Alleen een bestand, geen tekst: er wordt geen tekst bij verzonnen.
    const uPdf = (await upload(pdf(1), 'application/pdf', 'Offerte tekening.pdf')).json.bijlage;
    voor = ontvangen.length;
    const st2 = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [{ file: uPdf.file, filename: uPdf.filename, mime: uPdf.mime }] });
    await ronde();
    uit = naarMetaSinds(voor, '31612347777');
    ok('alleen een PDF, zonder tekst: precies één bericht, type "document", met bestandsnaam', st2.status === 200 && uit.length === 1 && uit[0].soort === 'document' && uit[0].bestand === 'Offerte tekening.pdf' && uit[0].link.includes('/uploads/' + uPdf.file + '?sig='), JSON.stringify([st2.json, uit]));
    ok('status van een bericht zonder tekst: verstuurd', ((await vind(st2.json.id)) || {}).status === 'sent');
    ok('zonder tekst en zonder bijlage blijft geweigerd', (await api('POST', '/api/chats/' + fotoKlantId + '/send', { text: '  ', bijlagen: [] })).status === 400);

    // Twee VERSCHILLENDE foto's zonder tekst naar hetzelfde nummer: allebei, niet "dubbel".
    const uA = (await upload(jpg('a'), 'image/jpeg', 'a.jpg')).json.bijlage;
    const uB = (await upload(png('b'), 'image/png', 'b.png')).json.bijlage;
    voor = ontvangen.length;
    const sA = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [uA] });
    const sB = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [uB] });
    await ronde();
    uit = naarMetaSinds(voor, '31612347777');
    ok('twee verschillende foto\'s: allebei afgeleverd als "image" (JPG én PNG)', uit.length === 2 && uit.every((m) => m.soort === 'image') && uit.some((m) => m.link.includes(uA.file)) && uit.some((m) => m.link.includes(uB.file)) && ((await vind(sA.json.id)) || {}).status === 'sent' && ((await vind(sB.json.id)) || {}).status === 'sent', JSON.stringify(uit));
    // Twee keer DEZELFDE foto tegelijk in de wachtrij: dat blijft dubbel.
    voor = ontvangen.length;
    const sC = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [uA] });
    const sD = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [uA] });
    await ronde();
    const cd = [await vind(sC.json.id), await vind(sD.json.id)];
    ok('twee keer dezelfde foto tegelijk: één keer afgeleverd, de andere is "dubbel"', naarMetaSinds(voor, '31612347777').length === 1 && cd.filter((o) => o && o.status === 'sent').length === 1 && cd.filter((o) => o && o.status === 'failed' && /^dubbel/.test(o.lastResult || '')).length === 1, JSON.stringify(cd.map((o) => o && [o.status, o.lastResult])));

    console.log('\n== Bijlage BUITEN 24 uur: sjabloon met een ondertekende link ==');
    const kB = (await api('POST', '/api/customers', { name: 'Buiten Venster', phone: '0612360002' })).json; // appte nooit zelf
    voor = ontvangen.length;
    const st3 = await api('POST', '/api/chats/' + kB.id + '/send', { text: 'Hierbij de foto van het slot.', bijlagen: [uA] });
    await ronde();
    uit = naarMetaSinds(voor, '31612360002');
    ok('tekst + foto buiten het venster: één sjabloon met de tekst én de link', st3.status === 200 && uit.length === 1 && uit[0].soort === 'template' && uit[0].tekst.includes('Hierbij de foto van het slot.') && uit[0].tekst.includes('/uploads/' + uA.file) && uit[0].tekst.includes('?sig='), JSON.stringify(uit));
    const linkInSjabloon = (uit[0] ? uit[0].tekst.match(/https?:\/\/[^\s"\\]+\/uploads\/[^\s"\\]+/) : null) || [''];
    ok('de link uit het sjabloon opent het bestand zonder inlog', !!linkInSjabloon[0] && (await fetch(linkInSjabloon[0])).status === 200, linkInSjabloon[0]);
    voor = ontvangen.length;
    const st4 = await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [uB] });
    await ronde();
    uit = naarMetaSinds(voor, '31612360002');
    ok('alleen een foto buiten het venster: sjabloon met een neutrale zin + link (niet stil mislukt)', st4.status === 200 && uit.length === 1 && uit[0].soort === 'template' && uit[0].tekst.includes('Wij sturen u een foto.') && uit[0].tekst.includes('/uploads/' + uB.file + '?sig=') && ((await vind(st4.json.id)) || {}).status === 'sent', JSON.stringify(uit));
    voor = ontvangen.length;
    await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [uPdf] });
    await ronde();
    uit = naarMetaSinds(voor, '31612360002');
    ok('alleen een PDF buiten het venster: "Wij sturen u een bestand." + link', uit.length === 1 && uit[0].soort === 'template' && uit[0].tekst.includes('Wij sturen u een bestand.') && uit[0].tekst.includes('/uploads/' + uPdf.file + '?sig='), JSON.stringify(uit));
    const hB = (await histVan(kB.id)).filter((t) => t.outgoing);
    const lijstB = ((await api('GET', '/api/chats')).json || []).find((c) => c.id === kB.id);
    ok('in de gesprekkenlijst staat bij een bericht zonder tekst wat er is gestuurd', lijstB && lijstB.lastOut === true && lijstB.lastBody === 'Bestand' && lijstB.lastTick === 'verstuurd', JSON.stringify(lijstB));
    ok('klant zonder opdracht: drie losse regels in Berichten, elk met zijn bijlage', hB.length === 3 && hB.every((t) => t.standalone && (t.attachments || []).length === 1 && t.outboxId === t.id) && hB[1].body === '' && hB[1].attachments[0].kind === 'image' && hB[2].attachments[0].kind === 'file', JSON.stringify(hB.map((t) => [t.body, t.attachments])));

    // Naloop 2 dec: een GETYPT bericht dat niet in het sjabloon past wordt geweigerd met uitleg
    // (voorheen: stil afgekapt op ~900 tekens terwijl het CRM de hele tekst als verstuurd toonde).
    voor = ontvangen.length;
    const wachtrijVoor = (await heleWachtrij()).length;
    const langB = await api('POST', '/api/chats/' + kB.id + '/send', { text: 'W'.repeat(1200) + ' EINDE' });
    ok('buiten het venster: een bericht dat niet in het sjabloon past → 400 met uitleg, niets in de wachtrij', langB.status === 400 && /afgelopen 24 uur niet geappt/.test(langB.json?.error || '') && /hooguit 900 tekens/.test(langB.json?.error || '') && (await heleWachtrij()).length === wachtrijVoor, JSON.stringify(langB.json));
    const pastB = await api('POST', '/api/chats/' + kB.id + '/send', { text: 'K'.repeat(880) + ' EINDE' });
    await ronde();
    uit = naarMetaSinds(voor, '31612360002');
    ok('buiten het venster: een bericht dat wél past gaat compleet mee in het sjabloon', pastB.status === 200 && uit.length === 1 && uit[0].soort === 'template' && uit[0].tekst.includes('K'.repeat(880) + ' EINDE'), JSON.stringify([pastB.status, uit.map((m) => [m.soort, (m.tekst || '').length])]));
    // Een echte PDF met een paar tekens vóór de kop (sommige scanners doen dat) is gewoon een PDF.
    const bomPdf = await upload(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('\r\n'), pdf('bom')]), 'application/pdf', 'scan.pdf');
    ok('PDF met een BOM/regeleinde vóór "%PDF" wordt aangenomen', bomPdf.status === 200 && bomPdf.json?.bijlage?.mime === 'application/pdf', JSON.stringify(bomPdf.json));

    // Meta neemt de foto aan en weigert hem LATER wegens het 24-uursvenster: alsnog een sjabloon,
    // mét de link (voorheen: bericht zonder tekst = mislukt; met tekst = zonder de link).
    voor = ontvangen.length;
    const uC = (await upload(jpg('c'), 'image/jpeg', 'c.jpg')).json.bijlage;
    const st5 = await api('POST', '/api/chats/' + fotoKlantId + '/send', { bijlagen: [uC] });
    await ronde();
    const wamidFoto = (naarMetaSinds(voor, '31612347777').find((m) => m.soort === 'image') || {}).id;
    const stB = JSON.stringify({ entry: [{ changes: [{ value: { statuses: [{ id: wamidFoto, status: 'failed', errors: [{ code: 131047, title: 'Re-engagement message' }] }] } }] }] });
    await fetch(BASE + '/api/ingest/whatsapp/cloud', { method: 'POST', headers: { 'content-type': 'application/json', 'x-hub-signature-256': 'sha256=' + crypto.createHmac('sha256', SECRET).update(stB).digest('hex') }, body: stB });
    await slaap(600);
    const naSjabloon = naarMetaSinds(voor, '31612347777').filter((m) => m.soort === 'template');
    ok('latere weigering wegens het venster: sjabloon met neutrale zin EN de link naar de foto', !!wamidFoto && naSjabloon.length === 1 && naSjabloon[0].tekst.includes('Wij sturen u een foto.') && naSjabloon[0].tekst.includes('/uploads/' + uC.file + '?sig='), JSON.stringify(naSjabloon));
    ok('en het bericht staat weer op verstuurd', ((await vind(st5.json.id)) || {}).status === 'sent', JSON.stringify(await vind(st5.json.id)));

    console.log('\n== Bijlage: controles op de server, onbekend nummer, bewaren ==');
    const vier = await api('POST', '/api/chats/' + kB.id + '/send', { text: 'x', bijlagen: [uA, uB, uPdf, uC] });
    ok('meer dan drie bestanden → 400 met uitleg', vier.status === 400 && /hooguit 3/.test(vier.json.error || ''), JSON.stringify(vier.json));
    ok('bestand dat niet bestaat → 400', (await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [{ file: 'att_1_bestaatniet.jpg', filename: 'x.jpg', mime: 'image/jpeg' }] })).status === 400);
    ok('gekke bestandsnaam (pad naar buiten) → 400', (await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [{ file: '../db.sqlite', filename: 'x.jpg', mime: 'image/jpeg' }] })).status === 400);
    const liegt = await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [{ file: uPdf.file, filename: 'x.webp', mime: 'image/webp' }] });
    ok('niet-toegestaan soort → 400 met de afgesproken tekst', liegt.status === 400 && liegt.json.error === 'Alleen een foto (JPG of PNG) of een PDF kan worden meegestuurd.');
    ok('een PDF die zich als foto voordoet → 400', (await api('POST', '/api/chats/' + kB.id + '/send', { bijlagen: [{ file: uPdf.file, filename: 'x.jpg', mime: 'image/jpeg' }] })).status === 400);
    // Onbekend nummer (geen klantrecord): zelfde route, zelfde wachtrij.
    voor = ontvangen.length;
    const uD = (await upload(jpg('d'), 'image/jpeg', 'd.jpg')).json.bijlage;
    const stT = await api('POST', '/api/chats/nummer/0612360003/send', { bijlagen: [uD] });
    await ronde();
    uit = naarMetaSinds(voor, '31612360003');
    ok('onbekend nummer: foto zonder tekst gaat als sjabloon met link', stT.status === 200 && uit.length === 1 && uit[0].soort === 'template' && uit[0].tekst.includes('/uploads/' + uD.file + '?sig='), JSON.stringify([stT.json, uit]));
    const hT = ((await api('GET', '/api/chats/nummer/0612360003')).json.items || []).filter((t) => t.outgoing);
    ok('en staat in dat gesprek met de bijlage erbij', hT.length === 1 && (hT[0].attachments || []).length === 1 && hT[0].attachments[0].url === '/uploads/' + uD.file && hT[0].waStatus === 'sent', JSON.stringify(hT));
    ok('er is geen klantrecord ontstaan voor dat nummer', !((await api('GET', '/api/customers')).json || []).some((c) => /612360003/.test(c.phone || '')));
    // BEWAREN: na het versturen wijst alleen het wachtrij-item nog naar dit bestand. Komt dezelfde
    // foto ook op een opdracht en wordt hij daar weggehaald, dan moet de link van de klant blijven werken.
    const linkD = (uit[0].tekst.match(/https?:\/\/[^\s"\\]+\/uploads\/[^\s"\\]+/) || [''])[0];
    const opOrder = await api('POST', '/api/orders/' + opdracht.id + '/attachments', { filename: 'd.jpg', mime: 'image/jpeg', dataBase64: jpg('d').toString('base64') });
    const att = ((opOrder.json && opOrder.json.attachments) || []).find((a) => a.file === uD.file);
    ok('zelfde foto op een opdracht gebruikt hetzelfde bestand', opOrder.status === 200 && !!att, JSON.stringify((opOrder.json.attachments || []).map((a) => a.file)));
    await api('DELETE', '/api/orders/' + opdracht.id + '/attachments/' + (att && att.id));
    ok('daar weghalen laat het bestand staan: de link van de klant werkt nog (30 dagen bewaard)', !!linkD && (await fetch(linkD)).status === 200, linkD);
    ok('geen enkel bericht met een bijlage kwam in de wachtrij van het wegwerpnummer', (await brugKlant()).length === 0);
  }

  console.log('\n== Rechten ==');
  const lm = await login('ahmed@keyservice.nl', 'ahmed123');
  ok('monteur mag de knoppen niet omzetten', lm.status === 200 && [401, 403].includes((await api('POST', '/api/whatsapp/automatisch', { soort: 'betaal', aan: true })).status));
  ok('en ook niet lezen', [401, 403].includes((await api('GET', '/api/whatsapp/automatisch')).status));
  ok('monteur mag geen bijlage uploaden voor een klantbericht (403)', (await upload(jpg('m'), 'image/jpeg', 'm.jpg')).status === 403);
  ok('monteur mag een mislukt bericht niet opnieuw versturen (403)', (await opnieuw('out_maaktnietuit')).status === 403);
} catch (e) {
  failed++; bad.push(`test brak af: ${e.message}`); console.log(e.stack); console.log(log.slice(-1500));
}
stop();

// ---------- Live-site: de bevestiging via WhatsApp gaat EENMALIG aan (1 dec 2026) ----------
// Een server zoals de live-site: officiële koppeling ingesteld, géén demo-login, eigen beheerder.
console.log('\n== Live-site: ontvangstbevestiging via WhatsApp eenmalig aan, daarna blijft de keuze staan ==');
{
  const P2 = 3160; const B2 = `http://127.0.0.1:${P2}`; const D2 = mkdtempSync(join(tmpdir(), 'crm-wabev-'));
  const WW = 'Proef-Wachtwoord-2026!';
  const start2 = () => spawn('node', ['server/index.js'], {
    env: { ...process.env, PORT: String(P2), DATA_DIR: D2, INGEST_TOKEN: 'y'.repeat(30), SESSION_SECRET: 'een-echt-geheim-van-de-proefserver', DEMO_LOGIN: '',
      ADMIN_EMAIL: 'baas@voorbeeld.test', ADMIN_PASSWORD: WW,
      WHATSAPP_CLOUD_TOKEN: 'nep-token', WHATSAPP_PHONE_ID: 'PID', WHATSAPP_APP_SECRET: SECRET, WHATSAPP_CLOUD_API_TEST: 'http://127.0.0.1:9',
      OMGEVING: '', SMTP_HOST: '', IMAP_HOST: '', ANTHROPIC_API_KEY: '', APP_URL: B2 },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const wacht = async () => { for (let i = 0; i < 80; i++) { try { if ((await fetch(`${B2}/api/pulse`)).status) return; } catch { /* nog niet op */ } await slaap(250); } };
  let ck = '';
  const a2 = async (method, path, body) => { const r = await fetch(B2 + path, { method, headers: { 'content-type': 'application/json', cookie: ck }, body: body ? JSON.stringify(body) : undefined }); const sc = r.headers.get('set-cookie'); if (sc) ck = sc.split(';')[0]; let j = null; try { j = await r.json(); } catch { /* geen json */ } return { status: r.status, json: j }; };
  try {
    let s2 = start2(); await wacht();
    await a2('POST', '/api/login', { email: 'baas@voorbeeld.test', password: WW });
    const aan = (await a2('GET', '/api/settings')).json?.autoReply || {};
    ok('live-site met de officiële koppeling: de bevestiging via WhatsApp staat na de update AAN', aan.whatsappEnabled === true, JSON.stringify(aan.whatsappEnabled));
    const logb = (await a2('GET', '/api/activity')).json;
    ok('en dat staat in het logboek', JSON.stringify(logb || '').includes('ontvangstbevestiging via WhatsApp aangezet'));
    await a2('PATCH', '/api/settings', { autoReply: { ...aan, whatsappEnabled: false } });
    s2.kill(); await slaap(1500);
    s2 = start2(); await wacht(); ck = '';
    await a2('POST', '/api/login', { email: 'baas@voorbeeld.test', password: WW });
    ok('zet de beheerder hem daarna uit, dan blijft hij uit (ook na een herstart)', (await a2('GET', '/api/settings')).json?.autoReply?.whatsappEnabled === false);
    s2.kill();
  } catch (e) { failed++; bad.push(`live-proef brak af: ${e.message}`); }
}
console.log(`\n${failed === 0 ? '✅' : '❌'} ${passed} geslaagd, ${failed} gefaald${bad.length ? ':\n  - ' + bad.join('\n  - ') : ''}`);
process.exit(failed === 0 ? 0 : 1);
