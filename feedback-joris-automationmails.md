# Feedback van Joris op de automation- en repeat-bookingmails

Alle open comments uit de Vercel-toolbar op `main`, opgehaald op 7 december 2026. Per mail, met de link naar de preview.

## Automations

### Winkelmandje 2 (2 dagen na verlaten) (tf022)
https://vialuxury.vercel.app/automation/v01_tf022_fl011_nl-NL_2_abandoned_cart

- Subject line is een beetje gek, alsof wij niet weten of die datums vrij zijn. Waarom vragen we dit aan de klant? Beter: Je datums zijn nog beschikbaar. We hebben het even voor je gecheckt, bij het schrijven van deze email is <datum> nog beschikbaar. Rond je boeking snel af om beschikbaarheid te garanderen (of zoiets)
- "Twijfel je" niet gebruiken, zie eerder comment over negatieve perceptie, dus beter " Staan je datums (spreektaal) nog niet vast? De CTA |laat het ons weten" vind ik verwarrend, niet duidelijk wat er nu verwacht wordt, boeking afronden of bellen over datums?

### Winkelmandje 3 (3 dagen na verlaten) (tf023)
https://vialuxury.vercel.app/automation/v01_tf023_fl011_nl-NL_3_abandoned_cart

- Geen twijfel copy. "Dit is wat gasten vonden van hotel des indes. De review van x zal je verbazen" (dat laatste krijgen we er vast niet doorheen, maar zou wel goed werken)
- In plaats van andere boekten ook "Geselecteerd voor jou" omdat we dat bovenin beloven
- Ik zou hier direct de reviews onder willen zien, anders begrijp ik de mail niet. De rond je boeking af knop daar direct onder. De weergave van het bekeken arrangement kan veel compacter. Zoals bij de na 2 uur na verlaten variant (dus zonder prijs etc)

### Winkelmandje 4 (4 dagen na verlaten) (tf024)
https://vialuxury.vercel.app/automation/v01_tf024_fl011_nl-NL_4_abandoned_cart_discount_10euro

- Hier zelfde truck als bij de eerste verlaten winkelmand mail: rondaf knop bovenaan, daaronder, compacte weergave

### Bekeken arrangement 1 (2 uur na bekijken) (tf025)
https://vialuxury.vercel.app/automation/v01_tf025_fl012_nl-NL_1_abandoned_browse

- Hinkt op 2 gedachten: link naar waar je naar zocht + een lijst met nieuwe dingen die we vonden. Loopt nu niet logisch. Alternatief: Je bekeek Landgoed Lauwolt. Een mooie keuze. Hierbij nog de link voor als je verder wilt gaan. KNOP er direct onder. Dus zelfde als verlaten winkelmand. Nog een idee: Als de bezoeker NOOIT winkelmandje 1 en Bekeken arr. 1 allebei krijgt, dan design en tekst van winkelmandje 1 gebruiken. Die is het meest direct/best

### Bekeken arrangement 2 (1 dag na bekijken) (tf026)
https://vialuxury.vercel.app/automation/v01_tf026_fl012_nl-NL_2_abandoned_browse

- Deze tekst is niet helemaal logisch en geeft geen antwoorde op de titel. Vraag in subject is ook minder sterk qua CTR Voorstel: Subject: Dit maakt Landgoed Lauswolt nog bijzonderder Geen titel (dan hebben we een persoonlijk bericht fomrmat) Tekst: Beste Sanne, Wist je dat er van alles bij zit? Bekijk hieronder wat er allemaal inclusief is. (copy moet beter, maar voor het idee) En dan alle includes tonen in de kaart

### Bekeken arrangement 3 (2 dagen na bekijken) (tf027)
https://vialuxury.vercel.app/automation/v01_tf027_fl012_nl-NL_3_abandoned_browse

- Bij het door jou bekeken arrangement is de CTA beter: Ga verder (meer persuasief, je hebt het immers al bekeken)
- geen goeie subject (negatief). Subject: Wat dacht je van deze? Geen titel Beste Sanne, Gasten die interesse hadden in Landgoed Lauswolt, boekten vaak ook de volgende deals. Misschien interessant voor jou!

### Zoekopdracht 1 (1 minuut na zoeken) (tf028)
https://vialuxury.vercel.app/automation/v01_tf028_fl013_nl-NL_1_abandoned_search

- Ik vind dit niet zo mooi eerlijk gezegd, mis de iconen. Onder elkaar is overzichtelijker in een mail (ook mobiel)

### Zoekopdracht 2 (1 dag na zoeken) (tf029)
https://vialuxury.vercel.app/automation/v01_tf029_fl013_nl-NL_2_abandoned_search

- Als de titel niet iets heeft toetevoegen aan de subject, dan geen titel, maar aanhef, lijkt me een goede regel.
- Subject: vraag is minder goed converterend. Alt: Dit zijn onze favo's voor jouw zoekopdracht

### Zoekopdracht 4 (7 dagen na zoeken) (tf031)
https://vialuxury.vercel.app/automation/v01_tf031_fl013_nl-NL_4_abandoned_search

- Niet jouw optimale verblijf gevonden is te negatief. Alternatief: Wil je verder gaan met ontdekken? We hebben je zoekopdracht bewaard!
- Te negatief. "Thema" is vakjargon van Vialuxury. Alternatief: Van welk soort uitje wordt je blij? En de 1 klik tekst daaronder, niet onder de thema's.

## Repeat booking

### Review (1 dag na vertrek) (tf010)
https://vialuxury.vercel.app/repeat-booking/v01_tf010_fl010_nl-NL_1_repeatbooking_short_review

- De footer met een gapend gat aan de rechterkant is visueel uit balans, zoals eerder aangegeven. Ik denk dat we dat moeten meewegen. Het is nu ook makkelijker om de verkeerde aan te klikken per ongeluk, omdat ze te dicht bij elkaar staan (moet 30 pixels ruimte tussen verschillende knoppen is de algemene richtlijn). Laten we echt vanuit UX kijken.
- Deze knop is misschien verwarrend, omdat we willen dat je op een ster klikt. Als je 'm al zou gebruiken is betere copy: "Beoordeel je verblijf" en dan een tekstlink misschien (schrijf review klinkt als veel werk, beoordeel klinkt als 1 klik)

### Nagenieten (3 dagen na vertrek) (tf011)
https://vialuxury.vercel.app/repeat-booking/v01_tf011_fl010_nl-NL_2_repeatbooking_short_when_again

- Deze mail snap ik niet. Geen waarde voor klant, geen sales opportunity en dus alleen maar kans op opt-out. ik dacht dat we de nageniet mail zouden vervangen door een mail waarin we vragen wanneer je volgende vakantie is.

### In dezelfde sfeer (7 dagen na vertrek) (tf012)
https://vialuxury.vercel.app/repeat-booking/v01_tf012_fl010_nl-NL_3_repeatbooking_short_memories

- De koppen zien er niet uit als knoppen, chevron toevoegen
- Ik denk dat deze subject line aversie kan oproepen: hoe weet je mijn smaak? "in de sfeer" wordt nu 3x gebruikt in bovenkant mail, meer variatie is nodig. Suggesties: Subject: Dit zijn hotels met dezelfde vibe
- "Niet jouw ding" is te negatief, we mogen onze klanten geen negatieve beoordelingen 'in de mond leggen". Wordt over het algemeen afgeraden vanuit marketing-communicatie wetenschap. "Waar wil je meer van zien?" is een betere

### Terugkomactie €20 (14 dagen na vertrek) (tf013)
https://vialuxury.vercel.app/repeat-booking/v01_tf013_fl010_nl-NL_4_repeatbooking_short_discount_20euro

- Dit verblijf hoeft niet in de mail, het gaat om de coupon

### Seizoensthema (60 dagen na vertrek) (tf015)
https://vialuxury.vercel.app/repeat-booking/v01_tf015_fl010_nl-NL_6_repeatbooking_short_memories

- Subject: Hier is inspiratie voor de komende weken

### Waar heb je zin in? (90 dagen na vertrek) (tf016)
https://vialuxury.vercel.app/repeat-booking/v01_tf016_fl010_nl-NL_7_repeatbooking_short_memories

- Subject: Zo krijg je echt de beste persoonlijke aanbiedingen!
- Hier moeten de knoppen bovenaan de mail lijkt me

### Bijna een jaar geleden (10 maanden na vertrek) (tf017)
https://vialuxury.vercel.app/repeat-booking/v01_tf017_fl010_nl-NL_8_repeatbooking_year_remember

- Titel boven lijst
- Subject: Hier was je een jaar geleden ...
- CTA: Nog een keer beleven

### Herinnering jaar (11,5 maand na vertrek) (tf019)
https://vialuxury.vercel.app/repeat-booking/v01_tf019_fl010_nl-NL_10_repeatbooking_year_discount_25euro

- Boven een lijst suggesties altijd een titel, dat is beter voor conversie
  - Joris: liefst een titel die nieuwsgierigheid opwekt

### Precies een jaar geleden (1 jaar na aankomst) (tf020)
https://vialuxury.vercel.app/repeat-booking/v01_tf020_fl010_nl-NL_11_repeatbooking_year_again

- Boven de lijst met suggesties moet altijd een titel.
- Datum moet hier groot, plaatje bovenaan, zie concept. De herinnering eerst communiceren. Check beschikbaarheid werkt beter dan bekijk
