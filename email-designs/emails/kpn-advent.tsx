import { Body, Column, Container, Head, Heading, Html, Img, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s, site } from "../components/crm";
import {
  AutomationDealRow,
  AutomationFeaturedDeal,
  AutomationFooter,
  AutomationHeader,
  automationCss,
  cardGap,
  h2Style,
} from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { carltonBeach, lauswolt, steenenburg } from "../lib/automationDeals";
import { font, newsletter } from "../components/theme";

// Opvolgflow na de KPN Attentkalender (briefing Anoeska 14-12-2026). De ontvanger haalde op dag 2
// van de kalender een code voor €40 korting op en kwam via de knop "Naar ViaLuxury" binnen. Hij of
// zij kent ViaLuxury nog niet, dus elke mail bouwt eerst herkenning en vertrouwen op en verkoopt
// pas daarna.
// Merkafspraak uit de briefing: geen KPN in de onderwerpregel of de preheader, en geen link naar de
// MijnKPN app. De herkenning zit in de eerste zin van de mail. In de tekst mag je wel naar de app
// verwijzen, zonder link.
// Eén component voor de hele flow, net als bij de andere automationflows; de secties staan per mail
// aan of uit:
//   S1 Header (logo) → sfeerbeeld → Kop → Intro → stappenblok → tekstblokken → S4 Hoteldeals →
//   hoofdknop → servicestrook → S13 Footer.
// V1: alleen N1 "Je cadeau staat nog klaar" (di 15 december).

const c = newsletter.light;

/** Een tekstblok onder een eigen kop, bijvoorbeeld "Waar vind je je code?". */
type TextBlok = { title: string; body: string };

/** Het stappenblok "Zo gebruik je je code": genummerde stappen onder een kop. */
type Stappen = { title: string; steps: string[] };

type Props = {
  recipientEmail: string;
  preheader: string;
  /** Sfeerbeeld bovenaan, over de volle breedte. */
  hero?: string;
  heading: string;
  intro: string;
  stappen?: Stappen;
  blokken?: TextBlok[];
  /** S4 Hoteldeals: de bovenste als grote kaart, de rest als dealrij. */
  deals?: AutomationDeal[];
  dealsTitle?: string;
  cta?: { label: string; href: string };
  /** Vaste servicestrook onderaan: tot wanneer de code geldig is en waar je hem terugvindt. */
  service?: string;
};

/** De stappen als genummerde regels: het cijfer in een oranje rondje, de tekst ernaast. Een echte
 *  <ol> is in een mailclient niet te sturen, dus elke stap is een rij van twee kolommen. */
function StappenBlok({ title, steps }: Stappen) {
  return (
    <>
      <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0 }}>{title}</Heading>
      {steps.map((step, i) => (
        <Row key={i} style={{ marginTop: i ? "14px" : "16px" }}>
          <Column style={{ width: "34px", verticalAlign: "top" }}>
            <Section style={{ width: "26px", height: "26px", backgroundColor: c.cta, borderRadius: "13px", textAlign: "center" }}>
              <Text style={{ fontFamily: font.body, fontSize: "15px", fontWeight: 700, lineHeight: "26px", color: "#FFFFFF", margin: 0 }}>{i + 1}</Text>
            </Section>
          </Column>
          <Column style={{ verticalAlign: "top" }}>
            <Text className="d-text" style={{ ...s.body, margin: 0 }}>{step}</Text>
          </Column>
        </Row>
      ))}
    </>
  );
}

export default function KpnAdvent({ recipientEmail, preheader, hero, heading, intro, stappen, blokken, deals, dealsTitle, cta, service }: Props) {
  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{automationCss}</style>
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Sfeerbeeld: in de briefing een ontbijt op bed in een lichte hotelkamer. Dit is nog een
              foto uit het bestaande aanbod; de definitieve foto volgt. */}
          {hero && <Img src={hero} alt="" width="626" height="352" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover" }} />}

          {/* Kop en intro. Geen aanhef: we weten de naam van deze ontvanger niet. */}
          <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
            <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>
            <Text className="d-text" style={{ ...s.body, margin: "16px 0 0" }}>{intro}</Text>
          </Section>

          {/* Zo gebruik je je code: de drie stappen van kiezen tot boeken */}
          {stappen && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <StappenBlok {...stappen} />
            </Section>
          )}

          {/* Tekstblokken, bijvoorbeeld waar je je code terugvindt */}
          {blokken?.map((b) => (
            <Section key={b.title} className="m-pad" style={{ padding: "32px 20px 0" }}>
              <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0 }}>{b.title}</Heading>
              <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>{b.body}</Text>
            </Section>
          ))}

          {/* S4 Hoteldeals: één arrangement per thema, met in de kaart de prijs met de korting
              erbij. Dezelfde kaarten als in de andere mails, dus geen nieuw blok in Klaviyo. */}
          {deals && deals.length > 0 && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              {dealsTitle && <Heading as="h2" className="m-h2 d-head" style={h2Style}>{dealsTitle}</Heading>}
              <AutomationFeaturedDeal deal={deals[0]!} />
              {deals.slice(1).map((d) => (
                <AutomationDealRow key={d.url} deal={d} top={cardGap} />
              ))}
            </Section>
          )}

          {/* De enige hoofdknop van de mail */}
          {cta && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <PrimaryButton href={cta.href}>{cta.label}</PrimaryButton>
            </Section>
          )}

          {/* Vaste servicestrook: geldigheid van de code en waar je hem terugvindt */}
          {service && (
            <Section className="m-pad" style={{ padding: "28px 20px 0" }}>
              <Text className="d-muted" style={{ ...s.muted, margin: 0 }}>{service}</Text>
            </Section>
          )}
          <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason="omdat je je via de actie van KPN hebt aangemeld voor de nieuwsbrief van ViaLuxury" />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
const img = (id: string) => `https://asset.vialuxury.com/assets/${id}?key=card`;

/** De vaste servicestrook uit de briefing, onderaan elke mail van deze flow. */
const SERVICE = "Je €40 code is geldig t/m 10 januari. Code kwijt? Kijk in de MijnKPN app bij de Attentkalender, dag 2, of in je mailbox.";

/** Eén arrangement per thema uit de briefing: wellness, kust en bourgondisch. In elke kaart staat
 *  boven de prijsregel wat je met je code betaalt, zodat €40 tastbaar wordt. De hotels van de
 *  actie (onder andere Ter Zand bij de kust) volgen nog. */
const metCode = (deal: AutomationDeal, thema: string, metKorting: string): AutomationDeal => ({
  ...deal,
  lines: [thema, `Met je code van €40: ${metKorting}`],
});

const deals: AutomationDeal[] = [
  metCode(lauswolt, "Wellness en tot rust komen", "€389"),
  metCode(carltonBeach, "Kust en uitwaaien", "€189"),
  metCode(steenenburg, "Bourgondisch genieten", "€209"),
];

export const n1Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Kies je arrangement en boek met je code. Geldig t/m 10 januari.",
  hero: img("d30a6e61-eacd-471a-9305-8e8aa2fef321"),
  heading: "Je nachtje weg wacht op je",
  intro: "Je hebt in de KPN Attentkalender je code voor een nachtje weg met €40 korting opgehaald. Fijn dat je er bent. Bij ViaLuxury boek je geen kale hotelkamer, maar een compleet arrangement met overnachting, ontbijt en vaak een diner. Jij hoeft alleen nog maar in te pakken.",
  stappen: {
    title: "Zo gebruik je je code",
    steps: [
      "Kies een arrangement op vialuxury.nl.",
      "Gebruik je code uit de KPN Attentkalender tijdens het boeken. De €40 gaat er direct af.",
      "Boek uiterlijk 10 januari. Liever later in 2027 op pad? Dat is geen probleem, je verblijf mag ook na 10 januari zijn. Per boeking gebruik je 1 code.",
    ],
  },
  blokken: [
    {
      title: "Waar vind je je code?",
      // Geen link naar de app: de briefing laat alleen een verwijzing in de tekst toe.
      body: "Open de MijnKPN app, ga naar de Attentkalender en tik op dag 2, Een nachtje weg met €40 korting. Je code staat ook in de mail die je kreeg toen je hem ophaalde.",
    },
  ],
  dealsTitle: "Waar heb jij zin in?",
  deals,
  cta: { label: "Bekijk de arrangementen", href: `${site}/first-release/search` },
  service: SERVICE,
} satisfies Props;

KpnAdvent.PreviewProps = n1Props;
