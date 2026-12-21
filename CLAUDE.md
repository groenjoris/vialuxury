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
met de knoppen "CRM-mails" (naar de eerste CRM-mail) en "Commerciële mails".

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
- Dealblokken: wit met grijze rand (#E5E5E5, de randkleur van de website), foto tot aan de rand; suggesties als één groot blok + rijen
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

Hotel Des Indes mag sinds 10-12-2026 niet meer als voorbeeld in de automation- en
repeat-bookingmails. De hotelnaam is overal de placeholder `[Hotelnaam]` (ook in de onderwerpen en
preheaders in `registry.ts`); de foto's, de plaats Den Haag, de arrangementtitel en de link naar de
dealpagina staan er nog. De foto's komen sinds 10-12-2026 uit de reeks van het Carlton Ambassador
in Den Haag, een hotel dat verder in geen enkele automationmail voorkomt. De CRM-mails (`crmDeals`) en de prototypes van de site houden de naam.

Feedback 10-12-2026 op de bekeken-arrangementmails: `tf025` verwijst niet meer naar "de link"
(onpersoonlijk), maar zet het arrangement klaar. `tf026` heeft nieuwe copy (onderwerp "Dit maakt
[hotel] extra bijzonder", preheader "Zoveel is er al inbegrepen bij je verblijf.") met een tekstlink
"Bekijk volledige arrangement" direct onder de intro (`introLink`), en de groet "Groetjes, team
ViaLuxury" is uit het merkblok gehaald: dat blok komt universeel op meer plekken te staan en met een
ondertekening lijkt het de afzender van de mail.

Staat een blok direct onder de intro, dan is die afstand 32 px, de maat "Intro → eerste blok" uit
de witruimtelijst; de 48 px geldt alleen tussen een kaart en de volgende sectietitel. In de
repeat-bookingmails regelt `blokTop` dat. Komt er een band tussen (de vraag, de themakiezer bovenaan
of de reviewsectie), dan houdt het blok eronder zijn eigen afstand.

Tussen een kaart en de volgende sectietitel staat sinds 10-12-2026 48 px, de maat uit de
witruimtelijst in de sheet (daarvoor 44). Dat geldt in alle automation- en repeat-bookingmails, ook
boven het codeblok, het gastenoordeel en het seizoensthema.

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
uitje word je blij?" en de themasectie op de beige band.

Feedback 10-12-2026 op `tf031`: zolang de themamails er niet zijn, belooft de mail niet dat we over
het thema gaan mailen. De preheader is "Kies je favoriete thema en ontdek wat bij je past." en de
regel onder de thema's "Eén klik is genoeg: we laten je direct arrangementen zien die bij je passen,
en houden je voortaan op de hoogte van mooie hoteldeals binnen dit thema."

Feedback 11-12-2026, tweede deel, op de laatste vijf repeat-bookingmails: `tf016` krijgt een
aanhef, een intro over inspiratie (geen belofte van themamails) en een eigen themarijtje
(kastelen en landgoederen, aan zee, mini vakanties, culinair, hond mee). `tf017` krijgt de kop
"Weet je nog? Jouw verblijf in [Hotelnaam]" boven de kaart en houdt zijn thema's. `tf018` krijgt
een nieuw onderwerp en preheader, eigen koppen boven beide kaartblokken en weer een ander
themarijtje (aan zee, hond mee, bubbelbad op kamer, overnachting incl. diner, kastelen en
landgoederen). In `tf019` vervalt het themablok, want dat zou de derde mail op rij zijn met
dezelfde vraag; daar staat nu een tekstlink "Bekijk alle ViaLuxury arrangementen" onder de kaarten,
en de intro belooft niet meer dat dezelfde periode nog vrij is. In `tf020` staat "Laatste kans:
€20 cadeau" in het codeblok. Het themablok heeft dus per mail een eigen rijtje: dezelfde vorm, maar
afwisseling tussen de mails.

Feedback 11-12-2026 op de repeat-bookingflow: `tf011` en `tf012` krijgen een aanhef en een nieuwe
intro die begint met "We hopen dat je nog nageniet van je verblijf in [Hotelnaam]". `tf012` gaat
niet meer over hotels met dezelfde sfeer, want dat kunnen we niet uit de data halen: het onderwerp
is "Gasten van [Hotelnaam] genoten ook hiervan", de titel "Dit vonden andere gasten ook fijn" en de
kop boven de deals "Geliefd bij gasten van [Hotelnaam]". In `tf013` staat boven de hotelkaarten
"Gebruik hier je €20 korting:"; `tf014`, de herinnering aan diezelfde code, houdt voorlopig "Hier
gebruik je je €20".

Feedback 10-12-2026 op de seizoensthemamail (`tf015`): die moet heel Q1 2027 kloppen, dus geen
maand of feestdagen in de tekst. Onderwerp "Maak in het nieuwe jaar tijd voor jezelf", een aanhef
boven de intro, het thema is een bubbelbad op de kamer met een knop "Ontdek onze bubbelbadkamers",
en het sfeerbeeld boven de hotelkaarten is eruit: dat leidde af en zette de kaarten te laag.
De thema's bij de keuzeknoppen in de repeat-bookingmails zijn nu overnachting met diner,
stedentrips, in de natuur, wellness en weekendje weg; zoekopdracht 4 houdt de thema's van zijn
verzendmaand.

Eén themablok (10-12-2026): de beeldende tegels met foto's uit `tf031` zijn vervallen. Alle elf de
mails met een themasectie (`tf011` t/m `tf020` en `tf031`) gebruiken dezelfde opzet, de keuzeknoppen
met "Alle thema's" erbij, met dezelfde regel eronder. Reden: twee vormen betekent in Klaviyo twee
blokken bouwen. Daarmee verviel ook de zesde tegel "In de stad" die op 10-12-2026 was toegevoegd om
de tegelrij te laten uitkomen; met de knoppen komt de rij vanzelf uit op zes.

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

## KPN Attentkalender, opvolgflow (sinds 2026-12-15)

De mails na de KPN Attentkalender, voor de 9000 mensen die in december op dag 2 hun code van €40
ophaalden en via de knop "Naar ViaLuxury" binnenkwamen. Bron: de briefing van Anoeska van
14-12-2026. Twee sporen: N (niet-boekers, t/m 10 januari 2x per week) en B (boekers, maximaal 1x
per week), plus de servicemail C1.

Eigen omgeving, los van de automationpreview: registry-sectie `"kpn"`, lijst
`app/data/kpn-emails.json`, preview `/kpn-adventkalender/<slug>` (paneel links per spoor) en een
eigen knop "KPN adventkalender opvolgflow" op het startscherm. Eén component
`email-designs/emails/kpn-advent.tsx`, met per mail de secties aan of uit: sfeerbeeld → kop →
intro → hoofdknop → stappenblok → tekstblokken → hoteldeals met knop.
Bouwstenen komen uit `components/automation.tsx`, dus de CRM-mails blijven onaangeroerd.

Afspraken uit de briefing die in elke mail gelden:

- Geen KPN in de onderwerpregel of de preheader, en nooit een link naar de MijnKPN app; in de
  tekst mag je er wel naar verwijzen. De herkenning zit in de eerste zin van de mail.
- Bij elk arrangement de prijs inclusief de korting. Die staat als regel in de dealkaart zelf
  ("Met je code van €40: €209"), zodat er geen nieuw blok in Klaviyo voor nodig is. De thema's
  zijn geen losse tegels meer (15-12-2026): we tonen per thema een arrangement.
- De vaste servicestrook (geldigheid van de code en waar je hem terugvindt) staat klaar in
  `SERVICE`, maar niet in N1: daar zegt het blok "Waar vind je je code?" hetzelfde al.
- Geen aanhef: van deze ontvangers kennen we de naam niet.

Gebouwd: N1 "Je cadeau staat nog klaar" (15-12-2026), N2 "Wat zit er in een arrangement"
(18-12-2026, met de voorbeelddagindeling `dagen` en vier hoteltips; hier staat de servicestrook
wel onderaan) en B1 "Welkom en een extra €40 code" (7 dagen na de boeking, met tekstlinks in een
blok, de code in het gestippelde kader van de automationmails, een tweede knop en een eigen
servicezin over de extra code). De knoppen staan standaard direct onder de intro (N1, N2); met
`knoppen: "onder"` staan ze na de tekstblokken, zoals de briefing B1 opbouwt: eerst het account
en de code, dan pas "Plan je tweede uitje". In de lopende tekst zet `accent()` elke "€40" (met "korting" erachter als dat er staat)
vet in het KPN-groen #00C400; een `\n` in een tekst wordt een regelovergang. De kustdeal in N1 is sinds 15-12-2026 het echte actiehotel: Hotel Ter Zand in
Burgh-Haamstede (`terZand` in `kpn-advent.tsx`, gegevens van de dealpagina zelf). De andere
hotels en foto's komen nog uit het bestaande aanbod, net als de Klaviyo-namen voor de slugs.

## Werkwijze

- Verifieer wijzigingen in de browser (dev server `npm run dev`, poort 3000,
  wachtwoordpagina: `dealfirst`), commit en push daarna direct naar `main`.

## Features: losstaande kopieën van R1 per feature

Onder het kopje "Features" op het startscherm staan versies van de website
waarin we één feature uitproberen. "Countdown" (21-12-2026) is de eerste: een
volledige kopie van R1 in een eigen namespace, gemaakt met
`scripts/copy-r1-to-countdown.sh`. Zo'n kopie synct niet mee met R1; werk er
alleen in de `*-countdown`-bestanden.
