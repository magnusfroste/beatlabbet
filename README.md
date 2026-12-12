# Beatlabbet – gör ett beat, förstå takten

Beatlabbet – gör ett beat, förstå takten is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://beatlabbet.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/beatlabbet

> Bygg beats i en stegsekvenserare och förstå takten: puls och BPM, notvärden som bråk, genrernas mönster, låtform och en egen studio med delningskod.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Bygg beats i en stegsekvenserare och förstå takten: puls och BPM, notvärden som bråk, genrernas mönster, låtform och en egen studio med delningskod.

![Beatlabbet – gör ett beat, förstå takten](https://www.skolappar.org/images/2a3bf55665eff4c1fbedfc0e0c2e4f59.png)

**Spela:** https://beatlabbet.skolappar.org · **På Skolappar:** [skolappar.org/app/beatlabbet](https://www.skolappar.org/app/beatlabbet) · öppen källkod (MIT)

## Om appen

Beatlabbet låter eleven bygga beats i ett rutnät med 16 steg – kick, virvel, hihat, bas och ackord – där alla ljud skapas direkt i webbläsaren. Samtidigt syns matematiken i musiken: tempo är proportionalitet (60 000 / BPM = millisekunder per slag) och notvärden är bråk av en takt. Eleven tappar takten och appen mäter tempot, bygger förenklade mönster för olika stilar, ordnar intro, vers, refräng och brygga till en låt och räknar ut hur lång den blir. I Studion gör eleven en egen beat och delar den med en kod i länken; inget sparas på nätet. Allt går också att göra utan ljud.

## Läroplanen

Beatlabbet följer Lgr22 och tränar det här centrala innehållet:

- **Matematik, åk 7–9 – Taluppfattning och tals användning:** Matematiska lagar och regler samt deras användning vid beräkningar med tal i bråk-, decimal- och potensform. (MA.7-9.1.4)
- **Matematik, åk 7–9 – Samband och förändring:** Proportionalitet och hur det används för att uttrycka skala, likformighet och förändring. (MA.7-9.5.1)
- **Musik, åk 7–9 – Musicerande och musikskapande:** Komposition i olika genrer, till exempel visor, ljudkompositioner och låtar. (MU.7-9.1.3)
- **Musik, åk 7–9 – Musikens verktyg:** Ackord-, melodi-, bas- och slagverksinstrument samt digitala verktyg för musicerande och musikskapande. (MU.7-9.2.2)
- **Musik, åk 7–9 – Musikens verktyg:** Musikaliska byggstenar: puls, rytm, tempo, taktarter, klang, tonhöjd, dynamik, fraser, perioder, musikalisk form, ackord, ackompanjemangsmodeller och basgångar. (MU.7-9.2.4)

## Om Skolappar

Beatlabbet är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Beatlabbet körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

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

## Speldata

`window.skolappar?.event(...)`: `round_start` och `level` (stationens nummer 1–6) när en station startar,
`round_done` med procent när den är klar, `hint` vid ledtråd eller fel svar, `sound_off` när ljudet stängs av.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
