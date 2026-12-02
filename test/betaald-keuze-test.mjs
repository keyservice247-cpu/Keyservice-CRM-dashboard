// Test: BETAALD-KEUZE BIJ VERSTUREN (3 okt 2026, wens eigenaar: "facturen staan standaard
// op betaald, maar dat is niet altijd zo"). Het verstuur-venster vraagt bij elke factuur
// "Kan deze factuur als betaald worden verstuurd?" en stuurt betaald: true|false mee.
// Deze test start ZELF een nep-mailserver (SMTP) + de CRM-server (poort 3143), zodat
// ook de e-mailroute echt doorlopen wordt: mailtekst, status, paidAt, de automatische
// omzet-boeking in Cijfers en het terugzetten als versturen mislukt.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// De testserver krijgt NOOIT sleutels van echte koppelingen mee (audit H8, 23 nov 2026).
const schoneOmgeving = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(SMTP_|IMAP_|SENT_IMAP_|WHATSAPP_|GOOGLE_|ANTHROPIC_|DATA_DIR$|OMGEVING$)/.test(k)));

const PORT = 3143;
const SMTP_PORT = 2643;
const BASE = `http://localhost:${PORT}`;
const TOKEN = 'test123';
const DIR = mkdtempSync(join(tmpdir(), 'crm-betaald-'));

let passed = 0, failed = 0; const bad = [];
function ok(name, cond, extra = '') { if (cond) { passed++; console.log(`  ✓ ${name}`); } else { failed++; bad.push(name); console.log(`  ✗ FAIL: ${name}${extra ? ' — ' + extra : ''}`); } }
const slaap = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Nep-SMTP: accepteert alles, bewaart de berichten; kan ook weigeren ----------
const mails = []; const enveloppen = [];
let weigerOntvanger = false;
const smtp = createServer((sock) => {
  let data = false; let buf = ''; let huidig = ''; let rcpt = [];
  sock.write('220 nep-smtp klaar\r\n');
  sock.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let i;
    while ((i = buf.indexOf('\r\n')) >= 0) {
      const regel = buf.slice(0, i); buf = buf.slice(i + 2);
      if (data) {
        if (regel === '.') { data = false; mails.push(huidig); enveloppen.push(rcpt); rcpt = []; huidig = ''; sock.write('250 OK opgeslagen\r\n'); }
        else huidig += regel.replace(/^\.\./, '.') + '\n';
        continue;
      }
      const cmd = regel.slice(0, 4).toUpperCase();
      if (cmd === 'EHLO') sock.write('250-nep-smtp\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME\r\n');
      else if (cmd === 'HELO') sock.write('250 nep-smtp\r\n');
      else if (cmd === 'AUTH') {
        if (/PLAIN\s+\S+/i.test(regel)) sock.write('235 OK\r\n');
        else if (/PLAIN/i.test(regel)) sock.write('334 \r\n');
        else if (/LOGIN/i.test(regel)) { sock.write('334 VXNlcm5hbWU6\r\n'); sock._login = 1; }
      } else if (sock._login === 1) { sock._login = 2; sock.write('334 UGFzc3dvcmQ6\r\n'); }
      else if (sock._login === 2) { sock._login = 0; sock.write('235 OK\r\n'); }
      else if (cmd === 'MAIL') sock.write('250 OK\r\n');
      else if (cmd === 'RCPT') { rcpt.push(regel.replace(/^RCPT TO:\s*<?([^>]*)>?.*$/i, '$1').toLowerCase()); sock.write(weigerOntvanger ? '550 5.1.1 recipient rejected\r\n' : '250 OK\r\n'); }
      else if (cmd === 'DATA') { data = true; sock.write('354 ga je gang\r\n'); }
      else if (cmd === 'QUIT') { sock.write('221 doei\r\n'); sock.end(); }
      else if (cmd === 'RSET' || cmd === 'NOOP') sock.write('250 OK\r\n');
      else if (regel.length && !sock._login) sock.write('235 OK\r\n'); // base64-antwoord na "334 " (AUTH PLAIN)
    }
  });
  sock.on('error', () => {});
});
await new Promise((r) => smtp.listen(SMTP_PORT, r));

let cookie = '';
async function api(method, path, body) {
  const headers = { 'content-type': 'application/json' };
  if (cookie) headers.cookie = cookie;
  const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const setC = r.headers.get('set-cookie'); if (setC) cookie = setC.split(';')[0];
  let json = null; try { json = await r.json(); } catch { /* leeg */ }
  return { status: r.status, json };
}

const proc = spawn(process.execPath, ['server/index.js'], {
  env: { ...schoneOmgeving(), DATA_DIR: DIR, INGEST_TOKEN: TOKEN, SESSION_SECRET: 'test', PORT: String(PORT), SMTP_HOST: '127.0.0.1', SMTP_PORT: String(SMTP_PORT), SMTP_USER: 'test@keyservice247.nl', SMTP_PASSWORD: 'x', SMTP_FROM: 'test@keyservice247.nl' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = ''; proc.stdout.on('data', (d) => { log += d; }); proc.stderr.on('data', (d) => { log += d; });
let gestart = false;
for (let i = 0; i < 60 && !gestart; i++) { try { await fetch(BASE + '/login.html'); gestart = true; } catch { await slaap(500); } }
if (!gestart) { console.log('server start mislukt:\n' + log); process.exit(1); }

const decodeer = (raw) => {
  // quoted-printable grof terugzetten zodat we op tekst kunnen zoeken
  return raw.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
};

try {
  ok('inloggen', (await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' })).status === 200);
  const klant = (await api('POST', '/api/customers', { name: 'Betaal Klant', email: 'betaal@example.nl', phone: '0612340000', address: 'Laan 1, Rhenen' })).json;
  const order = (await api('POST', '/api/orders', { customerId: klant.id, title: 'Rhenen — slot vervangen', status: 'afgerond' })).json;
  const maakFactuur = async (prijs) => {
    const r = (await api('POST', '/api/invoices', { customerId: klant.id, orderId: order.id, type: 'factuur' })).json;
    const inv = r.invoice || r;
    await api('PATCH', `/api/invoices/${inv.id}`, { lines: [{ description: 'Cilinder vervangen', qty: 1, priceExcl: prijs }], btwPct: 21, note: '' });
    return (await api('GET', `/api/invoices/${inv.id}`)).json.invoice || (await api('GET', `/api/invoices/${inv.id}`)).json;
  };
  const haal = async (id) => { const j = (await api('GET', `/api/invoices/${id}`)).json; return j.invoice || j; };
  const maand = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }).slice(0, 7);
  const omzetVoor = async (id) => ((await api('GET', `/api/finance?month=${maand}`)).json.report.entries || []).filter((e) => e.sourceRef === `inv:${id}`);

  console.log('\n== 1. Standaard betaald, verstuurd als NOG NIET BETAALD (e-mail) ==');
  const f1 = await maakFactuur(100);
  ok('nieuwe factuur staat standaard op betaald', f1.status === 'betaald' && !!f1.paidAt, JSON.stringify({ s: f1.status }));
  await api('POST', '/api/finance/autosync', {});
  ok('omzet automatisch geboekt (standaard betaald)', (await omzetVoor(f1.id)).length === 1);
  const s1 = await api('POST', `/api/invoices/${f1.id}/send`, { betaald: false });
  ok('versturen lukt', s1.status === 200, JSON.stringify(s1.json).slice(0, 200));
  const f1na = await haal(f1.id);
  ok('status nu Verzonden (open), betaaldatum weg', f1na.status === 'verzonden' && !f1na.paidAt && !!f1na.sentAt, JSON.stringify({ s: f1na.status, p: f1na.paidAt }));
  ok('keuze vastgelegd op de factuur', f1na.betaaldKeuze && f1na.betaaldKeuze.betaald === false);
  ok('automatische omzet-boeking teruggedraaid', (await omzetVoor(f1.id)).length === 0);
  const m1 = decodeer(mails[mails.length - 1] || '');
  ok('mail vraagt om betaling (geen "voldaan")', /graag betalen binnen/i.test(m1) && !/al voldaan/i.test(m1), m1.slice(0, 300));
  ok('mail noemt de interne opdrachttitel niet (12 okt 2026)', /uitgevoerde werkzaamheden/i.test(m1) && !/slot vervangen/i.test(m1), m1.slice(0, 300));
  await api('POST', '/api/finance/autosync', {});
  ok('volgende autosync boekt hem NIET opnieuw (niet betaald)', (await omzetVoor(f1.id)).length === 0);
  // Later toch betaald → knop ✓ Betaald → telt weer mee.
  await api('POST', `/api/invoices/${f1.id}/status`, { status: 'betaald' });
  await api('POST', '/api/finance/autosync', {});
  ok('na ✓ Betaald telt de omzet weer mee', (await omzetVoor(f1.id)).length === 1);

  console.log('\n== 2. Verstuurd als BETAALD (e-mail) ==');
  const f2 = await maakFactuur(200);
  const s2 = await api('POST', `/api/invoices/${f2.id}/send`, { betaald: true });
  const f2na = await haal(f2.id);
  ok('blijft betaald + verstuurd (vergrendeld)', s2.status === 200 && f2na.status === 'betaald' && !!f2na.paidAt && !!f2na.sentAt);
  const m2 = decodeer(mails[mails.length - 1] || '');
  ok('mail zegt "al voldaan"', /al voldaan/i.test(m2) && !/graag betalen binnen/i.test(m2), m2.slice(0, 300));

  console.log('\n== 3. Concept (niet standaard betaald) verstuurd als BETAALD ==');
  await api('PATCH', '/api/settings', { invoiceSettings: { standaardBetaald: false } });
  const f3 = await maakFactuur(50);
  ok('met de instelling uit: nieuwe factuur = concept', f3.status === 'concept', f3.status);
  await api('POST', `/api/invoices/${f3.id}/send`, { betaald: true });
  const f3na = await haal(f3.id);
  ok('concept → betaald + betaaldatum bij versturen als betaald', f3na.status === 'betaald' && !!f3na.paidAt && !!f3na.sentAt, JSON.stringify({ s: f3na.status }));
  await api('POST', '/api/finance/autosync', {});
  ok('en telt dan mee als omzet', (await omzetVoor(f3.id)).length === 1);
  const f3b = await maakFactuur(60);
  await api('POST', `/api/invoices/${f3b.id}/send`, { betaald: false });
  ok('concept verstuurd als nog niet betaald → Verzonden', (await haal(f3b.id)).status === 'verzonden');
  await api('PATCH', '/api/settings', { invoiceSettings: { standaardBetaald: true } });

  console.log('\n== 4. Versturen MISLUKT → keuze teruggezet ==');
  const f4 = await maakFactuur(80);
  weigerOntvanger = true;
  const s4 = await api('POST', `/api/invoices/${f4.id}/send`, { betaald: false });
  weigerOntvanger = false;
  const f4na = await haal(f4.id);
  ok('mislukte verzending geeft een fout', s4.status >= 400, JSON.stringify(s4));
  ok('status + betaaldatum onveranderd (nog steeds betaald, niet verstuurd)', f4na.status === 'betaald' && !!f4na.paidAt && !f4na.sentAt, JSON.stringify({ s: f4na.status, p: f4na.paidAt, sent: f4na.sentAt }));

  console.log('\n== 5. WhatsApp: keuze gaat mee in tekst en status ==');
  const f5 = await maakFactuur(120);
  const w5 = await api('POST', `/api/invoices/${f5.id}/send-whatsapp`, { betaald: false });
  const f5na = await haal(f5.id);
  ok('WhatsApp als nog niet betaald → Verzonden, geen betaaldatum', w5.status === 200 && w5.json.status === 'verzonden' && f5na.status === 'verzonden' && !f5na.paidAt, JSON.stringify(w5.json));
  const ob = (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || [];
  const item5 = (Array.isArray(ob) ? ob : ob.items || []).find((x) => x.invoiceId === f5.id);
  ok('WhatsApp-tekst zegt NIET dat hij voldaan is', item5 && !/voldaan/i.test(item5.text || ''), item5 && item5.text);
  const f6 = await maakFactuur(130);
  await api('POST', `/api/invoices/${f6.id}/send-whatsapp`, { betaald: true });
  const ob2 = (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || [];
  const item6 = (Array.isArray(ob2) ? ob2 : ob2.items || []).find((x) => x.invoiceId === f6.id);
  ok('WhatsApp als betaald → tekst "al voldaan", status betaald', item6 && /voldaan/i.test(item6.text || '') && (await haal(f6.id)).status === 'betaald', item6 && item6.text);

  console.log('\n== 6. Zonder keuze (oud scherm) en offerte: gedrag ongewijzigd ==');
  const f7 = await maakFactuur(70);
  await api('POST', `/api/invoices/${f7.id}/send`, {});
  ok('zonder betaald-veld blijft een betaalde factuur betaald', (await haal(f7.id)).status === 'betaald');
  const off = ((await api('POST', '/api/invoices', { customerId: klant.id, orderId: order.id, type: 'offerte' })).json);
  const offId = (off.invoice || off).id;
  await api('PATCH', `/api/invoices/${offId}`, { lines: [{ description: 'Offerte slot', qty: 1, priceExcl: 99 }], btwPct: 21, note: '' });
  await api('POST', `/api/invoices/${offId}/send`, { betaald: true });
  ok('offerte negeert het betaald-veld (wordt gewoon Verzonden)', (await haal(offId)).status === 'verzonden');

  console.log('\n== 7. Verstuurde betaalde factuur opnieuw sturen als nog niet betaald (assistente) ==');
  await api('POST', '/api/users', { name: 'Assistente Betaal', email: 'assist-betaal@keyservice.nl', password: 'assist123', role: 'assistent' });
  const adminCookie = cookie; cookie = '';
  await api('POST', '/api/login', { email: 'assist-betaal@keyservice.nl', password: 'assist123' });
  const s8 = await api('POST', `/api/invoices/${f2.id}/send`, { to: 'betaal@example.nl', betaald: false });
  const f2b = await haal(f2.id);
  ok('assistente mag het (zelfde recht als "Nog niet betaald")', s8.status === 200 && f2b.status === 'verzonden' && !f2b.paidAt, JSON.stringify({ st: s8.status, s: f2b.status }));
  cookie = adminCookie;

  console.log('\n== 8. Opnieuw versturen als nog niet betaald: termijn begint NU (audit 3 okt) ==');
  const lijst8 = (await api('GET', '/api/invoices')).json;
  const f2lijst = lijst8.find((i) => i.id === f2.id);
  const f2c = await haal(f2.id);
  ok('betaalStart gezet bij betaald → open van een al verstuurde factuur', !!f2c.betaalStart && f2c.remindCount === 0, JSON.stringify({ bs: f2c.betaalStart, rc: f2c.remindCount }));
  ok('vervaldatum in het overzicht ligt in de toekomst (niet VERLOPEN)', f2lijst && f2lijst.dueAt && new Date(f2lijst.dueAt).getTime() > Date.now(), f2lijst && f2lijst.dueAt);
  // Zelfde via de knop "Nog niet betaald" op een als betaald verstuurde factuur.
  const f9 = await maakFactuur(90);
  await api('POST', `/api/invoices/${f9.id}/send`, { betaald: true });
  await api('POST', `/api/invoices/${f9.id}/status`, { status: 'verzonden' });
  ok('knop "Nog niet betaald" op een verstuurde factuur zet ook betaalStart', !!(await haal(f9.id)).betaalStart);

  console.log('\n== 9. WhatsApp-terugmelding van de bridge (audit 3 okt) ==');
  const TOK = { 'content-type': 'application/json', 'x-ingest-token': TOKEN };
  const done = (id, body) => fetch(`${BASE}/api/outbox/${id}/done`, { method: 'POST', headers: TOK, body: JSON.stringify(body) });
  const itemVoor = async (invId) => { const ob = (await api('GET', '/api/whatsapp/outbox-status?full=1')).json || []; return (Array.isArray(ob) ? ob : ob.items || []).filter((x) => x.invoiceId === invId).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]; };
  // a) eerste verzending mislukt bij de bridge → terug naar concept
  const fa = await maakFactuur(55);
  await api('POST', `/api/invoices/${fa.id}/send-whatsapp`, { betaald: false });
  await done((await itemVoor(fa.id)).id, { ok: false, detail: 'nummer bestaat niet op WhatsApp' });
  const faNa = await haal(fa.id);
  ok('bridge meldt mislukt → factuur terug naar concept, niet meer "verzonden"', faNa.status === 'concept' && !faNa.sentAt, JSON.stringify({ s: faNa.status, sent: faNa.sentAt }));
  // b) eerst gelukt, daarna een herverzending die mislukt → niets terugdraaien
  const fb = await maakFactuur(66);
  await api('POST', `/api/invoices/${fb.id}/send-whatsapp`, { betaald: false });
  await done((await itemVoor(fb.id)).id, { ok: true });
  const fbVoor = await haal(fb.id);
  await api('POST', `/api/invoices/${fb.id}/send-whatsapp`, { betaald: false });
  await done((await itemVoor(fb.id)).id, { ok: false, detail: 'bridge-fout' });
  const fbNa = await haal(fb.id);
  ok('mislukte HERverzending laat de eerder bezorgde factuur staan (status + datum)', fbNa.status === 'verzonden' && fbNa.sentAt === fbVoor.sentAt, JSON.stringify({ s: fbNa.status, voor: fbVoor.sentAt, na: fbNa.sentAt }));

  console.log('\n== 10. Automatisch goedgekeurde website-lead krijgt de ontvangstbevestiging ==');
  await api('PATCH', '/api/settings', { aiAutoApproveThreshold: 0.5, autoReply: { enabled: true } });
  const voorMails = mails.length;
  const lead = await fetch(`${BASE}/api/ingest/form?token=${TOKEN}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Lisa Lead', phone: '0677788899', email: 'lisa.lead@example.nl', message: 'Mijn schuifpui loopt heel zwaar, kunnen jullie langskomen?', formType: 'offerte', site: 'schuifpuiservice.com' }) }).then((r) => r.json());
  await slaap(1500);
  const bevestiging = mails.slice(voorMails).map(decodeer).find((m) => /lisa\.lead@example\.nl/i.test(m));
  ok('lead automatisch goedgekeurd', lead.status === 'auto_approved', JSON.stringify(lead));
  ok('en de klant krijgt de ontvangstbevestiging (niet onterecht "al in behandeling")', !!bevestiging, `mails erbij: ${mails.length - voorMails}`);

  console.log('\n== 11. Trustpilot-uitnodiging: alleen als jij het kiest (5 okt 2026) ==');
  const TP = 'schuifpuiservice.com+test123@invite.trustpilot.com';
  const fout = await api('PATCH', '/api/settings', { trustpilot: { bcc: 'iemand@gmail.com' } });
  ok('geen Trustpilot-adres → geweigerd met uitleg', fout.status === 400 && /invite\.trustpilot\.com/.test(fout.json?.error || ''), JSON.stringify(fout.json));
  await api('PATCH', '/api/settings', { trustpilot: { bcc: TP, standaardAan: false } });
  const meTp = (await api('GET', '/api/me')).json.meta.trustpilot;
  ok('scherm weet dat Trustpilot aan staat (zonder het adres te tonen)', meTp && meTp.aan === true && !JSON.stringify(meTp).includes('invite'), JSON.stringify(meTp));
  const fT1 = await maakFactuur(150);
  let n = enveloppen.length;
  await api('POST', `/api/invoices/${fT1.id}/send`, { betaald: true });
  ok('factuurmail ZONDER vinkje → geen Trustpilot in BCC', enveloppen.length === n + 1 && !enveloppen[n].includes(TP.toLowerCase()), JSON.stringify(enveloppen[n]));
  const fT2 = await maakFactuur(160);
  n = enveloppen.length;
  const sT2 = await api('POST', `/api/invoices/${fT2.id}/send`, { betaald: true, trustpilot: true });
  ok('factuurmail MET vinkje → Trustpilot in BCC (en klant als ontvanger)', sT2.json?.trustpilot === true && enveloppen[n].includes(TP.toLowerCase()) && enveloppen[n].includes('betaal@example.nl'), JSON.stringify(enveloppen[n]));
  ok('BCC staat niet zichtbaar in de mail zelf', !/invite\.trustpilot/i.test(mails[mails.length - 1] || ''));
  ok('uitnodiging vastgelegd op klant en opdracht', !!(await haal(fT2.id)).trustpilotAt);
  const offTp = ((await api('POST', '/api/invoices', { customerId: klant.id, orderId: order.id, type: 'offerte' })).json);
  const offTpId = (offTp.invoice || offTp).id;
  await api('PATCH', `/api/invoices/${offTpId}`, { lines: [{ description: 'Offerte', qty: 1, priceExcl: 99 }], btwPct: 21, note: '' });
  n = enveloppen.length;
  await api('POST', `/api/invoices/${offTpId}/send`, { trustpilot: true });
  ok('offerte nooit met Trustpilot', !enveloppen[n].includes(TP.toLowerCase()));
  // Knop op de opdracht: bedankmailtje + BCC; tweede keer → 409 tenzij force.
  const o2 = (await api('POST', '/api/orders', { customerId: klant.id, title: 'Rhenen — trustpilot test', status: 'afgerond' })).json;
  const kl2 = (await api('POST', '/api/customers', { name: 'Tina Trust', email: 'tina@example.nl' })).json;
  const o3 = (await api('POST', '/api/orders', { customerId: kl2.id, title: 'Ede — trustpilot knop', status: 'afgerond' })).json;
  n = enveloppen.length;
  const k1 = await api('POST', `/api/orders/${o3.id}/trustpilot`, {});
  ok('knop Trustpilot op afgeronde opdracht: bedankmail aan de klant met Trustpilot in BCC', k1.status === 200 && enveloppen[n] && enveloppen[n].includes('tina@example.nl') && enveloppen[n].includes(TP.toLowerCase()) && /Trustpilot/.test(decodeer(mails[mails.length - 1])) && /Tina Trust/.test(decodeer(mails[mails.length - 1])), JSON.stringify({ st: k1.status, env: enveloppen[n] }));
  const k2 = await api('POST', `/api/orders/${o3.id}/trustpilot`, {});
  ok('tweede keer: eerst waarschuwen (409 "al uitgenodigd")', k2.status === 409 && /al uitgenodigd/.test(k2.json?.error || ''), JSON.stringify(k2.json));
  const kl3 = (await api('POST', '/api/customers', { name: 'Zonder Mail', phone: '0611112222' })).json;
  const o4 = (await api('POST', '/api/orders', { customerId: kl3.id, title: 'Tiel — geen mail', status: 'afgerond' })).json;
  const k3 = await api('POST', `/api/orders/${o4.id}/trustpilot`, {});
  ok('klant zonder e-mail: nette uitleg', k3.status === 400 && /e-mailadres/.test(k3.json?.error || ''), JSON.stringify(k3.json));
  const oThread = ((await api('GET', `/api/orders/${o3.id}`)).json.thread || []);
  ok('kaart-historie toont dat de uitnodiging is meegestuurd', oThread.some((t) => /Trustpilot-uitnodiging meegestuurd/.test(t.body || '')));
  // Knop Trustpilot vanaf een FACTUUR (6 okt 2026): ook bij een losse factuur, BCC in de envelop.
  const kl5 = (await api('POST', '/api/customers', { name: 'Frida Factuur', email: 'frida@example.nl' })).json;
  const fF = (await api('POST', '/api/invoices', { customerId: kl5.id, type: 'factuur' })).json;
  const fFid = (fF.invoice || fF).id;
  await api('PATCH', `/api/invoices/${fFid}`, { lines: [{ description: 'Cilinder', qty: 1, priceExcl: 80 }], btwPct: 21, note: '' });
  n = enveloppen.length;
  const kf1 = await api('POST', `/api/invoices/${fFid}/trustpilot`, {});
  ok('knop Trustpilot op een (losse) factuur: bedankmail aan de klant met Trustpilot in BCC', kf1.status === 200 && kf1.json?.to === 'frida@example.nl' && enveloppen[n] && enveloppen[n].includes('frida@example.nl') && enveloppen[n].includes(TP.toLowerCase()) && /Frida Factuur/.test(decodeer(mails[mails.length - 1])), JSON.stringify({ st: kf1.status, j: kf1.json, env: enveloppen[n] }));
  ok('… vastgelegd op de factuur (✓ op de knop)', !!(await haal(fFid)).trustpilotAt && !!kf1.json?.trustpilotAt);
  const kf2 = await api('POST', `/api/invoices/${fFid}/trustpilot`, {});
  ok('factuur: tweede keer eerst waarschuwen (409)', kf2.status === 409 && /al uitgenodigd/.test(kf2.json?.error || ''), JSON.stringify(kf2.json));
  n = enveloppen.length;
  const kf3 = await api('POST', `/api/invoices/${fFid}/trustpilot`, { force: true });
  ok('factuur: bewust nog een keer (force) → verstuurd', kf3.status === 200 && enveloppen.length === n + 1);
  const kf4 = await api('POST', `/api/invoices/${offTpId}/trustpilot`, {});
  ok('offerte: geen Trustpilot-knop (400)', kf4.status === 400, JSON.stringify(kf4.json));

  // ONDERWEG-MAIL VAN DE MONTEUR (12 nov 2026, klacht "2× namen, 2× groeten"): onder
  // Youssefs eigen groet kwam ook nog de handtekening van de eigenaar.
  console.log('\n== Onderweg-mail van de monteur: één groet, één handtekening ==');
  {
    const mont = (await api('POST', '/api/monteurs', { name: 'Youssef', phone: '0612000077' })).json;
    await api('POST', '/api/users', { name: 'Youssef', email: 'youssef.onderweg@keyservice.nl', password: 'monteur123', role: 'monteur', monteurId: mont.id });
    const kl = (await api('POST', '/api/customers', { name: 'Nicolet Klant', email: 'nicolet@example.nl' })).json;
    const ow = (await api('POST', '/api/orders', { customerId: kl.id, title: 'Ede — slot vervangen', monteurId: mont.id })).json;
    const adminC = cookie; cookie = '';
    ok('monteur inloggen', (await api('POST', '/api/login', { email: 'youssef.onderweg@keyservice.nl', password: 'monteur123' })).status === 200);
    const voorOw = mails.length;
    const r = await api('POST', `/api/orders/${ow.id}/onderweg`, {});
    const m = decodeer(mails.slice(voorOw).find((x) => /nicolet@example\.nl/i.test(x)) || '');
    const htmlStart = m.search(/Content-Type: text\/html/i);
    const tekstDeel = htmlStart > 0 ? m.slice(0, htmlStart) : m;
    const htmlDeel = htmlStart > 0 ? m.slice(htmlStart) : '';
    ok('onderweg-mail verstuurd door de monteur', r.status === 200 && !!m && htmlDeel.length > 50, JSON.stringify(r.json));
    ok('HTML: geen tweede groet en geen handtekening van de eigenaar, wél die van Youssef', !/Met vriendelijke groet/.test(htmlDeel) && !/Abdel Rafour/.test(htmlDeel) && /#1d4ed8">Youssef</.test(htmlDeel), htmlDeel.slice(0, 300));
    ok('tekst: precies één groet, ondertekend door Youssef (Monteur)', (tekstDeel.match(/Met vriendelijke groet/g) || []).length === 1 && /Youssef\s*\r?\nMonteur \|/.test(tekstDeel));
    cookie = adminC;
  }
  console.log('\n== 13. Merk per opdracht: eigen reviewpagina en eigen Trustpilot-adres (24 nov 2026) ==');
  {
    const LINK_KEY = 'https://voorbeeld.test/review-keyservice'; const LINK_SCHUIF = 'https://voorbeeld.test/review-schuifpui';
    const TP1 = 'schuifpuiservice.com+test123@invite.trustpilot.com'; const TP2 = 'schuif+proef456@invite.trustpilot.com';
    const rr = (extra = {}) => ({ reviewRequest: { enabled: false, link: LINK_KEY, delayHours: 24, subject: 'Uw mening', body: 'Beste {naam}, laat een review achter voor {bedrijf}: {link}', ...extra } });
    const regels = [{ description: 'Arbeid', qty: 1, priceExcl: 100 }];
    const maak = async (naam, mail, titel) => {
      const k = (await api('POST', '/api/customers', { name: naam, email: mail })).json;
      const o = (await api('POST', '/api/orders', { customerId: k.id, title: titel, status: 'afgerond' })).json;
      const f = (await api('POST', `/api/orders/${o.id}/invoice`, { lines: regels, btwPct: 21, type: 'factuur' })).json;
      return { o, f };
    };
    const schuif = await maak('Sanne Schuif', 'sanne.schuif@example.nl', 'Ede — schuifpui loopt zwaar');
    const slot = await maak('Karel Key', 'karel.key@example.nl', 'Ede — cilinder vervangen');
    const vraag = async (f, force = false) => { const n0 = mails.length; const r = await api('POST', `/api/invoices/${f.id}/review-request`, force ? { force: true } : {}); return { r, mail: decodeer(mails[n0] || '') }; };
    // Alleen de algemene link ingevuld: er verandert niets, ook niet voor een schuifpui-opdracht.
    await api('PATCH', '/api/settings', rr());
    const a1 = await vraag(schuif.f);
    ok('alleen de algemene link ingevuld → ook de schuifpui-opdracht krijgt die (er verandert niets)', a1.r.status === 200 && a1.r.json?.merk === 'schuifpui' && a1.mail.includes(LINK_KEY), JSON.stringify(a1.r.json));
    // Eigen link voor Schuifpuiservice.
    await api('PATCH', '/api/settings', rr({ linkSchuifpui: LINK_SCHUIF }));
    const a2 = await vraag(schuif.f, true);
    ok('schuifpui-opdracht → de reviewpagina van Schuifpuiservice (en de naam in de tekst)', a2.r.status === 200 && a2.r.json?.merkNaam === 'Schuifpuiservice' && a2.mail.includes(LINK_SCHUIF) && !a2.mail.includes(LINK_KEY) && /voor Schuifpuiservice/.test(a2.mail), a2.mail.slice(-300));
    const a3 = await vraag(slot.f);
    ok('slotenklus → de reviewpagina van Key Service', a3.r.status === 200 && a3.r.json?.merk === 'keyservice' && a3.mail.includes(LINK_KEY) && !a3.mail.includes(LINK_SCHUIF), JSON.stringify(a3.r.json));
    // Kantoor kiest zelf het merk op de opdracht.
    const pm = await api('PATCH', `/api/orders/${schuif.o.id}`, { merk: 'keyservice' });
    const a4 = await vraag(schuif.f, true);
    ok('kantoor zet het merk zelf op Key Service → die reviewpagina', pm.status === 200 && pm.json?.merk === 'keyservice' && pm.json?.merkInfo?.bron === 'gekozen' && a4.mail.includes(LINK_KEY) && !a4.mail.includes(LINK_SCHUIF), JSON.stringify(pm.json?.merkInfo));
    const pm2 = await api('PATCH', `/api/orders/${schuif.o.id}`, { merk: '' });
    ok('merk leegmaken = weer automatisch (schuifpui uit de titel)', pm2.status === 200 && !pm2.json?.merk && pm2.json?.merkInfo?.key === 'schuifpui' && pm2.json?.merkInfo?.bron === 'werk', JSON.stringify(pm2.json?.merkInfo));
    // Een ouder scherm dat het nieuwe veld niet meestuurt wist de schuifpui-link niet.
    await api('PATCH', '/api/settings', rr());
    ok('opslaan zonder het nieuwe veld laat de Schuifpui-link staan', (await api('GET', '/api/settings')).json?.reviewRequest?.linkSchuifpui === LINK_SCHUIF);
    // Trustpilot: eigen account per merk.
    const fout2 = await api('PATCH', '/api/settings', { trustpilot: { bcc: TP1, bccSchuifpui: 'iemand@gmail.com' } });
    ok('Trustpilot-adres Schuifpuiservice: alleen een echt uitnodigingsadres', fout2.status === 400 && /invite\.trustpilot\.com/.test(fout2.json?.error || ''));
    await api('PATCH', '/api/settings', { trustpilot: { bcc: TP1, bccSchuifpui: TP2, standaardAan: false } });
    let n2 = enveloppen.length;
    const t1 = await api('POST', `/api/orders/${schuif.o.id}/trustpilot`, {});
    ok('Trustpilot bij een schuifpui-opdracht → het adres van Schuifpuiservice in BCC', t1.status === 200 && enveloppen[n2] && enveloppen[n2].includes(TP2.toLowerCase()) && !enveloppen[n2].includes(TP1.toLowerCase()), JSON.stringify(enveloppen[n2]));
    n2 = enveloppen.length;
    const t2 = await api('POST', `/api/orders/${slot.o.id}/trustpilot`, {});
    ok('Trustpilot bij een slotenklus → het gewone adres in BCC', t2.status === 200 && enveloppen[n2] && enveloppen[n2].includes(TP1.toLowerCase()) && !enveloppen[n2].includes(TP2.toLowerCase()), JSON.stringify(enveloppen[n2]));
    await api('PATCH', '/api/settings', { trustpilot: { bcc: TP1, standaardAan: false } });
    ok('een ouder scherm dat het tweede adres niet meestuurt wist het niet', (await api('GET', '/api/settings')).json?.trustpilot?.bccSchuifpui === TP2);
  }
  console.log('\n== 14. Berichten: e-mail met een foto of PDF erbij (2 dec 2026) ==');
  {
    cookie = ''; await api('POST', '/api/login', { email: 'admin@keyservice.nl', password: 'admin123' });
    const upload = async (buf, mime, naam) => {
      const r = await fetch(BASE + '/api/chats/bijlage?filename=' + encodeURIComponent(naam), { method: 'POST', headers: { 'content-type': mime, cookie }, body: buf });
      return { status: r.status, json: await r.json().catch(() => null) };
    };
    const pdfBytes = Buffer.from('%PDF-1.4\n% proefdocument voor de e-mailbijlage\n' + 'q'.repeat(400));
    const jpgBytes = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('proeffoto-' + 'r'.repeat(400))]);
    const uPdf = (await upload(pdfBytes, 'application/pdf', 'Tekening schuifpui.pdf')).json.bijlage;
    const uJpg = (await upload(jpgBytes, 'image/jpeg', 'slot.jpg')).json.bijlage;
    const base64In = (mail, bytes) => mail.replace(/\r?\n/g, '').includes(bytes.toString('base64'));

    // (a) klant MET een opdracht: de mail gaat uit met de bijlage, en het gesprek toont hem.
    const kA = (await api('POST', '/api/customers', { name: 'Bijlage Klant', email: 'bijlage-a@example.nl' })).json;
    const oA = (await api('POST', '/api/orders', { customerId: kA.id, title: 'Rhenen — schuifpui', status: 'open' })).json;
    let voor = mails.length;
    const sA = await api('POST', '/api/chats/' + kA.id + '/send', { kanaal: 'email', text: 'Hierbij de tekening en een foto van het slot.', bijlagen: [{ file: uPdf.file, filename: uPdf.filename, mime: uPdf.mime }, { file: uJpg.file, filename: uJpg.filename, mime: uJpg.mime }] });
    const mA = mails.slice(voor).find((x) => /bijlage-a@example\.nl/i.test(x)) || '';
    ok('e-mail met twee bijlagen verstuurd', sA.status === 200 && sA.json.kanaal === 'email' && sA.json.orderId === oA.id && !!mA, JSON.stringify(sA.json));
    ok('de PDF zit als bijlage in de mail (naam, soort en inhoud)', /Content-Type: application\/pdf/i.test(mA) && /filename="?Tekening schuifpui\.pdf/i.test(mA) && base64In(mA, pdfBytes), mA.slice(0, 200));
    ok('de foto ook', /Content-Type: image\/jpeg/i.test(mA) && /filename="?slot\.jpg/i.test(mA) && base64In(mA, jpgBytes));
    ok('de tekst en de handtekening staan er gewoon in', /Hierbij de tekening en een foto van het slot\./.test(decodeer(mA)) && /Met vriendelijke groet/.test(decodeer(mA)));
    const hA = ((await api('GET', '/api/customers/' + kA.id + '/history')).json.items || []).find((t) => t.outgoing && t.channel === 'email');
    ok('in het gesprek: de e-mail met beide bijlagen en wie hem stuurde', hA && (hA.attachments || []).length === 2 && hA.attachments[0].url === '/uploads/' + uPdf.file && hA.attachments[1].kind === 'image' && hA.door && hA.door.automatisch === false && !!hA.door.naam, JSON.stringify(hA));

    // (b) klant ZONDER opdracht, alleen een bijlage (geen tekst).
    const kB = (await api('POST', '/api/customers', { name: 'Bijlage Los', email: 'bijlage-b@example.nl' })).json;
    voor = mails.length;
    const sB = await api('POST', '/api/chats/' + kB.id + '/send', { kanaal: 'email', bijlagen: [{ file: uPdf.file, filename: uPdf.filename, mime: uPdf.mime }] });
    const mB = mails.slice(voor).find((x) => /bijlage-b@example\.nl/i.test(x)) || '';
    ok('alleen een bijlage, zonder tekst: mag, en de PDF zit erin', sB.status === 200 && sB.json.orderId === null && base64In(mB, pdfBytes), JSON.stringify(sB.json));
    const hB = ((await api('GET', '/api/customers/' + kB.id + '/history')).json.items || []).find((t) => t.outgoing && t.channel === 'email');
    ok('losse e-mail (klant zonder opdracht) toont de bijlage ook in het gesprek', hB && hB.standalone === true && (hB.attachments || []).length === 1 && hB.attachments[0].filename === 'Tekening schuifpui.pdf', JSON.stringify(hB));
    ok('de bijlage in het gesprek is te openen (ingelogd)', (await fetch(BASE + hB.attachments[0].url, { headers: { cookie } })).status === 200);
    // (c) zonder tekst én zonder bijlage blijft geweigerd; verkeerd soort ook.
    ok('leeg bericht per e-mail blijft geweigerd', (await api('POST', '/api/chats/' + kB.id + '/send', { kanaal: 'email', text: ' ' })).status === 400);
    voor = mails.length;
    const fout = await api('POST', '/api/chats/' + kB.id + '/send', { kanaal: 'email', text: 'met een fout bestand', bijlagen: [{ file: uPdf.file, filename: 'x.webp', mime: 'image/webp' }] });
    ok('verkeerd soort bijlage → 400 en er gaat geen mail uit', fout.status === 400 && mails.length === voor, JSON.stringify(fout.json));
  }
  console.log('\n== 15. Back-up per e-mail: het bestand gaat vanaf schijf mee (2 dec 2026) ==');
  {
    const voor = mails.length;
    const bm = await api('POST', '/api/backup/mail', { email: 'backup-proef@example.nl' });
    const m = mails.slice(voor).find((x) => /backup-proef@example\.nl/i.test(x)) || '';
    ok('back-up-mail verstuurd, met de aantallen in het antwoord', bm.status === 200 && bm.json.ok === true && bm.json.to === 'backup-proef@example.nl' && bm.json.counts.klanten > 0, JSON.stringify(bm.json));
    const naam = (m.match(/filename="?(keyservice-backup-\d{4}-\d{2}-\d{2}\.json)/) || [])[1];
    // De bijlage (base64) terug naar tekst: het moet de complete database zijn.
    const deel = m.split(/filename="?keyservice-backup-[^\n]*\n/)[1] || '';
    const b64 = (deel.split(/\n\n/)[1] || deel).split(/\n--/)[0].replace(/\s+/g, '');
    let inhoud = null; try { inhoud = JSON.parse(Buffer.from(b64, 'base64').toString('utf8')); } catch { /* blijft null */ }
    ok('de bijlage heet keyservice-backup-<datum>.json', !!naam, m.slice(0, 300));
    ok('en is de VOLLEDIGE database (klanten, opdrachten, instellingen) — niet afgekapt', !!inhoud && Array.isArray(inhoud.customers) && inhoud.customers.some((c) => c.name === 'Betaal Klant') && Array.isArray(inhoud.orders) && inhoud.orders.length === bm.json.counts.opdrachten && !!inhoud.settings, inhoud ? Object.keys(inhoud).join(',') : 'bijlage niet leesbaar');
  }
  void o2;
} finally {
  proc.kill('SIGTERM');
  smtp.close();
}
console.log(`\n========== BETAALD-KEUZE: ${passed} geslaagd, ${failed} gefaald ==========`);
if (failed) { console.log('Gefaald:', bad.join(' | ')); process.exit(1); }
process.exit(0);
