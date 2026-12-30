import { Body, Container, Head, Heading, Html, Img, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s } from "../components/crm";
import { AutomationBand, AutomationCodeBlock, AutomationDealList, AutomationFooter, AutomationHeader, AutomationLetter, automationCss, h2Style, ThemeSection, type ThemeTile } from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { desIndes, kurhaus, lauswolt, steenenburg, vanOys, villaRuimzicht, voco } from "../lib/automationDeals";
import { baseUrl, font, newsletter } from "../components/theme";

// Accountflow fl014 "verjaardagscadeau" — vier mails uit één component.
// De haak staat in de accountomgeving van vialuxury.com: op "Mijn gegevens" nodigt een kaartje je
// uit om je profiel compleet te maken ("Ontvang een cadeau op je verjaardag"). Deze flow is de
// mailkant daarvan:
//   1 bij het aanmaken van je account: vul je gegevens aan, dan krijg je €20 op je verjaardag
//   2 je geboortedatum staat erin: bevestiging dat de code op die dag komt
//   3 op je verjaardag zelf: de code van €20 met arrangementen om hem aan te besteden
//   4 de herinnering: je code loopt af, hier kun je hem gebruiken
// Secties in de volgorde van de mail, met dezelfde bouwstenen als de automationmails:
//   S1 Header (logo) → Kop → Intro → stappen of bevestiging op de beige band →
//   S10 Codesectie (mail 3 en 4) → S4 Hoteldeals (mail 3 en 4) → S13 Footer.
// Mergevelden in de teksten: [voornaam], [geboortedatum]. Hier ingevuld met voorbeelddata; in
// Klaviyo worden het merge tags.

type Props = {
  recipientEmail: string;
  /** Feestelijk beeld direct onder de zwarte balk, in de stijl van de zaterdagkortingsmail
   *  (gouden coupon met confetti op donkerblauw): de brede graphic met de coupon van €20 in de
   *  verjaardagsmail zelf, de smalle confettistrook in de andere drie, zodat de vier mails als
   *  één reeks lezen. Gemaakt met scripts/mail-graphics/verjaardag-coupon.py. */
  beeld?: "hero" | "strook";
  preheader: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  heading: string;
  /** Introtekst onder de kop; mag opmaak bevatten. */
  intro?: React.ReactNode;
  /** "direct": kop en intro bovenaan. "brief": aanhef en intro. */
  opening?: "direct" | "brief";
  /** Knop direct onder de intro, naar de accountomgeving of naar het aanbod. */
  button?: { label: string; href: string };
  /** Beige band onder de intro: een kop met daaronder losse regels. Met `numbered` krijgen de
   *  regels een nummer, zodat je in één oogopslag ziet hoe het werkt (mail 1). Met `groot` staat
   *  de kop groot in Recoleta, als blikvanger: in de bevestiging is dat de datum zelf, zodat je
   *  in één blik ziet wanneer je cadeau komt (mail 2). */
  band?: { title: string; lines: string[]; numbered?: boolean; groot?: boolean; button?: { label: string; href: string } };
  /** Themategels op een beige band, zoals in de zoekopdrachtmails: hiermee kun je alvast op de
   *  site rondkijken, ook in een mail die nog geen aanbod laat zien. Maximaal vier tegels, twee
   *  per rij, en op een telefoon onder elkaar. */
  themes?: { title: string; note: string; items: ThemeTile[] };
  /** S10: de cadeaucode met de adviesregel eronder (mail 3 en 4). */
  code?: { code: string; value: string; deadline: string; advice: string };
  /** S4: arrangementen om de code aan te besteden; de bovenste groot, de rest als rij. */
  deals?: AutomationDeal[];
  dealsTitle?: string;
  /** Knop onder de arrangementen, zoals `footerCta` in de zoekopdrachtmails. */
  dealsCta?: { href: string; label: string };
  /** Zin in de footer achter "Je ontvangt deze e-mail op … ". */
  reason: string;
};

/** Zet het bedrag vet in de lopende tekst, met "code van" ervoor als dat er staat, zodat je in
 *  één blik ziet waar de mail over gaat. Zelfde gedachte als `accent()` in de KPN-mails. */
function vet(tekst: React.ReactNode) {
  if (typeof tekst !== "string") return tekst;
  return tekst
    .split(/((?:cadeaucode van |code van )?€\d+)/g)
    .map((deel, i) => (i % 2 ? <strong key={i}>{deel}</strong> : deel));
}

export default function AccountVerjaardag({ recipientEmail, beeld, preheader, firstName, heading, intro, opening = "direct", button, band, themes, code, deals, dealsTitle, dealsCta, reason }: Props) {
  const c = newsletter.light;

  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{automationCss}</style>
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        {beeld && (
          <Container style={{ width: "100%", maxWidth: "626px" }}>
            <Img
              src={`${baseUrl}/images/mail/account/verjaardag-${beeld === "hero" ? "hero" : "strook"}.jpg`}
              alt={beeld === "hero" ? "Gefeliciteerd: €20 verjaardagscadeau, een maand geldig" : ""}
              width="626"
              height={beeld === "hero" ? "331" : "80"}
              style={{ display: "block", width: "100%", height: "auto" }}
            />
          </Container>
        )}
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Kop met de intro, of de brief met de aanhef */}
          <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
            <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: opening === "brief" ? "20px" : "16px" }}>{heading}</Heading>
            {opening === "brief" ? (
              <AutomationLetter firstName={firstName}>{vet(intro)}</AutomationLetter>
            ) : (
              intro && <Text className="d-text" style={{ ...s.body, margin: "12px 0 0" }}>{vet(intro)}</Text>
            )}
            {button && (
              <Section style={{ marginTop: "20px" }}>
                <PrimaryButton href={button.href}>{button.label}</PrimaryButton>
              </Section>
            )}
          </Section>

          {/* Hoe het werkt, of de bevestiging dat de code klaarstaat */}
          {band && (
            <AutomationBand top="32px">
              <Heading
                as={band.groot ? "h2" : "h3"}
                className={band.groot ? "m-h1 d-head" : "d-head"}
                style={band.groot ? { ...s.h1, margin: "0 0 6px" } : { ...s.kop, margin: "0 0 10px" }}
              >{band.title}</Heading>
              {band.lines.map((l, i) => (
                <Text key={l} className="d-text" style={{ ...s.body, margin: i ? "6px 0 0" : 0 }}>
                  {band.numbered && <strong>{i + 1}. </strong>}
                  {vet(l)}
                </Text>
              ))}
              {band.button && (
                <Section style={{ marginTop: "20px" }}>
                  <PrimaryButton href={band.button.href}>{band.button.label}</PrimaryButton>
                </Section>
              )}
            </AutomationBand>
          )}

          {/* S7 Themategels: alvast rondkijken, zonder dat de mail al aanbod toont */}
          {themes && themes.items.length > 0 && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              <ThemeSection title={themes.title} note={themes.note} noteAbove items={themes.items.slice(0, 4)} />
            </Section>
          )}

          {/* S10 Codesectie: de coupon met de adviesregel eronder */}
          {code && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <AutomationCodeBlock title={`${code.value} cadeau`} code={code.code} label="Jouw unieke code" deadline={code.deadline} />
              <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{code.advice}</Text>
            </Section>
          )}

          {/* S4 Hoteldeals: waar je de code aan kunt besteden */}
          {deals && deals.length > 0 && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              {dealsTitle && <Heading as="h2" className="m-h2 d-head" style={h2Style}>{dealsTitle}</Heading>}
              <AutomationDealList deals={deals} />
              {dealsCta && (
                <Section className="m-cta-block" style={{ marginTop: "28px" }}>
                  <PrimaryButton href={dealsCta.href}>{dealsCta.label}</PrimaryButton>
                </Section>
              )}
            </Section>
          )}

          {/* Witruimte tussen de inhoud en de footer, ook als de mail met de beige band eindigt:
              zonder die lucht plakt de band tegen de hulpband aan (feedback 28-12-2026). */}
          <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason={reason} />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
// De accountomgeving van vialuxury.com. TIJDELIJK: de paden zijn een plaatshouder tot de echte
// links uit de accountomgeving bekend zijn.
const ACCOUNT = "https://vialuxury.com/nl-NL/account/gegevens";
const ALLE_ARRANGEMENTEN = "https://www.vialuxury.com/nl-NL/";
const WAAROM_ACCOUNT = "omdat je een account hebt bij ViaLuxury";
// Voorbeeldverjaardag; in Klaviyo wordt het de geboortedatum uit het profiel.
const VERJAARDAG = "14 juni";
/** Drie arrangementen om de code aan te besteden; de bovenste staat groot. */
const deals = [lauswolt, vanOys, villaRuimzicht];
/** De vier themategels van de site, met de thema's en landingspagina's zoals ze op
 *  vialuxury.com/nl-NL staan (gecontroleerd 30-12-2026).
 *  TIJDELIJK: de foto's zijn nog hotelbeelden uit het aanbod; de echte themafoto's
 *  (wellness, Eiffeltoren, strandterras, bloem) moeten nog aangeleverd worden. */
const thema = (pad: string) => `https://vialuxury.com/nl-NL/zoeken?theme=${pad}`;
const themaTegels: ThemeTile[] = [
  { label: "Wellness", href: thema("arrangementen-wellness-overnachting"), image: vanOys.image },
  { label: "Stedentrips", href: thema("luxe-hotels-stad"), image: desIndes.image },
  { label: "Aan de kust", href: thema("ligging-hotel-aan-zee"), image: kurhaus.image },
  { label: "In de natuur", href: thema("ligging-hotel-in-de-natuur"), image: steenenburg.image },
];

/** De herinnering toont ander aanbod dan de verjaardagsmail zelf, zodat het geen herhaling is. */
const dealsHerinnering = [kurhaus, steenenburg, voco];

/** v01_tf032_fl014_nl-NL_1_birthday_optin — bij het aanmaken van je account. */
export const optinProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  beeld: "strook" as const,
  preheader: "Vul je geboortedatum in, dan ligt er op je verjaardag een cadeautje klaar.",
  heading: "Laat je verwennen op je verjaardag",
  opening: "brief" as const,
  intro: "Je account staat klaar. Jouw verjaardag vieren we graag mee: maak je profiel compleet, dan verwennen we je met een cadeautje op je verjaardag. Wat het is, houden we nog even voor ons.",
  // De knop staat direct onder de intro, niet onderaan de band: daar wordt hij het eerst gezien.
  button: { label: "Vul je gegevens aan", href: ACCOUNT },
  band: {
    title: "Zo werkt het",
    numbered: true,
    lines: [
      "Vul je gegevens aan in je account, met je geboortedatum erbij.",
      "Je krijgt een bevestiging dat alles goed is genoteerd.",
      "Op je verjaardag staat de verrassing in je inbox.",
    ],
  },
  reason: WAAROM_ACCOUNT,
} satisfies Props;

/** v01_tf033_fl014_nl-NL_2_birthday_confirmed — zodra de geboortedatum in het profiel staat. */
export const bevestigingProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  beeld: "strook" as const,
  preheader: `Op ${VERJAARDAG} staat er een cadeautje voor je klaar.`,
  heading: "We vieren graag met je mee",
  opening: "brief" as const,
  intro: "Leuk, nu weten we wanneer je jarig bent. Op die dag krijg je een cadeautje van ons.",
  button: { label: "Bekijk je gegevens", href: ACCOUNT },
  band: {
    title: VERJAARDAG,
    groot: true,
    lines: ["Die ochtend ligt het voor je klaar in je inbox. Klopt de datum niet, pas hem dan aan in je gegevens."],
  },
  themes: {
    title: "Kijk alvast rond bij onze arrangementen",
    note: "Kies een thema, dan laten we je meteen zien wat daarbij past.",
    items: themaTegels,
  },
  // Geen bedrag en geen aanbod in deze mail: wat het cadeau is, blijft tot je verjaardag een
  // verrassing (feedback 28-12-2026).
  reason: WAAROM_ACCOUNT,
} satisfies Props;

/** v01_tf034_fl014_nl-NL_3_birthday_gift — op de verjaardag zelf. */
export const cadeauProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  beeld: "hero" as const,
  preheader: "Verrassing: €20 van ons, en een paar tips om hem aan te besteden.",
  heading: "Sanne, een hele fijne verjaardag!",
  opening: "brief" as const,
  intro: "Vandaag ben je jarig, en dat vieren we graag met je mee. Verrassing: we trakteren je op €20 voor je volgende verblijf. Hieronder een paar tips waar je jezelf mee kan verwennen.",
  button: { label: "Gebruik je cadeau", href: ALLE_ARRANGEMENTEN },
  code: {
    code: "JARIG20-4XQ7",
    value: "€20",
    deadline: "14 juli 2027 23:59 uur",
    advice: "Je code geldt een maand en je gebruikt hem bij elk arrangement, ook bij een aanbieding.",
  },
  deals,
  dealsTitle: "Verwen jezelf",
  dealsCta: { href: ALLE_ARRANGEMENTEN, label: "Bekijk alle arrangementen" },
  reason: WAAROM_ACCOUNT,
} satisfies Props;

/** v01_tf035_fl014_nl-NL_4_birthday_reminder — twee weken voordat de code verloopt. */
export const herinneringProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  // Dezelfde coupon als in de verjaardagsmail: het gaat om hetzelfde cadeau, dus je herkent hem
  beeld: "hero" as const,
  preheader: "Je verjaardagscode van €20 is nog twee weken geldig.",
  heading: "Vergeet je verjaardagscadeau niet",
  opening: "brief" as const,
  intro: "Je verjaardag is geweest, je cadeau staat nog klaar: €20 verjaardagscadeau om jezelf mee te verwennen. Wacht niet te lang, want voor je het weet is dit feestje ook voorbij. Hier wat mooie aanbevelingen om uit te kiezen.",
  button: { label: "Verzilver je code", href: ALLE_ARRANGEMENTEN },
  code: {
    code: "JARIG20-4XQ7",
    value: "€20",
    deadline: "14 juli 2027 23:59 uur",
    advice: "Nog twee weken, daarna vervalt de code. Vul hem in bij het boeken, dan gaat de korting er meteen af.",
  },
  deals: dealsHerinnering,
  dealsTitle: "Waar besteed jij je €20 aan?",
  dealsCta: { href: ALLE_ARRANGEMENTEN, label: "Bekijk alle arrangementen" },
  reason: WAAROM_ACCOUNT,
} satisfies Props;

AccountVerjaardag.PreviewProps = cadeauProps;
