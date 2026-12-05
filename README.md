# Beatlabbet – gör ett beat, förstå takten (åk 7–9)

En skolapp för Skolappar.org. Eleven bygger beats i en stegsekvenserare med 16 steg (kick, virvel, hihat,
bas och ackord) och lär sig samtidigt matematiken i takten: tempo i BPM är proportionalitet
(60 000 / BPM = ms per slag) och notvärden är bråk av en takt (antal rutor = 16 · bråket).

Ren HTML, CSS och JavaScript utan byggsteg. `core.js` är Skolappars motor från startmallen "stationer"
(oförändrad), `synth.js` ljudet (Web Audio, inga ljudfiler), rutnätet och sekvenseraren, `content.js`
uppgifterna och `app.js` stationerna.

## Ljud
Allt ljud syntetiseras i webbläsaren. Inget spelas – och ingen AudioContext skapas – förrän eleven har
tryckt på något, och ljudknappen uppe till höger stänger av allt. Varje station går att göra utan ljud:
rutnätet visar mönstret och ett spelhuvud (markerad kolumn och räkning 1 e & a) rör sig i takten.

## Stationer
1. **Puls och tempo** – utforska ett tempo-reglage (BPM → s och ms per slag, takt, sextondel) med en
   blinkande puls; sedan sex uppgifter: tappa med en puls (appen mäter ditt tempo) och räkna mellan BPM och tid.
2. **Notvärden som bråk** – helnot till sextondel som rutor; placera slag på bråkdelar av takten, fyll en
   takt med så få notvärden som möjligt, förkorta bråk.
3. **Genrernas mönster** – fyra av 13 beskrivna, förenklade stilmönster (house, rock, boom bap, trap,
   reggaeton/dembow, reggae one drop, polka, drum and bass, trance, funk, lo-fi, marsch) att bygga i rutnätet.
   Fel visas som saknade (+) och för många (✕).
4. **Låtform** – bygg en form av intro/vers/refräng/brygga/outro och spela den, känn igen refräng/vers/brygga
   i en bokstavsform (ABABCB) och räkna ut en låts längd i sekunder.
5. **Studion** – egen beat med tempo, ackordföljd och mallar; fem producentuppdrag ur en bank på 17;
   delningskod i länken (`#b=1.<bpm>.<ackord>.<fem rader i hex>`) – inget sparas på nätet, beaten sparas
   bara i `localStorage` på enheten.
6. **Slutprovet** – åtta frågor ur 26 med förklaring.

Fel på första försöket ger en uträkning steg för steg, och uppgiften kommer tillbaka som "Repris" i slutet av omgången.
Rutnätet har ett tabbstopp: piltangenterna flyttar, Mellanslag/Enter slår av och på.

## Lgr22
- **MU.7-9.2.4** Musikaliska byggstenar: puls, rytm, tempo, taktarter, klang, tonhöjd, dynamik, fraser, perioder, musikalisk form, ackord, ackompanjemangsmodeller och basgångar.
- **MU.7-9.2.2** Ackord-, melodi-, bas- och slagverksinstrument samt digitala verktyg för musicerande och musikskapande.
- **MU.7-9.1.3** Komposition i olika genrer, till exempel visor, ljudkompositioner och låtar.
- **MA.7-9.1.4** Matematiska lagar och regler samt deras användning vid beräkningar med tal i bråk-, decimal- och potensform.
- **MA.7-9.5.1** Proportionalitet och hur det används för att uttrycka skala, likformighet och förändring.

Även `curriculum.json`.

## Speldata
`window.skolappar?.event(...)`: `round_start` och `level` (stationens nummer 1–6) när en station startar,
`round_done` med procent när den är klar, `hint` vid ledtråd eller fel svar, `sound_off` när ljudet stängs av.
