import { Body, Container, Head, Heading, Html, Img, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import { type Pill, s, site, TextLink } from "../components/crm";
import {
  AutomationBand,
  AutomationHeader,
  AutomationLetter,
  AutomationCodeBlock,
  AutomationDealRow,
  AutomationFeaturedDeal,
  AutomationFooter,
  AutomationPillGrid,
  automationCss,
  cardGap,
  h2Style,
  ReviewSection,
  SeasonSection,
  ThemeSection,
  type ThemeTile,
} from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { desIndes, fashionHotel, kurhaus, steenenburg, vanOys } from "../lib/automationDeals";
import { font, newsletter } from "../components/theme";

// Automationflow fl010 "repeat booking" — elf mails uit één component.
// Bron: "Automations in kaart.xlsx", tabblad Automation per variant, kolommen B t/m L. De sheet
// koppelt elke mail aan een van drie ontwerpen: A1 Reviewmail (tf010), A2 Nagenietmail (tf011,
// tf012, tf015, tf016, tf017, tf020) en A3 Terugkomactie (tf013, tf014, tf018, tf019). De secties
// staan in elke kolom in dezelfde volgorde, dus het is één template waarin per mail secties aan of
// uit staan:
//   S1 Header (logo) → Kop → Intro → S14 Vorig verblijf → S16 Reviewsectie → S10 Codesectie met
//   adviesregel → S3 Seizoensthemasectie → S4 Hoteldeals (drie) → S7 Themasectie → S13 Footer.
// De servicesectie (S15) die de sheet bij tf010 en tf011 noemt staat er niet in (30-11-2026): de
// hulpband boven de footer zegt hetzelfde.
// Zoals in fase 1 begint elke mail met de kop en daaronder de intro, zonder aanhef; de naam staat
// waar de sheet hem in de kop zet. Kaartvolgorde: de bovenste deal is de grote kaart, de twee
// eronder zijn dealrijen. Mergevelden: [voornaam], [hotelnaam], [plaats], [code], [waarde] en
// [deadline], hier ingevuld met voorbeelddata.

/** Het vorige verblijf: de hotelkaart van dat arrangement plus de data van het verblijf. `kaal`
 *  toont de kale kaart zoals in de reviewmail van het CRM — foto links, hotel, plaats, dealtitel,
 *  de data en de link "Bekijk", zonder inclusies en zonder prijs. */
type Stay = { deal: AutomationDeal; dates: string; kaal?: boolean; /** Tekst op de knop van de kaart. */ cta?: string; /** Eigen kop boven de kaart, anders "Jouw verblijf in [hotel]". */ title?: string };

type Props = {
  recipientEmail: string;
  preheader: string;
  /** Kop bovenaan de mail. */
  heading: string;
  /** Alinea onder de kop. */
  intro: string;
  /** S14 Vorig verblijf: de hotelkaart met de inclusies en de prijs, met de data erboven. Leeg →
   *  de sectie staat uit. */
  stay?: Stay;
  /** S16 Reviewsectie (alleen tf010). */
  review?: { question: string; cta: string; url: string };
  /** S10 Codesectie met de adviesregel eronder. */
  code?: { code: string; value: string; deadline: string; advice: string; /** Eigen titel in het codeblok, anders "€20 cadeau". */ title?: string };
  /** S3 Seizoensthemasectie (alleen tf015): sfeerbeeld, kop en intro van het thema van de maand. */
  season?: { image?: string; title: string; intro: string; cta?: { label: string; href: string } };
  /** Aanhef "Beste [voornaam]," boven de intro (tf015). */
  firstName?: string;
  /** S4 Hoteldeals: drie arrangementen in de sfeer van het vorige verblijf. */
  deals?: AutomationDeal[];
  /** Titel boven de deals. Leeg → geen titel. */
  dealsTitle?: string;
  /** Tekstlink onder de dealkaarten (tf019: daar staat geen themablok onder). */
  dealsLink?: { label: string; href: string };
  /** S7 Themasectie: kop, de thema's van de verzendmaand en de onderregel. */
  themeSection?: { title: string; note: string; items: ThemeTile[] };
  /** De themasectie bovenaan de mail zetten, direct onder de intro (tf016: daar is de keuze de
   *  hoofdboodschap). */
  themeAtTop?: boolean;
  /** Headerbeeld: sfeerfoto over de hele breedte van de mail, direct tegen de kopbalk en boven de
   *  kop (tf020: eerst het beeld en de datum, dan de herinnering). */
  hero?: string;
  /** Vraag met keuzeknoppen op een beige band, direct onder de intro (tf011: wanneer gaat je
   *  volgende vakantie in?). */
  question?: { title: string; note?: string; items: Pill[] };
};

export default function AutomationRepeat({ recipientEmail, preheader, heading, intro, firstName, stay, review, code, season, deals, dealsTitle, dealsLink, themeSection, themeAtTop, hero, question }: Props) {
  const c = newsletter.light;
  // Eindigt de mail op een beige band, dan vervalt de witruimte eronder en sluit die band aan op
  // het klantenserviceblok. De laatste sectie is de themakiezer, anders het laatste blok in de
  // kolom (deals, seizoen, code of het vorige verblijf), anders de reviewsectie of de vraag.
  /* De 48 px geldt tussen een kaart en de volgende sectietitel. Staat het blok direct onder de
     intro, dan is het 32 px (witruimtelijst: "Intro → eerste blok"). Komt er een band tussen (de
     vraag, de themakiezer bovenaan of de reviewsectie), dan houdt het blok zijn eigen afstand. */
  const naBand = !!question || !!themeAtTop || !!review;
  const eersteBlok = naBand ? null : stay ? "stay" : code ? "code" : season ? "season" : deals && deals.length > 0 ? "deals" : null;
  const blokTop = (naam: string) => (eersteBlok === naam ? "32px 20px 0" : "48px 20px 0");
  const eindigtOpBand = themeSection && !themeAtTop
    ? true
    : (deals && deals.length > 0) || !!code || !!season || !!stay
      ? false
      : !!review || (!!themeSection && !!themeAtTop) || !!question;
  const themeBand = themeSection && (
    <AutomationBand top={themeAtTop ? "32px" : "44px"}>
      <ThemeSection title={themeSection.title} note={themeSection.note} items={themeSection.items} />
    </AutomationBand>
  );

  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{automationCss}</style>
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        {/* Headerbeeld: over de hele breedte van de mail, direct tegen de kopbalk */}
        {hero && (
          <Container style={{ width: "100%", maxWidth: "626px" }}>
            <Img src={hero} alt="" width="626" height="352" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover" }} />
          </Container>
        )}
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Kop en intro */}
          <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
            <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: "16px" }}>{heading}</Heading>
            {firstName ? (
              <AutomationLetter firstName={firstName}>{intro}</AutomationLetter>
            ) : (
              <Text className="d-text" style={{ ...s.body, margin: 0 }}>{intro}</Text>
            )}
          </Section>

        </Container>

        {/* Vraag met keuzeknoppen op de beige band, zoals elk keuzeblok */}
        {question && (
          <AutomationBand top="32px">
            <Heading as="h3" className="d-head" style={{ ...s.kop, margin: 0 }}>{question.title}</Heading>
            {question.note && <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{question.note}</Text>}
            <AutomationPillGrid items={question.items} />
          </AutomationBand>
        )}

        {/* De themasectie staat bovenaan als de keuze de hoofdboodschap is */}
        {themeAtTop && themeBand}

        {/* S16 Reviewsectie op de beige band. Die staat vóór het vorige verblijf, zoals in de
            reviewmail van het CRM: eerst de vraag, daarna waar het over ging. */}
        {review && <ReviewSection {...review} top="36px" />}

        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* S14 Vorig verblijf: dezelfde hotelkaart als de arrangementen eronder, met de data van
              het verblijf onder de kop */}
          {stay && (
            <Section className="m-pad" style={{ padding: "28px 20px 0" }}>
              {stay.kaal ? (
                <>
                  <Heading as="h3" className="d-head" style={{ ...s.kop, margin: 0 }}>Jouw verblijf</Heading>
                  <AutomationDealRow deal={{ ...stay.deal, price: undefined, original: undefined, discount: undefined, priceFor: undefined, includes: undefined, lines: [stay.dates] }} />
                </>
              ) : (
                <>
                  <Heading as="h3" className="d-head" style={{ ...s.kop, margin: 0 }}>{stay.title ?? `Jouw verblijf in ${stay.deal.hotelName}`}</Heading>
                  <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{stay.dates}</Text>
                  <AutomationFeaturedDeal deal={stay.deal} cta={stay.cta} />
                </>
              )}
            </Section>
          )}
          {/* S10 Codesectie met de adviesregel */}
          {code && (
            <Section className="m-pad" style={{ padding: blokTop("code") }}>
              <AutomationCodeBlock title={code.title ?? `${code.value} cadeau`} code={code.code} label="Jouw unieke code" deadline={code.deadline} />
              <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{code.advice}</Text>
            </Section>
          )}

          {/* S3 Seizoensthemasectie */}
          {season && (
            <Section className="m-pad" style={{ padding: blokTop("season") }}>
              <SeasonSection {...season} />
            </Section>
          )}

          {/* S4 Hoteldeals: de bovenste als grote kaart, de rest als dealrij */}
          {deals && deals.length > 0 && (
            <Section className="m-pad" style={{ padding: season ? "20px 20px 0" : blokTop("deals") }}>
              {dealsTitle && <Heading as="h2" className="m-h2 d-head" style={h2Style}>{dealsTitle}</Heading>}
              {/* De bovenste kaart van een mail is de grote kaart. Staat het vorige verblijf er al
                  boven, dan is dát de grote kaart en zijn deze alle drie dealrijen. */}
              {!stay && <AutomationFeaturedDeal deal={deals[0]!} />}
              {(stay ? deals : deals.slice(1)).map((d, i) => (
                <AutomationDealRow key={d.url} deal={d} top={stay && i === 0 ? undefined : cardGap} />
              ))}
              {/* Feedback 11-12-2026: zonder themablok eronder sluit de mail af met een tekstlink. */}
              {dealsLink && (
                <Section style={{ marginTop: "18px" }}>
                  <TextLink href={dealsLink.href}>{dealsLink.label}</TextLink>
                </Section>
              )}
            </Section>
          )}

        </Container>

        {/* S7 Themasectie op de beige band */}
        {!themeAtTop && themeBand}

        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Witruimte tussen de inhoud en de footer; eindigt de mail op een band (de themakiezer of
              de reviewsectie), dan vervalt hij en sluit die band aan op het klantenserviceblok. */}
          {!eindigtOpBand && <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>}
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor de nieuwsbrief van ViaLuxury" />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
// Het vorige verblijf: [Hotelnaam] in Den Haag. Voor de mails van de korte reeks ligt dat
// verblijf net achter de rug; voor de jaarreeks bijna een jaar geleden.
const HOTEL = "[Hotelnaam]";
const stayShort: Stay = { deal: desIndes, dates: "27 – 29 november 2026" };
const stayYear: Stay = { deal: desIndes, dates: "8 – 10 december 2025" };

/** Drie arrangementen in de sfeer van het vorige verblijf. */
const sfeerDeals = [vanOys, steenenburg, kurhaus];
/** De drie arrangementen van het seizoensthema. */
const seasonDeals = [fashionHotel, vanOys, kurhaus];

const theme = (path: string) => `https://vialuxury.com/nl-NL/zoeken?theme=${path}`;
/** De thema's van de verzendmaand. De sheet vraagt hier om de compacte versie van S7: witte
 *  snelfilterknoppen in een raster van twee, met "Alle thema's" erbij, niet de beeldende tegels
 *  van de zoekflow. Zonder `image` valt `ThemeSection` daar vanzelf op terug. */
// Feedback 10-12-2026: andere thema's bij de keuzeknoppen. "Alle thema's" komt er vanzelf bij.
// TIJDELIJK: de paden van "In de natuur" en "Weekendje weg" moeten nog bevestigd worden.
const themeTiles: ThemeTile[] = [
  { label: "Overnachting met diner", href: theme("arrangementen-overnachting-met-diner") },
  { label: "Stedentrips", href: theme("luxe-stedentrips") },
  { label: "In de natuur", href: theme("in-de-natuur") },
  { label: "Wellness", href: theme("arrangementen-wellness-overnachting") },
  { label: "Weekendje weg", href: theme("weekendje-weg") },
];
// Feedback Joris 7-12-2026: "Niet jouw ding?" legt de lezer een negatief oordeel in de mond.
// Feedback 11-12-2026: de lezer heeft de thema's hierboven al eens voorbij zien komen, dus deze
// twee mails krijgen een ander rijtje. TIJDELIJK: de paden moeten nog bevestigd worden.
const themesZinIn: ThemeTile[] = [
  { label: "Kastelen en landgoederen", href: theme("kastelen-en-landgoederen") },
  { label: "Aan zee", href: theme("aan-zee") },
  { label: "Mini vakanties", href: theme("mini-vakanties") },
  { label: "Culinair", href: theme("arrangementen-culinair-genieten") },
  { label: "Hond mee", href: theme("hond-mee") },
];
const themesJaar: ThemeTile[] = [
  { label: "Aan zee", href: theme("aan-zee") },
  { label: "Hond mee", href: theme("hond-mee") },
  { label: "Bubbelbad op kamer", href: theme("hotelkamer-jacuzzi") },
  { label: "Overnachting incl. diner", href: theme("arrangementen-overnachting-met-diner") },
  { label: "Kastelen en Landgoederen", href: theme("kastelen-en-landgoederen") },
];
const themeSection = {
  title: "Waar wil je meer van zien?",
  // Feedback 10-12-2026: dezelfde regel als in zoekopdracht 4, het is één blok.
  note: "Eén klik is genoeg: we laten je direct arrangementen zien die bij je passen, en houden je voortaan op de hoogte van mooie hoteldeals binnen dit thema.",
  items: themeTiles,
};

const base = { recipientEmail: "sanne.devries@example.com" };
/** De codesectie van de terugkomacties. De sheet noemt in de copy steeds €20. */
const codeBlock = (deadline: string) => ({
  code: "TERUG20-4XQ7",
  value: "€20",
  deadline,
  advice: "Je code staat klaar voor je volgende verblijf.",
});

/** tf010 — 1 dag na vertrek: review. */
export const repeat1Props = {
  ...base,
  preheader: "We horen graag hoe je het vond. Het kost je een minuut.",
  heading: "Welkom thuis, Sanne",
  intro: `We hopen dat je hebt genoten van je verblijf in ${HOTEL}. Wil je ons laten weten hoe het was? Jouw review helpt andere gasten bij hun keuze, en ons om nog beter te worden.`,
  stay: { ...stayShort, kaal: true },
  review: {
    question: `Hoe beoordeel je je verblijf in ${HOTEL}?`,
    // "Schrijf je review" klinkt als werk, "beoordeel" als één klik (feedback Joris 7-12-2026).
    cta: "Beoordeel je verblijf",
    url: "https://nl.trustpilot.com/evaluate/vialuxury.com",
  },
} satisfies Props;

/** tf011 — 3 dagen na vertrek: wanneer is je volgende vakantie?
 *  Feedback Joris 7-12-2026: de nagenietmail bood de gast niets, dus die is vervangen door de
 *  vraag wanneer de volgende vakantie is. Het antwoord bepaalt wanneer we weer van ons laten
 *  horen (en past bij de slug `when_again`). */
export const repeat2Props = {
  ...base,
  preheader: "Eén klik, dan sturen we je op tijd wat bij je past.",
  heading: "Wanneer ga je weer weg?",
  // Feedback 11-12-2026: een aanhef en een kortere intro.
  firstName: "Sanne",
  intro: `We hopen dat je nog nageniet van je verblijf in ${HOTEL}. Wanneer heb je weer zin in een paar dagen weg? Laat het ons weten, dan stemmen we onze tips af op jouw moment.`,
  question: {
    title: "Wanneer heb je weer wat gepland?",
    note: "Eén klik is genoeg, je kunt het later altijd aanpassen.",
    items: [
      { label: "Binnen 3 maanden", href: `${site}/first-release/search?when=3m` },
      { label: "Over 3 tot 6 maanden", href: `${site}/first-release/search?when=6m` },
      { label: "Later dit jaar", href: `${site}/first-release/search?when=12m` },
      { label: "Nog geen idee", href: `${site}/first-release/search?when=onbekend` },
    ],
  },
} satisfies Props;

/** tf012 — 7 dagen na vertrek: meer in dezelfde sfeer. */
export const repeat3Props = {
  ...base,
  // Feedback 11-12-2026: uit de data kunnen we geen aanbod met dezelfde sfeer halen, dus de mail
  // gaat over wat andere gasten van dat hotel kozen.
  preheader: "Inspiratie voor je volgende verblijf.",
  heading: "Dit vonden andere gasten ook fijn",
  firstName: "Sanne",
  intro: `We hopen dat je nog nageniet van je verblijf in ${HOTEL}. Gasten die daar ook verbleven, genoten van deze arrangementen. Misschien iets voor jouw volgende keer?`,
  deals: sfeerDeals,
  dealsTitle: `Geliefd bij gasten van ${HOTEL}`,
  themeSection,
} satisfies Props;

/** tf013 — 14 dagen na vertrek: €20 cadeau. */
export const repeat4Props = {
  ...base,
  preheader: "Omdat je met ons op pad ging. Geldig tot en met 31 december 2026.",
  heading: "Op naar de volgende keer",
  intro: `We vonden het fijn dat je met ons naar ${HOTEL} ging. Daarom krijg je €20 cadeau op je volgende verblijf, met jouw unieke code.`,
  // Feedback Joris 7-12-2026: het vorige verblijf hoeft er niet in, het gaat om de coupon.
  code: codeBlock("31 december 2026"),
  deals: sfeerDeals,
  // Feedback 11-12-2026: duidelijker dat de korting hier te gebruiken is.
  dealsTitle: "Gebruik hier je €20 korting:",
  themeSection,
} satisfies Props;

/** tf014 — 30 dagen na vertrek: herinnering aan de code. */
export const repeat5Props = {
  ...base,
  preheader: "Nog geldig tot en met 31 december 2026.",
  heading: "Nog even geldig",
  intro: "Je cadeau van €20 staat nog voor je klaar. Misschien is dit het moment om je volgende weekendje weg te plannen.",
  code: codeBlock("31 december 2026"),
  deals: sfeerDeals,
  themeSection,
} satisfies Props;

/** tf015 — 60 dagen na vertrek: het seizoensthema van de maand. */
export const repeat6Props = {
  ...base,
  // Feedback 10-12-2026: deze mail moet heel Q1 2027 kloppen, dus geen verwijzing naar een maand
  // of naar de feestdagen. Het thema is een bubbelbad op de kamer.
  preheader: "Even helemaal bijkomen, met een bubbelbad op je eigen kamer.",
  heading: "Klaar voor de volgende?",
  firstName: "Sanne",
  intro: `Een paar maanden geleden genoot je van ${HOTEL}. Zin om weer een moment voor jezelf te plannen?`,
  season: {
    title: "Je eigen bubbelbad, gewoon op je kamer",
    intro: "Lekker opwarmen op koude dagen en helemaal tot rust komen, zonder je kamer uit te gaan.",
    cta: { label: "Ontdek onze bubbelbadkamers", href: theme("hotelkamer-jacuzzi") },
  },
  deals: seasonDeals,
  themeSection,
} satisfies Props;

/** tf016 — 90 dagen na vertrek: waar heb je nu zin in? */
export const repeat7Props = {
  ...base,
  // Feedback 11-12-2026: de mail belooft geen themamails, maar inspiratie.
  preheader: "Kies je favoriete thema en laat je inspireren.",
  heading: "Waar heb jij nu zin in?",
  firstName: "Sanne",
  intro: "Je smaak verandert misschien met het seizoen. Kies je favoriete thema en ontdek welke arrangementen nu bij je passen. Zo leren we je ook beter kennen.",
  // Feedback Joris 7-12-2026: de keuze is de hoofdboodschap, dus de knoppen staan bovenaan.
  themeAtTop: true,
  themeSection: { ...themeSection, title: "Waar heb jij nu zin in?", items: themesZinIn },
  deals: sfeerDeals,
  dealsTitle: "Dit is nu populair",
} satisfies Props;

/** tf017 — 10 maanden na vertrek: bijna een jaar geleden. */
export const repeat8Props = {
  ...base,
  preheader: "Bijna een jaar geleden. Zin om het opnieuw te beleven?",
  heading: "Hier was je een jaar geleden",
  intro: `Bijna een jaar geleden was je in ${HOTEL}. Misschien wil je dat gevoel dit jaar weer beleven, in hetzelfde hotel of ergens met dezelfde vibe. Plan op tijd, dan heb je de meeste keuze.`,
  // Feedback Joris 7-12-2026: CTA "Nog een keer beleven" en een titel boven de lijst.
  // Feedback 11-12-2026: eigen kop boven de kaart. De thema's blijven hier staan, voor de afwisseling.
  stay: { ...stayYear, cta: "Nog een keer beleven", title: `Weet je nog? Jouw verblijf in ${HOTEL}` },
  deals: sfeerDeals,
  dealsTitle: "Zo beleef je dat gevoel opnieuw",
  themeSection,
} satisfies Props;

/** tf018 — 11 maanden na vertrek: €20 cadeau voor de herhaling. */
export const repeat9Props = {
  ...base,
  // Feedback 11-12-2026: nieuwe preheader, eigen koppen boven de kaarten en een ander themarijtje.
  preheader: "Omdat je vorig jaar met ons op pad ging. Jouw unieke kortingscode, beperkt geldig.",
  heading: "Tijd om het opnieuw te beleven",
  intro: `Bijna een jaar geleden was je in ${HOTEL}. Om dat gevoel terug te halen krijg je €20 cadeau op je volgende verblijf, ook als je weer voor ${HOTEL} kiest.`,
  stay: { ...stayYear, cta: "Nog een keer beleven", title: `Jouw verblijf in ${HOTEL} opnieuw beleven?` },
  code: codeBlock("31 januari 2027"),
  deals: sfeerDeals,
  dealsTitle: "Waar besteed jij je €20 aan?",
  themeSection: { ...themeSection, items: themesJaar },
} satisfies Props;

/** tf019 — 11,5 maand na vertrek: nog twee weken geldig. */
export const repeat10Props = {
  ...base,
  preheader: "Geldig tot en met 31 januari 2027.",
  heading: "Nog even geldig",
  // Feedback 11-12-2026: we kunnen niet beloven dat dezelfde periode nog vrij is, dus die zin is
  // eruit. En het themablok vervalt: dat zou hier de derde mail op rij zijn met dezelfde vraag.
  intro: `Je cadeau van €20 staat nog twee weken voor je klaar. Plan je volgende nieuwe verblijf, of boek ${HOTEL} opnieuw, er is genoeg keuze om weer volop te gaan genieten.`,
  code: codeBlock("31 januari 2027"),
  deals: sfeerDeals,
  // Feedback Joris 7-12-2026: boven een lijst suggesties altijd een titel, liefst een die
  // nieuwsgierig maakt.
  dealsTitle: "Waar zou je jouw €20 cadeau aan uitgeven?",
  dealsLink: { label: "Bekijk alle ViaLuxury arrangementen", href: `${site}/first-release/search` },
} satisfies Props;

/** tf020 — 1 jaar na aankomst: vandaag precies een jaar geleden. */
export const repeat11Props = {
  ...base,
  preheader: `Toen kwam je aan in ${HOTEL}.`,
  // Feedback Joris 7-12-2026: eerst het beeld en de datum, dan pas de herinnering, en op de kaart
  // "Check beschikbaarheid" in plaats van "Bekijk".
  // Een tweede foto van hetzelfde arrangement, anders staat dezelfde foto twee keer in de mail.
  hero: desIndes.secondImage!,
  heading: "8 december 2025",
  // Feedback 11-12-2026: de code is vandaag voor het laatst geldig, dus dat staat boven het blok.
  intro: `Precies een jaar geleden kwam je aan in ${HOTEL}. We hopen dat je er met genoegen aan terugdenkt. Zin om er een traditie van te maken?`,
  stay: { ...stayYear, cta: "Check beschikbaarheid" },
  code: { ...codeBlock("31 januari 2027"), title: "Laatste kans: €20 cadeau" },
  deals: sfeerDeals,
  dealsTitle: "Misschien wordt dit je volgende traditie",
  themeSection,
} satisfies Props;

AutomationRepeat.PreviewProps = repeat1Props;
