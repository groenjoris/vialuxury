import { Body, Column, Container, Head, Heading, Html, Img, Link, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, s, site } from "../components/crm";
import {
  AutomationBand,
  AutomationFooter,
  AutomationHeader,
  automationCss,
  cardGap,
  cardStyle,
  h2Style,
  type ThemeTile,
} from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
import { carltonBeach, lauswolt, steenenburg } from "../lib/automationDeals";
import { baseUrl, font, newsletter } from "../components/theme";

// Opvolgflow na de KPN Attentkalender (briefing Anoeska 14-12-2026). De ontvanger haalde op dag 2
// van de kalender een code voor €40 korting op en kwam via de knop "Naar ViaLuxury" binnen. Hij of
// zij kent ViaLuxury nog niet, dus elke mail bouwt eerst herkenning en vertrouwen op en verkoopt
// pas daarna.
// Merkafspraak uit de briefing: geen KPN in de onderwerpregel of de preheader, en geen link naar de
// MijnKPN app. De herkenning zit in de eerste zin van de mail. In de tekst mag je wel naar de app
// verwijzen, zonder link.
// Eén component voor de hele flow, net als bij de andere automationflows; de secties staan per mail
// aan of uit:
//   S1 Header (logo) → sfeerbeeld → samenwerkingslogo → Kop → Intro → stappenblok → tekstblokken → hoofdknop →
//   S7 Themasectie op de beige band → servicestrook → S13 Footer.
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
  /** Het samenwerkingslogo ViaLuxury × kpn, direct onder het sfeerbeeld. */
  lockup?: boolean;
  heading: string;
  intro: string;
  stappen?: Stappen;
  blokken?: TextBlok[];
  themeSection?: { title: string; note?: string; items: ThemeTile[]; cta?: { label: string; href: string } };
  /** S4 Hoteldeals: de arrangementen als dealrij, met een knop eronder. */
  dealSection?: { title: string; deals: AutomationDeal[]; cta?: { label: string; href: string } };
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
        <Row key={i} style={{ marginTop: i ? "20px" : "16px" }}>
          <Column style={{ width: "42px", verticalAlign: "top" }}>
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

/** Een thema als liggende rij: de foto links, de naam, de prijsregel en de link rechts. Dezelfde
 *  opzet als de dealrij in de andere mails, dus op een telefoon schuift de foto boven de tekst. */
function ThemeRow({ item, top }: { item: ThemeTile; top: string }) {
  return (
    <Section className="d-card" style={{ ...cardStyle, marginTop: top, overflow: "hidden" }}>
      <Row>
        {/* De foto is de halve rij: 293 px van de 586 px binnen de band. */}
        <Column className="stack m-rowphoto-cell" style={{ width: "293px", verticalAlign: "top", backgroundImage: `url(${item.image})`, backgroundSize: "cover", backgroundPosition: "center" }}>
          <Link href={item.href} aria-label={item.label} className="m-rowphoto" style={{ display: "block", width: "293px", minHeight: "165px" }} />
        </Column>
        <Column className="stack m-cardtext" style={{ verticalAlign: "top", padding: "16px 18px" }}>
          <Link href={item.href} style={{ display: "block", color: "inherit", textDecoration: "none" }}>
            {/* De tekstkolom is even hoog als de foto min de marges (165 - 32), zodat "Bekijk"
                onderaan de rij uitlijnt. Op een telefoon vervalt die hoogte (`m-auto-h`). */}
            <table role="presentation" cellPadding={0} cellSpacing={0} border={0} className="m-auto-h" style={{ width: "100%", height: "133px", borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={{ verticalAlign: "top" }}>
                    <Text className="d-text" style={{ ...s.name, margin: 0 }}>{item.label}</Text>
                    {item.note && <Text className="d-muted" style={{ ...s.muted, margin: "4px 0 0" }}>{item.note}</Text>}
                  </td>
                </tr>
                <tr>
                  <td style={{ verticalAlign: "bottom", height: "1px" }}>
                    <Text style={{ fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "1.4", color: c.link, textDecoration: "underline", margin: "12px 0 0" }}>Bekijk</Text>
                  </td>
                </tr>
              </tbody>
            </table>
          </Link>
        </Column>
      </Row>
    </Section>
  );
}

/** Dealrij zoals op de site: de foto links over de halve breedte, rechts de titel van het
 *  arrangement, het hotel met sterren, de inclusies met een vinkje en onderaan de prijsrij met
 *  het kortingsblokje, de oude prijs, de nieuwe prijs en de knop. Eigen versie voor deze flow:
 *  `AutomationDealRow` zet de hotelnaam bovenaan en heeft de kop "Arrangement" boven de
 *  inclusies, en die mails mogen hier niet door veranderen. */
/** De prijs met de €40 van de code eraf, uit de vanafprijs van het arrangement. */
function metCode(prijs?: string) {
  const bedrag = Number((prijs ?? "").replace(/[^0-9]/g, ""));
  return bedrag ? `€${bedrag - 40}` : prijs;
}

function KpnDealRow({ deal: d, top }: { deal: AutomationDeal; top?: string }) {
  const check = `${baseUrl}/images/mail/check.png`;
  return (
    <Section className="d-card" style={{ ...cardStyle, marginTop: top, overflow: "hidden" }}>
      <Row>
        <Column className="stack m-rowphoto-cell" style={{ width: "293px", verticalAlign: "top", backgroundImage: `url(${d.image})`, backgroundSize: "cover", backgroundPosition: "center" }}>
          <Link href={d.url} aria-label={d.hotelName ?? "Bekijk"} className="m-rowphoto" style={{ display: "block", width: "293px", minHeight: "165px" }} />
        </Column>
        <Column className="stack m-cardtext" style={{ verticalAlign: "top", padding: "16px 18px 18px" }}>
          <Link href={d.url} style={{ display: "block", color: "inherit", textDecoration: "none" }}>
            <Heading as="h3" className="d-head" style={{ ...s.kop, fontSize: "18px", margin: 0 }}>{d.packageTitle}</Heading>
            {d.hotelName && (
              <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>
                {d.hotelName}
                {d.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(d.stars)}</span> : null}
              </Text>
            )}
            {d.includes?.slice(0, 3).map((inc) => (
              <Text key={inc} className="d-text" style={{ ...s.body, margin: "6px 0 0", paddingLeft: "22px", textIndent: "-22px" }}>
                <Img src={check} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-1px", marginRight: "8px" }} />
                {inc}
              </Text>
            ))}
            {/* Prijsblok: eerst de gewone prijs met het kortingsblokje, dan de regel die laat zien
                dat de €40 van de code er nog af gaat, en daaronder wat je dan betaalt. */}
            <Row style={{ marginTop: "16px" }}>
              <Column style={{ verticalAlign: "middle" }}>
                <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ borderCollapse: "collapse" }}>
                  <tbody>
                    <tr>
                      {d.discount && (
                        <td className="m-badge-cell" style={{ verticalAlign: "middle", paddingRight: "12px" }}>
                          <span className="m-badge d-badge" style={{ display: "inline-block", whiteSpace: "nowrap", backgroundColor: c.text, color: "#FFFFFF", borderRadius: "6px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "9px 12px" }}>{d.discount}</span>
                        </td>
                      )}
                      <td style={{ verticalAlign: "middle" }}>
                        <Text className="d-text" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "24px", color: c.text, margin: 0, whiteSpace: "nowrap" }}>
                          {d.original && <span className="d-old" style={{ color: "#D32F2F", textDecoration: "line-through", marginRight: "10px" }}>{d.original}</span>}
                          Vanaf <span style={{ fontWeight: 700 }}>{d.price}</span>
                        </Text>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Column>
            </Row>
            <Section className="d-band" style={{ backgroundColor: "#F4F1EC", borderRadius: "6px", padding: "10px 12px", marginTop: "10px" }}>
              <Row>
                <Column style={{ verticalAlign: "middle" }}>
                  <Text className="d-text" style={{ ...s.name, margin: 0 }}>Extra korting</Text>
                </Column>
                <Column align="right" style={{ verticalAlign: "middle", width: "1%" }}>
                  <Text className="d-text" style={{ ...s.name, margin: 0, whiteSpace: "nowrap" }}>&minus; €40</Text>
                </Column>
              </Row>
            </Section>
            <Row style={{ marginTop: "12px" }}>
              <Column className="m-pricecell" style={{ verticalAlign: "middle" }}>
                <Text className="d-text" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "24px", color: c.text, margin: 0, whiteSpace: "nowrap" }}>
                  Nu vanaf <span className="m-price-big" style={{ fontSize: "20px", fontWeight: 700 }}>{metCode(d.price)}</span>
                </Text>
              </Column>
              <Column className="m-cta-cell" style={{ verticalAlign: "middle", textAlign: "right", width: "1%" }}>
                <span className="m-cta" style={{ display: "inline-block", backgroundColor: c.cta, color: "#FFFFFF", borderRadius: "6px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "11px 20px", whiteSpace: "nowrap" }}>Bekijk &#8250;</span>
              </Column>
            </Row>
          </Link>
        </Column>
      </Row>
    </Section>
  );
}

export default function KpnAdvent({ recipientEmail, preheader, hero, lockup, heading, intro, stappen, blokken, themeSection, dealSection, cta, service }: Props) {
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
          {/* Hoofdbeeld: de drie thema's naast elkaar (wellness, kamer aan zee en culinair), in de
              verhouding van het beeld zelf (1252 bij 414), dus zonder bijsnijden. */}
          {hero && (
            <>
              {/* Lucht tussen de zwarte kopbalk en het beeld */}
              <Section style={{ height: "24px", lineHeight: "24px", fontSize: 0 }}>&nbsp;</Section>
              <Img src={hero} alt="" width="626" height="207" style={{ display: "block", width: "100%", height: "auto" }} />
            </>
          )}

          {/* Samenwerkingslogo onder het beeld: ViaLuxury × kpn. Dat mag wel in de mail zelf, de
              merkafspraak gaat over de onderwerpregel en de preheader. */}
          {lockup && (
            <Section className="m-pad" style={{ padding: "24px 20px 0", textAlign: "center" }}>
              <Img src={`${baseUrl}/images/mail/kpn/vialuxury-x-kpn.png`} alt="ViaLuxury × kpn" width="300" height="32" style={{ display: "inline-block", width: "300px", maxWidth: "100%", height: "auto" }} />
            </Section>
          )}

          {/* Kop en intro. Geen aanhef: we weten de naam van deze ontvanger niet. Staat het
              samenwerkingslogo erboven, dan hoort de kop daar dicht tegenaan. */}
          <Section className="m-pad" style={{ padding: lockup ? "20px 20px 0" : "32px 20px 0" }}>
            <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>
            <Text className="d-text" style={{ ...s.body, margin: "16px 0 0" }}>{intro}</Text>
          </Section>

          {/* De hoofdknop staat direct onder de intro, boven de uitleg */}
          {cta && (
            <Section className="m-pad" style={{ padding: "24px 20px 0" }}>
              <PrimaryButton href={cta.href}>{cta.label}</PrimaryButton>
            </Section>
          )}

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

          {/* S4 Hoteldeals: de arrangementen als dealrij, zoals op de site en in de andere mails */}
          {dealSection && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              <Heading as="h2" className="m-h2 d-head" style={h2Style}>{dealSection.title}</Heading>
              {dealSection.deals.map((d, i) => (
                <KpnDealRow key={d.url} deal={d} top={i ? cardGap : "12px"} />
              ))}
              {dealSection.cta && (
                <Section style={{ marginTop: "24px" }}>
                  <PrimaryButton href={dealSection.cta.href}>{dealSection.cta.label}</PrimaryButton>
                </Section>
              )}
            </Section>
          )}

        </Container>

        {/* S7 Themasectie: de thema's als tegels op de beige band */}
        {themeSection && (
          <AutomationBand top="48px">
            <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, marginBottom: "16px" }}>{themeSection.title}</Heading>
            {themeSection.items.map((item, i) => (
              <ThemeRow key={item.href} item={item} top={i ? "16px" : "0"} />
            ))}
            {themeSection.note && <Text className="d-muted" style={{ ...s.muted, margin: "16px 0 0" }}>{themeSection.note}</Text>}
            {themeSection.cta && (
              <Section style={{ marginTop: "20px" }}>
                <PrimaryButton href={themeSection.cta.href}>{themeSection.cta.label}</PrimaryButton>
              </Section>
            )}
          </AutomationBand>
        )}

        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Vaste servicestrook: geldigheid van de code en waar je hem terugvindt */}
          {service && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <Text className="d-muted" style={{ ...s.muted, margin: 0 }}>{service}</Text>
            </Section>
          )}
          {/* Witruimte tussen de inhoud en de footer. Eindigt de mail op de beige band, dan
              vervalt hij en sluit die band aan op het klantenserviceblok, net als in de andere
              mails. Met de servicestrook eronder is het 32 px, evenveel als erboven. */}
          {(service || !themeSection) && (
            <Section style={{ height: service ? "32px" : "44px", lineHeight: service ? "32px" : "44px", fontSize: 0 }}>&nbsp;</Section>
          )}
        </Container>
        <AutomationFooter recipientEmail={recipientEmail} reason="omdat je je via de actie van KPN hebt aangemeld voor de nieuwsbrief van ViaLuxury" />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
const theme = (path: string) => `https://vialuxury.com/nl-NL/zoeken?theme=${path}`;

/** De servicestrook uit de briefing. Staat bewust niet in N1 (15-12-2026): daar legt het blok
 *  "Waar vind je je code?" hetzelfde al uit. Blijft klaarstaan voor de volgende mails. */
export const SERVICE = "Je €40 code is geldig t/m 10 januari. Code kwijt? Kijk in de MijnKPN app bij de Attentkalender, dag 2, of in je mailbox.";

/** De drie thema's uit de briefing, nu als arrangement: wellness, kust en bourgondisch. In de
 *  kaart staat boven de prijsregel wat je met je code betaalt, zodat €40 tastbaar wordt. De
 *  hotels van de actie (onder andere Ter Zand bij de kust) volgen nog. */
const arrangementen: AutomationDeal[] = [lauswolt, carltonBeach, steenenburg];

export const n1Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Kies je arrangement en boek met je code. Geldig t/m 10 januari.",
  hero: `${baseUrl}/images/mail/kpn/n1-hero.jpg`,
  lockup: true,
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
  cta: { label: "Bekijk de arrangementen", href: `${site}/first-release/search` },
  dealSection: {
    title: "Waar heb jij zin in?",
    deals: arrangementen,
    cta: { label: "Bekijk alle arrangementen", href: `${site}/first-release/search` },
  },
} satisfies Props;

KpnAdvent.PreviewProps = n1Props;
