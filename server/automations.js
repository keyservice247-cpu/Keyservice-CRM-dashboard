// Automatiseringen rond de opdracht-lus: terugkoppeling via de controle-groep,
// afspraakbevestiging + herinnering naar de klant, review-verzoek na afronding,
// snooze-herinneringen, uitval-alarm (bridge/e-mail/AI) en de nachtelijke statusscan.
import { db, id, now, save, saveSoon, logActivity, diskFreeMB, noodOpruimronde, saveFailure } from './db.js';
import { TEST } from './omgeving.js';
import { isDrsOrder } from './drs-rapport.js';
import { merkVan, merkVanFactuur, merkNaam, reviewLinkVoor } from './merk.js';
import { koppelingenOverzicht, koppelAlarmen, geheugenAlarm } from './koppelingen.js';
import { geheugenStand } from './geheugen.js';
import {
  getTerugkoppeling, getAppointmentMsg, getReviewRequest, getEmailSignature,
  getStatusLabels, isWhatsappOrderGroup, getBackupMail, groupIdForName,
  getAttachmentCleanup, getMorningBriefing, getCrmAlerts, getCompanyProfile,
  getWeeklyAiCheck, whatsappAutoAan } from './settings.js';
import { morningInsight, askAssistant, dayOverview, MODELLEN } from './ai/categorizer.js';
import { syncOrderToGoogle, isConnected as googleIsConnected, calendarAlarmDecision, testingModusVermoeden } from './google.js';
import { deleteFile } from './storage.js';
import { verwijderBestandenAlsOngebruikt } from './bijlagen.js';

// Afspraaktijden op TIJDSTIP vergelijken, niet op tekst (de kaart-modal kapt af op
// 16 tekens). Gedeeld door bevestiging, herinnering en ochtendbriefing (audit 16 sep).
export const zelfdeTijd = (a, b) => !!(a && b) && new Date(a).getTime() === new Date(b).getTime();
import { getInvoiceSettings, sendInvoiceReminder, sendQuoteFollowup, offerteOpvolgingBlokkade, OFFERTE_OPVOLGING_MAX } from './invoices.js';
import { klantvriendelijkMoment, nlDag } from './tijdvenster.js';
import { sendMail, smtpConfigured } from './connectors/email-smtp.js';
import { sendPush } from './push.js';
import { lastHealth } from './health.js';
import { getFinanceSettings, weeklyReportData, bookRecurringDue, runFinanceAutoSync } from './finance.js';
import { checkMailboxQuota } from './connectors/email-imap.js';
import { queueCrmWhatsappAlert } from './pipeline.js';
import { onbeantwoordeGesprekken } from './gesprekken.js';
import { conversieData, maakConversieBriefing } from './conversie.js';

const custOf = (o) => db().customers.find((c) => c.id === o.customerId) || {};
// Contact voor berichten over DÉZE opdracht (audit 3 okt 2026, WET 3): het nummer/adres
// uit de aanvraag (order.intake) gaat vóór het klantrecord — anders kreeg een klant die
// vanaf een nieuw 06 aanvroeg de afspraakbevestiging op zijn oude nummer.
const klantContact = (o) => {
  const c = custOf(o); const it = o.intake || {};
  return { ...c, phone: String(it.phone || c.phone || '').trim(), email: String(it.email || c.email || '').trim() };
};
// Staan er nog oudere afspraakberichten voor deze opdracht in de wachtrij (bridge stil of
// pauze), dan zijn die achterhaald zodra er een nieuwe bevestiging/annulering komt —
// anders kreeg de klant de oude tijd alsnog, en door de nieuwste-eerst-volgorde zelfs ná
// de nieuwe (audit 3 okt 2026).
function trekAfspraakberichtenIn(orderId, reden) {
  let n = 0;
  for (const it of db().outbox || []) {
    if (it.orderId !== orderId) continue;
    if (!['afspraakbevestiging', 'afspraakherinnering', 'afspraak-annulering'].includes(it.by)) continue;
    // Al MISLUKT: blijft mislukt met zijn eigen reden, maar is nu ook achterhaald — "Opnieuw
    // proberen" in Berichten mag de oude tijd niet alsnog versturen (2 dec 2026).
    if (it.status === 'failed' && !it.ingetrokken) { it.ingetrokken = true; it.ingetrokkenReden = reden; continue; }
    if (it.status !== 'queued') continue;
    it.status = 'failed'; it.doneAt = now(); it.ingetrokken = true;
    it.lastResult = `ingetrokken: ${reden}`;
    n++;
  }
  if (n) logActivity('systeem', 'oud afspraakbericht ingetrokken', `${n}× — ${reden}`);
  return n;
}
const fill = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

// We werken met TIJDSBLOKKEN (standaard 3 uur, instelbaar). De eindtijd is de expliciete
// afspraak-eindtijd als die er is, anders begintijd + het ingestelde aantal uren.
const blockHours = () => getAppointmentMsg().blockHours || 3;
function apptVars(order, customer) {
  const m = String(order.appointmentAt || '').match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  let datum = '', start = '', eind = '', dag = '';
  if (m) {
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    datum = d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
    start = `${m[4]}:${m[5]}`;
    const em = String(order.appointmentEndAt || '').match(/T(\d{2}):(\d{2})/);
    if (em) eind = `${em[1]}:${em[2]}`;
    else eind = `${String((Number(m[4]) + blockHours()) % 24).padStart(2, '0')}:${m[5]}`;
    // {dag}: "vandaag"/"morgen"/"overmorgen" of de dagnaam — ALTIJD berekend tegen de
    // Nederlandse datum van dit moment (niet de serverklok-datum), zodat een
    // herinnering voor een afspraak van vanavond nooit "morgen" zegt.
    const vandaagNL = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
    const [jv, mv, dv] = vandaagNL.split('-').map(Number);
    const diff = Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(jv, mv - 1, dv)) / 86400000);
    dag = diff === 0 ? 'vandaag' : diff === 1 ? 'morgen' : diff === 2 ? 'overmorgen'
      : d.toLocaleDateString('nl-NL', { weekday: 'long' });
  }
  const tijdblok = start ? `tussen ${start} en ${eind}` : '';
  // {tijd} toont voortaan het hele blok (bv. "15:00 - 18:00") zodat bestaande sjablonen
  // met {tijd} meteen het tijdsblok tonen. {tijdblok} = "tussen 15:00 en 18:00".
  return { naam: customer.name || 'klant', datum, tijd: start ? `${start} - ${eind}` : '', tijdblok, start, eind, dag };
}
export { apptVars }; // los testbaar (de "morgen terwijl het vandaag is"-bug)

// ---------- 1. Terugkoppeling via de controle-groep (bv. Abdel) ----------
// DRS-opdracht krijgt een uitkomst-status -> WhatsApp-bericht naar de groep van de
// gekozen controle-monteur, die het checkt en zelf doorstuurt naar de DRS-groep.
export function maybeSendTerugkoppeling(order) {
  try {
    const cfg = getTerugkoppeling();
    if (!cfg.enabled || !cfg.monteurId) return;
    if (!cfg.statuses.includes(order.status)) return;
    // Zelfde DRS-herkenning als overal (16 okt 2026): de oude regex /whatsapp|groep|app/
    // zag ook 1-op-1 WhatsApp-kaarten ("Keyservice WhatsApp") als DRS.
    if (!isDrsOrder(order)) return;
    if (order.terugkoppeling && order.terugkoppeling.status === order.status) return; // al gemeld
    // AFGEROND NOOIT TWEE KEER (audit 16 okt 2026): afgerond → afspraak → weer afgerond gaf
    // een tweede "Status: Afgerond" om door te sturen = DRS kan de klus twee keer factureren.
    // Ook niet als hij al via het DRS-rapport (of uit de groep) als afgerond gemeld is.
    if (order.status === 'afgerond' && ((order.terugkoppeling && order.terugkoppeling.gemeld && order.terugkoppeling.gemeld.afgerond) || (order.drsGemeld && order.drsGemeld.afgerond))) return;
    const monteur = db().monteurs.find((m) => m.id === cfg.monteurId);
    if (!monteur || !monteur.waGroup) return;
    const c = custOf(order);
    const labels = getStatusLabels();
    const lines = [
      '*Terugkoppeling voor DRS* — graag controleren en doorsturen',
      `${order.title}`,
      `${c.name ? 'Klant: ' + c.name : ''}${c.address ? ' — ' + c.address : ''}`.trim(),
      `Status: ${labels[order.status] || order.status}${order.appointmentAt ? ` (${order.appointmentAt.replace('T', ' ')})` : ''}${order.price ? ` — ${order.price}` : ''}`,
    ].filter(Boolean);
    db().outbox.unshift({
      id: id('out'), orderId: order.id, group: monteur.waGroup, monteurName: monteur.name,
      groupId: groupIdForName(monteur.waGroup) || undefined, // bridge kan dan direct op id versturen
      text: lines.join('\n'), status: 'queued', createdAt: now(), by: 'terugkoppeling',
    });
    order.terugkoppeling = { status: order.status, at: now(), gemeld: { ...((order.terugkoppeling && order.terugkoppeling.gemeld) || {}), [order.status]: now() } };
    logActivity('systeem', 'terugkoppeling in wachtrij', `${order.title} -> ${monteur.name}`);
    saveSoon();
  } catch (e) { console.error('[terugkoppeling]', e.message); }
}

// ---------- 2. Afspraakbevestiging naar de klant ----------
export async function maybeSendAppointmentConfirm(order) {
  try {
    const cfg = getAppointmentMsg();
    if (!cfg.emailEnabled && !cfg.whatsappEnabled) return;
    if (!order.appointmentAt || ['afgerond', 'geannuleerd'].includes(order.status)) return;
    // Op TIJDSTIP vergelijken, niet op tekst: de kaart-modal kapt af op 16 tekens, waardoor
    // dezelfde afspraak bij elke opslag opnieuw werd bevestigd (audit 18 aug).
    if (order.apptMsg && zelfdeTijd(order.apptMsg.confirmedFor, order.appointmentAt)) return; // al bevestigd
    const c = klantContact(order);
    const vars = apptVars(order, c);
    let sent = false;
    if (cfg.emailEnabled && c.email && smtpConfigured()) {
      const sig = getEmailSignature();
      const body = fill(cfg.emailBody, vars);
      try {
        await sendMail({ to: c.email, subject: fill(cfg.emailSubject, vars), text: sig ? `${body}\n\n${sig}` : body, automatisch: true });
        order.thread = order.thread || [];
        order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: 'Keyservice (afspraakbevestiging)', subject: fill(cfg.emailSubject, vars), body, at: now() });
        sent = true;
      } catch (e) { console.error('[afspraakbevestiging] e-mail mislukt:', e.message); }
    }
    // ALTIJD óók WhatsApp als er een nummer is (12 aug, verzoek eigenaar): eerder was
    // dit een 'else if', waardoor klanten mét e-mailadres nooit een appje kregen.
    if (cfg.whatsappEnabled && c.phone) {
      const body = fill(cfg.whatsappBody, vars);
      trekAfspraakberichtenIn(order.id, 'vervangen door een nieuwere afspraakbevestiging');
      db().outbox.unshift({ id: id('out'), kind: 'whatsapp_customer', phone: c.phone, group: '__klant_dm__', text: body, orderId: order.id, status: 'queued', createdAt: now(), by: 'afspraakbevestiging', afspraakAt: order.appointmentAt });
      order.thread = order.thread || [];
      order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: 'Keyservice (afspraakbevestiging)', body, at: now() });
      sent = true;
    }
    if (sent) {
      order.apptMsg = { ...(order.apptMsg || {}), confirmedFor: order.appointmentAt, confirmedAt: now() };
      order.updatedAt = now();
      logActivity('systeem', 'afspraakbevestiging verstuurd', order.title);
      saveSoon();
    }
  } catch (e) { console.error('[afspraakbevestiging]', e.message); }
}

// ---------- 2b. Afspraak geannuleerd -> klant op de hoogte ----------
// Wordt aangeroepen wanneer een afspraakdatum van een opdracht wordt weggehaald.
// Stuurt (indien gevraagd of als de afspraakberichten aanstaan) een net annulerings-
// bericht naar de klant, via hetzelfde kanaal als de bevestiging.
export async function maybeSendAppointmentCancel(order, prevAppt, opts = {}) {
  try {
    const cfg = getAppointmentMsg();
    // Alleen sturen als expliciet gevraagd (knop) OF de afspraakberichten aanstaan.
    if (!opts.notify && !cfg.emailEnabled && !cfg.whatsappEnabled) return;
    const c = klantContact(order);
    const m = String(prevAppt || '').match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    let wanneer = '';
    if (m) {
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      const eind = `${String((Number(m[4]) + blockHours()) % 24).padStart(2, '0')}:${m[5]}`;
      wanneer = `${d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })} tussen ${m[4]}:${m[5]} en ${eind}`;
    }
    const naam = c.name || 'klant';
    const body = `Beste ${naam},\n\nUw geplande afspraak${wanneer ? ` van ${wanneer}` : ''} is geannuleerd. Wilt u een nieuwe afspraak inplannen? Neem gerust contact met ons op, dan plannen we samen een nieuw moment.\n\nMet vriendelijke groet,\nKeyservice`;
    const subject = 'Uw afspraak is geannuleerd';
    let sent = false;
    if ((opts.notify || cfg.emailEnabled) && c.email && smtpConfigured()) {
      const sig = getEmailSignature();
      try {
        await sendMail({ to: c.email, subject, text: sig ? `${body}\n\n${sig}` : body, automatisch: true });
        order.thread = order.thread || [];
        order.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: 'Keyservice (annulering)', subject, body, at: now() });
        sent = true;
      } catch (e) { console.error('[annulering] e-mail mislukt:', e.message); }
    }
    // ALTIJD óók WhatsApp (audit 18 aug): dit was een 'else if' — bij een mailfout ging
    // er helemaal niets uit en stond de klant voor niets thuis. Zelfde regel als de
    // bevestiging en de herinnering.
    if ((opts.notify || whatsappAutoAan('annulering')) && c.phone) {
      trekAfspraakberichtenIn(order.id, 'afspraak geannuleerd');
      db().outbox.unshift({ id: id('out'), kind: 'whatsapp_customer', phone: c.phone, group: '__klant_dm__', text: body, orderId: order.id, status: 'queued', createdAt: now(), by: 'afspraak-annulering' });
      order.thread = order.thread || [];
      order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: 'Keyservice (annulering)', body, at: now() });
      sent = true;
    }
    if (sent) {
      // Reset de bevestig-status zodat een nieuwe afspraak later weer netjes bevestigd wordt.
      order.apptMsg = { ...(order.apptMsg || {}), confirmedFor: null, cancelledAt: now() };
      order.updatedAt = now();
      logActivity('systeem', 'annuleringsbericht verstuurd', order.title);
      saveSoon();
    }
  } catch (e) { console.error('[annulering]', e.message); }
}

// ---------- 3. Afspraakherinnering (X uur vooraf) ----------
async function runAppointmentReminders() {
  const cfg = getAppointmentMsg();
  if (!cfg.reminderEnabled || (!cfg.emailEnabled && !cfg.whatsappEnabled)) return;
  const nowMs = Date.now();
  const windowMs = cfg.reminderHours * 3600000;
  for (const o of db().orders) {
    if (!o.appointmentAt || o.archivedWeek || ['afgerond', 'geannuleerd'].includes(o.status)) continue;
    const t = new Date(o.appointmentAt).getTime();
    if (isNaN(t) || t < nowMs || t - nowMs > windowMs) continue;
    if (o.apptMsg && zelfdeTijd(o.apptMsg.remindedFor, o.appointmentAt)) continue;
    const c = klantContact(o);
    const vars = apptVars(o, c);
    let sent = false;
    if (cfg.emailEnabled && c.email && smtpConfigured()) {
      const sig = getEmailSignature();
      const body = fill(cfg.reminderBody, vars);
      try {
        await sendMail({ to: c.email, subject: fill(cfg.reminderEmailSubject, vars), text: sig ? `${body}\n\n${sig}` : body, automatisch: true });
        o.thread = o.thread || []; o.thread.push({ id: id('thr'), channel: 'email', outgoing: true, sender: 'Keyservice (herinnering)', subject: fill(cfg.reminderEmailSubject, vars), body, at: now() });
        sent = true;
      } catch (e) { console.error('[herinnering] e-mail mislukt:', e.message); }
    }
    if (whatsappAutoAan('herinnering') && c.phone) {  // eigen knop (27 nov 2026); liep voorheen mee met de bevestiging
      const body = fill(cfg.reminderBody, vars);
      db().outbox.unshift({ id: id('out'), kind: 'whatsapp_customer', phone: c.phone, group: '__klant_dm__', text: body, orderId: o.id, status: 'queued', createdAt: now(), by: 'afspraakherinnering', afspraakAt: o.appointmentAt });
      o.thread = o.thread || []; o.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: 'Keyservice (herinnering)', body, at: now() });
      sent = true;
    }
    if (sent) {
      o.apptMsg = { ...(o.apptMsg || {}), remindedFor: o.appointmentAt, remindedAt: now() };
      o.updatedAt = now();
      logActivity('systeem', 'afspraakherinnering verstuurd', o.title);
      saveSoon();
    }
  }
}

// ---------- 4. Review-verzoek na afronding ----------
// Staat de automatische review UIT voor de monteur die de klus deed? Dan overslaan.
// Per monteur instelbaar (monteur.reviewAuto === false), zodat je 'm bijvoorbeeld
// alleen voor eigen werk aan hebt staan.
export function reviewAutoAllowed(order) {
  if (!order || !order.monteurId) return true;
  const m = (db().monteurs || []).find((x) => x.id === order.monteurId);
  return !m || m.reviewAuto !== false;
}

// Eén review-verzoek versturen naar de klant van deze kaart. Gebruikt door zowel de
// automatische ronde als de handmatige knop bij een verzonden factuur.
// Werkt vanaf een OPDRACHT (order) óf — sinds 23 sep 2026 — vanaf een LOSSTAANDE
// factuur zonder opdracht: dan gaat `invoice` mee en komt de klant uit de factuur;
// de "al gevraagd"-vlag staat dan op de factuur (reviewRequestedAt).
// `afzender` = wie op de knop drukt (persoonlijke handtekening); de automatische ronde
// stuurt zonder → de vaste bedrijfshandtekening.
export async function sendReviewRequest(order, { actorName = 'systeem', force = false, invoice = null, afzender = null } = {}) {
  const cfg = getReviewRequest();
  if (!order && !invoice) return { error: 'Geen opdracht of factuur gevonden.' };
  // Elk merk zijn eigen reviewpagina (24 nov 2026): de link volgt het merk van de opdracht
  // (of van de losse factuur). Zonder eigen link voor dat merk geldt de algemene link.
  const merk = order ? merkVan(order) : merkVanFactuur(invoice);
  const reviewLink = reviewLinkVoor(merk.key, cfg);
  if (!reviewLink) return { error: 'Er staat nog geen review-link ingesteld (Instellingen → Berichten aan klanten → Review-verzoek).' };
  // Alleen een échte DATUM betekent "al gevraagd" (audit 3 okt): de automatische ronde zet
  // ook markeringen als 'te-oud'/'voor-aanzetten'/'geen-contact' zonder iets te sturen —
  // die blokkeerden de handmatige knop met "al gevraagd op te-oud".
  if (order && /^\d{4}-/.test(String(order.reviewRequested || '')) && !force) {
    return { error: `Er is al een review gevraagd op ${String(order.reviewRequested).slice(0, 10)}.`, already: true };
  }
  if (!order && invoice && invoice.reviewRequestedAt && !force) {
    return { error: `Er is al een review gevraagd op ${String(invoice.reviewRequestedAt).slice(0, 10)}.`, already: true };
  }
  const c = order ? custOf(order) : (db().customers.find((x) => x.id === invoice.customerId) || {});
  // Het telefoonnummer van DEZE aanvraag gaat voor op het klantrecord (Regel 3).
  const tel = ((order && order.intake && order.intake.phone) || c.phone || '').trim();
  if (!c.email && !tel) return { error: 'Deze klant heeft geen e-mailadres én geen telefoonnummer.' };
  // Zonder mailinstelling kan het verzoek nog wel als appje (27 nov 2026) — mits die knop aan staat.
  const waKan = !!tel && whatsappAutoAan('review');
  if (!smtpConfigured() && !waKan) return { error: tel && !whatsappAutoAan('review') ? 'E-mail versturen (SMTP) is niet ingesteld en het review-verzoek via WhatsApp staat uit.' : 'E-mail versturen (SMTP) is niet ingesteld.' };
  const vars = { naam: c.name || 'klant', link: reviewLink, bedrijf: merkNaam(merk.key) };
  const body = fill(cfg.body, vars);
  if (order) order.thread = order.thread || [];
  const via = [];
  const noteer = (entry) => { if (order) order.thread.push(entry); };

  // 1) E-mail
  if (c.email && smtpConfigured()) {
    try {
      const sig = getEmailSignature(afzender);
      await sendMail({ to: c.email, subject: fill(cfg.subject, vars), text: sig ? `${body}\n\n${sig}` : body, automatisch: true, afzender });
      noteer({ id: id('thr'), channel: 'email', outgoing: true, sender: 'Keyservice (review-verzoek)', subject: fill(cfg.subject, vars), body, at: now() });
      via.push('e-mail');
    } catch (e) { console.error('[review-verzoek] mail mislukt:', e.message); }
  }

  // 2) WhatsApp — TEGELIJK met de mail, want daar reageren klanten het snelst op.
  //    Eigen knop (27 nov 2026); staat hij uit, dan gaat het verzoek alleen per mail.
  if (waKan) {
    db().outbox.unshift({
      id: id('out'), kind: 'whatsapp_customer', phone: tel, group: '__klant_dm__',
      text: body, orderId: order ? order.id : undefined, invoiceRef: invoice ? invoice.id : undefined, status: 'queued', createdAt: now(), by: 'review-verzoek',
    });
    noteer({ id: id('thr'), channel: 'whatsapp', outgoing: true, sender: 'Keyservice (review-verzoek)', body, at: now() });
    via.push('WhatsApp');
  }

  if (!via.length) return { error: tel && !c.email && !whatsappAutoAan('review') ? 'Deze klant heeft alleen een telefoonnummer en het review-verzoek via WhatsApp staat uit (Instellingen → Berichten aan klanten).' : 'Versturen lukte niet — controleer de e-mailinstellingen.' };
  if (order) { order.reviewRequested = now(); order.updatedAt = now(); }
  logActivity(actorName, 'review-verzoek verstuurd', `${order ? order.title : `factuur ${invoice.number || ''} (${c.name || 'klant'})`} -> ${via.join(' + ')} · reviewpagina ${merkNaam(merk.key)}`);
  saveSoon();
  return { ok: true, to: [c.email, tel].filter(Boolean).join(' + '), via, merk: merk.key, merkNaam: merkNaam(merk.key) };
}

async function runReviewRequests() {
  const cfg = getReviewRequest();
  if (!cfg.enabled || !(cfg.link || cfg.linkSchuifpui)) return;
  if (!klantvriendelijkMoment()) return; // review-verzoek nooit 's nachts (8 okt 2026)
  const cutoff = Date.now() - cfg.delayHours * 3600000;
  // VANGRAIL TEGEN EEN STORTVLOED. Zonder deze grenzen zou het aanzetten van de
  // automatische review in één klap naar ELKE oude afgeronde klus gaan — inmiddels
  // ook via WhatsApp. Drie remmen: (1) nooit klussen van vóór het moment waarop de
  // functie is aangezet, (2) nooit ouder dan 14 dagen, (3) maximaal 5 per ronde.
  const aanVanaf = db().settings.reviewRequest?.enabledAt ? new Date(db().settings.reviewRequest.enabledAt).getTime() : 0;
  const teOud = Date.now() - 14 * 86400000;
  let verstuurd = 0;
  for (const o of db().orders) {
    if (verstuurd >= 5) break; // rem: nooit een stortvloed in één ronde
    if (o.status !== 'afgerond' || o.reviewRequested) continue;
    if (!reviewAutoAllowed(o)) continue; // automatische review staat uit voor deze monteur
    const doneAt = o.completedAt || o.updatedAt;
    if (!doneAt || new Date(doneAt).getTime() > cutoff) continue;
    const doneMs = new Date(doneAt).getTime();
    if (doneMs < teOud) { o.reviewRequested = 'te-oud'; continue; }        // ouder dan 14 dagen
    if (aanVanaf && doneMs < aanVanaf) { o.reviewRequested = 'voor-aanzetten'; continue; }
    // Zelfde verzendweg als de handmatige knop: e-mail ÉN WhatsApp tegelijk.
    try {
      const r = await sendReviewRequest(o, { actorName: 'systeem' });
      if (r.ok) verstuurd++;
      if (r.error && /geen e-mailadres|geen telefoonnummer/i.test(r.error)) o.reviewRequested = 'geen-contact';
    } catch (e) { console.error('[review-verzoek] mislukt:', e.message); }
  }
}

// ---------- 5. Snooze / opvolg-herinneringen ----------
async function runSnoozeChecks() {
  let changed = 0;
  for (const o of db().orders) {
    if (!o.snoozeAt || o.archivedWeek) continue;
    if (new Date(o.snoozeAt).getTime() > Date.now()) continue;
    o.snoozeAt = null;
    o.snoozeDue = true;
    o.updatedAt = now();
    changed++;
    const c = custOf(o);
    sendPush({ title: 'Opvolgen', body: `${o.title}${c.name ? ' — ' + c.name : ''}`, url: '/' }).catch(() => {});
    logActivity('systeem', 'opvolg-herinnering', o.title);
  }
  if (changed) saveSoon();
}

// ---------- 6. Uitval-alarm (bridge / e-mail / AI) ----------
const BRIDGE_DOWN_MS = 12 * 60 * 1000;
const BRIDGE_UPDATE_MS = 25 * 60 * 1000;
export function bridgeAlarmGrens(s = db().settings) {
  const r = s.whatsappRestartAt ? Date.now() - new Date(s.whatsappRestartAt).getTime() : Infinity;
  return r < BRIDGE_UPDATE_MS ? BRIDGE_UPDATE_MS : BRIDGE_DOWN_MS;
}
async function alertAdmins(title, body) {
  // Testomgeving: nooit een alarm naar een telefoon of mailbox — alleen in het logboek.
  if (TEST) { logActivity('systeem', 'alarm (testomgeving, niet verstuurd)', `${title}: ${body}`); return; }
  sendPush({ title, body, url: '/' }).catch(() => {});
  const to = getBackupMail().email; // zelfde adres als de back-up-mail (indien ingesteld)
  // Faalt de alarm-mail zelf, dan is de push al weg én registreert sendMail de fout
  // centraal (logboek + verzamel-alarm) — maar log 'm hier óók, nooit meer stil.
  if (to && smtpConfigured()) { try { await sendMail({ to, subject: `⚠ ${title} — Keyservice CRM`, text: body }); } catch (e) { console.error('[alarm-mail] versturen mislukt:', e.message); } }
  logActivity('systeem', 'alarm', `${title}: ${body}`);
}

// Pure beslis-logica voor een systeemcheck-alarm met grace-periode (testbaar).
// Geeft terug wat de watchdog moet doen: badSince zetten/wissen, alarmeren of herstel
// melden. Alarmeert pas als iets minstens graceMin minuten onafgebroken slecht is, en
// nooit dubbel (alerted). Herstelt (recover) alleen als er eerder gealarmeerd was.
export function healthAlarmDecision({ bad, badSince, alerted, graceMin, nowMs }) {
  if (bad) {
    const sinceMs = badSince ? new Date(badSince).getTime() : nowMs;
    const downMin = (nowMs - sinceMs) / 60000;
    return {
      setBadSince: !badSince,
      clearBadSince: false,
      alert: downMin >= graceMin && !alerted,
      recover: false,
      downMin,
    };
  }
  return { setBadSince: false, clearBadSince: !!badSince, alert: false, recover: !!alerted, downMin: 0 };
}

async function runWatchdog() {
  const s = db().settings;
  s._alerts = s._alerts || {};
  // WhatsApp-bridge: heartbeat ouder dan 12 min = uitgevallen. Heeft de bridge (v5)
  // net een update-herstart aangekondigd, dan krijgt hij 25 min — WhatsApp Web laden
  // na een herstart duurt soms langer en dat is geen storing.
  if (s.whatsappLastSeen) {
    const grens = bridgeAlarmGrens(s);
    const down = Date.now() - new Date(s.whatsappLastSeen).getTime() > grens;
    if (down && !s._alerts.bridge) {
      s._alerts.bridge = now(); save();
      await alertAdmins('WhatsApp-bridge gestopt', 'De WhatsApp-verbinding laat niets meer van zich horen. Nieuwe WhatsApp-berichten komen NIET binnen. Check de VPS (pm2 restart wa).');
    } else if (!down && s._alerts.bridge) {
      delete s._alerts.bridge; save();
      await alertAdmins('WhatsApp-bridge weer actief', 'De WhatsApp-verbinding doet het weer. Berichten komen weer binnen.');
    }
  }
  // Systeemcheck-onderdelen (SMTP/AI/database) die falen. GRACE-periode: pas alarm
  // slaan als iets een tijdje ONAFGEBROKEN onbereikbaar blijft, zodat een korte
  // netwerk-hikje (bv. "fetch failed" richting de AI van een paar seconden) geen
  // mail meer geeft — een échte storing wél. AI krijgt de langste marge (blips zijn
  // daar het vaakst), database/SMTP een kortere (die willen we sneller weten).
  const GRACE_MIN = { ai: 6, smtp: 4, database: 3, imap: 30 };
  const LABEL = { smtp: 'e-mail versturen', ai: 'de AI', database: 'de database', imap: 'e-mail ontvangen' };
  const LABEL_UP = { smtp: 'E-mail versturen', ai: 'De AI', database: 'De database', imap: 'E-mail ontvangen' };
  const h = lastHealth();
  if (h) {
    s._healthBadSince = s._healthBadSince || {};
    for (const key of ['smtp', 'ai', 'database', 'imap']) {
      const part = h[key];
      if (!part) continue;
      const d = healthAlarmDecision({ bad: part.ok === false, badSince: s._healthBadSince[key], alerted: !!s._alerts[key], graceMin: GRACE_MIN[key] || 5, nowMs: Date.now() });
      if (d.setBadSince) { s._healthBadSince[key] = now(); save(); }
      if (d.clearBadSince && s._healthBadSince[key]) { delete s._healthBadSince[key]; save(); }
      if (d.alert) {
        s._alerts[key] = now(); save();
        await alertAdmins(`Probleem met ${LABEL[key]}`, `${part.detail || 'Zie AI-controle → Systeemcheck.'} (al ${Math.round(d.downMin)} min onbereikbaar)`);
      }
      if (d.recover && s._alerts[key]) {
        delete s._alerts[key]; save();
        await alertAdmins(`${LABEL_UP[key]} weer bereikbaar`, 'Het werkt weer normaal.');
      }
    }
  }
  // STILLE STORINGEN (24 nov 2026, audit E12/E16): er komt nergens meer iets binnen, of de
  // WhatsApp-koppeling is verbonden maar leest de groepen niet. Hooguit één melding per
  // soort per dag; zodra het weer loopt, verdwijnt de vlag vanzelf. Alleen kijken, niets doen.
  try {
    const dagNl = nlDag();
    const weekdag = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short' }).format(new Date());
    const alarmen = koppelAlarmen(koppelingenOverzicht(), { werkdag: !['Sat', 'Sun'].includes(weekdag) });
    for (const soort of ['instroom', 'groepStil']) {
      const a = alarmen.find((x) => x.sleutel === soort); const vlag = `stil_${soort}`;
      if (a && s._alerts[vlag] !== dagNl) { s._alerts[vlag] = dagNl; save(); await alertAdmins(a.titel, a.tekst); }
      else if (!a && s._alerts[vlag]) { delete s._alerts[vlag]; save(); }
    }
  } catch (err) { console.error('[bewaking] stille storingen:', err.message); }
  // Outbox-bewaking: WhatsApp-berichten die MISLUKKEN of lang blijven hangen (dan
  // krijgt een klant/monteur z'n bericht niet). Alleen RECENTE problemen (<24u) tellen,
  // zodat het alarm vanzelf stopt zodra de bridge weer verstuurt. Max 1 melding/dag.
  try {
    const nowMs = Date.now();
    const recent = (o) => o.createdAt && (nowMs - new Date(o.createdAt).getTime()) < 24 * 3600000;
    const ob = db().outbox || [];
    const failed = ob.filter((o) => o.status === 'failed' && recent(o)).length;
    const stuck = ob.filter((o) => o.status === 'queued' && recent(o) && (nowMs - new Date(o.createdAt).getTime()) > 30 * 60000).length;
    const today = new Date().toISOString().slice(0, 10);
    if ((failed >= 1 || stuck >= 1) && s._alerts.outboxDay !== today) {
      s._alerts.outboxDay = today; save();
      await alertAdmins('WhatsApp-berichten komen niet aan', `${failed} bericht(en) MISLUKT en ${stuck} langer dan 30 min in de wachtrij. Klanten/monteurs krijgen die mogelijk niet. Check Instellingen → WhatsApp-verbinding testen en de bridge op de VPS.`);
    } else if (failed === 0 && stuck === 0 && s._alerts.outboxDay) {
      delete s._alerts.outboxDay; save();
    }
  } catch { /* watchdog mag nooit crashen */ }
  // NOODALARM: het wegschrijven van de database mislukt (bv. schijf vol). Dit is het
  // ergste stille probleem dat er bestaat — wijzigingen (nieuwe leads, afspraken)
  // leven dan alleen in het geheugen en verdampen bij de eerstvolgende herstart.
  // Daarom: elk kwartier opnieuw alarmeren zolang het aanhoudt, en meteen een
  // opruimronde draaien om ruimte te maken. (De alarm-vlag staat bewust in het
  // geheugen: opslaan werkt op dat moment immers niet.)
  try {
    const sf = saveFailure();
    if (sf) {
      // Echt ruimte maken (28 sep 2026, audit server GEMIST 2): oude back-ups weg tot er
      // 3 over zijn, hooguit één nood-back-up per uur — niet meer elke 5 min een
      // volledige back-up erbij schrijven.
      try { noodOpruimronde('nood-opruimronde (opslaan faalt)'); } catch { /* best-effort */ }
      if (!global._saveFailAlarmAt || Date.now() - global._saveFailAlarmAt > 15 * 60000) {
        global._saveFailAlarmAt = Date.now();
        await alertAdmins('NOOD: database kan NIET opslaan', `Het wegschrijven van de database mislukt (${sf.message}). Nieuwe leads en afspraken leven nu ALLEEN in het geheugen en gaan bij een herstart verloren. Waarschijnlijk is de schijf vol: oude back-ups zijn automatisch opgeruimd — helpt dat niet, vergroot dan direct de schijf in het Render-dashboard (Disks). Voer géén updates/deploys uit tot dit alarm stopt.`);
      }
    } else if (global._saveFailAlarmAt) {
      global._saveFailAlarmAt = 0;
      await alertAdmins('Database-opslag hersteld', 'Het wegschrijven van de database werkt weer. Alle wijzigingen worden weer veilig bewaard.');
    }
  } catch { /* watchdog mag nooit crashen */ }
  // WERKGEHEUGEN (2 dec 2026): kwam de server in de laatste 24 uur op of boven 85% van zijn
  // geheugen, dan één melding per dag — vóórdat hij zichzelf herstart.
  try {
    const a = geheugenAlarm(geheugenStand());
    const dag = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
    if (a && s._alerts.geheugenDag !== dag) { s._alerts.geheugenDag = dag; save(); await alertAdmins(a.titel, a.tekst); }
  } catch { /* watchdog mag nooit crashen */ }
  // Schijfruimte-bewaking: een volle schijf breekt bijlages, back-ups en (erger)
  // het wegschrijven van de database zelf. Onder de 150 MB vrij: alarm (1x/dag) +
  // meteen een opruimronde draaien (oude back-ups weg tot er 3 over zijn) en zo
  // direct ruimte vrijmaken. Boven de grens: alarm vanzelf opheffen.
  try {
    const freeMB = diskFreeMB();
    if (freeMB != null) {
      const today = new Date().toISOString().slice(0, 10);
      if (freeMB < 150) {
        try { noodOpruimronde('schijf-bijna-vol (opruimronde)'); } catch { /* best-effort */ }
        if (s._alerts.diskDay !== today) {
          s._alerts.diskDay = today; save();
          await alertAdmins('Schijf bijna VOL op de server', `Nog maar ${freeMB} MB vrij op de datamap. Bijlages en database-opslag kunnen mislukken. Oude back-ups zijn automatisch opgeruimd; blijft dit alarm komen, vergroot dan de schijf in het Render-dashboard (Disks).`);
        }
      } else if (s._alerts.diskDay) {
        delete s._alerts.diskDay; save();
      }
    }
  } catch { /* watchdog mag nooit crashen */ }
  // Google Agenda: (1) koppeling die STIL is verbroken (token ingetrokken) -> direct
  // alarm + herstelmelding; (2) komende afspraken die ondanks de sync-pogingen niet
  // in Google staan -> max 1 melding per dag. Nooit meer geruisloos een lege agenda.
  try {
    const g = s.google || {};
    const d = calendarAlarmDecision({ disconnectReason: g.disconnectReason, alerted: !!s._alerts.googleCal });
    if (d.alert) {
      s._alerts.googleCal = now(); save();
      // Herhaalt dit zich ongeveer wekelijks, dan is het niet "pech" maar de
      // 7-dagen-limiet van een Google-app die nog op Testing staat. Dan noemen we de
      // échte oplossing, anders blijft de gebruiker eeuwig opnieuw koppelen.
      const patroon = testingModusVermoeden(g.disconnectHistory);
      await alertAdmins('Google Agenda-koppeling VERBROKEN', patroon
        ? `De koppeling met Google Agenda is opnieuw verbroken — dit is nu ${(g.disconnectHistory || []).length}x gebeurd, steeds na ongeveer een week. Dat is de 7-dagen-limiet van Google: jullie Google-app staat nog op "Testing". DEFINITIEVE OPLOSSING: console.cloud.google.com → APIs & Services → OAuth consent screen → knop PUBLISH APP (In production). Daarna blijft de koppeling staan. Verbind daarna nog één keer opnieuw via Instellingen → Koppelingen.`
        : `De koppeling met Google Agenda werkt niet meer (${g.disconnectReason}). Nieuwe afspraken komen NIET meer automatisch in je agenda. Ga naar Instellingen → Koppelingen en verbind Google opnieuw.`);
    } else if (d.recover) {
      delete s._alerts.googleCal; save();
      await alertAdmins('Google Agenda weer verbonden', 'De koppeling doet het weer — afspraken worden weer automatisch in de agenda gezet.');
    }
    const nowMs = Date.now();
    const broken = (db().orders || []).filter((o) => !o.archivedWeek && o.appointmentAt && o.googleSyncError
      && o.status !== 'geannuleerd' && new Date(o.appointmentAt).getTime() > nowMs);
    const today = new Date().toISOString().slice(0, 10);
    if (broken.length && s._alerts.googleSyncDay !== today) {
      s._alerts.googleSyncDay = today; save();
      await alertAdmins('Afspraken NIET in Google Agenda', `${broken.length} komende afspraak/afspraken staan niet in Google Agenda (laatste fout: ${broken[0].googleSyncError}). Het systeem blijft het elk uur opnieuw proberen; check anders Instellingen → Koppelingen.`);
    } else if (!broken.length && s._alerts.googleSyncDay) {
      delete s._alerts.googleSyncDay; save();
    }
  } catch { /* watchdog mag nooit crashen */ }
  // E-mail: mislukte mails van de afgelopen 24 uur (centraal geregistreerd in
  // sendMail — dekt óók de automatische mails die vroeger stil faalden: afspraak-
  // bevestiging, herinnering, review-verzoek, follow-ups, facturen) -> max 1
  // verzamel-melding per dag. Heft zichzelf op zodra er 24 uur niets misgaat.
  try {
    const fails = (db()._mailFailures || []).filter((f) => f.at && Date.now() - new Date(f.at).getTime() < 24 * 3600000);
    const today = new Date().toISOString().slice(0, 10);
    if (fails.length && s._alerts.mailFailDay !== today) {
      s._alerts.mailFailDay = today; save();
      const wie = [...new Set(fails.map((f) => f.to).filter(Boolean))].slice(0, 5).join(', ');
      await alertAdmins('E-mail(s) NIET verstuurd', `${fails.length} e-mail(s) in de afgelopen 24 uur mislukt (aan: ${wie}). Laatste fout: ${fails[0].error}. Deze klanten hebben de mail NIET gekregen — zie het logboek voor alle gevallen.`);
    } else if (!fails.length && s._alerts.mailFailDay) {
      delete s._alerts.mailFailDay; save();
    }
  } catch { /* watchdog mag nooit crashen */ }
  // Off-site back-up-mail: als hij AAN staat maar langer dan de periode + marge niet
  // is gelukt, alarm (dag: 36 u, week: 8 dagen, 2x per maand: 17 dagen).
  try {
    if (s.backupMail && s.backupMail.enabled && smtpConfigured()) {
      const last = s._backupMailDay ? new Date(s._backupMailDay + 'T12:00:00Z').getTime() : 0;
      const grensUur = { dag: 36, week: 8 * 24, halfmaand: 17 * 24 }[getBackupMail().frequentie] || 36;
      const stale = Date.now() - last > grensUur * 3600000;
      const today = new Date().toISOString().slice(0, 10);
      if (stale && s._alerts.backupMailDay !== today) {
        s._alerts.backupMailDay = today; save();
        await alertAdmins('Off-site back-up mislukt', `De back-up-mail is langer dan gepland niet verstuurd${s._backupMailError ? ` (${s._backupMailError.message})` : ''}. Controleer e-mail versturen (SMTP) — je klantdata heeft dan geen verse kopie buiten de server.`);
      } else if (!stale && s._alerts.backupMailDay) {
        delete s._alerts.backupMailDay; save();
      }
    }
  } catch { /* watchdog mag nooit crashen */ }
}

// ---------- 6b. Wekelijks CEO-rapport (euro's + kansen) ----------
const eur = (n) => '€ ' + Number(n || 0).toFixed(2).replace('.', ',');
export async function sendWeeklyCeoReport(toOverride = '', isTest = false) {
  const cfg = getFinanceSettings().weeklyReport;
  const to = (toOverride || cfg.email || '').trim();
  if (!to || !smtpConfigured()) return false;
  const d = weeklyReportData(db().monteurs || []);
  const pijl = d.thisWeek.profit >= d.lastWeek.profit ? '▲' : '▼';
  const lines = [
    `${isTest ? '[TEST] ' : ''}Wekelijks overzicht — Key Service 24/7`,
    '',
    'DEZE WEEK',
    `• Omzet: ${eur(d.thisWeek.income)}`,
    `• Kosten: ${eur(d.thisWeek.expense)}`,
    `• Winst: ${eur(d.thisWeek.profit)}  (vorige week ${eur(d.lastWeek.profit)} ${pijl})`,
    '',
    'DEZE MAAND TOT NU',
    `• Omzet: ${eur(d.monthIncome)} · Winst: ${eur(d.monthProfit)}`,
    '',
    'AANDACHT',
    `• Nieuwe/te-controleren leads (7 dagen): ${d.newLeads}`,
    `• Openstaande facturen: ${d.unpaidCount} (${eur(d.unpaidTotal)})${d.overdueCount ? ` — waarvan ${d.overdueCount} VERLOPEN` : ''}`,
    `• Opdrachten 5+ dagen stil: ${d.staleOrders}`,
    '',
  ];
  // CONVERSIE (20 sep 2026): hoeveel van de aanvragen van de laatste 30 dagen is
  // écht uitgevoerd — plus de patronen (en de AI-briefing van deze week, als die er is).
  try {
    const c = conversieData({ dagen: 30 });
    const t = c.totaal;
    lines.push('CONVERSIE (30 dagen)');
    lines.push(`• Binnengekomen: ${t.binnen} · gewonnen ${t.gewonnen} (${t.afgerond} afgerond, ${t.afspraak} afspraak) · verloren ${t.verloren} · nog open ${t.open}`);
    lines.push(`• Conversie: ${t.conversie ?? '-'}% van de besliste aanvragen${c.delta.conversie !== null ? ` (${c.delta.conversie >= 0 ? '+' : ''}${c.delta.conversie} t.o.v. de 30 dagen ervoor)` : ''} · ${t.conversieTotaal ?? '-'}% van alles`);
    for (const p of c.patronen.slice(0, 4)) lines.push(`• ${p}`);
    const b = c.briefing;
    if (b && b.tekst && Date.now() - new Date(b.at).getTime() < 8 * 86400000) {
      lines.push('');
      lines.push(`AI-DUIDING (${b.bron === 'ai' ? 'AI' : 'feiten'})`);
      lines.push(String(b.tekst).trim());
    }
    lines.push('');
  } catch (e) { console.error('[ceo-rapport] conversie', e.message); }
  lines.push('Open het dashboard voor de details: https://keyservice-crm.onrender.com/');
  const sig = getEmailSignature();
  await sendMail({ to, subject: `${isTest ? '[TEST] ' : ''}Wekelijks overzicht — winst ${eur(d.thisWeek.profit)}`, text: sig ? `${lines.join('\n')}\n\n${sig}` : lines.join('\n') });
  if (!isTest) { db().settings._lastWeeklyReport = new Date().toISOString().slice(0, 10); save(); }
  logActivity('systeem', `wekelijks CEO-rapport ${isTest ? '(test) ' : ''}verstuurd`, to);
  return true;
}

// ---------- 6b2. Wekelijkse conversie-briefing (AI-duiding op de conversiecijfers) ----------
// Elke maandag vanaf 07:00 (Europe/Amsterdam) één keer per week; de sleutel is de
// maandag-datum (settings._conversieBriefing.week), dus een herstart maakt 'm niet dubbel.
// Staat op Cijfers → Conversie en gaat mee in het CEO-rapport (dat later op de ochtend
// loopt). Zonder API-sleutel: deterministische patronen-tekst (bron 'feiten').
async function runConversieBriefing() {
  const nl = new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short' });
  if (!/^Mon/.test(nl)) return;
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hour12: false }));
  if (hour < 7) return;
  if (!(db().orders || []).length) return;
  await maakConversieBriefing({ door: 'systeem' }); // slaat zelf over als deze week al gedaan
}

async function runWeeklyReport() {
  const cfg = getFinanceSettings().weeklyReport;
  if (!cfg.enabled || !cfg.email) return;
  const nl = new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', hour12: false });
  const isMonday = /^Mon/.test(nl);
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hour12: false }));
  const today = new Date().toISOString().slice(0, 10);
  if (!isMonday || hour !== cfg.hour) return;
  if (db().settings._lastWeeklyReport === today) return;
  try { await sendWeeklyCeoReport(); } catch (e) { console.error('[ceo-rapport]', e.message); }
}

// ---------- 6c. AI-ochtendbriefing ----------
// Elke ochtend één bericht met wat er vandaag speelt: afspraken, wat om actie
// vraagt, de cijfers van deze week en nieuwe leads — afgesloten met 2-3 zinnen
// AI-duiding ("focus vandaag op X, want Y"). Via WhatsApp (zelfde groep/nummer
// als de CRM-meldingen) en/of e-mail; de feiten gaan ALTIJD uit, ook als de AI
// even niet bereikbaar is (dan alleen zonder duiding).
const todayNL = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
export function morningBriefingData() {
  const nowMs = Date.now();
  const vandaag = todayNL();
  const open = (db().orders || []).filter((o) => !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status));
  const appts = open
    .filter((o) => String(o.appointmentAt || '').slice(0, 10) === vandaag)
    .sort((a, b) => String(a.appointmentAt).localeCompare(String(b.appointmentAt)))
    .map((o) => {
      const c = custOf(o);
      return {
        time: String(o.appointmentAt).slice(11, 16),
        title: o.title || '',
        name: c.name || '',
        place: (o.intake && o.intake.address) || c.address || '',
        confirmed: !!(o.apptMsg && zelfdeTijd(o.apptMsg.confirmedFor, o.appointmentAt)),
      };
    });
  const unanswered = open.filter((o) => (o.unreadReplies || 0) > 0).length;
  const stale = open.filter((o) => o.updatedAt && nowMs - new Date(o.updatedAt).getTime() > 5 * 86400000).length;
  const invCfg = getInvoiceSettings();
  const invoices = db().invoices || [];
  const quoteStale = invoices.filter((i) => i.type === 'offerte' && i.status === 'verzonden' && i.sentAt && nowMs - new Date(i.sentAt).getTime() > 4 * 86400000).length;
  const overdue = invoices.filter((i) => i.type !== 'offerte' && i.status === 'verzonden' && i.sentAt && nowMs > new Date(i.sentAt).getTime() + (invCfg.paymentDays || 7) * 86400000);
  const overdueTotal = overdue.reduce((s, i) => s + (i.totalIncl || 0), 0);
  const pendingLeads = ((db().reviews || [])).filter((r) => r.status === 'pending').length;
  const week = weeklyReportData(db().monteurs || []);
  return { appts, unanswered, stale, quoteStale, overdueCount: overdue.length, overdueTotal, pendingLeads, week };
}

// ---------- AI-dagoverzicht (verhuisd uit index.js, 25 sep 2026) ----------
// Leest WhatsApp (7 dagen) + e-mail (14 dagen) + de dashboardfeiten en maakt er één
// overzicht van. 1x per dag bewaard (db()._dayOverview); een fout wordt 15 min
// onthouden zodat niet elke pulse een dure aanroep doet. Model: Opus 5.5
// (standaard, keuze eigenaar) of Sonnet 5.5 (Instellingen → AI → "standaard").
let _dayOvPromise = null;
let _dayOvErr = null; // { at, payload }
export async function haalDagoverzicht({ refresh = false } = {}) {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
  const cache = db()._dayOverview;
  if (!refresh && cache && cache.day === today && cache.data) return { ...cache, cached: true };
  if (!refresh && _dayOvErr && Date.now() - _dayOvErr.at < 15 * 60000) return _dayOvErr.payload;
  if (_dayOvPromise) { try { return await _dayOvPromise; } catch { /* nieuwe poging */ } }
  const factsData = morningBriefingData();
  const facts = [
    `Afspraken vandaag: ${factsData.appts.length}${factsData.appts.length ? ' — ' + factsData.appts.map((a) => `${a.time} ${a.name || a.title}${a.place ? ` (${a.place})` : ''}${a.confirmed ? '' : ' [NIET bevestigd]'}`).join('; ') : ''}`,
    `Onbeantwoorde klantreacties: ${factsData.unanswered}`,
    `Nieuwe leads te controleren: ${factsData.pendingLeads}`,
    `Offertes 4+ dagen stil: ${factsData.quoteStale}`,
    `Facturen verlopen: ${factsData.overdueCount} (samen € ${factsData.overdueTotal.toFixed(2)})`,
    `Kaarten 5+ dagen stil: ${factsData.stale}`,
    `Deze week: omzet € ${factsData.week.thisWeek.income.toFixed(2)}, winst € ${factsData.week.thisWeek.profit.toFixed(2)}, openstaand € ${factsData.week.unpaidTotal.toFixed(2)} (${factsData.week.unpaidCount})`,
  ].join('\n');
  _dayOvPromise = (async () => {
    let out = { error: 'geen-ai' };
    try {
      const nowMs = Date.now();
      const msgs = (db().messages || []).filter((m) => {
        if (!m.receivedAt || !m.body || m.skipped || m.bounce) return false;
        const age = nowMs - new Date(m.receivedAt).getTime();
        if (m.channel === 'whatsapp') return age <= 7 * 86400000;
        if (m.channel === 'email') return age <= 14 * 86400000;
        return false;
      }).slice(-220);
      const corpus = msgs.map((m) => `[${String(m.receivedAt).slice(5, 16).replace('T', ' ')}] (${m.channel}${m.group ? ' groep ' + String(m.group).slice(0, 28) : ''}) ${String(m.sender || '').slice(0, 30)}: ${String(m.body).replace(/\s+/g, ' ').slice(0, m.group ? 500 : 350)}`).join('\n').slice(0, 90000);
      const model = db().settings.aiOverviewModel === 'standaard' ? MODELLEN.analyse : MODELLEN.opus55;
      out = await dayOverview({ corpus, facts, companyProfile: getCompanyProfile(), model });
    } catch (e) {
      out = { error: String(e.message || 'onbekende fout').slice(0, 200) };
    }
    if (!out.data && out.error !== 'geen-ai') {
      try { logActivity('systeem', 'AI-dagoverzicht mislukt', String(out.error || '').slice(0, 180)); } catch { /* nooit blokkeren */ }
      console.error('[dagoverzicht]', out.error);
    }
    const payload = { day: today, at: now(), data: out.data || null, engine: out.engine || '', terugvalVan: out.terugvalVan || '', error: out.data ? '' : (out.error || 'ai-fout'), facts: factsData };
    if (out.data) { db()._dayOverview = payload; _dayOvErr = null; saveSoon(); }
    else _dayOvErr = { at: Date.now(), payload };
    return payload;
  })();
  try { return await _dayOvPromise; } finally { _dayOvPromise = null; }
}

export async function sendMorningBriefing({ isTest = false } = {}) {
  const cfg = getMorningBriefing();
  const d = morningBriefingData();
  const dagNL = new Date().toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long' });
  const lines = [`${isTest ? '[TEST] ' : ''}☀️ Ochtendbriefing — ${dagNL}`, ''];
  if (d.appts.length) {
    lines.push(`AFSPRAKEN VANDAAG (${d.appts.length})`);
    for (const a of d.appts) lines.push(`• ${a.time || '?'} ${a.name || a.title}${a.place ? ` — ${a.place}` : ''}${a.confirmed ? '' : ' (nog NIET bevestigd)'}`);
  } else {
    lines.push('AFSPRAKEN VANDAAG: geen');
  }
  const acts = [];
  // Uitkomst van de nachtelijke statusscan: die lag tot nu toe te wachten op een tabblad
  // dat niemand opende, waardoor kaarten van gisteren 's ochtends nog "in behandeling"
  // stonden. Nu staat het gewoon in de briefing.
  const scan = db().settings._lastStatusScan;
  if (scan) {
    const open = (scan.suggestions || []).filter((x) => !(scan.appliedIds || []).includes(String(x.orderId))).length;
    if (scan.error) acts.push(`statusscan van vannacht MISLUKT (${String(scan.error).slice(0, 60)}) — draai 'm handmatig`);
    else if (open) acts.push(`${open} statusvoorstel(len) uit het dagrapport klaar (AI Assistent → Statusscan)`);
  }
  if (d.unanswered) acts.push(`${d.unanswered} klantreactie(s) nog onbeantwoord`);
  // Tijd-gebaseerd (punt 10): overleeft dat iemand een gesprek opende zonder te antwoorden.
  try {
    const ob = onbeantwoordeGesprekken(2);
    if (ob.length) acts.push(`${ob.length} klantvraag/-vragen langer dan 2 uur ZONDER antwoord: ${ob.slice(0, 3).map((x) => `${x.naam} (${x.urenWachtend}u)`).join(', ')}${ob.length > 3 ? ` +${ob.length - 3}` : ''}`);
  } catch { /* nooit de briefing laten omvallen */ }
  if (d.pendingLeads) acts.push(`${d.pendingLeads} nieuwe lead(s) te controleren in de inbox`);
  if (d.quoteStale) acts.push(`${d.quoteStale} verzonden offerte(s) al 4+ dagen zonder reactie`);
  if (d.overdueCount) acts.push(`${d.overdueCount} factuur/facturen VERLOPEN (samen ${eur(d.overdueTotal)})`);
  if (d.stale) acts.push(`${d.stale} kaart(en) 5+ dagen niet aangeraakt`);
  lines.push('', acts.length ? 'VRAAGT OM ACTIE' : 'VRAAGT OM ACTIE: niets — alles loopt.');
  for (const a of acts) lines.push(`• ${a}`);
  // UIT WHATSAPP & E-MAIL (25 sep 2026, wens eigenaar "de briefing moet door alles
  // heen gaan"): het dagoverzicht leest al het berichtenverkeer; de briefing neemt
  // de kern daarvan over (en maakt het dagoverzicht meteen klaar voor Start). Lukt
  // de AI even niet, dan gaat de briefing gewoon zonder dit blok uit.
  try {
    const ov = await haalDagoverzicht();
    const dv = ov && ov.data;
    if (dv) {
      lines.push('', 'UIT WHATSAPP & E-MAIL');
      if (dv.kop) lines.push(`• ${dv.kop}`);
      for (const b of (dv.beantwoorden || []).slice(0, 3)) lines.push(`• Antwoord nodig: ${b.wie || 'onbekend'} (${b.kanaal === 'whatsapp' ? 'WhatsApp' : 'e-mail'})${b.waarover ? ` — ${b.waarover}` : ''}${b.urgent ? ' [URGENT]' : ''}`);
      for (const r of (dv.risicos || []).slice(0, 2)) lines.push(`• Risico: ${r}`);
      for (const k of (dv.kansen || []).slice(0, 2)) lines.push(`• Kans: ${k}`);
    }
  } catch { /* briefing gaat altijd uit */ }
  lines.push('', 'GELD DEZE WEEK', `• Omzet ${eur(d.week.thisWeek.income)} · Winst ${eur(d.week.thisWeek.profit)} · Openstaand ${eur(d.week.unpaidTotal)} (${d.week.unpaidCount} factuur/facturen)`);
  // AI-duiding op basis van dezelfde feiten; mag nooit de briefing blokkeren.
  let insight = '';
  try { insight = await morningInsight({ facts: lines.join('\n'), companyProfile: getCompanyProfile(), tone: cfg.tone }); } catch { /* zonder duiding verder */ }
  if (insight) lines.push('', insight);
  lines.push('', 'Dashboard: https://keyservice-crm.onrender.com');
  const text = lines.join('\n');
  const sentVia = [];
  if (cfg.channel === 'whatsapp' || cfg.channel === 'beide') {
    // Zelfde doel als de CRM-meldingen (groep of 1-op-1), maar mét eigen afzender-
    // label en ZONDER de 2-minuten-rem — een briefing mag nooit stil wegvallen.
    const target = getCrmAlerts();
    const item = { id: id('out'), text, status: 'queued', createdAt: now(), by: 'ochtendbriefing' };
    if (target.phone) { item.kind = 'whatsapp_customer'; item.phone = target.phone; item.group = '__klant_dm__'; }
    else {
      item.group = target.group;
      const gid = groupIdForName(target.group);
      if (gid) item.groupId = gid;
    }
    db().outbox.unshift(item);
    sentVia.push('whatsapp');
  }
  if (cfg.channel === 'email' || cfg.channel === 'beide') {
    const to = cfg.email || getBackupMail().email || '';
    if (to && smtpConfigured()) {
      try {
        await sendMail({ to, subject: `${isTest ? '[TEST] ' : ''}Ochtendbriefing — ${dagNL}`, text });
        sentVia.push('email');
      } catch (e) { console.error('[ochtendbriefing] mail mislukt:', e.message); }
    }
  }
  if (!sentVia.length) return { error: 'Geen kanaal beschikbaar: kies WhatsApp (en stel bij Instellingen → Automatische berichten de meldingen-groep of het nummer in) óf vul een e-mailadres in.' };
  if (!isTest) db().settings._lastMorningBriefDay = todayNL();
  saveSoon();
  logActivity('systeem', `ochtendbriefing ${isTest ? '(test) ' : ''}verstuurd`, sentVia.join(' + '));
  return { ok: true, via: sentVia, text };
}

async function runMorningBriefing() {
  const cfg = getMorningBriefing();
  if (!cfg.enabled) return;
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hour12: false }));
  if (hour !== cfg.hour) return;
  if (cfg.weekdaysOnly) {
    const wd = new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short' });
    if (/^(Sat|Sun)/.test(wd)) return;
  }
  if (db().settings._lastMorningBriefDay === todayNL()) return;
  try {
    const r = await sendMorningBriefing();
    if (r.error) console.error('[ochtendbriefing]', r.error);
  } catch (e) { console.error('[ochtendbriefing]', e.message); }
}

// ---------- 6d. Wekelijkse AI-controle: scheve dingen opsporen ----------
// Deterministische checks (werken ALTIJD, ook zonder AI) + optionele AI-duiding.
// Vindt wat in de dagelijkse drukte blijft liggen: afgeronde klussen zonder
// factuur, verlopen afspraken die nog open staan, vergeten inbox-leads,
// stilgevallen offertes en kaarten zonder klantgegevens.
export function weeklyCheckData() {
  const nowMs = Date.now();
  const labels = getStatusLabels();
  const open = (db().orders || []).filter((o) => !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status));
  const invoices = db().invoices || [];
  const heeftFactuur = new Set(invoices.filter((i) => i.type !== 'offerte' && i.orderId).map((i) => i.orderId));
  const kaartRegel = (o) => `${o.title || 'Zonder titel'} (${(custOf(o).name || 'onbekende klant')})`;
  const bevindingen = [];
  const voegToe = (kop, items) => { if (items.length) bevindingen.push({ kop, items: items.slice(0, 10), meer: Math.max(0, items.length - 10) }); };

  voegToe('Afgerond maar nog GEEN factuur', (db().orders || [])
    .filter((o) => o.status === 'afgerond' && !heeftFactuur.has(o.id) && !o.archivedWeek)
    .map(kaartRegel));
  voegToe('Afspraak was al, kaart staat nog open', open
    .filter((o) => o.appointmentAt && new Date(o.appointmentAt).getTime() < nowMs - 86400000)
    .map((o) => `${kaartRegel(o)} — afspraak ${String(o.appointmentAt).slice(0, 16).replace('T', ' ')}, status ${labels[o.status] || o.status}`));
  voegToe('Inbox-leads die al 2+ dagen wachten', (db().reviews || [])
    .filter((r) => r.status === 'pending' && r.createdAt && nowMs - new Date(r.createdAt).getTime() > 2 * 86400000)
    .map((r) => { const m = (db().messages || []).find((x) => x.id === r.messageId) || {}; return `${(m.sender || 'onbekend')} — ${String(m.body || '').replace(/\s+/g, ' ').slice(0, 60)}`; }));
  voegToe('Offertes 7+ dagen zonder reactie', invoices
    .filter((i) => i.type === 'offerte' && i.status === 'verzonden' && i.sentAt && nowMs - new Date(i.sentAt).getTime() > 7 * 86400000)
    .map((i) => `${i.number} — €${Number(i.totalIncl || 0).toFixed(2)}`));
  voegToe('Facturen voorbij de betaaltermijn', invoices
    .filter((i) => i.type !== 'offerte' && i.status === 'verzonden' && i.sentAt && nowMs > new Date(i.sentAt).getTime() + (getInvoiceSettings().paymentDays || 7) * 86400000)
    .map((i) => `${i.number} — €${Number(i.totalIncl || 0).toFixed(2)}, verzonden ${String(i.sentAt).slice(0, 10)}`));
  voegToe('Open kaarten 14+ dagen niet aangeraakt', open
    .filter((o) => o.updatedAt && nowMs - new Date(o.updatedAt).getTime() > 14 * 86400000)
    .map((o) => `${kaartRegel(o)} — laatst ${String(o.updatedAt).slice(0, 10)}`));
  voegToe('Kaart zonder klantgegevens (aanvullen)', open
    .filter((o) => o.customerIncomplete)
    .map(kaartRegel));
  return bevindingen;
}

export async function sendWeeklyAiCheck({ isTest = false } = {}) {
  const bevindingen = weeklyCheckData();
  const lines = [`${isTest ? '[TEST] ' : ''}🔎 Wekelijkse controle — wat is er scheef of blijven liggen?`, ''];
  if (!bevindingen.length) lines.push('Niets gevonden — alles loopt netjes. 👍');
  for (const b of bevindingen) {
    lines.push(`${b.kop.toUpperCase()} (${b.items.length + b.meer})`);
    for (const it of b.items) lines.push(`• ${it}`);
    if (b.meer) lines.push(`• … en nog ${b.meer} meer (zie dashboard)`);
    lines.push('');
  }
  // AI-duiding: wat pak je het eerst op en waarom. Faalt stil — feiten gaan altijd uit.
  if (bevindingen.length) {
    try {
      const out = await askAssistant({
        question: 'Dit is de wekelijkse controlelijst van het CRM. Geef in maximaal 4 zinnen: wat pak je deze week het EERST op en waarom (geld en klantbehoud eerst). Geen opsomming herhalen.',
        messages: [], companyProfile: getCompanyProfile(), dashboard: lines.join('\n'),
      });
      if (out.text && out.engine !== 'demo') lines.push('ADVIES', out.text.trim(), '');
    } catch { /* zonder duiding verder */ }
  }
  lines.push('Dashboard: https://keyservice-crm.onrender.com');
  const text = lines.join('\n');
  const cfg = getMorningBriefing(); // zelfde kanaal-keuze als de ochtendbriefing
  const sentVia = [];
  if (cfg.channel === 'whatsapp' || cfg.channel === 'beide') {
    const target = getCrmAlerts();
    const item = { id: id('out'), text, status: 'queued', createdAt: now(), by: 'weekcontrole' };
    if (target.phone) { item.kind = 'whatsapp_customer'; item.phone = target.phone; item.group = '__klant_dm__'; }
    else {
      item.group = target.group;
      const gid = groupIdForName(target.group);
      if (gid) item.groupId = gid;
    }
    db().outbox.unshift(item);
    sentVia.push('whatsapp');
  }
  if (cfg.channel === 'email' || cfg.channel === 'beide') {
    const to = cfg.email || getBackupMail().email || '';
    if (to && smtpConfigured()) {
      try { await sendMail({ to, subject: `${isTest ? '[TEST] ' : ''}Wekelijkse CRM-controle`, text }); sentVia.push('email'); }
      catch (e) { console.error('[weekcontrole] mail mislukt:', e.message); }
    }
  }
  if (!sentVia.length) return { error: 'Geen kanaal beschikbaar: stel bij Instellingen → AI het briefing-kanaal in (WhatsApp-meldingen of e-mail).' };
  if (!isTest) db().settings._lastWeeklyAiCheck = todayNL();
  saveSoon();
  logActivity('systeem', `wekelijkse AI-controle ${isTest ? '(test) ' : ''}verstuurd`, `${bevindingen.length} bevinding(en) · ${sentVia.join(' + ')}`);
  return { ok: true, via: sentVia, text, findings: bevindingen.length };
}

async function runWeeklyAiCheck() {
  const cfg = getWeeklyAiCheck();
  if (!cfg.enabled) return;
  const wd = new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short' });
  if (!/^Mon/.test(wd)) return;
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hour12: false }));
  if (hour !== cfg.hour) return;
  if (db().settings._lastWeeklyAiCheck === todayNL()) return;
  try {
    const r = await sendWeeklyAiCheck();
    if (r.error) console.error('[weekcontrole]', r.error);
  } catch (e) { console.error('[weekcontrole]', e.message); }
}

// ---------- 7. Nachtelijke statusscan ----------
let _runStatusScan = null;
async function runNightlyScan() {
  const cfg = db().settings.autoScan || {};
  if (!cfg.enabled || !process.env.ANTHROPIC_API_KEY || !_runStatusScan) return;
  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam', hour: '2-digit', hour12: false }));
  const today = new Date().toISOString().slice(0, 10);
  if (hour !== (Number(cfg.hour) >= 0 ? Number(cfg.hour) : 5)) return;
  if (db().settings._lastAutoScanDay === today) return;
  console.log('[auto-scan] nachtelijke statusscan gestart');
  try {
    await _runStatusScan(30);
    // Dagvlag PAS zetten als de scan echt is gedraaid. Stond hij ervóór, dan werd een
    // mislukte of overgeslagen scan als "gedaan vandaag" afgevinkt en wist niemand ervan.
    db().settings._lastAutoScanDay = today; save();
  } catch (e) {
    console.error('[auto-scan] mislukt:', e.message);
    logActivity('systeem', 'nachtelijke statusscan MISLUKT', e.message.slice(0, 200));
    save();
  }
}

// ---------- Mailbox-quotum bewaken ----------
// Elk uur: hoe vol zit de info@-mailbox? Bij >=90% één keer per dag alarm slaan
// (WhatsApp-teammelding + logboek). Een volle mailbox blokkeert versturen EN
// weigert inkomende klantmail — dat willen we vóór zijn, niet achteraf ontdekken.
async function runMailboxQuotaCheck() {
  const rec = await checkMailboxQuota();
  if (!rec) return;
  const today = new Date().toISOString().slice(0, 10);
  // Niet meetbaar? Dan is dat zélf een risico: één keer per dag zichtbaar maken i.p.v. stil.
  const nietMeetbaar = (rec.boxes || []).filter((b) => !b.supported);
  if (nietMeetbaar.length && db()._mailboxQuota && db()._mailboxQuota.warnedUnsupportedOn !== today) {
    db()._mailboxQuota.warnedUnsupportedOn = today;
    logActivity('systeem', 'mailbox-vulgraad niet meetbaar', nietMeetbaar.map((b) => `${b.user}${b.error ? ` (${String(b.error).slice(0, 60)})` : ''}`).join(' · '));
  }
  // Grens 85% (was 90): dan is er nog tijd om op te ruimen vóór mails geweigerd worden.
  const full = (rec.boxes || []).filter((b) => b.supported && b.pct >= 85);
  if (!full.length) return;
  if (db()._mailboxQuota && db()._mailboxQuota.alertedOn === today) return; // al gemeld vandaag
  db()._mailboxQuota.alertedOn = today;
  saveSoon();
  const list = full.map((b) => `${b.user}: ${b.pct}% vol (${b.usedMB}/${b.limitMB} MB)`).join(' · ');
  const txt = `⚠️ CRM: mailbox bijna VOL — ${list}. Ruim op of vergroot het quotum — anders mislukken bevestigingen/antwoorden en wordt inkomende klantmail geweigerd!`;
  logActivity('systeem', 'mailbox bijna vol', list);
  // PUSH ÉN WhatsApp (7 sep 2026): het team-appje loopt via de bridge — lag die stil,
  // dan kwam er helemaal niets aan. De pushmelding komt altijd op de telefoon.
  sendPush({ title: '⚠ Mailbox bijna vol', body: `${list}. Ruim op via webmail.transip.nl (Verzonden + Prullenbak legen).`, url: '/', aan: 'admin' }).catch(() => {});
  queueCrmWhatsappAlert(txt);
  console.log('[mailbox-quotum]', txt);
}

// ---------- Automatische betaalherinnering (1x per dag) ----------
// Verzonden facturen die voorbij de vervaldatum + X dagen zijn krijgen automatisch
// dezelfde nette herinnering als de handmatige knop, met tussenpozen en een maximum.
// Vangrails: nooit voor stokoude facturen (>120 dagen — die zijn vaak buiten het
// systeem om afgehandeld), max 10 mails per ronde, en de teller telt handmatige én
// automatische herinneringen samen.
async function runInvoiceAutoReminders({ altijd = false } = {}) {
  const cfg = getInvoiceSettings();
  if (!cfg.autoRemind || !smtpConfigured()) return;
  // Alleen overdag en per NEDERLANDSE dag (8 okt 2026: ging om ±02:00 's nachts de deur uit).
  if (!altijd && !klantvriendelijkMoment()) return;
  const today = nlDag();
  if (db().settings._invRemindDay === today) return;
  db().settings._invRemindDay = today;
  const nowMs = Date.now();
  let n = 0;
  for (const inv of db().invoices || []) {
    if (inv.type === 'offerte' || inv.status !== 'verzonden' || !inv.sentAt) continue;
    // Termijn vanaf betaalStart als de factuur later van betaald naar open ging (audit 3 okt).
    const sent = new Date(inv.betaalStart || inv.sentAt).getTime();
    if (!Number.isFinite(sent) || nowMs - sent > 120 * 86400000) continue;
    const due = sent + (cfg.paymentDays || 7) * 86400000;
    if (nowMs < due + (cfg.remindAfterDays || 3) * 86400000) continue;
    if ((inv.remindCount || 0) >= (cfg.remindMax || 2)) continue;
    const last = inv.remindedAt ? new Date(inv.remindedAt).getTime() : 0;
    if (nowMs - last < (cfg.remindRepeatDays || 7) * 86400000) continue;
    try {
      const r = await sendInvoiceReminder(inv, { by: 'systeem (automatische herinnering)' });
      if (r.ok) n++;
      else if (r.error && !/e-mailadres/.test(r.error)) console.error('[auto-herinnering]', inv.number, r.error);
    } catch (e) { console.error('[auto-herinnering]', inv.number, e.message); }
    if (n >= 10) break; // nooit een mailstorm in één ronde
  }
  if (n) {
    logActivity('systeem', 'automatische betaalherinneringen', `${n} verstuurd`);
    console.log(`[auto-herinnering] ${n} betaalherinnering(en) automatisch verstuurd`);
  }
  saveSoon();
}

// ---------- Automatische offerte-opvolging (1x per dag) ----------
// Verzonden offertes die na de ingestelde periode nog niet zijn goedgekeurd/
// afgekeurd krijgen een vriendelijke opvolgmail (met de offerte-PDF), herhaald met
// tussenpoos en een maximum. Zelfde vangrails als de betaalherinnering.
export async function runQuoteFollowups({ altijd = false } = {}) {
  const cfg = getInvoiceSettings();
  // Geen SMTP-gate hier: de opvolging kan óók via WhatsApp (klant met alleen een 06);
  // sendQuoteFollowup kiest zelf het kanaal en meldt netjes als beide ontbreken.
  if (!cfg.autoQuoteFollowup) return;
  // Alleen overdag en per NEDERLANDSE dag (8 okt 2026, casus Erik Kaper: mail om 02:28).
  if (!altijd && !klantvriendelijkMoment()) return;
  const today = nlDag();
  if (db().settings._quoteFollowupDay === today) return;
  db().settings._quoteFollowupDay = today;
  const nowMs = Date.now();
  let n = 0;
  for (const inv of db().invoices || []) {
    if (inv.type !== 'offerte' || inv.status !== 'verzonden' || !inv.sentAt) continue;
    const sent = new Date(inv.sentAt).getTime();
    if (!Number.isFinite(sent) || nowMs - sent > 120 * 86400000) continue;
    if (nowMs - sent < (cfg.quoteFollowupAfterDays || 3) * 86400000) continue;
    if ((inv.quoteFollowupCount || 0) >= OFFERTE_OPVOLGING_MAX) continue; // één keer per offerte (8 okt 2026)
    const last = inv.quoteFollowupAt ? new Date(inv.quoteFollowupAt).getTime() : 0;
    if (nowMs - last < (cfg.quoteFollowupRepeatDays || 5) * 86400000) continue;
    // Opdracht geannuleerd/afgerond/prullenbak, afspraak al gepland of klant reageerde
    // al → overslaan (26 sep 2026). Vóór de verzendfunctie, zodat er ook geen fout-log komt.
    if (offerteOpvolgingBlokkade(inv)) continue;
    try {
      const r = await sendQuoteFollowup(inv, { by: 'systeem (automatische offerte-opvolging)' });
      if (r.ok) n++;
      else if (r.error && !/e-mailadres|telefoonnummer/.test(r.error)) console.error('[offerte-opvolging]', inv.number, r.error);
    } catch (e) { console.error('[offerte-opvolging]', inv.number, e.message); }
    if (n >= 10) break;
  }
  if (n) { logActivity('systeem', 'automatische offerte-opvolgingen', `${n} verstuurd`); console.log(`[offerte-opvolging] ${n} verstuurd`); }
  saveSoon();
}

// ---------- Google Agenda vangnet-ronde (elk uur) ----------
// Komende afspraken die (nog) niet in Google Agenda staan — sync ooit stil mislukt,
// verwijzing kwijt na een terugzetting, of net gemist — worden alsnog gesynct.
// syncOrderToGoogle is idempotent (zoekt eerst het bestaande event op ksOrderId),
// dus dit kan nooit dubbele agenda-items opleveren. Max 20 per ronde.
async function runGoogleCalendarSweep() {
  if (!googleIsConnected()) return;
  const nowMs = Date.now();
  const due = (db().orders || []).filter((o) => !o.archivedWeek && o.appointmentAt
    && o.status !== 'geannuleerd'
    && new Date(o.appointmentAt).getTime() > nowMs - 6 * 3600000
    && (!o.googleEvent || o.googleSyncError));
  let n = 0;
  for (const o of due.slice(0, 20)) {
    const had = !!(o.googleEvent && o.googleEvent.eventId) && !o.googleSyncError;
    await syncOrderToGoogle(o);
    if (!had && o.googleEvent && !o.googleSyncError) n++;
  }
  if (n) {
    logActivity('systeem', 'Google Agenda hersteld', `${n} afspraak/afspraken alsnog in de agenda gezet`);
    console.log(`[google-vangnet] ${n} afspraak/afspraken alsnog gesynct`);
  }
}

// ---------- Bijlage-opschoning (1x per dag) ----------
// Verwijdert bestandsbijlages van AFGERONDE/GEANNULEERDE kaarten (en berichten in de
// prullenbak-leeftijd) ouder dan de ingestelde periode. Uitdrukkelijk NOOIT:
// werkbon-handtekeningen (garantie/juridisch), facturen, of iets van een nog
// lopende kaart. Klant- en kaartgegevens zelf blijven altijd volledig staan —
// alleen de losse bestanden op de schijf verdwijnen.
export function runAttachmentCleanup({ force = false, override = {}, door = 'systeem' } = {}) {
  const cfg = { ...getAttachmentCleanup(), ...override };
  const leeg = { removed: 0, echtWeg: 0, afgerond: 0, verouderd: 0, overgeslagen: true };
  if (!cfg.enabled && !force) return leeg;
  // Om de N dagen (20 sep 2026, eigenaar: "standaard om de 3 dagen"), niet dagelijks.
  const laatste = db().settings._attCleanupAt ? new Date(db().settings._attCleanupAt).getTime() : 0;
  if (!force && Date.now() - laatste < cfg.intervalDays * 86400000) return leeg;
  db().settings._attCleanupAt = now();
  const nu = Date.now();
  const doneCutoff = nu - cfg.doneDays * 86400000;   // afgerond/geannuleerd: na X dagen
  const oudCutoff = nu - cfg.days * 86400000;        // álles ouder dan X dagen
  // Bestanden die NOOIT weg mogen: werkbon-handtekeningen.
  const keep = new Set();
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    const sigId = o.werkbon && o.werkbon.signatureAttachmentId;
    if (sigId) keep.add(sigId);
  }
  // Alleen foto's/video's/audio (mediaOnly); documenten zoals PDF's blijven.
  const isMedia = (a) => { const k = a.kind || String(a.mime || '').split('/')[0]; return ['image', 'video', 'audio'].includes(k); };
  let removed = 0; let afgerond = 0; let verouderd = 0;
  // GEDEELDE BESTANDEN (16 sep 2026): hier alleen de VERWIJZING weghalen; het bestand
  // gaat pas van schijf als niemand er meer naar wijst (ná de ronde, in één keer).
  const kandidaten = new Set();
  const attTijd = (a, terugval) => new Date(a.at || terugval || 0).getTime() || 0;
  // strip(list, terugvalTijd, allesWeg): allesWeg = afgehandelde opdracht (alles mag
  // weg, ongeacht leeftijd); anders alleen bijlages ouder dan `days`.
  const strip = (list, terugval, allesWeg) => {
    if (!Array.isArray(list) || !list.length) return list;
    const rest = [];
    for (const att of list) {
      if (!att || !att.file || keep.has(att.id) || (cfg.mediaOnly && !isMedia(att))) { rest.push(att); continue; }
      const oud = attTijd(att, terugval) < oudCutoff;
      if (!allesWeg && !oud) { rest.push(att); continue; }
      kandidaten.add(att.file); removed++;
      if (allesWeg) afgerond++; else verouderd++;
    }
    return rest;
  };
  // Afgehandeld = afgerond/geannuleerd én minstens `doneDays` geleden (completedAt,
  // anders updatedAt/createdAt) — bewust een korte wachttijd, zodat een foto van een
  // gisteren afgeronde klus niet al weg is als de factuur nog gemaakt wordt.
  const afgehandeld = (o) => {
    if (!['afgerond', 'geannuleerd'].includes(o.status)) return false;
    const ref = o.completedAt || o.updatedAt || o.createdAt;
    return ref && new Date(ref).getTime() <= doneCutoff;
  };
  for (const o of [...(db().orders || []), ...(db().trash || [])]) {
    const allesWeg = afgehandeld(o) || !!o.deletedAt;
    if (o.attachments && o.attachments.length) o.attachments = strip(o.attachments, o.createdAt, allesWeg);
    for (const t of o.thread || []) {
      if (t.attachments && t.attachments.length) t.attachments = strip(t.attachments, t.at || o.createdAt, allesWeg);
    }
  }
  // Losse berichten (inbox-historie): alleen ouder dan `days`; tekst blijft.
  for (const m of db().messages || []) {
    if (m.attachments && m.attachments.length) m.attachments = strip(m.attachments, m.receivedAt, false);
  }
  const echtWeg = kandidaten.size ? verwijderBestandenAlsOngebruikt([...kandidaten]) : 0;
  void db().orders; void db().trash; void db().messages;
  db().settings._attCleanupLaatste = { at: now(), removed, echtWeg, afgerond, verouderd, door };
  if (removed) {
    logActivity(door, 'bijlages opgeruimd', `${afgerond} van afgehandelde opdrachten (>${cfg.doneDays} d), ${verouderd} ouder dan ${cfg.days} d; ${echtWeg} bestand(en) van schijf`);
    console.log(`[bijlage-opschoning] ${removed} verwijzing(en) weg (${afgerond} afgehandeld, ${verouderd} verouderd), ${echtWeg} bestand(en) van schijf`);
  }
  saveSoon();
  return { removed, echtWeg, afgerond, verouderd, overgeslagen: false };
}

// ---------- Starter ----------
export function startAutomations({ runStatusScan } = {}) {
  _runStatusScan = runStatusScan || null;
  // Overlap-guard (audit 18 aug): één trage ronde mag niet samenvallen met de volgende
  // — anders zetten twee rondes tegelijk dezelfde dagvlaggen en sturen ze dubbel.
  let hourlyBezig = false; let fastBezig = false;
  const hourly = async () => {
    if (hourlyBezig) { console.warn('[automatiseringen] uurronde loopt nog — deze overgeslagen'); return; }
    hourlyBezig = true;
    try { await hourlyRonde(); } finally { hourlyBezig = false; }
  };
  const hourlyRonde = async () => {
    try { await runAppointmentReminders(); } catch (e) { console.error('[herinneringen]', e.message); }
    try { await runReviewRequests(); } catch (e) { console.error('[reviews]', e.message); }
    try { await runNightlyScan(); } catch (e) { console.error('[auto-scan]', e.message); }
    try { bookRecurringDue(); } catch (e) { console.error('[vaste-kosten]', e.message); }
    try { runFinanceAutoSync(); } catch (e) { console.error('[cijfers-autosync]', e.message); }
    try { await runConversieBriefing(); } catch (e) { console.error('[conversie-briefing]', e.message); }
    try { await runWeeklyReport(); } catch (e) { console.error('[ceo-rapport]', e.message); }
    try { await runMailboxQuotaCheck(); } catch (e) { console.error('[mailbox-quotum]', e.message); }
    try { runAttachmentCleanup(); } catch (e) { console.error('[bijlage-opschoning]', e.message); }
    try { await runInvoiceAutoReminders(); } catch (e) { console.error('[auto-herinnering]', e.message); }
    try { await runQuoteFollowups(); } catch (e) { console.error('[offerte-opvolging]', e.message); }
    try { await runMorningBriefing(); } catch (e) { console.error('[ochtendbriefing]', e.message); }
    try { await runWeeklyAiCheck(); } catch (e) { console.error('[weekcontrole]', e.message); }
    try { await runGoogleCalendarSweep(); } catch (e) { console.error('[google-vangnet]', e.message); }
  };
  const fast = async () => {
    if (fastBezig) return;
    fastBezig = true;
    try {
      try { await runSnoozeChecks(); } catch (e) { console.error('[snooze]', e.message); }
      try { await runWatchdog(); } catch (e) { console.error('[watchdog]', e.message); }
    } finally { fastBezig = false; }
  };
  setTimeout(hourly, 45 * 1000);
  setInterval(hourly, 60 * 60 * 1000);   // elk uur
  setTimeout(fast, 60 * 1000);
  setInterval(fast, 5 * 60 * 1000);      // elke 5 minuten
  console.log('  Automatiseringen: actief (terugkoppeling, afspraakberichten, reviews, snooze, uitval-alarm, nachtscan)');
}
