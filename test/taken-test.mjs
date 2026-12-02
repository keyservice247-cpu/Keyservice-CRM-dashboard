// Test: TAKEN-MODULE (8 sep 2026) — aanmaken, afvinken, filteren, deadline-teller,
// zichtbaarheid privé/zakelijk. Geen AI, geen koppeling met de lead-instroom.
//
// Draaien: DATA_DIR=<vers> INGEST_TOKEN=test123 SESSION_SECRET=test PORT=3133 node server/index.js &
//          node test/taken-test.mjs
const BASE = 'http://localhost:3133';
let cookie = '';
let passed = 0, failed = 0; const bad = [];
function ok(name, cond, extra = '') {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; bad.push(name); console.log(`  ✗ FAIL: ${name}${extra ? ' — ' + extra : ''}`); }
}
async function api(method, path, body) {
  const headers = { 'content-type': 'application/json' };
  if (cookie) headers.cookie = cookie;
  const r = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const setC = r.headers.get('set-cookie');
  if (setC) cookie = setC.split(';')[0];
  let json = null; try { json = await r.json(); } catch { /* leeg */ }
  return { status: r.status, json };
}
const login = async (email, password) => { cookie = ''; return api('POST', '/api/login', { email, password }); };
// In NEDERLANDSE kalenderdagen, net als de server (taken.js dagenTot). Met de UTC-datum
// faalde deze test elke nacht tussen 00:00 en 02:00 NL-tijd (3 okt 2026).
const isoOver = (dagen) => { const [y, m, d] = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }).split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + dagen)).toISOString().slice(0, 10); };

console.log('\n== Starttaken ==');
ok('admin inloggen', (await login('admin@keyservice.nl', 'admin123')).status === 200);
const adminCookie = cookie;
const start = await api('GET', '/api/taken');
ok('lijst bereikbaar', start.status === 200 && Array.isArray(start.json));
ok('elf starttaken ingeladen', start.json.length === 11, String(start.json.length));
ok('zes zakelijk, vijf privé', start.json.filter((t) => t.categorie === 'zakelijk').length === 6 && start.json.filter((t) => t.categorie === 'prive').length === 5);
const youssef = start.json.find((t) => /Youssef/.test(t.titel));
ok('deadline 1 november op de Youssef-taak', youssef?.deadline === '2026-11-01', JSON.stringify(youssef?.deadline));
ok('deadline-teller (dagen) wordt meegegeven', typeof youssef?.dagen === 'number');
ok('vier taken hoge urgentie', start.json.filter((t) => t.urgentie === 'hoog').length === 4);

console.log('\n== Aanmaken ==');
const nieuw = await api('POST', '/api/taken', { titel: 'Testtaak bellen', categorie: 'zakelijk', urgentie: 'hoog', duur: 'kort', toegewezen: 'Beheerder + Ouiam' });
ok('taak aangemaakt', nieuw.status === 200 && nieuw.json?.id, JSON.stringify(nieuw.json));
ok('standaardstatus open, toewijzing gesplitst', nieuw.json?.status === 'open' && nieuw.json?.toegewezen?.length === 2, JSON.stringify(nieuw.json?.toegewezen));
ok('lege titel geweigerd', (await api('POST', '/api/taken', { titel: '   ' })).status === 400);
const std = await api('POST', '/api/taken', { titel: 'Zonder opties' });
ok('zonder opties: zakelijk + middel', std.json?.categorie === 'zakelijk' && std.json?.urgentie === 'middel');

console.log('\n== Afvinken ==');
const klaar = await api('POST', `/api/taken/${nieuw.json.id}/klaar`, { klaar: true });
ok('afvinken zet status klaar + afgerondOp', klaar.json?.status === 'klaar' && !!klaar.json?.afgerondOp, JSON.stringify(klaar.json));
const lijst2 = (await api('GET', '/api/taken')).json;
ok('afgeronde taak blijft in de lijst (vervaagt, verdwijnt niet)', lijst2.some((t) => t.id === nieuw.json.id && t.status === 'klaar'));
ok('afgeronde taak staat onderaan (open eerst)', lijst2.findIndex((t) => t.status === 'klaar') > lijst2.filter((t) => t.status !== 'klaar').length - 1);
const heropen = await api('POST', `/api/taken/${nieuw.json.id}/klaar`, { klaar: false });
ok('heropenen zet terug op open', heropen.json?.status === 'open' && heropen.json?.afgerondOp === null);

console.log('\n== Filteren ==');
ok('filter privé', (await api('GET', '/api/taken?categorie=prive')).json.every((t) => t.categorie === 'prive'));
ok('filter hoge urgentie', (await api('GET', '/api/taken?urgentie=hoog')).json.every((t) => t.urgentie === 'hoog'));
ok('filter korte taken', (await api('GET', '/api/taken?duur=kort')).json.every((t) => t.duur === 'kort'));
const mij = (await api('GET', '/api/taken?mij=1')).json;
ok('toegewezen aan mij (op voornaam)', mij.some((t) => t.id === nieuw.json.id) && mij.every((t) => (t.toegewezen || []).some((n) => /^beheerder$/i.test(n))), JSON.stringify(mij.map((t) => t.toegewezen)));

console.log('\n== Deadline-teller en Vandaag-blok ==');
const snel = await api('POST', '/api/taken', { titel: 'Deadline over 2 dagen', urgentie: 'laag', deadline: isoOver(2) });
ok('dagen = 2', snel.json?.dagen === 2, JSON.stringify(snel.json?.dagen));
const ver = await api('POST', '/api/taken', { titel: 'Deadline over 40 dagen', urgentie: 'laag', deadline: isoOver(40) });
const vandaag = (await api('GET', '/api/taken/vandaag')).json;
ok('Vandaag-blok: max 5', Array.isArray(vandaag) && vandaag.length <= 5);
// Alleen al VERLOPEN taken mogen ervoor staan (de starttaak "Afspraken met Youssef …" heeft
// een vaste deadline 1 nov 2026 en is sindsdien verlopen — verouderde testdata, 12 nov).
const posSnel = vandaag.findIndex((t) => t.id === snel.json.id);
ok('Vandaag-blok bevat de taak met deadline ≤ 3 dagen bovenaan (alleen verlopen taken ervoor)', posSnel >= 0 && vandaag.slice(0, posSnel).every((t) => typeof t.dagen === 'number' && t.dagen < 0), JSON.stringify(vandaag.map((t) => [t.titel, t.dagen])));
ok('Vandaag-blok bevat GEEN lage-urgentie-taak met deadline over 40 dagen', !vandaag.some((t) => t.id === ver.json.id));
await api('PATCH', `/api/taken/${snel.json.id}`, { deadline: null });
ok('deadline weghalen -> dagen null', (await api('GET', '/api/taken')).json.find((t) => t.id === snel.json.id)?.dagen === null);

console.log('\n== Status bezig ==');
const bz = await api('PATCH', `/api/taken/${nieuw.json.id}`, { status: 'bezig' });
ok('status bezig zetten', bz.json?.status === 'bezig' && bz.json?.afgerondOp === null);
const tmpKlaar = await api('POST', '/api/taken', { titel: 'Tijdelijk klaar', urgentie: 'hoog' });
await api('POST', `/api/taken/${tmpKlaar.json.id}/klaar`, { klaar: true });
const lijstBz = (await api('GET', '/api/taken')).json;
ok('bezig telt als open en staat vóór afgeronde taken', lijstBz.findIndex((t) => t.id === nieuw.json.id) < lijstBz.findIndex((t) => t.id === tmpKlaar.json.id));
const alleenBezig = (await api('GET', '/api/taken?status=bezig')).json;
ok('filter status=bezig', alleenBezig.every((t) => t.status === 'bezig') && alleenBezig.some((t) => t.id === nieuw.json.id));
ok('bezig → afvinken → klaar', (await api('POST', `/api/taken/${nieuw.json.id}/klaar`, { klaar: true })).json?.status === 'klaar');
ok('heropenen vanuit klaar → open (niet bezig)', (await api('POST', `/api/taken/${nieuw.json.id}/klaar`, { klaar: false })).json?.status === 'open');
await api('DELETE', `/api/taken/${tmpKlaar.json.id}`);

console.log('\n== Sorteren en eigen volgorde (slepen) ==');
const s1 = await api('POST', '/api/taken', { titel: 'Sorteer A', urgentie: 'laag' });
const s2 = await api('POST', '/api/taken', { titel: 'Sorteer B', urgentie: 'hoog' });
const s3 = await api('POST', '/api/taken', { titel: 'Sorteer C', urgentie: 'middel', deadline: isoOver(1) });
const slim = (await api('GET', '/api/taken?sorteer=slim')).json.filter((t) => /^Sorteer /.test(t.titel)).map((t) => t.titel);
ok('slim: hoog vóór middel vóór laag', slim.join(',') === 'Sorteer B,Sorteer C,Sorteer A', slim.join(','));
const dl = (await api('GET', '/api/taken?sorteer=deadline')).json.filter((t) => /^Sorteer /.test(t.titel)).map((t) => t.titel);
ok('deadline: taak met deadline morgen bovenaan', dl[0] === 'Sorteer C', dl.join(','));
const nw = (await api('GET', '/api/taken?sorteer=nieuw')).json.filter((t) => /^Sorteer /.test(t.titel)).map((t) => t.titel);
ok('nieuw: laatst aangemaakte eerst', nw[0] === 'Sorteer C', nw.join(','));
const vg = await api('POST', '/api/taken/volgorde', { ids: [s1.json.id, s3.json.id, s2.json.id, 'taak_nep'] });
ok('volgorde opslaan (onbekend id genegeerd)', vg.status === 200 && vg.json?.aantal === 3, JSON.stringify(vg.json));
const hm = (await api('GET', '/api/taken?sorteer=handmatig')).json.filter((t) => /^Sorteer /.test(t.titel)).map((t) => t.titel);
ok('handmatig: eigen volgorde A, C, B wint van urgentie', hm.join(',') === 'Sorteer A,Sorteer C,Sorteer B', hm.join(','));
const hmAlles = (await api('GET', '/api/taken?sorteer=handmatig')).json;
ok('handmatig: gesorteerde taken staan vóór taken zonder eigen volgorde', hmAlles.findIndex((t) => t.id === s2.json.id) < hmAlles.findIndex((t) => t.status !== 'klaar' && (t.volgorde === null || t.volgorde === undefined)));
const klaarHm = await api('POST', '/api/taken', { titel: 'Klaar met volgorde' });
await api('POST', '/api/taken/volgorde', { ids: [klaarHm.json.id, s1.json.id, s3.json.id, s2.json.id] });
await api('POST', `/api/taken/${klaarHm.json.id}/klaar`, { klaar: true });
const hm2 = (await api('GET', '/api/taken?sorteer=handmatig')).json;
ok('afgerond blijft onderaan, ook met eigen volgorde 10', hm2.findIndex((t) => t.id === klaarHm.json.id) > hm2.findIndex((t) => t.id === s2.json.id) && hm2.slice(hm2.findIndex((t) => t.status === 'klaar')).every((t) => t.status === 'klaar'));
await api('DELETE', `/api/taken/${klaarHm.json.id}`);
ok('onbekende sorteermodus valt terug op slim', (await api('GET', '/api/taken?sorteer=onzin')).status === 200);
for (const s of [s1, s2, s3]) await api('DELETE', `/api/taken/${s.json.id}`); // opruimen, anders vervuilt dit het Vandaag-blok

console.log('\n== Bewerken en koppelen ==');
const kaart = await api('POST', '/api/orders', { customerName: 'Roger Taak', customerPhone: '0612349999', title: 'Rhenen — gesprek Roger' });
const bew = await api('PATCH', `/api/taken/${std.json.id}`, { titel: 'Gesprek met Roger', customerId: kaart.json?.customerId, orderId: kaart.json?.id, notities: 'Punten van Amal verzamelen', urgentie: 'hoog' });
ok('bewerken + koppelen aan klant en kaart', bew.status === 200 && bew.json?.customerId === kaart.json?.customerId && bew.json?.orderId === kaart.json?.id && bew.json?.urgentie === 'hoog', JSON.stringify(bew.json));

console.log('\n== Zichtbaarheid privé / zakelijk ==');
const prive = await api('POST', '/api/taken', { titel: 'Cadeau voor thuis', categorie: 'prive' });
await api('POST', '/api/users', { name: 'Assistente Taak', email: 'assistente-taak@keyservice.nl', password: 'assist123', role: 'assistent' });
ok('assistente inloggen', (await login('assistente-taak@keyservice.nl', 'assist123')).status === 200);
const zij = (await api('GET', '/api/taken')).json;
ok('assistente ziet de zakelijke taken', zij.some((t) => t.categorie === 'zakelijk'));
ok('assistente ziet GEEN privé-taken van Abdel', !zij.some((t) => t.categorie === 'prive'), JSON.stringify(zij.filter((t) => t.categorie === 'prive').map((t) => t.titel)));
ok('privé-taak van een ander bewerken: niet gevonden', (await api('PATCH', `/api/taken/${prive.json.id}`, { titel: 'x' })).status === 404);
const haar = await api('POST', '/api/taken', { titel: 'Mijn eigen privé-taak', categorie: 'prive' });
ok('assistente kan eigen privé-taak maken en zien', haar.status === 200 && (await api('GET', '/api/taken')).json.some((t) => t.id === haar.json.id));
cookie = adminCookie;
ok('Abdel ziet de privé-taak van de assistente NIET', !(await api('GET', '/api/taken')).json.some((t) => t.id === haar.json.id));

console.log('\n== Toewijzen met vinkjes: kantoorlijst ==');
const kantoorL = (await api('GET', '/api/taken/kantoor')).json;
ok('kantoorlijst bevat mijzelf (eerst, isMij) én de assistente, geen monteur', Array.isArray(kantoorL) && kantoorL[0]?.isMij === true && kantoorL.some((u) => u.name === 'Assistente Taak' && u.role === 'assistent') && !kantoorL.some((u) => u.role === 'monteur'), JSON.stringify(kantoorL));
const toeg = await api('POST', '/api/taken', { titel: 'Vinkjes-taak', toegewezen: ['Beheerder', 'Assistente Taak'] });
ok('toewijzen als lijst (vinkjes) wordt bewaard', JSON.stringify(toeg.json?.toegewezen) === JSON.stringify(['Beheerder', 'Assistente Taak']), JSON.stringify(toeg.json?.toegewezen));
await login('assistente-taak@keyservice.nl', 'assist123');
ok('assistente ziet de taak onder "Toegewezen aan mij"', (await api('GET', '/api/taken?mij=1')).json.some((t) => t.id === toeg.json.id));
cookie = adminCookie;
await api('DELETE', `/api/taken/${toeg.json.id}`);

console.log('\n== Privé-taak DELEN met een collega (optioneel) ==');
const collegas = (await api('GET', '/api/taken/collegas')).json;
const assistent = (collegas || []).find((c) => c.name === 'Assistente Taak');
ok('collega-lijst bevat de assistente, niet jezelf', !!assistent && !collegas.some((c) => c.name === 'Beheerder'), JSON.stringify(collegas));
const gedeeld = await api('PATCH', `/api/taken/${prive.json.id}`, { gedeeldMet: [assistent?.id] });
ok('eigenaar deelt privé-taak', gedeeld.status === 200 && gedeeld.json?.gedeeldMet?.[0] === assistent?.id && gedeeld.json?.gedeeldMetNamen?.[0] === 'Assistente Taak', JSON.stringify(gedeeld.json));
ok('onbekend id wordt genegeerd bij delen', (await api('PATCH', `/api/taken/${prive.json.id}`, { gedeeldMet: [assistent?.id, 'user_nep'] })).json?.gedeeldMet?.length === 1);
const nietGedeeld = await api('POST', '/api/taken', { titel: 'Niet gedeeld', categorie: 'prive' });
await login('assistente-taak@keyservice.nl', 'assist123');
const zijLijst = (await api('GET', '/api/taken')).json;
const zijGedeeld = zijLijst.find((t) => t.id === prive.json.id);
ok('assistente ziet de GEDEELDE privé-taak (met eigenaar-naam, isEigenaar=false)', !!zijGedeeld && zijGedeeld.isEigenaar === false && zijGedeeld.eigenaarNaam === 'Beheerder', JSON.stringify(zijGedeeld));
ok('assistente ziet de NIET-gedeelde privé-taak nog steeds niet', !zijLijst.some((t) => t.id === nietGedeeld.json.id));
ok('assistente neemt de gedeelde taak over (afvinken)', (await api('POST', `/api/taken/${prive.json.id}/klaar`, { klaar: true })).json?.status === 'klaar');
ok('assistente mag de gedeelde taak bewerken', (await api('PATCH', `/api/taken/${prive.json.id}`, { notities: 'Gekocht' })).json?.notities === 'Gekocht');
const stiekem = await api('PATCH', `/api/taken/${prive.json.id}`, { gedeeldMet: [] });
ok('assistente kan de deel-kring NIET wijzigen (genegeerd)', stiekem.status === 200 && stiekem.json?.gedeeldMet?.[0] === assistent?.id, JSON.stringify(stiekem.json?.gedeeldMet));
ok('assistente mag de gedeelde privé-taak NIET verwijderen', (await api('DELETE', `/api/taken/${prive.json.id}`)).status === 403);
cookie = adminCookie;
ok('eigenaar trekt delen in', (await api('PATCH', `/api/taken/${prive.json.id}`, { gedeeldMet: [] })).json?.gedeeldMet?.length === 0);
await login('assistente-taak@keyservice.nl', 'assist123');
ok('na intrekken ziet de assistente de taak niet meer', (await api('PATCH', `/api/taken/${prive.json.id}`, { titel: 'x' })).status === 404);
cookie = adminCookie;
await api('POST', '/api/users', { name: 'Monteur Taak', email: 'monteur-taak@keyservice.nl', password: 'monteur123', role: 'monteur' });
await login('monteur-taak@keyservice.nl', 'monteur123');
ok('monteur: geen toegang tot taken', (await api('GET', '/api/taken')).status === 403);
cookie = adminCookie;

console.log('\n== Bijlages op een taak ==');
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const bt = await api('POST', '/api/taken', { titel: 'Taak met bonnetje' });
const up1 = await api('POST', `/api/taken/${bt.json.id}/bijlage`, { filename: 'bon.png', mime: 'image/png', dataBase64: PNG });
ok('bijlage uploaden', up1.status === 200 && up1.json?.bijlagen?.length === 1 && up1.json.bijlagen[0].url?.startsWith('/uploads/'), JSON.stringify(up1.json?.bijlagen));
const bestand = up1.json?.bijlagen?.[0];
ok('bijlage draagt uploader + hash', bestand?.uploadedBy === 'Beheerder' && !!bestand?.hash);
const up2 = await api('POST', `/api/taken/${bt.json.id}/bijlage`, { filename: 'bon-kopie.png', mime: 'image/png', dataBase64: PNG });
ok('identiek bestand wordt niet dubbel gehangen (dubbel=true, blijft 1)', up2.json?.dubbel === true && up2.json?.bijlagen?.length === 1);
ok('leeg bestand geweigerd', (await api('POST', `/api/taken/${bt.json.id}/bijlage`, { filename: 'x.png', mime: 'image/png' })).status === 400);
ok('bestand is via /uploads te openen (ingelogd)', (await fetch(BASE + bestand.url, { headers: { cookie } })).status === 200);
ok('bijlage-teller staat in de lijst', (await api('GET', '/api/taken')).json.find((t) => t.id === bt.json.id)?.bijlagen?.length === 1);
const del1 = await api('DELETE', `/api/taken/${bt.json.id}/bijlage/${bestand.id}`);
ok('bijlage verwijderen', del1.status === 200 && del1.json?.bijlagen?.length === 0);
ok('bestand is van schijf', (await fetch(BASE + bestand.url, { headers: { cookie } })).status === 404);
ok('onbekende bijlage: 404', (await api('DELETE', `/api/taken/${bt.json.id}/bijlage/att_nep`)).status === 404);
const up3 = await api('POST', `/api/taken/${bt.json.id}/bijlage`, { filename: 'schets.png', mime: 'image/png', dataBase64: PNG });
ok('taak verwijderen ruimt bijlage-bestanden op', (await api('DELETE', `/api/taken/${bt.json.id}`)).status === 200 && (await fetch(BASE + up3.json.bijlagen[0].url, { headers: { cookie } })).status === 404);
// Gedeelde privé-taak: de collega mag ook bijlages toevoegen.
const gedeeldB = await api('POST', '/api/taken', { titel: 'Gedeeld met bijlage', categorie: 'prive', gedeeldMet: [assistent?.id] });
await login('assistente-taak@keyservice.nl', 'assist123');
ok('collega voegt bijlage toe aan gedeelde privé-taak', (await api('POST', `/api/taken/${gedeeldB.json.id}/bijlage`, { filename: 'foto.png', mime: 'image/png', dataBase64: PNG })).json?.bijlagen?.length === 1);
ok('collega kan NIET uploaden op een niet-gedeelde privé-taak (404)', (await api('POST', `/api/taken/${nietGedeeld.json.id}/bijlage`, { filename: 'foto.png', mime: 'image/png', dataBase64: PNG })).status === 404);
cookie = adminCookie;

console.log('\n== Verwijderen ==');
ok('verwijderen', (await api('DELETE', `/api/taken/${nieuw.json.id}`)).status === 200);
ok('is weg', !(await api('GET', '/api/taken')).json.some((t) => t.id === nieuw.json.id));

// GROTE BIJLAGE OP EEN TAAK (2 dec 2026). De route viel onder de krappe grens van 2 MB voor
// gewone verzoeken (alleen paden die op /attachments, /foto … eindigen kregen de ruime grens),
// dus elke telefoonfoto boven ongeveer 1,5 MB gaf "Bestand te groot" — terwijl 25 MB mag.
console.log('\n== Grote bijlage op een taak ==');
await login('admin@keyservice.nl', 'admin123');
const gt = await api('POST', '/api/taken', { titel: 'Taak met een grote foto' });
const DRIE_MB = 3 * 1024 * 1024;
const upG = await api('POST', `/api/taken/${gt.json.id}/bijlage`, { filename: 'grote-foto.jpg', mime: 'image/jpeg', dataBase64: Buffer.alloc(DRIE_MB, 7).toString('base64') });
ok('foto van 3 MB op een taak wordt gewoon opgeslagen', upG.status === 200 && upG.json?.bijlagen?.length === 1 && upG.json.bijlagen[0].size === DRIE_MB, `${upG.status} ${JSON.stringify(upG.json).slice(0, 160)}`);
ok('en is daarna te openen', upG.status === 200 && (await fetch(BASE + upG.json.bijlagen[0].url, { headers: { cookie } })).status === 200);
const upTeGroot = await api('POST', `/api/taken/${gt.json.id}/bijlage`, { filename: 'te-groot.bin', mime: 'application/octet-stream', dataBase64: Buffer.alloc(26 * 1024 * 1024, 9).toString('base64') });
ok('boven de 25 MB: nette weigering met uitleg', [400, 413].includes(upTeGroot.status) && /25 MB/.test(upTeGroot.json?.error || ''), `${upTeGroot.status} ${JSON.stringify(upTeGroot.json)}`);
await api('DELETE', `/api/taken/${gt.json.id}`);

console.log(`\n========== RESULTAAT: ${passed} geslaagd, ${failed} gefaald ==========`);
if (bad.length) { console.log('Gefaald:', bad.join(' | ')); process.exit(1); }
process.exit(0);
