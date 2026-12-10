import { Body, Container, Head, Heading, Html, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s, TextLink } from "../components/crm";
import { AutomationHeader, h2Style, AutomationDealRow, AutomationFeaturedDeal, AutomationLetter, automationCss, automationDarkCss, automationDarkMedia, automationOutlookDarkCss, BrandSection, cardGap, AutomationFooter } from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { lauswolt, steenenburg, vanOys } from "../lib/automationDeals";
import { font, newsletter } from "../components/theme";

// Automationflow fl012 "abandoned browse" — drie mails uit één component.
// Bron: "Automations in kaart.xlsx", tabblad Automation per variant, kolommen M, N en O.
// Secties in de volgorde van de sheet:
//   S1 Header (logo) → Kop → Intro → S17 Achtergelaten arrangement (het bekeken arrangement:
//   foto, hotelnaam, plaats, prijs en wat er inbegrepen is) → S4 Hoteldeals (twee alternatieven) →
//   S6 Merksectie (alleen mail 2) → S13 Footer.
// Opening per soort mail, zoals bij de twee winkelmandjemails van het CRM. Mail 1 en 2 gaan over
// het arrangement dat de ontvanger zelf bekeek en hebben één ding te doen: die beginnen direct met
// de kop en de intro. Mail 3 gaat over alternatieven en is een brief van Yvette. De kop uit de
// sheet staat direct boven het blok waar hij bij hoort en elke mail eindigt met de hulplijn.
// Mergevelden: [voornaam], [hotelnaam] en [plaats], hier ingevuld met voorbeelddata.

type Props = {
  /** Deze mail heeft een donkere versie: de mail blijft licht en zet zichzelf om zodra de client
   *  donker staat (`true`). Zonder vlag blijft de mail altijd licht. De preview rendert de twee
   *  standen apart: "forced" zet de donkere regels vast aan, `false` laat ze helemaal weg. */
  darkMode?: boolean | "forced";
  recipientEmail: string;
  preheader: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  /** Leeg → geen titel: dan leest de mail als een persoonlijk bericht (aanhef en tekst). */
  heading?: string;
  intro: string;
  /** Waar de kop staat: boven het bekeken arrangement of boven de alternatieven. */
  headingAt?: "top" | "viewed" | "alternatives";
  /** "direct": kop en intro bovenaan (mail 1 en 2). "brief": aanhef, intro en de ondertekening
   *  van Yvette (mail 3, alternatieven). */
  opening?: "direct" | "brief";
  /** S17: het bekeken arrangement, met prijs en inclusies. */
  viewed: AutomationDeal & { hotelName: string };
  /** S4: twee vergelijkbare arrangementen in dezelfde sfeer. */
  alternatives: AutomationDeal[];
  /** Titel boven de alternatieven. */
  alternativesTitle?: string;
  /** Subtitel boven het bekeken arrangement. */
  viewedTitle?: string;
  /** Zet het bekeken arrangement onderaan als dealrij, in de opzet van crm-winkelmandje-2-dagen.
   *  De alternatieven staan dan bovenaan, de eerste als grote kaart. */
  viewedAtBottom?: boolean;
  /** Weergave van het bekeken arrangement: "compact" zet de regels met de knop erboven en de kaart
   *  zonder prijsrij eronder (de opzet van winkelmandje 1), "vol" het standaard hotelblok. */
  viewedStyle?: "compact" | "vol";
  /** Alle inclusies in de kaart tonen in plaats van de eerste vier (mail 2). */
  allIncludes?: boolean;
  /** Knop of link bij het bekeken arrangement. */
  viewedCta?: string;
  /** Algemene groet onderin het merkblok. */
  brandGreeting?: string;
  /** Tekstlink direct onder de intro, naar de pagina van het arrangement (tf026). */
  introLink?: { href: string; label: string };
  /** Tekstlink onder het merkblok. */
  footerLink?: { href: string; label: string };
  /** S6: waarom ViaLuxury (mail 2). */
  brand?: string;
};

export default function AutomationBrowse({ recipientEmail, preheader, firstName, heading, intro, headingAt = "viewed", opening = "direct", viewed, viewedTitle, viewedAtBottom, viewedStyle = "vol", allIncludes, viewedCta = "Ga verder", alternatives, alternativesTitle, brand, brandGreeting, introLink, footerLink, darkMode }: Props) {
  const c = newsletter.light;

  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Heeft de mail een donkere versie, dan zegt dit de client dat de mail het zelf regelt
            en hij er niet zijn eigen kleuren overheen moet gooien. */}
        {darkMode && <meta name="color-scheme" content="light dark" />}
        {darkMode && <meta name="supported-color-schemes" content="light dark" />}
        <style>{automationCss}</style>
        {darkMode === true && <style>{automationDarkMedia}</style>}
        {darkMode === true && <style>{automationOutlookDarkCss}</style>}
        {darkMode === "forced" && <style>{automationDarkCss}</style>}
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Opening: direct de kop met de intro, of de brief met de ondertekening */}
          <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
            {heading && (headingAt === "top" || opening !== "brief") && (
              <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: headingAt === "top" ? "16px" : undefined }}>{heading}</Heading>
            )}
            {opening === "brief" ? (
              <AutomationLetter firstName={firstName}>{intro}</AutomationLetter>
            ) : (
              <Text className="d-text" style={{ ...s.body, margin: headingAt === "top" ? 0 : "12px 0 0" }}>{intro}</Text>
            )}
            {introLink && <TextLink href={introLink.href}>{introLink.label}</TextLink>}
          </Section>

          {/* S17 Achtergelaten arrangement: het bekeken arrangement. Compact (de opzet van
              winkelmandje 1): de regels met de knop eronder en daarna de kaart zonder prijsrij. */}
          {!viewedAtBottom && viewedStyle === "compact" && (
            <>
              <Section className="m-pad" style={{ padding: "20px 20px 0" }}>
                {viewedTitle && <Heading as="h3" className="d-head" style={{ ...s.kop, margin: "0 0 10px" }}>{viewedTitle}</Heading>}
                <Text className="d-text" style={{ ...s.name, margin: 0 }}>
                  {viewed.hotelName}
                  {viewed.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(viewed.stars)}</span> : null}
                </Text>
                {viewed.place && <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{viewed.place}</Text>}
                <Section style={{ marginTop: "20px" }}>
                  <PrimaryButton href={viewed.url}>{viewedCta}</PrimaryButton>
                </Section>
              </Section>
              <Section className="m-pad" style={{ padding: "12px 20px 0" }}>
                <AutomationFeaturedDeal deal={{ ...viewed, hotelName: undefined, stars: undefined, place: undefined }} priceRow={false} allIncludes={allIncludes} />
              </Section>
            </>
          )}
          {!viewedAtBottom && viewedStyle === "vol" && (
            <Section className="m-pad" style={{ padding: opening === "brief" ? "40px 20px 0" : "24px 20px 0" }}>
              {viewedTitle && <Heading as="h3" className="d-head" style={{ ...s.kop, marginBottom: "12px" }}>{viewedTitle}</Heading>}
              <AutomationFeaturedDeal deal={viewed} cta={viewedCta} allIncludes={allIncludes} />
            </Section>
          )}

          {/* S4 Hoteldeals: vergelijkbare arrangementen als alternatief. Staat het bekeken
              arrangement onderaan, dan is de eerste alternatief de grote kaart. */}
          <Section className="m-pad" style={{ padding: viewedAtBottom ? (opening === "brief" ? "40px 20px 0" : "24px 20px 0") : "48px 20px 0" }}>
            {opening === "brief" && headingAt === "alternatives" && <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>}
            {/* Heeft de mail geen eigen titel (tf026, tf027), dan is deze kop de titel: h1 van 32 px. */}
            {alternativesTitle && <Heading as={heading ? "h2" : "h1"} className={heading ? "m-h2 d-head" : "m-h1 d-head"} style={heading ? h2Style : s.h1}>{alternativesTitle}</Heading>}
            {viewedAtBottom ? (
              <>
                <AutomationFeaturedDeal deal={alternatives[0]!} cta="Bekijk arrangement" />
                {alternatives.slice(1).map((d) => (
                  <AutomationDealRow key={d.url} deal={d} top={cardGap} />
                ))}
              </>
            ) : (
              alternatives.map((d, i) => (
                <AutomationDealRow key={d.url} deal={d} top={i ? cardGap : undefined} />
              ))
            )}
          </Section>

          {/* Het bekeken arrangement onderaan, als kleiner hotelblok */}
          {viewedAtBottom && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              {viewedTitle && <Heading as="h3" className="d-head" style={{ ...s.kop, marginBottom: "12px" }}>{viewedTitle}</Heading>}
              <AutomationDealRow deal={viewed} cta={viewedCta} />
            </Section>
          )}

        </Container>

        {/* S6 Merksectie: een merkblok op een beige band, met de groet erin */}
        {brand && <BrandSection greeting={brandGreeting} link={footerLink}>{brand}</BrandSection>}

        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Witruimte tussen de inhoud en de footer. Eindigt de mail op een band (het merkblok),
              dan vervalt hij, zodat de band tegen het klantenserviceblok aan sluit. */}
          {!brand && <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>}
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor de nieuwsbrief van ViaLuxury" />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
// Het bekeken arrangement: Landgoed Lauswolt in Beetsterzwaag; de alternatieven zitten in
// dezelfde sfeer (culinair verblijf op een landgoed of kasteel).
const HOTEL = "Landgoed Lauswolt";
const PLAATS = "Beetsterzwaag";
const viewed: AutomationDeal & { hotelName: string } = { ...lauswolt, hotelName: HOTEL, line: undefined };
const alternatives = [vanOys, steenenburg];
const base = { recipientEmail: "sanne.devries@example.com", firstName: "Sanne", viewed, alternatives };

/** v01_tf025_fl012_nl-NL_1_abandoned_browse — 2 uur na het bekijken. */
export const browse1Props = {
  ...base,
  preheader: "Nog steeds zin in dit verblijf?",
  // Feedback 24-11-2026: kop met de voornaam bovenaan, daaronder de tekst. Twee varianten,
  // zie browse1ZonderNaamProps.
  heading: `${base.firstName}, we hebben het voor je klaargezet`,
  headingAt: "top" as const,
  // De voornaam staat in de kop, dus geen aanhef eronder.
  opening: "direct" as const,
  // Feedback Joris 7-12-2026: de mail hinkte op twee gedachten (de link naar wat je bekeek én een
  // lijst met nieuwe dingen). Nu de opzet van winkelmandje 1: wat je bekeek, de knop eronder en
  // daarna pas de alternatieven.
  // Feedback 10-12-2026: verwijzen naar "de link" is onpersoonlijk.
  intro: `Je bekeek ${HOTEL}. Een mooie keuze! Hieronder hebben we het arrangement nog even voor je klaargezet.`,
  viewedStyle: "compact" as const,
  viewedTitle: "Door jou bekeken:",
  alternativesTitle: "Anderen boekten ook",
} satisfies Props;

/** Variant voor als de voornaam niet bekend is: de kop en de aanhef zonder naam. */
export const browse1ZonderNaamProps = {
  ...browse1Props,
  firstName: undefined,
  heading: "We hebben het voor je klaargezet",
} satisfies Props;

/** v01_tf026_fl012_nl-NL_2_abandoned_browse — 1 dag na het bekijken. */
export const browse2Props = {
  ...base,
  // Feedback 10-12-2026: nieuwe copy, met een tekstlink naar het arrangement onder de intro.
  preheader: "Zoveel is er al inbegrepen bij je verblijf.",
  // Feedback Joris 7-12-2026: geen titel, dus de mail leest als een persoonlijk bericht. De tekst
  // geeft antwoord op het onderwerp en in de kaart staan alle inclusies.
  headingAt: "top" as const,
  opening: "brief" as const,
  intro: `Bij een verblijf in ${HOTEL} is al veel voor je geregeld, zodat jij alleen nog hoeft te genieten. Kijk maar eens wat je allemaal te wachten staat.`,
  introLink: { href: viewed.url, label: "Bekijk volledige arrangement" },
  viewedTitle: "Door jou bekeken:",
  allIncludes: true,
  viewedCta: "Bekijk arrangement",
  viewed: { ...viewed, includes: [
    "1 x Overnachting",
    "Kamerupgrade naar Junior Suite",
    "Champagne ontbijt",
    "3-Gangen-Michelin-diner bij De Heeren van Harinxma",
    "Welkomstkoffie met Fries suikerbrood",
    "Gebruik van wellness & zwembad",
    "Gebruik van stadsfietsen (1 dag)",
    "Valetparking",
  ] },
  alternativesTitle: "Anderen boekten ook",
  // Feedback 10-12-2026: de groet eruit. Het merkblok is een universeel blok dat op meer plekken
  // komt te staan, en met een ondertekening lijkt het de afzender van de mail.
  brand: "Een bijzondere ervaring begint vóór aankomst. Daarom stellen we elk arrangement persoonlijk samen, tot het laatste detail.",
  footerLink: { href: "https://www.vialuxury.com/nl-NL/", label: "Ontdek onze hotelervaringen" },
} satisfies Props;

/** v01_tf027_fl012_nl-NL_3_abandoned_browse — 2 dagen na het bekijken. */
export const browse3Props = {
  ...base,
  // Letterlijk uit de sheet. Let op: de sheet zegt drie, maar deze template heeft twee
  // dealplekken (rij 20 Hoteldeal 3 is leeg voor deze flow).
  preheader: "Gasten met dezelfde interesse boekten deze.",
  // Feedback Joris 7-12-2026: geen titel, maar een aanhef met de tekst eronder, en bij het bekeken
  // arrangement de CTA "Ga verder" (je hebt het immers al bekeken).
  headingAt: "top" as const,
  opening: "brief" as const,
  intro: `Gasten die interesse hadden in ${HOTEL}, boekten vaak ook de volgende deals. Misschien interessant voor jou!`,
  alternativesTitle: "Anderen boekten ook",
  viewedTitle: "Door jou bekeken",
  viewedAtBottom: true,
} satisfies Props;

/** Variant voor als de voornaam niet bekend is: de aanhef zonder naam. */
export const browse3ZonderNaamProps = {
  ...browse3Props,
  firstName: undefined,
} satisfies Props;

AutomationBrowse.PreviewProps = browse1Props;
