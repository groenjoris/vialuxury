import { Column, Container, Heading, Img, Link, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { type AutomationDeal } from "../lib/automationDeals";
import { IconLine, type Pill, PillGrid, PrimaryButton, s, site, TextLink } from "./crm";
import { baseUrl, font, newsletter } from "./theme";

// Bouwstenen van de automationmails voor Klaviyo.
//
// Bewust los van `components/crm.tsx`: die hoort bij de CRM-mails van Joris en mag door dit werk
// niet veranderen. Wat hier staat is dus een eigen kaart en een eigen briefopening, met alleen de
// kleine, onveranderde dingen (tekststijlen `s`, knoppen, PillGrid, IconLine) uit crm.tsx.

const c = newsletter.light;

/** Donkere modus. Eén HTML die in beide standen werkt: de inline stijlen blijven licht en deze
 *  regels zetten ze om zodra de client donker staat (Apple Mail, iOS Mail, Outlook voor Mac).
 *  Daarom overal `!important`: dat wint het van een inline stijl. Gmail en Outlook op Windows
 *  negeren de mediaquery en tonen gewoon de lichte mail, of draaien zelf kleuren om; daar valt
 *  niets aan te sturen. De foto's blijven zoals ze zijn, de oranje knop en de oranje links ook:
 *  die hebben op donker genoeg contrast. Donkergrijze icoontjes (vergrootglas, kalender, klok)
 *  worden omgekeerd, anders vallen ze weg. */
export const automationDarkCss = `
html, body, .d-bg { background-color: #161616 !important; }
/* React Email zet de achtergrond van de body ook op een cel eromheen; zonder deze regel blijft
   die cel wit en zie je witte tekst op wit. */
td[style*="background-color:#FFFFFF"] { background-color: #161616 !important; }
.d-card { background-color: #212121 !important; border-color: #333333 !important; }
.d-band { background-color: #22201C !important; }
.d-warm { background-color: #2A2119 !important; }
.d-circle { background-color: #3A2E23 !important; }
.d-line { border-color: #333333 !important; }
.d-head, .d-head a { color: #FFFFFF !important; }
.d-text, .d-text strong { color: #F2F2F2 !important; }
.d-muted { color: #ABABAB !important; }
.d-badge { background-color: #FFFFFF !important; color: #141414 !important; }
.d-old { color: #FF8585 !important; }
.d-inv img { filter: invert(1) !important; }
/* De regels in het zoekblok komen uit IconLine (crm.tsx) en hebben zelf geen klasse. */
.d-box p { color: #F2F2F2 !important; }
`;

/** Mobiele regels van de automationmails. Twee breekpunten: onder 600 px stapelen de kolommen,
 *  onder 640 px krimpt de prijsrij (op 16 px vraagt die ruim 400 px en valt de knop buiten de
 *  kaart). Zie CLAUDE.md, sectie Automationmails. */
export const automationCss = `
body { margin: 0 !important; padding: 0 !important; }
@media only screen and (max-width: 600px) {
  .stack { display: block !important; width: 100% !important; padding: 0 0 12px !important; }
  /* De tekst van een dealrij houdt zijn ruimte tot de rand. box-sizing is nodig omdat stack
     width:100% zet: zonder dat telt de padding er nog bij op en steekt de cel buiten de kaart. */
  .m-cardtext { padding: 16px 18px 18px !important; box-sizing: border-box !important; }
  /* De foto van een dealrij staat boven de tekst over de volle breedte; padding-top van 56,25 %
     maakt dat vlak 16:9, want een achtergrondfoto heeft zelf geen hoogte. */
  .m-rowphoto { width: 100% !important; height: 0 !important; min-height: 0 !important; padding-top: 56.25% !important; }
  .m-rowphoto-cell { padding: 0 !important; }
  /* Het sfeerbeeld bovenaan is op een telefoon lager, anders vult het het halve scherm. De cel
     telt mee: die bepaalt met zijn regelhoogte de hoogte van het vlak. */
  .m-hero, .m-hero td { height: 150px !important; line-height: 150px !important; }
  /* Twee foto's onder elkaar: de halve hoogte vervalt en de tweede foto valt weg, zodat de kaart
     er op een telefoon hetzelfde uitziet als elke andere dealrij. */
  .m-halfphoto { height: auto !important; }
  .m-hide { display: none !important; }
  /* De vaste kaarthoogte vervalt: de foto staat hier boven de tekst, dus de kaart is hoger. */
  .m-auto-h { height: auto !important; }
  .m-pad { padding-left: 16px !important; padding-right: 16px !important; }
  .m-h1 { font-size: 28px !important; }
  .m-h2 { font-size: 22px !important; }
  /* Op een heel smal scherm (oude iPhone SE, 320 px) is de kopbalk de beperking: logo 201 plus
     Trustpilot 106 plus de marges is 347. Daar worden beide kleiner. */
  .m-logo { width: 160px !important; height: auto !important; }
  .m-trustpilot { width: 85px !important; height: auto !important; }
  /* Gestapelde footer: de 54 px die op desktop onder de quote staat (om de kleine letters op
     gelijke hoogte met de afzenderzin te zetten) is hier een gat. */
  .m-legal { margin-top: 18px !important; }
  /* Keuzeknoppen onder elkaar: overal evenveel ruimte ertussen, en onder de laatste niets. */
  .m-flatrow { margin-top: 0 !important; }
  .m-pill-last { padding-bottom: 0 !important; }
  /* De sterknoppen blijven op een telefoon naast elkaar, met 6 px ertussen. */
  .m-stars { padding-right: 6px !important; }
  .m-stars-last { padding-right: 0 !important; }
  .m-cta-block a { display: block !important; text-align: center !important; }
}
/* De prijsrij houdt op elke telefoonmaat zijn eigen groottes (16 px, prijs 20 px): kleinere letters
   lazen als een andere kaart. De knop staat ook op een telefoon naast de prijs op één rij
   (8-12-2026); hij paste daar eerst niet omdat de prijs en een lange knoptekst ("Check
   beschikbaarheid") niet mochten afbreken. Nu mogen ze dat allebei wel, en zijn de ruimte ernaast
   en de knop zelf iets smaller. */
@media only screen and (max-width: 600px) {
  .m-pricecell { padding-right: 8px !important; }
  .m-badge-cell { display: block !important; padding: 0 0 6px !important; }
  .m-pricetext-cell { display: block !important; }
  .m-badge { font-size: 14px !important; padding: 9px 10px !important; }
  .m-price { white-space: normal !important; }
  .m-cta { white-space: normal !important; text-align: center !important; font-size: 14px !important; padding: 10px 12px !important; }
  /* Een knop van meer dan één woord ("Rond je boeking af") werd anders over drie regels
     afgebroken in een knopje zo breed als het langste woord. Onder 340 px (iPhone SE) gaat de
     minimumbreedte er weer af, want daar moet de prijs ernaast nog op één regel passen. */
  .m-cta-wide { min-width: 104px !important; }
}
@media only screen and (max-width: 339px) {
  .m-cta-wide { min-width: 0 !important; }
}
`;

/** Outlook.com en Outlook op het web volgen `prefers-color-scheme` niet: die draaien in hun
 *  donkere thema zelf kleuren om en zetten dan `data-ogsc` (tekst) of `data-ogsb` (achtergrond)
 *  op wat ze hebben aangepast. Via die haakjes zetten we onze eigen kleuren er alsnog overheen,
 *  zodat die clients niet hun eigen omkering laten zien maar dit ontwerp. Buiten de mediaquery,
 *  want die zien ze niet. In alle andere clients bestaan deze attributen niet, dus daar doet dit
 *  blok niets. */
export const automationOutlookDarkCss = `
[data-ogsb] body, body[data-ogsb], [data-ogsb] .d-bg, .d-bg[data-ogsb] { background-color: #161616 !important; }
[data-ogsb] .d-card, .d-card[data-ogsb] { background-color: #212121 !important; }
[data-ogsb] .d-band, .d-band[data-ogsb] { background-color: #22201C !important; }
[data-ogsb] .d-warm, .d-warm[data-ogsb] { background-color: #2A2119 !important; }
[data-ogsb] .d-circle, .d-circle[data-ogsb] { background-color: #3A2E23 !important; }
[data-ogsb] .d-badge, .d-badge[data-ogsb] { background-color: #FFFFFF !important; }
[data-ogsc] .d-head, .d-head[data-ogsc] { color: #FFFFFF !important; }
[data-ogsc] .d-text, .d-text[data-ogsc], [data-ogsc] .d-text strong { color: #F2F2F2 !important; }
[data-ogsc] .d-muted, .d-muted[data-ogsc] { color: #ABABAB !important; }
[data-ogsc] .d-badge, .d-badge[data-ogsc] { color: #141414 !important; }
[data-ogsc] .d-old, .d-old[data-ogsc] { color: #FF8585 !important; }
[data-ogsc] .d-box p { color: #F2F2F2 !important; }
/* De zwarte kop- en voetbalk moeten zwart blijven: draait Outlook die om, dan valt het witte
   logo weg. Dit zet dezelfde kleur terug. */
[data-ogsb] td[style*="background-color:#141414"], td[style*="background-color:#141414"][data-ogsb] { background-color: #141414 !important; }
`;

/** Kopbalk van de automationmails: het zwarte vlak is zo breed als de mail (626 px), niet zo breed
 *  als het scherm. Eigen versie van `CrmHeader`, zodat de CRM-mails die van hen houden. */
export function AutomationHeader() {
  return (
    <Container style={{ width: "100%", maxWidth: "626px" }}>
      <Section style={{ backgroundColor: c.frame, padding: "20px" }}>
        <Row>
          <Column style={{ verticalAlign: "middle" }}>
            <Img src={`${baseUrl}/images/logo-vialuxury-horizontal.png`} alt="ViaLuxury" width="201" className="m-logo" style={{ height: "auto" }} />
          </Column>
          <Column align="right" style={{ verticalAlign: "middle" }}>
            <Img src={`${baseUrl}/images/mail/trustpilot-16000.png`} alt="Trustpilot 4,5/5, 16.000+ reviews" width="106" height="50" className="m-trustpilot" />
          </Column>
        </Row>
      </Section>
    </Container>
  );
}

/** De donkere regels als mediaquery. Staat alleen in de mails die een donkere versie hebben
 *  (nu alleen winkelmandje 1); de rest blijft licht. */
export const automationDarkMedia = `
@media (prefers-color-scheme: dark) {
${automationDarkCss}
}
`;

/** Band over de hele breedte (beige in de lichte stand). Eigen versie van `BeigeBand`, zodat de
 *  band in de donkere stand mee kan kleuren. */
export function AutomationBand({ children, top = "0" }: { children: React.ReactNode; top?: string }) {
  return (
    <Container style={{ width: "100%", maxWidth: "626px" }}>
      <Section className="d-band m-pad" style={{ backgroundColor: "#F4F1EC", padding: "24px 20px 28px", marginTop: top }}>{children}</Section>
    </Container>
  );
}

/** Briefopening: aanhef en een korte intro. Zonder ondertekening: die laten we voorlopig
 *  helemaal weg (feedback 24-11-2026; "Groetjes Yvette" verviel en er komt voorlopig niets
 *  voor in de plaats). */
export function AutomationLetter({ firstName, children }: { firstName?: string; children: React.ReactNode }) {
  return (
    <>
      <Text className="d-text" style={{ ...s.body, margin: 0 }}>{firstName ? `Beste ${firstName},` : "Beste gast,"}</Text>
      <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>{children}</Text>
    </>
  );
}

// ── Dealkaart ────────────────────────────────────────────────────────────────────────────────
// Elke kaart is op desktop even hoog, want in Klaviyo moet een herhalend blok één hoogte hebben.
// De waarden zijn de hoogste kaart die voorkomt, dus er wordt nooit iets afgesneden; bij een
// kortere kaart valt de ruimte die overblijft tussen de inclusies en de prijsrij: de bovenkant
// staat bovenaan, de prijsrij onderaan. Op mobiel vervalt de hoogte (`m-auto-h`).
export const CARD_HEIGHT_ROW = "425px";
/** Bij de grote kaart staat de hoogte op het tekstblok onder de foto, niet op de kaart zelf: een
 *  vaste hoogte op de kaart verdeelt de overgebleven ruimte over de rijen en zet dan een witte
 *  strook boven de foto. 379 px tekstblok + 315 px foto + 2 px rand = 696 px kaart. */
export const CARD_TEXT_HEIGHT_FEATURED = "379px";
/** Hoogte van het tekstblok binnen de kaart (kaarthoogte minus de padding), zodat de bovenkant
 *  (hotel, dealtitel, inclusies) bovenaan staat en de onderkant (voor wie de prijs geldt en de
 *  prijsrij) onderaan: een mail kan geen meegroeiende kaart hebben, dus de ruimte die overblijft
 *  valt tussen die twee blokken in plaats van eromheen. */
const CARD_TEXT_INNER_ROW = "389px";
const CARD_TEXT_INNER_FEATURED = "343px";
/** Ruimte tussen twee dealkaarten onder elkaar. */
export const cardGap = "24px";

const checkIcon = `${baseUrl}/images/mail/crm/check-groen.png`;
/** Kortingsblokje en knop in de prijsrij: zelfde hoogte en afronding. */
/** De kaartstijl van de website: wit, een lichte rand en een zachte schaduw. Outlook kent
 *  box-shadow niet en toont alleen de rand. */
export const cardStyle = { backgroundColor: "#FFFFFF", border: "1px solid #F0F0F0", borderRadius: "6px", boxShadow: "0 2px 8px 0 rgba(0, 0, 0, 0.08)" };

/** Kop boven een lijst arrangementen of een themablok: `h2`, 24 px serif (op een telefoon 22 px via
 *  `m-h2`). Alleen de titel van de mail is 32 px, zoals de koppenschaal van de site: h1 32, h2 24,
 *  h3 20. */
export const h2Style = { ...s.h1, fontSize: "24px" };

const priceRowBox = { fontSize: "16px", fontWeight: 700, lineHeight: "20px", borderRadius: "6px", color: "#FFFFFF" };

/** Tekstdeel van de kaart, t/m de inclusies. */
/** De hele tekstkolom van een dealkaart is één link naar het arrangement, zodat je overal in de
 *  kaart kunt klikken en niet alleen op de foto of de knop. Daarom staat er binnen deze link geen
 *  tweede link meer: de knop is een opgemaakte span. */
function CardBlockLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} style={{ display: "block", color: "inherit", textDecoration: "none" }}>{children}</Link>;
}

function DealText({ d, allIncludes }: { d: AutomationDeal; /** Alle inclusies tonen in plaats van de eerste vier. */ allIncludes?: boolean }) {
  return (
    <>
      {d.hotelName && (
        <Text className="d-text" style={{ ...s.name, margin: 0 }}>
          {d.hotelName}
            {d.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(d.stars)}</span> : null}
        </Text>
      )}
      {d.place && <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{d.place}</Text>}
      {(d.hotelName || d.place) && <Section className="d-line" style={{ borderTop: "1px solid #E5E5E5", marginTop: "12px", fontSize: "1px", lineHeight: "1px" }}>&nbsp;</Section>}
      {d.packageTitle && <Heading as="h4" className="d-head" style={{ ...s.kop, fontSize: "18px", margin: d.hotelName || d.place ? "10px 0 0" : 0 }}>{d.packageTitle}</Heading>}
      {d.includes && d.includes.length > 0 && (
        <>
          <Text style={{ fontFamily: font.heading, fontWeight: 600, fontSize: "16px", lineHeight: "1.4", color: c.cta, margin: "12px 0 2px" }}>Arrangement</Text>
          {/* Hangende inspringing: een inclusie over twee regels lijnt op de tweede regel uit met
              de tekst erboven en niet met het vinkje. 22 px = vinkje (14) plus de ruimte (8). */}
          {(allIncludes ? d.includes : d.includes.slice(0, 4)).map((inc) => (
            <Text key={inc} className="d-muted" style={{ ...s.muted, margin: "4px 0 0", paddingLeft: "22px", textIndent: "-22px" }}>
              <Img src={checkIcon} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-1px", marginRight: "8px" }} />
                {inc}
            </Text>
          ))}
        </>
      )}
    </>
  );
}

/** Onderkant van de kaart: de gekozen datums, voor wie de prijs geldt en één regel met het
 *  kortingsblokje, de vanafprijs en de knop. Op mobiel krimpt die regel, zodat hij op één regel
 *  blijft en binnen de kaart past. */
function DealPrice({ d, cta }: { d: AutomationDeal; cta: string }) {
  return (
    <>
      {d.lines?.map((l, i) => (
        <Text key={l} className="d-text" style={{ ...s.title, margin: i ? "2px 0 0" : "14px 0 0" }}>{l}</Text>
      ))}
      {d.priceFor && <Text className="d-text" style={{ ...s.name, margin: "14px 0 0" }}>{d.priceFor}</Text>}
      {/* Prijsrij: links het kortingsblokje met de prijs, rechts de knop. Op een telefoon blijft de
          knop naast de prijs staan; daar schuift het kortingsblokje boven de prijs (`m-badge-cell`)
          en mag de tekst van de knop afbreken, zodat de rij ook op 320 px past. */}
      <Row style={{ marginTop: "8px" }}>
        <Column className="m-pricecell" style={{ verticalAlign: "middle" }}>
          <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                {d.discount && (
                  <td className="m-badge-cell" style={{ verticalAlign: "middle", paddingRight: "12px" }}>
                    <span className="m-badge d-badge" style={{ ...priceRowBox, display: "inline-block", whiteSpace: "nowrap", backgroundColor: c.text, fontFamily: font.body, padding: "11px 12px" }}>{d.discount}</span>
                  </td>
                )}
                <td className="m-pricetext-cell" style={{ verticalAlign: "middle" }}>
                  <Text className="m-price d-muted" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "24px", color: c.muted, margin: 0, whiteSpace: "nowrap" }}>
                    Vanaf <span className="m-price-big d-text" style={{ fontSize: "20px", fontWeight: 700, color: c.text }}>{d.price}</span>
                    {d.original && <span className="d-old" style={{ color: "#D32F2F", textDecoration: "line-through", marginLeft: "8px" }}>{d.original}</span>}
                  </Text>
                </td>
              </tr>
            </tbody>
          </table>
        </Column>
        <Column className="m-cta-cell" style={{ verticalAlign: "middle", textAlign: "right", width: "1%" }}>
          <span className={cta.includes(" ") ? "m-cta m-cta-wide" : "m-cta"} style={{ ...priceRowBox, display: "inline-block", backgroundColor: c.cta, fontFamily: font.body, padding: "11px 20px", whiteSpace: "nowrap" }}>{cta}</span>
        </Column>
      </Row>
    </>
  );
}

/** Het tekstblok van een kaart met een vaste hoogte: bovenin DealText, onderin DealPrice. Een
 *  tabel met een vaste hoogte, want percentages werken niet in elke mailclient. Op mobiel vervalt
 *  de hoogte (`m-auto-h`) en staat alles gewoon onder elkaar. */
function CardText({ height, top, bottom }: { height?: string; top: React.ReactNode; bottom?: React.ReactNode }) {
  if (!height) return <>{top}{bottom}</>;
  return (
    <table role="presentation" cellPadding={0} cellSpacing={0} border={0} className="m-auto-h" style={{ width: "100%", height, borderCollapse: "collapse" }}>
      <tbody>
        <tr>
          <td style={{ verticalAlign: "top" }}>{top}</td>
        </tr>
        <tr>
          <td style={{ verticalAlign: "bottom", height: "1px" }}>{bottom}</td>
        </tr>
      </tbody>
    </table>
  );
}

/** Dealrij: foto links over de volle hoogte, tekst rechts. Heeft de deal een tweede foto, dan
 *  staan er twee foto's onder elkaar met 3 px wit ertussen (samen 211 + 212 = 423 px binnen de
 *  rand). Het randje is een witte bovenrand op de tweede foto; een achtergrondfoto loopt niet
 *  door onder een rand. Op mobiel valt de tweede foto weg. */
export function AutomationDealRow({ deal: d, cta, top = "12px" }: { deal: AutomationDeal; cta?: string; top?: string }) {
  const rich = !!d.price || !!d.includes;
  return (
    <Section className={`d-card${rich ? " m-auto-h" : ""}`} style={{ ...cardStyle, marginTop: top, overflow: "hidden", height: rich ? CARD_HEIGHT_ROW : undefined }}>
      <Row>
        {/* De uitgebreide rij heeft twee foto's onder elkaar; de kale kaart (een verblijf met
            datums) houdt er één, zoals in de CRM-mails. */}
        {d.secondImage && rich ? (
          <Column className="stack m-rowphoto-cell" style={{ width: "190px", verticalAlign: "top" }}>
            {/* De twee hoogtes plus de witte scheiding van 6 px zijn samen precies de kaart min de
                randen (209 + 214 = 423), anders bleef er onder de tweede foto een wit randje staan. */}
            {[d.image, d.secondImage].map((src, i) => (
              <Section key={src} className={`m-halfphoto${i ? " m-hide" : ""}`} style={{ height: i ? "214px" : "209px", borderTop: i ? "6px solid #FFFFFF" : undefined, backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center" }}>
                <Link href={d.url} aria-label={d.hotelName ?? cta ?? "Bekijk"} className="m-rowphoto" style={{ display: "block", width: "190px", minHeight: "107px" }} />
              </Section>
            ))}
          </Column>
        ) : (
          <Column className="stack m-rowphoto-cell" style={{ width: "190px", verticalAlign: "top", backgroundImage: `url(${d.image})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <Link href={d.url} aria-label={d.hotelName ?? cta ?? "Bekijk"} className="m-rowphoto" style={{ display: "block", width: "190px", minHeight: "107px" }} />
          </Column>
        )}
        <Column className="stack m-cardtext" style={{ verticalAlign: "top", padding: rich ? "16px 18px 18px" : "16px 18px" }}>
          <CardBlockLink href={d.url}>
          <CardText
            height={rich ? CARD_TEXT_INNER_ROW : undefined}
            top={<DealText d={d} />}
            bottom={d.price ? (
              <DealPrice d={d} cta={cta ?? "Bekijk"} />
            ) : (
              <>
                {d.lines?.map((l, i) => (
                  <Text key={l} style={{ ...s.title, margin: i ? "2px 0 0" : "14px 0 0" }}>{l}</Text>
                ))}
                <Text style={{ fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "1.4", color: c.link, textDecoration: "underline", margin: "12px 0 0" }}>{cta ?? "Bekijk"}</Text>
              </>
            )}
          />
          </CardBlockLink>
        </Column>
      </Row>
    </Section>
  );
}

/** Grote kaart: foto over de hele breedte op 16:9, daaronder de tekst en de prijsrij.
 *  `priceRow={false}`: zonder de prijsrij (het winkelmandje; die staan erboven). */
export function AutomationFeaturedDeal({ deal: d, cta, priceRow = true, allIncludes, top = "12px" }: { deal: AutomationDeal; cta?: string; priceRow?: boolean; /** Alle inclusies tonen in plaats van de eerste vier. */ allIncludes?: boolean; /** Ruimte boven de kaart: 12 px onder een titel (standaard), 0 als er geen titel boven staat. */ top?: string }) {
  const fixed = !!d.price && priceRow && !!d.includes?.length;
  return (
    <Section className="d-card" style={{ ...cardStyle, marginTop: top, overflow: "hidden" }}>
      <Link href={d.url}>
        <Img src={d.image} alt={d.packageTitle ?? d.hotelName ?? ""} width="560" height="315" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover" }} />
      </Link>
      <Section className={fixed ? "m-auto-h" : undefined} style={{ padding: "16px 20px 20px", height: fixed ? CARD_TEXT_HEIGHT_FEATURED : undefined }}>
        <CardBlockLink href={d.url}>
          <CardText
            height={fixed ? CARD_TEXT_INNER_FEATURED : undefined}
            top={<DealText d={d} allIncludes={allIncludes} />}
            bottom={d.price && priceRow ? <DealPrice d={d} cta={cta ?? "Bekijk"} /> : undefined}
          />
        </CardBlockLink>
      </Section>
    </Section>
  );
}

/** Eén groot, de rest als rij. */
export function AutomationDealList({ deals, top }: { deals: AutomationDeal[]; /** Ruimte boven de eerste kaart; standaard 12 px (onder een titel). */ top?: string }) {
  const [first, ...rest] = deals;
  return (
    <>
      {first && <AutomationFeaturedDeal deal={first} top={top} />}
      {rest.map((d, i) => (
        <AutomationDealRow key={d.url} deal={d} top={i ? cardGap : cardGap} />
      ))}
    </>
  );
}

// ── Secties uit de sheet ("Automations in kaart.xlsx", tabblad Secties) ─────────────────────

/** S21 Gastenoordeel: de score met de Trustpilot-sterren en één korte review, als die er is. */
export type GuestRating = {
  average: 3 | 3.5 | 4 | 4.5 | 5;
  label: string;
  /** Maximaal drie korte reviews, zoals in de eerste winkelmandjemail van het CRM. */
  reviews?: { text: string; author: string }[];
};

export function GuestRatingSection({ rating }: { rating: GuestRating }) {
  return (
    <>
      <Img
        src={`${baseUrl}/images/mail/crm/trustpilot-sterren-${String(rating.average).replace(".", "-")}.png`}
        alt={`${String(rating.average).replace(".", ",")} van 5 sterren`}
        width="152"
        height="28"
        style={{ display: "block", width: "152px", height: "28px" }}
      />
      <Text className="d-text" style={{ ...s.body, margin: "6px 0 0" }}>{rating.label}</Text>
      {rating.reviews?.slice(0, 3).map((r) => (
        <Section key={r.author} style={{ marginTop: "22px" }}>
          <Text className="d-head" style={{ fontFamily: font.heading, fontSize: "20px", lineHeight: "1.35", color: c.text, margin: 0 }}>&ldquo;{r.text}&rdquo;</Text>
          <Text className="d-muted" style={{ ...s.muted, margin: "4px 0 0" }}>{r.author}</Text>
        </Section>
      ))}
    </>
  );
}

/** S6 Merksectie. Feedback 24-11-2026 (derde ronde): een merkblok dat vertrouwen opbouwt, met de
 *  toekomstige pay-off als kop. Beige band over de hele breedte met de kop, de merktekst, vier
 *  punten (het laatste met de Trustpilot-ster), de groet en een tekstlink. */
export function BrandSection({ children, greeting, link, top = "40px" }: { children: React.ReactNode; greeting?: string; link?: { href: string; label: string }; top?: string }) {
  /* Compacte versie van het blok "Waarom boeken bij ViaLuxury" op de website: dezelfde punten,
     maar alleen de vette regel zonder de uitleg eronder. Alles staat onder elkaar op één lijn —
     twee kolommen met regels van verschillende lengte naast elkaar oogde rommelig. De
     Trustpilot-regel sluit het blok af, achter een dun lijntje en gedempt, als voetnoot (één los
     groen sterretje las als een score van 1). */
  const punten = [
    "Compleet verzorgd arrangement",
    "Scherpe pakketprijs",
    "Persoonlijk samengesteld",
    "Mensen aan de lijn",
    "Alleen hotels die het waard zijn",
  ];
  return (
    <AutomationBand top={top}>
      <Heading as="h3" className="d-head" style={{ ...s.kop, margin: 0 }}>Zorgvuldig samengestelde hotelervaringen</Heading>
      <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>{children}</Text>
      <Section style={{ marginTop: "12px" }}>
        {punten.map((punt) => (
          <Text key={punt} className="d-text" style={{ ...s.body, fontWeight: 700, margin: "6px 0 0", paddingLeft: "26px", textIndent: "-26px" }}>
            <Img src={checkIcon} alt="" width="16" height="16" style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "10px" }} />
            {punt}
          </Text>
        ))}
      </Section>
      <Section className="d-line" style={{ borderTop: "1px solid #E3DED4", marginTop: "18px", fontSize: "1px", lineHeight: "1px" }}>&nbsp;</Section>
      <Text className="d-muted" style={{ ...s.muted, margin: "14px 0 0" }}>
        <Img src={`${baseUrl}/images/mail/crm/trustpilot-sterren-4-5.png`} alt="4,5 van 5 sterren" width="104" height="19" style={{ display: "inline-block", verticalAlign: "-3px", marginRight: "10px" }} />
        4,5 op Trustpilot, 16.000+ gasten gingen je voor.
      </Text>
      {/* De groet staat op twee regels: "Groetjes," en daaronder "team ViaLuxury". */}
      {greeting && (
        <Text className="d-text" style={{ ...s.body, margin: "16px 0 0" }}>
          {greeting.split("\n").map((regel, i) => (
            <React.Fragment key={regel}>{i > 0 && <br />}{regel}</React.Fragment>
          ))}
        </Text>
      )}
      {link && <TextLink href={link.href}>{link.label}</TextLink>}
    </AutomationBand>
  );
}


/** S16 Reviewsectie: de vraag met daaronder vijf witte knoppen met een cijfer en een ster, en de
 *  uiteinden van de schaal eronder. Opzet van de reviewmail van het CRM (variant "Knop"), hier
 *  nagebouwd met de eigen bouwstenen. Een keuzeblok staat altijd op de beige band. */
export function ReviewSection({ question, note = "Selecteer het gewenste aantal sterren", cta, url, top = "44px" }: { question: string; note?: string; cta: string; url: string; top?: string }) {
  const sep = url.includes("?") ? "&" : "?";
  return (
    <AutomationBand top={top}>
      <Heading as="h3" className="d-head" style={{ ...s.kop, margin: 0 }}>{question}</Heading>
      <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 14px" }}>{note}</Text>
      <Row>
        {[1, 2, 3, 4, 5].map((n) => (
          /* Minstens 30 px tussen twee knoppen, zodat je er niet naast tikt (richtlijn, feedback
             Joris 7-12-2026). Op een telefoon blijven ze naast elkaar (geen `stack`) met 6 px
             ertussen: vijf knoppen onder elkaar was een lange lijst en liet "Slecht" en
             "Uitstekend" eronder zweven, terwijl een rij meteen als schaal van 1 tot 5 leest. */
          <Column key={n} className={`m-stars${n === 5 ? " m-stars-last" : ""}`} style={{ width: "20%", paddingRight: n < 5 ? "30px" : 0 }}>
            <Link
              href={`${url}${sep}rating=${n}`}
              aria-label={`${n} ${n === 1 ? "ster" : "sterren"}`}
              className="d-card"
              style={{ display: "block", backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "6px", padding: "13px 0", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", color: c.text, textAlign: "center", textDecoration: "none" }}
            >
              {n} &#9733;
            </Link>
          </Column>
        ))}
      </Row>
      <Row style={{ marginTop: "6px" }}>
        <Column style={{ width: "50%" }}>
          <Text className="d-muted" style={{ ...s.muted, margin: 0 }}>Slecht</Text>
        </Column>
        <Column style={{ width: "50%", textAlign: "right" }}>
          <Text className="d-muted" style={{ ...s.muted, margin: 0, textAlign: "right" }}>Uitstekend</Text>
        </Column>
      </Row>
      {/* Geen knop maar een tekstlink: de knop concurreerde met de sterren, terwijl we juist een
          klik op een ster willen (feedback Joris 7-12-2026). */}
      <Section style={{ marginTop: "20px" }}>
        <TextLink href={url}>{cta}</TextLink>
      </Section>
    </AutomationBand>
  );
}

/** S3 Seizoensthemasectie: sfeerbeeld, kop en intro van het thema van de maand; de drie
 *  hoteldeals van dat thema staan er los onder. */
export function SeasonSection({ image, title, intro, cta }: { image?: string; title: string; intro: string; cta?: { label: string; href: string } }) {
  return (
    <>
      {/* Feedback 10-12-2026: zonder sfeerbeeld staan de hotelkaarten hoger in de mail. Het beeld
          leidde af en deed weinig. De kop staat dan direct bovenaan de sectie. */}
      {image && <Img src={image} alt="" width="586" height="330" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: "6px" }} />}
      <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: image ? "18px 0 0" : 0 }}>{title}</Heading>
      <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>{intro}</Text>
      {cta && (
        <Section style={{ marginTop: "18px" }}>
          <PrimaryButton href={cta.href}>{cta.label}</PrimaryButton>
        </Section>
      )}
    </>
  );
}

/** S18 Zoekopdracht: zoekterm, datum en personen in een wit, omlijnd blok met de knop. */
export function SearchSection({ searchTerm, arrivalDate, nights, persons, resultsUrl }: { searchTerm?: string; arrivalDate?: string; nights?: number; persons?: number; resultsUrl: string }) {
  /* De zoekopdracht als lijstje: elk veld op een eigen regel met zijn icoontje ervoor, in de
     volgorde van de zoekbalk. Feedback Joris 7-12-2026: de velden stonden naast elkaar als de
     zoekbalk van de site, maar onder elkaar met een icoon leest het in een mail en op een telefoon
     een stuk rustiger. */
  const kamers = persons ? Math.ceil(persons / 2) : 0;
  return (
    <Section className="d-card d-inv d-box" style={{ ...cardStyle, padding: "14px 20px 22px" }}>
      <IconLine icon="magnifier-donker" bold>{searchTerm ?? "Jouw zoekopdracht"}</IconLine>
      {arrivalDate && <IconLine icon="calendar-donker">{arrivalDate}</IconLine>}
      {nights ? <IconLine icon="clock-donker">{nights} {nights === 1 ? "nacht" : "nachten"}</IconLine> : null}
      {persons ? <IconLine icon="users-donker">{kamers} {kamers === 1 ? "kamer" : "kamers"} / {persons} {persons === 1 ? "persoon" : "personen"}</IconLine> : null}
      {/* Op een telefoon staat de knop over de volle breedte (`m-cta-block`). */}
      <Section className="m-cta-block" style={{ marginTop: "20px" }}>
        <PrimaryButton href={resultsUrl}>Bekijk alle resultaten</PrimaryButton>
      </Section>
    </Section>
  );
}

/** S10 Codesectie: de coupon met het bedrag, de code, de geldigheid en de instructie.
 *  De inhoud staat gecentreerd: een coupon is een ding op zichzelf en de enige uitzondering op
 *  "alles links" in de automationmails (afstemming 24-11-2026). */
export function AutomationCodeBlock({ title, code, label = "Jouw persoonlijke code", deadline }: { title?: string; code: string; label?: string; /** Laat hem weg als de geldigheid al in de regel onder het kader staat. */ deadline?: string }) {
  const center = { textAlign: "center" as const };
  return (
    <Section className="d-inv" style={{ width: "100%", border: `2px dashed ${c.cta}`, borderRadius: "8px", padding: "22px 22px 24px", textAlign: "center" }}>
      {title && <Heading as="h3" style={{ ...s.h1, fontWeight: 700, color: c.cta, ...center, margin: "0 0 12px" }}>{title}</Heading>}
      <Text className="d-text" style={{ ...s.title, ...center, margin: 0 }}>{label}</Text>
      <Text style={{ fontFamily: font.heading, fontWeight: 700, fontSize: "20px", lineHeight: "1.3", letterSpacing: "0.02em", color: c.text, margin: "4px 0 0", ...center }} className="d-head">{code}</Text>
      {deadline && (
        <Text className="d-text" style={{ ...s.name, ...center, margin: "14px 0 0" }}>
          <Img src={`${baseUrl}/images/mail/crm/clock-donker.png`} alt="" width="18" height="18" style={{ display: "inline-block", verticalAlign: "-3px", marginRight: "8px" }} />
          Geldig tot en met {deadline}
        </Text>
      )}
      <Text className="d-muted" style={{ ...s.muted, ...center, margin: "2px 0 0" }}>Vul de code in bij het boeken.</Text>
    </Section>
  );
}

/** Keuzeknoppen in een raster van twee, met rechts een chevron zodat ze als knop lezen
 *  (feedback Joris 7-12-2026: de knoppen zagen er niet uit als knoppen). Eigen kopie van
 *  `PillGrid` uit crm.tsx, want die hoort bij de CRM-mails en mag niet veranderen. */
export function AutomationPillGrid({ items }: { items: Pill[] }) {
  const perRow = 2;
  const rows = Array.from({ length: Math.ceil(items.length / perRow) }, (_, i) => items.slice(i * perRow, (i + 1) * perRow));
  return (
    <Section style={{ marginTop: "8px" }}>
      {rows.map((row, ri) => (
        /* Op een telefoon staan de knoppen onder elkaar en zorgt `stack` zelf voor 12 px tussen
           twee knoppen; de 8 px tussen de rijen zou daar bovenop komen, waardoor het gat na elke
           tweede knop groter was (`m-flatrow` haalt hem weg). De laatste rij laat zijn ruimte
           eronder vallen, zodat de afstand tot de rand van de band klopt. */
        <Row key={ri} className={ri ? "m-flatrow" : undefined} style={{ marginTop: "8px" }}>
          {Array.from({ length: perRow }, (_, i) => {
            const t = row[i];
            // Alleen de allerlaatste knop laat zijn ruimte eronder vallen.
            const laatste = ri === rows.length - 1 && (i === perRow - 1 || !row[i + 1]);
            return (
              <Column key={i} className={`stack${laatste ? " m-pill-last" : ""}`} style={{ width: `${100 / perRow}%`, verticalAlign: "top", paddingLeft: i ? "4px" : 0, paddingRight: i < perRow - 1 ? "4px" : 0 }}>
                {t && (
                  <Link href={t.href} className="d-card" style={{ display: "block", backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "4px", padding: "13px 16px", fontFamily: font.body, fontSize: "16px", lineHeight: "20px", color: c.text, textDecoration: "none" }}>
                    <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ width: "100%", borderCollapse: "collapse" }}>
                      <tbody>
                        <tr>
                          <td className="d-text" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "20px", color: c.text }}>
                            {t.icon && <Img src={t.icon} alt="" width="16" height="16" style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "10px" }} />}
                            {t.label}
                          </td>
                          <td className="d-text" style={{ width: "12px", textAlign: "right", fontFamily: font.body, fontSize: "16px", lineHeight: "20px", color: c.text }}>&#8250;</td>
                        </tr>
                      </tbody>
                    </table>
                  </Link>
                )}
              </Column>
            );
          })}
        </Row>
      ))}
    </Section>
  );
}

/** S7 Themasectie: de themaknoppen met de knop "Alle thema's" (zet hem in een BeigeBand).
 *  De tegels en hun landingspagina's komen uit het tabblad Themategels, de keuze volgt de
 *  seizoensthema's van de verzendmaand (tabblad Seizoensthema's). */
/** Een themategel: een foto (16:9), de naam van het thema en een link. */
export type ThemeTile = Pill & { image?: string; note?: string };

/** S7 Themasectie. Feedback 24-11-2026: de thema's zijn beeldend, dus elk thema is een tegel met
 *  een foto, de naam en een link eronder. Zonder foto's valt hij terug op de kale keuzeknoppen. */
export function ThemeSection({ title, note, noteAbove, items, cta = "Bekijk" }: { title: string; note: string; /** De onderregel direct onder de kop zetten in plaats van onder de tegels (feedback Joris 7-12-2026: dan lees je eerst waarom je kiest en dan pas de thema's). */ noteAbove?: boolean; items: ThemeTile[]; cta?: string }) {
  const withImages = items.filter((t) => t.image);
  const perRow = 2;
  const rows = Array.from({ length: Math.ceil(withImages.length / perRow) }, (_, i) => withImages.slice(i * perRow, (i + 1) * perRow));
  return (
    <>
      {/* Met tegels is de themasectie het hoofdblok van de mail en is de kop 32 px; de compacte
          versie met knoppen is een afsluitend keuzeblok, daar past 20 px bij. */}
      {withImages.length === items.length ? (
        <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, marginBottom: noteAbove ? "6px" : "16px" }}>{title}</Heading>
      ) : (
        <Heading as="h3" className="d-head" style={{ ...s.kop, marginBottom: noteAbove ? "4px" : "12px" }}>{title}</Heading>
      )}
      {noteAbove && <Text className="d-muted" style={{ ...s.muted, margin: "0 0 16px" }}>{note}</Text>}
      {withImages.length === items.length ? (
        <Section>
          {rows.map((row, ri) => (
            <Row key={ri} style={{ marginTop: ri ? "16px" : 0 }}>
              {Array.from({ length: perRow }, (_, i) => {
                const t = row[i];
                return (
                  <Column key={i} className="stack" style={{ width: `${100 / perRow}%`, verticalAlign: "top", paddingLeft: i ? "8px" : 0, paddingRight: i < perRow - 1 ? "8px" : 0 }}>
                    {t && (
                      <Section className="d-card" style={{ ...cardStyle, overflow: "hidden" }}>
                        <Link href={t.href}>
                          <Img src={t.image} alt="" width="271" height="152" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover" }} />
                        </Link>
                        <Section style={{ padding: "12px 16px 14px" }}>
                          <Text className="d-text" style={{ ...s.body, fontWeight: 700, color: c.text, margin: 0 }}>{t.label}</Text>
                          {t.note && <Text className="d-muted" style={{ ...s.muted, margin: "2px 0 0" }}>{t.note}</Text>}
                          <Link href={t.href} style={{ display: "inline-block", marginTop: "8px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, color: c.link, textDecoration: "underline" }}>{cta}</Link>
                        </Section>
                      </Section>
                    )}
                  </Column>
                );
              })}
            </Row>
          ))}
        </Section>
      ) : (
        <AutomationPillGrid items={[...items, { label: "Alle thema's", href: "https://vialuxury.com/nl-NL/zoeken" }]} />
      )}
      {!noteAbove && <Text className="d-muted" style={{ ...s.muted, margin: "16px 0 0" }}>{note}</Text>}
    </>
  );
}

export { site };

/** Footer van de automationmails. Opzet zoals in het ontwerp van Joris (afstemming 26-11-2026):
 *  een lichtoranje band met de klantenservice over de hele breedte direct boven de zwarte footer
 *  (bellen en WhatsApp op een regel), en daaronder twee kolommen: links het logo met "Volg ons op",
 *  de social-icoontjes en de afzenderzin, rechts de gastquote "Dit moeten we vaker doen!"
 *  (handgeschreven, Caveat, als afbeelding) op dezelfde hoogte als het logo met daaronder de kleine
 *  letters. Eigen component, zodat de CRM-mails hun eigen footer houden. */
export function AutomationFooter({ recipientEmail, reason }: { recipientEmail: string; reason: string }) {
  const text = { fontFamily: font.body, color: "#FFFFFF", fontSize: "12px", lineHeight: "16px", margin: "0 0 8px" };
  const bold = { ...text, fontWeight: 700 };
  const link = { color: "#FFFFFF", textDecoration: "underline" };
  const serif = { fontFamily: font.heading, fontWeight: 600, fontSize: "20px", lineHeight: "1.3", margin: 0 };
  const body16 = { fontFamily: font.body, fontSize: "16px", lineHeight: "1.45", margin: 0 };
  const orangeLink = { color: c.link, textDecoration: "underline", fontWeight: 700 };

  return (
    <>
      {/* Klantenservice: lichtoranje band over de hele breedte, direct boven de footer */}
      <Container style={{ width: "100%", maxWidth: "626px" }}>
        <Section className="d-warm m-pad" style={{ backgroundColor: "#FFF0E4", padding: "26px 20px 28px" }}>
          <Row>
            <Column style={{ width: "62px", verticalAlign: "middle" }}>
              <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ width: "44px", height: "44px", borderCollapse: "separate" }}>
                <tbody>
                  <tr>
                    <td className="d-circle" style={{ width: "44px", height: "44px", padding: 0, borderRadius: "22px", backgroundColor: "#FFFFFF", textAlign: "center", verticalAlign: "middle" }}>
                      <Img src={`${baseUrl}/images/mail/icon-phone-orange.png`} alt="" width="22" height="22" style={{ display: "block", margin: "0 auto" }} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </Column>
            <Column style={{ verticalAlign: "middle" }}>
              <Heading as="h3" className="d-head" style={{ ...serif, color: c.heading }}>Hulp nodig?</Heading>
              {/* Bellen en WhatsApp elk op een eigen regel */}
              <Text className="d-text" style={{ ...body16, color: c.text, marginTop: "2px" }}>
                Bel <Link href="tel:+31207052222" style={orangeLink}>+31 20 705 2222</Link>
              </Text>
              <Text className="d-text" style={{ ...body16, color: c.text, marginTop: "2px" }}>
                WhatsApp <Link href="https://wa.me/31208088809" style={orangeLink}>+31 20 808 8809</Link>
              </Text>
              <Text className="d-muted" style={{ ...body16, color: c.muted, marginTop: "2px" }}>Bereikbaar ma t/m vr 8:00 – 18:00</Text>
            </Column>
          </Row>
        </Section>
      </Container>

      <Container style={{ width: "100%", maxWidth: "626px" }}>
        <Section className="m-pad" style={{ backgroundColor: c.frame, padding: "32px 20px" }}>
            <Row>
              <Column className="stack m-center" style={{ width: "50%", verticalAlign: "top", paddingRight: "24px" }}>
                <Img src={`${baseUrl}/images/logo-vialuxury-horizontal.png`} alt="ViaLuxury" width="201" className="m-mx-auto" style={{ height: "auto" }} />
                <Text className="m-center" style={{ ...bold, margin: "22px 0 10px" }}>Volg ons op</Text>
                <Link href="https://www.instagram.com/vialuxury">
                  <Img src={`${baseUrl}/images/mail/icon-instagram.png`} alt="Instagram" width="19" height="19" style={{ display: "inline", marginRight: "10px" }} />
                </Link>
                <Link href="https://www.facebook.com/vialuxury">
                  <Img src={`${baseUrl}/images/mail/icon-facebook.png`} alt="Facebook" width="19" height="19" style={{ display: "inline" }} />
                </Link>
                <Text className="m-center m-small" style={{ ...text, margin: "26px 0 0" }}>
                  Je ontvangt deze e-mail op <strong>{recipientEmail}</strong> {reason}.
                </Text>
              </Column>
              {/* Rechts: de gastquote bovenaan, op dezelfde hoogte als het logo, met daaronder de kleine letters */}
              <Column className="stack m-center m-mt" style={{ width: "50%", verticalAlign: "top" }}>
                <Img src={`${baseUrl}/images/mail/crm/gastquote-wit.png`} alt="“Dit moeten we vaker doen!”" width="253" height="23" className="m-mx-auto" style={{ display: "block", width: "253px", maxWidth: "100%", height: "auto" }} />
                <Text className="m-center m-small m-legal" style={{ ...text, margin: "20px 0 8px" }}>Prijswijzigingen en/of zetfouten voorbehouden.</Text>
                <Text className="m-center m-small" style={text}>Copyright © ViaLuxury, All Rights Reserved</Text>
                <Text className="m-center m-small" style={text}>Liever geen updates meer? Ontvang onze nieuwsbrief minder vaak, of helemaal niet meer.</Text>
                <Text className="m-center m-small" style={{ ...text, margin: 0 }}>
                  <Link href="https://vialuxury.nl" style={link}>Wijzig e-mailvoorkeuren</Link> |{" "}
                  <Link href="https://vialuxury.nl" style={link}>Uitschrijven</Link> |{" "}
                  <Link href="https://vialuxury.nl" style={link}>Webversie</Link>
                </Text>
              </Column>
            </Row>
        </Section>
      </Container>
    </>
  );
}
