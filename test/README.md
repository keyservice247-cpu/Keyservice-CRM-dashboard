# Tests — verplicht vóór elke deploy (zie de TESTREGEL in CLAUDE.md)

Deze tests draaien tegen een LOKALE server met een VERSE test-database, nooit tegen
productie. Ze gebruiken de demo-login `admin@keyservice.nl` / `admin123` — die werkt
alleen met `SESSION_SECRET=test` (op productie is het standaardwachtwoord geblokkeerd).

## Backend / scenario-regressie (de 10 lead-instroom-wetten + facturen)
```bash
DATA_DIR=/tmp/crmtest INGEST_TOKEN=test123 SESSION_SECRET=test PORT=3113 node server/index.js &
node test/scenarios.mjs      # 62 assertions: matching, dedup, e-mailreacties, multipart, bijlages,
                             # Karin-casus (écht afzendernummer), zelfde-moment-venster, klant-hint, historie
node test/factuur-test.mjs   # kortingen, PDF, kopie, dueAt, instellingen, standaard-betaald-flow (PORT=3117)
node test/briefing-test.mjs  # AI-ochtendbriefing: instellingen, WhatsApp-kanaal, inhoud (PORT=3119)
node test/klanten-test.mjs   # klantimport (CSV), dossier, nog-te-factureren, campagne, foto-dispatch (PORT=3121)
node test/cijfers-test.mjs   # automatische boekingen: factuur-omzet + DRS-fee, idempotent (PORT=3123)
node test/google-test.mjs    # Google Agenda: sync-filter, koppeling-alarm, no-op zonder verbinding (GEEN server nodig)
node test/mail-test.mjs      # Bounce-detectie + FormSubmit-dedup 72u (Misa-casus) (GEEN server nodig)
node test/rapport-test.mjs    # Dagrapporten: regeleindes, postcodes, adres-extractie (GEEN server nodig)
node test/opslag-test.mjs    # SQLite-opslag + bijlage-opslag (hash-hergebruik, ontdubbelen op schijf, wezen) (GEEN server nodig)
# Officiële WhatsApp (Meta): handtekening-controle, formaat-omzetting, webhook (PORT=3125)
# Start de server hiervoor MET het app secret:
#   DATA_DIR=/tmp/crm-watest INGEST_TOKEN=test123 SESSION_SECRET=test \
#     WHATSAPP_APP_SECRET=appsecret123 PORT=3125 node server/index.js &
node test/whatsapp-cloud-test.mjs
# Vaste regel 27 nov: klanten ALLEEN via het officiële nummer, nooit via de bridge; eigen
# herkansing en eerlijke mislukking; een knop per automatisch WhatsApp-bericht; betaal- en
# offerteherinnering via WhatsApp (start zelf een nep-Meta op 2659 en een server op PORT=3159)
# + 1 dec: ontvangstbevestiging ook bij een goedgekeurde e-mail-aanvraag (echt via nep-Meta), en een
#   live-achtige server op 3160 die de bevestiging eenmalig aanzet
# + 2 dec: "Opnieuw proberen" bij een mislukt klantbericht (precies één keer, dubbele klik = 409,
#   niet bij dubbel/geweigerd/factuur) en een foto of PDF meesturen vanuit Berichten (binnen 24 uur
#   als foto/document, daarbuiten als sjabloon met een ondertekende link, ook zonder tekst)
# + 2 dec (review): een AUTOMATISCH bericht is alleen opnieuw te versturen zolang de aanleiding nog
#   klopt — geen offerte-herinnering na akkoord, geen betaalherinnering na betaling, niet na het
#   sluiten van de opdracht, geen bevestiging van een afspraak die is verzet
node test/whatsapp-route-test.mjs
# Akkoordknop in offertes (27 nov): link in mail/WhatsApp/herinnering, openen keurt niets goed,
# de knop wel (factuur-concept, regel in de opdracht, herinnering ingetrokken); start zelf een
# nep-SMTP op 2661 en een server op PORT=3161
node test/offerte-akkoord-test.mjs
# Berichten-scherm: gesprekkenlijst, versturen via de wachtrij, kaart-koppeling,
# gelezen-teller, monteur-weigering (PORT=3127)
# + 2 dec: teller op het menu = aantal regels met een teller in de lijst (ook e-mail van een bekende
#   klant en dubbele klantrecords), met de hand op ongelezen, vastpinnen (hooguit 10), markeringen per
#   monteur en bij klanten samenvoegen, gesprek: meer laden / wie verstuurde het / verzendstatus
# + 2 dec (review): een onbekend nummer dat klant wordt neemt zijn speld, "ongelezen" en
#   leesmarkering mee (geen onzichtbare spelden die de 10 plekken bezet houden)
node test/chat-test.mjs
# Taken-module: aanmaken, afvinken, filteren, deadline-teller, privé/zakelijk (PORT=3133)
node test/taken-test.mjs
# Website-formulieren: FormSubmit-activatie, status per site, mailbox-check (GEEN server nodig)
node test/formulieren-test.mjs
# Betaald-keuze bij versturen: e-mail (nep-SMTP) + WhatsApp, status/paidAt/omzet, terugzetten
# bij mislukken (start zelf een nep-SMTP + server op PORT=3143)
# + 2 dec: e-mail vanuit Berichten met een foto/PDF erbij, en de back-up-mail (bijlage vanaf schijf)
node test/betaald-keuze-test.mjs
# Koppelingen-overzicht (vaste regels, GEEN server) — sinds 2 dec ook het werkgeheugen van de server
# (negende regel, grens GEHEUGEN_LIMIET_MB); het openbare /status en de regel in de testomgeving
# zitten in pakket1-test (PORT=3149) en testomgeving-test (start zelf servers op 3147)
node test/koppelingen-test.mjs
# Herstart van het CRM: dubbel wachtrij-item komt NIET terug (start zelf een server op PORT=3135)
node test/herstart-test.mjs
# Audit-fixes 16 sep: suggesties, samenvoegen, gedeelde bestanden, rechten, reden-achteraf (PORT=3137)
node test/audit-test.mjs
# Conversie (20 sep): tellingen per bron/monteur/status/week, percentages, briefing zonder AI,
# prullenbak telt niet mee, Cijfers-correcties (bron van automatische omzet, NL-datum) (PORT=3139)
node test/conversie-test.mjs
# Pushmeldingen per rol: wie krijgt wat (zonder server) + aanmelden/status/testmelding per rol (PORT=3141)
node test/push-test.mjs
# AI-modellen per taak: model/effort/limiet per onderdeel, briefing leest het dagoverzicht,
# kostenteller (GEEN server, GEEN echte AI-kosten — fetch wordt onderschept)
node test/ai-modellen-test.mjs
# WhatsApp-bridge v10: media-reparatie (foto's/PDF's) in whatsapp-web.js, idempotent,
# bibliotheek pas ná de reparatie geladen (GEEN server, GEEN whatsapp-web.js nodig)
node test/bridge-mediafix-test.mjs
# Campagnes (25 nov): doelgroepen en vangrails (zonder server) + een hele campagne via een nep-SMTP:
# concept, start, rondes met pauze, afmeldlink, stoppen, dagmaximum, rechten (start zelf een server
# op PORT=3157 en een nep-SMTP op 2657)
node test/campagne-test.mjs
# Campagne-AI: voorstellen en tekst — de AI ziet alleen aantallen, kiest alleen bestaande doelgroepen,
# terugval naar vaste regels (GEEN server, GEEN echte AI-kosten — fetch wordt onderschept)
node test/campagne-ai-test.mjs
```
Poorten in de scripts (3113/3117/3119) moeten overeenkomen met de gestarte server.

## Frontend / headless-browser-smoketest (VERPLICHT bij elke public/-wijziging)
Logt in met een echte Chromium en opent de schermen (factuur/offerte-editor,
instellingen); faalt bij ELKE JS-console-fout. Dit vangt een ReferenceError in het
scherm die server-tests NIET zien.
```bash
# eenmalig: npm i -D playwright-core   (of: npm i playwright-core in de scratchpad)
DATA_DIR=/tmp/crmbrtest INGEST_TOKEN=test123 SESSION_SECRET=test PORT=3122 node server/index.js &
node test/browser-test.mjs
```
Chromium staat op `/opt/pw-browsers/chromium-1194/chrome-linux/chrome` (pad in het
script; pas aan als de omgeving een andere build heeft).

## Regel
- Een gefaalde assertie door VEROUDERDE testdata → corrigeer de test, niet de regel.
- Nieuwe functie → voeg er een assertie voor toe, zodat de regressie meegroeit.

- `test/testomgeving-test.mjs` — testomgeving (OMGEVING=test) en eerste beheerder uit de omgeving; start zelf servers op poort 3147: `node test/testomgeving-test.mjs`.
