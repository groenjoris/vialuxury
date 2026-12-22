import { Body, Container, Head, Heading, Html, Img, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import CrmFooter from "../components/CrmFooter";
import CrmHeader from "../components/CrmHeader";
import { cardGap, CodeBlock, commercieelCss, crmCss, Letter, s, SecondaryButton } from "../components/crm";
import { mhrCss, TripCard, TripRow, type TripDeal } from "../components/mhr";
import { tripDeal } from "../lib/mhrReizen";
import { baseUrl, font, newsletter } from "../components/theme";

// MHR-mail 3: Actie. Een cadeau of extra bij een boeking, hier de Goodiebox t.w.v. €150
// (plus een voucher van €25 voor de volgende boeking). Opbouw: de actiefoto over de hele breedte,
// de titel met de deadline, een korte brief, de actiecode als coupon (CodeBlock) met daaronder de
// zwarte knop "Bekijk ons aanbod" (zoekpagina) en dan de lijst:
// titel "Voor jou geselecteerde rondreizen" met een subtitel en vier route cards van de
// website (collage met routekaartje, "Autovakantie met 3 hotels", inclusies en prijsrij). Het cadeau geldt bij
// elke boeking; daarom onder de lijst één regel en de zwarte knop "Bekijk alle aanbiedingen" naar
// de zoekpagina. Zelfde bouwstenen en regels als de CRM-mails (zie components/crm.tsx).
// Onderwerp: "Sanne, je Goodiebox t.w.v. €150 staat klaar"

type Props = {
  /** Mobiele versie: elke reis als grote kaart (foto boven, routekaartje eronder). */
  mobile?: boolean;
  recipientEmail: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  hero: string;
  heroAlt: string;
  title: string;
  /** Alinea van de brief. */
  intro: React.ReactNode;
  /** Wat je krijgt, groot in de coupon. */
  gift: string;
  code: string;
  /** Laatste moment van de actie, bijv. "6 december 2026 23:59 uur". */
  deadline: string;
  listTitle: string;
  listSubtitle: string;
  deals: TripDeal[];
  /** Zoekpagina met alle rondreizen. */
  allDealsUrl: string;
};

/* Een dealrij (foto links) heeft op een smal scherm te weinig ruimte: de prijsrij valt dan buiten
   de kaart. Onder 640 px tonen we daarom de verticale kaart (foto boven de tekst) in plaats van de
   rij. Outlook kent mediaqueries niet en houdt de rij, dus daar verandert niets. */
const rowCss = `
@media only screen and (max-width: 640px) {
  .c-row { display: none !important; }
  .c-card { display: block !important; }
}
`;

export default function MhrCommercieelActie({ mobile, recipientEmail, firstName, hero, heroAlt, title, intro, gift, code, deadline, listTitle, listSubtitle, deals, allDealsUrl }: Props) {
  const c = newsletter.light;
  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{crmCss + commercieelCss + rowCss + mhrCss}</style>
      </Head>
      <Preview>Boek voor 7 december en hij is van jou.</Preview>
      <Body style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <CrmHeader pad={32} />
        {/* Actiegraphic direct onder de header, over de hele breedte van de mail (net als de zwarte
            header buiten de <Container>) */}
        <Img src={hero} alt={heroAlt} width="700" style={{ display: "block", width: "100%", height: "auto" }} />
        <Container style={{ width: "100%", maxWidth: "626px" }}>

          {/* Titel met de deadline, de brief en de actiecode als coupon */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Heading as="h1" className="m-h1" style={s.h1}>{title}</Heading>
            <Section style={{ marginTop: "16px" }}>
              <Letter firstName={firstName}>{intro}</Letter>
            </Section>
            <Section style={{ marginTop: "24px" }}>
              <CodeBlock title={gift} code={code} label="Jouw actiecode" deadline={deadline} termsUrl="https://vialuxury.nl" />
            </Section>
            {/* Knop onder de code: naar alle aanbiedingen */}
            <Section className="m-cta-block" style={{ marginTop: "20px" }}>
              <SecondaryButton href={allDealsUrl} dark>Bekijk de rondreizen</SecondaryButton>
            </Section>
          </Section>


          {/* De lijst: titel en subtitel direct erboven, vier dealrijen */}
          <Section className="m-pad" style={{ padding: "40px 32px 48px" }}>
            <Heading as="h2" style={{ ...s.h1, fontSize: "24px" }}>{listTitle}</Heading>
            <Text style={{ ...s.body, margin: "2px 0 0" }}>{listSubtitle}</Text>
            {/* De bovenste reis als grote kaart, de rest als rij met de foto en het routekaartje
                links. In de mobiele versie blijft elke reis een grote kaart. */}
            {deals.map((d, i) =>
              mobile || i === 0 ? (
                <Section key={d.url} style={{ marginTop: "12px" }}><TripCard deal={d} mobile={mobile} cta={mobile ? "Bekijk" : "Bekijk vakantie"} /></Section>
              ) : (
                <React.Fragment key={d.url}>
                  <Section className="c-row"><TripRow deal={d} top={cardGap} /></Section>
                  <Section className="c-card" style={{ display: "none", marginTop: "12px" }}><TripCard deal={d} /></Section>
                </React.Fragment>
              ),
            )}

            {/* Het cadeau geldt bij elke boeking: naar alle aanbiedingen */}
            <Text style={{ ...s.body, margin: "28px 0 0" }}>Liever een andere route? Boek de rondreis waar jij zin in hebt, gebruik de code en je ontvangt de Goodiebox.</Text>
            <Section className="m-cta-block" style={{ marginTop: "14px" }}>
              <SecondaryButton href={allDealsUrl} dark>Bekijk alle rondreizen</SecondaryButton>
            </Section>
          </Section>
        </Container>

        <CrmFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor onze nieuwsbrief" help={2} helpStacked quote />
      </Body>
    </Html>
  );
}

// Voorbeeldinhoud: vier echte rondreizen van vialuxury.com (email-designs/lib/mhr-reizen.json),
// met de routekaartjes uit het prototype.
const SLUGS = [
  "6-daagse-rondreis-ardennen-elzas",
  "10-daagse-rondreis-opaalkust-franse-kastelen",
  "5-daagse-luxe-rondreis-noord-frankrijk-en-parijs",
  "ontdek-3-historische-hanzesteden-in-7-dagen",
];

MhrCommercieelActie.PreviewProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  hero: `${baseUrl}/images/mail/commercieel/goodiebox-hero.jpg`,
  heroAlt: "Nieuwe Goodiebox t.w.v. €150 plus een ViaLuxury-bonus van €25, met code HERFSTGB372",
  title: "Boek voor 7 december en ontvang onze Goodiebox",
  intro: (
    <>
      Onze nieuwe Goodiebox is er, en hij is <strong>€150 waard</strong>. Boek voor 7 december een rondreis met de code hieronder en wij zetten er één voor je apart. Direct na je boeking krijg je ook nog <strong>€25 korting</strong> op je volgende verblijf.
    </>
  ),
  gift: "Goodiebox t.w.v. €150",
  code: "HERFSTGB372",
  deadline: "6 december 2026 23:59 uur",
  listTitle: "Voor jou geselecteerde rondreizen",
  listSubtitle: "Gebruik de code bij één van deze routes en de Goodiebox ter waarde van €150 gaat mee.",
  deals: SLUGS.map((s) => tripDeal(s)),
  allDealsUrl: "https://vialuxury.com/nl-NL/zoeken?theme=auto-en-fietsvakanties",
} satisfies Props;
