import { Body, Column, Container, Head, Heading, Html, Img, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s } from "../components/crm";
import { AutomationBand, AutomationDealList, AutomationFooter, AutomationHeader, automationCss, h2Style } from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { kurhaus, lauswolt, steenenburg, vanOys } from "../lib/automationDeals";
import { baseUrl, font, newsletter } from "../components/theme";

// De ABN AMRO-flow: de mail die naar klanten gaat die via ABN AMRO €40 voordeel voor ViaLuxury
// hebben gekregen. De bestaande mail (desktop en mobiel aangeleverd op 30-12-2026) is hier
// overgezet naar de bouwstenen van de automationmails, zodat hij in Klaviyo met dezelfde blokken
// gebouwd wordt als de rest van de e-mailmarketing.
//
// Opbouw: zwarte kopbalk → drie thema's als beeld → samenwerkingslogo ViaLuxury × ABN AMRO →
// titel en intro → beeld met tekst ("Jouw volgende hotelervaring begint hier") → de drie stappen
// met het beeld ernaast → vier arrangementen → afsluitend blok met de knop → footer.

const c = newsletter.light;
const ABN = `${baseUrl}/images/mail/abn`;

/** Eigen regels voor deze mail: op een telefoon staan de liggende versies van de twee beelden,
 *  op een scherm de staande. Verder de volgorde van beeld en tekst, zodat op een telefoon het
 *  beeld altijd bovenaan het blok staat. */
export const abnCss = `
.abn-mobiel { display: none !important; mso-hide: all; }
@media only screen and (max-width: 600px) {
  .abn-mobiel { display: block !important; mso-hide: inherit; }
  .abn-desktop { display: none !important; }
  .abn-tekst { padding: 20px 0 0 !important; }
  .abn-stap { padding-right: 0 !important; }
}
`;

type Stap = { icon: string; tekst: string };

type Props = {
  recipientEmail: string;
  preheader: string;
  /** Titel en intro, gecentreerd onder het samenwerkingslogo. */
  heading: string;
  intro: string;
  /** Blok met een beeld naast de tekst: kop en een of twee alinea's. */
  uitleg?: { image: string; imageMobiel: string; title: string; lines: string[] };
  /** De drie stappen met het beeld ernaast, en de kleine regel over de geldigheid eronder. */
  voordeel?: { image: string; imageMobiel: string; title: string; steps: Stap[]; note: string };
  /** De arrangementen: de bovenste als grote kaart, de rest als rij. */
  deals?: AutomationDeal[];
  dealsTitle?: string;
  dealsNote?: string;
  /** Afsluitend blok op de beige band: kop, tekst en de knop naar het hele aanbod. */
  slot?: { title: string; text: string; button: { label: string; href: string } };
  /** Zin in de footer achter "Je ontvangt deze e-mail op … ". */
  reason: string;
};

export default function AbnAmro({ recipientEmail, preheader, heading, intro, uitleg, voordeel, deals, dealsTitle, dealsNote, slot, reason }: Props) {
  const midden = { textAlign: "center" as const };

  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{automationCss}</style>
        <style>{abnCss}</style>
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Witruimte tussen de zwarte kopbalk en het beeld, zoals in het aangeleverde ontwerp */}
          <Section style={{ height: "24px", lineHeight: "24px", fontSize: 0 }}>&nbsp;</Section>

          {/* De drie thema's naast elkaar (wellness, hotel aan het water en culinair), in de
              verhouding van het aangeleverde beeld zelf, dus zonder bijsnijden. */}
          <Img src={`${ABN}/hero-drie-themas.jpg`} alt="" width="626" height="207" style={{ display: "block", width: "100%", height: "auto" }} />

          {/* Samenwerkingslogo, net als in de KPN-mails: ViaLuxury × ABN AMRO. */}
          <Section className="m-pad" style={{ padding: "28px 20px 0", ...midden }}>
            <Img src={`${ABN}/vialuxury-x-abn-amro.png`} alt="ViaLuxury × ABN AMRO" width="380" height="60" style={{ display: "inline-block", width: "380px", maxWidth: "100%", height: "auto" }} />
          </Section>

          <Section className="m-pad" style={{ padding: "20px 20px 0", ...midden }}>
            <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>
            <Text className="d-text" style={{ ...s.body, margin: "12px 0 0" }}>{intro}</Text>
          </Section>

          {/* Beeld naast de tekst. Op een telefoon stapelt het blok en staat het liggende beeld
              bovenaan, zoals in het aangeleverde mobiele ontwerp. */}
          {uitleg && (
            <Section className="m-pad" style={{ padding: "36px 20px 0" }}>
              <Row>
                <Column className="stack" style={{ width: "48%", verticalAlign: "top" }}>
                  <Img className="abn-desktop" src={uitleg.image} alt="" width="283" height="266" style={{ display: "block", width: "100%", height: "auto", borderRadius: "12px" }} />
                  <Img className="abn-mobiel" src={uitleg.imageMobiel} alt="" width="343" height="179" style={{ width: "100%", height: "auto", borderRadius: "12px" }} />
                </Column>
                <Column className="stack abn-tekst" style={{ width: "52%", verticalAlign: "top", paddingLeft: "24px" }}>
                  <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0 }}>{uitleg.title}</Heading>
                  {uitleg.lines.map((l, i) => (
                    <Text key={l} className="d-text" style={{ ...s.body, margin: `${i ? 12 : 10}px 0 0` }}>{l}</Text>
                  ))}
                </Column>
              </Row>
            </Section>
          )}

          {/* De drie stappen, met het beeld ernaast. Elke stap is een rij met het icoontje links,
              zodat de tekst netjes onder elkaar blijft staan als hij afbreekt. */}
          {voordeel && (
            <Section className="m-pad" style={{ padding: "36px 20px 0" }}>
              <Row>
                <Column className="stack abn-stap" style={{ width: "56%", verticalAlign: "top", paddingRight: "24px" }}>
                  {/* Op een telefoon staat het beeld bóven de stappen, zoals in het mobiele
                      ontwerp; op een scherm staat het ernaast (de kolom hiernaast). */}
                  <Img className="abn-mobiel" src={voordeel.imageMobiel} alt="" width="343" height="179" style={{ width: "100%", height: "auto", borderRadius: "12px", marginBottom: "20px" }} />
                  <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0 }}>{voordeel.title}</Heading>
                  {voordeel.steps.map((stap, i) => (
                    <Row key={stap.tekst} style={{ marginTop: i ? "14px" : "18px" }}>
                      <Column style={{ width: "52px", verticalAlign: "top" }}>
                        <Img src={stap.icon} alt="" width="38" height="38" style={{ display: "block" }} />
                      </Column>
                      <Column style={{ verticalAlign: "top" }}>
                        <Text className="d-text" style={{ ...s.body, margin: 0 }}>{stap.tekst}</Text>
                      </Column>
                    </Row>
                  ))}
                  <Text className="d-muted" style={{ ...s.muted, fontSize: "14px", margin: "18px 0 0" }}>{voordeel.note}</Text>
                </Column>
                <Column className="stack abn-desktop" style={{ width: "44%", verticalAlign: "top" }}>
                  <Img src={voordeel.image} alt="" width="259" height="245" style={{ display: "block", width: "100%", height: "auto", borderRadius: "12px" }} />
                </Column>
              </Row>
            </Section>
          )}

          {/* De arrangementen om mee te beginnen */}
          {deals && deals.length > 0 && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              {dealsTitle && <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, ...midden }}>{dealsTitle}</Heading>}
              {dealsNote && <Text className="d-muted" style={{ ...s.muted, margin: "6px 0 20px", ...midden }}>{dealsNote}</Text>}
              <AutomationDealList deals={deals} />
            </Section>
          )}

          {/* Afsluitend blok: liever zelf ontdekken, met de knop naar het hele aanbod */}
          {slot && (
            <AutomationBand top="48px">
              <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, ...midden }}>{slot.title}</Heading>
              <Text className="d-text" style={{ ...s.body, margin: "10px 0 0", ...midden }}>{slot.text}</Text>
              <Section className="m-cta-block" style={{ marginTop: "20px", ...midden }}>
                <PrimaryButton href={slot.button.href}>{slot.button.label}</PrimaryButton>
              </Section>
            </AutomationBand>
          )}

          {/* Witruimte tussen de inhoud en de footer, zodat de band niet tegen de hulpband plakt */}
          <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason={reason} />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
// De teksten komen uit de mail die nu verstuurd wordt. TIJDELIJK: de vier arrangementen zijn een
// greep uit het bestaande aanbod; welke hotels er echt in moeten, horen we nog.
const ALLE_ARRANGEMENTEN = "https://www.vialuxury.com/nl-NL/";

export const abnVoordeelProps = {
  recipientEmail: "sanne.devries@example.com",
  preheader: "Je €40 voordeel van ABN AMRO staat klaar bij ViaLuxury.",
  heading: "De mooiste arrangementen voor jou geselecteerd",
  intro: "Je hebt via ABN AMRO €40 voordeel ontvangen voor ViaLuxury. Een mooie aanleiding om er even tussenuit te gaan.",
  uitleg: {
    image: `${ABN}/hotelervaring.jpg`,
    imageMobiel: `${ABN}/hotelervaring-mobiel.jpg`,
    title: "Jouw volgende hotelervaring begint hier",
    lines: [
      "Bij ViaLuxury vind je hotelarrangementen waarbij niet alleen de overnachting, maar de complete ervaring centraal staat.",
      "Denk aan bijzondere hotels, inclusief uitgebreid dineren, wellness en extra's die van een verblijf écht een minivakantie maken.",
    ],
  },
  voordeel: {
    image: `${ABN}/voordeel.jpg`,
    imageMobiel: `${ABN}/voordeel-mobiel.jpg`,
    title: "Zo gebruik je jouw voordeel",
    steps: [
      { icon: `${ABN}/stap-kies.png`, tekst: "Kies een arrangement dat bij je past" },
      { icon: `${ABN}/stap-code.png`, tekst: "Vul je kortingscode in bij \u201cKortingscode\u201d tijdens het afrekenen" },
      { icon: `${ABN}/stap-korting.png`, tekst: "Je €40 korting wordt direct verrekend" },
    ],
    note: "De code is geldig t/m 31 december 2026, je verblijf mag ook in 2027 vallen. Eén code per boeking.",
  },
  deals: [kurhaus, lauswolt, vanOys, steenenburg],
  dealsTitle: "Vier bijzondere hotels om mee te beginnen",
  dealsNote: "Onze selectie van de populairste arrangementen",
  slot: {
    title: "Liever zelf ontdekken?",
    text: "Van ontspannen aan de kust tot culinair genieten, wellness of een bijzondere minivakantie over de grens. Ontdek alle arrangementen en kies het verblijf dat bij jou past.",
    button: { label: "Bekijk alle arrangementen", href: ALLE_ARRANGEMENTEN },
  },
  reason: "omdat je via ABN AMRO een voordeel voor ViaLuxury hebt ontvangen",
} satisfies Props;

AbnAmro.PreviewProps = abnVoordeelProps;
