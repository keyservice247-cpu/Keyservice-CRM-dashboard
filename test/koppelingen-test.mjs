// ALLE KOPPELINGEN IN ÉÉN OOGOPSLAG (24 nov 2026). Zonder server: vaste regels
// (server/koppelingen.js). Bewaakt vooral de twee stille storingen: "verbonden maar er
// komt niets binnen" en "er komt nergens meer iets binnen".   node test/koppelingen-test.mjs
import { beoordeelKoppelingen, koppelAlarmen, geheugenAlarm } from '../server/koppelingen.js';
import { geheugenStand, meetGeheugen, geheugenOordeel, geheugenLimietMB, _wisGeheugenMetingen } from '../server/geheugen.js';

let pass = 0, fail = 0;
const ok = (naam, cond, extra = '') => { if (cond) { pass++; console.log(`  ✓ ${naam}`); } else { fail++; console.log(`  ✗ FAIL: ${naam} ${extra}`); } };
const NU = Date.parse('2026-11-24T12:00:00Z');
const terug = (min) => new Date(NU - min * 60000).toISOString();
const goedHealth = { database: { ok: true }, imap: { ok: true }, smtp: { ok: true }, ai: { ok: true } };
const basis = (extra = {}) => ({
  nu: NU, test: false, health: goedHealth,
  mailIngesteld: true, smtpIngesteld: true, aiIngesteld: true, imapLaatstOk: terug(2),
  laatsteMailIn: terug(40), laatsteGroepIn: terug(90), laatste1op1In: terug(15), laatsteWebsiteIn: terug(300),
  bridge: { ooit: true, laatstGezien: terug(1), gepauzeerd: false, herstartRecent: false }, opdrachtGroepen: true,
  officieel: { ingesteld: true, aan: true }, agenda: { ingesteld: true, verbonden: true, fouten: 0 },
  mailFouten24u: 0, outboxMislukt24u: 0, laatsteBackup: terug(120), schijfVrijMB: 800,
  geheugen: { rssMB: 210, piekMB: 260, limietMB: 512 }, ...extra,
});
const rij = (o, k) => o.regels.find((r) => r.sleutel === k);

console.log('\n== Alles werkt ==');
const goed = beoordeelKoppelingen(basis());
ok('acht koppelingen + het werkgeheugen, allemaal goed, totaal goed', goed.regels.length === 9 && goed.regels.every((r) => r.stand === 'goed') && goed.stand === 'goed', JSON.stringify(goed.regels.map((r) => r.stand)));
ok('elke regel zegt in gewone taal wanneer er iets binnenkwam', /laatste e-mail binnen: 40 min geleden/.test(rij(goed, 'mailIn').uitleg) && /laatste bericht uit een groep: 2 uur geleden/.test(rij(goed, 'waGroep').uitleg), rij(goed, 'waGroep').uitleg);
ok('instroom: laatste bericht van alle kanalen samen', goed.instroom.stand === 'goed' && goed.instroom.urenStil === 0 && /15 min geleden/.test(goed.instroom.uitleg), JSON.stringify(goed.instroom));
ok('geen alarm als alles werkt', koppelAlarmen(goed).length === 0);

console.log('\n== WhatsApp-groepen: de stille storing ==');
const stil = beoordeelKoppelingen(basis({ laatsteGroepIn: terug(30 * 60) }));
ok('verbonden, maar 24+ uur geen groepsbericht = aandacht, met wat je moet doen', rij(stil, 'waGroep').stand === 'let' && /Verbonden, maar al 30 uur geen enkel bericht uit een groep/.test(rij(stil, 'waGroep').uitleg) && /testbericht/.test(rij(stil, 'waGroep').watNu), JSON.stringify(rij(stil, 'waGroep')));
ok('…en dat geeft op een werkdag een alarm, in het weekend niet', koppelAlarmen(stil, { werkdag: true }).some((a) => a.sleutel === 'groepStil') && !koppelAlarmen(stil, { werkdag: false }).some((a) => a.sleutel === 'groepStil'));
ok('zonder opdracht-groepen is stilte in de groepen geen probleem', rij(beoordeelKoppelingen(basis({ laatsteGroepIn: terug(30 * 60), opdrachtGroepen: false })), 'waGroep').stand === 'goed');
const weg = beoordeelKoppelingen(basis({ bridge: { ooit: true, laatstGezien: terug(40) } }));
ok('hartslag 12+ min weg = fout, met de noodroute "Plak opdracht"', rij(weg, 'waGroep').stand === 'fout' && /komen NIET binnen/.test(rij(weg, 'waGroep').uitleg) && /Plak opdracht/.test(rij(weg, 'waGroep').watNu) && weg.stand === 'fout');
ok('net herstart voor een update: 25 minuten de tijd', rij(beoordeelKoppelingen(basis({ bridge: { ooit: true, laatstGezien: terug(20), herstartRecent: true } })), 'waGroep').stand === 'goed');
ok('noodrem aan = aandacht (ontvangen loopt door)', rij(beoordeelKoppelingen(basis({ bridge: { ooit: true, laatstGezien: terug(1), gepauzeerd: true } })), 'waGroep').stand === 'let');
ok('nooit gekoppeld = uit, geen storing', rij(beoordeelKoppelingen(basis({ bridge: { ooit: false } })), 'waGroep').stand === 'uit');
ok('wat aandacht vraagt staat bovenaan', weg.regels[0].sleutel === 'waGroep' && stil.regels[0].sleutel === 'waGroep');

console.log('\n== Er komt nergens meer iets binnen ==');
const dood = beoordeelKoppelingen(basis({ laatsteMailIn: terug(40 * 60), laatsteGroepIn: terug(50 * 60), laatste1op1In: terug(38 * 60), laatsteWebsiteIn: terug(60 * 60) }));
ok('36+ uur niets = fout en een alarm', dood.instroom.stand === 'fout' && dood.instroom.urenStil === 38 && /NIETS binnengekomen/.test(dood.instroom.uitleg) && dood.stand === 'fout' && koppelAlarmen(dood).some((a) => a.sleutel === 'instroom'), JSON.stringify(dood.instroom));
const rustig = beoordeelKoppelingen(basis({ laatsteMailIn: terug(20 * 60), laatsteGroepIn: terug(21 * 60), laatste1op1In: terug(19 * 60), laatsteWebsiteIn: terug(30 * 60) }));
ok('18+ uur niets = aandacht, nog geen alarm', rustig.instroom.stand === 'let' && !koppelAlarmen(rustig).some((a) => a.sleutel === 'instroom'));
ok('testomgeving: stilte is nooit een storing', beoordeelKoppelingen(basis({ test: true, laatsteMailIn: null, laatsteGroepIn: null, laatste1op1In: null, laatsteWebsiteIn: terug(99 * 60) })).instroom.stand === 'goed');

console.log('\n== De andere koppelingen ==');
const kapot = beoordeelKoppelingen(basis({ health: { database: { ok: true }, imap: { ok: false, detail: 'Inloggen op de mailbox mislukt' }, smtp: { ok: false, detail: 'SMTP weigert' }, ai: { ok: false, detail: 'AI-tegoed op (429)' } }, agenda: { ingesteld: true, verbonden: false, reden: 'toegang ingetrokken' } }));
ok('mail in/uit, AI en agenda kapot = elk een eigen rode regel met de echte reden', ['mailIn', 'mailUit', 'ai', 'agenda'].every((k) => rij(kapot, k).stand === 'fout') && /mailbox mislukt/.test(rij(kapot, 'mailIn').uitleg) && /429/.test(rij(kapot, 'ai').uitleg) && /toegang ingetrokken/.test(rij(kapot, 'agenda').uitleg));
ok('niet ingesteld is "uit", geen storing', (() => { const u = beoordeelKoppelingen(basis({ mailIngesteld: false, smtpIngesteld: false, aiIngesteld: false, health: { database: { ok: true } }, officieel: { ingesteld: false }, agenda: { ingesteld: false }, laatsteWebsiteIn: null })); return ['mailIn', 'mailUit', 'ai', 'waOfficieel', 'agenda', 'website'].every((k) => rij(u, k).stand === 'uit') && u.stand === 'goed'; })());
ok('mailbox 30+ min niet uitgelezen = aandacht', rij(beoordeelKoppelingen(basis({ imapLaatstOk: terug(50) })), 'mailIn').stand === 'let');
ok('mislukte mails en mislukte appjes = aandacht met het aantal', /2 mails zijn/.test(rij(beoordeelKoppelingen(basis({ mailFouten24u: 2 })), 'mailUit').uitleg) && /1 WhatsApp-bericht is/.test(rij(beoordeelKoppelingen(basis({ outboxMislukt24u: 1 })), 'waOfficieel').uitleg));
ok('website 4+ dagen stil = aandacht', rij(beoordeelKoppelingen(basis({ laatsteWebsiteIn: terug(5 * 24 * 60) })), 'website').stand === 'let');
ok('agenda: afspraken die niet in Google staan = aandacht', /3 afspraken staan niet/.test(rij(beoordeelKoppelingen(basis({ agenda: { ingesteld: true, verbonden: true, fouten: 3 } })), 'agenda').uitleg));
ok('opslag: database stuk = fout; weinig ruimte of oude back-up = aandacht', rij(beoordeelKoppelingen(basis({ health: { ...goedHealth, database: { ok: false, detail: 'schrijven mislukt' } } })), 'opslag').stand === 'fout' && rij(beoordeelKoppelingen(basis({ schijfVrijMB: 120 })), 'opslag').stand === 'let' && rij(beoordeelKoppelingen(basis({ laatsteBackup: terug(20 * 60) })), 'opslag').stand === 'let');
ok('nergens een geheim of adres in de uitvoer', !/@|token|wachtwoord:|sk-/i.test(JSON.stringify(goed)) && beoordeelKoppelingen().regels.length === 9);

console.log('\n== Werkgeheugen van de server (2 dec 2026) ==');
{
  const g = (rssMB, piekMB, limietMB = 512, extra = {}) => rij(beoordeelKoppelingen(basis({ geheugen: { rssMB, piekMB, limietMB }, ...extra })), 'geheugen');
  const rustig = g(210, 260);
  ok('negende regel "Werkgeheugen van de server": goed onder de 70%, met de getallen erbij', rustig.naam === 'Werkgeheugen van de server' && rustig.stand === 'goed' && /210 van 512 MB/.test(rustig.uitleg) && /41%/.test(rustig.uitleg) && /260 MB/.test(rustig.uitleg) && !rustig.watNu, JSON.stringify(rustig));
  ok('net onder de 70% (358 van 512) is nog goed', g(358, 358).stand === 'goed');
  const vol70 = g(359, 359);
  ok('vanaf 70% in gebruik: let op, met wat het betekent en wat je doet', vol70.stand === 'let' && /herstart de server zichzelf/.test(vol70.uitleg) && /ongeveer een minuut/.test(vol70.uitleg) && /gaat niets verloren/.test(vol70.uitleg) && /Render-dashboard/.test(vol70.watNu) && /groter abonnement/.test(vol70.watNu) && /GEHEUGEN_LIMIET_MB/.test(vol70.watNu), JSON.stringify(vol70));
  const piek = g(200, 400);
  ok('nu rustig maar de hoogste stand van 24 uur was 70%+: ook let op (met die piek)', piek.stand === 'let' && /400 MB/.test(piek.uitleg) && /78%/.test(piek.uitleg), JSON.stringify(piek));
  ok('een hoge PIEK alleen maakt het nooit rood (rood = nu bijna vol)', g(200, 500).stand === 'let');
  ok('net onder de 85% (435 van 512) is let op', g(435, 435).stand === 'let');
  const vol85 = g(436, 440);
  ok('vanaf 85% in gebruik: fout, in gewone taal', vol85.stand === 'fout' && /Bijna vol: 436 van 512 MB/.test(vol85.uitleg) && /85%/.test(vol85.uitleg) && /herstart de server zichzelf/.test(vol85.uitleg) && /Render-dashboard/.test(vol85.watNu), JSON.stringify(vol85));
  ok('de grens volgt het abonnement: 436 MB van 2048 is ruim goed', g(436, 440, 2048).stand === 'goed');
  ok('het totaal telt mee: geheugen let op → overzicht let op; geheugen fout → overzicht fout', beoordeelKoppelingen(basis({ geheugen: { rssMB: 380, piekMB: 380, limietMB: 512 } })).stand === 'let' && beoordeelKoppelingen(basis({ geheugen: { rssMB: 480, piekMB: 480, limietMB: 512 } })).stand === 'fout');
  ok('ook in de testomgeving staat de regel er (en telt hij mee)', g(480, 480, 512, { test: true }).stand === 'fout' && beoordeelKoppelingen(basis({ test: true })).regels.some((r) => r.sleutel === 'geheugen'));
  ok('zonder meting: de regel staat er, zonder alarm', rij(beoordeelKoppelingen(basis({ geheugen: null })), 'geheugen').stand === 'goed' && /Nog geen meting/.test(rij(beoordeelKoppelingen(basis({ geheugen: null })), 'geheugen').uitleg));
  ok('geen technische woorden in de uitleg', ![rustig, vol70, vol85].some((r) => /rss|heap|OOM|process/i.test(r.uitleg)));

  // Alarm: hooguit de aanroeper bepaalt "één per dag"; hier alleen óf er een alarm hoort.
  ok('alarm pas als de hoogste stand van 24 uur 85% haalt', geheugenAlarm({ rssMB: 300, piekMB: 430, limietMB: 512 }) === null && geheugenAlarm(null) === null);
  const al = geheugenAlarm({ rssMB: 300, piekMB: 470, limietMB: 512 });
  ok('alarm "Werkgeheugen bijna vol" met de getallen en wat je moet doen', !!al && al.titel === 'Werkgeheugen bijna vol' && /470 MB van de 512 MB/.test(al.tekst) && /92%/.test(al.tekst) && /300 MB/.test(al.tekst) && /ongeveer een minuut/.test(al.tekst) && /gaat niets verloren/.test(al.tekst) && /Render-dashboard/.test(al.tekst) && /GEHEUGEN_LIMIET_MB/.test(al.tekst), JSON.stringify(al));

  // De meting zelf: alleen in het geheugen, hoogste stand van de laatste 24 uur.
  const UUR = 3600000; const T0 = Date.parse('2026-12-02T10:00:00Z'); const MB = 1048576;
  _wisGeheugenMetingen();
  meetGeheugen(T0, 300 * MB); meetGeheugen(T0 + 60000, 450 * MB); meetGeheugen(T0 + 120000, 320 * MB);
  ok('de hoogste stand wordt onthouden', geheugenStand(T0 + 180000).piekMB >= 450);
  const nuMB = geheugenStand(T0 + 26 * UUR).rssMB;
  ok('na 24 uur telt een oude piek niet meer mee', geheugenStand(T0 + 26 * UUR).piekMB < 450 && geheugenStand(T0 + 26 * UUR).piekMB >= nuMB, JSON.stringify(geheugenStand(T0 + 26 * UUR)));
  ok('de stand van nu is een echt getal van dit proces', nuMB > 10 && nuMB < 4000);
  const oud = process.env.GEHEUGEN_LIMIET_MB;
  delete process.env.GEHEUGEN_LIMIET_MB;
  const standaard = geheugenLimietMB();
  process.env.GEHEUGEN_LIMIET_MB = '2048'; const groot = geheugenStand().limietMB;
  process.env.GEHEUGEN_LIMIET_MB = 'onzin'; const onzin = geheugenLimietMB();
  if (oud === undefined) delete process.env.GEHEUGEN_LIMIET_MB; else process.env.GEHEUGEN_LIMIET_MB = oud;
  ok('grens: standaard 512 MB, instelbaar met GEHEUGEN_LIMIET_MB, onzin = standaard', standaard === 512 && groot === 2048 && onzin === 512, JSON.stringify([standaard, groot, onzin]));
  ok('oordeel is één functie voor overzicht, /status en alarm', geheugenOordeel({ rssMB: 436, piekMB: 436, limietMB: 512 }).stand === 'fout' && geheugenOordeel({ rssMB: 100, piekMB: 440, limietMB: 512 }).piekBijnaVol === true && geheugenOordeel({ rssMB: 100, piekMB: 100, limietMB: 512 }).stand === 'goed');
}

console.log(`\n========== KOPPELINGEN: ${pass} geslaagd, ${fail} gefaald ==========`);
process.exit(fail ? 1 : 0);
