import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s, site } from "../components/crm";
import { AutomationHeader, h2Style, AutomationCodeBlock, AutomationDealRow, AutomationFeaturedDeal, AutomationLetter, automationCss, automationDarkCss, automationDarkMedia, automationOutlookDarkCss, cardGap, type GuestRating, GuestRatingSection, AutomationFooter } from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { desIndes, dePlesman, voco } from "../lib/automationDeals";
import { font, newsletter } from "../components/theme";

// Automationflow fl011 "abandoned cart" — drie mails uit één component.
// Bron: "Automations in kaart.xlsx", tabblad Automation per variant, kolommen P, Q en R.
// Secties in de volgorde van de sheet:
//   S1 Header (logo) → Kop → Intro → S17 Achtergelaten arrangement (het winkelmandje) →
//   S21 Gastenoordeel (alleen mail 3) → S4 Hoteldeals (mail 2 en 3, twee alternatieven) →
//   S10 Codesectie met de adviesregel (alleen mail 4) →
//   S13 Footer.
// Opening per soort mail, zoals bij de twee winkelmandjemails van het CRM. Gaat de mail over iets
// wat de ontvanger zelf heeft laten liggen en is er één ding te doen, dan begint hij direct met de
// kop en de intro (zoals crm-winkelmandje). Gaat de mail over suggesties of een oordeel van
// anderen, dan is het een brief van Yvette (zoals crm-winkelmandje-2-dagen).
// De kop uit de sheet staat als titel direct boven het blok waar hij bij hoort, en elke mail
// eindigt met de hulplijn.
// De bovenste kaart is de grote kaart (foto boven de tekst), alles daaronder een dealrij.
// Mergevelden in de teksten: [voornaam], [hotelnaam], [aankomstdatum], [nachten], [personen].
// Hier ingevuld met voorbeelddata; in Klaviyo worden het merge tags.

type Props = {
  /** Deze mail heeft een donkere versie: de mail blijft licht en zet zichzelf om zodra de client
   *  donker staat (`true`). Zonder vlag blijft de mail altijd licht. De preview rendert de twee
   *  standen apart: "forced" zet de donkere regels vast aan, `false` laat ze helemaal weg. */
  darkMode?: boolean | "forced";
  recipientEmail: string;
  preheader: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  /** Kop (rij 5) en intro (rij 6) van de sheet. */
  heading: string;
  /** Leeg → geen introtekst onder de kop (mail 1). */
  /** Mag opmaak bevatten, bijvoorbeeld een tekstlink naar de veelgestelde vragen. */
  intro?: React.ReactNode;
  /** Waar de kop staat: bovenaan de mail, of boven het winkelmandje, het gastenoordeel of de
   *  codesectie. */
  headingAt?: "top" | "cart" | "rating" | "code";
  /** "direct": kop en intro bovenaan. "brief": aanhef en intro. */
  opening?: "direct" | "brief";
  /** S17: het achtergelaten winkelmandje, met datums, nachten, personen en de prijs. */
  cart: AutomationDeal & { hotelName: string };
  /** S21: de score met de Trustpilot-sterren en één korte review (mail 3). */
  guestRating?: GuestRating;
  /** Subtitel boven de hotelgegevens in de winkelmandje-opzet (mail 1). */
  cartTitle?: string;
  /** Zet de codesectie direct onder de introtekst, boven het hotelblok (mail 4). */
  codeFirst?: boolean;
  /** Weergave van het winkelmandje: "compact" toont de regels met de knop eronder en daaronder de
   *  kaart (de opzet van mail 1), "vol" het standaard hotelblok met de prijsrij. */
  cartStyle?: "compact" | "vol";
  /** Prijsrij in de kaart onder de samenvatting. Feedback 9-12-2026: mail 1 toont het arrangement
   *  beperkt, want je hebt het net bekeken; mail 2, 3 en 4 tonen het volledig, met prijs en korting,
   *  want dan is het dagen geleden. De knop blijft bovenin staan, boven de vouw. */
  cartPrice?: boolean;
  /** Het gastenoordeel boven het winkelmandje in plaats van eronder. */
  ratingFirst?: boolean;
  /** Subtitel boven het gastenoordeel (mail 3). */
  ratingTitle?: string;
  /** S4: twee vergelijkbare arrangementen (mail 2 en 3), met een eigen titel erboven. */
  alternatives?: AutomationDeal[];
  alternativesTitle?: string;
  /** S10: de kortingscode met de adviesregel eronder (mail 4). Opbouw als in crm-terugkomactie:
   *  het bedrag als kop van de coupon, de code, de geldigheid en "Vul de code in bij het boeken". */
  code?: { code: string; value: string; deadline: string; advice: string };
};

export default function AutomationCart({ recipientEmail, preheader, firstName, heading, intro, headingAt = "cart", opening = "direct", cart, cartTitle, cartStyle = "vol", cartPrice, guestRating, ratingFirst, ratingTitle, alternatives, alternativesTitle, code, codeFirst, darkMode }: Props) {
  const c = newsletter.light;

  // De codesectie staat normaal onderaan, in mail 4 direct onder de introtekst.
  const codeSection = code ? (
    <Section className="m-pad" style={{ padding: codeFirst ? "28px 20px 0" : "44px 20px 0" }}>
      {headingAt === "code" && <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: "20px" }}>{heading}</Heading>}
      <AutomationCodeBlock title={`${code.value} cadeau`} code={code.code} label="Jouw unieke code" deadline={code.deadline} />
      <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{code.advice}</Text>
    </Section>
  ) : null;

  /* S21 Gastenoordeel: wat gasten van dit hotel vinden. */
  const ratingBlok = guestRating ? (
    <Section className="m-pad" style={{ padding: ratingFirst ? "28px 20px 0" : "44px 20px 0" }}>
      {opening === "brief" && headingAt === "rating" && <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: "18px" }}>{heading}</Heading>}
      {ratingTitle && <Heading as="h3" className="d-head" style={{ ...s.kop, margin: "0 0 12px" }}>{ratingTitle}</Heading>}
      <GuestRatingSection rating={guestRating} />
    </Section>
  ) : null;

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
            {headingAt !== "code" && (headingAt === "top" || opening !== "brief") && (
              <Heading as="h1" className="m-h1 d-head" style={{ ...s.h1, marginBottom: headingAt === "top" ? "16px" : undefined }}>{heading}</Heading>
            )}
            {opening === "brief" ? (
              <AutomationLetter firstName={firstName}>{intro}</AutomationLetter>
            ) : (
              intro && <Text className="d-text" style={{ ...s.body, margin: "12px 0 0" }}>{intro}</Text>
            )}
          </Section>

          {/* S10 Codesectie boven het hotelblok (mail 4) */}
          {codeFirst && codeSection}

          {/* S17 Achtergelaten arrangement. In de opzet van crm-winkelmandje staat eerst wat er
              klaarstaat als losse regels met de knop eronder, en daarna de kaart zonder prijsrij. */}
          {ratingFirst && ratingBlok}
          {cartStyle === "compact" ? (
            <>
              <Section className="m-pad" style={{ padding: "20px 20px 0" }}>
                {cartTitle && <Heading as="h3" className="d-head" style={{ ...s.kop, margin: "0 0 10px" }}>{cartTitle}</Heading>}
                <Text className="d-text" style={{ ...s.name, margin: 0 }}>
                  {cart.hotelName}
                  {cart.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(cart.stars)}</span> : null}
                </Text>
                {cart.place && <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{cart.place}</Text>}
                {cart.lines?.map((l) => (
                  <Text key={l} className="d-text" style={{ ...s.title, margin: "2px 0 0" }}>{l}</Text>
                ))}
                <Section style={{ marginTop: "20px" }}>
                  <PrimaryButton href={cart.url}>Rond je boeking af</PrimaryButton>
                </Section>
              </Section>
              <Section className="m-pad" style={{ padding: "12px 20px 0" }}>
                {/* De hotelnaam, de plaats en de datumregel staan al in de samenvatting erboven. */}
                <AutomationFeaturedDeal deal={{ ...cart, hotelName: undefined, stars: undefined, place: undefined, lines: undefined }} priceRow={cartPrice === true} cta="Rond je boeking af" />
              </Section>
            </>
          ) : (
            <Section className="m-pad" style={{ padding: opening === "brief" ? "40px 20px 0" : "24px 20px 0" }}>
              {opening === "brief" && headingAt === "cart" && <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>}
              {/* Het standaard hotelblok: de datumregel hoort bij de compacte opzet, niet hier. */}
              <AutomationFeaturedDeal deal={{ ...cart, lines: undefined }} cta="Rond je boeking af" />
            </Section>
          )}

          {!ratingFirst && ratingBlok}

          {/* S4 Hoteldeals: vergelijkbare arrangementen als alternatief */}
          {alternatives && alternatives.length > 0 && (
            <Section className="m-pad" style={{ padding: "44px 20px 0" }}>
              {alternativesTitle && <Heading as="h2" className="m-h2 d-head" style={h2Style}>{alternativesTitle}</Heading>}
              {alternatives.map((d, i) => (
                <AutomationDealRow key={d.url} deal={d} top={i ? cardGap : undefined} />
              ))}
            </Section>
          )}

          {/* S10 Codesectie: de coupon met de adviesregel eronder */}
          {!codeFirst && codeSection}

          {/* Witruimte tussen de inhoud en de footer */}
          <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor de nieuwsbrief van ViaLuxury" />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
// Het winkelmandje: Hotel Des Indes, 20 november, 2 nachten, 2 personen. De knop en de foto's
// gaan naar de dealpagina met datum en personen vooringevuld (zachte landing).
const HOTEL = "Hotel Des Indes";
const cart: AutomationDeal & { hotelName: string } = {
  ...desIndes,
  hotelName: HOTEL,
  // Feedback 24-11-2026: het standaard hotelblok, dus met de inclusies. In mail 1 staat de
  // prijsrij uit, daar vervallen de prijs en de korting vanzelf.
  line: undefined,
  lines: ["20 november · 2 nachten · 2 personen"],
  url: `${desIndes.url}?checkin=2026-11-20&adults=2`,
};
const alternatives = [voco, dePlesman];

/** v01_tf021_fl011_nl-NL_1_abandoned_cart — 1 uur na het verlaten van het winkelmandje. */
export const cart1Props = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  preheader: "Rond je boeking af wanneer het jou uitkomt.",
  // Feedback 24-11-2026, tweede ronde: kortere kop en de zin "Nog steeds interesse in:" als subtitel
  // boven de hotelgegevens. De serviceregel eronder is op 2-12-2026 vervallen: de hulpband boven de
  // footer zegt hetzelfde.
  heading: "Sanne, we hebben het even voor je bewaard",
  cartStyle: "compact" as const,
  cart,
  // Feedback 9-12-2026: een vraagteken, in alle vier de winkelmandjemails.
  cartTitle: "Nog steeds interesse in?",
  // Als enige mail ook een donkere versie (verzoek 25-11-2026).
  darkMode: true,
} satisfies Props;

/** Zelfde mail met een onbekende voornaam: de kop begint dan zonder naam. */
export const cart1ZonderNaamProps = {
  ...cart1Props,
  firstName: undefined,
  heading: "We hebben het even voor je bewaard",
} satisfies Props;

/** v01_tf022_fl011_nl-NL_2_abandoned_cart — 2 dagen na het verlaten van het winkelmandje. */
export const cart2Props = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  // Onderwerp en preheader van 7-12-2026 ("Je datums zijn nog beschikbaar", "We hebben het even
  // voor je gecheckt") zijn op 9-12-2026 vervallen: techniek kan de beschikbaarheid niet
  // vaststellen, dus mag de mail niet zeggen dat de kamer er nog is.
  preheader: "Boek je verblijf en kijk er straks naar uit.",
  heading: `Je verblijf in ${HOTEL} wacht op je`,
  headingAt: "top" as const,
  opening: "brief" as const,
  intro: `20 november in ${HOTEL} klinkt als een mooi moment om naar uit te kijken! Boek je verblijf en geniet straks volop. Heb je een vraag? We helpen je graag.`,
  cart,
  // Feedback 9-12-2026: de samenvatting met de knop boven de volledige kaart, zodat de knop boven
  // de vouw blijft en het arrangement er toch helemaal staat.
  cartStyle: "compact" as const,
  cartTitle: "Nog steeds interesse in?",
  cartPrice: true,
  alternatives,
  alternativesTitle: "Anderen boekten ook",
} satisfies Props;


/** v01_tf023_fl011_nl-NL_3_abandoned_cart — 3 dagen na het verlaten van het winkelmandje. */
export const cart3Props = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  // Feedback 9-12-2026: de mail helpt, hij overtuigt niet. De reviews staan weer ónder het
  // arrangement (de versie van 7-12-2026 opende ermee, en dan val je er zonder context in terwijl
  // het al drie dagen geleden is), ze gaan over ViaLuxury en niet over dit hotel, en het
  // arrangement staat er volledig bij.
  preheader: `Je verblijf in ${HOTEL} staat nog klaar, en lees hoe onze gasten genoten.`,
  heading: "Sanne, we helpen je graag",
  headingAt: "top" as const,
  opening: "brief" as const,
  intro: (
    <>
      Je verblijf in {HOTEL} staat nog voor je klaar. Heb je een vraag over het arrangement?{" "}
      {/* TIJDELIJK: de pagina met de veelgestelde vragen bestaat nog niet, deze url is een plaatshouder. */}
      <Link href={`${site}/veelgestelde-vragen`} style={{ color: newsletter.light.link, textDecoration: "underline", fontWeight: 700 }}>Bekijk hier onze veelgestelde vragen</Link>{" "}
      en vind snel het antwoord. Benieuwd hoe anderen hun ViaLuxury-verblijf beleefden? In deze mail lees je hun ervaringen.
    </>
  ),
  cart,
  cartStyle: "compact" as const,
  cartTitle: "Nog steeds interesse in?",
  cartPrice: true,
  ratingTitle: "Zo genieten onze gasten met ViaLuxury",
  guestRating: {
    average: 4.5,
    // TIJDELIJK: de score en de drie reviews gaan over ViaLuxury, niet over het hotel. De echte
    // teksten en het echte aantal reviews volgen; het sterrenplaatje bestaat nu alleen voor 4,5 en 5.
    label: "Score en aantal reviews volgen",
    reviews: [
      { text: "Hier komt een ViaLuxury-review over het boeken.", author: "Naam volgt" },
      { text: "Hier komt een ViaLuxury-review over het verblijf en de ontvangst in het hotel.", author: "Naam volgt" },
      { text: "Hier komt een ViaLuxury-review over de service.", author: "Naam volgt" },
    ],
  },
  alternatives,
  alternativesTitle: "Anderen boekten ook",
} satisfies Props;

/** v01_tf024_fl011_nl-NL_4_abandoned_cart_discount_10euro — 4 dagen na het verlaten van het
 *  winkelmandje, met een unieke code van €10. Code en deadline zijn voorbeelddata. */
export const cart4Props = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  preheader: "Jouw unieke code, geldig tot en met 7 december 2026.",
  // Feedback 24-11-2026: titel bovenaan, dan de intro, dan de code en pas daarna het hotelblok.
  heading: "Een extraatje om je te helpen kiezen",
  headingAt: "top" as const,
  codeFirst: true,
  opening: "brief" as const,
  intro: `We zien je graag binnenkort genieten als gast in ${HOTEL}. Daarom krijg je €10 cadeau met jouw unieke code.`,
  cart,
  // Feedback Joris 7-12-2026: zelfde opzet als mail 1, de knop bovenaan en daaronder het
  // arrangement. Feedback 9-12-2026: de kaart toont het arrangement volledig, met prijs en korting,
  // want het is vier dagen geleden.
  cartStyle: "compact" as const,
  cartTitle: "Nog steeds interesse in?",
  cartPrice: true,
  code: {
    code: "MANDJE10-4XQ7",
    value: "€10",
    deadline: "7 december 2026 23:59 uur",
    advice: `Je code staat klaar voor ${HOTEL}. Toch liever een ander arrangement? Ook dan kun je je code gewoon gebruiken.`,
  },
} satisfies Props;

AutomationCart.PreviewProps = cart1Props;
