// MOET de eerste import blijven: zet in de testomgeving alle koppelingen uit vóórdat
// een andere module de sleutels kan lezen (zie omgeving.js).
import { TEST, demoLoginToegestaan, DEMO_WACHTWOORDEN } from './omgeving.js';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// VANGNET: een losse fout in een achtergrondtaak (bv. IMAP-verbinding die wegvalt)
// mag NOOIT de hele CRM platleggen. Loggen i.p.v. crashen.
process.on('unhandledRejection', (reason) => {
  console.error('Onafgehandelde promise-fout (genegeerd, app blijft draaien):', reason?.message || reason);
});
// Onverwachte synchrone fout: NIET doorgaan met mogelijk halve data in het geheugen
// (punt 23). Eerst netjes alles wegschrijven, dan stoppen — Render start binnen een
// minuut opnieuw met een consistente staat. Een crash-loop wordt zichtbaar in de
// Render-log; beter dan dagenlang stil doordraaien met kapotte data.
process.on('uncaughtException', (err) => {
  console.error('ONVERWACHTE FOUT — server wordt netjes herstart:', err?.stack || err?.message || err);
  try { gracefulShutdown('uncaughtException'); } catch { process.exit(1); }
});
import { jsonCompressie, statischeCompressie, stuurGzipBestand, wilGzip } from './compressie.js';
import { snelleUploadJson, base64NaarBytes } from './upload-body.js';
import { db, id, now, save, saveSoon, saveSoonQuiet, load, logActivity, changeVersion, startBackups, backupNowAsync, listBackups, dbFilePath, restoreBackup, snapshotJson, storageEngine, markAllDirty } from './db.js';

// Nette afsluiting: bij een deploy/herstart stuurt Render (of Ctrl+C lokaal) een
// signaal. Flush dan de laatste, nog niet weggeschreven wijzigingen naar schijf
// (saveSoon debounct 200ms — zonder dit gaat die laatste seconde stil verloren).
let _shuttingDown = false;
function gracefulShutdown(sig) {
  if (_shuttingDown) return;
  _shuttingDown = true;
  console.log(`[afsluiten] ${sig} ontvangen — laatste opslag flushen…`);
  // VOLLEDIG wegschrijven (audit 18 aug): liep er net een schrijfronde in stukjes, dan
  // was de "aangeraakt"-lijst al geleegd en schreef save() niets meer — stil verlies
  // van de laatste wijzigingen bij elke deploy.
  try { markAllDirty(); save(); } catch (e) { console.error('[afsluiten] opslaan mislukt:', e.message); }
  // Terugvalpunt bijwerken: na een herstart/deploy is de JSON-kopie dus actueel.
  try { snapshotJson(); } catch (e) { console.error('[afsluiten] momentopname mislukt:', e.message); }
  process.exit(0);
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
import {
  attachUser, requireAuth, requireRole, publicUser,
  verifyPassword, createSession, destroySession,
  setSessionCookie, clearSessionCookie, createUser, hashPassword,
  can, requirePerm, PERM_KEYS,
} from './auth.js';
import { aiMode, suggestReply, scoreRelevance, analyzeTraffic, learnFilterRules, askAssistant, suggestStatusChanges, dayOverview, extractDetails, testAiModellen, MODELLEN, campagneVoorstellenAI, campagneTekstAI } from './ai/categorizer.js';
import { ensureSeed } from './seed.js';
import * as campagnes from './campagnes.js';
import { akkoordAan, zetAkkoordAan, akkoordToegang, akkoordStaat, akkoordLink, akkoordSig, akkoordRegel, geldigTot } from './offerte-akkoord.js';
import * as mededelingen from './mededelingen.js';
import { SJABLONEN, sjabloonVoorDoelgroep, isSjabloon, esc as escHtml } from './campagne-sjablonen.js';
import { ensureBeheerderUitOmgeving } from './beheerder.js';
import { vulTestdata } from './testdata.js';
import { amsterdamParts, amsMidnightMs, weekBounds } from './week.js';
import {
  autoApproveThreshold, upsertCustomer, withRelations, applyReview, ingestMessage, buildMaps,
  findCustomerStrong, senderPhoneFromText, matchPhone, queueCrmWhatsappAlert,
  nooitKlantMail, neemLosseFotosMee } from './pipeline.js';
import { startEmailPoller, appendSentMail } from './connectors/email-imap.js';
import { onbeantwoordeGesprekken, wachtOpAntwoordDagen, voorbeeldTekst } from './gesprekken.js';
import { eerstDoenLijst, zonderAfgevinkt, afIdVan } from './eerst-doen.js';
import { afgevinktVoor, infoVoor, vinkAf, zetTerug, magSleutel, wachtId, zonderAfgevinkteWachtenden, DAG as START_DAG } from './start-af.js';
import { koppelingenOverzicht } from './koppelingen.js';
import { startGeheugenMeting, geheugenStand, geheugenOordeel } from './geheugen.js';
import { MERKEN, isMerk, merkVan, merkVanFactuur, merkNaam } from './merk.js';
import { STANDAARD_REDENEN, isReden } from './annulering.js';
import { takenLijst, nieuweTaak, werkTaakBij, zetStatus, sorteerTaken, filterTaken, vandaagLijst, zichtbaarVoor, dagenTot, seedTaken, isEigenaar, collegas, kantoor, gedeeldMetNamen, zetVolgorde } from './taken.js';
import { maybeSendAutoReply, maybeSendConfirmationOnApprove, maybeSendWhatsappBevestiging } from './autoreply.js';
import { startFollowUps } from './followup.js';
import { sendBackupMail, startBackupMail } from './backup-mail.js';
import { getPublicKey, addSubscription, removeSubscription, sendPush, pushNaarMonteur } from './push.js';
import { startAutomations, haalDagoverzicht, zelfdeTijd, maybeSendTerugkoppeling, maybeSendAppointmentConfirm, maybeSendAppointmentCancel, sendWeeklyCeoReport, sendMorningBriefing, morningBriefingData, sendWeeklyAiCheck, weeklyCheckData, sendReviewRequest, bridgeAlarmGrens, runAttachmentCleanup } from './automations.js';
import { formulierStatus, markeerActivatieAfgehandeld } from './formulieren.js';
import { isDrsOrder, rapportVoorstel, rapportTekst, markeerGemeld, legRapportVast, maakOngedaan, drsStartMigratie, drsKopjesMigratie, runDrsHerinnering, getDrsRapportInstellingen, sanitizeDrsRapportInstellingen, drsMaandOverzicht, rapportenLijst, KOPJE_LABEL, catVanStatus, nogTeMelden, korteDatum, regelVoor, zoekMogelijkDubbel, alAfgerondGemeldOpAdres, nlDatum as drsVandaag } from './drs-rapport.js';
import { bonSig, getInvoiceSettings, isVergrendeld, betaalTermijnStart, upsertInvoice, buildInvoicePdf, computeTotals, saveInvoiceFields, createStandaloneInvoice, copyInvoice, sendInvoiceReminder, autoConvertQuoteToInvoice, sendQuoteFollowup, trekOpvolgingenIn, reparatieLocatieVan, isCorrigeerbaar, CORRECTIE_REDEN_MIN, CORRECTIE_REDEN_MAX } from './invoices.js';
import { addEntry, updateEntry, deleteEntry, monthReport, trend, INCOME_CATEGORIES, EXPENSE_CATEGORIES, QUICK_EXPENSES, getFinanceSettings, saveFinanceSettings, bookRecurringDue, suggestIncomeFromReports, importIncome, weeklyReportData, runFinanceAutoSync, removeAutoIncomeForInvoice, collectAutoSyncEntries, bookAutoSyncEntries, dismissIncomeSuggestions, removeAutoFeeForOrder, herkoppelDrsFee, facturenOmzet } from './finance.js';
import { sendMail, smtpConfigured } from './connectors/email-smtp.js';
import { conversieData, maakConversieBriefing, omzetVan, factuurPerOpdracht, conversieZonderGeld } from './conversie.js';
import { startWeeklyArchiver, runWeeklyArchive } from './archive.js';
import { saveBuffer, saveBufferAsync, saveStream, deleteFile, UPLOAD_DIR, dedupeAttachments, dedupeListEntries, registerAttachmentFiles, ontdubbelOpSchijf, weesBestanden, fileExists, fileSize, kindFor, mergeAttachments } from './storage.js';
import { alleBijlageVerwijzingen, beschermdeBijlageIds, verwijderBestandenAlsOngebruikt } from './bijlagen.js';
import { cloudConfigured, sendCloudText, sendCloudTemplate, sendCloudMedia, webhookSignatureOk, parseCloudWebhook, parseCloudStatuses, fetchCloudMedia, cloudSelftest } from './connectors/whatsapp-cloud.js';
import Busboy from 'busboy';
import { runHealthCheck, lastHealth, startHealthMonitor } from './health.js';
import {
  googleConfigured, isConnected as googleConnected, connectionInfo as googleInfo,
  getAuthUrl as googleAuthUrl, exchangeCode as googleExchange, disconnect as googleDisconnect,
  listCalendars as googleListCalendars, setDefaultCalendarId, syncOrderToGoogle, removeOrderFromGoogle,
} from './google.js';
import { usageSummary } from './usage.js';
import {
  ensureSettings, getStatuses, getStatusLabels, getStatusKeys, getSources,
  isValidStatus, normalizeStatus, firstStatusKey, sanitizeStatuses, sanitizeSources,
  getTemplates, sanitizeTemplates, appointmentStatusKey, getCompanyProfile,
  getEmailSignature, afzenderProfiel, isWhatsappOrderGroup, resolveGroupAlias, getAutoReply, getFollowUp, getBackupMail, getOnderweg,
  getWhatsappAuto, WHATSAPP_AUTO, zetWhatsappAuto, whatsappAutoAan,
  getTerugkoppeling, getAppointmentMsg, getReviewRequest, getTrustpilot, trustpilotBccVoor, TRUSTPILOT_BCC_RE, getCrmAlerts, getPriceList,
  groupIdForName, healGroupIdNames, learnGroupAlias, DEFAULT_EMAIL_FILTERS, getAttachmentCleanup,
  getPriceBundles, sanitizeBundles, sanitizeBundleLines, getMorningBriefing, getAutoMergeWindowHours,
  getHtmlSignature, getWeeklyAiCheck, syncBundlesToPriceList, getGoogleSync,
  noteRequiredStatusKeys, DEFAULT_ATTACHMENT_CLEANUP, getTussenpersonen, sanitizeTussenpersonen } from './settings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = process.env.PORT || 3000;

load();
ensureSeed();
// Eerste beheerder uit ADMIN_EMAIL/ADMIN_PASSWORD (nieuwe installatie, herstel, testomgeving).
ensureBeheerderUitOmgeving();
ensureSettings();

const app = express();
// ASYNC-VANGNET (audit 18 aug): Express 4 vangt geen promise-fouten. Een async route
// die gooide (AI-fout, Google invalid_grant) liet de browser/bridge eeuwig hangen
// zonder antwoord. Elke handler wordt hier ingepakt zodat een fout altijd bij de
// afsluitende JSON-foutafhandelaar terechtkomt.
for (const m of ['get', 'post', 'patch', 'put', 'delete']) {
  const orig = app[m].bind(app);
  app[m] = (pad, ...hs) => orig(pad, ...hs.map((h) => (typeof h === 'function' && h.length < 4)
    ? (req, res, next) => { try { const r = h(req, res, next); if (r && typeof r.catch === 'function') r.catch(next); } catch (e) { next(e); } }
    : h));
}
if (!process.env.SESSION_SECRET) console.error('LET OP: SESSION_SECRET ontbreekt — sessies en klantlinks draaien op een publiek bekend terugval-geheim. Zet de variabele in Render.');
// Elke uitgaande fetch (AI, Google, Meta) krijgt een harde tijdslimiet: één hangende
// verbinding blokkeerde anders een heel uur aan automatiseringen (audit 18 aug).
{
  const _fetch = globalThis.fetch;
  globalThis.fetch = (url, opts = {}) => _fetch(url, { ...opts, signal: opts.signal || AbortSignal.timeout(120000) });
}
app.set('trust proxy', 1); // achter de Render-proxy: herkent HTTPS via x-forwarded-proto
// Basale beveiligingsheaders op elk antwoord: geen MIME-sniffing, geen clickjacking.
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
// Gzip voor JSON-antwoorden vanaf 1 KB (28 sep 2026, audit pc-browser#14): asynchroon,
// de vorm van elk antwoord blijft gelijk. Zie server/compressie.js.
app.use(jsonCompressie());
// De RUWE body bewaren: de officiële WhatsApp-webhook van Meta ondertekent precies die
// bytes, dus zonder het origineel is de handtekening niet te controleren.
const ruweBody = (req, res, buf) => { req.rawBody = buf; };
// FOTO'S UPLOADEN (6 aug 2026). Bijlages gaan als base64 door een JSON-body, en base64
// maakt een bestand ~33% groter. Met de vaste grens van 2 MB sneuvelde daardoor élke
// telefoonfoto boven ongeveer 1,5 MB — terwijl storage.js gewoon 25 MB toestaat. Die
// twee spraken elkaar tegen; de gebruiker kreeg alleen "foutmelding" en geen uitleg.
// Daarom een RUIME grens op precies de upload-routes, en de krappe grens overal
// anders — met name op /api/ingest/form, dat zonder token bereikbaar is.
const jsonKlein = express.json({ limit: '2mb', verify: ruweBody });
const jsonGroot = express.json({ limit: '40mb', verify: ruweBody });
const UPLOAD_PADEN = /\/(attachments|werkbon|import-preview|import|foto)$/;
// Bijlage op een TAAK (2 dec 2026): die route eindigt op /bijlage en viel daardoor onder de
// krappe grens — elke foto boven ongeveer 1,5 MB gaf "Bestand te groot". Alleen precies dit
// pad krijgt de ruime grens (de ruwe upload /api/chats/bijlage is geen JSON en heeft hem niet nodig).
const TAAK_BIJLAGE_PAD = /^\/api\/taken\/[^/]+\/bijlage$/;
// Kaart-bijlage (foto/video vanaf de telefoon): eigen, snelle lezer die de base64 niet
// in één ruk op de hoofdthread omzet (28 sep 2026, audit server GEMIST 1; zie
// server/upload-body.js). Valt bij alles wat afwijkt terug op jsonGroot.
const KAART_BIJLAGE_PAD = /^\/api\/orders\/[^/]+\/attachments$/;
const jsonBijlage = snelleUploadJson({ limit: 40 * 1024 * 1024, terugval: jsonGroot });
app.use((req, res, next) => {
  if (req.method === 'POST' && KAART_BIJLAGE_PAD.test(req.path)) return jsonBijlage(req, res, next);
  return (UPLOAD_PADEN.test(req.path) || (req.method === 'POST' && TAAK_BIJLAGE_PAD.test(req.path)) ? jsonGroot : jsonKlein)(req, res, next);
});
// Een te grote body geeft standaard een kale 413 waar de gebruiker niets aan heeft.
// Nu een nette uitleg met de werkelijke grens erin.
app.use((err, req, res, next) => {
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    return res.status(413).json({ error: 'Bestand te groot. Een foto of video mag maximaal 25 MB zijn — maak hem kleiner en probeer opnieuw.' });
  }
  return next(err);
});
app.use(attachUser);
const isHttps = (req) => req.secure || req.get('x-forwarded-proto') === 'https';

// Eenvoudige rem tegen wachtwoord-raden: te veel MISLUKTE inlogpogingen vanaf
// hetzelfde IP -> tijdelijk blokkeren. Een geslaagde login wist de teller, dus
// normaal gebruik wordt nooit gehinderd (pas na 8 foute pogingen in 15 min).
const _loginAttempts = new Map();
function loginBlockedFor(ip) {
  const rec = _loginAttempts.get(ip);
  if (rec && rec.blockedUntil > Date.now()) return Math.ceil((rec.blockedUntil - Date.now()) / 1000);
  return 0;
}
function noteLoginFail(ip) {
  const nowMs = Date.now();
  // Oude tellers opruimen zodat de lijst nooit ongeremd groeit (verspreide brute-force).
  if (_loginAttempts.size > 500) for (const [k, r] of _loginAttempts) if (nowMs - r.first > 15 * 60000 && r.blockedUntil < nowMs) _loginAttempts.delete(k);
  let rec = _loginAttempts.get(ip);
  if (!rec || nowMs - rec.first > 15 * 60000) rec = { count: 0, first: nowMs, blockedUntil: 0 };
  rec.count++;
  if (rec.count >= 8) rec.blockedUntil = nowMs + 10 * 60000; // 10 min blok
  _loginAttempts.set(ip, rec);
}

// ---------- Auth-routes ----------
app.post('/api/login', (req, res) => {
  const ip = req.ip || 'onbekend';
  const wait = loginBlockedFor(ip);
  if (wait) return res.status(429).json({ error: `Te veel inlogpogingen. Probeer het over ${Math.ceil(wait / 60)} min opnieuw.` });
  const { email, password } = req.body || {};
  const user = db().users.find((u) => u.email === (email || '').toLowerCase());
  if (!user || !verifyPassword(password || '', user.passwordHash)) {
    noteLoginFail(ip);
    return res.status(401).json({ error: 'Onjuist e-mailadres of wachtwoord' });
  }
  // DEMO-WACHTWOORD UIT (16 sep 2026, keuze eigenaar): het standaardwachtwoord uit de
  // voorbeelddata mag op een échte installatie nooit meer werken. Alleen in de
  // testomgeving (SESSION_SECRET=test of DEMO_LOGIN=1) blijft het bruikbaar.
  // 23 nov 2026 (audit F2): geldt nu voor ALLE drie de voorbeeldwachtwoorden uit seed.js,
  // niet alleen dat van de beheerder.
  if (!demoLoginToegestaan() && DEMO_WACHTWOORDEN.includes(password)) {
    logActivity(user.name, 'inlogpoging met standaardwachtwoord geweigerd');
    return res.status(403).json({ error: 'Het standaardwachtwoord is uitgeschakeld. Laat een beheerder een nieuw wachtwoord instellen via Gebruikers.' });
  }
  _loginAttempts.delete(ip); // geslaagd -> teller wissen
  const token = createSession(user.id);
  setSessionCookie(res, token, isHttps(req));
  logActivity(user.name, 'ingelogd');
  res.json({ user: publicUser(user) });
});

app.post('/api/logout', (req, res) => {
  const cookie = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith('sid='));
  if (cookie) destroySession(cookie.slice(4));
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => {
  res.json({
    user: publicUser(req.user),
    meta: {
      aiMode: aiMode(),
      statuses: getStatuses(),
      statusLabels: getStatusLabels(),
      sources: getSources(),
      templates: getTemplates(),
      canSendEmail: smtpConfigured(),
      autoApproveThreshold: autoApproveThreshold(),
      // Persoonlijk: de assistente ziet in "Beantwoorden" haar eigen handtekening.
      emailSignature: getEmailSignature(afzenderVan(req)),
      // Trustpilot (5 okt): alleen of het aan staat + standaard-vinkje, nooit het adres zelf.
      trustpilot: { aan: getTrustpilot().aan, standaardAan: getTrustpilot().standaardAan },
      // Vaste keuzelijsten voor het opdrachtvenster (24 nov 2026).
      merken: MERKEN, annuleerRedenen: STANDAARD_REDENEN,
      // DRS-rapport (16 okt): welke kopjes bijgehouden worden (voor de "DRS gemeld"-chip).
      drsRapport: req.user && req.user.role !== 'monteur' ? { kopjes: getDrsRapportInstellingen().kopjes } : null,
      // Testomgeving (23 nov): het scherm toont dan een duidelijke balk.
      omgeving: TEST ? 'test' : '',
      // Campagnes staan op de live-site uit tot de beheerder ze aanzet (27 nov 2026).
      campagnes: campagnes.campagnesAan(),
    },
  });
});

// Eigen wachtwoord wijzigen
app.post('/api/me/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!verifyPassword(currentPassword || '', req.user.passwordHash)) {
    return res.status(400).json({ error: 'Huidig wachtwoord is onjuist' });
  }
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Nieuw wachtwoord moet minimaal 6 tekens zijn' });
  }
  req.user.passwordHash = hashPassword(newPassword);
  // Alle ANDERE sessies van deze gebruiker afmelden (punt 24): een verloren of oud
  // ingelogd toestel blijft anders gewoon geldig. Het huidige toestel blijft ingelogd.
  const huidig = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith('sid='))?.slice(4) || '';
  db().sessions = (db().sessions || []).filter((s) => s.userId !== req.user.id || s.token === huidig);
  saveSoon();
  logActivity(req.user.name, 'wachtwoord gewijzigd');
  res.json({ ok: true });
});

// ---------- Users (alleen admin) ----------
app.get('/api/users', requireRole('admin'), (req, res) => {
  res.json(db().users.map(publicUser));
});

app.post('/api/users', requireRole('admin'), (req, res) => {
  const { name, email, password, role, monteurId } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Naam, e-mail en wachtwoord verplicht' });
  if (db().users.some((u) => u.email === email.toLowerCase())) {
    return res.status(409).json({ error: 'E-mailadres bestaat al' });
  }
  if (!['admin', 'assistent', 'monteur'].includes(role)) {
    return res.status(400).json({ error: 'Ongeldige rol' });
  }
  const user = createUser({ name, email, password, role, monteurId: role === 'monteur' ? (monteurId || null) : null });
  logActivity(req.user.name, 'gebruiker aangemaakt', `${name} (${role})`);
  res.json(publicUser(user));
});

// Gebruiker bijwerken: naam/rol/monteur-koppeling, wachtwoord-reset en RECHTEN
// (perms = per-gebruiker aan/uit; null = terug naar de standaard van de rol).
app.patch('/api/users/:id', requireRole('admin'), (req, res) => {
  const u = db().users.find((x) => x.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'Niet gevonden' });
  const b = req.body || {};
  if (b.name) u.name = String(b.name).slice(0, 80);
  // FUNCTIE onder de e-mailhandtekening. Verstuurt deze gebruiker een factuur of
  // antwoord, dan staat HIER zijn naam en functie onder — niet die van de eigenaar.
  if ('functie' in b) u.functie = String(b.functie || '').slice(0, 60);
  // Persoonlijke handtekening (23 sep): naam in de mail (leeg = accountnaam), eigen
  // telefoon/e-mail (leeg = bedrijfsgegevens), of bewust de vaste bedrijfshandtekening.
  if ('sigNaam' in b) u.sigNaam = String(b.sigNaam || '').slice(0, 80).trim();
  if ('sigTel' in b) u.sigTel = String(b.sigTel || '').slice(0, 30).trim();
  if ('sigEmail' in b) u.sigEmail = String(b.sigEmail || '').slice(0, 120).trim();
  if ('sigUit' in b) u.sigUit = !!b.sigUit;
  if (b.role) {
    if (!['admin', 'assistent', 'monteur'].includes(b.role)) return res.status(400).json({ error: 'Ongeldige rol' });
    if (u.id === req.user.id && b.role !== 'admin') return res.status(400).json({ error: 'Je kunt je eigen beheerdersrol niet afnemen' });
    u.role = b.role;
    u.monteurId = b.role === 'monteur' ? (b.monteurId || u.monteurId || null) : null;
  } else if ('monteurId' in b && u.role === 'monteur') {
    u.monteurId = b.monteurId || null;
  }
  if (b.newPassword) {
    if (String(b.newPassword).length < 6) return res.status(400).json({ error: 'Wachtwoord minimaal 6 tekens' });
    u.passwordHash = hashPassword(b.newPassword);
  }
  if ('perms' in b) {
    if (b.perms === null) { delete u.perms; } // terug naar rol-standaard
    else if (typeof b.perms === 'object') {
      u.perms = {};
      for (const k of PERM_KEYS) if (typeof b.perms[k] === 'boolean') u.perms[k] = b.perms[k];
    }
  }
  saveSoon();
  logActivity(req.user.name, 'gebruiker bijgewerkt', `${u.name} (${u.role})`);
  res.json(publicUser(u));
});

app.delete('/api/users/:id', requireRole('admin'), (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Je kunt jezelf niet verwijderen' });
  const users = db().users;
  const i = users.findIndex((u) => u.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  const [removed] = users.splice(i, 1);
  logActivity(req.user.name, 'gebruiker verwijderd', removed.name);
  saveSoon();
  res.json({ ok: true });
});

// ---------- Klanten ----------
app.get('/api/customers', requireAuth, (req, res) => {
  const labels = getStatusLabels();
  // Opdrachten ÉÉN keer groeperen per klant (O(n)) i.p.v. per klant de hele
  // opdrachtenlijst doorzoeken (O(n²)).
  const ordersByCustomer = new Map();
  for (const o of db().orders) {
    if (!o.customerId) continue;
    const arr = ordersByCustomer.get(o.customerId) || [];
    arr.push(o); ordersByCustomer.set(o.customerId, arr);
  }
  // Gefactureerd totaal per klant (verzonden + betaald), voor het klantenoverzicht.
  const invByCustomer = new Map();
  for (const i of (db().invoices || [])) {
    if (!i.customerId || i.type === 'offerte' || !['verzonden', 'betaald'].includes(i.status)) continue;
    const cur = invByCustomer.get(i.customerId) || { total: 0, count: 0 };
    cur.total += Number(i.totalIncl) || 0; cur.count += 1;
    invByCustomer.set(i.customerId, cur);
  }
  const list = db().customers.map((c) => {
    const mine = ordersByCustomer.get(c.id) || [];
    const inv = invByCustomer.get(c.id) || { total: 0, count: 0 };
    const last = mine.slice().sort((a, b) =>
      (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''))[0] || null;
    const activeCount = mine.filter((o) => !['afgerond', 'geannuleerd'].includes(o.status) && !o.archivedWeek).length;
    // Adressen die op de KAARTEN staan (intake per aanvraag) meegeven, zodat zoeken op
    // plaatsnaam/postcode óók werkt als het klantrecord zelf (nog) geen adres heeft —
    // heel gewoon bij WhatsApp/DRS-leads. Alleen voor het zoeken, niet voor weergave.
    const plaatsen = [...new Set(mine.map((o) => (o.intake && o.intake.address) || '').filter(Boolean))].join(' | ').slice(0, 300);
    return {
      ...c,
      searchPlaces: plaatsen,
      orderCount: mine.length,
      activeCount,
      invoicedTotal: Math.round(inv.total * 100) / 100,
      invoiceCount: inv.count,
      lastOrder: last ? {
        id: last.id, title: last.title, status: last.status,
        statusLabel: labels[last.status] || last.status,
        at: last.updatedAt || last.createdAt || '',
        appointmentAt: last.appointmentAt || null,
      } : null,
    };
  });
  // AVG: een monteur mag NIET de complete klantendatabase kunnen ophalen. Hij ziet
  // alleen klanten van zijn eigen opdrachten (genoeg om z'n eigen factuur te maken).
  if (req.user.role === 'monteur') {
    const mineIds = new Set(db().orders.filter((o) => o.monteurId && o.monteurId === req.user.monteurId).map((o) => o.customerId));
    return res.json(list.filter((c) => mineIds.has(c.id)));
  }
  res.json(list);
});

// VOLLEDIGE klanthistorie: alle gesprekken (kaart-threads, óók gearchiveerd/
// prullenbak) plus losse inbox-berichten die op harde identificatoren (écht
// WhatsApp-afzendernummer / e-mailadres) bij deze klant horen. Chronologisch,
// met kaart-label per bericht — zodat je in de kaart gewoon kunt terugscrollen
// door ALLES van deze klant.
// Alle communicatie van één klant, chronologisch: kaart-threads (incl. archief en
// prullenbak) + losse inbox-berichten + uitgaande WhatsApp-wachtrij. Gedeeld door het
// klant-historiescherm op de kaart én het Berichten-scherm (7 aug 2026).
// WIE VERSTUURDE HET (2 dec 2026)? Het scherm hoeft de afzendertekst niet meer te ontleden:
// elk UITGAAND bericht krijgt `door: { naam, automatisch }`. naam = de collega die het
// stuurde (of null), automatisch = een bericht dat het CRM zelf stuurde (bevestiging,
// herinnering, review-verzoek …). Regels: `by` van het wachtrij-item gaat voor (daar staat
// de naam van wie op de knop drukte, ook bij "onderweg"), daarna de afzender op de regel.
const DOOR_MENS_BY = /^(chat|snel antwoord|onderweg|testbericht)\s*\((.+)\)\s*$/i;
const DOOR_MENS_SENDER = /^(.+?)\s*\((Keyservice|factuur|offerte|Trustpilot)\)\s*$/i;
const DOOR_AUTOMAAT = /^Keyservice\s*\(/i;
function doorVan(rij, by = '') {
  const door = String(by || '').trim();
  const viaBy = DOOR_MENS_BY.exec(door);
  if (viaBy) return { naam: viaBy[2].trim() || null, automatisch: false };
  // Elke andere herkomst van een wachtrij-item is een vaste code (afspraakbevestiging,
  // review-verzoek, betaalherinnering, factuur-whatsapp …): het CRM stuurde het zelf.
  if (door) return { naam: null, automatisch: true };
  const sender = String(rij.sender || '').trim();
  if (rij.channel === 'systeem' || /^Systeem\b/i.test(sender)) return { naam: null, automatisch: true };
  if (rij.autoReply || DOOR_AUTOMAAT.test(sender)) return { naam: null, automatisch: true };
  const viaSender = DOOR_MENS_BY.exec(sender);
  if (viaSender) return { naam: viaSender[2].trim() || null, automatisch: false };
  const metLabel = DOOR_MENS_SENDER.exec(sender);
  if (metLabel) return { naam: metLabel[1].trim() || null, automatisch: false };
  // Kopie uit de map Verzonden: "Naam <adres>" → alleen de naam.
  const zonderAdres = sender.replace(/<[^>]*>/g, '').replace(/"/g, '').trim();
  return { naam: zonderAdres || null, automatisch: false };
}
// Bijlagen van een wachtrij-item in de vorm die het scherm al kent (foto/PDF via de chat,
// factuur-PDF). `toonMedia` = alles wat bij het bericht hoort, ook wat al was afgeleverd.
function mediaAlsBijlagen(ob) {
  const uit = [];
  for (const m of (ob && (ob.toonMedia || ob.media)) || []) {
    const bestand = mediaBestand(m || {});
    if (!bestand || !/^att_[a-zA-Z0-9_.]+$/.test(bestand)) continue;
    const mime = String(m.mime || '');
    uit.push({ url: `/uploads/${bestand}`, mime, filename: m.filename || m.name || bestand, kind: kindFor(mime) });
  }
  return uit;
}
// Verzendstatus van een wachtrij-item op de zichtbare regel zetten (één plek, zodat de
// klant-historie en het gesprek met een onbekend nummer nooit uit elkaar lopen).
function plakWachtrijStatus(rij, ob, magOpnieuw) {
  rij.outboxId = ob.id;
  rij.waStatus = ob.status;
  rij.waResult = ob.lastResult || '';
  if (!(rij.attachments || []).length) { const b = mediaAlsBijlagen(ob); if (b.length) rij.attachments = b; }
  if (ob.status === 'failed') rij.opnieuwKan = !!magOpnieuw && !opnieuwWeigering(ob);
  rij._by = ob.by || '';
}
function verzamelKlantHistorie(customer, { magOpnieuw = true } = {}) {
  const items = [];
  const seen = new Set(); // dedup: zelfde bericht op kaart én als los bericht
  // De DAG zit in de sleutel (15 aug): zonder die verdween een nieuw bericht met
  // exact dezelfde tekst als ooit eerder ("Bedankt!") stilletjes uit het gesprek.
  // Dubbel-op-hetzelfde-moment (thread + los record) wordt nog steeds ontdubbeld.
  const key = (channel, body, at) => `${channel}|${String(at || '').slice(0, 10)}|${String(body || '').replace(/\s+/g, ' ').trim().slice(0, 180)}`;
  // Uitgaande WhatsApp-regels ZONDER wachtrij-koppeling (afspraakbevestiging, herinnering,
  // review, factuur via WhatsApp …): het wachtrij-item met dezelfde tekst op dezelfde dag
  // hoort erbij. Voorheen viel dat item weg als "dubbel" en zag je bij zo'n bericht nooit
  // of het was aangekomen. Per sleutel een rij kandidaten; elk item neemt er één.
  const kandidaten = new Map();
  const metKoppeling = new Set(); // wachtrij-id's die al op een regel staan
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    if (o.customerId !== customer.id) continue;
    for (const t of o.thread || []) {
      const k = key(t.channel, t.body, t.at);
      seen.add(k);
      const rij = { ...t, orderId: o.id, orderTitle: o.title || '', orderStatus: o.status || '', standalone: false };
      items.push(rij);
      if (t.outboxId) metKoppeling.add(t.outboxId);
      else if (t.outgoing && t.channel === 'whatsapp') { if (!kandidaten.has(k)) kandidaten.set(k, []); kandidaten.get(k).push(rij); }
    }
  }
  // Losse inbox-berichten (nooit aan een kaart gehangen) op harde identiteit:
  // telefoon GENORMALISEERD exact (via het eigen klantnummer, o(1) — geen scan per
  // bericht over alle klanten) en e-mail EXACT (het hele adres, nooit includes():
  // "jan@x.nl" mag nooit de post van "marjan@x.nl" binnenhalen — Regel 2).
  const custEmail = String(customer.email || '').toLowerCase();
  const custPhoneNorm = matchPhone(customer.phone || '');
  const EMAIL_IN_SENDER = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const SYSTEEM_RUIS_RE = /^\s*\[?(e2e_notification|ciphertext|protocol|revoked|gp2|notification_template|call_log)\b/i;
  for (const m of db().messages || []) {
    if (m.skipped || m.bounce || !m.body) continue;
    if (SYSTEEM_RUIS_RE.test(m.body)) continue;   // WhatsApp-systeemmelding, geen gesprek
    let match = false;
    if (m.channel === 'whatsapp' && !m.group && custPhoneNorm.length >= 6) {
      const p = matchPhone(m.fromPhone || senderPhoneFromText(m.body));
      match = p.length >= 6 && p === custPhoneNorm;
    } else if (m.channel === 'email' && custEmail) {
      const em = ((String(m.sender || '').match(EMAIL_IN_SENDER) || [''])[0]).toLowerCase();
      match = !!em && em === custEmail;
    }
    if (!match || seen.has(key(m.channel, m.body, m.receivedAt))) continue;
    items.push({ id: m.id, channel: m.channel, sender: m.sender, subject: m.subject, body: m.body, at: m.receivedAt, attachments: m.attachments || [], standalone: true });
  }
  // Uitgaande WhatsApp-berichten uit de wachtrij. Twee smaken: (a) via de chat
  // verstuurd en al als kaart-notitie in de thread (outboxId op de thread-entry) —
  // dan plakken we alleen de VERZENDSTATUS aan; (b) losse wachtrij-items (testbericht,
  // factuur-PDF, review-verzoek zonder kaart) — die komen er als eigen regel bij.
  const wachtrij = new Map();
  for (const ob of db().outbox || []) {
    if (ob.group && ob.group !== '__klant_dm__') continue;
    wachtrij.set(ob.id, ob);
  }
  const seenMetBestand = new Set();
  for (const ob of wachtrij.values()) {
    const vanKlant = (ob.customerId && ob.customerId === customer.id)
      || (custPhoneNorm.length >= 6 && matchPhone(ob.phone || '') === custPhoneNorm);
    if (!vanKlant || ob.threaded || metKoppeling.has(ob.id)) continue;
    // Opnieuw verstuurd (knop "Opnieuw proberen"): het nieuwe bericht neemt de plaats in.
    if (ob.opnieuwAls && wachtrij.has(ob.opnieuwAls)) continue;
    const tekst = ob.text || ob.toonTekst || '';
    const k = key('whatsapp', tekst, ob.createdAt);
    const kand = kandidaten.get(k);
    if (kand && kand.length) { plakWachtrijStatus(kand.pop(), ob, magOpnieuw); continue; }
    const bestanden = ((ob.toonMedia || ob.media) || []).map((m) => mediaBestand(m || {})).filter(Boolean);
    if (bestanden.length) {
      // Twee verschillende foto's op één dag zijn twee berichten, ook zonder tekst.
      const k2 = `${k}|${bestanden.join(',')}`;
      if (seenMetBestand.has(k2)) continue;
      seenMetBestand.add(k2);
    } else {
      if (seen.has(k)) continue;
      seen.add(k);
    }
    const rij = { id: ob.id, channel: 'whatsapp', outgoing: true, sender: ob.by || '', body: tekst, at: ob.createdAt, attachments: [], standalone: true };
    plakWachtrijStatus(rij, ob, magOpnieuw);
    items.push(rij);
  }
  for (const it of items) {
    if (it.outboxId && !it._by && wachtrij.has(it.outboxId)) plakWachtrijStatus(it, wachtrij.get(it.outboxId), magOpnieuw);
  }
  // Losse uitgaande e-mails uit Berichten (klant zonder kaart) — anders is ons eigen
  // antwoord onzichtbaar in het gesprek.
  for (const mu of db().mailUit || []) {
    if (mu.customerId !== customer.id) continue;
    if (seen.has(key('email', mu.body, mu.at))) continue;
    items.push({ id: mu.id, channel: 'email', outgoing: true, sender: mu.by || '', subject: mu.subject || '', body: mu.body || '', at: mu.at, attachments: mu.attachments || [], standalone: true });
  }
  for (const it of items) {
    if (it.outgoing) it.door = doorVan(it, it._by);
    delete it._by;
  }
  items.sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
  return items;
}
// Hoeveel berichten in één keer naar het scherm gaan (nieuwste N; `meer` zegt of er ouder is).
const historieLimiet = (q) => Math.min(2000, Math.max(20, Number(q) || 300));

app.get('/api/customers/:id/history', requireAuth, (req, res) => {
  const customer = db().customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Klant niet gevonden' });
  // AVG: een monteur mag alleen de historie van klanten van zijn eigen opdrachten
  // zien. LET OP de o.monteurId-guard: zonder die matcht null === null en leest een
  // monteur-account zonder koppeling álles (zelfde patroon als GET /api/customers).
  if (req.user.role === 'monteur') {
    const mine = db().orders.some((o) => o.customerId === customer.id && o.monteurId && o.monteurId === req.user.monteurId);
    if (!mine) return res.status(403).json({ error: 'Geen toegang tot deze klant' });
  }
  const items = verzamelKlantHistorie(customer, { magOpnieuw: req.user.role !== 'monteur' });
  const limit = historieLimiet(req.query.limit);
  const deel = items.slice(-limit);
  res.json({ customer: { id: customer.id, name: customer.name, phone: customer.phone || '', email: customer.email || '' }, items: deel, total: items.length, meer: items.length > deel.length });
});

// ONGELEZEN PER GESPREK (15 aug 2026). De badge in de gesprekkenlijst leunde op
// order.unreadReplies en miste daardoor precies de gevallen die er het meest toe
// doen: een bestaande klant ZONDER open kaart (appje na een afgeronde klus) en een
// onbekend nummer (tel:-gesprek stond hard op 0). Elk binnenkomend bericht staat
// hoe dan ook in db().messages, dus één leesmarkering per gesprek dekt alles:
// ongelezen = binnengekomen berichten NA de markering (max 30 dagen terug, zodat een
// verse installatie niet de hele historie als "nieuw" toont). Markering staat in
// settings._chatGelezen (customerId of "tel:<nummer>"), gezet door /read.
const CHAT_VLOER_DAGEN = 30;
function telOngelezenChats(extraMarks) {
  // extraMarks (15 aug): eigen leesmarkeringen van een MONTEUR — die tellen alleen
  // mee voor zíjn badge (nieuwste markering wint) en raken de teamweergave nooit.
  let marks = db().settings._chatGelezen || {};
  if (extraMarks) {
    marks = { ...marks };
    for (const [k, v] of Object.entries(extraMarks)) {
      if (!marks[k] || String(v).localeCompare(String(marks[k])) > 0) marks[k] = v;
    }
  }
  // 30 dagen (was 7): een vraag die een week bleef liggen verdween anders juist uit de
  // teller — precies de vraag die het hardst opvolging nodig heeft (audit 18 aug).
  const vloer = Date.now() - CHAT_VLOER_DAGEN * 24 * 3600000;
  const echtNummer = (p) => { const d = String(p).replace(/\D/g, ''); return d.length >= 6 && d.length <= 13; };
  const { perNummer, perMail } = chatKlantIndex();
  // ONS EIGEN ANTWOORD TELT ALS GELEZEN (15 aug, melding eigenaar): wie op een kaart
  // via e-mail antwoordde zag daarna tóch een groene badge op datzelfde gesprek —
  // want alleen het openen van het Berichten-scherm zette de leesmarkering. Nu telt
  // elk uitgaand MENSELIJK antwoord (kaart-reply, chat, losse mail) als "gelezen tot
  // dat moment". Automatische berichten (bevestigingen, herinneringen) tellen niet.
  const laatsteUit = new Map(); // chat-id -> tijdstip (ms) van ons laatste antwoord
  const bumpUit = (cid, at) => {
    const t = new Date(at || 0).getTime();
    if (t && t > (laatsteUit.get(cid) || 0)) laatsteUit.set(cid, t);
  };
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    if (!o.customerId) continue;
    for (const t of o.thread || []) {
      if (!t.outgoing || t.channel === 'systeem') continue;
      // AUTOMATISCHE berichten tellen NIET als gelezen (review-audit 15 aug): een
      // afspraakherinnering of review-verzoek om 18:00 mag de badge van een échte
      // klantvraag van 14:00 niet stil wegvegen. Automatiseringen zetten allemaal
      // afzender "Keyservice (…)"; een mens heet "Naam" of "Naam (Keyservice)".
      if (t.autoReply || /^Keyservice\s*\(/i.test(String(t.sender || ''))) continue;
      bumpUit(o.customerId, t.at);
    }
  }
  for (const ob of db().outbox || []) {
    if (ob.group && ob.group !== '__klant_dm__') continue;
    if (!/^(chat|testbericht)\s*\(/.test(String(ob.by || ''))) continue; // alleen door een mens getypt
    const cid = ob.customerId || (echtNummer(matchPhone(ob.phone || '')) ? `tel:${matchPhone(ob.phone)}` : '');
    if (cid) bumpUit(cid, ob.createdAt);
  }
  for (const mu of db().mailUit || []) bumpUit(mu.customerId, mu.at);
  const vanaf = (sleutel) => Math.max(new Date(marks[sleutel] || 0).getTime() || 0, laatsteUit.get(sleutel) || 0, vloer);
  const SYSTEEMRUIS = /^\s*\[?(e2e_notification|ciphertext|protocol|revoked|gp2|notification_template|call_log)\b/i;
  const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const teller = new Map(); // chat-id -> aantal ongelezen
  for (const m of db().messages || []) {
    if (m.skipped || m.bounce || !m.body) continue;
    const t = new Date(m.receivedAt || 0).getTime();
    if (!t || t <= vloer) continue; // ouder dan de vloer telt sowieso nooit mee
    let chatId = '';
    if (m.channel === 'whatsapp' && !m.group) {
      if (SYSTEEMRUIS.test(m.body)) continue;
      const p = matchPhone(m.fromPhone || senderPhoneFromText(m.body));
      if (!echtNummer(p)) continue;
      chatId = (perNummer.get(p) || {}).id || `tel:${p}`;
    } else if (m.channel === 'email') {
      const em = ((String(m.sender || '').match(EMAIL_RE) || [''])[0]).toLowerCase();
      chatId = (em && (perMail.get(em) || {}).id) || '';
    }
    if (!chatId || t <= vanaf(chatId)) continue;
    teller.set(chatId, (teller.get(chatId) || 0) + 1);
  }
  return teller;
}

// ---------- BERICHTEN-SCHERM (7 aug 2026): alle gesprekken op één plek ----------
// Eén overzicht van alle klantgesprekken (WhatsApp + e-mail), met versturen vanuit het
// CRM. Versturen loopt ALTIJD via de bestaande outbox — dus de pauzeknop, de
// snelheidsrem, het dubbelfilter en de vervaltermijn gelden onverkort, en de bridge of
// de officiële route bezorgt het bericht zoals altijd. Er bestaat geen apart verzendpad.
// Alleen admin + assistent (de assistente is de hoofdgebruiker; monteurs hebben hun
// eigen kaart-weergave en horen niet in álle klantgesprekken te kunnen kijken).
// Klanten op hun harde identificatoren (Regel 2): genormaliseerd nummer en exact e-mailadres;
// bij dubbele klantrecords wint de eerste. EEN index voor de teller én de lijst, zodat ze een
// bericht nooit aan verschillende klanten toewijzen.
function chatKlantIndex() {
  const perNummer = new Map();
  const perMail = new Map();
  for (const c of db().customers || []) {
    const p = matchPhone(c.phone || '');
    if (p.length >= 6 && !perNummer.has(p)) perNummer.set(p, c);
    const e = String(c.email || '').toLowerCase();
    if (e && !perMail.has(e)) perMail.set(e, c);
  }
  return { perNummer, perMail };
}

// MARKERINGEN PER GESPREK (2 dec 2026): gelezen, met de hand op ongelezen gezet, vastgepind.
// Het KANTOOR (beheerder + assistente) deelt één lijst; een monteur heeft zijn eigen lijst
// (zijn klik mag het scherm van de assistente niet veranderen). Zelfde opslag als de
// leesmarkering: settings.<sleutel> voor kantoor, settings.<sleutel>Monteur[monteur] voor hem.
const CHAT_VAST_MAX = 10;
const CHAT_LIJST_MAX = 200;
const monteurSleutel = (req) => req.user.monteurId || req.user.id;
const merkTijd = (v) => (v && typeof v === 'object' ? v.at : v) || '';
function chatMerken(req, sleutel) {
  const st = db().settings;
  if (req.user.role === 'monteur') return (st[`${sleutel}Monteur`] || {})[monteurSleutel(req)] || {};
  return st[sleutel] || {};
}
function wijzigChatMerken(req, sleutel, wijzig) {
  const st = db().settings;
  if (req.user.role === 'monteur') {
    const alle = { ...(st[`${sleutel}Monteur`] || {}) };
    const mijn = { ...(alle[monteurSleutel(req)] || {}) };
    wijzig(mijn);
    alle[monteurSleutel(req)] = mijn;
    st[`${sleutel}Monteur`] = alle;
    return mijn;
  }
  const kaart = { ...(st[sleutel] || {}) };
  wijzig(kaart);
  st[sleutel] = kaart;
  return kaart;
}
// Gesprek-id uit het adres: een klant-id, of "tel:<nummer>" (genormaliseerd zoals in de lijst).
// Geeft { id } of { status, error } terug. Een monteur mag alleen zijn eigen klanten; een
// onbekend nummer is aanvraagverkeer van kantoor.
function chatIdVanVerzoek(req) {
  const ruw = String(req.params.id || '').slice(0, 80);
  const monteur = req.user.role === 'monteur';
  if (ruw.startsWith('tel:')) {
    if (monteur) return { status: 403, error: 'Gesprekken met een onbekend nummer zijn alleen voor kantoor.' };
    const p = matchPhone(ruw.slice(4));
    const cijfers = p.replace(/\D/g, '');
    if (cijfers.length < 6 || cijfers.length > 13) return { status: 400, error: 'Ongeldig nummer' };
    // Het nummer is intussen een klant geworden (scherm stond nog open met de oude regel):
    // het gesprek staat nu onder die klant, dus daar hoort de markering.
    const klant = chatKlantIndex().perNummer.get(p);
    return { id: klant ? klant.id : `tel:${p}` };
  }
  if (!db().customers.some((c) => c.id === ruw)) return { status: 404, error: 'Gesprek niet gevonden' };
  if (monteur && !monteurChatKlanten(req).has(ruw)) return { status: 403, error: 'Geen toegang tot deze klant' };
  return { id: ruw };
}

// EEN ONBEKEND NUMMER WORDT EEN KLANT (aanvraag goedgekeurd, klant toegevoegd): het gesprek
// staat vanaf dat moment onder de klant en de regel "tel:<nummer>" verdwijnt uit de lijst. De
// markeringen van kantoor (vastgepind, ongelezen, gelezen, afgehandeld) verhuizen dan mee —
// anders bleef een speld onzichtbaar een van de 10 plekken bezet houden en was er geen regel
// meer om hem los te maken, en lichtten al gelezen berichten opnieuw op. Monteurs hebben geen
// tel:-gesprekken. Stil bewaren: dit is opruimwerk, de lijst die erna wordt gebouwd klopt al.
function verhuisTelMerken() {
  const st = db().settings;
  const SLEUTELS = ['_chatVast', '_chatOngelezen', '_chatGelezen', '_wachtAfgehandeld'];
  if (!SLEUTELS.some((s) => st[s] && Object.keys(st[s]).some((k) => k.startsWith('tel:')))) return false;
  const { perNummer } = chatKlantIndex();
  let gewijzigd = false;
  for (const sleutel of SLEUTELS) {
    const kaart = st[sleutel];
    if (!kaart) continue;
    let nieuw = null;
    for (const k of Object.keys(kaart)) {
      if (!k.startsWith('tel:')) continue;
      const klant = perNummer.get(k.slice(4));
      if (!klant) continue;
      nieuw = nieuw || { ...kaart };
      const waarde = nieuw[k];
      delete nieuw[k];
      // Stond de klant zelf al vast, dan houdt die speld zijn plek; anders wint de nieuwste.
      if (nieuw[klant.id] === undefined || (sleutel !== '_chatVast' && String(merkTijd(waarde)) > String(merkTijd(nieuw[klant.id])))) nieuw[klant.id] = waarde;
    }
    if (nieuw) { st[sleutel] = nieuw; gewijzigd = true; }
  }
  if (gewijzigd) saveSoonQuiet();
  return gewijzigd;
}

// MET DE HAND OP ONGELEZEN (2 dec 2026): "hier moet ik nog iets mee". Het gesprek krijgt weer
// een teller (minstens 1) tot iemand het opent — POST /read haalt de markering weg.
// { terug: true } haalt hem weg zonder het gesprek te openen.
app.post('/api/chats/:id/ongelezen', requireRole('admin', 'assistent', 'monteur'), (req, res) => {
  const chat = chatIdVanVerzoek(req);
  if (!chat.id) return res.status(chat.status).json({ error: chat.error });
  const monteur = req.user.role === 'monteur';
  wijzigChatMerken(req, '_chatOngelezen', (kaart) => {
    if (req.body && req.body.terug) { delete kaart[chat.id]; return; }
    kaart[chat.id] = monteur ? now() : { at: now(), door: req.user.name };
    // Nooit eindeloos laten groeien: markeringen ouder dan 90 dagen weg.
    const grens = Date.now() - 90 * 86400000;
    for (const [k, v] of Object.entries(kaart)) if (new Date(merkTijd(v) || 0).getTime() < grens) delete kaart[k];
  });
  saveSoon();
  res.json({ ok: true });
});

// VASTPINNEN (2 dec 2026): een vastgepind gesprek staat bovenaan de lijst. Hooguit 10, anders
// is "bovenaan" niets meer waard.
app.post('/api/chats/:id/vastpinnen', requireRole('admin', 'assistent', 'monteur'), (req, res) => {
  const chat = chatIdVanVerzoek(req);
  if (!chat.id) return res.status(chat.status).json({ error: chat.error });
  if (typeof req.body?.vast !== 'boolean') return res.status(400).json({ error: 'Geef aan of het gesprek vastgepind of losgemaakt moet worden.' });
  const monteur = req.user.role === 'monteur';
  const mijnKlanten = monteurChatKlanten(req);
  const klanten = new Set((db().customers || []).map((c) => c.id));
  // Onbekende nummers die NU een regel in de lijst hebben. De bouwer verhuist eerst de spelden
  // van nummers die intussen een klant zijn geworden (verhuisTelMerken).
  const telRegels = monteur ? new Set() : new Set(bouwChatLijst(req, { zonderWacht: true }).filter((r) => String(r.id).startsWith('tel:')).map((r) => r.id));
  if (req.body.vast && chat.id.startsWith('tel:') && !telRegels.has(chat.id)) return res.status(404).json({ error: 'Gesprek niet gevonden' });
  let vol = false;
  wijzigChatMerken(req, '_chatVast', (kaart) => {
    // Opruimen wat niet meer bestaat (klant samengevoegd/verwijderd, klus van de monteur klaar,
    // onbekend nummer zonder berichten): zo'n speld is onzichtbaar maar zou wel een plek bezet
    // houden — en er is geen regel meer om hem los te maken.
    for (const k of Object.keys(kaart)) {
      if (k.startsWith('tel:') ? !telRegels.has(k) : (!klanten.has(k) || (mijnKlanten && !mijnKlanten.has(k)))) delete kaart[k];
    }
    if (!req.body.vast) { delete kaart[chat.id]; return; }
    if (kaart[chat.id]) return; // stond al vast: tijdstip en plek blijven
    if (Object.keys(kaart).length >= CHAT_VAST_MAX) { vol = true; return; }
    kaart[chat.id] = monteur ? now() : { at: now(), door: req.user.name };
  });
  if (vol) return res.status(400).json({ error: `Je kunt hooguit ${CHAT_VAST_MAX} gesprekken vastpinnen. Maak eerst een ander gesprek los.` });
  saveSoon();
  res.json({ ok: true, vast: req.body.vast });
});

// DE GESPREKKENLIJST — één bouwer voor het scherm (GET /api/chats) én de teller op het
// menu (pulse). Klacht eigenaar 2 dec 2026: "de badge toont een getal dat nooit weggaat".
// De teller telde e-mails van bekende klanten mee waar in de lijst geen regel bij stond
// (dus niets om te openen), en gesprekken voorbij de eerste 200. Nu is de teller per
// definitie het aantal regels met een groene teller in deze lijst.
// zonderWacht: het "wacht op antwoord"-label overslaan (de teller heeft het niet nodig).
// Voorbeeldregel voor een bericht zonder tekst (alleen een foto of bestand meegestuurd).
function bijlageVoorbeeld(bijlagen) {
  const n = (bijlagen || []).length;
  if (!n) return '';
  const fotos = bijlagen.every((b) => b && (b.kind === 'image' || /^image\//i.test(String(b.mime || ''))));
  return fotos ? (n === 1 ? 'Foto' : `${n} foto's`) : (n === 1 ? 'Bestand' : `${n} bestanden`);
}
function bouwChatLijst(req, { zonderWacht = false } = {}) {
  verhuisTelMerken(); // markeringen van een nummer dat intussen een klant is: mee naar die klant
  const mijnKlanten = monteurChatKlanten(req); // null = admin/assistent: alles
  const perKlant = new Map(); // customerId -> samenvatting
  // Via welke kanalen loopt elk gesprek (1 dec 2026): icoontjes WhatsApp/e-mail in de lijst.
  const kanalenPer = new Map();
  const noteerKanaal = (sleutel, k) => { let set = kanalenPer.get(sleutel); if (!set) kanalenPer.set(sleutel, (set = new Set())); set.add(k === 'email' ? 'email' : 'whatsapp'); };
  // extra = { kanaal: 'whatsapp'|'email', outboxId?, status?, result? } — voor de vinkjes
  // (✓ / ✓✓ / ◷ / !) en het kanaal-icoon in de lijst (WhatsApp-stijl, 20 okt 2026).
  const bump = (cid, at, body, uitgaand, extra = {}) => {
    if (!cid) return;
    noteerKanaal(cid, extra.kanaal);
    const cur = perKlant.get(cid);
    if (!cur || String(at || '').localeCompare(String(cur.lastAt || '')) > 0 || !cur.lastAt) {
      perKlant.set(cid, { lastAt: at, lastBody: body, lastOut: !!uitgaand, ...extra });
    }
  };
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    if (!o.customerId) continue;
    for (const t of o.thread || []) {
      if (t.channel === 'systeem') continue; // systeemnotities zijn geen gesprek
      bump(o.customerId, t.at, t.body || bijlageVoorbeeld(t.attachments), !!t.outgoing, { kanaal: t.channel === 'email' ? 'email' : 'whatsapp', outboxId: t.outboxId || undefined });
    }
  }
  // Losse berichten -> klant op het GENORMALISEERDE nummer of het exacte e-mailadres (Regel 2).
  const { perNummer, perMail } = chatKlantIndex();
  // ONBEKENDE nummers horen hier óók (7 aug 2026): een klant die het officiële nummer
  // appt heeft nog geen klantrecord (WET regel 5: dat ontstaat pas bij goedkeuren),
  // maar het gesprek moet WEL meteen zichtbaar zijn — anders "verdwijnt" het appje
  // voor de gebruiker in de Inbox. Zo'n gesprek krijgt id "tel:<genormaliseerd nummer>".
  const onbekend = new Map(); // norm nummer -> {naam, lastAt, lastBody, lastOut, aantal}
  const bumpOnbekend = (p, naam, at, body, uitgaand, extra = {}) => {
    const cur = onbekend.get(p) || { naam: '', lastAt: '', lastBody: '', lastOut: false };
    if (naam && !cur.naam) cur.naam = naam;
    if (String(at || '').localeCompare(String(cur.lastAt || '')) > 0) {
      Object.assign(cur, { lastAt: at, lastBody: body, lastOut: !!uitgaand, kanaal: 'whatsapp', outboxId: undefined, status: undefined, result: undefined, ...extra });
    }
    onbekend.set(p, cur);
  };
  // RUIS ERUIT (7 aug 2026). In de lijst stonden systeemmeldingen van WhatsApp zelf
  // ("[e2e_notification]", statusmeldingen) en interne WhatsApp-codes van 15-18 cijfers
  // (LID's) als waren het klanten. Die verdrongen de échte gesprekken en gaven bij
  // versturen "Ongeldig nummer". Een gesprek hoort alleen te bestaan bij een ECHT
  // telefoonnummer (6-13 cijfers, zelfde grens als WET regel 2) en echte tekst.
  const SYSTEEMRUIS = /^\s*\[?(e2e_notification|ciphertext|protocol|revoked|gp2|notification_template|call_log)\b/i;
  const echtNummer = (p) => { const d = String(p).replace(/\D/g, ''); return d.length >= 6 && d.length <= 13; };
  const EMAIL_IN_AFZENDER = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  for (const m of db().messages || []) {
    if (m.skipped || !m.body) continue;
    // LOSSE E-MAIL van een bekende klant (2 dec 2026): nog in de inbox, bij "Geen aanvraag",
    // afgewezen, of een formulier van een terugkerende klant. Die telde wél mee in de teller
    // maar had hier geen regel — er viel dus niets te openen en de teller bleef staan.
    // Zelfde toewijzing als de teller (exact adres, eerste klantrecord wint).
    if (m.channel === 'email') {
      if (m.bounce) continue;
      const em = ((String(m.sender || '').match(EMAIL_IN_AFZENDER) || [''])[0]).toLowerCase();
      const klant = em && perMail.get(em);
      if (klant) bump(klant.id, m.receivedAt, m.body, false, { kanaal: 'email' });
      continue;
    }
    if (m.channel !== 'whatsapp' || m.group) continue;
    if (SYSTEEMRUIS.test(m.body)) continue;
    const p = matchPhone(m.fromPhone || senderPhoneFromText(m.body));
    if (!echtNummer(p)) continue;
    const c = perNummer.get(p);
    if (c) bump(c.id, m.receivedAt, m.body, false, { kanaal: 'whatsapp' });
    else bumpOnbekend(p, m.sender || '', m.receivedAt, m.body, false);
  }
  // Eén keer indexeren i.p.v. per gesprek de hele kaartenlijst doorlopen (punt 21).
  // 28 sep 2026 (audit server#10): de index staat nu vóór de outbox-lus — daar zocht
  // elk wachtrij-item de klant met customers.find (1500 items x 1200 klanten).
  const klantIndex = new Map((db().customers || []).map((c) => [c.id, c]));
  const outboxStatus = new Map();
  for (const ob of db().outbox || []) {
    if (ob.group && ob.group !== '__klant_dm__') continue;
    outboxStatus.set(ob.id, { status: ob.status, result: ob.lastResult || '' });
    const obTel = matchPhone(ob.phone || '');
    const c = (ob.customerId && klantIndex.get(ob.customerId)) || perNummer.get(obTel);
    const extra = { kanaal: 'whatsapp', outboxId: ob.id, status: ob.status, result: ob.lastResult || '' };
    const obTekst = ob.text || ob.toonTekst || bijlageVoorbeeld(ob.toonMedia || ob.media);
    if (c) bump(c.id, ob.createdAt, obTekst, true, extra);
    else if (echtNummer(obTel)) bumpOnbekend(obTel, '', ob.createdAt, obTekst, true, extra);
  }
  // Losse uitgaande e-mails (via Berichten verstuurd aan een klant zonder kaart).
  for (const mu of db().mailUit || []) bump(mu.customerId, mu.at, mu.body || bijlageVoorbeeld(mu.attachments), true, { kanaal: 'email' });
  // Vinkje van het LAATSTE bericht (alleen als wij het stuurden), zoals in WhatsApp:
  // wachtrij ◷ · verstuurd ✓ · afgeleverd ✓✓ · gelezen ✓✓ (blauw) · mislukt ! · e-mail.
  const vinkjeVan = (v) => {
    if (!v.lastOut) return '';
    if (v.kanaal === 'email') return 'mail';
    const st = v.status ? v : (v.outboxId && outboxStatus.get(v.outboxId)) || {};
    if (st.status === 'failed') return 'mislukt';
    if (st.status === 'queued') return 'wachtrij';
    if (/gelezen/i.test(st.result || '')) return 'gelezen';
    if (/afgeleverd/i.test(st.result || '')) return 'afgeleverd';
    if (st.status === 'sent') return 'verstuurd';
    return '';
  };
  // "Wacht op antwoord" (zelfde regels als het blok op Start, zonder de 2-uursgrens):
  // de klant had het laatste woord en er is nog niet menselijk gereageerd.
  const wachtend = new Set();
  if (!mijnKlanten && !zonderWacht) { try { for (const w of onbeantwoordeGesprekken(0)) wachtend.add(w.chatId); } catch { /* lijst blijft gewoon werken */ } }
  const uit = [];
  const vast = chatMerken(req, '_chatVast');
  const handOngelezen = chatMerken(req, '_chatOngelezen');
  // Vastgepind / met de hand op ongelezen: bij elke regel dezelfde drie velden.
  const merken = (cid, teller) => ({
    unread: Math.max(teller || 0, handOngelezen[cid] ? 1 : 0), handOngelezen: !!handOngelezen[cid],
    vast: !!vast[cid], vastAt: vast[cid] ? (merkTijd(vast[cid]) || null) : null,
  });
  // Ongelezen per gesprek op leesmarkering (15 aug) — dekt óók klanten zonder open
  // kaart en onbekende nummers; order.unreadReplies blijft alleen de bord-badge doen.
  const ongelezen = telOngelezenChats(monteurEigenMarks(req));
  const openPerKlant = new Map();
  for (const o of db().orders || []) {
    if (!o.customerId || o.archivedWeek || ['afgerond', 'geannuleerd'].includes(o.status)) continue;
    const cur = openPerKlant.get(o.customerId);
    if (!cur || String(o.updatedAt || o.createdAt || '').localeCompare(String(cur.updatedAt || cur.createdAt || '')) > 0) openPerKlant.set(o.customerId, o);
  }
  for (const [cid, v] of perKlant) {
    if (mijnKlanten && !mijnKlanten.has(cid)) continue; // monteur: alleen eigen klanten
    const c = klantIndex.get(cid);
    if (!c) continue;
    const open = openPerKlant.get(cid);
    uit.push({
      id: cid, name: c.name || 'Onbekende klant', phone: c.phone || '', email: c.email || '',
      lastAt: v.lastAt || '', lastBody: voorbeeldTekst(v.lastBody), lastOut: v.lastOut,
      lastKanaal: v.kanaal || 'whatsapp', kanalen: [...(kanalenPer.get(cid) || [v.kanaal || 'whatsapp'])], lastTick: vinkjeVan(v), wacht: wachtend.has(cid),
      ...merken(cid, ongelezen.get(cid)), orderId: open ? open.id : null, orderTitle: open ? (open.title || '') : '',
    });
  }
  // Onbekende nummers (tel:) niet voor de monteur — dat is lead-verkeer van het team.
  if (!mijnKlanten) for (const [p, v] of onbekend) {
    uit.push({
      id: `tel:${p}`, name: v.naam || `Onbekend nummer ${p}`, phone: p,
      lastAt: v.lastAt || '', lastBody: voorbeeldTekst(v.lastBody), lastOut: v.lastOut,
      lastKanaal: 'whatsapp', kanalen: ['whatsapp'], lastTick: vinkjeVan(v), wacht: wachtend.has(`tel:${p}`),
      ...merken(`tel:${p}`, ongelezen.get(`tel:${p}`)), orderId: null, orderTitle: '', nieuw: true,
    });
  }
  // Vastgepind bovenaan (laatst vastgepind eerst), daarna het nieuwste gesprek eerst. De
  // aanroeper kort pas HIERNA in tot de eerste 200, zodat een vastgepind gesprek nooit wegvalt.
  uit.sort((a, b) => (Number(b.vast) - Number(a.vast))
    || (a.vast ? String(b.vastAt || '').localeCompare(String(a.vastAt || '')) : 0)
    || String(b.lastAt).localeCompare(String(a.lastAt)));
  return uit;
}
app.get('/api/chats', requireRole('admin', 'assistent', 'monteur'), (req, res) => {
  res.json(bouwChatLijst(req).slice(0, CHAT_LIJST_MAX));
});

// Gesprek met een ONBEKEND nummer (nog geen klantrecord): de losse berichten van/naar
// dat nummer, zelfde vorm als de klant-historie zodat het scherm er niets van merkt.
app.get('/api/chats/nummer/:phone', requireRole('admin', 'assistent'), (req, res) => {
  const p = matchPhone(req.params.phone || '');
  if (p.length < 6) return res.status(400).json({ error: 'Ongeldig nummer' });
  const items = [];
  for (const m of db().messages || []) {
    if (m.channel !== 'whatsapp' || m.group || m.skipped || !m.body) continue;
    if (/^\s*\[?(e2e_notification|ciphertext|protocol|revoked|gp2)\b/i.test(m.body)) continue;
    if (matchPhone(m.fromPhone || senderPhoneFromText(m.body)) !== p) continue;
    items.push({ id: m.id, channel: 'whatsapp', sender: m.sender, body: m.body, at: m.receivedAt, attachments: m.attachments || [], standalone: true });
  }
  const klantItems = (db().outbox || []).filter((ob) => (!ob.group || ob.group === '__klant_dm__') && matchPhone(ob.phone || '') === p);
  const ids = new Set(klantItems.map((ob) => ob.id));
  for (const ob of klantItems) {
    // Opnieuw verstuurd (knop "Opnieuw proberen"): het nieuwe bericht neemt de plaats in.
    if (ob.opnieuwAls && ids.has(ob.opnieuwAls)) continue;
    const rij = { id: ob.id, channel: 'whatsapp', outgoing: true, sender: ob.by || '', body: ob.text || ob.toonTekst || '', at: ob.createdAt, attachments: [], standalone: true };
    plakWachtrijStatus(rij, ob, true);
    rij.door = doorVan(rij, rij._by);
    delete rij._by;
    items.push(rij);
  }
  items.sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
  const deel = items.slice(-historieLimiet(req.query.limit));
  res.json({ customer: { id: `tel:${p}`, name: `Onbekend nummer ${p}`, phone: p, email: '' }, items: deel, total: items.length, meer: items.length > deel.length });
});

// Versturen naar een onbekend nummer. Er wordt BEWUST geen klantrecord aangemaakt
// (WET regel 5: dat gebeurt pas als een mens de aanvraag in de Inbox goedkeurt) —
// het bericht gaat gewoon de beveiligde wachtrij in.
app.post('/api/chats/nummer/:phone/send', requireRole('admin', 'assistent'), (req, res) => {
  const p = matchPhone(req.params.phone || '');
  const digits = p.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 13) return res.status(400).json({ error: 'Ongeldig nummer' });
  const text = String(req.body?.text || '').trim();
  const teLang = chatTekstTeLang(text, 'whatsapp');
  if (teLang) return res.status(400).json({ error: teLang });
  const gelezen = leesChatBijlagen(req.body?.bijlagen, 'whatsapp');
  if (gelezen.error) return res.status(gelezen.status).json({ error: gelezen.error });
  const bijlagen = gelezen.bijlagen;
  if (!text && !bijlagen.length) return res.status(400).json({ error: 'Typ eerst een bericht' });
  const sjLang = chatSjabloonTeLang(text, bijlagen, p);
  if (sjLang) return res.status(400).json({ error: sjLang });
  const item = {
    id: id('out'), kind: 'whatsapp_customer', phone: p, group: '__klant_dm__',
    text, status: 'queued', createdAt: now(), by: `chat (${req.user.name})`,
    ...(bijlagen.length ? { media: bijlagenAlsMedia(bijlagen), chatBijlage: true } : {}),
  };
  db().outbox = db().outbox || [];
  db().outbox.unshift(item);
  if (db().outbox.length > 1000) db().outbox.length = 1000;
  logActivity(req.user.name, 'WhatsApp-bericht via Berichten (onbekend nummer)', `${p}: ${(text || bijlageOmschrijving(bijlagen)).slice(0, 60)}`);
  saveSoon();
  // "paused" alleen melden als dit bericht ook écht blijft liggen: met de officiële
  // route aan gaat een klant-DM gewoon uit, ook al staat de bridge-noodrem aan.
  res.json({ ok: true, id: item.id, paused: false, nietVerstuurbaar: klantWhatsappBlokkade(), orderId: null });
});

// MONTEUR IN BERICHTEN (15 aug, verzoek eigenaar): een monteur mag het scherm nu wél
// gebruiken, maar ziet en beantwoordt UITSLUITEND klanten van zijn eigen opdrachten
// (zelfde AVG-grens als het klantdossier). Onbekende nummers (tel:) blijven voor
// admin/assistent — daar zit lead-verkeer in dat niet bij één monteur hoort.
function monteurChatKlanten(req) {
  if (req.user.role !== 'monteur') return null; // null = alles mag
  // ALLEEN LOPENDE opdrachten (16 aug, melding eigenaar): met álle kaarten erbij zag
  // een monteur de gesprekshistorie van maanden aan oude klussen — de halve
  // bedrijfsgeschiedenis. Nu telt een klant alleen mee zolang er een OPEN kaart van
  // déze monteur is; is de klus afgerond of gearchiveerd, dan verdwijnt het gesprek
  // vanzelf weer uit zijn lijst.
  // Afgeronde klussen blijven nog 14 dagen zichtbaar (punt 5): dan kan hij bij het
  // factureren nog even teruglezen wat er met de klant is afgesproken.
  const recent = Date.now() - 14 * 86400000;
  return new Set((db().orders || [])
    .filter((o) => o.monteurId && o.monteurId === req.user.monteurId && o.customerId
      && !o.archivedWeek
      && (!['afgerond', 'geannuleerd'].includes(o.status) || new Date(o.updatedAt || o.createdAt || 0).getTime() > recent))
    .map((o) => o.customerId));
}

// Versturen: kanaalbewust (15 aug). Een gesprek dat via E-MAIL liep mag nooit stiekem
// een WhatsApp-appje worden (en andersom kiest de gebruiker bewust). kanaal 'whatsapp'
// (default) = beveiligde wachtrij; kanaal 'email' = échte reply via SMTP met threading
// (zelfde aanpak als Beantwoorden op de kaart), gelogd op de nieuwste kaart van de
// klant — of, als die er niet is, in db().mailUit zodat het gesprek compleet blijft.
app.post('/api/chats/:id/send', requireRole('admin', 'assistent', 'monteur'), async (req, res) => {
  const customer = db().customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Klant niet gevonden' });
  const mijnKlanten = monteurChatKlanten(req);
  if (mijnKlanten && !mijnKlanten.has(customer.id)) return res.status(403).json({ error: 'Geen toegang tot deze klant' });
  // MONTEUR = MEELEZEN, NIET VRIJ TYPEN (16 aug, besluit eigenaar): klantcommunicatie
  // in eigen woorden blijft bij admin/assistent. De monteur verstuurt alleen de vaste
  // berichten via de kaart-knoppen (Onderweg, Factuur/Offerte, Review) — die routes
  // hebben hun eigen rechten en vaste teksten.
  if (req.user.role === 'monteur') {
    return res.status(403).json({ error: 'Meelezen mag; zelf berichten typen loopt via kantoor. Versturen kan met de vaste knoppen op de kaart: Onderweg, Factuur/Offerte of Review.' });
  }
  const text = String(req.body?.text || '').trim();
  const kanaal = req.body?.kanaal === 'email' ? 'email' : 'whatsapp';
  const teLang = chatTekstTeLang(text, kanaal);
  if (teLang) return res.status(400).json({ error: teLang });
  // Foto of PDF mee (2 dec 2026): eerst geüpload via POST /api/chats/bijlage, hier alleen de
  // bestandsnaam. Met een bijlage mag de tekst leeg zijn.
  const gelezen = leesChatBijlagen(req.body?.bijlagen, kanaal);
  if (gelezen.error) return res.status(gelezen.status).json({ error: gelezen.error });
  const bijlagen = gelezen.bijlagen;
  if (!text && !bijlagen.length) return res.status(400).json({ error: 'Typ eerst een bericht' });
  const nieuwsteKaart = (statusFilter) => (db().orders || [])
    .filter((o) => o.customerId === customer.id && (!statusFilter || (!o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status))))
    .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')))[0];
  if (kanaal === 'email') {
    if (!smtpConfigured()) return res.status(503).json({ error: 'E-mail versturen is nog niet ingesteld (SMTP).' });
    const to = String(customer.email || '').trim();
    if (!to || !/@/.test(to)) return res.status(400).json({ error: 'Deze klant heeft geen e-mailadres. Vul dat eerst in bij de klantgegevens, of kies WhatsApp.' });
    // Threading: antwoord op het laatste inkomende bericht van dit adres (exacte match).
    const toAddr = to.toLowerCase();
    const EMAIL_RE_SENDER = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    let lastIn = null;
    const msgsAll = db().messages || [];
    for (let i = msgsAll.length - 1; i >= 0; i--) {
      const m = msgsAll[i];
      // !externalId: een websiteformulier-lead heeft geen Message-ID en kan dus niet
      // threaden — dan door naar het eerstvolgende bericht dat dat wél kan.
      if (m.channel !== 'email' || !m.externalId) continue;
      const em = ((String(m.sender || '').match(EMAIL_RE_SENDER) || [''])[0]).toLowerCase();
      if (em && em === toAddr) { lastIn = m; break; }
    }
    const subject = lastIn?.subject
      ? (/^\s*(re|antw)\s*:/i.test(lastIn.subject) ? lastIn.subject : `Re: ${lastIn.subject}`)
      : 'Bericht van Key service 24/7';
    const sig = getEmailSignature(afzenderVan(req));
    const mailTekst = sig ? (text ? `${text}\n\n${sig}` : sig) : text;
    try {
      const sent = await sendMail({
        to, subject, text: mailTekst, inReplyTo: lastIn?.externalId || undefined, afzender: afzenderVan(req),
        // Vanaf schijf (nodemailer leest het bestand zelf in stukjes): geen kopie in het geheugen.
        ...(bijlagen.length ? { attachments: bijlagen.map((b) => ({ filename: b.filename, path: path.join(UPLOAD_DIR, b.file), contentType: b.mime })) } : {}),
      });
      appendSentMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER || '', to, subject, text: mailTekst }).catch(() => {});
      // Eerst de nieuwste OPEN kaart (daar wacht de klant), pas anders een gesloten —
      // anders belandt het antwoord op een afgeronde kaart terwijl de open kaart op
      // het bord de "klant reageerde"-melding houdt (review-audit 15 aug).
      const kaart = nieuwsteKaart(true) || nieuwsteKaart(false);
      if (kaart) {
        kaart.thread = kaart.thread || [];
        kaart.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: `${req.user.name} (Keyservice)`, subject, body: text, at: now(), messageId: sent?.messageId || undefined, sentTo: to, ...(bijlagen.length ? { attachments: bijlagenVoorGesprek(bijlagen) } : {}) });
        kaart.lastReplyAt = now();
        kaart.customerReplied = false;
        kaart.unreadReplies = 0;
        kaart.updatedAt = now();
      } else {
        db().mailUit = db().mailUit || [];
        db().mailUit.push({ id: id('mu'), customerId: customer.id, to, subject, body: text, at: now(), by: req.user.name, messageId: sent?.messageId || undefined, ...(bijlagen.length ? { attachments: bijlagenVoorGesprek(bijlagen) } : {}) });
        if (db().mailUit.length > 500) db().mailUit.splice(0, db().mailUit.length - 500);
      }
      logActivity(req.user.name, 'e-mail via Berichten', `${customer.name || to}: ${(text || bijlageOmschrijving(bijlagen)).slice(0, 60)}`);
      saveSoon();
      return res.json({ ok: true, kanaal: 'email', orderId: kaart ? kaart.id : null });
    } catch (e) {
      return res.status(500).json({ error: `E-mail versturen mislukt: ${String(e.message || '').slice(0, 140)}` });
    }
  }
  const phoneRaw = String(customer.phone || '').trim();
  const digits = phoneRaw.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 13) {
    return res.status(400).json({ error: 'Deze klant heeft geen geldig telefoonnummer. Vul eerst een 06-nummer in bij de klantgegevens, of kies E-mail.' });
  }
  const sjLang = chatSjabloonTeLang(text, bijlagen, phoneRaw);
  if (sjLang) return res.status(400).json({ error: sjLang });
  const open = nieuwsteKaart(true);
  const item = {
    id: id('out'), kind: 'whatsapp_customer', phone: phoneRaw, group: '__klant_dm__',
    text, customerId: customer.id, orderId: open ? open.id : undefined,
    // threaded: dit bericht staat óók als thread-notitie op de kaart; de historie toont
    // dan die notitie (met status erbij geplakt) i.p.v. het wachtrij-item dubbel.
    threaded: !!open,
    status: 'queued', createdAt: now(), by: `chat (${req.user.name})`,
    ...(bijlagen.length ? { media: bijlagenAlsMedia(bijlagen), chatBijlage: true } : {}),
  };
  db().outbox = db().outbox || [];
  db().outbox.unshift(item);
  if (db().outbox.length > 1000) db().outbox.length = 1000;
  if (open) {
    open.thread = open.thread || [];
    open.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: req.user.name, body: text, at: now(), outboxId: item.id, ...(bijlagen.length ? { attachments: bijlagenVoorGesprek(bijlagen) } : {}) });
    open.updatedAt = now();
  }
  logActivity(req.user.name, 'WhatsApp-bericht via Berichten', `${customer.name || phoneRaw}: ${(text || bijlageOmschrijving(bijlagen)).slice(0, 60)}`);
  saveSoon();
  res.json({ ok: true, id: item.id, paused: false, nietVerstuurbaar: klantWhatsappBlokkade(), orderId: open ? open.id : null });
});

// Gesprek gelezen: zet de leesmarkering van dít gesprek (customerId of "tel:<nummer>")
// en haalt de "nieuw bericht"-tellers van de kaarten van deze klant weg. saveSoon (niet
// quiet): de badge moet óók bij collega's direct verdwijnen; de anti-knipper-guards
// zorgen dat schermen zonder échte wijziging niet hertekenen.
app.post('/api/chats/:id/read', requireRole('admin', 'assistent', 'monteur'), (req, res) => {
  const chatId = String(req.params.id || '');
  const mijnKlanten = monteurChatKlanten(req);
  if (mijnKlanten && !mijnKlanten.has(chatId)) return res.status(403).json({ error: 'Geen toegang tot deze klant' });
  // MONTEUR leest voor ZICHZELF (review-audit 15 aug): zijn klik mag de badge van de
  // assistente niet wegvegen. Eigen markering per monteur; team-markering en de
  // bord-tellers (unreadReplies) blijven dan onaangeraakt.
  // Markeringen ouder dan de vloer van de teller (30 dagen) doen niets meer en gaan weg.
  // Voorheen: "de oudste boven de 400" — daarmee kon een gesprek dat je vorige week had
  // gelezen weer als ongelezen oplichten (2 dec 2026).
  const grens = Date.now() - CHAT_VLOER_DAGEN * 86400000;
  wijzigChatMerken(req, '_chatGelezen', (kaart) => {
    kaart[chatId] = now();
    for (const [k, v] of Object.entries(kaart)) if (k !== chatId && !(new Date(v || 0).getTime() >= grens)) delete kaart[k];
  });
  // Geopend = de markering "met de hand op ongelezen" is klaar.
  if (chatMerken(req, '_chatOngelezen')[chatId]) wijzigChatMerken(req, '_chatOngelezen', (kaart) => { delete kaart[chatId]; });
  if (req.user.role === 'monteur') {
    saveSoon();
    return res.json({ ok: true, cleared: 0 });
  }
  let n = 0;
  for (const o of db().orders || []) {
    if (o.customerId !== chatId) continue;
    if (o.unreadReplies || o.customerReplied) { o.unreadReplies = 0; o.customerReplied = false; n++; }
  }
  saveSoon();
  res.json({ ok: true, cleared: n });
});

// Eigen leesmarkeringen van deze monteur (of null voor admin/assistent).
function monteurEigenMarks(req) {
  if (req.user.role !== 'monteur') return null;
  return (db().settings._chatGelezenMonteur || {})[monteurSleutel(req)] || {};
}

// ---------- FOTO OF PDF MEESTUREN VANUIT BERICHTEN (2 dec 2026) ----------
// Twee stappen: (1) het bestand uploaden (hieronder) en (2) de bestandsnaam meegeven aan de
// gewone verstuurroute. Versturen loopt dus langs dezelfde wachtrij en hetzelfde officiële
// nummer als elk ander klantbericht — er bestaat geen tweede verzendpad.
// Alleen wat WhatsApp als foto of document aanneemt: JPG en PNG (hooguit 5 MB) en PDF.
const CHAT_BIJLAGE_SOORTEN = { 'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'application/pdf': ['pdf'] };
const CHAT_FOTO_MAX_BYTES = 5 * 1024 * 1024;
const CHAT_PDF_MAX_BYTES = 25 * 1024 * 1024;
const CHAT_MAIL_MAX_BYTES = 20 * 1024 * 1024;
const CHAT_BIJLAGEN_MAX = 3;
const CHAT_SOORT_TEKST = 'Alleen een foto (JPG of PNG) of een PDF kan worden meegestuurd.';
const chatBijlageGrens = (mime) => (mime === 'application/pdf' ? CHAT_PDF_MAX_BYTES : CHAT_FOTO_MAX_BYTES);
const chatTeGrootTekst = (mime) => (mime === 'application/pdf'
  ? 'Deze PDF is te groot. Een PDF mag hooguit 25 MB zijn.'
  : 'Deze foto is te groot. Een foto mag hooguit 5 MB zijn — maak hem kleiner en probeer opnieuw.');
const chatBestandPast = (file, mime) => (CHAT_BIJLAGE_SOORTEN[mime] || []).includes(String(file).split('.').pop().toLowerCase());
// TE LANG = WEIGEREN, NIET AFKAPPEN (2 dec 2026): een bericht boven de grens werd stil ingekort
// en het scherm wiste daarna de tekst — de rest was zonder melding weg. Nu blijft de tekst in
// het typveld staan en zegt de melding wat er aan de hand is.
const CHAT_WA_MAX_TEKENS = 4000;
const CHAT_MAIL_MAX_TEKENS = 50000;
function chatTekstTeLang(text, kanaal) {
  const n = String(text || '').length;
  if (kanaal === 'email') return n > CHAT_MAIL_MAX_TEKENS ? `Deze e-mail is te lang (${n} tekens, hooguit ${CHAT_MAIL_MAX_TEKENS}). Kort hem in of stuur de tekst als PDF-bijlage mee. Er is niets verstuurd.` : '';
  return n > CHAT_WA_MAX_TEKENS ? `Dit bericht is te lang voor WhatsApp (${n} tekens, hooguit ${CHAT_WA_MAX_TEKENS}). Kort het in of verdeel het over twee berichten. Er is niets verstuurd.` : '';
}
// Is het bestand ECHT wat het zegt te zijn? (eerste bytes: JPG, PNG of PDF). Een ander bestand
// met de naam .jpg kwam anders als kapotte "foto" bij de klant aan.
function inhoudPastBijSoort(file, mime) {
  let b; let n = 0;
  try {
    const fd = fs.openSync(path.join(UPLOAD_DIR, String(file)), 'r');
    try { b = Buffer.alloc(1024); n = fs.readSync(fd, b, 0, 1024, 0); } finally { fs.closeSync(fd); }
  } catch { return false; }
  // PDF: de kop mag (zoals elke PDF-lezer het doet) ergens in de eerste 1024 bytes staan —
  // sommige scanners zetten er een paar tekens vóór.
  if (mime === 'application/pdf') return b.subarray(0, n).indexOf('%PDF-') !== -1;
  if (mime === 'image/jpeg') return b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF;
  if (mime === 'image/png') return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47;
  return false;
}
const CHAT_INHOUD_TEKST = 'Dit bestand is geen echte JPG, PNG of PDF (de naam klopt niet met de inhoud). Sla het opnieuw op als JPG, PNG of PDF en probeer het nog eens.';
const bijlageOmschrijving = (bijlagen) => (bijlagen.length ? `[${bijlagen.map((b) => b.filename).join(', ')}]` : '');
/**
 * De bijlagen uit een verstuurverzoek nalopen. Het scherm geeft alleen { file, filename, mime };
 * alles wat telt (bestaat het, welk soort, hoe groot) kijkt de server zelf na, en het adres
 * van het bestand wordt hier opnieuw opgebouwd — nooit overgenomen uit het verzoek.
 * @returns {{bijlagen: Array}|{status:number, error:string}}
 */
function leesChatBijlagen(lijst, kanaal) {
  if (lijst === undefined || lijst === null) return { bijlagen: [] };
  if (!Array.isArray(lijst)) return { status: 400, error: 'De bijlagen zijn niet goed meegestuurd. Probeer het opnieuw.' };
  if (lijst.length > CHAT_BIJLAGEN_MAX) return { status: 400, error: `Er kunnen hooguit ${CHAT_BIJLAGEN_MAX} bestanden tegelijk mee. Stuur de rest in een volgend bericht.` };
  const uit = [];
  let totaal = 0;
  for (const b of lijst) {
    const file = String((b && b.file) || '');
    const mime = String((b && b.mime) || '').toLowerCase();
    if (!/^att_[a-zA-Z0-9_.]+$/.test(file) || !fileExists(file)) return { status: 400, error: 'Een van de bestanden is niet (meer) op de server gevonden. Voeg het opnieuw toe.' };
    if (!CHAT_BIJLAGE_SOORTEN[mime] || !chatBestandPast(file, mime)) return { status: 400, error: CHAT_SOORT_TEKST };
    if (!inhoudPastBijSoort(file, mime)) return { status: 400, error: CHAT_INHOUD_TEKST };
    const size = fileSize(file);
    if (!size) return { status: 400, error: 'Een van de bestanden is leeg. Voeg het opnieuw toe.' };
    if (size > chatBijlageGrens(mime)) return { status: 413, error: chatTeGrootTekst(mime) };
    totaal += size;
    if (uit.some((x) => x.file === file)) continue; // twee keer hetzelfde bestand = één keer
    const filename = String((b && b.filename) || '').replace(/[\r\n"/\\]/g, '').trim().slice(0, 200) || (mime === 'application/pdf' ? 'document.pdf' : mime === 'image/png' ? 'foto.png' : 'foto.jpg');
    uit.push({ file, filename, mime, size });
  }
  if (kanaal === 'email' && totaal > CHAT_MAIL_MAX_BYTES) return { status: 413, error: 'Samen zijn deze bestanden te groot voor een e-mail (hooguit 20 MB). Stuur ze in losse e-mails.' };
  return { bijlagen: uit };
}
// Vorm op het wachtrij-item (zoals de factuur-PDF) en vorm in het gesprek (zoals elke bijlage).
const bijlagenAlsMedia = (bijlagen) => bijlagen.map((b) => ({ url: `/uploads/${b.file}`, name: b.filename, filename: b.filename, mime: b.mime, file: b.file }));
const bijlagenVoorGesprek = (bijlagen) => bijlagen.map((b) => ({ id: id('att'), file: b.file, url: `/uploads/${b.file}`, mime: b.mime, kind: kindFor(b.mime), filename: b.filename, size: b.size, at: now() }));

// Stap 1: het bestand zelf als body (Content-Type = het bestandstype, ?filename=…). In stukjes
// naar schijf, zoals de ruwe upload bij een opdracht. Er wordt hier nog NIETS verstuurd.
app.post('/api/chats/bijlage', requireRole('admin', 'assistent'), async (req, res) => {
  const mime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!CHAT_BIJLAGE_SOORTEN[mime]) return res.status(400).json({ error: CHAT_SOORT_TEKST });
  const grens = chatBijlageGrens(mime);
  if (Number(req.headers['content-length'] || 0) > grens) return res.status(413).json({ error: chatTeGrootTekst(mime) });
  const filename = String(req.query.filename || '').replace(/[\r\n"/\\]/g, '').trim().slice(0, 200)
    || (mime === 'application/pdf' ? 'document.pdf' : mime === 'image/png' ? 'foto.png' : 'foto.jpg');
  let saved;
  try { saved = await saveStream(req, { mime, filename }); }
  catch (e) {
    if (e.code === 'TE_GROOT') return res.status(413).json({ error: chatTeGrootTekst(mime) });
    throw e;
  }
  if (!saved) return res.status(400).json({ error: 'Geen bestand ontvangen' });
  const weg = () => { if (!saved.hergebruikt) verwijderBestandenAlsOngebruikt([saved.file]); };
  // Zonder Content-Length (verzonden in stukjes) blijkt de grootte pas achteraf.
  if (saved.size > grens) { weg(); return res.status(413).json({ error: chatTeGrootTekst(mime) }); }
  // Dezelfde inhoud stond er al onder een ander soort bestand: dan kan WhatsApp er niets mee.
  if (!chatBestandPast(saved.file, mime)) { weg(); return res.status(400).json({ error: 'Dit bestand kan zo niet worden meegestuurd. Sla het opnieuw op als JPG, PNG of PDF en probeer het nog eens.' }); }
  if (!inhoudPastBijSoort(saved.file, mime)) { weg(); return res.status(400).json({ error: CHAT_INHOUD_TEKST }); }
  res.json({ bijlage: { file: saved.file, filename: saved.filename, mime, size: saved.size, url: saved.url, kind: saved.kind } });
});

// ---------- OPNIEUW PROBEREN (2 dec 2026) ----------
// Een klantbericht dat mislukte (storing bij Meta, te lang in de wachtrij, het officiële nummer
// stond even uit) kan met één klik opnieuw. VASTE AFSPRAKEN:
//  - er komt een NIEUW bericht in de gewone wachtrij (officiële nummer); het oude blijft staan
//    met een verwijzing. Nooit het oude terugzetten: dat is ouder dan 24 uur en zou meteen
//    weer vervallen.
//  - alleen wat nog NIET is afgeleverd gaat mee (tekst al aangekomen = alleen de bijlage).
//  - niet bij: dubbel, ingetrokken, een definitieve weigering van WhatsApp, een ongeldig
//    nummer, of een factuur/offerte (die verstuur je opnieuw vanuit de factuur, anders klopt
//    de status van de factuur niet meer).
//  - een AUTOMATISCH bericht (herinnering, bevestiging, opvolging) alleen zolang de aanleiding
//    nog klopt (opnieuwAchterhaald): geen offerte-herinnering na een akkoord, geen
//    betaalherinnering na betaling, geen bevestiging van een afspraak die is verzet.
// Eén functie beslist; het scherm krijgt dezelfde uitkomst als `opnieuwKan` bij het bericht.

// IS DIT BERICHT NOG VAN TOEPASSING? Een mislukt automatisch bericht blijft dagen in het
// gesprek staan; intussen kan de klant akkoord zijn gegaan, betaald hebben of de afspraak
// verzet. De verzendfuncties controleren dat zelf, maar "Opnieuw proberen" verstuurt de oude
// tekst — dus hier dezelfde vragen, per soort bericht. Geeft de reden terug (gewone taal) of ''.
// Een door een mens getypt bericht (Berichten, snel antwoord, testbericht) is nooit achterhaald.
const MENS_GETYPT = /^(chat|snel antwoord|testbericht)\s*\(/i;
function opnieuwAchterhaald(it) {
  const by = String(it.by || '');
  if (MENS_GETYPT.test(by)) return '';
  const soort = /^onderweg\s*\(/i.test(by) ? 'onderweg' : by;
  const order = it.orderId ? (db().orders || []).find((o) => o.id === it.orderId) : null;
  const opdrachtWeg = it.orderId && !order
    ? ((db().trash || []).some((o) => o.id === it.orderId) ? 'de opdracht staat in de prullenbak' : 'de opdracht bestaat niet meer') : '';
  const dicht = order && order.status === 'afgerond' ? 'de opdracht is al afgerond'
    : order && order.status === 'geannuleerd' ? 'de opdracht is geannuleerd' : '';
  const inv = it.invoiceRef ? (db().invoices || []).find((i) => i.id === it.invoiceRef) : null;
  const sinds = String(it.createdAt || '');
  // Kwam er NA dit bericht al een nieuwer bericht van hetzelfde soort voor dezelfde offerte,
  // factuur of opdracht (anders: hetzelfde nummer)? Dan is dát het bericht dat telt.
  const tel = matchPhone(it.phone || '');
  const nieuwer = (soorten) => (db().outbox || []).some((x) => x && x.id !== it.id && x.group === '__klant_dm__'
    && soorten.includes(x.by) && String(x.createdAt || '') > sinds
    && (it.invoiceRef ? x.invoiceRef === it.invoiceRef : it.orderId ? x.orderId === it.orderId : matchPhone(x.phone || '') === tel));
  const NIEUWER = 'er is daarna al een nieuwer bericht hierover klaargezet';
  const afspraakMs = order && order.appointmentAt ? new Date(order.appointmentAt).getTime() : NaN;
  switch (soort) {
    case 'offerte-opvolging':
      if (!inv) return 'de offerte bestaat niet meer';
      if (inv.status === 'goedgekeurd') return 'de klant is al akkoord met de offerte';
      if (inv.status !== 'verzonden') return 'de offerte staat niet meer open';
      return nieuwer(['offerte-opvolging']) ? NIEUWER : '';
    case 'betaalherinnering':
      if (!inv) return 'de factuur bestaat niet meer';
      if (inv.status === 'betaald') return 'de factuur is al betaald';
      if (inv.status !== 'verzonden') return 'de factuur staat niet meer open';
      return nieuwer(['betaalherinnering']) ? NIEUWER : '';
    case 'follow-up':
      if (opdrachtWeg || dicht) return opdrachtWeg || dicht;
      if (order && ((appointmentStatusKey() && order.status === appointmentStatusKey()) || afspraakMs > Date.now())) return 'er staat al een afspraak';
      if (order && order.lastCustomerReplyAt && String(order.lastCustomerReplyAt) > sinds) return 'de klant heeft intussen gereageerd';
      return nieuwer(['follow-up', 'offerte-opvolging']) ? NIEUWER : '';
    case 'afspraakbevestiging':
    case 'afspraakherinnering':
      if (opdrachtWeg || dicht) return opdrachtWeg || dicht;
      if (!order || !order.appointmentAt || Number.isNaN(afspraakMs)) return 'de afspraak is vervallen';
      if (afspraakMs <= Date.now()) return 'de afspraak is al geweest';
      if (it.afspraakAt && !zelfdeTijd(it.afspraakAt, order.appointmentAt)) return 'de afspraak is intussen verzet';
      return nieuwer(soort === 'afspraakherinnering' ? ['afspraakbevestiging', 'afspraak-annulering', 'afspraakherinnering'] : ['afspraakbevestiging', 'afspraak-annulering']) ? 'er is daarna al een nieuwer bericht over deze afspraak klaargezet' : '';
    case 'afspraak-annulering':
      if (order && order.status !== 'geannuleerd' && afspraakMs > Date.now()) return 'er staat intussen weer een afspraak';
      return nieuwer(['afspraakbevestiging', 'afspraak-annulering']) ? 'er is daarna al een nieuwer bericht over deze afspraak klaargezet' : '';
    case 'review-verzoek':
      if (opdrachtWeg) return opdrachtWeg;
      if (order && order.status === 'geannuleerd') return 'de opdracht is geannuleerd';
      return nieuwer(['review-verzoek']) ? NIEUWER : '';
    case 'ontvangstbevestiging':
      if (opdrachtWeg || dicht) return opdrachtWeg || dicht;
      return nieuwer(['ontvangstbevestiging']) ? NIEUWER : '';
    case 'onderweg':
      return opdrachtWeg || dicht;
    default: // een ander automatisch bericht: in elk geval niet als de opdracht weg is of er al een nieuwer staat
      return opdrachtWeg || (by && nieuwer([by]) ? NIEUWER : '');
  }
}
function opnieuwWeigering(it) {
  if (!it) return { status: 404, error: 'Dit bericht staat niet meer in de wachtrij. Typ het opnieuw.' };
  if (it.group && it.group !== '__klant_dm__') return { status: 400, error: 'Alleen een bericht aan een klant kan hier opnieuw worden verstuurd.' };
  if (it.opnieuwAls) return { status: 409, error: 'Dit bericht is al opnieuw verstuurd.' };
  if (it.status === 'queued') return { status: 409, error: 'Dit bericht staat al klaar om te worden verstuurd.' };
  if (it.status !== 'failed') return { status: 409, error: 'Dit bericht is niet mislukt; opnieuw versturen is niet nodig.' };
  const reden = String(it.lastResult || '');
  if (it.dubbel || /^dubbel\b/i.test(reden)) return { status: 409, error: 'Dit bericht was dubbel: hetzelfde bericht stond al klaar voor deze klant. Het wordt niet nog een keer verstuurd.' };
  if (it.ingetrokken || /^ingetrokken/i.test(reden)) return { status: 409, error: 'Dit bericht is ingetrokken omdat het niet meer nodig was. Het wordt niet alsnog verstuurd.' };
  if (/^(niet bezorgd:|sjabloon geweigerd:)/i.test(reden)) return { status: 409, error: 'WhatsApp heeft dit bericht definitief geweigerd. Opnieuw proberen helpt niet: bel de klant of stuur een e-mail.' };
  const cijfers = String(it.phone || '').replace(/\D/g, '');
  if (/^geen geldig telefoonnummer/i.test(reden) || cijfers.length < 6 || cijfers.length > 13) return { status: 400, error: 'Bij dit bericht staat geen geldig telefoonnummer. Vul een 06-nummer in bij de klant en typ het bericht opnieuw.' };
  if (it.invoiceId) return { status: 409, error: 'Dit bericht hoort bij een factuur of offerte. Verstuur die opnieuw vanuit de factuur zelf, dan klopt de status van de factuur ook.' };
  const achterhaald = opnieuwAchterhaald(it);
  if (achterhaald) return { status: 409, error: `Dit bericht is niet meer van toepassing: ${achterhaald}. Het wordt niet alsnog verstuurd.` };
  if ((it.cloudTekstKlaar || !it.text) && !(it.media || []).slice(Number(it.cloudMediaKlaar) || 0).length) return { status: 409, error: 'Alles van dit bericht was al afgeleverd; er valt niets opnieuw te versturen.' };
  const blokkade = klantWhatsappBlokkade();
  if (blokkade) return { status: 409, error: blokkade };
  return null;
}
app.post('/api/chats/outbox/:id/opnieuw', requireRole('admin', 'assistent'), (req, res) => {
  // BEWUST zonder await: controleren en vastleggen gebeuren in één adem, dus een dubbele klik
  // vindt bij de tweede aanroep `opnieuwAls` en krijgt 409.
  const oud = (db().outbox || []).find((o) => o.id === req.params.id);
  const nee = opnieuwWeigering(oud);
  if (nee) return res.status(nee.status).json({ error: nee.error });
  const alKlaar = Number(oud.cloudMediaKlaar) || 0;
  const tekstKlaar = !!oud.cloudTekstKlaar;
  const nieuw = {
    id: id('out'), kind: oud.kind || 'whatsapp_customer', phone: oud.phone, group: '__klant_dm__',
    text: tekstKlaar ? '' : (oud.text || ''),
    status: 'queued', createdAt: now(), by: oud.by || '', opnieuwVan: oud.id, opnieuwDoor: req.user.name,
  };
  for (const veld of ['customerId', 'orderId', 'invoiceRef', 'bonLink', 'mediaTerugval', 'chatBijlage', 'afspraakAt']) if (oud[veld] !== undefined) nieuw[veld] = oud[veld];
  const rest = (oud.media || []).slice(alKlaar);
  if (rest.length) nieuw.media = rest;
  // Wat al aankwam gaat niet nog eens mee, maar hoort in het gesprek wel bij dit bericht.
  const toonTekst = (tekstKlaar ? oud.text : '') || oud.toonTekst || '';
  if (toonTekst) nieuw.toonTekst = toonTekst;
  if (oud.toonMedia || alKlaar > 0) nieuw.toonMedia = oud.toonMedia || oud.media;
  // De regel in het gesprek van de opdracht wijst voortaan naar het nieuwe bericht, zodat daar
  // de nieuwe status bij staat. Stond het bericht er zonder koppeling (automatisch bericht),
  // dan de laatste uitgaande regel met dezelfde tekst van dezelfde dag.
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  let gekoppeld = false;
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    for (const t of o.thread || []) if (t.outboxId === oud.id) { t.outboxId = nieuw.id; gekoppeld = true; }
  }
  if (!gekoppeld && oud.orderId) {
    const o = (db().orders || []).find((x) => x.id === oud.orderId);
    const dag = String(oud.createdAt || '').slice(0, 10);
    const regel = o && [...(o.thread || [])].reverse().find((t) => t.outgoing && t.channel === 'whatsapp' && !t.outboxId
      && String(t.at || '').slice(0, 10) === dag && plat(t.body) === plat(oud.text || oud.toonTekst));
    if (regel) { regel.outboxId = nieuw.id; gekoppeld = true; }
  }
  nieuw.threaded = gekoppeld;
  oud.opnieuwAls = nieuw.id;
  oud.opnieuwAt = now();
  db().outbox.unshift(nieuw);
  if (db().outbox.length > 1000) db().outbox.length = 1000;
  logActivity(req.user.name, 'WhatsApp-bericht opnieuw verstuurd', `${oud.phone}: ${(oud.text || oud.toonTekst || bijlageOmschrijving((oud.media || []).map((m) => ({ filename: m.filename || m.name || 'bestand' })))).slice(0, 60)}`);
  saveSoon();
  res.json({ ok: true, id: nieuw.id });
});

// KLANTDOSSIER: alles van één klant op één scherm — gegevens, alle kaarten (ook
// gearchiveerd), alle facturen/offertes en de omzet-totalen. Monteur alleen eigen.
app.get('/api/customers/:id/dossier', requireAuth, (req, res) => {
  const customer = db().customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Klant niet gevonden' });
  if (req.user.role === 'monteur') {
    const mine = db().orders.some((o) => o.customerId === customer.id && o.monteurId && o.monteurId === req.user.monteurId);
    if (!mine) return res.status(403).json({ error: 'Geen toegang tot deze klant' });
  }
  const orders = (db().orders || []).filter((o) => o.customerId === customer.id)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .map((o) => ({ id: o.id, title: o.title, status: o.status, createdAt: o.createdAt, appointmentAt: o.appointmentAt, archivedWeek: o.archivedWeek || null, price: o.price || '' }));
  const invoices = (db().invoices || []).filter((i) => i.customerId === customer.id)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .map((i) => ({ id: i.id, number: i.number, type: i.type, status: i.status, totalIncl: i.totalIncl || 0, createdAt: i.createdAt, sentAt: i.sentAt || null }));
  const paid = invoices.filter((i) => i.type !== 'offerte' && i.status === 'betaald').reduce((s, i) => s + i.totalIncl, 0);
  const open = invoices.filter((i) => i.type !== 'offerte' && i.status === 'verzonden').reduce((s, i) => s + i.totalIncl, 0);
  // Laatste gesprekken (WhatsApp/e-mail) uit alle kaarten van deze klant — zodat je
  // in één oogopslag ziet wat er is besproken, zonder kaarten open te klikken.
  const berichten = [];
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    if (o.customerId !== customer.id) continue;
    for (const t of o.thread || []) {
      if (t.channel === 'systeem') continue;
      berichten.push({
        at: t.at, channel: t.channel, outgoing: !!t.outgoing,
        sender: t.sender || '', subject: t.subject || '',
        body: String(t.body || '').replace(/\s+/g, ' ').slice(0, 180),
        orderId: o.id, orderTitle: o.title || '',
      });
    }
  }
  berichten.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  const laatsteKlus = orders.find((o) => o.status === 'afgerond') || orders[0] || null;
  res.json({
    customer, orders, invoices,
    berichten: berichten.slice(0, 12),
    totals: {
      paid: Math.round(paid * 100) / 100,
      open: Math.round(open * 100) / 100,
      orders: orders.length,
      invoiceCount: invoices.filter((i) => i.type !== 'offerte').length,
      quoteCount: invoices.filter((i) => i.type === 'offerte').length,
      messageCount: berichten.length,
      lastJobAt: laatsteKlus ? (laatsteKlus.createdAt || '') : '',
      customerSince: customer.createdAt || '',
    },
  });
});

// AI-KLANTSAMENVATTING: vat alle kaarten, facturen en gesprekken van één klant samen
// in een paar zinnen (wie is dit, wat is er gedaan, wat staat er open, waar op letten).
// Resultaat wordt op het klantrecord gecachet (aiSummary) en gaat mee in het dossier.
app.post('/api/customers/:id/summary', requireAuth, async (req, res) => {
  const customer = db().customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Klant niet gevonden' });
  if (req.user.role === 'monteur') {
    const mine = db().orders.some((o) => o.customerId === customer.id && o.monteurId && o.monteurId === req.user.monteurId);
    if (!mine) return res.status(403).json({ error: 'Geen toegang tot deze klant' });
  }
  const labels = getStatusLabels();
  const regels = [`KLANT: ${customer.name || 'onbekend'} · tel ${customer.phone || '-'} · ${customer.email || '-'} · ${customer.address || '-'} · klant sinds ${(customer.createdAt || '').slice(0, 10) || 'onbekend'}`];
  const orders = (db().orders || []).filter((o) => o.customerId === customer.id)
    .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  for (const o of orders) {
    regels.push(`KAART #${o.id.slice(-6)} "${(o.title || '').slice(0, 70)}" status=${labels[o.status] || o.status} aangemaakt=${(o.createdAt || '').slice(0, 10)}${o.appointmentAt ? ` afspraak=${o.appointmentAt}` : ''}${o.price ? ` prijs=${o.price}` : ''}`);
    if (o.description) regels.push(`  omschrijving: ${String(o.description).replace(/\s+/g, ' ').slice(0, 220)}`);
    for (const t of (o.thread || []).slice(-15)) {
      if (t.channel === 'systeem') continue;
      regels.push(`  ${(t.at || '').slice(0, 16)} ${t.outgoing ? 'WIJ' : (t.sender || 'klant')}: ${String(t.body || '').replace(/\s+/g, ' ').slice(0, 220)}`);
    }
  }
  for (const i of (db().invoices || []).filter((i) => i.customerId === customer.id)) {
    regels.push(`${i.type === 'offerte' ? 'OFFERTE' : 'FACTUUR'} ${i.number} status=${i.status} bedrag=€${Number(i.totalIncl || 0).toFixed(2)} ${(i.createdAt || '').slice(0, 10)}`);
  }
  try {
    const out = await askAssistant({
      question: 'Vat deze klant samen in maximaal 6 korte zinnen voor een collega die de klant zo aan de telefoon krijgt: wie is het, wat hebben we gedaan (met welke afloop), wat staat er nu nog open (onbeantwoorde vragen, openstaande facturen/offertes, geplande afspraken) en waar moet je op letten. Geen opsomming van alle data — alleen de kern. Sluit af met één regel "Actie:" als er iets moet gebeuren, anders "Actie: geen".',
      messages: [], companyProfile: getCompanyProfile(), dashboard: regels.join('\n').slice(0, 60000),
    });
    if (out.engine === 'demo') return res.status(400).json({ error: 'AI staat niet aan (ANTHROPIC_API_KEY ontbreekt)' });
    customer.aiSummary = { text: out.text, at: now(), by: req.user.name };
    saveSoon();
    logActivity(req.user.name, 'AI-klantsamenvatting', customer.name || customer.id);
    res.json({ ok: true, summary: customer.aiSummary });
  } catch (err) { res.status(500).json({ error: 'Samenvatting mislukt: ' + err.message }); }
});

// SLIMME ZOEKBALK: één zoekveld over klanten, kaarten, facturen/offertes en berichten.
// Monteur ziet alleen eigen kaarten/klanten/facturen en géén losse inbox-berichten.
app.get('/api/search', requireAuth, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (q.length < 2) return res.json({ customers: [], orders: [], invoices: [], messages: [] });
  const qDigits = q.replace(/[^\d]/g, '');
  const zoekTel = qDigits.length >= 6 ? qDigits.replace(/^(\+?31|0031)/, '0') : '';
  // Zonder-spaties-variant erbij, zodat een postcode als "3911AB" ook "3911 AB" vindt.
  const qStrip = q.replace(/\s+/g, '');
  // SNELLER ZOEKEN (28 sep 2026, audit server#6): voorheen werd per bericht elk veld
  // naar kleine letters gezet, nog eens zonder spaties gekopieerd, en van de hele
  // tekst alle cijfers aan elkaar geplakt — over ALLE 12.000 berichten, bij elke
  // toetsaanslag (70-230 ms waarin de hele server stilstond). Nu één voorgebouwde
  // reguliere expressie per zoekopdracht (hoofdletterongevoelig, spaties tussen de
  // tekens toegestaan = precies "zonder spaties bevat"), zonder kopieën.
  const esc = (c) => c.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
  const tekstRe = new RegExp([...qStrip].map(esc).join('\\s*'), 'i');
  const hit = (...velden) => velden.some((v) => v && tekstRe.test(String(v)));
  // Telefoon: alleen cijfers met gangbare scheidingstekens ertussen (spatie, -, ., (, ),
  // /) — niet meer ALLE cijfers van een bericht aan elkaar (huisnummer + postcode +
  // bedrag gaven valse treffers). Een nummer dat met 0 begint matcht ook +31/0031.
  const SEP = '[\\s\\-.()/]*';
  const telRe = zoekTel ? new RegExp((zoekTel.startsWith('0')
    ? `(?:0|31|0031)${SEP}${[...zoekTel.slice(1)].join(SEP)}`
    : [...zoekTel].join(SEP))) : null;
  const telHit = (v) => !!telRe && !!v && telRe.test(String(v));
  const monteur = req.user.role === 'monteur';
  const mijnKaart = (o) => !monteur || (o.monteurId && o.monteurId === req.user.monteurId);
  const maps = buildMaps();
  const labels = getStatusLabels();

  const mijnKlantIds = monteur
    ? new Set(db().orders.filter((o) => mijnKaart(o)).map((o) => o.customerId)) : null;
  // Adressen van de kaarten per klant: zoeken op plaats/postcode werkt ook als het
  // klantrecord zelf geen adres heeft (WhatsApp/DRS-leads).
  const adresPerKlant = new Map();
  for (const o of db().orders || []) {
    const a = (o.intake || {}).address;
    if (!o.customerId || !a) continue;
    adresPerKlant.set(o.customerId, `${adresPerKlant.get(o.customerId) || ''} ${a}`);
  }
  const customers = (db().customers || [])
    .filter((c) => (!mijnKlantIds || mijnKlantIds.has(c.id))
      && (hit(c.name, c.email, c.address, c.notes, adresPerKlant.get(c.id)) || telHit(c.phone)))
    .slice(0, 8).map((c) => ({ id: c.id, name: c.name || 'Onbekende klant', phone: c.phone || '', address: c.address || '' }));

  const orders = (db().orders || [])
    .filter((o) => mijnKaart(o) && (hit(o.title, o.description, (o.intake || {}).address, (maps.customers.get(o.customerId) || {}).name) || telHit((o.intake || {}).phone) || o.id.toLowerCase().endsWith(q)))
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .slice(0, 10).map((o) => ({ id: o.id, title: o.title || '', status: labels[o.status] || o.status, customer: (maps.customers.get(o.customerId) || {}).name || '', archived: !!o.archivedWeek, updatedAt: o.updatedAt || o.createdAt || '' }));

  const invoices = (db().invoices || [])
    .filter((i) => (!monteur || canTouchInvoice(req, i)) && (hit(i.number, (maps.customers.get(i.customerId) || {}).name)))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, 8).map((i) => ({ id: i.id, number: i.number, type: i.type || 'factuur', status: i.status, totalIncl: i.totalIncl || 0, customer: (maps.customers.get(i.customerId) || {}).name || '' }));

  // Berichten staan chronologisch (oudste eerst): van nieuw naar oud lopen en stoppen
  // zodra er ruim genoeg treffers zijn. Bewust 30 i.p.v. 8 verzamelen en daarna op
  // datum sorteren — een bericht dat niet precies op volgorde staat (bv. teruggezet
  // uit het archief) valt zo niet stil weg.
  const berichtTreffers = [];
  if (!monteur) {
    const msgs = db().messages || [];
    for (let i = msgs.length - 1; i >= 0 && berichtTreffers.length < 30; i--) {
      const m = msgs[i];
      if (!m.bounce && (hit(m.body, m.sender, m.subject, m.group) || telHit(m.body))) berichtTreffers.push(m);
    }
  }
  const messages = berichtTreffers
    .sort((a, b) => String(b.receivedAt || '').localeCompare(String(a.receivedAt || '')))
    .slice(0, 8).map((m) => ({ id: m.id, at: m.receivedAt, sender: m.sender || '', group: m.group || '', channel: m.channel || '', snippet: String(m.body || '').replace(/\s+/g, ' ').slice(0, 110), full: String(m.body || '').slice(0, 2000) }));

  res.json({ customers, orders, invoices, messages });
});

// ---------- KLANTIMPORT (CSV / Excel) ----------
// Stap 1: bestand uploaden -> voorbeeld + automatisch herkende kolommen terug.
// Stap 2: importeren met de (eventueel aangepaste) kolomkeuze. Dedupe op de harde
// identificatoren (e-mail exact / telefoon genormaliseerd): bestaande klanten
// worden NOOIT overschreven — alleen lege velden aangevuld (Regel 3).
const _imports = new Map(); // importId -> { headers, rows, at } (kwartier geldig)
function pruneImports() { const cut = Date.now() - 15 * 60000; for (const [k, v] of _imports) if (v.at < cut) _imports.delete(k); }
function parseCsvBuffer(buf) {
  const text = buf.toString('utf8').replace(/^﻿/, '');
  const firstLine = text.slice(0, text.indexOf('\n') + 1 || text.length);
  const delim = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = []; let cell = ''; let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; }
      else cell += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => String(c).trim())) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); if (row.some((c) => String(c).trim())) rows.push(row); }
  return rows;
}
const IMPORT_FIELD_PATTERNS = {
  name: /^(naam|name|klant(naam)?|contact(persoon)?|full ?name|voor.*achternaam)/i,
  phone: /(telefoon|phone|^tel$|^tel\b|mobiel|gsm|mobile|06)/i,
  email: /mail/i,
  address: /(adres|address|straat|street)/i,
  postcode: /(postcode|zip|postal)/i,
  city: /(plaats|woonplaats|city|stad)/i,
  notes: /(notitie|opmerking|note|comment|memo)/i,
};
function guessMapping(headers, rows) {
  const mapping = {};
  headers.forEach((h, idx) => {
    for (const [field, re] of Object.entries(IMPORT_FIELD_PATTERNS)) {
      if (mapping[field] === undefined && re.test(String(h || '').trim())) { mapping[field] = idx; return; }
    }
  });
  // Inhoud-vangnet als de koppen niks zeggen: kolom vol e-mailadressen/06-nummers.
  const sample = rows.slice(0, 20);
  headers.forEach((h, idx) => {
    const vals = sample.map((r) => String(r[idx] || '').trim()).filter(Boolean);
    if (!vals.length) return;
    if (mapping.email === undefined && vals.filter((v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)).length > vals.length / 2) mapping.email = idx;
    if (mapping.phone === undefined && vals.filter((v) => /^[+\d][\d\s()-]{7,}$/.test(v)).length > vals.length / 2) mapping.phone = idx;
  });
  return mapping;
}
app.post('/api/customers/import-preview', requirePerm('customers'), async (req, res) => {
  pruneImports();
  const parsed = await parseMultipartRaw(req, 15 * 1024 * 1024);
  if (!parsed.file) return res.status(400).json({ error: 'Geen bestand ontvangen. Kies een .csv- of Excel-bestand.' });
  let rows = [];
  try {
    if (/\.(xlsx|xls|ods)$/i.test(parsed.filename) || /spreadsheet|excel|officedocument/.test(parsed.mime)) {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(parsed.file, { type: 'buffer' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' })
        .map((r) => r.map((c) => String(c ?? '').trim()))
        .filter((r) => r.some((c) => c));
    } else {
      rows = parseCsvBuffer(parsed.file);
    }
  } catch (e) {
    return res.status(400).json({ error: 'Bestand niet leesbaar als CSV/Excel: ' + e.message });
  }
  if (rows.length < 2) return res.status(400).json({ error: 'Te weinig rijen gevonden (verwacht: een kop-rij + klanten).' });
  if (rows.length > 5001) return res.status(400).json({ error: `Te veel rijen (${rows.length - 1}). Splits het bestand op in delen van max 5000 klanten.` });
  const headers = rows[0].map((h) => String(h || '').trim());
  const dataRows = rows.slice(1);
  const importId = id('imp');
  _imports.set(importId, { headers, rows: dataRows, at: Date.now() });
  res.json({ importId, headers, sample: dataRows.slice(0, 5), total: dataRows.length, mapping: guessMapping(headers, dataRows) });
});
app.post('/api/customers/import', requirePerm('customers'), (req, res) => {
  pruneImports();
  const st = _imports.get(String(req.body?.importId || ''));
  if (!st) return res.status(400).json({ error: 'Upload verlopen — kies het bestand opnieuw.' });
  const map = req.body?.mapping || {};
  const col = (r, f) => { const i = Number(map[f]); return Number.isInteger(i) && i >= 0 ? String(r[i] || '').trim() : ''; };
  if (!Object.values(map).some((v) => Number.isInteger(Number(v)) && Number(v) >= 0)) {
    return res.status(400).json({ error: 'Kies minimaal één kolom (bv. Naam).' });
  }
  let added = 0; let filled = 0; let dup = 0; let empty = 0;
  for (const r of st.rows) {
    const name = col(r, 'name');
    const phone = col(r, 'phone');
    const email = col(r, 'email').toLowerCase();
    const address = [col(r, 'address'), [col(r, 'postcode'), col(r, 'city')].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const notes = col(r, 'notes');
    if (!name && !phone && !email) { empty++; continue; }
    const existing = findCustomerStrong({ phone, email });
    if (existing) {
      // Nooit overschrijven — alleen gaten aanvullen (Regel 3).
      let touched = false;
      if (!existing.phone && phone) { existing.phone = phone; touched = true; }
      if (!existing.email && email) { existing.email = email; touched = true; }
      if (!existing.address && address) { existing.address = address; touched = true; }
      if (!existing.notes && notes) { existing.notes = notes; touched = true; }
      if (touched) filled++; else dup++;
      continue;
    }
    db().customers.push({
      id: id('cust'), name: name || 'Onbekende klant', phone, email, address,
      type: 'klant', source: 'import', notes, createdAt: now(),
    });
    added++;
  }
  _imports.delete(String(req.body.importId));
  save();
  logActivity(req.user.name, 'klanten geïmporteerd', `${added} nieuw, ${filled} aangevuld, ${dup} dubbel, ${empty} leeg overgeslagen`);
  res.json({ ok: true, added, filled, dup, empty, total: st.rows.length });
});
// Eén ruw bestand uit een multipart-upload lezen (voor de klantimport).
function parseMultipartRaw(req, maxBytes) {
  return new Promise((resolve) => {
    const out = { file: null, filename: '', mime: '' };
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(out); } };
    let bb;
    try { bb = Busboy({ headers: req.headers, limits: { files: 1, fields: 5, fileSize: maxBytes } }); }
    catch { return resolve(out); }
    bb.on('file', (fname, stream, info) => {
      out.filename = (info && info.filename) || '';
      out.mime = String((info && info.mimeType) || '').toLowerCase();
      const chunks = [];
      let truncated = false;
      stream.on('data', (c) => chunks.push(c));
      stream.on('limit', () => { truncated = true; });
      stream.on('end', () => { out.file = truncated ? null : Buffer.concat(chunks); });
    });
    bb.on('finish', finish);
    bb.on('error', finish);
    req.pipe(bb);
  });
}

app.post('/api/customers', requirePerm('customers'), (req, res) => {
  const { name, phone, email, address, type, notes } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Naam verplicht' });
  const c = {
    id: id('cust'), name, phone: phone || '', email: email || '',
    address: address || '', type: type || 'lead', source: 'handmatig',
    notes: notes || '', createdAt: now(),
  };
  db().customers.push(c);
  logActivity(req.user.name, 'klant toegevoegd', name);
  saveSoon();
  res.json(c);
});

// MONTEUR mag contactgegevens bijwerken van klanten van ZIJN EIGEN opdrachten
// (17 aug, verzoek eigenaar): hij kon geen e-mailadres toevoegen om een factuur te
// sturen ("Geen rechten voor deze functie"). Geen vol 'customers'-recht nodig —
// dat zou hem álle klanten laten beheren. Zelfde AVG-grens als het dossier.
app.patch('/api/customers/:id', requireAuth, (req, res) => {
  const magAlles = can(req.user, 'customers');
  if (!magAlles) {
    const vanEigenOpdracht = req.user.role === 'monteur'
      && db().orders.some((o) => o.customerId === req.params.id && o.monteurId && o.monteurId === req.user.monteurId);
    if (!vanEigenOpdracht) return res.status(403).json({ error: 'Geen rechten voor deze functie — vraag de beheerder' });
  }
  const c = db().customers.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Niet gevonden' });
  const oudAdres = String(c.address || '').trim();
  const oudeMail = String(c.email || '').trim().toLowerCase();
  for (const k of ['name', 'phone', 'email', 'address', 'type', 'notes']) {
    if (k in (req.body || {})) c[k] = req.body[k];
  }
  // Nieuw e-mailadres = nieuwe kans: de markering "kwam eerder terug" hoort bij het oude adres.
  if (String(c.email || '').trim().toLowerCase() !== oudeMail) delete c.emailBounceAt;
  if ('campaignOptOut' in (req.body || {})) {
    const wil = !!req.body.campaignOptOut;
    if (wil && !c.campaignOptOut) { c.campaignOptOutAt = now(); c.campaignOptOutVia = 'kantoor'; }
    if (!wil) { delete c.campaignOptOutAt; delete c.campaignOptOutVia; }
    c.campaignOptOut = wil;
  }
  // ADRES VAN DE LOPENDE OPDRACHT VOLGT EEN VERBETERING (23 nov 2026). Elke opdracht draagt
  // zijn eigen adres (order.intake.address): dat gaat naar de monteur en staat als
  // reparatielocatie op de factuur. Verbetert iemand het klantadres — de monteur doet dat
  // op zijn kaart — en was het adres van een LOPENDE opdracht letterlijk het oude
  // klantadres, dan was het geen apart werkadres en gaat het mee. Een afwijkend werkadres
  // en afgehandelde opdrachten blijven zoals ze waren. updatedAt blijft staan (het
  // zelfde-moment-venster meet daarop).
  const nieuwAdres = String(c.address || '').trim();
  let adresMee = 0;
  if (oudAdres && nieuwAdres && nieuwAdres !== oudAdres) {
    for (const o of db().orders) {
      if (o.customerId !== c.id || o.deletedAt || o.archivedWeek || ['afgerond', 'geannuleerd'].includes(o.status)) continue;
      if (o.intake && String(o.intake.address || '').trim().toLowerCase() === oudAdres.toLowerCase()) { o.intake.address = nieuwAdres; adresMee++; }
    }
  }
  logActivity(req.user.name, 'klantgegevens bijgewerkt', `${c.name || c.id}${adresMee ? ` — adres ook op ${adresMee} lopende opdracht${adresMee === 1 ? '' : 'en'}` : ''}`);
  saveSoon();
  res.json(c);
});

// ---------- CAMPAGNES (stap 3, nov 2026): doelgroep op vaste regels, AI stelt voor, mens beslist ----------
// Alles in server/campagnes.js. Kantoor (beheerder + assistente); bedragen alleen met het recht Cijfers.
const campagneOf404 = (req, res) => { const c = campagnes.vindCampagne(req.params.id); if (!c) res.status(404).json({ error: 'Campagne niet gevonden' }); return c; };
const campagneFout = (res, e) => res.status(e.status || 500).json({ error: e.message || 'Er ging iets mis' });
// AAN/UIT (27 nov 2026): op de live-site staan Campagnes uit tot de beheerder ze zelf aanzet.
// Deze drie routes werken ook als Campagnes uit staan (anders kan hij ze nooit aanzetten).
const campagneStand = () => ({ aan: campagnes.campagnesAan(), kanVersturen: smtpConfigured() && !TEST, testomgeving: TEST });
app.get('/api/campagnes/stand', requireRole('admin'), (req, res) => res.json(campagneStand()));
app.post('/api/campagnes/aan', requireRole('admin'), (req, res) => {
  if (typeof req.body?.aan !== 'boolean') return res.status(400).json({ error: 'Geef aan of Campagnes aan of uit moeten.' });
  campagnes.zetCampagnesAan(req.body.aan, req.user);
  res.json({ ok: true, ...campagneStand() });
});
// Proefmail aan jezelf: een voorbeeld van een opgemaakte campagnemail, zodat de beheerder ziet
// hoe hij bij een klant aankomt vóór hij Campagnes aanzet. Gaat alleen naar het opgegeven adres.
app.post('/api/campagnes/proefmail', requireRole('admin'), async (req, res) => {
  const naar = String(req.body?.naar || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(naar)) return res.status(400).json({ error: 'Vul een geldig e-mailadres in.' });
  if (!smtpConfigured() || TEST) return res.status(503).json({ error: TEST ? 'De testomgeving verstuurt geen e-mail. Op de live-site werkt de proefmail wel.' : 'E-mail versturen (SMTP) is nog niet ingesteld.' });
  const sj = SJABLONEN.find((x) => x.key === (isSjabloon(req.body?.sjabloon) && req.body.sjabloon !== 'tekst' ? req.body.sjabloon : 'schuifpui'));
  try {
    const proef = { id: '', onderwerp: sj.onderwerp, tekst: sj.tekst, opmaak: { sjabloon: sj.key } };
    const m = campagnes.mailVoor(proef, { naam: String(req.user.name || 'klant').split(' ')[0], plaats: '' });
    await sendMail({ to: naar, subject: `[PROEF] ${sj.onderwerp}`, text: m.text + '\n\n(Dit is een proefmail aan uzelf. Er is niets naar klanten verstuurd. Onder een echte mail staat een afmeldlink.)', html: m.html || '', attachments: m.attachments || [], afzender: afzenderVan(req) });
    logActivity(req.user.name, 'campagne-proefmail verstuurd', naar);
    res.json({ ok: true, naar });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// Staan Campagnes uit, dan weigert elke andere campagne-route (ook voor wie het adres kent).
app.use('/api/campagnes', (req, res, next) => {
  if (campagnes.campagnesAan()) return next();
  res.status(403).json({ error: 'Campagnes staan nog uit. De beheerder zet ze aan in Instellingen → Berichten aan klanten → E-mailcampagnes.', uit: true });
});
// Alleen in de eigen test: de maandelijkse onderhoudsronde nu draaien, met "vandaag" een aantal
// dagen vooruit (opdrachten zijn via de routes niet terug te dateren).
if (process.env.CAMPAGNE_TEST === '1' && demoLoginToegestaan()) {
  app.post('/api/campagnes/onderhoud-ronde', requireRole('admin'), (req, res) => {
    const r = campagnes.maakOnderhoudConcept({ force: true, nu: new Date(Date.now() + (Number(req.body?.dagenVooruit) || 0) * 86400000) });
    res.json({ ...r, concept: r.concept ? campagnes.campagneUitvoer(r.concept) : undefined });
  });
}
app.get('/api/campagnes', requireRole('admin', 'assistent'), (req, res) => {
  const inst = campagnes.campagneInstellingen();
  const feiten = campagnes.alleFeiten();
  const metGeld = can(req.user, 'finance');
  res.json({
    campagnes: (db().campagnes || []).slice(0, 100).map((c) => ({ ...campagnes.campagneUitvoer(c), resultaat: ['verstuurd', 'gestopt', 'bezig'].includes(c.status) ? campagnes.campagneResultaat(c, { metGeld }) : null })),
    doelgroepen: campagnes.DOELGROEPEN.map((d) => ({ key: d.key, naam: d.naam, uitleg: d.uitleg, param: d.param || '', standaard: d.standaard || {} })),
    telling: campagnes.doelgroepTelling(feiten, { rustDagen: inst.rustDagen }),
    instellingen: inst, vandaagVerstuurd: campagnes.vandaagVerstuurd(),
    // Opmaak: de vaste sjablonen (met hun standaardteksten) en wat er onder de mail komt te staan.
    sjablonen: SJABLONEN.map((x) => ({ key: x.key, naam: x.naam, uitleg: x.uitleg, kleur: x.kleur || '', kop: x.kop || '', onderwerp: x.onderwerp || '', tekst: x.tekst || '', knopTekst: x.knopTekst || '', knopSoort: x.knopSoort || '' })),
    bedrijf: campagnes.bedrijfVoorMail(),
    kanVersturen: smtpConfigured() && !TEST, testomgeving: TEST, aiAan: aiMode() === 'ai',
  });
});
app.post('/api/campagnes', requireRole('admin', 'assistent'), (req, res) => {
  res.json(campagnes.campagneUitvoer(campagnes.maakCampagne(req.body || {}, req.user)));
});
// VOORSTELLEN: de AI kijkt naar de TELLINGEN (geen klantgegevens), het seizoen en wat eerder is
// verstuurd. Is de AI niet bereikbaar, dan komen de voorstellen uit de vaste regels — de knop
// levert dus altijd iets op. Een voorstel is nog geen campagne: een mens maakt er een concept van.
app.post('/api/campagnes/voorstellen', requireRole('admin', 'assistent'), async (req, res) => {
  const inst = campagnes.campagneInstellingen();
  const telling = campagnes.doelgroepTelling(campagnes.alleFeiten(), { rustDagen: inst.rustDagen });
  const maand = Number(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }).slice(5, 7));
  const eerdere = (db().campagnes || []).filter((c) => ['verstuurd', 'gestopt'].includes(c.status)).slice(0, 12).map((c) => {
    const r = campagnes.campagneResultaat(c);
    return { doelgroep: c.doelgroep, onderwerp: c.onderwerp, dagenGeleden: r.dagenGeleden, verstuurd: r.verstuurd, reacties: r.reacties, nieuweOpdrachten: r.opdrachten, afgemeld: r.afgemeld };
  });
  const doelgroepen = campagnes.DOELGROEPEN.map((d) => ({ key: d.key, naam: d.naam, uitleg: d.uitleg }));
  const ai = aiMode() === 'ai' ? await campagneVoorstellenAI({ telling, doelgroepen, maand, eerdere, companyProfile: getCompanyProfile(), sjablonen: SJABLONEN.map((x) => ({ key: x.key, naam: x.naam, uitleg: x.uitleg })) }) : null;
  const ruw = ai ? ai.voorstellen : campagnes.regelVoorstellen(telling, { maand, eerdere });
  // Bij elk voorstel het ECHTE aantal ontvangers volgens de vaste regels (niet wat de AI denkt).
  // Het sjabloon: wat de AI koos (alleen een bestaand), anders wat bij de doelgroep past.
  const voorstellen = ruw.map((v) => ({ ...v, sjabloon: isSjabloon(v.sjabloon) ? v.sjabloon : sjabloonVoorDoelgroep(v.doelgroep), doelgroepNaam: campagnes.doelgroepNaam(v.doelgroep), bereikbaar: campagnes.voorbeeldOntvangers({ doelgroep: v.doelgroep, params: v.params || {} }).ontvangers.length }))
    .filter((v) => v.bereikbaar > 0);
  res.json({ voorstellen, bron: ai ? 'ai' : 'regels', engine: ai ? ai.engine : 'vaste regels', aiAan: aiMode() === 'ai' });
});
app.post('/api/campagnes/ai-tekst', requireRole('admin', 'assistent'), async (req, res) => {
  const b = req.body || {};
  try {
    const sj = campagnes.sjabloonVan(b.opmaak && b.opmaak.sjabloon);
    res.json(await campagneTekstAI({ wens: b.wens, doelgroepNaam: campagnes.doelgroepNaam(b.doelgroep), onderwerp: b.onderwerp, tekst: b.tekst, companyProfile: getCompanyProfile(),
      sjabloon: sj.key === 'tekst' ? null : { naam: sj.naam, kop: (b.opmaak && b.opmaak.kop) || sj.kop, knopTekst: (b.opmaak && b.opmaak.knopTekst) || sj.knopTekst } }));
  } catch (e) { res.status(503).json({ error: e.message }); }
});
app.get('/api/campagnes/:id', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  res.json({ ...campagnes.campagneUitvoer(c, { metOntvangers: true }), resultaat: campagnes.campagneResultaat(c, { metGeld: can(req.user, 'finance') }) });
});
app.patch('/api/campagnes/:id', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try { res.json(campagnes.campagneUitvoer(campagnes.werkCampagneBij(c, req.body || {}))); } catch (e) { campagneFout(res, e); }
});
app.delete('/api/campagnes/:id', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try { campagnes.verwijderCampagne(c); res.json({ ok: true }); } catch (e) { campagneFout(res, e); }
});
// Wie krijgt hem? (verandert niets) — ook bruikbaar met losse keuzes, vóórdat er een concept is.
app.post('/api/campagnes/voorbeeld', requireRole('admin', 'assistent'), (req, res) => {
  const b = req.body || {};
  const v = campagnes.voorbeeldOntvangers({ doelgroep: campagnes.isDoelgroep(b.doelgroep) ? b.doelgroep : 'alle', params: b.params || {} });
  res.json({ doelgroep: v.doelgroep, params: v.params, inGroep: v.inGroep, aantal: v.ontvangers.length, afgevallen: v.afgevallen, ontvangers: v.ontvangers.slice(0, 300).map((o) => ({ naam: o.naam, email: o.email, plaats: o.plaats })) });
});
app.post('/api/campagnes/:id/test', requireRole('admin', 'assistent'), async (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  const naar = String(req.body?.naar || '').trim();
  if (!naar) return res.status(400).json({ error: 'Vul een e-mailadres in voor de testmail.' });
  if (!c.onderwerp || !c.tekst) return res.status(400).json({ error: 'Vul eerst een onderwerp en een bericht in.' });
  if (!smtpConfigured() || TEST) return res.status(503).json({ error: TEST ? 'De testomgeving verstuurt geen e-mail. Op de live-site werkt de testmail wel.' : 'E-mail versturen (SMTP) is nog niet ingesteld.' });
  try {
    const m = campagnes.mailVoor(c, { naam: 'Voorbeeldklant', plaats: 'Voorbeeldstad' });
    await sendMail({ to: naar, subject: `[TEST] ${c.onderwerp}`, text: m.text + '\n\n(Dit is een testmail. Onder de echte mail staat een afmeldlink.)', html: m.html || '', attachments: m.attachments || [], afzender: afzenderVan(req) });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// OPMAAK (26 nov 2026): voorbeeld van de mail zoals de klant hem ziet, en de eigen foto bovenaan.
app.post('/api/campagnes/voorbeeld-html', requireRole('admin', 'assistent'), (req, res) => {
  const b = req.body || {};
  const c = b.id ? campagnes.vindCampagne(String(b.id)) : null;
  const proef = { id: c ? c.id : 'nieuw', onderwerp: String(b.onderwerp || '').slice(0, 200), tekst: String(b.tekst || '').slice(0, 8000), opmaak: b.opmaak, foto: c ? c.foto : null };
  const m = campagnes.mailVoor(proef, { naam: 'Voorbeeldklant', plaats: 'Voorbeeldstad' }, { voorbeeld: true });
  res.json({ html: m.html || '', tekst: m.text });
});
app.post('/api/campagnes/:id/foto', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try {
    const ruw = String(req.body?.dataBase64 || '').replace(/^data:[^,]*,/, '');
    campagnes.zetFoto(c, Buffer.from(ruw, 'base64'), req.body?.mime);
    res.json(campagnes.campagneUitvoer(c));
  } catch (e) { campagneFout(res, e); }
});
app.get('/api/campagnes/:id/foto', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  const pad = campagnes.fotoPad(c);
  if (!pad || !fs.existsSync(pad)) return res.status(404).json({ error: 'Geen foto' });
  res.set('Cache-Control', 'private, max-age=3600'); res.type(c.foto.mime || 'image/jpeg'); res.sendFile(pad);
});
app.delete('/api/campagnes/:id/foto', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try { campagnes.haalFotoWeg(c); res.json(campagnes.campagneUitvoer(c)); } catch (e) { campagneFout(res, e); }
});
// VERSTUREN OF INPLANNEN: het enige moment waarop een campagne "aan" gaat — een klik van een mens.
app.post('/api/campagnes/:id/start', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try {
    campagnes.startCampagne(c, { op: req.body?.op || null, gebruiker: req.user, verwacht: req.body && req.body.verwacht != null ? req.body.verwacht : null });
    // Meteen de eerste reeks (anders wacht hij tot de volgende minuut); de rest volgt vanzelf.
    if (c.status === 'bezig') campagnes.runCampagnes().catch((e) => console.error('[campagnes]', e.message));
    res.json(campagnes.campagneUitvoer(c));
  } catch (e) { campagneFout(res, e); }
});
// De volgende reeks nu versturen (zelfde vangrails: alleen overdag, dagmaximum, tussenpozen).
app.post('/api/campagnes/ronde', requireRole('admin', 'assistent'), async (req, res) => {
  res.json(await campagnes.runCampagnes());
});
app.post('/api/campagnes/:id/:actie(pauze|hervat|stop|concept)', requireRole('admin', 'assistent'), (req, res) => {
  const c = campagneOf404(req, res); if (!c) return;
  try {
    const a = req.params.actie;
    if (a === 'pauze') campagnes.pauzeerCampagne(c); else if (a === 'hervat') campagnes.hervatCampagne(c); else if (a === 'stop') campagnes.stopCampagne(c, req.user); else campagnes.naarConcept(c);
    res.json(campagnes.campagneUitvoer(c));
  } catch (e) { campagneFout(res, e); }
});
app.post('/api/campagnes/instellingen', requireRole('admin'), (req, res) => {
  const b = req.body || {}; const invoer = {};
  for (const k of ['rustDagen', 'perDag', 'whatsapp']) if (b[k] !== undefined) invoer[k] = b[k];
  res.json(campagnes.zetCampagneInstellingen(invoer));
});
// AFMELDEN via de link onder de mail: geen login, ondertekende link. De link OPENEN meldt nog
// niemand af — mailprogramma's en virusscanners openen links in een mail vaak uit zichzelf, en
// dan zou een klant zijn afgemeld zonder dat hij iets deed. De klant bevestigt met één knop.
const afmeldPagina = (titel, tekst, knop = '') => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titel}</title><style>body{font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f6f7f9;color:#1b2330;margin:0;padding:40px 20px}main{max-width:460px;margin:0 auto;background:#fff;border:1px solid #e1e5eb;border-radius:12px;padding:28px}h1{font-size:20px;margin:0 0 10px}p{margin:0;line-height:1.5;color:#4a5466}button{margin-top:18px;font:inherit;font-weight:600;color:#fff;background:#1f4e9c;border:0;border-radius:8px;padding:12px 20px;cursor:pointer}a.knop{display:inline-block;margin-top:18px;font-weight:600;color:#fff;background:#1f4e9c;border-radius:8px;padding:12px 20px;text-decoration:none}</style></head><body><main><h1>${titel}</h1><p>${tekst}</p>${knop}</main></body></html>`;
const afmeldKop = (res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow'); res.set('Referrer-Policy', 'no-referrer'); res.set('Cache-Control', 'no-store');
  res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'");
};
const afmeldGeldig = (req) => /^[\w-]{3,80}$/.test(String(req.params.id || '')) && /^[0-9a-f]{24}$/.test(String(req.params.sig || ''));
const AFMELD_FOUT = ['Deze link werkt niet', 'De afmeldlink is niet geldig of niet compleet. Antwoord op de e-mail met het woord "afmelden", dan regelen wij het voor u.'];
// KLIKTELLER (27 nov 2026): de knop in een campagnemail komt hier langs. De klik wordt bij die
// ontvanger genoteerd en de klant gaat meteen door naar het echte doel (bellen, WhatsApp, mail
// of de website). Geen inlog; de link is ondertekend. Werkt ook als Campagnes later uit staan.
// Knop "aanvraag" in een voorbeeld-, test- of proefmail (er is dan geen klant): uitleg.
app.get('/k/proef', (req, res) => {
  afmeldKop(res);
  res.send(afmeldPagina('Dit is een proef', 'Bij een echte klant opent deze knop een korte pagina: "Ja, neem contact met mij op". Tikt de klant daarop, dan staat er in het CRM een nieuwe opdracht klaar met zijn gegevens en de campagne als bron. In deze proefmail gebeurt er niets.'));
});
app.all('/k/:cid/:kid/:sig', express.urlencoded({ extended: false, limit: '8kb' }), (req, res) => {
  afmeldKop(res);
  const geldig = /^[\w-]{3,80}$/.test(String(req.params.cid || '')) && /^[\w-]{3,80}$/.test(String(req.params.kid || '')) && /^[0-9a-f]{24}$/.test(String(req.params.sig || ''));
  // Alleen in de eigen test: doen alsof de klik een minuut later komt (anders 61 s wachten).
  // ('dag' = twee dagen later, voor "de klant tikt later nog eens op de knop".)
  const later = process.env.CAMPAGNE_TEST === '1' && demoLoginToegestaan() && req.get('x-test-later') ? (req.get('x-test-later') === 'dag' ? 2 * 86400000 : 61000) : 0;
  const r = geldig ? campagnes.registreerKlik(String(req.params.cid), String(req.params.kid), String(req.params.sig), { methode: req.method, agent: req.get('user-agent') || '', nu: Date.now() + later }) : null;
  // KNOP "AANVRAAG" (28 nov 2026): de link openen toont een korte bevestigingspagina; pas de knop
  // daarop (POST) zet de aanvraag als opdracht in het CRM.
  if (r && r.soort === 'aanvraag') {
    const pad = `/k/${encodeURIComponent(req.params.cid)}/${encodeURIComponent(req.params.kid)}/${req.params.sig}`;
    const bedankt = () => afmeldPagina('Bedankt, wij nemen contact met u op', `Uw aanvraag is bij ons binnen. Wij bellen of mailen u zo snel mogelijk om een afspraak te maken.${r.bedrijf.telefoon ? ` Liever zelf bellen? ${escHtml(r.bedrijf.telefoon)}.` : ''}`);
    if (req.method === 'POST') {
      const uit = campagnes.maakCampagneAanvraag(String(req.params.cid), String(req.params.kid), String(req.params.sig), { opmerking: req.body && req.body.opmerking, nu: Date.now() + later });
      if (!uit) return res.status(404).send(afmeldPagina('Deze link werkt niet', 'De link is niet geldig of niet compleet. Antwoord op de e-mail, dan helpen wij u verder.'));
      if (!uit.bestaand) sendPush({ title: 'Aanvraag via campagne', body: `${uit.klant.name || 'Een klant'} vroeg via "${uit.campagne.naam}" om contact. Er staat een nieuwe opdracht klaar.`, url: `/?open=${uit.order.id}`, tag: `cmp-aanvraag-${uit.order.id}` }).catch(() => {});
      return res.send(bedankt());
    }
    if (req.method !== 'GET') return res.status(204).end();
    if (r.alAangevraagd) return res.send(bedankt());
    return res.send(afmeldPagina(escHtml(r.kop || r.knopTekst), 'Zullen wij contact met u opnemen om een afspraak te maken? Bevestig dat hieronder. U zit nergens aan vast.',
      `<form method="post" action="${pad}">
        <label style="display:block;margin-top:18px;font-size:14px;color:#4a5466">Wilt u iets doorgeven? (optioneel — bijvoorbeeld wanneer het u past)<textarea name="opmerking" maxlength="600" rows="3" style="display:block;width:100%;box-sizing:border-box;margin-top:6px;font:inherit;padding:10px;border:1px solid #c9d0db;border-radius:8px"></textarea></label>
        <button type="submit" style="width:100%">Ja, neem contact met mij op</button></form>`));
  }
  if (!r || !r.doel) return res.status(r ? 200 : 404).send(afmeldPagina(r ? 'Neem contact met ons op' : 'Deze link werkt niet', r ? `Bel ons op ${escHtml(r.bedrijf.telefoon || '')} of antwoord op de e-mail, dan helpen wij u verder.` : 'De link is niet geldig of niet compleet. Antwoord op de e-mail, dan helpen wij u verder.'));
  if (req.method !== 'GET') return res.status(204).end();
  const doel = escHtml(r.doel);
  res.send(afmeldPagina('Een ogenblik…', 'U wordt doorgestuurd. Gebeurt er niets? Tik dan op de knop.', `<a class="knop" href="${doel}">${escHtml(r.knopTekst)}</a>`).replace('<head>', `<head><meta http-equiv="refresh" content="0;url=${doel}">`));
});
// ---------- OFFERTE ONLINE GOEDKEUREN (27 nov 2026, zie server/offerte-akkoord.js) ----------
// GET toont de offerte met één knop; alleen de knop (POST) keurt goed. Geen inlog; de link is
// ondertekend. Werkt ook als de schakelaar later uit gaat (een verstuurde link blijft geldig).
const AKKOORD_FOUT = ['Deze link werkt niet', 'De link is niet geldig of niet compleet. Reageer op de e-mail of het WhatsApp-bericht, dan helpen wij u verder.'];
const euroTekst = (n) => `€ ${Number(n || 0).toFixed(2).replace('.', ',')}`;
const nlDatumTekst = (d) => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date(d));
function akkoordPaginaVoor(inv, staat, cfg) {
  const kop = `Offerte ${escHtml(inv.number)}`;
  const contact = cfg.phone ? ` of bel ${escHtml(cfg.phone)}` : '';
  if (staat === 'al') return afmeldPagina('Bedankt, u bent akkoord', `U ging op ${escHtml(nlDatumTekst((inv.akkoordKlant && inv.akkoordKlant.at) || inv.acceptedAt || Date.now()))} akkoord met ${kop}. Wij nemen contact met u op om de werkzaamheden in te plannen.`);
  if (staat === 'verlopen') return afmeldPagina(`${kop} is verlopen`, `Deze offerte was geldig tot ${escHtml(nlDatumTekst(geldigTot(inv, cfg.quoteValidDays)))}. Reageer op ons bericht${contact}, dan sturen wij u graag een nieuwe.`);
  if (staat !== 'open') return afmeldPagina(`${kop}`, `Deze offerte kan niet meer online worden goedgekeurd. Reageer op ons bericht${contact}, dan helpen wij u verder.`);
  return afmeldPagina(`${kop} goedkeuren`, `Van ${escHtml(cfg.companyName || 'Key Service 24/7')} · totaal <strong>${escHtml(euroTekst(inv.totalIncl))}</strong> incl. btw · geldig tot ${escHtml(nlDatumTekst(geldigTot(inv, cfg.quoteValidDays)))}.<br><br><a href="/bon/${encodeURIComponent(inv.id)}/${bonSig(inv.id)}/pdf" style="color:#1f4e9c">Bekijk de offerte (PDF)</a>`,
    `<form method="post" action="/akkoord/${encodeURIComponent(inv.id)}/${akkoordSig(inv.id)}">
      <label style="display:block;margin-top:18px;font-size:14px;color:#4a5466">Uw naam (optioneel)<input name="naam" maxlength="80" autocomplete="name" style="display:block;width:100%;box-sizing:border-box;margin-top:6px;font:inherit;padding:10px;border:1px solid #c9d0db;border-radius:8px"></label>
      <button type="submit" style="background:#1a7f4b;width:100%">Ja, ik ga akkoord met deze offerte</button>
      <p style="margin-top:12px;font-size:13px">Vragen of iets aanpassen? Reageer op ons bericht${contact}.</p></form>`);
}
// Een NIEUWE opdracht voor een online goedgekeurde offerte die niet bij een lopende opdracht
// hoort: titel met "Akkoord offerte", klantgegevens, afgesproken werk, bedrag en de offerte-PDF.
async function maakAkkoordOpdracht(inv, { oud = null, customer = {}, naam = '', wie = '' } = {}) {
  const intake = {
    name: String((oud && oud.intake && oud.intake.name) || customer.name || naam || '').slice(0, 120),
    phone: String((oud && oud.intake && oud.intake.phone) || inv.sentToPhone || customer.phone || '').slice(0, 40),
    email: String((oud && oud.intake && oud.intake.email) || customer.email || inv.sentTo || '').slice(0, 120),
    address: String(inv.reparatieAdres || (oud && oud.intake && oud.intake.address) || customer.address || '').slice(0, 200),
  };
  const plaats = campagnes.plaatsUit(intake.address);
  const regels = (inv.lines || []).map((l) => `- ${l.qty || 1}× ${String(l.description || '').trim()}`).filter((r) => r.length > 5);
  const maker = inv.createdById ? (db().users || []).find((u) => u.id === inv.createdById) : null;
  const order = {
    id: id('ord'),
    // Vaste werkafspraak: de titel begint met de plaatsnaam.
    title: `${plaats ? `${plaats} — ` : ''}Akkoord offerte ${inv.number}`.slice(0, 160),
    description: [`De klant ging op ${nlDatumTekst(inv.acceptedAt || Date.now())} online akkoord met offerte ${inv.number}.`, regels.length ? `\nAfgesproken werk:\n${regels.join('\n')}` : '', `\nTotaal: ${euroTekst(inv.totalIncl)} incl. btw.`, inv.note ? `\nOpmerking op de offerte: ${inv.note}` : ''].filter(Boolean).join(''),
    status: normalizeStatus('open'),
    source: 'Offerte akkoord (online)',
    customerId: inv.customerId,
    monteurId: (oud && oud.monteurId) || (maker && maker.role === 'monteur' && maker.monteurId) || null,
    appointmentAt: null, appointmentEndAt: null, price: '', urgent: false, notes: '', messageId: null,
    intake, thread: [], attachments: [],
    ...(oud ? { vervolgOp: oud.id } : {}),
    createdAt: now(), updatedAt: now(), statusSince: now(),
  };
  // De offerte zelf als PDF bij de opdracht (lukt dat niet, dan komt de opdracht er toch).
  try {
    const pdf = await buildInvoicePdf(inv, order, customer);
    const saved = saveBuffer(pdf, { mime: 'application/pdf', filename: `Offerte-${inv.number}.pdf` });
    if (saved) order.attachments = mergeAttachments([], [saved]);
  } catch (e) { console.error('[akkoord-pdf]', e.message); }
  db().orders.push(order);
  inv.orderId = order.id; // de offerte (en het factuur-concept) hoort nu bij deze opdracht
  logActivity('systeem', 'opdracht aangemaakt na online akkoord', `${order.title} — ${wie || naam || customer.name || ''}`);
  return order;
}
// EENMALIG (27 nov 2026): offertes die al online zijn goedgekeurd vóórdat er een opdracht bij
// werd aangemaakt, krijgen die alsnog (alleen van de laatste 30 dagen, alleen zonder lopende
// opdracht). Zo staat ook de eerste proef van de eigenaar gewoon op het bord.
async function akkoordInhaalslag() {
  const s = db().settings; if (s._akkoordKaartV1) return;
  s._akkoordKaartV1 = now();
  let n = 0;
  for (const inv of db().invoices || []) {
    if (inv.type !== 'offerte' || inv.status !== 'goedgekeurd' || !inv.akkoordKlant || !inv.akkoordKlant.at) continue;
    if (Date.now() - new Date(inv.akkoordKlant.at).getTime() > 30 * 86400000) continue;
    const oud = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
    const customer = (db().customers || []).find((c) => c.id === inv.customerId) || {};
    const wie = inv.akkoordKlant.naam || customer.name || 'de klant';
    let order = oud && !oud.deletedAt && !oud.archivedWeek && !['afgerond', 'geannuleerd'].includes(oud.status) ? oud : null;
    if (order && order.offerteAkkoord) continue;
    if (!order) {
      order = await maakAkkoordOpdracht(inv, { oud, customer, naam: inv.akkoordKlant.naam || '', wie });
      const factuur = inv.convertedInvoiceId ? (db().invoices || []).find((x) => x.id === inv.convertedInvoiceId) : null;
      if (factuur && !factuur.orderId) factuur.orderId = order.id;
      order.invoiceId = (factuur && factuur.id) || inv.id;
      order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: false, sender: 'Systeem', body: `${wie} ging online akkoord met offerte ${inv.number} (${euroTekst(inv.totalIncl)} incl. btw). Neem contact op om de afspraak in te plannen.`, at: inv.akkoordKlant.at });
      order.customerReplied = true; order.unreadReplies = 1; order.lastCustomerReplyAt = inv.akkoordKlant.at;
      n++;
    }
    order.offerteAkkoord = { invoiceId: inv.id, nummer: inv.number, at: inv.akkoordKlant.at, naam: inv.akkoordKlant.naam || '' };
  }
  if (n) logActivity('systeem', 'online goedgekeurde offertes alsnog als opdracht gezet', `${n}`);
  saveSoon();
}
// Alleen voor de eigen test (bestaat niet op productie): de eenmalige inhaalslag opnieuw draaien.
if (process.env.AKKOORD_TEST === '1' && demoLoginToegestaan()) {
  app.post('/api/offerte-akkoord/inhaal-test', requireRole('admin'), async (req, res) => {
    delete db().settings._akkoordKaartV1;
    await akkoordInhaalslag();
    res.json({ ok: true });
  });
}
app.get('/akkoord/:id/:sig', (req, res) => {
  afmeldKop(res);
  const inv = akkoordToegang(String(req.params.id), String(req.params.sig));
  if (!inv) return res.status(404).send(afmeldPagina(...AKKOORD_FOUT));
  const cfg = getInvoiceSettings();
  res.send(akkoordPaginaVoor(inv, akkoordStaat(inv, { quoteValidDays: cfg.quoteValidDays }), cfg));
});
app.post('/akkoord/:id/:sig', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res) => {
  afmeldKop(res);
  const inv = akkoordToegang(String(req.params.id), String(req.params.sig));
  if (!inv) return res.status(404).send(afmeldPagina(...AKKOORD_FOUT));
  const cfg = getInvoiceSettings();
  const staat = akkoordStaat(inv, { quoteValidDays: cfg.quoteValidDays });
  if (staat !== 'open') return res.send(akkoordPaginaVoor(inv, staat, cfg)); // al akkoord = gewoon de bevestiging
  const naam = String((req.body && req.body.naam) || '').replace(/[\r\n<>]/g, ' ').trim().slice(0, 80);
  const customer = (db().customers || []).find((c) => c.id === inv.customerId) || {};
  // Meteen vastleggen (vóór het eerste wachtmoment): twee keer snel tikken keurt maar één keer goed.
  inv.status = 'goedgekeurd';
  inv.acceptedAt = now();
  inv.akkoordKlant = { at: inv.acceptedAt, via: 'link', naam };
  const wie = naam || customer.name || 'de klant';
  logActivity('klant', 'offerte goedgekeurd via de akkoordknop', `${inv.number} — ${wie}`);
  // GEEN HERINNERINGEN MEER (wens eigenaar 27 nov): klaarstaande opvolgberichten voor deze
  // offerte worden ingetrokken. Nieuwe komen er niet: een goedgekeurde offerte is "niet meer
  // open" voor de offerte-herinnering, en de opvolging op het bord slaat een besliste offerte over.
  // Een herinnering die al MISLUKT was blijft mislukt, maar krijgt dezelfde markering: zo is hij
  // niet alsnog met "Opnieuw proberen" de deur uit te sturen.
  for (const it of db().outbox || []) {
    if (!['offerte-opvolging', 'follow-up'].includes(it.by)) continue;
    if (it.invoiceRef !== inv.id && !(inv.orderId && it.orderId === inv.orderId)) continue;
    if (it.status === 'failed' && !it.ingetrokken) { it.ingetrokken = true; it.ingetrokkenReden = 'klant ging online akkoord met de offerte'; continue; }
    if (it.status !== 'queued') continue;
    it.status = 'failed'; it.lastResult = 'ingetrokken: klant ging online akkoord met de offerte'; it.ingetrokken = true;
  }
  // WAAR ZIE JE HET TERUG? (wens eigenaar 27 nov: "ik zie het nergens in het CRM terug")
  //  - hangt de offerte aan een LOPENDE opdracht: daar komt een bericht van het systeem in het
  //    gesprek, met de badge "nieuw bericht" — zoals bij elke reactie van een klant;
  //  - anders (losse offerte, of de opdracht is al afgerond/geannuleerd/weg): er komt een NIEUWE
  //    opdracht in de eerste kolom, met "Akkoord offerte" in de titel, de klantgegevens, wat er
  //    is afgesproken en de offerte als PDF.
  const oud = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  const lopend = !!oud && !oud.deletedAt && !oud.archivedWeek && !['afgerond', 'geannuleerd'].includes(oud.status);
  let order = lopend ? oud : null;
  const bericht = (extra = '') => `${wie} ging online akkoord met offerte ${inv.number} (${euroTekst(inv.totalIncl)} incl. btw).${extra} Neem contact op om de afspraak in te plannen.`;
  if (!order) order = await maakAkkoordOpdracht(inv, { oud, customer, naam, wie });
  let autoInvoice = null;
  if (cfg.autoInvoiceOnAccept !== false) {
    try { autoInvoice = autoConvertQuoteToInvoice(inv, 'klant (akkoordknop)'); } catch (e) { console.error('[akkoord-factuur]', e.message); }
  }
  if (!order.invoiceId) order.invoiceId = (autoInvoice && autoInvoice.id) || inv.id;
  order.thread = order.thread || [];
  order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: false, sender: 'Systeem', body: bericht(autoInvoice ? ` Factuur-concept ${autoInvoice.number} staat klaar.` : ''), at: now() });
  order.customerReplied = true;
  order.unreadReplies = (order.unreadReplies || 0) + 1;
  order.lastCustomerReplyAt = now();
  order.offerteAkkoord = { invoiceId: inv.id, nummer: inv.number, at: inv.acceptedAt, naam };
  order.updatedAt = now();
  if (order.monteurId) pushNaarMonteur(order, { title: 'Offerte goedgekeurd', body: `${order.title} — ${wie} ging akkoord` });
  sendPush({ title: `Offerte ${inv.number} goedgekeurd`, body: `${wie} ging online akkoord (${euroTekst(inv.totalIncl)} incl. btw). ${lopend ? 'Het staat in de opdracht.' : 'Er staat een nieuwe opdracht klaar.'} Plan de afspraak in.`, url: `/?open=${order.id}`, tag: `akkoord-${inv.id}` }).catch(() => {});
  saveSoon();
  res.send(afmeldPagina('Bedankt, u bent akkoord!', `Wij hebben uw akkoord op offerte ${escHtml(inv.number)} ontvangen. Wij nemen zo snel mogelijk contact met u op om de werkzaamheden in te plannen.`));
});
// De schakelaar (Instellingen → Facturen & prijzen). Uit = de link komt nergens in te staan.
app.post('/api/offerte-akkoord/instelling', requirePerm('settings'), (req, res) => {
  if (typeof req.body?.aan !== 'boolean') return res.status(400).json({ error: 'Geef aan of de akkoordknop aan of uit moet.' });
  const aan = zetAkkoordAan(req.body.aan);
  logActivity(req.user.name, `akkoordknop in offertes ${aan ? 'AAN' : 'UIT'}`, '');
  res.json({ ok: true, aan });
});
app.get('/afmelden/:id/:sig', (req, res) => {
  afmeldKop(res);
  const k = afmeldGeldig(req) ? campagnes.afmeldKlant(String(req.params.id), String(req.params.sig)) : null;
  if (!k) return res.status(404).send(afmeldPagina(...AFMELD_FOUT));
  if (k.campaignOptOut) return res.send(afmeldPagina('U bent afgemeld', 'U ontvangt van ons geen nieuws- of actiemails meer. Berichten over een lopende opdracht, afspraak of factuur krijgt u nog wel.'));
  res.send(afmeldPagina('Afmelden voor onze e-mails', 'Wilt u geen nieuws- of actiemails meer van ons ontvangen? Bevestig dat hieronder. Berichten over een lopende opdracht, afspraak of factuur krijgt u nog wel.',
    `<form method="post" action="/afmelden/${encodeURIComponent(req.params.id)}/${req.params.sig}"><button type="submit">Ja, meld mij af</button></form>`));
});
app.post('/afmelden/:id/:sig', (req, res) => {
  afmeldKop(res);
  const k = afmeldGeldig(req) ? campagnes.meldAf(String(req.params.id), String(req.params.sig)) : null;
  if (!k) return res.status(404).send(afmeldPagina(...AFMELD_FOUT));
  res.send(afmeldPagina('U bent afgemeld', 'U ontvangt van ons geen nieuws- of actiemails meer. Berichten over een lopende opdracht, afspraak of factuur krijgt u nog wel.'));
});

// ---------- E-MAILCAMPAGNE (klantselectie -> mailing) ----------
// De assistente kiest klanten, schrijft één bericht ({naam} wordt ingevuld) en het
// CRM verstuurt netjes met tussenpozen. Klanten zonder e-mail of met "geen mails"
// worden overgeslagen; elk adres max 1x per campagne-aanroep; nette afmeld-voet.
const CAMPAIGN_FOOTER = '\n\nU ontvangt deze e-mail als klant van Key Service 24/7. Liever geen e-mails meer ontvangen? Antwoord dan met "afmelden".';
app.post('/api/campaign/send', requireRole('admin', 'assistent'), async (req, res) => {
  if (!smtpConfigured()) return res.status(503).json({ error: 'E-mail versturen (SMTP) is nog niet ingesteld.' });
  const subj = String(req.body?.subject || '').trim().slice(0, 200);
  const tpl = String(req.body?.body || '').trim().slice(0, 8000);
  if (!subj || !tpl) return res.status(400).json({ error: 'Vul onderwerp en bericht in.' });
  const testTo = String(req.body?.test || '').trim();
  if (testTo) {
    try {
      await sendMail({ to: testTo, subject: `[TEST] ${subj}`, text: tpl.replace(/\{naam\}/g, 'Voorbeeldklant') + CAMPAIGN_FOOTER });
      return res.json({ ok: true, test: true });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  }
  const ids = Array.isArray(req.body?.customerIds) ? req.body.customerIds.slice(0, 100) : [];
  if (!ids.length) return res.status(400).json({ error: 'Geen klanten geselecteerd.' });
  let sent = 0; let skipped = 0; const failed = [];
  const seenAddr = new Set();
  for (const cid of ids) {
    const c = db().customers.find((x) => x.id === cid);
    const em = String(c?.email || '').toLowerCase().trim();
    // Zelfde vangrails als het scherm Campagnes: niet naar een adres dat eerder terugkwam of
    // naar het adres van een tussenpersoon/DRS.
    if (!c || !em || c.campaignOptOut || c.emailBounceAt || nooitKlantMail(em) || seenAddr.has(em)) { skipped++; continue; }
    // HERVATBAAR (punt 16): dezelfde campagne (zelfde onderwerp) binnen 24 uur nogmaals
    // draaien slaat wie hem al kreeg over — een afgebroken batch kan dus gewoon opnieuw.
    if (c.lastCampaignSubject === subj && c.lastCampaignAt && Date.now() - new Date(c.lastCampaignAt).getTime() < 86400000) { skipped++; continue; }
    seenAddr.add(em);
    try {
      await sendMail({ to: c.email, subject: subj, text: tpl.replace(/\{naam\}/g, c.name || 'klant') + campagnes.voetTekst(c.id) });
      c.lastCampaignAt = now();
      c.lastCampaignSubject = subj;
      sent++;
    } catch (e) { failed.push({ name: c.name || '', error: String(e.message || '').slice(0, 100) }); }
    await new Promise((r) => setTimeout(r, 400)); // nette verzendsnelheid (geen spam-gedrag)
  }
  db().campaigns = Array.isArray(db().campaigns) ? db().campaigns : [];
  db().campaigns.unshift({ id: id('cmp'), subject: subj, at: now(), by: req.user.name, sent, failed: failed.length, skipped });
  db().campaigns = db().campaigns.slice(0, 50);
  logActivity(req.user.name, 'campagne-mail verstuurd', `"${subj}" — ${sent} verstuurd, ${skipped} overgeslagen, ${failed.length} mislukt`);
  saveSoon();
  res.json({ ok: true, sent, skipped, failed });
});

app.delete('/api/customers/:id', requirePerm('customers'), (req, res) => {
  const customers = db().customers;
  const i = customers.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  if (db().orders.some((o) => o.customerId === req.params.id)) {
    return res.status(400).json({ error: 'Klant heeft nog opdrachten; verwijder die eerst' });
  }
  const [removed] = customers.splice(i, 1);
  logActivity(req.user.name, 'klant verwijderd', removed.name);
  saveSoon();
  res.json({ ok: true });
});

// Mogelijke dubbele klanten vinden (zelfde e-mail of telefoon).
app.get('/api/customers/duplicates', requirePerm('customers'), (req, res) => {
  const norm = (v) => (v || '').toLowerCase().replace(/[\s().-]/g, '');
  const groups = {};
  for (const c of db().customers) {
    const keys = [];
    if (c.email) keys.push('e:' + c.email.toLowerCase());
    if (c.phone) keys.push('p:' + norm(c.phone));
    for (const k of keys) { (groups[k] ||= []).push(c); }
  }
  const dups = [];
  const seen = new Set();
  for (const list of Object.values(groups)) {
    if (list.length < 2) continue;
    const ids = list.map((c) => c.id).sort().join(',');
    if (seen.has(ids)) continue;
    seen.add(ids);
    const orders = db().orders;
    dups.push(list.map((c) => ({ ...c, orderCount: orders.filter((o) => o.customerId === c.id).length })));
  }
  res.json(dups);
});

// Twee (of meer) klanten samenvoegen tot één. Alle opdrachten gaan naar de
// 'primaire' klant; de rest wordt verwijderd.
app.post('/api/customers/merge', requirePerm('customers'), (req, res) => {
  const { primaryId, mergeIds } = req.body || {};
  const primary = db().customers.find((c) => c.id === primaryId);
  if (!primary || !Array.isArray(mergeIds) || !mergeIds.length) {
    return res.status(400).json({ error: 'Kies een hoofdklant en minstens één samen te voegen klant' });
  }
  let moved = 0;
  for (const mid of mergeIds) {
    if (mid === primaryId) continue;
    const other = db().customers.find((c) => c.id === mid);
    if (!other) continue;
    // opdrachten overzetten
    db().orders.forEach((o) => { if (o.customerId === mid) { o.customerId = primaryId; moved++; } });
    db().trash.forEach((o) => { if (o.customerId === mid) o.customerId = primaryId; });
    // Ook facturen/offertes, losse mails, wachtrij-items, taken en leesmarkeringen
    // meenemen (audit 16 sep): anders stonden facturen als wees zonder klantnaam en
    // was het dossier van de hoofdklant aantoonbaar incompleet.
    (db().invoices || []).forEach((i) => { if (i.customerId === mid) i.customerId = primaryId; });
    (db().mailUit || []).forEach((m) => { if (m.customerId === mid) m.customerId = primaryId; });
    (db().outbox || []).forEach((it) => { if (it.customerId === mid) it.customerId = primaryId; });
    (db().taken || []).forEach((t) => { if (t.customerId === mid) t.customerId = primaryId; });
    // Alle markeringen per gesprek verhuizen mee naar de hoofdklant: gelezen, afgehandeld,
    // met de hand op ongelezen en vastgepind — de lijst van kantoor én die van elke monteur.
    // (2 dec 2026: de lijsten per monteur zijn een niveau dieper en werden nooit verhuisd.)
    const verhuis = (kaart) => {
      if (!kaart || kaart[mid] === undefined) return kaart;
      const uit = { ...kaart };
      if (uit[primaryId] === undefined || String(merkTijd(uit[mid])) > String(merkTijd(uit[primaryId]))) uit[primaryId] = uit[mid];
      delete uit[mid];
      return uit;
    };
    for (const sleutel of ['_chatGelezen', '_wachtAfgehandeld', '_chatOngelezen', '_chatVast']) {
      if (db().settings[sleutel]) db().settings[sleutel] = verhuis(db().settings[sleutel]);
    }
    for (const sleutel of ['_chatGelezenMonteur', '_chatOngelezenMonteur', '_chatVastMonteur']) {
      const perMonteur = db().settings[sleutel];
      if (!perMonteur) continue;
      db().settings[sleutel] = Object.fromEntries(Object.entries(perMonteur).map(([wie, kaart]) => [wie, verhuis(kaart)]));
    }
    void db().invoices; void db().mailUit; void db().outbox; void db().taken;
    // ontbrekende gegevens aanvullen
    if (!primary.email && other.email) primary.email = other.email;
    if (!primary.phone && other.phone) primary.phone = other.phone;
    if (!primary.address && other.address) primary.address = other.address;
    if (other.notes) primary.notes = `${primary.notes ? primary.notes + '\n' : ''}${other.notes}`;
    if (other.type !== 'lead') primary.type = other.type;
    db().customers = db().customers.filter((c) => c.id !== mid);
  }
  logActivity(req.user.name, 'klanten samengevoegd', `${primary.name} (+${mergeIds.length - 1 < 0 ? 0 : mergeIds.length})`);
  saveSoon();
  res.json({ ok: true, movedOrders: moved });
});

// ---------- Monteurs ----------
app.get('/api/monteurs', requireAuth, (req, res) => {
  const labels = getStatusLabels();
  const now2 = Date.now();
  // Opdrachten ÉÉN keer groeperen per monteur (O(n)) i.p.v. per monteur de hele
  // lijst meerdere keren doorzoeken (O(n²)).
  const byMonteur = new Map();
  const sentByMonteur = new Map();
  for (const o of db().orders) {
    if (o.monteurId && !o.archivedWeek) { const a = byMonteur.get(o.monteurId) || []; a.push(o); byMonteur.set(o.monteurId, a); }
    if (o.sentToMonteur && o.sentToMonteur.monteurId) sentByMonteur.set(o.sentToMonteur.monteurId, (sentByMonteur.get(o.sentToMonteur.monteurId) || 0) + 1);
  }
  res.json(db().monteurs.map((m) => {
    const mine = byMonteur.get(m.id) || [];
    const active = mine.filter((o) => !['afgerond', 'geannuleerd'].includes(o.status));
    const upcoming = mine
      .filter((o) => o.appointmentAt && new Date(o.appointmentAt).getTime() >= now2 - 12 * 3600 * 1000 && !['afgerond', 'geannuleerd'].includes(o.status))
      .sort((a, b) => new Date(a.appointmentAt) - new Date(b.appointmentAt))
      .map((o) => ({ id: o.id, title: o.title, at: o.appointmentAt, status: o.status, statusLabel: labels[o.status] || o.status }));
    const sentCount = sentByMonteur.get(m.id) || 0;
    const doneCount = mine.filter((o) => o.status === 'afgerond').length;
    return {
      ...m,
      activeCount: active.length,
      sentCount,
      doneCount,
      upcoming,
      orders: active.map((o) => ({ id: o.id, title: o.title, status: o.status, statusLabel: labels[o.status] || o.status, appointmentAt: o.appointmentAt || null })),
    };
  }));
});

// Alle opdrachten van één monteur, opgesplitst in actief / verstuurd / afgerond
// (inclusief ingeklapte/afgeronde historie). Voor de klikbare pillen op de
// monteur-kaart. Monteurs zien alleen hun eigen lijst.
app.get('/api/monteurs/:id/orders', requireAuth, (req, res) => {
  const mId = req.params.id;
  if (req.user.role === 'monteur' && req.user.monteurId !== mId) return res.status(403).json({ error: 'Geen toegang' });
  const labels = getStatusLabels();
  const summarize = (o) => {
    const c = db().customers.find((x) => x.id === o.customerId) || {};
    return {
      id: o.id, title: o.title, status: o.status, statusLabel: labels[o.status] || o.status,
      appointmentAt: o.appointmentAt || null, customer: c.name || '', address: c.address || '',
      archived: !!o.archivedWeek, updatedAt: o.updatedAt || o.createdAt || '',
    };
  };
  const mine = db().orders.filter((o) => o.monteurId === mId);
  const active = mine.filter((o) => !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status));
  const done = mine.filter((o) => o.status === 'afgerond');
  // "verstuurd naar monteur" — gemarkeerd via sentToMonteur, ongeacht status/archief.
  const sent = db().orders.filter((o) => o.sentToMonteur && o.sentToMonteur.monteurId === mId);
  const bydate = (a, b) => (b.appointmentAt || b.updatedAt || '').localeCompare(a.appointmentAt || a.updatedAt || '');
  res.json({
    active: active.map(summarize).sort(bydate),
    sent: sent.map(summarize).sort(bydate),
    done: done.map(summarize).sort(bydate),
  });
});

app.post('/api/monteurs', requirePerm('customers'), (req, res) => {
  const { name, phone, email, waGroup } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Naam verplicht' });
  const m = { id: id('mont'), name, phone: phone || '', email: email || '', waGroup: waGroup || '', calendarId: '', reviewAuto: true, createdAt: now() };
  db().monteurs.push(m);
  logActivity(req.user.name, 'monteur toegevoegd', name);
  saveSoon();
  res.json(m);
});

app.patch('/api/monteurs/:id', requirePerm('customers'), (req, res) => {
  const m = db().monteurs.find((x) => x.id === req.params.id);
  if (!m) return res.status(404).json({ error: 'Niet gevonden' });
  for (const k of ['name', 'phone', 'email', 'waGroup', 'calendarId']) if (k in (req.body || {})) m[k] = req.body[k];
  if ('reviewAuto' in (req.body || {})) m.reviewAuto = !!req.body.reviewAuto; // automatische review per monteur
  saveSoon();
  res.json(m);
});

app.delete('/api/monteurs/:id', requirePerm('customers'), (req, res) => {
  const monteurs = db().monteurs;
  const i = monteurs.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  db().orders.forEach((o) => { if (o.monteurId === req.params.id) o.monteurId = null; });
  const [removed] = monteurs.splice(i, 1);
  logActivity(req.user.name, 'monteur verwijderd', removed.name);
  saveSoon();
  res.json({ ok: true });
});

// ---------- Opdrachten ----------
app.get('/api/orders', requireAuth, (req, res) => {
  // Eerst filteren op de RAUWE opdrachten (goedkoop), pas daarna de klant/monteur
  // koppelen — en dat met snelle maps i.p.v. per opdracht de lijst doorzoeken.
  let raw = db().orders;
  if (req.user.role === 'monteur') raw = raw.filter((o) => o.monteurId && o.monteurId === req.user.monteurId);
  if (req.query.archivedWeek) raw = raw.filter((o) => o.archivedWeek?.key === req.query.archivedWeek);
  else if (req.query.includeArchived !== '1') raw = raw.filter((o) => !o.archivedWeek);
  if (req.query.status) raw = raw.filter((o) => o.status === req.query.status);
  if (req.query.monteurId) raw = raw.filter((o) => o.monteurId === req.query.monteurId);
  const maps = buildMaps();
  const list = raw.map((o) => withRelations(o, maps));
  list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  res.json(list);
});

// EÉN opdracht ophalen (28 sep 2026, server-audit): het opdracht-venster vanuit de
// zoekbalk, Facturen, het klantdossier of Berichten haalde voorheen ALLE opdrachten
// incl. archief op (bij een groot archief 18 MB, ~230 ms waarin de server stilstond).
// Zelfde grens als de lijst: een monteur ziet alleen zijn eigen opdrachten.
app.get('/api/orders/:id', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) {
    const inTrash = (db().trash || []).find((o) => o.id === req.params.id);
    if (inTrash) return res.status(404).json({ error: 'Deze opdracht staat in de prullenbak — haal hem eerst terug.' });
    return res.status(404).json({ error: 'Opdracht niet gevonden — misschien is hij samengevoegd of verwijderd.' });
  }
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  res.json(withRelations(order));
});

// Lijst van week-bundels (ingeklapte agenda's), met aantallen.
app.get('/api/archives', requireAuth, (req, res) => {
  const map = new Map();
  for (const o of db().orders) {
    if (!o.archivedWeek) continue;
    const k = o.archivedWeek.key;
    if (!map.has(k)) map.set(k, { key: k, label: o.archivedWeek.label, count: 0 });
    map.get(k).count++;
  }
  res.json([...map.values()].sort((a, b) => b.key.localeCompare(a.key)));
});

// ZOEKEN IN DE INGEKLAPTE AGENDA'S (5 okt 2026, wens eigenaar): de zoekbalk/filter op het
// bord keek alleen naar de open kaarten. Dit doorzoekt ALLE ingeklapte weken op dezelfde
// velden als het bord (titel, omschrijving, klant + intake, notities, bron, gesprek) en
// telefoon genormaliseerd (06 12… = +31 6 12…). Lichte regels, gegroepeerd per week.
// ?q= (min 2 tekens) &mont= (src:drs|src:eigen|<monteurId>) &kanaal= (email|whatsapp).
app.get('/api/archives/zoek', requireAuth, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase().slice(0, 100);
  const mont = String(req.query.mont || '');
  const kanaal = String(req.query.kanaal || '');
  if (q.length < 2 && !mont) return res.json({ weken: [], totaal: 0, afgekapt: false });
  const qTel = q.replace(/[\s()+.-]/g, '');
  const zoekTel = /^\d{4,}$/.test(qTel) ? matchPhone(qTel) : '';
  const kanaalVan = (o) => { const l = String(o.source || '').toLowerCase(); return l.includes('mail') ? 'email' : (l.includes('whatsapp') || l.includes('app') || l.includes('groep')) ? 'whatsapp' : 'other'; };
  const klanten = new Map((db().customers || []).map((c) => [c.id, c]));
  const MAX = 300;
  const perWeek = new Map(); let totaal = 0;
  for (const o of db().orders) {
    if (!o.archivedWeek) continue;
    if (req.user.role === 'monteur' && !(o.monteurId && o.monteurId === req.user.monteurId)) continue;
    const isDrs = isDrsOrder(o);
    if (mont === 'src:drs' && !isDrs) continue;
    if (mont === 'src:eigen' && isDrs) continue;
    // "DRS: nog te melden" (16 okt): DRS-opdracht in een gevolgd kopje, nog niet gemeld.
    if (mont === 'src:drsmelden') {
      const cat = catVanStatus(o.status);
      if (!isDrs || !cat || !getDrsRapportInstellingen().kopjes.includes(cat) || (o.drsGemeld && o.drsGemeld[cat])) continue;
    }
    if (mont && !mont.startsWith('src:') && o.monteurId !== mont) continue;
    if ((kanaal === 'email' || kanaal === 'whatsapp') && kanaalVan(o) !== kanaal) continue;
    const c = klanten.get(o.customerId) || {}; const it = o.intake || {};
    if (q.length >= 2) {
      const hay = [o.title, o.description, c.name, c.phone, c.email, c.address, it.name, it.phone, it.email, it.address, o.notes, o.source, ...(o.thread || []).map((t) => t.body || '')].join(' ').toLowerCase();
      const telRaak = zoekTel && [c.phone, it.phone].some((p) => p && matchPhone(p).includes(zoekTel));
      if (!hay.includes(q) && !telRaak) continue;
    }
    totaal++;
    const k = o.archivedWeek.key;
    if (!perWeek.has(k)) perWeek.set(k, { key: k, label: o.archivedWeek.label, items: [] });
    perWeek.get(k).items.push({ id: o.id, title: o.title, status: o.status, createdAt: o.createdAt, klant: it.name || c.name || '', telefoon: it.phone || c.phone || '', isDrs, drsGemeld: o.drsGemeld || null });
  }
  const tel = new Map(); for (const o of db().orders) if (o.archivedWeek) tel.set(o.archivedWeek.key, (tel.get(o.archivedWeek.key) || 0) + 1);
  let getoond = 0;
  const weken = [...perWeek.values()].sort((a, b) => b.key.localeCompare(a.key)).map((w) => {
    w.items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const ruimte = Math.max(0, MAX - getoond);
    const gevonden = w.items.length;
    w.items = w.items.slice(0, ruimte); getoond += w.items.length;
    return { ...w, gevonden, count: tel.get(w.key) || gevonden };
  }).filter((w) => w.items.length);
  res.json({ weken, totaal, afgekapt: totaal > getoond });
});

// Handmatig de wekelijkse archivering nu uitvoeren (admin).
app.post('/api/archives/run', requireRole('admin'), (req, res) => {
  const result = runWeeklyArchive();
  res.json(result);
});

// ---------- Back-ups (admin) ----------
// Lijst van bestaande back-ups.
app.get('/api/backups', requireRole('admin'), (req, res) => {
  res.json({ backups: listBackups() });
});
// Schijfruimte-overzicht: wat neemt hoeveel in op de datamap (bijlages, back-ups,
// database) en hoeveel is er nog vrij. Zo zie je in één oogopslag waarom de schijf
// volloopt — en of opruimen of vergroten (Render-dashboard → Disks) nodig is.
app.get('/api/disk-usage', requireRole('admin'), (req, res) => {
  const DATA = process.env.DATA_DIR || path.join(process.cwd(), 'data');
  const dirSize = (dir) => {
    let bytes = 0; let count = 0;
    try {
      for (const f of fs.readdirSync(dir)) {
        try { const st = fs.statSync(path.join(dir, f)); if (st.isFile()) { bytes += st.size; count++; } } catch { /* overslaan */ }
      }
    } catch { /* map bestaat niet */ }
    return { mb: Math.round(bytes / 1048576 * 10) / 10, count };
  };
  const uploads = dirSize(path.join(DATA, 'uploads'));
  const backups = dirSize(path.join(DATA, 'backups'));
  let dbMb = 0; try { dbMb = Math.round(fs.statSync(path.join(DATA, 'db.json')).size / 1048576 * 10) / 10; } catch { /* leeg */ }
  let sqliteMb = 0; try { sqliteMb = Math.round(fs.statSync(path.join(DATA, 'db.sqlite')).size / 1048576 * 10) / 10; } catch { /* nog geen sqlite */ }
  let freeMb = null; try { const st = fs.statfsSync(DATA); freeMb = Math.round((st.bavail * st.bsize) / 1048576); } catch { /* niet ondersteund */ }
  res.json({ uploads, backups, dbMb, sqliteMb, storage: storageEngine(), freeMb, cleanup: getAttachmentCleanup() });
});
// ---------- Bijlagen beheren (foto's/video's makkelijk opruimen) ----------
// Alle bijlages van kaarten (ook prullenbak) + losse inbox-berichten op één rij,
// zodat je zelf kunt kiezen wat weg mag i.p.v. te wachten op de automatische
// opschoning (die alleen afgeronde/geannuleerde klussen ouder dan X dagen pakt).
// Werkbon-handtekeningen worden NOOIT getoond/verwijderbaar gemaakt.
// FOTO'S & VIDEO'S BEHEREN — één regel per BESTAND op schijf (16 sep 2026). Voorheen
// stond dezelfde foto drie keer in de lijst (los bericht + gesprekshistorie + kaart
// verwijzen naar hetzelfde bestand), telde de totaalgrootte dus 3x mee, en wiste
// "verwijderen" van één regel het bestand onder de andere twee vandaan (witte tegel
// "foto — tik om te openen"). Nu: gegroepeerd per bestand, met alle plekken waar het
// gebruikt wordt; verwijderen haalt álle verwijzingen weg.
app.get('/api/attachments/browse', requireRole('admin', 'assistent'), (req, res) => {
  const protectedIds = beschermdeBijlageIds();
  const perFile = new Map();
  const voeg = (a, ref) => {
    if (!a || protectedIds.has(a.id)) return;
    const sleutel = a.file || a.url || a.id;
    let e = perFile.get(sleutel);
    if (!e) {
      e = { id: a.id, file: a.file || '', url: a.url, filename: a.filename, mime: a.mime, kind: a.kind, size: a.size || 0, at: a.at || ref.at, hash: a.hash || '', refs: [], orderId: null, orderTitle: '', orderStatus: '', trashed: false, missing: a.file ? !fileExists(a.file) : false };
      perFile.set(sleutel, e);
    }
    if (!e.size && a.size) e.size = a.size;
    if (ref.at && (!e.at || String(ref.at) < String(e.at))) e.at = ref.at;
    e.refs.push({ id: a.id, ...ref });
    // Hoofdplek = eerste kaart (niet-prullenbak wint); anders "los bericht".
    if (ref.orderId && (!e.orderId || (e.trashed && !ref.trashed))) { e.orderId = ref.orderId; e.orderTitle = ref.orderTitle; e.orderStatus = ref.orderStatus; e.trashed = !!ref.trashed; }
  };
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    const basis = { orderId: o.id, orderTitle: o.title || '', orderStatus: o.status || '', trashed: !!o.deletedAt };
    for (const a of o.attachments || []) voeg(a, { ...basis, source: 'order', at: a.at || o.createdAt });
    for (const t of o.thread || []) for (const a of t.attachments || []) voeg(a, { ...basis, source: 'thread', threadId: t.id, at: a.at || t.at });
  }
  for (const m of db().messages || []) for (const a of m.attachments || []) voeg(a, { source: 'message', messageId: m.id, at: a.at || m.receivedAt });
  const items = [...perFile.values()].map((e) => ({ ...e, orderTitle: e.orderId ? e.orderTitle : '(los bericht, geen kaart)', plekken: e.refs.length }));
  const totalBytes = items.reduce((s, x) => s + (x.missing ? 0 : (x.size || 0)), 0);
  // Schijf-samenvatting: dubbele bestanden (zelfde inhoud, ander bestand) en wezen.
  let schijf = { dubbeleBestanden: 0, dubbelBytes: 0, wees: 0, weesBytes: 0 };
  try {
    const alle = alleBijlageVerwijzingen();
    const d = ontdubbelOpSchijf(alle, { dryRun: true });
    const w = weesBestanden(alle);
    schijf = { dubbeleBestanden: d.dubbeleBestanden, dubbelBytes: d.vrijgemaakt, wees: w.n, weesBytes: w.bytes, ontbrekend: items.filter((x) => x.missing).length };
  } catch (e) { console.error('[bijlage-schijf]', e.message); }
  res.json({ items, totalBytes, schijf });
});

// Bulk verwijderen: elk item is {id, file?} — precies zoals teruggegeven door /browse.
// Verwijdert het BESTAND én álle verwijzingen ernaar (kaart, historie, los bericht,
// prullenbak), zodat nergens een kapotte tegel achterblijft. Oude aanroepen met
// {id, orderId, threadId?, messageId?} werken nog (bestand wordt dan opgezocht).
app.post('/api/attachments/bulk-delete', requireRole('admin', 'assistent'), (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 2000) : [];
  const protectedIds = beschermdeBijlageIds();
  const alle = alleBijlageVerwijzingen();
  const fileById = new Map(); for (const a of alle) if (a.id && a.file) fileById.set(a.id, a.file);
  // Een bestand waar een werkbon-handtekening naar wijst blijft ALTIJD staan.
  const beschermdeFiles = new Set(alle.filter((a) => protectedIds.has(a.id)).map((a) => a.file));
  const teVerwijderen = new Set();
  for (const it of items) {
    const f = it?.file || fileById.get(it?.id);
    if (f && /^att_[a-zA-Z0-9_.]+$/.test(f) && !beschermdeFiles.has(f)) teVerwijderen.add(f);
  }
  let removed = 0; let freedBytes = 0; let verwijzingen = 0;
  const strip = (list) => {
    if (!Array.isArray(list)) return list;
    const rest = list.filter((a) => !(a && teVerwijderen.has(a.file) && !protectedIds.has(a.id)));
    verwijzingen += list.length - rest.length;
    return rest;
  };
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    o.attachments = strip(o.attachments);
    for (const t of o.thread || []) t.attachments = strip(t.attachments);
  }
  for (const m of db().messages || []) m.attachments = strip(m.attachments);
  for (const t of db().taken || []) t.bijlagen = strip(t.bijlagen);
  for (const f of teVerwijderen) {
    const a = alle.find((x) => x.file === f);
    freedBytes += a?.size || 0;
    removed++;
  }
  // Pas van schijf als er écht geen verwijzing meer over is (factuur-PDF in de
  // wachtrij, taak, handtekening) — anders blijft het bestand netjes staan.
  verwijderBestandenAlsOngebruikt([...teVerwijderen]);
  if (removed) {
    void db().orders; void db().trash; void db().messages; void db().taken;
    logActivity(req.user.name, 'bijlages opgeruimd', `${removed} bestand(en), ${verwijzingen} verwijzing(en), ${(freedBytes / 1048576).toFixed(1)} MB vrijgemaakt`);
    saveSoon();
  }
  res.json({ ok: true, removed, freedBytes, verwijzingen });
});

// Opschoning NU draaien (knop in Instellingen → Systeem; ook voor de test). Optioneel
// met tijdelijke grenzen voor deze ene ronde (bv. doneDays:0 = alles afgerond nu).
app.post('/api/attachments/cleanup-run', requireRole('admin'), (req, res) => {
  const b = req.body || {};
  const over = {};
  if (b.days !== undefined) over.days = Math.max(0, Number(b.days) || 0);
  if (b.doneDays !== undefined) over.doneDays = Math.max(0, Number(b.doneDays) || 0);
  const r = runAttachmentCleanup({ force: true, override: over, door: req.user.name });
  res.json({ ok: true, ...r });
});

// Ontdubbelen op schijf + weesbestanden opruimen (knop in Foto's & video's beheren).
// Verwijzingen worden herschreven, nooit weggehaald: geen kaart raakt een foto kwijt.
app.post('/api/attachments/dedupe', requireRole('admin'), (req, res) => {
  const alle = alleBijlageVerwijzingen();
  const d = ontdubbelOpSchijf(alle);
  const w = req.body?.wees ? weesBestanden(alle, { verwijder: true }) : weesBestanden(alle);
  void db().orders; void db().trash; void db().messages; void db().taken;
  const totaal = d.vrijgemaakt + (req.body?.wees ? w.bytes : 0);
  logActivity(req.user.name, 'bijlages ontdubbeld', `${d.dubbeleBestanden} dubbel(e) bestand(en) samengevoegd${req.body?.wees ? `, ${w.n} weesbestand(en) weg` : ''}, ${(totaal / 1048576).toFixed(1)} MB vrijgemaakt`);
  saveSoon();
  res.json({ ok: true, ...d, wees: w, vrijgemaaktTotaal: totaal });
});

// Extra back-ups opruimen (houd de N nieuwste). Handmatige noodrem als de schijf
// vol raakt; de automatische prune (KEEP_BACKUPS) blijft gewoon bestaan.
app.post('/api/backups/prune', requireRole('admin'), (req, res) => {
  const keep = Math.max(3, Math.min(30, Number(req.body?.keep) || 5));
  const DATA = process.env.DATA_DIR || path.join(process.cwd(), 'data');
  const dir = path.join(DATA, 'backups');
  let removed = 0;
  try {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
      .map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t);
    for (const x of files.slice(keep)) { try { fs.unlinkSync(path.join(dir, x.f)); removed++; } catch { /* overslaan */ } }
  } catch { /* map bestaat niet */ }
  logActivity(req.user.name, 'back-ups opgeruimd', `${removed} verwijderd (nieuwste ${keep} bewaard)`);
  res.json({ ok: true, removed, kept: keep });
});
// Nu meteen een back-up maken.
app.post('/api/backups/now', requireRole('admin'), async (req, res) => {
  save(); // eerst de actuele staat wegschrijven
  // In de achtergrond (28 sep 2026, audit server#2): de server blijft intussen gewoon
  // verzoeken afhandelen.
  const r = await backupNowAsync('handmatig');
  logActivity(req.user.name, 'back-up gemaakt');
  res.json({ ok: !!r });
});
// De volledige database downloaden (voor een veilige kopie buiten de server).
app.get('/api/backup/download', requireRole('admin'), (req, res) => {
  save();
  snapshotJson(); // verse, volledige JSON-kopie (ook wanneer de opslag SQLite is)
  const stamp = new Date().toISOString().slice(0, 10);
  res.download(dbFilePath(), `keyservice-backup-${stamp}.json`);
});
// Een back-up terugzetten (alleen beheerder). Zet eerst de huidige stand veilig weg.
app.post('/api/backup/restore', requireRole('admin'), (req, res) => {
  const name = String(req.body?.name || '');
  const r = restoreBackup(name);
  if (r.error) return res.status(400).json({ error: r.error });
  logActivity(req.user.name, 'back-up teruggezet', `${name} — ${r.customers} klanten, ${r.orders} opdrachten`);
  res.json(r);
});

// Bepaalt via welk kanaal een opdracht binnenkwam (voor handmatig inklappen per bron).
function orderChannelOf(o) {
  const l = (o.source || '').toLowerCase();
  if (l.includes('mail')) return 'email';
  if (l.includes('whatsapp') || l.includes('app') || l.includes('groep')) return 'whatsapp';
  return 'other';
}

// Handmatig inklappen: stopt alle nu zichtbare (actieve) opdrachten van het gekozen
// kanaal in één gedateerde bundel, zodat het bord weer leeg is. Terug te halen door
// op de bundel te klikken.
app.post('/api/archives/collapse', requirePerm('orders'), (req, res) => {
  const channel = (req.body && req.body.channel) || 'all';
  const ts = new Date();
  const key = 'manual_' + ts.getTime();
  const dateLabel = ts.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  const chanName = channel === 'email' ? 'E-mail' : channel === 'whatsapp' ? 'WhatsApp' : 'Alle opdrachten';
  const label = `Ingeklapt ${dateLabel} — ${chanName}`;
  // AUDIT 16 okt 2026: de knop klapte ALLES van het kanaal in — ook Nieuw/In behandeling/
  // Offerte en afspraken van volgende week (die verloren daarmee herinneringen, agenda en
  // het DRS-rapport), terwijl de vraag het aantal van het GEFILTERDE bord noemde. Nu: alleen
  // wat het bord toont (ids) én alleen afgehandeld of een afspraak van vandaag of eerder —
  // dezelfde soort als het wekelijkse inklappen. Open opdrachten blijven altijd staan.
  const ids = Array.isArray(req.body?.ids) ? new Set(req.body.ids.map(String)) : null;
  const vandaagNL = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
  const apptKey = appointmentStatusKey();
  const afgehandeld = new Set(getStatuses().filter((x) => x.secondary).map((x) => x.key));
  const mag = (o) => afgehandeld.has(o.status) || ['afgerond', 'geannuleerd'].includes(o.status)
    || (o.status === apptKey && o.appointmentAt && String(o.appointmentAt).slice(0, 10) <= vandaagNL);
  let count = 0; let overgeslagen = 0;
  for (const o of db().orders) {
    if (o.archivedWeek) continue;
    if (channel !== 'all' && orderChannelOf(o) !== channel) continue;
    if (ids && !ids.has(o.id)) continue;
    if (!mag(o)) { overgeslagen++; continue; }
    o.archivedWeek = { key, label, manual: true, at: now() };
    count++;
  }
  if (count > 0) { logActivity(req.user.name, 'handmatig ingeklapt', `${label} — ${count} opdrachten`); saveSoon(); }
  res.json({ ok: true, count, key, label, overgeslagen });
});

// Een inklap-bundel ongedaan maken: haal de opdrachten weer terug op het bord.
app.post('/api/archives/uncollapse', requirePerm('orders'), (req, res) => {
  const key = req.body && req.body.key;
  if (!key) return res.status(400).json({ error: 'key vereist' });
  let n = 0;
  for (const o of db().orders) {
    if (o.archivedWeek && o.archivedWeek.key === key) { delete o.archivedWeek; o.updatedAt = now(); n++; }
  }
  if (n) { logActivity(req.user.name, 'inklappen ongedaan gemaakt', `${n} opdrachten terug`); saveSoon(); }
  res.json({ ok: true, restored: n });
});

// Eén bericht uit de gesprekshistorie van een opdracht verwijderen (opschonen van
// verkeerd samengevoegde/spam-berichten).
app.delete('/api/orders/:id/thread/:threadId', requirePerm('orders'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  order.thread = (order.thread || []).filter((t) => t.id !== req.params.threadId);
  order.updatedAt = now();
  saveSoon();
  res.json(withRelations(order));
});

// Kaart aanmaken/plakken: kantoor met 'orders'-recht, óf een MONTEUR met gekoppeld
// monteur-record. Noodroute (wens eigenaar 10 sep 2026): ligt de bridge stil, dan
// moet de monteur een DRS-opdracht zelf kunnen plakken of intypen in zijn eigen
// account. Zo'n kaart hangt automatisch aan hemzelf en gaat NIET nog eens naar zijn
// eigen WhatsApp-groep.
const requireKaartMaken = (req, res, next) => {
  if (req.user.role === 'monteur') {
    if (!req.user.monteurId) return res.status(403).json({ error: 'Je account is niet aan een monteur gekoppeld — vraag de beheerder dat te doen bij Gebruikers.' });
    return next();
  }
  return requirePerm('orders')(req, res, next);
};
const monteurZelf = (req) => (req.user.role === 'monteur' ? db().monteurs.find((m) => m.id === req.user.monteurId) || null : null);

// DATUMVELDEN ALLEEN ALS DATUM (audit F3, 23 nov 2026): afspraak- en opvolgvelden namen elke
// tekst aan. Stond daar opmaakcode in, dan werd die uitgevoerd in de browser van iedereen
// die het bord opende — ook van de beheerder. Nu: leeg, of een echte datum(tijd).
// Aan de BETEKENIS van de tijd verandert niets (een afspraak blijft "2026-11-24T14:00").
const DATUM_TEKST_RE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
function datumVeldFout(b) {
  for (const veld of ['appointmentAt', 'appointmentEndAt', 'snoozeAt']) {
    if (!(veld in (b || {}))) continue;
    const v = b[veld];
    if (v === null || v === undefined || v === '') continue;
    if (typeof v !== 'string' || v.length > 40 || !DATUM_TEKST_RE.test(v) || isNaN(new Date(v).getTime())) return 'Ongeldige datum — kies een datum en tijd.';
  }
  return '';
}

app.post('/api/orders', requireAuth, requireKaartMaken, (req, res) => {
  const b = req.body || {};
  { const df = datumVeldFout(b); if (df) return res.status(400).json({ error: df }); }
  const zelf = monteurZelf(req);
  let customerId = b.customerId;
  if (!customerId && (b.customerName || b.customerPhone || b.customerEmail)) {
    const { customer } = upsertCustomer({
      name: b.customerName, phone: b.customerPhone, email: b.customerEmail, address: b.customerAddress, source: 'handmatig',
    });
    customerId = customer.id;
  }
  if (!customerId) return res.status(400).json({ error: 'Klant verplicht' });
  if (b.status && !isValidStatus(b.status)) return res.status(400).json({ error: 'Ongeldige status' });
  const order = {
    id: id('ord'),
    title: b.title || 'Nieuwe opdracht',
    description: b.description || '',
    status: normalizeStatus(b.status || 'open'),
    source: zelf ? (b.source || 'Handmatig (monteur)') : (b.source || 'Handmatig'),
    customerId,
    // Monteur: altijd aan zichzelf, nooit aan een collega; prijs blijft aan kantoor.
    monteurId: zelf ? zelf.id : (b.monteurId || null),
    appointmentAt: b.appointmentAt || null,
    appointmentEndAt: b.appointmentEndAt || null,
    price: zelf ? '' : (b.price || ''),
    urgent: !!b.urgent,
    notes: b.notes || '',
    messageId: null,
    ...(zelf ? { zelfAangemaaktDoorMonteur: true } : {}),
    createdAt: now(),
    updatedAt: now(),
  };
  // Direct als afgerond/geannuleerd aangemaakt (achteraf genoteerd)? Dan óók het moment
  // vastleggen (audit 16 okt): zonder completedAt telde de klus in de verkeerde week.
  order.statusSince = now();
  if (order.status === 'afgerond') order.completedAt = now();
  if (order.status === 'geannuleerd') order.cancelledAt = now();
  // Gegevens van DÉZE aanvraag (WET 3) ook bij een handmatige opdracht vastleggen (audit 16
  // okt): zonder intake viel het DRS-rapport terug op een mogelijk oud klantadres.
  if (!order.intake && (b.customerName || b.customerPhone || b.customerEmail || b.customerAddress)) {
    order.intake = { name: String(b.customerName || '').slice(0, 120), phone: String(b.customerPhone || '').slice(0, 40), email: String(b.customerEmail || '').slice(0, 120), address: String(b.customerAddress || '').slice(0, 200) };
  }
  db().orders.push(order);
  // Had deze klant al foto's geappt (bv. vóór je de opdracht met de hand aanmaakte)? Die horen erbij.
  try { neemLosseFotosMee(order, { door: req.user.name }); } catch (e) { console.error('[losse-fotos]', e.message); }
  logActivity(req.user.name, zelf ? 'opdracht zelf aangemaakt (monteur)' : 'opdracht aangemaakt', order.title);
  saveSoon();
  if (order.appointmentAt) {
    syncOrderToGoogle(order); // best-effort, niet awaiten
    maybeSendAppointmentConfirm(order).catch(() => {});
    if (order.monteurId && !zelf) pushNaarMonteur(order, { title: 'Afspraak ingepland', body: `${order.title} — ${String(order.appointmentAt).replace('T', ' ')}` });
  }
  res.json(withRelations(order));
});

// PLAK-OPDRACHT (noodroute, 2 aug 2026). Toen het wegwerpnummer van de bridge tijdelijk
// door WhatsApp werd geblokkeerd, kwamen de DRS-opdrachten niet meer automatisch binnen.
// Met deze route kopieer je het DRS-bericht uit WhatsApp en plak je het in het CRM: de
// klantgegevens worden er deterministisch uitgehaald (de vaste DRS-labels: Naam / Adres /
// Woonplaats / Telefoon / Opmerkingen) en er ontstaat direct een kaart — zelfde pad als
// een handmatige opdracht, inclusief klant-ontdubbeling op telefoonnummer.
// VASTE REGEL: de kaart-TITEL begint altijd met de PLAATSNAAM ("Hoogerheide — slot
// voordeur eruit gekomen"), zodat het bord en de dagrapport-matching op plaats werken.
app.post('/api/orders/paste', requireAuth, requireKaartMaken, (req, res) => {
  const zelf = monteurZelf(req);
  const tekst = String(req.body?.text || '').trim();
  if (tekst.length < 10) return res.status(400).json({ error: 'Plak eerst het hele bericht uit WhatsApp.' });
  // Veld-voor-veld: pak de tekst achter een bekend label, tot het einde van de regel.
  const grab = (labels) => {
    for (const l of labels) {
      const m = tekst.match(new RegExp(`^\\s*\\*?${l}\\*?\\s*[:=]\\s*(.+)$`, 'im'));
      if (m && m[1]) return m[1].replace(/\s+/g, ' ').trim();
    }
    return '';
  };
  const naam = grab(['naam', 'name', 'klant']);
  const straat = grab(['adres', 'address', 'straat']);
  const woonplaats = grab(['woonplaats', 'plaats', 'stad', 'city']);
  const telefoon = (grab(['telefoon', 'telefoonnummer', 'tel', 'phone']).match(/[+\d][\d\s()-]{5,}/) || [''])[0].replace(/[^\d+]/g, '');
  const opmerking = grab(['opmerkingen', 'opmerking', 'probleem', 'bericht', 'omschrijving']);
  // Vangnet voor vrije tekst zonder labels: de bestaande extractie.
  const fallback = extractDetails(tekst);
  const klantNaam = naam || fallback.customerName || '';
  const klantTel = telefoon || fallback.customerPhone || '';
  // Woonplaats-veld van DRS is "4631 AJ - Hoogerheide": postcode + streepje + plaats.
  const wp = woonplaats.replace(/\s*-\s*/, ' ').replace(/\s+/g, ' ').trim();
  const adres = [straat, wp].filter(Boolean).join(', ') || fallback.customerAddress || '';
  // Plaatsnaam = alles ná de postcode; anders het laatste woord van het adres.
  const plaatsM = (wp || adres).match(/\d{4}\s?[A-Za-z]{2}\s+(.+)$/);
  const plaats = (plaatsM ? plaatsM[1] : (wp.split(' ').pop() || '')).replace(/,.*$/, '').trim();
  if (!klantNaam && !klantTel) return res.status(400).json({ error: 'Geen klantgegevens gevonden in de geplakte tekst. Staat het hele bericht erin (Naam/Telefoon)?' });
  // DUBBEL-CONTROLE (audit 16 okt 2026): plakken maakte ALTIJD een nieuwe kaart — ook als
  // dezelfde opdracht al op het bord, ingeklapt of in de inbox stond. Twee kaarten = twee
  // keer naar de monteur, twee keer in het rapport, twee keer een DRS-fee. Nu eerst
  // kijken (telefoon of postcode, 30 dagen; inbox 7 dagen); bewust doorgaan kan (force).
  if (!req.body?.force) {
    const isMonteur = req.user.role === 'monteur';
    const dubbel = zoekMogelijkDubbel({ phone: klantTel, address: adres, tekst, metInbox: !isMonteur });
    if (dubbel && isMonteur) {
      const o = dubbel.orderId && db().orders.find((x) => x.id === dubbel.orderId);
      // Monteur: alleen details van zijn eigen opdrachten (audit 16 okt — geen inkijk in
      // andermans klussen of in de inbox).
      if (!(o && canTouchOrder(req, o))) return res.status(409).json({ error: 'Deze klant staat waarschijnlijk al in het CRM. Vraag kantoor even na of de opdracht er al is — of maak hem bewust toch aan.', dubbel: { soort: 'verborgen' } });
    }
    if (dubbel) {
      const waar = dubbel.soort === 'inbox' ? `in de inbox (${dubbel.datum})`
        : `${dubbel.ingeklapt ? 'ingeklapt' : 'op het bord'}: "${String(dubbel.titel).slice(0, 60)}" (${getStatusLabels()[dubbel.status] || dubbel.status}, ${dubbel.datum})`;
      return res.status(409).json({ error: `Deze opdracht staat er waarschijnlijk al — zelfde ${dubbel.opTelefoon ? 'telefoonnummer' : 'adres'}, ${waar}.`, dubbel });
    }
  }
  const { customer, suggestions: sugg = [] } = upsertCustomer({ name: klantNaam, phone: klantTel, address: adres, source: 'DRS (geplakt)' });
  const kern = (opmerking || fallback.problem || 'nieuwe opdracht').replace(/\s+/g, ' ').slice(0, 70);
  const order = {
    id: id('ord'),
    // Titel begint ALTIJD met de plaatsnaam (vaste werkafspraak).
    title: plaats ? `${plaats} — ${kern}` : kern,
    description: tekst.slice(0, 4000),
    status: 'nieuw',
    source: 'DRS WhatsApp groep',
    customerId: customer.id,
    // Plakt de monteur zelf (bridge ligt stil), dan is de kaart meteen van hem.
    monteurId: zelf ? zelf.id : null,
    appointmentAt: null, appointmentEndAt: null,
    price: '', urgent: false, notes: '', messageId: null,
    intake: { name: klantNaam, phone: klantTel, email: '', address: adres },
    ...(zelf ? { zelfAangemaaktDoorMonteur: true } : {}),
    createdAt: now(), updatedAt: now(),
  };
  if (sugg.length) order.dataSuggestions = sugg.map((x) => ({ id: id('sug'), field: x.field, value: x.to, current: x.from, at: now(), reason: 'geplakte DRS-opdracht wijkt af van het klantrecord' }));
  db().orders.push(order);
  logActivity(req.user.name, zelf ? 'opdracht zelf geplakt (monteur, DRS-noodroute)' : 'opdracht geplakt (DRS-noodroute)', order.title);
  saveSoon();
  // Zelfde vervolg als goedkeuren: automatisch naar de monteur als dat aanstaat
  // (niet als de monteur 'm zelf plakte — hij heeft het bericht al).
  if (!zelf) maybeAutoSendToMonteur(order, 'approved');
  res.json(withRelations(order));
});

app.patch('/api/orders/:id', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) {
    // Eerlijk zeggen WAAR de kaart is (audit 18 aug): een verouderd bord gaf "Niet
    // gevonden" terwijl de kaart in de prullenbak stond of was samengevoegd.
    const inTrash = (db().trash || []).find((o) => o.id === req.params.id);
    if (inTrash) return res.status(404).json({ error: `Deze kaart staat in de prullenbak${inTrash.deletedBy ? ` (${inTrash.deletedBy})` : ''} — haal hem eerst terug.` });
    return res.status(404).json({ error: 'Deze kaart bestaat niet meer — het bord wordt ververst.' });
  }
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const b = req.body || {};
  { const df = datumVeldFout(b); if (df) return res.status(400).json({ error: df }); }

  // Monteurs mogen alleen status, afspraak en notities aanpassen.
  const allowed = req.user.role === 'monteur'
    ? ['status', 'appointmentAt', 'appointmentEndAt', 'notes']
    : ['title', 'description', 'status', 'source', 'customerId', 'monteurId', 'appointmentAt', 'appointmentEndAt', 'price', 'urgent', 'notes', 'snoozeAt'];

  if (b.status && !isValidStatus(b.status)) return res.status(400).json({ error: 'Ongeldige status' });

  // GELIJKTIJDIG BEWERKEN (28 sep 2026, audit): het opdracht-venster stuurde bij
  // Opslaan de HELE formulierinhoud van het moment van openen terug en zette zo
  // status/notitie die een collega of de monteur intussen had gewijzigd stil terug.
  // Het venster stuurt nu alleen gewijzigde velden, plus per veld de waarde die het
  // zag (`basis`). Wijkt de huidige waarde van DAT veld daarvan af (en is het niet
  // toevallig dezelfde nieuwe waarde), dan 409 i.p.v. overschrijven. Bewust per veld
  // en niet op updatedAt: die wordt door achtergrondtaken (klantbericht, bevestiging,
  // bijlage) zo vaak opgehoogd dat elke opslag een valse melding zou geven.
  // Oude clients zonder `basis` werken ongewijzigd.
  if (b.basis && typeof b.basis === 'object') {
    const norm = (v) => (v == null ? '' : typeof v === 'boolean' ? (v ? '1' : '') : String(v));
    const velden = allowed.filter((k) => k in b && k in b.basis
      && norm(order[k]) !== norm(b.basis[k]) && norm(order[k]) !== norm(b[k]));
    if (velden.length) {
      const namen = { status: 'status', notes: 'notitie', title: 'titel', monteurId: 'monteur', price: 'prijs', source: 'bron', urgent: 'spoed', appointmentAt: 'afspraak', appointmentEndAt: 'afspraak-eind', description: 'omschrijving' };
      return res.status(409).json({
        error: `Deze opdracht is intussen door iemand anders gewijzigd (${velden.map((k) => namen[k] || k).join(', ')}). Herlaad het venster om de nieuwste versie te zien.`,
        conflict: true, velden,
        // Huidige waarden: kiest de gebruiker "blijven", dan neemt het venster deze als
        // nieuwe basis en overschrijft een tweede Opslaan bewust (geen 409-lus).
        huidig: Object.fromEntries(velden.map((k) => [k, order[k] ?? null])),
      });
    }
  }

  // MENSELIJKE CORRECTIE = hoogste waarheid: worden de klantgegevens op de kaart
  // bewerkt, dan werkt dat óók order.intake bij (de kaart-eigen gegevens waar de
  // monteur-dispatch mee wordt opgebouwd). Anders ging een verbeterde kaart alsnog
  // met de oude AI-extractie ("Klant: U") naar de monteur.
  // Alleen de MEEGESTUURDE velden wijzigen (28 sep 2026): het venster stuurt nu
  // alleen wat de gebruiker echt aanpaste; de rest van de aanvraag-gegevens blijft
  // staan (WET 3 — nooit stil overschrijven). Oude clients sturen alle vier mee.
  if (req.user.role !== 'monteur' && b.intake && typeof b.intake === 'object') {
    const oud = order.intake || {};
    const neem = (k, max) => String((k in b.intake ? b.intake[k] : oud[k]) || '').slice(0, max).trim();
    order.intake = {
      ...oud,
      name: neem('name', 120),
      phone: neem('phone', 40),
      email: neem('email', 120),
      address: neem('address', 200),
    };
  }

  // Verplichte notitie: een monteur moet eerst een notitie/omschrijving invullen voordat
  // hij een opdracht naar Offerte verzonden, Afgerond of Geannuleerd verplaatst.
  const NOTE_REQUIRED_STATUSES = noteRequiredStatusKeys();
  if (req.user.role === 'monteur' && b.status && b.status !== order.status && NOTE_REQUIRED_STATUSES.includes(b.status)) {
    const noteAfter = (('notes' in b ? b.notes : order.notes) || '').trim();
    if (!noteAfter) return res.status(400).json({ error: 'Vul eerst een notitie/omschrijving in (wat is er gedaan/afgesproken) voordat je de opdracht op deze status zet.' });
  }

  const prevAppt = order.appointmentAt; // om wijziging/annulering van de afspraak te herkennen
  let changedStatus = false;
  const vorigeStatus = order.status;   // voor de terugdraai-knop bij AI-voorstellen
  for (const k of allowed) {
    if (k in b) {
      if (k === 'status' && b[k] !== order.status) changedStatus = true;
      order[k] = b[k];
    }
  }

  // Automatisch naar "Afspraak ingepland" zodra er een afspraakdatum is gezet,
  // mits de gebruiker niet zelf al een andere status koos en de opdracht nog
  // open/nieuw of zonder afspraakkolom staat.
  if ('appointmentAt' in b && b.appointmentAt && !b.status) {
    const apptKey = appointmentStatusKey();
    if (apptKey && order.status === firstStatusKey() && order.status !== apptKey) {
      order.status = apptKey;
      changedStatus = true;
    }
  }

  // MERK (24 nov 2026): kantoor kiest zo nodig zelf bij welk merk de opdracht hoort (bepaalt
  // de reviewpagina); leeg = weer automatisch (website → soort werk → Key Service).
  if ('merk' in b && req.user.role !== 'monteur') { if (isMerk(b.merk)) order.merk = b.merk; else delete order.merk; }
  // ANNULERINGSREDEN: wat een mens kiest wint van het voorstel uit de notitie. Leeg = keuze weg.
  if ('annuleerReden' in b) {
    if (isReden(b.annuleerReden)) order.annulering = { reden: b.annuleerReden, at: now(), door: req.user.name };
    else delete order.annulering;
  }
  // Een nieuwe herinnering zetten haalt de "opvolgen"-vlag weg.
  if ('snoozeAt' in b) order.snoozeDue = false;
  order.updatedAt = now();
  if (changedStatus) {
    logActivity(req.user.name, `status gewijzigd${b.aiSuggested ? ' (AI-voorstel)' : ''}`, `${order.title} → ${getStatusLabels()[order.status] || order.status}`);
    // Geannuleerd of afgerond → klaarstaande opvolg-appjes intrekken (26 sep 2026).
    if (['geannuleerd', 'afgerond'].includes(order.status)) trekOpvolgingenIn(order.id, `opdracht op ${getStatusLabels()[order.status] || order.status} gezet`);
    // Afrondmoment = de LAATSTE keer dat hij op afgerond ging; heropend → weg (audit 3 okt:
    // een per ongeluk afgeronde en later echt afgeronde opdracht telde in de verkeerde week).
    if (order.status === 'afgerond') order.completedAt = now(); else delete order.completedAt;
    // Annuleringsmoment + "status sinds" (audit 16 okt): het weekrapport telde
    // geannuleerd op updatedAt, dat ook bij inklappen/notities verschuift.
    if (order.status === 'geannuleerd') order.cancelledAt = now(); else delete order.cancelledAt;
    order.statusSince = now();
    // Status gewijzigd van een INGEKLAPTE opdracht → terug op het bord (audit 16 okt): een
    // vanuit het archief afgeronde klus kwam nooit in de kolom Afgerond (en dus ook niet in
    // het dagrapport), een heropende klus bleef onzichtbaar. Zondag klapt hij vanzelf weer
    // in, in de juiste week.
    if (order.archivedWeek) {
      logActivity(req.user.name, 'opdracht terug op het bord (status gewijzigd)', `${order.title} — was ingeklapt in ${order.archivedWeek.label || order.archivedWeek.key}`);
      delete order.archivedWeek;
    }
    // Niet meer afgerond → automatische DRS-fee terug (wordt bij opnieuw afronden weer geboekt).
    if (vorigeStatus === 'afgerond' && order.status !== 'afgerond') {
      const n = removeAutoFeeForOrder(order.id);
      if (n) logActivity('systeem', 'DRS-fee teruggedraaid', `${order.title} (niet meer afgerond)`);
    }
    // Kwam deze status uit een AI-STATUSVOORSTEL? Leg dat vast met de vorige status,
    // zodat er een weg terug is ("Toch niet"-knop op de kaart). Zonder dit was een
    // verkeerd toegepast voorstel onomkeerbaar én onzichtbaar.
    if (b.aiSuggested) {
      order.aiStatusChange = { from: vorigeStatus, to: order.status, at: now(), by: req.user.name, evidence: String(b.aiEvidence || '').slice(0, 300) };
    } else if (order.aiStatusChange) {
      delete order.aiStatusChange; // een mens heeft de status daarna zelf gekozen
    }
    // Terugkoppeling voor DRS-opdrachten via de controle-groep (bv. Abdel).
    maybeSendTerugkoppeling(order);
  }
  // Auto-versturen naar monteur bij het inplannen van een afspraak (indien ingesteld).
  if ('appointmentAt' in b && b.appointmentAt) {
    maybeAutoSendToMonteur(order, 'appointment');
    // Afspraak nieuw of verzet → melding op de telefoon van de monteur (21 sep).
    if (order.monteurId && !zelfdeTijd(prevAppt, order.appointmentAt)) {
      pushNaarMonteur(order, { title: prevAppt ? 'Afspraak verzet' : 'Afspraak ingepland', body: `${order.title} — ${String(order.appointmentAt).replace('T', ' ')}` });
    }
    // Nieuwe of gewijzigde afspraak -> bevestiging met (nieuwe) datum naar de klant.
    // maybeSendAppointmentConfirm stuurt opnieuw zodra de datum/tijd verandert.
    maybeSendAppointmentConfirm(order).catch(() => {});
  }
  // Afspraak weggehaald (geannuleerd): event verdwijnt via de Google-sync hieronder en
  // uit de CRM-agenda; klant krijgt (indien gevraagd) een annuleringsbericht.
  if ('appointmentAt' in b && !b.appointmentAt && prevAppt) {
    if (order.monteurId) pushNaarMonteur(order, { title: 'Afspraak geannuleerd', body: `${order.title} — stond op ${String(prevAppt).replace('T', ' ')}` });
    maybeSendAppointmentCancel(order, prevAppt, { notify: !!b.notifyCustomer }).catch(() => {});
  }
  saveSoon();
  // Google Agenda bijwerken zodra afspraak/monteur/status wijzigt (maakt, verplaatst,
  // of verwijdert het event). Best-effort — niet awaiten.
  if ('appointmentAt' in b || 'appointmentEndAt' in b || 'monteurId' in b || 'status' in b) syncOrderToGoogle(order);
  res.json(withRelations(order));
});

// Meerdere opdrachten samenvoegen tot één (zelfde klant, dubbele kaarten).
// De 'primaire' opdracht behoudt alles; de rest gaat erin op (historie + foto's).
app.post('/api/orders/merge', requirePerm('orders'), (req, res) => {
  const { primaryId, mergeIds } = req.body || {};
  const primary = db().orders.find((o) => o.id === primaryId);
  if (!primary || !Array.isArray(mergeIds) || !mergeIds.length) {
    return res.status(400).json({ error: 'Kies een hoofdkaart en minstens één kaart om samen te voegen' });
  }
  primary.thread = primary.thread || [];
  primary.attachments = primary.attachments || [];
  // Andere klant samenvoegen alleen met expliciete bevestiging (force) — punt 12.
  const vreemd = mergeIds.map((mid) => db().orders.find((o) => o.id === mid)).filter((o) => o && o.customerId && primary.customerId && o.customerId !== primary.customerId);
  if (vreemd.length && !req.body?.force) {
    return res.status(409).json({ error: `${vreemd.length} kaart(en) horen bij een andere klant — bevestig het samenvoegen expliciet.`, andereKlant: true });
  }
  let merged = 0;
  for (const mid of mergeIds) {
    if (mid === primaryId) continue;
    const i = db().orders.findIndex((o) => o.id === mid);
    if (i < 0) continue;
    const other = db().orders[i];
    // historie en bijlagen overnemen (bijlages ontdubbeld op inhoud)
    primary.thread.push(...(other.thread || []));
    primary.attachments = mergeAttachments(primary.attachments || [], other.attachments || []);
    // Facturen/offertes van de bronkaart horen bij de hoofdkaart (audit 16 sep):
    // anders zag de hoofdkaart geen factuur en stond de klus bij "nog te factureren".
    for (const inv of db().invoices || []) if (inv.orderId === mid) inv.orderId = primaryId;
    if (!primary.invoiceId && other.invoiceId) primary.invoiceId = other.invoiceId;
    void db().invoices;
    // ontbrekende velden aanvullen
    if (!primary.description && other.description) primary.description = other.description;
    if (!primary.appointmentAt && other.appointmentAt) primary.appointmentAt = other.appointmentAt;
    if (!primary.price && other.price) primary.price = other.price;
    if (other.notes) primary.notes = `${primary.notes ? primary.notes + '\n' : ''}${other.notes}`;
    const overgezetCats = [];
    // "Gemeld aan DRS" gaat mee naar de hoofdkaart (16 okt): anders kon de hoofdkaart
    // nogmaals als afgerond gemeld worden terwijl de bronkaart al gemeld was.
    for (const [cat, g] of Object.entries(other.drsGemeld || {})) {
      if (!primary.drsGemeld) primary.drsGemeld = {};
      const huidig = primary.drsGemeld[cat];
      if (!huidig || String(g.datum || '') < String(huidig.datum || '')) { primary.drsGemeld[cat] = { ...g, samengevoegdVan: other.id }; overgezetCats.push(cat); }
    }
    // AFGEROND GAAT MEE (audit 16 okt): was de samengevoegde kaart al afgerond en de
    // hoofdkaart nog niet, dan is de klus gedaan — anders bleef de hoofdkaart open staan en
    // werd hij later nóg een keer afgerond (tweede fee, nogmaals in het dagrapport).
    const overgezet = { primaryId, vorigeStatus: primary.status, vorigCompletedAt: primary.completedAt || null, statusOvergenomen: false, feeOvergezet: false, drsCats: [], bronGewijzigd: null };
    if (other.status === 'afgerond' && primary.status !== 'afgerond') {
      overgezet.statusOvergenomen = true;
      primary.status = 'afgerond';
      primary.completedAt = other.completedAt || now();
      primary.statusSince = now();
      delete primary.cancelledAt;
      logActivity(req.user.name, 'status overgenomen bij samenvoegen', `${primary.title} → afgerond (van "${(other.title || '').slice(0, 50)}")`);
    }
    // DRS-herkomst gaat mee (audit 16 okt): een DRS-klus samengevoegd met een eigen kaart
    // van dezelfde klant viel anders uit het DRS-rapport en kreeg geen fee.
    if (isDrsOrder(other) && !isDrsOrder(primary)) {
      if (other.originGroup && !primary.originGroup) { overgezet.bronGewijzigd = { originGroup: true }; primary.originGroup = other.originGroup; }
      else { overgezet.bronGewijzigd = { source: primary.source || '' }; primary.source = /\bdrs\b/i.test(other.source || '') ? other.source : 'DRS WhatsApp groep'; }
      if (!primary.intake && other.intake) primary.intake = { ...other.intake };
    }
    // Eén klus = één DRS-fee: de fee van de bronkaart gaat over naar de hoofdkaart.
    const feeWeg = herkoppelDrsFee(other.id, primaryId);
    overgezet.feeOvergezet = feeWeg > 0;
    if (feeWeg) logActivity('systeem', feeWeg > 0 ? 'DRS-fee overgezet naar de hoofdkaart' : 'dubbele DRS-fee vervallen (samengevoegd)', primary.title);
    // NAAR DE PRULLENBAK, niet hard weg (17 aug, Vught-casus): een samengevoegde
    // bronkaart verdween definitief — wie per ongeluk op Samenvoegen tikte was de
    // kaart kwijt en vond niets terug in de prullenbak. Nu is hij daar gewoon terug
    // te halen, met een notitie waar de inhoud heen is.
    const [bron] = db().orders.splice(i, 1);
    bron.deletedAt = now();
    bron.deletedBy = `samengevoegd met "${(primary.title || primaryId).slice(0, 60)}" door ${req.user.name}`;
    // Wat er naar de hoofdkaart ging (status, DRS-vinkjes, fee): nodig om het terug te draaien
    // als de bronkaart uit de prullenbak wordt teruggehaald (audit 16 okt).
    overgezet.drsCats = overgezetCats;
    bron.samengevoegdIn = overgezet;
    // De bestanden horen nu bij de hoofdkaart — de bron-verwijzingen leegmaken,
    // anders zou het opruimen van de prullenbak bestanden wissen die de hoofdkaart
    // nog gebruikt.
    bron.attachments = [];
    db().trash.unshift(bron);
    merged++;
  }
  if (db().trash.length > 500) {
    const old = db().trash.splice(500);
    verwijderBestandenAlsOngebruikt(old.flatMap((o) => (o.attachments || []).map((a) => a.file)));
  }
  // historie netjes op tijd sorteren
  primary.thread.sort((a, b) => (a.at || '').localeCompare(b.at || ''));
  primary.updatedAt = now();
  logActivity(req.user.name, 'kaarten samengevoegd', `${primary.title} (+${merged})`);
  saveSoon();
  res.json(withRelations(primary));
});

// Verwijderen = naar de prullenbak verplaatsen (terug te halen).
app.delete('/api/orders/:id', requirePerm('deleteOrders'), (req, res) => {
  const orders = db().orders;
  const i = orders.findIndex((o) => o.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  const [removed] = orders.splice(i, 1);
  trekOpvolgingenIn(removed.id, 'opdracht naar de prullenbak');
  // Weggegooid (bv. als dubbele kaart) → ook de automatische DRS-fee weg (audit 16 okt).
  if (removeAutoFeeForOrder(removed.id)) logActivity('systeem', 'DRS-fee teruggedraaid', `${removed.title} (naar de prullenbak)`);
  removed.deletedAt = now();
  removed.deletedBy = req.user.name;
  if (removed.googleEvent) removeOrderFromGoogle(removed); // event uit Google halen
  db().trash.unshift(removed);
  if (db().trash.length > 500) {
    // oudste boven de 500 definitief opruimen (incl. bestanden)
    const old = db().trash.splice(500);
    verwijderBestandenAlsOngebruikt(old.flatMap((o) => (o.attachments || []).map((a) => a.file)));
  }
  logActivity(req.user.name, 'opdracht naar prullenbak', removed.title);
  saveSoon();
  res.json({ ok: true });
});

// Prullenbak bekijken
app.get('/api/trash', requirePerm('deleteOrders'), (req, res) => {
  // LET OP: niet `.map(withRelations)` — map geeft het volgnummer mee als tweede argument, en
  // withRelations ziet dat als zijn opzoektabel. Met één opdracht ging het goed (nummer 0), vanaf
  // de tweede crashte de hele prullenbak ("Cannot read properties of undefined (reading 'get')").
  res.json(db().trash.map((o) => withRelations(o)));
});

// Opdracht terughalen uit de prullenbak
app.post('/api/trash/:id/restore', requirePerm('deleteOrders'), (req, res) => {
  const i = db().trash.findIndex((o) => o.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  const [order] = db().trash.splice(i, 1);
  delete order.deletedAt; delete order.deletedBy;
  order.updatedAt = now();
  // SAMENVOEGEN TERUGDRAAIEN (audit 16 okt): kwam deze kaart uit een samenvoeging, dan wat er
  // naar de hoofdkaart ging terugzetten — anders twee DRS-fees, en de hoofdkaart bleef
  // "afgerond" en "gemeld aan DRS" (zijn echte klus kwam dan nooit in het rapport).
  const sv = order.samengevoegdIn;
  if (sv && sv.primaryId) {
    const prim = db().orders.find((o) => o.id === sv.primaryId);
    if (prim) {
      if (sv.feeOvergezet) herkoppelDrsFee(prim.id, order.id);
      for (const cat of sv.drsCats || []) {
        if (prim.drsGemeld && prim.drsGemeld[cat] && prim.drsGemeld[cat].samengevoegdVan === order.id) delete prim.drsGemeld[cat];
      }
      if (prim.drsGemeld && !Object.keys(prim.drsGemeld).length) delete prim.drsGemeld;
      if (sv.statusOvergenomen && prim.status === 'afgerond') {
        prim.status = sv.vorigeStatus || 'open';
        if (sv.vorigCompletedAt) prim.completedAt = sv.vorigCompletedAt; else delete prim.completedAt;
        prim.statusSince = now();
        if (!sv.feeOvergezet) removeAutoFeeForOrder(prim.id);
      }
      if (sv.bronGewijzigd && sv.bronGewijzigd.originGroup) delete prim.originGroup;
      else if (sv.bronGewijzigd && 'source' in sv.bronGewijzigd) prim.source = sv.bronGewijzigd.source;
      prim.updatedAt = now();
      logActivity(req.user.name, 'samenvoegen teruggedraaid', `${order.title} los van "${(prim.title || '').slice(0, 50)}"`);
    }
    delete order.samengevoegdIn;
  }
  db().orders.push(order);
  logActivity(req.user.name, 'opdracht teruggehaald', order.title);
  saveSoon();
  res.json(withRelations(order));
});

// Definitief verwijderen uit de prullenbak (incl. bestanden)
app.delete('/api/trash/:id', requirePerm('hardDelete'), (req, res) => {
  const i = db().trash.findIndex((o) => o.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  const [order] = db().trash.splice(i, 1);
  // Bestanden alleen weg als geen andere kaart/bericht/taak ze nog gebruikt (gedeelde
  // bestanden sinds de ontdubbeling van 16 sep).
  verwijderBestandenAlsOngebruikt([...(order.attachments || []), ...(order.thread || []).flatMap((t) => t.attachments || [])].map((a) => a.file));
  logActivity(req.user.name, 'opdracht definitief verwijderd', order.title);
  saveSoon();
  res.json({ ok: true });
});

// Prullenbak helemaal legen (alleen admin)
app.post('/api/trash/empty', requirePerm('hardDelete'), (req, res) => {
  const count = db().trash.length;
  const files = db().trash.flatMap((o) => [...(o.attachments || []), ...(o.thread || []).flatMap((t) => t.attachments || [])].map((a) => a.file));
  db().trash = [];
  verwijderBestandenAlsOngebruikt(files);
  logActivity(req.user.name, 'prullenbak geleegd', `${count} opdrachten`);
  saveSoon();
  res.json({ ok: true, removed: count });
});

// Markeer een opdracht als 'geopend/gezien' (voor de statusstip op de kaart).
app.post('/api/orders/:id/seen', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  let changed = false;
  if (!order.openedAt) { order.openedAt = now(); changed = true; }
  // 'Klant heeft gereageerd'-melding wegklikken zodra je de kaart opent.
  if (order.customerReplied) { order.customerReplied = false; changed = true; }
  if (order.unreadReplies) { order.unreadReplies = 0; changed = true; }
  if (order.snoozeDue) { order.snoozeDue = false; changed = true; } // opvolg-vlag gezien
  if (changed) saveSoon();
  res.json({ ok: true });
});

// Bijlage handmatig toevoegen aan een opdracht (foto/video/document).
// Verwacht JSON: { filename, mime, dataBase64 }.
// 28 sep 2026 (audit server GEMIST 1): hashen en wegschrijven gaan asynchroon
// (saveBufferAsync) — een video van 20 MB legde de hele server anders ±0,7 s stil.
// Ná het wachten wordt de kaart OPNIEUW opgezocht via db(): zo ziet de opslag de
// wijziging gegarandeerd (de proxy telt alleen wat ná het opvragen wordt aangeraakt),
// en een kaart die intussen naar de prullenbak ging krijgt geen spook-bijlage.
function bijlageAanKaartHangen(req, res, orderId, saved) {
  const order = db().orders.find((o) => o.id === orderId);
  if (!order) {
    if (!saved.hergebruikt) verwijderBestandenAlsOngebruikt([saved.file]);
    return res.status(404).json({ error: 'Niet gevonden — de opdracht is intussen verwijderd' });
  }
  saved.uploadedBy = req.user.name;
  // Zelfde foto nogmaals op deze kaart? Dan geen tweede verwijzing (audit 16 sep).
  const voor = (order.attachments || []).length;
  order.attachments = mergeAttachments(order.attachments || [], [saved]);
  const dubbel = order.attachments.length === voor;
  order.updatedAt = now();
  if (!dubbel) logActivity(req.user.name, 'bijlage toegevoegd', `${order.title}: ${saved.filename}`);
  saveSoon();
  return res.json({ ...withRelations(order), ...(dubbel ? { dubbel: true } : {}) });
}
app.post('/api/orders/:id/attachments', requireAuth, async (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const { filename, mime, dataBase64 } = req.body || {};
  if (!dataBase64) return res.status(400).json({ error: 'Geen bestand ontvangen' });
  let buffer;
  try {
    buffer = req.uploadBase64
      ? await base64NaarBytes(req.uploadBase64) // in blokken, met pauzes (upload-body.js)
      : Buffer.from(String(dataBase64).split(',').pop(), 'base64');
  } catch { return res.status(400).json({ error: 'Ongeldig bestand' }); }
  req.body = null; req.rawBody = null; req.uploadBase64 = null; // niet langer vasthouden dan nodig
  const saved = await saveBufferAsync(buffer, { mime, filename });
  if (!saved) return res.status(400).json({ error: 'Bestand te groot of leeg (max 25 MB)' });
  return bijlageAanKaartHangen(req, res, req.params.id, saved);
});
// RUWE UPLOAD (28 sep 2026, audit server GEMIST 1): het bestand zelf als body
// (Content-Type = het bestandstype, ?filename=…), zonder base64 en zonder JSON —
// het gaat in stukjes rechtstreeks naar schijf en wordt onderweg gehasht. Zelfde
// rechten, grens (25 MB) en ontdubbeling als de JSON-route hierboven. Het scherm
// (app.js) kan hier het File-object direct naartoe sturen i.p.v. readAsDataURL.
const TE_GROOT_TEKST = 'Bestand te groot. Een foto of video mag maximaal 25 MB zijn — maak hem kleiner en probeer opnieuw.';
app.post('/api/orders/:id/attachments/raw', requireAuth, async (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const mime = String(req.headers['content-type'] || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  if (/json|x-www-form-urlencoded|multipart/.test(mime)) return res.status(400).json({ error: 'Stuur het bestand zelf als body (Content-Type = bestandstype)' });
  const maxBytes = Number(process.env.MAX_UPLOAD_BYTES || 25 * 1024 * 1024);
  if (Number(req.headers['content-length'] || 0) > maxBytes) return res.status(413).json({ error: TE_GROOT_TEKST });
  const filename = String(req.query.filename || '').replace(/[\r\n"/\\]/g, '').slice(0, 200);
  let saved;
  try { saved = await saveStream(req, { mime, filename }); }
  catch (e) {
    if (e.code === 'TE_GROOT') return res.status(413).json({ error: TE_GROOT_TEKST });
    throw e;
  }
  if (!saved) return res.status(400).json({ error: 'Geen bestand ontvangen' });
  return bijlageAanKaartHangen(req, res, req.params.id, saved);
});

// Bijlage verwijderen van een opdracht.
// Ook de MONTEUR mag een foto van zijn EIGEN kaart weghalen (audit 16 sep): toevoegen
// mocht al, verwijderen eiste kantoor — een verkeerde foto kostte dan een telefoontje.
app.delete('/api/orders/:id/attachments/:attId', requireAuth, (req, res) => {
  if (req.user.role !== 'monteur' && !can(req.user, 'orders')) return res.status(403).json({ error: 'Geen toegang' });
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const att = (order.attachments || []).find((a) => a.id === req.params.attId);
  if (att) {
    if (order.werkbon?.signatureAttachmentId === att.id) return res.status(400).json({ error: 'De werkbon-handtekening kan niet verwijderd worden' });
    order.attachments = order.attachments.filter((a) => a.id !== req.params.attId);
    verwijderBestandenAlsOngebruikt([att.file]);
    order.updatedAt = now(); saveSoon();
  }
  res.json(withRelations(order));
});

// ---------- Inbox / AI-controlewachtrij ----------
// Alleen met het inbox-recht (audit F4, 23 nov 2026): de lijst bevat naam, telefoon, adres
// en tekst van ELKE nieuwe aanvraag. Voorheen kon elke ingelogde monteur hem uitlezen.
app.get('/api/reviews', requirePerm('inbox'), (req, res) => {
  const status = req.query.status || 'pending';
  const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 150));
  const offset = Math.max(0, Number(req.query.offset) || 0);
  // Snelle O(1)-opzoeking van berichten (voorheen O(n²) -> traag bij veel berichten).
  const msgById = new Map(db().messages.map((m) => [m.id, m]));
  const all = db().reviews
    .filter((r) => (status === 'all' ? true : r.status === status))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  // KLANT-HINT: laat op elk inbox-item zien of de afzender een BEKENDE klant is
  // (harde identificatoren: écht WhatsApp-afzendernummer, écht e-mailadres, of de
  // geëxtraheerde contactgegevens) en of die klant een open kaart heeft. Zo hoeft
  // niemand meer zelf uit te zoeken "wie is dit?" bij bv. een annulering.
  // Eén index per aanroep i.p.v. een scan over alle klanten en kaarten per item
  // (audit 16 sep: 150 items × duizenden klanten bij elke inbox-verversing).
  const perTel = new Map(); const perMail = new Map();
  for (const c of db().customers || []) {
    const p = matchPhone(c.phone || ''); if (p.length >= 6 && !perTel.has(p)) perTel.set(p, c);
    const e = String(c.email || '').toLowerCase(); if (e && !perMail.has(e)) perMail.set(e, c);
  }
  const openPerKlant = new Map(); // nieuwste open kaart per klant
  for (const o of db().orders || []) {
    if (!o.customerId || o.archivedWeek || ['afgerond', 'geannuleerd'].includes(o.status)) continue;
    const cur = openPerKlant.get(o.customerId);
    if (!cur || String(o.updatedAt || '') > String(cur.updatedAt || '')) openPerKlant.set(o.customerId, o);
  }
  const zoekKlant = ({ phone, email }) => {
    if (email && perMail.has(String(email).toLowerCase())) return perMail.get(String(email).toLowerCase());
    const p = matchPhone(phone || ''); return p.length >= 6 ? (perTel.get(p) || null) : null;
  };
  const knownCustomerFor = (r, m) => {
    try {
      let c = null;
      if (m && m.channel === 'whatsapp' && !m.group) {
        const p = m.fromPhone || senderPhoneFromText(m.body);
        if (p) c = zoekKlant({ phone: p });
      } else if (m && m.channel === 'email') {
        const em = (String(m.sender || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [''])[0];
        if (em) c = zoekKlant({ email: em });
      }
      if (!c && r.suggestion) c = zoekKlant({ phone: r.suggestion.customerPhone, email: r.suggestion.customerEmail });
      if (!c) return null;
      const open = openPerKlant.get(c.id) || null;
      return { id: c.id, name: c.name || '', openOrderId: open ? open.id : null, openOrderTitle: open ? open.title : '' };
    } catch { return null; }
  };
  const items = all.slice(offset, offset + limit).map((r) => {
    const m = msgById.get(r.messageId) || null;
    return { ...r, message: m, knownCustomer: r.status === 'pending' || r.status === 'overige' ? knownCustomerFor(r, m) : null };
  });
  // Teller: onvolledige opdracht-groepsberichten die nog bij "Geen aanvraag" staan (4 okt).
  const onvolledig = db().reviews.filter((r) => r.status === 'overige' && r.onvolledigeOpdracht).length;
  res.json({ items, total: all.length, offset, limit, onvolledig });
});

app.post('/api/reviews/:id/approve', requirePerm('inbox'), (req, res) => {
  const review = db().reviews.find((r) => r.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Niet gevonden' });
  if (!['pending', 'overige'].includes(review.status)) return res.status(400).json({ error: 'Al verwerkt' });
  const order = applyReview(review, { actorName: req.user.name, overrides: req.body || {} });
  maybeAutoSendToMonteur(order, 'approved');
  // Vangnet: is er bij binnenkomst geen ontvangstbevestiging gestuurd, doe het nu alsnog.
  maybeSendConfirmationOnApprove(order, review).catch(() => {});
  res.json({ review, order: withRelations(order) });
});

// Is dit een opdracht uit de DRS/Raf Breda-groep? → isDrsOrder uit drs-rapport.js (één bron
// van waarheid, ook voor het DRS-rapport en de terugkoppeling).

// Automatisch versturen naar de monteur als dat is ingesteld én toegestaan op de dag
// van vandaag, en de juiste trigger optreedt. Niet dubbel versturen.
function maybeAutoSendToMonteur(order, event) {
  const cfg = db().settings.monteurDispatch || {};
  if (!cfg.autoEnabled) { console.log(`[autosend] uit — automatisch versturen staat niet aan (${order.title})`); return; }
  if (cfg.trigger !== event) { console.log(`[autosend] trigger '${cfg.trigger}' != gebeurtenis '${event}' — overgeslagen (${order.title})`); return; }
  if (cfg.onlyDrs !== false && !isDrsOrder(order)) { console.log(`[autosend] geen DRS-opdracht — overgeslagen (${order.title})`); return; }
  if (order.sentToMonteur) { console.log(`[autosend] al verstuurd — overgeslagen (${order.title})`); return; }
  if (order.zelfAangemaaktDoorMonteur) { console.log(`[autosend] door de monteur zelf aangemaakt — niet naar zijn eigen groep sturen (${order.title})`); return; }
  if (!autoSendAllowedToday()) { console.log(`[autosend] vandaag niet ingeschakeld (dag staat uit) — overgeslagen (${order.title})`); return; }
  // Trefwoord-routering (bv. "schuifpui" -> Abdel) gaat vóór de standaardmonteur.
  const routed = routeMonteurForOrder(order);
  const monteur = routed || db().monteurs.find((m) => m.id === (cfg.autoMonteurId || order.monteurId));
  if (!monteur) { console.log(`[autosend] geen monteur gekozen (autoMonteurId leeg?) — overgeslagen (${order.title})`); return; }
  if (!monteur.waGroup) { console.log(`[autosend] monteur ${monteur.name} heeft geen WhatsApp-groep — overgeslagen (${order.title})`); return; }
  // Kwam de opdracht uit de groep van deze monteur zelf (bv. doorgestuurd en als DRS gemarkeerd)?
  // Dan niet nog eens terug in die groep (audit 16 okt).
  if (order.originGroup && String(order.originGroup).trim().toLowerCase() === String(monteur.waGroup).trim().toLowerCase()) { console.log(`[autosend] opdracht komt uit de groep van ${monteur.name} zelf — overgeslagen (${order.title})`); return; }
  if (!order.monteurId) order.monteurId = monteur.id;
  const r = queueToMonteur(order, monteur, 'automatisch');
  if (!r.error) { console.log(`[autosend] in wachtrij -> ${monteur.name} (${monteur.waGroup})`); logActivity('systeem', 'automatisch naar monteur', `${order.title} -> ${monteur.name}`); saveSoon(); }
  else console.log('[autosend] queueToMonteur fout:', r.error);
}

// Kiest op basis van trefwoorden in titel/omschrijving een specifieke monteur-groep.
// Bv. een regel { keyword: "schuifpui", monteurId: <Abdel> } stuurt schuifpui-
// opdrachten naar Abdel i.p.v. de standaardmonteur. Geeft null als niets matcht.
function routeMonteurForOrder(order) {
  const cfg = db().settings.monteurDispatch || {};
  const routes = Array.isArray(cfg.keywordRoutes) ? cfg.keywordRoutes : [];
  if (!routes.length) return null;
  const hay = `${order.title || ''} ${order.description || ''}`.toLowerCase();
  for (const r of routes) {
    const kw = String(r.keyword || '').toLowerCase().trim();
    if (kw && r.monteurId && hay.includes(kw)) {
      const m = db().monteurs.find((x) => x.id === r.monteurId);
      if (m && m.waGroup) return m;
    }
  }
  return null;
}

// Volautomatisch (trigger 'intake'): zodra een DRS-opdracht binnenkomt, meteen zelf
// goedkeuren (kaart aanmaken) én naar de monteur sturen — zonder handmatige stap.
function maybeIntakeAutoSend(result) {
  const cfg = db().settings.monteurDispatch || {};
  if (!cfg.autoEnabled || cfg.trigger !== 'intake') return;
  if (!autoSendAllowedToday()) { console.log('[intake] vandaag niet ingeschakeld (dag/aan-uit)'); return; }
  const monteur = db().monteurs.find((m) => m.id === cfg.autoMonteurId);
  if (!monteur) { console.log('[intake] geen monteur gekozen'); return; }
  if (!monteur.waGroup) { console.log('[intake] monteur heeft geen WhatsApp-groep'); return; }

  let order = null;
  const review = result && result.review;
  if (review && review.status === 'pending' && review.suggestion?.relevant) {
    // Klant heeft al een open opdracht (2 okt 2026, wens eigenaar "geen automatische
    // aanvullingen")? Dan beslist de assistente in de inbox — nooit stil samenvoegen.
    if (review.autoOvergeslagen) { console.log('[intake] klant heeft al een open opdracht — handmatig beoordelen'); return; }
    const msg = db().messages.find((m) => m.id === review.messageId);
    if (cfg.onlyDrs !== false && !(msg && isWhatsappOrderGroup(msg.group))) { console.log('[intake] niet uit DRS-groep, overgeslagen'); return; }
    order = applyReview(review, { actorName: 'AI (volautomatisch)', auto: true });
  } else if (review && review.orderId) {
    order = db().orders.find((o) => o.id === review.orderId); // al goedgekeurd door drempel
  } else if (result && result.mergedIntoOrder) {
    order = db().orders.find((o) => o.id === result.mergedIntoOrder); // aan bestaande kaart gehangen
  } else {
    console.log('[intake] geen bruikbare opdracht uit dit bericht (geklets/overige/dubbel)');
    return;
  }
  if (!order) { console.log('[intake] opdracht niet gevonden'); return; }
  if (cfg.onlyDrs !== false && !isDrsOrder(order)) { console.log('[intake] opdracht is geen DRS-opdracht'); return; }
  if (order.sentToMonteur) { console.log('[intake] al naar monteur verstuurd'); return; }
  // Trefwoord-routering (bv. schuifpui -> Abdel) gaat vóór de standaardmonteur.
  const target = routeMonteurForOrder(order) || monteur;
  if (!target.waGroup) { console.log('[intake] doelmonteur heeft geen WhatsApp-groep'); return; }
  if (!order.monteurId) order.monteurId = target.id;
  const r = queueToMonteur(order, target, 'volautomatisch');
  if (!r.error) { console.log(`[intake] volautomatisch in wachtrij -> ${target.name} (${target.waGroup})`); logActivity('systeem', 'volautomatisch naar monteur', `${order.title} -> ${target.name}`); }
  else console.log('[intake] queueToMonteur fout:', r.error);
  saveSoon();
}

// Eén review afwijzen + als leersignaal opslaan (herbruikbaar voor bulk).
function rejectReview(review, user, b = {}) {
  if (review.status !== 'rejected') review.prevStatus = review.status; // voor Terugzetten
  review.status = 'rejected';
  review.reviewedBy = user.name;
  review.reviewedAt = now();
  review.rejectReason = b.reason || '';
  review.rejectNote = b.note || '';
  review.rejectShouldBe = b.shouldBe || '';
  const msg = db().messages.find((m) => m.id === review.messageId);
  db().feedback.unshift({
    id: id('fb'), type: 'reject', at: now(), by: user.name, channel: review.channel, reviewId: review.id,
    reason: b.reason || 'Afgewezen (geen reden opgegeven)', note: b.note || '', shouldBe: b.shouldBe || '',
    aiStatus: review.suggestion?.aiStatus || review.suggestion?.status,
    sample: (msg?.body || '').slice(0, 400),
  });
}

app.post('/api/reviews/:id/reject', requirePerm('inbox'), (req, res) => {
  const review = db().reviews.find((r) => r.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Niet gevonden' });
  if (!['pending', 'overige'].includes(review.status)) return res.status(400).json({ error: 'Al verwerkt' });
  rejectReview(review, req.user, req.body || {});
  logActivity(req.user.name, 'review afgewezen', `${review.suggestion?.title || ''}${req.body?.reason ? ' — ' + req.body.reason : ''}`);
  saveSoon();
  res.json({ review });
});

// Reden ACHTERAF bij een afwijzing (16 sep, 1-klik afwijzen): de assistente wijst
// direct af en kan daarna via de toast alsnog een reden/correctie meegeven — die
// wordt op de review én op het leervoorbeeld (feedback) bijgewerkt.
app.post('/api/reviews/:id/reject-reason', requirePerm('inbox'), (req, res) => {
  const review = db().reviews.find((r) => r.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Niet gevonden' });
  if (review.status !== 'rejected') return res.status(400).json({ error: 'Dit bericht is niet afgewezen' });
  const b = req.body || {};
  review.rejectReason = String(b.reason || '').slice(0, 120);
  review.rejectNote = String(b.note || '').slice(0, 600);
  review.rejectShouldBe = String(b.shouldBe || '').slice(0, 80);
  const fb = (db().feedback || []).find((f) => f.type === 'reject' && f.reviewId === review.id);
  if (fb) { fb.reason = review.rejectReason || 'Afgewezen (geen reden opgegeven)'; fb.note = review.rejectNote; fb.shouldBe = review.rejectShouldBe; void db().feedback; }
  logActivity(req.user.name, 'afwijsreden toegevoegd', `${review.suggestion?.title || ''} — ${review.rejectReason || review.rejectNote || review.rejectShouldBe}`);
  saveSoon();
  res.json({ review });
});

// BULK afwijzen: meerdere ids tegelijk, of alle 'overige' (geklets), of alle pending.
app.post('/api/reviews/bulk-reject', requirePerm('inbox'), (req, res) => {
  const b = req.body || {};
  let targets = [];
  if (Array.isArray(b.ids) && b.ids.length) {
    targets = db().reviews.filter((r) => b.ids.includes(r.id) && ['pending', 'overige'].includes(r.status));
  } else if (b.scope === 'overige') {
    targets = db().reviews.filter((r) => r.status === 'overige');
  } else if (b.scope === 'pending') {
    targets = db().reviews.filter((r) => r.status === 'pending');
  } else {
    return res.status(400).json({ error: 'Geef ids of scope (overige/pending) op' });
  }
  targets.forEach((r) => rejectReview(r, req.user, { reason: b.reason || '' }));
  logActivity(req.user.name, 'bulk afgewezen', `${targets.length} berichten${b.reason ? ' — ' + b.reason : ''}`);
  saveSoon();
  res.json({ ok: true, count: targets.length });
});

// BULK accepteren: keur alle pending reviews goed met AI-zekerheid >= drempel.
app.post('/api/reviews/bulk-approve', requirePerm('inbox'), (req, res) => {
  const _mc = Number(req.body?.minConfidence); const minPct = Math.max(0, Math.min(100, Number.isFinite(_mc) ? _mc : 80));
  const min = minPct / 100;
  const targets = db().reviews.filter((r) => r.status === 'pending' && !r.suggestion?.aiNotOrder && (r.suggestion?.confidence || 0) >= min);
  let count = 0;
  for (const r of targets) {
    try {
      const order = applyReview(r, { actorName: `${req.user.name} (bulk >=${minPct}%)` }); count++;
      maybeSendConfirmationOnApprove(order, r).catch(() => {}); // vangnet-bevestiging
      // ZELFDE BEHANDELING ALS LOS GOEDKEUREN: ook bij bulk moet de opdracht naar de
      // WhatsApp-groep van de monteur. Dat ontbrak, waardoor kaarten wel op het bord
      // stonden maar de monteur ze nooit kreeg (pas hersteld bij een serverherstart).
      // De guard order.sentToMonteur voorkomt dubbel versturen.
      maybeAutoSendToMonteur(order, 'approved');
    } catch { /* skip */ }
  }
  logActivity(req.user.name, 'bulk goedgekeurd', `${count} berichten met AI-zekerheid >= ${minPct}%`);
  saveSoon();
  res.json({ ok: true, count, minPct });
});

// OPSCHONEN: laat alle pending berichten opnieuw door het ruisfilter lopen.
// Geklets verschuift naar 'overige', zodat de hoofdinbox alleen echte aanvragen houdt.
app.post('/api/reviews/recategorize', requirePerm('inbox'), (req, res) => {
  const messages = db().messages;
  let moved = 0;
  for (const r of db().reviews) {
    if (r.status !== 'pending') continue;
    const m = messages.find((x) => x.id === r.messageId);
    if (!m) continue;
    const rel = scoreRelevance({ subject: m.subject, body: m.body, hasAttachments: (m.attachments || []).length > 0 }, true);
    if (!rel.relevant) {
      r.status = 'overige';
      if (r.suggestion) { r.suggestion.relevant = false; r.suggestion.relevanceReason = rel.reason; }
      moved++;
    }
  }
  logActivity(req.user.name, 'inbox opgeschoond', `${moved} naar Overige`);
  saveSoon();
  res.json({ ok: true, moved });
});



// Feedback-overzicht (waarom werden berichten afgewezen) — voor assistente/eigenaar.
// Afgewezen inbox-bericht terugzetten naar 'te controleren'.
app.post('/api/reviews/:id/restore', requirePerm('inbox'), (req, res) => {
  const r = db().reviews.find((x) => x.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Niet gevonden' });
  if (r.status !== 'rejected') return res.status(400).json({ error: 'Alleen afgewezen berichten terugzetten' });
  // Terug naar waar het vandaan kwam (audit 16 sep): afgewezen "geklets" hoort bij
  // Overige, niet ineens in de lead-wachtrij.
  r.status = r.prevStatus === 'overige' ? 'overige' : 'pending'; r.reviewedAt = null; r.reviewedBy = null; delete r.prevStatus;
  // Het LEERSIGNAAL van die afwijzing ook terugdraaien (28 sep 2026, audit): na
  // "Ongedaan maken" bleef "Afgewezen (geen reden opgegeven)" in de feedback staan en
  // ging het als 'dit is géén opdracht'-voorbeeld mee naar de AI. Alleen het NIEUWSTE
  // reject-item van deze review (feedback staat nieuwste-eerst); oudere afwijzingen
  // en correcties blijven staan.
  const fb = db().feedback || [];
  const fi = fb.findIndex((f) => f.type === 'reject' && f.reviewId === r.id);
  if (fi >= 0) fb.splice(fi, 1);
  saveSoon();
  res.json({ ok: true });
});

// Afgewezen bericht DEFINITIEF verwijderen (alleen admin).
// Afgewezen berichten definitief opruimen mag met het Inbox-recht (punt 17): het is
// geen klantdata maar afgewezen ruis, en anders groeide de assistente-prullenbak
// eindeloos zonder dat zij hem kon legen.
app.delete('/api/reviews/:id', requirePerm('inbox'), (req, res) => {
  const i = db().reviews.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  db().reviews.splice(i, 1);
  saveSoon();
  res.json({ ok: true });
});

// Hele inbox-prullenbak legen (alleen admin).
app.post('/api/reviews/empty-rejected', requirePerm('inbox'), (req, res) => {
  const before = db().reviews.length;
  db().reviews = db().reviews.filter((r) => r.status !== 'rejected');
  saveSoon();
  res.json({ ok: true, removed: before - db().reviews.length });
});

app.get('/api/feedback', requireRole('admin', 'assistent'), (req, res) => {
  res.json((db().feedback || []).slice(0, 100));
});

// Eén leervoorbeeld verwijderen (bv. een afwijzing die eigenlijk een opdracht was).
app.delete('/api/feedback/:id', requirePerm('inbox'), (req, res) => {
  const i = (db().feedback || []).findIndex((f) => f.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: 'Niet gevonden' });
  db().feedback.splice(i, 1);
  saveSoon();
  res.json({ ok: true });
});

// Alle leervoorbeelden van VANDAAG wissen (handig na een verkeerde bulk-actie).
app.post('/api/feedback/clear-today', requirePerm('hardDelete'), (req, res) => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const before = (db().feedback || []).length;
  db().feedback = (db().feedback || []).filter((f) => new Date(f.at).getTime() < start.getTime());
  saveSoon();
  res.json({ ok: true, removed: before - db().feedback.length });
});

// Alle AI-leervoorbeelden wissen (volledig schoon beginnen). Alleen admin.
app.post('/api/feedback/clear-all', requirePerm('hardDelete'), (req, res) => {
  const removed = (db().feedback || []).length;
  db().feedback = [];
  saveSoon();
  res.json({ ok: true, removed });
});

// ---------- Inkomende koppelingen (webhooks) ----------
function checkIngestToken(req, res, next) {
  const expected = process.env.INGEST_TOKEN;
  if (!expected) return res.status(503).json({ error: 'INGEST_TOKEN niet ingesteld op de server' });
  // Alleen via de header (punt 22): een token in de URL belandt in server- en
  // proxy-logs. Vergelijking in constante tijd. De bridge stuurt al overal de header.
  const got = String(req.get('x-ingest-token') || '');
  const a = Buffer.from(got); const b = Buffer.from(String(expected));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Ongeldig ingest-token' });
  next();
}

// WhatsApp-bridge laat elke ~60s van zich horen. Hieraan ziet het dashboard of
// de bridge nog draait.
app.post('/api/whatsapp/heartbeat', checkIngestToken, (req, res) => {
  db().settings.whatsappLastSeen = now();
  // Extra diagnose van de bridge (nieuwere versies sturen dit mee): de echte
  // WhatsApp-verbindingsstatus en wanneer er voor het laatst een bericht BINNENKWAM.
  const b = req.body || {};
  // Bridge v5 seint vooraf in dat hij herstart voor een code-update: de watchdog
  // geeft dan 25 min i.p.v. 12 voordat hij "bridge gestopt" roept.
  if (b.restarting) { db().settings.whatsappRestartAt = now(); logActivity('bridge', 'herstart aangekondigd', String(b.restarting).slice(0, 40)); }
  if (b.state) db().settings.whatsappState = String(b.state).slice(0, 60);
  if (b.lastIncomingAt) db().settings.whatsappLastIncomingAt = String(b.lastIncomingAt).slice(0, 40);
  // Bridge-versie: zo zien we in het dashboard of de VPS al de nieuwe bridge draait
  // (v2 = kan groepen per id versturen + leert groeps-koppelingen automatisch).
  if (b.version) db().settings.whatsappBridgeVersion = Number(b.version) || 0;
  // v10: staat de media-reparatie (foto's/PDF's versturen) erin? Zichtbaar in de status.
  if (b.mediaFix) db().settings.whatsappMediaFix = String(b.mediaFix).slice(0, 40);
  // STIL opslaan: de hartslag komt elke 60 seconden binnen en verandert niets wat je
  // op het scherm ziet. Met een gewone saveSoon() herlaadde elk geopend scherm van
  // elke gebruiker daardoor de klok rond — dat was de bron van het "geknipper".
  saveSoonQuiet();
  res.json({ ok: true });
});

// De bridge (v2) stuurt periodiek zijn complete groepenlijst (id + naam). Het CRM
// leert daarvan ALLE koppelingen automatisch — ook van groepen die zelf nooit een
// bericht sturen (zoals "CRM meldingen"). Zo hoeft niemand ooit nog handmatig een
// "groep <lange cijfers>" te koppelen: het systeem koppelt zichzelf.
app.post('/api/whatsapp/groups', checkIngestToken, (req, res) => {
  const groups = Array.isArray(req.body?.groups) ? req.body.groups.slice(0, 100) : [];
  let learned = 0;
  const before = JSON.stringify(db().settings.groupAliases || []);
  for (const g of groups) learnGroupAlias(g && g.id, g && g.name);
  if (JSON.stringify(db().settings.groupAliases || []) !== before) {
    learned = 1;
    // Meteen ook oude "groep <id>"-berichten/kaarten helen en gemiste opdrachten inhalen.
    healGroupIdNames();
    maybeCatchUpDispatch();
  }
  res.json({ ok: true, count: groups.length, changed: !!learned });
});

// Begin (maandag 00:00) en einde (volgende maandag 00:00) van de kalenderweek rond ref.
// "Vandaag" en "deze week" op de NEDERLANDSE klok (Europe/Amsterdam) — de server
// draait op Render in UTC, waardoor 's nachts (00:00-02:00 NL) en op de
// zondag/maandag-grens de tellingen anders verschoven.
// Overzicht/Home: kerncijfers (KPI's) + lijstjes die aandacht vragen + activiteit.
// ---------- Omzet, kosten en winst alleen met het recht "cijfers" (23 nov 2026) ----------
// Besluit eigenaar: de assistente mag conversie zien maar niets van omzet of winst. Dat
// geldt overal waar bedrijfscijfers langskomen, niet alleen op de pagina Cijfers.
// Bedragen van één factuur of offerte vallen hier NIET onder: daar werkt zij mee.
const geldMag = (req) => can(req.user, 'finance');
const GELD_ACTIE_RE = /geboekt|bijgeboekt|omzet-suggest|vaste kosten|cijfers automatisch/i;
const GELD_TEKST_RE = /\b(omzet|winst|marge|verlies|opbrengst)\b/i;
function dagoverzichtZonderGeld(payload) {
  if (!payload) return payload;
  const uit = { ...payload, zonderGeld: true };
  if (uit.facts) { const { week: _w, ...rest } = uit.facts; uit.facts = rest; }
  if (uit.data) {
    const d = { ...uit.data };
    const schoon = (t) => !GELD_TEKST_RE.test(String(t || ''));
    if (Array.isArray(d.acties)) d.acties = d.acties.filter((a) => schoon(`${a.titel} ${a.waarom}`));
    if (Array.isArray(d.beantwoorden)) d.beantwoorden = d.beantwoorden.filter((b) => schoon(`${b.wie} ${b.waarover}`));
    for (const k of ['kansen', 'risicos']) if (Array.isArray(d[k])) d[k] = d[k].filter(schoon);
    if (!schoon(d.kop)) d.kop = '';
    uit.data = d;
  }
  return uit;
}

// De lijst "wacht op antwoord" loopt alle berichten langs; Start vraagt hem bij elke
// verversing. Eén keer per wijziging (en hooguit 5 minuten oud) is genoeg.
let _wachtStart = { sleutel: '', lijst: [] };
function wachtVoorStart() {
  const sleutel = `${changeVersion()}|${Math.floor(Date.now() / 300000)}`;
  // afId = gesprek + tijdstip van het bericht: schrijft de klant later opnieuw, dan is dat een nieuw onderdeel.
  if (_wachtStart.sleutel !== sleutel) _wachtStart = { sleutel, lijst: onbeantwoordeGesprekken(2).map((w) => ({ naam: w.naam, at: w.at, afId: wachtId(w) })) };
  return _wachtStart.lijst;
}
// ALLES WAAR START UIT BESTAAT, per onderdeel met een `afId` (25 nov 2026, zie start-af.js).
// Ongefilterd: de route haalt eruit wat is afgevinkt, en de afvink-route gebruikt dezelfde
// lijsten om te weten wat er NU is (alleen dat kan worden afgevinkt).
function losseFotosInhaalslag({ opnieuw = false } = {}) {
  const st = db().settings; if (st._losseFotosV1 && !opnieuw) return { al: true };
  st._losseFotosV1 = now();
  let opdrachten = 0; let fotos = 0;
  for (const o of db().orders || []) {
    if (o.deletedAt || o.archivedWeek || ['afgerond', 'geannuleerd'].includes(o.status)) continue;
    const n = neemLosseFotosMee(o, { door: 'systeem (inhaalslag)' });
    if (n) { opdrachten++; fotos += n; }
  }
  if (fotos) logActivity('systeem', "foto's alsnog bij opdrachten gezet", `${fotos} bij ${opdrachten} lopende opdracht(en)`);
  saveSoon();
  return { opdrachten, fotos };
}
// Offertes waar de klant via de akkoordknop "ja" op zei en die nog niet zijn ingepland
// (27 nov 2026, eigenaar: "ik ging akkoord maar zie het nergens in het CRM terug"). Weg zodra
// er een afspraak staat (op de opdracht of een andere opdracht van dezelfde klant), de opdracht
// is afgerond/geannuleerd, of na 30 dagen. Afvinken op Start kan ook.
function akkoordNogInTePlannen(nu = Date.now()) {
  const uit = [];
  const klanten = new Map((db().customers || []).map((c) => [c.id, c]));
  for (const inv of db().invoices || []) {
    if (inv.type !== 'offerte' || inv.status !== 'goedgekeurd' || !inv.akkoordKlant || !inv.akkoordKlant.at) continue;
    const at = new Date(inv.akkoordKlant.at).getTime();
    if (!Number.isFinite(at) || nu - at > 30 * 86400000) continue;
    const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
    if (order && (order.deletedAt || ['afspraak_ingepland', 'afgerond', 'geannuleerd'].includes(order.status))) continue;
    const alGepland = (db().orders || []).some((o) => !o.deletedAt && o.customerId && o.customerId === inv.customerId && o.appointmentAt && new Date(o.appointmentAt).getTime() > at - 3600000 && o.updatedAt && new Date(o.updatedAt).getTime() >= at);
    if (alGepland) continue;
    uit.push({ id: inv.id, afId: inv.id, orderId: order && !order.deletedAt ? order.id : '', nummer: inv.number || '', klant: inv.akkoordKlant.naam || (klanten.get(inv.customerId) || {}).name || '', title: inv.number || '' });
  }
  return uit;
}
function startOnderdelen(user) {
  // MONTEUR ziet alleen zijn eigen werk (browser-audit 16 sep): voorheen kreeg hij
  // bedrijfsbrede KPI's, "te controleren" van een inbox waar hij niet in mag en het
  // logboek van zijn collega's.
  const monteur = user.role === 'monteur';
  const active = db().orders.filter((o) => !o.archivedWeek && (!monteur || (o.monteurId && o.monteurId === user.monteurId)));
  const custMap = new Map((db().customers || []).map((c) => [c.id, c]));
  const custName = (o) => (custMap.get(o.customerId) || {}).name || '';
  const startTodayMs = amsMidnightMs();
  const endToday = startTodayMs + 86400000;
  const threeDays = Date.now() - 3 * 86400000;
  const isToday = (d) => { const t = new Date(d).getTime(); return t >= startTodayMs && t < endToday; };
  const apptToday = active.filter((o) => o.appointmentAt && isToday(o.appointmentAt) && !['afgerond', 'geannuleerd'].includes(o.status))
    .sort((a, b) => new Date(a.appointmentAt) - new Date(b.appointmentAt))
    .map((o) => ({ id: o.id, title: o.title, at: o.appointmentAt, customer: custName(o), afId: `${o.id}|${o.appointmentAt}` }));
  // Een klant die later OPNIEUW reageert is een nieuw onderdeel (het tijdstip zit in de afId).
  const repliedList = active.filter((o) => o.customerReplied).map((o) => ({ id: o.id, title: o.title, customer: custName(o), afId: `${o.id}|${o.lastCustomerReplyAt || ''}` }));
  const staleQuotes = active.filter((o) => o.status === 'offerte_verzonden' && !o.customerReplied && new Date(o.updatedAt).getTime() < threeDays)
    .map((o) => ({ id: o.id, title: o.title, customer: custName(o) }));
  // EERST DOEN: één werklijst bovenaan Start (zie eerst-doen.js). Alles hieronder bestond al
  // als los getal of losse lijst; hier komt het samen, per rol.
  const kort = (o) => ({ id: o.id, title: o.title || '' });
  // Wordt de afspraak verzet en verloopt die opnieuw, dan is dat een nieuw onderdeel.
  const afspraakGeweest = active.filter((o) => o.appointmentAt && !o.deletedAt && !['afgerond', 'geannuleerd'].includes(o.status) && new Date(o.appointmentAt).getTime() < startTodayMs)
    .map((o) => ({ ...kort(o), afId: `${o.id}|${o.appointmentAt}` }));
  const verlopen = [];
  if (!monteur) {
    const payDays = getInvoiceSettings().paymentDays || 7;
    const tweeMaanden = new Date(); tweeMaanden.setMonth(tweeMaanden.getMonth() - 2);
    for (const i of db().invoices || []) {
      if (i.type === 'offerte' || i.status !== 'verzonden' || !i.sentAt) continue;
      if (new Date(i.sentAt).getTime() < tweeMaanden.getTime()) continue; // zelfde grens als de teller op Facturen
      if (new Date(betaalTermijnStart(i)).getTime() + payDays * 86400000 < Date.now()) verlopen.push({ afId: i.id });
    }
  }
  return {
    monteur, active, apptToday, repliedList, staleQuotes, afspraakGeweest, verlopen,
    pending: monteur ? [] : db().reviews.filter((r) => r.status === 'pending').map((r) => ({ afId: r.id, createdAt: r.createdAt })),
    wacht: monteur ? [] : wachtVoorStart(),
    teFactureren: nogTeFacturerenOrders(user).list.map(kort),
    drs: monteur ? [] : drsTeMeldenLijst(),
    onvolledig: active.filter((o) => o.customerIncomplete && !o.deletedAt && !['afgerond', 'geannuleerd'].includes(o.status)).map(kort),
    campagneConcepten: monteur ? [] : campagnes.wachtendeAutoConcepten(),
    akkoordOffertes: monteur ? [] : akkoordNogInTePlannen(),
  };
}
// Welke lijst hoort bij welke afvink-sleutel.
const startLijstVan = (o, sleutel) => ({ inbox: o.pending, wacht: o.wacht, reactie: o.repliedList, afspraakGeweest: o.afspraakGeweest, offertes: o.staleQuotes,
  factureren: o.teFactureren, verlopen: o.verlopen, drs: o.drs, onvolledig: o.onvolledig, campagne: o.campagneConcepten, akkoord: o.akkoordOffertes, afspraakVandaag: o.apptToday })[sleutel] || null;

app.get('/api/overview', requireAuth, (req, res) => {
  const od = startOnderdelen(req.user);
  const { monteur, active } = od;
  const labels = getStatusLabels();
  const startTodayMs = amsMidnightMs();
  const endToday = startTodayMs + 86400000;
  const wk = weekBounds();
  const isToday = (d) => { const t = new Date(d).getTime(); return t >= startTodayMs && t < endToday; };
  // Wat op Start is afgevinkt telt in de lijsten niet mee (de tegels blijven de echte aantallen).
  const afgevinkt = afgevinktVoor(req.user);
  const apptToday = zonderAfgevinkt(od.apptToday, afgevinkt, 'afspraakVandaag');
  const repliedList = zonderAfgevinkt(od.repliedList, afgevinkt, 'reactie');
  const staleQuotes = zonderAfgevinkt(od.staleQuotes, afgevinkt, 'offertes');

  const last = db().settings.whatsappLastSeen || null;
  const ageSec = last ? (Date.now() - new Date(last).getTime()) / 1000 : null;

  let eerstDoen = []; let eerstDoenAf = [];
  try {
    const invoer = {
      monteur, nu: Date.now(),
      pending: od.pending, wacht: od.wacht,
      reacties: od.repliedList, afspraakGeweest: od.afspraakGeweest, offertesStil: od.staleQuotes,
      teFactureren: od.teFactureren, verlopenFacturen: od.verlopen, drsTeMelden: od.drs, onvolledig: od.onvolledig, campagneConcepten: od.campagneConcepten, akkoordOffertes: od.akkoordOffertes,
      bridge: { ingesteld: !!last && !TEST, stilMin: ageSec == null ? 0 : Math.floor(ageSec / 60) },
      koppelFouten: monteur ? [] : (() => { try { return koppelingenOverzicht().regels.filter((r) => r.stand === 'fout' && !['waGroep', 'geheugen'].includes(r.sleutel)).map((r) => ({ sleutel: r.sleutel, naam: r.naam, uitleg: r.uitleg })); } catch { return []; } })(),
      afgevinkt,
    };
    eerstDoen = eerstDoenLijst(invoer);
    // Wat is afgevinkt en er nog steeds is: zo kan het scherm het laten zien en terugzetten.
    eerstDoenAf = eerstDoenLijst({ ...invoer, alleenAfgevinkt: true }).map((p) => ({ sleutel: p.sleutel, titel: p.titel, aantal: p.aantal, ...(infoVoor(req.user, p.sleutel) || {}) }));
    const vandaagAf = zonderAfgevinkt(od.apptToday, afgevinkt, 'afspraakVandaag', true).length;
    if (vandaagAf) eerstDoenAf.push({ sleutel: 'afspraakVandaag', titel: vandaagAf === 1 ? '1 afspraak van vandaag' : `${vandaagAf} afspraken van vandaag`, aantal: vandaagAf, ...(infoVoor(req.user, 'afspraakVandaag') || {}) });
  } catch (err) { console.error('  [start] werklijst mislukt:', err.message); }

  res.json({
    eerstDoen, eerstDoenAf,
    // De afgevinkte regels van "Jouw dag in één oogopslag" (het scherm maakt de sleutels zelf).
    dagAf: monteur ? [] : [...(afgevinkt[START_DAG] || [])],
    kpis: {
      nieuwVandaag: active.filter((o) => isToday(o.createdAt)).length,
      teControleren: monteur ? 0 : db().reviews.filter((r) => r.status === 'pending').length,
      openOffertes: active.filter((o) => o.status === 'offerte_verzonden').length,
      afsprakenVandaag: od.apptToday.length,
      klantReacties: od.repliedList.length,
      // Op het ECHTE afrondmoment (completedAt) — updatedAt schuift op door elke
      // aanraking (notitie, badge) en trok oude kaarten terug "deze week" in.
      afgerondDezeWeek: db().orders.filter((o) => (!monteur || (o.monteurId && o.monteurId === req.user.monteurId)) && o.status === 'afgerond' && new Date(o.completedAt || o.updatedAt).getTime() >= wk.start && new Date(o.completedAt || o.updatedAt).getTime() < wk.end).length,
      actief: active.length,
    },
    whatsapp: { online: ageSec != null && ageSec < 180, configured: !!last, lastSeen: last },
    apptToday, repliedList, staleQuotes,
    byStatus: getStatusKeys().map((k) => ({ key: k, label: labels[k], count: active.filter((o) => o.status === k).length })),
    activity: monteur ? [] : (db().activity || []).filter((a) => geldMag(req) || !GELD_ACTIE_RE.test(`${a.action} ${a.detail}`)).slice(0, 8).map((a) => ({ actor: a.actorName, action: a.action, detail: a.detail, at: a.at })),
  });
});

// AFVINKEN OP START (25 nov 2026, zie start-af.js): haalt iets alleen van Start — aan de opdracht,
// factuur of het gesprek zelf verandert niets. Het scherm stuurt de id's mee van wat het liet
// zien; alleen wat er NU echt is wordt onthouden (iets dat intussen binnenkwam blijft staan).
const START_NAAM = { inbox: 'nieuwe aanvragen', wacht: 'klanten die wachten op antwoord', reactie: 'klantreacties', afspraakGeweest: 'afspraken die zijn geweest', offertes: 'offertes die stilliggen',
  factureren: 'afgeronde opdrachten zonder factuur', verlopen: 'facturen over de betaaltermijn', drs: 'DRS-opdrachten nog te melden', onvolledig: 'opdrachten zonder klantnaam', campagne: 'campagne-concepten om na te lezen', akkoord: 'offertes waar de klant online akkoord op gaf', afspraakVandaag: 'afspraken van vandaag', dag: 'regels uit het dagoverzicht' };
app.post('/api/start/afvinken', requireAuth, (req, res) => {
  const sleutel = String(req.body?.sleutel || '');
  if (!magSleutel(req.user, sleutel)) return res.status(sleutel.startsWith('koppeling:') || sleutel === 'bridge' ? 400 : 403).json({ error: sleutel.startsWith('koppeling:') || sleutel === 'bridge' ? 'Een koppeling die niet werkt kun je niet afvinken: de melding verdwijnt vanzelf zodra hij weer werkt.' : 'Dit onderdeel kun je niet afvinken.' });
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 3000).map((x) => String(x)) : [];
  if (!ids.length) return res.status(400).json({ error: 'Niets om af te vinken.' });
  let geldig = null;
  if (sleutel !== START_DAG) {
    const lijst = startLijstVan(startOnderdelen(req.user), sleutel) || [];
    geldig = new Set(lijst.map((x, i) => afIdVan(x, i)));
  }
  const n = vinkAf(req.user, sleutel, ids, geldig);
  if (n) logActivity(req.user.name, 'Start: afgevinkt', `${n} × ${START_NAAM[sleutel] || sleutel}`);
  res.json({ ok: true, afgevinkt: n });
});
app.post('/api/start/terugzetten', requireAuth, (req, res) => {
  const sleutel = String(req.body?.sleutel || '');
  if (!magSleutel(req.user, sleutel)) return res.status(403).json({ error: 'Dit onderdeel kun je niet terugzetten.' });
  const n = zetTerug(req.user, sleutel, Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 3000).map((x) => String(x)) : null);
  if (n) logActivity(req.user.name, 'Start: teruggezet', `${n} × ${START_NAAM[sleutel] || sleutel}`);
  res.json({ ok: true, terug: n });
});

// Status van de WhatsApp-bridge: draait hij nog? (geen seintje in 3 min = stil)
// Recent geziene WhatsApp-groepen (uit de binnengekomen berichten), zodat de gebruiker
// een groep-ID makkelijk aan een naam kan koppelen als de bridge de naam niet levert.
app.get('/api/whatsapp/seen-groups', requireAuth, (req, res) => {
  const since = Date.now() - 14 * 86400000;
  const seen = new Map(); // key(id of naam) -> { group, lastAt }
  for (const m of db().messages || []) {
    if (!m.group || m.channel !== 'whatsapp') continue;
    const t = m.receivedAt ? new Date(m.receivedAt).getTime() : 0;
    if (t < since) continue;
    const cur = seen.get(m.group);
    if (!cur || t > cur.lastAt) seen.set(m.group, { group: m.group, lastAt: t });
  }
  const aliases = db().settings.groupAliases || [];
  const list = [...seen.values()].map((x) => {
    const digits = String(x.group).replace(/\D/g, '');
    const isIdOnly = digits.length >= 10 && !/[a-z]/i.test(x.group.replace(/groep/i, '')); // "groep <id>" zonder echte naam
    const alias = aliases.find((a) => String(a.id || '').replace(/\D/g, '') && digits.includes(String(a.id).replace(/\D/g, '')));
    return { group: x.group, digits, isIdOnly, aliasName: alias?.name || '', lastAt: new Date(x.lastAt).toISOString() };
  }).sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  res.json(list);
});

app.get('/api/whatsapp/status', requireAuth, (req, res) => {
  const last = db().settings.whatsappLastSeen || null;
  const ageSec = last ? (Date.now() - new Date(last).getTime()) / 1000 : null;
  const online = ageSec != null && ageSec < 180; // 3 minuten marge
  const lastIn = db().settings.whatsappLastIncomingAt || null;
  res.json({
    configured: !!last, online, lastSeen: last, ageSeconds: ageSec,
    state: db().settings.whatsappState || null,
    // Bridge v5: aangekondigde update-herstart + de alarmgrens die daardoor geldt.
    restartAt: db().settings.whatsappRestartAt || null,
    alarmGrensMin: Math.round(bridgeAlarmGrens() / 60000),
    lastIncomingAt: lastIn,
    lastIncomingAgeMin: lastIn ? Math.round((Date.now() - new Date(lastIn).getTime()) / 60000) : null,
    // Voor de statusbalk in Berichten (punt 9): pauzeknop + officiële route.
    paused: !!db().settings.whatsappPaused,
    cloud: cloudSendAan(),
    wachtrij: (db().outbox || []).filter((o) => o.status === 'queued').length,
    // Welke bridge draait er, en kan hij weer foto's/PDF's versturen (v10, 28 sep)?
    bridgeVersie: Number(db().settings.whatsappBridgeVersion) || null,
    mediaFix: db().settings.whatsappMediaFix || null,
  });
});
// Pauzeknop ook voor de ASSISTENTE (punt 9): zij draagt de gevolgen van de wachtrij,
// maar had geen toegang tot Instellingen. Alleen dit ene vinkje, niets anders.
app.post('/api/whatsapp/pause', requireRole('admin', 'assistent'), (req, res) => {
  db().settings.whatsappPaused = !!req.body?.paused;
  logActivity(req.user.name, db().settings.whatsappPaused ? 'WhatsApp-pauze AAN' : 'WhatsApp-pauze UIT', 'via Berichten');
  saveSoon();
  res.json({ ok: true, paused: db().settings.whatsappPaused });
});
// EEN KNOP PER AUTOMATISCH WHATSAPP-BERICHT (27 nov 2026). Lezen: wie de instellingen mag zien;
// omzetten: alleen wie de instellingen mag wijzigen. `kan` zegt of er op dit moment überhaupt
// een appje naar een klant weg kan (het officiële nummer is de enige weg).
// Alleen voor de eigen test (test/whatsapp-route-test.mjs): een verzendronde en de
// onderhoudsronde direct draaien i.p.v. 20 s / 5 min wachten. Bestaat niet op productie.
if (process.env.WA_ROUTE_TEST === '1' && demoLoginToegestaan()) {
  app.post('/api/whatsapp/test-ronde', requireRole('admin'), async (req, res) => {
    for (const it of db().outbox || []) {
      if (it.status !== 'queued' || (it.group && it.group !== '__klant_dm__')) continue;
      if (req.body?.nu) delete it.nextTryAt;
      if ((req.body?.oud || []).includes(it.id)) it.createdAt = new Date(Date.now() - 11 * 60000).toISOString();
    }
    await runCloudOutbox();
    outboxOnderhoud();
    res.json({ ok: true });
  });
  app.post('/api/whatsapp/test-fotos-inhaal', requireRole('admin'), (req, res) => res.json(losseFotosInhaalslag({ opnieuw: true })));
}
const whatsappAutoUit = () => ({ lijst: WHATSAPP_AUTO, stand: getWhatsappAuto(), kan: !klantWhatsappBlokkade(), blokkade: klantWhatsappBlokkade() });
app.get('/api/whatsapp/automatisch', requirePerm('settings'), (req, res) => res.json(whatsappAutoUit()));
app.post('/api/whatsapp/automatisch', requirePerm('settings'), (req, res) => {
  const soort = String(req.body?.soort || '');
  if (typeof req.body?.aan !== 'boolean') return res.status(400).json({ error: 'Geef aan of het bericht aan of uit moet.' });
  const stand = zetWhatsappAuto(soort, req.body.aan);
  if (!stand) return res.status(400).json({ error: 'Onbekend bericht.' });
  const naam = (WHATSAPP_AUTO.find((x) => x.key === soort) || {}).naam || soort;
  logActivity(req.user.name, `automatisch WhatsApp-bericht ${req.body.aan ? 'AAN' : 'UIT'}`, naam);
  saveSoon();
  res.json({ ok: true, ...whatsappAutoUit() });
});
// ---------- TAKEN (8 sep 2026) — handmatig, deterministisch, geen AI, geen lead-koppeling ----------
// Alleen kantoor (admin + assistent). Privé-taken ziet uitsluitend de eigenaar.
// Een privé-taak van een ander bestaat niet voor jou (404) — tenzij de eigenaar
// 'm met jou deelde (gedeeldMet): dan mag je 'm overnemen (bewerken/afvinken),
// maar niet verwijderen of de deel-kring wijzigen.
const taakVanReq = (req, res) => {
  const t = takenLijst().find((x) => x.id === req.params.id);
  if (!t || !zichtbaarVoor(t, req.user)) { res.status(404).json({ error: 'Taak niet gevonden' }); return null; }
  return t;
};
const taakUit = (t, user) => ({ ...t, dagen: dagenTot(t.deadline), isEigenaar: isEigenaar(t, user), gedeeldMetNamen: gedeeldMetNamen(t) });
app.get('/api/taken/vandaag', requireRole('admin', 'assistent'), (req, res) => {
  res.json(vandaagLijst(req.user, Math.max(1, Math.min(10, Number(req.query.max) || 5))).map((t) => taakUit(t, req.user)));
});
app.get('/api/taken/collegas', requireRole('admin', 'assistent'), (req, res) => res.json(collegas(req.user)));
app.get('/api/taken/kantoor', requireRole('admin', 'assistent'), (req, res) => res.json(kantoor(req.user)));
app.get('/api/taken', requireRole('admin', 'assistent'), (req, res) => {
  const zichtbaar = takenLijst().filter((t) => zichtbaarVoor(t, req.user));
  res.json(sorteerTaken(filterTaken(zichtbaar, req.query || {}, req.user), String(req.query.sorteer || 'slim')).map((t) => taakUit(t, req.user)));
});
// Eigen volgorde na slepen (id's in gewenste volgorde). Vóór de /:id-routes.
app.post('/api/taken/volgorde', requireRole('admin', 'assistent'), (req, res) => {
  const n = zetVolgorde(req.body?.ids, req.user);
  if (n) saveSoon();
  res.json({ ok: true, aantal: n });
});
app.post('/api/taken', requireRole('admin', 'assistent'), (req, res) => {
  const t = nieuweTaak(req.body, req.user);
  takenLijst().unshift(t);
  logActivity(req.user.name, 'taak aangemaakt', t.titel);
  saveSoon();
  res.json(taakUit(t, req.user));
});
app.patch('/api/taken/:id', requireRole('admin', 'assistent'), (req, res) => {
  const t = taakVanReq(req, res); if (!t) return;
  const voor = (t.gedeeldMet || []).join(',');
  werkTaakBij(t, req.body, req.user);
  if ((t.gedeeldMet || []).join(',') !== voor) logActivity(req.user.name, 'taak gedeeld', `${t.titel} → ${gedeeldMetNamen(t).join(', ') || 'niemand'}`);
  saveSoon();
  res.json(taakUit(t, req.user));
});
app.post('/api/taken/:id/klaar', requireRole('admin', 'assistent'), (req, res) => {
  const t = taakVanReq(req, res); if (!t) return;
  const klaar = req.body?.klaar !== false;
  zetStatus(t, klaar ? 'klaar' : 'open');
  logActivity(req.user.name, klaar ? 'taak afgerond' : 'taak heropend', t.titel);
  saveSoon();
  res.json(taakUit(t, req.user));
});
// Bijlages op een taak (foto/PDF/bestand): zelfde opslag + inhoud-dedup als de
// kaart-bijlages. Iedereen die de taak mag zien (eigenaar of gedeeld) mag toevoegen
// en weghalen; bestanden gaan mee weg als de taak verwijderd wordt.
app.post('/api/taken/:id/bijlage', requireRole('admin', 'assistent'), (req, res) => {
  const t = taakVanReq(req, res); if (!t) return;
  const { filename, mime, dataBase64 } = req.body || {};
  if (!dataBase64) return res.status(400).json({ error: 'Geen bestand ontvangen' });
  let buffer;
  try { buffer = Buffer.from(String(dataBase64).split(',').pop(), 'base64'); }
  catch { return res.status(400).json({ error: 'Ongeldig bestand' }); }
  const saved = saveBuffer(buffer, { mime, filename });
  if (!saved) return res.status(400).json({ error: 'Bestand te groot of leeg (max 25 MB)' });
  saved.uploadedBy = req.user.name;
  if (!Array.isArray(t.bijlagen)) t.bijlagen = [];
  // Een hergebruikt bestand (zelfde inhoud bestond al elders) NOOIT wissen (16 sep).
  if (t.bijlagen.some((a) => a.hash && a.hash === saved.hash)) { if (!saved.hergebruikt) deleteFile(saved.file); return res.json({ ...taakUit(t, req.user), dubbel: true }); }
  if (t.bijlagen.length >= 30) { if (!saved.hergebruikt) deleteFile(saved.file); return res.status(400).json({ error: 'Maximaal 30 bijlages per taak' }); }
  t.bijlagen.push(saved);
  logActivity(req.user.name, 'taak-bijlage toegevoegd', `${t.titel}: ${saved.filename}`);
  saveSoon();
  res.json(taakUit(t, req.user));
});
app.delete('/api/taken/:id/bijlage/:attId', requireRole('admin', 'assistent'), (req, res) => {
  const t = taakVanReq(req, res); if (!t) return;
  const att = (t.bijlagen || []).find((a) => a.id === req.params.attId);
  if (!att) return res.status(404).json({ error: 'Bijlage niet gevonden' });
  t.bijlagen = t.bijlagen.filter((a) => a.id !== att.id);
  verwijderBestandenAlsOngebruikt([att.file]);
  logActivity(req.user.name, 'taak-bijlage verwijderd', `${t.titel}: ${att.filename}`);
  saveSoon();
  res.json(taakUit(t, req.user));
});
app.delete('/api/taken/:id', requireRole('admin', 'assistent'), (req, res) => {
  const t = taakVanReq(req, res); if (!t) return;
  if (t.categorie === 'prive' && !isEigenaar(t, req.user)) return res.status(403).json({ error: 'Alleen de eigenaar kan een gedeelde privé-taak verwijderen' });
  const taakFiles = (t.bijlagen || []).map((a) => a.file);
  db().taken = takenLijst().filter((x) => x.id !== t.id);
  verwijderBestandenAlsOngebruikt(taakFiles);
  logActivity(req.user.name, 'taak verwijderd', t.titel);
  saveSoon();
  res.json({ ok: true });
});

// Onbeantwoorde klantvragen (punt 10): tijd-gebaseerd, los van gelezen/ongelezen.
app.get('/api/chats/onbeantwoord', requireRole('admin', 'assistent'), (req, res) => {
  // uren=0 toegestaan (alles zonder antwoord) — nodig voor de regressietest.
  const q = Number(req.query.uren);
  const uren = Number.isFinite(q) && q >= 0 ? q : 2;
  const lijst = onbeantwoordeGesprekken(uren);
  // Voor het blok op START (start=1): wie daar als punt "klanten wachten op antwoord" is
  // afgevinkt, staat ook niet meer in dit blok — anders lijkt het vinkje niet gewerkt te hebben.
  // In Berichten (zonder start=1) staan ze er gewoon nog.
  if (req.query.start !== '1') return res.json(lijst);
  res.json(zonderAfgevinkteWachtenden(lijst, afgevinktVoor(req.user)));
});
// "Afgehandeld" (16 sep 2026): een klantbericht dat geen antwoord (meer) nodig heeft
// ("wij gaan niet op uw offerte in", "bedankt") uit het blok halen zonder iets te
// versturen. Markering per gesprek; een NIEUW bericht van de klant komt gewoon terug.
app.post('/api/chats/:id/afgehandeld', requireRole('admin', 'assistent'), (req, res) => {
  const cid = String(req.params.id || '').slice(0, 80);
  if (!cid) return res.status(400).json({ error: 'Geen gesprek' });
  const marks = { ...(db().settings._wachtAfgehandeld || {}) };
  // {terug:true} = toch niet afgehandeld (Ongedaan maken): de markering weg.
  if (req.body && req.body.terug) { delete marks[cid]; db().settings._wachtAfgehandeld = marks; saveSoon(); return res.json({ ok: true, terug: true }); }
  marks[cid] = now();
  // Nooit eindeloos laten groeien: markeringen ouder dan 90 dagen weg.
  const grens = Date.now() - 90 * 86400000;
  for (const [k, v] of Object.entries(marks)) if (new Date(v).getTime() < grens) delete marks[k];
  db().settings._wachtAfgehandeld = marks;
  saveSoon();
  res.json({ ok: true });
});

app.post('/api/ingest/email', checkIngestToken, async (req, res) => {
  const { from, sender, subject, body, text, html, externalId, inReplyTo } = req.body || {};
  const result = await ingestMessage({
    channel: 'email',
    sender: from || sender,
    subject,
    body: body || text || html || '',
    inReplyTo, // thread-header: antwoord in bestaande wisseling -> gesprekshistorie
    externalId,
  });
  await maybeSendAutoReply(result).catch(() => {});
  res.json({ ok: true, reviewId: result.review?.id, status: result.review?.status, duplicate: !!result.duplicate });
});

// Website-formulieren (keyservice247.nl): contact- en offerteformulieren POSTen
// hierheen zodat elke lead direct als opdracht in de inbox komt.
// CORS: de statische site draait op een ander domein, dus we staan cross-origin toe.
// Token: eigen FORM_TOKEN (aanbevolen, want zichtbaar in de client) of anders INGEST_TOKEN.
// De impact van een gelekte form-token is beperkt: leads komen ALTIJD eerst in de
// te-controleren inbox (nooit automatisch een opdracht/dispatch).
function formCors(req, res) {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-ingest-token, x-form-token');
  res.set('Access-Control-Max-Age', '86400');
}
app.options('/api/ingest/form', (req, res) => { formCors(req, res); res.sendStatus(204); });
// Toegestane afkomst-domeinen voor formulier-leads (zonder token). Deze basislijst
// staat ALTIJD aan (elke eigen site + elke stad-website); extra domeinen kunnen er
// zonder code-wijziging bij via de Render-variabele FORM_ALLOWED_ORIGINS
// (komma-gescheiden). Nieuwe stad? Voeg 'm hier toe of zet 'm in FORM_ALLOWED_ORIGINS.
// De www.-variant hoeft niet apart: de check matcht het kale domein als deel van de
// origin. Voor .pages.dev-adressen (Cloudflare-preview) staat de volledige host erin.
const ALLOWED_ORIGINS = [
  'keyservice247.nl',
  'schuifpuiservice.com',
  // Stad-websites:
  'schuifpuireparatie-amsterdam.nl',
  'schuifpuireparatie-amsterdam.pages.dev',
  'schuifpuireparatie-rotterdam.nl',
  'schuifpuireparatie-rotterdam.pages.dev',
  'schuifpuireparatie-utrecht.nl',
  'schuifpuireparatie-utrecht.pages.dev',
  // Stad-websites (Cloudflare Pages, repo schuifpuiservice sites/<stad>, 27 sep 2026):
  'schuifpuireparatie-almere.nl',
  'schuifpuireparatie-almere.pages.dev',
  'schuifpuireparatie-denhaag.nl',
  'schuifpuireparatie-denhaag.pages.dev',
  'schuifpuireparatie-amersfoort.nl',
  'schuifpuireparatie-amersfoort.pages.dev',
  'schuifpuireparatie-lelystad.nl',
  'schuifpuireparatie-lelystad.pages.dev',
  'schuifpuireparatie-hilversum.nl',
  'schuifpuireparatie-hilversum.pages.dev',
  'schuifpuireparatie-breda.nl',
  'schuifpuireparatie-breda.pages.dev',
  'schuifpuireparatie-tilburg.nl',
  'schuifpuireparatie-tilburg.pages.dev',
  'schuifpuireparatie-roosendaal.nl',
  'schuifpuireparatie-roosendaal.pages.dev',
  'schuifpuireparatie-eindhoven.nl',
  'schuifpuireparatie-eindhoven.pages.dev',
];
const FORM_ORIGINS = [...new Set([
  ...ALLOWED_ORIGINS,
  ...String(process.env.FORM_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
].map((s) => s.toLowerCase()))];
function fromAllowedSite(req) {
  const src = `${req.get('origin') || ''} ${req.get('referer') || ''}`.toLowerCase();
  return FORM_ORIGINS.some((d) => src.includes(d));
}
// Bijlages op het website-formulier: naast JSON accepteert het endpoint ook
// multipart/form-data (zelfde veldnamen + één of meer bestandsvelden "bijlage").
// Limieten: max 10 MB totaal per aanvraag; alleen afbeeldingen (jpg/png/webp/heic/
// heif) en pdf. Een te groot of verkeerd bestand laat de LEAD gewoon doorgaan —
// alleen die bijlage wordt geweigerd (zichtbaar in het antwoord): een lead mag
// nooit sneuvelen op z'n bijlage.
const FORM_FILE_MAX_TOTAL = 10 * 1024 * 1024;
const FORM_FILE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']);
function parseMultipartForm(req) {
  return new Promise((resolve) => {
    const fields = {};
    const attachments = [];
    const rejected = [];
    let total = 0;
    let done = false;
    const finish = () => { if (!done) { done = true; resolve({ fields, attachments, rejected }); } };
    let bb;
    try {
      bb = Busboy({ headers: req.headers, limits: { files: 10, fields: 40, fileSize: FORM_FILE_MAX_TOTAL } });
    } catch (e) {
      rejected.push({ file: '', reason: 'upload onleesbaar: ' + e.message });
      return resolve({ fields, attachments, rejected });
    }
    bb.on('field', (fname, val) => { fields[fname] = String(val || '').slice(0, 4000); });
    bb.on('file', (fname, stream, info) => {
      const filename = (info && info.filename) || 'bijlage';
      const mime = String((info && info.mimeType) || '').toLowerCase();
      const chunks = [];
      let bad = false;
      if (!FORM_FILE_TYPES.has(mime)) {
        bad = true;
        rejected.push({ file: filename, reason: `bestandstype niet toegestaan (${mime || 'onbekend'}) — alleen jpg/png/webp/heic/heif/pdf` });
      }
      stream.on('data', (c) => {
        total += c.length;
        if (bad) return;
        if (total > FORM_FILE_MAX_TOTAL) {
          bad = true;
          chunks.length = 0;
          rejected.push({ file: filename, reason: 'te groot — max 10 MB totaal per aanvraag' });
          return;
        }
        chunks.push(c);
      });
      stream.on('limit', () => {
        if (!bad) { bad = true; chunks.length = 0; rejected.push({ file: filename, reason: 'te groot — max 10 MB totaal per aanvraag' }); }
      });
      stream.on('end', () => {
        if (bad || !chunks.length) return;
        try {
          const saved = saveBuffer(Buffer.concat(chunks), { mime, filename });
          if (saved) attachments.push(saved);
          else rejected.push({ file: filename, reason: 'opslaan mislukt' });
        } catch (e) { rejected.push({ file: filename, reason: 'opslaan mislukt: ' + e.message }); }
      });
      stream.on('error', () => { bad = true; });
    });
    bb.on('error', (e) => { rejected.push({ file: '', reason: 'upload-fout: ' + e.message }); finish(); });
    bb.on('close', finish);
    bb.on('finish', finish);
    req.pipe(bb);
  });
}

// Lichte rem op het websiteformulier (punt 24): max 20 inzendingen per 10 minuten per
// IP. Een echte klant haalt dat nooit; een script wel.
const _formTeller = new Map();
app.post('/api/ingest/form', async (req, res) => {
  {
    const ip = req.ip || 'onbekend'; const nuMs = Date.now();
    if (_formTeller.size > 1000) for (const [k, r] of _formTeller) if (nuMs - r.first > 600000) _formTeller.delete(k);
    let rec = _formTeller.get(ip);
    if (!rec || nuMs - rec.first > 600000) rec = { first: nuMs, n: 0 };
    rec.n++; _formTeller.set(ip, rec);
    if (rec.n > 20) return res.status(429).json({ error: 'Te veel inzendingen achter elkaar — probeer het over een paar minuten opnieuw.' });
  }
  formCors(req, res);
  // Multipart (met bijlages) of gewone JSON — beide met dezelfde veldnamen. De
  // bestaande JSON-flow van de websites blijft exact zoals hij was.
  const isMultipart = /multipart\/form-data/i.test(req.get('content-type') || '');
  let formAttachments = [];
  let rejectedFiles = [];
  let mb = req.body || {};
  if (isMultipart) {
    const parsed = await parseMultipartForm(req);
    mb = parsed.fields;
    // Identieke bestanden binnen dezelfde inzending direct ontdubbelen (op inhoud).
    formAttachments = dedupeAttachments(parsed.attachments);
    rejectedFiles = parsed.rejected;
  }
  const dropSavedFiles = () => { verwijderBestandenAlsOngebruikt(formAttachments.map((a) => a.file)); };
  // Toegang: óf een geldig token, óf de aanvraag komt aantoonbaar van de eigen site.
  // Leads gaan sowieso altijd eerst door handmatige controle, dus de impact van
  // misbruik is beperkt tot hooguit spam in de te-controleren inbox.
  const expected = process.env.FORM_TOKEN || process.env.INGEST_TOKEN;
  const got = req.get('x-form-token') || req.get('x-ingest-token') || mb.token || req.query.token;
  const tokenOk = expected && got === expected;
  if (!tokenOk && !fromAllowedSite(req)) {
    console.log('[form] geweigerd — geen geldig token en niet van toegestane site:', req.get('origin') || req.get('referer') || 'onbekend');
    dropSavedFiles();
    return res.status(401).json({ error: 'Niet toegestaan' });
  }
  const b = mb;
  const str = (v) => (v || '').toString().trim();
  const name = str(b.name);
  const phone = str(b.phone);
  const email = str(b.email);
  // Adres kan in losse velden binnenkomen (straat + postcode + plaats/woonplaats/stad).
  // We voegen ze samen tot één adres, zodat de PLAATSNAAM altijd meekomt — ook als het
  // website-formulier straat en plaats gescheiden verstuurt.
  const street = str(b.address || b.street || b.straat || b.adres);
  const postcode = str(b.postcode || b.zip || b.postalcode || b.postal_code);
  const city = str(b.city || b.plaats || b.woonplaats || b.stad || b.place || b.town);
  const address = [street, [postcode, city].filter(Boolean).join(' ')].filter(Boolean).join(', ').trim();
  const subject = str(b.subject);
  const message = str(b.message || b.comment);
  const formType = str(b.formType || b.form) || 'website';
  if (!name && !phone && !email && !message) { dropSavedFiles(); return res.status(400).json({ error: 'Lege aanvraag' }); }
  // Van welke site komt de lead? (voor meerdere gekoppelde websites). Neem het meegestuurde
  // 'site'-veld, anders de host uit origin/referer, anders 'website'.
  const hostFrom = (v) => { const m = String(v || '').match(/^(?:https?:\/\/)?([^/?#]+)/i); return m ? m[1].replace(/^www\./, '') : ''; };
  const site = str(b.site) || hostFrom(req.get('origin')) || hostFrom(req.get('referer')) || 'website';

  // Nette, gestructureerde tekst zodat naam/telefoon/e-mail/adres betrouwbaar worden
  // opgeslagen (geen AI-giswerk nodig).
  const lines = [`Nieuwe aanvraag via de website ${site} (${formType}).`, ''];
  if (name) lines.push(`Naam: ${name}`);
  if (phone) lines.push(`Telefoon: ${phone}`);
  if (email) lines.push(`E-mail: ${email}`);
  if (address) lines.push(`Adres: ${address}`);
  if (subject) lines.push(`Onderwerp: ${subject}`);
  if (message) lines.push('', message);

  const result = await ingestMessage({
    channel: 'email',
    sender: email ? `${name || 'Website'} <${email}>` : (name || 'Website-aanvraag'),
    subject: subject || `${/offerte/i.test(formType) ? 'Offerteaanvraag' : 'Contactaanvraag'} via ${site}`,
    body: lines.join('\n'),
    externalId: b.externalId || '',
    attachments: formAttachments,
    mailbox: 'website-direct', // bron-markering: rechtstreeks van de site
    forceRelevant: true, // website-aanvraag = altijd een echte lead
  });
  console.log(`[form] lead ontvangen van ${site}: ${name || '?'} <${email || '-'}> (${formType}${formAttachments.length ? `, ${formAttachments.length} bijlage(s)` : ''})`);
  // Ook website-leads krijgen automatisch de ontvangstbevestiging (indien aan).
  await maybeSendAutoReply(result).catch(() => {});
  // Automatisch goedgekeurd (drempel)? Dan ook meteen de monteur-dispatch draaien —
  // een auto-kaart mag nooit stil blijven liggen terwijl handmatig goedkeuren wél
  // automatisch doorstuurt.
  try {
    if (result.review?.status === 'auto_approved' && result.review.orderId) {
      const ord = db().orders.find((o) => o.id === result.review.orderId);
      if (ord) maybeAutoSendToMonteur(ord, 'approved');
    }
  } catch (e) { console.error('[form-autosend]', e.message); }
  res.json({
    ok: true, reviewId: result.review?.id, status: result.review?.status, duplicate: !!result.duplicate,
    bijlagen: { opgeslagen: formAttachments.length, geweigerd: rejectedFiles },
  });
});

app.post('/api/ingest/whatsapp', checkIngestToken, async (req, res) => {
  const { from, sender, name, body, text, message, externalId, groupId, fromPhone } = req.body || {};
  // Groep-ID -> echte naam vertalen (bij WhatsApp-storing levert de bridge "groep <id>").
  // Doe het hier al, zodat ook het onderwerp/de kaart-titel de echte naam toont.
  const group = resolveGroupAlias(req.body?.group);
  const result = await ingestMessage({
    channel: 'whatsapp',
    sender: name || from || sender,
    subject: group ? `WhatsApp-groep: ${group}` : '',
    body: body || text || message || '',
    group,
    groupId, // nieuwere bridge stuurt het groeps-id mee -> CRM leert de koppeling zelf
    externalId,
    // Het échte afzendernummer (harde identificator, Regel 2). Nieuwere bridge stuurt
    // fromPhone; oudere geeft alleen "31612345678@c.us" in from — beide bruikbaar.
    fromPhone: String(fromPhone || (from ? String(from).replace(/@.*$/, '') : '') || ''),
  });
  // Volautomatisch: DRS-opdracht direct goedkeuren + naar monteur (indien ingesteld).
  try { maybeIntakeAutoSend(result); } catch (e) { console.error('intake-autosend:', e.message); }
  // Nieuwe aanvraag via een 1-op-1 appje → ontvangstbevestiging via WhatsApp (indien aan; nooit bij een groep).
  try { maybeSendWhatsappBevestiging(result); } catch (e) { console.error('wa-bevestiging:', e.message); }
  // Drempel-auto-accept met trigger 'goedgekeurd': dezelfde dispatch als bij een
  // handmatige goedkeuring (maybeIntakeAutoSend dekt alleen trigger 'intake').
  try {
    if (result.review?.status === 'auto_approved' && result.review.orderId) {
      const ord = db().orders.find((o) => o.id === result.review.orderId);
      if (ord && !ord.sentToMonteur) maybeAutoSendToMonteur(ord, 'approved');
    }
  } catch (e) { console.error('[wa-autosend]', e.message); }
  // Bevestigt een monteur de doorgestuurde opdracht ("ok/oké") in zijn groep? Dan stuurt
  // het wegwerp-nummer ÉÉNMALIG een "oké" naar de bron-/opdrachtgroep (bv. Raf Breda).
  try { maybeRelayMonteurConfirmation({ group, body: body || text || message || '' }); } catch (e) { console.error('[relay-ack]', e.message); }
  res.json({ ok: true, reviewId: result.review?.id, status: result.review?.status, duplicate: !!result.duplicate });
});

// Korte bevestiging van de monteur -> éénmalig "oké" terug naar de opdrachtgroep.
const MONTEUR_CONFIRM_RE = /^(ok|oke|oké|okay|oké|prima|is\s?goed|goed|top|komt goed|doen we|ja|jazeker|akkoord|duidelijk|begrepen|👍|✅|�👍)\b/i;
function maybeRelayMonteurConfirmation({ group, body }) {
  if (!group) return;
  // Vergevingsgezind vergelijken: hoofdletters en dubbele spaties maken niet uit.
  const norm = (v) => String(v || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const g = norm(group);
  const monteur = db().monteurs.find((m) => m.waGroup && norm(m.waGroup) === g);
  if (!monteur) return; // alleen in een monteursgroep
  const text = String(body || '').trim();
  if (!text || text.length > 40 || !MONTEUR_CONFIRM_RE.test(text)) return; // moet korte bevestiging zijn
  const since = Date.now() - 36 * 3600 * 1000;
  const order = db().orders
    .filter((o) => o.sentToMonteur && o.sentToMonteur.monteurId === monteur.id
      && !o.monteurAckRelayed
      && o.originGroup && isWhatsappOrderGroup(o.originGroup)
      && o.sentToMonteur.at && new Date(o.sentToMonteur.at).getTime() >= since)
    .sort((a, b) => new Date(b.sentToMonteur.at) - new Date(a.sentToMonteur.at))[0];
  if (!order) return;
  // NUANCE (23 jul): een kort "ok" telt alléén als opdracht-bevestiging als het
  // ook echt op de doorgestuurde opdracht kan slaan. Zat er NÁ het doorsturen
  // ander verkeer in de monteursgroep (dagrapport, foto, vraag), dan ging het
  // "ok" daar hoogstwaarschijnlijk over — en blijft de relay stil. Liever één
  // keer geen automatische bevestiging dan een onterecht "wordt opgepakt" in de
  // opdrachtgroep. Het gewone pad — opdracht doorgestuurd, monteur zegt direct
  // "ok" — verandert hier NIET door: dan zit er niets tussen.
  const sentAtMs = new Date(order.sentToMonteur.at).getTime();
  const intervening = (db().messages || []).some((m) => {
    if (!m.group || norm(m.group) !== g) return false;
    const t = m.receivedAt ? new Date(m.receivedAt).getTime() : 0;
    if (!(t > sentAtMs)) return false;
    const b = String(m.body || '').trim();
    // Korte bevestigingen ("ok", "top", ook dit bericht zelf) tellen niet als
    // tussenliggend gesprek; al het andere (rapport, foto, vraag) wél.
    const isShortConfirm = b && b.length <= 40 && MONTEUR_CONFIRM_RE.test(b);
    const hasContent = b.length > 0 || (Array.isArray(m.attachments) && m.attachments.length > 0);
    return hasContent && !isShortConfirm;
  });
  if (intervening) {
    logActivity('systeem', 'kort "ok" in monteursgroep genegeerd', `ander verkeer tussen de opdracht en het "ok" (${monteur.name}) — geen bevestiging naar ${order.originGroup}`);
    return;
  }
  db().outbox.unshift({
    id: id('out'), orderId: order.id, group: order.originGroup, monteurName: monteur.name,
    groupId: groupIdForName(order.originGroup) || undefined, // direct op id kunnen versturen
    text: 'Oké 👍, wordt opgepakt.', status: 'queued', createdAt: now(), by: 'monteur-bevestiging',
  });
  order.monteurAckRelayed = { at: now(), monteurId: monteur.id, group: order.originGroup };
  if (order.sentToMonteur) order.sentToMonteur.acked = true;
  order.updatedAt = now();
  logActivity('systeem', 'monteur bevestigde — oké naar opdrachtgroep', `${order.title} → ${order.originGroup}`);
  saveSoon();
}

// --- Officiële WhatsApp Cloud API (Meta) ---
// ONTVANGST van klantberichten, mét handtekening-controle. De oude versie van deze route
// had die controle NIET en accepteerde berichten van iedereen; die is op 1 aug verwijderd.
// Deze route doet niets zolang WHATSAPP_APP_SECRET niet is ingesteld.
app.post('/api/ingest/whatsapp/cloud', async (req, res) => {
  if (!process.env.WHATSAPP_APP_SECRET) return res.sendStatus(404); // nog niet in gebruik
  if (!webhookSignatureOk(req.rawBody, req.get('x-hub-signature-256'))) {
    console.error('[wa-cloud] webhook GEWEIGERD — handtekening klopt niet');
    return res.sendStatus(403);
  }
  // METEEN 200 (audit 18 aug): Meta stuurt het bericht opnieuw als het antwoord langer
  // dan ~20 s duurt — en de AI-classificatie kan dat. Zo ontstonden dubbele kaarten
  // en dubbele dispatch. De verwerking loopt hieronder gewoon door.
  res.sendStatus(200);
  try {
    for (const m of parseCloudWebhook(req.body)) {
      // Media (foto/pdf/spraak) ophalen en als bijlage opslaan, net als bij de bridge.
      const attachments = [];
      if (m.mediaId) {
        const bestand = await fetchCloudMedia(m.mediaId).catch(() => null);
        if (bestand) {
          const saved = saveBuffer(bestand.buffer, { mime: bestand.mime, filename: m.filename || `whatsapp.${(bestand.mime.split('/')[1] || 'bin')}` });
          if (saved) attachments.push(saved);
        }
      }
      // Zelfde weg als elk ander bericht: door de pipeline, dus alle lead-instroom-wetten
      // (klant-matching, dedup, filters) gelden onverkort.
      const uitkomst = await ingestMessage({
        channel: 'whatsapp',
        sender: m.sender,
        body: m.body || (attachments.length ? '(bijlage)' : ''),
        externalId: m.externalId,
        fromPhone: m.fromPhone,
        attachments,
      });
      // Nieuwe aanvraag via de officiële route → ontvangstbevestiging via WhatsApp (indien aan).
      try { maybeSendWhatsappBevestiging(uitkomst); } catch (e) { console.error('[wa-cloud] bevestiging:', e.message); }
    }
  } catch (e) { console.error('[wa-cloud] verwerken mislukt:', e.message); }
  // STATUS-UPDATES (9 aug 2026). "Verstuurd" bij Meta betekent alleen "aangenomen";
  // of het bericht écht bezorgd is (of geweigerd, bv. buiten het 24-uursvenster) komt
  // hier pas binnen. Voorheen werd dit genegeerd — het CRM toonde "verstuurd ✓"
  // terwijl de klant niets kreeg. Nu: bezorgd → vinkje; geweigerd wegens het
  // 24-uursvenster → automatisch nogmaals als sjabloon; anders eerlijk "mislukt".
  try {
    for (const st of parseCloudStatuses(req.body)) {
      if (!st.id) continue;
      // Matchen op ALLE bericht-id's van het item (15 aug): een item met bijlagen
      // levert per bijlage een eigen wamid op; wie alleen het tekst-id bewaarde zag
      // de status van de factuur-PDF nooit — "afgeleverd ✓" terwijl de PDF faalde.
      const item = (db().outbox || []).find((o) => o.cloudMsgId === st.id || (o.cloudMsgIds || []).includes(st.id));
      if (!item) continue;
      if (st.status === 'delivered' || st.status === 'read') {
        // "gelezen" nooit terugzetten naar "afgeleverd" (statussen komen soms door elkaar).
        if (st.status === 'read') item.lastResult = 'gelezen door de klant ✓✓';
        else if (!/gelezen/.test(item.lastResult || '')) item.lastResult = 'afgeleverd bij de klant ✓';
        // saveSoon (niet quiet): het blauwe vinkje moet in een openstaand Berichten-
        // scherm live verschijnen; de pulse ziet alleen échte versiewijzigingen.
        saveSoon();
      } else if (st.status === 'failed') {
        const buitenVenster = st.code === 131047;
        const sjabloon = String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht').trim();
        // Ook zonder tekst (alleen een foto/PDF), en MET de link naar de bijlage (2 dec 2026):
        // anders kreeg de klant alleen de tekst en bleef de foto of factuur achterwege.
        if (buitenVenster && sjabloon && (item.text || (item.media || []).length) && !item.cloudTemplateTried) {
          item.cloudTemplateTried = now();
          item.lastResult = 'buiten 24-uursvenster — wordt nogmaals verstuurd als sjabloon…';
          const platteTekst = sjabloonInhoud(item);
          // Ná de respons versturen (Meta wil snel een 200 terug).
          sjabloonMetReserve(item, platteTekst).then(() => {
            item.status = 'sent';
            item.doneAt = now();
            void db().outbox; saveSoon();
          }).catch((e2) => {
            item.status = 'failed';
            item.doneAt = now();
            item.lastResult = `sjabloon geweigerd: ${String(e2.message || '').slice(0, 120)}`;
            factuurVerzendingMislukt(item, 'sjabloon geweigerd');
            void db().outbox; saveSoon();
          });
          saveSoon();
        } else {
          // ASYNCHRONE WEIGERING (15 aug): de belofte "weigert Meta, dan verstuurt de
          // bridge het alsnog" gold alleen voor synchrone fouten — een weigering die
          // pas via deze webhook binnenkwam werd stil definitief. Nu: staat de bridge
          // nog open voor klant-DM's (bridgeGroupsOnly uit) en is het bericht jonger
          // dan 24 uur, dan terug in de wachtrij; cloudTried staat al, dus alleen de
          // bridge pakt hem op. Anders eerlijk mislukt.
          // 27 nov 2026: een weigering van Meta is definitief. Het bericht gaat NOOIT alsnog
          // via het wegwerpnummer (vaste regel eigenaar) — de reden staat bij het bericht.
          const reden = st.detail || (st.code ? `Meta-code ${st.code}` : 'onbekende reden');
          item.status = 'failed';
          item.doneAt = now();
          item.lastResult = `niet bezorgd: ${reden}`;
          factuurVerzendingMislukt(item, reden);
          saveSoon();
        }
      }
    }
  } catch (e) { console.error('[wa-cloud] status verwerken mislukt:', e.message); }
});

// --- Verificatie van de webhook (Meta doet eerst een GET) ---
// Meta roept dit adres één keer aan bij het instellen van de webhook en verwacht de
// "challenge" terug. Beveiligd met WHATSAPP_VERIFY_TOKEN (zelf te kiezen).
app.get('/api/ingest/whatsapp/cloud', (req, res) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && verifyToken && token === verifyToken) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

// Haalt een media-bestand op bij Meta (twee stappen: media-id -> URL -> bytes)
// en slaat het op als bijlage. Vereist WHATSAPP_TOKEN (permanent access token).
async function downloadWhatsappMedia(mediaId, mime, filename) {
  const token = process.env.WHATSAPP_TOKEN;
  if (!token || !mediaId) return null;
  try {
    const metaResp = await fetch(`https://graph.facebook.com/v20.0/${mediaId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!metaResp.ok) throw new Error('media-meta ' + metaResp.status);
    const meta = await metaResp.json();
    const fileResp = await fetch(meta.url, { headers: { Authorization: `Bearer ${token}` } });
    if (!fileResp.ok) throw new Error('media-download ' + fileResp.status);
    const buf = Buffer.from(await fileResp.arrayBuffer());
    return saveBuffer(buf, { mime: mime || meta.mime_type, filename });
  } catch (err) {
    console.error('WhatsApp media ophalen mislukt:', err.message);
    return null;
  }
}

// WEGGEHAALD (1 aug 2026, na de audit): de webhook voor de officiële WhatsApp Cloud API.
// Die route had GEEN enkele controle — geen token, geen handtekening — waardoor iedereen
// die het adres kende een aanvraag in de controlewachtrij kon zetten (in de test bewezen).
// Keyservice gebruikt de Cloud API niet: al het WhatsApp-verkeer loopt via de eigen bridge
// op de VPS (POST /api/ingest/whatsapp, beveiligd met het ingest-token). Zou de Cloud API
// ooit tóch nodig zijn, dan hoort daar een handtekening-controle (x-hub-signature-256 over
// de RUWE body met het Meta App Secret) bij — niet deze open deur.

// Handmatig een bericht doorzetten/simuleren vanuit het dashboard.
app.post('/api/simulate', requireRole('admin', 'assistent'), async (req, res) => {
  const { channel, sender, subject, body, group } = req.body || {};
  if (!body) return res.status(400).json({ error: 'Bericht (body) verplicht' });
  const result = await ingestMessage({
    channel: channel === 'whatsapp' ? 'whatsapp' : 'email',
    sender, subject, body, group,
  });
  await maybeSendAutoReply(result).catch(() => {});
  res.json({ ok: true, reviewId: result.review?.id, status: result.review?.status });
});

// ---------- Instellingen / statistieken / activiteit ----------
app.get('/api/settings', requirePerm('settings'), (req, res) => {
  res.json({
    aiAutoApproveThreshold: autoApproveThreshold(),
    autoApproveAllChannels: !!db().settings.autoApproveAllChannels,
    aiMode: aiMode(),
    statuses: getStatuses(),
    sources: getSources(),
    templates: getTemplates(),
    companyProfile: getCompanyProfile(),
    whatsappOrderGroups: db().settings.whatsappOrderGroups || '',
    groupAliases: db().settings.groupAliases || [],
    emailFilters: db().settings.emailFilters || '',
    emailFiltersDefault: DEFAULT_EMAIL_FILTERS.join(', '),
    attachmentCleanup: getAttachmentCleanup(),
    attachmentCleanupLaatste: db().settings._attCleanupLaatste || null,
    emailSignature: getEmailSignature(),
    sendAddress: process.env.SMTP_FROM || process.env.SMTP_USER || '',
    imapAddress: process.env.IMAP_USER || '',
    calendarToken: getCalendarToken(),
    autoReply: getAutoReply(),
    followUp: getFollowUp(),
    backupMail: getBackupMail(),
    terugkoppeling: getTerugkoppeling(),
    appointmentMsg: getAppointmentMsg(),
    onderwegMsg: getOnderweg(),
    reviewRequest: getReviewRequest(),
    trustpilot: getTrustpilot(),
    tussenpersonen: getTussenpersonen(),
    autoScan: db().settings.autoScan || { enabled: false, hour: 5 },
    crmAlerts: getCrmAlerts(),
    morningBriefing: getMorningBriefing(),
    weeklyAiCheck: getWeeklyAiCheck(),
    googleSync: getGoogleSync(),
    whatsappPaused: !!db().settings.whatsappPaused,
    whatsappCloudSend: db().settings.whatsappCloudSend !== false,
    whatsappAuto: getWhatsappAuto(),
    whatsappAutoLijst: WHATSAPP_AUTO,
    offerteAkkoord: { aan: akkoordAan() },
    campagnesAan: campagnes.campagnesAan(), campagnesKanVersturen: smtpConfigured() && !TEST,
    whatsappCloudTemplate: String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht'),
    bridgeGroupsOnly: true, // vaste regel sinds 27 nov 2026 (oude schermen lezen dit nog)
    whatsappCloudReady: cloudConfigured(),
    autoMergeWindowHours: getAutoMergeWindowHours(),
    wachtOpAntwoordDagen: wachtOpAntwoordDagen(),
    // DRS-rapport (24 okt 2026): ontbrak hier, waardoor de kaart in Instellingen altijd de
    // standaardwaarden toonde — en een tweede keer opslaan de opgeslagen e-mailadressen van
    // DRS, de namen en de gekozen kopjes weer wiste.
    drsRapport: getDrsRapportInstellingen(),
    htmlSignature: getHtmlSignature(),
    aiOverviewModel: db().settings.aiOverviewModel === 'standaard' ? 'standaard' : 'opus',
    invoiceSettings: getInvoiceSettings(),
    priceList: getPriceList(),
    priceBundles: getPriceBundles(),
    monteurDispatch: db().settings.monteurDispatch || { autoEnabled: false, days: [], autoMonteurId: '', trigger: 'approved', onlyDrs: true, keywordRoutes: [] },
  });
});

// Wie verstuurt deze mail? Naam + functie van de INGELOGDE gebruiker, zodat een mail
// van Youssef of de assistente hun eigen naam onder de handtekening krijgt in plaats
// van die van de eigenaar. Zonder ingelogde gebruiker (automatische taken) blijft de
// standaard-handtekening staan.
function afzenderVan(req) {
  // Sinds 23 sep: assistente/monteur automatisch onder eigen naam (functie = veld of
  // standaard per rol); beheerder alleen met ingevulde functie/mailnaam. Zie
  // afzenderProfiel in settings.js.
  return afzenderProfiel(req && req.user);
}

let _lastPriceSync = null; // laatste "pakketten meegewijzigd"-melding voor het antwoord
app.patch('/api/settings', requirePerm('settings'), (req, res) => {
  const b = req.body || {};
  _lastPriceSync = null;
  if ('aiAutoApproveThreshold' in b) {
    const v = Number(b.aiAutoApproveThreshold);
    db().settings.aiAutoApproveThreshold = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
  }
  // Drempel óók voor losse e-mails en 1-op-1 WhatsApp (18 sep 2026, akkoord eigenaar:
  // "optimaliseren dat hij het al automatisch doet"). Standaard UIT = Regel 4.
  if ('autoApproveAllChannels' in b) {
    db().settings.autoApproveAllChannels = !!b.autoApproveAllChannels;
    logActivity(req.user.name, 'automatisch goedkeuren alle kanalen', db().settings.autoApproveAllChannels ? 'AAN' : 'UIT');
  }
  if ('statuses' in b) {
    const clean = sanitizeStatuses(b.statuses, getStatuses());
    if (!clean) return res.status(400).json({ error: 'Minimaal één geldige kolom vereist' });
    db().settings.statuses = clean;
  }
  if ('sources' in b) {
    const clean = sanitizeSources(b.sources);
    if (!clean) return res.status(400).json({ error: 'Minimaal één geldige bron vereist' });
    db().settings.sources = clean;
  }
  if ('templates' in b) {
    const clean = sanitizeTemplates(b.templates);
    if (!clean) return res.status(400).json({ error: 'Ongeldige sjablonen' });
    db().settings.templates = clean;
  }
  if ('companyProfile' in b) {
    db().settings.companyProfile = String(b.companyProfile || '').slice(0, 5000);
  }
  if ('whatsappOrderGroups' in b) {
    db().settings.whatsappOrderGroups = String(b.whatsappOrderGroups || '').slice(0, 500);
  }
  if ('emailFilters' in b) {
    // WET (Regel 4): eigen filterpatronen (afzender/onderwerp) bovenop de vaste
    // basislijst — leveranciers-/webshopmail stil naar Overige, zonder code-wijziging.
    db().settings.emailFilters = String(b.emailFilters || '').slice(0, 3000);
  }
  if ('attachmentCleanup' in b) {
    const a = b.attachmentCleanup || {};
    const huidig = getAttachmentCleanup();
    db().settings.attachmentCleanup = {
      enabled: a.enabled !== false,
      days: Math.max(7, Math.min(3650, Number(a.days) || huidig.days)),
      doneDays: Math.max(0, Math.min(3650, Number.isFinite(Number(a.doneDays)) && a.doneDays !== undefined && a.doneDays !== null ? Number(a.doneDays) : huidig.doneDays)),
      intervalDays: Math.max(1, Math.min(30, Number(a.intervalDays) || huidig.intervalDays)),
      mediaOnly: a.mediaOnly !== false,
    };
    logActivity(req.user.name, 'bijlage-opschoning ingesteld', JSON.stringify(db().settings.attachmentCleanup));
  }
  if ('groupAliases' in b) {
    // Koppelingen groeps-ID -> naam (voor als de bridge door een WhatsApp-storing geen
    // groepsnaam kan ophalen). Alleen nette id/naam-paren bewaren.
    const arr = Array.isArray(b.groupAliases) ? b.groupAliases : [];
    db().settings.groupAliases = arr
      .map((a) => ({ id: String(a.id || '').replace(/\D/g, '').slice(0, 40), name: String(a.name || '').slice(0, 100).trim() }))
      .filter((a) => a.id.length >= 10 && a.name)
      .slice(0, 50);
    // Direct helen + inhalen: bestaande "groep <id>"-berichten/kaarten krijgen meteen
    // de echte naam, en gemiste opdrachten gaan alsnog automatisch naar de monteur.
    healGroupIdNames();
    maybeCatchUpDispatch();
  }
  if ('emailSignature' in b) {
    db().settings.emailSignature = String(b.emailSignature || '').slice(0, 1000);
  }
  if ('autoReply' in b) {
    const a = b.autoReply || {};
    db().settings.autoReply = {
      enabled: !!a.enabled,
      subject: String(a.subject || '').slice(0, 200),
      body: String(a.body || '').slice(0, 2000),
      // Niet meegestuurd → huidige waarde houden (oudere schermen kennen het veld niet).
      disclaimer: typeof a.disclaimer === 'string' ? a.disclaimer.trim().slice(0, 500) : (db().settings.autoReply || {}).disclaimer,
      // Bevestiging via WhatsApp: niet meegestuurd (ouder scherm) → huidige waarde houden.
      whatsappEnabled: typeof a.whatsappEnabled === 'boolean' ? a.whatsappEnabled : !!(db().settings.autoReply || {}).whatsappEnabled,
      whatsappBody: typeof a.whatsappBody === 'string' ? a.whatsappBody.trim().slice(0, 600) : (db().settings.autoReply || {}).whatsappBody,
    };
  }
  if ('followUp' in b) {
    const f = b.followUp || {};
    db().settings.followUp = {
      emailEnabled: !!f.emailEnabled,
      whatsappEnabled: !!f.whatsappEnabled,
      days: Math.max(1, Math.min(30, Number(f.days) || 3)),
      emailSubject: String(f.emailSubject || '').slice(0, 200),
      emailBody: String(f.emailBody || '').slice(0, 2000),
      whatsappBody: String(f.whatsappBody || '').slice(0, 2000),
      noReplyEnabled: !!f.noReplyEnabled,
      noReplyDays: Math.max(1, Math.min(30, Number(f.noReplyDays) || 3)),
      noReplyEmailSubject: String(f.noReplyEmailSubject || '').slice(0, 200),
      noReplyEmailBody: String(f.noReplyEmailBody || '').slice(0, 2000),
    };
  }
  if ('backupMail' in b) {
    const bm = b.backupMail || {};
    db().settings.backupMail = {
      enabled: !!bm.enabled,
      email: String(bm.email || '').slice(0, 200).trim(),
      hour: Math.max(0, Math.min(23, Number(bm.hour) >= 0 ? Number(bm.hour) : 6)),
      frequentie: ['halfmaand', 'week', 'dag'].includes(bm.frequentie) ? bm.frequentie : 'halfmaand',
    };
  }
  if ('terugkoppeling' in b) {
    const t = b.terugkoppeling || {};
    db().settings.terugkoppeling = {
      enabled: !!t.enabled,
      monteurId: String(t.monteurId || ''),
      statuses: Array.isArray(t.statuses) ? t.statuses.filter((k) => isValidStatus(k)) : getTerugkoppeling().statuses,
    };
  }
  if ('appointmentMsg' in b) {
    const a = b.appointmentMsg || {};
    db().settings.appointmentMsg = {
      emailEnabled: !!a.emailEnabled,
      whatsappEnabled: !!a.whatsappEnabled,
      blockHours: Math.max(1, Math.min(8, Number(a.blockHours) || 3)),
      emailSubject: String(a.emailSubject || '').slice(0, 200),
      emailBody: String(a.emailBody || '').slice(0, 2000),
      whatsappBody: String(a.whatsappBody || '').slice(0, 1000),
      reminderEnabled: !!a.reminderEnabled,
      reminderHours: Math.max(1, Math.min(72, Number(a.reminderHours) || 24)),
      reminderEmailSubject: String(a.reminderEmailSubject || '').slice(0, 200),
      reminderBody: String(a.reminderBody || '').slice(0, 1000),
    };
  }
  if ('onderwegMsg' in b) {
    const o = b.onderwegMsg || {};
    db().settings.onderwegMsg = {
      emailSubject: String(o.emailSubject || '').slice(0, 200),
      emailBody: String(o.emailBody || '').slice(0, 2000),
      whatsappBody: String(o.whatsappBody || '').slice(0, 1000),
    };
  }
  if ('invoiceSettings' in b) {
    const v = b.invoiceSettings || {};
    db().settings.invoiceSettings = {
      companyName: String(v.companyName || 'Key service 24/7').slice(0, 100),
      address: String(v.address || '').slice(0, 300),
      kvk: String(v.kvk || '').slice(0, 30),
      btwNr: String(v.btwNr || '').slice(0, 30),
      iban: String(v.iban || '').slice(0, 40),
      bic: String(v.bic || '').slice(0, 20),
      email: String(v.email || '').slice(0, 100),
      phone: String(v.phone || '').slice(0, 30),
      website: String(v.website || '').slice(0, 120),
      paymentDays: Math.max(1, Math.min(90, Number(v.paymentDays) || 7)),
      quoteValidDays: Math.max(1, Math.min(120, Number(v.quoteValidDays) || 30)),
      // Automatische betaalherinnering (na vervaldatum), instelbaar in Instellingen.
      autoRemind: !!v.autoRemind,
      remindAfterDays: Math.max(1, Math.min(60, Number(v.remindAfterDays) || 3)),
      remindRepeatDays: Math.max(2, Math.min(60, Number(v.remindRepeatDays) || 7)),
      remindMax: Math.max(1, Math.min(5, Number(v.remindMax) || 2)),
      autoInvoiceOnAccept: v.autoInvoiceOnAccept !== false,
      standaardBetaald: v.standaardBetaald !== false,
      autoQuoteFollowup: !!v.autoQuoteFollowup,
      quoteFollowupAfterDays: Math.max(1, Math.min(60, Number(v.quoteFollowupAfterDays) || 3)),
      quoteFollowupRepeatDays: Math.max(2, Math.min(60, Number(v.quoteFollowupRepeatDays) || 5)),
      quoteFollowupMax: 1, // vast: één herinnering per offerte (8 okt 2026, wens eigenaar)
      btwPct: (Number.isFinite(Number(v.btwPct)) ? Math.max(0, Math.min(21, Number(v.btwPct))) : 21),
      warranty: String(v.warranty || '').slice(0, 300),
      legal: String(v.legal || '').slice(0, 1200),
      footer: String(v.footer || '').slice(0, 300),
    };
  }
  // Prijslijst: vaste producten/werkzaamheden (excl. btw) voor snel factureren.
  if ('priceList' in b) {
    db().settings.priceList = (Array.isArray(b.priceList) ? b.priceList : [])
      .map((p) => ({ description: String(p.description || '').slice(0, 200), priceExcl: Math.max(0, Math.min(999999, Number(p.priceExcl) || 0)) }))
      .filter((p) => p.description)
      .slice(0, 150);
    // Pakketten met dezelfde omschrijving gaan mee (prijslijst is de baas).
    const sync = syncBundlesToPriceList(db().settings.priceList);
    if (sync.changed) {
      _lastPriceSync = sync;
      logActivity(req.user.name, 'prijzen in pakketten meegewijzigd', `${sync.changed} regel(s) — ${sync.bundles.join(', ')}`);
    } else _lastPriceSync = null;
  }
  // Pakketten (bundels): één knop = meerdere regels.
  if ('priceBundles' in b) {
    db().settings.priceBundles = sanitizeBundles(b.priceBundles);
  }
  if ('crmAlerts' in b) {
    const c = b.crmAlerts || {};
    db().settings.crmAlerts = {
      enabled: !!c.enabled,
      group: String(c.group || 'CRM meldingen').slice(0, 100),
      phone: String(c.phone || '').replace(/[^\d+]/g, '').slice(0, 20),
      notifyReplies: c.notifyReplies !== false,
    };
  }
  if ('aiOverviewModel' in b) {
    db().settings.aiOverviewModel = b.aiOverviewModel === 'standaard' ? 'standaard' : 'opus';
  }
  if ('htmlSignature' in b) {
    const h = b.htmlSignature || {};
    db().settings.htmlSignature = {
      enabled: !!h.enabled,
      name: String(h.name || '').slice(0, 120),
      role: String(h.role || '').slice(0, 120),
      tagline: String(h.tagline || '').slice(0, 120),
      phone: String(h.phone || '').slice(0, 40),
      email: String(h.email || '').slice(0, 120),
      website: String(h.website || '').slice(0, 120),
    };
  }
  if ('autoMergeWindowHours' in b) {
    const v = Number(b.autoMergeWindowHours);
    db().settings.autoMergeWindowHours = Number.isFinite(v) && v >= 0 ? Math.min(72, v) : 6;
  }
  if ('wachtOpAntwoordDagen' in b) {
    const v = Number(b.wachtOpAntwoordDagen);
    db().settings.wachtOpAntwoordDagen = Number.isFinite(v) && v >= 1 ? Math.min(60, Math.round(v)) : 14;
  }
  if ('morningBriefing' in b) {
    const m = b.morningBriefing || {};
    db().settings.morningBriefing = {
      enabled: !!m.enabled,
      hour: Math.max(0, Math.min(23, Number(m.hour) >= 0 ? Number(m.hour) : 7)),
      weekdaysOnly: m.weekdaysOnly !== false,
      channel: ['whatsapp', 'email', 'beide'].includes(m.channel) ? m.channel : 'whatsapp',
      email: String(m.email || '').slice(0, 200).trim(),
      tone: m.tone === 'zakelijk' ? 'zakelijk' : 'coachend',
    };
  }
  if ('googleSync' in b) {
    const g = b.googleSync || {};
    db().settings.googleSync = {
      mode: ['alles', 'monteurs', 'schuifpui', 'monteurs+schuifpui'].includes(g.mode) ? g.mode : 'alles',
      monteurIds: Array.isArray(g.monteurIds) ? g.monteurIds.filter((x) => typeof x === 'string').slice(0, 20) : [],
      keywords: String(g.keywords || '').slice(0, 300),
    };
  }
  if ('whatsappPaused' in b) db().settings.whatsappPaused = !!b.whatsappPaused;
  if ('whatsappCloudSend' in b) db().settings.whatsappCloudSend = !!b.whatsappCloudSend;
  // Sjabloonnaam voor buiten het 24-uursvenster. Leeg = sjabloon-terugval uit.
  if ('whatsappCloudTemplate' in b) db().settings.whatsappCloudTemplate = String(b.whatsappCloudTemplate || '').trim().slice(0, 100);
  // bridgeGroupsOnly is geen instelling meer: de bridge krijgt nooit klantberichten.
  if ('weeklyAiCheck' in b) {
    const w = b.weeklyAiCheck || {};
    db().settings.weeklyAiCheck = {
      enabled: !!w.enabled,
      hour: Math.max(0, Math.min(23, Number(w.hour) >= 0 ? Number(w.hour) : 8)),
    };
  }
  if ('formSubmitBox' in b) {
    db().settings.formSubmitBox = { alleenFormulieren: !(b.formSubmitBox && b.formSubmitBox.alleenFormulieren === false) };
  }
  // Opdrachtgevers en tussenpersonen (audit D1): hun adres is nooit een klantsleutel.
  if ('tussenpersonen' in b) {
    const { lijst, geweigerd } = sanitizeTussenpersonen(b.tussenpersonen);
    if (geweigerd.length) return res.status(400).json({ error: `Niet opgeslagen: "${geweigerd.slice(0, 3).join('", "')}" kan niet. Vul een e-mailadres in (naam@bedrijf.nl) of een eigen domein (bedrijf.nl). Een domein als gmail.com of hotmail.com mag niet: dan wordt geen enkele klant meer op zijn e-mail herkend.` });
    db().settings.tussenpersonen = lijst;
    logActivity(req.user.name, 'tussenpersonen bijgewerkt', `${lijst.length} adres(sen)/domein(en)`);
  }
  if ('trustpilot' in b) {
    const t = b.trustpilot || {};
    const bcc = String(t.bcc || '').trim();
    if (bcc && !TRUSTPILOT_BCC_RE.test(bcc)) return res.status(400).json({ error: 'Dit is geen Trustpilot-uitnodigingsadres. Het moet eindigen op @invite.trustpilot.com (kopieer het uit Trustpilot → Uitnodigen → Automatisch / BCC).' });
    // Het tweede adres (Schuifpuiservice) blijft staan als een ouder scherm het niet meestuurt.
    const bccSchuifpui = 'bccSchuifpui' in t ? String(t.bccSchuifpui || '').trim() : String(db().settings.trustpilot?.bccSchuifpui || '');
    if (bccSchuifpui && !TRUSTPILOT_BCC_RE.test(bccSchuifpui)) return res.status(400).json({ error: 'Het Trustpilot-adres voor Schuifpuiservice moet eindigen op @invite.trustpilot.com.' });
    db().settings.trustpilot = {
      bcc, bccSchuifpui,
      standaardAan: !!t.standaardAan,
      subject: String(t.subject || '').slice(0, 200),
      body: String(t.body || '').slice(0, 2000),
    };
  }
  if ('reviewRequest' in b) {
    const r = b.reviewRequest || {};
    // Moment van AANZETTEN onthouden: klussen van vóór dat moment krijgen nooit
    // met terugwerkende kracht een review (anders krijgt je hele klantenbestand
    // in één keer een appje).
    const stondAan = !!db().settings.reviewRequest?.enabled;
    const eerderAan = db().settings.reviewRequest?.enabledAt || '';
    db().settings.reviewRequest = {
      enabled: !!r.enabled,
      enabledAt: r.enabled ? (stondAan && eerderAan ? eerderAan : now()) : eerderAan,
      delayHours: Math.max(1, Math.min(240, Number(r.delayHours) || 24)),
      link: String(r.link || '').slice(0, 500).trim(),
      // Reviewlink van Schuifpuiservice; blijft staan als een ouder scherm hem niet meestuurt.
      linkSchuifpui: String('linkSchuifpui' in r ? (r.linkSchuifpui || '') : (db().settings.reviewRequest?.linkSchuifpui || '')).slice(0, 500).trim(),
      subject: String(r.subject || '').slice(0, 200),
      body: String(r.body || '').slice(0, 2000),
    };
  }
  if ('autoScan' in b) {
    const a = b.autoScan || {};
    db().settings.autoScan = {
      enabled: !!a.enabled,
      hour: Math.max(0, Math.min(23, Number(a.hour) >= 0 ? Number(a.hour) : 5)),
    };
  }
  if ('monteurDispatch' in b) {
    const d = b.monteurDispatch || {};
    const trigger = ['approved', 'appointment', 'intake'].includes(d.trigger) ? d.trigger : 'approved';
    const keywordRoutes = Array.isArray(d.keywordRoutes)
      ? d.keywordRoutes
          .map((r) => ({ keyword: String(r.keyword || '').slice(0, 60).trim(), monteurId: String(r.monteurId || '') }))
          .filter((r) => r.keyword && r.monteurId)
          .slice(0, 30)
      : (db().settings.monteurDispatch?.keywordRoutes || []);
    db().settings.monteurDispatch = {
      autoEnabled: !!d.autoEnabled,
      days: Array.isArray(d.days) ? d.days.filter((n) => n >= 0 && n <= 6) : [],
      autoMonteurId: d.autoMonteurId || '',
      trigger, // approved | appointment | intake (volautomatisch)
      onlyDrs: d.onlyDrs !== false, // standaard alleen DRS/Raf Breda-opdrachten
      keywordRoutes, // [{keyword, monteurId}] -> trefwoord-routering
    };
  }
  save();
  res.json({
    priceSync: _lastPriceSync, // {changed, bundles} als pakketten zijn meegewijzigd
    aiAutoApproveThreshold: autoApproveThreshold(),
    autoApproveAllChannels: !!db().settings.autoApproveAllChannels,
    statuses: getStatuses(),
    sources: getSources(),
    templates: getTemplates(),
    companyProfile: getCompanyProfile(),
    whatsappOrderGroups: db().settings.whatsappOrderGroups || '',
    groupAliases: db().settings.groupAliases || [],
    emailFilters: db().settings.emailFilters || '',
    emailFiltersDefault: DEFAULT_EMAIL_FILTERS.join(', '),
    attachmentCleanup: getAttachmentCleanup(),
    attachmentCleanupLaatste: db().settings._attCleanupLaatste || null,
    emailSignature: getEmailSignature(),
    autoReply: getAutoReply(),
    followUp: getFollowUp(),
    backupMail: getBackupMail(),
    monteurDispatch: db().settings.monteurDispatch || { autoEnabled: false, days: [], autoMonteurId: '', trigger: 'approved', onlyDrs: true, keywordRoutes: [] },
  });
});

// ---------- Push-meldingen ----------
app.get('/api/push/key', requireAuth, (req, res) => {
  res.json({ publicKey: getPublicKey() });
});
app.post('/api/push/subscribe', requireAuth, (req, res) => {
  const ok = addSubscription(req.body, req.user);
  if (!ok) return res.status(400).json({ error: 'Ongeldig abonnement' });
  res.json({ ok: true });
});
app.post('/api/push/unsubscribe', requireAuth, (req, res) => {
  removeSubscription((req.body || {}).endpoint);
  res.json({ ok: true });
});
// Testmelding naar de eigen toestellen.
app.post('/api/push/test', requireAuth, async (req, res) => {
  // Alleen naar de toestellen van de aanvrager zelf (niet het hele team wakker maken).
  const out = await sendPush({ title: 'Keyservice CRM', body: `Testmelding voor ${req.user.name} — meldingen werken!`, url: '/', aan: { userIds: [req.user.id] } });
  res.json(out);
});
// Hoeveel toestellen kent de SERVER? (15 aug) Een browser-abonnement kan stil sterven
// (telefoon opnieuw ingesteld, browserdata gewist, verlopen) — dan zegt jouw toestel
// "aan" terwijl de server niemand meer heeft om aan te leveren. Dit maakt dat zichtbaar.
app.get('/api/push/status', requireAuth, (req, res) => {
  const list = Array.isArray(db().pushSubs) ? db().pushSubs : [];
  const userById = new Map((db().users || []).map((u) => [u.id, u]));
  const mine = list.filter((s) => s.userId && s.userId === req.user.id).length;
  // Kantoor ziet het teamtotaal per rol; een monteur alleen zijn eigen toestellen.
  const perRol = { admin: 0, assistent: 0, monteur: 0 };
  for (const s2 of list) { const u = userById.get(s2.userId); const r = (u && u.role) || 'admin'; perRol[r] = (perRol[r] || 0) + 1; }
  res.json(req.user.role === 'monteur' ? { devices: mine, mine } : { devices: list.length, mine, perRol });
});

// Nu meteen een off-site back-up naar de mail sturen (test / handmatig).
app.post('/api/backup/mail', requireRole('admin'), async (req, res) => {
  try {
    const out = await sendBackupMail((req.body || {}).email);
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Google Agenda (OAuth 2-weg) ----------
const _googleStates = new Map(); // state -> vervaltijd (CSRF-bescherming)
function newGoogleState() {
  const s = id('gst');
  _googleStates.set(s, Date.now() + 10 * 60 * 1000);
  // opruimen van verlopen states
  for (const [k, exp] of _googleStates) if (exp < Date.now()) _googleStates.delete(k);
  return s;
}

// Start de koppeling: stuur de admin door naar Google's toestemmingsscherm.
app.get('/api/google/auth', requireRole('admin'), (req, res) => {
  if (!googleConfigured()) return res.status(400).send('Google is niet geconfigureerd op de server (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).');
  res.redirect(googleAuthUrl(req, newGoogleState()));
});

// Terugkomst vanaf Google: ruil de code in voor tokens en ga terug naar Instellingen.
app.get('/api/google/callback', requireRole('admin'), async (req, res) => {
  const { code, state, error } = req.query;
  if (error) return res.redirect('/?google=geweigerd');
  if (!code || !state || !_googleStates.has(String(state))) return res.redirect('/?google=fout');
  _googleStates.delete(String(state));
  try {
    await googleExchange(String(code), req);
    logActivity(req.user.name, 'Google Agenda verbonden', googleInfo().email || '');
    res.redirect('/?google=verbonden');
  } catch (e) {
    console.error('[google] koppeling mislukt:', e.message);
    res.redirect('/?google=fout');
  }
});

// Status + (indien verbonden) lijst met agenda's voor de instellingen-UI.
app.get('/api/google/status', requireAuth, async (req, res) => {
  const info = googleInfo();
  let calendars = [];
  if (info.connected) {
    try { calendars = await googleListCalendars(); }
    catch (e) { info.error = e.message; }
  }
  res.json({ ...info, calendars });
});

// Standaardagenda kiezen (voor opdrachten zonder gekoppelde monteur).
app.post('/api/google/default-calendar', requireRole('admin'), (req, res) => {
  setDefaultCalendarId(String((req.body || {}).calendarId || 'primary'));
  res.json({ ok: true, defaultCalendarId: googleInfo().defaultCalendarId });
});

// ---------- AGENDA-DIAGNOSE (6 aug 2026) ----------
// Klacht: "er staat verbonden maar de afspraak komt niet in de agenda". De server
// registreerde sync-fouten wél op de kaart (googleSyncError), maar geen enkel scherm
// toonde ze — voor de gebruiker leek de koppeling dus willekeurig kapot. Deze route
// geeft in één klap het echte verhaal: welke komende afspraken zijn gesynct, welke
// niet, en WAAROM niet. En hij probeert het meteen opnieuw (zelfde vangnet als de
// uurlijkse ronde, maar dan nu direct, op de knop).
app.post('/api/google/sync-now', requireRole('admin', 'assistent'), async (req, res) => {
  if (!googleConnected()) return res.status(400).json({ error: 'Google Agenda is niet verbonden. Koppel eerst via de knop hierboven.' });
  const nowMs = Date.now();
  const komend = (db().orders || []).filter((o) => !o.archivedWeek && o.appointmentAt
    && o.status !== 'geannuleerd'
    && new Date(o.appointmentAt).getTime() > nowMs - 6 * 3600000)
    .sort((a, b) => new Date(a.appointmentAt) - new Date(b.appointmentAt));
  const rows = [];
  for (const o of komend.slice(0, 25)) {
    await syncOrderToGoogle(o);
    const monteur = o.monteurId ? db().monteurs.find((m) => m.id === o.monteurId) : null;
    rows.push({
      id: o.id, title: o.title, at: o.appointmentAt,
      monteur: monteur?.name || '',
      gesynct: !!(o.googleEvent && o.googleEvent.eventId && !o.googleSyncError),
      fout: o.googleSyncError || '',
      // Overgeslagen door de sync-REGEL (instelbaar): wel een afspraak, geen event, geen fout.
      overgeslagen: !o.googleEvent && !o.googleSyncError,
    });
  }
  saveSoon();
  const cfg = db().settings.googleSync || { mode: 'alles' };
  res.json({ regel: cfg.mode || 'alles', afspraken: rows });
});

// Koppeling verbreken.
app.post('/api/google/disconnect', requireRole('admin'), (req, res) => {
  googleDisconnect();
  logActivity(req.user.name, 'Google Agenda losgekoppeld', '');
  res.json({ ok: true });
});

// Sjablonen ophalen (alle ingelogde gebruikers mogen ze gebruiken)
app.get('/api/templates', requireAuth, (req, res) => {
  res.json(getTemplates());
});

// Snel antwoord direct per e-mail versturen (assistente/admin)
// AI stelt een concept-antwoord voor een opdracht voor.
app.post('/api/orders/:id/suggest-reply', requireRole('admin', 'assistent'), async (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  const customer = db().customers.find((c) => c.id === order.customerId);
  const history = (order.thread || []).map((t) => `${t.sender}: ${t.body}`).join('\n');
  try {
    const out = await suggestReply({
      customerName: customer?.name,
      problem: order.description || order.title,
      history,
      templates: getTemplates(),
      companyProfile: getCompanyProfile(),
    });
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: 'Kon geen concept maken: ' + err.message });
  }
});

// ---------- Opdracht naar monteur sturen (via WhatsApp-bridge) ----------
// Bouwt een nette samenvatting van de opdracht voor de monteur-groep.
// WET (Regel 3): de gegevens uit DE AANVRAAG (order.intake) gaan voor — het
// klantrecord kan bewust afwijken (wordt nooit stil overschreven), maar de monteur
// moet naar het adres/nummer uit déze aanvraag.
function buildMonteurMessage(order) {
  const c = db().customers.find((x) => x.id === order.customerId) || {};
  const it = order.intake || {};
  const name = (it.name && !/^onbekende klant$/i.test(it.name) ? it.name : '') || c.name || '';
  const phone = it.phone || c.phone || '';
  const address = it.address || c.address || '';
  const lines = [`*Nieuwe opdracht: ${order.title}*`];
  if (order.originGroup && isWhatsappOrderGroup(order.originGroup)) lines.push('Bron: DRS (Raf Breda)');
  if (name) lines.push(`Klant: ${name}`);
  if (phone) lines.push(`Tel: ${phone}`);
  if (address) lines.push(`Adres: ${address}`);
  if (order.description) lines.push(`Omschrijving: ${order.description}`);
  if (order.appointmentAt) lines.push(`Afspraak: ${order.appointmentAt.replace('T', ' ')}`);
  if (order.price) lines.push(`Prijs: ${order.price}`);
  const bijlagen = monteurBijlagen(order);
  if (bijlagen.length) {
    // Bridge v10+: een link naar ÁLLE foto's van de opdracht (28 sep 2026, "het CRM
    // stuurt geen foto's meer mee"). Werkt altijd — ook als bijlagen versturen in
    // WhatsApp stuk is, bij meer dan 6 foto's, bij video's en bij foto's die later nog
    // binnenkomen. Oudere bridges kunnen het link-voorbeeld niet uitzetten (een extra
    // stap in WhatsApp Web die de hele tekst kan laten mislukken): die houden de oude regel.
    const alleenFotos = bijlagen.every((a) => /^image\//.test(a.mime || ''));
    lines.push(bridgeKanFotoLink()
      ? `${alleenFotos ? "Foto's" : "Foto's/bestanden"} (${bijlagen.length}): ${fotoLinkVoor(order)}`
      : `(${order.attachments.length} foto's/bestanden in het dashboard)`);
  }
  return lines.join('\n');
}

// Bijlagen die de monteur mag zien: alles op de kaart behalve de handtekening van de
// klant onder de werkbon (die staat nooit in een link).
function monteurBijlagen(order) {
  const sigId = order.werkbon && order.werkbon.signatureAttachmentId;
  const sigFile = sigId ? ((order.attachments || []).find((a) => a && a.id === sigId) || {}).file : '';
  return (order.attachments || []).filter((a) => a && a.file && a.id !== sigId && (!sigFile || a.file !== sigFile));
}
// Kan de bridge die nu draait de fotolink veilig meesturen (v10: zonder link-voorbeeld)?
function bridgeKanFotoLink() {
  return Number(db().settings.whatsappBridgeVersion || 0) >= 10;
}

// Mag er nu (vandaag) automatisch naar de monteur verstuurd worden?
function autoSendAllowedToday() {
  const cfg = db().settings.monteurDispatch || {};
  if (!cfg.autoEnabled) return false;
  const days = cfg.days || []; // 0=zo ... 6=za
  // Dag in Amsterdamse tijd.
  const wd = new Date().toLocaleDateString('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short' });
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return days.includes(map[wd]);
}

// Zet een opdracht in de uitgaande wachtrij voor een monteur-groep.
function queueToMonteur(order, monteur, byName) {
  if (!monteur?.waGroup) return { error: 'Deze monteur heeft geen WhatsApp-groep ingesteld' };
  const item = {
    id: id('out'),
    orderId: order.id,
    group: monteur.waGroup,
    // Groeps-id (indien gekoppeld): de bridge verstuurt dan DIRECT op id, ook als hij
    // door een WhatsApp-storing geen groepsnamen kan opzoeken.
    groupId: groupIdForName(monteur.waGroup) || undefined,
    // Noodpad: het 06-nummer van de monteur. Kan de bridge de groep (tijdelijk) niet
    // bereiken, dan gaat de opdracht 1-op-1 naar de monteur zelf — een opdracht mag
    // NOOIT ongemerkt blijven hangen.
    phone: String(monteur.phone || '').trim() || undefined,
    monteurName: monteur.name,
    text: buildMonteurMessage(order),
    status: 'queued',           // queued | sent | failed
    createdAt: now(),
    by: byName,
  };
  db().outbox.unshift(item);
  // outboxId: alleen DÍT wachtrij-item zet straks de verstuurstatus op de kaart (een
  // onderweg-appje of factuur op dezelfde kaart hoort daar niet op door te werken).
  order.sentToMonteur = { monteurId: monteur.id, monteurName: monteur.name, at: now(), status: 'queued', outboxId: item.id };
  order.updatedAt = now();
  if (db().outbox.length > 1000) db().outbox.length = 1000;
  // Pushmelding op de telefoon van de monteur zelf (21 sep): de opdracht staat in
  // zijn CRM, óók als het WhatsApp-appje via de bridge nog even in de wachtrij hangt.
  pushNaarMonteur({ ...order, monteurId: monteur.id }, { title: 'Nieuwe opdracht voor jou', body: `${order.title}${order.appointmentAt ? ` — afspraak ${order.appointmentAt.replace('T', ' ')}` : ''}` });
  return { item };
}

// ---------- Suggesties op de kaart (Regel 1 + 3): de mens beslist ----------
// Gegevens-suggestie toepassen ("bijwerken") of negeren. Toepassen schrijft het
// klantrecord alsnog bij — bewust, zichtbaar en gelogd; negeren haalt alleen de
// suggestie weg. Er verandert nooit iets zonder deze menselijke klik.
app.post('/api/orders/:id/data-suggestion', requireRole('admin', 'assistent'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  const { field, action } = req.body || {};
  const list = order.dataSuggestions || [];
  const idx = list.findIndex((s) => s.field === field);
  if (idx < 0) return res.status(404).json({ error: 'Suggestie niet gevonden' });
  const sug = list[idx];
  // Twee vormen leefden naast elkaar ({field,from,to} uit upsertCustomer en
  // {field,value,current} uit plak-opdracht/factuur): "Bijwerken" schreef dan
  // `undefined` in het klantrecord — het adres was weg (audit 16 sep, kritiek).
  const nieuw = sug.to ?? sug.value;
  const oud = sug.from ?? sug.current;
  if (action === 'apply') {
    const customer = db().customers.find((c) => c.id === order.customerId);
    const map = { adres: 'address', address: 'address', telefoon: 'phone', phone: 'phone', 'e-mail': 'email', email: 'email', naam: 'name', name: 'name' };
    if (nieuw === undefined || nieuw === null || String(nieuw).trim() === '') return res.status(400).json({ error: 'Deze suggestie bevat geen nieuwe waarde — negeer hem.' });
    if (customer && map[sug.field]) {
      customer[map[sug.field]] = String(nieuw);
      void db().customers;
      order.thread = order.thread || [];
      order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (gegevens-check)', body: `Klantrecord bijgewerkt door ${req.user.name}: ${sug.field} "${oud || '—'}" → "${nieuw}".`, at: now() });
      logActivity(req.user.name, 'klantrecord bijgewerkt via suggestie', `${customer.name}: ${sug.field} → ${nieuw}`);
    }
  } else {
    logActivity(req.user.name, 'gegevens-suggestie genegeerd', `${order.title}: ${sug.field}`);
  }
  list.splice(idx, 1);
  if (list.length) order.dataSuggestions = list; else delete order.dataSuggestions;
  order.updatedAt = now();
  saveSoon();
  res.json(withRelations(order));
});

// Samenvoeg-suggestie negeren (samenvoegen zelf gaat via de bestaande
// POST /api/orders/merge, aangestuurd door de knop op de kaart).
app.post('/api/orders/:id/merge-suggestion', requireRole('admin', 'assistent'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (order.mergeSuggestion) {
    logActivity(req.user.name, 'samenvoeg-suggestie genegeerd', order.title);
    delete order.mergeSuggestion;
    order.updatedAt = now();
    saveSoon();
  }
  res.json(withRelations(order));
});

// ---------- OFFICIËLE WHATSAPP: uitgaand 1-op-1 klantverkeer ----------
// Facturen, offertes, review-verzoeken en bevestigingen naar de KLANT gaan hiermee via
// Meta's officiële platform in plaats van via het wegwerpnummer. Groepsberichten
// (DRS-groep, monteursgroepen) blijven altijd via de bridge — de officiële API kan
// bestaande groepen niet binnenkomen.
//
// STAAT STANDAARD UIT: pas actief als de drie omgevingsvariabelen zijn ingevuld ÉN
// Instellingen → Koppelingen de knop "Officiële WhatsApp voor klantberichten" aan heeft.
// VEILIGHEIDSNET: weigert Meta het bericht (bv. buiten het 24-uursvenster), dan blijft
// het item gewoon in de wachtrij staan en pakt de bridge het op zoals altijd. Er kan
// dus geen bericht verloren gaan door dit aan te zetten.
const CLOUD_UIT_ADRES = () => (process.env.APP_URL || 'https://keyservice-crm.onrender.com').replace(/\/+$/, '');

function cloudSendAan() {
  // De pauzeknop (noodrem) geldt BEWUST alleen voor het wegwerpnummer/de bridge
  // (16 aug, verzoek eigenaar): die knop bestaat voor een blokkade van dat nummer.
  // De officiële Meta-route heeft daar niets mee te maken en loopt gewoon door —
  // anders staan ook facturen en afspraakbevestigingen stil terwijl er niets mis is.
  // VASTE REGEL (27 nov 2026, eigenaar): klanten worden ALLEEN via het officiële Meta-nummer
  // benaderd; het wegwerpnummer leest groepen en stuurt opdrachten door. De officiële route
  // staat daarom aan zodra hij is ingesteld. De schakelaar in Instellingen → Koppelingen is
  // alleen nog een noodknop: uit = er gaat GEEN WhatsApp naar klanten (nooit via de bridge).
  return !!(cloudConfigured() && db().settings.whatsappCloudSend !== false);
}
/** Waarom een klantbericht nu niet via WhatsApp weg kan ('' = het kan). */
function klantWhatsappBlokkade() {
  if (cloudSendAan()) return '';
  if (TEST) return 'Testomgeving: er gaat geen WhatsApp naar buiten.';
  if (!cloudConfigured()) return 'Het officiële WhatsApp-nummer (Meta) is niet ingesteld. Klantberichten gaan nooit via het wegwerpnummer.';
  return 'Het officiële WhatsApp-nummer staat uit (Instellingen → Koppelingen). Klantberichten gaan nooit via het wegwerpnummer.';
}
const CLOUD_MAX_POGINGEN = 3;
const CLOUD_WACHT_MS = [60 * 1000, 5 * 60 * 1000];
/** Een poging via Meta mislukte: later nog eens (zelf, nooit via de bridge) of eerlijk mislukt. */
function cloudPogingMislukt(it, reden) {
  it.cloudPogingen = (it.cloudPogingen || 0) + 1;
  if (it.cloudPogingen >= CLOUD_MAX_POGINGEN) {
    it.status = 'failed';
    it.doneAt = now();
    delete it.nextTryAt;
    it.lastResult = `niet verstuurd via het officiële nummer (${it.cloudPogingen}x geprobeerd): ${reden}`;
    factuurVerzendingMislukt(it, reden);
    return;
  }
  it.nextTryAt = new Date(Date.now() + CLOUD_WACHT_MS[Math.min(it.cloudPogingen - 1, CLOUD_WACHT_MS.length - 1)]).toISOString();
  it.lastResult = `officiële WhatsApp: ${reden} — wordt zo opnieuw geprobeerd (${it.cloudPogingen}/${CLOUD_MAX_POGINGEN})`;
}


// Bestandsnaam van een media-item: oudere items hebben alleen een url (/uploads/<file>).
// Zonder deze terugval sloeg de officiële route factuur-PDF's stil over (audit 12 aug).
function mediaBestand(m) {
  return m.file || m.id || String(m.url || '').split('/').pop() || '';
}

// Sjabloontekst bouwen waarbij de LINK nooit kan sneuvelen: eerst de linkruimte
// reserveren, dan pas de lopende tekst inkorten. (12 aug: een afgekapte link
// stuurde klanten naar 'Niet ingelogd'.)
const sjabloonLinkDeel = (links = []) => (links.length ? ` Bekijk hier: ${links.join(' ')}` : '');
const sjabloonRuimte = (links = []) => Math.max(40, 900 - sjabloonLinkDeel(links).length);
function sjabloonTekstMetLinks(tekst, links = []) {
  return (String(tekst || '').replace(/\s+/g, ' ').trim().slice(0, sjabloonRuimte(links)) + sjabloonLinkDeel(links)).trim();
}
// Alleen JPG en PNG neemt WhatsApp aan als FOTO; al het andere (ook webp/heic) gaat als
// document, anders weigert Meta het en mislukt het hele bericht.
const isWhatsappFoto = (m) => /^image\/(jpeg|png)$/i.test(String((m && m.mime) || ''));
// De complete sjabloontekst van een bericht (buiten het 24-uursvenster): de eigen tekst plus
// een ondertekende link per bijlage. Een bericht met ALLEEN een bijlage krijgt een neutrale
// zin — een sjabloon zonder tekst bestaat niet, en zonder zin snapt de klant de link niet.
// Eén functie voor de drie plekken waar een sjabloon vertrekt, zodat de link nergens ontbreekt.
function sjabloonLinks(it) {
  const media = it.media || [];
  return it.bonLink ? [it.bonLink] : media.slice(0, 3)
    .map((m) => { const b = mediaBestand(m); return b ? `${CLOUD_UIT_ADRES()}/uploads/${b}?sig=${uploadSig(b)}` : ''; })
    .filter(Boolean);
}
function sjabloonInhoud(it) {
  const media = it.media || [];
  const links = sjabloonLinks(it);
  const tekst = String(it.text || '').trim()
    || (media.length ? (media.every(isWhatsappFoto) ? 'Wij sturen u een foto.' : 'Wij sturen u een bestand.') : '');
  // Past de tekst niet in het sjabloon, dan wordt hij ingekort: dat moet op het bericht staan.
  const ruimte = sjabloonRuimte(links);
  if (tekst.replace(/\s+/g, ' ').trim().length > ruimte) it.sjabloonIngekort = ruimte; else delete it.sjabloonIngekort;
  return sjabloonTekstMetLinks(tekst, links);
}
// EEN GETYPT BERICHT BUITEN HET 24-UURSVENSTER (2 dec 2026): heeft de klant de afgelopen 24 uur
// niet geappt, dan gaat het bericht als sjabloon en past er hooguit ~900 tekens in. Dat werd
// stil afgekapt terwijl het CRM de hele tekst als verstuurd liet zien. Nu weigert de
// verstuurroute zo'n bericht met uitleg (de tekst blijft in het typveld staan).
function chatSjabloonTeLang(text, bijlagen, phone) {
  if (!cloudSendAan()) return '';
  const naam = String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht').trim();
  if (!naam || klantSchreefRecent(phone)) return '';
  const plat = String(text || '').replace(/\s+/g, ' ').trim();
  const ruimte = sjabloonRuimte(sjabloonLinks({ media: bijlagenAlsMedia(bijlagen || []) }));
  return plat.length > ruimte
    ? `Deze klant heeft de afgelopen 24 uur niet geappt. WhatsApp staat dan alleen een kort bericht toe: hooguit ${ruimte} tekens (dit zijn er ${plat.length}). Kort het in, verdeel het over twee berichten of stuur het per e-mail. Er is niets verstuurd.`
    : '';
}

// Sjabloon versturen MET reservewiel (12 aug 2026). Fout #132000 betekent: het
// sjabloon verwacht een ander aantal invulvelden dan wij meesturen — in de praktijk:
// er staat geen {{1}} in. Dan sturen we hem nogmaals ZONDER invulling; de klant krijgt
// de vaste sjabloontekst (en kan reageren, waarna het gesprek gewoon open staat).
// Het item vermeldt eerlijk dat de eigen tekst niet meekon en hoe je dat oplost.
async function sjabloonMetReserve(it, tekst) {
  const naam = String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht').trim();
  if (!naam) throw new Error('geen sjabloon ingesteld');
  it.cloudTemplateTried = now();
  try {
    const r = await sendCloudTemplate(it.phone, naam, [tekst], 'nl');
    it.cloudMsgId = r?.messages?.[0]?.id || it.cloudMsgId;
    if (it.cloudMsgId) it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), it.cloudMsgId])];
    it.lastResult = 'verzonden als sjabloon — wacht op bezorgbevestiging' + (it.sjabloonIngekort ? ` · LET OP: de tekst was te lang voor een sjabloon en is ingekort tot ${it.sjabloonIngekort} tekens` : '');
    return true;
  } catch (e) {
    if (e.metaCode !== 132000) throw e;
    const r2 = await sendCloudTemplate(it.phone, naam, [], 'nl');
    it.cloudMsgId = r2?.messages?.[0]?.id || it.cloudMsgId;
    if (it.cloudMsgId) it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), it.cloudMsgId])];
    it.lastResult = `verzonden met de VASTE sjabloontekst — je eigen tekst kon niet mee omdat het sjabloon "${naam}" geen invulveld {{1}} heeft. Zet {{1}} in het sjabloon bij Meta om je eigen tekst mee te sturen.`;
    return true;
  }
}

// Heeft deze klant in de afgelopen 24 uur naar ons geschreven? Zo ja, dan mag een vrij
// bericht (gratis). Zo nee, dan eist Meta een sjabloon. We kijken naar onze eigen
// binnengekomen berichten — betrouwbaarder dan wachten tot Meta een bericht weigert.
function klantSchreefRecent(phone, urenTerug = 24) {
  const p = matchPhone(phone || '');
  if (p.length < 6) return false;
  const grens = Date.now() - urenTerug * 3600000;
  // Achterstevoren (nieuwste eerst) met vroege stop: de lijst is chronologisch, dus
  // zodra we vóór de grens zitten kan er niets recents meer komen.
  const msgs = db().messages || [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    if (new Date(m.receivedAt || 0).getTime() < grens) break;
    if (m.channel !== 'whatsapp' || m.group) continue;
    if (matchPhone(m.fromPhone || senderPhoneFromText(m.body)) === p) return true;
  }
  return false;
}

async function runCloudOutbox() {
  if (!cloudSendAan()) return;
  // LET OP: 'let', niet 'const' — de vangrails hieronder wijzen de lijst opnieuw toe.
  // (12 aug: een const hier crashte de hele lus stilletjes; alles bleef op "wachtrij".)
  let items = (db().outbox || []).filter((o) => o.status === 'queued'
    && (!o.group || o.group === '__klant_dm__')     // alleen klant-DM, nooit een groep
    && o.phone
    && (!o.nextTryAt || o.nextTryAt <= now()));     // eigen herkansing (max 3); NOOIT via de bridge
  // Zelfde vangrails als de bridge-wachtrij (audit 12 aug): verlopen klant-DM's
  // vervallen, dubbelen gaan er niet twee keer uit, en hooguit 2 per ronde.
  items = vervalOudeKlantItems(items);
  items = filterDubbeleItems(items);
  for (const it of items.slice(0, 2)) {
    it.cloudTried = now();
    // CLAIM (audit 12 aug, kritiek): zolang wij met dit item bezig zijn mag de
    // bridge het NIET ook oppakken — anders krijgt de klant hetzelfde bericht twee
    // keer (bridge + officieel). /api/outbox respecteert nextTryAt al; lukt onze
    // poging niet, dan halen we de claim er in het catch-pad direct weer af.
    it.nextTryAt = new Date(Date.now() + 90 * 1000).toISOString();
    // Wat al bij Meta is afgeleverd gaat bij een herkansing niet nogmaals mee.
    let mediaNr = 0;
    try {
      // NIET GOKKEN OF HET VENSTER OPEN STAAT (10 aug 2026). Meta laat een vrij bericht
      // alleen toe binnen 24 uur na het LAATSTE bericht van die klant. Stuurden we het
      // toch als vrij bericht, dan nam Meta het soms wél aan maar bezorgde het niet —
      // en het CRM zei "verstuurd" terwijl de klant niets kreeg. We weten zelf prima
      // wanneer die klant voor het laatst appte, dus: geen inkomend bericht binnen 24
      // uur -> METEEN als sjabloon versturen. Dat is de enige manier die aankomt.
      const sjabloonNaam = String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht').trim();
      const venterOpen = klantSchreefRecent(it.phone);
      // Ook een bericht met ALLEEN een foto of PDF (2 dec 2026): dat ging eerst als vrij bericht
      // de deur uit en kwam buiten het venster dus nooit aan.
      if (!venterOpen && sjabloonNaam && (it.text || (it.media || []).length)) {
        await sjabloonMetReserve(it, sjabloonInhoud(it));
        it.status = 'sent';
        it.doneAt = now();
        delete it.nextTryAt;
        continue;
      }
      // ALLE bericht-id's bewaren (15 aug): tekst én elke bijlage krijgen bij Meta een
      // eigen wamid. De statuswebhook matcht op al die id's — anders zag je "afgeleverd
      // ✓" op de tekst terwijl de factuur-PDF stilletjes faalde, en kreeg een item
      // zonder tekst (alleen media) nooit ook maar één status.
      const ids = [];
      if (it.text && !it.cloudTekstKlaar) {
        const antwoordMeta = await sendCloudText(it.phone, it.text);
        const mid = antwoordMeta?.messages?.[0]?.id;
        if (mid) { ids.push(mid); it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), mid])]; }
        it.cloudTekstKlaar = true;
      }
      for (const m of (it.media || []).slice(0, 6)) {
        mediaNr++;
        if (mediaNr <= (it.cloudMediaKlaar || 0)) continue;
        const bestand = mediaBestand(m);
        if (!bestand) { it.cloudMediaKlaar = mediaNr; continue; }
        // Ondertekende link (geen ingest-token in de URL): geldig voor precies dit bestand.
        const url = `${CLOUD_UIT_ADRES()}/uploads/${bestand}?sig=${uploadSig(bestand)}`;
        const mediaMeta = await sendCloudMedia(it.phone, {
          url, filename: m.filename || m.name || 'bestand.pdf', soort: isWhatsappFoto(m) ? 'image' : 'document',
        });
        const mid = mediaMeta?.messages?.[0]?.id;
        if (mid) { ids.push(mid); it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), mid])]; }
        it.cloudMediaKlaar = mediaNr;
      }
      it.status = 'sent';
      it.doneAt = now();
      delete it.nextTryAt;
      it.cloudMsgId = ids[0] || it.cloudMsgId;
      it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), ...ids])];
      it.lastResult = 'aangenomen door Meta — wacht op bezorgbevestiging';
    } catch (e) {
      // BUITEN HET 24-UURSVENSTER (Meta-code 131047): een vrij bericht mag dan niet,
      // maar een vooraf goedgekeurd SJABLOON wél. We sturen dezelfde tekst nogmaals,
      // verpakt in het sjabloon (Instellingen → Koppelingen; standaard
      // "keyservice_bericht" met één invulveld). Zo kun je élke klant appen — ook wie
      // nooit eerder naar dit nummer stuurde. Meta staat geen regeleindes toe in een
      // sjabloon-invulveld, dus de tekst wordt daarvoor platgeslagen tot één regel.
      const buitenVenster = e.metaCode === 131047 || /131047|24 hours/i.test(String(e.message || ''));
      const sjabloon = String(db().settings.whatsappCloudTemplate ?? 'keyservice_bericht').trim();
      if (buitenVenster && sjabloon && (it.text || (it.media || []).length)) {
        try {
          // Bijlages (bv. de factuur-PDF) kunnen niet ÍN een sjabloon mee, maar als
          // ondertekende LINK wél: de klant tikt en opent het bestand direct.
          const platteTekst = sjabloonInhoud(it);
          it.cloudTemplateTried = now();
          const sjabloonAntwoord = await sendCloudTemplate(it.phone, sjabloon, [platteTekst], 'nl');
          it.status = 'sent';
          it.doneAt = now();
          delete it.nextTryAt;
          it.cloudMsgId = sjabloonAntwoord?.messages?.[0]?.id || it.cloudMsgId;
          if (it.cloudMsgId) it.cloudMsgIds = [...new Set([...(it.cloudMsgIds || []), it.cloudMsgId])];
          it.lastResult = 'verzonden als sjabloon (klant zat buiten het 24-uursvenster) — wacht op bezorgbevestiging';
          continue;
        } catch (e2) {
          cloudPogingMislukt(it, `buiten het 24-uursvenster én het sjabloon mislukte: ${String(e2.message || '').slice(0, 120)}`);
          console.error('[wa-cloud] sjabloon-terugval mislukt:', e2.message);
          continue;
        }
      }
      // GEEN terugval op de bridge (27 nov 2026): zelf opnieuw proberen, daarna eerlijk mislukt.
      cloudPogingMislukt(it, String(e.message || 'onbekende fout').slice(0, 140));
      console.error('[wa-cloud] versturen mislukt:', e.message);
    }
  }
  if (items.length) { void db().outbox; saveSoon(); } // lijst aanraken: awaits kunnen de dirty-markering hebben gewist
}

// ONDERHOUDSRONDE op de wachtrij (15 aug 2026, audit). Drie gaten gedicht:
// 1. De 24-uursvervaltermijn voor klant-DM's leefde alleen ín GET /api/outbox en in
//    runCloudOutbox. Bridge offline + officiële route uit (of item al cloudTried) =
//    niemand raakt het item aan → het hing eeuwig op "wachtrij". Nu vervalt het ook
//    dan gewoon na 24 uur.
// 2. Een klant-DM ZONDER geldig nummer (klantrecord zonder 06) kon nooit verstuurd
//    worden maar bleef wel eeuwig staan — en het dubbelfilter zag hem niet.
// 3. Items die "wachten op bezorgbevestiging" terwijl de webhook die bevestiging
//    nooit heeft gestuurd (alles van vóór het abonnement-herstel) bleven eeuwig
//    "onderweg…" in het scherm. Na 6 uur wordt dat een eerlijk "geen bevestiging".
// FACTUUR/OFFERTE VIA WHATSAPP MISLUKT (audit 18 aug): de factuur stond al op
// "verzonden" (met lopende betaaltermijn en automatische herinneringen) terwijl het
// appje nooit aankwam. Gaat het wachtrij-item definitief mis, dan gaat de factuur
// terug naar concept — tenzij hij óók per e-mail is verstuurd — met een melding.
function factuurVerzendingMislukt(item, reden) {
  try {
    if (!item.invoiceId) return;
    const inv = (db().invoices || []).find((i) => i.id === item.invoiceId);
    if (!inv || !['verzonden', 'betaald'].includes(inv.status) || inv.sentTo || !inv.sentToPhone) return; // per mail óók verstuurd: laten staan
    // HERVERZENDING van een factuur die al eerder WEL aankwam (audit 3 okt 2026): dan
    // niets terugdraaien — de klant heeft hem al. Alleen melden; sentAt en status blijven,
    // het nummer gaat terug naar dat van de eerdere (gelukte) verzending.
    const eerder = item.vorigVerstuurd;
    if (eerder && eerder.sentAt) {
      if (eerder.sentToPhone) inv.sentToPhone = eerder.sentToPhone;
      inv.lastSentAt = eerder.lastSentAt || eerder.sentAt;
      const order0 = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
      if (order0) { order0.thread = order0.thread || []; order0.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem', body: `Nieuwe versie van ${inv.type === 'offerte' ? 'offerte' : 'factuur'} ${inv.number} is NIET bezorgd via WhatsApp (${reden}). De eerdere versie van ${new Date(eerder.sentAt).toLocaleDateString('nl-NL')} heeft de klant wel. Verstuur opnieuw of kies e-mail.`, at: now() }); }
      logActivity('systeem', 'herverzending factuur mislukt', `${inv.number}: ${reden}`);
      sendPush({ title: `${inv.type === 'offerte' ? 'Offerte' : 'Factuur'} ${inv.number}: herverzending niet bezorgd`, body: `WhatsApp-verzending mislukt (${reden}). De klant heeft de eerdere versie wel; verstuur opnieuw of per e-mail.`, url: '/' }).catch(() => {});
      return;
    }
    // Betaald blijft betaald (standaard betaald sinds 20 sep); alleen de verzend-
    // markering gaat eraf, zodat hij weer bewerkbaar/opnieuw te versturen is.
    if (inv.status === 'verzonden') inv.status = 'concept';
    delete inv.sentAt; delete inv.lastSentAt; delete inv.sentToPhone; delete inv.betaalStart;
    const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
    if (order) { order.thread = order.thread || []; order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem', body: `${inv.type === 'offerte' ? 'Offerte' : 'Factuur'} ${inv.number} is NIET bezorgd via WhatsApp (${reden})${inv.status === 'betaald' ? '' : ' — status teruggezet naar concept'}. Verstuur opnieuw of kies e-mail.`, at: now() }); }
    logActivity('systeem', 'factuur-verzending mislukt', `${inv.number}: ${reden}`);
    sendPush({ title: `${inv.type === 'offerte' ? 'Offerte' : 'Factuur'} ${inv.number} niet bezorgd`, body: `WhatsApp-verzending mislukt (${reden}). ${inv.status === 'betaald' ? 'Verstuur' : 'Teruggezet naar concept — verstuur'} opnieuw of per e-mail.`, url: '/' }).catch(() => {});
  } catch (e) { console.error('[factuur-terugzet]', e.message); }
}

function outboxOnderhoud() {
  try {
    let statusGewijzigd = 0; let verouderd = 0;
    for (const it of db().outbox || []) {
      if (it.status === 'queued' && (!it.group || it.group === '__klant_dm__')) {
        const ouderdom = Date.now() - new Date(it.createdAt || 0).getTime();
        if (ouderdom > 24 * 3600000) {
          it.status = 'failed';
          it.doneAt = now();
          it.lastResult = 'verlopen — stond langer dan 24 uur in de wachtrij, niet alsnog verstuurd';
          factuurVerzendingMislukt(it, 'verlopen in de wachtrij');
          statusGewijzigd++;
        } else if (String(it.phone || '').replace(/\D/g, '').length < 6) {
          it.status = 'failed';
          it.doneAt = now();
          it.lastResult = 'geen geldig telefoonnummer bij dit bericht — vul een 06-nummer in bij de klant en verstuur opnieuw';
          factuurVerzendingMislukt(it, 'geen geldig telefoonnummer');
          statusGewijzigd++;
        } else if (ouderdom > 10 * 60000 && klantWhatsappBlokkade()) {
          // Het officiële nummer is de ENIGE weg naar een klant. Kan dat nu niet, dan blijft
          // het bericht niet een etmaal op "wachtrij" hangen maar staat er meteen waarom.
          it.status = 'failed';
          it.doneAt = now();
          it.lastResult = `niet verstuurd — ${klantWhatsappBlokkade()}`;
          factuurVerzendingMislukt(it, 'het officiële WhatsApp-nummer is niet beschikbaar');
          statusGewijzigd++;
        }
      } else if (it.status === 'queued' && it.group && it.group !== '__klant_dm__') {
        // GROEPS-items verouderen óók (16 aug): de 36-uurs herkansing stond alleen in
        // het bridge-terugmeldpad, dat bij een stilliggende bridge nooit draait. Toen
        // de bridge na 9 dagen terugkwam, stond er dus een stuwmeer aan oeroude
        // CRM-meldingen en dispatch-herkansingen klaar om de groepen in te stromen —
        // precies het stortvloed-patroon van 2 aug. Ouder dan 36 uur = niet meer
        // relevant en vervalt eerlijk (zelfde grens als de bestaande herkansing).
        const ouderdom = Date.now() - new Date(it.createdAt || 0).getTime();
        if (ouderdom > 36 * 3600000) {
          it.status = 'failed';
          it.doneAt = now();
          it.lastResult = 'verlopen — stond langer dan 36 uur in de wachtrij (bridge lag stil), niet alsnog verstuurd';
          statusGewijzigd++;
        }
      } else if (it.status === 'sent' && /wacht op bezorgbevestiging/.test(it.lastResult || '')) {
        const sinds = Date.now() - new Date(it.doneAt || it.createdAt || 0).getTime();
        if (sinds > 6 * 3600000) {
          it.lastResult = 'verstuurd — geen bezorgbevestiging ontvangen';
          verouderd++;
        }
      }
    }
    if (statusGewijzigd) { void db().outbox; saveSoon(); }
    else if (verouderd) { void db().outbox; saveSoonQuiet(); } // alleen tekst: stil bewaren
  } catch (e) { console.error('[outbox-onderhoud]', e.message); }
}

// SCHIJFRUIMTE-BEWAKING (18 aug, verzoek eigenaar: "niet dat de opslag vol zit en ik
// niks doorheb"). Elke 6 uur een meting; zakt de vrije ruimte onder de 500 MB, dan
// gaat er max 1x per dag een push + team-melding uit met het klikpad om op te ruimen.
// De mailbox heeft al z'n eigen bewaking (rood lampje in de zijbalk vanaf 90% vol).
function schijfBewaking() {
  try {
    const DATA = process.env.DATA_DIR || path.join(process.cwd(), 'data');
    let freeMb = null;
    try { const st = fs.statfsSync(DATA); freeMb = Math.round((st.bavail * st.bsize) / 1048576); } catch { return; }
    if (freeMb === null || freeMb >= 500) return;
    const vandaag = new Date().toISOString().slice(0, 10);
    if (db()._laatsteSchijfAlarmDag === vandaag) return;
    db()._laatsteSchijfAlarmDag = vandaag;
    sendPush({ title: '⚠ Schijfruimte bijna vol', body: `Nog maar ${freeMb} MB vrij op de server. Ruim op via Instellingen → Systeem (Foto's & video's beheren, back-ups opruimen).`, url: '/', aan: 'admin' }).catch(() => {});
    queueCrmWhatsappAlert(`⚠ CRM: schijfruimte bijna vol — nog ${freeMb} MB vrij. Ruim op via Instellingen → Systeem (Foto's & video's beheren).`);
    logActivity('systeem', 'schijfruimte-alarm', `${freeMb} MB vrij`);
    saveSoonQuiet();
  } catch { /* bewaking mag nooit iets anders breken */ }
}

// Eenmalig bij het opstarten: recente MISLUKTE groeps-berichten (monteur-dispatch,
// terugkoppeling, CRM-meldingen) terug in de wachtrij zetten. Tijdens de WhatsApp-
// storing zijn die ten onrechte als definitief mislukt gemarkeerd; zodra de bridge
// weer kan versturen gaan ze nu alsnog vanzelf de deur uit.
function requeueRecentFailedGroupItems() {
  try {
    const cutoff = Date.now() - 36 * 3600000;
    let n = 0;
    for (const it of db().outbox || []) {
      if (it.status !== 'failed') continue;
      if (!it.group || it.group === '__klant_dm__') continue;
      if (!it.createdAt || new Date(it.createdAt).getTime() < cutoff) continue;
      // DUBBEL-BLOKKADE (15 sep 2026, casus Leenhuis/Den Haag): een tweede exemplaar
      // van dezelfde opdracht wordt door filterDubbeleItems op 'failed' gezet met
      // "dubbel — …". Deze herstelronde zette dat exemplaar bij ELKE herstart van het
      // CRM (elke deploy!) weer op queued → de monteur kreeg de opdracht een dag later
      // nogmaals in zijn groep. Een dubbel blijft dubbel. Ook een item dat de bridge
      // al écht heeft geprobeerd (attempts > 0) gaat niet nogmaals: whatsapp-web.js kan
      // een fout gooien NA het bezorgen — beter één mislukking zichtbaar in het CRM
      // dan een tweede bericht in de groep.
      if (it.dubbel || /^dubbel\b/i.test(String(it.lastResult || ''))) continue;
      if ((it.attempts || 0) > 0) continue;
      it.status = 'queued';
      delete it.doneAt;
      it.attempts = it.attempts || 0;
      n++;
    }
    if (n) {
      console.log(`[outbox] ${n} mislukte groeps-bericht(en) terug in de wachtrij (worden opnieuw geprobeerd)`);
      saveSoon();
    }
  } catch (e) { console.error('[outbox-herstel]', e.message); }
}

// Inhaalslag bij het opstarten: kaarten die tijdens de WhatsApp-storing uit een
// opdracht-groep binnenkwamen maar NIET automatisch naar de monteur zijn gegaan
// (de groep werd toen niet herkend), alsnog automatisch versturen. Streng begrensd:
// alleen als de automatische dispatch aanstaat (trigger goedgekeurd/volautomatisch),
// vandaag is toegestaan, en alleen niet-afgeronde kaarten van de afgelopen 48 uur
// zonder eerdere verzending. Zo raakt een opdracht nooit stil kwijt door een storing.
function maybeCatchUpDispatch() {
  try {
    const cfg = db().settings.monteurDispatch || {};
    if (!cfg.autoEnabled) return;
    if (!['approved', 'intake'].includes(cfg.trigger)) return;
    if (!autoSendAllowedToday()) { console.log('[inhaalslag] vandaag niet ingeschakeld (dag staat uit)'); return; }
    const cutoff = Date.now() - 48 * 3600000;
    let n = 0;
    for (const o of db().orders || []) {
      if (o.sentToMonteur || o.archivedWeek) continue;
      if (['afgerond', 'geannuleerd'].includes(o.status)) continue;
      if (!o.createdAt || new Date(o.createdAt).getTime() < cutoff) continue;
      if (!o.originGroup || !isWhatsappOrderGroup(o.originGroup)) continue;
      const routed = routeMonteurForOrder(o);
      const monteur = routed || db().monteurs.find((m) => m.id === (cfg.autoMonteurId || o.monteurId));
      if (!monteur || !monteur.waGroup) continue;
      if (!o.monteurId) o.monteurId = monteur.id;
      const r = queueToMonteur(o, monteur, 'inhaalslag na storing');
      if (!r.error) {
        n++;
        logActivity('systeem', 'inhaalslag: alsnog naar monteur', `${o.title} -> ${monteur.name}`);
      }
    }
    if (n) { console.log(`[inhaalslag] ${n} gemiste opdracht(en) alsnog naar de monteur in de wachtrij`); saveSoon(); }
  } catch (e) { console.error('[inhaalslag]', e.message); }
}

// Handmatig: stuur een opdracht naar (de groep van) een monteur.
app.post('/api/orders/:id/send-monteur', requireRole('admin', 'assistent'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  const monteurId = req.body?.monteurId || order.monteurId;
  const monteur = db().monteurs.find((m) => m.id === monteurId);
  if (!monteur) return res.status(400).json({ error: 'Kies een monteur' });
  // HANDMATIG gekozen monteur = de nieuwe eigenaar van de kaart (audit 18 aug): bij een
  // herdispatch (Youssef ziek → Abdel) bleef monteurId anders op de oude staan, zodat
  // Abdel het appje kreeg maar de kaart niet in zíjn CRM zag (geen werkbon/factuur).
  order.monteurId = monteur.id;
  const r = queueToMonteur(order, monteur, req.user.name);
  if (r.error) return res.status(400).json({ error: r.error });
  // Aangevinkte foto's meesturen: de bridge stuurt ze ná de opdrachttekst naar
  // dezelfde groep (max 6, alleen afbeeldingen van deze kaart).
  const attIds = Array.isArray(req.body?.attachmentIds) ? req.body.attachmentIds : [];
  if (attIds.length && r.item) {
    const sel = (order.attachments || []).filter((a) => attIds.includes(a.id) && /^image\//.test(a.mime || ''));
    if (sel.length) r.item.media = sel.slice(0, 6).map((a) => ({ url: a.url, name: a.filename || 'foto.jpg', mime: a.mime || 'image/jpeg' }));
  }
  logActivity(req.user.name, 'naar monteur gestuurd', `${order.title} -> ${monteur.name}${r.item?.media?.length ? ` (+${r.item.media.length} foto's)` : ''}`);
  saveSoon();
  res.json(withRelations(order));
});

// De WhatsApp-bridge haalt hier de wachtrij op (queued items).
// Gedeelde vangrails voor BEIDE verzendroutes (bridge én officieel) — audit 12 aug:
// eerder zaten deze alleen in /api/outbox, waardoor de officiële route een dagenlang
// opgelopen wachtrij alsnog in één keer kon legen (het 2-aug-scenario).
function vervalOudeKlantItems(items) {
  const KLANT_VERVALT_NA_UUR = 24;
  for (const it of items) {
    if (it.group && it.group !== '__klant_dm__') continue;
    const ouderdom = Date.now() - new Date(it.createdAt || 0).getTime();
    if (ouderdom > KLANT_VERVALT_NA_UUR * 3600000) {
      it.status = 'failed';
      it.doneAt = now();
      it.lastResult = `verlopen — stond langer dan ${KLANT_VERVALT_NA_UUR} uur in de wachtrij, niet alsnog verstuurd`;
    }
  }
  return items.filter((o) => o.status === 'queued');
}
function filterDubbeleItems(items) {
  const gezien = new Set();
  for (const it of items) {
    // Bij een klantbericht tellen de BIJLAGEN mee (2 dec 2026): twee verschillende foto's
    // (zelfde of geen tekst) zijn twee berichten. Zelfde tekst met dezelfde bijlagen blijft
    // dubbel. Groepsberichten houden de oude sleutel (zelfde opdracht = dubbel, wat er ook bij zit).
    const klantDm = !it.group || it.group === '__klant_dm__';
    const bestanden = klantDm ? (it.media || []).map((m) => mediaBestand(m || {})).filter(Boolean).join(',') : '';
    const sleutel = `${it.phone || it.groupId || it.group || ''}|${String(it.text || '').trim()}${bestanden ? `|${bestanden}` : ''}`;
    if (!sleutel.startsWith('|') && gezien.has(sleutel)) {
      it.status = 'failed';
      it.doneAt = now();
      it.dubbel = true; // harde vlag: nooit meer herkansen, ook niet bij een herstart
      it.lastResult = 'dubbel — identiek bericht stond al klaar voor dezelfde ontvanger';
      continue;
    }
    gezien.add(sleutel);
  }
  return items.filter((o) => o.status === 'queued');
}

app.get('/api/outbox', checkIngestToken, (req, res) => {
  // PAUZEKNOP (2 aug 2026): toen het nummer tijdelijk door WhatsApp was geblokkeerd
  // wegens "geautomatiseerde berichten", moest de verzending METEEN stil kunnen — zonder
  // op de VPS in te loggen. Staat de pauze aan, dan krijgt de bridge een lege wachtrij;
  // de items blijven gewoon staan en gaan alsnog uit zodra de pauze eraf is. Ontvangen
  // blijft gewoon werken.
  if (db().settings.whatsappPaused) return res.json([]);
  // Herkansings-rem: een eerder mislukt item mag pas na z'n wachttijd (nextTryAt)
  // opnieuw worden aangeboden. Anders hamert de bridge elke 8s op hetzelfde kapotte
  // bericht en loopt de log vol. Nieuwe items gaan wel meteen mee.
  const nu = now();
  let items = db().outbox.filter((o) => o.status === 'queued' && (!o.nextTryAt || o.nextTryAt <= nu));

  // GESCHEIDEN ROUTES (9 aug 2026): staat "bridge alleen voor groepen" aan, dan krijgt
  // de bridge GEEN klant-DM's meer — die gaan uitsluitend via de officiële route. Zo
  // gedraagt het wegwerpnummer zich als stille groepslezer (minimaal verzendgedrag =
  // minimale kans op blokkade) en loopt al het klantverkeer netjes officieel.
  // VASTE REGEL sinds 27 nov 2026 (eigenaar): dit was een schakelaar, nu geldt het altijd.
  // Een klant krijgt nooit meer een appje vanaf het wegwerpnummer, wat er ook is ingesteld.
  items = items.filter((o) => o.group && o.group !== '__klant_dm__');

  // ---- VERLOPEN BERICHTEN NIET ALSNOG VERSTUREN (6 aug 2026) ----
  // Na de storing stond de wachtrij dagen vol. Zodra de bridge terugkwam ging ALLES in
  // één klap de deur uit: tientallen berichten in enkele seconden, naar klanten die
  // inmiddels allang gebeld waren. Dat is precies het patroon waar WhatsApp een nummer
  // voor blokkeert. Een klantbericht dat een etmaal oud is, is bovendien niet meer
  // relevant — dat hoort te vervallen, niet alsnog aan te komen.
  // Groepsberichten (monteur-dispatch, terugkoppeling) houden hun eigen, ruimere
  // herkansing van 36 uur: daar mag een opdracht nooit stil verloren gaan.
  items = vervalOudeKlantItems(items);

  // ---- DUBBELE BERICHTEN ----
  // In de log van 6 aug stonden meerdere nummers twee keer achter elkaar met exact
  // hetzelfde bericht. Een klant twee keer hetzelfde sturen is niet alleen slordig, het
  // telt bij WhatsApp mee als spam-signaal. Staan er twee wachtende items met dezelfde
  // ontvanger én dezelfde tekst, dan gaat alleen de eerste eruit.
  items = filterDubbeleItems(items);

  // ---- SNELHEIDSREM ----
  // De bridge vraagt elke 8 seconden de wachtrij op en verstuurt ALLES wat hij krijgt.
  // Daarom knijpen we hier af, aan de bron: hooguit een paar berichten per minuut, in
  // menselijk tempo. Bij normaal gebruik merk je hier niets van (er staat zelden meer
  // dan één bericht klaar); alleen een opgelopen wachtrij wordt nu rustig afgewikkeld
  // in plaats van in één stortvloed.
  const PER_RONDE = 2;              // hooguit 2 berichten per keer ophalen
  const MIN_SECONDEN_TUSSEN = 20;   // en niet vaker dan om de 20 seconden
  const laatst = db()._outboxLaatsteRonde ? new Date(db()._outboxLaatsteRonde).getTime() : 0;
  if (items.length && Date.now() - laatst < MIN_SECONDEN_TUSSEN * 1000) return res.json([]);
  const teveel = items.length > PER_RONDE;
  items = items.slice(0, PER_RONDE);
  if (items.length) {
    db()._outboxLaatsteRonde = now();
    // CLAIM (audit 18 aug, kritiek): een uitgegeven item blijft 'queued' tot de bridge
    // /done meldt. Duurt het versturen (6 foto's) langer dan de 20-secondenrem, of
    // haalt de /done-melding de server niet, dan kreeg de bridge hetzelfde item
    // NOGMAALS — de klant/groep twee keer hetzelfde bericht: exact het spam-patroon
    // van 2 aug. Nu: 2 minuten geclaimd; meldt de bridge niets, dan pas opnieuw.
    for (const it of items) it.nextTryAt = new Date(Date.now() + 120 * 1000).toISOString();
    saveSoonQuiet();
    if (teveel) console.log(`[outbox] wachtrij afgeknepen: ${PER_RONDE} verstuurd, rest volgt over ${MIN_SECONDEN_TUSSEN}s`);
  }
  // Groeps-id er bij het ophalen live bij zoeken: een koppeling kan ná het aanmaken
  // van het item zijn gezet/geleerd. Zo kan de bridge altijd rechtstreeks op id
  // versturen, ook voor oudere items in de wachtrij.
  for (const it of items) {
    if (it.groupId || !it.group || it.group === '__klant_dm__') continue;
    const viaAlias = groupIdForName(it.group);
    const rawDigits = String(it.group).replace(/\D/g, '');
    const gid = viaAlias || (rawDigits.length >= 15 ? rawDigits : '');
    if (gid) it.groupId = gid;
  }
  res.json(items);
});

// WhatsApp-verbinding testen vanuit Instellingen: zet een testbericht in de
// wachtrij naar een opgegeven nummer. Zo zie je binnen ~10 sec of de bridge
// op de VPS klant-DM's echt verstuurt (status wordt sent/failed).
app.post('/api/whatsapp/test', requirePerm('settings'), (req, res) => {
  const phone = String(req.body?.phone || '').replace(/[^\d+]/g, '');
  if (phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Vul een geldig telefoonnummer in (bv. 0612345678)' });
  const text = String(req.body?.text || '').trim() || `Testbericht van het Keyservice CRM — de WhatsApp-koppeling werkt! (${new Date().toLocaleTimeString('nl-NL')})`;
  db().outbox = db().outbox || [];
  const item = { id: id('out'), kind: 'whatsapp_customer', phone, group: '__klant_dm__', text, status: 'queued', createdAt: now(), by: `testbericht (${req.user.name})` };
  db().outbox.unshift(item);
  logActivity(req.user.name, 'WhatsApp-testbericht in wachtrij', phone);
  saveSoon();
  res.json({ ok: true, id: item.id });
});

// ---------- KOPPELCODE IN HET CRM (6 aug 2026) ----------
// Opnieuw koppelen kon alleen via de Hetzner-webconsole. Daar valt niets uit te
// kopiëren, verloopt de code terwijl je je telefoon zoekt, en rolt er soms een QR-blok
// overheen. Dat kostte een halve nacht. De bridge stuurt de code nu hierheen, zodat hij
// gewoon in Instellingen → Koppelingen staat — met de QR als scanbare afbeelding.
app.post('/api/whatsapp/pairing', checkIngestToken, (req, res) => {
  const b = req.body || {};
  // Lege melding = koppeling gelukt, kaartje weer weghalen.
  if (!b.code && !b.qr && !b.fout) { delete db()._waPairing; saveSoonQuiet(); return res.json({ ok: true }); }
  db()._waPairing = {
    code: String(b.code || '').slice(0, 20),
    qr: String(b.qr || '').slice(0, 1000),
    fout: String(b.fout || '').slice(0, 300),
    at: b.at || now(),
  };
  saveSoonQuiet();
  res.json({ ok: true });
});

// Het scherm haalt de code hier op. Een koppelcode is een paar minuten geldig; daarna
// tonen we hem niet meer, anders tik je een dode code in en denk je dat het aan jou ligt.
app.get('/api/whatsapp/pairing', requirePerm('settings'), (req, res) => {
  const p = db()._waPairing;
  if (!p) return res.json({ actief: false });
  const seconden = Math.round((Date.now() - new Date(p.at).getTime()) / 1000);
  res.json({ actief: true, ...p, seconden, verlopen: seconden > 240 });
});

// Zelftest van de officiële WhatsApp-koppeling: vraagt bij Meta het nummer op, zodat
// je in één klik weet of token, phone-id en rechten kloppen — met een leesbare uitleg
// per foutsoort in plaats van een technische code.
app.post('/api/whatsapp/cloud-test', requirePerm('settings'), async (req, res) => {
  try { res.json(await cloudSelftest()); }
  catch (e) { res.status(500).json({ ok: false, uitleg: String(e.message || 'onbekende fout') }); }
});

// Wachtrij-status voor het test-/diagnosekaartje: de laatste items met status.
app.get('/api/whatsapp/outbox-status', requirePerm('settings'), (req, res) => {
  // ?full=1 geeft de HELE wachtrij ongefilterd terug (alleen voor beheerders). Nodig
  // sinds de snelheidsrem: /api/outbox laat de bridge bewust maar een paar berichten
  // per keer zien, dus dat is geen eerlijk beeld meer van wat er klaarstaat — niet voor
  // een diagnose, en niet voor de regressietests.
  if (req.query.full) return res.json((db().outbox || []).filter((o) => o.status === 'queued'));
  const items = (db().outbox || []).slice(0, 12).map((o) => ({
    id: o.id, status: o.status, by: o.by || '', createdAt: o.createdAt, doneAt: o.doneAt || null,
    // Groeps-items tonen de groep (ook als er een nood-telefoonnummer op zit).
    to: (o.group && o.group !== '__klant_dm__') ? o.group : (o.phone || 'klant-DM'),
    attempts: o.attempts || 0,
    lastResult: o.lastResult || '',
    text: String(o.text || '').slice(0, 80),
  }));
  res.json(items);
});

// De bridge meldt hier terug dat een item verzonden is (of mislukt).
app.post('/api/outbox/:id/done', checkIngestToken, (req, res) => {
  const item = db().outbox.find((o) => o.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Niet gevonden' });
  const ok = req.body?.ok !== false;
  if (req.body?.detail) item.lastResult = String(req.body.detail).slice(0, 160);
  if (ok) {
    item.status = 'sent';
    item.doneAt = now();
  } else {
    // NIET meteen definitief opgeven: een groeps-bericht kan tijdelijk niet verstuurd
    // worden (WhatsApp-storing, bridge-herstart). Dan blijft het in de wachtrij en
    // wordt het vanzelf alsnog bezorgd zodra de bridge weer kan versturen. Pas na
    // 36 uur geven we echt op. Klant-DM's falen wél direct (verkeerd nummer blijft
    // verkeerd — eindeloos herproberen zou de klant nooit bereiken).
    item.attempts = (item.attempts || 0) + 1;
    const isGroupItem = item.group && item.group !== '__klant_dm__';
    const tooOld = !item.createdAt || (Date.now() - new Date(item.createdAt).getTime()) > 36 * 3600000;
    if (isGroupItem && !tooOld) {
      item.status = 'queued';
      // Rem: volgende poging pas over 60s (i.p.v. elke bridge-ronde van 8s).
      item.nextTryAt = new Date(Date.now() + 60 * 1000).toISOString();
    } else {
      item.status = 'failed';
      item.doneAt = now();
      // Factuur/offerte via WhatsApp die de bridge NIET kon bezorgen (audit 3 okt): zelfde
      // gevolg als vervallen in de wachtrij — anders bleef hij op "verzonden" staan.
      if (!isGroupItem) factuurVerzendingMislukt(item, item.lastResult || 'de bridge kon het bericht niet versturen');
    }
  }
  // Bridge v10 meldt hoeveel bijlagen (foto's, factuur-PDF) er écht aankwamen. Sinds de
  // WhatsApp-Web-versies van 17 sep 2026 ging dat stil mis: de tekst kwam aan, het item
  // stond op "verstuurd", maar de foto's ontbraken — en niemand zag het.
  const m = req.body?.media;
  if (m && typeof m === 'object') {
    const gevraagd = Math.max(0, Math.min(20, Math.round(Number(m.gevraagd) || 0)));
    const verstuurd = Math.max(0, Math.min(gevraagd, Math.round(Number(m.verstuurd) || 0)));
    item.mediaResultaat = { gevraagd, verstuurd, fout: String(m.fout || '').slice(0, 160), terugval: !!m.terugval, at: now() };
  }
  const order = db().orders.find((o) => o.id === item.orderId);
  // Alleen het wachtrij-item van de opdracht-verzending zelf zet de status op de kaart
  // (oudere kaarten zonder outboxId: zoals voorheen).
  const isDispatchItem = !!(order && order.sentToMonteur && (!order.sentToMonteur.outboxId || order.sentToMonteur.outboxId === item.id));
  if (isDispatchItem) {
    order.sentToMonteur.status = item.status;
    if (item.mediaResultaat) order.sentToMonteur.fotos = { gevraagd: item.mediaResultaat.gevraagd, verstuurd: item.mediaResultaat.verstuurd };
  }
  const mr = item.mediaResultaat;
  if (mr && m && mr.verstuurd < mr.gevraagd) {
    const wat = item.invoiceId ? 'PDF-bijlage' : "foto's";
    logActivity('bridge', `${wat} niet (allemaal) meegestuurd`,
      `${order ? order.title : (item.monteurName || item.group || item.phone || '')}: ${mr.verstuurd} van ${mr.gevraagd}${mr.fout ? ` — ${mr.fout}` : ''}${mr.terugval ? ' (downloadlink als tekst nagestuurd)' : ''}`.slice(0, 300));
  }
  // Bij het her-wachtrijen niet elke 8s naar schijf schrijven (de oude bridge probeert
  // het snel opnieuw): 1x per 20 pogingen is genoeg — de teller is geen kritieke data.
  if (item.status !== 'queued' || (item.attempts % 20) === 1) saveSoon();
  res.json({ ok: true });
});

// ---------- Werkbon + Facturen ----------
// Monteur mag alleen bij ZIJN eigen opdrachten; kantoor (admin/assistent) overal bij.
function canTouchOrder(req, order) {
  if (req.user.role !== 'monteur') return true;
  return !!(order.monteurId && order.monteurId === req.user.monteurId);
}

// WEBSITE-FORMULIEREN BEWAKEN (6 okt 2026): per website de laatste directe lead en
// FormSubmit-kopie, welke mailboxen het CRM leest en openstaande FormSubmit-activaties.
app.get('/api/formulieren/status', requireRole('admin', 'assistent'), (req, res) => {
  res.json(formulierStatus());
});
app.post('/api/formulieren/activatie/afgehandeld', requireRole('admin', 'assistent'), (req, res) => {
  const ok = markeerActivatieAfgehandeld(String(req.body?.sleutel || ''), req.user.name);
  if (!ok) return res.status(404).json({ error: 'Niet gevonden' });
  logActivity(req.user.name, 'FormSubmit-activatie afgehandeld', String(req.body?.sleutel || '').slice(0, 120));
  res.json({ ok: true });
});

// TUSSENPERSOON-MELDING OP EEN OPDRACHT (24 nov 2026, audit D1). Het e-mailadres van de
// aanvraag hoort bij iemand die voor meerdere mensen mailt. Kantoor beslist: "altijd zo
// behandelen" zet het adres op de lijst; "negeren" haalt alleen de melding weg. Het
// klantrecord verandert hier nooit.
app.post('/api/orders/:id/tussenpersoon', requireRole('admin', 'assistent'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  const hint = order.tussenpersoonHint;
  if (!hint) return res.status(400).json({ error: 'Er staat geen melding op deze opdracht.' });
  if (req.body?.actie === 'toevoegen') {
    const { lijst, geweigerd } = sanitizeTussenpersonen([...getTussenpersonen(), hint.email]);
    if (geweigerd.length) return res.status(400).json({ error: 'Dit adres kan niet op de lijst.' });
    db().settings.tussenpersonen = lijst;
    logActivity(req.user.name, 'tussenpersoon toegevoegd', `${hint.email} (vanaf opdracht ${order.title})`);
  }
  delete order.tussenpersoonHint;
  saveSoon();
  res.json({ ok: true, tussenpersonen: getTussenpersonen() });
});

// TRUSTPILOT-UITNODIGING VANAF EEN OPDRACHT (5 okt 2026, wens eigenaar "zelf bepalen
// zodra ik een klant heb afgerond"): een kort bedankmailtje aan de klant met het Trustpilot-
// adres in BCC — Trustpilot stuurt de klant daarna zelf de uitnodiging. Alleen kantoor,
// alleen als het adres is ingesteld, nooit automatisch; al uitgenodigd → 409 tenzij force.
app.post('/api/orders/:id/trustpilot', requireRole('admin', 'assistent'), async (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  const tp = getTrustpilot();
  if (!tp.aan) return res.status(400).json({ error: 'Er staat nog geen Trustpilot-adres ingesteld (Instellingen → Automatische berichten → Trustpilot).' });
  if (!smtpConfigured()) return res.status(400).json({ error: 'E-mail versturen (SMTP) is niet ingesteld.' });
  const customer = db().customers.find((c) => c.id === order.customerId) || {};
  const to = String(req.body?.to || (order.intake && order.intake.email) || customer.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return res.status(400).json({ error: 'Deze klant heeft geen e-mailadres. Trustpilot werkt alleen via e-mail — vul het e-mailadres in op de opdracht.' });
  const eerder = order.trustpilotAt || customer.trustpilotUitgenodigdAt;
  if (eerder && !req.body?.force) return res.status(409).json({ error: `Deze klant is al uitgenodigd voor Trustpilot op ${new Date(eerder).toLocaleDateString('nl-NL')}.`, al: eerder });
  const naam = (order.intake && order.intake.name) || customer.name || '';
  const body = String(tp.body || '').replace(/\{naam\}/g, naam && !/onbekende klant/i.test(naam) ? naam : 'klant');
  const sig = getEmailSignature(afzenderVan(req));
  try {
    await sendMail({ afzender: afzenderVan(req), to, subject: tp.subject, text: sig ? `${body}\n\n${sig}` : body, bcc: trustpilotBccVoor(merkVan(order).key) });
  } catch (e) { return res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
  order.thread = order.thread || [];
  order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: `${req.user.name} (Trustpilot)`, subject: tp.subject, body, at: now() });
  markeerTrustpilot({ customer, order, door: req.user.name, to });
  order.updatedAt = now();
  saveSoon();
  res.json({ ok: true, to });
});

// TRUSTPILOT VANAF EEN FACTUUR (6 okt 2026, eigenaar: "de knop hoort bij Facturen, naast
// Review"). Zelfde bedankmailtje + BCC als op de opdracht; werkt ook voor een losse factuur
// (zonder opdracht). Ontvanger: e-mail van de opdracht (intake) → klantrecord → sentTo.
app.post('/api/invoices/:id/trustpilot', requireRole('admin', 'assistent'), async (req, res) => {
  const inv = (db().invoices || []).find((i) => i.id === req.params.id);
  if (!inv) return res.status(404).json({ error: 'Factuur niet gevonden' });
  if (inv.type === 'offerte') return res.status(400).json({ error: 'Een Trustpilot-uitnodiging stuur je na een factuur, niet na een offerte.' });
  const tp = getTrustpilot();
  if (!tp.aan) return res.status(400).json({ error: 'Er staat nog geen Trustpilot-adres ingesteld (Instellingen → Automatische berichten → Trustpilot → Opslaan).' });
  if (!smtpConfigured()) return res.status(400).json({ error: 'E-mail versturen (SMTP) is niet ingesteld.' });
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  const customer = db().customers.find((c) => c.id === inv.customerId) || {};
  const geldig = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim());
  const to = [req.body?.to, order && order.intake && order.intake.email, customer.email, inv.sentTo].map((v) => String(v || '').trim()).find(geldig) || '';
  if (!to) return res.status(400).json({ error: 'Deze klant heeft geen e-mailadres. Trustpilot werkt alleen via e-mail — vul het e-mailadres van de klant in.' });
  const eerder = inv.trustpilotAt || (order && order.trustpilotAt) || customer.trustpilotUitgenodigdAt;
  if (eerder && !req.body?.force) return res.status(409).json({ error: `Deze klant is al uitgenodigd voor Trustpilot op ${new Date(eerder).toLocaleDateString('nl-NL')}.`, al: eerder });
  const naam = (order && order.intake && order.intake.name) || customer.name || '';
  const body = String(tp.body || '').replace(/\{naam\}/g, naam && !/onbekende klant/i.test(naam) ? naam : 'klant');
  const sig = getEmailSignature(afzenderVan(req));
  try {
    await sendMail({ afzender: afzenderVan(req), to, subject: tp.subject, text: sig ? `${body}\n\n${sig}` : body, bcc: trustpilotBccVoor((order ? merkVan(order) : merkVanFactuur(inv)).key) });
  } catch (e) { return res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
  if (order) {
    order.thread = order.thread || [];
    order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: `${req.user.name} (Trustpilot)`, subject: tp.subject, body, at: now() });
    order.updatedAt = now();
  }
  markeerTrustpilot({ customer, order, inv, door: req.user.name, to });
  saveSoon();
  res.json({ ok: true, to, trustpilotAt: inv.trustpilotAt });
});

// "Monteur onderweg": één knop op de kaart -> klant krijgt een mail én een appje
// dat de monteur er nu aankomt. Mag ook door de monteur zelf (eigen opdrachten).
app.post('/api/orders/:id/onderweg', requireAuth, async (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const customer = db().customers.find((c) => c.id === order.customerId) || {};
  const monteur = db().monteurs.find((m) => m.id === order.monteurId);
  const cfg = getOnderweg();
  // {monteur} leest als hele frase: "onze monteur Youssef" of, zonder toewijzing,
  // gewoon "onze monteur" — zo klopt de zin altijd.
  const vars = { naam: customer.name || '', monteur: monteur?.name ? `onze monteur ${monteur.name}` : 'onze monteur' };
  const fill = (t) => String(t || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  const sent = [];
  order.thread = order.thread || [];
  // 1) E-mail (indien adres + SMTP)
  // Contact van DEZE aanvraag (intake) vóór het klantrecord (WET 3; audit 3 okt) — het
  // bevestigvenster noemde het intake-nummer, maar het appje ging naar het oude nummer.
  const email = String((order.intake && order.intake.email) || customer.email || '').trim();
  if (email && /@/.test(email) && smtpConfigured()) {
    // Afzender óók aan sendMail (12 nov 2026): zonder kwam onder Youssefs eigen groet nog
    // de HTML-handtekening van de eigenaar — "2× namen, 2× groeten" bij de klant.
    const afzender = afzenderVan(req);
    const sig = getEmailSignature(afzender);
    const body = fill(cfg.emailBody);
    try {
      await sendMail({ to: email, subject: fill(cfg.emailSubject), text: sig ? `${body}\n\n${sig}` : body, afzender });
      order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: 'Keyservice (onderweg-bericht)', subject: fill(cfg.emailSubject), body, at: now() });
      sent.push('e-mail');
    } catch (e) { console.error('[onderweg] e-mail mislukt:', e.message); }
  }
  // 2) WhatsApp-DM via de bridge (indien telefoonnummer)
  const phone = String((order.intake && order.intake.phone) || customer.phone || '').replace(/[^\d+]/g, '');
  if (phone) {
    const body = fill(cfg.whatsappBody);
    db().outbox = db().outbox || [];
    db().outbox.unshift({ id: id('out'), kind: 'whatsapp_customer', phone, group: '__klant_dm__', text: body, orderId: order.id, status: 'queued', createdAt: now(), by: `onderweg (${req.user.name})` });
    order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: 'Keyservice (onderweg-bericht)', body, at: now() });
    sent.push('WhatsApp');
  }
  if (!sent.length) return res.status(400).json({ error: 'Klant heeft geen e-mailadres of telefoonnummer op de kaart (of versturen staat uit).' });
  order.onderwegAt = now();
  order.updatedAt = now();
  logActivity(req.user.name, 'onderweg-bericht verstuurd', `${order.title} — via ${sent.join(' + ')}`);
  saveSoon();
  // Eerlijk: een WhatsApp-appje staat in de WACHTRIJ; staat de bridge-pauze aan zonder
  // officiële route, dan gaat er nu niets uit — dat moet de monteur weten.
  const blijftLiggen = sent.includes('WhatsApp') ? klantWhatsappBlokkade() : '';
  res.json({ ok: true, sent, summary: blijftLiggen
    ? `${sent.includes('e-mail') ? 'E-mail verstuurd; het' : 'Het'} appje gaat NIET uit: ${blijftLiggen}`
    : `Klant geïnformeerd via ${sent.join(' + ')}` });
});

// Werkbon opslaan op de kaart (uitgevoerd werk, materialen, handtekening als bijlage-id).
app.post('/api/orders/:id/werkbon', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const b = req.body || {};
  order.werkbon = {
    work: String(b.work || '').slice(0, 3000),
    materials: String(b.materials || '').slice(0, 2000),
    signatureAttachmentId: String(b.signatureAttachmentId || '').slice(0, 60) || (order.werkbon?.signatureAttachmentId || ''),
    by: req.user.name, at: now(),
  };
  order.updatedAt = now();
  saveSoon();
  logActivity(req.user.name, 'werkbon opgeslagen', order.title);
  res.json(withRelations(order));
});

// Rechten op een factuur/offerte: kantoor overal bij; monteur alleen bij zijn eigen
// opdrachten of records die hij zelf heeft aangemaakt (losse facturen/offertes).
function canTouchInvoice(req, inv) {
  // Het recht "alle facturen zien" doet nu écht iets (punt 17): staat het uit, dan
  // alleen zelf aangemaakte records — ook voor een assistente.
  if (can(req.user, 'invoicesAll')) return true;
  if (req.user.role !== 'monteur') return !!(inv.createdById && inv.createdById === req.user.id);
  if (inv.createdById && inv.createdById === req.user.id) return true;
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  // order.monteurId && …: zonder die guard matchte null === null en las een monteur
  // zonder gekoppeld record élke factuur van niet-toegewezen kaarten (audit 18 aug).
  return !!(order && order.monteurId && order.monteurId === req.user.monteurId);
}
const findInv = (invId) => (db().invoices || []).find((i) => i.id === invId);
const OPNIEUW_OPEN_EERST = 'Deze factuur is afgeschreven (oninbaar). Zet hem eerst terug naar open voordat je hem opnieuw verstuurt.';
// CORRIGEREN BINNEN HETZELFDE NUMMER (23 nov 2026, wens eigenaar): een verstuurde én betaalde
// factuur is vergrendeld; zit er een fout in, dan mag KANTOOR (beheerder + assistente) hem
// corrigeren met `correctie: { reden }` bij het opslaan. Geeft { correctie } terug (null =
// gewoon opslaan volgens de bestaande regels) of { status, error }. Zonder `correctie`, of bij
// een document dat niet vergrendeld is, verandert er niets aan het bestaande gedrag; een
// goedgekeurde offerte blijft dicht (saveInvoiceFields weigert die altijd).
function correctieVoor(req, inv) {
  const c = req.body && req.body.correctie;
  if (!c || typeof c !== 'object' || !inv || !isCorrigeerbaar(inv)) return { correctie: null };
  if (!['admin', 'assistent'].includes(req.user.role)) return { status: 403, error: 'Een verstuurde, betaalde factuur corrigeren doet kantoor.' };
  const reden = String(c.reden ?? '').trim();
  if (reden.length < CORRECTIE_REDEN_MIN || reden.length > CORRECTIE_REDEN_MAX) return { status: 400, error: `Geef kort aan waarom je deze factuur corrigeert (${CORRECTIE_REDEN_MIN} tot ${CORRECTIE_REDEN_MAX} tekens).` };
  return { correctie: { reden, door: req.user.name } };
}

// Factuur ophalen (of leeg concept-voorstel op basis van de kaart).
app.get('/api/orders/:id/invoice', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const inv = (db().invoices || []).find((i) => i.id === order.invoiceId) || null;
  const customer = db().customers.find((c) => c.id === order.customerId) || {};
  // reparatieAdresStandaard: wat er op de PDF komt als het veld Reparatielocatie leeg blijft
  // (adres van deze opdracht, anders van de klant) — het scherm vult het veld daarmee voor.
  res.json({ invoice: inv, settings: getInvoiceSettings(), priceList: getPriceList(), bundles: getPriceBundles(), documenten: documentenVanKlant(req, order), reparatieAdresStandaard: reparatieLocatieVan(null, order, customer) });
});
// Alle facturen/offertes van de klant van deze opdracht die deze gebruiker mag zien (26 okt
// 2026, wens eigenaar: ook monteurs maken bij een bestaande, afgeronde klant een NIEUWE
// offerte of factuur). De knoppen op de opdracht openden altijd het éne gekoppelde document;
// het scherm laat nu kiezen tussen een bestaand document openen of een nieuw maken.
function documentenVanKlant(req, order) {
  const titelVan = (oid) => ((db().orders || []).find((o) => o.id === oid) || {}).title || '';
  return (db().invoices || [])
    .filter((i) => (i.id === order.invoiceId || (order.customerId && i.customerId === order.customerId)) && canTouchInvoice(req, i))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, 30)
    .map((i) => ({
      id: i.id, number: i.number || '', type: i.type === 'offerte' ? 'offerte' : 'factuur', status: i.status,
      totalIncl: i.totalIncl || 0, createdAt: i.createdAt || '', sentAt: i.sentAt || null,
      orderId: i.orderId || null, orderTitle: i.orderId ? titelVan(i.orderId) : '',
      bijDezeOpdracht: i.id === order.invoiceId || i.orderId === order.id, vergrendeld: isVergrendeld(i),
    }));
}

// Factuur aanmaken/bijwerken via de kaart (concept).
app.post('/api/orders/:id/invoice', requireAuth, (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchOrder(req, order)) return res.status(403).json({ error: 'Alleen je eigen opdrachten' });
  const wasSent = !!(order.invoiceId && (db().invoices || []).find((i) => i.id === order.invoiceId && i.status === 'verzonden'));
  const corr = correctieVoor(req, order.invoiceId ? findInv(order.invoiceId) : null);
  if (corr.error) return res.status(corr.status).json({ error: corr.error });
  const out = upsertInvoice(order, req.body || {}, req.user.name, { correctie: corr.correctie });
  if (out.error) return res.status(400).json({ error: out.error });
  // Verzonden document gewijzigd (na de waarschuwing in het scherm): zichtbaar vastleggen.
  // Een correctie staat al in het logboek (saveInvoiceFields).
  if (!out.gecorrigeerd) {
    if (wasSent) logActivity(req.user.name, `verzonden ${out.invoice.type} gewijzigd`, out.invoice.number);
    else logActivity(req.user.name, `factuur opgeslagen (${out.invoice.status})`, `${out.invoice.number} — ${order.title}`);
  }
  res.json(out.invoice);
});

// LOSSE factuur of offerte: direct aan een klant (bestaand of nieuw) gekoppeld,
// zonder kaart. Voor snelle offertes en losse verkopen.
app.post('/api/invoices', requireAuth, (req, res) => {
  const b = req.body || {};
  const type = b.type === 'offerte' ? 'offerte' : 'factuur';
  let customerId = b.customerId;
  // Monteur: alleen voor klanten van zijn EIGEN kaarten (audit 16 sep — hij kon voor
  // elke klant een factuur openen en zo nummers verbruiken); nieuwe klant = recht 'customers'.
  if (req.user.role === 'monteur') {
    if (b.newCustomer && !can(req.user, 'customers')) return res.status(403).json({ error: 'Een nieuwe klant aanmaken kan alleen via kantoor' });
    if (customerId && !(db().orders || []).some((o) => o.customerId === customerId && o.monteurId && o.monteurId === req.user.monteurId)) return res.status(403).json({ error: 'Alleen voor klanten van je eigen opdrachten' });
  }
  if (!customerId && b.newCustomer) {
    const nc = b.newCustomer || {};
    if (!String(nc.name || '').trim()) return res.status(400).json({ error: 'Vul minimaal de naam van de nieuwe klant in.' });
    // BELANGRIJK: "nieuwe klant" maakt echt een NIEUWE klant met de ingevoerde naam.
    // NIET via upsertCustomer (die matcht op bestaand e-mailadres/telefoon en zou dan
    // een bestaande klant hergebruiken — bv. "abdel rafour" i.p.v. de getypte naam).
    const c = {
      id: id('cust'), name: String(nc.name).trim(), phone: nc.phone || '', email: nc.email || '',
      address: nc.address || '', type: 'klant', source: 'handmatig',
      notes: '', createdAt: now(),
    };
    db().customers.push(c);
    logActivity(req.user.name, 'klant toegevoegd (via factuur)', c.name);
    customerId = c.id;
  }
  const customer = db().customers.find((c) => c.id === customerId);
  if (!customer) return res.status(400).json({ error: 'Kies een klant of vul een nieuwe klant in.' });
  const inv = createStandaloneInvoice({ customerId, type, actorName: req.user.name, createdById: req.user.id });
  // Optioneel gekoppeld aan een kaart (bv. vanuit "Nog te factureren"): dan telt
  // de klus als gefactureerd en toont de kaart de factuur.
  if (b.orderId) {
    const o = db().orders.find((x) => x.id === b.orderId && x.customerId === customerId);
    if (o) { inv.orderId = o.id; if (type !== 'offerte') o.invoiceId = inv.id; o.updatedAt = now(); saveSoon(); }
  }
  logActivity(req.user.name, `${type} aangemaakt (los)`, `${inv.number} — ${customer.name}`);
  res.json({ invoice: inv, customer });
});

// REVIEW VRAGEN vanaf een verzonden factuur. De klus is af en betaald/gefactureerd —
// dit is het natuurlijke moment. Werkt los van de automatische ronde, zodat je 'm ook
// kunt sturen als die uit staat (of uit staat voor deze monteur).
// requireAuth + canTouchInvoice (audit 18 aug): hier stond requirePerm('invoices') —
// een recht dat niet bestaat, waardoor assistente én monteur altijd 403 kregen en
// er structureel geen reviews werden gevraagd.
app.post('/api/invoices/:id/review-request', requireAuth, async (req, res) => {
  const inv = (db().invoices || []).find((i) => i.id === req.params.id);
  if (!inv) return res.status(404).json({ error: 'Factuur niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  // Losstaande factuur (geen opdracht): review rechtstreeks naar de klant van de factuur (23 sep).
  if (inv.type === 'offerte') return res.status(400).json({ error: 'Een review vraag je na een factuur, niet na een offerte.' });
  try {
    const r = await sendReviewRequest(order, { actorName: req.user.name, force: !!req.body?.force, invoice: inv, afzender: afzenderVan(req) });
    if (r.error) return res.status(400).json(r);
    inv.reviewRequestedAt = now();
    saveSoon();
    res.json(r);
  } catch (e) { res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
});

// Regels uit een factuur opslaan in de vaste PRIJSLIJST (losse producten/
// werkzaamheden), zodat je ze nooit meer hoeft over te typen. Dedup op omschrijving
// (hoofdletter-ongevoelig): een bestaande regel wordt bijgewerkt met de nieuwe prijs.
app.post('/api/pricelist/add', requirePerm('settings'), (req, res) => {
  const items = sanitizeBundleLines(req.body?.items).map((l) => ({ description: l.description, priceExcl: l.priceExcl }));
  if (!items.length) return res.status(400).json({ error: 'Geen regels om op te slaan.' });
  const cur = Array.isArray(db().settings.priceList) ? db().settings.priceList
    : getPriceList().map((p) => ({ ...p }));
  const norm = (d) => d.toLowerCase().replace(/\s+/g, ' ').trim();
  let added = 0;
  for (const it of items) {
    const ex = cur.find((p) => norm(p.description) === norm(it.description));
    if (ex) ex.priceExcl = it.priceExcl;
    else { cur.push(it); added++; }
  }
  db().settings.priceList = cur.slice(0, 150);
  // Pakketten met dezelfde omschrijving krijgen meteen de nieuwe prijs.
  const sync = syncBundlesToPriceList(db().settings.priceList);
  if (sync.changed) logActivity(req.user.name, 'prijzen in pakketten meegewijzigd', `${sync.changed} regel(s) — ${sync.bundles.join(', ')}`);
  saveSoon();
  logActivity(req.user.name, 'regels opgeslagen in prijslijst', `${items.length} regel(s)`);
  res.json({ ok: true, added, priceList: db().settings.priceList, priceSync: sync.changed ? sync : null });
});

// Regels uit een factuur opslaan als PAKKET (bundel): één knop die deze regels later
// in één keer toevoegt. Bestaand pakket met dezelfde naam wordt overschreven.
app.post('/api/bundles/add', requirePerm('settings'), (req, res) => {
  const name = String(req.body?.name || '').slice(0, 120).trim();
  const lines = sanitizeBundleLines(req.body?.lines);
  if (!name) return res.status(400).json({ error: 'Geef het pakket een naam.' });
  if (!lines.length) return res.status(400).json({ error: 'Geen regels om op te slaan.' });
  const cur = getPriceBundles().slice();
  const norm = (d) => d.toLowerCase().replace(/\s+/g, ' ').trim();
  const ex = cur.find((b) => norm(b.name) === norm(name));
  if (ex) { ex.lines = lines; }
  else cur.push({ id: 'bnd_' + Math.random().toString(36).slice(2, 9), name, lines });
  db().settings.priceBundles = sanitizeBundles(cur);
  saveSoon();
  logActivity(req.user.name, 'pakket opgeslagen', `${name} (${lines.length} regels)`);
  res.json({ ok: true, bundles: db().settings.priceBundles });
});

// Eén factuur/offerte ophalen (voor de editor).
// NOG TE FACTUREREN: afgeronde kaarten (ook gearchiveerd) waar géén factuur aan
// hangt — zodat er nooit meer omzet wordt vergeten. Monteur ziet alleen eigen werk.
// LET OP: vóór de /:id-route registreren, anders vangt die "todo" af.
// Welke afgeronde opdrachten hebben nog geen echte factuur? Gedeeld door de Facturen-pagina
// ('Nog te factureren') en de werklijst op Start, zodat beide hetzelfde tellen.
function nogTeFacturerenOrders(user) {
  // Alleen een ECHTE factuur telt als "gefactureerd" (28 sep 2026, audit): een
  // offerte (order.invoiceId wijst ook naar offertes!) of een lege €0-factuur die
  // nooit verstuurd is (bv. "Maak factuur" geopend en meteen gesloten — door
  // standaardBetaald staat die op betaald) liet de klus uit deze lijst verdwijnen en
  // zo werd omzet vergeten. Een verstuurde factuur telt altijd (ook €0 = bewust).
  // Een €0-factuur MÉT regels (garantie/gratis klus) is ook bewust gefactureerd.
  const echteFactuur = (i) => !!i && i.type !== 'offerte' && ((Number(i.totalIncl) || 0) !== 0 || !!i.sentAt || (i.lines || []).length > 0);
  const invById = new Map((db().invoices || []).map((i) => [i.id, i]));
  const invByOrder = new Set((db().invoices || []).filter((i) => i.orderId && echteFactuur(i)).map((i) => i.orderId));
  const leegPerOrder = new Map((db().invoices || []).filter((i) => i.orderId && i.type !== 'offerte' && !echteFactuur(i)).map((i) => [i.orderId, i]));
  let list = (db().orders || []).filter((o) => o.status === 'afgerond' && !echteFactuur(invById.get(o.invoiceId)) && !invByOrder.has(o.id));
  if (user.role === 'monteur') list = list.filter((o) => o.monteurId && o.monteurId === user.monteurId);
  return { list, leegPerOrder, invById };
}
app.get('/api/invoices/todo', requireAuth, (req, res) => {
  const { list, leegPerOrder, invById } = nogTeFacturerenOrders(req.user);
  const maps = buildMaps();
  res.json(list
    .sort((a, b) => String(b.completedAt || b.updatedAt || '').localeCompare(String(a.completedAt || a.updatedAt || '')))
    .slice(0, 100)
    .map((o) => ({
      id: o.id, title: o.title || '', price: o.price || '',
      completedAt: o.completedAt || o.updatedAt || '',
      customerId: o.customerId, customerName: (maps.customers.get(o.customerId) || {}).name || '',
      // Staat er al een lege (nog niet verstuurde €0-)factuur klaar? Dan opent "Maak
      // factuur" díe — anders verbruikte elke klik een nieuw factuurnummer.
      leegFactuurId: (() => { const l = leegPerOrder.get(o.id) || (invById.get(o.invoiceId)?.type !== 'offerte' ? invById.get(o.invoiceId) : null); return l ? l.id : null; })(),
    })));
});

app.get('/api/invoices/:id', requireAuth, (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const customer = db().customers.find((c) => c.id === inv.customerId) || {};
  const order = inv.orderId ? (db().orders.find((o) => o.id === inv.orderId) || null) : null;
  res.json({ invoice: inv, customer, order: order ? { id: order.id, title: order.title, werkbon: order.werkbon || null } : null, settings: getInvoiceSettings(), priceList: getPriceList(), bundles: getPriceBundles(), reparatieAdresStandaard: reparatieLocatieVan(null, order, customer) });
});

// Regels/btw/notitie bijwerken. Betaald/geaccepteerd = vergrendeld.
app.patch('/api/invoices/:id', requireAuth, (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const wasSent = inv.status === 'verzonden';
  const corr = correctieVoor(req, inv);
  if (corr.error) return res.status(corr.status).json({ error: corr.error });
  const out = saveInvoiceFields(inv, req.body || {}, { correctie: corr.correctie });
  if (out.error) return res.status(400).json({ error: out.error });
  // Verzonden document gewijzigd (na de waarschuwing in het scherm): zichtbaar vastleggen.
  if (wasSent) logActivity(req.user.name, `verzonden ${inv.type} gewijzigd`, inv.number);
  res.json(out.invoice);
});

// Verwijderen: concept mag (eigen), verzonden alleen beheerder, betaald nooit.
app.delete('/api/invoices/:id', requireAuth, (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  if (inv.status === 'betaald' && inv.sentAt) return res.status(400).json({ error: 'Een verstuurde en betaalde factuur kan niet worden verwijderd (boekhouding).' });
  const alsConcept = inv.status === 'concept' || (inv.status === 'betaald' && !inv.sentAt); // nooit verstuurd
  if (!alsConcept && req.user.role !== 'admin') return res.status(403).json({ error: 'Een verzonden factuur/offerte kan alleen de beheerder verwijderen.' });
  if (inv.status === 'betaald') removeAutoIncomeForInvoice(inv.id);
  db().invoices = (db().invoices || []).filter((i) => i.id !== inv.id);
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  if (order && order.invoiceId === inv.id) order.invoiceId = null;
  saveSoon();
  logActivity(req.user.name, `${inv.type === 'offerte' ? 'offerte' : 'factuur'} verwijderd`, inv.number);
  res.json({ ok: true });
});

// Kopiëren (zelfde type) of omzetten (offerte → factuur via body.type='factuur').
app.post('/api/invoices/:id/copy', requireAuth, (req, res) => {
  const src = findInv(req.params.id);
  if (!src) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, src)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  // NOOIT TWEE FACTUREN UIT ÉÉN OFFERTE (audit 3 okt 2026): "→ Maak factuur" en het
  // automatisch omzetten bij Goedgekeurd wisten niet van elkaar. Bestaat de factuur al,
  // dan krijg je díe terug (bestaand:true) i.p.v. een tweede nummer.
  if (src.type === 'offerte' && req.body?.type === 'factuur' && src.convertedInvoiceId) {
    const bestaand = (db().invoices || []).find((i) => i.id === src.convertedInvoiceId && i.type === 'factuur');
    if (bestaand) return res.json({ ...bestaand, bestaand: true });
  }
  const inv = copyInvoice(src, { actorName: req.user.name, createdById: req.user.id, copyType: req.body?.type });
  if (src.type === 'offerte' && inv.type === 'factuur') { src.convertedInvoiceId = inv.id; saveSoon(); }
  // Offerte → factuur: koppel aan de kaart als die nog geen factuur heeft.
  if (inv.type === 'factuur' && inv.orderId) {
    const order = db().orders.find((o) => o.id === inv.orderId);
    if (order && (!order.invoiceId || order.invoiceId === src.id) && src.type === 'offerte') { order.invoiceId = inv.id; saveSoon(); }
  }
  logActivity(req.user.name, `${src.number} gekopieerd`, `→ ${inv.number} (${inv.type})`);
  res.json(inv);
});

// Factuur/offerte als PDF bekijken/downloaden.
app.get('/api/invoices/:id/pdf', requireAuth, async (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const order = inv.orderId ? (db().orders.find((o) => o.id === inv.orderId) || {}) : {};
  const customer = db().customers.find((c) => c.id === inv.customerId) || {};
  try {
    const pdf = await buildInvoicePdf(inv, order, customer);
    // ?download=1 => opslaan als bestand (attachment) i.p.v. inline tonen.
    const disp = req.query.download ? 'attachment' : 'inline';
    const fname = `${inv.type === 'offerte' ? 'offerte' : 'factuur'}-${inv.number}.pdf`;
    res.set('Content-Type', 'application/pdf');
    res.set('Content-Disposition', `${disp}; filename="${fname}"`);
    res.send(pdf);
  } catch (e) { res.status(500).json({ error: 'PDF maken mislukt: ' + e.message }); }
});

// VERSTUREN VIA WHATSAPP (factuur óf offerte) met de PDF als bijlage. De bridge haalt
// het bestand op met het ingest-token en stuurt het als document naar de klant —
// dezelfde weg die ook de foto's naar de monteur gebruikt.
// ---------- KLANTPAGINA VOOR OFFERTE/FACTUUR (12 aug 2026) ----------
// De klant krijgt in WhatsApp een KORTE link naar deze pagina: logo, nummer en een
// grote downloadknop. Geen login nodig; de handtekening in de link hoort bij precies
// één document. De PDF wordt altijd vers opgebouwd, dus hij klopt ook na wijzigingen.
// Apart geheim voor klantlinks (punt 22): verandert het sessie-geheim ooit, dan
// blijven verstuurde factuurlinks werken. Valt terug op SESSION_SECRET zodat
// bestaande links geldig blijven tot LINK_SECRET bewust wordt gezet.
const LINK_SECRET = () => process.env.LINK_SECRET || process.env.SESSION_SECRET || 'ks-upload';
// bonSig staat in invoices.js (ook een herinnering via WhatsApp verwijst naar /bon).
function bonToegang(req) {
  const inv = (db().invoices || []).find((i) => i.id === req.params.id);
  if (!inv) return null;
  const goed = Buffer.from(bonSig(inv.id));
  const gegeven = Buffer.from(String(req.params.sig || ''));
  if (gegeven.length !== goed.length || !crypto.timingSafeEqual(gegeven, goed)) return null;
  return inv;
}
app.get('/bon/:id/:sig', (req, res) => {
  const inv = bonToegang(req);
  if (!inv) return res.status(404).send('Document niet gevonden.');
  const cfg = getInvoiceSettings();
  const isQuote = inv.type === 'offerte';
  const titel = `${isQuote ? 'Offerte' : 'Factuur'} ${inv.number}`;
  res.type('html').send(`<!doctype html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${titel} — ${cfg.companyName || 'Keyservice'}</title>
<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f4f6f9;color:#10161f;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px}
.kaart{background:#fff;border-radius:14px;box-shadow:0 4px 24px rgba(16,22,31,.08);padding:32px 28px;max-width:420px;width:100%;text-align:center}
img{width:120px;margin-bottom:18px}h1{font-size:20px;margin:0 0 6px}p{color:#56616f;margin:0 0 22px;font-size:15px}
a.dl{display:block;background:#1d4f9c;color:#fff;text-decoration:none;padding:15px 20px;border-radius:10px;font-weight:600;font-size:16px}
.voet{margin-top:20px;font-size:12.5px;color:#8b95a3}</style></head><body><div class="kaart">
<img src="/img/logo-factuur.png" alt="" onerror="this.style.display='none'">
<h1>${titel}</h1>
<p>van ${cfg.companyName || 'Key Service 24/7'}</p>
<a class="dl" href="/bon/${inv.id}/${req.params.sig}/pdf">Download ${isQuote ? 'offerte' : 'factuur'} (PDF)</a>
${isQuote && akkoordAan() && akkoordStaat(inv, { quoteValidDays: cfg.quoteValidDays }) === 'open' ? `<a class="dl" style="margin-top:12px;background:#1a7f4b" href="/akkoord/${inv.id}/${akkoordSig(inv.id)}">Ja, ik ga akkoord met de offerte</a>` : ''}
<div class="voet">Vragen? Reageer gerust op ons WhatsApp-bericht${cfg.phone ? ` of bel ${cfg.phone}` : ''}.</div>
</div></body></html>`);
});
app.get('/bon/:id/:sig/pdf', async (req, res) => {
  const inv = bonToegang(req);
  if (!inv) return res.status(404).send('Document niet gevonden.');
  try {
    const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
    const customer = db().customers.find((c) => c.id === inv.customerId) || {};
    const pdf = await buildInvoicePdf(inv, order || {}, customer);
    res.set('Content-Type', 'application/pdf');
    res.set('Content-Disposition', `inline; filename="${inv.type === 'offerte' ? 'Offerte' : 'Factuur'}-${inv.number}.pdf"`);
    res.send(pdf);
  } catch (e) { res.status(500).send('PDF maken mislukt — probeer het later opnieuw.'); }
});

// ---------- FOTOPAGINA VOOR DE MONTEUR (28 sep 2026) ----------
// Casus "het CRM stuurt geen foto's meer mee": sinds de WhatsApp-Web-versies van 17 sep
// kon de bridge geen bijlagen meer versturen; de monteur kreeg de opdracht zonder
// foto's. Het opdrachtbericht krijgt nu een link naar deze pagina met ÁLLE foto's van
// de opdracht — die werkt altijd, ook als bijlagen versturen stuk is, bij meer dan 6
// foto's, bij video's en bij foto's die later nog binnenkomen. Geen login nodig; de
// handtekening in de link hoort bij precies één opdracht (zelfde principe als /bon).
// De handtekening van de klant onder de werkbon staat er nooit op.
const fotoSig = (orderId) => crypto.createHmac('sha256', LINK_SECRET())
  .update(`fotos:${orderId}`).digest('hex').slice(0, 24);
function fotoLinkVoor(order) { return `${CLOUD_UIT_ADRES()}/fotos/${order.id}/${fotoSig(order.id)}`; }
const htmlTekst = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
app.get('/fotos/:id/:sig', (req, res) => {
  const oid = String(req.params.id || '');
  const goed = Buffer.from(fotoSig(oid));
  const gegeven = Buffer.from(String(req.params.sig || ''));
  const order = (/^[\w-]{3,80}$/.test(oid) && gegeven.length === goed.length && crypto.timingSafeEqual(gegeven, goed))
    ? (db().orders || []).find((o) => o.id === oid) : null;
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  const pagina = (titel, inhoud) => `<!doctype html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${htmlTekst(titel)}</title>
<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f4f6f9;color:#10161f;padding:16px}
h1{font-size:18px;margin:4px 0}p{color:#56616f;margin:0 0 14px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.grid a{display:block;border-radius:10px;overflow:hidden;background:#dde3ea}
.grid img{width:100%;height:auto;display:block}
video{width:100%;border-radius:10px;background:#000;margin-top:10px}
.bestand{display:block;padding:12px 14px;background:#fff;border-radius:10px;margin-top:10px;color:#1d4f9c;text-decoration:none;font-weight:600;word-break:break-all}</style>
</head><body>${inhoud}</body></html>`;
  if (!order) return res.status(404).type('html').send(pagina('Niet gevonden', '<h1>Deze foto\'s zijn niet (meer) beschikbaar</h1><p>De opdracht bestaat niet meer of de link klopt niet.</p>'));
  const bestanden = monteurBijlagen(order).filter((a) => /^att_[a-zA-Z0-9_.]+$/.test(a.file) && fileExists(a.file));
  const src = (a) => `/uploads/${a.file}?sig=${uploadSig(a.file)}`;
  const fotos = bestanden.filter((a) => /^image\//.test(a.mime || '') || a.kind === 'image');
  const videos = bestanden.filter((a) => !fotos.includes(a) && (/^video\//.test(a.mime || '') || a.kind === 'video'));
  const rest = bestanden.filter((a) => !fotos.includes(a) && !videos.includes(a));
  const telling = [fotos.length && `${fotos.length} foto${fotos.length === 1 ? '' : "'s"}`, videos.length && `${videos.length} video${videos.length === 1 ? '' : "'s"}`, rest.length && `${rest.length} bestand${rest.length === 1 ? '' : 'en'}`].filter(Boolean).join(' · ');
  const inhoud = `<h1>${htmlTekst(order.title || 'Opdracht')}</h1>
<p>${bestanden.length ? `${telling} — tik op een foto voor het origineel` : 'Er staan (nog) geen foto\'s bij deze opdracht.'}</p>
${fotos.length ? `<div class="grid">${fotos.map((a) => `<a href="${src(a)}"><img src="${src(a)}" alt="" loading="lazy"></a>`).join('')}</div>` : ''}
${videos.map((a) => `<video controls preload="metadata" src="${src(a)}"></video>`).join('')}
${rest.map((a) => `<a class="bestand" href="${src(a)}">${htmlTekst(a.filename || a.file)}</a>`).join('')}`;
  res.type('html').send(pagina(`Foto's — ${order.title || 'opdracht'}`, inhoud));
});

// BETAALD-KEUZE BIJ VERSTUREN (3 okt 2026, wens eigenaar: "facturen staan standaard op
// betaald, maar dat is niet altijd zo"). Het verstuur-venster vraagt bij ELKE factuur
// "Kan deze factuur als betaald worden verstuurd?" en stuurt `betaald: true|false` mee.
// De keuze wordt VÓÓR het opbouwen van PDF en tekst toegepast, zodat de klant precies
// krijgt wat er gekozen is ("voldaan" óf betaalverzoek met vervaldatum). Lukt het
// versturen niet, dan zet herstelBetaaldKeuze alles terug. Zonder `betaald` (oude
// schermen, offertes) verandert er niets aan het oude gedrag.
// TRUSTPILOT-UITNODIGING (5 okt 2026): vastleggen dát een klant via de BCC is uitgenodigd
// (klantrecord + kaart-historie + logboek), zodat niemand hem per ongeluk twee keer vraagt.
function markeerTrustpilot({ customer, order, inv, door, to }) {
  const t = now();
  if (customer && customer.id) customer.trustpilotUitgenodigdAt = t;
  if (inv) inv.trustpilotAt = t;
  if (order) {
    order.trustpilotAt = t;
    order.thread = order.thread || [];
    order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (Trustpilot)', body: `Trustpilot-uitnodiging meegestuurd (BCC) met de mail aan ${to}. Trustpilot stuurt de klant zelf het reviewverzoek.`, at: t });
  }
  logActivity(door, 'Trustpilot-uitnodiging meegestuurd', `${(customer && customer.name) || ''} → ${to}`.trim());
}
function leesBetaaldKeuze(v) {
  if (v === true || v === 'true' || v === 'ja' || v === 1) return true;
  if (v === false || v === 'false' || v === 'nee' || v === 0) return false;
  return null;
}
function pasBetaaldKeuzeToe(inv, keuze) {
  if (inv.type === 'offerte' || keuze === null) return null;
  const vorig = { status: inv.status, paidAt: inv.paidAt, betaalStart: inv.betaalStart, remindCount: inv.remindCount, remindedAt: inv.remindedAt };
  if (keuze && inv.status !== 'betaald') { inv.status = 'betaald'; inv.paidAt = now(); }
  // Nog niet betaald: hij gaat nu naar de klant, dus 'verzonden' (open, herinnerbaar).
  if (!keuze && inv.status === 'betaald') {
    inv.status = 'verzonden'; delete inv.paidAt;
    // Al eerder (als voldaan) verstuurd? Dan begint de betaaltermijn NU (audit 3 okt) en
    // telt de herinnering-teller opnieuw — de klant krijgt nu pas een betaalverzoek.
    if (inv.sentAt) { inv.betaalStart = now(); inv.remindCount = 0; delete inv.remindedAt; }
  }
  return vorig;
}
function herstelBetaaldKeuze(inv, vorig) {
  if (!vorig) return;
  inv.status = vorig.status;
  for (const k of ['paidAt', 'betaalStart', 'remindCount', 'remindedAt']) {
    if (vorig[k] !== undefined && vorig[k] !== null) inv[k] = vorig[k]; else delete inv[k];
  }
}
// Na een GELUKTE verzending: was hij betaald en nu niet meer, dan ook de automatische
// omzet-boeking uit Cijfers weg (zelfde regel als de knop "Nog niet betaald").
function rondBetaaldKeuzeAf(inv, vorig, keuze, door) {
  if (!vorig) return;
  inv.betaaldKeuze = { betaald: keuze, at: now(), door };
  if (vorig.status === 'betaald' && inv.status !== 'betaald') {
    const n = removeAutoIncomeForInvoice(inv.id);
    if (n) logActivity(door, 'automatische omzet-boeking teruggedraaid', `${inv.number} (verstuurd als nog niet betaald)`);
  }
  logActivity(door, keuze ? 'factuur verstuurd als betaald' : 'factuur verstuurd als nog niet betaald', inv.number);
}

app.post('/api/invoices/:id/send-whatsapp', requireAuth, async (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  if (inv.status === 'oninbaar') return res.status(400).json({ error: OPNIEUW_OPEN_EERST });
  if (!inv.lines || !inv.lines.length) return res.status(400).json({ error: 'Er staan nog geen regels op.' });
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  const customer = db().customers.find((c) => c.id === inv.customerId) || {};
  // Nummer van DEZE aanvraag gaat voor op het klantrecord (Regel 3).
  const tel = String(req.body?.phone || (order && order.intake && order.intake.phone) || customer.phone || '').trim();
  if (tel.replace(/[^\d]/g, '').length < 6) return res.status(400).json({ error: 'Geen geldig telefoonnummer van de klant. Vul het telefoonveld in.' });
  const isQuote = inv.type === 'offerte';
  const keuze = leesBetaaldKeuze(req.body?.betaald);
  const vorigBetaald = pasBetaaldKeuzeToe(inv, keuze);
  try {
    const pdf = await buildInvoicePdf(inv, order || {}, customer);
    // Vorige WhatsApp-PDF van deze factuur opruimen, zodat er per factuur maar één
    // bestand op de schijf blijft staan.
    const vorigePdf = inv.waPdfFile; inv.waPdfFile = null;
    if (vorigePdf) verwijderBestandenAlsOngebruikt([vorigePdf]);
    const saved = saveBuffer(pdf, { mime: 'application/pdf', filename: `${isQuote ? 'Offerte' : 'Factuur'}-${inv.number}.pdf` });
    if (!saved) { herstelBetaaldKeuze(inv, vorigBetaald); return res.status(500).json({ error: 'PDF klaarzetten mislukt.' }); }
    inv.waPdfFile = saved.file;
    const cfg = getInvoiceSettings();
    let tekst = String(req.body?.text || '').trim()
      || `Beste ${customer.name || 'klant'},\n\nHierbij ${isQuote ? 'de offerte' : 'de factuur'} ${inv.number} van ${cfg.companyName || 'Keyservice'}.${!isQuote && inv.status === 'betaald' ? ' Deze is al voldaan — bedankt voor uw betaling; u ontvangt hem voor uw administratie.' : ''}\n\nMet vriendelijke groet,\n${cfg.companyName || 'Keyservice'}`;
    const bonLink = `${CLOUD_UIT_ADRES()}/bon/${inv.id}/${bonSig(inv.id)}`;
    // Akkoordknop (27 nov 2026): de link gaat mee als de schakelaar aan staat — ook onder een
    // zelf getypte tekst, tenzij die hem al bevat.
    const akkoordZin = isQuote ? akkoordRegel(inv, { kort: true }) : '';
    if (akkoordZin && !tekst.includes('/akkoord/')) tekst = `${tekst}\n\n${akkoordZin}`;
    db().outbox.unshift({
      id: id('out'), kind: 'whatsapp_customer', phone: tel, group: '__klant_dm__',
      text: tekst, orderId: inv.orderId || undefined, status: 'queued', createdAt: now(),
      by: isQuote ? 'offerte-whatsapp' : 'factuur-whatsapp',
      invoiceId: inv.id, // koppeling: mislukt/vervalt dit item, dan gaat de factuur terug naar concept
      // …tenzij hij al eerder wél aankwam (audit 3 okt): dan blijft alles staan.
      vorigVerstuurd: inv.sentAt ? { sentAt: inv.sentAt, lastSentAt: inv.lastSentAt || null, sentToPhone: inv.sentToPhone || null } : undefined,
      media: [{ url: saved.url, name: saved.filename, mime: 'application/pdf', file: saved.file }],
      // Korte klantlink naar de bon-pagina: gaat mee in het sjabloon i.p.v. de lange
      // uploads-link, en werkt zonder login. De PDF wordt daar altijd vers opgebouwd.
      bonLink,
      // Reservetekst voor de bridge (v10): lukt de PDF-bijlage niet (zoals sinds de
      // WhatsApp-Web-versies van 17 sep), dan krijgt de klant alsnog deze downloadlink.
      mediaTerugval: `U kunt ${isQuote ? 'de offerte' : 'de factuur'} ${inv.number} hier openen en downloaden: ${bonLink}`,
    });
    // Factuurdatum alleen bij de EERSTE verzending zetten (anders schuift de
    // betaaltermijn op); wel bijhouden wanneer er voor het laatst iets uitging.
    if (!inv.sentAt) inv.sentAt = now();
    inv.lastSentAt = now();
    inv.sentToPhone = tel;
    if (inv.status === 'concept') inv.status = 'verzonden';
    if (order) {
      order.thread = order.thread || [];
      order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: `Keyservice (${isQuote ? 'offerte' : 'factuur'} ${inv.number})`, body: tekst, at: now() });
      // Zelfde regel als bij e-mail (audit 16 sep): de kaart beweegt mee naar
      // "Offerte verzonden", alleen vooruit.
      if (isQuote && ['nieuw', 'open'].includes(order.status)) {
        order.status = 'offerte_verzonden';
        order.quoteSentAt = order.quoteSentAt || now();
        logActivity(req.user.name, 'kaart naar Offerte verzonden', `${order.title} (offerte ${inv.number})`);
      }
      order.updatedAt = now();
    }
    logActivity(req.user.name, `${isQuote ? 'offerte' : 'factuur'} via WhatsApp verstuurd`, `${inv.number} -> ${tel}`);
    rondBetaaldKeuzeAf(inv, vorigBetaald, keuze, req.user.name);
    saveSoon();
    res.json({ ok: true, phone: tel, status: inv.status });
  } catch (e) { herstelBetaaldKeuze(inv, vorigBetaald); res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
});

// Versturen per e-mail (factuur óf offerte) met PDF-bijlage.
app.post('/api/invoices/:id/send', requireAuth, async (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  if (inv.status === 'oninbaar') return res.status(400).json({ error: OPNIEUW_OPEN_EERST });
  const order = inv.orderId ? db().orders.find((o) => o.id === inv.orderId) : null;
  const customer = db().customers.find((c) => c.id === inv.customerId) || {};
  const to = (req.body?.to || customer.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return res.status(400).json({ error: 'Geen geldig e-mailadres van de klant. Vul het e-mailveld in.' });
  // AFWIJKEND ADRES WORDT NOOIT STIL HET KLANTADRES (bindende regel 3). Stuur je een
  // kopie naar de boekhouder of naar jezelf, dan mag dat adres niet het e-mailadres van
  // de klant worden — dan gaan alle latere facturen, herinneringen en campagnes fout.
  // In plaats daarvan komt het als SUGGESTIE op de kaart, die je met één klik overneemt.
  if (req.body?.to && customer.id && to.toLowerCase() !== String(customer.email || '').toLowerCase()) {
    if (order) {
      order.dataSuggestions = (order.dataSuggestions || []).filter((d) => d.field !== 'email' || d.value !== to);
      order.dataSuggestions.push({ id: id('sug'), field: 'email', value: to, current: customer.email || '', at: now(), reason: 'gebruikt bij het versturen van een factuur/offerte' });
      order.updatedAt = now();
    }
    logActivity(req.user.name, 'factuur naar afwijkend adres', `${customer.name || ''} → ${to} (klantrecord ongewijzigd)`);
  }
  if (!smtpConfigured()) return res.status(400).json({ error: 'E-mail versturen (SMTP) is niet ingesteld.' });
  if (!inv.lines || !inv.lines.length) return res.status(400).json({ error: 'Er staan nog geen regels op.' });
  const cfg = getInvoiceSettings();
  const isQuote = inv.type === 'offerte';
  const keuze = leesBetaaldKeuze(req.body?.betaald);
  // Trustpilot alleen bij een FACTUUR, alleen op uitdrukkelijk verzoek, alleen als het
  // uitnodigingsadres is ingesteld.
  const tp = getTrustpilot();
  const metTrustpilot = !isQuote && req.body?.trustpilot === true && tp.aan;
  const vorigBetaald = pasBetaaldKeuzeToe(inv, keuze);
  try {
    const pdf = await buildInvoicePdf(inv, order || {}, customer);
    const sig = getEmailSignature(afzenderVan(req));
    const bedrag = `€ ${inv.totalIncl.toFixed(2).replace('.', ',')}`;
    // Geen interne opdrachttitel in de mail aan de klant (12 okt 2026, wens eigenaar).
    const body = isQuote
      ? `Beste ${customer.name || 'klant'},\n\nBedankt voor uw aanvraag. In de bijlage vindt u onze offerte ${inv.number}.\nTotaalbedrag: ${bedrag} incl. btw. Deze offerte is ${cfg.quoteValidDays || 30} dagen geldig.\n\n${akkoordRegel(inv) ? `${akkoordRegel(inv)}\n\nVragen of iets aanpassen? Reageer op deze e-mail of bel ons.` : 'Gaat u akkoord? Reageer op deze e-mail of bel ons — dan plannen we de werkzaamheden direct in.'}`
      : inv.status === 'betaald'
        ? `Beste ${customer.name || 'klant'},\n\nIn de bijlage vindt u factuur ${inv.number}${order ? ' voor de uitgevoerde werkzaamheden' : ''}.\nTotaalbedrag: ${bedrag} — deze factuur is al voldaan. Bedankt voor uw betaling; u ontvangt hem voor uw administratie.\n\nVragen over deze factuur? Reageer gerust op deze e-mail.`
        : `Beste ${customer.name || 'klant'},\n\nIn de bijlage vindt u factuur ${inv.number}${order ? ' voor de uitgevoerde werkzaamheden' : ''}.\nTotaalbedrag: ${bedrag} — graag betalen binnen ${cfg.paymentDays} dagen${cfg.iban ? ` op ${cfg.iban}` : ''} o.v.v. het factuurnummer.\n\nVragen over deze factuur? Reageer gerust op deze e-mail.`;
    await sendMail({
      afzender: afzenderVan(req),
      to, subject: `${isQuote ? 'Offerte' : 'Factuur'} ${inv.number} — ${cfg.companyName}`,
      text: sig ? `${body}\n\n${sig}` : body,
      attachments: [{ filename: `${isQuote ? 'offerte' : 'factuur'}-${inv.number}.pdf`, content: pdf }],
      bcc: metTrustpilot ? trustpilotBccVoor((order ? merkVan(order) : merkVanFactuur(inv)).key) : '',
    });
    if (metTrustpilot) markeerTrustpilot({ customer, order, inv, door: req.user.name, to });
    // Opnieuw versturen mag altijd (bv. verkeerd adres, klant wil kopie), maar
    // verlaag de status NOOIT: een betaalde factuur of goedgekeurde offerte blijft
    // dat. Alleen een concept promoveert naar 'verzonden'.
    if (inv.status === 'concept') inv.status = 'verzonden';
    // Factuurdatum + betaaltermijn worden ALLEEN bij de eerste verzending gezet.
    // Anders zette "Opnieuw versturen" de betaalklok van een openstaande factuur op nul.
    if (!inv.sentAt) inv.sentAt = now();
    inv.lastSentAt = now();
    inv.sendCount = (inv.sendCount || 0) + 1;
    // DE KAART BEWEEGT MEE. Bleef die op Nieuw/In behandeling staan, dan klopte
    // "open offertes" niet en liep de opvolging mis. Alleen vooruit, nooit terug: een
    // kaart die al op afspraak/afgerond staat laten we met rust.
    if (order && isQuote && ['nieuw', 'open'].includes(order.status)) {
      order.status = 'offerte_verzonden';
      order.quoteSentAt = order.quoteSentAt || now();
      order.updatedAt = now();
      logActivity(req.user.name, 'kaart naar Offerte verzonden', `${order.title} (offerte ${inv.number})`);
    }
    inv.sentTo = to;
    delete inv.bounce; // opnieuw verstuurd (bv. adres verbeterd) → oude "niet aangekomen" weg
    if (order) {
      order.thread = order.thread || [];
      order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: `${req.user.name} (${inv.type})`, subject: `${isQuote ? 'Offerte' : 'Factuur'} ${inv.number}`, body, at: now() });
      order.updatedAt = now();
    }
    rondBetaaldKeuzeAf(inv, vorigBetaald, keuze, req.user.name);
    saveSoon();
    logActivity(req.user.name, `${inv.type} verstuurd`, `${inv.number} → ${to}`);
    res.json({ ok: true, invoice: inv, trustpilot: metTrustpilot });
  } catch (e) { herstelBetaaldKeuze(inv, vorigBetaald); res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
});

// Vriendelijke betaalherinnering (alleen verzonden facturen), met PDF opnieuw als
// bijlage. De kern is gedeeld met de automatische herinnering (sendInvoiceReminder).
app.post('/api/invoices/:id/remind', requireAuth, async (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  try {
    const r = await sendInvoiceReminder(inv, { to: req.body?.to || '', by: req.user.name, afzender: afzenderVan(req) });
    if (r.error) return res.status(400).json({ error: r.error });
    res.json({ ok: true, via: r.via, invoice: inv });
  } catch (e) { res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
});

// Handmatige offerte-opvolging (herinnering): e-mail met PDF, of WhatsApp als de
// klant alleen een 06 heeft. Zelfde kern als de automatische ronde.
app.post('/api/invoices/:id/quote-followup', requireAuth, async (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze offerte' });
  try {
    const r = await sendQuoteFollowup(inv, { by: req.user.name, handmatig: true, afzender: afzenderVan(req) });
    if (r.error) return res.status(400).json({ error: r.error });
    res.json({ ok: true, via: r.via, to: r.to, invoice: inv });
  } catch (e) { res.status(500).json({ error: 'Versturen mislukt: ' + e.message }); }
});

// Status wijzigen. Factuur: concept/verzonden/betaald. Offerte: + goedgekeurd/afgekeurd.
app.post('/api/invoices/:id/status', requireAuth, (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const s = String(req.body?.status || '');
  const allowed = inv.type === 'offerte' ? ['concept', 'verzonden', 'goedgekeurd', 'afgekeurd'] : ['concept', 'verzonden', 'betaald', 'oninbaar'];
  if (!allowed.includes(s)) return res.status(400).json({ error: 'Ongeldige status' });
  // AFSCHRIJVEN / ONINBAAR (16 okt 2026, wens eigenaar): een verstuurde factuur die
  // waarschijnlijk nooit meer betaald wordt. Blijft bewaard, telt niet meer als
  // openstaand/verlopen, krijgt geen herinneringen en is geen omzet. Alleen kantoor;
  // alleen vanuit "verzonden" (open); terug kan naar open of naar betaald.
  if (s === 'oninbaar' || inv.status === 'oninbaar') {
    if (req.user.role === 'monteur') return res.status(403).json({ error: 'Afschrijven doet kantoor.' });
    if (s === 'oninbaar' && inv.status !== 'verzonden' && inv.status !== 'oninbaar') return res.status(400).json({ error: 'Alleen een verstuurde, nog niet betaalde factuur kun je afschrijven.' });
    if (inv.status === 'oninbaar' && !['verzonden', 'betaald', 'oninbaar'].includes(s)) return res.status(400).json({ error: 'Een afgeschreven factuur zet je terug naar open, of op betaald.' });
  }
  // Een betaalde factuur / goedgekeurde offerte mag NIET terug naar concept/verzonden
  // (dat omzeilde de bewerk-/verwijder-vergrendeling). Alleen de beheerder mag dit,
  // voor het geval een betaling per ongeluk is aangevinkt.
  // Sinds "standaard betaald" (20 sep 2026) is betaald → "Nog niet betaald" (verzonden)
  // een gewone handeling; alleen een VERSTUURDE betaalde factuur terug naar concept
  // (= bewerkbaar maken) en een goedgekeurde offerte terugzetten blijven beheerder-werk.
  const wasLocked = isVergrendeld(inv);
  const wouldUnlock = wasLocked && s !== inv.status && (inv.status === 'goedgekeurd' || s === 'concept');
  if (wouldUnlock && req.user.role !== 'admin') {
    return res.status(403).json({ error: `Een ${inv.status === 'betaald' ? 'verstuurde betaalde factuur' : 'goedgekeurde offerte'} kan alleen de beheerder ${inv.status === 'betaald' ? 'weer bewerkbaar maken' : 'terugzetten'}.` });
  }
  const wasPaid = inv.status === 'betaald';
  const wasOninbaar = inv.status === 'oninbaar';
  inv.status = s;
  if (s === 'betaald') inv.paidAt = now();
  if (s === 'oninbaar') {
    const reden = String(req.body?.reden || '').trim().slice(0, 200);
    inv.oninbaar = { at: (inv.oninbaar && inv.oninbaar.at) || now(), door: req.user.name, reden };
  } else if (wasOninbaar) {
    inv.oninbaarGeweest = { ...(inv.oninbaar || {}), terugAt: now(), terugDoor: req.user.name };
    delete inv.oninbaar;
  }
  // Verstuurde betaalde factuur → "Nog niet betaald": betaaltermijn begint nu (audit 3 okt),
  // anders staat hij meteen op VERLOPEN en komt de automatische herinnering direct.
  if (wasPaid && s === 'verzonden' && inv.sentAt) { inv.betaalStart = now(); inv.remindCount = 0; delete inv.remindedAt; }
  if (s === 'goedgekeurd') inv.acceptedAt = now();
  // Betaling teruggedraaid? Dan ook de automatische omzet-boeking uit Cijfers weg —
  // anders blijft er omzet staan die er niet (meer) is.
  if (wasPaid && s !== 'betaald') {
    const n = removeAutoIncomeForInvoice(inv.id);
    if (n) logActivity(req.user.name, 'automatische omzet-boeking teruggedraaid', `${inv.number} (betaling ongedaan)`);
  }
  saveSoon();
  if (s === 'oninbaar') logActivity(req.user.name, 'factuur afgeschreven (oninbaar)', `${inv.number}${inv.oninbaar.reden ? ` — ${inv.oninbaar.reden}` : ''}`);
  else if (wasOninbaar) logActivity(req.user.name, `afgeschreven factuur terug naar ${s === 'betaald' ? 'betaald' : 'open'}`, inv.number);
  else logActivity(req.user.name, `${inv.type === 'offerte' ? 'offerte' : 'factuur'} ${s}`, inv.number);
  // Offerte goedgekeurd -> automatisch een factuur-concept klaarzetten (instelbaar).
  let autoInvoice = null;
  if (s === 'goedgekeurd' && inv.type === 'offerte' && getInvoiceSettings().autoInvoiceOnAccept !== false) {
    try { autoInvoice = autoConvertQuoteToInvoice(inv, req.user.name); } catch (e) { console.error('[auto-factuur]', e.message); }
  }
  res.json(autoInvoice ? { ...inv, autoInvoice: { id: autoInvoice.id, number: autoInvoice.number } } : inv);
});

// VASTPINNEN (16 okt 2026, wens eigenaar): de beheerder en de assistente kunnen een
// belangrijke factuur/offerte vastzetten — die staat dan bovenaan het overzicht, met
// een optionele korte reden ("klant belt terug vrijdag"). Alleen een markering, geen
// wijziging van het document zelf: mag dus óók op een vergrendelde (betaald + verstuurd)
// factuur. Kopieën nemen de pin bewust niet mee (copyInvoice bouwt een nieuw record).
app.post('/api/invoices/:id/pin', requireRole('admin', 'assistent'), (req, res) => {
  const inv = findInv(req.params.id);
  if (!inv) return res.status(404).json({ error: 'Niet gevonden' });
  if (!canTouchInvoice(req, inv)) return res.status(403).json({ error: 'Geen toegang tot deze factuur' });
  const soort = inv.type === 'offerte' ? 'offerte' : 'factuur';
  if (req.body?.pin === false) {
    if (inv.vastgepind) {
      delete inv.vastgepind;
      logActivity(req.user.name, `${soort} losgemaakt`, inv.number);
    }
  } else {
    const notitie = String(req.body?.notitie ?? (inv.vastgepind && inv.vastgepind.notitie) ?? '').trim().slice(0, 140);
    const nieuw = !inv.vastgepind;
    inv.vastgepind = { at: nieuw ? now() : inv.vastgepind.at, door: nieuw ? req.user.name : inv.vastgepind.door, notitie };
    logActivity(req.user.name, nieuw ? `${soort} vastgepind` : `pin-notitie ${soort} bijgewerkt`, `${inv.number}${notitie ? ` — ${notitie}` : ''}`);
  }
  saveSoon();
  res.json({ ok: true, vastgepind: inv.vastgepind || null });
});

// Overzicht (kantoor alles; monteur alleen eigen kaarten + zelf aangemaakte losse).
app.get('/api/invoices', requireAuth, (req, res) => {
  const maps = buildMaps();
  let list = db().invoices || [];
  // Zelfde grens als GET /api/invoices/:id — ook een assistente zonder invoicesAll
  // zag de hele lijst en liep daarna tegen een 403 aan (audit 16 sep).
  list = list.filter((i) => canTouchInvoice(req, i));
  const payDays = getInvoiceSettings().paymentDays || 7;
  const ordersById = new Map((db().orders || []).map((x) => [x.id, x]));
  res.json(list.map((i) => {
    const c = maps.customers.get(i.customerId) || {};
    const o = i.orderId ? (ordersById.get(i.orderId) || {}) : {};
    // Vervaldatum meegeven zodat het overzicht "verlopen" op de ÉCHTE betaaltermijn
    // baseert (instelbaar) i.p.v. een vaste 7 dagen in de frontend.
    const dueAt = i.type !== 'offerte' && i.sentAt
      ? new Date(new Date(betaalTermijnStart(i)).getTime() + payDays * 86400000).toISOString() : null;
    // De handtekening (data-URL tot 500 KB per stuk) NIET meesturen (28 sep 2026, audit
    // server#8): de lijst gebruikt hem niet, de editor haalt GET /api/invoices/:id op —
    // en hij was 80-86% van de hele lijst. `lines` blijft wel mee (tests/scherm).
    const { signature, ...rest } = i;
    return { ...rest, hasSignature: !!signature, customerName: c.name || '', customerEmail: c.email || '', customerPhone: c.phone || '', customerAddress: c.address || '', orderTitle: o.title || '', dueAt };
  }));
});


// ---------- DRS-RAPPORT (16 okt 2026, casus 4879 NB Etten-Leur twee keer gemeld) ----------
// Elke afgeronde DRS-opdracht kost een fee; DRS factureert op ons dagrapport. Hier: wat is
// nog NIET gemeld, rapporttekst klaarzetten, afvinken (nooit twee keer als afgerond), en
// de geschiedenis + maandtelling om de DRS-factuur te controleren. Zie server/drs-rapport.js.
const drsKantoor = requireRole('admin', 'assistent');
const drsRapportSamenvatting = (r) => ({
  id: r.id, datum: r.datum, at: r.at, via: r.via, door: r.door || '', ongedaan: r.ongedaan || null,
  aantal: (r.regels || []).length, afgerond: (r.regels || []).filter((x) => x.cat === 'afgerond').length,
  dubbel: (r.regels || []).filter((x) => /dubbel/.test(x.uitkomst || '')).length,
  regels: (r.regels || []).slice(0, 60),
});
app.get('/api/drs-rapport', drsKantoor, (req, res) => {
  const kopjes = String(req.query.kopjes || '').split(',').filter((k) => KOPJE_LABEL[k]);
  const v = rapportVoorstel({ kopjes: kopjes.length ? kopjes : undefined });
  const alarmen = (db().settings._drsAlarmen || []).filter((a) => !a.afgehandeld).slice(0, 20);
  res.json({
    ...v, kopjeLabels: KOPJE_LABEL, instellingen: getDrsRapportInstellingen(), alarmen,
    rapporten: rapportenLijst().slice(0, 15).map(drsRapportSamenvatting),
    maand: drsMaandOverzicht({ maand: req.query.maand }),
  });
});
app.get('/api/drs-rapport/maand', drsKantoor, (req, res) => res.json(drsMaandOverzicht({ maand: req.query.maand })));
// Afvinken na het plaatsen in de groep (via 'crm') of "was al gemeld" (via 'handmatig').
// Alles-of-niets: staat er een opdracht tussen die al als AFGEROND gemeld is, dan 409 met
// de lijst — tenzij force (bewust nogmaals, bv. DRS vraagt erom).
app.post('/api/drs-rapport/markeer', drsKantoor, (req, res) => {
  const b = req.body || {};
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 200)
    .map((i) => ({ orderId: String(i.orderId || ''), cat: String(i.cat || ''), regel: String(i.regel || '').slice(0, 300) }))
    .filter((i) => i.orderId && KOPJE_LABEL[i.cat]);
  if (!items.length) return res.status(400).json({ error: 'Niets aangevinkt om te melden.' });
  let datum = /^\d{4}-\d{2}-\d{2}$/.test(String(b.datum || '')) ? b.datum : undefined;
  // Kopdatum mag een paar dagen terug (rapport van vrijdag op maandag), nooit in de toekomst.
  const vandaagDrs = drsVandaag();
  if (datum && datum > vandaagDrs) datum = vandaagDrs;
  if (datum && (Date.parse(vandaagDrs) - Date.parse(datum)) > 14 * 86400000) return res.status(400).json({ error: 'De datum in de kop ligt meer dan 14 dagen terug — kies de juiste datum.' });
  const via = b.via === 'handmatig' ? 'handmatig' : 'crm';
  const ordersById = new Map(db().orders.map((o) => [o.id, o]));
  const onbekend = items.filter((i) => !ordersById.get(i.orderId));
  if (onbekend.length === items.length) return res.status(404).json({ error: 'Opdracht(en) niet gevonden — misschien net verwijderd of samengevoegd.' });
  // Zelfde dag al gemeld = hetzelfde rapport (vaak al via de groep teruggelezen vóór je op
  // "Geplaatst" tikt) → géén conflict (audit 16 okt: dat gaf een vals "betaal je dubbel").
  const conflicten = items.map((i) => ordersById.get(i.orderId)).filter((o, k) => o && items[k].cat === 'afgerond' && o.drsGemeld && o.drsGemeld.afgerond && o.drsGemeld.afgerond.datum !== (datum || vandaagDrs))
    .map((o) => ({ orderId: o.id, titel: o.title || '', datum: o.drsGemeld.afgerond.datum, door: o.drsGemeld.afgerond.door || '', via: o.drsGemeld.afgerond.via || '' }));
  if (conflicten.length && !b.force) {
    return res.status(409).json({ error: `${conflicten.length === 1 ? 'Deze opdracht is' : `${conflicten.length} opdrachten zijn`} al als afgerond gemeld aan DRS (${conflicten.map((c) => `${(c.titel || '').slice(0, 40)} op ${korteDatum(c.datum)}`).join(', ')}). Haal ${conflicten.length === 1 ? 'hem' : 'ze'} uit het rapport, anders betaal je dubbel.`, conflicten });
  }
  const rapportId = id('drsr');
  const r = markeerGemeld({ items, datum, via, door: req.user.name, rapportId, force: !!b.force });
  if (r.gemarkeerd.length && via === 'crm') legRapportVast({ id: rapportId, datum: r.datum, via: 'crm', door: req.user.name, regels: r.regels, tekst: String(b.tekst || '') });
  if (r.gemarkeerd.length) {
    logActivity(req.user.name, via === 'crm' ? 'DRS-rapport afgevinkt' : 'DRS: als al gemeld gemarkeerd',
      `${korteDatum(r.datum)}: ${r.gemarkeerd.length} opdracht(en)${b.force && conflicten.length ? ` (waarvan ${conflicten.length} bewust opnieuw als afgerond)` : ''}`);
  }
  saveSoon();
  res.json({ ok: true, gemarkeerd: r.gemarkeerd.length, alGemeld: r.alGemeld || 0, datum: r.datum, rapportId: via === 'crm' && r.gemarkeerd.length ? rapportId : null });
});
// Vergissing in het CRM terugdraaien: één rapport, of één opdracht/kopje.
app.post('/api/drs-rapport/ongedaan', drsKantoor, (req, res) => {
  const b = req.body || {};
  if (!b.rapportId && !(b.orderId && KOPJE_LABEL[b.cat])) return res.status(400).json({ error: 'Kies een rapport of een opdracht.' });
  const n = maakOngedaan({ rapportId: b.rapportId ? String(b.rapportId) : '', orderId: String(b.orderId || ''), cat: String(b.cat || '') });
  if (n) logActivity(req.user.name, 'DRS-melding ongedaan gemaakt', b.rapportId ? `rapport ${b.rapportId} (${n} opdracht(en))` : `${(db().orders.find((o) => o.id === b.orderId) || {}).title || b.orderId} — ${KOPJE_LABEL[b.cat]}`);
  saveSoon();
  res.json({ ok: true, teruggezet: n });
});
// Het vinkje op de opdracht zelf ("Gemeld aan DRS").
app.post('/api/orders/:id/drs-gemeld', drsKantoor, (req, res) => {
  const o = db().orders.find((x) => x.id === req.params.id);
  if (!o) return res.status(404).json({ error: 'Niet gevonden' });
  if (!isDrsOrder(o)) return res.status(400).json({ error: 'Dit is geen opdracht uit de DRS-groep.' });
  const cat = KOPJE_LABEL[req.body?.cat] ? req.body.cat : catVanStatus(o.status);
  if (!cat) return res.status(400).json({ error: 'Deze status hoort niet in het DRS-rapport (alleen afgerond, geannuleerd, offerte of afspraak).' });
  if (req.body?.gemeld === false) {
    const n = maakOngedaan({ orderId: o.id, cat });
    if (n) logActivity(req.user.name, 'DRS-melding ongedaan gemaakt', `${o.title} — ${KOPJE_LABEL[cat]}`);
  } else {
    if (o.drsGemeld && o.drsGemeld[cat]) return res.json({ ok: true, drsGemeld: o.drsGemeld, al: true });
    markeerGemeld({ items: [{ orderId: o.id, cat, regel: regelVoor(o, cat) }], via: 'handmatig', door: req.user.name });
    logActivity(req.user.name, 'DRS: als gemeld aangevinkt', `${o.title} — ${KOPJE_LABEL[cat]}`);
  }
  saveSoon();
  res.json({ ok: true, drsGemeld: o.drsGemeld || null });
});
app.post('/api/drs-rapport/alarm/:id/afgehandeld', drsKantoor, (req, res) => {
  const a = (db().settings._drsAlarmen || []).find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: 'Niet gevonden' });
  a.afgehandeld = { at: now(), door: req.user.name };
  logActivity(req.user.name, 'DRS dubbel-melding afgehandeld', `${a.postcode} ${a.plaats || ''}`.trim());
  saveSoon();
  res.json({ ok: true });
});
app.post('/api/drs-rapport/instellingen', requireRole('admin'), (req, res) => {
  db().settings.drsRapport = sanitizeDrsRapportInstellingen(req.body || {});
  logActivity(req.user.name, 'DRS-rapport instellingen gewijzigd', JSON.stringify(db().settings.drsRapport));
  saveSoon();
  res.json(getDrsRapportInstellingen());
});

// ---------- Financiën / Cijfers (admin) ----------
// Filters op Cijfers (2 okt 2026): ?monteur=<id>|geen&bron=<label>|eigen&website=<host>.
function cijferFilter(req) {
  const q = req.query || {};
  return { monteur: String(q.monteur || '').slice(0, 80), bron: String(q.bron || '').slice(0, 80), website: String(q.website || '').slice(0, 120) };
}
app.get('/api/finance', requirePerm('finance'), (req, res) => {
  const month = String(req.query.month || '').slice(0, 7);
  const monteurs = db().monteurs || [];
  // Vaste kosten worden door de uurlijkse automatisering geboekt — niet meer als
  // verrassing bij het openen van deze pagina (GET hoort geen boekingen te doen).
  res.json({
    report: monthReport(month, monteurs, cijferFilter(req)),
    trend: trend(6, month, cijferFilter(req)),
    monteurs: monteurs.map((m) => ({ id: m.id, name: m.name })),
    categories: { income: INCOME_CATEGORIES, expense: EXPENSE_CATEGORIES },
    // Boekt de autosync de DRS-fees al (standaard AAN), dan geen snelknop "Fee per opdracht"
    // meer: met de hand erbij boeken telde elke klus dubbel in Cijfers (audit 16 okt).
    quickExpenses: QUICK_EXPENSES.filter((q) => !(q.category === 'Fee per opdracht' && getFinanceSettings().autoSync && getFinanceSettings().drsFeePerJob > 0)),
    settings: getFinanceSettings(),
  });
});
// FACTUREN DEZE MAAND (23 nov 2026, besluit eigenaar): omzet uit VERSTUURDE facturen, met
// daarnaast de BETAALDE facturen — per maand, naast de bestaande boekingen (die blijven
// ongewijzigd). ?maand=YYYY-MM (leeg = deze maand). Zie facturenOmzet in finance.js.
app.get('/api/finance/facturen-omzet', requirePerm('finance'), (req, res) => {
  const klanten = new Map((db().customers || []).map((c) => [c.id, c.name || '']));
  res.json(facturenOmzet(String(req.query.maand || '').slice(0, 7), {
    invoices: db().invoices || [],
    klantNaam: (i) => klanten.get(i.customerId) || '',
    totalen: (i) => computeTotals(i.lines, i.btwPct, i.discount),
  }));
});
// CONVERSIE (20 sep 2026): hoeveel binnengekomen aanvragen worden écht uitgevoerd?
// Zelfde recht als Cijfers. ?dagen=30|90|365 (7..730).
// Conversie: met het recht "cijfers" alles; met alleen het recht "conversie" dezelfde
// aantallen en percentages maar ZONDER omzet (23 nov 2026: de assistente mag conversie
// zien, geen omzet of winst).
app.get('/api/conversie', requireAuth, (req, res) => {
  const geld = can(req.user, 'finance');
  if (!geld && !can(req.user, 'conversie')) return res.status(403).json({ error: 'Geen rechten voor deze functie — vraag de beheerder' });
  const d = conversieData({ dagen: Number(req.query.dagen) || 90, ...cijferFilter(req) });
  res.json(geld ? d : conversieZonderGeld(d));
});
// Wekelijkse AI-briefing nu opnieuw maken (admin). Zonder API-sleutel: feiten-tekst.
app.post('/api/conversie/briefing', requireRole('admin'), async (req, res) => {
  const b = await maakConversieBriefing({ force: true, door: req.user.name });
  res.json({ ok: true, briefing: b });
});
app.post('/api/finance/settings', requirePerm('finance'), (req, res) => {
  const saved = saveFinanceSettings(req.body || {});
  bookRecurringDue();
  res.json(saved);
});
app.get('/api/finance/suggest-income', requirePerm('finance'), (req, res) => {
  res.json({ suggestions: suggestIncomeFromReports(String(req.query.month || '').slice(0, 7), db().monteurs || []) });
});
app.post('/api/finance/dismiss-income', requirePerm('finance'), (req, res) => {
  const n = dismissIncomeSuggestions(Array.isArray(req.body?.refs) ? req.body.refs : []);
  if (n) logActivity(req.user.name, 'omzet-suggesties geweigerd', `${n} bedrag(en) niet meer voorstellen`);
  res.json({ ok: true, dismissed: n });
});
app.post('/api/finance/import-income', requirePerm('finance'), (req, res) => {
  const { added, skipped } = importIncome(req.body?.items || [], req.user.name);
  logActivity(req.user.name, 'bedragen geboekt uit monteursrapporten', `${added} geboekt${skipped ? `, ${skipped} overgeslagen (al aanwezig)` : ''}`);
  res.json({ ok: true, booked: added, skipped });
});
// ---------- AI-DAGOVERZICHT (Start-pagina) ----------
// Eén keer per dag gegenereerd en gecachet; Ververs-knop forceert een nieuwe scan.
// Leest de dashboard-feiten + het echte verkeer (WhatsApp ≤7 dagen, e-mail ≤14
// dagen, ingekort). Zonder AI-sleutel komen alléén de feiten terug (nette fallback).
// AVG: het dagoverzicht bevat klantnamen/omzet uit het HELE bedrijf — niet voor de
// monteur-rol. Fout-antwoorden worden kort (15 min) in het geheugen onthouden i.p.v.
// de hele dag gecachet, en parallelle aanvragen delen één AI-call (in-flight guard).
// Modeltest (Instellingen → AI): werkt elk AI-model écht op dit account? Eén
// piepkleine vraag per model (< 1 cent), zonder terugval — zodat je het ziet.
app.post('/api/ai/modeltest', requireRole('admin'), async (req, res) => {
  const namen = { 'claude-opus-5-5': 'Opus 5.5', 'claude-opus-5': 'Opus 5', 'claude-sonnet-5-5': 'Sonnet 5.5', 'claude-sonnet-5': 'Sonnet 5', 'claude-haiku-5-5': 'Haiku 5.5' };
  const lijst = await testAiModellen();
  const modellen = lijst.map((m) => ({ ...m, naam: namen[m.model] || (/haiku-5/.test(m.model) ? 'Haiku 5.5' : /haiku/.test(m.model) ? 'Haiku 4.5' : m.model) }));
  logActivity(req.user.name, 'AI-modellen getest', modellen.map((m) => `${m.naam}: ${m.ok ? 'ok' : 'FOUT'}`).join(', '));
  res.json({ modellen });
});

// Het dagoverzicht zelf (cache, fout-rem, AI-aanroep) woont sinds 25 sep 2026 in
// automations.js (haalDagoverzicht), zodat de ochtendbriefing dezelfde uitkomst kan
// gebruiken — die leest daardoor óók wat er in WhatsApp en e-mail speelt.
app.get('/api/day-overview', requireRole('admin', 'assistent'), async (req, res) => {
  const refresh = req.query.refresh === '1';
  const payload = await haalDagoverzicht({ refresh });
  if (refresh) logActivity(req.user.name, 'AI-dagoverzicht ververst', payload.engine || payload.error || '');
  res.json(geldMag(req) ? payload : dagoverzichtZonderGeld(payload));
});

// Automatische boekingen (betaalde facturen + DRS-fee) direct draaien — dezelfde
// run als het uurlijkse proces; idempotent (nooit dubbel boeken).
app.post('/api/finance/autosync', requirePerm('finance'), (req, res) => {
  const r = runFinanceAutoSync();
  res.json({ ok: true, ...r });
});

// TERUGWERKEND boeken: laat eerst zien WAT er zou worden geboekt vanaf een datum,
// inclusief een waarschuwing per regel als er al een handmatige boeking staat met
// (bijna) hetzelfde bedrag in dezelfde maand — dan kies je zelf wat je overneemt.
app.get('/api/finance/autosync/preview', requirePerm('finance'), (req, res) => {
  const since = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.since || '')) ? String(req.query.since) : '2000-01-01';
  const list = collectAutoSyncEntries(since);
  // Handmatige (niet-automatische) boekingen om mee te vergelijken.
  const manual = ((db().finance || {}).entries || []).filter((e) => !e.auto);
  const items = list.map((x) => {
    const month = String(x.date).slice(0, 7);
    const dup = manual.find((e) => e.kind === x.kind && String(e.date).slice(0, 7) === month
      && Math.abs((e.amount || 0) - x.amount) < 0.01);
    return { ...x, possibleDuplicate: dup ? { date: dup.date, note: dup.note || '', category: dup.category || '' } : null };
  });
  const monteurName = new Map((db().monteurs || []).map((m) => [m.id, m.name]));
  res.json({
    since,
    items: items.map((x) => ({ ...x, monteurName: x.monteurId ? (monteurName.get(x.monteurId) || '') : '' })),
    totals: {
      income: Math.round(items.filter((x) => x.kind === 'income').reduce((s, x) => s + x.amount, 0) * 100) / 100,
      expense: Math.round(items.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0) * 100) / 100,
      duplicates: items.filter((x) => x.possibleDuplicate).length,
    },
  });
});

// Alleen de AANGEVINKTE regels alsnog boeken (op sourceRef).
app.post('/api/finance/autosync/apply', requirePerm('finance'), (req, res) => {
  const refs = new Set(Array.isArray(req.body?.refs) ? req.body.refs.map(String) : []);
  if (!refs.size) return res.status(400).json({ error: 'Niets geselecteerd.' });
  const list = collectAutoSyncEntries('2000-01-01').filter((x) => refs.has(x.sourceRef));
  const r = bookAutoSyncEntries(list);
  if (r.income || r.fees) {
    saveSoon();
    logActivity(req.user.name, 'historie alsnog geboekt', `${r.income} omzet-boeking(en), ${r.fees} fee-boeking(en)`);
  }
  res.json({ ok: true, ...r });
});
app.post('/api/finance/weekly-report/test', requirePerm('finance'), async (req, res) => {
  const to = (req.body?.to || getFinanceSettings().weeklyReport.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return res.status(400).json({ error: 'Vul een geldig e-mailadres in bij het CEO-rapport.' });
  if (!smtpConfigured()) return res.status(400).json({ error: 'E-mail versturen (SMTP) is niet ingesteld.' });
  try { await sendWeeklyCeoReport(to, true); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
// Wekelijkse AI-controle: nu een test versturen (zelfde kanalen als de briefing).
app.post('/api/weekly-check/test', requirePerm('settings'), async (req, res) => {
  try {
    const r = await sendWeeklyAiCheck({ isTest: true });
    if (r.error) return res.status(400).json({ error: r.error });
    logActivity(req.user.name, 'wekelijkse controle test verstuurd', r.via.join(' + '));
    res.json({ ok: true, via: r.via, text: r.text, findings: r.findings });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
// De bevindingen ook los opvraagbaar (voor het scherm, zonder te versturen).
app.get('/api/weekly-check', requireRole('admin', 'assistent'), (req, res) => {
  res.json({ findings: weeklyCheckData() });
});
// AI-ochtendbriefing: nu een test versturen via de ingestelde kanalen.
app.post('/api/morning-briefing/test', requirePerm('settings'), async (req, res) => {
  try {
    const r = await sendMorningBriefing({ isTest: true });
    if (r.error) return res.status(400).json({ error: r.error });
    logActivity(req.user.name, 'ochtendbriefing test verstuurd', r.via.join(' + '));
    res.json({ ok: true, via: r.via, text: r.text });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
app.post('/api/finance', requirePerm('finance'), (req, res) => {
  const out = addEntry(req.body || {}, req.user.name);
  if (out.error) return res.status(400).json({ error: out.error });
  logActivity(req.user.name, `${out.entry.kind === 'income' ? 'inkomst' : 'uitgave'} geboekt`, `${out.entry.category} € ${out.entry.amount}${out.duplicateOf ? ' (LIJKT DUBBEL)' : ''}`);
  // Lijkt dit een dubbele boeking (zelfde soort, categorie, bedrag en maand)? Dan gaat
  // hij wél door — soms zijn er echt twee dezelfde kosten — maar de gebruiker krijgt
  // het te zien. Zo kan de DRS-fee van €42,50 niet meer ongemerkt dubbel in de kosten.
  res.json({ ...out.entry, duplicateOf: out.duplicateOf, duplicateWarning: out.duplicateWarning });
});
app.patch('/api/finance/:id', requirePerm('finance'), (req, res) => {
  const out = updateEntry(req.params.id, req.body || {});
  if (out.error) return res.status(out.error === 'Niet gevonden' ? 404 : 400).json({ error: out.error });
  res.json(out.entry);
});
app.delete('/api/finance/:id', requirePerm('finance'), (req, res) => {
  const out = deleteEntry(req.params.id);
  logActivity(req.user.name, 'financiële regel verwijderd', req.params.id);
  res.json(out);
});

// Handtekening-voorbeeld per medewerker (23 sep): wat komt er onder háár mails?
app.get('/api/users/:id/handtekening', requireRole('admin'), (req, res) => {
  const u = db().users.find((x) => x.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'Niet gevonden' });
  const profiel = afzenderProfiel(u);
  res.json({ profiel, tekst: getEmailSignature(profiel), eigen: !!profiel });
});

// Testmail: stuur één van de automatische mails (met voorbeeldgegevens) naar een gekozen
// adres, zodat je ziet hoe het bij de klant binnenkomt. Verstuurt NIET naar klanten.
app.post('/api/test-mail', requireRole('admin'), async (req, res) => {
  const to = String(req.body?.to || '').trim();
  const type = String(req.body?.type || 'ontvangstbevestiging');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return res.status(400).json({ error: 'Vul een geldig e-mailadres in' });
  if (!smtpConfigured()) return res.status(400).json({ error: 'E-mail versturen (SMTP) is nog niet ingesteld op de server.' });
  const sample = { naam: 'Jan de Vries (voorbeeld)', datum: 'maandag 8 juli', tijd: '15:00 - 18:00', tijdblok: 'tussen 15:00 en 18:00', link: getReviewRequest().link || 'https://g.page/r/keyservice-review' };
  const fill = (t) => String(t || '').replace(/\{(\w+)\}/g, (_, k) => (sample[k] ?? ''));
  let subject; let body;
  if (type === 'ontvangstbevestiging') { const c = getAutoReply(); subject = c.subject; body = c.body; }
  else if (type === 'afspraak') { const c = getAppointmentMsg(); subject = c.emailSubject; body = c.emailBody; }
  else if (type === 'herinnering') { const c = getAppointmentMsg(); subject = c.reminderEmailSubject; body = c.reminderBody; }
  else if (type === 'review') { const c = getReviewRequest(); subject = c.subject; body = c.body; }
  else if (type === 'annulering') { subject = 'Uw afspraak is geannuleerd'; body = `Beste ${sample.naam},\n\nUw geplande afspraak van ${sample.datum} ${sample.tijdblok} is geannuleerd. Wilt u een nieuwe afspraak inplannen? Neem gerust contact met ons op.\n\nMet vriendelijke groet,\nKeyservice`; }
  else if (type === 'handtekening') { subject = 'Voorbeeld van de e-mailhandtekening'; body = `Beste ${sample.naam},\n\nBedankt voor uw bericht. Dit is een voorbeeldmail om te laten zien hoe een antwoord vanuit ons dashboard eruitziet — met de handtekening eronder.`; }
  else return res.status(400).json({ error: 'Onbekend maildtype' });
  // Testmail IN NAAM VAN een medewerker (23 sep): userId → handtekening van die persoon.
  let afzender = afzenderVan(req);
  if (req.body?.userId) {
    const mw = db().users.find((x) => x.id === req.body.userId);
    if (!mw) return res.status(404).json({ error: 'Medewerker niet gevonden' });
    afzender = afzenderProfiel(mw);
  }
  const sig = getEmailSignature(afzender);
  let text = fill(body || '');
  text += '\n\n———\n(Dit is een TESTMAIL vanuit je eigen CRM, met voorbeeldgegevens. De echte klant krijgt exact deze opmaak, zonder deze regel.)';
  if (sig) text = `${text}\n\n${sig}`;
  try {
    // Mét de voetregel, zodat je precies ziet wat de klant ziet.
    await sendMail({ to, subject: '[TEST] ' + fill(subject || 'Keyservice'), text, afzender, automatisch: type !== 'handtekening' });
    logActivity(req.user.name, 'testmail verstuurd', `${type}${afzender ? ` als ${afzender.name}` : ''} -> ${to}`);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// SNEL ANTWOORD VIA WHATSAPP (2 okt 2026, keuze eigenaar uit de audit): de assistente
// moest een antwoord kopiëren en in WhatsApp plakken, of naar Berichten. Nu vanuit de
// opdracht zelf. Loopt ALTIJD via de bestaande outbox (pauzeknop, snelheidsrem,
// dubbelfilter en vervaltermijn gelden onverkort; officiële route als die aan staat).
// Nummer: het opgegeven nummer, anders dat van DEZE aanvraag (intake, WET 3), anders
// het klantrecord. Het bericht komt als notitie in het gesprek op de kaart.
app.post('/api/orders/:id/whatsapp-antwoord', requireRole('admin', 'assistent'), (req, res) => {
  const order = db().orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Opdracht niet gevonden' });
  const text = String(req.body?.text || '').trim().slice(0, 4000);
  if (!text) return res.status(400).json({ error: 'Typ eerst een antwoord' });
  const customer = db().customers.find((c) => c.id === order.customerId) || {};
  const phone = String(req.body?.phone || order.intake?.phone || customer.phone || '').trim();
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 13) {
    return res.status(400).json({ error: 'Geen geldig 06-nummer bij deze opdracht. Vul het telefoonnummer in, of verstuur per e-mail.' });
  }
  const item = {
    id: id('out'), kind: 'whatsapp_customer', phone, group: '__klant_dm__',
    text, customerId: order.customerId || undefined, orderId: order.id,
    threaded: true, // staat ook als notitie op de kaart (geen dubbel in de historie)
    status: 'queued', createdAt: now(), by: `snel antwoord (${req.user.name})`,
  };
  db().outbox = db().outbox || [];
  db().outbox.unshift(item);
  if (db().outbox.length > 1000) db().outbox.length = 1000;
  order.thread = order.thread || [];
  order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: req.user.name, body: text, at: now(), outboxId: item.id });
  // Zelfde gevolgen als een antwoord per e-mail.
  order.lastReplyAt = now();
  if (order.status === 'nieuw' && isValidStatus('open')) order.status = 'open';
  order.openedAt = order.openedAt || now();
  order.customerReplied = false;
  order.unreadReplies = 0;
  order.updatedAt = now();
  logActivity(req.user.name, 'WhatsApp-antwoord via Snel antwoord', `${order.title}: ${text.slice(0, 60)}`);
  saveSoon();
  res.json({ ok: true, id: item.id, phone, paused: false, nietVerstuurbaar: klantWhatsappBlokkade() });
});

app.post('/api/send-reply', requireRole('admin', 'assistent'), async (req, res) => {
  const { to, subject, text, orderId } = req.body || {};
  if (!smtpConfigured()) return res.status(503).json({ error: 'E-mail versturen is nog niet ingesteld (SMTP). Zie docs/INTEGRATIES.md.' });
  if (!to) return res.status(400).json({ error: 'Geen e-mailadres van de klant bekend' });
  try {
    // ECHTE THREADING: verwijs naar het laatste inkomende bericht van dit adres,
    // zodat het antwoord bij de klant in dezelfde conversatie valt (In-Reply-To) én
    // een eventuele bounce later aan het juiste gesprek te koppelen is. Adres wordt
    // EXACT vergeleken (jan@ mag nooit de thread van marjan@ pakken) en de lijst
    // wordt achterstevoren doorlopen zonder kopie.
    const toAddr = String(to).toLowerCase().trim();
    const EMAIL_RE_SENDER = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    let lastIn = null;
    const msgsAll = db().messages;
    for (let i = msgsAll.length - 1; i >= 0; i--) {
      const m = msgsAll[i];
      if (m.channel !== 'email' || !m.externalId) continue;
      const em = ((String(m.sender || '').match(EMAIL_RE_SENDER) || [''])[0]).toLowerCase();
      if (em && em === toAddr) { lastIn = m; break; }
    }
    const sent = await sendMail({ to, subject, text, inReplyTo: lastIn ? lastIn.externalId : undefined , afzender: afzenderVan(req) });
    // Zet de mail ook in je IMAP Verzonden-map (best-effort, niet blokkerend), zodat
    // je 'm in TransIP/Outlook terugziet bij "Verzonden".
    appendSentMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER || '', to, subject, text }).catch(() => {});
    // Leg vast in de opdracht (indien meegegeven) en in de activiteit.
    if (orderId) {
      const order = db().orders.find((o) => o.id === orderId);
      if (order) {
        // Ons antwoord als bericht in de gesprekshistorie (zo blijft het gesprek
        // compleet op de kaart, met wie wat wanneer stuurde). messageId maakt een
        // bounce ("mail niet afgeleverd") later exact terug te koppelen.
        order.thread = order.thread || [];
        order.thread.push({
          id: id('thr'), channel: 'email', outgoing: true,
          sender: `${req.user.name} (Keyservice)`, subject, body: text, at: now(),
          messageId: (sent && sent.messageId) || undefined, sentTo: to,
        });
        order.lastReplyAt = now();
        // Antwoord verstuurd -> van "Nieuw" automatisch naar "In behandeling".
        if (order.status === 'nieuw') order.status = isValidStatus('open') ? 'open' : order.status;
        order.openedAt = order.openedAt || now();
        // Klantreactie-melding weg (we hebben er net op gereageerd).
        order.customerReplied = false;
        order.unreadReplies = 0;
        order.updatedAt = now();
      }
    }
    logActivity(req.user.name, 'e-mail verstuurd', `aan ${to}`);
    saveSoon();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Versturen mislukt: ' + err.message });
  }
});

// AI analyseert het binnengekomen verkeer en geeft inzichten. (admin)
app.post('/api/analyze', requireRole('admin'), async (req, res) => {
  const days = Math.max(1, Math.min(365, Number(req.body?.days) || 30));
  const since = Date.now() - days * 86400000;
  const msgs = db().messages.filter((m) => new Date(m.receivedAt).getTime() >= since);
  try {
    const out = await analyzeTraffic({ messages: msgs, companyProfile: getCompanyProfile() });
    // Bewaar het laatste rapport zodat je het kunt terugzien.
    db().settings.lastAnalysis = { at: now(), days, total: msgs.length, ...out };
    saveSoon();
    res.json(db().settings.lastAnalysis);
  } catch (err) {
    res.status(500).json({ error: 'Analyse mislukt: ' + err.message });
  }
});

app.get('/api/analyze/last', requireRole('admin'), (req, res) => {
  res.json(db().settings.lastAnalysis || null);
});

// AI leidt FILTERREGELS af uit het echte verkeer (wat is wel/niet een opdracht)
// en voegt ze toe aan het bedrijfsprofiel, zodat de inbox-filtering scherper wordt.
app.post('/api/learn-filter', requireRole('admin'), async (req, res) => {
  const days = Math.max(1, Math.min(365, Number(req.body?.days) || 30));
  const since = Date.now() - days * 86400000;
  const msgs = db().messages.filter((m) => new Date(m.receivedAt).getTime() >= since);
  try {
    const out = await learnFilterRules({
      messages: msgs,
      companyProfile: getCompanyProfile(),
      feedback: db().feedback || [],
    });
    if (!out.text) return res.status(400).json({ error: 'Geen regels gegenereerd (te weinig berichten of AI uit).' });
    // Vervang een eerder toegevoegd filterregel-blok, of voeg toe.
    const profile = getCompanyProfile();
    const marker = '\n\n=== Door AI geleerde filterregels ===\n';
    const base = profile.split('\n\n=== Door AI geleerde filterregels ===')[0];
    db().settings.companyProfile = `${base}${marker}${out.text}`.slice(0, 5000);
    saveSoon();
    res.json({ ok: true, rules: out.text, companyProfile: db().settings.companyProfile });
  } catch (err) {
    res.status(500).json({ error: 'Mislukt: ' + err.message });
  }
});

// Lichte "is er iets veranderd?"-check voor live-updates. Het dashboard pollt
// dit elke paar seconden en ververst alleen als de versie veranderd is.
// APP-VERSIE (18 aug): een PWA op het beginscherm herlaadt zichzelf nooit — wie de
// app dagen open laat staan draait code van dagen geleden ("mijn filters zijn er
// niet", "de prullenbak doet raar"). De server geeft z'n opstartmoment mee; ziet
// de pagina een ander opstartmoment dan waarmee hij begon, dan ververst hij
// zichzelf op een veilig moment (geen open kaart-venster, geen getypte tekst).
const APP_BOOT_VERSIE = now();
app.get('/api/pulse', requireAuth, (req, res) => {
  const mq = db()._mailboxQuota;
  res.json({
    v: changeVersion(),
    appV: APP_BOOT_VERSIE,
    // Kolommen gewijzigd (hernoemd/toegevoegd) door een collega? Dan moet elk open
    // scherm z'n kolomlijst verversen — anders gaf slepen "Ongeldige status".
    metaV: getStatusKeys().join('|'),
    pendingReviews: pulseTellers().pendingReviews,
    // Mailbox-vulgraad (alleen meegeven als bijna vol — anders blijft het stil).
    mailboxPct: (mq && mq.supported && mq.pct >= 85) ? mq.pct : null,
    mailboxBox: (mq && mq.supported && mq.pct >= 85 && mq.worstUser) ? String(mq.worstUser).split('@')[0] + '@' : null,
    // Nieuwe 1-op-1 klantberichten sinds je Berichten voor het laatst opende. Zo zie je
    // vanaf ELK scherm dat er een klant zit te wachten, ook als het appje (terecht) geen
    // lead werd. Alleen zinvol voor wie het scherm mag zien.
    newChats: ['admin', 'assistent'].includes(req.user.role) ? pulseTellers().newChats : 0,
    // Aantal GESPREKKEN met ongelezen berichten (15 aug): dit is wat de badge op het
    // menu-item toont — zelfde bron als de groene tellers in de lijst, dus nooit meer
    // een badge die knippert tussen twee verschillende betekenissen. Monteur (15 aug):
    // zelfde teller, maar alleen over zijn eigen klanten.
    chatsOngelezen: ['admin', 'assistent'].includes(req.user.role) ? chatsOngelezenTeller(req)
      : (req.user.role === 'monteur' ? monteurChatsOngelezen(req) : 0),
    // DRS-opdrachten die nog niet aan DRS gemeld zijn (badge op de knop DRS-rapport).
    drsTeMelden: ['admin', 'assistent'].includes(req.user.role) ? drsTeMeldenTeller() : 0,
    // Ongelezen mededelingen van de beheerder voor deze gebruiker (balk bovenaan het scherm).
    meded: mededelingen.mijnOngelezen(req.user).map((m) => m.id).join(','),
  });
});

// ---------- MEDEDELINGEN AAN HET TEAM (26 nov 2026, zie mededelingen.js) ----------
const mededelingOf404 = (req, res) => { const m = mededelingen.vind(String(req.params.id || '')); if (!m) res.status(404).json({ error: 'Mededeling niet gevonden' }); return m; };
app.get('/api/mededelingen', requireAuth, (req, res) => {
  res.json({ mijn: mededelingen.mijnOngelezen(req.user), ...(['admin', 'assistent'].includes(req.user.role) ? { alle: mededelingen.voorBeheer(req.user) } : {}) });
});
// Plaatsen: beheerder én assistente (27 nov 2026, akkoord eigenaar) — zij is er elke dag.
app.post('/api/mededelingen', requireRole('admin', 'assistent'), (req, res) => {
  try {
    const m = mededelingen.plaats(req.body || {}, req.user);
    // Ook als melding op de telefoon van wie het aangaat (wie meldingen aan heeft staan).
    const aan = m.voor === 'monteurs' ? { userIds: (db().users || []).filter((u) => u.role === 'monteur').map((u) => u.id) } : m.voor === 'kantoor' ? 'kantoor' : 'iedereen';
    sendPush({ title: `Mededeling: ${m.titel}`, body: (m.tekst || `Van ${m.door}`).slice(0, 160), url: '/', tag: `med-${m.id}`, aan }).catch(() => {});
    res.json({ ok: true, id: m.id, alle: mededelingen.voorBeheer(req.user) });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});
app.post('/api/mededelingen/:id/gelezen', requireAuth, (req, res) => {
  const m = mededelingOf404(req, res); if (!m) return;
  try { mededelingen.markeerGelezen(m, req.user); res.json({ ok: true, mijn: mededelingen.mijnOngelezen(req.user) }); } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});
app.delete('/api/mededelingen/:id', requireRole('admin', 'assistent'), (req, res) => {
  const m = mededelingOf404(req, res); if (!m) return;
  if (!mededelingen.magIntrekken(m, req.user)) return res.status(403).json({ error: 'Deze mededeling is door iemand anders geplaatst; alleen de beheerder kan hem intrekken.' });
  mededelingen.trekIn(m, req.user);
  res.json({ ok: true, alle: mededelingen.voorBeheer(req.user) });
});
let _drsTellerCache = { sleutel: '', lijst: [] };
// De DRS-opdrachten die nog gemeld moeten worden (als onderdelen, voor Start); de teller is de lengte.
function drsTeMeldenLijst() {
  const sleutel = `${changeVersion()}|${new Date().toISOString().slice(0, 13)}`;
  if (_drsTellerCache.sleutel !== sleutel) {
    let lijst = []; try { lijst = nogTeMelden({ dagen: 30 }).map((o) => ({ afId: `${o.id}|${o.status}` })); } catch { /* leeg */ }
    _drsTellerCache = { sleutel, lijst };
  }
  return _drsTellerCache.lijst;
}
function drsTeMeldenTeller() { return drsTeMeldenLijst().length; }

// Pulse-tellers gememoriseerd (28 sep 2026, audit server#4): de pulse komt elke 5 s
// van elk open scherm en las daarbij ALTIJD de reviews- en berichtenlijst. Elke lees-
// actie markeert die lijsten voor de opslag als "aangeraakt", waardoor zelfs de
// WhatsApp-hartslag (die alleen 2 instellingen wijzigt) daarna 12.000 berichten en
// 3.500 reviews moest vergelijken (~30-85 ms stilstand). Nu alleen opnieuw tellen als
// er écht iets veranderde. _chatsGezienOp zit in de sleutel: POST /api/chats/seen
// slaat stil op (zonder de wijzigingsteller te verhogen) en moet de teller toch op
// nul zetten.
let _pulseTellersCache = { sleutel: '', pendingReviews: 0, newChats: 0 };
function pulseTellers() {
  const sleutel = `${changeVersion()}|${db().settings._chatsGezienOp || ''}`;
  if (_pulseTellersCache.sleutel !== sleutel) {
    let pendingReviews = 0, newChats = 0;
    try { pendingReviews = db().reviews.filter((r) => r.status === 'pending').length; } catch { /* 0 */ }
    try { newChats = nieuweChats(); } catch { /* 0 */ }
    _pulseTellersCache = { sleutel, pendingReviews, newChats };
  }
  return _pulseTellersCache;
}

// Gememoriseerd per monteur + wijzigingsversie (review-audit 15 aug): de pulse komt
// elke 5 s van elk open scherm — zonder cache scant iedere monteur-tab continu alle
// kaarten, berichten en de outbox. Zelfde bescherming als de admin-teller.
// De teller IS de lijst (2 dec 2026): het aantal regels met een groene teller onder de eerste
// 200 van de gesprekkenlijst. Zo kan de badge nooit een gesprek tellen dat je niet kunt openen.
const telChatRegelsOngelezen = (req) => bouwChatLijst(req, { zonderWacht: true }).slice(0, CHAT_LIJST_MAX).filter((c) => c.unread > 0).length;
const _monteurOngelezenCache = new Map(); // monteurId -> { v, n }
function monteurChatsOngelezen(req) {
  try {
    const sleutel = monteurSleutel(req);
    const v = changeVersion();
    const cached = _monteurOngelezenCache.get(sleutel);
    if (cached && cached.v === v) return cached.n;
    const n = telChatRegelsOngelezen(req);
    _monteurOngelezenCache.set(sleutel, { v, n });
    if (_monteurOngelezenCache.size > 50) _monteurOngelezenCache.clear();
    return n;
  } catch { return 0; }
}

// Gememoriseerd per wijzigingsversie: de pulse wordt elke 5 s door elk scherm
// aangeroepen; de telling zelf hoeft alleen opnieuw als er écht iets veranderde.
// Beheerder en assistente delen dezelfde lijst, dus ook dezelfde uitkomst.
let _chatsOngelezenCache = { v: -1, n: 0 };
function chatsOngelezenTeller(req) {
  const v = changeVersion();
  if (_chatsOngelezenCache.v !== v) {
    let n = 0;
    try { n = telChatRegelsOngelezen(req); } catch { n = 0; }
    _chatsOngelezenCache = { v, n };
  }
  return _chatsOngelezenCache.n;
}

// Aantal binnengekomen 1-op-1 WhatsApp-berichten sinds het Berichten-scherm voor het
// laatst is geopend (gedeelde markering; het team werkt uit dezelfde inbox).
// Zelfde ruisfilters als de gesprekkenlijst (15 aug): een systeemmelding of een
// LID-nummer van 17 cijfers gaf eerst een badge waar in de lijst niets bij te zien was.
function nieuweChats() {
  const sinds = db().settings._chatsGezienOp || '';
  if (!sinds) return 0; // nog nooit geopend -> niet ALLE oude appjes als "nieuw" tellen
  const SYSTEEMRUIS = /^\s*\[?(e2e_notification|ciphertext|protocol|revoked|gp2|notification_template|call_log)\b/i;
  const echtNummer = (p) => { const d = String(p).replace(/\D/g, ''); return d.length >= 6 && d.length <= 13; };
  let n = 0;
  const msgs = db().messages || [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    if (String(m.receivedAt || '').localeCompare(sinds) <= 0) break; // chronologisch: klaar
    if (m.channel !== 'whatsapp' || m.group || m.skipped || !m.body) continue;
    if (SYSTEEMRUIS.test(m.body)) continue;
    if (!echtNummer(matchPhone(m.fromPhone || senderPhoneFromText(m.body)))) continue;
    n++;
  }
  return n;
}

// Berichten-scherm geopend: markering bijwerken (stil, geen verversing elders).
app.post('/api/chats/seen', requireRole('admin', 'assistent'), (req, res) => {
  db().settings._chatsGezienOp = now();
  saveSoonQuiet();
  res.json({ ok: true });
});

// AI-vraagbaak: stel een vrije vraag over de opgeslagen WhatsApp/e-mail-berichten.
// Bv. "hoeveel omzet in de groep van Youssef?" of "wat is er met opdracht X gebeurd?".
app.post('/api/assistant/ask', requireRole('admin', 'assistent'), async (req, res) => {
  const question = (req.body?.question || '').trim();
  if (!question) return res.status(400).json({ error: 'Stel een vraag' });
  const group = (req.body?.group || '').toLowerCase().trim();
  const days = Number(req.body?.days) || 0;
  let msgs = db().messages.slice();
  if (days > 0) {
    const since = Date.now() - days * 86400000;
    msgs = msgs.filter((m) => new Date(m.receivedAt).getTime() >= since);
  }
  if (group) msgs = msgs.filter((m) => (m.group || '').toLowerCase().includes(group));
  // Neem de nieuwste tot 1500 en zet ze daarna chronologisch (oud->nieuw) voor de AI.
  msgs = msgs.sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)).slice(0, 1500).reverse();
  // DASHBOARD-CONTEXT: kaarten, facturen/offertes, klanten en cijfers meegeven, zodat
  // de assistent ook vragen als "welke offertes staan open?" of "vergelijk juni met
  // juli" kan beantwoorden — en die kan kruisen met wat er in de groepen is gezegd.
  const includeDash = req.body?.scope !== 'messages';
  const dashboard = includeDash ? buildDashboardContext({ metCijfers: geldMag(req) }) : '';
  const modelPref = req.body?.model === 'opus' ? 'claude-opus-5'
    : req.body?.model === 'sonnet' ? MODELLEN.analyse : '';
  // Gespreksgeheugen: de browser stuurt de vorige vragen+antwoorden van dit gesprek mee.
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
  try {
    const out = await askAssistant({ question, messages: msgs, companyProfile: getCompanyProfile(), dashboard, model: modelPref, history });
    logActivity(req.user.name, 'AI-vraagbaak', question.slice(0, 80));
    res.json({ ...out, dashboardIncluded: !!dashboard });
  } catch (err) {
    res.status(500).json({ error: 'Mislukt: ' + err.message });
  }
});

// Compacte tekstweergave van het hele dashboard voor de AI-assistent. Bewust
// compact (alleen wat nodig is om vragen te beantwoorden) zodat er ruimte
// overblijft voor het berichtenverkeer.
function buildDashboardContext({ metCijfers = true } = {}) {
  const maps = buildMaps();
  const labels = getStatusLabels();
  const eur = (n) => '€' + Number(n || 0).toFixed(2);
  const cName = (id) => (maps.customers.get(id) || {}).name || 'onbekend';
  const mName = (id) => (maps.monteurs.get(id) || {}).name || '';
  const orders = (db().orders || []).slice(-400);
  const kaarten = orders.map((o) => {
    const c = maps.customers.get(o.customerId) || {};
    const it = o.intake || {};
    return [
      `#${o.id.slice(-6)}`,
      `"${(o.title || '').slice(0, 60)}"`,
      `status=${labels[o.status] || o.status}`,
      `klant=${it.name || c.name || 'onbekend'}`,
      (it.address || c.address) ? `plaats=${String(it.address || c.address).slice(0, 40)}` : '',
      o.monteurId ? `monteur=${mName(o.monteurId)}` : '',
      o.appointmentAt ? `afspraak=${String(o.appointmentAt).replace('T', ' ').slice(0, 16)}` : '',
      o.price ? `prijs=${o.price}` : '',
      o.originGroup ? `bron=${String(o.originGroup).slice(0, 24)}` : '',
      `aangemaakt=${String(o.createdAt || '').slice(0, 10)}`,
      o.status === 'afgerond' && o.completedAt ? `afgerond=${String(o.completedAt).slice(0, 10)}` : '',
      (o.thread || []).length ? `berichten=${o.thread.length}` : '',
    ].filter(Boolean).join(' ');
  }).join('\n');
  const invs = (db().invoices || []).slice(-300).map((i) => [
    i.number || '(concept)',
    i.type === 'offerte' ? 'OFFERTE' : 'FACTUUR',
    `klant=${cName(i.customerId)}`,
    `bedrag=${eur(i.totalIncl)} (excl ${eur(i.totalExcl)})`,
    `status=${i.status}`,
    i.sentAt ? `verstuurd=${String(i.sentAt).slice(0, 10)}` : '',
    i.paidAt ? `betaald=${String(i.paidAt).slice(0, 10)}` : '',
  ].filter(Boolean).join(' ')).join('\n');
  // Cijfers van de lopende + vorige maand.
  const nu = new Date().toISOString().slice(0, 7);
  const vorige = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);
  const rap = (m) => { try { const r = monthReport(m, db().monteurs || []); return `${m}: omzet ${eur(r.income)}, kosten ${eur(r.expense)}, winst ${eur(r.profit)}`; } catch { return `${m}: n.v.t.`; } };
  const klanten = (db().customers || []).slice(-250)
    .map((c) => `${c.name || 'onbekend'}${c.phone ? ` tel=${c.phone}` : ''}${c.email ? ` mail=${c.email}` : ''}${c.address ? ` adres=${String(c.address).slice(0, 40)}` : ''}`).join('\n');
  return [
    `OPDRACHTKAARTEN (${orders.length} van ${(db().orders || []).length}):\n${kaarten || '(geen)'}`,
    `\nFACTUREN & OFFERTES (${(db().invoices || []).length}):\n${invs || '(geen)'}`,
    ...(metCijfers ? [`\nCIJFERS:\n${rap(nu)}\n${rap(vorige)}`] : []),
    `\nKLANTEN (${(db().customers || []).length} totaal, laatste ${Math.min(250, (db().customers || []).length)}):\n${klanten || '(geen)'}`,
  ].join('\n').slice(0, 120000);
}

// Lijst van WhatsApp-groepen die we kennen (voor het filter in de vraagbaak).
app.get('/api/assistant/groups', requireRole('admin', 'assistent'), (req, res) => {
  const groups = [...new Set(db().messages.map((m) => m.group).filter(Boolean))];
  res.json(groups);
});

// AI-dagcheck: vergelijkt alle berichten van vandaag met de aangemaakte opdrachten en
// meldt of er iets is gemist, wat opvalt (spoed/akkoord/wacht), en geeft een conclusie.
app.post('/api/assistant/daily-check', requireRole('admin', 'assistent'), async (req, res) => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const since = start.getTime();
  const msgs = db().messages.filter((m) => new Date(m.receivedAt).getTime() >= since);
  const orders = db().orders.filter((o) => new Date(o.createdAt).getTime() >= since);
  const labels = getStatusLabels();
  const orderSummary = orders.map((o) => {
    const c = db().customers.find((x) => x.id === o.customerId) || {};
    return `- ${o.title} | ${labels[o.status] || o.status} | klant: ${c.name || '?'} ${c.phone || ''}`;
  }).join('\n') || '(vandaag nog geen opdrachten aangemaakt)';
  const question = `Dit zijn ALLE binnengekomen berichten van vandaag (${msgs.length} stuks; staan hierboven). Hieronder de opdrachten die vandaag in het systeem zijn aangemaakt:\n${orderSummary}\n\nControleer als ervaren kantoorassistent van Keyservice:\n1) Is elke ECHTE klantaanvraag uit de berichten ook een opdracht geworden? Noem met naam de aanvragen die NIET als opdracht terug te vinden zijn (mogelijk gemist).\n2) Wat valt op? (spoed, een klant die AKKOORD geeft op een offerte, een klant die op antwoord wacht, dubbele/zelfde aanvragen).\n3) Korte eindconclusie: is alles netjes verwerkt of moet er iets nagekeken worden?\nWees concreet met namen en kort.`;
  try {
    const out = await askAssistant({ question, messages: msgs, companyProfile: getCompanyProfile() });
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: 'Mislukt: ' + err.message });
  }
});

// AI-statusscan: leest recente groepsberichten en stelt statuswijzigingen voor lopende
// opdrachten voor. Past zelf NIETS aan — geeft alleen voorstellen terug.
// De status-scan draait als ACHTERGROND-job op de server, zodat hij doorloopt
// ook als de gebruiker de app wegswipet. Het laatste resultaat wordt bewaard.
let _statusScan = { running: false, startedAt: null };

async function computeStatusScan(days) {
  const since = Date.now() - days * 86400000;
  // Welke kaarten legt de AI naast het dagrapport? Lopende kaarten, PLUS kaarten die
  // recent (7 dagen) op afgerond/geannuleerd zijn gezet — anders kan een verkeerd
  // toegepast voorstel nooit meer gecorrigeerd worden, want zo'n kaart viel uit beeld.
  const recentKlaar = Date.now() - 7 * 86400000;
  const active = db().orders
    .filter((o) => {
      if (o.archivedWeek) return false;
      if (!['afgerond', 'geannuleerd'].includes(o.status)) return true;
      const t = new Date(o.completedAt || o.updatedAt || 0).getTime();
      return t >= recentKlaar;
    })
    // NIEUWSTE EERST. Zonder sortering stond de lijst oudste-eerst en sneed de grens van
    // 300 precies de kaarten weg waar het rapport van gisteren over gaat.
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
    .map((o) => {
      const c = db().customers.find((x) => x.id === o.customerId) || {};
      // Eén DRS-regel voor het hele CRM (16 okt): de oude /whatsapp|groep|app/ zag ook
      // 1-op-1 WhatsApp-kaarten als DRS.
      const isDrs = isDrsOrder(o);
      // Het eigen verhaal van de kaart meegeven (gesprekshistorie + notities), want
      // het bewijs van de juiste status staat vaak ÓP de kaart, niet in losse berichten.
      // De EERSTE regel is de oorspronkelijke aanvraag (met adres en postcode) en gaat
      // ALTIJD mee — die schoof er bij lopende kaarten uit, waardoor er niets meer was
      // om een rapportregel op te matchen. Systeemnotities laten we weg: pure ruis.
      const echte = (o.thread || []).filter((t) => t.channel !== 'systeem');
      const gekozen = echte.length > 4 ? [echte[0], ...echte.slice(-3)] : echte;
      const thread = gekozen.map((t, i) =>
        `${i === 0 && echte.length > 4 ? 'AANVRAAG ' : ''}${t.outgoing ? 'wij' : 'klant'}: ${(t.body || '').replace(/\s+/g, ' ').slice(0, 200)}`);
      return {
        id: o.id, title: o.title, status: o.status, customer: c.name, phone: c.phone || '',
        // Het adres van DEZE aanvraag gaat vóór op het klantrecord: dat laatste bewaart
        // het eerste adres en klopt bij een tweede klus op een ander adres niet meer.
        address: (o.intake && o.intake.address) || c.address || '', isDrs,
        // Datums meesturen zodat de AI een rapportregel in de tijd kan plaatsen.
        createdAt: (o.createdAt || '').slice(0, 10),
        updatedAt: (o.updatedAt || '').slice(0, 10),
        appointmentAt: o.appointmentAt || '', price: o.price || '',
        notes: (o.notes || '').replace(/\s+/g, ' ').slice(0, 200),
        thread,
      };
    })
    .slice(0, 300);
  // Berichten kiezen: groepsberichten (monteursrapport + DRS) ALTIJD meenemen — dat is
  // het bewijs voor de statussen — aangevuld met recente losse chat/e-mail. Zo kan een
  // stortvloed aan klantberichten de dagrapporten nooit verdringen.
  const byDateDesc = (a, b) => new Date(b.receivedAt) - new Date(a.receivedAt);
  const inWindow = db().messages.filter((m) => m.receivedAt && new Date(m.receivedAt).getTime() >= since);
  const groupMsgs = inWindow.filter((m) => m.group).sort(byDateDesc);
  const otherMsgs = inWindow.filter((m) => !m.group).sort(byDateDesc);
  const msgs = [...groupMsgs.slice(0, 400), ...otherMsgs.slice(0, 400)].sort(byDateDesc).slice(0, 700);
  // Telling per bron, zodat de gebruiker ziet of de monteursrapporten überhaupt binnenkomen.
  // Een groep die bij een monteur hoort (waGroup) telt als monteursgroep — betrouwbaarder
  // dan het opdracht-groepen-filter (dat bij leeg alles als DRS zou tellen).
  const monteurGroups = db().monteurs.map((m) => String(m.waGroup || '').toLowerCase().trim()).filter(Boolean);
  const isMonteurGrp = (name) => { const n = String(name || '').toLowerCase().trim(); return monteurGroups.some((g) => n === g || n.includes(g) || g.includes(n)); };
  const sources = { monteur: 0, drs: 0, email: 0, overig: 0 };
  for (const m of inWindow) {
    if (m.group) { if (isMonteurGrp(m.group)) sources.monteur++; else if (isWhatsappOrderGroup(m.group)) sources.drs++; else sources.monteur++; }
    else if (m.channel === 'email') sources.email++;
    else sources.overig++;
  }
  const out = await suggestStatusChanges({ orders: active, messages: msgs, statuses: getStatuses(), companyProfile: getCompanyProfile(), monteurGroups: db().monteurs.map((m) => m.waGroup).filter(Boolean) });
  const labels = getStatusLabels();
  // De AI mag verwijzen met "#12" (volgnummer in de meegestuurde lijst) of het echte id.
  // Volgnummers zijn betrouwbaarder dan lange hex-ids (één verhaspeld teken = weggegooid
  // voorstel). Afgevallen voorstellen worden geteld en gemeld — nooit meer stil.
  let dropped = 0;
  const resolveOrder = (ref) => {
    const r = String(ref || '').trim();
    const num = r.match(/^#?(\d{1,3})$/);
    if (num) { const a = active[Number(num[1]) - 1]; if (a) return db().orders.find((o) => o.id === a.id); }
    return db().orders.find((o) => o.id === r);
  };
  const suggestions = (out.statusChanges || []).map((s) => {
    const order = resolveOrder(s.orderId);
    if (!order || !isValidStatus(s.suggestedStatus)) { dropped++; return null; }
    if (order.status === s.suggestedStatus) return null; // staat al goed — geen fout
    // DRS-opdracht naar afgerond terwijl er op dit adres kort geleden al een andere opdracht
    // als afgerond aan DRS is gemeld? Dan komt het "bewijs" waarschijnlijk uit ons eigen oude
    // rapport → waarschuwing en niet mee in "Alles toepassen" (audit 16 okt).
    let waarschuwing = '';
    if (s.suggestedStatus === 'afgerond' && isDrsOrder(order)) {
      const e = alAfgerondGemeldOpAdres(order);
      if (e) waarschuwing = `Let op: ${e.postcode} is op ${korteDatum(e.datum)} al als afgerond aan DRS gemeld bij "${String(e.titel).slice(0, 50)}". Is dit dezelfde klus, of echt een nieuwe die af is?`;
    }
    return {
      orderId: order.id, title: order.title,
      from: order.status, fromLabel: labels[order.status] || order.status,
      to: s.suggestedStatus, toLabel: labels[s.suggestedStatus] || s.suggestedStatus,
      reason: s.reason || '', evidence: s.evidence || '', ...(waarschuwing ? { waarschuwing } : {}),
    };
  }).filter(Boolean);
  const needsDrsUpdate = (out.needsDrsUpdate || []).map((s) => {
    const order = resolveOrder(s.orderId);
    if (!order) { dropped++; return null; }
    // Al gemeld aan DRS voor de huidige status (DRS-rapport, 16 okt)? Dan niet nogmaals
    // voorstellen — het vaste vinkje gaat vóór het AI-oordeel.
    const drsCat = catVanStatus(order.status);
    if (drsCat && order.drsGemeld && order.drsGemeld[drsCat]) return null;
    const c = db().customers.find((x) => x.id === order.customerId) || {};
    return {
      orderId: order.id, title: order.title,
      statusLabel: labels[order.status] || order.status,
      customer: c.name || '', address: c.address || '',
      reason: s.reason || '', suggestedText: s.suggestedText || '',
    };
  }).filter(Boolean);
  let note = out.note || '';
  if (dropped) note = `${note ? note + ' ' : ''}(${dropped} AI-voorstel(len) afgevallen wegens onherkenbaar kaart-id of ongeldige status.)`;
  console.log(`[statusscan] AI gaf ${(out.statusChanges || []).length} statusvoorstellen; ${suggestions.length} bruikbaar, ${dropped} afgevallen.`);
  return { at: now(), days, scanned: msgs.length, cards: active.length, sources, suggestions, needsDrsUpdate, engine: out.engine, note, rawSample: out.rawSample || '' };
}

async function runStatusScanJob(days) {
  if (_statusScan.running) return;
  _statusScan = { running: true, startedAt: now() };
  try {
    const result = await computeStatusScan(days);
    db().settings._lastStatusScan = result; // bewaren zodat het bij heropenen blijft staan
    save();
  } catch (e) {
    db().settings._lastStatusScan = { at: now(), days, error: e.message, suggestions: [], needsDrsUpdate: [] };
    save();
    console.error('[statusscan] mislukt:', e.message);
  } finally {
    _statusScan = { running: false, startedAt: null };
  }
}

// Scan starten (achtergrond) — keert meteen terug; resultaat komt later via /result.
app.post('/api/assistant/status-scan/start', requireRole('admin', 'assistent'), (req, res) => {
  const days = Number(req.body?.days) || 30;
  if (!_statusScan.running) runStatusScanJob(days); // niet awaiten: draait door
  res.json({ running: true, startedAt: _statusScan.startedAt || now() });
});

// Status + laatste resultaat ophalen (voor pollen én tonen bij heropenen).
app.get('/api/assistant/status-scan/result', requireRole('admin', 'assistent'), (req, res) => {
  // Al aan DRS gemeld (DRS-rapport, vinkje, of uit de groep) → niet meer in "Nog terugkoppelen"
  // tonen, ook niet uit een opgeslagen scan (audit 16 okt).
  const last = db().settings._lastStatusScan || null;
  const ordersById = new Map(db().orders.map((o) => [o.id, o]));
  const gefilterd = last && Array.isArray(last.needsDrsUpdate) ? { ...last, needsDrsUpdate: last.needsDrsUpdate.filter((t) => {
    const o = ordersById.get(t.orderId); const c = o && catVanStatus(o.status);
    return !(o && c && o.drsGemeld && o.drsGemeld[c]);
  }) } : last;
  res.json({ running: _statusScan.running, startedAt: _statusScan.startedAt, last: gefilterd });
});
// Markeer een toegepast/genegeerd voorstel op de laatste scan (blijft zo tot een nieuwe scan).
app.post('/api/assistant/status-scan/applied', requireRole('admin', 'assistent'), (req, res) => {
  const last = db().settings._lastStatusScan;
  if (!last) return res.json({ ok: true });
  const ids = Array.isArray(req.body?.orderIds) ? req.body.orderIds : (req.body?.orderId ? [req.body.orderId] : []);
  last.appliedIds = Array.from(new Set([...(last.appliedIds || []), ...ids.map(String)]));
  save();
  res.json({ ok: true, appliedIds: last.appliedIds });
});

// (Compat) directe synchrone scan — nog gebruikt door oudere clients.
app.post('/api/assistant/status-scan', requireRole('admin', 'assistent'), async (req, res) => {
  const days = Number(req.body?.days) || 30;
  try {
    const result = await computeStatusScan(days);
    db().settings._lastStatusScan = result; save();
    res.json({ suggestions: result.suggestions, needsDrsUpdate: result.needsDrsUpdate, engine: result.engine, note: result.note });
  } catch (err) {
    res.status(500).json({ error: 'Mislukt: ' + err.message });
  }
});

// Geheime token voor de iCal-feed (1x gegenereerd, in settings bewaard).
function getCalendarToken() {
  const s = db().settings;
  if (!s.calendarToken) { s.calendarToken = id('caltok'); save(); }
  return s.calendarToken;
}

// iCal-feed van alle afspraken — abonneer hierop in Google Agenda ("Via URL toevoegen").
// Google ververst periodiek, dus nieuwe/gewijzigde afspraken verschijnen vanzelf.
app.get('/api/calendar.ics', (req, res) => {
  if (!req.query.token || req.query.token !== getCalendarToken()) return res.status(401).send('Ongeldig of ontbrekend token');
  const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); // UTC voor DTSTAMP
  // Afspraaktijd is ingevoerd als lokale (NL) tijd zonder tijdzone. We geven 'm als
  // "floating" lokale tijd door (geen Z), zodat Google de tijd toont zoals ingevoerd.
  const local = (dtstr, addMin = 0) => {
    const m = String(dtstr).match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    d.setUTCMinutes(d.getUTCMinutes() + addMin);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00`;
  };
  const esc = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keyservice CRM//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Keyservice afspraken', 'X-WR-TIMEZONE:Europe/Amsterdam'];
  for (const o of db().orders) {
    if (!o.appointmentAt || o.archivedWeek || o.status === 'geannuleerd') continue;
    const ds = local(o.appointmentAt); if (!ds) continue;
    // Eindtijd: gebruik de opgegeven eindtijd als die ná de begintijd ligt, anders +1 uur.
    let de = o.appointmentEndAt ? local(o.appointmentEndAt) : null;
    if (!de || de <= ds) de = local(o.appointmentAt, 60);
    const c = db().customers.find((x) => x.id === o.customerId) || {};
    lines.push('BEGIN:VEVENT', `UID:${o.id}@keyservice-crm`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${ds}`, `DTEND:${de}`,
      `SUMMARY:${esc(o.title + (c.name ? ' - ' + c.name : ''))}`,
      `DESCRIPTION:${esc([c.phone ? 'Tel: ' + c.phone : '', o.description || ''].filter(Boolean).join('\n'))}`,
      `LOCATION:${esc(c.address || '')}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  res.set('Content-Type', 'text/calendar; charset=utf-8');
  res.send(lines.join('\r\n'));
});

// Agenda: alle (actieve) opdrachten met een afspraakdatum, voor de agenda-pagina.
// isDrs = afkomstig uit de DRS/opdracht-WhatsApp-groep (originGroup of WhatsApp-bron).
app.get('/api/agenda', requireAuth, (req, res) => {
  const labels = getStatusLabels();
  const maps = buildMaps();
  const items = db().orders
    .filter((o) => o.appointmentAt && !o.archivedWeek && !['geannuleerd'].includes(o.status))
    .filter((o) => req.user.role !== 'monteur' || (o.monteurId && o.monteurId === req.user.monteurId))
    .map((o) => {
      const c = maps.customers.get(o.customerId) || {};
      const m = maps.monteurs.get(o.monteurId) || null;
      // Eén DRS-regel voor het hele CRM (16 okt): de oude /whatsapp|groep|app/ zag ook
      // 1-op-1 WhatsApp-kaarten als DRS.
      const isDrs = isDrsOrder(o);
      return {
        id: o.id, title: o.title, at: o.appointmentAt, endAt: o.appointmentEndAt || null, status: o.status, statusLabel: labels[o.status] || o.status,
        customer: c.name || '', phone: c.phone || '', address: c.address || '',
        monteur: m ? m.name : '', monteurId: o.monteurId || null, source: o.source || '', isDrs,
      };
    })
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  res.json(items);
});

app.get('/api/stats', requireAuth, (req, res) => {
  // Monteur: alleen tellers over zijn EIGEN opdrachten, niets over de inbox of het
  // klantenbestand van het bedrijf (audit 20 nov 2026).
  if (req.user.role === 'monteur') {
    const eigen = (db().orders || []).filter((o) => canTouchOrder(req, o));
    const perStatus = {};
    getStatusKeys().forEach((k) => { perStatus[k] = eigen.filter((o) => o.status === k).length; });
    return res.json({ byStatus: perStatus, totalOrders: eigen.length, leads: 0, customers: 0, pendingReviews: 0, ai: { mode: aiMode(), handled: 0, approved: 0, corrected: 0, accuracy: null } });
  }
  const orders = db().orders;
  const byStatus = {};
  getStatusKeys().forEach((s) => { byStatus[s] = orders.filter((o) => o.status === s).length; });
  const reviews = db().reviews;
  const handled = reviews.filter((r) => ['approved', 'auto_approved', 'rejected'].includes(r.status));
  const approved = reviews.filter((r) => ['approved', 'auto_approved'].includes(r.status));
  const corrected = approved.filter((r) => r.correctedStatus).length;
  res.json({
    byStatus,
    totalOrders: orders.length,
    leads: db().customers.filter((c) => c.type === 'lead').length,
    customers: db().customers.filter((c) => c.type !== 'lead').length,
    pendingReviews: reviews.filter((r) => r.status === 'pending').length,
    ai: {
      mode: aiMode(),
      handled: handled.length,
      approved: approved.length,
      corrected,
      accuracy: approved.length ? Math.round(((approved.length - corrected) / approved.length) * 100) : null,
    },
  });
});

// Snel statusoverzicht ("scan"): wie heeft gereageerd, wie wacht op ons, enz.
// Alleen kantoor (audit 18 aug): de scan toont titels + klanten van ÁLLE opdrachten
// — voor een monteur lekte dat de hele bedrijfspijplijn.
app.get('/api/digest', requireRole('admin', 'assistent'), (req, res) => {
  const active = db().orders.filter((o) => !o.archivedWeek);
  const labels = getStatusLabels();
  const byStatus = {};
  getStatusKeys().forEach((k) => { byStatus[k] = { label: labels[k], count: 0 }; });
  active.forEach((o) => { if (byStatus[o.status]) byStatus[o.status].count++; });

  const customerReplied = active.filter((o) => o.customerReplied)
    .map((o) => ({ id: o.id, title: o.title, customer: (db().customers.find((c) => c.id === o.customerId) || {}).name }));
  // WhatsApp/DRS/Raf Breda-opdrachten komen via de groep binnen en worden via de
  // status-scan/monteur-flow afgehandeld — die horen NIET in "Nog niet bekeken".
  // Die lijst is alleen voor opdrachten die een mens echt moet openen (e-mail/website/tel).
  const isWhatsappOrder = (o) => {
    const src = (o.source || '').toLowerCase();
    return (o.originGroup && isWhatsappOrderGroup(o.originGroup)) || /whats\s?app|drs|raf breda|groep/.test(src);
  };
  const neverOpened = active.filter((o) => !o.openedAt && !isWhatsappOrder(o))
    .map((o) => ({ id: o.id, title: o.title }));
  // Wacht op ons antwoord: offerte-fase of open, nog geen antwoord gestuurd.
  // NIET tonen als: al naar de monteur gestuurd (die belt de klant), of als er een
  // notitie staat dat het contact al via WhatsApp loopt.
  const viaWhatsappNote = (o) => /whats\s?app/i.test(o.notes || '');
  const awaitingReply = active.filter((o) =>
    !o.lastReplyAt &&
    !o.sentToMonteur &&
    !viaWhatsappNote(o) &&
    ['open', firstStatusKey(), 'offerte_verzonden'].includes(o.status))
    .map((o) => ({ id: o.id, title: o.title }));
  // Lang stil: geen update in 5+ dagen, niet afgerond/geannuleerd.
  const fiveDays = Date.now() - 5 * 86400000;
  const stale = active.filter((o) => !['afgerond', 'geannuleerd'].includes(o.status) && new Date(o.updatedAt).getTime() < fiveDays)
    .map((o) => ({ id: o.id, title: o.title, since: o.updatedAt }));

  const custName = (o) => (db().customers.find((c) => c.id === o.customerId) || {}).name;
  // Afspraken: vandaag, en deze kalenderweek (maandag t/m zondag).
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  const endToday = startToday.getTime() + 86400000;
  const wk = weekBounds();
  const apptList = active
    .filter((o) => o.appointmentAt && !['afgerond', 'geannuleerd'].includes(o.status))
    .map((o) => ({ id: o.id, title: o.title, customer: custName(o), at: o.appointmentAt, t: new Date(o.appointmentAt).getTime() }))
    .filter((a) => !isNaN(a.t))
    .sort((a, b) => a.t - b.t);
  const todayAppointments = apptList.filter((a) => a.t >= startToday.getTime() && a.t < endToday);
  const weekAppointments = apptList.filter((a) => a.t >= wk.start && a.t < wk.end);
  // Offertes die blijven liggen: verzonden, 3+ dagen geen reactie van de klant.
  const threeDays = Date.now() - 3 * 86400000;
  const staleQuotes = active
    .filter((o) => o.status === 'offerte_verzonden' && !o.customerReplied && new Date(o.updatedAt).getTime() < threeDays)
    .map((o) => ({ id: o.id, title: o.title, customer: custName(o), since: o.updatedAt }));

  res.json({
    total: active.length,
    byStatus,
    customerReplied, neverOpened, awaitingReply, stale,
    todayAppointments, weekAppointments, staleQuotes,
    pendingReviews: pulseTellers().pendingReviews,
  });
});

// Prijsveld ("740", "€ 740,-", "1.250,50") -> getal in euro's. 0 als onleesbaar.
function parsePrice(str) {
  let s = String(str || '').replace(/[^\d.,]/g, '');
  if (!s) return 0;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, ''); // 1.250 -> 1250
  s = s.replace(',', '.');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

// Weekrapport: aantallen, omzet en conversie per monteur (maandag t/m zondag).
// ?offset=0 is deze week, 1 = vorige week, enz.
app.get('/api/report/week', requireRole('admin', 'assistent'), (req, res) => {
  const offset = Math.max(0, Math.min(52, Number(req.query.offset) || 0));
  const ref = new Date(Date.now() - offset * 7 * 86400000);
  const wk = weekBounds(ref);
  const inWeek = (d) => { const t = new Date(d).getTime(); return !isNaN(t) && t >= wk.start && t < wk.end; };

  const monteurMap = new Map(db().monteurs.map((m) => [m.id, { id: m.id, name: m.name, afgerond: 0, omzet: 0, zonderBedrag: 0, afspraken: 0, actief: 0 }]));
  const none = { id: '', name: 'Geen monteur', afgerond: 0, omzet: 0, zonderBedrag: 0, afspraken: 0, actief: 0 };
  // Omzet = factuur van de opdracht (excl. btw), anders het prijsveld (26 sep 2026).
  // Vroeger ALLEEN het prijsveld → wie factureert maar het prijsveld leeg laat stond op €0.
  const invByOrder = factuurPerOpdracht();

  let newOrders = 0, doneCount = 0, cancelCount = 0, omzet = 0, apptCount = 0, zonderBedrag = 0;
  for (const o of db().orders) {
    const row = monteurMap.get(o.monteurId) || none;
    if (inWeek(o.createdAt)) newOrders++;
    if (o.appointmentAt && inWeek(o.appointmentAt)) { apptCount++; row.afspraken++; }
    const doneAt = o.completedAt || (o.status === 'afgerond' ? o.updatedAt : null);
    if (o.status === 'afgerond' && doneAt && inWeek(doneAt)) {
      doneCount++; row.afgerond++;
      const p = omzetVan(o, invByOrder);
      omzet += p; row.omzet += p;
      if (!(p > 0)) { zonderBedrag++; row.zonderBedrag++; }
    }
    if (o.status === 'geannuleerd' && inWeek(o.cancelledAt || o.updatedAt)) cancelCount++;
    if (!o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status) && o.monteurId && monteurMap.has(o.monteurId)) {
      monteurMap.get(o.monteurId).actief++;
    }
  }
  // Alleen échte aanvragen: geklets ("Overige") en afgewezen berichten tellen niet mee
  // (2 okt 2026) — zelfde regel als het CEO-rapport (weeklyReportData).
  const aanvragen = db().reviews.filter((r) => inWeek(r.createdAt) && !['rejected', 'overige'].includes(r.status)).length;
  const perMonteur = [...monteurMap.values(), ...(none.afgerond || none.afspraken || none.omzet ? [none] : [])]
    .map((m) => ({ ...m, omzet: Math.round(m.omzet * 100) / 100 }))
    .sort((a, b) => b.omzet - a.omzet || b.afgerond - a.afgerond);
  res.json({
    weekStart: new Date(wk.start).toISOString(), weekEnd: new Date(wk.end).toISOString(),
    aanvragen, newOrders, apptCount, doneCount, cancelCount,
    // Omzet alleen met het recht "cijfers" (23 nov 2026): anders gaan de bedragen niet mee.
    ...(geldMag(req) ? { zonderBedrag, omzet: Math.round(omzet * 100) / 100, perMonteur }
      : { zonderGeld: true, perMonteur: perMonteur.map(({ omzet: _o, zonderBedrag: _z, ...rest }) => rest) }),
    conversie: newOrders ? Math.round((doneCount / newOrders) * 100) : null,
  });
});

// Abonnementen-overzicht + (geschat) AI-verbruik via dit dashboard.
app.get('/api/subscriptions', requirePerm('system'), (req, res) => {
  res.json({
    usage: usageSummary(),
    services: [
      {
        name: 'Render (hosting)', what: 'Draait het CRM-dashboard online',
        cost: '± €7 / maand (Starter + schijf)', manageUrl: 'https://dashboard.render.com',
        note: 'Verbruik/facturen zie je in het Render-dashboard.',
      },
      {
        name: 'Claude API (Anthropic Console)', what: 'Slimme AI-categorisatie & concepten',
        cost: 'Betaal per gebruik (zie schatting hiernaast)', manageUrl: 'https://console.anthropic.com/settings/usage',
        note: 'Officieel verbruik/tegoed staat in de Console. Los van je Claude Pro-abo.',
      },
      {
        name: 'TransIP (e-mail & website)', what: 'Mailboxen, domein en website-hosting',
        cost: 'Volgens je TransIP-abonnement', manageUrl: 'https://www.transip.nl/cp/',
        note: 'Facturen/verbruik beheer je in het TransIP-controlepaneel.',
      },
      {
        name: 'WhatsApp-bridge (VPS)', what: 'Stuurt WhatsApp-groepen/1-op-1 door (optioneel)',
        cost: '± €4–5 / maand (indien in gebruik)', manageUrl: '',
        note: 'Alleen nodig als je de onofficiële WhatsApp-koppeling draait.',
      },
    ],
  });
});

// Systeem-gezondheidscheck (laatste resultaat of nu uitvoeren met ?run=1)
app.get('/api/health', requirePerm('system'), async (req, res) => {
  if (req.query.run === '1' || !lastHealth()) {
    try { return res.json(await runHealthCheck()); }
    catch (e) { return res.status(500).json({ error: e.message }); }
  }
  res.json(lastHealth());
});

app.get('/api/activity', requireRole('admin', 'assistent'), (req, res) => {
  res.json(db().activity.slice(0, 100));
});

// ---------- Bijlagen (alleen voor ingelogde gebruikers) ----------
// Bijlages: ingelogde gebruikers, ÓF de bridge met het ingest-token (die haalt
// aangevinkte foto's op om ze naar de monteur-groep te sturen), ÓF een ONDERTEKENDE
// klant-link (7 aug 2026): ?sig=HMAC(bestandsnaam). Daarmee kan een klant een
// factuur-PDF openen via een link in een WhatsApp-bericht, zonder in te loggen en
// zonder dat het ingest-token in de link staat. De handtekening hoort bij precies
// één bestand (raden van andere bestandsnamen levert niets op) en de namen zelf
// zijn al willekeurig.
const uploadSig = (file) => crypto.createHmac('sha256', LINK_SECRET())
  .update(String(file)).digest('hex').slice(0, 32);
const allowUploadAccess = (req, res, next) => {
  const tok = req.headers['x-ingest-token'] || req.query.token;
  if (tok && process.env.INGEST_TOKEN && tok === process.env.INGEST_TOKEN) return next();
  const sig = String(req.query.sig || '');
  if (sig) {
    const goed = Buffer.from(uploadSig(req.params.file));
    const gegeven = Buffer.from(sig);
    if (gegeven.length === goed.length && crypto.timingSafeEqual(gegeven, goed)) return next();
  }
  return requireAuth(req, res, next);
};
app.get('/uploads/:file', allowUploadAccess, (req, res) => {
  if (!/^att_[a-zA-Z0-9_.]+$/.test(req.params.file)) return res.status(400).end();
  // Veilig serveren: een klant kan via e-mail/WhatsApp een bijlage sturen. Alleen
  // afbeeldingen/PDF's tonen we inline (voor de fotoviewer); al het andere (bv. .html
  // of .svg met verborgen script) wordt geforceerd gedownload i.p.v. uitgevoerd in
  // onze eigen origin. nosniff voorkomt dat de browser het type zelf herinterpreteert.
  const ext = (req.params.file.split('.').pop() || '').toLowerCase();
  // Video's en spraakberichten (WhatsApp) spelen gewoon af in de browser; alleen
  // actieve inhoud (html/svg met script) blijft geforceerd downloaden.
  const inlineOk = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf',
    'mp4', 'mov', 'webm', 'm4v', '3gp', 'mkv',
    'mp3', 'm4a', 'aac', 'ogg', 'oga', 'opus', 'wav', 'amr'].includes(ext);
  res.set('X-Content-Type-Options', 'nosniff');
  if (!inlineOk) res.set('Content-Disposition', `attachment; filename="${req.params.file}"`);
  if (ext === 'mov') res.type('video/quicktime');
  if (ext === 'opus' || ext === 'oga') res.type('audio/ogg');
  if (ext === 'amr') res.type('audio/amr');
  res.sendFile(path.join(UPLOAD_DIR, req.params.file));
});

// ---------- Statische bestanden / frontend ----------
app.get('/', (req, res) => {
  const f = path.join(PUBLIC_DIR, req.user ? 'index.html' : 'login.html');
  if (!wilGzip(req) || req.headers.range) return res.sendFile(f);
  stuurGzipBestand(req, res, f).then((klaar) => { if (!klaar) res.sendFile(f); }).catch(() => { if (!res.headersSent) res.sendFile(f); });
});
// OPENBAAR STATUSADRES (audit E1, 23 nov 2026). Alle bewaking draaide ín het CRM: lag het
// CRM zelf plat, dan lag de bewaking ook plat en merkte niemand het. Dit adres is bedoeld
// voor een bewakingsdienst van buiten, die elke minuut kijkt en de eigenaar waarschuwt.
// Het geeft ALLEEN ja/nee en leeftijden terug — geen namen, geen aantallen, geen tekst.
// 200 zolang de server leeft en de database schrijft; 503 als opslaan mislukt. Het woord
// "aandacht" in het antwoord betekent: een koppeling werkt niet (voor een trefwoord-alarm).
// ALLE KOPPELINGEN IN ÉÉN OOGOPSLAG (24 nov 2026): werkt het, wanneer kwam er voor het laatst
// iets binnen, en wat moet je doen. Kantoor mag dit zien (de assistente merkt een storing
// het eerst). Geen sleutels, adressen of wachtwoorden in het antwoord.
app.get('/api/koppelingen/status', requireRole('admin', 'assistent'), (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(koppelingenOverzicht());
});

app.get('/status', (req, res) => {
  const h = lastHealth();
  const minSinds = (iso) => (iso ? Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)) : null);
  const brugMin = minSinds(db().settings.whatsappLastSeen);
  const onderdelen = {
    database: h ? !!(h.database && h.database.ok) : null,
    mailOntvangen: h ? !!(h.imap && h.imap.ok) : null,
    mailVersturen: h ? !!(h.smtp && h.smtp.ok) : null,
    ai: h ? !!(h.ai && h.ai.ok) : null,
    whatsappBrug: TEST || brugMin === null ? null : brugMin <= 3,
    // Werkgeheugen (2 dec 2026): ja zolang er minder dan 85% in gebruik is. Nee maakt de
    // status "aandacht" (nooit 503): de server werkt nog, maar herstart zichzelf als het vol is.
    geheugen: (() => { try { return geheugenOordeel(geheugenStand()).stand !== 'fout'; } catch { return null; } })(),
  };
  const aandacht = Object.values(onderdelen).some((v) => v === false);
  res.set('Cache-Control', 'no-store');
  res.status(onderdelen.database === false ? 503 : 200).json({
    status: aandacht ? 'aandacht' : 'goed', omgeving: TEST ? 'test' : 'productie',
    gestartMinutenGeleden: Math.round(process.uptime() / 60),
    laatsteControleMinutenGeleden: h ? minSinds(h.at) : null,
    brugMinutenStil: TEST ? null : brugMin, onderdelen,
  });
});

// Tekstbestanden (app.js 517 KB, styles.css 94 KB…) gecomprimeerd uit een cache
// (28 sep 2026, audit pc-browser#14); al het andere via express.static zoals altijd.
app.use(statischeCompressie(PUBLIC_DIR));
app.use(express.static(PUBLIC_DIR));
// Afsluitende foutafhandelaar: ALTIJD JSON (het scherm toonde anders "Er ging iets
// mis" op een HTML-foutpagina), mét de echte reden in het logboek van de server.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  console.error(`[route-fout] ${req.method} ${req.path}:`, err?.message || err);
  res.status(err?.status || 500).json({ error: err?.status === 413 ? 'Bestand te groot.' : `Er ging iets mis op de server: ${String(err?.message || 'onbekende fout').slice(0, 160)}` });
});

app.listen(PORT, () => {
  console.log(`\n  Keyservice CRM draait op  http://localhost:${PORT}`);
  console.log(`  AI-modus: ${aiMode() === 'ai' ? 'AI (Claude)' : 'DEMO (regels)'}`);
  console.log(`  E-mail versturen (SMTP): ${smtpConfigured() ? 'actief' : 'niet geconfigureerd'}`);
  // Eenmalige veilige opruiming: bestaande dubbele foto's (zelfde inhoud) op kaarten
  // en berichten ontdubbelen — alleen dubbele verwijzingen weg, bestanden blijven staan.
  try {
    if (!db().settings._attDedupV1) {
      let removed = 0;
      for (const o of db().orders || []) {
        if (o.attachments) { const r = dedupeListEntries(o.attachments); o.attachments = r.list; removed += r.removed; }
        for (const t of o.thread || []) if (t.attachments) { const r = dedupeListEntries(t.attachments); t.attachments = r.list; removed += r.removed; }
      }
      for (const m of db().messages || []) if (m.attachments) { const r = dedupeListEntries(m.attachments); m.attachments = r.list; removed += r.removed; }
      db().settings._attDedupV1 = true;
      if (removed) console.log(`[bijlage-dedup] ${removed} dubbele foto-verwijzing(en) opgeruimd`);
      save();
    }
  } catch (e) { console.error('[bijlage-dedup]', e.message); }
  // Oude opschoon-instelling (alleen enabled+days, van vóór 20 sep) had een andere
  // betekenis (alleen afgehandeld, na 365 d). Eén keer omzetten naar de nieuwe
  // standaard (om de 3 d; afgehandeld na 3 d; alles ouder dan 30 d) — wens eigenaar.
  try {
    const ac = db().settings.attachmentCleanup;
    if (ac && ac.doneDays === undefined) { db().settings.attachmentCleanup = { ...DEFAULT_ATTACHMENT_CLEANUP, enabled: ac.enabled !== false }; save(); console.log('[bijlage-opschoning] instelling omgezet naar nieuwe standaard (3/3/30)'); }
  } catch (e) { console.error('[bijlage-opschoning] omzetten:', e.message); }
  // HASH-INDEX vullen (16 sep 2026): zo hergebruikt saveBuffer een bestaand bestand
  // voor een identieke foto i.p.v. nogmaals wegschrijven. Daarna, uitgesteld (de
  // server moet eerst bereikbaar zijn), ÉÉN keer alle bestaande dubbele bestanden op
  // schijf samenvoegen — verwijzingen worden herschreven, nooit weggehaald.
  try { registerAttachmentFiles(alleBijlageVerwijzingen()); } catch (e) { console.error('[hash-index]', e.message); }
  if (!db().settings._attDiskDedupV1) {
    setTimeout(async () => {
      try {
        // Hashes van oude bijlages (van vóór 27 jul) eerst ASYNCHROON aanvullen, één
        // bestand per beurt — anders blokkeert 800 MB inlezen de server seconden lang.
        const alle = alleBijlageVerwijzingen();
        const gezien = new Map();
        for (const a of alle) {
          if (a.hash || !a.file) continue;
          if (gezien.has(a.file)) { a.hash = gezien.get(a.file); continue; }
          try {
            const buf = await fs.promises.readFile(path.join(UPLOAD_DIR, a.file));
            a.hash = crypto.createHash('sha256').update(buf).digest('hex');
            if (!a.size) a.size = buf.length;
            gezien.set(a.file, a.hash);
          } catch { /* bestand weg — ontdubbelOpSchijf telt 'm als zonderBestand */ }
          await new Promise((r) => setImmediate(r));
        }
        const d = ontdubbelOpSchijf(alle);
        db().settings._attDiskDedupV1 = true;
        void db().orders; void db().trash; void db().messages; void db().taken;
        console.log(`[bijlage-schijf] ${d.bestanden} bestand(en), ${d.dubbeleBestanden} dubbel(e) samengevoegd, ${(d.vrijgemaakt / 1048576).toFixed(1)} MB vrijgemaakt, ${d.zonderBestand} verwijzing(en) zonder bestand`);
        if (d.dubbeleBestanden) logActivity('systeem', 'bijlages ontdubbeld op schijf', `${d.dubbeleBestanden} dubbel(e) bestand(en) samengevoegd, ${(d.vrijgemaakt / 1048576).toFixed(1)} MB vrijgemaakt`);
        save();
      } catch (e) { console.error('[bijlage-schijf]', e.message); }
    }, 20000);
  }
  // Eenmalige opschoning: NEP-correcties uit het AI-feedback-geheugen. Door een
  // vergelijkingsfout telde élke gewone goedkeuring als "mens koos nieuw"-correctie
  // (honderden stuks) — dat vervuilde de leervoorbeelden die naar de AI meegaan én
  // maakte de "juist ingedeeld"-statistiek onzin. Echte correcties (mens koos een
  // andere kolom) blijven volledig staan.
  try {
    if (!db().settings._fbNoiseV1) {
      const before = (db().feedback || []).length;
      db().feedback = (db().feedback || []).filter((f) => !(f.type === 'correction' && f.shouldBe === 'nieuw'));
      const removed = before - db().feedback.length;
      // Ook de reviews-teller herstellen: "correctie naar nieuw" was nooit een echte correctie.
      let fixedReviews = 0;
      for (const r of db().reviews || []) {
        if (r.correctedStatus === 'nieuw') { r.correctedStatus = null; fixedReviews++; }
      }
      db().settings._fbNoiseV1 = true;
      if (removed || fixedReviews) logActivity('systeem', 'AI-leerdata opgeschoond', `${removed} nep-correcties verwijderd, ${fixedReviews} statistiek-vlaggen hersteld`);
      save();
    }
  } catch (e) { console.error('[feedback-opschoning]', e.message); }
  // Eenmalige heling: in de herinnering-sjabloon stond het woord "morgen" hard
  // ingetypt — klopte alleen als de herinnering precies een dag vooraf ging. Bij een
  // zelfde-dag-afspraak kreeg de klant dus "morgen" terwijl het vandaag was
  // (Scheepers-casus 28 jul). Het woord wordt vervangen door de variabele {dag},
  // die per bericht "vandaag"/"morgen"/"overmorgen"/dagnaam invult.
  try {
    if (!db().settings._apptDagV1) {
      const a = db().settings.appointmentMsg;
      if (a && a.reminderBody && /\b(morgen|vandaag)\b/i.test(a.reminderBody) && !a.reminderBody.includes('{dag}')) {
        a.reminderBody = a.reminderBody.replace(/\b(?:morgen|vandaag)\b/gi, '{dag}');
        logActivity('systeem', 'herinnering-sjabloon geheeld', '"morgen" vervangen door {dag} (klopt nu op elke dag)');
      }
      db().settings._apptDagV1 = true;
      save();
    }
  } catch (e) { console.error('[sjabloon-heling]', e.message); }
  // Storing-herstel in vaste volgorde: eerst "groep <id>" → echte naam helen (bron-chip
  // klopt weer, ook op bestaande kaarten), dan mislukte groeps-berichten opnieuw in de
  // wachtrij, dan gemiste opdrachten alsnog automatisch naar de monteur.
  healGroupIdNames();
  // De starttaken zijn de eigen lijst van de eigenaar — nooit op de testomgeving.
  if (TEST) db().settings._takenSeedV1 = db().settings._takenSeedV1 || now();
  try { seedTaken(); } catch (e) { console.error('[taken] starttaken:', e.message); }
  requeueRecentFailedGroupItems();
  maybeCatchUpDispatch();
  startEmailPoller();
  startWeeklyArchiver();
  startHealthMonitor();
  startGeheugenMeting(); // elke minuut het werkgeheugen meten (alleen in het geheugen)
  startBackups();
  startFollowUps();
  startBackupMail();
  startAutomations({ runStatusScan: runStatusScanJob });
  // DRS-rapport (16 okt): eenmalig bestaande opdrachten + rapporten uit de groep inlezen, en
  // elke 5 min kijken of de avondherinnering ("nog te melden") verschuldigd is.
  try { drsStartMigratie(); } catch (e) { console.error('[drs-rapport] start:', e.message); }
  // 24 okt 2026: Offerte en Afspraken eenmalig bij de kopjes (labels op het bord).
  try { drsKopjesMigratie(); } catch (e) { console.error('[drs-rapport] kopjes:', e.message); }
  setInterval(() => { runDrsHerinnering().catch((e) => console.error('[drs-rapport] herinnering:', e.message)); }, 5 * 60 * 1000);
  // Campagnes: elke minuut een paar mails van de campagne die loopt (alleen na een klik van een mens gestart).
  setInterval(() => { campagnes.runCampagnes().catch((e) => console.error('[campagnes]', e.message)); }, 60 * 1000);
  // Jaarlijkse onderhoudsherinnering: één keer per maand een CONCEPT klaarzetten (overdag).
  // Er wordt niets verstuurd; kantoor krijgt een melding dat er iets klaarstaat om na te lezen.
  const onderhoudRonde = () => {
    try {
      const uur = Number(new Intl.DateTimeFormat('nl-NL', { hour: 'numeric', hour12: false, timeZone: 'Europe/Amsterdam' }).format(new Date()));
      if (uur < 8 || uur >= 18) return;
      const r = campagnes.maakOnderhoudConcept();
      if (r && r.concept) sendPush({ title: 'Campagne staat klaar om na te lezen', body: `${r.aantal} klanten zijn toe aan onderhoud van hun schuifpui. Er gaat niets uit zonder jouw klik.`, url: '/', tag: 'campagne-onderhoud' }).catch(() => {});
    } catch (e) { console.error('[campagne-onderhoud]', e.message); }
  };
  setTimeout(() => { akkoordInhaalslag().catch((e) => console.error('[akkoord-inhaal]', e.message)); }, 15 * 1000);
  // EENMALIG (28 nov 2026): lopende opdrachten krijgen alsnog de foto's die hun klant los had
  // geappt voordat de opdracht bestond (stonden wel in Berichten, niet in de opdracht).
  // Eerst een back-up (terugzetten: Instellingen → Systeem & back-ups → Back-up terugzetten).
  setTimeout(async () => {
    if (db().settings._losseFotosV1) return;
    try { await backupNowAsync('voor foto-inhaalslag'); } catch (e) { console.error('[fotos-inhaal] back-up', e.message); }
    try { losseFotosInhaalslag(); } catch (e) { console.error('[fotos-inhaal]', e.message); }
  }, 25 * 1000);
  setTimeout(onderhoudRonde, 90 * 1000);
  setInterval(onderhoudRonde, 60 * 60 * 1000);
  // Officiële WhatsApp (uitgaand, klant-DM). Doet niets zolang de koppeling uit staat.
  // EENMALIG (27 nov 2026): de officiële route is de enige weg naar klanten, dus hij gaat aan
  // waar hij is ingesteld — ook als de oude schakelaar nog uit stond. Daarna is "uit" een
  // bewuste keuze van de beheerder (noodknop) en blijft die staan.
  if (!db().settings._waOfficieelV1) {
    const stondUit = cloudConfigured() && db().settings.whatsappCloudSend === false;
    if (cloudConfigured()) db().settings.whatsappCloudSend = true;
    else delete db().settings.whatsappCloudSend;
    db().settings._waOfficieelV1 = now();
    if (stondUit) logActivity('systeem', 'officiële WhatsApp aangezet', 'klantberichten gaan voortaan alleen via het officiële nummer');
    saveSoon();
  }
  // ONTVANGSTBEVESTIGING VIA WHATSAPP AAN (1 dec 2026, wens eigenaar: "iedereen die een
  // aanvraag doet moet hetzelfde bericht ook via de officiële WhatsApp krijgen"). Eenmalig op
  // de live-site (met de officiële koppeling); daarna is uit een bewuste keuze en blijft staan.
  // Niet in de testomgeving of de tests (daar blijft de standaard: uit).
  if (!db().settings._waBevestigingAanV1) {
    db().settings._waBevestigingAanV1 = now();
    if (cloudConfigured() && !TEST && !demoLoginToegestaan()) {
      const ar = db().settings.autoReply || (db().settings.autoReply = {});
      if (!ar.whatsappEnabled) {
        ar.whatsappEnabled = true;
        logActivity('systeem', 'ontvangstbevestiging via WhatsApp aangezet', 'elke nieuwe aanvraag krijgt de bevestiging ook via de officiële WhatsApp');
      }
    }
    saveSoon();
  }
  setInterval(() => { runCloudOutbox().catch((e) => console.error('[wa-cloud]', e.message)); }, 20 * 1000);
  // Wachtrij-onderhoud: vervallen, ongeldig nummer, verouderde "wacht op bevestiging".
  outboxOnderhoud();
  setInterval(outboxOnderhoud, 5 * 60 * 1000);
  // Schijfruimte in de gaten houden (alarm bij <500 MB vrij, max 1x/dag).
  setTimeout(schijfBewaking, 30000);
  setInterval(schijfBewaking, 6 * 60 * 60 * 1000);
  // Zelftest bij het opstarten: controleert token/nummer én repareert automatisch het
  // ontvangst-abonnement (subscribed_apps) — dan hoeft niemand daarvoor op een knop te
  // drukken en herstelt elke deploy de koppeling vanzelf.
  if (cloudConfigured()) {
    cloudSelftest().then((r) => console.log('[wa-cloud] zelftest bij start:', r.uitleg || JSON.stringify(r)))
      .catch((e) => console.error('[wa-cloud] zelftest bij start mislukt:', e.message));
  }
  if (cloudConfigured()) console.log(`  Officiële WhatsApp (Meta): ingesteld — versturen staat ${cloudSendAan() ? 'AAN' : 'UIT'}`);
  if (TEST) {
    console.log('  TESTOMGEVING: alle koppelingen staan uit (mail, WhatsApp, Google, AI). Alleen verzonnen gegevens.');
    vulTestdata(PORT).catch((e) => console.error('[testdata]', e.message));
  }
  console.log('');
});
