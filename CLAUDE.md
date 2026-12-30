# ViaLuxury prototype (Nuxt 4)

Eén Nuxt-app met meerdere, volledig losstaande prototypes naast elkaar. Elk
prototype heeft zijn eigen namespace (map-suffix, component-prefix, composable-
prefix, localStorage-keys, CSS-bestanden) zodat ze elkaar nooit raken:

| Prototype | Mappen | Prefix | Routes | CSS |
|---|---|---|---|---|
| Release 1 (R1, "Redesign") | `*-first-release` | `FirstRelease*` / `useFirstRelease*` | `/first-release/...` | `fr-*.css` |
| Release 2 (R2, "Variable Travel Group") | `*-second-release` | `SecondRelease*` / `useSecondRelease*` | `/second-release/...` | `sr-*.css` |
| Multi Hotel Trip (MHT) | `*-multi-hotel-trip` | `MultiHotelTrip*` / `useMultiHotelTrip*` | `/multi-hotel-trip/...` | `mht-*.css` |
| MVP 12-11-2026 (MVP) | `*-mvp-trip` | `MvpTrip*` / `useMvpTrip*` | `/mvp-trip/...` | `mvp-*.css` |
| Prijscommunicatie (PC) | `*-prijscommunicatie` | `Prijscommunicatie*` / `usePrijscommunicatie*` | `/prijscommunicatie/...` | `pc-*.css` |
| Countdown (feature) | `*-countdown` | `Countdown*` / `useCountdown*` | `/countdown/...` | `cd-*.css` |
| Huisstijl / Northstar | bevroren oude prototypes | `Huisstijl*` / `Northstar*` | | |

Startscherm: `app/pages/index.vue`. Gedeeld: `app/data`, `app/types`,
`app/i18n`, `app/assets/css/{variables,base,typography,fonts}.css`.

R1 heeft sinds 2026-09-29 ook de checkout met room table (`app/pages/first-release/checkout/*`,
mobiele site `app/pages/first-release/m/checkout/*`, `components-first-release/checkout/*`,
`app/data/fr-checkout/`, `fr-checkout.css` gescoped onder `.fr-checkout`, middleware
`fr-mobile.global.ts`). Het is een poort van de MHT-checkout zónder vakantielogica; de
MHT-checkout wijkt daardoor sterk af, dus R1-checkoutwijzigingen leveren bij de automatische
sync (zie hieronder) vaak conflicten op — die in de MHT-bestanden oplossen.

## Features: losstaande kopieën van R1 per feature

Onder het kopje "Features" op het startscherm staan versies van de website waarin we één feature
uitproberen. "Countdown" (2026-12-21) is de eerste: een volledige kopie van R1 gemaakt met
`scripts/copy-r1-to-countdown.sh` (inclusief checkout, `app/data/cd-checkout/`, `cd-checkout.css`,
middleware `cd-mobile.global.ts`, localStorage `vl_cd_*`). Volgt R1 niet; werk alleen in de
`*-countdown`-bestanden.

De feature zelf: een aflopende klok op het uitgelichte arrangement (Des Indes, culinair verblijf),
tot het einde van de dag. `useCountdownDeal` (klok + `isCountdownDeal`) en `CountdownDealTimer`
(varianten `card`, `deal`, `plat`). Op de dealkaarten en de arrangementpagina een rood vlak met
klokje, in de favorieten en de checkout rode tekst met het kortingspercentage ervoor, zoals de
tijdelijke acties van grote webshops. `/countdown/favorieten` toont de bewaarde arrangementen.

## Prijscommunicatie = losstaande kopie van R1 (sinds 2026-12-02, niet gesynchroniseerd)

Project om manieren van prijscommunicatie naast elkaar te leggen en te kiezen welke we testen. Gemaakt
met `scripts/copy-r1-to-prijscommunicatie.sh` (eenmalig; R1 inclusief checkout, `app/data/pc-checkout/`,
`pc-checkout.css` onder `.pc-checkout`, middleware `pc-mobile.global.ts`; cookies/localStorage `vl_pc_*`,
body-klasse `vl-release-pc`). Volgt R1 niet; wijzigingen alleen in de `*-prijscommunicatie`-bestanden, R1
blijft ongewijzigd. Alle stappen doen mee: homepage, zoekresultaten (dealkaarten) en kaart, dealpagina,
room table en checkout.

Stand 2026-12-10 (gaat vóór alles hieronder): (2026-12-14) De schakelaar Nudge heeft een vierde stand "Alleen VL" (Uit | Percentage | Besparing | Alleen VL; `PRICE_ROWS` nr 4 met `only: true`, `nudge` 4, cookie `vl_pc_nudge=4`, variantcodes en `?prijs=` t/m 4, bijvoorbeeld `E4`): op de foto staat op de plek van de nudge "Alleen op ViaLuxury €369", de prijs van de variant nog een keer (het grote bedrag, bij een prijs per persoon met "p.p." erachter; het bedrag groot zoals het percentage, `.pcn--pct`), zonder i-tje, want er is geen vergelijking met los boeken. In de rekensom staat bij deze stand geen besparing. Ook: (2026-12-13) Het i-tje bij een prijs per persoon (variant 3, 4 en 5, niet per nacht, zonder ledenkorting) is herschreven (`lines` in `quoteFor`; gaat vóór de splitsing "Nu online / Later bij het hotel" en de regel "Per persoon, incl. …" voor deze varianten hierna): de som laat de vermenigvuldiging zien en is een rechte optelsom. Kosten los (variant 4): "Arrangement: 2 personen x €169" €338, "Servicekosten (per boeking)", "Toeristenbelasting (2 personen, 2 nachten)", "Totaal voor 2 personen" €373,40, en klein eronder "Je betaalt €365,50 nu online bij ViaLuxury en €7,90 toeristenbelasting later bij het hotel."; de prijs per persoon inclusief kosten staat er niet meer in, alleen het totaal. De inleiding (`ppIntro`) is "De vanafprijs per persoon is zonder servicekosten en toeristenbelasting. Hieronder zie je wat je met 2 personen in totaal betaalt." Kosten erin (variant 3 en 5): "Totaal: 2 personen x €189" €378, klein "Servicekosten en toeristenbelasting zitten in de prijs." en dezelfde betaalregel. De totaalprijzen, per nacht en ledenkorting houden de oude opbouw. Ook: (2026-12-13) "inclusief" staat voluit in de sterretjestekst bij het prijslabel ("* Totaal voor 2 personen, inclusief belastingen en toeslagen.", `pcLabelFoot`) en in de groene regel van het gewone prijsblok ("Inclusief belastingen en toeslagen", `.pcp__incl`; ook in de plakkende balk en de zijbalk van de dealpagina); gaat vóór "incl." in die twee teksten hierna. Niet gewijzigd, want daar past het niet: de tekst ín het prijslabel ("incl. belastingen / en toeslagen"), variant 5 in Plain ("Min. 2 pers., incl. belasting + toeslagen"), de room table en de rekensom. De sterretjestekst hangt in: de tweede regel begint onder de tekst, niet onder het sterretje (`.pcl__foot--star`, 8 px). Ook: (2026-12-13) Plain, dealkaart: de totaalregel onder de prijs per persoon ("Totaal v.a. €365 voor 2 personen") heeft hetzelfde font als de regel met het aantal nachten erboven: 13 px, vet (was 14 px, 600; `.pcp--card .pcp__sub--total`). Op de dealpagina is het niet gewijzigd. Ook: (2026-12-13) Op "Gekozen varianten" staat "Met o.a." uit (`FIXED.withOa` false in `gekozen.vue`; gaat vóór ""Met o.a." aan" hierna): boven de inclusies staat alleen "Arrangement", bij het prijslabel met eronder "2 nachten, 2 personen". Ook "Prijs voor" staat daar uit (`FIXED.priceFor` false; gaat vóór ""Prijs voor" aan" hierna): boven de prijs staat "2 nachten" of "2 nachten, 2 personen" zonder "Prijs voor". Een klik op een kaart zet beide schakelaars ook in het prototype uit. Ook: (2026-12-13) "Gekozen varianten": het beige prijslabel is nu het voorstel en zwart het alternatief (gaat vóór "labelkleur zwart" en "B alt, Alternatief: beige prijslabel" hierna): `LABEL` in `gekozen.vue` heeft `labelColor` 1, `LABEL_BLACK` (`labelColor` 0) is de kaart "B alt, Alternatief: zwart prijslabel"; ook B en C in het scenario "als huidig wint" zijn dus beige. Ook: (2026-12-13) Label 2 heeft een schakelaar "Headerkleur" (na Labelkleur) voor de kop boven op het label, met dezelfde kleurstalen als de kop van het Prijsblok (Beige | Zwart | Lichtgroen | Trustpilot-groen | Donkergroen; gaat vóór "De kop is altijd zwart" hierna) maar een eigen stand: `head2Color` 0, 2, 3, 4, 5 / `setHead2Color`, cookie `vl_pc_head2`, standaard zwart, klasse `pcl__label2-head--N`. De vorm van de kop is een SVG-masker, de kleur de achtergrondkleur. De tekst in de kop loopt weer mee met de helling en de kop is 26 px (de rechte tekst van dezelfde dag is teruggedraaid). Ook: (2026-12-13) Label 2: de twee bovenhoeken van de zwarte kop zijn rond (straal 4 px); de vorm van de kop is daarom een SVG-achtergrond in plaats van een `clip-path`. Ook: (2026-12-13) Label 2 bijgesteld (gaat vóór "recht aan de bovenkant", "120 × 139 px" en de twee regels in de kop hierna): de bovenrand van de zwarte kop loopt parallel aan de schuine bovenrand van het label (17,8 px verval, `clip-path` op `.pcl__label2-head`), de kop is een band van 26 px en de figuur 120 × 122 px; de tekst in de kop loopt mee met de helling (8,4 graden). In de kop staat één regel: bij een totaalprijs (variant 1 en 2) alleen "2 personen" met het dubbele personen-icoontje, bij een prijs per persoon (variant 3, 4 en 5) alleen "2 nachten" met het klokje. Bij de totaalprijs staat het aantal nachten als bovenste vinkje bij de inclusies: "2x overnachting" (`pcBullets` in `DealCard`). Ook: (2026-12-11) De schakelaar Prijs heeft een vierde stand "Label 2" (Plain | Label | Label 2 | Blok; `priceLabel` 5, cookie `vl_pc_label=5`; in `DealCard` `pcLabel2`, klasse `pcl--label2`, indeling van Midden dus `pcLabelLayout` 2). Boven op het label staat een zwarte kop (`.pcl__label2-head`): recht aan de bovenkant, de zijkanten loodrecht naar de bovenste hoeken van de schuine vorm, die daar scherp zijn (`PriceLabel`-prop `sharp`, klasse `pcl-label--sharp`), samen één figuur van 120 × 139 px. In de kop in het wit "2 nachten" met het klokje en "2 personen" met een dubbel personen-icoontje; boven de inclusies staat dan alleen nog "Arrangement" (met "met o.a."), ook in de eyebrow bij Dealtitel 1st. De kop is altijd zwart; Labelkleur kleurt alleen het schuine deel eronder. Schakelaars bij Label 2: Labelkleur, Asterisk, "Met o.a.", Arr., Dealtitel; geen Positie en geen Compact. Ook: (2026-12-11) Ook de tekst van de schakelaar "Alles inbegrepen" op Nee luidt nu "incl. belastingen en toeslagen" in plaats van "incl. belastingen en kosten" (gaat vóór die tekst hierna; `allInText`, het label op twee regels "incl. belastingen / en toeslagen", variant 5 "Min. 2 pers., incl. belasting + toeslagen", enkelvoud, anders past het niet op één regel, de i-tjes en de zin bij de kalender). Ook: (2026-12-11) Het schuine prijslabel is weer iets kleiner (gaat vóór "130 px" hierna): rechterkolom minimaal 120 px, label 120 × 96 px (padding 15 / 22 / 11 / 4), het sterretje direct achter het totaal (geen marge); het sterretje blijft 5 px binnen de schuine rand en de knop is 120 px. Ook: (2026-12-11) Het i-tje achter de prijs per persoon van variant 4 (I) begint in prijsblok en prijslabel met "De vanafprijs van €165 per persoon is zonder servicekosten en toeristenbelasting. Het totaal vanaf €365 voor 2 personen is inclusief belastingen en kosten." (`ppIntro`; zonder het kostenbedrag "samen €35,40", want dat geldt voor 2 personen en verwart naast een prijs per persoon; met een gekozen datum "De prijs van" en "Het totaal van"). Ook: (2026-12-11) Het schuine prijslabel is groter: de rechterkolom is minimaal 130 px (was 104; `.pcl__cols`), het label 130 × 100 px met 24 px marge rechts, zodat het sterretje achter het totaal binnen de schuine rand valt (6 px vrij); de knop "Bekijk" volgt de kolom en is dus even breed als het label. In het label staat "Totaal v.a. €365" met een hoofdletter. Ook: "Incl. toeristenbelasting en servicekosten" luidt overal "Incl. belastingen en toeslagen" (prijsblok, room table, rekensom, sterretjestekst bij het prijslabel; gaat vóór die tekst hierna; "incl. belastingen en kosten" van de schakelaar "Alles inbegrepen" is niet gewijzigd), en bij een totaal onder een prijs per persoon staat "v.a.": "Totaal v.a. €365 voor 2 personen" in het prijsblok (alleen waar ook "Vanaf" staat, prop `from`; dus niet in de room table en de rekensom) en "totaal v.a. €365" in het prijslabel (daar 12 px in plaats van 12,5, anders past het niet) en "Totaal v.a. €378" in het Blok. Ook: "Gekozen varianten" staat volledig los van de schakelaars van het overzicht: de presets in `gekozen.vue` zetten álle instellingen vast (`FIXED`, ook blokkleur, headerkleur, stickerkleur, Alle inclusions, Percentage Onder, prijsopbouw), en `Preset.vue` geeft de instellingen als ref door. Getest met alle cookies van het overzicht omgegooid: de twaalf kaarten blijven gelijk. Ook: "Gekozen varianten", ronde 2: in de twee A/B-scenario's staat rechts naast B, 48 px los met een stippellijntje ervoor, een derde kaart "B alt, Alternatief: beige prijslabel" (`alt` in `gekozen.vue`, `LABEL_BEIGE`: dezelfde nieuwe vormgeving met `labelColor` 1); niet in het scenario "als huidig wint". Ook: "Gekozen varianten", ronde 2: elk scenario is een nieuwe test met eigen letters (geen B tegen B meer; gaat vóór "Als B wint" hierna). Als "prijs per persoon" wint: A "Prijs per persoon, huidige vormgeving" tegen B "Prijs per persoon, nieuwe vormgeving"; als "totaalprijs" wint: A "Totaalprijs, huidige vormgeving" tegen B "Totaalprijs, nieuwe vormgeving"; als "huidig" wint: A Huidig, B "Prijs per persoon, nieuwe vormgeving", C "Totaalprijs, nieuwe vormgeving". "Nieuwe vormgeving" is de term voor de kaart met het prijslabel (`round2`, `r2` in `gekozen.vue`). Ook: In het schuine prijslabel van een prijs per persoon (variant 3 en 4) staat "totaal: €365" groter (12,5 px, 600, wit; `.pcl-label__sub--sum`) en echt gecentreerd onder de prijs: het sterretje hangt er absoluut achter (`.pcl-label__sum-star`) en telt niet mee bij het centreren. Ook: Op "Gekozen varianten" staan geen termen van het overzicht (de lezers kennen dat scherm niet): geen "variant 4" of "variant 1" maar de naam ("Arrangement per persoon, totaal alles inbegrepen eronder" voor B, "Alles inbegrepen, totaal" voor C), en geen "Plain" maar "dichtbij huidig"; in ronde 2 heten de kaarten "Dichtbij huidig" en "Met prijslabel". Ook: Op "Gekozen varianten" staat de charmprijs uit (gaat vóór "Charmprijs aan" hierna; `SOFTENERS.charm` false, dus geen regel "marge door afronden"); de sectie "Daarna" is een lijst van prijsverzachters die in ronde 1 en 2 niet gebruikt worden en daarna interessant zijn om te testen: charmprijs, ledenkorting, ViaLuxury punten, besparing als bedrag in plaats van het percentage, prijs zonder euroteken, flexibel reisgezelschap. Ook: "Gekozen varianten" bijgesteld (gaat vóór de beschrijving hierna): `gekozen.vue` importeert het preset-blok expliciet (`PcPreset`), want als automatisch geregistreerd component werd het in de browser niet altijd geladen en volgden de kaarten dan toch de schakelaars (bijvoorbeeld Blok). De lijstjes "Vormgeving in ronde 1", "Prijsverzachters" en "Vormgeving van het prijslabel" en de regel "Nog te doen: checken bij Sven" zijn weg; onder elke ronde staat links alleen nog een "waarom" (ronde 2: "Waarom vinden we het label beter?": minder druk, meer on-brand, onderdelen beter te onderscheiden). De inleiding zegt dat het een voorstel is om de huidige non-compliant prijscommunicatie te vervangen, met een link naar het overzicht. Ook: Nieuwe pagina "Gekozen varianten" (`/prijscommunicatie/gekozen`, `app/pages/prijscommunicatie/gekozen.vue`; tweede knop in het vak "Prijscommunicatie" op het startscherm) met de A/B-teststrategie van Joris (nog te checken bij Sven; gaat vóór elk ouder A/B-testvoorstel hierna). Ronde 1: A = Huidig, B = variant 4 (I), C = variant 1 (D), in de vormgeving Plain ("Prijs voor" aan, "Met o.a." aan, Compacte prijs uit, Arr. oranje), met de toelichting van het overzicht erboven. Prijsverzachters in alle rondes: nudge Percentage, Euroteken en Charmprijs aan, Ledenkorting, punten en Flexibel reisgezelschap uit, "Alles inbegrepen" nee. Rationale: zo min mogelijk vormgeving veranderen, zodat een tegenvallend resultaat aan de prijsweergave ligt. Ronde 2 (alleen de dealkaart verandert): de winnaar in Plain tegen dezelfde variant met het prijslabel (Label, positie Midden, labelkleur zwart, Asterisk aan, "Met o.a." aan, Arr. zwart, Dealtitel 2nd), omdat Plain te druk is door de verplichte juridische teksten; wint A, dan A opnieuw tegen B en C met het prijslabel. Daarna te testen: charmprijs, prijzen naar boven afronden. Techniek: elke kaart op die pagina heeft vaste instellingen via `PrijscommunicatiePreset` (`components-prijscommunicatie/global/Preset.vue`, `provide(PC_PRESET_KEY, settings)`); `usePrijscommunicatieVariant` leest die met `inject` en laat ze vóór de schakelaars gaan, zodat Plain en Label naast elkaar kunnen staan. Een klik op een kaart zet de echte schakelaars op die instellingen en opent het prototype. Ook: variant 5 (C) heeft bij "Alles inbegrepen" nee de korte regel "Min. 2 pers., incl. belastingen + kosten" (één regel, `minText` in `PriceBlock`). Ook: variant 1 en 2 (D en H) tonen bij "Alles inbegrepen" nee in het gewone prijsblok niet meer "incl. belastingen en kosten" achter de prijs, maar op een eigen regel eronder in het groen, niet vet, "Incl. toeristenbelasting en servicekosten" (`.pcp__incl`, gelijk aan variant 3 en 4); het i-tje blijft achter de prijs. Ook: Nieuwe copy-schakelaar '"Alles inbegrepen"' (Ja | Nee, standaard Nee; `allInWord` / `setAllInWord`, cookie `vl_pc_allin`, tekst via `allInText` in `usePrijscommunicatieVariant`; staat in de groep Prijsverzachters na Flexibel reisgezelschap): "alles inbegrepen" riekt naar all-inclusive en dat zijn de arrangementen niet (vaak één avond diner, geen lunch), dus bij Nee staat overal waar die tekst bij de prijs stond "incl. belastingen en kosten" (gaat vóór elke "alles inbegrepen" hierna): `PriceBlock` (achter de prijs, "Minimaal 2 personen, incl. belastingen en kosten", "Totaal €396 incl. belastingen en kosten", de compacte regel), `PriceLabel` (op twee regels "incl. belastingen / en kosten", in het schuine label 9,5 px; `.pcl-label__allin`), de zin bij de kalender (`priceKind`) en de i-tjes. De namen van de varianten op het overzicht ("Alles inbegrepen, totaal") zijn niet gewijzigd. Ook: Op het startscherm van de app heeft het vak "Prijscommunicatie" alleen nog de knop "Overzicht varianten"; de knop "Prototype" (en `startPrijscommunicatie` in `app/pages/index.vue`) is weg. Ook: Alle ronde stickers zijn even groot: 104 px (`SPOT_ROUND`; gaat vóór "88 tot 128 px" hierna); past dat niet in de vrije ruimte, dan vervalt de sticker op die kaart. Ook: De tekst in de ronde sticker staat in het logofont ResotYc (`public/fonts/resotyc`, gewicht 400, hoofdletters), niet meer in Recoleta. Ook: De ronde sticker heeft een icoontje boven de tekst (`SPOT_ICONS`: fonkeling bij NIEUW!, ster bij SUPER DEAL, diamant bij EXCLUSIEF, bliksem bij LAST MINUTE, druppel bij WELLNESS en SPA KAMER) en is alleen nog zwart met wit of beige met zwart; donkergroen is vervallen (NIEUW! en LAST MINUTE beige, EXCLUSIEF en SUPER DEAL zwart; gaat vóór de kleuren hierna). Ook: Sticker en Schaarste bijgesteld (gaat vóór "84 px, 30 graden", de afgebroken woorden en de claims hierna): de ronde sticker is veel groter (zo groot als de ruimte toelaat, 88 tot 128 px, het font schaalt mee; `spotGeo.size`), 10 graden gekanteld, woorden worden niet afgebroken ("EXCLUSIEF" op één regel) en de kleur hangt af van het label (`SPOT_TONES`: NIEUW! donkergroen met wit, EXCLUSIEF zwart met wit, SUPER DEAL en LAST MINUTE beige met zwart). De schaarstebadge is groter (14 px, mag over twee regels) en de claims zijn specifiek (`SPOT_CLAIMS`): "Nog 5 beschikbare aankomstdata in december", "Vaak geboekt voor april", "Veel bekeken", "Nog 3 beschikbare aankomstdata in december", "Vaak geboekt voor de meivakantie"; de fietsvakantie krijgt "Meest geboekt 2026"; een deal met echt weinig kamers "Nog 2 kamers beschikbaar in december". Ook: De schakelaar "Fun" (Aan | Uit) links van "Eerder bekeken" is vervangen door de schakelaar "Linksonder" met vier knoppen onder elkaar: Leeg | Tekening | Sticker | Schaarste (`PC_SPOTS`, `pcSpot` / `pcSetSpot`, cookie `vl_pc_spot` 0 t/m 3, in `home.vue`; `vl_pc_fun` volgt mee; zelfde voorwaarden als Fun: Plain en Blok, niet bij Dealtitel 1st, niet op de uitgelichte kaart met de handgeschreven tekst). Tekening is de oude Fun. Sticker en Schaarste lopen via de `DealCard`-prop `pc-spot` (`sticker` | `scarcity`; `pcSpotShow`, `measureSpot`, `.pcl__spot`) en staan op dezelfde plek als de tekening (Blok linksonder, Plain rechts van de inclusies, alleen als het past). Sticker: het label van het hotel (NIEUW!, EXCLUSIEF, SUPER DEAL, LAST MINUTE) als ronde zwarte sticker met witte tekst (84 px, 30 graden naar links gekanteld, `.pcl__spot-round`); het label op de foto vervalt dan; een hotel zonder label krijgt niets. Schaarste: een beige badge met zwarte tekst en een icoontje (`.pcl__spot-badge`; klokje of mensje), per deal een andere claim uit `SPOT_CLAIMS` ("Nog 2 beschikbaar", "Veel bekeken", "Nog 3 beschikbaar", "Vaak geboekt", "Nog 4 data in december", "12 keer geboekt deze week"; verzonnen voorbeeldclaims); heeft de deal echt minder dan 4 kamers, dan is de claim "Nog X beschikbaar" en vervalt dat stickertje op de foto. Ook: De schakelaar "A | B" links van "Uitgelicht" staat nu ook bij Prijs = Plain (gaat vóór "zonder schakelaar" hierna): A is de tekst met het pijltje ("Dit is wat je betaalt. …"), B is "Echt een / goede deal! / Gr. Yvette" zonder pijltje; dezelfde stand (`vl_pc_note`) als bij Blok. De schakelaar staat er bij Plain en Blok, alleen bij variant 1, 2 en 3; bij variant 4 en 5 staat altijd B, en bij Label en "Huidig" is er geen handgeschreven tekst. Ook: Blok met Dealtitel 1st bijgesteld (gaat vóór "een lijn over de hele breedte" en "dealtitel 2 (`1fr`)" hierna): geen lijn meer, de inclusies hangen direct aan de dealtitel (12 px) en het hotel blijft onderaan; extra hoogte komt tussen de inclusies en het hotel (rij 5 is `1fr`), dus de prijsblokken van een rij staan niet meer gelijk als de dealtitels een ander aantal regels hebben. Ook: Label met Dealtitel 1st: de lijn tussen inclusies en hotel is weg en het hotel staat onderaan (rij 4 rekt mee in plaats van rij 6; `.pcl.pcl--deal-first:not(.pcl--block)`), en een klik op Dealtitel 1st bij Label zet Arr. op oranje (`pickDealFirst` in `index.vue`; terug naar 2nd zet hem weer op zwart als hij nog oranje is), zodat de eyebrow "Arrangement van 2 nachten voor 2 personen" daar standaard oranje is. Ook: Blok met Dealtitel 1st is opnieuw ingedeeld (gaat vóór de beschrijving van `pcl--block.pcl--deal-first` hierna): dealtitel, dan een lijn over de hele breedte boven de inclusies en het prijsblok, links de inclusies en helemaal onderaan het hotel (naam, sterren, plaats), met de plaatsnaam onderaan gelijk met de knop; de lijn tussen inclusies en hotel is weg. Rijen: eyebrow 1 (verborgen), dealtitel 2 (`1fr`, vangt extra hoogte op), lijn 3, inclusies 4, kortingssticker 5, hotel 6; blok en knop rij 4 t/m 6. Gemeten op de zoekresultaten (1440 px, variant 3, 32 rijen): lijnen en prijsblokken staan in elke rij gelijk en de plaatsnaam ligt overal gelijk met de knop. Ook: bij Prijs = Label is de knop op een kaart met een eigen knoptekst (uitgelichte kaart, "Bekijk arrangement"; klasse `pcl--widecta`) zo breed als zijn tekst in plaats van zo breed als het label, en loopt hij naar links uit. Ook: Fun bestaat niet bij Dealtitel 1st (Blok): de schakelaar is dan weg en er staat geen tekening (`pcFunLayout` in `home.vue`, `pcDealFirstOn` in `pcFunPick`), want daar ging de plaatsing mis. Ook: Uitgelichte kaart bij Plain: de handgeschreven tekst staat niet meer rechts boven de knop maar zo dicht mogelijk bij de inclusies (18 px rechts van de langste regel, bovenkant gelijk met het titeltje "Arrangement"; `left` en `top` in `noteGeo`), en luidt bij variant 1, 2 en 3 "Dit is wat je betaalt. / Bij ons geen extra / verborgen kosten / in de checkout! / Gr. Yvette van ViaLuxury" (ondertekening op één regel, 14 px); het pijltje begint onder de tekst en buigt naar de prijs (gaat vóór "rechts boven de knop" en "extra kosten!" hierna). Ook: De Fun-tekeningen en het streepje onder de inclusie zijn lichter potloodgrijs (#A3A3A3 in plaats van #6B6B6B) en iets dunner getekend (1,25 in plaats van 1,5); de handgeschreven tekst en het pijltje op de uitgelichte kaart blijven #6B6B6B. Ook: De uitgelichte kaart heeft bij Plain ook bij variant 4 en 5 een handgeschreven tekst, zonder pijltje: "Echt een / goede deal! / Gr. Yvette" rechts boven de knop (`pcPlainNote` vraagt geen `pcNoteArrow` meer), zodat daar nooit een Fun-tekening staat. Ook: Fun: ontbijt heeft drie tekeningen die per deal wisselen (`FUN_BREAKFAST` in `DealCard`: `croissant`, `toast` = toastje met kaviaar en een glas champagne, `sandwich` = een wankele sandwich van twaalf boterhammen hoog). Ook: Op de uitgelichte kaart staat nooit een Fun-tekening als daar de handgeschreven tekst staat (`pcFunPick` geeft `null` zodra `pcNote` gezet is), dus ook niet bij Blok. Ook: Fun-tekeningen bijgesteld: valetparking is een gewone autosleutel (rechthoekige greep met een lusje bovenaan en een staafje met inkepingen, geen ouderwetse sleutel met een ronde kop) met een autootje als sleutelhanger, late check-out / early check-in is iemand die in bed ligt te maffen met zzz (soort `wekker`, geen wekker meer), en bij het Kurhaus is vast de late check-out gekozen (`pcFunPick`), zodat er bij "Eerder bekeken" geen twee croissants naast elkaar staan. Ook: Fun bij Plain: de tekening staat zo dicht mogelijk bij de inclusies (12 px rechts van de langste regel, niet meer tegen de rechterrand), recht (niet gekanteld) en met de bovenkant gelijk met de eerste inclusie, of gecentreerd op het lijstje als hij lager is. Ook: de uitgelichte kaart heeft de handgeschreven tekst met het pijltje ook bij Prijs = Plain (zonder schakelaar, alleen variant 1, 2 en 3; `pcPlainNote`, `measureNote`, `.pcl__note--plain`, `.pcl__note-line` in `DealCard`; `pcNotePlain` in `home.vue`): de tekst staat rechts boven de knop en luidt daar "Dit is wat je betaalt. / Bij ons geen / extra kosten! / Gr. Yvette / van ViaLuxury" (bij Blok blijft het "verborgen kosten"), met een lang, gemeten pijltje naar de prijs (variant 3: naar de totaalprijs). De Fun-tekening vervalt op die kaart bij Plain, want de tekst staat op die plek. Het pijltje is in beide standen dunner (1,1 px) en hier en daar onderbroken (`stroke-dasharray`). Ook: Fun bij Plain: de tekening staat rechts náást de inclusies (verticaal gecentreerd op het lijstje, `top` in `funGeo`), niet meer tegen de knop aan (gaat vóór "boven de knop" hierna). Ook: Fun werkt ook bij Prijs = Plain (gaat vóór "alleen bij Prijs = Blok" hierna; de schakelaar staat er bij Plain en Blok, niet bij Label): daar staat de tekening in het gat rechts van de inclusies, boven de knop (`.pcl__fun--right`, gemeten in `measureFun` ten opzichte van `body-row`: breedte tot de langste inclusie, hoogte tot de knop), met hetzelfde potloodstreepje onder de inclusie. Ook: Fun bijgesteld (gaat vóór "met een pijltje" en "84 × 64 px" hierna): geen pijl meer (te dwingend) maar een slordig potloodstreepje onder de inclusie waar de tekening bij hoort, en de tekening groeit mee met de vrije ruimte (tot 104 px hoog en de breedte van de linkerkolom; onder de 40 px hoog vervalt hij). Ook: prototype-schakelaar "Fun" (Aan | Uit) links van de kop "Eerder bekeken" op de homepage (desktop, alleen bij Prijs = Blok; cookie `vl_pc_fun`, standaard uit; `pcFun` / `pcSetFun` in `home.vue`, `DealCard`-prop `pc-fun` op alle kaarten van de homepage). Aan: op elke dealkaart staat in de vrije ruimte linksonder een handgeschetst tekeningetje (`PrijscommunicatieFunDoodle`, `components-prijscommunicatie/global/FunDoodle.vue`: potloodgrijze lijntekeningen als SVG, 84 × 64 px) bij één van de inclusies, met een pijltje vanaf die inclusie (`pcFunPick`, `measureFun`, `.pcl__fun`, `.pcl__fun-arrow`; de plek wordt gemeten). Niet bij Percentage Onder (dan staat daar de sticker) en niet als er minder dan 50 px vrij is; bij weinig ruimte wordt de tekening kleiner. Keuze van de inclusie: eerst de bijzondere (safari = tijger, bitterballen, valetparking = sleutels, zwembad/wellness = plons, kaas, cruise = bootje, champagne/wijn = proost), anders één van de gewone, per deal een andere (diner/gerecht = ober met cloche, ontbijt = croissant, parkeren = autootje, late check-out = slapende wekker, zee/strand = parasol). Ook: de handgeschreven aanbeveling op de uitgelichte kaart (Blok) heeft twee varianten met een prototype-schakelaar "A | B" links van de kop "Uitgelicht" op de homepage (desktop, alleen bij Prijs = Blok; cookie `vl_pc_note`, standaard A; `pcNoteA` / `pcSetNote` in `home.vue`). B is "Echt een / goede deal! / Gr. Yvette" in de cirkel. A is een handgetekend pijltje (`.pcl__note-arrow`, `DealCard`-prop `pc-note-arrow`: `price` of `total`) met "Dit is wat je betaalt. / Bij ons geen / verborgen kosten! / Gr. Yvette / van ViaLuxury" (16 px, ondertekening 14 px, geen cirkel): bij variant 1 en 2 wijst het naar de prijs, bij variant 3 naar de totaalprijs. Bij variant 4 en 5 bestaat A niet: daar staat altijd B en is de schakelaar weg. Ook: de cirkel om de handgeschreven aanbeveling is flink groter en wat slordig (raakt links bijna de prijstekst) en de ondertekening is "Gr. Yvette". Ook: handgeschreven aanbeveling op de uitgelichte kaart bijgesteld (gaat vóór de beschrijving hierna): tekst en cirkel zijn potloodgrijs (#6B6B6B) in plaats van zwart, de cirkel is wijder getrokken (meer lucht om de tekst), en "2 personen" met het icoontje is weer uit de kop van het blok (het leek alsof het niet met vier kan): daar staat alleen het aantal nachten. Ook: uitzondering bij Blok op de brede uitgelichte kaart bovenaan de homepage (`DealCard`-prop `pc-note`, regels gescheiden door "|", in `home.vue` "Echt een|goede deal!|Yvette"; klasse `pcl--note`): het prijsblok is daar de helft van de kaart (1fr / 1fr) in plaats van 40%, en rechts van de prijs staat een handgeschreven aanbeveling in Caveat (het font van de gastquote in de mails; `@font-face` in `DealCard.vue`, `public/fonts/caveat`), gecentreerd op drie regels (kort, lang, kort, de naam kleiner), 4 graden gekanteld, met een handgetrokken cirkel eromheen die net niet aansluit (`.pcl__note-ring`, een open SVG-lijn). In de kop van dat blok staat naast het klokje met de nachten ook "2 personen" met het personen-icoontje van de zoekbalk. Op mobiel staat de uitgelichte kaart niet op de homepage. Ook: uitzondering bij Blok met Dealtitel 1st: is een kaart hoger dan nodig (buren in de rij zijn hoger), dan komt de extra witruimte onder de dealtitel en niet onder het hotel (`.pcl--block.pcl--deal-first .pcl__cols`: de rij van de dealtitel is `1fr`), want alleen zo staan de prijsblokken van een rij op één lijn. Gemeten op de zoekresultaten (1440 px, 31 rijen): Plain en Label (alle posities, 1st en 2nd) staan recht; Blok met Dealtitel 2nd staat in 17 van de 31 rijen scheef (tot 23 px, door het verschil in regels van de dealtitel) en Blok 1st bij variant 2 in 10 rijen (tot 7 px); die twee zijn nog niet opgelost. Ook: prijsopbouw B bijgesteld (gaat vóór de beschrijving van B hierna): onder het bedrag van het arrangement staat alleen nog "waarvan €11,85 toeristenbelasting" (rechts, klein); onder het grote "Je betaalt nu online" een gewone regel, links uitgelijnd, "Toeristenbelasting, te betalen bij het hotel" met het bedrag rechts; daaronder "Totaalprijs" vet (13 px, `.pcalc__all`). Ook: de rekensom (`PriceCalc`) heeft bij een prijs waar alles in zit (variant 1, 2, 3 en 5) een tweede opbouw, te kiezen met de prototype-schakelaar "Prijsopbouw A | B" rechts van de knop "Ik ga boeken" in de plakkende balk van de dealpagina (desktop; `calcOnline` / `setCalcOnline`, cookie `vl_pc_calc`, standaard A; geldt ook voor de kassabon in de checkout, waar geen schakelaar staat; niet bij variant 4 en "Huidig"). A: de totaalprijs groot met eronder het beige vlak (online / later bij het hotel). B: het bedrag van het arrangement staat op de regel van "2 personen" (niet meer bovenaan), rechts eronder klein "waarvan €11,85 toeristenbelasting" en "te betalen bij het hotel"; dan groot "Je betaalt nu online" met rechts eronder "Later bij het hotel €11,85"; dan klein "Totaalprijs"; dan de besparing. Ook: variant 2 (H) toont de regel "Los boeken" met het doorgestreepte bedrag toch ook weer in de plakkende balk van de dealpagina (onder "Prijs voor 1 nacht, 2 personen"; maten `card` en `bar`), niet in de room table en de rekensom (gaat vóór "alleen nog op de dealkaart" hierna). Ook: de schakelaar "Korting" (Foto | Kaart) bij Blok heet nu "Percentage" met Boven | Onder (alleen de naam; `discountCard` en `pickDiscountCard` zijn ongewijzigd; waar hierna "Korting op Kaart" staat is dat Percentage Onder). Ook: nieuwe standaarden: "Prijs voor" en "Met o.a." staan standaard aan (cookies hernoemd naar `vl_pc_for4` en `vl_pc_oa2`, standaard 1, zodat het voor iedereen geldt; gaat vóór "Prijs voor uit" en "standaard uit" hierna). Ook: de schakelaar '"Met o.a."' staat ook bij Label en Blok (vóór Arr.; gaat vóór "niet bij Label en Blok" hierna): bij Label "Arrangement van 2 nachten voor 2 personen, met o.a." (op twee regels: "2 nachten, 2 personen, met o.a."), bij Blok "Arrangement met o.a.". Ook: bij Plain heet de schakelaar "Prijs voor" nu met aanhalingstekens (het is copy) en staat er een nieuwe schakelaar '"Met o.a."' achter (Aan | Uit; `withOa` / `setWithOa`, cookie `vl_pc_oa`, standaard uit): aan = het titeltje boven de inclusies op de gewone kaart luidt "Arrangement met o.a." (afgekort, niet voluit; `pcWithOaOn` in `DealCard`), omdat er meer in het arrangement zit dan de inclusies op de kaart; niet in "Huidig", niet bij Label en Blok. Ook: het titeltje boven de inclusies bij het prijslabel (en de eyebrow bij Dealtitel 1st) luidt op één regel "Arrangement van 2 nachten voor 2 personen" (was "Arrangement voor 2 nachten, 2 personen"); op twee regels (Midden, en Boven met Dealtitel 1st) blijft het "Arrangement" met eronder "2 nachten, 2 personen". Ook: room table: de laatste kolom heet "Kies aantal kamers en personen", de kleine tekst onder de prijs is iets groter (12,5 px, alle varianten) en bij variant 4 staat onder "€179 p.p." voluit "minimaal 2 personen" en daaronder één zin "Totaal €393,40 voor 2 personen, incl. toeristenbelasting en servicekosten" (het bedrag vet, het deel vanaf "incl." groen, `.pcp__incl-inline`). Ook: "servicefee" heet in heel Prijscommunicatie "servicekosten" (alle zichtbare teksten: prijsblok, prijslabel, rekensom, room table, kaart-hover, i-tjes en het overzicht; waar hieronder nog "servicefee" staat, lees dat zo). De namen in de code (`serviceFee`, `PC_SERVICE_FEE`, `feeSaving`) zijn niet gewijzigd. Ook: room table van variant 4 (I; gaat vóór "+ €35,40 servicefee en belasting" hierna, dat las alsof de kosten per persoon erbij komen): onder "€179 p.p." staan "min. 2 personen", "Totaal €393,40 voor 2 personen" en groen "Incl. toeristenbelasting en servicefee". Ook: vormgeving van de rekensom (`PriceCalc`, alle varianten): op de dealpagina heet hij "Prijsopbouw" (was "Jouw prijs") en is de titel een kop in Recoleta van 20 px (prop `heading`; in de checkout blijft de titel "Details" in het gewone font). In de som zelf staat geen Recoleta behalve het eindbedrag: het label "Totaalprijs" / "Nu online te betalen" is Basis 16 px vet, het bedrag Recoleta 20 px (was 24). Ook: de hover op de kaart (`HotelMapHoverCard`, desktop) volgt de variant: geen doorgestreepte prijs en geen kortingspercentage, alleen "Vanaf" met de vanafprijs van de variant (`pcQ`). Bij een totaalprijs (variant 1 en 2) met het personen-icoontje ervoor, bij een prijs per persoon (variant 3, 4 en 5) met "p.p." erachter en zonder icoontje; bij kosten los (variant 4) eronder klein grijs "+ €39,35 servicefee en belasting". "Huidig" is ongewijzigd; de mobiele kaartkaart (`HotelMapMobileCard`) toont nog de R1-prijs. Ook: variant 4 (I) heeft in de plakkende balk van de dealpagina dezelfde opzet als variant 3 (`pdpE` geldt voor E, C en I): geen nachten boven de prijs, "Totaal €578 voor 2 personen, 3 nachten" eronder. In de rekensom van variant 4 heet de onderste regel "Totaal" (vet, was "Totale kosten"). De besparing in de rekensom heeft de lucht als padding (6 px boven, 16 px onder; de marge werd overschreven), zodat er ruimte zit tussen de besparing en de knop. Ook: variant 2 (H) is na de dealkaart gelijk aan variant 1 (D): de regel "Los boeken" met het doorgestreepte bedrag staat alleen nog op de dealkaart (`size === 'card'` in `PriceBlock`), niet meer in de plakkende balk en de zijbalk van de dealpagina. Ook: rekensom (`PriceCalc`): achter de groene regel "Incl. toeristenbelasting en servicefee" staat een i-tje met wat er in de totaalprijs zit (arrangement, servicefee, toeristenbelasting; `inclLines`); de regel bij meer dan één kamer heet "Korting servicefee" (was "Servicefee maar één keer per boeking"); de besparing heeft meer lucht (8 px erboven, 14 px eronder). Room table bij een totaalprijs (variant 1 en 2): onder de prijs "voor 2 personen" en daaronder de groene regel. Ook: variant 5 (C) is na de dealkaart gelijk aan variant 3 (E): ook op de dealpagina "€189 p.p.", "Totaal €378 voor 2 personen, 2 nachten" en groen "Incl. toeristenbelasting en servicefee" (`pdpC` in `PriceBlock`; alleen de dealkaart verschilt). Variant 4 (I) houdt de kale prijs per persoon tot en met de room table; de plakkende balk is gelijk aan de dealkaart (Plain). De rekensom is bij kosten los (variant 4) anders opgebouwd: "2 personen x €169", "Servicefee", dan groot "Nu online te betalen", in het beige vlak "Ter plekke betaal je toeristenbelasting" en helemaal onderaan klein "Totale kosten"; bij de andere varianten blijft de totaalprijs groot. Ook: bijsturing van de journey (gaat vóór wat hierna over de rekensom, de room table en de claim in het prijsblok staat). Het percentage ("tot 38% voordeliger dan los boeken") staat alleen nog op de dealkaart (op de foto): het is uit `PriceBlock` verwijderd (plakkende balk, zijbalk, room table). De rekensom (`PriceCalc`, dealpagina en kassabon) toont als nudge altijd de besparing als bedrag met de smiley ("Je bespaart gemiddeld €201!"), ook als de nudge op Percentage staat; onder de totaalprijs staat "2 personen, 3 nachten" en daaronder in het groen "Incl. toeristenbelasting en servicefee" (`.pcalc__incl`). De servicefee geldt één keer per boeking: bij een prijs waar alles in zit en meer dan één kamer staat in de kassabon de regel "Servicefee maar één keer per boeking  - €27,50" (`feeSaving` in `totalsFor`), dus het totaal is niet het aantal personen maal de prijs per persoon. Variant 3 (E) op de dealpagina (`pdpE` in `PriceBlock`, maten `bar` en `sidebar`): geen nachten boven de prijs; de regels zijn "€289 p.p.", "Totaal €578 voor 2 personen, 3 nachten" en groen "Incl. toeristenbelasting en servicefee". Kalenders: bij een variant per persoon staat heel klein "p.p." onder elke dagprijs (`dayPp`; `.day-cell__pp` in `CalendarDayCell`, `.pc-daypp` in de datumstap desktop en mobiel). Room table (en mobiele kamerkaart): alleen de prijs van de variant groot (bij variant 3, 4 en 5 per persoon met "p.p.") en één regel eronder, groen "Incl. toeristenbelasting en servicefee" (kosten los: "+ €35,40 servicefee en belasting"); geen nachten, geen los boeken, geen nudge (`PriceBlock`-prop `minimal`, in plaats van `total`). Ook: de journey na de dealkaart is voor de varianten doorgevoerd (gaat vóór wat hierna over de kassabon, de room table en de zijbalk van de dealpagina staat). Eén rekensom, `PrijscommunicatiePriceCalc` (`components-prijscommunicatie/global/PriceCalc.vue`): per kamer "Arrangement" met bij een variant per persoon "2 personen x €189" (anders "2 personen") en het bedrag; bij kosten los (variant 4) daarna Servicefee en Toeristenbelasting; dan "Totaalprijs" groot met eronder "2 personen, 2 nachten. Inclusief servicefee en toeristenbelasting."; dan een beige vlak "Je betaalt nu online" en "Later bij het hotel (toeristenbelasting)"; onderaan de groene nudge. Die som staat op de dealpagina onder de kalender zodra er een datum is gekozen (titel "Jouw prijs", in plaats van het prijsblok; desktop en mobiel) en is de kassabon in de checkout (`PrijscommunicatieCheckoutTotals` is nog alleen een schil eromheen: titel "Details", met aantal, kamertype en annuleringskeuze per regel). Vanaf de checkout staat er geen prijs per persoon meer als eindbedrag: de room table (en de mobiele kamerkaart) toont met de `PriceBlock`-prop `total` het totaal van de kamer met de som eronder ("2 nachten, 2 personen", "€378", "2 x €189 p.p., alles inbegrepen"; variant 4: "€393,40", "2 x €179 p.p. + €35,40 servicefee en belasting"); variant 5 is daar dus gelijk aan variant 3. Rekenregel (`totalsFor`): bij een prijs waar alles in zit is het totaal de som van de kamers (dus "4 personen x €199" klopt ook bij twee kamers; de servicefee zit in elke kamerprijs), bij kosten los arrangement per kamer plus één keer de servicefee en de toeristenbelasting; nieuwe velden `online`, `allIn`, `isPp`, `pp`. Bij elke kalender staat welke prijs er per dag staat (`priceKind` in `usePrijscommunicatiePricing`: "De prijzen zijn per persoon voor 2 nachten, alles inbegrepen." / "... voor 2 personen, 2 nachten, alles inbegrepen." / "... exclusief servicefee en toeristenbelasting."): op de dealpagina onder de kalendertitel (`.sidebar__cal-note`) en in de datumstap van de checkout (desktop en mobiel) in plaats van de R1-zin. De kalender in de datumstap toont nog het grote bedrag van de variant (dus per persoon bij variant 3, 4 en 5), gelijk aan de kalender op de dealpagina. Ook: Korting op Kaart (Blok) is een eigen kleurstelling: een klik op Kaart zet de Labelkleur van de sticker, Arr. en de Headerkleur alle drie op donkergroen (`pickDiscountCard` in `index.vue`: `stickerColor` 4, `arrColor` 1, `headColor` 5); daarna zijn ze los te wijzigen. Terug naar Foto zet Arr. en Headerkleur weer op zwart, alleen als ze nog donkergroen zijn. Ook: nieuwe standaarden voor wie nieuw binnenkomt (gaat vóór de standaarden hierna; de gewijzigde cookies kregen een nieuwe naam). Prijsverzachters: nudge Percentage, Euroteken en Charmprijs aan, Ledenkorting, punten en Flexibel reisgezelschap uit. Plain: Prijs voor uit (cookie `vl_pc_for3`), Compacte prijs uit, Arr. oranje. Label: Positie Onder, Labelkleur zwart, Asterisk aan, Arr. zwart, Dealtitel 2nd. Blok: Blokkleur wit, Headerkleur zwart (`vl_pc_blockhead3`, standaard 0), Compacte prijs uit, Korting op de foto, Alle inclusions uit (`vl_pc_allincl3`), Arr. zwart, Dealtitel 2nd. De schakelaar Arr. heeft per stand van Prijs een eigen keuze (`arrColors`, cookie `vl_pc_arrcolors` met de vorm "plain-label-blok", standaard "0-2-2"; `arrColor` is de keuze van de huidige stand). Ook: het lijntje om het witte prijsblok is lichter: #E5E5E5 (`--color-border`, de standaardrand van de site) in plaats van #D9D9D9 (gaat vóór "#D9D9D9" hierna). Ook: de schakelaar "Compacte prijs" staat ook bij Blok (na Headerkleur; dezelfde stand `compactPrice` als bij Plain). Aan (`PriceLabel`-prop `compact`): "Vanaf" staat bij elke variant vóór de prijs op dezelfde regel, en eronder kortere regels: twee korte regels: variant 1 en 2 "voor 2 personen", variant 3 en 4 "Totaal €378 (2 pers.)", variant 5 "min. 2 personen", steeds met "alles inbegrepen" eronder (kosten los: "+ €35,40 kosten"); één regel paste niet in het blok. Ook: Headerkleur bij Blok heeft twee groenen erbij (`headColor` 4 Trustpilot-groen #00B67A, 5 donkergroen #00675F, beide met witte tekst; `pcl--head-4/5`), en er is een schakelaar "Arr." bij elke stand van Prijs (kleurstalen Oranje | Donkergroen | Zwart; `arrColor` 0/1/2, cookie `vl_pc_arrcolor`, klasse `pc-arr-N` op de inhoud van de kaart): de kleur van het titeltje "Arrangement" boven de inclusies en van de eyebrow bij Dealtitel 1st; niet bij "Huidig". De schakelaar staat vóór Dealtitel, bij Plain als laatste. Ook: de schakelaar "Prijsgrootte" bij Label is vervallen (gaat vóór wat hierna over Prijsgrootte staat): de prijs in het prijslabel is altijd klein (22 px, `PriceLabel` krijgt in `DealCard` altijd `small-price`); `labelPriceSmall` en de cookie `vl_pc_labelprice` bestaan nog in de composable maar worden niet meer gebruikt. Ook: de schakelaars bij Plain en de kleuren bij Blok zijn uitgebreid (gaat vóór de volgorde, de kleurnummers en "Compact bij Plain" hierna). Plain heeft nu: Prijs, "Prijs voor" (verhuisd van Prijsverzachters naar Vormgeving, staat alleen bij Plain) en de nieuwe schakelaar "Compacte prijs" (`compactPrice` / `setCompactPrice`, cookie `vl_pc_compactprice`, standaard uit); Compact staat niet meer bij Plain (`pcCompactOn` geldt alleen nog bij het prijslabel Boven). Compacte prijs zet het prijsblok van variant 3, 4 en 5 (E, I, C) op drie regels in plaats van vier: alles onder de prijs staat op één kleine regel (12 px, `compactLine` in `PriceBlock`, klasse `pcp__sub--compact`): E en I "Totaal €378 (2 pers.), alles inbegrepen", C "Min. 2 personen, alles inbegrepen"; het i-tje staat achter die regel (bij I blijft het achter de p.p.-prijs). Variant 1 en 2 veranderen niet. Blokkleur heeft zes kleuren: `blockColor` 0 beige, 1 wit met lijn, 2 lichtgroen, 3 Trustpilot-groen (#00B67A), 4 donkergroen (#00675F), 5 zwart; 3 t/m 5 met witte tekst (`PriceLabel`-prop `tone`, klasse `pcl-label--dark`). Labelkleur van de kortingssticker ook zes: `stickerColor` 0 zwart, 1 beige, 2 lichtgroen, 3 Trustpilot-groen, 4 donkergroen, 5 wit met een zwart lijntje (`PriceNudge`-prop `color` in plaats van `beige` en `mint`; de vorm is een SVG-achtergrond die in `stickerBg` wordt opgebouwd). Ook: de prijsstand "Art" is dezelfde dag weer verwijderd (het werd niets; gaat vóór alles wat hierna over Art staat): de schakelaar Prijs heeft weer Plain | Label | Blok, `priceLabel` 5, `pcArt`, `pcl--art` en de `PriceLabel`-props `art` en `sharp` bestaan niet meer. Ook: Art is vereenvoudigd (gaat vóór "de tekst van het Prijsblok", de gekantelde nachten en de schakelaars bij Art hierna): de donkergroene vorm is de onvervormde labelvorm (vaste verhouding 145:104, scherpe hoeken, `clip-path` in procenten op de `::before` van `pcl-label--art`), dus minder hoog. Erin staat alleen "v.a." vóór de prijs (26 px, met "p.p." erachter bij een prijs per persoon), 7,6 graden gekanteld zodat de regel parallel loopt aan de bovenrand (`.pcl-art__row`), daaronder recht één regel "alle kosten inbegrepen" (variant 4: "totaal €374 incl. kosten"; kosten los: "+ €35,40 kosten") en het i-tje in de punt rechtsboven (`.pcl-art__info`). Het klokje met de nachten staat weer recht, in een iets hogere beige strook boven de vorm. Bij Art is er maar één schakelaar: Alle inclusions; Korting op kaart en Dealtitel 1st gelden daar niet (`pcDiscountOnCard` en `pcDealFirstOn` zijn uit bij `pcArt`). Ook: Art is omgebouwd tot een variant van het Prijsblok (gaat vóór alles wat hierna over Art staat; `.pcl__art`, `.pcl__art-head` en de `PriceLabel`-prop `sharp` worden niet meer gebruikt): `pcBlock` is waar bij `priceLabel` 4 én 5 en `pcArt` (klasse `pcl--art`) alleen bij 5, dus Art heeft de indeling, de breedte (40%), de tekst van het Prijsblok en geen sterretjestekst. Het blok is beige (#F4F1EC); de prijstekst staat in wit op een donkergroene vierhoek met scherpe hoeken (`PriceLabel`-prop `art`, klasse `pcl-label--art`, de vorm is een `::before` met `clip-path` zodat de ballon van het i-tje niet wordt afgesneden); het klokje met het aantal nachten staat erboven in zwart, gekanteld zodat het parallel loopt aan de schuine bovenrand (`rotate(-atan2(--pcl-art-drop, 100cqw))`, het blok is een container). Schakelaars bij Art: Korting, (Labelkleur van de sticker), Alle inclusions, Dealtitel; Blokkleur en Headerkleur gelden niet. Ook: Art heeft andere kleuren (gaat vóór "oranje rechthoek" en "altijd zwart" hierna; oranje werkte ook niet): het label met de scherpe hoeken is het donkergroen van de huisstijl (#00675F, witte tekst) en de rechthoek eromheen is beige (#F4F1EC) met het klokje en de nachten in zwart. Ook: Art is aangepast (gaat vóór "lichtgroene rechthoek" en de schakelaar Labelkleur bij Art hierna; groen werkte niet): de rechthoek is oranje (`--color-primary`) met ronde hoeken van 8 px en de nachten met het klokje staan er in wit op; het zwarte label erin heeft scherpe hoeken (`PriceLabel`-prop `sharp`, klasse `pcl-label--sharp`: een vierhoek in plaats van de afgeronde vorm), zodat er strakke oranje driehoeken ontstaan. Het label is bij Art altijd zwart; schakelaars bij Art: Prijsgrootte, Asterisk, Dealtitel. Ook: Prijsblok: het oranje titeltje "Arrangement" staat weer boven de inclusies (gaat vóór "het titeltje Arrangement vervalt" hierna); de bovenkant van het blok ligt gelijk met dat titeltje en de inclusies beginnen dus iets lager. Bij Dealtitel 1st staat er geen titeltje en ligt het blok gelijk met de bovenste inclusie. Ook: de schakelaar Prijs heeft een vierde stand "Art" (`priceLabel` 5, cookie `vl_pc_label=5`; in `DealCard` `pcArt`, indeling van Midden): het prijslabel van Midden staat op een lichtgroene rechthoek (#E8F5E9, hoeken 8 px, `.pcl__art`) die precies om het label past, dus de hoeken van de schuine vorm raken de randen, en in het groen erboven staan het klokje en het aantal nachten (`.pcl__art-head`), zoals de kop van het Prijsblok. Schakelaars bij Art: Prijsgrootte, Labelkleur, Asterisk, Dealtitel. Ook: nieuwe standaarden bij Prijs = Blok (gaat vóór de standaarden hierna): Blokkleur wit (cookie nu `vl_pc_blockcolor2`, standaard 1), Headerkleur beige (ongewijzigd), Korting op de foto (cookie nu `vl_pc_discountcard3`, standaard 0), Alle inclusions aan (cookie nu `vl_pc_allincl2`, standaard 1) en Dealtitel 2nd; de cookies kregen weer een nieuwe naam zodat de standaard voor iedereen geldt. Ook: lichtgroen (#E8F5E9, `--color-discount-light`, zwarte tekst) is toegevoegd als laatste kleur bij alle vier de kleurschakelaars: Labelkleur bij Label (`labelColor` 3, `pcl-label--mint`), Blokkleur (`blockColor` 2, `pcl--tone-2`), Headerkleur (`headColor` 3, `pcl--head-3`) en Labelkleur van de kortingssticker bij Blok (`stickerColor` 2, `PriceNudge`-prop `mint`). De schakelaar Dealtitel (1st | 2nd) staat bij Label en bij Blok nu als laatste (gaat vóór "direct na Prijs" hierna). Ook: bij Prijs = Label is de knop "Bekijk" zo breed als het label (de hele rechterkolom, `.pcl:not(.pcl--block) .pcl__cta { width: 100% }`), en er is een schakelaar "Labelkleur" met kleurstalen, op twee plekken met een eigen stand. Bij Label: de kleur van het prijslabel, Zwart | Beige | Groen (`labelColor` 0/1/2, cookie `vl_pc_labelcolor`, `PriceLabel`-prop `color`, klassen `pcl-label--beige` (#F4F1EC, zwarte tekst) en `pcl-label--green` (#00675F, witte tekst)). Bij Blok, alleen als Korting op Kaart staat: de kleur van de kortingssticker, Zwart | Beige (`stickerColor` 0/1, cookie `vl_pc_stickercolor`, `PriceNudge`-prop `beige`). Ook: de schakelaars op het overzicht zijn opgeschoond (gaat vóór de namen, standaarden en volgorde hierna). Nieuwe standaarden: "Prijs voor" aan (cookie nu `vl_pc_for2`), Headerkleur beige (`vl_pc_blockhead2`, `headColor` 2) en Korting op de kaart (`vl_pc_discountcard2`); die drie cookies kregen een nieuwe naam zodat de nieuwe standaard voor iedereen geldt. De rest blijft: nudge Percentage, Euroteken en Charmprijs aan, Ledenkorting, punten en Flexibel reisgezelschap uit, Prijs = Plain (Label begint op Onder), Prijsgrootte Groot, Dealtitel 2nd, Asterisk aan, Blokkleur beige, Alle inclusions uit, Compact uit. Namen: "Plek label" heet "Positie" en "Dealtitel eerst (Aan | Uit)" heet "Dealtitel" met 1st | 2nd. Headerkleur Oranje is vervallen (alleen Beige en Zwart; `pcl--head-1` bestaat niet meer). Blokkleur en Headerkleur zijn kleurstalen in plaats van tekstknoppen (optie met `swatch`, klasse `pco__switch-opt--swatch`; de gekozen kleur heeft een zwarte ring, de naam staat in `title` en `aria-label`). Volgorde, gelijk waar Label en Blok dezelfde schakelaar hebben: Label = Prijs, Dealtitel, Positie, Prijsgrootte, (Compact bij Boven), Asterisk; Blok = Prijs, Dealtitel, Blokkleur, Headerkleur, Korting, Alle inclusions. Ook: Prijsblok: bij variant 2 (H, met de regel "Los boeken") staat "Vanaf" vóór de prijs op dezelfde regel in plaats van erboven (`pcl-label__from--inline`), anders wordt het blok te hoog; de andere varianten houden "Vanaf" boven de prijs. Ook: Korting op Kaart (Prijsblok) is een grote sticker geworden (gaat vóór de badge van 60 × 43 px met de tekst er dwars doorheen hierna; dat zag er niet uit): de schuine vorm van de kortingsbadge van "Huidig" op 124 × 89 px (`.pcn-card__sticker` in `PriceNudge`) met alle tekst erin, wit op zwart en links uitgelijnd: "tot 40%" (percentage 20 px, "tot" 10 px), eronder "voordeliger dan" en daaronder "los boeken" met het i-tje (11 px). Past de tekst niet, dan wordt de vorm groter, niet de tekst kleiner. Ook: Korting op Kaart (Prijsblok) is aangepast (gaat vóór "70 × 50 px" en "eronder zwart op wit" hierna): de badge is exact die van "Huidig" (60 × 43 px, 15 px) met klein "tot" (8 px) op de plek van het minteken, en "voordeliger dan los boeken" met het i-tje staat rechts van het percentage op dezelfde regel en loopt dwars door de badge: wit op het zwart, zwart op het wit (de regel staat er twee keer in `PriceNudge`: zwart, en een witte kopie `pcn-card__row--white` met `clip-path` in de vorm van de badge). Ook: Prijsblok: de schakelaar "Sticker" is vervangen door "Korting" (Foto | Kaart; `discountCard` / `setDiscountCard`, cookie `vl_pc_discountcard`, standaard Foto; `pcDiscountOnCard` in `DealCard`; gaat vóór wat hierna over de schakelaar Sticker, `stickerCard` en `.pcl__stickers` staat, de stickers van het hotel staan weer altijd op de foto). Kaart haalt de percentage-nudge van de foto (`PriceNudge`-prop `hide-pct`) en zet hem linksonder op de kaart naast de knop (`.pcl__discount`, `PriceNudge`-prop `card`): het percentage in de schuine zwarte kortingsbadge van "Huidig" (70 × 50 px) met heel klein "tot" ervoor in plaats van het minteken ("tot 45%"), en eronder zwart op wit "voordeliger dan los boeken" met het i-tje. Alleen bij de nudge Percentage; de besparings-nudge blijft op de foto. Ook: de schakelaar "Labelgrootte" is dezelfde dag weer vervallen (75% was veel te klein; `labelSmall`, de cookie `vl_pc_labelsize` en de `PriceLabel`-prop `small` bestaan niet meer); "Prijsgrootte" blijft. Ook: bij Prijs = Label staat de schakelaar Compact er alleen nog als het label Boven staat (anders is hij weg in plaats van grijs), en er zijn twee nieuwe schakelaars: "Prijsgrootte" (Groot | Klein; `labelPriceSmall` / `setLabelPriceSmall`, cookie `vl_pc_labelprice`; Klein = de prijs in het label 22 px zoals op de gewone kaart, Groot = 26 px) en "Labelgrootte" (Groot | Klein; `labelSmall` / `setLabelSmall`, cookie `vl_pc_labelsize`; Klein = het hele label op 75% met `zoom: 0.75` en `width: 75%`, rechts in de kolom, zodat vorm en alle tekst naar ratio meeschalen). `PriceLabel`-props `small-price` en `small`; niet bij het Prijsblok. Ook: de vormgevingsschakelaars zijn heringedeeld (gaat vóór "Prijslabel: Uit | Boven | Midden | Onder | Prijsblok" en "grijs op Uit" hierna): de hoofdschakelaar heet "Prijs" met Plain | Label | Blok (`priceLabel` 0, 1 t/m 3, 4; de code en cookie zijn ongewijzigd), en daarachter staan alleen de schakelaars die bij de gekozen stand horen. Plain: Compact. Label: "Plek label" (Boven | Midden | Onder; `lastLabelPos` in `index.vue` onthoudt de laatste plek, standaard Onder), Compact, Dealtitel eerst, Asterisk. Blok: Dealtitel eerst, Blokkleur, Headerkleur, Sticker, Alle inclusions. Dealtitel eerst werkt nu ook bij het Prijsblok (`pcl--block.pcl--deal-first`): dealtitel, inclusies, lijn, hotel (zonder eyebrow; lijn en hotel in de linkerkolom, de hotelnaam mag afbreken met de sterren eronder), het blok gelijk met de bovenste inclusie en de knop onderaan. Ook: Prijsblok heeft een schakelaar "Alle inclusions" (Aan | Uit; `allIncl` / `setAllIncl`, cookie `vl_pc_allincl`, standaard uit, alleen zichtbaar bij Prijsblok): aan = de kaart toont alle inclusies van het arrangement (`detailedInclusions`, anders `inclusions`, zoals het zijpaneel van de dealpagina) in plaats van de selectie van hooguit vijf. Ook: Prijsblok: de knop "Bekijk" zit niet meer vast aan het blok maar staat onderaan de kaart (`justify-content: space-between`, minstens 10 px onder het blok); het blok blijft gelijk met de bovenste inclusie (gaat vóór "de knop hangt er 10 px onder" hierna). Ook: Prijsblok (gaat vóór "Vanaf op de prijsregel" en "de knop heeft zijn gewone breedte" hierna): "Vanaf" staat klein op een eigen regel boven de prijs, de prijs (24 px) staat links met "p.p." en het i-tje erachter, en de knop "Bekijk" is zo breed als het blok. Ook: Prijsblok (gaat vóór "samen onderaan" en "het oranje titeltje is alleen Arrangement" hierna): het titeltje "Arrangement" vervalt (`.pcl--block .pcl__package { display: none }`), dus de vinkjes beginnen direct onder de dealtitel; de inclusies worden niet afgekort maar lopen over meerdere regels, met het vinkje bij de eerste regel (`align-items: flex-start`); de bovenkant van het blok ligt gelijk met de bovenste inclusie en de knop hangt er 10 px onder (`justify-content: flex-start`), dus de knop staat niet meer onderaan de kaart. Ook: Prijsblok (gaat vóór wat hierna over Blokkleur, de stickermaat, groen en de knopbreedte staat): "Blokkleur" heeft alleen nog Beige en Wit (`blockColor` 0 / 1; Wit = wit blok met een lijntje 1 px #D9D9D9; Zwart en Stroke zijn vervallen, net als de `PriceLabel`-prop `tone`). Nieuwe schakelaar "Headerkleur" (Oranje | Zwart | Beige; `headColor` 0 zwart (standaard), 1 oranje, 2 beige / `setHeadColor`, cookie `vl_pc_blockhead`, klasse `pcl--head-N`; de beige kop is #F4F1EC met zwarte tekst). In de kop staan klokje en nachten gecentreerd; de prijs en de regels eronder blijven links. "incl. servicefee en toeristenbelasting" is niet meer groen maar grijs zoals de andere regels; "Totaal €378" staat vet en iets groter (13 px, `.pcl-label__total`). De knop "Bekijk" heeft weer zijn gewone breedte (rechts uitgelijnd onder het blok). De sticker op de kaart (schakelaar Sticker op Kaart) is even groot als op de foto. Ook: Prijsblok (gaat vóór wat hierna over Prijsblok staat): het blok is hoger (meer marge, regels 11,5 px) en hangt aan de knop: blok en knop staan samen onderaan de rechterkolom met altijd 10 px ertussen (`justify-content: flex-end`); is de rechterkolom de hoogste, dan ligt de bovenkant gelijk met "Arrangement". In plaats van "alles inbegrepen" staat er groen "incl. servicefee en" / "toeristenbelasting" (vaste afbreking, twee regels) en "voor 2 personen" staat altijd op één eigen regel (bij variant 3 en 4 onder "Totaal €378"). De schakelaar "Beige" (blok of kaart, `beigeCard`) is vervangen door "Blokkleur" (`blockColor` 0 t/m 2 / `setBlockColor`, cookie `vl_pc_blockcolor`, klasse `pcl--tone-N`, `PriceLabel`-prop `tone`): Beige (beige blok, zwarte kop), Zwart (omgekeerd: zwart blok met witte prijs, beige kop met zwarte tekst) en Stroke (alles wit, lijntje 1 px #D9D9D9 om het blok en onder de kop). Ook: het Prijsblok is 40% breed en bevat alle prijstekst (gaat vóór wat hierna over Prijsblok staat): raster 3fr / 2fr, de linkerrand van het blok op 60%. Er staat geen tekst meer linksonder (`pcLabelFoot` geeft bij `pcBlock` altijd `null`, dus geen sterretje en geen los-boekenregel op de kaart). In het blok: één regel met klein "Vanaf", de prijs (20 px), "p.p." en het i-tje; daaronder bij variant 1 en 2 "voor 2 personen" en groen "alles inbegrepen", bij variant 3 en 4 "Totaal €378 voor 2 personen" (het bedrag vet) en groen "alles inbegrepen", bij variant 5 "min. 2 personen" en groen "alles inbegrepen". Alleen variant 2 (H) begint met de regel "Los boeken €605" (bedrag rood doorgestreept, `.pcl-label__ref`) boven "Vanaf". Nieuwe schakelaar "Sticker" (Foto | Kaart; `stickerCard` / `setStickerCard`, cookie `vl_pc_stickercard`, standaard Foto), alleen zichtbaar bij Prijsblok: Kaart haalt de stickers van het hotel ("NIEUW!") van de foto en zet ze kleiner linksonder op de kaart, naast de knop (`.pcl__stickers`, `pcStickerOnCard`). Ook: het Prijsblok is opnieuw aangepast (gaat vóór "wit kader met rand" en de gecentreerde inhoud hierna): alles in het blok staat links uitgelijnd, ook de zwarte kop; de inhoud begint met klein "Vanaf", dan één regel met de prijs (22 px), "p.p." erachter (bij een prijs per persoon) en het i-tje rechts daarvan (`.pcl-label__row`), en daaronder de regels over het totaal en de personen. Het blok is beige zonder rand, de kleur van de band achter de dealkaarten op de homepage (`--color-background-secondary`, #FBFAF8). Nieuwe schakelaar "Beige" (Blok | Kaart; `beigeCard` / `setBeigeCard`, cookie `vl_pc_blockcard`, standaard Blok), die alleen op het overzicht staat als Prijsblok gekozen is: Kaart maakt de hele dealkaart beige en het prijsblok wit (klasse `deal-card-v2--pc-beige` op de kaart). Ook: het Prijsblok is dezelfde dag herzien (gaat vóór de beschrijving van Prijsblok hierna; het beige blok met de knop erin was te druk): een wit kader (rand 1 px #E0E0E0, hoeken 8 px, `.pcl__block`) in de rechterkolom, waarvan de linkerrand precies op twee derde van de inhoud ligt (raster 2fr / 1fr zonder tussenruimte; inclusies en voetnoot hebben zelf 12 px marge rechts). Bovenin de zwarte kop met het klokje van de zoekbalk en alleen het aantal nachten ("2 nachten"), daaronder de prijs met voor hoeveel personen (`PriceLabel`-prop `block`): bij een prijs per persoon "Totaal €378" (vet) en "voor 2 personen", bij een totaalprijs "voor 2 personen" en "alles inbegrepen". De bovenkant van het kader lijnt uit met het woord "Arrangement" (rij van de inclusies, dus niet meer de vaste plek van Midden). De knop "Bekijk" staat los onder het kader, onderaan de kaart en over de breedte van de kolom. Ook: de schakelaar "Prijslabel" heeft een vijfde stand "Prijsblok" (`priceLabel` 4, cookie `vl_pc_label=4`; in `DealCard` `pcBlock`, klasse `pcl--block` naast `pcl--pos-2`, want de indeling is die van Midden): in plaats van het zwarte label een beige blok (#F4F1EC, hoeken 8 px) dat de rechterkolom vult (een derde van de kaart, raster 2fr / 1fr met minimaal 112 px), met bovenin een zwarte kop met wit font op twee regels ("2 nachten," en "2 personen", `.pcl__block-head`), daaronder de prijs in zwart (`PriceLabel`-prop `block`, klasse `pcl-label--block`) en de knop "Bekijk" in het blok. Het blok begint op de vaste plek van Midden en is zo hoog als zijn inhoud; het oranje titeltje is alleen "Arrangement". Met Prijsblok aan verdwijnen de andere vormgevingsschakelaars (Compact, Dealtitel eerst, Asterisk) van het overzicht en gelden ze niet: gewone volgorde, sterretjestekst aan. Ook: variant 1 en 2 zijn omgewisseld: D (totaal, alles inbegrepen) is nu variant 1 en H (D met de los-boekenregel) variant 2 (`PRICE_NUMBERS`: D = 1, H = 2, E = 3, I = 4, C = 5; volgorde op het overzicht Huidig, D, H); waar hieronder "variant 1" staat is dat sinds deze wissel variant 2 (H) en omgekeerd. Ook: prijslabel Midden staat weer op een vaste plek (gaat vóór alles wat hierna over Midden staat, ook `measurePitch` / `pcl--pitch-1`, die zijn vervallen): de bovenkant van het label raakt de onderkant van de derde regel van de dealtitel, dus 78,2 px onder de lijn boven de dealtitel (gewone volgorde, `.pcl__right` over rij 3 t/m 6 met `padding-top: 78.2px`) en bij Dealtitel eerst 70,2 px onder de bovenkant van de dealtitel (rij 2 t/m 7); bij een titel van één of twee regels staat het op dezelfde plek. `.pcl__right` is bij Midden een eigen blok (flex-kolom: label boven, knop onderaan, minstens 10 px ertussen); is de linkerkolom korter, dan rekt de rij onder de inclusies (of onder de plaatsnaam) mee. "Arrangement" en de inclusies hangen aan de dealtitel. Ook: de afstand tussen de dealtitel en het oranje titeltje is in alle varianten een derde kleiner (met prijslabel 20 → 13 px, `margin-bottom` van `.pcl__pitch`; zonder prijslabel 16 → 11 px via de klasse `pcc-var` op de gewone kaart van een variant; "Huidig" is ongewijzigd). Prijslabel Midden (gaat vóór "de dealtitel is in Midden minstens twee regels hoog" hierna): de titel heeft geen minimale hoogte meer, dus "Arrangement" en de inclusies hangen direct aan de dealtitel en de witruimte komt onder de laatste inclusie; het label staat op de plek van een titel van twee regels (bovenkant gelijk met de onderkant van de titel, `margin-top: -13px`) en blijft daar bij een titel van één regel doordat de kaart de titel meet (`measurePitch`, klasse `pcl--pitch-1`, die het label een regel extra marge geeft). Ook: bij het prijslabel Onder (gewone volgorde) mag de bovenkant van het label hooguit de onderkant van de oranje regel "Arrangement voor ..." raken en er niet overheen gaan (`padding-top: 20px` op `.pcl__right`; gaat vóór "tot het de regel raakt (4 px lucht)" hierna). Ook: het prijslabel Onder is compacter (gaat vóór "vaste afstand van 12 px boven de knop" hierna): `.pcl__right` is bij Onder weer een eigen blok (flex-kolom: label, 10 px, knop, onderaan uitgelijnd) dat van de rij van de inclusies tot en met de onderste rij loopt (gewone volgorde rij 4 t/m 6, Dealtitel eerst rij 3 t/m 7). De kaart is zo hoog als de hoogste kolom: links de inhoud plus 12 px plus de voetnoot, rechts het blok; het label kan dus omhoog schuiven tot het de regel "Arrangement voor 2 nachten, 2 personen" raakt (4 px lucht) en niet verder. De knop heeft geen marge meer erboven, dus tussen de onderste inclusie en de voetnoot zit minimaal 12 px. Ook: in de percentage-nudge staat "Tot" met een hoofdletter, niet vet en kleiner dan de rest (op de foto 11 px, `.pcn__tot`; in prijsblok en kassabon 0,9em). Ook: de percentage-nudge luidt overal "tot 38% voordeliger dan los boeken" (foto, prijsblok, kassabon) in plaats van "38% gemiddeld voordeliger dan los boeken" (gaat vóór die tekst hierna; "gemiddeld" vond Joris lelijk). De besparings-nudge "Je bespaart gemiddeld €236!" en de i-tjes zijn ongewijzigd. Ook: de groene tekst "incl. toeristenbelasting en servicefee" is niet meer vet, zowel in de sterretjestekst bij het prijslabel (`.pcl__foot-good`) als in het gewone prijsblok van variant 3 en 4 (`.pcp__incl`): zelfde gewicht als de overige kleine tekst, alleen groen. Ook: het prijslabel Midden is compacter (gaat vóór "vaste hoogte, de plek bij een dealtitel van drie regels" hierna): de dealtitel is in Midden minstens twee regels hoog (`min-height: 46.8px`) en het label staat weer in de rij van de inclusies met de linkerbovenhoek van de schuine vorm op de hoogte van de bovenkant van "Arrangement" (`margin-top: -17px`), dus bij een titel van één of twee regels op dezelfde plek en alleen bij drie regels een regel lager; bij Dealtitel eerst bovenaan naast de inclusies. Zonder tekst linksonder (variant 2, of Asterisk uit, `pcl--nofoot`) staat de knop direct onder het label, onderaan gelijk met de onderste inclusie (rij 4 t/m 5, de inclusies zijn dan minstens 129 px hoog), dus de kaart is lager; met tekst linksonder staat de knop op de onderste rij zonder marge erboven, zodat er 12 px tussen de onderste inclusie en de tekst zit. Ook: bij het prijslabel Boven (hotel eerst) staat het label op een vaste plek, 52 px boven de bovenkant van het hotel (`align-self: start; margin-top: -52px`): de plek bij een hotelnaam van één regel met sterren; bij een naam van twee regels verschuift het niet. Een hotel zonder sterren houdt een lege regel op de plek van de sterren (`min-height: 17px`). Ook: bij het prijslabel Boven met de gewone volgorde (hotel eerst, `pcPlaceBelow`) staan de sterren onder de hotelnaam, mag de naam twee regels zijn en staat de plaatsnaam onder de inclusies (`.pcl__place`, in het vak van de inclusies), omdat de naam naast het label anders te veel werd afgekort. Ook: nieuwe schakelaar "Asterisk" in de groep Vormgeving (`asterisk` / `setAsterisk`, cookie `vl_pc_asterisk`, standaard aan; alleen met prijslabel, anders grijs op Uit). Aan: de sterretjestekst linksonder met het sterretje in het label (variant 3 en 4 bij het totaal "* Totaal voor 2 personen, incl. toeristenbelasting en servicefee.", variant 5 bij de prijs "* Per persoon op basis van 2 personen, incl. toeristenbelasting en servicefee."). Uit: geen sterretje en geen voetnoot (`pcLabelFoot` geeft `null`, de kaart krijgt `pcl--nofoot`); de toelichting staat in het label (`PriceLabel`-prop `in-label`): variant 5 "min. 2 personen" en "alles inbegrepen" onder de prijs, variant 3 en 4 "alles inbegrepen" onder het totaal. Variant 1 en 2 veranderen niet (variant 1 houdt de los-boekenregel). Dit gaat vóór "zonder sterretje en zonder voetnoot" bij variant 5 hierna. Ook: bij variant 5 (C) staat in het prijslabel direct onder de prijs "min. 2 personen" en eronder "alles inbegrepen" (voluit "minimaal" past niet in het label van 104 px), zonder sterretje en zonder voetnoot (`pcLabelFoot` geeft `null`, dus de kaart krijgt net als variant 2 `pcl--nofoot`); gaat vóór "Het prijslabel van variant 5 is ongewijzigd" en de voetnoottekst van variant 5 hierna. Ook: in het gewone prijsblok (zonder prijslabel) van variant 5 (C) staat direct onder de prijs één regel "Minimaal 2 personen, alles inbegrepen" met het i-tje erachter (`minLine` in `PriceBlock`); "alles inbegrepen" staat dan niet meer achter "p.p." op de prijsregel (met Flexibel reisgezelschap aan wel, want dan vervalt de basis). Het prijslabel van variant 5 is ongewijzigd. Ook: de voetnoot van variant 4 (I) bij het prijslabel is weer één boodschap (gaat vóór de tekst hierna; twee boodschappen bleek te moeilijk): gelijk aan variant 3, sterretje bij het totaal, "* Totaal voor 2 personen, incl. toeristenbelasting en servicefee."; dat de prijs per persoon zonder kosten is staat in het i-tje van het label, dat bij I begint met die uitleg en de bedragen (`ppIntro` in `PriceLabel`, in plaats van "Geen verborgen kosten"). Variant 5 (C): "* Per persoon op basis van 2 personen, incl. toeristenbelasting en servicefee." Ook: de voetnoten bij het prijslabel (`pcLabelFoot`) zijn ingekort tot maximaal twee regels en het sterretje staat bij het bedrag dat toelichting nodig heeft (gaat vóór de voetnoottekst en de plek van het sterretje hierna): variant 3 (E) bij het totaal, "* Totaal voor 2 personen, incl. toeristenbelasting en servicefee."; variant 4 (I) bij de prijs per persoon, want daar zitten de kosten niet in, "* Excl. €35,40 servicefee en belasting. Totaal voor 2 personen, alles inbegrepen." (de kosten als één bedrag zichtbaar, ACM: niet alleen achter een i-tje); variant 5 (C) bij de prijs, "* Per persoon bij 2 personen, incl. toeristenbelasting en servicefee.". Ook: bij Dealtitel eerst met het prijslabel Midden staan de lijn tussen inclusies en hotel én het hotel zelf alleen in de linkerkolom, net als bij Onder, omdat het label anders de lijn of een lange hotelnaam raakt. Ook: bij het prijslabel Midden staat het label op een vaste hoogte, de plek die het heeft bij een dealtitel van drie regels: bij de gewone volgorde 81 px onder de lijn boven de dealtitel (label over rij 3 t/m 5, `margin-top: 81px`), bij Dealtitel eerst 80 px onder de bovenkant van de dealtitel (rij 2 t/m 6), zodat de labels van alle kaarten in een rij op gelijke hoogte staan (gaat vóór wat hierna over Midden staat; een titel van vier regels zou onder het label doorlopen). Ook: bij het prijslabel Onder hangt het label aan de knop, op een vaste afstand van 12 px erboven (het label loopt door tot en met de rij die meerekt, onderaan uitgelijnd), zowel bij de gewone volgorde als bij Dealtitel eerst, zodat de labels van alle kaarten in een rij op gelijke hoogte staan; het staat dus niet meer gelijk met de onderste inclusie of de plaatsnaam (gaat vóór wat hierna over Onder staat). Midden is ongewijzigd. Ook: bij het prijslabel noemt het oranje titeltje en de eyebrow altijd ook het aantal personen, ook bij de varianten per persoon ("Arrangement voor 2 nachten, 2 personen", `pcLabelMeta`), en bij Compact met het prijslabel Boven lopen de inclusies over de hele breedte, zodat ze echt naast elkaar staan (`.pcl--pos-1.pcl--compact .pcl__includes`). Ook: het raster van het prijslabel is herschreven (gaat vóór alle rijnummers en de plek van de witruimte hierna): `.pcl__left` en `.pcl__right` zijn allebei `display: contents`, en de knop en de voetnoot (sterretjestekst of los-boekenregel) staan in elke stand en variant op de onderste rij, onderaan de kaart: links de tekst, rechts de knop (bij variant 2 alleen de knop). Gewone volgorde: hotel (1), lijn (2), dealtitel (3), inclusies (4), rij 5 rekt mee, dus de witruimte komt onder de laatste inclusie, knop en voetnoot (6); het label staat bij Boven naast het hotel, bij Midden bovenaan naast de inclusies (hoek op de hoogte van "Arrangement") en bij Onder met de onderkant gelijk met de onderste inclusie. Dealtitel eerst: eyebrow (1), dealtitel (2), inclusies (3), lijn (4), hotel (5), rij 6 rekt mee, dus de witruimte komt onder de plaatsnaam, knop en voetnoot (7); bij Boven staat de eyebrow op twee regels in de linkerkolom ("Arrangement" en eronder "2 nachten, 2 personen"); bij Onder staan de sterren onder de hotelnaam en mag de naam afbreken (alleen daar); bij Boven en Midden mag de knop van variant 2 naast het hotel staan (rij 5 t/m 7, onderaan). Ook: bij "Dealtitel eerst" heeft de eyebrow geen hoofdletters meer maar de vormgeving van het oranje titeltje "Arrangement" (heading-font 13 px, 600), en de rij die meerekt staat tussen de inclusies en de lijn (rijen: eyebrow 1, dealtitel 2, inclusies 3, rek 4, lijn 5, hotel 6, knop en voetnoot 7), zodat de dealtitel bovenaan blijft en hotel en knop naar de onderkant zakken als een kaart hoger is dan nodig (gaat vóór de rijnummers hierna). Ook: verfijning van "Dealtitel eerst" met prijslabel (gaat vóór de beschrijving hierna): Boven: de rechteronderhoek van het label staat gelijk met de onderkant van de eyebrow, die daar alleen in de linkerkolom staat (een lange eyebrow breekt af op twee regels). Onder: lijn en hotel alleen in de linkerkolom en de rechteronderhoek van het label gelijk met de plaatsnaam (label over rij 3 t/m 5); de knop blijft op de onderste rij. Boven en Midden zonder tekst linksonder (variant 2, `pcl--nofoot`): de knop staat gelijk met de plaatsnaam (rij 5) en het hotel in de linkerkolom, dus de kaart is lager. Ook: "Dealtitel eerst" (alleen met prijslabel) heeft een eigen raster (gaat vóór de rijen die hierna staan; `.pcl.pcl--deal-first`): eyebrow (1), dealtitel (2), direct de inclusies in de linkerkolom (3), lijn (4) en hotel (5) over de hele breedte, rij 6 rekt mee (extra hoogte komt onder het hotel) en op rij 7 de knop, altijd onderaan rechts, met de sterretjestekst of de los-boekenregel links ervan in de linkerkolom. Het label staat bij Boven op de foto, bij Midden bovenaan naast de inclusies en bij Onder met de onderkant gelijk met de onderste inclusie. Compact bestaat zonder prijslabel én met het prijslabel Boven (`priceLabel <= 1`); bij Midden en Onder staat de schakelaar grijs. Ook: de vormgevingsschakelaars hangen van elkaar af (gaat vóór "werkt met en zonder prijslabel" hierna): Compact bestaat alleen zónder prijslabel en Dealtitel eerst alleen mét prijslabel (`pcCompactOn` / `pcDealFirstOn` in `DealCard`; op het overzicht staat de schakelaar die niet geldt grijs op Uit, `disabled` / `.pco__switch--disabled`; de cookie blijft bewaard, dus de keuze komt terug zodra hij weer geldt). Bij variant 1 (H) met prijslabel staat de knop in elke stand op de onderste rij, onderaan gelijk met de los-boekenregel links ervan (`pcl--ref`; in Midden beslaan label en knop rij 5 t/m 8 met het label boven en de knop onder). Ook: "Dealtitel eerst" heeft een nieuwe volgorde (gaat vóór wat hierna over Dealtitel eerst staat): een eyebrow in oranje hoofdletters (`.pcl__eyebrow`: met prijslabel "Arrangement voor 2 nachten, 2 personen", zonder prijslabel alleen "Arrangement", want daar staat het aantal nachten al bij de prijs), de dealtitel, direct de inclusies (zonder het titeltje "Arrangement"), de lijn en daaronder het hotel met de plaats. Met prijslabel staan inclusies, lijn en hotel alleen in de linkerkolom (raster nu acht rijen: eyebrow 1, dealtitel 2, rij 3 rekt mee, inclusies 5, lijn 6, hotel 7, voetnoot 8; in Midden beslaan label en knop rij 5 t/m 7, de knop gelijk met de onderkant van het hotel). Zonder prijslabel krijgen `body-row` en `main-col` `display: contents` en staat de volgorde in `order`. De los-boekenregel van variant 1 bij het prijslabel toont het bedrag rood en doorgestreept (`.pcl__foot-was`, op verzoek van Joris; gaat vóór "niet doorgestreept" hierna) en staat in de stand Onder onderaan gelijk met de knop. Ook: Compact en "Dealtitel eerst" zijn dezelfde dag teruggebracht tot de kern (dit gaat vóór wat hierna over Compact en Dealtitel eerst staat; de hotelregel `.pcl__hotel-line` en het oranje regeltje `.pcl__kicker` bestaan niet meer): Compact verandert alléén de inclusies, die naast elkaar staan met elk een eigen vinkje (`.pcl__inline-includes` / `.pcl__inline-item`); hotelblok, lijn, dealtitel en "Arrangement" blijven zoals op de gewone kaart. Dealtitel eerst zet de dealtitel bovenaan, daaronder het gewone hotelblok in zijn eigen opmaak en de lijn onder het hotel (raster: dealtitel rij 1, hotel 2, lijn 3; op de gewone kaart `order: -1` op de titel, `pcc--deal-first`). Ook: Compact is aangepast (gaat vóór wat verderop over Compact staat): de volgorde is die van de gewone kaart, dus het hotel (naam, sterren, plaats op één regel, `.pcl__hotel-line`) bovenaan en de dealtitel eronder, en de inclusies staan naast elkaar met elk een eigen vinkje (`.pcl__inline-item`, geen puntjes meer ertussen); met prijslabel staat het oranje regeltje "Arrangement · 2 nachten" boven de inclusies, zonder prijslabel het gewone "Arrangement". Nieuwe schakelaar "Dealtitel eerst" in de groep Vormgeving (`dealFirst` / `setDealFirst`, cookie `vl_pc_dealfirst`, klassen `pcl--deal-first` / `pcc--deal-first`): de kaart begint met de dealtitel en het hotel staat als één regel onder de inclusies; werkt met en zonder prijslabel en Compact. Het raster `.pcl__cols` heeft nu zeven rijen: hotel (1), lijn (2), dealtitel (3, 1fr), oranje regeltje van Compact (4), inclusies (5), hotel bij Dealtitel eerst (6), voetnoot (7). Bij Boven met Dealtitel eerst hangt het label 8 px boven de dealtitel, bijna helemaal op de foto. Ook: bij het prijslabel toont variant 1 (H) de los-boekenprijs niet meer doorgestreept in het label (juridisch niet houdbaar); in plaats daarvan staat linksonder op de plek van de voetnoot de gewone regel "Los boeken: gemiddeld €605" (zonder sterretje, `pcl__foot--ref`). Zonder prijslabel is H ongewijzigd. Ook: de voetnoot bij het prijslabel (`pcLabelFoot`) luidt bij variant 3 en 5 (E en C) "* De vanafprijs per persoon is inclusief toeristenbelasting en servicefee, minimaal 2 personen." en bij variant 4 (I) "* De totaalprijs is voor het complete arrangement voor 2 personen, inclusief toeristenbelasting en servicefee." (dit gaat vóór de voetnoottekst die verderop staat). Ook: bij het prijslabel in de stand Boven staat het label hoger (dit gaat vóór de beschrijving van Boven hierna): rechts naast het hotel, grotendeels over de foto, met de onderkant gelijk met de onderkant van de hotelrij, zodat de lijn eronder helemaal zichtbaar is; lijn en dealtitel lopen over de hele breedte en de knop staat onderaan gelijk met de onderste inclusie (label en knop zijn elk een eigen vak van het raster, `.pcl__right` is `display: contents`). In Boven en Onder staat het oranje titeltje op één regel ("Arrangement voor 2 nachten" of "Arrangement voor 2 nachten, 2 personen", `pcl__for--inline`, mag onder het begin van de rechterkolom doorlopen); in Midden blijft het op twee regels. Ook: de schakelaar "Prijslabel" heeft de standen Uit | Boven | Midden | Onder (waar het label staat; `priceLabel` 0 t/m 3, klassen `pcl--pos-1/2/3`), de indeling "Titel boven" is vervallen en "Compact" is een eigen schakelaar in de groep Vormgeving (`compact` / `setCompact`, cookie `vl_pc_compact`, klasse `pcl--compact`, zonder prijslabel `pcc` op de gewone kaart). Boven: twee kolommen over de hele hoogte, het label valt over de foto met de linkerbovenhoek van de schuine vorm precies op de onderrand van de foto, de knop onderaan gelijk met de onderste inclusie. Midden: de oude "Zoals nu" (alles t/m de dealtitel over de hele breedte, label naast de inclusies, knop eronder). Onder: de rechteronderhoek van het label gelijk met de onderste inclusie, de knop een rij lager met de voetnoot (sterretje) links ervan, alleen in de linkerkolom (`.pcl__right` is dan `display: contents`). De voetnoot staat sinds deze versie in het raster `.pcl__cols` (rij 5). Dit gaat vóór wat hieronder over drie indelingen van de linkerkolom staat. Ook: bij het prijslabel dokt het blok met "Arrangement", de inclusies, het prijslabel en de knop onderaan de kaart (met eronder de voetnoot, altijd twee regels hoog): is een kaart in een rij hoger dan nodig, dan komt de extra ruimte tussen de dealtitel en dat blok (`grid-template-rows` met een `1fr`-rij per indeling), zodat prijzen en knoppen van alle kaarten in een rij op gelijke hoogte staan. Label en knop zijn één blok met 10 px ertussen; bij drie inclusies in plaats van vier begint "Arrangement" daardoor iets onder de hoek van het label. Ook: de kaarten op het overzicht zijn 368 px breed, de breedte van de rasterkaart met drie kolommen op de homepage op een breed scherm (`.pco__grid`: `repeat(3, minmax(0, 368px))`), en worden op een groter scherm dus niet breder. Bij het prijslabel (zie hierna; dit gaat vóór die beschrijving) staat het oranje titeltje op twee regels, "Arrangement" en eronder "2 nachten, 2 personen" (zonder "voor"; in Compact één regel "Arrangement · 2 nachten"), en in de indelingen Titel boven en Zoals nu staat het label naast de inclusies, met de linkerbovenhoek van de schuine vorm op de hoogte van de bovenkant van het woord "Arrangement" (`margin-top: -17px`, de hoek ligt op 18% van de hoogte); in Titel boven lopen titel én hotel over de hele breedte. Ook: de schakelaars op het overzicht staan in twee groepen onder elkaar (`switchGroups` in `index.vue`, groepsnaam links): "Prijsverzachters" (Nudge, Euroteken, Charmprijs, Ledenkorting, ViaLuxury punten, Prijs voor, Flexibel reisgezelschap) en "Vormgeving" (nu alleen Prijslabel; nieuwe vormgevingsschakelaars krijgen `group: 'Vormgeving'`). Ook: er is een schakelaar "Prijslabel" (Uit | Titel boven | Zoals nu | Compact; `priceLabel` 0 t/m 3 / `setPriceLabel`, cookie `vl_pc_label`, standaard uit), naar het voorbeeld van WeekendjeWeg: de rasterkaart van een variant krijgt onder de foto twee kolommen (`.pcl` in `PrijscommunicatieDealCard`, `pcLabelLayout`), links de inhoud (75%) en rechts (25%, minimaal 104 px) de prijs als zwart label in de vorm van de kortingsbadge van "Huidig" met witte tekst (`PrijscommunicatiePriceLabel`: "v.a. p.p." met het i-tje, de prijs groot, eronder het totaal, "alles inbegrepen" of "+ €35,40 kosten"; bij H los boeken doorgestreept, met ledenkorting de niet-ledenprijs) en de knop "Bekijk" eronder; de dealtitel (en wat erboven staat) loopt over de hele breedte van de kaart; de twee kolommen beginnen eronder (`.pcl__cols` is één raster, `.pcl__left` heeft `display: contents` en elk onderdeel krijgt per indeling zijn rij). Rechts staat het label bovenaan, tegen de onderrand van de titel, en de knop onderaan, zodat de onderkant van de knop uitlijnt met de onderste inclusie; is de inhoud links korter dan label en knop samen, dan wordt de kaart langer (het label stak eerst over de foto; dat is dezelfde dag vervallen). Waar de prijs voor is staat in het oranje titeltje ("Arrangement voor 2 nachten, 2 personen" bij een totaalprijs, "Arrangement voor 2 nachten" per persoon), niet meer als losse regel. Onderaan over de hele breedte, alleen waar er iets toe te lichten valt (dus niet bij de totaalprijzen waar alles in zit, H en D), een voetnoot met een sterretje dat in het label terugkomt bij het bedrag waar het over gaat (de prijs, of bij I het totaal; prop `star`) ("* Deze vanaf-prijs is incl. toeristenbelasting en servicefee, op basis van 2 personen", het goede nieuws groen). Drie indelingen links: 1 de dealtitel bovenaan en dan het hotel, 2 de volgorde van de gewone kaart, 3 compact (oranje regel "Arrangement voor 2 nachten", titel, hotel met sterren en plaats op één regel, de inclusies op één doorlopende regel). Niet in "Huidig", de lijstkaart, het zijpaneel of een kaart met een datummelding. Verder: er is een copy-schakelaar "Prijs voor" (`priceFor` / `setPriceFor`, cookie `vl_pc_for`, standaard uit): aan = de regel boven de prijs begint met "Prijs voor" ("Prijs voor 2 nachten" of "Prijs voor 2 nachten, 2 personen", `meta` in `PriceBlock`); geldt overal waar het prijsblok staat, niet voor "Huidig" en niet voor de varianten per persoon per nacht (die hebben die regel niet). Ook: de vijf varianten die meedoen heten voor de beoordelaars 1 t/m 5, in de volgorde van het overzicht (H = 1, D = 2, E = 3, I = 4, C = 5; `PRICE_NUMBERS` / `displayCode` in `usePrijscommunicatieVariant`), zodat ze niet verward worden met variant A, B en C van de A/B-test. Alleen de naam op het overzicht en in de variant-switcher ("Prijsvariant 3", zonder nudgecijfer) is anders: in de code en in `?prijs=` blijven het de letters (waar hieronder een letter staat, lees dat zo), "Huidig" houdt zijn naam en de afgevallen concepten heten 6 t/m 9 (A = 6, B = 7, F = 8, G = 9). Verder: de percentage-nudge luidt overal "38% gemiddeld voordeliger dan los boeken" (foto, prijsblok, kassabon), omdat de los-boekenprijs een gemiddelde is; om de breedte te houden is het font kleiner (op de foto 12 px met het getal 18 px, in het prijsblok 11,5 px). De besparings-nudge luidt om dezelfde reden overal "Je bespaart gemiddeld €236!" (foto, prijsblok, kassabon, en de regel "Je bespaart gemiddeld" in de rekensom van het i-tje). In de i-tjes met de besparing (ook het i-tje achter "Los boeken" bij H) heet de eerste regel "Gemiddelde prijs bij los boeken" in plaats van "Alles los geboekt" (`savingLinesFor`).

Stand 2026-12-09 (gaat vóór alles hieronder): er is een negende variant I (`costsIn: false`, unit `pp-total`): A met het
totaal eronder. "2 nachten", "Vanaf €169 p.p." met een i-tje, daaronder "Totaal €373,40 alles inbegrepen" met een i-tje.
"op basis van 2 personen" en "+ servicefee en belasting" staan niet als regel in het blok maar in de i-tjes (het i-tje
achter de p.p.-prijs begint met de uitleg, prop `intro`; `isPpPlusTotal` in `PriceBlock`). I rekent als A; juridisch
"Verdedigbaar". Alle i-tjes splitsen de som naar waar de gast betaalt: arrangement en servicefee "Nu online bij
ViaLuxury" (tussentotaal), de toeristenbelasting "Later bij het hotel", daaronder het totaal; het besparings-i-tje
eindigt met een kleine toelichting dat de toeristenbelasting bij het hotel wordt betaald (`PriceLine.note`). De kassabon
van de varianten (`PrijscommunicatieCheckoutTotals`) heeft dezelfde splitsing: na de servicefee het tussentotaal "Nu online
bij ViaLuxury", dan "Later bij het hotel" (toeristenbelasting), dan de totaalprijs; de kleine tekst eronder zegt het ook. Sinds 2026-12-09 staat bij E geen "op basis van 2 personen" meer (het totaal staat er
direct onder) en staat er bij C "Minimaal 2 personen" in plaats van "op basis van 2 personen". E toont het totaal sinds 2026-12-09 als "Totaal €378 voor 2 personen" met het i-tje achter dat totaal (sinds 2026-12-10, eerst achter de groene regel) en eronder in het groen "Incl. toeristenbelasting en servicefee" (`.pcp__incl`); I heeft dezelfde opzet ("Totaal €374 voor 2 personen": sinds 2026-12-10 staat het totaal in het prijsblok van I naar boven afgerond op hele euro's, puur weergave en geen extra marge; het i-tje en de kassabon tonen het echte bedrag €373,40, want de centen communiceren we pas in de checkout, zoals Booking en Trip), maar zonder i-tje achter het totaal (alleen het i-tje achter de p.p.-prijs), F houdt "Totaal … alles inbegrepen". De volgorde bovenaan is sinds 2026-12-09 Huidig, H, D (totaalbedragen) en daaronder E, I, C (per persoon; E en I naast elkaar), `MAIN_ORDER` in `index.vue`; de codes zijn niet hernoemd. Op het overzicht staan bovenaan alleen Huidig, C, D, E, H en I; A, B, F en
G staan helemaal onderaan in de sectie "Concepten die het niet worden" (`REJECTED` in `index.vue`), ze werken nog wel in
het prototype.

Overzicht sinds 2026-12-07 (gaat vóór de oudere beschrijving hieronder waar die afwijkt): er zijn acht
kernvarianten (A t/m H, de prijsvorm) plus "Huidig". F is de prijs per persoon per nacht (unit `ppn-total`; de eerdere F, totaal groot met p.p. eronder, is
dezelfde dag vervallen: we tonen liever het laagste getal). F is E met een ander groot bedrag: "Vanaf €95 p.p. per
nacht", "op basis van 2 personen", "Totaal €378 all-in" met het i-tje. F rekent als E (charmprijs en ledenkorting per
persoon), dus hetzelfde totaal; het grote bedrag is het totaal gedeeld door personen en nachten, altijd naar boven
afgerond op hele euro's (nooit te laag). De besparing staat in dezelfde eenheid ("Je bespaart €57 p.p. per nacht!",
`unitLabel`). Juridisch "Verdedigbaar": het totaal staat er direct onder, maar het grote bedrag staat twee stappen
van wat de gast betaalt en diner en extra's zijn er niet per nacht. In F staat het aantal nachten niet boven de prijs: op de dealkaart staat het achter het oranje woord
("Arrangement, 2 nachten", `pcPerNight`), het prijsblok begint met de prijs en eronder staat "op basis van 2 personen,
2 nachten" (met Flexibel reisgezelschap aan "op basis van 2 nachten"); met ledenkorting staat erboven alleen
"Ledenprijs". Later op 2026-12-07 aangepast (gaat vóór wat hierboven over de bedragen van F staat): bij F en G geldt de
charmprijs op de prijs per persoon per nacht zelf (`calcDiv`), dus die eindigt op een 9: F "€99 p.p. per nacht", totaal
€396 (marge €31,60, tegen €378 bij E); G "€89 p.p. per nacht" (marge €27). De nudge staat standaard op Percentage
(cookie `vl_pc_nudge` standaard 2) en de A/B-teststrategie is: ronde 1 Huidig tegen C en D, beide met het percentage
(Huidig toont ook een kortingspercentage, dat houden we gelijk). De sectie heet sinds 2026-12-08 "Voorgestelde A/B-test"
en heeft geen ronde 2 meer. G (sinds 2026-12-07, unit `ppn`, kosten los) is F zonder totaalprijs, analoog aan A: "Vanaf €85 p.p. per nacht", "op
basis van 2 personen, 2 nachten", "+ €35,40 servicefee en belasting"; rekent als A (charmprijs per persoon op het
arrangement), ook met "Arrangement, 2 nachten" op de kaart. Juridisch "Risico" (twee keer rekenen, geen totaal).
H (was G, `ref: true` op de kolom) is D met bóven de prijsregel (onder "2 nachten, 2 personen") de regel
"Los boeken" (13 px grijs, het font van "Vanaf") met het los-boekenbedrag doorgestreept in de grootte en kleur van de
doorgestreepte prijs van "Huidig" (13 px, rood) en een eigen i-tje met de besparing als rekensom; samen met het i-tje
achter "alles inbegrepen" dus twee i-tjes. Bewuste uitzondering op "los boeken staat nergens als bedrag bij de prijs". Met ledenkorting aan toont H de doorgestreepte niet-ledenprijs niet (twee doorgestreepte bedragen botsen); "ledenprijs" en de badge blijven.
Juridisch "Risico": de ACM zegt een andere referentieprijs niet door te strepen. De dealpagina van Prijscommunicatie begint sinds 2026-12-08 altijd met de hotelfoto van de dealkaart (`galleryImages` in `deal/[slug].vue`: de `heroImage` van het hotel vooraan, daarna de foto's van het arrangement; in R1 begint de pagina met de foto van het arrangement zelf, bij een culinair arrangement dus het diner). Het
overzicht heeft negen kaarten (drie rijen van drie). Verder: de nudge (het cijfer van de variantcode: 1 niets, 2 percentage
voordeliger dan los boeken, 3 besparing) is geen eigen variant meer maar een add-on, de schakelaar "Nudge" (`nudge` /
`setNudge`, cookie `vl_pc_nudge`; een gekozen variant volgt de schakelaar, C1 wordt C2). De variantcodes (C2) en
`?prijs=` blijven zoals ze waren. "all-in" heet sinds 2026-12-07 overal "alles inbegrepen" (waar hieronder nog "all-in" staat, lees dat zo), en het i-tje bij zo'n prijs begint met de pitch "Geen verborgen kosten. Dit is wat je betaalt." boven de prijsopbouw (`PrijscommunicatiePriceBreakdownInfo`-prop `all-in`). De schakelaar "Plain" is op 2026-12-07 ook vervallen (`plain` staat vast uit; de CSS `pcp--plain` staat er nog). De schakelaar "Vorm percentage" (badge, groen, zwart) is op 2026-12-07 vervallen:
de nudge op de foto is altijd een zwart vlak met wit font; bij het percentage staat het getal groter (20 px) dan de
tekst erachter (13 px), bij de besparing is alles even groot (14 px). `pctStyle` staat vast op `badge` voor de claim in
het prijsblok en de kassabon op plekken zonder foto. Het arrangementsbedrag van het voorbeeld is op het overzicht aan te
passen (veld met de knop "Update", `exampleBase` / `applyBase` in `index.vue`); "los boeken" rekent mee in de vaste
verhouding 597/329 (45% korting) en alle kaarten volgen na Update. Met ledenkorting aan staat ook bij kosten los (A en B)
een i-tje met de prijsopbouw achter de prijs. Het overzicht is geen tabel meer: volledige dealkaarten (`PrijscommunicatieDealCard`
met de prop `pc-variant`, steeds Hotel Des Indes met de hotelfoto (de trap) en het arrangement van dat hotel dat echt 2 nachten duurt, "Verblijf 3 dagen in luxe 5*-hotel in hartje centrum", met de voorbeeldbedragen; niet het culinaire arrangement, dat is in het echt 1 nacht, en geen ander hotel, want Joris wil de hotelfoto van Des Indes), drie naast elkaar, elk met een beschrijving
erboven (code, naam, juridisch bolletje, charm-marge, A/B-notitie: Huidig = A, C = B, D = C); "Huidig" is de eerste
kaart, volledig. Geen kolomkoppen meer. De schakelaars staan als één rij over de hele breedte boven de kaarten en
plakken bovenaan; "Nudge" en "Vorm percentage" (was "Percentage") staan vooraan. Een klik op een kaart opent het
prototype met die variant (`openVariant`, de i-tjes en het hartje blijven werken). Op elke dealkaart, ook in het
prototype, staat de nudge op de foto op de plek van de kortingsbadge (`PrijscommunicatiePriceNudge`: wit vlakje met de
groene claim en het i-tje; vorm Groen of Zwart = de hele badge in die kleur met wit font), met ledenkorting de badge
"Ledenkorting" erboven (`.deal-card-v2__pc-badges`); het prijsblok op de kaart toont de claim dan niet (`claim`-prop
uit). Op plekken zonder foto (zijbalk, prijsbalk, room table, zijpaneel) staat de claim nog onderaan het prijsblok.

Overzicht (sinds 2026-12-04): `/prijscommunicatie` (`app/pages/prijscommunicatie/index.vue`) is het startscherm
van dit prototype: één tabel met alle varianten, voor de beoordelaars. Een variant is een cel van het raster, met
een code zoals "C4" (`PRICE_COLS` en `PRICE_ROWS` in `usePrijscommunicatieVariant`):
- Letter A t/m E = hoe de prijs zelf staat; op het overzicht de rijen (sinds 2026-12-04 omgedraaid), in de code
  `col` / `PRICE_COLS`. Kosten los: A per persoon, B totaal. Alles inbegrepen: C per persoon, D totaal, E per persoon
  met het totaal eronder.
- Cijfer 1 t/m 3 = wat er onderaan bij staat; op het overzicht de kolommen, in de code `row` / `PRICE_ROWS`: 1 alleen
  de prijs, 2 "39% voordeliger dan los boeken", 3 "Je bespaart €241!". Hooguit één groene regel onderaan.
- Ledenkorting is geen deel van de variant meer maar een schakelaar (`member`). Het raster heeft dus 15 cellen
  (A1 t/m E3); oude codes met rij 4 t/m 8 vallen terug op "Huidig".
Elke cel toont alleen het prijsblok (`PrijscommunicatiePriceBlock` met de prop `variant`), steeds met hetzelfde
voorbeeld (arrangement €329, los boeken €597, 2 nachten, 2 personen; die bedragen staan één keer boven de
tabel). Een klik opent het prototype met die variant (`/prijscommunicatie/home?prijs=C4`); alle 15 combinaties (maal de schakelaars) zijn
overal doorgevoerd. Boven de tabel: de schakelaars (zie de weergaveregels; het euroteken loopt via `fmt` in
`usePrijscommunicatiePricing`) en "Huidig" (`huidig`, de ongewijzigde
R1-weergave) als referentie. Onder de tabel "Zo is er gerekend". Startscherm van de app: vak "Prijscommunicatie" met
de knoppen "Overzicht varianten" en "Prototype".

Rekenregels (`usePrijscommunicatiePricing`: `quoteFor` voor één kamer, `totalsFor` voor de kassabon; invoer is steeds
de R1-prijs, `base` = arrangement voor 2 personen zonder kosten, `original` = de doorgestreepte prijs):
- Kosten zijn voorbeeldwaarden: servicefee €27,50 per boeking en toeristenbelasting €1,975 p.p.p.n. (2 personen,
  2 nachten: samen €35,40).
- Charmprijs (`charmUp`): naar boven afgerond op het eerstvolgende hele bedrag dat op een 9 eindigt. Geldt voor de
  prijs per persoon en voor de totaalprijs waar alles in zit; de totaalprijs met kosten los is de R1-prijs zelf.
- Ledenkorting maakt het niet goedkoper voor leden maar duurder voor niet-leden: de ledenprijs is de gewone prijs
  van de variant (dezelfde als zonder ledenkorting), de niet-ledenprijs ligt zoveel hoger dat de ledenprijs er 10% onder
  zit (arrangement / 0,9; servicefee en belasting tellen niet mee). Voorbeeld D met ledenkorting: €406 doorgestreept,
  €369.
- "Los boeken": de doorgestreepte R1-prijs plus toeristenbelasting, op hele euro's.
- Besparing: altijd het verschil met wat de gast echt betaalt (dus inclusief kosten, ook in de kolommen met kosten
  los), in dezelfde eenheid als de prijs; als bedrag of, in de rijen met los boeken, als percentage.

Weergaveregels van het prijsblok (derde feedbackronde 2026-12-04):
1. Klein, vet en zwart zoals op de dealkaart van het redesign (met Plain aan niet vet; ook in het blokje "Huidig"
   op het overzicht vet): "2 nachten" (per persoon, rij A, C en E) of "2 nachten, 2 personen" (totaal); met ledenkorting erachter
   ", ledenprijs".
2. De prijsregel: "Vanaf" (grijs, sinds 2026-12-07 niet meer cursief; op het overzicht, de dealkaarten en de prijsbalk zonder datum), bij ledenkorting de
   doorgestreepte niet-ledenprijs in het rode fontje van de van-prijs van het redesign, de prijs, "p.p." en "all-in".
   Achter "all-in" (rij C en D) staat een i-tje met de prijsopbouw, verticaal gecentreerd op dat woord (`.pcp__tail`).
   Met kosten los (rij A en B) geen i-tje: de kosten staan er al onder.
3. Disclaimers, klein en donkergrijs: "op basis van 2 personen" (elke prijs per persoon, dus rij A, C en E, altijd
   direct onder de prijs; vervalt met de schakelaar "Flexibel reisgezelschap" aan), "Totaal €378 all-in" met het
   i-tje van de prijsopbouw erachter (rij E, zwart en iets groter, onder "op basis van"),
   of "+ €35,40 servicefee en belasting" (kosten los).
4. Onderaan hooguit één positieve regel in het vriendelijke groen van de site (`--color-discount`), vet, met een
   eigen i-tje dat de besparing uitsplitst: "Je bespaart €241!" met de smiley van de kassabon (het bedrag altijd mét
   euroteken, ook als de schakelaar uit staat; hetzelfde geldt voor alle bedragen in de ballon van het i-tje, die daar ook altijd twee decimalen hebben), of "39% voordeliger dan los boeken" met het percentage als de
   kortingsbadge van het redesign (zwart vlak, witte tekst); de tekst erachter blijft groen.
Los boeken staat nergens meer als bedrag bij de prijs (geen rood, geen doorstrepen): er staan alleen positieve regels
onderaan. De vergelijking heet "los boeken", nooit "via hotel": in een arrangement zit soms meer dan het hotel levert
(bijvoorbeeld concertkaarten). Het voorbeeld op het overzicht heeft een arrangement van €329 (het echte aanbod heeft
al charmprijzen). Voorbeeldbedragen en schakelaars staan samen in een kader zonder titel naast het blokje "Huidig"
(`.pco__head`). De schakelaars, alle zeven ook geldig in het prototype (cookies `vl_pc_euro`,
`vl_pc_flex`, `vl_pc_charm`, `vl_pc_member`, `vl_pc_points`, `vl_pc_pct`, `vl_pc_plain`; Nuxt leest "0"/"1" terug als getal, dus vergelijken via `String()`), elk
met de hele uitleg achter een i-tje in plaats van onder de tabel:
- Euroteken.
- Charmprijs (standaard aan). Aan: naar boven afronden op een 9. Wat dat per boeking extra oplevert staat als groen
  labeltje onder de naam van de rij ("+ €4,60 marge door afronden", `charmMargin`), niet in de cellen: het is per
  rij gelijk. Uit: het prijsblok toont de prijs
  naar boven afgerond op hele euro's (`shownPrice`, `shownWas`, `shownPaid`) en de kassabon rekent exact, dus iets
  lager; Booking en Trip doen het ook zo.
- Ledenkorting (standaard uit). Aan: de prijs is de ledenprijs, de hogere niet-ledenprijs staat ervoor doorgestreept
  en op de foto staat de badge "Ledenkorting". De uitleg (e-mailadres invullen = lid = automatisch 10%) en de
  juridische kanttekening staan in het i-tje van de schakelaar.
- ViaLuxury punten (standaard uit; een proef): aan = onderaan elk prijsblok staat in het oranje "+ ontvang 30
  ViaLuxury punten" (`PC_POINTS`).
- Percentage (drie standen, `pctStyle`): de vorm van "x% voordeliger dan los boeken". Badge (standaard): het
  percentage als zwarte kortingsbadge met groene tekst erachter. Groen of Zwart: de hele regel als strook over de
  volle breedte van het prijsblok, groen of zwart, met wit font. Geldt ook in de kassabon.
- Plain (standaard uit, sinds 2026-12-05): minder stijlen in het prijsblok (`pcp--plain`). Naast de prijs heeft alle
  andere tekst één grootte, één gewicht en één kleur (die van de prijs): "Vanaf" zwart in plaats van grijs, de punten niet
  gekleurd; de niet-ledenprijs blijft doorgestreept. De claim onderaan (besparing of percentage) houdt zijn kleur,
  badge of strook, smiley en vet, maar is even groot als de rest. Geldt alleen voor het prijsblok, niet voor de kassabon.
- Flexibel reisgezelschap (de laatste schakelaar; aan = we bieden ook 1 en 3 personen aan, dus "op basis van 2
  personen" vervalt in rij A, C en E).
De celcode staat rechtsboven in de cel. "Huidig" staat boven de schakelaars als blokje met een zwarte kop: de
strook van de foto met de kortingsbadge (die vervalt in de varianten en komt in kolom 2 terug) en daaronder de
prijsregels van de dealkaart van het redesign, met het i-tje. Tussen de fotostrook en de prijsregels zit een scheur (gescheurde
randen met puntjes ertussen), zodat duidelijk is dat het midden van de kaart is weggelaten.
A/B-testvoorstel van Joris (2026-12-04), op het overzicht als handgeschreven notitie (font Biro Script, `AB_TEST` in
`index.vue`): Huidig = variant A, C1 = variant B, D1 = variant C. Onder de tabel de paragraaf "A/B-teststrategie":
ronde 1 Huidig tegen C1 en D1 (de prijsvorm), ronde 2 de winnaar tegen de andere twee cellen in zijn eigen rij (de
claim eronder); de schakelaars blijven gelijk en zijn kandidaten voor een latere ronde. De gekozen variant wordt op
het overzicht niet meer omlijnd: je klikt een cel alleen aan om erheen te gaan.

Juridische inschatting op het overzicht (sinds 2026-12-04; geen juridisch advies, wel de vragen voor de jurist): bij
elke prijsvorm (A t/m E) en bij de kolommen 2 en 3 staat een bolletje (groen "Veilig", oranje "Verdedigbaar", rood
"Risico") met één zin reden (`colRisk`, `rowRisk` in `index.vue`); onder de tabel kort "Goed om te weten" met de
links naar de bronnen, en daaronder de lijst "Vanuit de psychologie": negen prijspsychologische principes van
Joris (laag getal, charmprijs, kleine weergave, anchoring, doorgestreept getal, kortingspercentage, besparing als
bedrag, punten bij de prijs, inclusies erbij). Een cel is zo sterk als het zwakste van zijn rij en kolom. De lijn:
- Kosten (ACM-brief aan de reisbranche, 29-03-2022): onvermijdbare kosten in de prijs of er direct bij, als één
  bedrag en zonder dat de gast hoeft te rekenen; kosten alleen achter een i-tje tellen niet. Kolom C, D, E veilig;
  B verdedigbaar (één kostenbedrag; los mag omdat het gezelschap nog niet bekend is en de servicefee per boeking
  is, maar het bedrag geldt alleen voor 2 personen); A risico (prijs per persoon, kosten per boeking: rekenen).
- Vergelijken met los boeken mag als het een vergelijking blijft (richtsnoeren Europese Commissie 2021/C 526/02,
  hoofdstuk 3; ACM "Prijzen vermelden": een andere referentieprijs niet doorstrepen en geen kortingspercentage
  erbij). Kolom 3 verdedigbaar. Kolom 2 staat sinds 2026-12-04 op verzoek van Joris ook op verdedigbaar (we zeggen
  er duidelijk bij dat het een vergelijking met los boeken is); de badge-vorm moet nog juridisch getoetst worden.
- Ledenkorting (richtsnoeren, hoofdstuk 2.3): een ledenkorting telt als gewone korting zodra het programma
  "toegankelijk is voor/gebruikt wordt door veel of de meeste klanten". De toets is dus hoeveel gasten de hogere
  prijs echt betalen, niet of het kan. De 30-dagenregel zelf geldt alleen voor goederen; voor diensten geldt het
  verbod op misleiding over een prijsvoordeel.
Het prijsblok heeft vier maten (`size`: `card` dealkaart en overzicht, `sidebar` zijbalk dealpagina, `bar` plakkende
prijsbalk, `table` room table en mobiele kamerkaart); de pagina's zetten het met `v-if="pcCurrent"` naast de
ongewijzigde R1-prijsregels. Het i-tje (`PrijscommunicatiePriceBreakdownInfo`, de ballon van `PriceInfoTooltip` met
een slot) toont achter de prijs de prijsopbouw en achter de besparing de besparing als rekensom
(`savingLines`: alles los geboekt, bij ViaLuxury, je bespaart; met ledenkorting daarna de korting, jouw prijs en de
totale besparing). De kalenders (dealpagina, datumstap desktop en mobiel) tonen per dag het grote bedrag van de
variant (`dayPrice`). De kassabon van de varianten (`PrijscommunicatieCheckoutTotals`: kamerstap, gegevensstap,
mobiele kamerstap) splitst altijd alles uit; de servicefee telt één keer per boeking. De kortingsbadge met het
percentage op de foto staat alleen in "Huidig"; in de rijen met ledenkorting staat er de zwarte badge "Ledenkorting".
De variantkeuze is gedeelde state (`useState` naast de cookie `vl_pc_variant`), deelbaar met `?prijs=<code>`.

Variant-switcher (`PrijscommunicatieVariantSwitcher`, prop `mode`): toont de gekozen variant ("Huidig" of de celcode)
en gaat bij een klik naar het overzicht; er is geen overlay meer. Op desktop een knop in de linkermarge onder
"‹ startscherm" (`margin`, in `ProtoNav`: "Prijsvariant" met eronder de code en "wijzig"; in de desktop-checkout
hangt hij direct onder de zwarte balk, want daar is geen marge naast het logo). Op mobiel een oranje tweede hamburger
(`burger`): in de sitekop links van het gewone menu (de taalwisselaar is daar verborgen, die staat ook in het menu),
in de mobiele checkout rechts in de voortgangsrij. Onder het logo staat op mobiel het passieve label "Prijsvariant:
<code>" (`label`); in de filterkolom van de kaart een klein knopje onder het logo (`inline`).

Nog niet omgezet (tonen in elke variant de R1-prijs): de kaartkaartjes op de kaart, "al vanaf" in de balk met andere
arrangementen, de hotelpagina, het prijsfilter en het euroteken in de kalender van de dealpagina.

## Variant-label en prototype-navigatie (sinds 2026-10-27)

Elk prototype draagt onder het logo een subtiel variant-label (`.site-header__proto`, in de checkout
`.nav__proto` / `.mnav__proto`: 9px, uppercase, wit 50 %, dun randje — nooit oranje): `R1`,
`R1 + fake door` (fake door-vlag aan), `R2 VR` (variabel reisgezelschap; onder de pay-off, want die
staat in R2 direct onder het logo), `MHR` en `MHR MVP` (ook bovenin de MVP-mails). Prototype-navigatie
(`<Prefix>ProtoNav`, in de sitekop en de desktop-checkoutbalk): helemaal linksboven "‹ startscherm",
op de post-bookingschermen van MHT/MVP (bevestiging, tips & routes, account, mailpreview) met
"‹ flow" erboven; op mobiel verborgen — daar staat de startscherm-link alleen in de footer
(`SiteFooter` en `CheckoutFooter`). In de desktop-sitefooter staat de startschermknop 284px naar
links zodat de helpwidget ("Hoe kan ik je helpen?") hem niet overlapt.

Prijsweergave-schakelaar van MHT (sinds 2026-11-08): "PRIJS: TOTAAL | PP" (`MultiHotelTripDemoSwitches`
met prop `price`, state `useMultiHotelTripPriceVariant`, localStorage, standaard p.p.) linksboven onder het
logo via de slot `proto` op elke pagina met vakantieprijzen: homepage, zoekpagina en Vakanties-landing,
kaart (in de filterkolom onder het logo), vakantie-PDP en de desktop-checkout t/m de gegevensstap (de
zwevende room-table-schakelaar staat daar onder de prijsschakelaar). Alleen vakanties rekenen om (helft
van de 2-persoonsprijs, "per persoon … (min. 2 pers.)"); de kassabon na de kamerkeuze, de
post-bookingschermen en de mails tonen altijd de totaalprijs, dus daar staat de schakelaar niet. Op mobiel
verborgen, zoals alle prototype-schakelaars. Niet in de MVP (geen prototype-schakelaars).

## Fake door-test "variabel reisgezelschap" (variant bínnen R1, sinds 2026-10-26)

Eigen, deelbare URL: `/first-release/fake-door` — de R1-homepage (alias van `/first-release/home`,
hook `pages:extend` in `nuxt.config.ts`) met de vlag aan (cookie `vl_fr_fakedoor`,
`useFirstReleaseFakeDoor`). De middleware `app/middleware/fr-fakedoor.global.ts` zet de vlag aan
wie die URL opent en stuurt, zolang de vlag aanstaat, `/first-release/home` terug naar die URL, zodat
de adresbalk op de homepage altijd de deelbare link toont; diepere pagina's werken op de cookie. De
startknop "Fake door-test" in het vak Variable Travel Group op het startscherm opent die URL. Alias en
middleware syncen niet mee naar MHT. Met de vlag
aan telt de personenselector in de zoekbalk (desktop-popup in `SiteHeader.vue`, mobiel in
`MobileSearchModal.vue`) volwassenen en kinderen (met leeftijd) in plaats van personen/kamers;
bij een oneven aantal volwassenen of bij kinderen toont `/first-release/search` alleen
`FirstReleaseFakeDoorNotice` (kop echoot de keuze, één zin reden, bij oneven zonder kinderen de
link "Zoek dan voor 4 volwassenen" die de groep even maakt, e-mailveld; geen resultaten) en stuurt
`/kaart` terug naar `/search`. Een even aantal zoekt gewoon (volwassenen / 2 kamers). Teksten onder `fakeDoor.*`
in `app/i18n`. Zolang de vlag aanstaat luidt het variant-label onder het logo op elke R1-pagina
"R1 + fake door" (in `SiteHeader`, `CheckoutTopNav` en `CheckoutMobileHeader`, zie "Variant-label en
prototype-navigatie"). Elke andere startknop zet de vlag weer uit. De code synct mee naar MHT, maar
staat daar nooit aan.

## MVP 12-11-2026 = losstaande kopie van MHT (niet gesynchroniseerd)

Gemaakt met `scripts/copy-mht-to-mvp.sh` (eenmalig) en daarna teruggeschaald naar de
MVP-definitie in `vakanties voorbeeld content/MVP-scope multi-hotel vakanties.md`: geen
hoofdlink/speciale Vakanties-pagina (thema "Auto- en fietsvakanties" op de gewone
zoekpagina), nachten 1–4, geen reviewscores/gastbeoordelingen, routekaartjes als PNG
(`public/images/vakanties/maps/<tripId>-card.png` en `-pdp.png`), samengevat reisschema
als vrije tekst (`summaryText`) + sidepanel als één tekstblok, includes classic, geen
POI's op de grote kaart, room table met één standaardkamer, geen
prototype-schakelaars. Data in `app/data/mvp-*`. MVP-wijzigingen alleen in de
`*-mvp-trip`-bestanden; MHT blijft ongewijzigd.

Post-bookingflow van de MVP (definitie 2026-11-11): alles behalve de tips- en routespagina en de
accountdetailpagina. Bevestigingspagina (`app/pages/mvp-trip/checkout/bevestiging.vue`) en
boekingsbevestigingsmail (`email-designs/emails/mvp-vakantie-bevestiging.tsx`) zijn eenmalige kopieën
van de MHT-versies die los van MHT worden uitgekleed (bevestigingspagina: alleen het cirkeltje als
preloader, geen route/confetti op de foto, geen tipsblok, in de tijdlijn geen stap "Een mail vol tips"; mail: geen
tipsblok). De pre-travelmail en de
incheckmails zijn dezelfde componenten als de volledige versie met de prop `mvp` (label "MHR MVP"
bovenin via `MvpLabel`, zonder het blok "Praktische informatie en tips", boekingslinks naar het
MVP-boekingenoverzicht; registry-slugs `mvp-vakantie-pre-travel(-fiets)(-nonflex)` en
`mvp-vakantie-incheck-hotel-N(-fiets)`, preview `/mvp-trip/emails/<slug>`). De accountomgeving
(`app/pages/mvp-trip/account/*`) heeft alleen het boekingenoverzicht; de boekingskaart linkt naar de
MVP-bevestigingspagina (zonder `load=1`, dus zonder preloader; die heeft geen confetti), want daar staat
de hele boeking met de veelgestelde vragen. De MVP-pagina's dragen onder het logo het variant-label
"MHR MVP" en de MVP-mails bovenin hetzelfde label. Het MVP-schema staat op dezelfde flowpagina als de
volledige versie (`/multi-hotel-trip/flow`, boven de lijn, met dezelfde kaartjes minus Tips & routes); de
flow-link linksboven op de MVP-post-bookingschermen (`MvpTripProtoNav`) verwijst daar ook naartoe. Er is
geen MVP-tipspagina.

## Multi Hotel Trip (MHT) = kopie van R1 — houd ze in sync

MHT is een namespaced kopie van R1 (gemaakt met `scripts/sync-r1-to-mht.sh init`)
waarin daarnaast de **checkout met room table** uit het flexibel-annuleren
prototype (`~/Code/vialuxury-checkout`, variant "Flexibel annuleren A — Room
table") is gemerged: `app/components-multi-hotel-trip/checkout/*`,
`app/pages/multi-hotel-trip/checkout/{datum,kamers,gegevens}.vue`, mobiele site
`app/pages/multi-hotel-trip/m/checkout/*`, tokens in `mht-checkout.css`
(gescoped onder `.mht-checkout`), data in `app/data/mht-checkout/`.

**Regel: elke wijziging aan R1 moet ook in MHT terechtkomen.** Dat gaat
automatisch:

- De post-commit hook (`scripts/git-hooks/post-commit`, installeren met
  `scripts/install-git-hooks.sh`) draait na elke commit die R1-bestanden raakt
  `scripts/sync-r1-to-mht.sh` en commit het resultaat als "MHT: sync met R1".
- Het script neemt de R1-diff sinds de marker (`scripts/mht-sync/last-synced-r1-commit`),
  hernoemt naar de MHT-namespace en merget 3-way (`git merge-file`) in de
  MHT-bestanden. MHT-eigen aanpassingen blijven staan.
- Bij conflicten: markers (`<<<<<<<`) in de MHT-bestanden oplossen en committen.
  Handmatig draaien: `scripts/sync-r1-to-mht.sh` (of `--dry-run`).
- Werk MHT-specifieke functionaliteit (multi-hotel navigatie/zoeken/PDP/checkout)
  alleen in de `*-multi-hotel-trip`-bestanden, nooit door R1 aan te passen.
- R2 wordt niet automatisch gesynchroniseerd; "R1&R2"-wijzigingen worden
  handmatig in beide doorgevoerd.

## Post-bookingflow (`/multi-hotel-trip/flow`)

Schema van de klantreis na het boeken (MVP boven de lijn, volledige versie eronder). De stand van
de prototype-schakelaars staat in de URL (auto en flex = zonder query): reis (`?demo=fiets`) en
annuleringskeuze (`?rate=nonflex`). Het schema zelf heeft geen schakelaars (bewust weggehaald);
je kiest op de schermen en komt via "‹ flow" met die stand terug. De stand bepaalt waar álle
kaartjes naartoe linken: pagina's met `?demo=` en `?rate=`, mails met de `-fiets`-slug en `?rate=nonflex` (de MVP-kaartjes naar de pagina's onder `/mvp-trip` en de
mails met het voorvoegsel `mvp-`). De pagina's lezen beide uit de URL (`useDemoBookingFromQuery`, `demoHref`,
`demoQuery`, `useDemoSwitches` in `useMultiHotelTripDemoBooking` / `useMvpTripDemoBooking`) en
tonen dezelfde schakelaars als één rij (`<Prefix>DemoSwitches`, desktop) via de slot `proto` van
`SiteHeader`/`CheckoutTopNav` (doorgegeven door `AccountShell`): op de webpagina's onder het logo
en het label, in de accountomgeving rechts naast het logo in de zwarte balk (`SiteHeader`-prop
`proto-placement="right"`, het logo-vak groeit mee), op de mailpreview in de balk naast de titel — op álle schermen en
mailpreviews van de flow: bevestigingspagina, tips & routes (daar ook de Vandaag-schakelaar als
extra knop), account (overzicht en detail), MVP-account en de mailpreviews (daar: reis via de slug,
Fiets gedempt als er geen fietsversie is). De "‹ flow"-link in `ProtoNav` (MHT/MVP) en op de
mailpreview geeft beide standen mee terug. Inhoud volgt de stand: bevestigingspagina en
accountdetail tonen bij non-flex "Niet terugbetaalbaar — Bij zowel wijzigen als annuleren ontvang je geen bedrag retour" (de zin uit het annuleerblok onderaan de mail)
(flex: annuleren t/m 31 dagen voor aankomst, 23:59 uur — sinds 2026-11-12 overal 31 dagen, ook in de room table en
de PDP-FAQ, en de uiterste datum altijd voluit mét tijd, bijv. "zaterdag 17 april 23:59 uur"),
de prijs zonder toeslag en geen annuleerlink (zonder `?rate=` volgt de pagina de keuze uit de room
table, via `rate`/`isFlex` in `useMultiHotelTripAccountBooking`); het accountdetail heeft bij flex
bovendien de subtiele schakelaar "Op tijd | Te laat" (`?late=1`, vóór of ná de annuleringsdeadline)
in het blok Boeking beheren, met een eigen tekst voor te laat; de mails met annuleringstekst
(boekingsbevestiging, MVP-bevestiging, pre-travel) hebben een `rate`-prop en in de registry een
`<slug>-nonflex`-variant (`variantOf`), die de preview bij Non-flex laadt; de incheckmails
verschillen niet.

Boekingsnummers (sinds 2026-11-12): het "ViaLuxury Ordernummer" (`bookingRefFor`, beige vlakje `BookingRef`) en per
hotel een eigen "Hotelboekingsnummer" van 10 cijfers (`HOTEL_BOOKING_REFS` in `app/utils-*/bookingRef.ts` en
`email-designs/lib/hotelBookingRefs.ts`, dezelfde nummers): op de bevestigingspagina als klein vlakje onder de
inclusies (`BookingRef small label="Hotelboekingsnummer"`), in de bevestigingsmail als beige balkje over de
breedte van het hotelblok, in de pre-travelmail onder "Niet vergeten" (alle drie onder elkaar) en in de
incheckmails bij "Morgen in het kort" (het nummer van dat hotel). Tekstlinks en knoppen in de mails zonder
chevron ("›"), dat is geen huisstijl.

Annuleringsformulier (sinds 2026-11-12): `/multi-hotel-trip/annuleren?bookingId=<ordernummer>` (MVP-kopie
`/mvp-trip/annuleren`) is een mockup van het echte formulier op vialuxury.com/nl-NL/cancel (zelfde teksten,
Boekings-ID uit de URL, e-mailadres van de demo-gast voorgevuld, "Annuleer boeking" toont direct de bevestiging).
Alle links "Boeking annuleren" / "Mijn boeking annuleren" (bevestigingspagina-FAQ, accountdetail, bevestigings-,
pre-travel- en incheckmails; de MVP-mails naar de MVP-kopie) wijzen hiernaartoe.

## Twee reizen: auto én fiets (regel sinds 2026-11-06)

Elke pagina en elke mail van de post-bookingflow bestaat in een auto- (Opaalkust) én een
fietsvariant (Twente & Salland), plus flex/non-flex waar annuleren ter sprake komt. Nieuwe of
gewijzigde onderdelen altijd in beide reizen maken (mails: `<slug>-fiets`, voorbeelddata zoals
`fietsPreviewProps` in `vakantie-bevestiging.tsx` en `vakantie-pre-travel.tsx`).

## E-mails van de vakanties (`email-designs/`)

Alleen de e-mails van de multi-hotel vakanties (react-email) staan in `email-designs/`; de
overige ViaLuxury-mails blijven in het losse, git-genegeerde project `vialuxury-emails/`
(eigen repo + eigen Vercel-URL). `npm run export` in `email-designs/` rendert elke e-mail (licht
+ donker) naar `public/emails/<slug>[.dark].html` en de lijst naar `app/data/mht-emails.json`;
de preview is `app/pages/multi-hotel-trip/emails/[slug].vue`. Afbeeldingen voor de mails in
`public/images/mail/`. Na elke wijziging aan een e-mail: exporteren én het resultaat committen.
Links naar de mails staan in het vakje "Multi Hotel Trip" op het startscherm (mails die nog
volgen staan er grijs bij). Links in e-mails naar het prototype gebruiken
`https://vialuxury.vercel.app/...`.

Sinds 2026-11-06 gebruiken de vakantiemails dezelfde `CrmHeader`/`CrmFooter` als de CRM-mails
(zwarte balken over de hele breedte, Trustpilot 16.000+, afzenderreden "omdat je bij ons boekte";
beide met `mode` en mobiele klassen `stack`/`m-center`), en heeft elke mail in de registry een
`subject` en `preheader` (de preheader staat ook als `<Preview>` in de mail; de incheckmails
halen beide uit `incheckSubject`/`incheckPreheader` in `vakantie-incheck-hotel.tsx`). De preview
toont die, net als de CRM-preview, in één frame zoals in de inbox (afzender, onderwerp, preheader
boven de mail) in plaats van de beschrijving. De vakantiemails geven `CrmFooter` de prop
`transactional` mee (sinds 2026-11-11): linksonder geen afzenderzin "Je ontvangt deze e-mail op … omdat je bij ons
boekte" (dubbelop) en rechts geen nieuwsbrief-opt-out maar "Je ontvangt deze e-mail
omdat je een account of boeking hebt bij ViaLuxury."; de CRM-mails houden de opt-out.

## CRM (concept, sinds 2026-11-02)

Artist impression van geautomatiseerde e-mails, alleen desktop + light mode. Mails (in de volgorde
van het paneel links in de preview, de klantreis): `crm-winkelmandje` (2 uur na verlaten; variant
`crm-winkelmandje-naam-onbekend` via de schakelaar "Naam bekend | Naam onbekend" in de previewkop, registry
`variantOf`, labels in `variantLabels` in `app/pages/crm/[slug].vue`), `crm-winkelmandje-2-dagen` (ook met de variant `-naam-onbekend`), `crm-zoekopdracht`, `crm-favorieten`, `crm-review`, de repeat-bookingflow `crm-nagenieten`,
`crm-terugkomactie` (€20), `crm-terugkomactie-herinnering` (zelfde component met `daysLeft`) en
`crm-jaar-geleden`, en als laatste `crm-thema-stedentrips` (A6). Bronnen in
`email-designs/emails/crm-*.tsx`, bouwstenen in `email-designs/components/crm.tsx` (`DealRow`,
`FeaturedDeal`, `DealList`, `CodeBlock`, `ThemePicker`, `IconLine`) plus `CrmHeader`/`CrmFooter`,
voorbeelddeals in `email-designs/lib/crmDeals.ts`, registry-sectie `"crm"`; de export schrijft alleen
light HTML en de lijst `app/data/crm-emails.json`. Preview `/crm/<slug>` (één frame zoals in de inbox:
afzender, onderwerp en preheader boven de mail; links tegen de rand een wit paneel met alle mails: naam,
daaronder het verzendmoment, actieve mail op beige, pijltjes ↑ ↓ bladeren); bevestigingspagina's
`/crm/volgende-vakantie?keuze=…` (nagenieten) en `/crm/thema?keuze=…` (themakiezer). Startscherm: vak "E-mailmarketing"
met de knoppen "CRM-mails (concept)" (naar de eerste CRM-mail) en "Commerciële mails (concept)"; de toevoeging
"(concept)" staat er sinds 2026-12-07 achter, de knoppen "Automations" en "Repeated booking" hebben die niet.

Commerciële mails (sinds 2026-11-23): nieuwsbrieven en acties, zelfde opzet als de CRM-preview. Pagina
`app/pages/commercieel/[[slug]].vue` (`/commercieel` opent de eerste mail), links een paneel met alleen de mails
die er al zijn (geen lege plekken). Mails komen in de registry met sectie `"commercieel"` (volgorde van de registry =
volgorde in het paneel; varianten met `variantOf` en `variantLabel`); de export schrijft alleen light HTML en de lijst
`app/data/commercieel-emails.json`. De commerciële mails hergebruiken de vormgeving en bouwstenen van de CRM-mails
maximaal (`components/crm.tsx`, zelfde regels). Sinds 2026-11-25 hebben ze alle vijf footer 2 uit de CRM-voorbeeldmail
"Dit moeten we vaker doen" (`<CrmFooter help={2} quote />`: lage hulpband boven de footer, de gastquote bovenaan de
rechterkolom); het losse blok "Hulp nodig?" in de mail is daarmee vervallen. Sinds 2026-11-26 heeft elke dealrij (listview, `DealRow`) in álle mails, ook de CRM-mails, twee foto's onder elkaar
met 6 px wit ertussen in plaats van één langwerpige foto (de kaart houdt zijn eigen hoogte, anders dan `DealRowFixed`):
`RowDeal.image2`, en anders de volgende foto van hetzelfde arrangement uit `email-designs/lib/secondImages.json`
(asset-id → volgende asset-id, gemaakt uit `app/data/deals.json`). Alleen de kale kaart ("Jouw verblijf") houdt één
foto. In Content staat de kerstmarkt boven en het hotel onder (Düsseldorf en Valkenburg: plaatshouders). De headerschakelaar "Header 1 | 2 | 3" van 2026-11-25 is een dag later vervallen: varianten
maken we per mail. Feedback van de opdrachtgever (2026-11-26) is verwerkt:
- Mobiele versie van elke commerciële mail: schakelaar "Desktop | Mobiel" in de previewkop (registry `withMobile`, slug
  `<slug>-mobiel`, prop `mobile`; de preview toont die in een frame van 390 px). Mobiel staan de deals als
  gridview-kaart (`FeaturedDeal`: één foto boven, tekst eronder), want twee foto's naast de tekst worden te lang. Extra
  mobiele regels in `commercieelCss` (crm.tsx). In de mobiele footer staat de gastquote direct onder de iconen van
  "Volg ons op", boven de tekst (afzenderreden en kleine lettertjes).
- Preview op een telefoon (sinds 2026-11-27, alleen `/commercieel`): op een smal scherm (≤ 700 px) toont de preview
  vanzelf de mobiele versie van de mail (`<slug>-mobiel`, de URL blijft gelijk) over het hele scherm; het frame is zo
  hoog als de mail, zodat de pagina zelf scrolt. Het paneel links en de schakelaars in de kop zijn daar verborgen;
  boven de mail staat één vaste balk met de knop "Menu" en de naam van de mail met de gekozen variant. "Menu" opent de
  aparte pagina `/commercieel/menu?from=<slug>` (`app/pages/commercieel/menu.vue`): alle mails als kaart, per mail de
  varianten als knoppen (twee naast elkaar, geen "Desktop | Mobiel"). Eén tik op een mail of variant opent die direct;
  de mail en variant die open stonden zijn gemarkeerd ("Nu open", zwarte knop) en niet klikbaar; het kruisje gaat terug.
- Opening met actietitel en knop (`CampaignOpening` in crm.tsx, voor Content en Dedicated), drie varianten met een
  schakelaar (`openingVariants`, slug `<slug>[-header-titel|-foto-titel]`; van "Native 1" (groen) en "Native 2"
  (beige) is op 2026-11-27 alleen de beige over, als "Native"): de sfeerfoto en het gekleurde vlak
  eronder lopen over de hele breedte van de mail, van rand tot rand net als de zwarte header (buiten de `<Container>`),
  en de foto is klikbaar; alle
  inhoud staat links gelijk met het logo, ook de tekst op de foto (32 px: de commerciële mails geven `CrmHeader` de prop
  `pad={32}`, de CRM-mails houden 24). Native: onder de foto een beige vlak (rechte hoeken) met een zwarte titel en
  een oranje knop, links gelijk met het logo (op mobiel sinds 30-11-2026 ook links, eerst gecentreerd). Rechts in het vlak staat de ronde
  oranje sticker (vanafprijs of korting). De donkergroene versie (#00675F, witte
  titel, zwarte knop) was eerst "Native 1" en is vervallen.
  Header-titel: de titel staat in de header (`CrmHeader`-prop `title`: vierkant logo 76 × 60, titel
  32 px wit gecentreerd tussen logo en Trustpilot) en onder de foto staat een beige band over de
  hele breedte met alleen de oranje knop (gewone grootte), gecentreerd. Titel op foto: gewone header, de titel groot (44 px, wit) linksboven op de foto, de oranje
  knop linksonder (met een chevron rechts van de tekst, zodat hij klikbaar oogt; sinds 30-11-2026 oranje in plaats van zwart; op mobiel staat die knop niet op de foto maar eronder) en rechtsonder een ronde oranje sticker (vanafprijs of korting; 104 px, op mobiel 94 px — sinds 30-11-2026 groter dan de 78 px van eerst — en 8 graden tegen de klok in gedraaid, zoals een opgeplakte sticker; Outlook kent transform niet en zet hem recht); een donker verloop houdt de tekst
  leesbaar. Bewuste uitzondering op "geen tekst op een foto" en "geen stickers".
- In de hulpband boven de footer staan bellen en WhatsApp elk op een eigen regel (`CrmFooter`-prop `helpStacked`,
  30-11-2026); de CRM-mails houden hun eigen opmaak, waar ze op één regel staan.
- Elke CTA-knop in een commerciële mail staat op een telefoon over de volle breedte (klasse `m-cta-block` om de
  knop, 30-11-2026); de knoppen in de dealkaarten blijven zo breed als hun tekst.
- Actiemails met een code (Actie, Tekst): de geldigheid van de code en de link "Bekijk de actievoorwaarden" staan in
  de coupon zelf, onder "Vul de code in bij het boeken" (`CodeBlock`-prop `termsUrl`). Eerst stonden ze in de footer;
  dat is op 2026-11-27 teruggedraaid, omdat het logo en de quote daar dan niet meer op één lijn stonden. De
  Goodiebox krijg je alleen als je met de code boekt; de teksten bij de deals zeggen dat ("Gebruik de code en boek …").
- "Snel zoeken" (`QuickSearch`: Best geboekt, Stedentrips, Aan zee, Romantisch, Wellness, Met diner; witte
  snelfilterknoppen op een beige band naar de R1-zoekpagina) staat alleen nog onderaan Content en Tekst, niet in
  Dedicated, Actie en Cadeaukaart.
Bronnen `email-designs/emails/commercieel-*.tsx`, foto's in
`public/images/mail/commercieel/`. De voorbeelden worden per stuk gebriefd:
1. `commercieel-content-multi-deal` ("Content (Multi-deal)"): meerdere deals rond een thema (kerstmarkten). Opening
   met de campagnetitel "Winter Wonderweken" en de knop "Bekijk aanbiedingen" (R1-zoekpagina), sticker "vanaf €239".
   Daarna de brief (`Letter`); de tekstlink "Bekijk alle kersthotels" eronder is er op 30-11-2026 uit gehaald (de knop onder de lijst blijft), de titel "Hotels bij de mooiste
   kerstmarkten" boven vier deals: de bovenste als grote kaart (`FeaturedDeal`: foto boven, tekst eronder) en de drie
   eronder als dealrij met de foto links (`DealRow`), zoals in de automationmails (30-11-2026); onder 640 px (en in de mobiele
   versie van de preview, prop `mobile`) wordt elke rij weer de grote kaart, want een rij valt op die breedte uit
   elkaar: de prijsrij past dan niet meer in de kaart. Beide versies staan in de mail, de mediaquery `rowCss`
   (`.c-row` / `.c-card`) wisselt ze; Outlook kent die query niet en houdt de rij. Onder de lijst de
   zwarte knop "Bekijk alle winterarrangementen".
   Het arrangement blijft hetzelfde; alleen dealtitel en foto verwijzen naar de kerstmarkt in de buurt. Alleen voco The
   Hague staat in `deals.json`; de andere drie hebben voorbeeldprijzen en linken naar de R1-zoekpagina.
2. `commercieel-dedicated-hotel` ("Dedicated hotel"): één hotel. Opening met een sfeerfoto van de streek als hoofdfoto (`veluwe.jpg`: edelhert in het bos, aangeleverd) en kort de
   actie ("2 nachten op de Veluwe voor €319", knop "Bekijk aanbieding", sticker "-29% korting"): daar wordt boven de
   vouw de eerste interesse gewekt en vaak geklikt. Daarna de brief (`Letter`) met het aanbod vet, de tekstlink "Boek deze
   hoteldeal" (geen tweede knop) en het arrangement op de verticale kaart (`FeaturedDeal`) met álle inclusies (`allIncludes`, hier zeven,
   kan oplopen tot acht à tien; elders maximaal vier). Onder de kaart een beige band "Meer van [hotel]" met witte
   knoppen naar het andere aanbod van het hotel (1 nacht, 3 nachten; echte arrangementen uit `deals.json`). Die
   knoppen zijn zo breed als hun tekst (niet over de hele breedte) en hebben rechts van de tekst een chevron, zodat ze
   klikbaar ogen; bewuste uitzondering op "geen chevron in de mails". Tussen de kaart en die band staat sinds
   8-12-2026 het blok "Inbegrepen in dit arrangement": de subtitel van 20 px en daaronder maximaal drie
   foto's van het hotel op 16:9 naast elkaar (hoeken 6 px, 12 px ertussen) met het woord eronder in de bodytekst
   van 16 px. De mail kiest ze zelf uit de inclusies van het arrangement, in deze vaste volgorde: Kamerupgrade,
   3-Gangendiner (het aantal gangen komt uit de inclusie, dus ook 4- of 5-gangen), Wellness (ook een zwembad,
   sauna of spa), Late check-out en Gratis parkeren. Wat niet in het arrangement zit valt af, en van wat
   overblijft tellen de eerste drie; `highlightImages` geeft per inclusie de foto van dát hotel. De rij heeft `table-layout: fixed`, anders maakt
   een langer woord zijn kolom breder; op een telefoon blijven de drie foto's naast elkaar staan. Geen "Snel
   zoeken". Voorbeeld: Veluwe Hotel de Beyaerd (Stakenberg staat niet in `deals.json`). De oude schakelaars "Met prijs |
   Zonder prijs" en "Zonder titel | Met titel" zijn vervallen.
3. `commercieel-actie` ("Actie (Goodiebox)"): een cadeau of extra bij een boeking. Actiegraphic direct onder de header over de hele breedte van de mail,
   buiten de `<Container>` (`goodiebox-hero.jpg`: een graphic van de actie, geen foto, dus mét tekst; de regel "geen tekst op een foto"
   geldt voor echte foto's zoals hotel- en sfeerbeelden, niet voor een aangeleverde actiegraphic/infographic), titel "Boek voor 7 december en ontvang onze Goodiebox", brief,
   de actiecode als coupon (`CodeBlock`, HERFSTGB372, t/m 6 december 23:59 uur), daaronder de zwarte knop "Bekijk ons aanbod"
   (zoekpagina), titel "Voor jou geselecteerde deals"
   met subtitel boven vier deals (de bovenste als grote kaart, de drie eronder als dealrij, onder 640 px alle vier als
   grote kaart, 30-11-2026), en omdat het cadeau bij elke boeking geldt onderaan één regel met de zwarte knop
   "Bekijk alle aanbiedingen" naar de R1-zoekpagina. Geen "Snel zoeken"; de link naar de actievoorwaarden staat in de coupon.
4. `commercieel-tekst` ("Tekst (Zaterdagkorting)"): mail zonder deals. Actiegraphic over de hele breedte
   (`zaterdag-kortingsdag.jpg`: gouden coupon "€15 persoonlijke korting, alleen vandaag" met confetti op donkerblauw,
   in de stijl van de Goodiebox-graphic; gemaakt met `scripts/mail-graphics/zaterdag-coupon.py <uitvoerpad>`, Recoleta
   en Basis Grotesque uit `public/fonts`), brief, de persoonlijke code als coupon (`CodeBlock`, SV15V-2FHT, "vandaag
   23:59 uur"), "Zo verzilver je je code" in drie stappen en daaronder de oranje knop "Bekijk onze
   arrangementen". De link naar de actievoorwaarden staat in de coupon.
5. `commercieel-cadeaukaart` ("Cadeaukaart"): cadeaukaarten verkopen. Sfeerbeeld in twee helften over de hele breedte
   (`cadeaukaart-hero.jpg`: links de experience, rechts de productfoto op beige), titel "Maak iemand blij met een
   cadeaukaart en ontvang zelf tot €120 korting", brief met de uitleg, de staffel als tabel met twee kolommen ("Waarde
   cadeaukaart" | "Jouw persoonlijke korting": €50 → €15, €100 → €25, €200 → €60 (2 x €30), €300, €400 en €500 → €120 (3 x €40)),
   slotzin en de knop "Bestel een cadeaukaart". Elke rij van de tabel linkt naar de productpagina in de echte
   cadeaukaartshop (`cadeaukaart.vialuxury.com/Product/ProductDetails?productId=11` t/m `16`), de knop naar het
   productoverzicht (`/Product/Products`). Daaronder direct de footer met de hulpband, geen Snel zoeken.

Regels voor elke CRM-mail:
- Briefopzet (het format voor alle CRM-mails, tot nu toe in `crm-winkelmandje-2-dagen`, `crm-favorieten`, `crm-zoekopdracht`,
  `crm-thema-stedentrips` en `crm-terugkomactie` (met herinnering); de aanhef is
  overal "Beste …", nooit "Hi"): de mail begint met
  de bouwsteen `Letter`: aanhef ("Beste Sanne," / "Beste gast,") en een korte intro. Geen ondertekening: er is op dit
  moment geen afzender, dus "Groetjes Yvette" is op 2026-11-25 uit alle mails gehaald (de afbeelding
  `public/images/mail/crm/groetjes-yvette.png` staat er nog voor als er weer een afzender komt). Een titel (bijv. "Anderen boekten ook", 32 serif) is de titel van
  het blok eronder en staat direct boven dat blok, nooit boven de aanhef.
- Drie lettergroottes: titel 32, subtitel en hotelnaam 20, alle overige tekst 16 px (footer uitgezonderd). Uitzondering:
  de dealtitel in een dealkaart is 18 px serif.
- Alles links uitgelijnd, nooit gecentreerd (alleen de inhoud van de coupon staat gecentreerd).
- Klaviyo: nooit twee lettertypen (serif-kop en sans-tekst) naast elkaar op één regel; onder elkaar mag
  wel. Hotelnaam, sterren, plaats, dealtitel en prijs staan daarom elk op een eigen regel.
- Dealblokken: gelijk aan de dealkaart op de website (sinds 2026-11-30, `dealCard` in crm.tsx): wit, rand 1 px
  #F0F0F0, hoekafronding 6 px en de schaduw `0 2px 8px 0 rgba(0, 0, 0, 0.08)` (was: rand #E5E5E5, 8 px, geen schaduw).
  Geldt voor de CRM- en de commerciële mails, en ook voor de automationmails: die hebben dezelfde waarden, los
  vastgelegd in hun eigen `dealCard` in `components/automation.tsx` (in de donkere modus zet `.d-card` achtergrond en
  rand om). De Figma-versies in `public/figma/` zijn hier nog niet op bijgewerkt. Foto tot aan de rand; suggesties als één groot blok + rijen
  (`DealList`). Geen labels of stickers ("Populair"). De knop "Bekijk" in een dealkaart
  is altijd oranje, ook als de mail bovenaan al een oranje knop heeft.
- Geen grijze vlakken; beige (#F4F1EC) alleen als echte highlight, altijd als band over de hele breedte van de mail
  (`BeigeBand`, buiten de `<Container>`, inhoud in dezelfde kolom met 32 px marge): achter keuzeblokken (themakiezer,
  nagenietvraag, reviewsterren) en achter groepen suggesties. Keuzes zijn witte snelfilterknoppen in een raster van twee
  (`PillGrid`). Een subtitel staat dicht onder zijn titel (2 px).
- Elke deal staat op de uitgebreide kaart, de zoekkaart van de website als e-mail (`DealRow`/`FeaturedDeal` tonen
  die zodra de deal een `price` heeft): hotel met sterren en plaats (sans, ondergeschikt), lijntje, dealtitel 18 serif,
  "Arrangement" met maximaal vier inclusies (groen vinkje), "2 personen, 2 nachten" en onderaan één rij: links het
  zwarte kortingsblokje ("-37%"), daarnaast "Vanaf €409" met de doorgestreepte kamerprijs, rechts de knop "Bekijk".
  Kortingsblokje en knop zijn even hoog (42 px) met dezelfde afronding (6 px). Klaviyo: geen tekst op een foto, en elke
  regel één lettertype (hotelnaam en de hele prijsrij in de sans). De kale kaart (zonder `price`) blijft voor een
  verblijf met datums ("Jouw verblijf", `asStay`). De
  winkelmandjemail van 2 uur zet onder de titel de regels in dezelfde bodytekst (hotelnaam vet met sterren, plaats, "20 november · 2 nachten
  · 2 personen"; geen prijs of besparing bovenin, geen icoon, geen kleur) en de knop bóven de kaart; "Door jou bekeken" in de mail
  van 2 dagen is dezelfde uitgebreide rij als de suggesties (met inclusies), alleen de onderkant verschilt: die twee
  regels in plaats van de prijsrij (`lines`) en de link "Ga verder met boeken"; de kaart zelf is de uitgebreide zonder hotel, plaats en prijsrij (`priceRow={false}`).
- Elke CRM-mail heeft de hulplijn "Hulp nodig?" (de commerciële mails hebben hem sinds 2026-11-25 als band in footer 2) (`CrmHelp` = `HelpBanner` uit de post-bookingmails,
  zelfde tekst, lichtoranje vlak, 16 px). Sinds 2026-11-24 staat hij niet meer onderaan maar direct na de hoofdboodschap
  (`<CrmHelp top="32px" bottom="0" />`): na de coupon of knop en vóór de titel van de suggesties (favorieten,
  terugkomactie en herinnering, jaar geleden, zoekopdracht, Actie); na de kaart en vóór de reviews (winkelmandje 2 uur);
  tussen de suggesties en "Door jou bekeken" (winkelmandje 2 dagen); direct onder de sterren met de vangnetzin, vóór "Jouw
  verblijf" (review); en waar de lijst of kaart zelf de hoofdboodschap is, daaronder en vóór de afsluitende beige band
  (themamail vóór de themakiezer; Content, Dedicated hotel en Tekst vóór "Snel zoeken"). Alleen waar geen betere plek is,
  blijft hij onderaan: nagenieten (de brief en de vraag zijn één boodschap) en Cadeaukaart (er komt niets na de knop).
- Favorietenmail (`crm-favorieten`, heette "verlanglijst"): wie iets aan zijn favorieten toevoegt, krijgt korting daarop
  (in werkelijkheid algemeen geldig; niet benadrukken). Eerste opzet (standaard): één coupon van €10 (`CodeBlock`, 24 uur
  geldig). Variant `crm-favorieten-twee-coupons` (schakelaar "Eén coupon | Twee coupons"; wordt in januari 2027 getest):
  twee coupons naast elkaar (`CouponPair`), €10 op de eerste boeking (code direct te gebruiken, 24 uur geldig) en €15 op
  de tweede. Van de tweede code staat alleen het vaste begin in de mail ("WENS2-#####", grijze stippelrand); de volledige
  code komt in een nieuwe mail zodra de eerste is gebruikt (één boeking kan alleen een veelvoud van hetzelfde arrangement
  bevatten, dus de tweede boeking heeft een eigen trigger nodig). Geen titel "Hier geldt je code" of "Boek uiterlijk …"
  onder de coupon(s): na de hulplijn volgen direct de banden "Jouw favorieten" en "Vergelijkbaar met je favorieten". Copy
  op haast.
- Terugkomactie (14 dagen) en herinnering (30 dagen): één coupon van €20. Daaronder een grote titel en drie groepjes van
  twee dealrijen op banden (om en om beige en wit) met de subtitel erin: "In de sfeer van [vorig hotel]", "Populair deze
  maand" en "Deals met wellness". In elke dealkaart staat onder de prijsrij "Met jouw code: €499" (`withCode`,
  `priceWithCode`). Eerste mail: titel "Je kortingscode geldt hier", zonder subtitel. In de bovenrand van de
  eerste band staat in het midden een wit driehoekje met de punt omlaag (`notch`), als hint om verder te scrollen. De
  herinnering stuurt op haast: verliesframe in de intro, de termijn als held van de coupon ("Nog 14 dagen", `urgent`), knop
  "Verzilver je €20" en de titel "Hier gebruik je je €20". Geen blok "Jouw verblijf".
- Gegroepeerde suggesties (`DealGroup`, in de terugkomactie en de favorietenmail): elke groep op een eigen band over de
  hele breedte, met de subtitel (20 serif) en eventueel een grijze regel erin, kaarten wit, 16 px ertussen. Banden onder
  elkaar sluiten zonder tussenruimte aan en wisselen af: beige, wit, beige (nooit twee beige banden na elkaar); de
  themakiezer in de terugkomactie is de volgende band in die reeks.
- Reviewmail: gekozen is de knopversie (2026-11-25; Jesse gebruikt deze bij de uitwerking): op het beige vlak vijf witte
  knoppen met cijfer en ster, "Slecht" en "Uitstekend" als uiteinden. Variant `crm-review-sterren` (schakelaar "Knop |
  Lege ster" in de previewkop): vijf lege, omlijnde sterren (`ster-leeg.png`); leeg leest als "vul mij in", gevulde
  sterren lezen als een score die er al staat.
- Precies een jaar geleden (en de kopie "Dit moeten we vaker doen"): de foto staat direct onder de header over de hele
  breedte van de mail, buiten de `<Container>`. De mail heeft twee varianten (schakelaar "Social proof | Persoonlijk"): social proof met de knop "Check
  beschikbaarheid" en "Anderen boekten ook" boven de suggesties; persoonlijk (`crm-jaar-geleden-persoonlijk`) met een brief
  onder de titel (link naar de beschikbare datums in de tekst) en "Geselecteerd voor [voornaam]" boven de suggesties.
- "Dit moeten we vaker doen" (`crm-vaker-doen`): kopie van "Precies een jaar geleden" (zelfde component) als voorbeeldmail
  om de gastquote en de footer te beoordelen. "Dit moeten we vaker doen!" staat NIET als pay-off onder het logo (vervallen
  op 2026-11-25); het is een uitspraak van een gast en is dus vormgegeven als review: tussen aanhalingstekens in het
  handgeschreven lettertype Caveat (`GuestQuote`; de quote is een afbeelding, `gastquote-donker.png` / `-wit.png`,
  gemaakt met `scripts/mail-graphics/guest-quote.py`, want een webfont werkt niet in elke mailclient). De quote staat
  alleen nog in de footer, wit op zwart; de plekken "boven de footer" en "tussendoor" zijn op 2026-11-25 vervallen.
  Footer (alleen in deze mail): het losse blok "Hulp nodig?" is samengevoegd met de klantenservice-informatie in de
  footer tot een lichtoranje band over de hele breedte direct boven de zwarte footer (`CrmFooter`-props `help` en
  `quote`, in de mail `footerHelp`; het blok in de mail vervalt). Vier varianten, schakelaar "Footer 0 | 1 | 2 | 3" (slug
  `crm-vaker-doen[-footer-0|-footer-2|-footer-3]`, footer 1 is de basis; de oude footers 2 t/m 5 zijn vervallen): 0 bellen en
  WhatsApp onder elkaar, elk op een eigen regel; 1 bellen en WhatsApp op één regel; in 0 en 1 staat de quote als bovenste
  rij van de footer met de afzender "— Onze tevreden gasten" eronder en een lijn, en staat "Volg ons op" rechtsboven. 2: de
  band van 1, geen aparte rij voor de quote: alleen de quote (zonder afzender, 250 px breed) bovenaan de rechterkolom, en
  "Volg ons op" links onder het logo. Footer 2 en 3 zijn zo laag mogelijk: de hulpband heeft minder marge boven en onder
  (14/16 px) en de zwarte footer is één rij (24 px marge) waarin de kolommen in elkaar schuiven: links logo, "Volg ons
  op" en de afzenderreden, rechts de quote en de kleine lettertjes, onderaan uitgelijnd; 32 px tussen de quote en de
  lettertjes en evenveel onder de iconen van "Volg ons op". 3: als 2, maar de quote is een geanimeerde gif (`gastquote-wit.gif`,
  `scripts/mail-graphics/guest-quote-gif.py`): in 1 seconde van links naar rechts geschreven, 3 seconden rust, herhaalt;
  het eerste beeld is de hele quote, zodat een mailclient die geen gif afspeelt (Outlook op Windows) de quote toont. Een
  klik op een footervariant scrolt de mail in de preview vanzelf naar de footer;
  een andere mail begint weer bovenaan.
- Nagenietmail heeft twee varianten (schakelaar "Bericht | Titel"): standaard een brief met aanhef en
  in het blok alleen de vraag als titel; of (`crm-nagenieten-titel`) de grote titel onder de foto.
- Dealrij met vaste hoogte (concept, 2026-11-25; nog niet in de mails doorgevoerd): `DealRowFixed` zet links twee foto's
  onder elkaar met 6 px wit ertussen in plaats van één langwerpige foto, en houdt de kaart altijd 416 px hoog. De prijsrij
  staat onderaan vast; de ruimte tussen de laatste inclusie en de prijsrij vangt de lengte van de dealtitel op (voorwaarde:
  titel maximaal drie regels, elke inclusie op één regel). Voorbeeldblad onderaan het CRM-paneel:
  `/crm/crm-dealkaart-vaste-hoogte` (`crm-dealkaart-vaste-hoogte.tsx`: drie kaarten naast elkaar met een titel van 1, 2 en
  3 regels; de preview toont zo'n blad zonder inboxframe en schaalt het in de breedte, maten in `sheets` in
  `app/pages/crm/[slug].vue`).
- Tussen twee dealkaarten onder elkaar staat 24 px (`cardGap`), tussen een titel en de eerste kaart 12 px.
  Dat geldt overal: CRM-, commerciële en automationmails, op desktop én op een telefoon. Staat er geen titel
  boven de lijst (zoals in `tf029`), dan vervalt die 12 px en staat de eerste kaart 44 px onder het blok erboven.
- Preheaders zonder gegevens die lastig te automatiseren zijn of niet altijd bestaan (geen plaatsen of prijzen van de
  suggesties, geen datum uit de zoekopdracht).
- Prijzen uit `deals.json` zijn het totaal voor 2 personen: "Vanaf €319 voor 2 personen", nooit p.p.
- Knoppen linken naar de R1-dealpagina (zachte landing; die neemt `?checkin=` en `?adults=` over).
- Jesse de Groot heeft eigen CRM-mails op `origin/redesign-jesse`; mails worden daarvan per stuk
  overgenomen (niet mergen) en omgezet naar deze regels.

## Automationmails voor Klaviyo (sinds 2026-11-23)

De uitgewerkte automationmails die Bart in Klaviyo bouwt. Bron van de inhoud: `vakanties voorbeeld
content/Automations in kaart.xlsx`, tabblad **Automation per variant** — elke kolom is één mail en
leest van boven naar beneden als de volgorde van de secties (tabblad Secties geeft per S-nummer wat
erin zit, Mergevelden de `[…]`-velden, Seizoensthema's welke thema's bij welke maand horen).

Flow fl010 (herhaalboeking, sinds 30-11-2026) heeft een **eigen omgeving**, los van de
automationpreview: registry-sectie `"repeat"`, lijst `app/data/repeat-emails.json`, preview
`/repeat-booking/<slug>` (zelfde frame, paneel links in twee reeksen: Korte reeks en Na een jaar)
en een eigen knop "Repeated booking" op het startscherm. Elf mails, `tf010` t/m `tf020`,
uit één component `email-designs/emails/automation-repeat.tsx`. De sheet koppelt elke mail aan een
van drie ontwerpen — A1 Reviewmail (`tf010`), A2 Nagenietmail (`tf012`, `tf015`, `tf016`,
`tf017`, `tf020`; `tf011` was dat ook, zie de feedback van 7-12-2026 hieronder) en
A3 Terugkomactie (`tf013`, `tf014`, `tf018`, `tf019`) — maar de secties staan
in elke kolom in dezelfde volgorde, dus het is één template waarin per mail secties aan of uit
staan: kop, intro, S14 Vorig verblijf, S16 Reviewsectie, S10 Codesectie met adviesregel,
S3 Seizoensthemasectie, S4 Hoteldeals (drie), S7 Themasectie. De servicesectie (S15) die de sheet
bij `tf010` en `tf011` noemt staat er niet in (30-11-2026): de hulpband boven de footer zegt
hetzelfde. S14 Vorig verblijf is de gewone hotelkaart van dat arrangement (grote kaart met de inclusies en de
prijsrij), met daarboven de kop "Jouw verblijf in [hotelnaam]" en de data van het verblijf; staat
die kaart in de mail, dan zijn de drie arrangementen eronder alle drie dealrijen, want de bovenste
kaart van een mail is altijd de grote. In `tf010` is het de kale kaart uit de reviewmail
van het CRM (`kaal`): kop "Jouw verblijf", daaronder een dealrij met één foto, het hotel, de plaats,
de dealtitel, de data en de link "Bekijk" — zonder inclusies en zonder prijs. De reviewsectie (S16)
volgt diezelfde mail: de vraag met de hotelnaam, de regel "Selecteer het gewenste aantal sterren" en
vijf witte knoppen met een cijfer en een ster, met "Slecht" en "Uitstekend" eronder. Die sectie staat
vóór het vorige verblijf (de sheet zet S14 eerst): eerst de vraag, daarna waar het over ging. Nieuwe bouwstenen in `components/automation.tsx`: `ReviewSection` (S16: de vraag met vijf
lege sterren en de knop, op de beige band, want een keuzeblok staat altijd op beige) en
`SeasonSection` (S3: sfeerbeeld, kop en intro van het thema van de maand, met de drie deals van dat
thema eronder). De themasectie (S7) is hier de compacte versie zoals de sheet hem noemt: witte
snelfilterknoppen in een raster van twee met "Alle thema's" erbij, niet de beeldende tegels van
`tf031`, en de kop is daarbij 20 px in plaats van 32 (een afsluitend keuzeblok, geen hoofdblok); `ServiceSection` kreeg een eigen tekst met links naar de veelgestelde vragen en de
klantenservice. Voorbeelddata: het vorige verblijf is Hotel Des Indes in Den Haag (korte reeks
27 – 29 november 2026, jaarreeks 8 – 10 december 2025), de code is TERUG20-4XQ7 en het seizoensthema
is "Spa kamers" uit het tabblad Seizoensthema's. Open punt: de slugs van `tf018` en `tf019` zeggen
`discount_25euro`, maar de copy in de sheet noemt €20; de mails volgen de copy.

Feedback van Joris op de herhaalboekingflow (7-12-2026, verwerkt):
- `tf010`: de vijf sterknoppen staan op desktop 30 px uit elkaar (richtlijn, anders tik je er
  naast); op een telefoon blijven ze naast elkaar als één rij met 6 px ertussen (knop 52 tot 72 px
  breed, 48 px hoog, 8-12-2026) in plaats van vijf knoppen onder elkaar, want zo leest het als een
  schaal van 1 tot 5 en zweven "Slecht" en "Uitstekend" er niet los onder. De knop
  eronder is een tekstlink "Beoordeel je verblijf" geworden; "schrijf een review" klonk als werk en
  een knop concurreerde met de sterren. In `AutomationFooter` staat de quote rechtsboven nu dicht op
  de kleine letters (20 px in plaats van 54), want het gat ertussen maakte de footer visueel scheef.
- `tf011` is geen nagenietmail meer maar de vraag wanneer de volgende vakantie ongeveer is (past bij
  de slug `when_again`): kop, intro en vier keuzeknoppen op de beige band (`question`), zonder het
  vorige verblijf. De oude mail bood de gast niets en leverde alleen opt-outs op.
- `tf012`: "in de sfeer" stond drie keer bovenin; de kop is nu "Hotels met dezelfde vibe"
  (onderwerp: "Dit zijn hotels met dezelfde vibe").
- `tf013`: zonder het vorige verblijf, het gaat om de coupon.
- `tf016`: de keuzeknoppen staan bovenaan (`themeAtTop`), want de keuze is de hoofdboodschap.
- `tf017`: CTA op het vorige verblijf "Nog een keer beleven"; `tf020`: "Check beschikbaarheid", met
  de sfeerfoto bovenaan (`hero`) en de datum als titel, zodat de herinnering eerst komt. Regel
  (8-12-2026): een headerbeeld, de foto direct onder de kopbalk, loopt over de hele breedte van de
  mail en sluit zonder ruimte aan op die balk, zoals in de commerciële mails; elke andere foto
  staat 20 px van de rand (het seizoensbeeld van `tf015` heeft daar ook hoeken van 6 px).
- Boven élke lijst suggesties staat een titel (`dealsTitle`), liefst een die nieuwsgierig maakt.
- De themakiezer heet overal "Waar wil je meer van zien?"; "Niet jouw ding?" legde de lezer een
  negatief oordeel in de mond. De keuzeknoppen hebben rechts een chevron, zodat ze als knop lezen
  (`AutomationPillGrid`, eigen kopie van `PillGrid`; bewuste uitzondering op "geen chevron"). Op
  een telefoon staan die knoppen onder elkaar met overal 12 px ertussen (8-12-2026): de 8 px tussen
  de rijen kwam bovenop de 12 px van `stack`, waardoor het gat na elke tweede knop groter was.

Fase 1 = de drie abandoned-flows, elf mails: `fl011` winkelmandje (4, waarvan `tf024` met een
code van €10), `fl012` bekeken arrangement (3) en `fl013` zoekopdracht (4). Drie componenten, één per flow — `email-designs/emails/automation-
{cart,browse,search}.tsx` — met per mail een export `…Props`. **De slug is exact de Klaviyo-naam**
(`v01_tf021_fl011_nl-NL_1_abandoned_cart`), zodat `public/emails/<slug>.html` net zo heet als de
template in Klaviyo; die naam staat ook onder de titel in de preview. Registry-sectie `"automation"`,
lijst `app/data/automation-emails.json`, preview `/automation/<slug>` (zelfde frame als
de CRM-preview, paneel links gegroepeerd per flow; in de kop de schakelaar "Desktop | Mobiel",
die het frame op 390 px zet zodat de mail zichzelf omzet met zijn eigen mediaqueries). Startscherm: knop "Automations" in het vak CRM.

**Regel: de automationmails staan los van de CRM-mails.** De CRM-mails worden door Joris beheerd en
mogen hier nooit door veranderen, ook niet via een gedeelde bouwsteen. De automationmails hebben
daarom hun eigen bestanden: `email-designs/components/automation.tsx` (eigen dealkaart, briefopening,
mobiele CSS en de S-secties) en `email-designs/lib/automationDeals.ts` (eigen voorbeelddeals, met
`secondImage`). Uit `components/crm.tsx` komt alleen wat onveranderd blijft: de tekststijlen `s`, de
knoppen, `IconLine`, `PillGrid`, `BeigeBand`, `CodeBlock` en `CrmHelp`. De export perst alleen de
automationmails en de herhaalboekingflow samen (`renderEmail`), zodat de andere mails hun opmaak
houden: de inspringing tussen de tags gaat eruit, de witruimte tússen de attributen van een tag
wordt samengevouwen en de `<link rel="preload">`-regels die React Email per afbeelding toevoegt
gaan weg (mailclients doen daar niets mee). Dat scheelt ongeveer de helft: Gmail knipt een mail af
boven ongeveer 102 KB, en met de drie dealkaarten plus de themategels zat de herhaalboekingflow
daar zonder die stappen overheen.

De twee winkelmandjemails van het CRM (`crm-winkelmandje` en `crm-winkelmandje-2-dagen`) zijn
leidend voor het ontwerp. De tien automationmails volgen die opzet. De opening hangt af van het soort
mail, net als bij die twee: `tf021` heeft de opzet van `crm-winkelmandje` zelf — kop, intro, wat er
klaarstaat als losse regels, de knop en daaronder de kaart zonder prijsrij. `tf022`, `tf025` en
`tf026` beginnen ook direct met de kop en de intro, met de kaart compleet; gaat hij over suggesties of het oordeel van anderen, dan is het een
brief van Yvette (`crm-winkelmandje-2-dagen`, `tf023`, `tf027` en alle zoekmails, zoals
`crm-zoekopdracht`). Bij een brief staat de kop uit de sheet als titel direct boven het blok waar
hij bij hoort. De brief heeft geen ondertekening: "Groetjes Yvette"
verviel en er komt voorlopig niets voor in de plaats (feedback 24-11-2026). De CRM-mails houden
hun eigen ondertekening. In de automationmails staat **alles links uitgelijnd**, met één uitzondering: de inhoud van de
coupon (`AutomationCodeBlock`) staat gecentreerd, want een coupon is een ding op zichzelf
(afstemming 24-11-2026). Blokken lopen over de hele breedte, daar speelt uitlijnen niet. De secties staan gewoon in de kolom op wit. Het klantenserviceblok ("Hulp nodig?") staat sinds
24-11-2026 niet meer onderin de mail zelf maar bij de footer (afstemming met Sven: templates die
goed te managen zijn, geen dubbele content onder elkaar): een lichtoranje band
direct boven de zwarte footer met het telefooncirkeltje links en daarnaast de kop en de regels (bellen
en WhatsApp elk op een eigen regel), en daaronder de footer in twee
kolommen: links het logo met daaronder "Volg ons op", de social-icoontjes en de afzenderzin, rechts de
gastquote "Dit moeten we vaker doen!" (afbeelding `gastquote-wit.png`, handgeschreven Caveat, 253 px)
op dezelfde hoogte als het logo met daaronder de kleine letters en de links. De kolom met de
telefoonnummers rechtsboven is dus vervallen. Dat is de opzet uit het ontwerp van
Joris (`CrmFooter` met `help={1}` en `quote="in"` op `main`), nagebouwd in een eigen
`AutomationFooter` in `components/automation.tsx` (vorm vastgelegd 26-11-2026); de CRM-mails houden
`CrmFooter` zoals hij was. Beige banden zijn er twee: de themategels in `tf031` (een keuzeblok staat altijd op
beige) en het merkblok in `tf026`. Eindigt een mail op zo'n band, dan vervalt de witruimte van 44 px voor de
footer en sluit de band tegen het klantenserviceblok aan (geldt ook voor de herhaalboekingflow).

Donkere modus (sinds 25-11-2026, alleen `tf021`): één HTML die in beide standen werkt.
De inline stijlen blijven licht; in `automationCss` staat een blok
`@media (prefers-color-scheme: dark)` met de regels uit `automationDarkCss`, die met `!important`
de inline kleuren overschrijven. De elementen dragen daarvoor klassen: `d-bg` (achtergrond),
`d-card` (kaart), `d-band` (beige band), `d-warm` (hulpband), `d-circle`, `d-line`, `d-head`,
`d-text`, `d-muted`, `d-badge` (het kortingsblokje wordt wit met zwarte tekst), `d-old` (de
doorgestreepte prijs), `d-box` (de regels in het zoekblok, die uit `IconLine` komen) en `d-inv`
(donkergrijze icoontjes worden omgekeerd met een filter). React Email zet de achtergrond van de body ook op een tabelcel eromheen; die
cel wordt met `td[style*="background-color:#FFFFFF"]` meegenomen, anders blijft het vlak wit en
staat er witte tekst op wit. Donkere kleuren: #161616 achtergrond,
#212121 kaart met rand #333333, #22201C band, #2A2119 hulpband, tekst #F2F2F2, gedempt #ABABAB,
koppen wit. De oranje knop, de oranje links en de foto's blijven zoals ze zijn. In de kop staan
`color-scheme` en `supported-color-schemes` op "light dark", zodat de client er zelf vanaf blijft.
Apple Mail, iOS Mail en Outlook voor Mac volgen de mediaquery. Outlook.com en Outlook op het web
volgen hem niet maar draaien in hun donkere thema zelf kleuren om; daarbij zetten ze `data-ogsc`
(tekst) of `data-ogsb` (achtergrond) op wat ze aanpasten. Via die haakjes zet
`automationOutlookDarkCss` (buiten de mediaquery) onze eigen kleuren er alsnog overheen, inclusief
een regel die de zwarte kop- en voetbalk zwart houdt, anders valt het witte logo daar weg. Outlook
op Windows negeert mediaqueries en toont gewoon de lichte mail. Gmail kent de mediaquery niet en
draait in zijn donkere thema zelf kleuren om, zonder haakjes om op te sturen; daar valt niets aan
te doen.

Alleen de mails met `dark: true` in de registry krijgen die mediaquery en de twee metatags; de
andere tien blijven altijd licht. Voor de preview schrijft de export er twee bestanden bij:
`<slug>.light.html` (zonder de donkere regels) en `<slug>.dark.html` (met die regels vast aan),
zodat de knop "Light | Dark" in de previewkop beide standen laat zien, los van hoe het scherm van
de kijker staat. Wat naar Klaviyo gaat is altijd `<slug>.html`.

Dealrij: de fotokolom toont twee foto's van hetzelfde arrangement onder elkaar (hoofdbeeld boven,
`image` en `secondImage` uit deals.json) met 6 px wit ertussen, net als in de commerciële mails, samen de volle kaarthoogte. Op
mobiel valt de tweede foto weg en blijft de hoofdfoto op 16:9 boven de tekst, zoals bij elke kaart.

Voor Figma staat er een tweede versie van dezelfde elf mails in `public/figma/` (met een
overzichtspagina op `/figma/`): dezelfde inhoud, maar met `div` en flexbox in plaats van tabellen,
achtergrondfoto's als echte `<img>` en alle afbeeldingen als volledige URL. Zo maakt een
Figma-importer er autolayout-frames van. Gemaakt met `scripts/html-naar-flexbox.cjs` uit de gewone
export; verzenden gaat altijd met de tabelversie onder `public/emails/`.

Secties uit de sheet als bouwstenen in `email-designs/components/crm.tsx`. Bestaand: `CrmHeader` (S1),
`FeaturedDeal`/`DealRow`/`DealList` (S4) en `CrmFooter` (S13). Nieuw voor deze flows:
`GuestRatingSection` (S21), `BrandSection` (S6), `SearchSection` (S18) en `ThemeSection` (S7). Het
zoekblok toont de vier velden van de zoekbalk onder elkaar, elk met zijn icoontje ervoor: de
bestemming (vet), de aankomstdatum, het aantal nachten en "1 kamer / 2 personen" (aantal kamers plus
personen, zoals de personenselector op de site). Van 30-11 tot 7-12-2026 stonden ze naast elkaar als
de zoekbalk van de site; onder elkaar met een icoon leest het in een mail en op een telefoon
rustiger (feedback Joris). De knop "Bekijk alle resultaten" staat eronder, op mobiel over de volle
breedte (`m-cta-block`). De
serviceregel (S15, "Vragen over dit arrangement? Onze klantenservice helpt je graag") is op
2-12-2026 overal vervallen: de hulpband boven de footer zegt hetzelfde. Het achtergelaten of bekeken arrangement staat op `FeaturedDeal`, de
alternatieven en zoekresultaten op `DealList`. Verder gelden alle CRM-regels hierboven.

**Regel: niets toevoegen wat niet in de sheet staat.** De mails bevatten alleen de secties die in de
kolom aan staan, met de teksten uit de sheet; geen eigen blokkoppen, geen extra secties (ook niet de
hulplijn die de CRM-mails wel hebben, die staat er dus niet in) en geen velden die de sheet niet noemt — de winkelmandjekaart
toont dus geen inclusies. Wat de sheet open laat, zoals welke vijf themategels bij de verzendmaand
horen, komt uit de tabbladen Themategels en Seizoensthema's.

Het gastenoordeel (S21) toont de Trustpilot-sterren met "4,5 uit 312 reviews" en één korte review.

`tf021` wijkt sinds 24-11-2026 af van de sheet: de kop is "[Voornaam], we hebben het even voor je
bewaard" (zonder punt, dat doen we nergens) met een variant zonder naam (`-naam-onbekend`, schakelaar in de previewkop), er staat geen
introtekst meer onder, boven de hotelgegevens staat de subtitel "Nog steeds interesse in:"
(`cartTitle`), de kaart toont de inclusies en er staat geen prijs en geen korting in de mail. De
serviceregel (S15) die er eerst onder het hotelblok stond is op 2-12-2026 weg.

Hoeveel van het arrangement je ziet (feedback 9-12-2026): `tf021` toont het beperkt, zonder prijs en
zonder korting, want je hebt het een uur eerder nog bekeken. `tf022`, `tf023` en `tf024` tonen het
volledig, met prijs en korting, want dan is het dagen geleden en weet je de details niet meer. De
knop moet wel boven de vouw blijven, dus staat overal eerst de korte samenvatting van mail 1
(hotelnaam met sterren, plaats, de datumregel en de knop "Rond je boeking af") en pas daaronder de
kaart (`cartStyle: "compact"` met `cartPrice`). In de prijsrij van die kaart staat dezelfde knop
"Rond je boeking af": dat hij twee keer in beeld staat is geen bezwaar. Een knop van meer dan één
woord krijgt op een telefoon een minimumbreedte van 104 px (`m-cta-wide`), anders wordt de tekst
afgebroken in een knopje zo breed als het langste woord. Onder 340 px vervalt die minimumbreedte,
want daar is de ruimte naast de prijs er niet. De titel van de samenvatting
is in alle vier de mails "Nog steeds interesse in?", met vraagteken.

`tf022` wijkt af van de sheet: sinds 9-12-2026 is de kop "Je verblijf in [hotelnaam] wacht op je" met
daaronder de brief ("[datum] in [hotelnaam] klinkt als een mooi moment om naar uit te kijken! Boek je
verblijf en geniet straks volop. Heb je een vraag? We helpen je graag."), onderwerp "Je verblijf in
[hotelnaam] wacht op je" en preheader "Boek je verblijf en kijk er straks naar uit." De versie van
7-12-2026 ("Je datums zijn nog beschikbaar", met de regel dat de datum bij het schrijven nog vrij
was) is vervallen: techniek kan de beschikbaarheid niet vaststellen, dus mag de mail niet melden dat
de kamer er nog is. Daarvoor waren "Kijk of je data nog vrij zijn" en "We helpen je graag" al
vervallen: de eerste vroeg aan de gast wat wij horen te weten, de tweede was met "Twijfel je" negatief
en met "laat het ons weten" onduidelijk. Boven de alternatieven stond van 7-12-2026 tot 9-12-2026
overal in deze flow "Geselecteerd voor jou"; sinds 9-12-2026 is de kop weer "Anderen boekten ook",
net als in de CRM-mails.

`tf023` wijkt af van de sheet: sinds 9-12-2026 is het een hulpmail. Onderwerp "[voornaam], we denken
graag met je mee", preheader "Je verblijf in [hotelnaam] staat nog klaar, en lees hoe onze gasten
genoten", kop "[voornaam], we helpen je graag" en daaronder de brief met een tekstlink naar de
veelgestelde vragen. Dan de samenvatting van het winkelmandje met de knop en de volledige kaart,
daarna het gastenoordeel onder de subtitel "Zo genieten onze gasten met ViaLuxury" (`ratingTitle`) en
tot slot "Anderen boekten ook". De versie van 7-12-2026 opende met de reviews (`ratingFirst`): na drie
dagen val je daar zonder context in, dus staan ze weer onder het arrangement. De reviews gaan over
ViaLuxury, niet over het hotel: hotelspecifieke reviews hebben we niet. Nog tijdelijk in de mail: de
url van de veelgestelde vragen, de score en de drie reviewteksten.

`tf024` wijkt sinds 24-11-2026 af van de sheet: de titel "Een extraatje om je te helpen kiezen" staat
bovenaan, daaronder de brief ("We zien je graag binnenkort genieten als gast in [hotelnaam]. Daarom
krijg je €10 cadeau met jouw unieke code."), dan de codesectie (`codeFirst`) met de adviesregel "Je
code staat klaar voor [hotelnaam]. Toch liever een ander arrangement? Ook dan kun je je code gewoon
gebruiken." en pas daarna het winkelmandje, sinds 7-12-2026 in de weergave van mail 1
(`cartStyle: "compact"`) en sinds 9-12-2026 met de volledige kaart eronder (`cartPrice`).

`tf025` heeft sinds 7-12-2026 de opzet van winkelmandje 1, want de mail hinkte op twee gedachten (de
link naar wat je bekeek én een lijst met nieuwe dingen): de kop "[Voornaam], we hebben het voor je
klaargezet" (variant `-naam-onbekend` zonder naam), de regel "Je bekeek [hotelnaam]. Een mooie
keuze. Hierbij nog de link, voor als je verder wilt gaan.", de knop "Ga verder" en daaronder de
kaart zonder prijsrij (`viewedStyle: "compact"`). Daarna pas "Anderen boekten ook".

`tf026` wijkt af van de sheet: sinds 7-12-2026 heeft de mail géén titel, dus leest hij als een
persoonlijk bericht: aanhef en de brief ("Wist je dat er van alles bij zit in [hotelnaam]? Bekijk
hieronder wat er allemaal inbegrepen is."), onderwerp "Dit maakt [hotelnaam] nog bijzonderder", en
in de kaart staan álle inclusies (`allIncludes`) in plaats van de eerste vier. Boven het bekeken
arrangement staat de subtitel "Door jou bekeken:", boven de alternatieven "Anderen boekten ook", het
merkblok (S6) staat op een beige band met de kop "Zorgvuldig samengestelde hotelervaringen" (de
toekomstige pay-off), de groet "Groetjes, team ViaLuxury" en onderin de tekstlink "Ontdek onze
hotelervaringen" (die link staat dus in het blok, niet eronder). Copy van Anoeska, 24-11-2026. Sinds
30-11-2026 is de inhoud een compacte versie van het blok "Waarom boeken bij ViaLuxury" op de
website: de intro, daaronder de vijf punten van de site onder elkaar (alleen de vette regel,
zonder de uitleg eronder; twee kolommen oogde rommelig) en achter een dun lijntje als voetnoot de
Trustpilot-regel in grijs met de vijf sterren als afbeelding ("4,5 op Trustpilot, 16.000+ gasten
gingen je voor"; het losse groene sterretje las als een score van 1). De groet staat op twee regels: "Groetjes," en daaronder "team ViaLuxury". De cijfers blijven 4,5 en 16.000+ zoals in de kopbalk van dezelfde mail; de site noemt 9.5
en 15.000.

`tf027` wijkt af van de sheet: sinds 7-12-2026 geen titel maar een aanhef met de tekst eronder
("Gasten die interesse hadden in [hotelnaam], boekten vaak ook de volgende deals. Misschien
interessant voor jou!"), onderwerp "Wat dacht je van deze?" (de oude vraag was negatief). De
alternatieven staan bovenaan (de eerste als grote kaart) onder "Anderen boekten ook" en het
bekeken arrangement staat onderaan als dealrij onder "Door jou bekeken" (`viewedAtBottom`), de
opzet van `crm-winkelmandje-2-dagen`, met de knop "Ga verder": je hebt het immers al bekeken.

Uitlijning (sinds 26-11-2026): de gekleurde vlakken van een automationmail (de zwarte kopbalk, de
beige banden, het lichtoranje klantenserviceblok en de zwarte footer) zijn even breed als de mail
zelf (626 px) en lopen dus niet door tot de rand van het scherm; de inhoud staat overal 20 px van de
rand van dat vlak, zodat alles op dezelfde lijn staat als het logo. Daarvoor heeft de automation een
eigen `AutomationHeader` (kopie van `CrmHeader`), zodat de CRM-mails hun balk over de hele breedte
houden.

Kaartstijl in de automationmails (sinds 30-11-2026): elk blok (dealrij, grote dealkaart, zoekblok
en themategel) heeft de kaartstijl van de website: wit, rand 1px #F0F0F0, hoeken 6 px en de schaduw
`0 2px 8px 0 rgba(0, 0, 0, 0.08)` (`cardStyle` in `components/automation.tsx`). Outlook kent
box-shadow niet en toont alleen de rand.

Koppen (sinds 26-11-2026): elke automationmail heeft precies één `h1`, de titel van de mail. Een kop
boven een lijst arrangementen of een themablok is `h2`, een subtitel van 20 px boven één kaart of blok
`h3` ("Nog steeds interesse in:", "Door jou bekeken", het merkblok, het bedrag van de coupon, "Hulp
nodig?") en de dealtitel in een kaart `h4`. De hotelnaam erboven blijft gewone tekst, want de
dealtitel is de titel van het aanbod.

Afstand onder de laatste dealkaart (8-12-2026): een afsluitende knop én een afsluitende tekstlink
staan er allebei 28 px onder, en daaronder volgt 44 px tot het klantenserviceblok. `TextLink` brengt
zelf 10 px marge mee, dus in de code staat daar 18 px padding en bij een knop 28 px.

Titelgroottes in de automationmails en de commerciële mails (feedback 9-12-2026): ze volgen de
koppenschaal van de site, h1 32, h2 24, h3 20. Alleen de eerste titel van een mail is 32 px serif; een
kop boven een lijst arrangementen of een themablok ("Anderen boekten ook") is 24 px (`h2Style` in
`components/automation.tsx`, op een telefoon 22 px via `m-h2`) en de regel boven één losse kaart
("Door jou bekeken") 20 px serif. Heeft een mail geen eigen titel (`tf026`, `tf027`, `tf029`), dan is
de eerste kop die er wel staat de `h1` van 32 px. In de commerciële mails staat de maat inline, want
hun CSS is gedeeld met de CRM-mails. Het bedrag in een couponblok blijft groot: dat is een
beeldelement, geen titel.

Feedback 24-11-2026 (Anoeska, na de meeting met Bart): in `tf021` staan boven de knop geen prijs en
geen korting meer. Dat wijkt af van de sheet, die bij S17 ook "en de prijs" noemt.

`tf029`, `tf030` en `tf031` wijken af van de sheet. `tf029`: sinds 7-12-2026 geen titel maar een
aanhef met de regel "Je zocht naar [zoekterm]. Dit zijn onze favorieten die bij je zoekopdracht
passen." (variant `-naam-onbekend` zonder naam), onderwerp "Dit zijn onze favo's voor jouw
zoekopdracht"; regel: voegt de titel niets toe aan het onderwerp, dan geen titel maar een aanhef.
Onderaan de tekstlink "Bekijk alle ViaLuxury arrangementen". `tf030`: nieuwe intro en de
kop "Onze verborgen parels voor jou", met onder de resultaten de knop "Vind jouw favoriet".
`tf031`: kop "Waar heb jij zin in?" bovenaan met de regel "Wil je verder gaan met ontdekken? We
hebben je zoekopdracht bewaard!", géén zoekresultaten, de themasectie met de titel "Van welk soort
uitje word je blij?" (32 px; "thema" is vakjargon en "niet gevonden" te negatief) en de regel "Eén
klik is genoeg…" direct onder die titel (`noteAbove`), daaronder de thema's als beeldende tegels op
de beige band — per thema een foto (16:9), de naam en de link "Bekijk". De themafoto's zijn
arrangementfoto's als plaatsvervanger; de echte themafoto's volgen nog.

Open punten in de sheet zelf: de preheader van `tf027` zegt "Drie alternatieven" terwijl de template
twee dealplekken heeft (rij 20 is leeg), en voor de themategel "Hotels met experiences" bestaat nog
geen landingspagina, dus die staat niet in de themasectie van `tf031`.

Klikbaar (sinds 30-11-2026): de hele dealkaart linkt naar het arrangement. De fotokolom is één link
en het hele tekstblok ernaast is er ook één (`CardBlockLink`: een `<a>` met `display: block` om de
teksttabel, in dezelfde kleur en zonder onderstreping), dus ook de witruimte tussen de regels is
klikbaar. Binnen die link mag geen tweede link staan, dus de knop "Bekijk" is een opgemaakte span
en niet langer een `<a>`; hij werkt doordat de kaart zelf de link is. Alleen de padding van 18 px
om het tekstblok valt erbuiten.

Kaarthoogte: elke dealkaart is op desktop even hoog — de dealrij 425 px (`CARD_HEIGHT_ROW`; 457 px voor de kaarten met de prijs na aftrek van de code, `CARD_HEIGHT_ROW_CODE`) en de
grote kaart 696 px, gezet als 379 px tekstblok onder de foto (`CARD_TEXT_HEIGHT_FEATURED`; een vaste
hoogte op de kaart zelf verdeelt de ruimte over de rijen en zet een witte strook boven de foto) — want in Klaviyo moet een herhalend blok één hoogte
hebben. Zonder die hoogte scheelt elke kaart een paar regels, afhankelijk van hoeveel regels de
titel en de inclusies innemen. De waarden zijn de hoogste kaart die voorkomt, dus er wordt nooit
iets afgesneden. Binnen die hoogte staat de bovenkant van de kaart (hotel, dealtitel, inclusies)
bovenaan en de onderkant ("2 personen, 2 nachten" en de prijsrij) onderaan: de ruimte die overblijft
valt dus tussen de inclusies en de prijsrij, zodat de prijsrijen van alle kaarten op dezelfde hoogte
staan, ook als de ene titel één regel is en de andere drie. De winkelmandjekaart heeft geen
inclusies en is daarom een eigen, van zichzelf al gelijke hoogte (556 px). Op mobiel vervalt de
vaste hoogte (klasse `m-auto-h`), want daar staat de foto boven de tekst.

Kaartvolgorde: de bovenste dealkaart van een mail is altijd de grote kaart (foto boven de tekst,
`FeaturedDeal`), alle kaarten daaronder zijn dealrijen (foto links, `DealRow`). In de winkelmandje-
en browsemails is die bovenste kaart het achtergelaten of bekeken arrangement, dus de alternatieven
zijn rijen; in de zoekmails is het het eerste zoekresultaat.

Breekpunt: onder 600 px stapelen de kolommen (`stack`) — een dealrij heeft dan de foto boven de
tekst. De prijsrij blijft sinds 8-12-2026 op één regel: de knop staat ook op een telefoon naast de
prijs. Om dat op 320 px te laten passen schuift het kortingsblokje daar bóven de prijs
(`m-badge-cell` en `m-pricetext-cell` worden blokken) en mag de tekst van de knop afbreken (14 px,
`m-cta`); de prijs zelf houdt zijn groottes (16 px, prijs 20 px), net als op de kaarten van de CRM-
en commerciële mails. Daarvóór stond de knop ónder de prijs, want met de knop ernaast en alles op
één regel vroeg de rij ruim 440 px en werd de hele mail breder dan het scherm. Onder 600 px
worden ook het logo (160 px) en het Trustpilot-blokje (85 px) in de kopbalk kleiner, anders is die
balk op 320 px met 347 px de beperking. Getest op 320, 360, 390 en 430 px: in alle 26 mails staat
de knop naast de prijs en is geen enkele mail breder dan het scherm. De tekst van een
dealrij houdt daarbij zijn ruimte tot de rand (`m-cardtext`, met `box-sizing: border-box`, anders
telt `stack`'s `width: 100%` de padding er nog bij op). Getest van 360 tot 900 px: niets steekt
buiten een kaart en geen mail is breder dan het scherm. Op 320 px is de kop (logo 201 + Trustpilot
106) de beperking, niet de kaarten. Op desktop en in Outlook verandert er niets.

Foto's in alle CRM- en automationmails staan op 16:9, op elke schermbreedte: de uitgelichte
dealkaart 560×315, de dealrij 190×107 en de grote sfeerfoto's 626×352, met `object-fit: cover`.
De hoofdfoto's houden hun verhouding met `aspect-ratio: 16 / 9` naast de breedte- en
hoogte-attributen (die Outlook gebruikt); de achtergrondfoto van de dealrij krijgt op mobiel een
`padding-top` van 56,25 % (klasse `m-rowphoto`), want een achtergrondfoto heeft zelf geen hoogte.

## Kaarten (Leaflet)

De kaartweergave van de zoekresultaten (`*/map/HotelBrowseMap.vue`) haalt
basiskaart-tegels via `app/utils/mapTiles.ts`: CARTO Voyager mét API-key
(`NUXT_PUBLIC_CARTO_API_KEY` in `.env`, zie `.env.example`; gratis via
carto.com/basemaps/api-key), zonder key OpenStreetMap-tegels. CARTO geeft
sinds sept. 2026 zonder key alleen "API KEY REQUIRED"-tegels terug.

## Accountflow: verjaardagscadeau (sinds 2026-12-28)

De mailkant van het kaartje in de accountomgeving van vialuxury.com ("Ontvang een cadeau op je
verjaardag" op Mijn gegevens): maak je profiel compleet, dan krijg je op je verjaardag een
cadeaucode van €20. Vier mails, flow `fl014`, slugs `v01_tf032` t/m `v01_tf035`:

1. `..._1_birthday_optin` — bij het aanmaken van je account: in drie stappen hoe het werkt, knop
   naar je gegevens.
2. `..._2_birthday_confirmed` — geboortedatum ingevuld: bevestiging met de datum groot op de band.
   Hier staat niet wát het cadeau is en geen aanbod: dat blijft tot de verjaardag een verrassing.
   Wel een blok met vier themategels ("Kijk alvast rond bij onze arrangementen"), zodat je toch
   op de site komt: twee per rij, op een telefoon onder elkaar, uit `ThemeSection`.
3. `..._3_birthday_gift` — op je verjaardag: de code van €20 en drie arrangementen.
4. `..._4_birthday_reminder` — twee weken voordat de code vervalt, met ander aanbod.

Eigen omgeving, los van de automationpreview: registry-sectie `"account"`, lijst
`app/data/account-emails.json`, preview `/account/<slug>` en de knop "Account verjaardagscadeau" op
het startscherm. Eén component `email-designs/emails/account-verjaardag.tsx` met de bouwstenen uit
`components/automation.tsx`, dus de CRM-mails blijven onaangeroerd: kop → brief → knop → beige band
of coupon → arrangementen met de knop "Bekijk alle arrangementen" eronder → footer. Elke mail heeft
een knop direct onder de intro, dus boven de vouw. Onder de inhoud staat altijd 44 px lucht, ook als de mail
met de beige band eindigt, anders plakt die tegen de hulpband aan.

Beeld: de verjaardagsmail en de herinnering openen met de gouden coupon met confetti op
donkerblauw, dezelfde stijl als de zaterdagkortingsmail (het gaat om hetzelfde cadeau, dus je
herkent hem); de uitnodiging en de bevestiging met een smalle confettistrook, zodat de vier mails
als één reeks lezen. Gemaakt met `scripts/mail-graphics/verjaardag-coupon.py <uitvoerpad> [strook]`.

Wat het cadeau is, blijft tot de verjaardag een verrassing: mail 1 en 2 noemen geen bedrag, mail 3
onthult de code van €20. Die is een maand geldig; mail 4 gaat twee weken voor het vervallen uit.

Nog aan te leveren: de echte link naar de accountomgeving (nu de plaatshouder
`vialuxury.com/nl-NL/account/gegevens`).

## ABN AMRO-flow: €40 voordeel (sinds 2026-12-30)

De mail die nu naar klanten gaat die via ABN AMRO €40 voordeel voor ViaLuxury kregen, overgezet
van de oude stijl naar de bouwstenen van de automationmails, zodat hij in Klaviyo met dezelfde
blokken gebouwd wordt als de rest van de e-mailmarketing. Het oorspronkelijke ontwerp (desktop en
mobiel) en de beelden zijn aangeleverd op 30-12-2026.

Eigen omgeving: registry-sectie `"abn"`, lijst `app/data/abn-emails.json`, preview
`/abn-amro/<slug>` en de knop "ABN AMRO Flow" op het startscherm. Eén component
`email-designs/emails/abn-amro.tsx`, dus de CRM-mails blijven onaangeroerd.

De kopafbeelding volgt de welkomstflow in Klaviyo (`v01_fl001_email_welcome_subscribe_nl-NL`), niet
het aangeleverde ontwerp: de drie foto's hebben rechte hoeken, staan binnen de tekstkolom (586 van
de 626) met 8 px wit ertussen en een smal stukje wit onder de zwarte balk. Gemaakt uit de drie
bronfoto's die Jesse op 30-12-2026 aanleverde (feedback PM: anders wijkt hij af van de rest).

Opbouw: zwarte kopbalk → de drie thema's als beeld → samenwerkingslogo ViaLuxury × ABN AMRO (zelfde
opzet als bij KPN, `public/images/mail/abn/vialuxury-x-abn-amro.png`) → titel en intro gecentreerd →
beeld met tekst ("Jouw volgende hotelervaring begint hier") → "Zo gebruik je jouw voordeel" met de
drie stapicoontjes en het beeld ernaast, met de geldigheid als kleine regel → vier arrangementen
(`AutomationDealList`) → afsluitend blok op de beige band met de knop "Bekijk alle arrangementen" →
footer.

De twee beelden in de tekstblokken hebben een staande en een liggende versie: `abnCss` zet ze om op
600 px, zodat op een telefoon de liggende bijsnede staat en het beeld bóven de tekst komt, precies
zoals in het mobiele ontwerp.

TIJDELIJK: de vier arrangementen zijn een greep uit het bestaande aanbod; welke hotels er echt in
moeten, horen we nog. Hetzelfde geldt voor de link van de knop (nu de zoekpagina).

## Werkwijze

- Verifieer wijzigingen in de browser (dev server `npm run dev`, poort 3000,
  wachtwoordpagina: `dealfirst`), commit en push daarna direct naar `main`.
