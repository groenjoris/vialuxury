import { Body, Container, Head, Heading, Html, Preview, Section } from "@react-email/components";
import * as React from "react";
import CrmFooter from "../components/CrmFooter";
import CrmHeader from "../components/CrmHeader";
import { BeigeBand, CampaignOpening, QuickSearch, commercieelCss, crmCss, Letter, type OpeningVariant, s, SecondaryButton } from "../components/crm";
import { mhrCss, TripCard, TripRow, type TripDeal } from "../components/mhr";
import { reis, tripDeal } from "../lib/mhrReizen";
import { font, newsletter } from "../components/theme";

// MHR-mail 1: Content (Multi-reis). Meerdere MHR-pakketten rond één thema, hier de rondreizen met
// eigen auto. Zelfde opzet als de commerciële contentmail van Joris (sfeerfoto met campagnetitel en
// knop in drie varianten, korte brief, lijst, knop naar alles), maar elke deal is hier een route
// dealkaart met de regels van een rondreis: "Autovakantie met 3 hotels", de plaatsen,
// "Autovakantie inclusief" en de prijsrij. De beelden komen uit het arrangement zelf: de bovenste
// staat als grote kaart met het hoofdbeeld, de drie eronder als rij met hoofdbeeld en beeld 2
// links.
// Onderwerp: "Onze mooiste rondreizen met de auto"

type Props = {
  /** Opzet van de opening (schakelaar in de preview). */
  variant?: OpeningVariant;
  recipientEmail: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  /** Sfeerfoto van het thema. */
  hero: string;
  heroAlt: string;
  /** Campagnetitel. */
  title: string;
  /** Alinea van de brief. */
  intro: string;
  /** Titel direct boven de lijst. */
  listTitle: string;
  /** Laagste vanafprijs van de lijst, op de sticker van de variant "Titel op foto". */
  fromPrice: string;
  /** Knop onder de lijst, naar alle rondreizen. */
  allLabel: string;
  /** Waar die knop en de knop in de opening naartoe gaan. */
  allUrl: string;
  deals: TripDeal[];
  /** Mobiele versie van de preview: daar blijft elke reis een grote kaart, want een rij met de
   *  foto links valt op die breedte uit elkaar. */
  mobile?: boolean;
};

/* Een rij (foto links) heeft op een smal scherm te weinig ruimte: de prijsrij valt dan buiten de
   kaart. Onder 640 px tonen we daarom de grote kaart in plaats van de rij. Outlook kent
   mediaqueries niet en houdt de rij, dus daar verandert niets. */
const rowCss = `
@media only screen and (max-width: 640px) {
  .c-row { display: none !important; }
  .c-card { display: block !important; }
}
`;

export default function MhrCommercieelContentMultiDeal({ variant = "native", recipientEmail, firstName, hero, heroAlt, title, intro, listTitle, fromPrice, allLabel, allUrl, deals, mobile }: Props) {
  const c = newsletter.light;
  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{crmCss + commercieelCss + rowCss + mhrCss}</style>
      </Head>
      <Preview>Drie hotels, één route, alles geregeld.</Preview>
      <Body style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <CrmHeader pad={32} title={variant === "header-titel" ? title : undefined} />
        {/* Opening over de hele breedte van de mail, buiten de <Container> */}
        <CampaignOpening variant={variant} hero={hero} heroAlt={heroAlt} title={title} cta="Bekijk de rondreizen" href={allUrl} sticker={{ small: "vanaf", big: fromPrice }} />
        <Container style={{ width: "100%", maxWidth: "626px" }}>

          {/* De brief: aanhef en één alinea */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Letter firstName={firstName}>{intro}</Letter>
          </Section>

          {/* De titel van de lijst staat er direct boven; vier rondreizen onder elkaar */}
          <Section className="m-pad" style={{ padding: "40px 32px 0" }}>
            <Heading as="h2" style={{ ...s.h1, fontSize: "24px" }}>{listTitle}</Heading>
            {/* De bovenste als grote kaart, de rest als rij met twee beelden links. Op mobiel
                valt elke rij terug op de grote kaart met één beeld. */}
            {deals.map((d, i) =>
              i === 0 || mobile ? (
                <Section key={d.url + i} style={{ marginTop: "12px" }}><TripCard deal={d} mobile={mobile} cta={mobile ? "Bekijk" : "Bekijk vakantie"} /></Section>
              ) : (
                <React.Fragment key={d.url + i}>
                  <Section className="c-row" style={{ marginTop: "24px" }}><TripRow deal={d} top="0" /></Section>
                  <Section className="c-card" style={{ display: "none", marginTop: "12px" }}><TripCard deal={d} /></Section>
                </React.Fragment>
              ),
            )}
            {/* Onder de lijst: naar alle rondreizen */}
            <Section className="m-cta-block" style={{ marginTop: "24px" }}>
              <SecondaryButton href={allUrl} dark>{allLabel}</SecondaryButton>
            </Section>
          </Section>
        </Container>

        {/* Snel zoeken op een beige band over de hele breedte */}
        <BeigeBand top="40px">
          <QuickSearch />
        </BeigeBand>

        <CrmFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor onze nieuwsbrief" help={2} helpStacked quote />
      </Body>
    </Html>
  );
}

// Voorbeeldinhoud: vier echte rondreizen van vialuxury.com (email-designs/lib/mhr-reizen.json),
// met de routekaartjes uit het prototype.
const SLUGS = [
  "7-daagse-rondreis-noord-frankrijk-opaalkust-2",
  "7-daagse-rondreis-door-bourgondisch-zuid-limburg",
  "7-daagse-rondreis-door-de-veluwe-achterhoek-en-twente",
  "ontdek-de-hollandse-kustroute-in-7-dagen",
];

MhrCommercieelContentMultiDeal.PreviewProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  hero: reis(SLUGS[0]!).photos[0]!,
  heroAlt: "Krijtrotsen en strand aan de Opaalkust",
  title: "Rondreizen met de auto",
  intro:
    "Eén keer de koffer in de auto en dan zes nachten onderweg, langs drie hotels die we zelf hebben uitgezocht. De route is uitgestippeld, de diners staan klaar en de ritten ertussen zijn kort. Wat je onderweg doet, bepaal je zelf. Dit zijn vier van onze mooiste rondreizen.",
  listTitle: "Onze mooiste rondreizen",
  fromPrice: "€799",
  allLabel: "Bekijk alle rondreizen",
  allUrl: "https://vialuxury.com/nl-NL/zoeken?theme=auto-en-fietsvakanties",
  deals: SLUGS.map((s) => tripDeal(s)),
} satisfies Props;
