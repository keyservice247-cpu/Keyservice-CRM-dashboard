// Gedeelde verwerkingslogica voor inkomende berichten.
// Wordt gebruikt door de API-routes én door de koppelingen (IMAP, WhatsApp).
import { db, id, now, saveSoon, logActivity } from './db.js';
import { merkVan } from './merk.js';
import { redenVan } from './annulering.js';
import { verwerkEigenDrsRapport, isDrsOrder, catVanStatus, zoekMogelijkDubbel, lijktDrsRapport, isDrsEmailAfzender, afzenderVanOns, isPostcodeLetters } from './drs-rapport.js';
import { classify, scoreRelevance } from './ai/categorizer.js';
import { normalizeStatus, firstStatusKey, getCompanyProfile, isWhatsappOrderGroup, getCrmAlerts, resolveGroupAlias, learnGroupAlias, groupIdForName, getEmailFilters, getAutoMergeWindowHours, isTussenpersoonEmail } from './settings.js';
import { mergeAttachments, dedupeAttachments } from './storage.js';
import { sendPush, pushNaarMonteur } from './push.js';

// ---------- WhatsApp-melding naar het team (groep "CRM meldingen" of 1-op-1) ----------
// Anti-spam: max 1 melding per 2 minuten; wat in de tussentijd binnenkomt wordt geteld
// en meegenomen in de eerstvolgende melding ("+N andere"). Zo blijft de groep rustig,
// ook als er een lading mails tegelijk binnenkomt.
let _waAlertLast = 0;
let _waAlertSuppressed = 0;
export function queueCrmWhatsappAlert(text) {
  try {
    const cfg = getCrmAlerts();
    if (!cfg.enabled) return;
    const nowMs = Date.now();
    if (nowMs - _waAlertLast < 2 * 60000) { _waAlertSuppressed++; return; }
    if (_waAlertSuppressed > 0) { text += `\n(+${_waAlertSuppressed} andere nieuwe meldingen in de afgelopen minuten — zie de inbox)`; _waAlertSuppressed = 0; }
    _waAlertLast = nowMs;
    const item = { id: id('out'), text, status: 'queued', createdAt: now(), by: 'crm-melding' };
    if (cfg.phone) { item.kind = 'whatsapp_customer'; item.phone = cfg.phone; item.group = '__klant_dm__'; }
    else {
      item.group = cfg.group;
      // Groeps-id meegeven (indien gekoppeld): dan kan de bridge direct op id versturen,
      // ook als hij door de WhatsApp-storing geen groepsnamen kan opzoeken.
      const gid = groupIdForName(cfg.group);
      if (gid) item.groupId = gid;
    }
    db().outbox.unshift(item);
    saveSoon();
  } catch (e) { console.error('[crm-melding]', e.message); }
}

// Verstuur een push-melding zonder de verwerking te blokkeren of te laten falen.
function notifyPush(title, body) {
  try { sendPush({ title, body, url: '/' }).catch(() => {}); } catch { /* nooit blokkeren */ }
}

// Vat ALLE afwijzingen samen per reden ("12x spam/reclame, 5x leverancier"),
// zodat de AI leert van het volledige beeld, niet alleen de losse voorbeelden.
function summarizeRejections(rejects) {
  if (!rejects || !rejects.length) return '';
  const counts = {};
  for (const r of rejects) {
    const key = (r.reason || 'Afgewezen').trim();
    counts[key] = (counts[key] || 0) + 1;
  }
  const parts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([reason, n]) => `${n}x "${reason}"`);
  return `Totaal ${rejects.length} eerdere afwijzingen door het team. Verdeling: ${parts.join(', ')}.`;
}

// Normaliseert berichttekst voor inhoud-vergelijking (doorgestuurde berichten
// herkennen): kleine letters, telefoon-regel en "doorgestuurd"-kopjes eruit,
// witruimte samengevoegd.
function normalizeForDedup(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/telefoon:\s*\+?\d[\d\s().-]*/g, '')           // het nummer dat de bridge toevoegt
    .replace(/doorgestuurd|forwarded|fwd:|\bvia drs\b/g, '')
    .replace(/[^a-z0-9à-ÿ ]/g, ' ')                          // leestekens/emoji weg
    .replace(/\s+/g, ' ')
    .trim();
}

export function autoApproveThreshold() {
  const s = db().settings || {};
  if (s.aiAutoApproveThreshold != null) return Number(s.aiAutoApproveThreshold);
  const env = Number(process.env.AI_AUTO_APPROVE_THRESHOLD);
  return Number.isFinite(env) ? env : 0;
}

// Namen die GEEN echte klant zijn (het bedrijf zelf / forwarder / leeg). Zo'n naam
// mag nooit koppelgrond zijn én nooit als klantnaam worden opgeslagen — de afzender
// (bv. een DRS-doorstuurder of "Key Service Admin") is nooit de klant.
const GENERIC_NAMES = /^(key\s?service( admin)?|keyservice|key service 24\/?7|het systeem van key service|systeem|info|onbekend|onbekende klant|klant|drs|no-?reply|formsubmit|website)$/i;
export function isGenericName(name) { return !name || GENERIC_NAMES.test(String(name).trim()); }

// LEAD-INSTROOM WET (Regel 2): koppelen aan een bestaande klant mag ALLEEN op harde
// identificatoren — ① e-mail exact of ② telefoonnummer genormaliseerd exact. Naam is
// NOOIT een koppelgrond (hooguit extra bevestiging): drie verschillende klanten die
// door dezelfde DRS-afzender werden doorgestuurd, zijn ooit op afzendernaam tot één
// klant samengevoegd — dat mag nooit meer gebeuren.
// Telefoon-normalisatie voor matching: alleen cijfers, en internationaal NL naar
// nationaal (0031… / 31… → 0…), zodat "+31 6 11 11 11 11" en "0611111111" als
// HETZELFDE nummer tellen — het bekendste gat waardoor een klant-reactie niet aan
// z'n kaart hing.
export const matchPhone = (v) => String(v || '').replace(/[^\d]/g, '').replace(/^0031/, '0').replace(/^31(?=\d{9})/, '0');

// Het adres van een opdrachtgever/tussenpersoon (of van DRS als die mailt) is NOOIT een
// klantsleutel (audit D1): hij mailt voor meerdere mensen.
export const nooitKlantMail = (e) => { try { return !!e && (isTussenpersoonEmail(e) || isDrsEmailAfzender(e)); } catch { return false; } };

// Hoort dit bij iemand ANDERS dan klant c? Alleen "ja" als het zeker is: een andere echte
// naam (geen enkel gedeeld naamwoord) ÉN een ander geldig telefoonnummer. Een terugkerende
// klant met een nieuw nummer, of "J. de Vries" naast "Jan de Vries", blijft dezelfde klant.
const NAAM_STOP = new Set(['de', 'het', 'een', 'van', 'der', 'den', 'ter', 'ten', 'familie', 'fam', 'dhr', 'mevr', 'mevrouw', 'meneer', 'heer', 'mw', 'mr', 'bv', 'vof']);
const naamWoorden = (n) => String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter((w) => w.length >= 3 && !NAAM_STOP.has(w));
export function anderePersoon({ name, phone }, c) {
  if (!c) return false;
  if (!name || isGenericName(name) || !c.name || isGenericName(c.name)) return false;
  const p1 = matchPhone(phone); const p2 = matchPhone(c.phone);
  if (p1.length < 9 || p2.length < 9 || p1 === p2) return false;
  const w1 = naamWoorden(name); const w2 = new Set(naamWoorden(c.name));
  if (!w1.length || !w2.size) return false;
  return !w1.some((w) => w2.has(w));
}

export function findCustomer({ name, phone, email }) {
  const customers = db().customers;
  if (email && !nooitKlantMail(email)) {
    const m = customers.find((c) => c.email && c.email.toLowerCase() === email.toLowerCase());
    if (m) return m;
  }
  if (phone) {
    const p = matchPhone(phone);
    if (p.length >= 6) {
      const m = customers.find((c) => c.phone && matchPhone(c.phone) === p);
      if (m) return m;
    }
  }
  return null;
}

// Het échte afzendernummer uit de berichttekst van een 1-op-1 WhatsApp: de bridge
// en de Cloud-API plakken dat ALTIJD als laatste regel "Telefoon: +31…" onder de
// body. $ zonder /m matcht alleen het einde van de hele tekst — dus dit pakt nooit
// een nummer dat de klant zelf midden in het bericht typte.
export const senderPhoneFromText = (body) =>
  ((String(body || '').match(/telefoon:\s*(\+?[\d][\d\s()-]{6,})\s*$/i) || [])[1] || '').replace(/[^\d+]/g, '');

// STERKE match: alleen op telefoon of e-mail. Gebruikt om te beslissen of een nieuw
// bericht aan een BESTAANDE kaart mag worden gehangen (samenvoegen). Naam alleen is te
// zwak (en generieke namen als "Key Service" zorgen voor verkeerde samenvoegingen).
export function findCustomerStrong({ phone, email }) {
  const customers = db().customers;
  if (email && !nooitKlantMail(email)) {
    const m = customers.find((c) => c.email && c.email.toLowerCase() === email.toLowerCase());
    if (m) return m;
  }
  if (phone) {
    const p = matchPhone(phone);
    if (p.length >= 6) {
      const m = customers.find((c) => c.phone && matchPhone(c.phone) === p);
      if (m) return m;
    }
  }
  return null;
}

// Vergelijkers: telefoon op cijfers, adres genormaliseerd. "Ander adres" = geen van
// beide bevat de ander (zo telt "Lelystad" vs "Dorpsweg 1, Lelystad" NIET als anders,
// maar "Oudenbosch" vs "Lelystad" wél).
const normPhone = (p) => String(p || '').replace(/[^\d]/g, '').replace(/^0031/, '0').replace(/^31(?=\d{9})/, '0');
const normAddr = (a) => String(a || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export function phoneDiffers(a, b) { const x = normPhone(a), y = normPhone(b); return !!(x && y && x.length >= 8 && y.length >= 8 && x !== y); }
export function addressDiffers(a, b) {
  const x = normAddr(a), y = normAddr(b);
  return !!(x && y && !x.includes(y) && !y.includes(x));
}

// LEAD-INSTROOM WET (Regel 3): bestaande klantgegevens worden NOOIT automatisch
// overschreven. Afwijkingen (ander adres/telefoon/e-mail/naam) komen terug als
// SUGGESTIES — de mens beslist op de kaart of het klantrecord wordt bijgewerkt.
// Alleen LEGE velden aanvullen mag (dat overschrijft niets). De kaart zelf gebruikt
// altijd de gegevens uit de aanvraag (order.intake), dus de opdracht klopt sowieso.
export function upsertCustomer({ name, phone, email, address, source }, opts = {}) {
  // TUSSENPERSOON (24 nov 2026, audit D1). Twee vangrails, allebei vóór het koppelen:
  //  1. het adres staat op de lijst "opdrachtgevers en tussenpersonen" (of is van DRS) →
  //     het is geen klantgegeven: niet op zoeken, niet opslaan;
  //  2. vangnet zonder lijst: het adres hoort al bij een klant met een ANDERE naam én een
  //     ANDER nummer → dit is iemand anders; het adres is kennelijk van iemand die voor
  //     meerdere mensen mailt. Geen koppeling, wél een zichtbare melding op de opdracht.
  // De aanvraag zelf houdt het adres (order.intake): daar kan de factuur gewoon naartoe.
  let tussenpersoon = null;
  if (email && nooitKlantMail(email)) { tussenpersoon = { email, reden: 'lijst' }; email = ''; }
  let c = findCustomer({ name, phone, email });
  if (c && email && c.email && c.email.toLowerCase() === email.toLowerCase() && anderePersoon({ name, phone }, c)) {
    tussenpersoon = { email, reden: 'gedeeld', andereKlantId: c.id, andereNaam: c.name };
    email = '';
    c = findCustomer({ name, phone, email: '' }); // misschien kennen we deze persoon al op zijn nummer
  }
  if (c) {
    const suggestions = [];
    if (!c.phone && phone) c.phone = phone;
    if (!c.email && email) c.email = email;
    if (!c.address && address) c.address = address;
    if (address && addressDiffers(c.address, address)) suggestions.push({ field: 'adres', from: c.address, to: address });
    if (phone && phoneDiffers(c.phone, phone)) suggestions.push({ field: 'telefoon', from: c.phone, to: phone });
    if (email && c.email && email.toLowerCase() !== c.email.toLowerCase() && /@/.test(email)) suggestions.push({ field: 'e-mail', from: c.email, to: email });
    // Naam alleen als extra bevestiging: een afwijkende ECHTE naam wordt een suggestie.
    if (name && !isGenericName(name) && c.name && !isGenericName(c.name)
      && name.trim().toLowerCase() !== c.name.trim().toLowerCase()) {
      suggestions.push({ field: 'naam', from: c.name, to: name });
    }
    // Eerder als "Onbekende klant" opgeslagen en nu is er wél een echte naam? Aanvullen mag.
    if (name && !isGenericName(name) && (!c.name || isGenericName(c.name))) c.name = name;
    if (c.type === 'lead') c.type = 'klant';
    // Nog steeds geen echte naam? Dan blijft de kaart "Klant onbekend — aanvullen"
    // vragen (ook als het record al bij binnenkomst was aangemaakt).
    return { customer: c, created: false, changes: [], suggestions, unknownName: !c.name || isGenericName(c.name), tussenpersoon };
  }
  // WET (Regel 2): een generieke naam ("Key Service", "DRS", afzender-restjes) mag
  // NOOIT als klantnaam worden opgeslagen — dan heet het record "Onbekende klant" en
  // krijgt de kaart het label "Klant onbekend — aanvullen".
  const unknownName = !name || isGenericName(name);
  c = {
    id: id('cust'),
    name: unknownName ? 'Onbekende klant' : name,
    phone: phone || '',
    email: email || '',
    address: address || '',
    type: 'lead',
    source: source || 'handmatig',
    notes: '',
    createdAt: now(),
  };
  db().customers.push(c);
  return { customer: c, created: true, changes: [], suggestions: [], unknownName, tussenpersoon };
}

// Bouw snelle opzoek-maps (id -> klant/monteur). Geef die mee aan withRelations
// bij het verwerken van een LIJST opdrachten, zodat je niet per opdracht de hele
// klant-/monteurlijst doorzoekt (O(n²) -> O(n)).
export function buildMaps() {
  return {
    customers: new Map((db().customers || []).map((c) => [c.id, c])),
    monteurs: new Map((db().monteurs || []).map((m) => [m.id, m])),
  };
}

export function withRelations(order, maps) {
  const customer = maps ? (maps.customers.get(order.customerId) || null)
    : (db().customers.find((c) => c.id === order.customerId) || null);
  const monteur = maps ? (maps.monteurs.get(order.monteurId) || null)
    : (db().monteurs.find((m) => m.id === order.monteurId) || null);
  // DRS = afkomstig uit de opdracht-WhatsApp-groep (bv. "Raf Breda…").
  // Zelfde regel als overal (16 okt 2026): ook een "Plak opdracht"-kaart (bron "DRS WhatsApp
  // groep", geen herkomstgroep) is DRS — die kreeg wél een DRS-fee maar geen DRS-chip.
  const isDrs = isDrsOrder(order);
  // Bij welk DRS-rapport-kopje hoort de huidige status (voor de chip "DRS gemeld")?
  // Merk (Key Service / Schuifpuiservice) en — bij een geannuleerde opdracht — de reden:
  // gekozen door een mens, anders het voorstel van de vaste regels (24 nov 2026).
  return { ...order, customer, monteur, isDrs, drsCat: isDrs ? catVanStatus(order.status) : null,
    merkInfo: merkVan(order), annuleerInfo: order.status === 'geannuleerd' ? redenVan(order) : null };
}

// FOTO'S DIE DE KLANT AL HAD GESTUURD KOMEN OP DE OPDRACHT (28 nov 2026, klacht eigenaar: "een
// klant had foto's gestuurd via WhatsApp maar in de opdracht staan ze niet"). Oorzaak: een appje
// van een klant hangt alleen vanzelf aan een opdracht als die opdracht er AL is. Stuurt de klant
// zijn vraag en vijf foto's achter elkaar, dan bestaat de opdracht nog niet: de foto's bleven als
// losse berichten in Berichten staan en kwamen er nooit op.
// Regels (vast, geen AI): alleen 1-op-1 WhatsApp, alleen van het ECHTE afzendernummer dat bij deze
// opdracht hoort (intake-nummer of klantnummer — harde identificator, Regel 2), alleen berichten
// met een bijlage, vanaf 24 uur vóór het aanmaken van de opdracht. Een foto die al op een andere
// opdracht staat blijft daar. De klant en de opdracht zelf veranderen verder niet.
export function neemLosseFotosMee(order, { door = 'systeem' } = {}) {
  if (!order || order.deletedAt) return 0;
  const customer = (db().customers || []).find((c) => c.id === order.customerId) || {};
  const nummers = new Set([matchPhone((order.intake && order.intake.phone) || ''), matchPhone(customer.phone || '')].filter((n) => n && n.length >= 9));
  if (!nummers.size) return 0;
  const vanaf = new Date(order.createdAt || Date.now()).getTime() - 24 * 3600000;
  const elders = new Set();
  for (const o of db().orders || []) if (o.id !== order.id) for (const a of o.attachments || []) if (a && a.file) elders.add(a.file);
  const reviewVan = new Map((db().reviews || []).map((r) => [r.messageId, r]));
  let erbij = 0;
  for (const m of db().messages || []) {
    if (m.channel !== 'whatsapp' || m.group || !(m.attachments || []).length) continue;
    if (new Date(m.receivedAt || 0).getTime() < vanaf) continue;
    if (!nummers.has(matchPhone(m.fromPhone || senderPhoneFromText(m.body) || ''))) continue;
    const rev = reviewVan.get(m.id);
    if (rev && rev.orderId && rev.orderId !== order.id) continue;      // hoort bij een andere opdracht
    const nieuw = m.attachments.filter((a) => a && a.file && !elders.has(a.file));
    if (!nieuw.length) continue;
    const voor = (order.attachments || []).length;
    order.attachments = mergeAttachments(order.attachments || [], nieuw);
    const n = order.attachments.length - voor;
    if (!n) continue;                                                   // stond er al op
    erbij += n;
    order.thread = order.thread || [];
    order.thread.push({ id: id('thr'), channel: 'whatsapp', sender: m.sender || '', subject: '', body: m.body || '(bijlage)', at: m.receivedAt, attachments: nieuw, uitLosBericht: m.id });
    // Stond het losse bericht nog te wachten in de inbox? Dan is het hiermee afgehandeld.
    if (rev && !rev.orderId && rev.status === 'pending') { rev.status = 'approved'; rev.orderId = order.id; rev.mergedIntoOrder = order.id; rev.reviewedBy = door; rev.reviewedAt = now(); rev.meegenomen = true; }
  }
  if (erbij) {
    order.thread.sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
    logActivity(door, "foto's van de klant bij de opdracht gezet", `${order.title}: ${erbij} uit eerdere WhatsApp-berichten`);
    saveSoon();
  }
  return erbij;
}

// Maak van een (goedgekeurde) review een echte opdracht + klant.
export function applyReview(review, { actorName, overrides = {}, auto = false }) {
  const s = review.suggestion;
  const status = normalizeStatus(overrides.status || s.status);
  // INTAKE-GEGEVENS: de gegevens zoals ze in DÉZE aanvraag staan. De kaart gebruikt
  // altijd deze gegevens (dus de opdracht/monteur klopt altijd), het klantrecord
  // wordt NOOIT stil herschreven (Regel 3) — afwijkingen worden suggesties.
  const intake = {
    name: (overrides.customerName ?? s.customerName ?? '') || '',
    phone: (overrides.customerPhone ?? s.customerPhone ?? '') || '',
    email: (overrides.customerEmail ?? s.customerEmail ?? '') || '',
    address: (overrides.customerAddress ?? s.customerAddress ?? '') || '',
  };
  const { customer, suggestions: custSuggestions = [], unknownName, tussenpersoon } = upsertCustomer({
    ...intake,
    source: review.channel,
  });

  const defaultSource = review.drsBron ? 'DRS e-mail'
    : review.channel === 'whatsapp' ? 'Keyservice WhatsApp'
    : review.channel === 'email' ? 'Keyservice e-mail'
    : 'Handmatig';

  // LEAD-INSTROOM WET (Regel 1): elke goedgekeurde aanvraag wordt een NIEUWE kaart,
  // óók als deze klant al een open kaart heeft. Automatisch samenvoegen bestaat niet
  // meer — de nieuwe kaart krijgt een SUGGESTIE ("Mogelijk zelfde opdracht als kaart
  // X — samenvoegen?") en de mens beslist. Zelfde input geeft zo altijd zelfde
  // uitkomst; er verdwijnt nooit meer stil een aanvraag in een oude kaart.
  // NIEUWSTE open kaart (audit 16 sep): .find() gaf de OUDSTE, waardoor het zelfde-
  // moment-venster en de samenvoeg-suggestie naar een oude klus wezen — de pipeline
  // zelf (ingestMessageKern) sorteert al sinds juli op nieuwste.
  const openOrder = db().orders
    .filter((o) => o.customerId === customer.id && !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))[0];

  // VERFIJNING Regel 1 (25 jul, akkoord Abdel): "zelfde moment"-samenvoegen.
  // Heeft deze klant een open kaart die KORT geleden (venster, standaard 6 uur,
  // instelbaar, 0 = uit) is aangemaakt of bijgewerkt, dan is deze aanvraag vrijwel
  // altijd dezelfde klus (tweede appje, foto's erbij, website + DRS tegelijk) —
  // dan hangt hij DIRECT aan die kaart, met een zichtbare systeemnotitie. Is de
  // open kaart ouder, dan geldt Regel 1 onverkort: nieuwe kaart + suggestie.
  // Klantrecord-regels (2/3) veranderen niet: upsertCustomer hierboven heeft al
  // gematcht op harde identificatoren en niets stil overschreven.
  const mergeWindowH = getAutoMergeWindowHours();
  // Venster op CREATEDAT: "wanneer begon deze klus" — bewust niet updatedAt, want
  // die schuift op door elke handeling (dan zou een 3 weken oude kaart waar net op
  // is geantwoord een compleet nieuwe klus opslokken, en sloot het venster nooit).
  const openRefMs = openOrder ? new Date(openOrder.createdAt || openOrder.updatedAt).getTime() : NaN;
  // De mens heeft in het goedkeur-scherm iets WEZENLIJKS aangepast (andere kolom,
  // eigen titel, monteur gekozen)? Dan is dit bewust een eigen kaart — niet mergen.
  const humanChanged = !auto && (
    (overrides.status && normalizeStatus(overrides.status) !== normalizeStatus(s.status))
    || (typeof overrides.title === 'string' && overrides.title.trim() && overrides.title.trim() !== String(s.title || '').trim())
    || !!overrides.monteurId
    // Een herschreven omschrijving of gecorrigeerd adres is óók een bewuste eigen kaart
    // (audit 18 aug): die correcties gingen anders verloren in het stille samenvoegen.
    || (typeof overrides.description === 'string' && overrides.description.trim() && overrides.description.trim() !== String(s.problem || '').trim())
    || (typeof overrides.customerAddress === 'string' && overrides.customerAddress.trim() && overrides.customerAddress.trim() !== String(s.customerAddress || '').trim())
  );
  // Ander adres dan de open kaart? Dan is het vrijwel zeker een ANDERE klus — Regel 1.
  const otherAddress = !!(intake.address && addressDiffers((openOrder && openOrder.intake && openOrder.intake.address) || customer.address, intake.address));
  if (openOrder && mergeWindowH > 0 && Number.isFinite(openRefMs)
      && (Date.now() - openRefMs) < mergeWindowH * 3600000
      && !humanChanged && !otherAddress) {
    const origMsg2 = db().messages.find((m) => m.id === review.messageId);
    openOrder.thread = openOrder.thread || [];
    if (origMsg2) {
      openOrder.thread.push({
        id: id('thr'), channel: origMsg2.channel, sender: origMsg2.sender,
        subject: origMsg2.subject, body: origMsg2.body, at: origMsg2.receivedAt,
        attachments: origMsg2.attachments || [],
      });
      if (origMsg2.attachments && origMsg2.attachments.length) {
        openOrder.attachments = mergeAttachments(openOrder.attachments || [], origMsg2.attachments);
      }
    }
    openOrder.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (samenvoegen)', body: `Nieuwe aanvraag van dezelfde klant binnen ${mergeWindowH} uur — automatisch aan deze kaart toegevoegd. (Venster instelbaar bij Instellingen → Werkwijze; los te maken via de historie.)`, at: now() });
    if (custSuggestions.length) {
      const seen = new Set((openOrder.dataSuggestions || []).map((x) => `${x.field}:${x.to}`));
      openOrder.dataSuggestions = [...(openOrder.dataSuggestions || []), ...custSuggestions.filter((x) => !seen.has(`${x.field}:${x.to}`))];
    }
    // ZICHTBAAR maken (nooit stil): badge + teller + push, en spoed erft over.
    openOrder.customerReplied = true;
    openOrder.unreadReplies = (openOrder.unreadReplies || 0) + 1;
    openOrder.lastCustomerReplyAt = now();
    if (s.urgent) openOrder.urgent = true;
    // Intake-gaten aanvullen met déze aanvraag (nooit overschrijven — Regel 3) en de
    // probleemomschrijving AANVULLEN zodat een (latere) monteur-dispatch alles bevat.
    openOrder.intake = openOrder.intake || {};
    for (const k of ['name', 'phone', 'email', 'address']) {
      if (!openOrder.intake[k] && intake[k]) openOrder.intake[k] = intake[k];
    }
    const extraProblem = String(s.problem || '').trim();
    if (extraProblem && !String(openOrder.description || '').includes(extraProblem.slice(0, 60))) {
      openOrder.description = (openOrder.description ? `${openOrder.description}\n— Aanvulling: ` : '') + extraProblem;
    }
    // Is de kaart al naar de monteur? Stuur dan een korte AANVULLING naar dezelfde
    // groep — de nieuwe informatie mag nooit stil in de kaart blijven hangen.
    if (openOrder.sentToMonteur && origMsg2) {
      const mont = db().monteurs.find((m) => m.id === (openOrder.sentToMonteur.monteurId || openOrder.monteurId));
      if (mont && mont.waGroup) {
        db().outbox.unshift({
          id: id('out'), orderId: openOrder.id, group: mont.waGroup,
          groupId: groupIdForName(mont.waGroup) || undefined,
          phone: String(mont.phone || '').trim() || undefined, monteurName: mont.name,
          text: `*Aanvulling bij eerdere opdracht* — ${openOrder.title}\n${customer.name ? `Klant: ${customer.name}\n` : ''}${String(origMsg2.body || '').slice(0, 600)}`,
          status: 'queued', createdAt: now(), by: 'samenvoegen-aanvulling',
        });
        logActivity('systeem', 'aanvulling naar monteur', `${openOrder.title} -> ${mont.name}`);
      }
    }
    openOrder.updatedAt = now();
    review.status = auto ? 'auto_approved' : 'approved';
    review.finalStatus = openOrder.status;
    review.orderId = openOrder.id;
    review.mergedIntoOrder = true;
    review.correctedStatus = null;
    review.reviewedBy = actorName;
    review.reviewedAt = now();
    logActivity(actorName, 'aanvraag automatisch samengevoegd', `${customer.name || 'klant'}: ${openOrder.title} (binnen ${mergeWindowH}u)`);
    sendPush({ title: 'Aanvraag samengevoegd', body: `${customer.name || 'Klant'}: extra aanvraag toegevoegd aan "${openOrder.title}"`, url: '/' }).catch(() => {});
    pushNaarMonteur(openOrder, { title: 'Extra aanvraag van je klant', body: `${customer.name || 'Klant'}: toegevoegd aan "${openOrder.title}"` });
    try { neemLosseFotosMee(openOrder, { door: actorName }); } catch (e) { console.error('[losse-fotos]', e.message); }
    saveSoon();
    return openOrder;
  }

  const order = {
    id: id('ord'),
    title: overrides.title || s.title || 'Nieuwe opdracht',
    description: overrides.description ?? s.problem ?? '',
    status,
    // DRS-mail (review.drsBron): het inbox-scherm stuurt altijd de keuzelijst mee (standaard
    // "Keyservice e-mail") — die mag de DRS-herkomst niet wegpoetsen (review 16 okt).
    source: (review.drsBron && (!overrides.source || overrides.source === 'Keyservice e-mail')) ? 'DRS e-mail' : (overrides.source || defaultSource),
    // Herkomst-WhatsApp-groep (bv. "Raf breda…") voor de DRS-agenda en monteur-overzicht.
    originGroup: (db().messages.find((m) => m.id === review.messageId)?.group) || '',
    customerId: customer.id,
    monteurId: overrides.monteurId || null,
    appointmentAt: null,
    price: '',
    urgent: !!s.urgent,
    notes: '',
    messageId: review.messageId,
    // Gegevens van DEZE aanvraag (kaart-waarheid; klantrecord kan afwijken).
    intake,
    // "Klant onbekend — aanvullen": er is geen echte klantnaam uit de tekst gehaald.
    customerIncomplete: !!unknownName || undefined,
    // Suggestie: mogelijk zelfde opdracht als een al open kaart (mens beslist).
    mergeSuggestion: openOrder ? { orderId: openOrder.id, title: openOrder.title, at: now() } : undefined,
    // Suggesties: aanvraag wijkt af van het klantrecord (mens beslist over bijwerken).
    dataSuggestions: custSuggestions.length ? custSuggestions : undefined,
    // Het e-mailadres van deze aanvraag is van een tussenpersoon (of gedeeld met een andere
    // klant) en is daarom NIET als klantgegeven opgeslagen — het scherm legt dat uit.
    tussenpersoonHint: tussenpersoon ? { email: tussenpersoon.email, reden: tussenpersoon.reden, andereKlantId: tussenpersoon.andereKlantId || undefined, andereNaam: tussenpersoon.andereNaam || undefined, at: now() } : undefined,
    thread: [],
    attachments: [],
    createdAt: now(),
    updatedAt: now(),
    // Meteen als afgerond/geannuleerd goedgekeurd → ook het moment (review 16 okt).
    statusSince: now(),
    ...(status === 'afgerond' ? { completedAt: now() } : {}),
    ...(status === 'geannuleerd' ? { cancelledAt: now() } : {}),
  };
  // Het oorspronkelijke bericht als eerste item in de gesprekshistorie,
  // inclusief eventuele foto's/video's die de klant meestuurde.
  const origMsg = db().messages.find((m) => m.id === review.messageId);
  if (origMsg) {
    order.thread.push({
      id: id('thr'), channel: origMsg.channel, sender: origMsg.sender,
      subject: origMsg.subject, body: origMsg.body, at: origMsg.receivedAt,
      attachments: origMsg.attachments || [],
    });
    if (origMsg.attachments && origMsg.attachments.length) {
      order.attachments = dedupeAttachments(origMsg.attachments);
    }
    // Is er bij binnenkomst een automatische ontvangstbevestiging gestuurd? Toon die in
    // de historie en zet een vlag voor het icoontje op de kaart.
    if (origMsg.autoReplied) {
      order.thread.push({
        id: id('thr'), channel: 'email', outgoing: true, autoReply: true,
        sender: 'Keyservice (automatische bevestiging)',
        subject: origMsg.autoReplied.subject, body: origMsg.autoReplied.body, at: origMsg.autoReplied.at,
      });
      order.autoReplied = { at: origMsg.autoReplied.at };
    }
    // Zelfde voor de bevestiging via WhatsApp (27 nov 2026).
    if (origMsg.autoRepliedWa) {
      order.thread.push({ id: id('thr'), channel: 'whatsapp', outgoing: true, autoReply: true, sender: 'Keyservice (automatische bevestiging)', body: origMsg.autoRepliedWa.body, at: origMsg.autoRepliedWa.at });
      order.autoRepliedWa = { at: origMsg.autoRepliedWa.at };
    }
  }
  // Zichtbare SUGGESTIES op de kaart (niets is automatisch toegepast — de mens beslist).
  if (custSuggestions.length) {
    const note = `⚠ Deze aanvraag wijkt af van het klantrecord: ${custSuggestions.map((ch) => `${ch.field}: "${ch.from || '—'}" → "${ch.to}"`).join('; ')}. Niets automatisch gewijzigd — bijwerken kan met één klik op de kaart. De kaart zelf gebruikt de gegevens uit deze aanvraag.`;
    order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (gegevens-check)', body: note, at: now() });
    logActivity('systeem', 'afwijkende klantgegevens (suggestie)', `${customer.name}: ${custSuggestions.map((c) => c.field).join(', ')}`);
  }
  if (unknownName) {
    order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (gegevens-check)', body: 'Klant onbekend — er is geen echte klantnaam in dit bericht gevonden. Vul de klantgegevens aan op de kaart (de afzender is nooit automatisch de klant).', at: now() });
  }
  if (order.mergeSuggestion) {
    order.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (dubbel-check)', body: `Mogelijk zelfde opdracht als de open kaart "${order.mergeSuggestion.title}" van deze klant. Niets automatisch samengevoegd — samenvoegen kan met één klik, of negeer deze melding.`, at: now() });
  }
  db().orders.push(order);

  review.status = auto ? 'auto_approved' : 'approved';
  review.finalStatus = status;
  review.orderId = order.id;
  // Vergelijk met wat de AI oorspronkelijk dacht (aiStatus) — maar tel alléén een
  // ECHTE menselijke keuze als correctie. Het inbox-formulier staat standaard op
  // "nieuw" (en aiStatus kan nooit "nieuw" zijn), dus zonder deze guard telde ELKE
  // goedkeuring als correctie: de "juist ingedeeld"-statistiek stond daardoor
  // structureel op ~0% en de AI-feedback werd gevoed met nep-correcties.
  const aiThought = s.aiStatus || s.status;
  const humanPicked = !auto && overrides.status && normalizeStatus(overrides.status) !== 'nieuw';
  review.correctedStatus = (humanPicked && normalizeStatus(overrides.status) !== normalizeStatus(aiThought)) ? status : null;
  review.reviewedBy = actorName;
  review.reviewedAt = now();
  // Foto's die dezelfde klant vlak daarvoor los had geappt horen ook op deze opdracht.
  try { neemLosseFotosMee(order, { door: actorName }); } catch (e) { console.error('[losse-fotos]', e.message); }

  // Mens heeft de AI-categorie GECORRIGEERD -> dit is het sterkste leersignaal.
  // Sla het op zodat de AI het de volgende keer meeneemt.
  if (!auto && review.correctedStatus) {
    const msg = db().messages.find((m) => m.id === review.messageId);
    db().feedback.unshift({
      id: id('fb'),
      type: 'correction',
      at: now(),
      by: actorName,
      channel: review.channel,
      reason: 'Categorie gecorrigeerd',
      note: `AI koos "${aiThought}", mens koos "${status}"`,
      shouldBe: status,
      aiStatus: aiThought,
      sample: (msg?.body || '').slice(0, 400),
    });
  }

  saveSoon();
  logActivity(actorName, auto ? 'opdracht automatisch aangemaakt' : 'review goedgekeurd', order.title);
  return order;
}

// Verwerk een binnenkomend bericht: ontdubbelen -> opslaan -> AI categoriseren
// -> review aanmaken -> eventueel automatisch goedkeuren bij hoge zekerheid.
// IN-FLIGHT-SLOT (punt 25): hetzelfde bericht (zelfde externalId) mag niet twee keer
// TEGELIJK verwerkt worden — de gewone ontdubbeling kijkt pas ná de AI-stap, en in
// die seconden kon een herhaalde levering er nog langs. Het slot gaat altijd weer
// open (finally), ook als de verwerking mislukt — anders zou een échte herlevering
// na een AI-fout verloren gaan.
const _inVerwerking = new Set();
export async function ingestMessage(args) {
  const key = args && args.externalId ? String(args.externalId) : '';
  if (key) {
    if (_inVerwerking.has(key)) {
      const existing = db().messages.find((m) => m.externalId === key);
      return { message: existing || null, review: null, duplicate: true };
    }
    _inVerwerking.add(key);
  }
  try { return await ingestMessageKern(args); }
  finally { if (key) _inVerwerking.delete(key); }
}
// verzondenOp = de datum IN de mail (Date-header); backlog = de mail is al uren oud
// (bv. een FormSubmit-mail die pas wordt gelezen nadat de mailbox is gekoppeld). Beide
// alleen vanuit de IMAP-poller (6 okt 2026).
async function ingestMessageKern({ channel, sender, subject, body, group, groupId, externalId, attachments = [], forceRelevant = false, mailbox = '', inReplyTo = '', fromPhone = '', verzondenOp = '', backlog = false }) {
  const refT = verzondenOp ? new Date(verzondenOp).getTime() : NaN;
  // Stuurt de bridge naam ÉN groeps-id mee? Dan die koppeling meteen leren (self-healing:
  // valt de naam later weg door een WhatsApp-storing, dan kent het CRM de groep al).
  if (groupId && group) learnGroupAlias(groupId, group);
  // Groep-ID -> echte naam vertalen (als de bridge "groep <id>" levert door de
  // WhatsApp-storing). Vanaf hier gebruikt alles de vriendelijke naam: opdracht-groep-
  // herkenning, kaart-titel, statusscan en weergave.
  if (!group && groupId) group = `groep ${String(groupId).replace(/\D/g, '')}`;
  group = resolveGroupAlias(group);
  // Blijft het een kaal groeps-id (geen koppeling bekend)? Waarschuw het team dan
  // duidelijk (1x per groep per 12 uur): één tik in Instellingen → Koppelingen en
  // alles uit die groep wordt weer herkend. Zo blijft zo'n storing nooit meer stil.
  if (channel === 'whatsapp' && /^groep\s+\d{10,}$/i.test(String(group || ''))) {
    try {
      const s = db().settings;
      s._unknownGroupAlerts = s._unknownGroupAlerts || {};
      const key = String(group).replace(/\D/g, '');
      const lastT = s._unknownGroupAlerts[key] ? new Date(s._unknownGroupAlerts[key]).getTime() : 0;
      if (Date.now() - lastT > 12 * 3600000) {
        s._unknownGroupAlerts[key] = now();
        logActivity('systeem', 'onbekende WhatsApp-groep (koppelen!)', String(group));
        notifyPush('Onbekende WhatsApp-groep', `Berichten uit "${group}" komen zonder naam binnen. Koppel de groep in Instellingen → Koppelingen aan z'n echte naam — dan worden opdrachten er weer automatisch uit herkend en doorgestuurd.`);
      }
    } catch { /* melding mag verwerking nooit blokkeren */ }
  }
  // Ontdubbelen: zelfde bericht (zelfde externe id) nooit twee keer verwerken.
  if (externalId) {
    const existing = db().messages.find((m) => m.externalId && m.externalId === externalId);
    if (existing) return { message: existing, review: null, duplicate: true };
  }

  // INHOUD-ONTDUBBELEN: een opdracht die uit de DRS-groep wordt doorgestuurd naar
  // Youssef komt als (bijna) identieke tekst opnieuw binnen via WhatsApp. Herken
  // dit en hang het aan de bestaande opdracht/review i.p.v. een tweede kaart.
  const normBody = normalizeForDedup(body);
  // Telefoonnummer uit een bericht halen (genormaliseerd op cijfers). Twee berichten met
  // dezelfde tekst maar VERSCHILLENDE nummers zijn verschillende klanten -> NIET dedupen
  // (anders raakt een tweede echte lead met standaard-tekst verloren).
  const phoneOf = (t) => { const mm = String(t || '').match(/(?:\+?31|0)\s?6[\s-]?\d(?:[\s-]?\d){7}|\b0\d{1,3}[\s-]?\d{6,8}\b/); return mm ? mm[0].replace(/[^\d]/g, '').replace(/^31/, '0') : ''; };
  const myPhone = phoneOf(body);

  // Binnen dit bericht al identieke bijlages weghalen (bv. een formulier dat dezelfde
  // foto dubbel meestuurt).
  attachments = dedupeAttachments(attachments);

  // WEBSITE-DEDUP: dezelfde aanvraag komt vaak dubbel binnen — één keer rechtstreeks
  // van de site (POST /api/ingest/form) en één keer als (FormSubmit-)e-mail op de
  // mailbox. Die mail kan flink vertragen (aflevering + IMAP-poll), dus we kijken tot
  // 3 UUR terug en ontdubbelen op telefoon/e-mail. De tweede binnenkomst (incl.
  // bijlages, maar zonder identieke dubbelen) hangt aan de eerste lead i.p.v. een
  // tweede kaart te maken.
  // REACTIE-HERKENNING e-mail (deterministisch, hier al nodig): een antwoord in een
  // bestaande wisseling — Re:/Antw:-onderwerp of In-Reply-To-header — is nooit een
  // nieuwe aanvraag én mag ook niet door de website-dedup worden opgeslokt (het
  // geciteerde origineel onder de reply lijkt anders sprekend op de eerste aanvraag).
  const REPLY_SUBJECT_RE = /^\s*(re|aw|antw)\s*:/i;
  const isEmailReply = channel === 'email' && !forceRelevant
    && (REPLY_SUBJECT_RE.test(subject || '') || !!inReplyTo);

  const WEBSITE_LEAD_RE = /(nieuwe aanvraag via de website|submitted your form on|offerte-?aanvraag (schuifpui|via)|nieuwe (offerte|contact)aanvraag via|aanvraag via de website)/i;
  const looksWebsiteLead = !isEmailReply && (forceRelevant || WEBSITE_LEAD_RE.test(`${subject || ''}\n${body || ''}`));
  if (looksWebsiteLead) {
    // FormSubmit levert de mail-kopie soms ÚREN later af (bewezen: 3u01m — één
    // minuut buiten het oude 3-uursvenster, en dan stond dezelfde aanvraag alsnog
    // los in de inbox). Daarom: 72 uur terugkijken. Vangrail tegen het opslokken
    // van een ÉCHTE nieuwe aanvraag dagen later: buiten de eerste 3 uur is zelfde
    // telefoon/e-mail niet genoeg — dan moet ook de BERICHTTEKST overeenkomen
    // (de FormSubmit-kopie bevat letterlijk dezelfde klanttekst).
    // Referentie = het moment van de MAIL zelf (niet "nu"): een FormSubmit-mail die pas
    // dagen later wordt gelezen (mailbox net gekoppeld) moet tegen de directe aanvraag
    // van díe dag worden vergeleken (6 okt 2026).
    const now2 = Number.isFinite(refT) ? Math.min(Date.now(), refT) : Date.now();
    const winKort = now2 - 180 * 60000;        // 3 uur: zelfde contact volstaat
    const winLang = now2 - 72 * 3600000;       // 72 uur: contact + zelfde tekst
    const mailOf = (t) => ((String(t || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [])
      .map((e) => e.toLowerCase()).find((e) => !/keyservice247\.nl|keyservice-crm|formsubmit/.test(e)) || '');
    const myMail = mailOf(body);
    // Kern van de klanttekst: de langste regel (>25 tekens) die geen veldlabel is.
    const coreLine = (t) => {
      // Veldlabel vóór de regel (mét of zónder dubbele punt — de ruwe FormSubmit-
      // staart heeft "Bericht Mijn schuifpui...") strippen, dan de langste
      // overgebleven regel nemen. Zo vergelijken beide routes dezelfde klanttekst.
      const regels = String(t || '').split('\n')
        .map((r) => r.replace(/\s+/g, ' ').trim()
          .replace(/^(naam|name|telefoon(?:nummer)?|phone|e-?mail(?:adres)?|adres|address|woonplaats|plaats|onderwerp|subject|bericht|message|comment|toelichting|probleem|type)\b\s*[:|-]?\s*/i, ''))
        .filter((r) => r.length > 25 && !WEBSITE_LEAD_RE.test(r));
      return regels.sort((a, b) => b.length - a.length)[0] || '';
    };
    const myCore = normalizeForDedup(coreLine(body));
    const twin = db().messages.find((m) => {
      if (!m.receivedAt) return false;
      const t = new Date(m.receivedAt).getTime();
      if (t < winLang) return false;
      if (t > now2 + 24 * 3600000) return false; // niet tegen een veel látere aanvraag
      if (!WEBSITE_LEAD_RE.test(`${m.subject || ''}\n${m.body || ''}`)) return false;
      const tp = phoneOf(m.body);
      const tm = mailOf(m.body);
      const zelfdeContact = (myPhone && tp && tp === myPhone) || (myMail && tm && tm === myMail);
      if (!zelfdeContact) return false;
      // ACHTERSTAND (mail is al uren oud, bv. net gekoppelde mailbox): zelfde klant binnen
      // 3 dagen = vrijwel zeker dezelfde aanvraag die al rechtstreeks binnenkwam. Liever
      // geen dubbele oude aanvraag in de inbox.
      if (backlog && Math.abs(t - now2) <= 3 * 86400000) return true;
      // ALTIJD de klanttekst vergelijken — ook binnen 3 uur. Anders werd een tweede,
      // ECHTE aanvraag van dezelfde klant (andere klus, of vergeten informatie) als
      // duplicaat weggegooid en nergens bewaard. Heeft het bericht geen bruikbare
      // vrije tekst (alleen velden), dan blijft binnen 3 uur het contact volstaan.
      if (myCore) return normalizeForDedup(m.body).includes(myCore);
      return t >= winKort;
    });
    if (twin) {
      // Bewaking website-formulieren (6 okt 2026): vastleggen dat de FormSubmit-kopie van
      // deze directe lead WEL is aangekomen (zichtbaar in Instellingen → Koppelingen).
      if (channel === 'email' && !forceRelevant && !twin.formSubmitKopieAt) twin.formSubmitKopieAt = Number.isFinite(refT) ? new Date(now2).toISOString() : now();
      if (forceRelevant && !twin.directOokAt) twin.directOokAt = now();
      if (attachments && attachments.length) {
        // Identieke foto's (zelfde inhoud) niet nóg een keer toevoegen.
        twin.attachments = mergeAttachments(twin.attachments || [], attachments);
        const rev0 = db().reviews.find((r) => r.messageId === twin.id);
        if (rev0 && rev0.orderId) {
          const ord = db().orders.find((o) => o.id === rev0.orderId);
          if (ord) { ord.attachments = mergeAttachments(ord.attachments || [], attachments); ord.updatedAt = now(); }
        }
      }
      // De tekst van de tweede inzending nooit verliezen: als notitie onder de
      // bestaande aanvraag zetten, zodat een mens 'm alsnog ziet.
      const extra = String(body || '').replace(/\s+/g, ' ').trim();
      if (extra && !normalizeForDedup(twin.body).includes(normalizeForDedup(extra))) {
        twin.body = `${twin.body}\n\n— Zelfde klant stuurde dit ook (${new Date().toLocaleString('nl-NL')}):\n${extra.slice(0, 1500)}`;
      }
      saveSoon();
      logActivity('systeem', 'dubbele websitelead samengevoegd (site+mail)', `${sender || ''} ${myPhone || myMail}`.trim());
      return { message: twin, review: db().reviews.find((r) => r.messageId === twin.id) || null, duplicate: true };
    }
  }
  // TWEE KLANTEN, ZELFDE TEKST (audit D5, 23 nov 2026): een 1-op-1 bericht is alleen dubbel
  // als het van HETZELFDE nummer komt. Via de officiële route staat er geen "Telefoon:"-regel
  // in de tekst, waardoor de tweede klant met dezelfde zin stil verdween — geen bericht,
  // geen melding. Een reactie (duimpje) is nooit dubbel. Groepsberichten: ongewijzigd.
  const eigenAfzender = !group ? matchPhone(fromPhone || senderPhoneFromText(body) || '') : '';
  const isReactie = /\(reactie op een eerder bericht\)\s*$/.test(String(body || ''));
  if (normBody.length >= 20 && !isReactie) {
    const dayAgo = Date.now() - 24 * 3600 * 1000;
    const twin = db().messages.find((m) => {
      if (m.channel !== 'whatsapp' || new Date(m.receivedAt).getTime() < dayAgo) return false;
      if (normalizeForDedup(m.body) !== normBody) return false;
      if (!group && !m.group) {
        const andere = matchPhone(m.fromPhone || senderPhoneFromText(m.body) || '');
        if (eigenAfzender && andere && eigenAfzender !== andere) return false;
      }
      const tp = phoneOf(m.body);
      return !myPhone || !tp || tp === myPhone; // alleen dubbel bij gelijk/ontbrekend nummer
    });
    if (twin) {
      // HETZELFDE DAGRAPPORT TWEE KEER IN DE DRS-GROEP (audit 16 okt 2026): dat bericht werd
      // hier stil weggegooid, terwijl DRS het twee keer ziet (en kan factureren). Nu leest het
      // DRS-rapport-vangnet hem óók: alles staat al als gemeld uit het eerste bericht → alarm.
      if (channel === 'whatsapp' && group) {
        // Herhaling alleen als het eerdere exemplaar óók in een opdracht-groep stond; stond het in
        // een monteursgroep (eerst ter controle daar geplaatst), dan is dit de EERSTE keer bij DRS.
        try { verwerkEigenDrsRapport({ body, group, receivedAt: now(), messageId: `dup:${externalId || id('x')}`, sender, herhaling: !!(twin.group && isWhatsappOrderGroup(twin.group)) }); }
        catch (e) { console.error('[drs-rapport] herhaald rapport lezen mislukt:', e.message); }
      }
      // Hang aan de bijbehorende lopende opdracht als die er is.
      const rev = db().reviews.find((r) => r.messageId === twin.id && r.orderId);
      const order = rev ? db().orders.find((o) => o.id === rev.orderId && !o.archivedWeek) : null;
      if (order) {
        order.thread = order.thread || [];
        // Uit een GROEP (doorgestuurd DRS → monteursgroep) is dit letterlijk dezelfde tekst:
        // niet nóg een keer in de gesprekshistorie (2 okt 2026 — stond er dubbel in).
        if (!group) order.thread.push({ id: id('thr'), channel, sender: sender || '', subject: subject || '', body: body || '', at: now(), attachments: attachments || [] });
        if (attachments?.length) order.attachments = mergeAttachments(order.attachments || [], attachments);
        order.updatedAt = now();
        saveSoon();
        logActivity('systeem', 'dubbele WhatsApp (doorgestuurd) samengevoegd', order.title);
        return { message: twin, review: null, duplicate: true, mergedIntoOrder: order.id };
      }
      // Anders: nog in de inbox -> niet nog een review maken.
      logActivity('systeem', 'dubbele WhatsApp genegeerd', (body || '').slice(0, 40));
      return { message: twin, review: null, duplicate: true };
    }
  }

  const message = {
    id: id('msg'),
    channel,
    sender: sender || '',
    subject: subject || '',
    body: body || '',
    group: group || '',
    // Bron-markering: via welke mailbox/route kwam dit binnen (bv.
    // "contact@keyservice247.nl" of "website-direct"). Leeg = hoofdroute.
    mailbox: mailbox || '',
    externalId: externalId || '',
    // AFZENDERNUMMER APART BEWAARD (7 aug 2026). De bridge plakt het nummer als
    // laatste regel "Telefoon: +31…" onder de body; de officiële Meta-route doet dat
    // NIET en geeft het alleen als veld mee. Wie het nummer dus uit de tekst probeerde
    // te lezen (Berichten-scherm, klanthistorie) vond bij een officieel bericht niets,
    // en het appje leek spoorloos. Vanaf nu staat het altijd op het bericht zelf.
    fromPhone: String(fromPhone || '').replace(/[^\d+]/g, '') || senderPhoneFromText(body) || '',
    attachments: attachments || [],
    receivedAt: now(),
  };
  db().messages.push(message);
  // DRS-RAPPORT VANGNET (16 okt 2026): staat dit in de DRS-groep en is het óns dagrapport
  // ("*Afgerond:* / 4879 NB Etten-Leur"), dan worden die opdrachten afgevinkt als "gemeld
  // aan DRS" en gaat er een alarm uit als een opdracht voor de tweede keer als afgerond
  // gemeld wordt. Raakt de lead-instroom niet: maakt/wijzigt geen kaart of klant, alleen
  // het gemeld-vinkje. Fouten hier mogen het binnenkomende bericht nooit tegenhouden.
  if (channel === 'whatsapp' && group) {
    try { verwerkEigenDrsRapport({ body: message.body, group, receivedAt: message.receivedAt, messageId: message.id, sender: message.sender }); }
    catch (e) { console.error('[drs-rapport] rapport uit de groep lezen mislukt:', e.message); }
  }

  // Feedback meegeven aan de AI. Afwijzingen ("dit is géén opdracht") zijn het
  // belangrijkst, dus die krijgen voorrang: recente afwijzingen als concrete
  // voorbeelden + een samenvatting van ÁLLE afwijzingen (zodat niets verloren gaat,
  // ook al passen niet alle voorbeelden los in het AI-geheugen).
  const allFb = db().feedback || [];
  const rejects = allFb.filter((f) => f.type === 'reject' || f.reason !== 'Categorie gecorrigeerd');
  const corrections = allFb.filter((f) => f.type === 'correction');
  const learnings = [...rejects.slice(0, 25), ...corrections.slice(0, 10)];
  const rejectSummary = summarizeRejections(rejects);
  const companyProfile = getCompanyProfile();
  const suggestion = await classify({ channel, sender, subject, body, learnings, rejectSummary, companyProfile });
  // De AI-inschatting bewaren we als hint, maar alle binnenkomende klanten
  // landen standaard in "Open / Nieuw". De assistente bepaalt de rest.
  suggestion.aiStatus = suggestion.status;
  suggestion.status = firstStatusKey();

  // HET ÉCHTE AFZENDERNUMMER bij een 1-op-1 WhatsApp-bericht (WET Regel 2: harde
  // identificator — net als het échte afzenderadres bij e-mailreacties). Nieuwere
  // bridge/Cloud-API geeft het mee als fromPhone-veld; anders lezen we de laatste
  // regel "Telefoon: +31…" die de bridge altijd onder de body plakt. In een GROEP
  // is de afzender de doorstuurder (DRS/monteur), dus daar geldt dit bewust NIET.
  const waFromRaw = (channel === 'whatsapp' && !group)
    ? (String(fromPhone || '').replace(/[^\d+]/g, '') || senderPhoneFromText(body))
    : '';
  // Alleen een PLAUSIBEL nummer telt als afzender-identiteit (6-13 cijfers).
  // Een WhatsApp-LID (15-18 cijfers, bij een storing in de nummer-opzoeking van de
  // bridge) of ander onzin-id mag nooit als telefoonnummer het klantbestand in.
  const waFromDigits = waFromRaw.replace(/[^\d]/g, '').length;
  const waFrom = (waFromDigits >= 6 && waFromDigits <= 13) ? waFromRaw : '';
  // Verkeerde contactgegevens opschonen: nooit het eigen bedrijf, een reclame-/
  // magazine- of no-reply-adres als KLANT bewaren. Anders worden losse mensen verkeerd
  // samengevoegd en plakt reclame naar info@... aan kaarten.
  const JUNK_EMAIL_RE = /(keyservice247\.nl|keyservice-crm|@microsoft\.com|@bing|noreply|no-?reply|norep|do-?not-?reply|redactie@|nieuwsbrief|newsletter|mailchimp|sendgrid|mailing|bouwmagazine|facebookmail|linkedin|google\.com|formsubmit)/i;
  const COMPANY_PHONES = ['0850602359', '0031850602359']; // eigen bedrijfsnummer(s)
  const normPhone = (v) => String(v || '').replace(/[^\d]/g, '');
  if (suggestion.customerEmail && JUNK_EMAIL_RE.test(suggestion.customerEmail)) suggestion.customerEmail = '';
  if (suggestion.customerPhone && COMPANY_PHONES.includes(normPhone(suggestion.customerPhone))) suggestion.customerPhone = '';
  // Onzin-nummers uit de TEKST (bv. tikfout-handtekening "+278520207007866") mogen
  // nooit een klantrecord worden of de matching sturen: geen echt telefoonnummer is
  // langer dan 13 cijfers. Zet de AI twee nummers in één veld, knip dan het eerste
  // plausibele nummer eruit i.p.v. alles weg te gooien.
  if (suggestion.customerPhone && normPhone(suggestion.customerPhone).length > 13) {
    const first = (String(suggestion.customerPhone).match(/\+?\d[\d\s().-]{5,}/) || [''])[0];
    suggestion.customerPhone = (first && normPhone(first).length >= 6 && normPhone(first).length <= 13) ? first.trim() : '';
  }
  // Bij een 1-op-1 appje is het échte afzendernummer de betrouwbaarste identiteit:
  // gebruik het als klantnummer wanneer de tekst-extractie niets (bruikbaars) gaf.
  if (waFrom && !suggestion.customerPhone) suggestion.customerPhone = waFrom;
  // Website-formulieren komen van ons EIGEN adres (info@...); de echte klant staat in de
  // body bij "Email: ...". Als er nog geen geldig klant-adres is, haal het eerste
  // niet-bedrijfsadres uit de body. Zo gaat ook de auto-bevestiging naar de juiste klant.
  if (!suggestion.customerEmail) {
    const found = String(body || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
    const real = found.find((e) => !JUNK_EMAIL_RE.test(e));
    if (real) suggestion.customerEmail = real;
  }
  // Markeer overduidelijke marketing/niet-opdracht (mag nooit aan een kaart plakken).
  const MARKETING_RE = /(bing|microsoft advertising|places for business|google ads|adwords|nieuwsbrief|newsletter|unsubscribe|afmelden|advertenti|\bseo\b|nieuwe manieren om je bedrijf)/i;
  const looksMarketing = suggestion.aiNotOrder === true || MARKETING_RE.test(`${subject || ''} ${body || ''}`);
  // LEAD-INSTROOM WET (Regel 4): leveranciers-/webshop-post (orderbevestiging,
  // bestelling, factuur, verzend-/bezorgbericht, betaalherinnering, no-reply) wordt
  // STIL naar Overige geleid — nooit een pending lead, nooit een melding. Patronen
  // (code-basislijst + eigen patronen uit Instellingen) matchen alléén op afzender +
  // onderwerp, nooit op de body — een klant die over "de bestelling" schrijft wordt
  // dus niet geraakt. Website-formulieren winnen altijd (isFormLead verderop).
  const supplierHay = `${sender || ''} ${subject || ''}`.toLowerCase();
  const looksSupplier = channel === 'email' && !forceRelevant
    && getEmailFilters().some((p) => supplierHay.includes(p));
  // Heeft dit bericht duidelijke KLANTGEGEVENS? Dan is het een echte opdracht — ook al
  // staat er toevallig een woord als "afgerond/opgelost" in (klantwens). Zo voorkomen we
  // dat een echte aanvraag per ongeluk als "rapport" wordt weggefilterd.
  const hasPostcode = /\b\d{4}\s?[a-z]{2}\b/i.test(body || '');
  const hasCustomerData = !!(suggestion.customerPhone && (suggestion.customerAddress || hasPostcode))
    || /(volgende klant|nieuwe klant|naam\s*:\s*\S)/i.test(`${subject || ''} ${body || ''}`);
  // Status-/afrond-RAPPORTAGE van een medewerker (GEEN nieuwe opdracht), bv.
  // "Afgerond: Rosmalen 5247 HS", "Dagrapportage geannuleerde opdrachten", weekfactuur.
  // LET OP: een rapportage bevat vaak óók klant-achtige gegevens (postcodes/nummers van
  // de klussen waarover gerapporteerd wordt). Daarom telt het TOCH als rapport wanneer:
  // - er meerdere postcodes in staan (lijstje klussen ≠ één klant), of
  // - de "klant" een generieke naam is (bv. "Key Service" zelf).
  // Zo wordt een dagrapportage nooit meer een opdracht-kaart die automatisch naar de
  // monteur gaat, terwijl een échte aanvraag (één klant, één adres) er gewoon doorkomt.
  const REPORT_RE = /(\bafgerond\b|\bafgehandeld\b|\bgereed\b|klus\s*(af|klaar|geklaard)|weekfactuur|\bomzet\b|rapportage|dagrapport|geannuleerde opdracht(en)?)/i;
  const postcodeCount = (String(body || '').match(/\b\d{4}\s?[a-z]{2}\b/gi) || []).length;
  const looksReport = REPORT_RE.test(`${subject || ''} ${body || ''}`)
    && (!hasCustomerData || postcodeCount >= 2 || isGenericName(suggestion.customerName));

  // ONS EIGEN DAGRAPPORT / DE TERUGKOPPELING NAAR DRS. Elk bericht in de opdracht-groep
  // telde als mogelijke nieuwe aanvraag — óók de terugkoppeling die wij daar zelf elke dag
  // in zetten ("Afgerond / 5056AC Berkel-Enschot / Afspraken / 5171AE Kaatsheuvel"). Wat
  // daarmee gebeurde hing af van wat de AI er die keer van vond; vandaar "soms slaat hij
  // de plank mis". Dit is nu een VASTE regel, geen AI-oordeel: een bericht met minstens
  // één statuskopje op een eigen regel én twee of meer postcode-regels is een RAPPORT.
  // Zo'n bericht is nooit een aanvraag — het is bewijsmateriaal voor de statusscan.
  // 2 okt 2026 (casus "*Maandag 28-09* / *Afgrond:* / 4007 RS - Tiel / 7091 DV Dinxperlo"
  // werd een kaart): WhatsApp-opmaak (*vet*, _schuin_, ~doorgehaald~) eerst weghalen en
  // tikfouten in het kopje ("Afgrond", "Afgeront") toestaan. Een kopje mag ook direct
  // gevolgd worden door de eerste postcode ("Afgerond: 4007 RS Tiel").
  const rapportTekst = String(body || '').replace(/[*_~]/g, '');
  const RAPPORT_KOP = '(?:af\\s?ge?ro?n[dt]e?|afgehandeld|gereden|klaar|gedaan|offerte[s]?|afspra(?:ak|ken)|geannuleerd|annulering(?:en)?|geen gehoor|niet gedaan|open(?:staand)?)';
  const RAPPORT_KOP_RE = new RegExp(`^\\s*${RAPPORT_KOP}\\s*:?\\s*(?:\\d{4}\\s?[A-Za-z]{2}\\b.*)?$`, 'im');
  const POSTCODE_REGEL_RE = new RegExp(`^\\s*(?:${RAPPORT_KOP}\\s*:?\\s*)?\\d{4}\\s?[A-Za-z]{2}\\b`, 'gim');
  const postcodeRegels = (rapportTekst.match(POSTCODE_REGEL_RE) || []).length;
  // + EEN-REGEL-RAPPORT in de opdracht-groep (audit 16 okt 2026): "*Geannuleerd:* /
  // 4871DK Etten-Leur, …" (één postcode) gaf een vals "Onvolledig DRS-bericht" of — met een
  // telefoonnummer erin — zelfs een kaart die naar de monteur ging. Zelfde herkenning als
  // het DRS-rapport-vangnet: kopje + postcode eronder en géén Naam:/Adres:/Telefoon:-velden.
  let isEigenRapport = RAPPORT_KOP_RE.test(rapportTekst) && postcodeRegels >= 2;

  // Ruisfilter: bepaal of dit een echte aanvraag is of geklets. Geklets gaat
  // naar de "Overige"-lijst i.p.v. de gewone te-controleren inbox.
  const rel = scoreRelevance({ subject, body, hasAttachments: (attachments || []).length > 0 });
  // WhatsApp-groepfilter: opdrachten halen we vooral uit de ingestelde groep(en)
  // (standaard de DRS/"Raf Breda"-groep). Berichten uit andere groepen (monteur-
  // groepen van Youssef/Abdel/Oualid) zijn meestal collega-geklets -> "Overige".
  // UITZONDERING: noteert iemand daar concrete klantgegevens na een belletje
  // (telefoon + adres of postcode), dan is het wél een opdracht. Zo blijft de inbox
  // overzichtelijk én missen we geen echte intake.
  const fromOtherGroup = channel === 'whatsapp' && group && !isWhatsappOrderGroup(group);
  const hasIntakeData = !!(suggestion.customerPhone && (suggestion.customerAddress || hasPostcode));
  // GROEPSBERICHT = ALLEEN EEN OPDRACHT ALS HIJ COMPLEET IS (2 okt 2026, wens eigenaar:
  // "opdrachten komen 1 keer compleet binnen; aanvullingen regelt de assistente").
  // Casus: "klant in Geertruidenberg … kan je me een kostenoverzichtje geven?" (DRS-
  // collega die iets vraagt) en ons eigen dagrapport werden een kaart en gingen naar de
  // monteur. In een groep (DRS of monteur) telt een bericht nu ALLEEN als aanvraag met
  // een telefoonnummer dat LETTERLIJK in de tekst staat (niet door de AI verzonnen of
  // uit een plaatsnaam afgeleid) én een postcode of straat + huisnummer. Al het andere
  // groepsverkeer is gesprek → Overige (zichtbaar in de inbox, nooit een kaart).
  const tekstCijfers = String(body || '').replace(/[^\d]/g, '');
  const telDigits = String(suggestion.customerPhone || '').replace(/[^\d]/g, '');
  // Ook zonder AI (storing) deterministisch: een 06-/vast nummer in de tekst telt (myPhone),
  // net als een regel "Adres: Straat 12".
  const telInTekst = (telDigits.length >= 9 && tekstCijfers.includes(telDigits.slice(-9))) || !!(myPhone && !COMPANY_PHONES.includes(myPhone));
  const adresMetNummer = /[a-zà-ÿ]{3,}\.?\s+\d{1,5}\s?[a-z]?\b/i.test(String(suggestion.customerAddress || ''))
    || /^\s*\*?(adres|straat)\*?\s*:\s*\S.*\d/im.test(String(body || ''));
  // Strenge postcode voor deze toets (audit 3 okt): "2025 al", "2026 om" (jaartal + kort
  // woord) telden anders als postcode. NL-postcode: 1000-9999 + twee letters, niet SA/SD/SS
  // en geen gewoon Nederlands woordje.
  const POSTCODE_STOP = new Set(['al', 'om', 'en', 'is', 'op', 'in', 'te', 'of', 'er', 'de', 'je', 'we', 'ik', 'na', 'nu', 'ca', 'uw', 'zo', 'ja', 'ok', 'km', 'kg', 'cm', 'mm', 'eu', 'uu', 'sa', 'sd', 'ss', 'pm', 'am', 'st', 'nr']);
  const echtePostcode = [...String(body || '').replace(/[*_~]/g, '').matchAll(/\b([1-9]\d{3})\s?([a-z]{2})\b/gi)]
    .some((m) => isPostcodeLetters(m[2])); // zelfde regel als het DRS-rapport (audit D9)
  const groepIntakeCompleet = telInTekst && (echtePostcode || adresMetNummer);
  // EEN-REGEL-RAPPORT in de opdracht-groep (zie boven) — maar een COMPLETE opdracht van iemand
  // anders (bv. DRS: "Offerte: Jan de Vries, Hoofdstraat 12, 4879 NB …, 06…") mag NOOIT als ons
  // rapport in Overige verdwijnen (review 16 okt). Dus: van ons, óf geen complete opdracht.
  if (!isEigenRapport && channel === 'whatsapp' && !!group && isWhatsappOrderGroup(group) && lijktDrsRapport(body)
    && ((String(sender || '').trim() && afzenderVanOns(sender)) || !groepIntakeCompleet)) isEigenRapport = true;
  const isGroepsbericht = channel === 'whatsapp' && !!group;
  const groepsGesprek = isGroepsbericht && !groepIntakeCompleet;
  const otherGroupButOrder = fromOtherGroup && groepIntakeCompleet;
  const blockAsChatter = fromOtherGroup && !groepIntakeCompleet;
  // OPDRACHT-GROEP MET VOLLEDIGE KLANTGEGEVENS = ALTIJD een aanvraag (17 aug 2026).
  // Een echte DRS-doorzending (naam + adres + telefoon) belandde in Overige omdat er
  // "factuur DRS" in de opmerking stond — het woordfilter (NOT_ORDER_WORDS: "factuur")
  // won dan van alles. Absurd: een bericht MET klantgegevens uit een ANDERE groep werd
  // wél als opdracht herkend (otherGroupButOrder), maar uit de opdracht-groep zelf
  // niet. Deterministisch, geen AI-oordeel nodig. Eigen rapporten (isEigenRapport/
  // looksReport) winnen hier nog steeds van — die check staat eerder in de keten.
  const orderGroupIntake = channel === 'whatsapp' && !!group && isWhatsappOrderGroup(group) && groepIntakeCompleet;
  // De AI mag overrulen: zegt hij expliciet 'geen opdracht' (incasso/leverancier/
  // reclame), dan is het niet relevant — ongeacht wat de regels zeggen.
  const aiSaysNotOrder = suggestion.aiNotOrder === true;
  // Losse e-mail met DUIDELIJKE klant-intake (telefoon + adres/postcode) is vrijwel
  // zeker een echte aanvraag -> "Te controleren" (een mens beoordeelt 'm), ook als de
  // AI twijfelde. Alleen harde reclame/nieuwsbrief (unsubscribe/adverteren) blijft
  // uitgesloten. Veilig, want Te controleren wordt handmatig gekeurd — nooit auto-opdracht.
  const HARD_MARKETING_RE = /(nieuwsbrief|newsletter|unsubscribe|afmelden|advertenti|\bseo\b|bing|microsoft advertising|google ads|adwords|factuur|incasso|aanmaning)/i;
  // Een e-mailREACTIE (isEmailReply, hierboven bepaald) is GEEN nieuwe aanvraag —
  // ook al staan er geciteerde klantgegevens in. Het hoort in de gesprekshistorie
  // van de lopende kaart; nooit een losse kaart of inbox-item met samenvoeg-gedoe.
  // (Fwd:/doorgestuurd telt bewust NIET als reactie: dat is vaak wél een nieuwe klant.)
  const emailIntake = channel === 'email' && !isEmailReply && hasIntakeData && !looksReport && !looksSupplier
    && !HARD_MARKETING_RE.test(`${subject || ''} ${body || ''}`);
  if (emailIntake) suggestion.aiNotOrder = false;
  // Volgorde is bewust: leveranciersfilter wint van intake-herkenning (een order-
  // bevestiging van een webshop bevat ook een adres + telefoonnummer!), maar het
  // website-formulier (isFormLead, verderop) wint van alles.
  // ANTWOORD OP ONZE EIGEN MAIL. Het leveranciersfilter kijkt onder andere naar het woord
  // "factuur" in het onderwerp — en onze eigen facturen heten letterlijk
  // "Factuur 2026-0001 — Key Service 24/7". Een klant die daarop antwoordt ("ik heb
  // betaald maar de deur klemt nog steeds") verdween daardoor stil in Overige, terwijl de
  // herinneringsmail juist uitnodigt om te reageren. Is het aantoonbaar ONS verkeer — een
  // antwoord op een mail die wij zelf verstuurden (messageId staat op een kaart), of een
  // Re: van een bekend klantadres — dan geldt het leveranciersfilter niet.
  const antwoordOpOnzeMail = !!(inReplyTo && db().orders.some((o) =>
    (o.thread || []).some((t) => t.messageId && (String(inReplyTo).includes(t.messageId) || t.messageId === inReplyTo))));
  const afzenderMail = channel === 'email'
    ? ((String(sender || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [''])[0]) : '';
  const eigenKlantReply = isEmailReply && !!(afzenderMail && findCustomerStrong({ email: afzenderMail }));
  const onsVerkeer = antwoordOpOnzeMail || eigenKlantReply;
  suggestion.relevant = (looksSupplier && !onsVerkeer) ? false
    : emailIntake ? true
    : (aiSaysNotOrder || looksMarketing || looksReport || isEigenRapport || groepsGesprek) ? false
    : (blockAsChatter ? false : ((otherGroupButOrder || orderGroupIntake) ? true : rel.relevant));
  // Website-formulieren (offerte/contact), ook als ze via FormSubmit worden doorgestuurd
  // vanaf een noreply-adres, zijn ALTIJD een echte aanvraag. Herken de kenmerkende
  // FormSubmit-/formuliertekst en behandel als lead (niet de activatie-mail van FormSubmit).
  const hay = `${subject || ''} ${body || ''}`;
  const isWebsiteForm = /submitted your form on/i.test(hay)
    || /offerteaanvraag via keyservice247|nieuwe (offerte|contact)aanvraag via/i.test(hay)
    || /aanvraag via de website/i.test(hay);
  const isFormActivation = /activate formsubmit|one step away from making forms/i.test(hay);
  // Website-formulieren zijn ALTIJD een echte aanvraag -> Te controleren.
  // KEIHARD: een directe lead van de eigen site (forceRelevant) of een herkende
  // formulier-mail mag door NIEMAND worden overruled — niet door de AI ('geen
  // opdracht'), niet door het marketing- of rapportfilter. Eerder belandden
  // ads-leads daardoor stil in Overige en kreeg de klant geen ontvangstbevestiging.
  const isFormLead = forceRelevant || (isWebsiteForm && !isFormActivation);
  // Onthouden op het bericht: bij een websiteformulier (ook via de FormSubmit-mail) vulde de
  // klant zijn telefoonnummer zelf in — daar mag de ontvangstbevestiging via WhatsApp heen.
  if (isFormLead) message.formLead = true;
  if (isFormLead) {
    suggestion.relevant = true;
    suggestion.aiNotOrder = false;
  }
  if ((looksMarketing || looksReport || looksSupplier || isEigenRapport) && !isFormLead && !emailIntake && !onsVerkeer) { suggestion.aiNotOrder = true; suggestion.confidence = Math.min(suggestion.confidence ?? 0.1, 0.1); }
  suggestion.relevanceReason = isFormLead
    ? 'Website-formulier (offerte/contactaanvraag) — als opdracht voorgesteld.'
    : looksSupplier
    ? 'Leveranciers-/webshop-mail (bestelling/factuur/verzending/no-reply) — stil naar Overige.'
    : emailIntake
    ? 'E-mail met duidelijke klantgegevens (telefoon + adres) — als aanvraag voorgesteld.'
    : looksReport
    ? 'Status-/afrond-rapport van een medewerker — geen nieuwe opdracht (naar Overige).'
    : looksMarketing
    ? 'Reclame/marketing of nieuwsbrief (bv. Bing/Microsoft/advertenties) — naar Overige.'
    : isEigenRapport ? 'Eigen dagrapport (statuskopje + postcodes) — geen opdracht; de statusscan leest het wel.'
    : blockAsChatter ? `Collega-bericht uit groep "${group}" zonder duidelijke klantgegevens — naar Overige.`
    : groepsGesprek ? `Gesprek in groep "${group}" — geen complete opdracht (telefoonnummer + adres/postcode ontbreken). Geen kaart; naar Overige.`
    : orderGroupIntake ? `Opdracht-groep "${group}" met volledige klantgegevens (telefoon + adres) — als opdracht voorgesteld.`
    : otherGroupButOrder ? `Klantgegevens (telefoon + adres) herkend in groep "${group}" — als opdracht voorgesteld.`
    : aiSaysNotOrder ? 'AI: dit is geen klantopdracht (bv. incasso/leverancier/reclame).' : rel.reason;

  // LEAD-INSTROOM WET (Regel 1): AANVRAAG-verkeer (opdracht-groepen, website-
  // formulieren, e-mail mét intake-gegevens, vangnet-treffers) wordt NOOIT meer
  // automatisch aan een lopende kaart gehangen — dat wordt bij goedkeuren een NIEUWE
  // kaart met een samenvoeg-suggestie (zie applyReview). Alleen REACTIE-verkeer
  // (een 1-op-1 appje of e-mail zonder intake-kenmerken, van een klant met een open
  // kaart) blijft als bericht in de gesprekshistorie komen — anders zou elk
  // "ok, tot morgen!" een losse kaart worden en sterft de chat-weergave + het
  // "Nieuw bericht"-belletje.
  const isOrderGroupMsg = channel === 'whatsapp' && !!group && isWhatsappOrderGroup(group);
  const isNewAanvraag = !isEmailReply && (isFormLead || emailIntake || isOrderGroupMsg || otherGroupButOrder);
  // Bij een e-mailREACTIE is het ECHTE afzenderadres leidend voor de koppeling aan
  // de kaart — de AI-extractie kan bij replies per ongeluk gegevens uit de
  // geciteerde tekst pakken.
  const fromEmail = channel === 'email'
    ? ((String(sender || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [''])[0])
    : '';
  // HARDE afzender-treffer: het échte e-mailadres (bij een reply) of het échte
  // WhatsApp-afzendernummer (1-op-1). Zo'n treffer wint van het AI-oordeel
  // "geen opdracht" (looksMarketing): een klant die z'n afspraak annuleert of iets
  // korts terugstuurt hoort ALTIJD in de gesprekshistorie van z'n kaart — nooit
  // als losse lead. Het leveranciersfilter (Regel 4, expliciete lijst) blijft wel
  // boven alles gaan, en aanvraag-verkeer blijft een nieuwe kaart (Regel 1).
  const hardSender = (isEmailReply && fromEmail ? findCustomerStrong({ email: fromEmail }) : null)
    || (waFrom ? findCustomerStrong({ phone: waFrom }) : null);
  // GROEPSBERICHTEN worden NOOIT automatisch aan een lopende kaart gehangen (2 okt 2026,
  // wens eigenaar "automatische aanvullingen hebben we geen behoefte aan"): een collega
  // die in de monteursgroep een klantnummer noemt, werd anders als "reactie van de
  // klant" in een oude opdracht gezet. Alleen 1-op-1 en e-mail van de klant zelf.
  const existingCustomer = (isNewAanvraag || isGroepsbericht || (looksSupplier && !isFormLead && !onsVerkeer)) ? null
    : (hardSender
      || ((looksMarketing && !isFormLead && !onsVerkeer) ? null
        : findCustomerStrong({ phone: suggestion.customerPhone, email: suggestion.customerEmail })));
  if (existingCustomer) {
    // zoek een nog lopende (niet-afgeronde/geannuleerde/ingeklapte) opdracht
    // De MEEST RECENTE open kaart, niet de oudste. db().orders staat oudste-eerst, dus
    // .find() pakte altijd de eerste open kaart van die klant — een antwoord over de
    // nieuwe klus belandde daardoor bij een oude opdracht en de nieuwe kaart leek
    // onbeantwoord. Ook het 6-uurs-samenvoegvenster keek daardoor naar de verkeerde kaart.
    const openOrder = db().orders
      .filter((o) => o.customerId === existingCustomer.id && !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))[0];
    if (openOrder) {
      openOrder.thread = openOrder.thread || [];
      openOrder.thread.push({
        id: id('thr'), channel, sender: sender || '',
        subject: subject || '', body: body || '', at: now(),
        attachments: attachments || [],
      });
      // Bijlagen ook op opdracht-niveau verzamelen (foto's/video's van de klant),
      // zonder identieke dubbelen.
      if (attachments && attachments.length) {
        openOrder.attachments = mergeAttachments(openOrder.attachments || [], attachments);
      }
      // Markeer dat de KLANT heeft gereageerd -> melding op de kaart.
      openOrder.customerReplied = true;
      openOrder.unreadReplies = (openOrder.unreadReplies || 0) + 1;
      openOrder.lastCustomerReplyAt = now();
      openOrder.updatedAt = now();
      // vul ontbrekende klantgegevens aan
      if (!existingCustomer.email && suggestion.customerEmail) existingCustomer.email = suggestion.customerEmail;
      if (!existingCustomer.phone && suggestion.customerPhone) existingCustomer.phone = suggestion.customerPhone;
      if (!existingCustomer.address && suggestion.customerAddress) existingCustomer.address = suggestion.customerAddress;
      // …en óók de LEGE intake-velden van de kaart (gegevens uit de gesprekshistorie
      // horen vanzelf op de kaart te komen — nooit overschrijven, alleen aanvullen;
      // een generieke naam zoals "U"/"Key Service" wordt nooit een klantnaam).
      openOrder.intake = openOrder.intake || {};
      if (!openOrder.intake.name && suggestion.customerName && !isGenericName(suggestion.customerName) && String(suggestion.customerName).trim().length >= 2) openOrder.intake.name = suggestion.customerName;
      if (!openOrder.intake.phone && suggestion.customerPhone) openOrder.intake.phone = suggestion.customerPhone;
      if (!openOrder.intake.email && suggestion.customerEmail) openOrder.intake.email = suggestion.customerEmail;
      if (!openOrder.intake.address && suggestion.customerAddress) openOrder.intake.address = suggestion.customerAddress;
      // Noemt het bericht een ÁNDER adres dan bekend? Niet stil overschrijven (nog geen
      // mens naar gekeken), maar wél duidelijk waarschuwen op de kaart — anders rijdt de
      // monteur straks naar het verkeerde adres.
      if (suggestion.customerAddress && addressDiffers(existingCustomer.address, suggestion.customerAddress)) {
        openOrder.thread.push({ id: id('thr'), channel: 'systeem', outgoing: true, sender: 'Systeem (gegevens-check)', body: `⚠ LET OP: in dit bericht staat een ANDER adres: "${suggestion.customerAddress}" — bekend op de kaart: "${existingCustomer.address}". Even bij de klant checken welk adres klopt vóór het inplannen.`, at: now() });
      }
      saveSoon();
      logActivity('systeem', 'bericht aan bestaande opdracht', `${existingCustomer.name}: ${openOrder.title}`);
      notifyPush('Nieuwe reactie van klant', `${existingCustomer.name || 'Klant'} reageerde op: ${openOrder.title}`);
      // Ook de monteur van de kaart (21 sep): zijn klant reageerde.
      pushNaarMonteur(openOrder, { title: 'Reactie van je klant', body: `${existingCustomer.name || 'Klant'}: ${String(body || '').replace(/\s+/g, ' ').slice(0, 90)}` });
      if (getCrmAlerts().notifyReplies) queueCrmWhatsappAlert(`💬 CRM: ${existingCustomer.name || 'een klant'} reageerde op de lopende kaart "${openOrder.title}". Even kijken in het dashboard.`);
      return { message, review: null, mergedIntoOrder: openOrder.id, suggestion };
    }
  }

  // Klantgegevens alvast bewaren — maar ALLEEN voor echt aanvraag-verkeer met een
  // betrouwbaar contact. WET (Regel 5): een los 1-op-1 appje maakt NOOIT automatisch
  // een klant aan; dat gebeurt pas als een mens de aanvraag goedkeurt.
  if (isNewAanvraag && suggestion.relevant && (suggestion.customerEmail || suggestion.customerPhone)) {
    upsertCustomer({
      name: suggestion.customerName,
      phone: suggestion.customerPhone,
      email: suggestion.customerEmail,
      address: suggestion.customerAddress,
      source: channel,
    });
  }

  const review = {
    id: id('rev'),
    messageId: message.id,
    channel,
    suggestion,
    // Geklets komt als 'overige' binnen (aparte lijst), echte aanvragen als 'pending'.
    status: suggestion.relevant ? 'pending' : 'overige',
    finalStatus: null,
    orderId: null,
    correctedStatus: null,
    reviewedBy: null,
    reviewedAt: null,
    createdAt: now(),
  };
  // ONVOLLEDIGE OPDRACHT UIT DE OPDRACHT-GROEP (4 okt 2026, keuze eigenaar): een DRS-
  // bericht met wél een deel van de klantgegevens (telefoon, postcode, straat+nummer of
  // "Naam:/Adres:"-regels) maar niet compleet, verdween stil in "Geen aanvraag". Het blijft
  // daar (geen kaart — opdrachten komen compleet binnen), maar krijgt een vlag, een melding
  // en een teller in de inbox, zodat de assistente het kan controleren.
  if (review.status === 'overige' && isOrderGroupMsg && groepsGesprek && !isEigenRapport && !looksReport
      && (!!myPhone || telInTekst || echtePostcode || adresMetNummer
        || /^\s*\*?(naam|adres|woonplaats|telefoon|tel\.?)\*?\s*:/im.test(String(body || '')))) {
    review.onvolledigeOpdracht = true;
    suggestion.relevanceReason = `Mogelijk een ONVOLLEDIGE opdracht uit "${group}" (klantgegevens deels aanwezig: ${[myPhone || telInTekst ? 'telefoon' : '', echtePostcode ? 'postcode' : '', adresMetNummer ? 'adres' : ''].filter(Boolean).join(', ') || 'naam/adres-regels'}) — geen kaart gemaakt. Controleer en keur zo nodig goed.`;
    notifyPush('Onvolledig DRS-bericht', `${sender || group}: ${String(body || '').replace(/\s+/g, ' ').slice(0, 90)} — staat bij "Geen aanvraag", controleer even.`);
  }
  // DRS PER E-MAIL (16 okt 2026, eigenaar vroeg DRS om opdrachten óók te mailen): komt de mail
  // van een ingesteld DRS-adres, dan wordt de kaart bij goedkeuren een DRS-opdracht (bron
  // "DRS e-mail") — anders telde hij niet in het DRS-rapport en kreeg hij geen fee.
  if (channel === 'email' && fromEmail && !isEmailReply && isDrsEmailAfzender(fromEmail)) review.drsBron = true;
  db().reviews.push(review);

  // AFMELDEN VOOR DE CAMPAGNE (punt 16): de voettekst vraagt om "afmelden" te antwoorden
  // — dat woord staat ook in het niet-opdracht-filter, dus zo'n antwoord belandde in
  // Overige zonder dat het vinkje ooit werd gezet. Nu automatisch verwerkt.
  if (channel === 'email' && fromEmail && /^\s*(re:\s*)?afmelden\b/i.test(`${subject || ''}`.trim()) || (channel === 'email' && fromEmail && /^\s*afmelden\b/i.test(String(body || '').trim()))) {
    const kl = findCustomerStrong({ email: fromEmail });
    if (kl && !kl.campaignOptOut) { kl.campaignOptOut = true; logActivity('systeem', 'campagne-afmelding verwerkt', kl.name || fromEmail); }
  }
  // MAIL VAN EEN BEKENDE KLANT IN "GEEN AANVRAAG" (punt 13): niet geruisloos — een
  // verkeerd ingedeelde klantmail is precies wat je wél wilt zien.
  if (review.status === 'overige' && channel === 'email' && fromEmail && findCustomerStrong({ email: fromEmail })) {
    notifyPush('Mail van bekende klant bij "Geen aanvraag"', `${sender || fromEmail} — ${String(subject || body || '').replace(/\s+/g, ' ').slice(0, 70)}. Check even of dit toch een vraag is.`);
  }

  const threshold = autoApproveThreshold();
  // WET (Regel 5, verfijnd 27 jul op verzoek Abdel): aanvragen uit de OPDRACHT-
  // GROEPEN én van het EIGEN WEBSITEFORMULIER mogen boven de ingestelde drempel
  // automatisch een kaart worden. STRIKT: alleen de DIRECTE site-POST
  // (forceRelevant) telt — een mail die op formuliertekst LIJKT (FormSubmit-kopie,
  // geciteerd origineel onder een Re:, webshop-mail met zo'n zin erin) kan anders
  // langs het leveranciersfilter een kaart worden. Verder verplicht: échte
  // contactgegevens en geen generieke naam, en nooit een e-mailreactie. Losse
  // 1-op-1 appjes en losse e-mails blijven ALTIJD eerst langs een mens.
  // Drempel 0 = alles handmatig.
  const formAutoOk = forceRelevant && !isEmailReply
    && !!(suggestion.customerPhone || suggestion.customerEmail)
    && !isGenericName(suggestion.customerName);
  // UITBREIDING (18 sep 2026, akkoord Abdel — "moeten nog steeds handmatig
  // accepteren"): met settings.autoApproveAllChannels AAN geldt de drempel óók voor
  // losse e-mails en 1-op-1 WhatsApp. Dezelfde vangrails: alleen een échte pending
  // lead (nooit Overige/leveranciers/marketing), nooit een e-mailreactie, échte
  // contactgegevens en geen generieke naam. Standaard UIT = Regel 4 ongewijzigd.
  const losAutoOk = !!(db().settings || {}).autoApproveAllChannels
    && review.status === 'pending' && !isEmailReply && !looksMarketing && !isOrderGroupMsg && !forceRelevant
    && !!(suggestion.customerPhone || suggestion.customerEmail)
    && !isGenericName(suggestion.customerName);
  // Heeft de klant van een GROEPSbericht al een open opdracht? Dan nooit automatisch
  // goedkeuren — anders hangt het zelfde-moment-venster hem stil aan die kaart en gaat er
  // een "Aanvulling" naar de monteur. De assistente beslist (inbox toont "Bekende klant").
  // Precies het geval waarin applyReview hem anders STIL zou samenvoegen (zelfde-moment-
  // venster, zelfde adres); buiten het venster of bij een ander adres wordt het gewoon een
  // nieuwe kaart met samenvoeg-suggestie (Regel 1) en mag de automatiek door.
  const groepKlantOpen = isGroepsbericht && (() => {
    const k = findCustomerStrong({ phone: suggestion.customerPhone, email: suggestion.customerEmail });
    const vensterH = getAutoMergeWindowHours();
    if (!k || !(vensterH > 0)) return false;
    const open = db().orders
      .filter((o) => o.customerId === k.id && !o.archivedWeek && !['afgerond', 'geannuleerd'].includes(o.status))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))[0];
    if (!open) return false;
    const t = new Date(open.createdAt || open.updatedAt).getTime();
    if (!(Date.now() - t < vensterH * 3600000)) return false;
    return !(suggestion.customerAddress && addressDiffers((open.intake && open.intake.address) || k.address, suggestion.customerAddress));
  })();
  if (groepKlantOpen) review.autoOvergeslagen = 'klant heeft al een open opdracht — handmatig beoordelen';
  // OPNIEUW GEPOSTE DRS-OPDRACHT (audit 16 okt 2026): zelfde telefoon of postcode als een
  // DRS-opdracht die de afgelopen 30 dagen al is AFGEROND/GEANNULEERD of ingeklapt? Dan niet
  // stil automatisch een tweede kaart (die óók naar de monteur gaat en een tweede DRS-fee
  // kost) — de assistente beslist. Open kaarten volgen gewoon Regel 1 (kaart + suggestie).
  let groepRecentAfgesloten = null;
  if (isOrderGroupMsg && !groepKlantOpen && !isEigenRapport && !groepsGesprek && review.status === 'pending') {
    try { groepRecentAfgesloten = zoekMogelijkDubbel({ phone: suggestion.customerPhone, address: suggestion.customerAddress, tekst: body, alleenAfgesloten: true, alleenDrs: true }); } catch { groepRecentAfgesloten = null; }
    if (groepRecentAfgesloten) {
      const st = { afgerond: 'afgerond', geannuleerd: 'geannuleerd' }[groepRecentAfgesloten.status] || 'ingeklapt';
      review.autoOvergeslagen = `zelfde ${groepRecentAfgesloten.opTelefoon ? 'telefoonnummer' : 'adres'} als "${String(groepRecentAfgesloten.titel).slice(0, 50)}" (${st} ${groepRecentAfgesloten.datum}) — opnieuw gepost? Controleer of het een nieuwe klus is`;
      review.mogelijkDubbel = { orderId: groepRecentAfgesloten.orderId, titel: groepRecentAfgesloten.titel, status: groepRecentAfgesloten.status, datum: groepRecentAfgesloten.datum };
    }
  }
  // AI UITGEVALLEN (audit G1, 23 nov 2026): dan delen vaste trefwoorden het bericht in, met
  // een vaste "zekerheid" van 55-80%. Dat getal mag NOOIT tellen voor automatisch
  // goedkeuren — in de proef werd zo een reclamemail een opdracht. Het bericht blijft in de
  // inbox voor een mens. (Zonder AI-sleutel, de bewuste demo-stand, verandert er niets.)
  const aiUitgevallen = /ai-fallback/.test(String(suggestion.engine || ''));
  if (aiUitgevallen && review) review.autoOvergeslagen = review.autoOvergeslagen || 'AI niet beschikbaar — op trefwoorden ingedeeld';
  if ((isOrderGroupMsg || formAutoOk || losAutoOk) && !isEigenRapport && !groepsGesprek && !groepKlantOpen && !groepRecentAfgesloten && suggestion.relevant && !suggestion.aiNotOrder && threshold > 0 && suggestion.confidence >= threshold && !aiUitgevallen) {
    applyReview(review, { actorName: 'AI (automatisch)', auto: true });
  }

  // VANGNET: komt een website-lead via de FormSubmit-MAIL binnen zonder dat de
  // directe website->CRM-koppeling dezelfde lead (telefoon/e-mail) in de afgelopen
  // 20 min aanleverde, dan is de directe koppeling mogelijk stuk -> direct alarm.
  // TERUGGEVONDEN (6 okt 2026): een al uren oude website-mail zonder directe aanvraag =
  // een aanvraag die de directe route miste (bv. tijdens een update van het CRM). Geen
  // alarm per stuk, wel een duidelijke uitleg op het inbox-item; de IMAP-poller stuurt
  // één samenvattende melding.
  if (backlog && isWebsiteForm && !forceRelevant && !isFormActivation && review.status === 'pending') {
    message.teruggevonden = true;
    suggestion.relevanceReason = `TERUGGEVONDEN — deze website-aanvraag${Number.isFinite(refT) ? ` van ${new Date(refT).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''} kwam alleen via FormSubmit (e-mail) binnen; de directe route miste hem (bv. tijdens een update van het CRM). Controleer of hij al is opgepakt.`;
    logActivity('systeem', 'gemiste website-aanvraag teruggevonden', suggestion.customerName || sender || '');
  } else if (isWebsiteForm && !forceRelevant && !isFormActivation) {
    const cutoff = Date.now() - 20 * 60000;
    const phone = (suggestion.customerPhone || '').replace(/[^\d]/g, '');
    const mail = (suggestion.customerEmail || '').toLowerCase();
    const directTwin = db().messages.find((m) => m.body && m.body.startsWith('Nieuwe aanvraag via de website')
      && m.receivedAt && new Date(m.receivedAt).getTime() >= cutoff
      && ((phone && m.body.replace(/[^\d]/g, '').includes(phone)) || (mail && m.body.toLowerCase().includes(mail))));
    if (!directTwin) {
      logActivity('systeem', 'VANGNET: lead alleen via FormSubmit-mail', suggestion.customerName || sender || '');
      notifyPush('⚠ Website-lead alleen via e-mail binnen', 'De directe website→CRM-koppeling leverde deze lead niet aan. De lead is veilig binnen via de mail-route, maar check de koppeling op de site.');
    }
  }

  saveSoon();
  logActivity('systeem', 'bericht ontvangen', `${channel} van ${sender || 'onbekend'}`);
  // Melding bij een echte nieuwe aanvraag (niet bij geklets/overige) — óók wanneer
  // hij automatisch is goedgekeurd: een lead mag NOOIT stil binnenkomen.
  if (['pending', 'auto_approved'].includes(review.status) && !backlog) {
    const who = suggestion.customerName || sender || 'Onbekend';
    const what = (subject || body || '').replace(/\s+/g, ' ').slice(0, 80);
    const isAuto = review.status === 'auto_approved';
    notifyPush(isAuto ? 'Aanvraag automatisch goedgekeurd' : 'Nieuwe aanvraag', `${who}${what ? ' — ' + what : ''}`);
    // WhatsApp-seintje naar het team (groep "CRM meldingen" of de assistente 1-op-1).
    const src = channel === 'email' ? 'e-mail/website' : channel;
    const place = (suggestion.customerAddress || '').replace(/\s+/g, ' ').slice(0, 60);
    queueCrmWhatsappAlert(isAuto
      ? `✅ CRM: aanvraag AUTOMATISCH goedgekeurd — ${who}${place ? ` (${place})` : ''} via ${src}. De kaart staat op het bord.\nhttps://keyservice-crm.onrender.com`
      : `🔔 CRM: nieuwe aanvraag te controleren — ${who}${place ? ` (${place})` : ''} via ${src}.\nOpen de inbox: https://keyservice-crm.onrender.com`);
  } else if (channel === 'whatsapp' && !group) {
    // EEN 1-OP-1 APPJE MAG NOOIT STIL BINNENKOMEN (7 aug 2026). Kort verkeer ("hoi",
    // "kunt u bellen?") belandt terecht in Overige i.p.v. de leadwachtrij — maar het
    // is wél een klant die op je zit te wachten. Zonder melding merkte niemand het,
    // en dan lijkt het appje verdwenen. Het gesprek staat in het Berichten-scherm.
    const who = suggestion.customerName || sender || message.fromPhone || 'Onbekend nummer';
    const what = String(body || '').replace(/\s+/g, ' ').slice(0, 80);
    notifyPush('Nieuw WhatsApp-bericht', `${who}${what ? ' — ' + what : ''}`);
  }
  return { message, review };
}
