# Keyservice CRM — projectstatus (CLAUDE.md)

Trello/Notion-achtig opdrachten-dashboard voor Keyservice (sleutel-/slotenmaker).
Inkomende e-mail + WhatsApp → AI categoriseert → controlewachtrij → kanban.

## TESTREGEL (bindend — NOOIT overslaan, ook niet "voor een kleine wijziging")
Vóór elke `git push`/deploy geldt: eerst testen, dan live. Zeg nooit "getest" of
"live" zonder dat de betreffende test daadwerkelijk groen draaide.
1. **Altijd** `node --check` op elk gewijzigd `.js`-bestand.
2. **Backend-wijziging** (server/): draai de relevante lokale server-test met een
   verse test-DB (`DATA_DIR=<scratch> INGEST_TOKEN=test123 SESSION_SECRET=test`),
   plus de scenario-regressie (`scratchpad/scenarios.mjs`, de 10 lead-instroom-
   wetten) — die MOET groen blijven.
3. **Frontend-wijziging** (public/js/app.js, public/*.html/css): draai ALTIJD de
   headless-browser-smoketest (`scratchpad/browser-test.mjs`, Chromium via
   playwright-core op `/opt/pw-browsers/chromium` — symlink naar de geïnstalleerde
   versie; de test kiest die zelf, CHROME_PATH overschrijft. Verse container:
   `npm install` + `npm install --no-save playwright-core`). Die
   logt in, opent de betrokken schermen (o.a. factuur/offerte-editor, instellingen)
   en FAALT bij elke JS-console-fout. Reden: server-tests vangen een
   ReferenceError in het scherm NIET — dat kostte ooit een kapotte factuur-editor
   ("Can't find variable: bundles").
4. Na deploy: hard verifiëren (`git merge-base --is-ancestor HEAD origin/main`) +
   de live-site pollen tot hij herstart en weer 200 geeft.
Een gefaalde assertie door verouderde TESTDATA corrigeer je in de test — niet door
de regel te negeren. De tests staan in `test/` (zie `test/README.md` voor het
draaien): `test/scenarios.mjs` (50 backend-assertions), `test/factuur-test.mjs`,
`test/browser-test.mjs` (headless Chromium). Nieuwe functie = assertie erbij, zodat
de regressie meegroeit.

## TESTOMGEVING + WERKWIJZE NA DE AUDIT (23 nov 2026 — bindend)
Audit 20 nov 2026 (rapport bij de eigenaar; NIET in de repo zolang die openbaar is). Besluit
eigenaar 23 nov: de roadmap uitvoeren, ALLES EERST OP DE TESTOMGEVING, `main` pas na zijn "ja".
- **Terugvalpunt:** branch `terugvalpunt-2026-11-23` = exact de live versie van vóór de
  roadmap (commit 5ecac94). Gegevenswijzigingen zijn alleen TOEVOEGEND, zodat terugvallen
  op die versie altijd kan.
- **Testomgeving:** aparte Render-dienst `keyservice-crm-test` uit `render.test.yaml`
  (gratis plan, geen schijf, volgt branch `test`). `OMGEVING=test` → `server/omgeving.js`
  (MOET de eerste import van index.js blijven) haalt ALLE koppel-sleutels uit de omgeving
  (SMTP_/IMAP_/WHATSAPP_/GOOGLE_/ANTHROPIC_): een testomgeving praat nooit met een klant.
  Inloggen: `ADMIN_EMAIL`/`ADMIN_PASSWORD` (server/beheerder.js; min. 10 tekens) + de
  proefaccounts `assistente@keyservice.test` en `monteur@keyservice.test` met hetzelfde
  wachtwoord. Verzonnen gegevens: `server/testdata.js` (via de gewone routes, 1x per
  database). Balk "Testomgeving" in het scherm (`toonTestBalk`) en op de inlogpagina.
  Alarmen gaan in de testomgeving alleen het logboek in; de starttaken worden er niet
  gezet. Iets op de testomgeving zetten = `git push origin HEAD:test`.
- **Voorbeeldaccounts (audit F2):** worden alleen nog aangemaakt als
  `demoLoginToegestaan()` (SESSION_SECRET=test of DEMO_LOGIN=1); alle drie de
  voorbeeldwachtwoorden zijn anders geblokkeerd. Een nieuwe echte installatie krijgt haar
  eerste beheerder uit ADMIN_EMAIL/ADMIN_PASSWORD (bestaand wachtwoord wordt nooit
  overschreven). Test: `test/testomgeving-test.mjs` (32, start zelf servers op 3147).
- **Uitzonderingen van de eigenaar (NIET bouwen tot hij erom vraagt):** repo privé maken,
  adrescontrole (PDOK; als het ooit komt liever Google Maps), onderaannemer-accounts,
  betaalwijzen, VoIP (Unite Phone), export boekhouding, vaste update-momenten, en ALLES
  rond tijdzones (staat goed, niet aankomen).
- **Wensen voor het herontwerp:** kleuren op de kaarten blijven; iedereen moet alles
  terugvinden zoals gewend, alleen geordender; Instellingen opnieuw sorteren zonder één
  optie te verliezen; assistente ziet conversie maar NOOIT omzet/winst; omzet = verstuurde
  facturen, met daarnaast betaalde facturen; factuur corrigeren binnen hetzelfde nummer;
  reparatielocatie invulbaar in de factuur; annuleringsredenen door de AI uit oude
  opdrachten laten afleiden; aparte reviewpagina per merk.

## ROADMAP NA DE AUDIT — wat er al staat (23 nov 2026; alles eerst op branch `test`)
- **Rechten en invoer (pakket 1a):** afspraak-/sluimerdatum accepteert alleen een echte datum
  (`datumVeldFout`, 400) en `fmtDate` toont onleesbare invoer altijd ge-escaped; GET
  /api/reviews eist het recht `inbox`; /api/stats, weekrapport, dagoverzicht, AI-assistent en
  overzicht geven ZONDER het recht `finance` geen bedragen mee (`geldMag`,
  `dagoverzichtZonderGeld`, `conversieZonderGeld`). Nieuw recht **`conversie`** (beheerder +
  assistente standaard aan): Cijfers toont dan alleen de conversie, zonder omzet/winst
  (`#view-finance.zonder-geld`, `.cv-geld` verborgen). Menu: `data-need="finance|conversie"`.
- **Instroom (pakket 1a):** 1-op-1 WhatsApp telt alleen als dubbel bij DEZELFDE afzender;
  reacties zijn nooit een dubbel; postcode-letters via `isPostcodeLetters` (drs-rapport.js);
  valt de AI uit (`engine` bevat `ai-fallback`), dan wordt er NIETS automatisch goedgekeurd
  (`review.autoOvergeslagen`). Tests: pakket1-test (47, PORT=3149), ai-uitval-test (9).
- **Naam en adres uitlezen (D4):** `pickNaamLabel` — aanhef/titel is nooit een naam; "Adres:" +
  "Woonplaats:" worden samengevoegd; het AI-vangnet vult naam/adres alleen aan als de regels
  ze uit een LABEL haalden (`naamBron`/`adresBron` = 'label').
- **Bewaking (pakket 1b):** health.js onthoudt welke koppelingen ooit werkten
  (`settings._koppelGezien`): "niet ingesteld" ná gewerkt te hebben = rood; `runLichteCheck`
  elke 10 min; openbare `GET /status` (alleen ja/nee + leeftijden, 503 als opslaan faalt) voor
  een externe bewaker. Tests draaien nooit meer tegen de echte DATA_DIR of met echte sleutels
  (mail/formulieren/herstart/betaald-keuze). Test: status-test (9).
- **Ontwerp, basislaag:** lettertype Inter wordt MEEGELEVERD (`public/fonts`, geen Google
  Fonts), tokens in het blok "ONTWERP NOVEMBER 2026" onderaan styles.css (`--accent`,
  gewichten ≤ 600, radius 8/12). Menu in vier groepen (dagelijks werk | Klanten & geld | Team
  & hulp | Beheer); de aparte menu-items E-mail en WhatsApp zijn knoppen bovenaan het bord
  geworden (`#boardKanaal`, `zetBoardKanaal`). Kleuren op de kaarten zijn gebleven.
- **Instellingen opnieuw geordend:** geen pillen meer maar een vaste lijst van 8 onderwerpen
  links (`GROEPEN` + `INDELING` in loadSettingsHtml: Opdrachten & bord, Aanvragen & inbox,
  Berichten aan klanten, Facturen & prijzen, Meldingen voor het team, AI, Koppelingen, Systeem
  & back-ups) + zoekveld `#instZoek`. Telefoon: eerst de lijst, dan het onderwerp, terug met
  `#instTerug` (`state._instOpen` overleeft opnieuw opbouwen). EEN NIEUW BLOK MOET IN
  `INDELING` — de browser-test faalt als een blok zonder onderwerp of buiten `.inst-inhoud`
  staat, of als het totaal onder de 37 zakt.
- **Factuurwensen (server/invoices.js, finance.js):** (1) REPARATIELOCATIE invulbaar in de
  editor (`#inv-rep`, `inv.reparatieAdres`, max 200); `reparatieLocatieVan(inv, order,
  customer)` = ingevuld → adres van DIE opdracht (order.intake.address) → klantadres; gelijk
  aan de standaard wordt niet bewaard. (2) CORRIGEREN BINNEN HETZELFDE NUMMER: een verstuurde
  én betaalde factuur blijft vergrendeld, maar kantoor mag hem met een reden corrigeren
  (`correctie: {reden}` op PATCH /api/invoices/:id en POST /api/orders/:id/invoice →
  `inv.correcties[]`, `inv.gecorrigeerdAt`, PDF-regel "Gecorrigeerde versie van …"; monteur
  403; goedgekeurde offerte blijft dicht; zonder inhoudelijke wijziging wordt niets
  vastgelegd). (3) "FACTUREN DEZE MAAND" op Cijfers (`GET /api/finance/facturen-omzet
  ?maand=`, recht finance): tabbladen Verstuurd (standaard, op sentAt) en Betaald; de
  boekingen eronder zijn ongewijzigd.
- **Opdrachtvenster opnieuw ingedeeld (app.js: ovKopHTML, ovVolgendeStap, ovToonTab, ovBindTabs,
  ovHistorieHTML, ovAfronden, ovNaarVeld):** kop met titel, statuskleur, monteur, afspraak en
  klant (telefoon en adres aanklikbaar); ÉÉN voorgestelde VOLGENDE STAP (`#ov-stap`, vaste
  regels, geen AI — de knop klikt de bestaande knop of brengt je naar het veld); TABBLADEN
  Details · Gesprek · Foto's · Geschiedenis (`.ov-tab[data-ovtab]`, `.ov-paneel[data-ovp]`;
  ongelezen klantreactie → opent op Gesprek; terug uit een vervolgvenster → zelfde tabblad via
  `_kaartScroll.tab`); knoppen onderaan in vaste groepjes Klant · Werk · Planning · Meer
  (`.ov-acties`). ALLE velden en knoppen bestaan nog met hetzelfde id; Opslaan bewaart alle
  tabbladen tegelijk. Alleen de tabbalk plakt (klein) — kop en knoppen scrollen mee (wens
  28 sep). WIE EEN VELD WIL TONEN/FOCUSSEN gebruikt `ovNaarVeld('#f-…')` (wisselt zo nodig
  van tabblad); een nieuw veld of nieuwe knop hoort in een paneel of in een groepje.
  Geschiedenis leest alleen bestaande tijdstempels + systeemregels (niets nieuws opgeslagen).
  "Nieuwe opdracht" is het oude, korte formulier zonder tabbladen. Browser-test +14.
- **Start: werklijst "Eerst doen" (server/eerst-doen.js, pure functie `eerstDoenLijst`):** GET
  /api/overview geeft `eerstDoen` mee: per punt {sleutel, ernst rood/oranje/grijs, aantal, titel,
  uitleg, knop, ga}. Vaste regels, geen AI, NOOIT bedragen. Kantoor: bridge 15+ min stil, inbox
  (oudste wachttijd), wacht op antwoord (rood na 24 u), klantreactie, afspraak geweest maar
  opdracht nog open, offertes 3+ dagen stil, afgerond zonder factuur (`nogTeFacturerenOrders`,
  gedeeld met /api/invoices/todo), facturen over de termijn (≤ 2 mnd oud, zelfde grens als
  Facturen), DRS nog te melden, opdracht zonder klantnaam. Monteur: alleen reactie /
  afspraakGeweest / factureren van eigen opdrachten. Scherm: `#eerstDoenBlok` direct onder het
  zoekveld (`eerstDoenHTML`, `eerstDoenGa` — één opdracht opent meteen die opdracht, anders
  naar het juiste scherm/kolom/filter). De knoppen AI-dagcheck/Status-scan op Start zijn niet
  meer voor de monteur. Tests: start-test (16, zonder server), rollen-test +6, browser +5.
- **Mijn dag (monteur):** `#mijnDag` boven zijn bord (`renderMijnDag`, uit state.orders):
  afspraken van vandaag op tijd met Bel / Route / tik = opdracht openen; "morgen N".
- **Reden van annuleren (server/annulering.js, audit D11):** `STANDAARD_REDENEN` (9, incl.
  Anders); `leidRedenAf(tekst)` = vaste trefwoorden (zelfde tekst = zelfde reden, geen AI) over
  notitie + laatste 4 berichten; `redenVan(order)` → {key, bron: gekozen|afgeleid|onbekend}.
  Een mens kiest in de opdracht (Details → Status = Geannuleerd → `#f-annuleer`; voorstel uit
  de notitie met knop Overnemen) → PATCH /api/orders/:id `annuleerReden` → `order.annulering =
  {reden, at, door}` (leeg = keuze weg; ook de monteur op zijn eigen opdracht). Order-uitvoer
  draagt `annuleerInfo`. GET /api/conversie geeft `annuleringen` {totaal, gekozen, afgeleid,
  onbekend, redenen[], top5} over DEZELFDE opdrachten als "verloren"; kaart "Waarom haken
  klanten af?" (`#annuleringenKaart`) op Cijfers, ook zichtbaar met alleen het recht conversie.
  De conversie-briefing leest de redenen mee. Tests: annulering-test (14, zonder server),
  conversie-test 69 (+9), browser +6.
- **Merk per opdracht (server/merk.js, audit D12):** Key Service 24/7 of Schuifpuiservice.
  `merkVan(order)`: gekozen (`order.merk`) → website van de aanvraag (bron + eerste 2
  berichten) → soort werk in titel/omschrijving → Key Service. `merkVanFactuur` voor een losse
  factuur (regels). Kantoor kiest in de opdracht (`#f-merk`, leeg = automatisch); monteur niet.
  Het merk bepaalt de REVIEWPAGINA: `reviewRequest.linkSchuifpui` (leeg = de algemene link —
  er verandert niets tot hij is ingevuld), `{bedrijf}` als invulveld in de tekst, en het
  TRUSTPILOT-adres: `trustpilot.bccSchuifpui` via `trustpilotBccVoor(merk)`. Beide nieuwe
  instellingen blijven staan als een ouder scherm ze niet meestuurt. /api/me meta: `merken`,
  `annuleerRedenen`. Tests: merk-test (13, zonder server), betaald-keuze-test 62 (+10, echte
  mails via de nep-SMTP), rollen-test +5, browser +2.
- **Uitleg "Wat is er veranderd?" (app.js: NIEUW_VERSIE, nieuwPunten, nieuwBalkHTML,
  openWatIsNieuw):** wegklikbare balk `#nieuwBalk` bovenaan Start (kantoor) en boven "Mijn
  dag" (monteur) — géén venster dat vanzelf opent; "Bekijk wat er anders is" toont per rol
  waar alles nu staat; "gezien" per toestel in localStorage `ksNieuwGezien`. Altijd terug te
  vinden via Account → "Wat is er veranderd?" (`#acc-nieuw`). Bij een volgende grote
  herindeling: NIEUW_VERSIE ophogen en de punten in `nieuwPunten()` bijwerken. Browser +5.
- **Alle koppelingen in één oogopslag (server/koppelingen.js, audit E5/E12/E16/I7):**
  `beoordeelKoppelingen(feiten)` is een PURE functie → 8 regels (mailIn, mailUit, waGroep,
  waOfficieel, website, agenda, ai, opslag) met stand goed/let/fout/uit, uitleg in gewone taal
  en "wat nu", plus `instroom` (laatste bericht van alle kanalen samen: 18 u = let, 36 u =
  fout; nooit in de testomgeving). `koppelFeiten()` verzamelt (alleen lezen): lastHealth,
  hartslag van de bridge, laatste binnengekomen bericht per kanaal (gememoiseerd), mislukte
  mails/appjes 24 u, agenda, back-up, schijf. Vangt de STILLE STORING: bridge verbonden maar
  24+ uur geen groepsbericht terwijl er opdracht-groepen zijn. GET /api/koppelingen/status
  (admin + assistent; geen sleutels/adressen). Scherm: kaart bovenaan Instellingen →
  Koppelingen (`#koppelOverzichtKaart`, in INDELING) en venster `openKoppelStatus()` (ook voor
  de assistente). Werklijst op Start: `koppelFouten` → rode regel per kapotte koppeling
  (`ga.actie 'koppelstatus'`). Watchdog: `koppelAlarmen` → hooguit 1 melding per soort per
  dag (`_alerts.stil_instroom`, `_alerts.stil_groepStil` — de laatste alleen op werkdagen).
  Er verandert NIETS aan een koppeling: dit kijkt alleen. Tests: koppelingen-test (23, zonder
  server), start-test 18, rollen-test +4, browser +4.
- **Tussenpersoon wordt nooit de klant (audit D1, kritiek):** een beheerder/VvE/opdrachtgever
  die klussen doorstuurt mailt voor meerdere mensen. (1) LIJST `settings.tussenpersonen`
  (adres of eigen domein; gmail/hotmail e.d. als domein geweigerd; Instellingen → Aanvragen &
  inbox → `#tussenpersonenKaart`): zo'n adres — en elk DRS-mailadres — is via
  `nooitKlantMail()` nooit een klantsleutel (findCustomer/findCustomerStrong slaan het over)
  en wordt niet als klantmail opgeslagen. (2) VANGNET zonder lijst in `upsertCustomer`:
  zelfde e-mail, maar `anderePersoon()` (andere echte naam zonder gedeeld naamwoord ÉN ander
  geldig nummer) → geen koppeling, nieuwe klant zonder dat adres. In beide gevallen houdt de
  opdracht het adres in `order.intake.email` (factuur/bevestiging kan ernaartoe) en krijgt hij
  `order.tussenpersoonHint {email, reden: lijst|gedeeld, andereNaam}` → melding in het
  opdrachtvenster (`#tp-banner`: "Altijd zo behandelen" zet het adres op de lijst, "Begrepen"
  haalt de melding weg; POST /api/orders/:id/tussenpersoon, kantoor). Het klantrecord
  verandert nooit. Zelfde persoon met nieuw nummer of "J. de Vries"/"Jan de Vries" blijft één
  klant. Een antwoord van de tussenpersoon hangt daardoor niet meer vanzelf aan een opdracht:
  het komt in de inbox (mens beslist). Tests: pakket1-test 60 (+13), scenarios 123 ongewijzigd
  groen, browser +5.
- **Klantadres verbeterd → lopende opdracht volgt:** PATCH /api/customers/:id zet het nieuwe
  adres ook op LOPENDE opdrachten waarvan het opdrachtadres letterlijk het oude klantadres
  was (een afwijkend werkadres en afgehandelde opdrachten blijven; updatedAt blijft staan).
  Reden: de monteur verbetert het klantrecord, en het opdrachtadres gaat naar de monteur en
  op de factuur.

- **Niets gaat meer stil verloren (24 nov 2026, klacht eigenaar "op kruisje/Sluiten krijg ik geen
  melding" + naloop van het hele systeem op dit soort gebruikerszaken):**
  (1) VENSTER SLUITEN: elke manier van sluiten (kruisje, Sluiten/Annuleren, Esc, klik ernaast,
  omlaag vegen) loopt via `sluitDoorGebruiker()`; is er iets gewijzigd (`modalHeeftWijzigingen`:
  velden, `data-bewaak`-vinkjes, `modalMarkeerVuil()` voor o.a. de werkbon-handtekening,
  `_modalVuilCheck` voor de factuurregels) dan vraagt `vraagSluiten()` (`#sluitVraag`): Opslaan ·
  Niet opslaan · Terug. `modalBewaarKnop()` vindt zelf de Opslaan-knop van het venster.
  (2) VERVOLGKNOP IN DE OPDRACHT (Werkbon, Factuur, Offerte, Beantwoorden, Herinnering, naar
  monteur, Onderweg …; `VERVOLG_IDS`/`vervolgKnopSelector`): met een niet-opgeslagen wijziging
  eerst "Eerst opslaan?" → Opslaan en doorgaan · Doorgaan zonder opslaan · Terug. Annuleren in
  het herinnering-venster gaat terug naar de opdracht.
  (3) INSTELLINGEN: elk blok heeft een eigen Opslaan-knop. `_instBegin` onthoudt per veld de
  waarde van vóór de eerste aanraking; weggaan met iets dat niet is opgeslagen → vraag met de
  naam van het blok; een geslaagde opslag markeert dát blok als bewaard (haak in `api()`);
  opnieuw opbouwen na "Kolommen/Bronnen/Sjablonen opslaan" laat getypte invoer in ANDERE
  blokken staan (`instPlek`/`instOpPlek`). Velden die geen instelling zijn (testadres,
  keuzelijst van een actie, schakelaar die zichzelf opslaat) staan in `INST_GEEN` — EEN NIEUW
  VELD DAT NIET VIA EEN OPSLAAN-KNOP GAAT HOORT DAAR OOK IN, anders vraagt het scherm ten
  onrechte. De twee velden voor de opdracht-groepen (`#waOrderGroups` en `#md-ordergroups`)
  lopen gelijk. Schakelaars (noodrem, officiële WhatsApp, nachtscan) springen terug als
  opslaan mislukt.
  (4) INBOX: getypte correcties in andere berichten overleven een hertekening
  (`invoerSnapshot`/`invoerTerugzetten`); "alles selecteren" vult `inboxSel`.
  (5) BERICHTEN: concept per gesprek (`_chatConcept`), weg na versturen.
  (6) TAKEN: gekozen Zakelijk/Privé + urgentie in de snelle taak blijven staan.
  (7) TABBLAD SLUITEN/VERVERSEN/UITLOGGEN: `ietsOnbewaard()` → de browser vraagt eerst
  (`beforeunload`); uitloggen vraagt zelf; de zelf-verversing na een update wacht.
  (8) Dubbelklik-bescherming (`eenKeer`) op de overige Opslaan-/testknoppen; bevestiging bij
  klanten samenvoegen, offerte goedkeuren in de lijst, eerste review-verzoek, AI-concept over
  getypte tekst, inklappen en feedback wissen; meldingen staan bovenaan als er een venster
  open is (waren onzichtbaar); "Teruggehaald"/"Gekopieerd" alleen als het echt gelukt is.
  (9) FACTUUR: gewijzigde klantgegevens in het klantblok worden meebewaard bij Opslaan/Versturen
  (`klantblokEerst`); een LEGE nieuwe factuur opslaan vraagt eerst (verbruikt een nummer);
  Verwijder-knop alleen zichtbaar als het mag (verzonden = beheerder).
  (10) FOTO'S IN DE OPDRACHT: knop "Verwijderen…" (`#f-fotoweg`, `ovBindFotoWeg`) zet de foto's
  in kiesstand → tik + bevestigen = weg (bestaande DELETE-route; handtekening weigert de
  server); `ovFotoTeller` houdt het tabblad en het kopje bij.
  (11) Vinkjes die bij de gegevens horen dragen `data-bewaak` (taak toewijzen/delen, klant
  geen-campagne, monteur auto-review, rechten, vaste kosten); keuzes die geen invoer zijn
  dragen `data-geen-wijziging` (DRS-regels — die worden onthouden —, monteur kiezen bij
  versturen, datum bij "Historie alsnog boeken"). DRS "was al gemeld" vraagt eerst.
  (12) TELEFOON: Facturen-knoppen in beeld (`#view-invoices .view-actions` wrapt), in Berichten
  is de balk "Testomgeving" verborgen (duwde de verstuurbalk achter de onderbalk), tikdoelen
  40 px; op de pc plakt de tabbalk van de opdracht strak bovenaan (`.ov-tabs{top:-40px}` —
  de ruimte rond het venster). Inlogpagina terwijl je bent ingelogd → meteen naar het CRM.
  BEWUST NIET GEDAAN (keuze eigenaar / hoort bij het ontwerp): "+ Factuur → klant kiezen"
  maakt nog steeds meteen een genummerd document; Sluiten in Factuur/Snel antwoord sluit
  alles (Werkbon/Herinnering gaan terug naar de opdracht); smalle factuurregel en lage
  "Mijn dag" op de telefoon (stap 2, ontwerp); vraag in de AI-assistent blijft niet staan
  na een uitstapje via het menu.
  REGEL VOOR NIEUWE CODE: een knop die een ander venster opent vanuit de opdracht hoort in
  `VERVOLG_IDS`; een sluitknop heet `…-cancel`/`…-close`/`…-sluit` of draagt `data-sluit`;
  na een `await` nooit `ev.currentTarget` gebruiken; de ingelogde gebruiker is `state.me`.
  ONAFHANKELIJKE CONTROLE (25 nov 2026, vóór de livegang) — gevonden en hersteld:
  `modalBewaarKnop()` koos in de factuur de knop "Delen / opslaan" (PDF delen) → nu alleen een
  knop waarvan het id op `-save` eindigt; `beforeunload` vraagt niet na een klik op een
  tel:/mailto:-link of download (`_geenVerlaatVraagTot`); verlopen sessie stuurt één keer weg
  (`_sessieVerlopen`); het concept van HET VERSTUURDE gesprek wordt gewist (niet van het
  gesprek dat intussen open staat); concepten staan ook in sessionStorage (`ksChatConcept`,
  inbox-correcties via `pagehide` → `ksInboxGetypt`) en overleven een verversing — alleen wat
  in beeld staat houdt een sluiting tegen (`ietsOnbewaard({herlaad})`); Instellingen onthoudt
  het blok van het moment van opslaan (`window._instKaart`, rij `.sig-user` telt apart);
  "Doorgaan zonder opslaan" wist de wijziging niet meer als het vervolg wordt afgebroken;
  snelle taak springt na toevoegen terug naar Zakelijk/Middel; "Filterregels leren" weigert
  als het bedrijfsprofiel nog niet is opgeslagen.
  Tests: browser-test 467 (+45 voor deze ronde); alle 32 suites samen 2.033, 0 fouten.

- **ONTWERP 2 — de volledige look van het prototype (25 nov 2026; ALLEEN op de testomgeving tot
  de eigenaar "ja" zegt):** blok "ONTWERP 2 — NOVEMBER 2026" onderaan styles.css (bouwt voort op
  de basislaag). Kleuren en inhoud van de opdrachtkaarten zijn gebleven; er is geen knop weg.
  (a) BOVENBALK `#topBalk` (index.html, in `.content`; pc: sticky): het zoekveld `#globalSearch`
  + `#gsResults` is van Start naar de bovenbalk verhuisd (zelfde id's, `initGlobalSearch` bij
  de start; resultaten als uitklaplijst, dicht bij keuze / Esc / ernaast klikken / ander
  scherm) en rechts `#tbKoppel` = stand van de koppelingen (`laadTopKoppel`, GET
  /api/koppelingen/status, elke 5 min, klik = `openKoppelStatus`; niet voor de monteur).
  Telefoon: de balk staat alleen op Start (elders kost hij geen ruimte; "Zoek" zit onderin).
  (b) START IN TWEE KOLOMMEN: `.ov-raster` > `.ov-links` (Eerst doen, formulier-alarm,
  dagoverzicht, `#ovWeekrapport`) + `.ov-rechts` (taken, wacht op antwoord, `#ovLijsten`);
  daaronder de tegels en de verdeling. Telefoon: één kolom in de oude volgorde (CSS `order`).
  (c) BORD: snelfilters `#boardSnel` (`tekenBoardSnel`, `boardSnelPast`, `state.boardSnel`):
  Alles · Klant reageerde · Spoed · DRS · Eigen · Ligt stil (5+ dagen, `BOARD_STIL_DAGEN`);
  DRS/Eigen zetten de bestaande keuzelijst `#boardMonteurFilter`. Kolommen zonder grijze bak.
  De zes bordknoppen zitten in `.board-knoppen` (pc: rechtsboven naast de titel; telefoon:
  `display:contents`, dus de bestaande `order`-regels blijven werken).
  (d) INBOX ALS LIJST + BERICHT (≥ 1000 px): `#inboxSplit` > `#inboxLijst` + `#reviewList`.
  De berichten zelf zijn ongewijzigd (zelfde velden/knoppen/handlers); `inboxLijstTeken()`
  bouwt de lijst links uit `data-il-*` op elk `.review`, `inboxKies(id)` toont één bericht
  (`.review.open`, `state._inboxOpen`), het vinkje in de lijst (`.il-vink`) bedient het echte
  `.r-select`, "Toon meer" staat ook in de lijst (`#inboxMoreLijst`), de leespositie van de
  lijst blijft staan bij een verversing. Telefoon: alles onder elkaar zoals altijd.
  TESTS DIE EEN BERICHT BEDIENEN openen het eerst (`inboxOpenMet`, `inboxToonMeer`).
  (e) OVERIG: vlakken zonder schaduw, "Openen" in de facturenlijst is een gewone knop,
  monteur ziet "Mijn dag" op de telefoon als eerste, factuurregel op de telefoon over de
  volle breedte. Uitleg "Wat is er veranderd?" bijgewerkt (NIEUW_VERSIE '2026-12').
  HULP BIJ TESTEN: `scratchpad/run-snap.sh <poort>` draait de browsertest op een
  momentopname van de werkmap, zodat je intussen verder kunt werken.

- **CAMPAGNES — e-mailcampagnes met AI (stap 3, 25 nov 2026; ALLEEN op de testomgeving tot de
  eigenaar "ja" zegt):** menu **Campagnes** (Klanten & geld, onder Facturen; beheerder +
  assistente, monteur niet → 403). server/campagnes.js, gegevens in `db().campagnes` (de oude
  lijst `db().campaigns` is alleen het logboek van de snelle knop). VASTE AFSPRAKEN — NIET
  VERZWAKKEN zonder akkoord van de eigenaar:
  (1) DE AI STELT VOOR, EEN MENS BESLIST: er gaat nooit iets uit zonder klik op "Nu versturen"
  of "Inplannen" (het scherm vraagt eerst, met het aantal ontvangers). Het scherm haalt dat
  aantal vers op en stuurt het mee (`verwacht`); wijkt de lijst bij het starten af, dan weigert
  de server (409) en gaat er niets uit — nooit naar meer mensen dan bevestigd.
  (2) WIE EEN CAMPAGNE KRIJGT volgt uit VASTE REGELS, niet uit de AI: `DOELGROEPEN` = alle ·
  oud (laatste opdracht > N maanden, standaard 12) · schuifpui · sloten · offerte (offerte
  zonder vervolg) · zakelijk (VvE/beheer/bedrijf) · nieuw (eerste opdracht ≤ N maanden,
  standaard 3) · plaats. `klantFeiten()` + `kiesOntvangers()` zijn pure functies (zelfde
  bestand + zelfde doelgroep = zelfde lijst) en geven ook terug WAAROM mensen afvallen
  (`afgevallen`: geenEmail, afgemeld, nietAangekomen, tussenpersoon, rust, dubbelAdres; `lopend`
  alleen met `ookLopend:false` — standaard krijgt een klant met een lopende opdracht de mail wél,
  anders valt bijna de hele doelgroep "offerte zonder vervolg" af).
  (3) DE AI ZIET GEEN KLANTGEGEVENS: alleen `doelgroepTelling()` (aantallen per doelgroep +
  grootste plaatsen), de maand, eerdere campagnes met hun resultaat en het bedrijfsprofiel.
  (4) VANGRAILS BIJ HET VERSTUREN (`runCampagnes`, elke minuut): nooit naar afgemeld
  (`campaignOptOut`), tussenpersoon/DRS (`nooitKlantMail`), een adres dat terugkwam
  (`customer.emailBounceAt`, gezet door handleBounce; weg zodra het e-mailadres van de klant
  wordt gewijzigd), elk adres één keer, rustperiode per klant (`settings.campagnes.rustDagen`,
  standaard 30, via `customer.lastCampaignAt`), alleen 09–20 uur NL, hooguit `perDag` (standaard 200, min 10) per dag, 8 per ronde met 2,5 s
  ertussen. Bij het versturen wordt elke ontvanger OPNIEUW gecontroleerd (intussen afgemeld /
  adres gewijzigd / intussen een andere campagne gekregen → overgeslagen met reden).
  STORING BIJ DE MAILSERVER: alleen een geweigerd ADRES (`err.rejectedRecipient`) is "mislukt"
  voor die klant; elke andere fout laat de klant op "wacht" staan en stopt de ronde, en na 5
  rondes op rij (`STORING_MAX`) PAUZEERT de campagne met uitleg (Hervatten zet de teller terug) —
  een storing schrijft dus nooit een hele lijst als mislukt weg.
  (5) Zonder mailinstelling en in de testomgeving loopt een campagne helemaal door als PROEF
  (`echt = smtpConfigured() && !TEST`; het scherm zegt dat erbij) — er gaat dan niets echt uit.
  VERLOOP: concept → (gepland →) bezig → verstuurd; ook gepauzeerd/gestopt. Starten legt de
  ontvangerslijst vast (momentopname); alleen een concept is te wijzigen of te verwijderen (409).
  AFMELDEN: onder elke mail `voetTekst(klant)` met een ondertekende link `/afmelden/<klant>/<sig>`
  (HMAC met LINK_SECRET, geen inlog, noindex). De link OPENEN (GET) meldt niemand af — mail-
  programma's en virusscanners openen links vanzelf; de klant bevestigt met de knop "Ja, meld mij
  af" (POST, `meldAf`; `afmeldKlant` controleert alleen). NIET terugzetten naar afmelden op GET.
  Antwoorden met "afmelden" werkte al.
  `customer.campaignOptOutAt/Via` legt vast wanneer en hoe (link/kantoor).
  RESULTAAT per campagne (`campagneResultaat`): verstuurd · wacht nog · overgeslagen · mislukt,
  reacties binnen 14 dagen, nieuwe opdrachten binnen 30 dagen, afmeldingen; OMZET alleen met het
  recht finance (assistente ziet geen bedragen).
  AI (server/ai/categorizer.js, via `vraagMetTerugval`; model Opus 5.5, env
  ANTHROPIC_CAMPAGNE_MODEL; antwoord in vaste JSON-vorm): `campagneVoorstellenAI` (max 5
  voorstellen: doelgroep uit de vaste lijst, waarom, onderwerp, tekst met {naam}) en
  `campagneTekstAI` (knop "Laat de AI de tekst schrijven/verbeteren" met een wens in gewone
  taal; "Vorige tekst terug"). Valt de AI uit of ontbreekt de sleutel → `regelVoorstellen()`
  (vaste regels per seizoen en doelgroep, min. 3 bereikbare klanten); het scherm zegt welke van
  de twee het was. Een voorstel verstuurt niets: "Maak hier een concept van" → nalezen → klik.
  ROUTES (admin + assistent): GET/POST /api/campagnes, GET/PATCH/DELETE /api/campagnes/:id,
  POST /api/campagnes/voorstellen · /ai-tekst · /voorbeeld · /:id/test · /:id/start {op?} ·
  /:id/pauze|hervat|stop|concept · /ronde; POST /api/campagnes/instellingen (alleen beheerder);
  openbaar GET + POST /afmelden/:id/:sig. SCHERM (app.js: loadCampagnes, tekenCampagneVoorstellen,
  openCampagneConcept, openCampagneVerloop, openCampagneInstellingen): `#cmpVoorstelBtn`,
  `#cmpNieuwBtn`, `#cmpInfo` (bereikbaar · vandaag verstuurd · rust), `#cmpVoorstellen`,
  `#cmpLijst`; concept `#cm-…` (live telling `#cm-wie` met de redenen van afvallen, testmail,
  Opslaan · Inplannen · Nu versturen); voortgang met tegels (`.cmp-tegels`) en ontvangers.
  DE OUDE SNELLE KNOP "E-mail sturen" op Klanten (POST /api/campaign/send, mail naar een
  zoekresultaat) bestaat nog, heeft nu dezelfde uitsluitingen (teruggekomen adres,
  tussenpersoon) en dezelfde afmeldlink, en verwijst naar het nieuwe scherm.
  NOG NIET GEBOUWD (pas na akkoord): automatische opvolgmail aan wie niet reageerde,
  voorstellen uit zichzelf op Start, campagnes via WhatsApp.
  MENU: 17 onderdelen; tot 960 px hoog is de zijbalk iets compacter zodat alles in beeld blijft
  (browser-rechten-test bewaakt dat op 900 hoog).
  Tests: campagne-test (62; start zelf nep-SMTP 2657 + server 3157 met CAMPAGNE_TEST=1 — die
  schakelaar werkt alleen met de demo-login en heft dan het tijdvenster op),
  campagne-ai-test (15, zonder server, fetch onderschept), browser 493 (+13).

- **AFVINKEN OP START (25–26 nov 2026, wens eigenaar bij een schermfoto van "Eerst doen": "dit
  soort dingen en 'jouw dag in één oogopslag' moeten we af kunnen vinken of weg swipen als ze het
  hebben gedaan"; ALLEEN op de testomgeving tot zijn "ja"):** elke regel op Start heeft een rond
  vinkje (`.af-knop`) en is op de telefoon weg te vegen (`data-veeg`, 90 px naar links of rechts).
  VASTE AFSPRAKEN (server/start-af.js — niet verzwakken):
  (1) Afvinken haalt iets ALLEEN VAN START. Aan de opdracht, factuur, klant of het gesprek
  verandert niets; op zijn eigen plek (bord, inbox, Facturen, Berichten) staat alles nog. De
  tegels (`kpis`) blijven de echte aantallen.
  (2) Onthouden PER ONDERDEEL (welke opdracht/factuur/gesprek): `eerstDoenLijst` geeft elk
  werkpunt `afvinkbaar` + `ids` mee (`afIdVan`: `afId`, anders `id`). Komt er iets NIEUWS bij, dan
  staat het punt er weer — met alleen het nieuwe ("140 zonder factuur" afgevinkt → nummer 141
  geeft "1 afgeronde opdracht zonder factuur"). In de afId zit waar nodig een tijdstip, zodat
  een herhaling een nieuw onderdeel is: klantreactie `order|lastCustomerReplyAt`, afspraak
  `order|appointmentAt`, wachtende klant `chat|at`, DRS `order|status`.
  (3) Het KANTOOR (beheerder + assistente) deelt één lijst (`scopeVan` = 'kantoor'): vinkt de
  één af, dan is het ook bij de ander weg. Een monteur heeft zijn eigen (`m:<monteurId>`) en mag
  alleen zijn eigen soort punten afvinken (`MONTEUR_SLEUTELS`).
  (4) Alles is terug te zetten: melding "Ongedaan maken", en onder de lijst "N afgevinkt ·
  bekijken" → per punt wie/wanneer + Terugzetten (`eerstDoenAf` in GET /api/overview).
  (5) Een KAPOTTE KOPPELING (`bridge`, `koppeling:*`) is NOOIT af te vinken: geen vinkje, de
  route geeft 400 met uitleg; de melding verdwijnt pas als de koppeling weer werkt.
  OPSLAG: `settings._startAf[scope][sleutel] = { items: {id: tijdstip}, at, door }`. Alleen wat
  er NU is wordt onthouden (de route rekent de geldige id's zelf uit via `startOnderdelen(user)`
  — dezelfde functie die GET /api/overview voedt); wat is opgelost wordt bij het volgende
  vinkje vergeten. ROUTES (ingelogd): POST /api/start/afvinken {sleutel, ids} en POST
  /api/start/terugzetten {sleutel, ids?}; beide in het logboek ("Start: afgevinkt").
  WAT IS AF TE VINKEN: (a) elk werkpunt van "Eerst doen" (`AFVINKBAAR`: inbox, wacht, reactie,
  afspraakGeweest, offertes, factureren, verlopen, drs, onvolledig); (b) elke regel van "Jouw dag
  in één oogopslag" — acties, beantwoorden, kansen, let op, en ook de regels zonder AI. Sleutel
  'dag'; het scherm maakt per regel een sleutel uit de tekst (`dagSleutel`), dus een regel met
  een andere tekst (ander aantal, nieuwe scan) staat er weer; een vinkje verloopt na 14 dagen;
  GET /api/overview geeft `dagAf` mee; (c) de lijstjes rechts per regel: Afspraken vandaag
  (sleutel `afspraakVandaag`), Klant heeft gereageerd (`reactie`), Offerte blijft liggen
  (`offertes`) — hetzelfde geheugen als het punt in "Eerst doen"; (d) "Vandaag — taken": het
  vinkje zet de TAAK ZELF op klaar (bestaande POST /api/taken/:id/klaar; dat is geen
  Start-vinkje maar echt afronden), met Ongedaan maken; (e) "Wacht op antwoord": wegvegen =
  de bestaande knop Afgehandeld, nu ook terug te draaien (POST /api/chats/:id/afgehandeld
  {terug:true}). Is het PUNT "klanten wachten op antwoord" afgevinkt, dan laat het blok op Start
  die klanten ook weg (GET /api/chats/onbeantwoord?start=1 → `zonderAfgevinkteWachtenden`); in
  Berichten (zonder start=1) staan ze er gewoon nog.
  SCHERM (app.js): `afKnop`, `eerstDoenHTML(lijst, af)`, `eerstAfHTML`, `startVinkAf`,
  `startAfKlik` (één plek voor elk vinkje en elke Terugzetten-knop), `taakKlaarOpStart`,
  `bindStartVeeg` (één luisteraar op `#overviewPanel`; tijdens een veeg wordt Start niet
  hertekend: `window._startVeeg` → `_ovNaVeeg`; een kort veegje of omlaag scrollen doet niets),
  `tekenDagoverzicht` (bewaart `window._dayovData`, verborgen regels als `[data-dag-af-id]`).
  EEN NIEUWE REGEL OP START krijgt `data-veeg` + een `.af-knop` en loopt via `startAfKlik`;
  een nieuw werkpunt in eerst-doen.js hoort in `onderdelen` (dan is het vanzelf af te vinken)
  en in `AFVINKBAAR`/`startLijstVan`.
  Tests: start-test 32 (+14, zonder server), rollen-test 132 (+13), browser +19.

- **CAMPAGNE MET OPMAAK: DRIE VASTE SJABLONEN (26 nov 2026, wens eigenaar "templates zoals in
  MailerLite/Mailchimp, niet heel uitgebreid: 3 vaste — schuifpuien, kozijnonderhoud,
  sloten/cilinders"; ALLEEN testomgeving tot zijn "ja"):** server/campagne-sjablonen.js (puur):
  `SJABLONEN` = tekst (gewone mail) · schuifpui · kozijn · sloten, elk met kleur, kop,
  onderwerp, tekst en knop. `bouwCampagneHtml()` maakt de mail: logo, gekleurde balk met kop,
  optioneel een EIGEN FOTO, de tekst in alinea's, één knop, bedrijfsgegevens en de afmeldlink.
  Tabellen met vaste stijlen (werkt in Gmail/Outlook/telefoon); ALLES wat de gebruiker typt wordt
  ge-escaped. Geen vrij ontwerp. DE AI MAAKT GEEN AFBEELDINGEN (kan hij niet): hij kiest een
  sjabloon uit de vaste lijst en schrijft kop, tekst en knoptekst (`campagneVoorstellenAI` →
  `sjabloon/kop/knopTekst`, `campagneTekstAI({sjabloon})`); voorstellen uit vaste regels krijgen
  `sjabloonVoorDoelgroep`. Campagne: `c.opmaak = {sjabloon, kop, knopTekst, knopSoort}`
  (`leesOpmaak`; knop: bel · whatsapp · mail · site · geen — WhatsApp alleen als
  `settings.campagnes.whatsapp` is ingevuld, venster "Grenzen aanpassen"), `c.foto` = bestand in
  `DATA_DIR/campagne-fotos/` (bewust NIET in uploads: valt buiten het opruimen van bijlagen;
  max 1,5 MB, het scherm verkleint naar 1200 px breed; alleen bij een concept te wijzigen).
  `mailVoor(c, ontvanger)` → {text, html, attachments}: de platte tekst met afmeldregel gaat
  altijd mee als terugval; foto en logo gaan IN de mail mee (cid:kopfoto / cid:kslogo), geen
  link naar buiten. `sendMail({html})` gebruikt meegegeven HTML in plaats van de handtekening-
  opmaak. ROUTES: GET /api/campagnes geeft `sjablonen` + `bedrijf`; POST /api/campagnes/
  voorbeeld-html; POST/GET/DELETE /api/campagnes/:id/foto. SCHERM (openCampagneConcept): blok
  Opmaak — `#cm-sjablonen [data-sj]`, `#cm-kop`, `#cm-knoptekst`, `#cm-knopsoort`, `#cm-foto`/
  `#cm-fotobtn`/`#cm-fotoweg`, `#cm-vb-knop` → voorbeeld in `#cm-vb` (iframe zonder scripts,
  Computer/Telefoon). Een sjabloon kiezen vult alleen velden die nog leeg zijn of nog de
  standaardtekst van een sjabloon hebben (`isStandaard`). Tests: campagne-test 80 (+18),
  browser +7.
- **MEDEDELINGEN AAN HET TEAM (26 nov 2026, wens eigenaar "zelf een update of notificatie
  toevoegen zoals 'Wat is er veranderd?', om iets aan het team te melden"; ALLEEN testomgeving):**
  server/mededelingen.js, opslag `db().mededelingen`. De BEHEERDER (alleen hij) plaatst via de
  knop "Mededeling aan team" op Start (`#mededelingBtn`, `openMededelingen`): titel, bericht,
  voor wie (iedereen / kantoor / monteurs), optioneel "zichtbaar t/m" en "belangrijk". Het
  bericht staat bij die mensen als balk `#mededelingBalk` BOVEN ELK SCHERM (de monteur begint
  op zijn opdrachten) tot ze op **Gelezen** tikken; wie meldingen aan heeft krijgt ook een
  push. De beheerder ziet per bericht "Gelezen door N van M: namen · nog niet: namen" en kan
  intrekken. De pulse geeft `meded` (id's van de ongelezen berichten) mee, zodat de balk vanzelf
  verschijnt en verdwijnt. Routes: GET /api/mededelingen ({mijn}, beheerder ook {alle}), POST
  (admin), POST /:id/gelezen (alleen wie het aangaat, anders 403), DELETE /:id (admin =
  intrekken). Tests: rollen-test 141 (+9), browser +6.
- **Weekrapport op de telefoon (26 nov 2026, melding eigenaar "te breed"):** fout in Ontwerp 2
  (alleen testomgeving): de kaarten in `.ov-raster` konden breder worden dan het scherm door de
  tabel. Nu `min-width:0; max-width:100%` op de kaarten, tegels twee naast elkaar en per monteur
  een blokje i.p.v. een tabel (`td[data-l]`). Browser +2.

- **ONTVANGSTBEVESTIGING OOK VIA WHATSAPP (27 nov 2026, vraag eigenaar "automatische antwoorden
  niet alleen via de mail maar ook via WhatsApp"; ALLEEN testomgeving tot zijn "ja"):** stand
  vooraf: afspraakbevestiging, annulering, afspraakherinnering, review-verzoek en de bord-
  follow-up gingen al óók via WhatsApp; de offerte-opvolging alleen als de klant geen e-mail
  heeft; ALLEEN PER MAIL waren de ontvangstbevestiging en de betaalherinnering. Gebouwd: de
  ontvangstbevestiging (`maybeSendWhatsappBevestiging` in autoreply.js) met een EIGEN schakelaar
  `autoReply.whatsappEnabled` (standaard UIT) + tekst `autoReply.whatsappBody` (Instellingen →
  Berichten aan klanten → kaart ontvangstbevestiging, `#ar-wa-enabled`/`#ar-wa-body`; een ouder
  scherm dat de velden niet meestuurt zet ze niet uit). REGELS — NIET VERZWAKKEN: alleen bij
  een echte NIEUWE aanvraag (review pending/auto_approved, geen dubbele binnenkomst, niet
  teruggevonden), NOOIT op een groepsbericht, niet als de klant al een lopende opdracht heeft;
  het nummer is bij een 1-op-1 appje het ECHTE afzendernummer (fromPhone) en bij het eigen
  websiteformulier (`mailbox 'website-direct'`) het ingevulde nummer — een LOSSE E-MAIL krijgt
  geen appje (het nummer in de tekst kan van iemand anders zijn, bv. een beheerder die voor een
  huurder mailt); alleen een Nederlands mobiel nummer; hooguit één per nummer per uur
  (outbox `by: 'ontvangstbevestiging'`). Het bericht gaat via de GEWONE wachtrij (snelheidsrem,
  dubbelfilter, pauzeknop, officiële route) — geen eigen verzendpad. `message.autoRepliedWa` →
  bij goedkeuren komt de bevestiging in het gesprek van de opdracht (`order.autoRepliedWa`).
  Aangeroepen vanuit maybeSendAutoReply (mail/formulier/IMAP) en de twee WhatsApp-routes
  (bridge + officiële webhook). Tests: scenarios 133 (+10), browser +3.

- **KLANTEN ALLEEN VIA HET OFFICIËLE WHATSAPP-NUMMER — VASTE REGEL (27 nov 2026, eigenaar
  letterlijk: "het moet via de officiële weg en niet via het wegwerpnummer; het wegwerpnummer
  wordt alleen gebruikt om groepen uit te lezen en opdrachten automatisch door te sturen").
  NIET VERZWAKKEN, ook niet "tijdelijk als vangnet":**
  (1) `GET /api/outbox` (de wachtrij van de bridge) geeft ALLEEN groepsberichten terug
  (`o.group && o.group !== '__klant_dm__'`): monteur-dispatch, terugkoppeling, CRM-meldingen
  naar een groep, "oké" naar de opdrachtgroep. Geen enkel 1-op-1-bericht meer — ook geen
  CRM-melding/ochtendbriefing die op een telefoonnummer staat ingesteld (die gaat officieel).
  `settings.bridgeGroupsOnly` bestaat niet meer als instelling (GET /api/settings geeft altijd
  true; PATCH negeert hem; het vinkje `#wa-bridge-groepen` is weg, tekst `#wa-vaste-regel`).
  (2) `runCloudOutbox()` is de ENIGE verzender van klantberichten. Mislukt een poging, dan
  probeert het CRM het ZELF opnieuw (`cloudPogingMislukt`: 3 pogingen, wachttijd 1 en 5 min via
  `nextTryAt`), daarna status failed met de reden + `factuurVerzendingMislukt`. Wat al bij Meta
  is afgeleverd gaat bij een herkansing niet nogmaals mee (`cloudTekstKlaar`, `cloudMediaKlaar`).
  Een weigering die later via de status-webhook binnenkomt is definitief (nooit terug in de
  wachtrij).
  (3) `cloudSendAan()` = ingesteld én `whatsappCloudSend !== false`: de officiële route staat
  AAN zodra de sleutels er zijn. Eenmalig bij het opstarten (`settings._waOfficieelV1`) wordt
  een oude "uit" omgezet naar aan. Het vinkje `#wa-cloud-send` is alleen nog een NOODKNOP (uit =
  geen enkel WhatsApp-bericht naar klanten; het scherm vraagt eerst om bevestiging).
  (4) Kan het officiële nummer niet (uit, niet ingesteld, testomgeving), dan zegt
  `klantWhatsappBlokkade()` waarom: de verstuur-routes geven `nietVerstuurbaar` mee (het scherm
  meldt het meteen) en `outboxOnderhoud` zet het bericht na 10 minuten op failed met die reden
  (stond voorheen 24 uur op "wachtrij"). Koppelingen-overzicht: ingesteld maar uit = "let op".
  (5) De PAUZEKNOP legt alleen het wegwerpnummer (groepen) stil; `paused` is bij een
  klantbericht altijd false.
  Testhaken (bestaan alleen met de demo-login): `WHATSAPP_CLOUD_API_TEST=http://127.0.0.1:<poort>`
  (nep-Meta, whatsapp-cloud.js) en `WA_ROUTE_TEST=1` → POST /api/whatsapp/test-ronde.
  Test: test/whatsapp-route-test.mjs (38; start zelf een nep-Meta op 2659 en de server op 3159).
  Aangepast aan de regel: scenarios 135 (snelheidsrem nu met groepsberichten), chat-test,
  briefing-test 22, whatsapp-cloud-test.
- **EEN KNOP PER AUTOMATISCH WHATSAPP-BERICHT (27 nov 2026, wens eigenaar):** Instellingen →
  Berichten aan klanten → kaart "Automatische WhatsApp-berichten: wat staat aan?"
  (`#waAutoKaart`, in INDELING; knoppen `[data-wa-auto]` bewaren zichzelf via POST
  /api/whatsapp/automatisch {soort, aan}; GET idem; recht settings). `WHATSAPP_AUTO` +
  `getWhatsappAuto()`/`whatsappAutoAan(soort)`/`zetWhatsappAuto()` in settings.js. Acht
  berichten, per bericht precies ÉÉN waarheid: ontvangst (= `autoReply.whatsappEnabled`),
  afspraak (= `appointmentMsg.whatsappEnabled`), opvolging (= `followUp.whatsappEnabled`) —
  die drie vinkjes in hun eigen kaart blijven bestaan en lopen gelijk (`waAutoToon`,
  `waAutoVerversen`) — en nieuw in `settings.whatsappAuto`: annulering en herinnering
  (standaard = de afspraakbevestiging; de afspraak-knop omzetten laat ze staan), review
  (standaard aan), offerte (standaard aan), betaal (standaard UIT). Standaard: wat al via
  WhatsApp ging blijft zo, wat nieuw is staat uit. NIET in de lijst (geen automatisch bericht
  maar een knop waar iemand op drukt): factuur/offerte via WhatsApp, onderweg-bericht, een
  getypt antwoord. De knop geldt voor de automatische ronde ÉN de handmatige knop (Review,
  Herinnering).
  BETAALHERINNERING VIA WHATSAPP (`sendInvoiceReminder`): mail met PDF zoals altijd (tekst
  ongewijzigd) en — knop "betaal" aan — ook een appje met een link naar de factuur
  (`bonLinkVan(inv)`; `bonSig` staat nu in invoices.js); klant met alleen een telefoonnummer
  krijgt alleen het appje; antwoord `via: ['e-mail','WhatsApp']`. OFFERTE-HERINNERING
  (`sendQuoteFollowup`): mail én (knop "offerte" aan) appje — voorheen alleen een appje als er
  geen e-mailadres was; `via` = 'e-mail' | 'whatsapp' | 'e-mail + WhatsApp'. Nummer:
  `klantNummerVoor` (eerder gebruikt → opdracht-intake → klantrecord). REVIEW-VERZOEK: gaat ook
  zonder mailinstelling als appje (mits de knop aan staat).
- **DRIE VOORSTELLEN GEBOUWD (27 nov 2026, akkoord eigenaar "alle voorstellen"):**
  (1) ASSISTENTE MAG MEDEDELINGEN PLAATSEN: POST /api/mededelingen en het overzicht `alle` ook
  voor de assistente (`#mededelingBtn` is `kantoor-only`); intrekken: beheerder alles, de
  assistente alleen haar eigen (`magIntrekken`, `magWeg` per rij, anders 403).
  (2) KLIKTELLER IN CAMPAGNEMAILS: de knop in een opgemaakte mail gaat via `/k/<campagne>/
  <klant>/<sig>` (`klikLink`, HMAC; openbaar, noindex) — die noteert de klik bij DIE ontvanger
  (`o.klikAt`, `o.klikken`) en stuurt meteen door naar het echte doel (meta-refresh + knop als
  reserve). Telt NIET: binnen 60 s na versturen, bekende scanners (`SCANNER_RE`), alles behalve
  GET. Geen "geopend"-pixel. `campagneResultaat.kliks` (null bij een tekstmail zonder knop),
  tegel "klikten op de knop", `ontvangers[].klik`. Niet in het voorbeeld, een testmail of de
  proefmail.
  (3) JAARLIJKSE ONDERHOUDSHERINNERING: doelgroep `onderhoud` (laatste AFGERONDE schuifpui-
  opdracht 11–14 maanden geleden, `laatsteSchuifpuiMs`); één keer per maand (overdag, uurlijkse
  `onderhoudRonde`, `settings._campagneOnderhoudMaand`) zet `maakOnderhoudConcept()` een CONCEPT
  klaar als er ≥ 3 bereikbaar zijn en er geen onderhoudscampagne openstaat (`bron
  'automatisch'`, label "Automatisch klaargezet", push naar kantoor, werkpunt `campagne` op
  Start — af te vinken). ER GAAT NIETS UIT: een mens leest na en klikt zelf.
- **CAMPAGNES AAN/UIT (27 nov 2026, besluit eigenaar: "alles live behalve Campagnes"):**
  `campagnesAan()` = `settings.campagnesAan` als die is gezet, anders alleen aan in de
  testomgeving en bij de demo-login → OP DE LIVE-SITE STANDAARD UIT. Uit = menu-item verborgen
  (`meta.campagnes`, `toonCampagnesMenu`), elke /api/campagnes-route 403 `{uit:true}`,
  `runCampagnes` en het onderhoudsconcept doen niets, "Wat is er veranderd?" noemt Campagnes
  niet. Afmeldlinks en klik-links van al verstuurde mails blijven werken. De beheerder zet het
  zelf aan: Instellingen → Berichten aan klanten → kaart "E-mailcampagnes: aan of uit"
  (`#campagneAanKaart`, in INDELING): eerst "Stuur mij een proefmail" (POST
  /api/campagnes/proefmail {naar}, een opgemaakte voorbeeldmail aan zichzelf) en dan de
  schakelaar `#cmp-aan` (POST /api/campagnes/aan; GET /api/campagnes/stand) — alle drie alleen
  beheerder en ook bereikbaar als Campagnes uit staan. Tests: campagne-test 104 (+24),
  testomgeving-test 35 (+3: echte installatie = uit, keuze overleeft herstart), start-test 34,
  rollen-test 142, browser +6.

- **OFFERTE ONLINE GOEDKEUREN — AKKOORDKNOP (27 nov 2026, voorstel 2, akkoord eigenaar; hij wil
  het zelf testen "door een offerte goed te keuren via mail"):** server/offerte-akkoord.js +
  routes in index.js. Ondertekende link `/akkoord/<offerte>/<sig>` (HMAC 'akkoord:'+id met
  LINK_SECRET; openbaar, noindex, strikte CSP). VASTE AFSPRAKEN — NIET VERZWAKKEN:
  (1) GET toont nummer, bedrag incl. btw, "geldig tot" (`geldigTot` = zelfde datum als de PDF),
  PDF-link en één knop; alleen de KNOP (POST, optioneel naam) keurt goed — mailscanners openen
  links uit zichzelf. (2) Alleen een VERSTUURDE offerte binnen de geldigheid (`akkoordStaat`:
  open | al | verlopen | gesloten); een factuur nooit (404). Al goedgekeurd = bevestiging,
  niets dubbel. (3) Goedkeuren = status goedgekeurd + `acceptedAt` + `inv.akkoordKlant {at, via:
  'link', naam}` + factuur-concept als `autoInvoiceOnAccept` aan staat (zelfde functie als de knop
  in het CRM) + regel in de opdracht + `customerReplied`/`unreadReplies`/`lastCustomerReplyAt`
  (bord-badge, "Klant heeft gereageerd" op Start) + push kantoor en monteur + logboek +
  klaarstaande offerte-herinneringen (`by` offerte-opvolging/follow-up, op `invoiceRef` of
  `orderId`) ingetrokken. De opdrachtstatus verandert NIET: een mens plant de afspraak in.
  (4) SCHAKELAAR `settings.offerteAkkoord.aan`, STANDAARD UIT (Instellingen → Facturen & prijzen
  → `#akkoordKaart`, `#akkoord-aan`, bewaart zichzelf via POST /api/offerte-akkoord/instelling,
  recht settings). Uit = de link staat nergens in; een al verstuurde link blijft werken. Aan =
  `akkoordRegel(inv)` in: de offerte-mail (vervangt "Gaat u akkoord? Reageer…"), offerte via
  WhatsApp (ook onder een zelf getypte tekst), offerte-herinnering per mail en WhatsApp, en de
  downloadpagina /bon (groene knop). In de HTML-mail wordt een alinea die alleen uit de
  akkoordlink bestaat een groene knop (wrapHtmlMail, email-smtp.js). Facturen-lijst: label
  "online akkoord door klant" (`.inv-akkoord`). Meegenomen: /bon toonde nooit het telefoonnummer
  (`cfg.companyPhone` bestond niet → `cfg.phone`); de WhatsApp-testkaart in Koppelingen legt nu
  uit dat het testbericht via het officiële nummer gaat en zo het sjabloon test. Tests:
  test/offerte-akkoord-test.mjs (30; start zelf nep-SMTP 2661 + server 3161), browser +4.
  Live gezet 27 nov 2026 met de schakelaar UIT. Tests: 34 serversuites 1.785 + browser 542 +
  browser-rechten 23 = 2.350, 0 fouten.
  WAAR ZIE JE EEN AKKOORD TERUG (27 nov 2026 avond, klacht eigenaar na zijn eigen proef: "ik ging
  akkoord maar zie het nergens in het CRM terug; er moet een opdrachtkaart komen met 'akkoord
  offerte' in de titel, en bij een lopende klant een melding als nieuw bericht van het systeem;
  en geen herinnering meer na een akkoord"):
  (a) Offerte hangt aan een LOPENDE opdracht (niet afgerond/geannuleerd/prullenbak/ingeklapt) →
  systeembericht in het gesprek + badge "nieuw bericht" (customerReplied/unreadReplies), de
  opdracht opent op het tabblad Gesprek. De status verandert niet.
  (b) ANDERS (losse offerte, of de opdracht is al afgehandeld) → `maakAkkoordOpdracht()` maakt een
  NIEUWE opdracht in de eerste kolom: titel "<Plaats> — Akkoord offerte <nummer>", bron "Offerte
  akkoord (online)", intake (naam/telefoon/e-mail/adres; reparatielocatie van de offerte gaat
  voor), omschrijving = afgesproken werk + totaal, de offerte als PDF-bijlage, `vervolgOp` als er
  een oude opdracht was, monteur = die van de oude opdracht of de monteur die de offerte maakte.
  De offerte (`inv.orderId`) en het factuur-concept hangen daarna aan de nieuwe opdracht. Er
  wordt NIET automatisch naar een monteur gestuurd en geen afspraak gezet: een mens plant in.
  (c) Overal zichtbaar: `order.offerteAkkoord {invoiceId, nummer, at, naam}` → groen label
  "offerte akkoord" op de kaart (`.chip-akkoord`) en balk `#ov-akkoord` in de opdracht; balk
  `#inv-akkoord` in de offerte; Facturen-filter "Online akkoord door klant"; ROOD werkpunt
  `akkoord` BOVENAAN "Eerst doen" ("<klant> ging akkoord met offerte <nr> — plan de afspraak in";
  `akkoordNogInTePlannen()`: weg zodra de opdracht op afspraak/afgerond/geannuleerd staat, na
  30 dagen, of afgevinkt; één = opent de opdracht, meer = Facturen met het filter).
  (d) GEEN HERINNERING NA AKKOORD: klaarstaande opvolgberichten worden ingetrokken; een
  goedgekeurde offerte is niet meer "open" voor de offerte-herinnering (ook de handmatige knop
  geeft 400) en de bord-opvolging slaat een besliste offerte over.
  (e) EENMALIG bij het opstarten (`akkoordInhaalslag`, `settings._akkoordKaartV1`): offertes die
  al online waren goedgekeurd (≤ 30 d) zonder lopende opdracht krijgen alsnog hun opdracht.
  Testhaak alleen met de demo-login: `AKKOORD_TEST=1` → POST /api/offerte-akkoord/inhaal-test.
  Tests: offerte-akkoord-test 46 (+16), browser +6. De campagne-proefcheck in de browsertest is
  tijd-onafhankelijk gemaakt (na 20:00 zegt het scherm terecht "Gaat verder om 09:00 uur").
  Stand: 34 serversuites 1.801 + browser 549 + browser-rechten 23 = 2.373, 0 fouten.

- **PRULLENBAK LEEG EN FOUTMELDING (28 nov 2026, klacht eigenaar "prullenbak werkt NIET, elke
  opdracht die ik verwijder komt er niet in" + schermfoto "Cannot read properties of undefined
  (reading 'get')"):** OORZAAK: GET /api/trash deed `db().trash.map(withRelations)`. `map` geeft
  het volgnummer als tweede argument mee en `withRelations(order, maps)` (sinds 18 aug) ziet dat
  als zijn opzoektabel: bij nummer 0 ging het goed, vanaf de TWEEDE opdracht in de prullenbak
  crashte de hele lijst (500) en bleef het scherm leeg. Er is niets kwijtgeraakt: de opdrachten
  stonden er al die tijd in. FIX: `.map((o) => withRelations(o))`. REGEL: geef een functie met
  een optioneel tweede argument NOOIT kaal aan `.map`. LES: de tests (en mijn eerdere controle in
  de browser) hadden steeds precies één opdracht in de prullenbak. Test: rollen-test 144 (+2: drie
  opdrachten in de prullenbak, rood op de oude code).

- **FOTO'S VAN DE KLANT OP DE OPDRACHT (28 nov 2026, klacht eigenaar "klant stuurde foto's via
  WhatsApp, maar in de opdracht staan ze niet"):** OORZAAK: een appje hangt alleen aan een opdracht
  als die opdracht er al is. Stuurt de klant zijn foto's samen met (of vlak na) zijn eerste vraag,
  dan zijn dat LOSSE berichten: zichtbaar in Berichten, niet in de opdracht. FIX:
  `neemLosseFotosMee(order)` (pipeline.js) — bij goedkeuren (nieuwe opdracht én zelfde-moment-
  samenvoeging in `applyReview`) en bij een handmatige opdracht (POST /api/orders) gaan de foto's
  uit losse 1-op-1 WhatsApp-berichten mee: bijlagen op de opdracht (ontdubbeld via
  `mergeAttachments`) + het bericht in het gesprek (`uitLosBericht`); een nog wachtend inbox-bericht
  met alleen foto's wordt afgehandeld (`meegenomen`). REGELS (WET 2 blijft): alleen het ECHTE
  afzendernummer (`fromPhone`, nooit een nummer uit de tekst, nooit een groep) dat gelijk is aan het
  nummer van de opdracht of de klant; alleen berichten vanaf 24 uur vóór de opdracht; niets wat al
  bij een andere opdracht hoort. EENMALIG bij het opstarten (`losseFotosInhaalslag`,
  `settings._losseFotosV1`): lopende opdrachten krijgen de foto's die er al lagen. Testhaak (alleen
  demo-login, `WA_ROUTE_TEST=1`): POST /api/whatsapp/test-fotos-inhaal. Test: whatsapp-route-test
  47 (+9). Vóór de inhaalslag maakt de server eerst een back-up.
  LES (28 nov): bij het vervangen van de /k-route haalde een script per ongeluk 157 regels weg
  (o.a. `akkoordInhaalslag`) — `node --check` zag niets, de server crashte pas na 15 s; de volledige
  testronde ving het op vóór de commit. REGEL: na een blokvervanging altijd `git diff --stat`
  nalopen op onverwachte verwijderde regels.
- **CAMPAGNEKNOP = AANVRAAG IN HET CRM (28 nov 2026, wens eigenaar "die knop 'plan onderhoud' moet
  een opdrachtkaart maken met alle gegevens en bron"):** nieuw knopsoort `aanvraag`
  (`KNOP_SOORTEN`), STANDAARD bij de drie sjablonen en in het scherm (`#cm-knopsoort`: "Klant
  vraagt contact aan → nieuwe opdracht in het CRM"; bellen/WhatsApp/mailen/website/geen blijven te
  kiezen). De knop in de mail is de ondertekende link `/k/<campagne>/<klant>/<sig>`: OPENEN (GET)
  toont alleen een pagina met één knop "Ja, neem contact met mij op" + een optioneel
  opmerkingenveld (mailscanners openen links vanzelf — NIET terugzetten naar aanmaken op GET); de
  KNOP (POST) roept `maakCampagneAanvraag()` aan: NIEUWE opdracht in de eerste kolom, titel
  "<Plaats> — Aanvraag via campagne: <kop>", bron "Campagne (e-mail)" (Cijfers/conversie: bron
  "Campagne"), `order.intake` = naam/telefoon/e-mail/adres van de klant, de opmerking in de
  omschrijving, `order.campagneAanvraag {campagneId, naam, at}`, systeemregel in het gesprek,
  "klant reageerde" (bord-badge + Start) en een push naar kantoor. Geen monteur, geen afspraak, niets
  naar een groep: een mens plant in. Heeft de klant al een lopende opdracht → tóch een nieuwe
  opdracht + `mergeSuggestion` (Lead-instroom Regel 1: een mens voegt samen). Eén aanvraag per
  klant per campagne zolang die opdracht loopt (dubbel tikken = "Bedankt", niets dubbel); is de
  opdracht afgehandeld en tikt de klant meer dan een dag later weer, dan is dat een nieuwe aanvraag
  (`lopendeAanvraag`). Voorbeeld in het scherm: knop zonder link; testmail en proefmail: knop naar
  `/k/proef` (uitleg, er gebeurt niets). Uitslag: `campagneResultaat.aanvragen` (null bij een andere
  knop), tegel "aanvragen via de knop", `ontvangers[].aanvraag`. Testhaak: `x-test-later: dag`
  (twee dagen later; alleen met CAMPAGNE_TEST=1 + demo-login). Campagnes staan op de live-site nog
  steeds UIT tot de eigenaar ze aanzet. Tests: campagne-test 122 (+18), browser +1.
  Stand 28 nov 2026: 34 serversuites 1.830 + browser 550 + browser-rechten 23 = 2.403, 0 fouten.
- **ONTVANGSTBEVESTIGING VIA WHATSAPP VOOR IEDEREEN + KANALEN IN BERICHTEN (1 dec 2026, wens
  eigenaar: "iedereen die een aanvraag doet moet hetzelfde bericht ook via de officiële WhatsApp
  krijgen" en "in Berichten duidelijk zien of een gesprek via WhatsApp of e-mail loopt"):**
  (1) WIE KRIJGT HET APPJE (autoreply.js; alles via de gewone wachtrij → officiële route, nooit de
  bridge): 1-op-1 appje → meteen, naar het ECHTE afzendernummer; websiteformulier → meteen, naar het
  ingevulde nummer — nu ook als hij alleen via de FormSubmit-MAIL binnenkwam (`message.formLead`,
  gezet in de pipeline bij `isFormLead`); LOSSE E-MAIL → pas bij GOEDKEUREN
  (`maybeSendWhatsappBevestigingBijGoedkeuren`, aangeroepen vanuit `maybeSendConfirmationOnApprove`,
  dus los goedkeuren én bulk; automatisch goedgekeurd = meteen via dezelfde functie) naar het nummer
  op de opdracht (intake → klant), omdat een mens het nummer dan heeft gezien. NOOIT: groep, DRS
  (groep, DRS-mail `review.drsBron`, `isDrsOrder`), tussenpersoon (`order.tussenpersoonHint`),
  samengevoegd of klant met een lopende opdracht, teruggevonden/oude aanvraag (> 72 u), geen 06,
  of al een bevestiging (`msg.autoRepliedWa`/`order.autoRepliedWa`; max 1 per nummer per uur).
  Gedeelde laatste stap `zetWaBevestigingKlaar` (item draagt nu ook `customerId`). Uitleg in de
  kaart ontvangstbevestiging en in `WHATSAPP_AUTO` bijgewerkt.
  (2) EENMALIG AAN OP DE LIVE-SITE (`settings._waBevestigingAanV1`): alleen met de officiële
  koppeling, niet in de testomgeving en niet met de demo-login; logboekregel. Zet de beheerder hem
  daarna uit, dan blijft hij uit.
  (3) BERICHTEN: in elk gesprek tabbladen WhatsApp · E-mail · Alles met tellers (`#cpTabs`,
  `[data-cptab]`, `_chatTab` per gesprek, de open tab staat in `pane.dataset.tab` en blijft bij
  live-updates staan). Standaard = het kanaal waarop de klant het laatst schreef. De TAB BEPAALT
  HET KANAAL VAN JE ANTWOORD (WhatsApp-tab = appje, E-mail-tab = e-mail; alleen in Alles de
  kanaal-knop `#cpKanaal`); tab wisselen bouwt het venster opnieuw op, getypte tekst blijft via het
  concept. Een e-mail heeft een eigen look (`.chat-msg.mail`: witte kaart met blauwe rand + kopregel
  "E-mail · onderwerp"), in Alles krijgen appjes een label "WhatsApp". Lijst: per gesprek groen
  WhatsApp-icoon en/of blauwe envelop (`.ci-kanalen`; GET /api/chats geeft `kanalen` mee). Onbekend
  nummer (tel:) = alleen WhatsApp, geen tabs.
  Tests: scenarios 142 (+7), whatsapp-route-test 55 (+8: e-mail → goedkeuren → appje echt via
  nep-Meta, nooit via de bridge; live-achtige server zet hem eenmalig aan en de uit-keuze overleeft
  een herstart), browser +8.
  Stand 1 dec 2026: 34 serversuites 1.845 + browser 558 + browser-rechten 23 = 2.426, 0 fouten.

- **BERICHTEN ZOALS WHATSAPP (2 dec 2026, voorstellen per punt goedgekeurd door de eigenaar; "moet
  naadloos werken, ook op de laptop"):** GEBOUWD: 2, 4, 7, 8, 9, 11–19, 22, 23 + de teller + de
  geheugenmeter. NIET GEBOUWD: 1 (gesprek schermvullend — hij wilde eerst een voorbeeld; staat bij
  hem ter keuze), 3 en 5 (begreep hij niet; uitleg gegeven), 6 en 10 (nee), 20 (antwoorden op één
  bericht: nee, voorlopig), 21 (24-uursmelding: uitleg gevraagd).
  DE TELLER (klacht "klopt voor geen meter"): OORZAAK — het getal op Berichten telde ook e-mails
  van bekende klanten die GEEN regel in de lijst hadden (alleen WhatsApp maakte een regel), dus er
  viel niets te openen en het getal bleef tot 30 dagen staan; ook bij twee klantrecords met hetzelfde
  e-mailadres. FIX: `bouwChatLijst(req, {zonderWacht})` is de ENE bron voor GET /api/chats én voor
  pulse.chatsOngelezen (= rijen met unread > 0 binnen de eerste 200; per changeVersion onthouden);
  losse e-mails van bekende klanten krijgen een rij (`chatKlantIndex`); leesmarkeringen worden op
  LEEFTIJD opgeruimd (30 dagen), niet meer "de oudste boven de 400". REGEL: de teller en de lijst
  nooit meer apart uitrekenen.
  SERVER (index.js, bijlagen.js, geheugen.js): rijen dragen `vast`, `vastAt`, `handOngelezen`;
  vastgepind staat bovenaan (vóór de 200-grens). POST /api/chats/:id/ongelezen {terug?} en
  /vastpinnen {vast} (max 10; kantoor deelt `_chatOngelezen`/`_chatVast`, monteur eigen kaarten in
  `_chatOngelezenMonteur`/`_chatVastMonteur`; tel:-gesprekken alleen kantoor; `verhuisTelMerken`
  zet de merken van een onbekend nummer over zodra het een klant wordt). Geschiedenis: `limit`
  20..2000 + `meer`; elk uitgaand bericht draagt `door {naam, automatisch}` (`doorVan`), de
  verzendstatus komt nu ook op automatische berichten (outboxId/waStatus/waResult),
  bijlagen van de wachtrij zijn zichtbaar, en `opnieuwKan` zegt of opnieuw proberen veilig is.
  OPNIEUW PROBEREN: POST /api/chats/outbox/:id/opnieuw maakt een NIEUW wachtrij-item (nooit het
  oude terugzetten), kopieert alleen wat nog niet was afgeleverd, en weigert (`opnieuwWeigering`,
  ook gebruikt voor `opnieuwKan`): dubbel, ingetrokken, definitieve weigering van Meta, ongeldig
  nummer, factuur/offerte (opnieuw vanuit de factuur), al opnieuw verstuurd, en een automatisch
  bericht dat niet meer klopt (`opnieuwAchterhaald`: offerte intussen akkoord, factuur betaald,
  opdracht dicht, afspraak verzet). De route is bewust zonder await: dubbel klikken = één keer.
  BIJLAGEN: POST /api/chats/bijlage?filename= (ruwe upload; alleen JPG/PNG ≤ 5 MB of PDF ≤ 25 MB;
  monteur 403) → daarna `bijlagen:[{file, filename, mime}]` (max 3) in de bestaande verstuur-
  routes; tekst mag dan leeg zijn. WhatsApp: gewone wachtrij → officiële route (binnen 24 uur de
  foto zelf; daarbuiten het sjabloon met "Wij sturen u een foto." + ondertekende link —
  `sjabloonInhoud`, ook bij de late 131047-weigering). E-mail: echte bijlage. Het dubbelfilter telt
  bij klantberichten de bestanden mee (groepsberichten houden de oude sleutel). Bestanden van zo'n
  bericht blijven 30 dagen bewaard (`chatBijlage`), daarna geldt het gewone opruimen.
  SCHERM (app.js; opmaak onderaan styles.css "Berichten zoals WhatsApp"):
  - LIJST: elke rij is `.chat-rij` om de bestaande `.chat-item` heen; één gedelegeerde luisteraar
    (`bindChatLijst`). Acties (`chatActie`: gelezen/ongelezen, vast/los, afgehandeld) via het menu
    `#chatMenu` (`openChatMenu`: knopje `.ci-meer` bij aanwijzen, RECHTS KLIKKEN, of LANG INDRUKKEN
    op de telefoon) en via VEGEN (`chatVeegActies`: rechts = gelezen/ongelezen, links = afgehandeld
    als de klant wacht, anders vastpinnen/losmaken; het label onder de rij zegt wat er gebeurt).
    Filters WhatsApp/E-mail, punaise bij vastgepind, "Concept: …" als er iets getypt maar niet
    verstuurd is (alleen bij een gesprek dat niet open staat).
  - GESPREK (`renderChatPane(scrollDown, {uitCache, ankerOnder, naarTreffer})`): datumregel
    (`.cp-dag`, `chatDagLabel`), GEEN opdrachttitel meer boven elk bericht maar één gekleurde knop
    `#cpCard` in de kop (lopende opdracht, anders die van het laatste bericht) + een regel
    `.cp-opdracht-sep` alleen waar het gesprek naar een andere opdracht overgaat; naam `#cpNaam` =
    klantdossier, nummer `#cpTel` = kopiëren ("Telefoonnummer gekopieerd"); wie het stuurde
    (`.wa-door`); zoeken in het gesprek (`#cpZoekKnop`/`#cpZoekIn`, `_chatZoekIn`, gele `mark.cz`);
    "Oudere berichten laden" (`#cpOuder`, ook vanzelf bovenaan; `_chatLimiet` groeit met 200, je
    blijft staan waar je las); "Opnieuw proberen" (`.wa-opnieuw`); paperclip `#cpClip`/`#cpFile`
    (`chatKiesBestanden`: foto's worden in de browser JPEG ≤ 5 MB; chips in `#cpBijlagen`);
    standaardteksten `#cpSjabloon` (`openChatSjablonen`; ook met "/" in een leeg typveld; `{naam}`
    wordt de klantnaam; beheer blijft Instellingen → Opdrachten & bord → Snelle standaardantwoorden).
  - TELEFOON (`bindChatVeeg`, ≤ 820 px): vanaf de linkerrand (28 px) naar rechts = terug naar de
    lijst (het gesprek schuift mee, de lijst ligt eronder); in het midden links/rechts = ander
    tabblad (`wisselChatTab`, uit de laatst opgehaalde geschiedenis, dus zonder wachten); omhoog/
    omlaag blijft scrollen. De TERUG-KNOP VAN HET TOESTEL sluit het gesprek: één eigen stap in de
    browsergeschiedenis (`chatHistoriePush`/`chatHistorieWeg`, `popstate`); staat er een foto, menu
    of venster boven, dan sluit terug eerst dat. Laptop: geen stap in de geschiedenis.
  - FOTO'S (`openLightbox`): vegen = vorige/volgende, omlaag vegen = sluiten, twee vingers =
    inzoomen, dubbel tikken = in/uit; in Berichten vormen alle foto's van het gesprek één reeks.
  REGELS VOOR NIEUWE CODE HIER: alles wat ín `#cpMsgs` staat wordt bij elke verversing vervangen —
  toestand (zoekwoord, treffer, aantal geladen berichten) hoort in de variabelen, niet in de DOM;
  een invoerveld in het gesprek dat de verversing niet mag tegenhouden hoort in
  `veldInHertekenGebied`; een nieuwe actie op een gesprek loopt via `chatActie` (dan werkt hij
  vanzelf in menu én veeg); tijdens een veeg staat `window._dragging` aan.
  EINDCONTROLE VÓÓR DE LIVEGANG (2 dec 2026; vijf onafhankelijke controleurs, elke bevinding door een
  tweede nagelopen: 19 echte punten, alle hersteld en als controle vastgelegd):
  (a) VEGEN KAN NOOIT MEER BLIJVEN HANGEN. Een aanraking blijft horen bij het element waar hij begon;
  werd dat intussen vervangen (live-verversing, antwoord van de server), dan kwam het loslaten nooit
  bij de lijst/het gesprek aan: gesprek 80 px scheef met de verstuurknop uit beeld, veeg-actie kwijt
  en `_dragging` hield 20 s lang ELKE verversing tegen. Nu: `volgAanraking(doel, beweeg, eind)` zet
  bewegen/loslaten op het AANGERAAKTE ELEMENT; hertekenen wacht tot de vinger los is
  (`_chatLijstVinger`, `_chatVeegSinds`/`chatVeegBezig()`, `_chatLijstNaVeeg`/`_chatPaneNaVeeg`,
  `chatNaVeeg()`); het 20-s-vangnet zet ook het gesprek recht. REGEL: een veeg-luisteraar voor
  touchmove/touchend NOOIT op een ouder-element waarvan de inhoud hertekend wordt.
  (b) LAPTOP: verstuurknop, typveld en klantnaam passen vanaf 821 px (lijst 186/224 px, kanaalknop
  alleen icoon tot 1200 px); lijst en gesprek eindigen BINNEN het venster: `zetChatHoogte()` meet
  waar ze beginnen (`--chat-boven`, `--chat-lijst-boven`) i.p.v. een vast getal (de verstuurbalk
  begon op 1366×768 onder het beeld).
  (c) HET OPEN GESPREK BLIJFT GELEZEN als er een bericht in komt (`leesOpenGesprek()`: alleen als
  het venster zichtbaar is én de focus heeft, nooit bij een met de hand op ongelezen gezet gesprek;
  ook bij terugkomst in het venster). Staat het scherm op de achtergrond, dan telt het bericht
  gewoon als ongelezen — er wordt nooit iets gelezen gemeld waar niemand naar keek.
  (d) VERSTUREN: alleen wat echt is verstuurd gaat uit het typveld (doortypen of een foto kiezen
  tijdens het versturen blijft staan); een bericht boven 4000 tekens (WhatsApp) / 50.000 (e-mail)
  wordt GEWEIGERD met uitleg in plaats van stil afgekapt (`chatTekstTeLang`); een bestand moet echt
  JPG/PNG/PDF zijn (eerste bytes, scherm én server: `inhoudPastBijSoort`); uploads tellen per
  gesprek (`_chatUploadBezig[cid]`); een bijlage die klaarstaat staat in sessionStorage
  (`ksChatBijlagen`) en in de lijst als "Concept: 1 bijlage klaar…".
  (e) "/" + Enter kiest een standaardtekst en verstuurt niets; verder typen achter de "/" zoekt;
  pijltjes lopen door de lijst; alleen een "/" versturen kan niet.
  (f) Zoeken zegt "niet in de laatste N" + knop "ook ouder zoeken" (`#cpZoekOuder`, laadt tot 2000);
  lijst en gesprek houden hun plek als er een bericht bijkomt (anker op `data-cid` / `data-mid`);
  de ⋯-knop is met Tab bereikbaar en Esc geeft de focus terug; nachtmodus-tab "Alles" leesbaar;
  na verversen met een open gesprek blijft er geen dode terug-stap achter.
  NALOOP VAN DE REPARATIES (tweede ronde, vier controleurs + tweede lezer: 8 echte punten, hersteld):
  (g) GELEZEN ALLEEN ALS HET BERICHT IN BEELD STAAT: `leesOpenGesprek({kanalen})` kijkt nu ook naar
  het TABBLAD (tabblad E-mail open + een appje = blijft ongelezen tot je naar WhatsApp of Alles
  gaat) en of je ONDERAAN staat (terug lezen = blijft ongelezen tot je naar beneden scrolt); bij
  terugkomst in het venster worden eerst de berichten vers opgehaald. `loadChats` beslist alleen
  vooraf bij precies één nieuw bericht (kanaal bekend uit de lijst); anders beslist
  `renderChatPane` na het tekenen (`leesOpenGesprekEnToon`). NIET VERRUIMEN: liever een groene
  teller te veel dan een klantbericht dat ongezien als gelezen telt.
  (h) Een tweede vinger op de lijst of in het gesprek sluit de lopende aanraking netjes af
  (`eind(true)`); het vangnet tekent een uitgestelde hertekening altijd alsnog (ook zonder
  sleepvlag) — anders bleef de lijst na "knijpen" stilstaan.
  (i) TE LANG BUITEN HET 24-UURSVENSTER: heeft de klant 24 uur niet geappt, dan gaat een getypt
  bericht als sjabloon en past er ~900 tekens in (min de linkruimte). De verstuurroutes weigeren
  wat niet past met uitleg (`chatSjabloonTeLang`, alleen als het officiële nummer aan staat); een
  automatisch bericht dat toch wordt ingekort krijgt dat in `lastResult` (`it.sjabloonIngekort`).
  (j) Een PDF met een paar tekens vóór `%PDF` (scanner) is een PDF (kop binnen de eerste 1024
  bytes). (k) Een "/" met een bijlage erbij: de foto gaat zonder de "/" mee; vindt het "/"-paneel
  niets, dan gaat het dicht en verstuurt Enter gewoon. (l) Kort of ingezoomd laptopvenster: lijst
  minimaal 240 px, het gesprek krimpt mee zodat de verstuurbalk in het venster blijft.
  Stand 3 dec 2026: 34 serversuites 2.031 + browser 640 + rechten 23 = 2.694, 0 fouten.
  PUNT 1 GEBOUWD (3 dec 2026, eigenaar "doe maar wel"): GESPREK SCHERMVULLEND OP DE TELEFOON. Zolang
  een gesprek open staat (≤ 820 px) zet `syncChatStatusBar()` `body.chat-open`; CSS verbergt dan de
  kopbalk (.sidebar), het menu onderaan, de bovenbalk, mededeling-/push-/testbalk en de statusbalk, en
  het gesprek is 100dvh hoog (veilige zones boven/onder). Terug (pijl, veeg, terug-knop) of een ander
  scherm haalt alles terug (showView wist de klasse). Laptop ongewijzigd. Browser 642 (+2).
- **WERKGEHEUGEN IN BEELD (2 dec 2026, vraag eigenaar "houdt Render dit vol? ik kreeg een mail dat
  het geheugen vol zit"):** gemeten met een nagebootste database van 55 MB: in rust 270–470 MB,
  pieken tot 500–900 MB bij een back-up of meerdere schermen tegelijk — het Starter-abonnement
  (512 MB) is dus krap; Render herstart de dienst boven de grens (een minuut, niets kwijt). ADVIES
  AAN DE EIGENAAR: abonnement met 2 GB (zijn beslissing). GEBOUWD: server/geheugen.js meet elke
  minuut (alleen in het geheugen, 24-uurs piek); negende regel "Werkgeheugen van de server" in
  het koppelingen-overzicht (goed < 70 %, let op ≥ 70 %, fout ≥ 85 %); openbare /status krijgt
  `onderdelen.geheugen` (ja/nee); hooguit één alarm per dag "Werkgeheugen bijna vol". De grens komt
  uit `GEHEUGEN_LIMIET_MB` (standaard 512) — NA EEN UPGRADE in Render op 2048 zetten. De back-upmail
  leest het bestand niet meer in één keer in het geheugen. NIET gebouwd (voorstel): het bord haalt
  bij een periodefilter bij elke verversing ook de ingeklapte weken op (grootste piek).
  Ook hersteld: een bijlage boven ~1,5 MB bij een TAAK werd geweigerd (verkeerde groottegrens).
  Tests: chat-test 145 (+60), whatsapp-route-test 130 (+75), koppelingen-test 42 (+19), betaald-keuze 75
  (+13), taken-test 76 (+3), testomgeving 41 (+6), pakket1 61 (+1), browser 614 (+56: laptop én telefoon
  met een nagebootste vinger). Stand 2 dec 2026: 34 serversuites 2.022 + browser 614 + rechten 23.

## AI-IDEEËN DIE DE EIGENAAR AANSPREKEN (24 nov 2026 — bewaren, nog NIET bouwen)
Eigenaar: "dit zijn veel betere ideeën, onthouden". Eerdere voorstellen over typwerk besparen
(concept-antwoord in de inbox, factuurregels voorstellen, "vat samen", vragen in gewone taal)
spraken hem NIET aan: hij wil AI die geld oplevert, verlies voorkomt of hem laat sturen op data.
Altijd: AI stelt voor, een mens beslist (lead-instroom wetten blijven gelden).
1. FOTO-DIAGNOSE: klantfoto → soort slot/schuifpui + waarschijnlijk onderdeel → "neem mee: …"
   op de opdracht. Doel: minder tweede ritten.
2. PRIJSADVIES BIJ OFFERTE: vergelijkbare eerdere opdrachten, gerekende prijzen, welke offertes
   geaccepteerd/te duur waren. Doel: scherpere prijzen, hogere conversie en marge.
3. GEMISTE AANVRAGEN TERUGVINDEN: wekelijks Overige + prullenbak opnieuw laten lezen, echte
   klanten aanwijzen die erdoor glipten.
4. OUDE KLANTEN OPNIEUW BENADEREN: wie is toe aan onderhoud/vervanging → campagnevoorstel
   (sluit aan op de bestaande e-mailcampagne).
5. WEKELIJKS "WAAR VERDIEN IK AAN": per bron/monteur/soort klus kosten vs. opbrengst (bv.
   Google Ads-klant vs. DRS-klus netto) + één advies.
6. MONTEUR SPREEKT IN NA DE KLUS: spraak → werkbon + notitie + status afgerond.
Advies aan eigenaar: eerst 1, 3 en 5.
Tweede ronde (zelfde dag, eigenaar: "goede ideeën, houd ze allemaal vast"):
7. DAGPLANNING PER MONTEUR: afspraken van morgen in de slimste volgorde + waar past nog een klus.
8. CONTROLE VAN DE DRS-FACTUUR: DRS-factuur naast de eigen maandtelling, te veel gerekend aanwijzen.
9. BONNETJES AUTOMATISCH BOEKEN: foto/mail van een bon → uitgave in Cijfers.
10. BOZE KLANT EERST: ontevredenheid/klacht herkennen → bovenaan + melding.
11. ANNULERINGSKANS PER AFSPRAAK: "eerst even bellen".
12. ZAKELIJKE KLANTEN ZOEKEN: VvE's/vastgoedbeheerders in de regio + eerste mail.
Advies: 7, 8 en 10.
VASTE VOLGORDE (besluit eigenaar 24 nov 2026): (1) sluiten-zonder-opslaan-fout + het hele
systeem nalopen op gebruikersfouten → getest → LIVE; (2) het echte ontwerp (volledige look van
het prototype) op de testomgeving; (3) pas daarna: E-MAILCAMPAGNESYSTEEM MET AI — de AI kan een
complete campagne uitvoeren én doet voorstellen op basis van klantenbestand en geschiedenis
(bouwt voort op de bestaande /api/campaign/send; idee 4 hoort hierbij).
STAND 27 nov 2026 (akkoord eigenaar): LIVE = stap 1, stap 2 (ontwerp), het afvinken op Start, de
mededelingen, de WhatsApp-regel + knoppen per bericht, betaal-/offerteherinnering via WhatsApp.
Campagnes (stap 3, sjablonen, klikteller, onderhoudsherinnering) staat ook in de code op live
maar is daar UIT tot de eigenaar het zelf aanzet (na een proefmail aan zichzelf).
STAND WHATSAPP-KNOPPEN bij livegang: aan = afspraakbevestiging/annulering/herinnering (zoals
ingesteld), review, offerte-herinnering, opvolging (zoals ingesteld); UIT = ontvangstbevestiging
en betaalherinnering (nieuw, de eigenaar zet ze zelf aan).
Tests bij deze stand: 33 serversuites 1.755 + browser 537 + browser-rechten 23 = 2.315, 0 fouten.

## Stack & hosting
- **Backend:** Node.js + Express (`server/`). **Opslag = SQLite** (`data/db.sqlite`,
  better-sqlite3) sinds 28 jul. Alles blijft in het geheugen — `db()` geeft gewoon een
  JS-object, geen enkel endpoint gebruikt SQL — maar wegschrijven gaat PER RECORD i.p.v.
  het hele bestand herschrijven (was 172 ms bij 20 MB; server stond zolang stil).
  `db()` levert een proxy die bijhoudt wélke lijst is aangeraakt, zodat alleen die
  vergeleken wordt; elke minuut draait een volledige controleronde als vangnet.
  **Noodrem:** env `STORAGE=json` → terug naar het oude JSON-model; `db.json` wordt
  daarvoor elke 10 min + bij back-up/afsluiten als volledige momentopname bijgewerkt.
  Werkt SQLite niet (module ontbreekt), dan valt de opslag automatisch terug op JSON.
  Back-ups blijven JSON (leesbaar/draagbaar); migratie telt na afloop elk record na en
  breekt af bij het kleinste verschil. Test: `test/opslag-test.mjs` (22 assertions).
- **Frontend:** vanilla HTML/CSS/JS (`public/`), geen buildstap. Design: rustige SaaS-stijl
  (MailerLite/Render), Keyservice blauw/geel, outline-iconen, geen emoji in UI.
- **Hosting:** Render (auto-deploy "On Commit" vanaf `main`). URL: keyservice-crm.onrender.com
- **WhatsApp-bridge:** los Node-programma in `whatsapp-bridge/` (whatsapp-web.js), draait op
  een Hetzner VPS (Falkenstein, CPX22) onder `pm2` (proces heet `wa`). Repo staat in
  `/root/ksbridge` — dat is een kloon van DEZE repo, dus `bridge.js` staat in
  `/root/ksbridge/whatsapp-bridge/`, niet in de hoofdmap. De WhatsApp-sessie heet
  `wa-session` (SESSION_DIR in bridge.js), NIET `.wwebjs_auth`.
  Updaten = `cd /root/ksbridge && git pull && pm2 restart wa`.
  OPNIEUW KOPPELEN (koppelcode) = eerst Ctrl+C als `pm2 logs` nog draait, dan:
  `pm2 delete wa && cd /root/ksbridge/whatsapp-bridge && rm -rf wa-session &&
  pm2 start bridge.js --name wa && pm2 logs wa`. De `cd` moet vóór `pm2 start`,
  anders zoekt de bridge zijn sessiemap in de verkeerde map.
  LET OP bij console-instructies: `pm2 logs` blijft draaien; wat je daarna typt wordt
  alleen als tekst getoond en NIET uitgevoerd. Vermeld Ctrl+C dus altijd expliciet.
  DE HETZNER-WEBCONSOLE VERMINKT TEKENS bij plakken/typen: `_ + =` sneuvelen, en
  `&&` komt eruit als `77` (bewezen 16 aug: `cd /root/ksbridge 77 git pull` →
  "cd: too many arguments"). Geef commando's dus ALTIJD als losse regels, nooit
  met `&&` aan elkaar. Bij een vastgelopen `git pull` eerst `git stash` (geen
  speciale tekens) i.p.v. `git checkout -- <pad>`.
  KOPPELCODE-REM: vraagt de bridge te vaak een code ("Kon geen koppelcode
  aanvragen"), dan zit WhatsApp 15 min op de rem. Dat is GEEN blokkade van het
  nummer — gewoon wachten en niet herstarten, want elke herstart vraagt een
  nieuwe code en verlengt de rem. NOOIT MEER EEN CODES-LUS (16 aug, bridge v3):
  zodra de bridge in dit proces ooit `authenticated`/`ready` was (ooitGekoppeld),
  vraagt hij NOOIT meer uit zichzelf een code aan — een qr-gebeurtenis is dan een
  hapering en de bewaarde sessie herstelt vanzelf (log hooguit 1×/5 min). Vóór de
  eerste koppeling: max 3 codes per proces met oplopende wachttijd (30s/2min/5min),
  daarna alleen nog QR. Herhaald code-aanvragen is precies het geautomatiseerde
  gedrag waar WhatsApp een nummer voor blokkeert — niet verzwakken.
  BRIDGE v5 (10 sep 2026, casus "bridge gestopt" na zelf-update): na de update-
  herstart kwam de bridge tot "Gekoppeld" maar nooit tot "Bridge actief" → geen
  heartbeat (die start pas bij ready), alarm na 12 min, alleen handmatige restart
  hielp. Drie reparaties in bridge.js: (1) START-WACHTER: opgeslagen sessie + na
  4 min niet ready → exit(1) → pm2 herstart; NOOIT als er een QR/code in beeld is
  geweest (koppelenBezig; een herstart zou een nieuwe code kosten); max 3×/uur via
  start-pogingen.json, daarna 30 min rust. (2) ZELF-UPDATE draait vanaf de
  PROCESSTART (niet pas bij ready — een hangende bridge werkte zichzelf anders
  nooit bij) en herstart alleen op een rustig moment (CONNECTED + outboxBezig
  false, max 10 min wachten; niet-ready mag meteen). (3) Vooraf een heartbeat met
  `restarting:'update'` → CRM zet settings.whatsappRestartAt en de watchdog geeft
  25 min i.p.v. 12 (bridgeAlarmGrens in automations.js; zichtbaar in
  GET /api/whatsapp/status als restartAt/alarmGrensMin). Test: 3 assertions in
  scenarios.mjs (100).
  BRIDGE v6 (10 sep 2026, 17:50 — de ÉCHTE oorzaak): ook mét v5 bleef hij hangen
  ("[start] na 4 min nog niet actief (poging 1/3)" en daarna wéér alleen
  "Gekoppeld"). WhatsApp zet meerdere keren per dag een nieuwe WhatsApp-Web-versie
  live (wa-version versions.json: released/expire); de bridge laadde standaard de
  NIEUWSTE (webVersionCache type 'local' zonder passende cache = live). Sinds
  2.3000.1047193214 (10 sep 11:47 UTC) komt whatsapp-web.js 1.34.7 (nieuwste,
  24 apr) niet meer tot 'ready'. Fix: VASTE VERSIE via webVersion +
  webVersionCache {type:'remote', remotePath: raw.githubusercontent.com/
  wppconnect-team/wa-version/main/html/<versie>.html}; HARDCODED_WA_WEB_VERSION =
  2.3000.1047051837-alpha (draaide 9 sep de hele dag; VERLOOPT 9 nov 2026 → vóór
  die tijd een nieuwere kiezen uit versions.json, of .env WA_WEB_VERSION; 'live' =
  uit). OM-EN-OM: start-pogingen.json telt mislukte starts; even = vaste versie,
  oneven = live — zodat een verlopen/kapotte pin nooit een dode bridge oplevert.
  (De oude notitie "webVersionCache-pinning helpt niet" ging over het LID-
  groepsleesprobleem, niet hierover.)
  BRIDGE v7 (10 sep 18:10, uit de log): de VASTE versie kwam óók niet tot 'actief'
  (poging 3/3), de LIVE versie daarná WÉL ("Bridge actief (v6)", 2 wachtrij-items
  verstuurd). Conclusie: het vasthangen is niet (alleen) de WA-Web-versie; live
  kan na een paar pogingen gewoon werken. Daarom onthoudt start-pogingen.json nu
  `werkend: 'live'|'vast'` (gezet bij ready) en begint elke start met de stand die
  de vorige keer werkte (standaard LIVE); wisselen alleen bij falen. v6 begon
  elke start met 'vast' en kostte zo elke update-herstart eerst 4 min.
  BRIDGE v8 (14 sep 2026, "opdrachten worden niet verzonden"): de bord-fix van
  13 sep (alleen public/+test/) liet de bridge 's nachts tóch herstarten (zelf-
  update keek alleen naar "nieuwe commit") en daarna kwam hij niet meer tot
  'actief' → groepsberichten bleven de hele ochtend op "wachtrij" (klant-DM's via
  de officiële route gingen wél). Twee reparaties: (1) zelf-update herstart
  ALLEEN als `git diff --name-only <oud> <nieuw> -- whatsapp-bridge/` iets
  oplevert; anders alleen startCommit bijwerken. (2) start-wachter wacht 10 min
  i.p.v. 4 (WhatsApp Web moet na een herstart alle chats opnieuw binnenhalen; op
  de CPX22 duurt dat soms >4 min en elke te vroege herstart begon dat werk
  opnieuw), met elke 2 min een logregel "[start] nog niet actief na X min
  (WhatsApp-status: …)". Bug mee opgelost: het faalpad schreef start-pogingen.json
  zonder `werkend` (stand ging verloren). REGEL VOOR MIJ: een push naar main
  raakt de bridge alleen nog als whatsapp-bridge/ verandert.
  BRIDGE v9 (14 sep, "laat hem niet steeds codes opvragen"): de sessie bleek
  ongeldig (WhatsApp vroeg opnieuw koppelen; eigenaar kan niet bij de telefoon).
  De 3-codes-grens gold per PROCES; pm2 herstartte na een crash en elk nieuw
  proces vroeg weer 3 codes. Nu telt koppelcodes.json (max 3 per 6 uur, over
  herstarts heen; gewist bij ready); daarboven alleen de passieve QR + uitleg in
  het CRM (Instellingen → Koppelingen). Telefoon tijdelijk buiten bereik? Dan
  `pm2 stop wa` (later `pm2 start wa`): geen enkele aanvraag richting WhatsApp.
  BRIDGE v10 (28 sep 2026, "het CRM stuurt geen foto's meer mee"): sinds de
  WhatsApp-Web-versies van 17 sep faalt in whatsapp-web.js 1.34.7 ELKE verzending met
  een bijlage (foto/video/PDF: "Data passed to getter must include an id property");
  tekst gaat gewoon, dus items stonden op "verstuurd" zonder foto's (ook factuur-PDF's
  via de bridge). Oorzaak: het media-model draagt een eigen __x_id die bij het
  samenstellen van het bericht de échte id overschrijft. Fix = upstream PR
  wwebjs#201923 (`delete message.__x_id`, door meerdere gebruikers in productie
  bevestigd; nog geen release): whatsapp-bridge/mediafix.js zet die regel bij ELKE
  start in node_modules/whatsapp-web.js/src/util/Injected/Utils.js (idempotent; anker =
  commentaarregel "Bot's won't reply…", reserve = einde van `const message = {…};`).
  bridge.js laadt de bibliotheek daarom DYNAMISCH (`await import`) ná de reparatie —
  een statische import laadt vóór alle code en zou de reparatie omzeilen (de test
  bewaakt dat). Verder: elke bijlage met time-out (ophalen 60 s, versturen 90 s); /done
  meldt `media {gevraagd, verstuurd, fout, terugval}`; lukt een bijlage niet, dan
  stuurt de bridge `item.mediaTerugval` als tekst (factuur: de /bon-downloadlink);
  groepsberichten met linkPreview:false (het CRM zet er nu een fotolink in); heartbeat
  meldt mediaFix (zichtbaar in GET /api/whatsapp/status als bridgeVersie + mediaFix).
  Na een push komt v10 vanzelf binnen via de zelf-update (≤ 6 uur) of direct met
  `cd /root/ksbridge` / `git pull` / `pm2 restart wa` (losse regels!).
  STRATEGIE (besproken 14 sep, eigenaar akkoord "klinkt goed"): de bridge is
  structureel breekbaar; waterdicht = (1) DRS-opdrachten óók per e-mail laten
  sturen (bestaande mail-instroom), (2) monteur-dispatch + CRM-meldingen via het
  OFFICIËLE nummer (1-op-1 sjabloon i.p.v. groepen), (3) als DRS niet mailt: een
  Android-toestel met MacroDroid dat WhatsApp-meldingen van de DRS-groep als
  HTTP-POST naar het CRM stuurt (leest een echte telefoon, geen sessie). Nog te
  bouwen zodra de eigenaar de route kiest en DRS heeft gebeld.
- **Render env vars:** INGEST_TOKEN, ANTHROPIC_API_KEY (Claude Haiku), IMAP_* (TransIP ontvangen),
  SMTP_* (TransIP versturen), WHATSAPP_VERIFY_TOKEN, DATA_DIR=/var/data, SESSION_SECRET.
- **Bridge .env / hardcoded:** DASHBOARD_URL, INGEST_TOKEN, PAIR_NUMBER (31685352477) en token
  staan hardcoded in `bridge.js` omdat de Hetzner-webconsole `_ + =` sloopt bij plakken.

## Werkende functies
- **Kanban-bord**, instelbare kolommen (Nieuw, In behandeling, Offerte verzonden, Afspraak
  ingepland + tweede rij Afgerond/Geannuleerd). Slepen wijzigt status. Live-updates via
  `/api/pulse` (5s polling, geen handmatig verversen).
- **Inbox / AI-controlewachtrij:** AI deelt in; mens keurt goed/wijst af. Filters:
  Te controleren / Overige (geklets) / Prullenbak (afgewezen).
- **AI (Claude Haiku 5.5 sinds 12 okt 2026, vangnet Haiku 4.5; zie AI-MODELLEN PER TAAK):** categorisatie + extractie (naam/tel/e-mail/adres/probleem).
  Bepaalt `isOpdracht`; bij "geen opdracht" (incasso/leverancier/reclame/factuur) → confidence
  max 0.15, naar Overige, nooit auto-geaccepteerd. Regelfilter `NOT_ORDER_WORDS` als extra net.
- **Feedback-leren:** elke afwijzing (ook zonder reden) + elke correctie permanent opgeslagen,
  zonder limiet; meegegeven aan AI (recente voorbeelden + samenvatting van álle afwijzingen).
- **Bedrijfsprofiel** (Instellingen): vrije kennisbank, gaat als context naar AI bij elke
  beoordeling/concept-antwoord. Knop "Filterregels leren & toevoegen" + "Verkeer analyseren".
- **Dedup:** vervolgberichten van dezelfde klant (e-mail/telefoon) hangen aan de lopende kaart;
  ook bij goedkeuren. Inhoud-dedup voor doorgestuurde WhatsApp (DRS→Youssef). Handmatig
  "Samenvoegen"-knop als backup.
- **Slimmer samenvoegen + klant-context (25 jul):** (1) "zelfde moment"-venster —
  aanvraag van klant met open kaart <6u (instelbaar, Instellingen → Werkwijze, 0=uit)
  hangt bij goedkeuren automatisch aan die kaart (systeemnotitie, dispatch-guard);
  (2) 1-op-1 WhatsApp matcht op het ÉCHTE afzendernummer (fromPhone/laatste
  "Telefoon:"-regel, senderPhoneFromText) — tikfout-nummers in klanttekst (>13
  cijfers) genegeerd; (3) inbox-items tonen "Bekende klant: X — open kaart: Y"
  (knownCustomer op GET /api/reviews); (4) kaart-chatblok heeft "Alles van deze
  klant": GET /api/customers/:id/history = alle threads (incl. archief/prullenbak)
  + losse inbox-berichten, chronologisch met kaart-labels (monteur alleen eigen
  klanten).
- **Mail-bewaking (25 jul):** sendMail registreert ELKE mislukte mail centraal
  (db()._mailFailures + logboek) → watchdog max 1 verzamel-alarm/dag; rejected-
  ontvangers tellen als fout; uitgaande replies krijgen In-Reply-To/References
  (echte threading) + messageId op de thread-entry; BOUNCE-detectie in de IMAP-
  poller (mailer-daemon/DSN) → waarschuwing op de juiste kaart + melding, nooit
  een lead. Mobiel: bottom-nav zweeft niet meer (body scroll-lock met scrollY-
  herstel, eigen compositielaag, verborgen bij open modal).
- **Bulk-acties inbox:** selectie + afwijzen, "Alle geklets afwijzen", "Hele lijst afwijzen",
  "Accepteer boven drempel" (≥70/80/90% AI-zekerheid, slaat 'geen opdracht' over). Opschonen
  (strenge her-filtering naar Overige).
- **Kaart-details:** klant naam/tel/e-mail/adres bewerkbaar; foto's/bestanden (upload + uit
  e-mail/WhatsApp); gesprekshistorie als chat-stijl (in links/grijs, uit rechts/blauw),
  scrollt naar nieuwste.
- **Beantwoorden:** echte reply met thread + citaat (geen losse mail), via SMTP; verzonden
  antwoord komt in de historie; Nieuw→In behandeling. AI-concept-knop.
- **Meldingen:** statusstip (nieuw/geopend/beantwoord), "Nieuw bericht"-badge + teller op kaart
  bij klantreactie (alle kolommen), verdwijnt bij openen.
- **Verwijderen/prullenbak:** mini-prullenbak per kaart + bulk naar prullenbak; opdracht-
  prullenbak (terughalen/definitief, definitief = admin). Inbox-prullenbak (afgewezen
  berichten): terugzetten, definitief verwijderen + legen = admin-only.
- **Monteur-dispatch (fase 2):** opdracht → WhatsApp-groep van monteur. Handmatig (knop op kaart)
  + volautomatisch met regels (aan/uit, welke monteur, trigger goedgekeurd/afspraak, ALLEEN op
  gekozen dagen). Kaart toont "naar Youssef" + verstuurstatus. Outbox-wachtrij; bridge haalt op
  en verstuurt naar de groep, meldt terug.
- **Werkbon + Facturen:** knoppen op elke kaart. Werkbon = uitgevoerd werk + materialen +
  handtekening-canvas (bijlage). Factuur = regels (prijzen EXCL btw, btw erbovenop), btw
  21/9/0%, nummer per jaar (2026-0001…), PDF in eigen huisstijl (logo public/img/
  logo-factuur.png, excl/incl-kolommen, vervaldatum, garantie-regel, juridische disclaimer,
  werkbon-handtekening op de factuur; server/invoices.js), mailen met PDF-bijlage, status
  concept/verzonden/betaald, Facturen-overzicht (monteur alleen eigen). Bedrijfsgegevens
  staan als standaard in de code (Rhenen/KvK/BTW/IBAN) en zijn aanpasbaar in Instellingen →
  Facturen-pil, incl. PRIJSLIJST (vaste producten/werkzaamheden, 1-klik in de factuur).
  KORTING per factuur/offerte (percentage óf vast bedrag EXCL btw; van subtotaal af,
  btw over het verlaagde bedrag; aparte subtotaal+kortingsregel op de PDF; kopie neemt
  korting mee). Verzonden document wijzigen = eerst expliciete waarschuwing in het
  scherm + logboek-registratie (editedAfterSendAt); betaald/goedgekeurd blijft
  vergrendeld (sinds 23 nov 2026 mag kantoor een betaalde, verstuurde factuur wél
  CORRIGEREN met een reden — zie "Factuurwensen"). AUTOMATISCHE betaalherinnering (standaard UIT; aan te zetten in
  Instellingen → Facturen): X dagen na vervaldatum, herhaald, met maximum; deelt de
  mail+PDF met de handmatige knop (sendInvoiceReminder in invoices.js); vangrails:
  nooit >120 dagen oud, max 10/ronde. Facturen-overzicht "verlopen" volgt de échte
  betaaltermijn (dueAt van de server). Instellingen-pagina: kaarten gegroepeerd per
  pil met kopjes, standaard "Alles".
- **Prijslijst-opslag + PAKKETTEN (20 jul):** in de factuur-editor kun je alle
  ingevulde regels met één knop opslaan in de vaste prijslijst ("Regels → prijslijst",
  dedup op omschrijving) óf als PAKKET ("Regels → pakket"). Een pakket (bundel,
  settings.priceBundles) voegt met één klik MEERDERE regels tegelijk toe — arbeid en
  producten los, elk met eigen prijs (bv. "Hefschuifpui complete reparatie" = loop-
  wagens + hefsluiting + arbeid i.p.v. één regel van 740). Endpoints
  /api/pricelist/add en /api/bundles/add; pakketten ook bewerkbaar in Instellingen →
  Facturen. Editor-endpoints geven bundles mee.
- **Prijzen doorwerken (28 jul):** de PRIJSLIJST is de baas. Wijzig je daar een prijs
  (Instellingen → Facturen of via "Regels → prijslijst"), dan gaan PAKKET-regels met
  exact dezelfde omschrijving automatisch mee (syncBundlesToPriceList in settings.js;
  antwoord bevat priceSync {changed, bundles} → zichtbare melding + logboek). Vóór
  deze fix hield elk pakket zijn eigen prijskopie en kwamen wijzigingen dus niet in
  nieuwe facturen/offertes. Bestaande documenten veranderen NOOIT vanzelf: in de
  editor zit knop "Prijzen bijwerken" die regels op omschrijving matcht, eerst laat
  zien wat er wijzigt (oud → nieuw) en pas na bevestiging aanpast.
- **Offerte-automatisering (20 jul):** offerte op "Goedgekeurd" → automatisch een
  factuur-CONCEPT klaargezet (kopie, nieuw nummer, niet verzonden; idempotent via
  inv.convertedInvoiceId; koppelt de kaart aan de nieuwe factuur; instelbaar
  autoInvoiceOnAccept, default AAN). Automatische offerte-OPVOLGING: verzonden
  offerte die na X dagen niet is beantwoord → vriendelijke opvolgmail met offerte-PDF;
  heeft de klant GEEN e-mail maar wel een 06 → herinnering als WhatsApp-appje via de
  bridge (sendQuoteFollowup kiest zelf het kanaal; teller quoteFollowupCount, max;
  standaard UIT). Handmatige "Herinnering"-knop op verzonden offertes doet hetzelfde
  (POST /api/invoices/:id/quote-followup). Beide in
  Instellingen → Facturen. Los van de bestaande kanban-follow-up (followup.js op
  order-status offerte_verzonden).
- **Offertes + losse facturen:** naast kaart-facturen ook LOSSTAANDE facturen/offertes
  (Facturen-pagina → + Factuur / + Offerte → klant kiezen of nieuw). Offerte: nummer
  OFF-2026-…, eigen PDF (geldigheidsdatum, Voor akkoord-blok), status concept/verzonden/
  goedgekeurd/afgekeurd, 1-klik omzetten naar factuur. Verder: kopiëren, verwijderen
  (betaald nooit, verzonden alleen admin), betaalherinnering (met teller), verlopen-detectie
  in het overzicht. Rechten: monteur alleen eigen kaarten + zelf aangemaakte records.
- **Nachtronde 27 jul:** (1) WEBSITE-LEADS boven de drempel worden automatisch een
  kaart (Regel 5-verfijning, isFormLead telt mee; ontvangstbevestiging óók bij
  auto-accept; losse mail/1-op-1 blijven handmatig; drempel 0 = alles handmatig);
  (2) CIJFERS-AUTOSYNC (finance.js runFinanceAutoSync, uurlijks + POST
  /api/finance/autosync): betaalde factuur → omzet excl. btw (bron-heuristiek
  DRS/Schuifpui/Overig, monteur gekoppeld, sourceRef inv:<id>), afgeronde
  DRS-kaart → fee (default €42,50, drsFeePerJob, sourceRef drsfee:<id>);
  instelbaar via financeSettings.autoSync (default AAN), nooit dubbel;
  TERUGWERKEND (28 jul): collectAutoSyncEntries/bookAutoSyncEntries gesplitst →
  GET /api/finance/autosync/preview?since= toont wat er geboekt zou worden mét
  possibleDuplicate-vlag (zelfde bedrag+maand als een handmatige boeking, die
  staan vooraf UITgevinkt), POST /api/finance/autosync/apply boekt alleen de
  aangevinkte sourceRefs; knop "Historie alsnog boeken" op Cijfers. Omzet-
  suggesties uit monteursrapporten: totaal van de selectie + "Weiger
  geselecteerde" (dismissedRefs, komen nooit meer terug);
  (3) AI-DAGOVERZICHT op Start (GET /api/day-overview, 1x/dag gecachet
  _dayOverview, Ververs-knop): dayOverview() scant WhatsApp ≤7d + e-mail ≤14d
  + dashboard-feiten → JSON (kop/acties met prio+doelpagina/kansen/risico's),
  model instelbaar (aiOverviewModel standaard=Sonnet | opus=claude-opus-5),
  zonder AI nette feiten-fallback; (4) parseFormSubmit-opschoning (kopcel
  "Value"/herhaald label lekt nooit meer in waarden; Type_schuifpui-label).
  Tests: cijfers-test.mjs (7, PORT=3123) + uitbreidingen in scenarios/briefing/
  mail/browser.
- **AI-ochtendbriefing (23 jul):** elke ochtend één bericht met afspraken van vandaag
  (tijd + bevestigd ja/nee), actiepunten (onbeantwoorde klantreacties, nieuwe leads,
  offertes 4+ dagen stil, verlopen facturen, kaarten 5+ dagen stil), geld deze week
  (weeklyReportData) en 2-3 zinnen AI-duiding (morningInsight in categorizer.js,
  ANTHROPIC_ANALYZE_MODEL, faalt stil → feiten gaan altijd uit). Kanaal WhatsApp
  (zelfde doel als CRM-meldingen, óók als die uit staan; eigen outbox-item
  by:'ochtendbriefing', geen 2-min-rem) en/of e-mail (fallback backup-mail-adres).
  Instelbaar in Instellingen → AI: aan/uit (default UIT), uur (default 7), alleen
  werkdagen, toon coachend/zakelijk, test-knop (POST /api/morning-briefing/test).
  sendMorningBriefing/runMorningBriefing in automations.js (dagvlag
  _lastMorningBriefDay, Europe/Amsterdam). Test: test/briefing-test.mjs (8 assertions,
  PORT=3119).
- **Klantenbeheer-uitbreiding (26 jul):** KLANTDOSSIER (klik op klantnaam → alles
  op één scherm: gegevens, kaarten incl. archief, facturen, betaald/openstaand,
  snelknoppen; GET /api/customers/:id/dossier, monteur alleen eigen); KLANTIMPORT
  CSV/Excel (xlsx-dependency; /api/customers/import-preview + /import: kolom-
  heuristiek + handmatige mapping, dedupe op e-mail/telefoon, nooit overschrijven,
  max 5000 rijen); E-MAILCAMPAGNE (/api/campaign/send, admin+assistent, {naam}-
  placeholder, testmail, 400ms tussenpozen, campaignOptOut per klant, afmeld-voet,
  db().campaigns-log); NOG TE FACTUREREN (/api/invoices/todo vóór de /:id-route!)
  als blok op de Facturen-pagina; zoekveld in het kaart-chatblok; HTML-HANDTEKENING
  (getHtmlSignature, default AAN met eigenaar-gegevens; wrapHtmlMail in email-smtp
  maakt van elke tekstmail een nette HTML-mail met logo als cid-bijlage, platte
  handtekening blijft fallback); FOTO-DISPATCH (dispatch-modal met foto-vinkjes →
  outbox-item.media → bridge downloadt via /uploads met ingest-token en stuurt max 6
  foto's na de tekst; VPS-update nodig voor het versturen); schijfruimte-overzicht
  (/api/disk-usage) + back-ups-prune-knop in Instellingen → Systeem; BIJLAGEN
  BEHEREN (27 jul, "makkelijk schijfruimte vrijmaken"): /api/attachments/browse
  (alle bijlages van kaarten incl. prullenbak + losse inbox-berichten, groot→klein
  gesorteerd) + /api/attachments/bulk-delete (multi-select + verwijderen, geeft
  vrijgemaakte bytes terug); werkbon-handtekeningen NOOIT in de lijst én NOOIT
  verwijderbaar (protectedIds-check zit in BEIDE endpoints, niet alleen de listing);
  scherm in Instellingen → Systeem ("Foto's & video's beheren") met filters
  (alles/afgerond+geannuleerd/ouder dan 90 dagen/alleen video's) en "alles
  selecteren". Test: test/klanten-test.mjs (25 assertions, PORT=3121).
- **Ideeën 1-5 (28 jul):** (1) AI-ASSISTENT MET GEHEUGEN: /api/assistant/ask
  accepteert history (max 6 beurten, alleen bij de nieuwste vraag gaat de zware
  data mee); frontend is een doorlopend gesprek (_asChat) met "Nieuw gesprek"-
  knop, doorvragen werkt; (2) KAART-ACTIES: kaartnummers #xxxxxx in AI-antwoorden
  zijn klikbaar (linkifyCardRefs → openOrderModal, ook archief); systeemprompt
  vraagt de AI die nummers te gebruiken; (3) WEKELIJKSE AI-CONTROLE
  (automations.js weeklyCheckData/sendWeeklyAiCheck, maandag, settings.
  weeklyAiCheck default UIT, Instellingen → AI): deterministische checks
  (afgerond zonder factuur, verlopen afspraak nog open, inbox-leads 2+ dagen,
  offertes 7+ dagen stil, verlopen facturen, kaarten 14+ dagen stil, klant
  onvolledig) + AI-advies (faalt stil); zelfde kanaal als de ochtendbriefing;
  test-knop POST /api/weekly-check/test + GET /api/weekly-check; (4) AI-KLANT-
  SAMENVATTING in het dossier (POST /api/customers/:id/summary, cache op
  customer.aiSummary, monteur alleen eigen klanten); (5) SLIMME ZOEKBALK op
  Start (GET /api/search?q=, min 2 tekens): klanten/kaarten/facturen/berichten
  in één veld, telefoon genormaliseerd (+31↔06), klik opent dossier/kaart/
  factuur/bericht-modal; monteur alleen eigen data en géén berichten.
- **Zelf-verversende PWA + bewaking (18 aug):** /api/pulse geeft `appV` (server-
  opstartmoment) mee; ziet een open scherm na een deploy een andere waarde, dan
  herlaadt het zichzelf op een veilig moment (geen open modal/chat-tekst/selectie)
  — een beginscherm-PWA draaide anders dagenlang oude code ("mijn filters zijn er
  niet"). Bord-filter = bron (DRS/Keyservice) + per monteur in één lijst
  (src:drs/src:eigen/monteurId); agenda-filter idem (all/drs/eigen/m:<id>,
  vulAgendaScope). Samenvoegen stuurt de bronkaart naar de PRULLENBAK (met
  verwijzing) i.p.v. hard weg — bijlage-verwijzingen verhuizen naar de hoofdkaart.
  schijfBewaking (6-uurlijks): <500 MB vrij → push + team-melding, max 1x/dag.
  Monteur mag contactgegevens van klanten van eigen opdrachten bijwerken (PATCH
  /api/customers/:id zonder vol 'customers'-recht).
- **Audit 18 aug (4 opus-agents, 55 bevindingen, 39 direct gefixt):** statuswissel
  eerlijk (api() vertaalt verbindings-/herstartfouten, 401 = nooit-oplossende
  belofte, PATCH 404 noemt de prullenbak, rand-veeg neutraal, `_dragging` reset
  in drop, bulk/AI-toepassen tellen mislukkingen, afspraakvelden alleen mee als
  gewijzigd, onbekende kolom zichtbaar, pulse `metaV` → refreshMeta); monteur
  (Snel antwoord/suggestieknoppen alleen kantoor, klantvelden bewerkbaar + tel:-
  link, Zoek-knop/Berichten terug, navigeer op intake-adres, factuur-editor krijgt
  `order` mee, /api/digest alleen kantoor, handmatige dispatch zet monteurId,
  canTouchInvoice null-guard, filters zonder dode collega-opties); assistente
  (review-request requireAuth+canTouchInvoice — `requirePerm` gooit nu bij boot op
  een onbekende sleutel; dubbele sendCount weg; annulering óók WhatsApp;
  `factuurVerzendingMislukt` zet factuur terug naar concept als het WhatsApp-item
  faalt/vervalt, tenzij ook gemaild; bulk-approve alleen op pending; facturen-
  zoek op adres; ongelezen-vloer 30d; humanChanged kent description/adres);
  techniek (GET /api/outbox claimt items 2 min via nextTryAt + bridge tick-slot,
  async-wrapper op alle routes + JSON-foutafhandelaar als laatste middleware,
  globale fetch-timeout 120s, hourly/fast overlap-guards, Meta-webhook antwoordt
  direct 200, sessies expiresAt 30d, markAllDirty() bij afsluiten, IMAP
  `_imapLaatstOk` → health rood + watchdog 'imap', db.sqlite uit git, login-
  teller prune). Rapport met 26 beslispunten als artifact (deel 2).
- **26 beslispunten gebouwd (18 aug, "doe alles"):** MONTEUR: snelbalk bovenaan de
  kaart (Bellen/Appen via wa.me/Navigeer/Werkbon/Factuur/Onderweg/✓ Afgerond met
  notitie-check), werkbon → terug naar de kaart, Facturen in de onderbalk
  (#bnInvoices), gesprek 14 d zichtbaar na afronden, lege-staat-tekst + "account
  niet gekoppeld", Onderweg-precheck met kanaal, handtekening-blok open, notitie-
  hint bij statuskeuze. ASSISTENTE: statusbalk in Berichten (bridge/officieel/
  wachtrij + pauzeknop via POST /api/whatsapp/pause, admin+assistent), tijd-
  gebaseerde onbeantwoord-lijst (server/gesprekken.js onbeantwoordeGesprekken,
  GET /api/chats/onbeantwoord, blok op Start + ochtendbriefing), goedkeur-toast
  "Toegevoegd aan bestaande kaart X" met Kaart-openen-knop (review.mergedIntoOrder),
  samenvoegen: suggesties niet voorgevinkt + andere klant vereist force (409),
  "Geen aanvraag"-label met teller + push bij mail van bekende klant daar,
  drempel-teksten gescheiden, campagne hervatbaar (lastCampaignSubject, 24 u) +
  "afmelden"-antwoord → campaignOptOut, invoicesAll werkt echt, inbox-prullenbak
  opruimen op 'inbox'-recht, Foto's & bestanden-knop op Klanten. TECHNIEK:
  test/rollen-test.mjs (38: assistente/monteur-zonder-koppeling/prullenbak/
  samenvoegen/werkbon-bescherming), Overige-berichten >60 d worden opgeruimd
  (archive.js), /api/chats geïndexeerd, db.js deletie-scan per collectie +
  snapshotJsonAsync (10-min timer), ingest-token alleen header + timingSafeEqual,
  LINK_SECRET (valt terug op SESSION_SECRET), uncaughtException → gracefulShutdown,
  sessies van de gebruiker gewist bij wachtwoordwijziging, formulier-rem 20/10 min,
  in-flight-slot op externalId (ingestMessage-wrapper), noteRequiredStatusKeys()
  (settings.js) i.p.v. losse lijst. BRIDGE v3.2: zelf-update (git pull elke 6 u →
  exit → pm2 herstart, sessie blijft) — Hetzner-console nooit meer nodig.
- **Bord periode-filter (28 jul):** keuzelijst op Opdrachten/E-mail/WhatsApp-bord
  ("Vandaag/Gisteren/Deze week/Vorige week/Deze maand binnengekomen"): filtert op
  order.createdAt over ÁLLE kolommen (ook afgerond/geannuleerd/offerte); bij actieve
  periode haalt loadBoard includeArchived=1 op zodat ingeklapte kaarten meetellen;
  balk (.board-period-bar) legt uit wat je ziet + "Filter uit"-knop
  (boardPeriodRange/filteredOrders in app.js).
- **Rustig scherm / geen geknipper (29 jul):** het bord, de inbox, Start en de
  ingeklapte agenda's werden bij ELKE serverwijziging (ook achtergrondtaken) volledig
  opnieuw opgebouwd via innerHTML. Gevolg: bulk-selectie verdween (`selectedCardIds`
  las alleen de DOM), scrollposities sprongen, half ingetypte inbox-correcties weg,
  zoekbalk op Start leeg, open week-agenda's dicht. Nu: elke render bouwt eerst de HTML
  als string en slaat het hertekenen OVER als die identiek is (_lastBoardHtml/
  _lastInboxHtml/_lastOvHtml/_lastArchHtml); selectie leeft in `boardSel` (Set) en wordt
  in cardHTML als `checked` teruggezet; scrollpositie van pagina/kolommen wordt bewaard;
  de pulse slaat het bord over zolang er een selectie openstaat; showView scrollt naar
  boven bij een ander scherm; toast staat boven de onderbalk (safe-area). BRON
  aangepakt: huishoudelijke schrijfacties gebruiken `saveSoonQuiet()` (db.js) — die
  bewaart wel maar hoogt de wijzigingsteller NIET op. Toegepast op de WhatsApp-
  hartslag (elke 60 s!) en de mailbox-vulgraad; die lieten voorheen élk geopend
  scherm de klok rond herladen. Veeg-beweging op mobiel zet nu `window._dragging`
  (incl. touchcancel), zodat een verversing nooit midden in een swipe de kaart
  vervangt. Regressie: browser-test 41 + scenarios 72 assertions.
- **Factuur/offerte via WhatsApp (1 aug):** knop "Via WhatsApp" in de editor →
  POST /api/invoices/:id/send-whatsapp bouwt de PDF, zet hem met saveBuffer in uploads
  (inv.waPdfFile; vorige wordt opgeruimd) en plaatst een outbox-item kind
  whatsapp_customer met media=[{pdf}]. De bridge haalt het bestand met het ingest-token
  op en stuurt het als document — GEEN bridge-update nodig, dat mediapad bestond al.
  sentAt alleen bij de EERSTE verzending (betaaltermijn schuift niet op), lastSentAt
  apart. Nummer: order.intake vóór klantrecord.
- **Reviews (1 aug):** knop "Review" op elke VERZONDEN factuur die aan een kaart hangt
  (POST /api/invoices/:id/review-request, force=1 om nogmaals te sturen; vinkje ✓ +
  inv.reviewRequestedAt als het al gebeurd is). De automatische review-ronde is nu PER
  MONTEUR uit te zetten (monteur.reviewAuto, default true; reviewAutoAllowed in
  automations.js) — vinkje in het monteur-scherm. sendReviewRequest is de gedeelde
  verzendfunctie voor beide paden. Het verzoek gaat via E-MAIL ÉN WHATSAPP TEGELIJK
  (klant met alleen een 06 krijgt 'm nu ook); de automatische ronde gebruikt exact
  dezelfde functie.
- **Audit-reparaties (1 aug):** Cloud-API-webhook VERWIJDERD (accepteerde berichten van
  iedereen); review-stortvloed-vangrail (enabledAt + max 14 dagen oud + max 5/ronde);
  dagrapport houdt REGELEINDES (categorizer msgList, limiet 4000 + zichtbare afkap-
  markering), postcode zonder spatie + adres niet meer afgekapt op de komma, scan sorteert
  NIEUWSTE eerst en krijgt intake-adres, eerste threadregel en datums; recent afgeronde
  kaarten blijven zichtbaar voor de scan; via AI toegepaste status wordt vastgelegd
  (order.aiStatusChange, PATCH-veld aiSuggested); nachtscan meldt mislukking en zet de
  dagvlag pas ná succes; scanresultaat staat in de ochtendbriefing. EIGEN RAPPORT in een
  opdracht-groep wordt deterministisch herkend (statuskopje + 2+ postcoderegels →
  isEigenRapport) en is nooit een aanvraag. Factuur: sentAt alleen bij eerste verzending
  (lastSentAt/sendCount apart), afwijkend verzendadres wordt dataSuggestion i.p.v. stille
  overschrijving, verzonden offerte zet de kaart op offerte_verzonden. Pipeline: eigen
  verkeer (antwoord op onze messageId of Re: van bekende klant) omzeilt het
  leveranciersfilter; website-dedup vergelijkt ALTIJD de tekst en bewaart de tweede
  inzending als notitie; reacties gaan naar de NIEUWSTE open kaart; bulk-goedkeuren
  dispatcht naar de monteur. E-mailafzender: naam + functie van de INGELOGDE gebruiker
  (user.functie, afzenderVan(req) → getEmailSignature/wrapHtmlMail). Test:
  `test/rapport-test.mjs` (11) bewaakt het lezen van dagrapporten.
- **Bewaking:** WhatsApp-heartbeat (bridge pingt elke 60s) → zijbalk groen "WhatsApp: actief" /
  rood "GESTOPT". Systeemcheck (DB/IMAP/SMTP/AI) in AI-controle. Abonnementen-pagina (Render/
  Claude/TransIP/VPS + AI-verbruiksteller).
- **Agenda "blijft ontkoppelen" (7 aug):** oorzaak zit bij GOOGLE, niet in het CRM —
  staat de OAuth-toestemmingspagina nog op **Testing**, dan trekt Google het
  refresh-token na **7 dagen** in, hoe vaak je ook opnieuw koppelt. Eenmalige fix:
  console.cloud.google.com → OAuth consent screen → **PUBLISH APP** (In production).
  Het CRM legt nu elke `invalid_grant` met tijdstip vast (`google.disconnectHistory`,
  laatste 6); `testingModusVermoeden()` herkent het 7-dagen-ritme (tussenpoos 3–10
  dagen). Bij dat patroon noemen zowel het alarm als Instellingen → Koppelingen de
  ÉCHTE oplossing met klikpad, i.p.v. eeuwig "verbind opnieuw". Test: 6 assertions in
  test/google-test.mjs (22 totaal).
- **Google Agenda-sync bewaakt + zelfherstellend (24 jul, sync-regel instelbaar 1 aug):**
  WELKE afspraken meegaan is nu een INSTELLING (settings.googleSync, Instellingen →
  Koppelingen): alles (STANDAARD) / alleen gekozen monteurs / alleen schuifpui /
  monteurs+schuifpui (het oude hardcoded gedrag). Reden: de vaste regel "alleen Abdel
  of schuifpui" voelde als willekeur ("soms wel, soms niet in de agenda").
  Zelfherstel: PATCH op verdwenen event (404/410) → verwijzing weg + nieuw event;
  aanmaken is idempotent (zoekt eerst op extendedProperty ksOrderId → nooit dubbel).
  Uurlijkse vangnet-ronde (runGoogleCalendarSweep) synct komende afspraken zonder
  event/na fout alsnog (max 20/ronde). Alarmen (watchdog): koppeling stil verbroken
  (invalid_grant → disconnectReason, calendarAlarmDecision) → direct melding +
  herstelmelding; komende afspraken met googleSyncError → 1 melding/dag. Test:
  test/google-test.mjs (10 assertions, zonder server).
- **TAKEN-module (8 sep 2026, server/taken.js):** eigen menu-item "Taken" (admin +
  assistent; monteur bewust NIET, 403) — een simpele to-do-lijst voor de eigenaar en
  de assistente, ZONDER AI en ZONDER koppeling met de lead-instroom. Twee kolommen
  Zakelijk/Privé, tellers open/urgent/klaar, filterchips (Alles/Zakelijk/Privé/Hoge
  urgentie/Korte/Lange/Toegewezen aan mij — 'mij' matcht op VOORNAAM van de
  ingelogde gebruiker), 1-klik afvinken (kaart vervaagt en zakt naar onderen, blijft
  zichtbaar), deadline-blok met teller (≤3 dagen rood, ≤14 oranje; `dagen` =
  kalenderdagen, komt van de server), snel-toevoegen (Enter; standaard
  zakelijk+middel), bewerkscherm met koppeling aan klant/kaart + notities.
  ZICHTBAARHEID: privé = alleen de maker (eigenaarId), zakelijk = het hele kantoor;
  andermans privé-taak geeft 404 (bestaat niet voor jou). DELEN (optioneel, wens
  eigenaar 8 sep): een privé-taak kan per collega gedeeld worden (`gedeeldMet` =
  gebruikers-id's, vinkjes in het bewerkscherm, GET /api/taken/collegas = kantoor
  minus jezelf). Een gedeelde taak mag de collega OVERNEMEN (bewerken/afvinken),
  maar alleen de eigenaar wijzigt de deel-kring (anders stil genegeerd) en
  verwijdert (anders 403). Uitvoer draagt isEigenaar + gedeeldMetNamen; kaart
  toont "gedeeld met X" / "van X". BIJLAGES (wens eigenaar 8 sep): foto's/PDF's/
  bestanden op een taak (`t.bijlagen`, POST /api/taken/:id/bijlage {filename,mime,
  dataBase64} + DELETE /api/taken/:id/bijlage/:attId; zelfde saveBuffer-opslag
  als kaarten, inhoud-hash-dedup → `dubbel:true`, max 30/taak, uploader op de
  bijlage). Iedereen die de taak ziet (eigenaar of gedeeld) mag toevoegen en
  weghalen; taak verwijderen ruimt de bestanden van schijf op. Staan bewust NIET
  in "Foto's & video's beheren" (dat blijft kaarten + inbox). SORTEREN + SLEPEN
  (wens eigenaar 9 sep): GET /api/taken?sorteer=slim|handmatig|deadline|nieuw
  (SORTEER_MODI; afgerond ALTIJD onderaan), keuzemenu #tkSorteer (keuze per toestel
  in localStorage ksTakenSorteer). Slepen = greep met stippen rechts op de kaart
  (.tk-grip, pointer-events op het DOCUMENT — op de greep zelf raakte het loslaten
  kwijt zodra de kaart in de DOM verplaatst was; touch-action:none voor mobiel),
  alleen binnen de eigen kolom en alleen open/bezig; loslaten → POST
  /api/taken/volgorde {ids} (zetVolgorde: 10,20,30…, alleen zichtbare taken) en
  de sortering springt naar "Eigen volgorde". STATUS BEZIG: knop "▶ Start" op de
  kaart (PATCH status bezig/open) — de hele kaart kleurt blauw (.tk-bezig), eigen
  teller "bezig" naast open/urgent/klaar. "Vandaag"-blok op Start
  (GET /api/taken/vandaag, max 5: hoge urgentie of deadline ≤14 dagen, ≤3 dagen
  eerst) + teller-badge op het menu-item. Opslag: db().taken (meta-lijst).
  Endpoints: GET/POST /api/taken, PATCH/DELETE /api/taken/:id, POST
  /api/taken/:id/klaar {klaar}. Elf starttaken worden ÉÉN keer ingeladen
  (settings._takenSeedV1, eigenaar = eerste admin; Youssef-taak deadline 1 nov).
  TOEWIJZEN MET VINKJES (14 sep, "typen is te vaag"): GET /api/taken/kantoor =
  alle admin+assistent-accounts (jijzelf eerst, isMij) → in het bewerkscherm een
  vinkje per collega (#tk-wie-lijst / .tk-wie-opt); opslaan stuurt `toegewezen`
  als lijst van namen (server accepteerde arrays al). Oude vrije namen zonder
  account blijven als extra vinkje "(geen account)" staan.
  Mobiel: één kolom. Test: test/taken-test.mjs (73, PORT=3133) + 33 browser-asserties.
- **Voetregel onder automatische klantmails (10 sep 2026, wens eigenaar):** klacht:
  een klant die al in behandeling is, of een bestaande klant die ons mailt, kreeg
  een automatische mail "alsof hij nieuw was". Twee maatregelen: (1) `sendMail({…,
  automatisch:true})` plakt de instelbare voetregel (settings.autoReply.disclaimer,
  standaard "Dit is een automatisch gegenereerd bericht… u kunt deze e-mail negeren";
  leeg = uit; veld in Instellingen → ontvangstbevestiging-kaart, #ar-disclaimer)
  VÓÓR de platte handtekening (metDisclaimer in email-smtp.js — erachter gaf een
  dubbele handtekening in HTML), in HTML klein en grijs. Gemarkeerd: ontvangst-
  bevestiging (2 paden), afspraakbevestiging/annulering/herinnering, review-
  verzoek, follow-up (2), betaalherinnering, offerte-opvolging, testmail. NIET:
  handgeschreven antwoorden, facturen/offertes zelf, onderweg-bericht, campagne,
  interne alarm-/rapportmails. (2) ontvangstbevestiging wordt OVERGESLAGEN als de
  klant (op e-mail) nog een lopende kaart heeft (klantInBehandeling in
  autoreply.js: niet afgerond/geannuleerd/prullenbak/archief) — review.
  autoReplySkipped + logboekregel; de aanvraag zelf komt gewoon in de inbox.
  Test: mail-test.mjs (35) + 2 browser-asserties.
- **Bord slepen op de pc = eigen pointer-implementatie (13 sep 2026):** klacht
  "elke keer als ik een kaart sleep loopt hij vast". Het ingebouwde HTML5-slepen
  (draggable/dragstart/drop) brak zodra het bord tijdens de sleep opnieuw werd
  opgebouwd (pulse-verversing na een wijziging van collega/bridge/klant — op een
  druk bord elke paar seconden): bron-element weg → browser breekt de sleep af,
  dragend vuurt nooit, `_dragging` bleef true → verversing stopte voorgoed en de
  kaart bleef vervaagd hangen. Nu: bindCardDrag() (pointerdown/move/up op het
  DOCUMENT, kopie `.board-drag-ghost` volgt de muis, doelkolom via
  elementFromPoint, prullenbak-zone idem, rand-autoscroll, klik-drempel 6 px;
  touch = nog steeds bindCardSwipe), gedeelde verplaatsKaart(id,status) +
  kaartNaarPrullenbak(id), renderBoard() TEKENT NIET tijdens `_dragging` maar zet
  `_boardRenderNaSleep` (uitgevoerd na loslaten/veeg), de pulse checkt
  `_dragging` óók ná de await, en een 20-s-vangnet geeft een blijven-hangende
  sleepvlag vrij. `draggable="true"` is van de kaart af. Test: 8 browser-asserties
  (echte muisbeweging + herbouw halverwege).
- **Foto-opslag ontdubbeld + eerlijk beheerscherm (16 sep 2026, klacht "heel veel foto's
  dubbel of driedubbel"):** (1) storage.js heeft een HASH-INDEX (inhoud-hash → bestand;
  registerAttachmentFiles bij boot uit alleBijlageVerwijzingen()): saveBuffer schrijft een
  identieke foto NIET nogmaals weg maar geeft een nieuwe verwijzing (eigen id) naar het
  bestaande bestand (`hergebruikt:true`). mergeAttachments wist daarom nooit meer een
  gedeeld bestand. (2) /api/attachments/browse groepeert per FYSIEK bestand (`plekken`
  = aantal verwijzingen: kaart/gesprekshistorie/los bericht; voorheen stond dezelfde
  foto 3× in de lijst, telde 3× mee in de MB's en wiste "verwijderen" van één regel het
  bestand onder de andere twee vandaan → witte tegel). bulk-delete accepteert {id,file}
  en haalt het bestand + ÁLLE verwijzingen weg (ook taken); een bestand waar een
  werkbon-handtekening naar wijst blijft altijd staan. (3) ontdubbelOpSchijf(): per hash
  het oudste bestand houden, verwijzingen HERSCHRIJVEN (nooit weghalen), rest van schijf;
  eenmalig bij boot (_attDiskDedupV1, 20 s uitgesteld, hashes van oude bijlages
  asynchroon aangevuld) + knop "Opschonen — X MB vrijmaken" in Foto's & video's beheren
  (POST /api/attachments/dedupe, admin; `wees:true` verwijdert ook weesbestanden zonder
  verwijzing >1 uur oud). browse geeft `schijf` {dubbeleBestanden, dubbelBytes, wees,
  weesBytes, ontbrekend} mee. (4) Filters: 14/30/60/90/180 dagen, losse berichten,
  kapotte verwijzingen. Tests: opslag-test (29), klanten-test (45), browser (+6).
- **"Wacht op antwoord" op Start opgeschoond (16 sep 2026):** nieuwste bovenaan,
  wachttijd in dagen (≥48 u), kaart-context (nieuwste open kaart + status), knop
  **Afgehandeld** (POST /api/chats/:id/afgehandeld → settings._wachtAfgehandeld[chatId]
  = nu; een NIEUW klantbericht komt gewoon terug; markeringen >90 d worden opgeruimd),
  "Alle N tonen"-knop. Valt automatisch af: (a) ouder dan settings.wachtOpAntwoordDagen
  (default 14, 1–60, Instellingen → Werkwijze, wachtOpAntwoordDagen() in gesprekken.js),
  (b) kaart van de klant ná het bericht afgerond/geannuleerd. GET /api/chats/onbeantwoord
  accepteert uren=0 (tests). Ochtendbriefing/weekcheck gebruiken dezelfde functie.
  Test: chat-test (71) + browser (+3).
- **AUDIT 16 sep 2026 — ronde 1 (3 opus-agents: backend, frontend, browser-doorloop;
  terugvalpunt = branch `terugvalpunt-2026-09-16`, commit ecbfadb):** gefixt:
  KRITIEK: (1) monteur kon via "+ Nieuwe opdracht" NOOIT een kaart maken (titel zat
  achter canWrite → altijd "Titel verplicht"; browser-test logt nu écht als monteur in
  en maakt een kaart); (2) gegevens-suggestie "Bijwerken" schreef `undefined` in het
  klantrecord (twee vormen {from,to} vs {current,value}; route leest nu beide, lege
  waarde = 400; banner toont beide vormen); (3) GEDEELDE BESTANDEN: sinds de
  ontdubbeling wijzen meerdere kaarten naar één bestand — alle verwijderpaden
  (kaart-foto, prullenbak definitief/legen/>500, taak, formulier-terugdraai, factuur-
  PDF, nachtelijke runAttachmentCleanup) lopen nu via server/bijlagen.js
  `verwijderBestandenAlsOngebruikt(files)` (telt verwijzingen incl. taken, factuur-
  PDF's `inv.waPdfFile` en outbox-media; handtekening-bestanden nooit). HOOG:
  applyReview hangt aan de NIEUWSTE open kaart (was oudste); klanten samenvoegen
  neemt facturen/mailUit/outbox/taken/leesmarkeringen mee; kaarten samenvoegen
  ontdubbelt bijlages en hangt facturen om; /api/activity + /api/feedback alleen
  kantoor; GET /api/invoices filtert canTouchInvoice voor iedereen (+ ordersById-
  map); ontvangstbevestiging-bij-goedkeuren slaat klant-in-behandeling over
  (klantInBehandelingBehalve); POST /api/invoices: monteur alleen eigen klanten,
  nieuwe klant vereist recht; /seen eist canTouchOrder; offerte via WhatsApp zet
  kaart op offerte_verzonden + `order.quoteSentAt` (followup.js meet daarop);
  restore → review.prevStatus (geklets terug naar Overige); zelfdeTijd() nu module-
  breed (herinnering + briefing); taken: categorie alleen eigenaar, dagenTot in
  Europe/Amsterdam; sanitizeStatuses bewaart noteRequired; monteur mag foto van
  eigen kaart weghalen; kaart-upload via mergeAttachments (`dubbel:true`);
  browse `trashed` op deletedAt. FRONTEND: showView/refreshAll/pulse vangen
  laadfouten (toast i.p.v. stil leeg scherm); inbox-selectie in `inboxSel` (Set,
  overleeft verversing; pulse slaat inbox over bij selectie/open invoerveld);
  KPI-klik → juiste kolom óók als het bord niet hertekent; Start-blokken alleen
  hertekenen bij verandering; gesprek openen vanaf Start wacht op loadChats;
  dubbele quote-toggle weg; openOrderModal haalt een onbekende kaart op i.p.v.
  leeg nieuw-formulier; status-scan/dubbele klanten tonen fouten; data-open
  gescoopt op de modal; iconen image/check/edit; "Via WhatsApp" respecteert
  confirmEditIfSent; admin-only opnieuw gefilterd na instellingen-render; zijbalk
  verbergt menu's zonder recht (inbox/prullenbak/klanten/monteurs); kolom-
  verwijderknop met icoon + bevestiging; handtekening-canvas retina + bewegen op
  document; typveld Berichten groeit mee; login: knop blokkeren, netwerkfout
  tonen, demo-regel weg; sw.js navigeert naar de melding-URL; CSS: --border token,
  nachtmodus-tokens (kolommen Afgehandeld, DRS-chip), primaire knop vooraan in élke
  mobiele knoppenrij + schuif-fade, tikdoelen 40+ px, inputs 16 px op mobiel.
  Test: test/audit-test.mjs (27, PORT=3137) + browser-test 129.
  RONDE 2 (browser-doorloop, 3 rollen × desktop/390 px): KRITIEK monteur-kaart met
  samenvoeg-suggestie brak af op null.onclick (knoppen bestaan alleen voor kantoor)
  → guard; sleep-kopie stond op y=1499 (.card{position:relative} won van
  .board-drag-ghost{position:fixed}) → `.card.board-drag-ghost{position:fixed
  !important}` + browser-assertie op afstand tot de muis; /api/overview filtert
  voor de monteur (eigen kaarten, teControleren 0, activity leeg; rollen-test 49);
  mobiele kopbalk 222 px → `.layout{grid-template-rows:auto 1fr;align-content:
  start}` (assertie < 90 px); zijbalk compacter onder 860 px hoog + scroll-
  schaduw, Uitloggen niet meer afgekapt; bord-knoppenrij WRAPT op mobiel met het
  zoekveld op een eigen regel; Opslaan-rij van de kaart-modal plakte onderaan
  (.modal-actions-vast — TERUGGEDRAAID 28 sep 2026, wens eigenaar "als ik scroll gaan
  die knoppen allemaal mee": 13 knoppen schoven op de pc over de halve inhoud; nu
  staan ze vast onderaan de opdracht, op mobiel waren ze dat al); inbox-correctie-
  velden in 2 kolommen op mobiel, "Bekende klant"-chip breekt af, checkboxes 22 px,
  kolom-tabs 44 px; Cijfers-tabellen schuiven zelf; toast niet boven een open
  venster (behalve fouten); Navigeer-knop zonder adres legt uit i.p.v. verdwijnt;
  klantdossier via de hele naamcel; Berichten toont "WhatsApp" als vast kanaal;
  wees-label "regels" weg; afspraak annuleren = één venster met vinkje;
  bulk-acties tonen "n van N…"; foutmeldingen 7 s + tikken sluit; modal focus
  naar eerste veld en terug naar de opener; bord-zoeken 180 ms debounce;
  snel-taak-tekst overleeft een herlaad. Browser-test 139.
  RONDE 3 (alle "keuzes" uit het rapport, eigenaar: "doe alle keuzes gewoon bouwen"):
  1-KLIK AFWIJZEN in de inbox (r-reject → POST reject {} + toastRejected: "Ongedaan
  maken" = restore, "Reden toevoegen" = openRejectModal(r, true) → POST
  /api/reviews/:id/reject-reason {reason,note,shouldBe}, werkt reden ook bij op het
  feedback-leervoorbeeld via feedback.reviewId); ÉÉN WOORD: alle zichtbare teksten
  "kaart(en)/klus(sen)" → "opdracht(en)" (sweep alleen binnen string-literals, geen
  selectors/identifiers; klanttype 'lead' toont "nog geen klant", menu "Klanten");
  INSTELLINGEN onthouden de laatst gekozen groep (localStorage ksInstellingenGroep);
  BULKBALK inbox op mobiel ingeklapt achter knop "Bulk-acties" (.bulk-toggle);
  CIJFERS mobiel: knoppenrij wrapt, verloop-grafiek als lijst (.fin-trend/-item);
  vraagTekst() = eigen invoervenster (.mini-dialog-root, z-index 400, boven een open
  modal) i.p.v. prompt() bij nieuwe bron / factuur opnieuw sturen (met e-mail-
  validatie) / pakketnaam; "Via WhatsApp" meldt eerlijk "klaargezet — in de
  wachtrij"; tikdoelen taken-chips en agenda-links ≥40 px mobiel; DEMO-WACHTWOORD
  UIT: /api/login weigert 'admin123' met 403 tenzij SESSION_SECRET=test of
  DEMO_LOGIN=1 (tests draaien met SESSION_SECRET=test); GET /api/reviews bouwt één
  klant-/open-kaart-index per aanroep (geen scan per item); slepen scrolt de volle
  doelkolom mee; showView('settings') weigert zonder settings-recht. Tests: audit-
  test 31, browser-test 150.
  BORD-KOP MOBIEL OPGERUIMD (16 sep 18:15, screenshot eigenaar): Telefoon, Status-scan
  en Inklappen zijn op de telefoon uit de knoppenrij (display:none); Inklappen staat
  onderaan het bord (#boardFoot/#collapseBtnFoot → klikt #collapseBtn). Knoppen/velden
  38 px hoog. Browser-test 151.
- **Automatische opschoning foto's/filmpjes (20 sep 2026, wens eigenaar):**
  runAttachmentCleanup (automations.js) draait nu om de `intervalDays` (default 3,
  `settings._attCleanupAt`) i.p.v. dagelijks, en ruimt (1) alle media van afgeronde/
  geannuleerde opdrachten (én prullenbak) die ≥ `doneDays` (default 3) geleden zijn
  afgehandeld (completedAt→updatedAt→createdAt) en (2) ALLE media ouder dan `days`
  (default 30, min 7) — ook op lopende opdrachten, gesprekshistorie en losse berichten.
  `mediaOnly` (default true) = alleen image/video/audio; PDF's blijven. Werkbon-
  handtekeningen nooit; bestanden via verwijderBestandenAlsOngebruikt (gedeelde
  bestanden veilig). Resultaat in settings._attCleanupLaatste (zichtbaar in
  Instellingen → Systeem, met knop "Nu opruimen" → POST /api/attachments/cleanup-run
  {days?, doneDays?} = force + tijdelijke grenzen). Oude instelling zonder doneDays
  wordt bij boot eenmalig omgezet naar 3/3/30. Test: 9 assertions in audit-test (40).
- **Typefout in e-mailadres vóór het versturen (20 sep 2026, casus "gmail.c"):**
  `emailAdresProbleem(to)` in email-smtp.js herkent afgekapte/verkeerde domeinen
  (gmail.c, hotmail.con, …) en ongeldige adressen; sendMail weigert dan mét uitleg
  ("corrigeer bij de klantgegevens") i.p.v. de technische 550-tekst; een SMTP-
  weigering (recipient rejected / 5.1.1) wordt óók naar die uitleg vertaald. Test:
  5 assertions in mail-test (40).
- **CONVERSIE op Cijfers (20 sep 2026, wens eigenaar "maak er iets moois van"):**
  server/conversie.js `conversieData({dagen})` — elke opdracht die in de periode is
  AANGEMAAKT (createdAt; prullenbak telt niet, ingeklapte weken wél) is een
  binnengekomen aanvraag; GEWONNEN = afgerond ÓF afspraak_ingepland (een afspraak is
  een "ja" van de klant — akkoord eigenaar 20 sep: "ja toch?"; sets GEWONNEN/VERLOREN
  in conversie.js, `definitie` in het antwoord), verloren = geannuleerd, rest = open.
  Velden: gewonnen/afgerond/afspraak/verloren/open. Twee percentages, bewust allebei:
  **conversie (van beslist)** = gewonnen / (gewonnen+verloren) — het eerlijke getal
  voor een korte periode — en **conversie van alles** = gewonnen / binnengekomen.
  Omzet/doorlooptijd tellen alleen écht afgeronde opdrachten. Periodes 7/14/30/90/365
  (PERIODES; scherm standaard 30) + uitklapbaar blok "Hoe wordt dit berekend?" in
  simpele taal (.cv-uitleg). Verder: vorige periode + delta,
  per status (kolomvolgorde), per BRON (bronVan: DRS-groep / Website / E-mail /
  WhatsApp (1-op-1) / Telefoon / Handmatig), per monteur, 12 weekcohorten (maandag
  UTC), doorlooptijd (mediaan/gemiddelde aanvraag→afgerond, →geannuleerd), waarde
  (omzet uit gekoppelde niet-concept factuur excl. btw, anders prijsveld; per
  afgeronde / per aanvraag; afgerond zonder factuur), stilliggers (open, 14+ d
  onaangeraakt). `herkenPatronen()` = deterministische regels (stijging/daling ≥5
  pt, instroom ±20 %, beste/slechtste bron of monteur bij ≥5 beslist en ≥15 pt
  verschil, ≥40 % open, stilliggers, lange doorlooptijd, afgerond zonder factuur,
  weektrend laatste 4 vs eerder). WEKELIJKSE AI-BRIEFING: `maakConversieBriefing`
  (feiten 30+90 d → `conversieInsight` in categorizer.js, ANTHROPIC_ANALYZE_MODEL,
  max 180 woorden, patronen + 2 acties; zonder sleutel/fout → feiten-tekst, bron
  'feiten') → settings._conversieBriefing {at, week(=maandag), tekst, bron, door,
  conversie30, conversie90}; automatisch elke maandag ≥07:00 NL (runConversieBriefing
  in automations.js, één keer per weeksleutel, niet bij 0 opdrachten); handmatig via
  knop "Nieuwe analyse" (admin). Het CEO-rapport krijgt een blok CONVERSIE (30 dagen)
  + de briefing van deze week. Endpoints: GET /api/conversie?dagen=30|90|365 (7..730,
  recht 'finance'), POST /api/conversie/briefing (admin, force). Scherm: blok
  #conversiePanel bovenaan Cijfers (periode onthouden in localStorage
  ksConversieDagen; KPI-tegels met delta, "Waar staan ze nu?", doorlooptijd/waarde,
  tabellen per bron/monteur met kleurbalk (≥60 groen/≥35 oranje/rood; "weinig
  beslist" bij <5), gestapelde weekbalken, briefing-kaart met patronen). CIJFERS-
  CORRECTIES in dezelfde ronde: alle "vandaag/deze maand/weekstart" in finance.js
  in Europe/Amsterdam (`nlDatum`; was UTC → boeking om 00:30 NL op de 1e kwam in de
  vorige maand), automatische factuur-omzet telt nu mee in "Per bron"
  (`bronVanBoeking`: bron-veld, anders categorie DRS/Schuifpui/Overig; autosync zet
  het bron-veld ook), KPI-tegels tonen "vorige maand" + verschil, datumveld in het
  boekingsvenster in browsertijd, `.settings-grid` op mobiel één kolom (stond nog in
  twee smalle kolommen). Tests: test/conversie-test.mjs (36, PORT=3139) + 4
  browser-asserties (desktop, periode-wissel, briefing-knop, 390 px); na de
  afspraak-regel: conversie-test 38, browser 159.
- **FACTUUR STANDAARD BETAALD (20 sep 2026, wens eigenaar "elke factuur wordt bij na
  betaald, scheelt een handeling"):** instelling `invoiceSettings.standaardBetaald`
  (default AAN, Instellingen → Facturen → "Nieuwe facturen"). Een nieuwe FACTUUR
  (kaart, los, kopie) krijgt meteen status 'betaald' + paidAt (+ vlag
  standaardBetaald); offertes altijd concept, en een factuur die uit een OFFERTE komt
  (autoConvertQuoteToInvoice én handmatig "Maak factuur"/copy type=factuur) ook — daar
  is nog niet betaald. VERGRENDELING is nu `isVergrendeld(inv)` (invoices.js) =
  betaald ÉN verstuurd (sentAt), of goedgekeurde offerte: een betaalde maar nooit
  verstuurde factuur blijft gewoon bewerkbaar en verwijderbaar (gedraagt zich als
  concept; verwijderen haalt de auto-omzet weg). Versturen (mail/WhatsApp) verlaagt de
  status nooit (betaald blijft betaald, sentAt erbij → daarna vergrendeld); mailtekst,
  WhatsApp-tekst en PDF zeggen bij betaald "is voldaan — voor uw administratie" met
  "Betaald op" i.p.v. vervaldatum/betaalverzoek. KNOP: editor + Facturen-lijst tonen
  bij betaald "Nog niet betaald" (verstuurd → 'verzonden' = open/herinnerbaar; nooit
  verstuurd → 'concept'); bij concept/verzonden "✓ Betaald". Rechten: betaald →
  verzonden is een gewone handeling (ook assistente); een VERSTUURDE betaalde factuur
  terug naar concept (bewerkbaar maken) en goedgekeurd terugzetten blijven beheerder.
  CIJFERS: de uurlijkse autosync boekt betaalde facturen zoals altijd (totaal > 0);
  `syncAutoIncomeForInvoice` (finance.js, aangeroepen in saveInvoiceFields) laat een al
  geboekte auto-omzet meelopen met het nieuwe totaal (0 → boeking weg zonder grafsteen);
  "Nog niet betaald" haalt de boeking weg (bestond al). factuurVerzendingMislukt laat
  een betaalde factuur betaald en wist alleen de verzend-markering. Herinneringen/
  verlopen/openstaand blijven op 'verzonden' en raken betaalde facturen dus niet.
  Test: factuur-test (56, +17) + browser-assertie.
- **PUSHMELDINGEN PER ROL (21 sep 2026, wens eigenaar "ook voor assistentes en
  monteurs"):** elk toestel hangt aan de ingelogde gebruiker (pushSubs.userId; rol en
  monteurId worden LIVE opgezocht in db().users). `sendPush({…, aan})` in push.js:
  leeg/'kantoor' = admin+assistent (nieuwe aanvraag, reactie klant, samengevoegd,
  opvolgen, bridge/mail-alarm, factuur niet bezorgd); 'admin' = alleen beheerders
  (schijfruimte, mailbox vol); 'iedereen'; {monteurId}; {userIds}. Oud toestel zonder
  userId = kantoor. `kiesToestellen(aan, subs, users)` is puur (unit-getest).
  MONTEUR krijgt via `pushNaarMonteur(order, {title, body})` alleen eigen zaken:
  opdracht toegewezen (queueToMonteur — handmatig én automatisch), reactie van zijn
  klant (pipeline, 2 paden incl. zelfde-moment-samenvoeging), afspraak ingepland/
  verzet/geannuleerd (PATCH + POST orders, zelfdeTijd-vergelijking; niet bij een
  zelf aangemaakte kaart). URL = `/?open=<orderId>` → app opent de kaart direct
  (deeplink na login, openOrderModal). Testmelding gaat alleen naar de EIGEN
  toestellen (aan:{userIds:[jij]}); antwoord {sent, doelen}. GET /api/push/status:
  kantoor {devices, mine, perRol}, monteur alleen {devices=mine, mine}. Scherm: blok
  "Meldingen op dit toestel" in **Account** (openAccountModal, alle rollen, uitleg per
  rol via pushUitlegVoorRol) + hint-balk #pushHint boven het scherm zolang dit
  toestel niet is aangemeld (checkPushHint; "Later" = localStorage ksPushHintWeg;
  verborgen in Berichten via body[data-view="chats"] — showView zet
  body.dataset.view). Instellingen-kaart blijft voor de beheerder. Test:
  test/push-test.mjs (22, deel zonder server + PORT=3141) + 2 browser-asserties.
- **PERSOONLIJKE E-MAILHANDTEKENING PER MEDEWERKER (23 sep 2026, klacht eigenaar
  "de assistente mailt nog met mijn vaste tekst"):** oorzaak: `afzenderVan(req)`
  nam de eigen naam alleen over als bij Gebruikers een FUNCTIE was ingevuld, en de
  platte handtekening plakte "Naam\nFunctie" BÓVEN "Met vriendelijke groet" (de
  vaste tekst bevatte de naam niet). Nu: `afzenderProfiel(user)` in settings.js →
  {name, role, phone, email}: naam = sigNaam || accountnaam; functie = user.functie
  of standaard per rol ("Assistente | <bedrijf>", "Monteur | <bedrijf>", bedrijf =
  deel na "|" van htmlSignature.role); beheerder alleen met functie/sigNaam (anders
  stond "Beheerder" in de mail); `sigUit` = bewust de vaste bedrijfshandtekening.
  `getEmailSignature(afzender)` bouwt de platte tekst nu netjes op: "Met vriendelijke
  groet, / naam / functie / (eigen of bedrijfs)telefoon / bedrijfs-e-mail".
  wrapHtmlMail neemt naam/functie/telefoon/e-mail van de afzender over in de
  HTML-handtekening en herkent óók de persoonlijke platte handtekening aan het einde
  (plakteHandtekening) — geen dubbele groet meer; metDisclaimer idem (afzender
  meegegeven vanuit sendMail). Geldt automatisch voor alle mails met afzenderVan(req):
  kaart-antwoord, Berichten (e-mail), snel antwoord, factuur/offerte per mail, testmail.
  /api/me meta.emailSignature is nu persoonlijk (voorbeeld in "Beantwoorden").
  BEHEER: Instellingen → E-mail handtekening → blok "Handtekening per medewerker"
  (laadSigPerUser: rij per account met Naam in de mail, Functie, eigen telefoon/e-mail,
  vinkje vaste handtekening, voorbeeldtekst via GET /api/users/:id/handtekening,
  knop "Testmail als <voornaam>" → POST /api/test-mail {type:'handtekening', userId}
  = mail in naam van die medewerker naar een gekozen adres). PATCH /api/users/:id
  accepteert sigNaam/sigTel/sigEmail/sigUit (+ bestaand functie). Tests: mail-test
  (51, +11 zonder server), rollen-test (56, +7), browser (+1).
  DUBBELE GROET/NAAM OPGELOST (12 nov 2026, screenshot eigenaar: onderweg-mail met "Met
  vriendelijke groet, Youssef, Monteur …" én daaronder de HTML-handtekening van Abdel
  Rafour): OORZAAK 1 — POST /api/orders/:id/onderweg plakte getEmailSignature(afzenderVan
  (req)) maar gaf sendMail géén afzender mee; de herkenning kende alleen afzender + vaste
  handtekening, dus Youssefs platte handtekening bleef staan en de eigenaar kwam eronder.
  OORZAAK 2 — Beantwoorden met "Vorig bericht citeren" zet het citaat ná de handtekening →
  niet herkend → nóg een handtekening onder het citaat. FIX (email-smtp.js): zoekHandtekening
  (text, afzender) herkent de handtekening van de afzender, de vaste én die van ÉLKE
  medewerker (bekendeHandtekeningen: afzenderProfiel over db().users), aan het einde óf vlak
  vóór een citaat (CITAAT_START: "----- … schreef", "Op … schreef", "On … wrote", ">");
  wrapHtmlMail toont de HTML-handtekening van díe persoon (afzender, anders wie de platte
  handtekening schreef) met het citaat grijs eronder; metDisclaimer idem. De onderweg-route
  geeft de afzender nu mee; de handmatige knoppen Herinnering (factuur), offerte-Herinnering
  en Review ondertekenen met wie klikt (sendInvoiceReminder/sendQuoteFollowup/
  sendReviewRequest accepteren `afzender`; de automatische rondes houden de bedrijfs-
  handtekening). Tests: mail-test 111 (+7, rood op de oude code), betaald-keuze-test 52 (+4:
  echte onderweg-mail door een ingelogde monteur via de nep-SMTP). Taken-test: de
  Vandaag-blok-assertie laat verlopen taken ervoor toe (starttaak met vaste deadline 1 nov).
- **Review vanaf élke betaalde factuur + zoekbalk in Berichten (23 sep 2026):**
  (1) de Review-knop in het Facturen-overzicht verscheen alleen bij `sentAt && orderId`
  — een LOSSTAANDE factuur (zonder opdracht) kreeg 'm nooit, en de route weigerde
  ("hangt niet aan een opdrachtkaart"). Nu: knop zodra de factuur verstuurd óf betaald
  is; `sendReviewRequest(order, { invoice })` werkt ook zonder opdracht (klant uit de
  factuur, "al gevraagd"-vlag = inv.reviewRequestedAt, outbox-item met invoiceRef,
  geen thread-notitie), offerte → 400. (2) Berichten: subtiele zoekbalk #chatZoek boven
  de lijst (.chat-zoek, lokaal filter chatMatcht op naam/telefoon genormaliseerd/e-mail/
  opdrachttitel/laatste bericht, 150 ms; tekenChatLijst gedeeld met de pulse;
  .chat-list-kolom verbergt op mobiel bij een open gesprek). Tests: factuur-test 57,
  browser 166.
- **Back-up-mail 2x per maand i.p.v. dagelijks (25 sep 2026, klacht eigenaar "dagelijks
  volgestampt met back-ups"):** settings.backupMail.frequentie = 'halfmaand' (STANDAARD:
  op/na de 1e en de 15e) | 'week' (maandag) | 'dag' (oud gedrag); keuzelijst #bm-freq in
  Instellingen → Systeem. backup-mail.js: `backupPeriode(datum, freq)` (Europe/Amsterdam;
  "YYYY-MM-a"/"-b", "week-<maandag>", datum), `backupMailVerschuldigd` (puur, uur in NL-
  tijd), één mail per periode via settings._backupMailPeriode (pas NÁ succes gezet →
  SMTP-storing = volgende kwartier opnieuw; server plat op de 15e → 16e alsnog). Eenmalige
  migratie: ligt _backupMailDay in de huidige periode, dan geldt die als gedaan (geen
  extra mail direct na de update). Watchdog-alarm schaalt mee (dag 36 u, week 8 d,
  halfmaand 17 d). De server-back-ups (db.js backupNow, elke 6 u, laatste 10) lopen los
  hiervan door. Test: 11 assertions in mail-test (62) — o.a. oktober doorgerekend =
  precies 2 mails.
- **AI-MODELLEN PER TAAK (25 sep 2026, advies + akkoord eigenaar):** `MODELLEN` in
  categorizer.js: snel = Haiku 4.5 (inbox-indeling, systeemcheck — ongewijzigd),
  analyse = Sonnet 5 (statusscan/nachtscan, assistent, dagcheck, klantsamenvatting,
  weekcontrole, conversie, verkeer/filterregels), opus55 = **Opus 5.5** (dagoverzicht
  én ochtendbriefing-duiding). Concept-antwoord (Snel antwoord) Haiku → **Sonnet 5**
  (env ANTHROPIC_REPLY_MODEL); ochtendbriefing env ANTHROPIC_BRIEFING_MODEL; de
  assistent-knop "Opus" blijft claude-opus-5. `effortVoor(model, level)`: Sonnet 5/
  Opus 5/5.5 denken standaard eerst na en dat telt mee voor max_tokens — korte teksten
  (briefing 300, conversie 600, concept 700 tokens) konden daardoor afgekapt worden;
  nu effort 'low' + limiet 2000. Haiku krijgt géén effort (400). Dagoverzicht: effort
  'medium', max_tokens 16000, eigen time-out 240 s. Instelling aiOverviewModel:
  standaard nu 'opus' (= Opus 5.5), 'standaard' = Sonnet 5; eenmalige migratie
  _aiModelV2 zet hem op Opus 5.5. DAGOVERZICHT VERHUISD naar automations.js
  `haalDagoverzicht({refresh})` (route GET /api/day-overview is nu dun) zodat de
  OCHTENDBRIEFING hem gebruikt: nieuw blok "UIT WHATSAPP & E-MAIL" (kop, max 3
  "Antwoord nodig" met kanaal/[URGENT], max 2 risico's, max 2 kansen), dat blok gaat
  ook mee in de feiten voor de Opus-duiding, en het dagoverzicht staat daarna meteen
  klaar op Start (cache). Faalt de AI, dan gaat de briefing gewoon zonder dit blok uit.
  KOSTENTELLER (usage.js) op actuele prijzen: Haiku $1/$5, Sonnet 5 $2/$10 (was 3/15),
  Opus 5 $5/$25 (was 15/75), Opus 5.5 $4/$20 als eigen regel (tier opus55, label in
  perModel). TERUGVAL (zelfde dag, na klacht eigenaar "je laat het liggen"): Opus 5.5 is
  nieuw en kon niet live getest worden (geen API-sleutel in de ontwikkelomgeving) →
  `vraagMetTerugval(apiKey, model, bouwBody)` in categorizer.js loopt de `modelKetting`
  af (Opus 5.5 → Opus 5 → Sonnet 5) bij 404, 400 over model/parameter, netwerkfout of
  aanhoudende overbelasting (3 pogingen); een 400 over ons eigen verzoek valt bewust
  NIET terug. Logboekregel "AI-terugval"; dagoverzicht-payload draagt terugvalVan en
  Start toont "Opus 5 (i.p.v. Opus 5.5)". Gebruikt door dagoverzicht + ochtendbriefing.
  MODELTEST: knop "Test AI-modellen" in Instellingen → AI → POST /api/ai/modeltest
  (admin; testAiModellen: één vraag van <1 cent per model, zonder terugval) → tabel
  "werkt ✓ / werkt niet + welke terugval". Test: test/ai-modellen-test.mjs (32, zonder
  server, fetch onderschept — géén echte AI-kosten) + browser (+1).
  HAIKU 5.5 (12 okt 2026, wens eigenaar "verander naar de nieuwste Haiku"): MODELLEN.snel =
  `claude-haiku-5-5` (inbox-indeling + systeemcheck), MODELLEN.haikuOud = Haiku 4.5 =
  vangnet. Haiku 5.5 DENKT standaard (effort default 'medium', telt mee voor max_tokens),
  weigert temperature/top_p/top_k ≠ standaard, voorgevuld antwoord en budget_tokens (400)
  en kan een veiligheids-weigering geven (stop_reason 'refusal', géén server-fallback).
  Daarom: effortVoor kent haiku-5 (effort 'low'), classifyWithClaude limiet 2000 (was
  600), loopt via vraagMetTerugval (modelKetting haiku-5 → Haiku 4.5 bij 404/400-model/
  overbelasting) én probeert bij refusal of geen JSON één keer Haiku 4.5; pas als ook dat
  faalt de regels. Antwoord gelezen op type (denkblok vooraan is normaal). Logboekregel
  "AI-terugval" hooguit 1×/uur per modelpaar (meldTerugval). Kostenteller tier haiku55
  $0,10/$0,50 (prompts ≤100K; daarboven $0,50/$2,50 — inbox blijft ruim eronder). health.js
  pingt hetzelfde model (effort low, max_tokens 64). Modeltest toont "Haiku 5.5" + terugval
  "Haiku 4.5". Test: ai-modellen-test 49 (+13). LET OP: staat in Render ANTHROPIC_MODEL
  gezet, dan wint die (modeltest laat zien welk model écht draait).
  SONNET 5.5 (12 okt 2026, wens eigenaar): MODELLEN.analyse = `claude-sonnet-5-5`
  (statusscan/nachtscan, assistent, concept-antwoord, conversie, verkeer, filterregels,
  dagoverzicht-"standaard"), MODELLEN.sonnetOud = Sonnet 5 = vangnet; zelfde prijs ($2/$10,
  eigen kostenregel sonnet55). Geen enkele losse fetch meer naar de API: ALLE aanroepen in
  categorizer.js lopen via vraagMetTerugval (alleen roepModel praat met de API). Ketting:
  opus55 → opus5 → sonnet55 → sonnet5; opus5 → sonnet55 → sonnet5; sonnet55 → sonnet5;
  haiku55 → haiku45. NIEUW in vraagMetTerugval: een WEIGERING (stop_reason 'refusal', HTTP
  200 — Sonnet 5.5 weigert in 5 categorieën) gaat naar het volgende model in de ketting
  (eigen retry, élke categorie; bewust geen server-side `fallbacks`-beta: die herhaalt
  alleen cyber/frontier_llm); weigert het laatste model ook, dan komt de lege uitkomst bij
  de aanroeper (die heeft al een nette terugval). Statusscan nu effort 'high' expliciet +
  time-out 240 s; verkeer analyseren effort 'medium' + limiet 12000 (was 4000 zonder
  effort → kon afkappen); filterregels limiet 8000. Antwoorden overal gelezen op type
  ('text'). Sonnet 5.5-valkuilen die wij NIET gebruiken (gecontroleerd): thinking
  'disabled' (400), geforceerde tool_choice (400), temperature/prefill. Test:
  ai-modellen-test 58 (+9).
  FACTUUR/OFFERTE ZONDER INTERNE TITEL (12 okt 2026, wens eigenaar "het kopje Betreft moet
  weg"): de PDF-regel "Betreft: <opdrachttitel>" is weg (de titel is een interne werknaam),
  en de begeleidende mail noemt hem ook niet meer ("factuur X voor de uitgevoerde
  werkzaamheden." / "onze offerte X."). Reparatielocatie blijft. Test: factuur-test leest
  de PDF-tekst uit (streams uitpakken + hex decoderen) — 69; betaald-keuze 48.
- **Facturen VASTPINNEN + teller max. 2 maanden (16 okt 2026, wens eigenaar):** beheerder en
  assistente kunnen een factuur/offerte vastpinnen (knop "Vastpinnen"/"Losmaken" in de
  Facturen-lijst én in het geopende venster; monteur niet → 403). Vastpinnen vraagt een
  OPTIONELE reden (vraagTekst, max 140 tekens). POST /api/invoices/:id/pin {pin:true,
  notitie?} | {pin:false} → `inv.vastgepind = {at, door, notitie}` (reden bijwerken houdt at/
  door), logboekregel. Alleen een markering: mag ook op een vergrendelde factuur; een KOPIE
  neemt de pin niet mee. Scherm: vastgepinde staan BOVENAAN (laatst vastgepind eerst; rest
  houdt de gewone volgorde), blauwe rand + kopregel "Vastgepind: <reden> — wie, wanneer",
  filter "Vastgepind" + link "N vastgepind" in de teller. TELLER: "Openstaand (laatste 2
  mnd)" en "N verlopen" tellen alleen open facturen (status verzonden) waarvan de datum in
  de lijst (sentAt, anders createdAt) ≤ 2 kalendermaanden oud is; de oudere staan apart
  ("Niet meegeteld: N open facturen ouder dan 2 maanden (€…)", klik → filter "Open, ouder
  dan 2 mnd"). Het filter "Verlopen" volgt dezelfde grens. Betaald/Totaal ongewijzigd.
  Tests: rollen-test 67 (+11), browser 277 (+15, o.a. nagebootste lijst voor de teller).
- **FACTUUR AFSCHRIJVEN / ONINBAAR (16 okt 2026, keuze A eigenaar):** status 'oninbaar' voor
  facturen (POST /api/invoices/:id/status {status:'oninbaar', reden?}; alleen kantoor, alleen
  vanuit 'verzonden'; terug naar 'verzonden' of 'betaald', concept kan niet). inv.oninbaar
  {at, door, reden}; bij terugzetten inv.oninbaarGeweest. Telt niet als openstaand/verlopen,
  geen herinneringen (sendInvoiceReminder eist verzonden), geen omzet (omzetVan → 0, ook niet
  via het prijsveld); versturen (mail/WhatsApp) geeft 400 "eerst terug naar open". Scherm:
  knop "Afschrijven" in de editor (verzonden) en op oude open rijen (> 2 mnd), "Alle N
  afschrijven" in filter "Open, ouder dan 2 mnd" (schrijfFacturenAf, vraagTekst met reden),
  "Terug naar open"/"✓ Toch betaald", filter "Afgeschreven", teller "Niet meegeteld: … · N
  afgeschreven". Tests: rollen-test (+9), browser (+9).
- **Nieuwe offerte/factuur bij een bestaande (afgeronde) klant — ook voor monteurs (26 okt 2026,
  wens eigenaar):** de knoppen Factuur/Offerte op een opdracht openden ALTIJD het éne
  gekoppelde document (order.invoiceId) — bij een afgeronde klus de betaalde factuur, en
  "Offerte" opende zelfs die factuur; een nieuwe maken kon daar niet. Nu: GET
  /api/orders/:id/invoice geeft `documenten` mee (documentenVanKlant: alle facturen/offertes
  van de klant die deze gebruiker mag zien via canTouchInvoice — monteur dus alleen eigen
  kaarten + zelf gemaakte, nooit kantoor-losse; max 30, nieuwste eerst, met bijDezeOpdracht/
  vergrendeld). openInvoiceModal → `documentKiezen()`: meteen de editor bij nog geen document
  of een lopende opdracht met een bewerkbaar document van hetzelfde soort; anders (afgeronde/
  geannuleerde opdracht, ander soort, betaald+verstuurd/goedgekeurd/afgekeurd/afgeschreven)
  het keuzevenster `kiesDocument()` ([data-dockeuze]): lijst (tik = openen/wijzigen; vergrendeld
  → "wijzigen via Kopieer"), "+ Nieuwe offerte/factuur" en — bij een gekoppelde offerte en de
  knop Factuur — "Factuur maken van offerte X" (copy type factuur, blijft gekoppeld). Een
  NIEUW document uit het venster is LOS (POST /api/invoices zonder orderId): de oude opdracht
  blijft ongemoeid (status, DRS-fee, offerte-opvolging), de maker ziet hem via createdById.
  Monteur mocht dit server-side al (klanten van eigen opdrachten, ook afgeronde/ingeklapte).
  "+ Factuur/+ Offerte" op Facturen: klanten op recentheid (lastOrder.at), regel "Laatste
  opdracht: …", zoeken ook op adres/plaats (searchPlaces), monteur zonder klanten-recht ziet
  geen "nieuwe klant"-blok meer (gaf 403). Editor: "Regels → prijslijst/pakket" alleen met
  recht settings (route eist dat; gaf monteur/assistente een foutmelding). CIJFERS: betaalde
  LOSSE factuur die een monteur zelf maakte telt bij die monteur (finance.js collect…: maker =
  createdById → user.monteurId; was "geen monteur" → uitbetaling klopte niet). Tests:
  rollen-test 86 (+10), browser 325 (+7).
- **Afgerond/Geannuleerd klapten na zondag niet meer in (30 okt 2026, screenshot eigenaar:
  47 geannuleerd op het bord):** OORZAAK: "Kolommen opslaan" (Instellingen → Werkwijze)
  stuurde alleen sleutel/naam/kleur, en sanitizeStatuses maakte daarvan `secondary:false`
  voor ÉLKE kolom; runWeeklyArchive klapt afgehandelde kolommen alleen in via dat vinkje
  (isSecondaryStatus) → sindsdien bleven Afgerond en Geannuleerd staan (de afspraak-kolom
  klapte wél in), en op de pc verdween de tweede rij "Afgehandeld". FIX: (1) isSecondaryStatus
  (archive.js) telt 'afgerond'/'geannuleerd' ALTIJD als afgehandeld; (2) sanitizeStatuses(input,
  vorige) behoudt secondary/noteRequired die het scherm niet meestuurt (PATCH /api/settings geeft
  getStatuses() mee; nieuwe kolom met sleutel afgerond/geannuleerd = afgehandeld); het scherm
  stuurt ze nu ook mee (row.dataset.secondary/noteRequired); (3) eenmalig herstel bij het
  opstarten (ensureSettings, settings.statusesSecondaryV3); (4) eenmalige INHAALSLAG
  archiefInhaalslag() (settings._archiefInhaalV1, in de uurlijkse tick vóór runWeeklyArchive):
  afgehandelde opdrachten uit een al afgesloten week (datum = completedAt/cancelledAt/
  statusSince/updatedAt/createdAt) gaan in de bundel van HUN EIGEN week (archivedWeek.inhaal);
  wat in de lopende week is afgehandeld blijft staan tot zondag. Browsertest vindt Chromium nu
  zelf (/opt/pw-browsers/chromium of CHROME_PATH). Tests: drs-rapport-test 141 (+7), browser
  326 (+1).
- **DRS-RAPPORT + AUDIT DRS-TELLING (16 okt 2026, casus 4879 NB Etten-Leur / North Ridge BV
  op di 13-10 én do 15-10 als afgerond gemeld → twee keer betalen):** elke afgeronde DRS-opdracht
  kost een fee; DRS factureert op ons dagrapport in de groep. server/drs-rapport.js:
  (1) `order.drsGemeld = {afgerond|geannuleerd|offerte|afspraak: {at, datum, door, via
  ('crm'|'groep'|'handmatig'|'aangenomen'), rapportId, regel}}` — gezet via markeerGemeld;
  een al als AFGEROND gemelde opdracht wordt geweigerd (409 + conflicten) tenzij force. Nooit
  gewist bij statuswissel; gaat mee bij samenvoegen (vroegste datum wint). (2) Knop
  **DRS-rapport** op het bord (#drsReportBtn, badge = pulse.drsTeMelden) → venster
  (openDrsRapport): alleen DRS-opdrachten die nog niet gemeld zijn (30 dagen, óók ingeklapte
  weken), per kopje, regel = "postcode plaats — klantnaam" (wens DRS; bewerkbaar), reden bij
  geannuleerd uit de notitie (zonder telefoonnummers), kop "*Donderdag 15-10*", ouder dan 2
  dagen apart en standaard uit ("was al gemeld"-knop), waarschuwingen (geen postcode,
  postcode uit klantrecord, naam ontbreekt, al gemeld op een andere opdracht met dezelfde
  postcode, 2× in dit rapport), voorbeeldtekst, **Kopieer rapport** → "Geplaatst — vink af"
  (POST /api/drs-rapport/markeer via 'crm'), geschiedenis + **maandtelling** voor de controle
  van de DRS-factuur, dubbel-alarmen met "Afgehandeld". BEWUST GEEN rechtstreeks posten door
  het CRM (eerdere beslissing eigenaar + whatsapp-web.js kan falen NÁ bezorgen → dubbel).
  (3) VANGNET: verwerkEigenDrsRapport (aangeroepen in pipeline na messages.push én in het
  inhoud-dedup-pad voor een identieke herhaling) leest ons rapport uit de DRS-groep
  (leesRapport: kop-datum, kopjes ook met emoji/"Afgeronde opdrachten:"/"Afgerond —", postcode
  overal in de regel, onbekend kopje sluit af; lijktDrsRapport: kopje + postcode en géén
  Naam:/Adres:/Telefoon:-velden) → vinkt af (via 'groep'), en alarmeert (push kantoor + logboek
  + settings._drsAlarmen) bij: al eerder als afgerond gemeld, twee keer in één rapport, vandaag
  al in een ander groepsbericht, identiek rapport nogmaals, tweede kaart op hetzelfde adres
  (≤14 d, "mogelijk dubbel"), prullenbak-kaart al gemeld. Oude kop (> 1 dag vóór plaatsen) →
  de dag van plaatsen telt (kopDatum bewaard). Twee klussen op één postcode: de naam in de
  regel kiest. ALLEEN van ons (afzenderVanOns: naam bevat "key service"/"keyservice", namen
  van kantoor-accounts of settings.drsRapport.afzenders) — lijstjes van DRS-medewerkers worden
  alleen ter info bewaard. Alleen als whatsappOrderGroups niet leeg is. Idempotent per bericht
  (bronId). (4) Eenmalige start (_drsGemeldV1): rapporten van 60 dagen uit de groep inlezen
  (stil, dubbels als 'terugkijken'-alarm), DRS-opdrachten > 7 dagen als 'aangenomen'.
  (5) Avondherinnering (settings.drsRapport.herinnering, standaard AAN, uur 21 NL, 1×/dag,
  alleen als er iets open staat) → push naar /?drsrapport=1. (6) Kaart-chip "DRS gemeld di 13-10"
  / "DRS: nog melden" (withRelations.drsCat), bordfilter "DRS: nog te melden" (src:drsmelden,
  ook in /api/archives/zoek), regel + vinkje in de opdracht (POST /api/orders/:id/drs-gemeld),
  statusscan-knop "✓ Gemeld aan DRS" en needsDrsUpdate laat al gemelde weg. Instellingen →
  Werkwijze → DRS-rapport (admin: standaard-kopjes, herinnering, uur, namen) via POST
  /api/drs-rapport/instellingen. Routes (admin+assistent): GET /api/drs-rapport, GET
  /api/drs-rapport/maand, POST …/markeer, …/ongedaan, …/alarm/:id/afgehandeld.
  ÉÉN DRS-REGEL (isDrsOrder in drs-rapport.js): bron met "DRS" wint, anders herkomstgroep
  (opdracht-groep), anders bron met "groep"; gebruikt door bord-chip/filter (withRelations),
  dispatch, terugkoppeling, agenda, statusscan, archiefzoek én finance (isDrsOpdracht).
  AUDIT-FIXES (4 Opus-agents + 2 controleurs per bevinding): weekelijks inklappen vergelijkt op
  NL-kalenderdag (zondag-afspraak bleef een week extra in Afgerond), "afspraak later" geldt
  alleen voor de afspraak-kolom, afspraak zonder datum klapt niet in, na het weekeinde
  afgerond hoort bij de nieuwe week, inklappen hoogt updatedAt niet meer op; status wijzigen
  van een ingeklapte opdracht → terug op het bord; handmatig Inklappen alleen zichtbare én
  afgehandelde (of afspraak ≤ vandaag), open blijft staan; weekBounds/amsMidnightMs
  zomer-/wintertijd-vast (week.js, klokwissel 25 okt); completedAt/cancelledAt/statusSince ook
  bij aanmaken, weekrapport-geannuleerd op cancelledAt; handmatige opdracht krijgt intake;
  DRS-fee teruggedraaid bij heropenen en prullenbak (removeAutoFeeForOrder), bij samenvoegen
  overgezet (herkoppelDrsFee) en afgerond gaat mee naar de hoofdkaart, DRS-herkomst gaat mee;
  snelknop "Fee per opdracht" weg als de autosync fees boekt; terugkoppeling stuurt "Afgerond"
  nooit twee keer; "Plak opdracht" geeft 409 als dezelfde klant (telefoon) / hetzelfde adres
  al een opdracht (30 d) of inbox-bericht (7 d) heeft (force = bewust); een DRS-groepsbericht
  van een klant/adres met een recent AFGESLOTEN DRS-opdracht wordt niet automatisch goedgekeurd
  (review.autoOvergeslagen + mogelijkDubbel; open kaarten volgen Regel 1 ongewijzigd);
  een-regel-rapport in de opdracht-groep = eigen rapport (geen kaart, geen "onvolledig").
  DRS PER E-MAIL (eigenaar vroeg DRS 16 okt om opdrachten óók te mailen): settings.drsRapport.
  emailAfzenders (adres of domein, Instellingen → DRS-rapport) → isDrsEmailAfzender → review.
  drsBron → bij goedkeuren bron "DRS e-mail" (= DRS: rapport, fee, dispatch onlyDrs). Losse
  e-mails blijven handmatig goedkeuren (Regel 4 ongewijzigd). ZODRA DRS MAILT: het adres invullen.
  Statusscan: voorstel "→ afgerond" voor een DRS-opdracht op een adres dat ≤45 d al als afgerond
  is gemeld krijgt een waarschuwing en gaat NIET mee in "Alles toepassen" (alAfgerondGemeldOpAdres).
  Lege whatsappOrderGroups = geen enkele groep is DRS (isDrsOrder).
  REVIEWRONDE (5 Opus-reviewers + 2 controleurs per bevinding) — gefixt: vangnet koppelt een
  regel eerst aan een kaart die al met de datum van dit rapport gemeld is (CRM eerst
  afgevinkt) en vinkt nooit een andere open kaart op hetzelfde adres af; open kaart met een
  andere status alleen als er op dat adres niets gemeld is; "alles al gemeld" pakt de NIEUWSTE
  melding met venster 45 d ('aangenomen' geeft nooit alarm); zelfde postcode 2× in één rapport
  (ook met "Onbekende klant") = dubbel; kopdatum in de toekomst → dag van plaatsen; kop
  teruggezet in het CRM telt als zelfde rapport zolang die regel nog nooit in de groep stond;
  info-lijstjes van andere afzenders tellen nooit mee; herhaling alleen als het eerdere
  exemplaar óók in een opdracht-groep stond; afzender-poort op HELE woorden ("Ali" ≠
  "Natalie"), los woord "DRS" = niet van ons; kaarten die ná het rapport zijn aangemaakt tellen
  niet (eenmalige start); /markeer: zelfde dag = geen conflict (antwoord alGemeld, scherm zegt
  "al uit de groep gelezen"), datum nooit in de toekomst, max 14 d terug; DRS-mail blijft "DRS
  e-mail" ook als het inbox-scherm "Keyservice e-mail" meestuurt (+ voorgeselecteerd);
  complete DRS-opdracht met kopje "Offerte:/Afspraak:" wordt nooit als eigen rapport
  weggezet (alleen van ons óf geen complete opdracht; meer label-uitsluitingen);
  samenvoegen terugdraaien via de prullenbak zet status/vinkjes/fee/herkomst terug
  (bron.samengevoegdIn); removeAutoFeeForOrder laat een bewuste grafsteen staan;
  statusscan-resultaat laat al gemelde opdrachten weg bij het lezen; DRS-venster bewaart
  vinkjes en aangepaste regels bij herladen, overschrijft geen ander venster, kopiëren mislukt
  → tekst geselecteerd + "Geplaatst" blijft; plakken door monteur toont geen andermans
  opdracht/inbox; dispatch nooit terug naar de groep waar de opdracht vandaan kwam; goedkeuren
  direct als afgerond zet completedAt; omzet kiest een betaalde factuur boven een afgeschreven;
  afgeschreven factuur zonder verstuurknoppen, "Toch betaald" alleen kantoor.
  Tests: test/drs-rapport-test.mjs (119, PORT=3145, deels zonder server), scenarios 123
  (plakken: tweede keer 409, force zonder dubbele klant), browser 304.
  OFFERTE + AFSPRAKEN STANDAARD (24 okt 2026, wens eigenaar "ook in de tabbladen offerte
  verzonden en afspraak ingepland"): DEFAULT_DRS_RAPPORT.kopjes = alle vier; label op het bord,
  regel in de opdracht, rapport, teller op de knop, filter "DRS: nog te melden" en avond-
  herinnering volgen allemaal de kopjes. Eenmalige migratie drsKopjesMigratie
  (settings._drsKopjesV2, bij boot ná drsStartMigratie): opgeslagen kopjes krijgen offerte +
  afspraak erbij (latere keuze van de beheerder blijft daarna staan); DRS-opdrachten die al
  > 7 dagen in die kolom staan → 'aangenomen' (zelfde regel als de start, helper
  neemAanAlsGemeld). BUG GEFIXT: GET /api/settings gaf `drsRapport` niet mee → de kaart in
  Instellingen toonde altijd de standaard en een tweede keer opslaan wiste de e-mailadressen
  van DRS, de namen en de kopjes. Keuze per toestel in het venster: localStorage
  ksDrsKopjesV2 (oude ksDrsKopjes wordt genegeerd en opgeruimd). Zinnen over één opdracht
  zeggen "als Afspraak" (DRS_KOPJE_EEN). Demo-opdracht uit seed.js (DRS, Afspraak ingepland)
  telt in een verse test-DB nu mee → drs-rapport-test vinkt die eerst af. Tests:
  drs-rapport-test 134 (+15), browser 318 (+7).
- **Offerte-opvolging stopt bij geannuleerd + weekrapport-omzet uit facturen (26 sep 2026):**
  (1) KLACHT "geannuleerde klanten krijgen alsnog een vervolg": runQuoteFollowups keek
  alleen naar de OFFERTE (status 'verzonden'), nooit naar de OPDRACHT. Nu
  `offerteOpvolgingBlokkade(inv, {handmatig})` in invoices.js: AUTOMATISCH geblokkeerd
  bij opdracht geannuleerd / afgerond / in de prullenbak / verdwenen, afspraak
  ingepland (status of toekomstige appointmentAt) en klant reageerde ná de offerte
  (order.lastCustomerReplyAt > quoteFollowupAt||sentAt). De HANDMATIGE knop
  "Herinnering" mag ALTIJD zolang de offerte op 'verzonden' staat — ook bij een
  geannuleerde opdracht (wens eigenaar 26 sep: "handmatige herinneringen moeten
  blijven kunnen"). sendQuoteFollowup controleert zelf (route geeft handmatig:true). `trekOpvolgingenIn(orderId, reden)`: klaarstaande outbox-items
  met by 'offerte-opvolging'/'follow-up' → failed "ingetrokken: …" bij PATCH-status
  geannuleerd/afgerond en bij DELETE (prullenbak); andere berichten (afspraak e.d.)
  blijven staan; logboek "opvolg-bericht ingetrokken". followup.js slaat ook deletedAt
  over. runQuoteFollowups is nu geëxporteerd (test). (2) KLACHT "omzet Youssef €0 bij 13
  afgerond": het weekrapport (GET /api/report/week) telde ALLEEN het prijsveld, nooit
  facturen. Nu `omzetVan(o, factuurPerOpdracht())` uit conversie.js (factuur excl. btw,
  niet-concept, voorkeur order.invoiceId; anders prijsveld via `leesPrijs` — de oude
  conversie-lezer maakte van "1.250,50" niets); perMonteur.zonderBedrag + totaal
  zonderBedrag → UI "X zonder bedrag" + voetregel. Tests: mail-test 75 (+13), factuur-
  test 62 (+5), conversie-test 41 (+3).
  KLANTBREED + NOOIT 'S NACHTS (8 okt 2026, casus Erik Kaper OFF-2026-0062: al ingepland,
  toch meerdere automatische "Nog vragen over offerte…"-mails, o.a. om 02:28): (1) de
  blokkade keek ALLEEN naar de gekoppelde opdracht — een LOSSE offerte (`!inv.orderId`)
  had géén enkele controle, en een afspraak op een ANDERE opdracht van dezelfde klant werd
  niet gezien. Nu `klantIsAlVerder()` (invoices.js): alle opdrachten van de klant (zelfde
  klantrecord óf zelfde e-mail/telefoon, ook intake; dubbele klantrecords tellen mee) →
  blokkeren bij afspraak-status, afspraak in de toekomst of ná de offerte, afgerond ná de
  offerte, klantreactie ná de offerte; óók een factuur voor de klant ná de offerte en elk
  binnengekomen bericht (mail/app) van de klant ná de offerte. Geannuleerde opdrachten
  tellen niet. Gebruikt door offerteOpvolgingBlokkade (automatisch; handmatige knop blijft
  altijd mogen) én de kanban-follow-up (followup.js, offerte- en geen-reactie-geval).
  (2) TIJDVENSTER: server/tijdvenster.js (klantvriendelijkMoment = 09:00–19:59 NL, nlDag);
  offerte-opvolging, betaalherinnering, kanban-follow-up en automatisch review-verzoek
  versturen alleen overdag; de "1× per dag"-sleutel is de NEDERLANDSE dag (was UTC →
  eerste ronde na middernacht UTC = 02:00 NL). Runners accepteren `{altijd:true}` (tests).
  Test: mail-test 98 (+15).
  ÉÉN HERINNERING (8 okt 2026, eigenaar: "het was toch de bedoeling dat een klant maar 1
  keer een opvolgmail krijgt en niet constant"): de offerte-opvolging bij Facturen stond op
  max. 2 per offerte (+ herhaling elke 5 dagen) en telde PER offerte (klant met meerdere
  offertes kreeg er meerdere). Nu: OFFERTE_OPVOLGING_MAX = 1 (vast; quoteFollowupMax in
  settings wordt altijd 1, veld "Max. aantal" weg uit Instellingen → Facturen, uitleg
  #is-quote-uitleg) + KLANTBREDE RUST: klantKreegAlOpvolging() — kreeg de klant (zelfde
  record/e-mail/telefoon) in de laatste 30 dagen al een offerte-herinnering (ook handmatig,
  inv.quoteFollowupAt) of een bord-follow-up (order.followUpAt, ook op een andere
  opdracht), dan geen automatische herinnering; geldt in offerteOpvolgingBlokkade én
  followup.js. Na 30 dagen mag een NIEUWE offerte weer één keer. Handmatige knop blijft
  altijd mogen. Tests: mail-test 104 (+6), browser (+2: veld weg + opslaan werkt).
- **Foto's naar de monteur (28 sep 2026, klacht "het CRM stuurt geen foto's meer mee"):**
  oorzaak zat in de bridge (zie BRIDGE v10). CRM-kant: (1) FOTOLINK in het
  opdrachtbericht — `Foto's (N): <APP_URL>/fotos/<orderId>/<sig>` (fotoSig =
  HMAC(LINK_SECRET, 'fotos:'+id), 24 hex; geen login, zelfde principe als /bon): pagina
  met ÁLLE foto's/video's/bestanden van de kaart (monteurBijlagen: NOOIT de werkbon-
  handtekening; alleen bestaande bestanden via ondertekende /uploads-links), noindex +
  strikte CSP + no-store, 404 bij verkeerde handtekening of kaart in de prullenbak.
  Werkt ook als bijlagen versturen stuk is, bij >6 foto's, video's en later
  binnengekomen foto's. ALLEEN bij bridge v10+ (bridgeKanFotoLink; oudere bridges halen
  een link-voorbeeld op dat de hele tekst kan laten mislukken) — anders de oude regel
  "(N foto's/bestanden in het dashboard)". (2) Verstuur-venster: foto's staan standaard
  AAN (eerste 6), knop geen/alles, een 7e aanvinken kan niet (toast), waarschuwing "Al
  verstuurd naar X" bij opnieuw versturen (casus: opdracht 2× in de groep). (3) Kaart
  toont "N foto's ✓" of opvallend "foto's: X van N aangekomen" (fotoStatusHTML, uit
  order.sentToMonteur.fotos) + logboekregel bij mislukte bijlagen. (4)
  order.sentToMonteur.outboxId: alleen het dispatch-item zet de verstuurstatus (een
  mislukt onderweg-appje op dezelfde kaart maakte de dispatch voorheen "mislukt").
  Automatische dispatch stuurt bewust nog steeds GEEN bijlagen mee (alleen de link).
  Tests: test/bridge-mediafix-test.mjs (26, zonder server — o.a. gedrag vóór/na de
  reparatie met een nagebootst media-model), klanten-test (65, +20), browser (177, +10).
- **AUDIT SCHOKKERIGHEID (28 sep – 2 okt 2026, klacht eigenaar "knoppen schuiven mee +
  schokkerigheid eruit"):** 5 audit-agents (pc-browser, mobiel-browser, schermcode,
  functies, server) + controleurs; bevindingen in scratchpad/audit.json. Gefixt:
  OPDRACHT-VENSTER: knoppenblok niet meer sticky; #f-save stuurt alleen GEWIJZIGDE velden
  + `basis` (waarde die het venster zag) → PATCH /api/orders/:id geeft per veld 409 met
  `huidig` als een collega datzelfde veld wijzigde ("blijven" neemt huidig over, tweede
  Opslaan overschrijft bewust); klantvelden tonen order.intake (WET 3) en alleen
  gewijzigde intake-velden worden samengevoegd (monteur ziet/wijzigt het klantrecord);
  `eenKeer(btn, fn)` tegen dubbelklik (opslaan, goedkeuren, facturen, versturen, taken);
  Esc/klik-ernaast/omlaag-vegen vragen eerst bij onopgeslagen invoer
  (sluitDoorGebruiker); Escape na vraagTekst hersteld; vervolgvenster opent bovenaan;
  GET /api/orders/:id + openOrderVers (geen 18 MB-lijst meer om één opdracht te openen).
  LIVE/START: app begint op Start en ververst die live; Start heeft een vast skelet en
  vervangt alleen gewijzigde blokken (zoekveld blijft, CLS 0,1–0,49 → ~0); verversen gaat
  door bij focus in een keuzelijst; pauze bij verborgen tabblad; inbox 'Toon meer' blijft;
  mobiel bord springt niet meer naar boven; na een deploy hetzelfde scherm terug.
  BORD: per kaart bijwerken (bindBoardEvents, gedelegeerd) i.p.v. volledige herbouw
  (60–130 ms → 8–18 ms; 7 → 0 herbouwen), geen pop-in/hover-trillen, slepen zonder
  naijlen of dubbel tekenen; html{scrollbar-gutter:stable}; scrollen boven het gesprek
  loopt door; plakkende tabbladen werken (.content overflow-x:clip); toasts in beeld.
  SERVER: gzip (server/compressie.js), uploads zonder event-loop-blokkade
  (server/upload-body.js, POST /api/orders/:id/attachments/raw), schrijfronde in
  stukjes met pauzes (db.js; tijdens fase 1 aangeraakte lijsten gaan mee in fase 2),
  compactere back-ups, noodOpruimronde i.p.v. elke 5 min een volle back-up bij een
  bijna volle schijf, facturenlijst zonder handtekening-afbeeldingen, zoekbalk en
  Berichten-lijst sneller, sw.js alleen nog voor wat hij echt cachet. 'Nog te
  factureren' telt alleen een echte factuur (geen offerte/lege €0 zonder regels).
  NIET gedaan (keuze eigenaar): kaartvolgorde "laatst bijgewerkt", factuur-knop opent
  offerte, smallere/lagere kaarten, Opslaan bovenin, thumbnails, langere back-ups.
- **Snel antwoord via WhatsApp (2 okt 2026, keuze 5 van de eigenaar):** knop "Via
  WhatsApp" + veld "WhatsApp-nummer" (vooraf: intake-nummer, anders klantrecord) in
  openReplyModal. Vanuit een opdracht → POST /api/orders/:id/whatsapp-antwoord
  {text, phone?} (admin+assistent; monteur 403): outbox-item whatsapp_customer
  (__klant_dm__, orderId, threaded) via de GEWONE wachtrij (pauze/snelheidsrem/dubbel-
  filter gelden), WhatsApp-notitie op de kaart, Nieuw → In behandeling, klantreactie-
  badge weg — zelfde gevolgen als een e-mailantwoord. Zonder opdracht (inbox) → de
  bestaande /api/chats/nummer/:phone/send. Alleen het getypte antwoord gaat mee (geen
  e-mailhandtekening/citaat); de e-mailknop heet nu "Per e-mail". Tests: chat-test 78
  (+7), browser 233 (+3).
  Tests: browser 230, audit 79, opslag 40, klanten 65 (+ alle overige groen).
- **Omzetcijfers doorgelicht (2 okt 2026, vraag eigenaar):** er zijn DRIE omzet-
  definities: (1) CIJFERS = boekingen (finance.js): elke factuur met status 'betaald'
  en totaal > 0 → omzet EXCL. btw op de betaaldatum, monteur = order.monteurId op het
  moment van boeken (losse factuur zonder opdracht = geen monteur) + handmatige
  boekingen; door standaard-betaald telt een factuur dus al zodra hij is aangemaakt,
  ook als hij nooit naar de klant ging. (2) WEEKRAPPORT op Start + (3) CONVERSIE-
  waarde = per AFGERONDE opdracht omzetVan() (één niet-concept factuur excl. btw,
  anders prijsveld). Twee bugs gefixt: een LEGE €0-factuur (geen regels) zette het
  prijsveld op €0 in weekrapport/conversie; weekrapport-"aanvragen" telde geklets en
  afgewezen berichten mee. Advies (niet gebouwd, keuze eigenaar): alleen verstuurde
  facturen tellen, "excl. btw" op de tegel, één definitie, offerte-conversie meten,
  DRS apart in conversie, weekrapport-"conversie" hernoemen. Test: conversie-test 42.
- **Website-formulieren bewaakt (6 okt 2026, eigenaar "het lijkt alsof FormSubmit niet
  werkt — dat moet werken!"):** elke site (keyservice247.nl, schuifpuiservice.com, alle
  stadssites via /assets/offerte.js) stuurt DUBBEL: rechtstreeks naar POST /api/ingest/form
  (mailbox 'website-direct') én via FormSubmit naar contact@keyservice247.nl (IMAP →
  ontdubbeld). Gecontroleerd 6 okt: sites bevatten beide endpoints, CORS/origin-check van
  /api/ingest/form werkt, formsubmit.co bereikbaar. Nieuw server/formulieren.js:
  FormSubmit-ACTIVATIEMAILS ("Activate FormSubmit on <site>", per nieuwe website nodig)
  worden in de IMAP-poller herkend (isFormSubmitActivatie) → link + site bewaard in
  settings._formSubmitActivaties (één keer per link) + push; vielen voorheen ongezien in
  "Geen aanvraag" (vermoedelijke oorzaak). pipeline website-dedup zet
  twin.formSubmitKopieAt / directOokAt. formulierStatus(): per website laatste directe lead
  + FormSubmit-kopie (30 d), "zonder kopie" (directe lead >6 u zonder FormSubmit-mail),
  gelezen mailboxen (IMAP_USER + IMAP_INGEST_ACCOUNTS, nooit wachtwoorden) en of
  contact@keyservice247.nl erbij zit. GET /api/formulieren/status + POST
  /api/formulieren/activatie/afgehandeld (admin+assistent). Scherm: kaart bovenaan
  Instellingen → Koppelingen (#formulierenKaart, knoppen Activeren/Gedaan) + balk op Start
  (#formulierAlarmBlok) bij open activatie of ongelezen FormSubmit-mailbox. Test:
  test/formulieren-test.mjs (14, zonder server) + browser 253.
  RONDE 2 (6 okt, screenshot eigenaar: CRM leest alleen crm@keyservice247.nl, FormSubmit
  mailt naar contact@ → reserve-route komt nooit binnen; directe route werkt): CRM klaar
  gemaakt om contact@ VEILIG te lezen zodra de eigenaar in Render IMAP_INGEST_ACCOUNTS
  aanvult (contact@keyservice247.nl:wachtwoord — kan alleen hij; geen Render-toegang):
  (a) FormSubmit-box standaard ALLEEN FormSubmit-mails (mailOverslaanInFormSubmitBox op de
  envelope; instelling settings.formSubmitBox.alleenFormulieren, schakelaar in de kaart);
  (b) GEZIEN-LIJST settings._imapGezien (40 d): ontdubbelde/overgeslagen mails worden niet
  elke ronde opnieuw opgehaald; (c) BUG GEFIXT in maybeSendAutoReply: een dubbele
  binnenkomst (result.duplicate) of een bericht met autoReplied krijgt nooit nog een
  bevestiging — voorheen gold alleen "max 1 per klant per uur", waardoor een herverwerkte
  FormSubmit-kopie de klant elk uur een bevestiging kon sturen; (d) mail-datum
  (verzondenOp) als referentie voor de website-dedup + `backlog` (mail >6 u oud): zelfde
  contact binnen 3 dagen = dubbel, anders TERUGGEVONDEN (message.teruggevonden, uitleg op
  het inbox-item, géén bevestiging/push per stuk, één samenvattende push per ronde);
  (e) eerste koppeling van contact@ kijkt eenmalig 30 dagen terug (settings.
  _fsBoxEersteScan) om aanvragen te vinden die de directe route misten (Render met
  persistente schijf = kort offline bij elke deploy); (f) FormSubmit-mail herkend op
  AFZENDER (niet tekstvorm), site ook uit "submitted your form on <url>"; (g) kaart
  mobielvriendelijk (lijst per website), exacte Render-stappen, "via doorsturen ✓" als er
  recent FormSubmit-mails binnenkomen. Test: formulieren-test 31 (o.a. nep-SMTP: nooit
  dubbele bevestiging; nagebootste contact@-mailbox via _processInboxVoorTest).
  6 okt 13:00: eigenaar koppelde contact@ in Render (IMAP_INGEST_ACCOUNTS) → "gekoppeld ✓",
  6 teruggevonden. Direct-route voor amersfoort/denhaag/almere.pages.dev live gecontroleerd
  (lege POST met hun Origin → 400 "Lege aanvraag" = toegestaan). "Zonder kopie" koppelt nu
  óók op klantnummer/e-mail (contactSleutels, ±1/+3 d) — de vlag bestond pas sinds 6 okt,
  oude paren telden ten onrechte. formulieren-test 32.
  BEVEILIGINGSUPDATES (6 okt): npm audit fix + nodemailer 6 → 10.0.15 (Node ≥20; Render draait
  22). Alleen xlsx (klantimport, alleen ingelogd) heeft nog geen fix. Alle tests groen.
  LET OP: npm install ruimt playwright-core op → `npm install --no-save playwright-core`.
  (Trustpilot-herinnering: afgehandeld 5–6 okt, zie hieronder.)
- **Trustpilot-uitnodiging, per klant zelf kiezen (5 okt 2026, wens eigenaar):** Trustpilot
  nodigt een klant uit als hun unieke adres (…@invite.trustpilot.com) in BCC staat van een
  mail aan die klant. settings.trustpilot {bcc, standaardAan, subject, body} (getTrustpilot/
  TRUSTPILOT_BCC_RE in settings.js; PATCH weigert een adres dat niet op
  @invite.trustpilot.com eindigt; Instellingen → Automatische berichten → kaart
  "Trustpilot-uitnodiging"). /api/me meta.trustpilot = {aan, standaardAan} (NOOIT het adres).
  NOOIT automatisch, alleen op keuze: (1) vinkje "Trustpilot-uitnodiging meesturen" in het
  betaald-venster bij een factuur PER E-MAIL (vraagBetaaldBijVersturen → uit.trustpilot →
  POST /api/invoices/:id/send {trustpilot:true}; offertes en WhatsApp nooit; standaard uit,
  "al uitgenodigd op …" zichtbaar); (2) knop "Trustpilot" op een AFGERONDE opdracht
  (kantoor) → POST /api/orders/:id/trustpilot = kort bedankmailtje ({naam}) aan intake-/
  klant-e-mail met BCC; al uitgenodigd → 409 tenzij force (scherm vraagt eerst); geen
  e-mail → 400 met uitleg. sendMail kreeg een `bcc`-parameter (alleen als meegegeven).
  markeerTrustpilot: customer.trustpilotUitgenodigdAt, order/inv.trustpilotAt, kaart-
  historie "Trustpilot-uitnodiging meegestuurd (BCC)" + logboek. Tests: betaald-keuze-test
  42 (nep-SMTP controleert de BCC in de envelop) + browser 251.
  KNOP OOK BIJ FACTUREN (6 okt 2026, eigenaar "ik zie alleen de oude Review-knop"): knop
  "Trustpilot" naast Review in de Facturen-lijst (.inv-tp) én in de geopende factuur (#inv-tp),
  bij een verstuurde of betaalde factuur, alleen kantoor en alleen met ingesteld adres
  (trustpilotKnopMag) → POST /api/invoices/:id/trustpilot (zelfde bedankmailtje + BCC, ook
  losse factuur; ontvanger intake → klant → sentTo; 409 al uitgenodigd tenzij force; offerte
  400); gedeelde schermfunctie stuurTrustpilotFactuur. BUG GEFIXT: de knop op de opdracht
  gaf "Cannot set properties of null (setting 'innerHTML')" NA een geslaagde verzending
  (ev.currentTarget is leeg na een await) — de mail ging wél weg. REGEL: knop vóór de await
  in een variabele vastpakken. Browser-test klikt nu echt (nagebootst serverantwoord).
  Tests: betaald-keuze 47, browser 258.
  BOUNCE-MELDING NAAR DE JUISTE MENSEN (7 okt 2026, casus losse offerte Daniel "E-mail
  niet aangekomen"): handleBounce zoekt nu óók de factuur/offerte die ≤7 d geleden naar het
  geweigerde adres ging (inv.sentTo) → inv.bounce {at,to,reden} → rood label "mail NIET
  aangekomen — adres controleren" in de Facturen-lijst (.inv-bounce; weg bij opnieuw
  versturen); melding noemt het document. Kantoor (beheerder + assistente) kreeg hem al
  (sendPush standaard = kantoor; de assistente moet wel Meldingen aan hebben op haar
  toestel). NIEUW: ook de MONTEUR van de klant (bounceMonteurDoel: monteur van de opdracht,
  anders de monteur die de losse factuur/offerte maakte). Monteur krijgt de betaald-vraag
  bij versturen gewoon (geen rolbeperking; browser-test logt als monteur in en verstuurt).
  Tests: mail-test 83, browser 259.
- **Zoeken in de ingeklapte agenda's (5 okt 2026, wens eigenaar):** de zoekbalk en het
  bron/monteur-filter op het bord keken alleen naar open kaarten. GET /api/archives/zoek
  ?q=(min 2)&mont=(src:drs|src:eigen|id)&kanaal= doorzoekt alle ingeklapte weken (zelfde
  velden als het bord + intake + gesprek, telefoon via matchPhone ook met +31), lichte
  regels per week, max 300 (`afgekapt`), monteur alleen eigen. Scherm: zoekInArchief() in
  renderArchives — weken met treffers open (`.archive-treffer`, "X van Y"), kop "N
  opdrachten gevonden voor …", klik → openOrderVers; leeg zoekveld = gewone weken terug
  (sleutel _archZoekGetoond voorkomt herladen bij elke pulse). Tests: audit-test 83,
  browser 246.
- **Adviezen 1-3 gebouwd (4 okt 2026, keuze eigenaar):** (1) een KOPIE van een factuur
  begint altijd als CONCEPT (copyInvoice → startStatus alsConcept:true) — als betaald telde
  een correctie-kopie dubbel als omzet; bij versturen kies je via de betaald-vraag.
  (2) ÉÉN OFFERTE-OPVOLGSYSTEEM: followup.js slaat een opdracht MET CRM-offerte over als
  invoiceSettings.autoQuoteFollowup aan staat (`offerteOpvolgingDoetHet`; die stuurt de
  PDF mee), en offerteOpvolgingBlokkade stopt als order.followUpAt ná de offerte ligt.
  Uitleg bij beide vinkjes in Instellingen. (3) ONVOLLEDIGE DRS-OPDRACHT: groepsbericht uit
  een opdracht-groep dat niet compleet is maar wél telefoon/postcode/straat+nummer of
  "Naam:/Adres:"-regels heeft → blijft Overige (geen kaart), krijgt
  `review.onvolledigeOpdracht`, push "Onvolledig DRS-bericht", chip "Onvolledige opdracht?
  Controleer", teller in de inbox-keuzelijst en een balk bovenaan Te controleren
  (#inboxOnvolledig, knop Bekijken → filter Overige); GET /api/reviews geeft `onvolledig`.
  Vaag gesprek zonder klantgegevens wordt niet gemarkeerd. Tests: scenarios 122, mail 78,
  factuur 65. Facturen gaan nooit tegelijk per e-mail én WhatsApp (gebruiker kiest één knop).
- **AUDIT 3 okt 2026 (7 vinders + 2 controleurs per bevinding, 95 agents; resultaat in
  scratchpad/audit2.json):** 20 bevestigd, gefixt: (1) BETAALTERMIJN: `inv.betaalStart`
  (betaalTermijnStart() in invoices.js) — gaat een al verstuurde factuur van betaald naar
  open (betaald-keuze "nee" of knop "Nog niet betaald"), dan begint de termijn nu (PDF-
  vervaldatum, dueAt in het overzicht, automatische herinnering) en remindCount = 0;
  herstelBetaaldKeuze zet het terug. (2) factuurVerzendingMislukt draait een eerder WEL
  bezorgde factuur/offerte niet meer terug (`item.vorigVerstuurd` op het outbox-item;
  alleen melding) en wordt nu ook aangeroepen bij /api/outbox/:id/done {ok:false} van een
  klant-item en bij een geweigerd Meta-sjabloon. (3) Eén offerte = één factuur: /copy
  type=factuur geeft een bestaande convertedInvoiceId terug (`bestaand:true`), zet hem
  anders; knop heet dan "→ Open factuur"; automatische offerte-opvolging stopt als er al
  een factuur is. (4) Rapportbedragen: "€1250" werd 125 — nieuwe regex + `bookedPlek`
  (oude sleutel met fout bedrag wordt nooit opnieuw voorgesteld). (5) isDrsOpdracht()
  in finance.js: geplakte DRS-opdracht (bron, geen originGroup) krijgt fee + categorie
  DRS. (6) completedAt = laatste keer afgerond, gewist bij heropenen. (7) followup.js:
  geen offerte-follow-up als de klant ná de offerte reageerde (lastCustomerReplyAt), er
  een afspraak staat of de offerte beslist/omgezet is. (8) Factuur-editor: statusknoppen,
  Herinnering, Goedgekeurd, Kopieer en Maak factuur slaan gewijzigde regels EERST op
  (bewaarEerst, met de bekende waarschuwing bij verstuurd). (9) Ontvangstbevestiging ook
  bij een automatisch goedgekeurde website-lead (klantInBehandelingBehalve met
  review.orderId). (10) Afspraakbevestiging/annulering/herinnering: oudere klaarstaande
  afspraakberichten van dezelfde opdracht worden ingetrokken (trekAfspraakberichtenIn) en
  gaan naar het intake-nummer/-adres (klantContact; ook onderweg-bericht). (11) Review-knop:
  alleen een echte datum in order.reviewRequested telt als "al gevraagd". (12) isDrsOrder
  zonder originGroup alleen nog bij bron /drs|groep/ (1-op-1 WhatsApp is geen DRS).
  (13) Groepsintake: strenge postcode (geen "2025 al"). Kleine verbeteringen: inbox-chip
  "Niet automatisch: …" (review.autoOvergeslagen), betaalde losse factuur heet "Losse
  factuur" bij Per bron, verwijderde monteur blijft zichtbaar in het filter, filteruitleg
  noemt monteurfilter, weekrapport-voetregel over het prijsveld. Tests: betaald-keuze 31,
  factuur 65, cijfers 20, scenarios 120, browser 243.
- **BETAALD-KEUZE BIJ VERSTUREN (3 okt 2026, wens eigenaar "facturen staan standaard op
  betaald, maar dat is niet altijd zo"):** elke verzending van een FACTUUR (editor
  "Versturen naar klant", "Via WhatsApp", "Verstuur opnieuw", Facturen-lijst "Opnieuw")
  opent eerst vraagBetaaldBijVersturen(): "Kan deze factuur als betaald worden
  verstuurd?" met "✓ Ja, is betaald" / "Nee, nog niet betaald" / Annuleren (huidige stand
  gemarkeerd, bedrag + kanaal + ontvanger, waarschuwing bij al eerder verstuurd).
  Vervangt bij facturen de oude confirm()-vragen; offertes ongewijzigd. Server: POST
  /api/invoices/:id/send en /send-whatsapp accepteren `betaald: true|false`
  (leesBetaaldKeuze/pasBetaaldKeuzeToe/herstelBetaaldKeuze/rondBetaaldKeuzeAf in
  index.js): keuze wordt VÓÓR PDF en tekst toegepast (true: status betaald + paidAt;
  false: betaald → verzonden, paidAt weg), bij een mislukte verzending teruggezet, na
  succes `inv.betaaldKeuze` + logboek en — van betaald naar open — de automatische
  omzet-boeking weg (removeAutoIncomeForInvoice). Zonder `betaald` (oude schermen) en bij
  offertes: oud gedrag. Assistente mag het (zelfde recht als "Nog niet betaald").
  Test: test/betaald-keuze-test.mjs (24; start zelf een nep-SMTP + server op PORT=3143)
  + browser 241 (+4). Taken-test rekent nu in NL-kalenderdagen (faalde 00–02 u NL).
- **Groepsgesprekken worden geen opdracht meer (2 okt 2026, klacht eigenaar: "vage
  gesprekken als kaart / als aanvulling aan oude opdracht"):** casussen "klant in
  Geertruidenberg … kostenoverzichtje?" (DRS-collega die iets vraagt) en ons eigen
  dagrapport "*Maandag 28-09* / *Afgrond:* / 4007 RS - Tiel / 7091 DV Dinxperlo" werden
  kaarten en gingen naar Youssef. Oorzaak: maybeIntakeAutoSend (trigger 'intake') keurde
  ELK relevant pending groepsbericht goed, en het rapport-kopje herkende geen *opmaak* of
  tikfout. Nu (pipeline.js): (1) GROEPSBERICHT = ALLEEN OPDRACHT ALS HIJ COMPLEET IS:
  telefoonnummer dat letterlijk in de tekst staat (AI-nummer óf regex, nooit ons
  bedrijfsnummer) + postcode of straat met huisnummer (`groepIntakeCompleet`); anders
  `groepsGesprek` → Overige (geen kaart, geen push). (2) Rapport-herkenning op tekst
  zonder `*_~`, kopjes tolerant (afgrond/afgeront/annulering, kopje + postcode op één
  regel). (3) Groepsberichten worden NOOIT meer via de klant-match aan een lopende kaart
  gehangen (`existingCustomer` = null bij elk groepsbericht; collega die een klantnummer
  noemt ≠ reactie van de klant). (4) `groepKlantOpen`: zou het zelfde-moment-venster een
  groepsbericht stil samenvoegen (open kaart binnen het venster, zelfde adres), dan GEEN
  automatisch goedkeuren (ook niet via maybeIntakeAutoSend) — `review.autoOvergeslagen`,
  blijft pending; de assistente beslist (handmatig goedkeuren voegt wél samen). Buiten
  het venster / ander adres: gewoon nieuwe kaart + suggestie (Regel 1). (5) Identieke
  doorgestuurde groepstekst komt niet nog eens in de gesprekshistorie. Bestaande foute
  kaarten zijn NIET automatisch weggehaald (eigenaar: zelf naar de prullenbak). Tests:
  scenarios 119 (+9: Geertruidenberg, *Afgrond:*, rapport met nummers, collega noemt
  klantnummer, complete DRS-opdracht wél, venster-casus nu pending → handmatig).
- **Cijfers: filters + excl. btw (2 okt 2026, keuze eigenaar):** filterbalk bovenaan
  Cijfers (#cijfersFilter: monteur / bron incl. "Eigen leads (zonder DRS)" / website;
  localStorage ksCijfersFilter) werkt op Conversie én omzet. Server: conversieData
  accepteert {monteur ('geen'|id), bron ('eigen'|label), website}; `websiteVan()` leest de
  site uit "Nieuwe aanvraag via de website <site>" / "via <site>" / "(<site>)", anders
  "onbekende site"; antwoord heeft perWebsite, zonderDrs (alleen zonder bronfilter),
  filter, gefilterd, opties {monteurs, bronnen, websites}. finance.js:
  `herkomstVanBoeking` (orderId / inv:<id> / drsfee:<id> → bron+website van de opdracht;
  losse boeking: DRS-categorie = DRS-groep, anders "Handmatige boeking"),
  `maakBoekingFilter` (kosten zonder opdracht vallen weg bij bron/website-filter),
  monthReport/trend nemen het filter; report.byHerkomst (vervangt "Per bron" op het
  scherm), byWebsite, monteurRows[].aantal. Scherm: "excl. btw" op omzettegel/kolommen,
  uitlegregel, "Zonder DRS: X%" onder het grote conversiecijfer, kolom Omzet in de
  conversietabellen, blok Per website. Weekrapport-"conversie" heet nu "afgerond t.o.v.
  nieuw". Tests: conversie-test 60 (+18), browser 237 (+4).
- **AI-vraagbaak leeg antwoord (2 okt 2026):** Sonnet 5/Opus 5 denken eerst en dat telde
  mee voor max_tokens 6000 → bij een zware vraag alleen denkwerk, leeg vak. Nu 16000 +
  effort medium + 4 min time-out, bij leeg nog één poging met effort low, anders een
  duidelijke fout. Test: ai-modellen-test (36).
- **Overig:** rollen (admin/assistent/monteur), wachtwoord wijzigen, wekelijks agenda-inklappen
  (zondag na 23:59, behalve open + afspraken na die week), dubbele klanten samenvoegen.

## LEAD-INSTROOM WETTEN (bindend, 18 jul 2026 — niet afzwakken zonder akkoord Abdel)
Kernprincipe: DETERMINISME BOVEN AI-VRIJHEID. De AI classificeert en extraheert;
hij wijzigt, samenvoegt of overschrijft NOOIT zelf klanten of kaarten. Zelfde input
geeft altijd zelfde uitkomst. Alle instroomkanalen (WhatsApp-bridge, Cloud API,
IMAP-mailboxen, websiteformulier) lopen door ingestMessage/applyReview in
server/pipeline.js — er bestaat geen pad eromheen.
1. Elke AANVRAAG wordt een NIEUWE kaart, ook bij een bestaande klant; open kaart
   zelfde klant → mergeSuggestion-badge (mens klikt Samenvoegen/Negeren, via
   bestaand POST /api/orders/merge). VERFIJNING (25 jul, akkoord Abdel): het
   "ZELFDE MOMENT"-VENSTER — heeft de klant een open kaart die minder dan
   autoMergeWindowHours geleden (default 6u, instelbaar in Instellingen →
   Werkwijze, 0 = uit) is aangemaakt/bijgewerkt, dan hangt de goedgekeurde
   aanvraag automatisch aan díe kaart (applyReview, systeemnotitie + review.
   mergedIntoOrder; dispatch-guard sentToMonteur voorkomt dubbel versturen).
   Ouder dan het venster → nieuwe kaart + suggestie, zoals altijd. Overige
   automatische uitzonderingen: exacte-inhoud-dedup van doorgestuurde WhatsApp
   (24u, alleen IDENTIEKE tekst) + REACTIE-verkeer blijft in de kaart-thread:
   een 1-op-1 appje van een klant mét open kaart, én elke e-mail met Re:/Antw:-
   onderwerp of In-Reply-To-header (isEmailReply — wint van intake-herkenning én
   van de website-dedup; matching op het échte afzenderadres). Fwd: telt bewust
   NIET als reactie. Anders sterven chat-weergave en "Nieuw bericht"-badge.
   AANSCHERPING 2 okt 2026 (wens Abdel): uit een WhatsApp-GROEP wordt alleen een
   COMPLETE opdracht (telefoon in de tekst + postcode/straat met nummer) een kaart; al
   het andere groepsverkeer is gesprek (Overige). Groepsberichten worden nooit
   automatisch aan een lopende kaart gehangen; een groepsbericht dat het zelfde-moment-
   venster zou samenvoegen blijft in de inbox voor de assistente.
2. Klant-matching ALLEEN op harde identificatoren: e-mail exact óf telefoon
   genormaliseerd (matchPhone: +31/0031 ↔ 0). Naam is NOOIT koppelgrond.
   AANSCHERPING 24 nov 2026 (audit D1, roadmap akkoord eigenaar 23 nov): een e-mailadres
   van een TUSSENPERSOON (lijst in Instellingen, of DRS) is geen identificator; en zelfde
   e-mail met een andere naam én een ander nummer is niet dezelfde klant (vangnet,
   `anderePersoon`). Strenger, nooit ruimer: naam blijft nooit koppelgrond.
   Bij 1-op-1 WhatsApp is het ÉCHTE afzendernummer de hardste identificator
   (25 jul, Karin-casus): bridge/Cloud-API sturen fromPhone mee én plakken het
   als laatste regel "Telefoon: +31…" onder de body (senderPhoneFromText leest
   de LAATSTE regel — nooit een nummer dat de klant zelf in de tekst typte);
   een harde afzender-treffer (waFrom/fromEmail) wint van het AI-oordeel
   aiNotOrder/looksMarketing, niet van het leveranciersfilter. Onzin-nummers
   (>13 cijfers, bv. tikfout-handtekening) worden nooit klantnummer. In een
   groep geldt dit bewust NIET (afzender = doorstuurder). Generieke namen
   (GENERIC_NAMES: "Key Service", "DRS", …) worden nooit een klantnaam: record
   heet "Onbekende klant" + kaartvlag customerIncomplete ("Klant onbekend —
   aanvullen"). De afzender is nooit de klant.
3. Klantrecord NOOIT stil overschrijven. Afwijkend adres/telefoon/e-mail/naam →
   dataSuggestions op de kaart (knoppen Bijwerken/Negeren, endpoint
   /api/orders/:id/data-suggestion). Elke kaart draagt order.intake (gegevens van
   DÍE aanvraag); monteur-dispatch gebruikt intake vóór het klantrecord.
   UITBREIDING 18 sep 2026 (akkoord Abdel, "we moeten nog steeds handmatig
   accepteren"): instelling `settings.autoApproveAllChannels` (AI-controle → vinkje
   onder de drempel, standaard UIT). Staat hij AAN, dan geldt de drempel óók voor
   losse e-mails en 1-op-1 WhatsApp (`losAutoOk` in pipeline.js) met dezelfde
   vangrails: alleen een echte pending lead, nooit een e-mailreactie, nooit
   marketing/leverancier, échte contactgegevens, geen generieke naam. Test: 6
   assertions in scenarios.mjs (106). Mobiel: "Accepteer boven drempel" + %-keuze
   staan ALTIJD zichtbaar in de inbox (rest achter "Bulk-acties").
4. Leveranciers-/webshopmail (DEFAULT_EMAIL_FILTERS in settings.js + eigen
   patronen in settings.emailFilters; match alléén op afzender+onderwerp) → STIL
   naar Overige, geen lead, geen melding; wint van intake-herkenning; het
   websiteformulier wint van alles. Auto-kaart via de DREMPEL mag uit opdracht-
   groepen én van het EIGEN websiteformulier — STRIKT alleen de directe
   site-POST (forceRelevant) mét contactgegevens en niet-generieke naam, nooit
   een e-mailreactie (verfijning 27 jul; formAutoOk in pipeline.js). Een mail
   die op formuliertekst LIJKT (FormSubmit-kopie/citaat/webshopmail) telt NIET
   — anders sneuvelt Regel 4. Auto-accept meldt zich altijd (push + team-app)
   en draait dezelfde monteur-dispatch als handmatig goedkeuren; ontvangst-
   bevestiging gaat ook uit én is zichtbaar op de kaart. Volautomatische
   intake-flow blijft alleen opdracht-groepen. Losse 1-op-1 appjes en losse
   e-mails gaan ALTIJD eerst langs een mens. Drempel 0 = alles handmatig.
5. Website-leads: /api/ingest/form accepteert JSON én multipart/form-data
   (bestandsvelden "bijlage", max 10MB totaal, jpg/png/webp/heic/heif/pdf; een
   bijlage-fout laat de lead nooit sneuvelen). Extra mailboxen meelezen via env
   IMAP_INGEST_ACCOUNTS="user:wachtwoord,user2:ww2" (zelfde IMAP-host);
   FormSubmit-mails worden geparsed naar een genormaliseerde aanvraag (kop-rij
   "Name/Value" wordt overgeslagen; HTML-tabel wordt gelezen; ruwe tekst als
   vangnet); dezelfde aanvraag via site én mail wordt ontdubbeld op
   tel/e-mail: binnen 3 uur volstaat zelfde contact; tot 72 UUR terug alléén als
   óók de klanttekst overeenkomt (coreLine, langste vrije regel >25 tekens —
   FormSubmit bezorgde de mailkopie bewezen 3u01m later, Misa-casus 28 jul; een
   échte nieuwe aanvraag met andere tekst wordt dus nooit opgeslokt). Bijlages
   hangen aan de bestaande lead. Bron per lead:
   message.mailbox. BIJLAGE-ONTDUBBELING: elke opgeslagen bijlage krijgt een
   inhoud-hash (storage.js); identieke foto's worden nooit dubbel aan een kaart
   gehangen (mergeAttachments/dedupeAttachments), binnen één upload/mail én bij
   samenvoegen. Eenmalige veilige opruiming bij boot (_attDedupV1): dubbele
   verwijzingen weg, bestanden blijven op schijf.
VASTE WERKAFSPRAAK TITELS: een kaart-titel begint ALTIJD met de PLAATSNAAM van de
klant, dan " — " en het probleem (bv. "Hoogerheide — slot voordeur eruit gekomen").
Zit in de AI-prompt (categorizer "title") én in /api/orders/paste. Reden: het bord
en de dagrapport-matching (postcode/plaats) leunen op de plaats vooraan.
PLAK-OPDRACHT (noodroute 2 aug): knop "Plak opdracht" op het bord → POST
/api/orders/paste parseert het DRS-formaat (Naam/Adres/Woonplaats/Telefoon/
Opmerkingen) deterministisch, ontdubbelt de klant op telefoon, maakt direct een
kaart (source "DRS WhatsApp groep") en draait dezelfde monteur-dispatch als
goedkeuren. Gebouwd toen het bridge-nummer tijdelijk geblokkeerd was.
MONTEUR-NOODROUTE (10 sep 2026, wens eigenaar): een monteur met GEKOPPELD
monteur-record (user.monteurId) mag zelf "+ Nieuwe opdracht" en "Plak opdracht"
gebruiken (requireKaartMaken op POST /api/orders en /api/orders/paste; niet-
gekoppelde monteur → 403 met uitleg). Zo'n kaart hangt ALTIJD aan hemzelf
(opgegeven monteurId genegeerd), prijs blijft leeg, bron "Handmatig (monteur)",
vlag order.zelfAangemaaktDoorMonteur → maybeAutoSendToMonteur slaat 'm over
(niet naar zijn eigen groep). Frontend: perm-write-knoppen blijven verborgen
voor monteurs, behalve deze twee bij een koppeling; titelveld alleen bij een
BESTAANDE kaart uitgeschakeld; eigen monteur voorgeselecteerd. Test: 9 assertions
in rollen-test.mjs (47).
NAZORG 14 sep ("Youssef zegt dat het niet in zijn systeem zit"): de knoppen
stonden op mobiel WEL in de DOM maar helemaal rechts in de horizontaal
schuivende .view-actions-rij, buiten beeld — een monteur weet niet dat die rij
schuift. Nu op mobiel via CSS `order` vooraan: + Nieuwe opdracht, Plak
opdracht, Telefoon, dan pas zoek/filters. Les: een "zichtbaar"-check op de DOM
is niet genoeg; de browser-test meet nu de x-positie binnen 390 px.

LET OP: md-bestanden zijn dev-documentatie; de runtime-regels staan in code +
settings. Wijzig je het één, houd BEIDE synchroon.

## OFFICIËLE WHATSAPP (Meta Cloud API) — sinds 27 nov 2026 de ENIGE weg naar klanten
LET OP: het stuk hieronder beschrijft de opbouw van 3 aug. De schakelaar en het "vangnet via de
bridge" zijn op 27 nov 2026 VERVALLEN: zie "KLANTEN ALLEEN VIA HET OFFICIËLE WHATSAPP-NUMMER"
bovenaan (de bridge krijgt nooit meer een klantbericht; eigen herkansing, daarna mislukt).
Aanleiding: 2 aug blokkeerde WhatsApp het wegwerpnummer wegens "geautomatiseerde
berichten". `server/connectors/whatsapp-cloud.js` praat met Meta's officiële platform.
- **Alles staat standaard uit.** Zonder `WHATSAPP_CLOUD_TOKEN` + `WHATSAPP_PHONE_ID`
  doet de module niets; zonder `WHATSAPP_APP_SECRET` geeft de webhook 404.
- **Binnenkomend:** `POST /api/ingest/whatsapp/cloud` controleert de HMAC-handtekening
  (`x-hub-signature-256`) met het app secret in constante tijd — zonder geldige
  handtekening 403. Daarna gaat het bericht door dezelfde `ingestMessage`, dus alle
  lead-instroom-wetten gelden onverkort (bewezen in de test: klant-matching en
  inhoud-dedup grijpen gewoon in). De vórige Cloud-route had GEEN enkele controle en is
  daarom weggehaald; bouw die nooit terug zonder handtekening-check.
- **Uitgaand:** `runCloudOutbox()` (elke 20 s) pakt alleen 1-op-1 KLANT-items uit de
  bestaande outbox (`group === '__klant_dm__'`), nooit een groep. BUITEN het
  24-uursvenster (Meta-code 131047) wordt de tekst automatisch nogmaals verstuurd
  als SJABLOON (settings.whatsappCloudTemplate, standaard `keyservice_bericht`,
  één invulveld {{1}}; tekst platgeslagen tot één regel — Meta verbiedt
  regeleindes in invulvelden; leeg = terugval uit). Zo kun je élke klant appen. Aan te zetten in
  Instellingen → Koppelingen (`settings.whatsappCloudSend`, default UIT); de pauzeknop
  gaat er boven. **Vangnet:** weigert Meta het bericht (meestal buiten het 24-uursvenster),
  dan blijft het item gewoon `queued` en verstuurt de bridge het alsnog — één Cloud-poging
  per item (`cloudTried`). Er kan dus niets verloren gaan door dit aan te zetten.
- **HARDE GRENS — groepen kunnen NIET officieel** (nagetrokken in Meta's eigen docs,
  3 aug): de officiële Groups API werkt alléén met groepen die je zélf via die koppeling
  aanmaakt. Er bestaat geen commando om een bestaande groep binnen te komen, geen
  commando om iemand toe te voegen (alleen uitnodigingslink), max 8 deelnemers en max
  één zakelijk nummer per groep. De DRS-groep is dus onmogelijk via de officiële weg —
  ook niet met een blauw vinkje, want de gate is de Groups API zelf, niet je status.
  Vandaar de gesplitste route: **bridge blijft voor groepen, officieel voor klantverkeer.**
- Het blauwe vinkje is wél haalbaar (OBA gratis, of Meta Verified ~$15/mnd) en goed voor
  klantvertrouwen — maar het opent DRS niet. KvK-bedrijfsverificatie is gratis en nodig
  voor alles.
- Test: `test/whatsapp-cloud-test.mjs` (20 assertions, PORT=3125, met
  `WHATSAPP_APP_SECRET=appsecret123`).

## BERICHTEN-SCHERM (7 aug 2026) — alle klantgesprekken op één plek
Nieuw menu-item "Berichten" (admin+assistent; monteur bewust niet): links alle
gesprekken (nieuwste bovenaan, ongelezen-teller, gekoppelde open kaart), rechts het
gesprek als chat met verstuur-balk. Mobiel: lijst → tik → gesprek vult het scherm,
terugknop; scherm begint op mobiel ALTIJD met de lijst. Techniek:
- GET /api/chats (lijst), POST /api/chats/:id/send, POST /api/chats/:id/read.
- Historie = verzamelKlantHistorie() — dezelfde functie als "Alles van deze klant"
  op de kaart, nu mét uitgaande outbox-items + verzendstatus (waStatus). Een via de
  chat verstuurd bericht komt óók als thread-notitie op de nieuwste open kaart
  (outboxId koppelt notitie ↔ wachtrij-item; vlag threaded voorkomt dubbelen).
- Versturen loopt ALTIJD via de bestaande outbox — pauzeknop, snelheidsrem,
  dubbelfilter en vervaltermijn gelden onverkort; er bestaat geen apart verzendpad.
- /read gebruikt saveSoonQuiet (geen geknipper op andere schermen).
- ONBEKENDE nummers staan er ook in als gesprek `tel:<nummer>` (WET regel 5: er
  ontstaat GEEN klantrecord; dat gebeurt pas bij goedkeuren in de Inbox). Eigen
  routes GET/POST /api/chats/nummer/:phone.
- **Afzendernummer staat nu OP het bericht** (`message.fromPhone`, 7 aug): de bridge
  plakt "Telefoon: +31…" onder de body, de officiële Meta-route NIET. Wie het nummer
  uit de tekst las vond bij een officieel bericht niets → het appje leek spoorloos.
  Overal `m.fromPhone || senderPhoneFromText(m.body)` (terugval voor oude berichten).
- **Melding bij elk 1-op-1 appje**: valt het (terecht) buiten de leadwachtrij, dan
  gaat er alsnog een push uit ('Nieuw WhatsApp-bericht'). Teller op het menu-item via
  GET /api/pulse (`newChats`, sinds `settings._chatsGezienOp`); POST /api/chats/seen
  zet hem op nul bij het openen van het scherm.
- Bijlage-links zijn ONDERTEKEND (`/uploads/<file>?sig=HMAC(file)`) zodat een klant een
  factuur-PDF kan openen zonder login én zonder ingest-token in de URL. Buiten het
  24-uursvenster gaat een PDF als link mee in het sjabloon.
- **WhatsApp-look + live (12 aug):** het gesprek oogt als WhatsApp (beige wand,
  groene uit-bubbels, tijd + bezorgvinkjes ÍN de bubbel: ◷ wachtrij, ✓ verstuurd,
  ✓✓ blauw afgeleverd via waResult, ! mislukt) en werkt LIVE: de pulse-guard heeft
  een uitzondering voor #cpText en renderChatPane ververst alléén #cpMsgs — kop en
  verstuurbalk blijven staan, dus getypte tekst en cursor overleven elke update.
  Berichten staat ook in de mobiele ONDERBALK (bn-item chats + bnChatBadge).
  Zelftest-knop repareert het WABA-app-abonnement (subscribed_apps via debug_token)
  — symptoom: Meta's test-webhook komt aan maar echte berichten niet.
  sjabloonMetReserve: fout 132000 (sjabloon zonder {{1}}) → nogmaals zonder invulling
  + eerlijke uitleg in lastResult.
- **Ongelezen-tellers + statusflow (15 aug, audit):** ongelezen per gesprek via
  leesmarkering `settings._chatGelezen` (customerId of "tel:<nr>", gezet door
  POST /api/chats/:id/read; telOngelezenChats telt binnengekomen berichten ná de
  markering, vloer 7 dagen) — dekt óók klant zonder open kaart en tel:-gesprekken
  (order.unreadReplies doet alléén nog de bord-badge). Menubadge = pulse
  `chatsOngelezen` (gememoiseerd per changeVersion) = zelfde getal als de lijst.
  Cloud-status: ALLE wamids per outbox-item bewaard (cloudMsgIds — bijlage-status
  matcht nu; item zonder tekst krijgt ook een id), "gelezen ✓✓" apart van
  "afgeleverd ✓" (nooit terug omlaag), delivered/read via saveSoon (blauw vinkje
  live), asynchrone Meta-weigering → terug in de wachtrij voor de bridge (alleen
  als bridgeGroupsOnly UIT, jonger dan 24u), foutreden zichtbaar ónder de bubbel
  (.wa-foutregel). outboxOnderhoud (5 min): klant-DM's >24u vervallen ook mét
  stilliggende bridge, DM zonder geldig nummer → eerlijk failed, sent-items >6u
  zonder bevestiging → "verstuurd — geen bezorgbevestiging ontvangen" (chip
  "verstuurd (onbevestigd)"). Verbindingstest-tabel waarschuwt als de bridge stil
  ligt (window._waBridgeOnline). Historie-dedup sleutelt nu óók op dag — identiek
  bericht van maanden later verdwijnt niet meer uit het gesprek.
- **Kanaalbewust antwoorden + monteur-toegang (16 aug):** de verstuurbalk heeft een
  KANAAL-knop (WhatsApp/e-mail; standaard = kanaal van het laatste klantbericht) —
  een mailgesprek wordt nooit stiekem een appje. kanaal 'email' in POST
  /api/chats/:id/send = echte SMTP-reply met In-Reply-To (berichten zonder
  Message-ID zoals formulier-leads worden overgeslagen bij het threaden), gelogd op
  de nieuwste OPEN kaart (anders nieuwste gesloten; helemaal geen kaart →
  db().mailUit, max 500). Ongelezen: eigen MENSELIJK antwoord telt als gelezen
  (kaart-reply/chat/mailUit; automatiseringen — afzender "Keyservice (…)" of
  autoReply-vlag — tellen bewust NIET). MONTEUR mag Berichten in: alleen klanten
  van eigen LOPENDE opdrachten (afgerond/geannuleerd/archief → gesprek verdwijnt
  weer uit zijn lijst; met alle kaarten erbij zag hij de halve
  bedrijfsgeschiedenis), geen tel:-gesprekken, en ALLEEN MEELEZEN (16 aug, besluit
  eigenaar): zelf typen geeft 403 — versturen kan uitsluitend via de vaste
  kaart-knoppen (Onderweg, Factuur/Offerte, Review); zijn /read schrijft een EIGEN
  markering (settings._chatGelezenMonteur) en raakt team-badge/unreadReplies niet;
  pulse-teller per monteur gememoiseerd. Verder: zoekbalk op Facturen (naam/nummer/
  telefoon genormaliseerd), push-zelfherstel bij app-start (syncPush; localStorage
  ksPushUit respecteert bewust-uit) + GET /api/push/status toont server-toestellen,
  HEIC/verdwenen foto's krijgen een nette bestands-tegel, Berichten op mobiel
  voluit (view-head weg, grotere bubbels/tikdoelen).
- **Berichten zonder tekst via de officiële route (15 sep 2026, casus Tom Mangnus):**
  een duimpje als REACTIE op onze afspraakbevestiging kwam binnen als leeg bericht
  (Meta type 'reaction' heeft geen text.body) → wit vakje in Berichten. parseCloud-
  Webhook geeft nu tekst aan reaction ("👍 (reactie op een eerder bericht)", veld
  reactieOp = wamid), sticker ("(sticker)", media-id meegenomen), location (naam/
  adres + maps-link), contacts (naam + nummer), unsupported/errors (uitleg "kijk op
  de telefoon"), spraakbericht "(spraakbericht)". renderChatPane toont bij een oud
  leeg bericht zonder bijlage een grijze uitleg i.p.v. niets. Test: 7 assertions in
  whatsapp-cloud-test.mjs (43).
- **Gesprekkenlijst in WhatsApp-stijl (20 okt 2026, klacht eigenaar "in verticale modus
  zie ik niet welke berichten open staan"):** oorzaak: de mobiele grid stond op `1fr`; een
  lange voorbeeldregel (white-space:nowrap) maakte de kolom breder dan het scherm → tijd
  en groene teller vielen rechts weg (liggend paste het wel). Nu `minmax(0,1fr)` +
  `min-width:0` op de kinderen (.chat-list-kolom/.ci-main/.ci-top/.ci-bottom); hover alleen
  op apparaten met muis (`@media (hover:hover)` — op iOS bleef de markering anders
  "plakken"). Lijst als WhatsApp: ronde avatar met initialen (kleur uit de naam; onbekend
  nummer = grijs poppetje), naam + tijd (vandaag HH:MM / gisteren / weekdag / datum),
  voorbeeld met het vinkje van ONS laatste bericht (◷ wachtrij, ✓ verstuurd, ✓✓
  afgeleverd, blauw ✓✓ gelezen, ! mislukt, envelop = e-mail), groene ongelezen-teller,
  oranje label "wacht", regel met de open opdracht. Filterknoppen Alle / Ongelezen / Wacht
  op antwoord (#chatFilters, met tellers; "wacht" niet voor de monteur). In het gesprek:
  balk "De klant wacht op een antwoord" (#cpWacht) + knop ✓ Afgehandeld (bestaande POST
  /api/chats/:id/afgehandeld van Start). Server: GET /api/chats geeft per gesprek
  `lastTick` (mislukt/wachtrij/gelezen/afgeleverd/verstuurd/mail/''), `lastKanaal` en
  `wacht` (= onbeantwoordeGesprekken(0): klant had het laatste woord, nog geen menselijk
  antwoord, binnen wachtOpAntwoordDagen, niet afgehandeld; alleen kantoor) en een
  opgeschoonde `lastBody` via voorbeeldTekst() in gesprekken.js (geen geciteerde
  e-mailtekst "Op … schreef …"/Outlook-kopblok, geen "Telefoon:"-regel van de bridge).
  Tests: chat-test 85 (+7), browser 311 (+9: op 390 px past alles binnen het scherm,
  filters, Afgehandeld).
- Tests: test/chat-test.mjs (85 assertions, PORT=3127) + browser-assertions
  (desktop + iPhone-formaat, echt versturen, live-update mét getypte tekst).

## SNELHEIDSREM OP DE UITGAANDE WACHTRIJ (6 aug 2026) — NIET verzwakken
Aanleiding: na de storing stond de wachtrij dagen vol. Zodra de bridge terugkwam ging
ALLES in enkele seconden de deur uit — tientallen berichten, met dubbelen ertussen.
Dat is exact het patroon waarvoor WhatsApp op 2 aug het nummer blokkeerde. Drie
vangrails, alle drie in `GET /api/outbox` (aan de bron, niet in de bridge):
1. **Verlopen klantberichten vervallen** (>24u in de wachtrij → status failed met
   uitleg). Een appje van gisteren is niet meer relevant. GROEPS-items houden hun
   ruimere herkansing van 36u — een opdracht mag nooit stil verloren gaan. Sinds
   16 aug vervalt een GROEPS-item ouder dan 36u óók in outboxOnderhoud (elke 5
   min): de oude grens zat alleen in het bridge-terugmeldpad, dus een stilgelegen
   bridge vond bij terugkomst een stuwmeer aan oeroude meldingen (9 dagen!).
   NOODREM = ALLEEN WEGWERPNUMMER (16 aug): whatsappPaused legt uitsluitend de
   bridge stil; cloudSendAan() kijkt er bewust NIET meer naar — de officiële route
   (klantberichten) loopt door tijdens een pauze.
2. **Dubbelen eruit**: zelfde ontvanger + identieke tekst → alleen de eerste gaat weg.
3. **Snelheidsrem**: hooguit 2 berichten per ronde en minimaal 20 s tussen rondes
   (`db()._outboxLaatsteRonde`). Bij normaal gebruik merk je hier niets van; alleen een
   opgelopen wachtrij wordt rustig afgewikkeld.
DUBBEL BLIJFT DUBBEL (15 sep 2026, casus Leenhuis/Den Haag — opdracht 2× in de
monteursgroep, 13 uur uit elkaar): filterDubbeleItems zet het tweede exemplaar op
'failed' + vlag `dubbel:true`; requeueRecentFailedGroupItems (bij boot) zette zo'n
item bij ELKE herstart/deploy weer op queued → tweede bezorging. Nu slaat de
herstelronde items met `dubbel` (of lastResult "dubbel…") én items met attempts>0
over (de bridge kan een fout gooien NÁ het bezorgen). Test: test/herstart-test.mjs
(12, start de server zelf op PORT=3135, herstart hem op dezelfde DB).
`GET /api/whatsapp/outbox-status?full=1` (admin) geeft de HELE wachtrij ongefilterd —
nodig voor diagnose én voor de tests, want /api/outbox is sinds de rem geen eerlijk
beeld meer van wat er klaarstaat. Regressie: 3 assertions in scenarios.mjs (88 totaal).

## WhatsApp-groepstoring (LID) — opgelost ronde 26 (17 jul), NIET verzwakken
- WhatsApp's LID-migratie brak het LEZEN van groeps-chats in whatsapp-web.js 1.34.7
  (getChats/getChat gooien een minified fout zoals "r"); 1-op-1 werkt, en VERSTUREN
  naar een groep op id werkt óók (het verzendpad gebruikt getAsModel:false en omzeilt
  de kapotte code — geverifieerd in de bibliotheek-broncode). 1.34.7 = nieuwste; geen
  upstream fix; webVersionCache-pinning helpt niet. window.Store bestaat NIET meer in
  1.34.x — in-page modules heten nu window.require('WAWebCollections') etc.
- **CRM-kant (werkt zonder VPS):** groeps-koppelingen id→naam in Instellingen →
  Koppelingen (seed: Raf breda-id 120363177872957422); heling van "groep <id>" op
  berichten/kaarten bij boot + bij koppeling-opslaan; inhaalslag-dispatch (<48u) bij
  boot; groeps-outbox-items worden bij falen HERKANST (36u) i.p.v. definitief mislukt;
  dispatch-items dragen groupId + monteur-06 als noodpad → oude bridge bezorgt 1-op-1.
- **Bridge v2:** LID-reparatie (hardenGroupChatModel patcht WWebJS.getChatModel),
  directe naamlezing via WAWebCollections, groep-verzenden op id vóór naam, 1-op-1
  noodpad, stuurt groupId mee (CRM leert koppelingen automatisch), version in
  heartbeat. VPS-update = alleen git pull + pm2 restart wa (GEEN npm install).
- Dit samenspel (koppelingen + herkansing + noodpad + inhaalslag) is het vangnet
  waardoor een opdracht nooit meer stil verloren gaat — niet weghalen of verzwakken.

## AI-statusscan — NIET verzwakken (werkt, 6 juli bevestigd)
- De statusscan leest de **dagrapporten** van de monteur (WhatsApp-monteursgroep, bv.
  "Youssef Keyservice247"). Formaat: kopje (Afgerond/Offerte/Afspraken/Geannuleerd) +
  regels met **postcode + plaats**; elke regel erft de status van het kopje erboven.
- Kernpunten die het werkend maken (niet weghalen):
  1. Groepsberichten worden tot **2500 tekens** meegestuurd (niet 300 — anders valt het
     rapport af). Monteursgroep = elke `waGroup` van een monteur (labeling in `categorizer.js`).
  2. Kaarten krijgen een **volgnummer (#1..#n)**; de AI verwijst daarmee (server accepteert
     `#12` én het echte id). Afgekapt AI-antwoord wordt **gered** (bracket-parser), nooit stil leeg.
  3. De scan draait **altijd minimaal op Sonnet 5** (Haiku-override wordt opgewaardeerd).
     Instelbaar hoger via `ANTHROPIC_ANALYZE_MODEL` (sonnet/opus), nooit lager.
- Kosten (indicatie, Sonnet 5): ~$0,12 per scan, nachtscan ~€3,50/mnd. Zie Abonnementen
  (per-model uitsplitsing) + Claude Console → Usage voor het officiële verbruik.


## Cijfers/Financiën (Fase 3 gestart 12 jul)
- Admin-only pagina **Cijfers**: handmatig inkomsten/uitgaven boeken per maand. Categorieën
  volgens eigenaars-model (income: DRS opdracht/Schuifpui/Overig; expense: Marketing fee DRS
  ~€65/wk, Fee per opdracht €42,50, Uitbetaling monteur (Youssef 50%), Google Ads, Producten,
  Hulpmonteur, Benzine, Overig). Snelknoppen voor vaste bedragen. Koppel aan monteur/bron.
- Overzicht: omzet/kosten/WINST + marge, per categorie, per bron, per monteur (netto),
  6-maanden verloop (bars). server/finance.js, db().finance.entries.
- Vaste/terugkerende kosten (Google Ads €2000/mnd, Marketing fee DRS €65/wk) worden
  automatisch geboekt (bookRecurringDue, periode-sleutel, nooit dubbel/terugwerkend);
  instelbaar in Cijfers -> Vaste kosten & rapport. Gemiddelde kosten/klus (€300) als context.
- Omzet-import uit monteursrapporten: €-bedragen uit monteursgroepen als suggesties (slimme
  gok omzet vs kost o.b.v. woord direct na het bedrag: pin->omzet, lips kosten->kost),
  dedup via sourceRef, mens vinkt aan en boekt.
- Wekelijks CEO-rapport per e-mail (maandagochtend, instelbaar uur): deze week/vorige week
  omzet-kosten-winst, maand tot nu, nieuwe leads, openstaande+verlopen facturen, stille
  opdrachten. sendWeeklyCeoReport in automations.js; test-knop in de instellingen.
- Nog te doen: uitgaven-scan/AI-suggesties (bonnetjes/Google-Ads-koppeling).

## DE NOORDSTER — visie van de eigenaar (interview 12 jul 2026, NOOIT VERGETEN)
Hier werken we naartoe; elke feature moet hieraan bijdragen:
1. **CLARITY & OVERZICHT boven alles.** Rustig, netjes, mobiel super gebruiksvriendelijk.
   Stabiliteit > nieuwe features: geen bugs is belangrijker dan meer functies.
2. **De assistente wordt de hoofdgebruiker** (CEO checkt 1x/week). Zij moet per opdracht
   compleet overzicht hebben; snel antwoorden / kant-en-klare teksten / automatische
   berichten zijn haar kerngereedschap.
3. **Groei:** meer leads, meer klanten, extra monteur aannemen; eigenaar stopt met zelf
   repareren en gaat sturen op data.
4. **Rompslomp vervangen:** wordt alleen gebruikt voor digitale facturen + klantgegevens
   t.b.v. E-MAILCAMPAGNES → klantdata heilig bewaren (back-ups!) en campagne-functie
   is een gewenste module.
5. **Financiële clarity:** eigenaar is 'all over the place' qua cijfers → dashboard met
   omzet/winst/verlies per maand/monteur/bron (facturen zitten al in het CRM; uitgaven
   later via invoer of AI-scan van aangeleverde data).
6. **Autopilot-droom (lange termijn):** AI's die continu scannen en problemen oppikken
   (bestaat deels: watchdog/statusscan/nachtscan), SEO-content & backlinks (website-
   project), B2B/VvE-prospectie (VvE's, vastgoed, inbraakpreventie-projecten zoeken),
   Meta-ads voor monteurs-werving. Eerlijk faseren: eerst CRM-fundament, dan marketing-
   motor, dan autopilot.

## Belangrijke beslissingen
- Onofficiële WhatsApp (whatsapp-web.js) op apart wegwerp-nummer i.p.v. Meta Cloud API, omdat
  de officiële API GEEN groepen kan lezen. Risico = blokkade nummer; daarom wegwerp-nummer.
- Geen echte AI-hertraining mogelijk → in-context leren (profiel + feedback meesturen).
- Auto-accept standaard 0% (alles handmatig) tijdens training; bij hoger % nooit 'geen opdracht'.

## Nog fine-tunen / open
- Mobiel UX gebruiksvriendelijker maken (gebruiker stuurt schermvideo). Ideeën: bottom-sheet
  i.p.v. popup, kolom-tabs i.p.v. horizontaal scrollen, grotere tikdoelen, swipe-acties.
- Gesprekshistorie: in deze fase vooral relevant voor e-mail; WhatsApp-historie alleen als het
  perfect te finetunen is.
- Bridge op VPS bijwerken na elke wijziging in `whatsapp-bridge/` (git pull + pm2 restart wa);
  monteur-groep koppelen bij Monteurs; wegwerp-nummer moet lid zijn van de monteur-groep.

## Koppeling met de website (keyservice247.nl) — NIET SLOPEN
- De statische site `keyservice247.nl` (aparte repo, apart Claude-project) POST elke
  formulier-lead rechtstreeks naar dit CRM: `POST /api/ingest/form`.
- Endpoint accepteert leads van het eigen domein ZONDER token (origin-check op
  keyservice247.nl; instelbaar via env `FORM_ALLOWED_ORIGINS`), of met FORM_TOKEN/INGEST_TOKEN.
- Ook toegestaan zonder token (basislijst `ALLOWED_ORIGINS` in server/index.js): schuifpuiservice.com
  en ALLE schuifpui-stadssites `schuifpuireparatie-<stad>.nl` (+ `.pages.dev`): amsterdam, rotterdam,
  utrecht en sinds 27 sep 2026 ook almere, denhaag, amersfoort, lelystad, hilversum, breda, tilburg,
  roosendaal, eindhoven (statische sites in repo schuifpuiservice `sites/<stad>`, POST JSON met
  `site: "schuifpuireparatie-<stad>.nl"`). Nieuwe stadssite = hier toevoegen, anders 401 "Niet toegestaan".
- Velden: name, phone, email, subject, message (of comment), formType. Leads komen altijd
  eerst in de te-controleren inbox (nooit auto-opdracht). Zie docs/WEBSITE-CRM-KOPPELING.md.
- Website-kant: `axios.post` in `src/hooks/useFormSubmission.js` + `connect-src`-regel in
  `public/.htaccess`. Wijzig dit endpoint-contract niet zonder beide kanten bij te werken.

## Test/run
- Lokaal: `npm install && npm start` (poort 3000). Demo-login admin@keyservice.nl / admin123 werkt ALLEEN met SESSION_SECRET=test (of DEMO_LOGIN=1); op productie is het standaardwachtwoord geblokkeerd.
- Deploy: push naar `main` → Render auto-deploy. Branch voor werk: `claude/busy-bardeen-cr8tX`.
