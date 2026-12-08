import { Body, Column, Container, Head, Html, Img, Link, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import CrmFooter from "../components/CrmFooter";
import CrmHeader from "../components/CrmHeader";
import { BeigeBand, CampaignOpening, commercieelCss, crmCss, FeaturedDeal, Letter, TextLink, type OpeningVariant, type Pill, type RowDeal, s, site } from "../components/crm";
import { baseUrl, font, newsletter } from "../components/theme";

// Commerciële mail 2: Dedicated hotel. De hele mail gaat over één hotel. Hij opent met een sfeerbeeld
// van de streek (de Veluwe) met daarin kort wat de actie is ("2 nachten op de Veluwe voor €319") en een knop:
// daar wordt de eerste interesse gewekt, boven de vouw, en daar wordt vaak op geklikt. Drie varianten
// van die opening, dezelfde als de Content-mail (`CampaignOpening`: Native, Header-titel,
// Titel op foto; die laatste met een ronde sticker met de korting). Daarna de brief (aanhef, een korte,
// krachtige alinea met het aanbod vet), de tekstlink "Boek deze hoteldeal" en het arrangement op de
// verticale dealkaart met ALLE inclusies (dat kunnen er acht tot tien zijn). Onder de kaart een beige
// band met knoppen naar het andere aanbod van dit hotel (1 nacht, 3 nachten). Geen "Snel zoeken".
// Onderwerp: "Ons beste hotelarrangement van de maand"

type Props = {
  /** Opzet van de opening (schakelaar in de preview). */
  variant?: OpeningVariant;
  /** Mobiele versie: kortere knop in de prijsrij van de kaart, anders past de rij niet. */
  mobile?: boolean;
  recipientEmail: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  /** Headerbeeld van het hotel. */
  hero: string;
  heroAlt: string;
  /** De actie in het kort, in de opening. */
  title: string;
  /** Eerste zin van de brief, tot aan het aanbod. */
  lead: string;
  /** Het aanbod, vet in de brief. */
  offer: string;
  /** De rest van de alinea: waarom dit hotel. */
  pitch: string;
  deal: RowDeal;
  /** Foto van dit hotel per inclusie die we in beeld kunnen brengen. De mail toont er maximaal
   *  drie, in de volgorde hieronder, en alleen die in dit arrangement zitten. */
  highlightImages?: Partial<Record<HighlightKey, string>>;
  /** Het andere aanbod van dit hotel, als knoppen onder de kaart. */
  others: Pill[];
};

/** De inclusies die we in beeld brengen, in de volgorde waarin ze voorgaan. Nooit meer dan drie in
 *  de mail: wat er niet in het arrangement zit valt af, en van wat overblijft tellen de eerste drie. */
const HIGHLIGHTS = [
  { key: "kamerupgrade", label: "Kamerupgrade", woorden: ["kamerupgrade", "upgrade"] },
  { key: "diner", label: "3-Gangendiner", woorden: ["gangendiner", "gangen diner", "diner"] },
  { key: "wellness", label: "Wellness", woorden: ["wellness", "spa", "sauna", "zwembad", "hottub", "hot tub"] },
  { key: "late-check-out", label: "Late check-out", woorden: ["late check-out", "late check out", "late checkout"] },
  { key: "parkeren", label: "Gratis parkeren", woorden: ["parkeren", "parking"] },
] as const;

export type HighlightKey = (typeof HIGHLIGHTS)[number]["key"];

/** Zoekt per inclusie van het arrangement op of we er een foto voor hebben. Het diner neemt het
 *  aantal gangen over uit de inclusie zelf (3-, 4- of 5-gangendiner). */
function kiesHighlights(includes: string[] | undefined, images: Partial<Record<HighlightKey, string>> | undefined) {
  if (!includes || !images) return [];
  const gevonden: { image: string; label: string }[] = [];
  for (const h of HIGHLIGHTS) {
    const image = images[h.key];
    if (!image) continue;
    const inclusie = includes.find((i) => h.woorden.some((w) => i.toLowerCase().includes(w)));
    if (!inclusie) continue;
    const gangen = h.key === "diner" ? inclusie.match(/(\d)[- ]?gangen/i) : null;
    gevonden.push({ image, label: gangen ? `${gangen[1]}-Gangendiner` : h.label });
    if (gevonden.length === 3) break;
  }
  return gevonden;
}

export default function CommercieelDedicatedHotel({ variant = "native", mobile, recipientEmail, firstName, hero, heroAlt, title, lead, offer, pitch, deal, highlightImages, others }: Props) {
  const c = newsletter.light;
  const highlights = kiesHighlights(deal.includes, highlightImages);
  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{crmCss + commercieelCss}</style>
      </Head>
      <Preview>2 nachten voor 2 personen op de Veluwe, inclusief diner.</Preview>
      <Body style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <CrmHeader pad={32} title={variant === "header-titel" ? title : undefined} />
        {/* Opening over de hele breedte van de mail, buiten de <Container> */}
        <CampaignOpening variant={variant} hero={hero} heroAlt={heroAlt} heroPosition="center 85%" title={title} cta="Bekijk aanbieding" href={deal.url} sticker={deal.discount ? { big: deal.discount, small: "korting" } : undefined} />
        <Container style={{ width: "100%", maxWidth: "626px" }}>

          {/* Brief: aanhef, het aanbod (vet) met één zin over het hotel */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Letter firstName={firstName}>
              {lead} <strong>{offer}</strong> {pitch}
            </Letter>

            {/* Onder het bericht een tekstlink, geen tweede knop (de knop staat al in de opening en in de kaart) */}
            <Section style={{ marginTop: "6px" }}>
              <TextLink href={deal.url}>Boek deze hoteldeal</TextLink>
            </Section>
          </Section>

          {/* Het arrangement op de verticale kaart, met alle inclusies */}
          <Section className="m-pad" style={{ padding: "20px 32px 0" }}>
            <FeaturedDeal allIncludes deal={deal} cta={mobile ? "Bekijk" : "Bekijk aanbieding"} />
          </Section>

          {/* Drie inclusies in beeld, onder de kaart: de subtitel van 20 px en daaronder drie foto's
              op 16:9 naast elkaar met het woord eronder in de bodytekst. Ook op een telefoon blijven
              ze naast elkaar (drie smalle foto's lezen daar nog prima). */}
          {highlights && highlights.length > 0 && (
            <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
              <Text style={s.kop}>Inbegrepen in dit arrangement</Text>
              <Section style={{ marginTop: "12px" }}>
                {/* Vaste kolombreedte, anders maakt een langer woord onder een foto die kolom
                    breder en worden de foto's op een telefoon ongelijk. */}
                <Row style={{ tableLayout: "fixed", width: "100%" }}>
                  {highlights.map((h, i) => (
                    // Elke kolom draagt evenveel padding (12 px), zodat de drie foto's precies even
                    // breed en dus even hoog zijn: buitenste kolommen 12 px aan de binnenkant, de
                    // middelste 6 px aan weerszijden.
                    <Column key={h.image} style={{ width: "33.33%", verticalAlign: "top", paddingLeft: i === 0 ? 0 : i === highlights.length - 1 ? "12px" : "6px", paddingRight: i === highlights.length - 1 ? 0 : i === 0 ? "12px" : "6px" }}>
                      <Img src={h.image} alt={h.label} width="179" height="101" style={{ display: "block", width: "100%", height: "auto", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: "6px" }} />
                      <Text style={{ ...s.name, margin: "8px 0 0" }}>{h.label}</Text>
                    </Column>
                  ))}
                </Row>
              </Section>
            </Section>
          )}
        </Container>

        {/* Het andere aanbod van dit hotel: witte knoppen op een beige band over de hele breedte */}
        <BeigeBand top="40px">
          <Text style={s.kop}>Meer van {deal.hotelName}</Text>
          <Text style={{ ...s.body, margin: "2px 0 0" }}>Liever korter of juist langer weg?</Text>
          {/* Knoppen zo breed als hun tekst (niet over de hele breedte, anders lijken het geen knoppen),
              met een chevron rechts van de tekst zodat ze klikbaar ogen */}
          <div style={{ marginTop: "8px" }}>
            {others.map((o) => (
              <Link key={o.href} href={o.href} style={{ display: "inline-block", margin: "8px 8px 0 0", backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "4px", padding: "13px 16px", fontFamily: font.body, fontSize: "16px", lineHeight: "20px", color: c.text, textDecoration: "none" }}>
                {o.label}
                <span style={{ marginLeft: "12px", fontSize: "20px", lineHeight: "20px", color: c.muted }}>›</span>
              </Link>
            ))}
          </div>
        </BeigeBand>

        <CrmFooter recipientEmail={recipientEmail} reason="omdat je je hebt aangemeld voor onze nieuwsbrief" help={2} helpStacked quote />
      </Body>
    </Html>
  );
}

const asset = (id: string) => `https://asset.vialuxury.com/assets/${id}?key=card`;
const dealUrl = (permalink: string) => `${site}/first-release/deal/${permalink}`;

// Voorbeelddata: Veluwe Hotel Stakenberg staat niet in deals.json; dit zijn de arrangementen van het
// vergelijkbare Veluwe Hotel de Beyaerd (echte prijzen, inclusies en foto's, links naar de R1-dealpagina).
CommercieelDedicatedHotel.PreviewProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  // Sfeerfoto van de Veluwe (aangeleverd, map "email content"); het hert staat onderin, dus de uitsnede ligt laag
  hero: `${baseUrl}/images/mail/commercieel/veluwe.jpg`,
  heroAlt: "Burlend edelhert tussen de dennen op de Veluwe",
  title: "2 nachten op de Veluwe voor €319",
  lead: "Dit is ons beste hotelarrangement van de maand:",
  offer: "2 nachten voor 2 personen op de Veluwe, inclusief diner, voor €319.",
  pitch: "Bij Veluwe Hotel de Beyaerd stap je vanuit je kamer zo het bos in en schuif je 's avonds aan voor een 3-gangendiner.",
  deal: {
    hotelName: "Veluwe Hotel de Beyaerd",
    stars: 4,
    place: "Hulshorst",
    packageTitle: "Een oase van rust en ontspanning midden in de Veluwse natuur",
    image: asset("1503e7ca-fe15-40c8-82dd-4a705dea1254"),
    url: dealUrl("veluwe-hotel-de-beyaerd-een-oase-van-rust-en-ontspanning-midden-in-de-veluwse-natuur-incl-diner"),
    includes: ["2 x Overnachting", "Kamerupgrade naar Relax Room (o.b.v.b.)", "Dagelijks ontbijt", "3-Gangendiner (aankomstdag)", "Gebruik buitenzwembad (seizoensgebonden)", "Early check-in vanaf 12:00 uur (o.b.v.b.)", "Late check-out tot 14:00 (o.b.v.b.)"],
    discount: "-29%",
    price: "€319",
    original: "€449",
    priceFor: "2 personen, 2 nachten",
  },
  // Foto's van dit hotel per inclusie; de mail kiest er zelf maximaal drie uit op wat in het
  // arrangement zit (hier: kamerupgrade, 3-gangendiner en het buitenzwembad als wellness).
  highlightImages: {
    kamerupgrade: asset("5a1cd0b3-87ad-4db8-ae4b-1743e935c3ea"),
    diner: asset("e6964b7a-5962-4a52-8542-41d13722d54b"),
    wellness: asset("c1f06fca-c0a8-4d46-8ab9-4e879db87513"),
    "late-check-out": asset("fb2d11b7-1881-40cb-98f4-28a384b8c3f6"),
    parkeren: asset("1503e7ca-fe15-40c8-82dd-4a705dea1254"),
  },
  others: [
    { label: "1 nacht met wellness, vanaf €194", href: dealUrl("veluwe-hotel-de-beyaerd-kom-tot-rust-op-de-veluwe-incl-dag-wellness-bij-de-zwaluwhoeve") },
    { label: "3 nachten met diner, vanaf €444", href: dealUrl("veluwe-hotel-de-beyaerd-4-daags-verblijf-in-een-natuurparadijs-op-de-veluwe-incl-diner") },
  ],
} satisfies Props;
