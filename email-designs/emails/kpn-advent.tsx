import { Body, Column, Container, Head, Heading, Html, Img, Link, Preview, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { PrimaryButton, TextLink, s, site } from "../components/crm";
import {
  AutomationBand,
  AutomationHeader,
  automationCss,
  cardGap,
  cardStyle,
  h2Style,
  type ThemeTile,
} from "../components/automation";
import { type AutomationDeal } from "../lib/automationDeals";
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

/** Eigen regels van deze flow, naast die van de automationmails: het sfeerbeeld bovenaan houdt op
 *  een telefoon dezelfde verhouding als op een computer (626 bij 280). Een vaste hoogte kan niet,
 *  want de breedte verschilt per toestel; padding van 44,7 % van de breedte doet hetzelfde. */
const kpnCss = `
@media only screen and (max-width: 600px) {
  .m-hero { height: auto !important; }
  /* De tweede dag staat onder de eerste: het lijntje gaat van links naar boven. De kolommen
     houden hun ruimte tot de rand, want de regel voor stack haalt de padding weg. */
  .m-dagkolom { border-left: 0 !important; border-top: 1px solid #F0F0F0 !important; }
  .m-dagpad { padding: 18px 20px !important; box-sizing: border-box !important; }
  .m-dealfoto { height: auto !important; }
  .m-dealfoto td { height: 0 !important; line-height: 0 !important; padding-top: 54.6% !important; }
  .m-dealpad { padding: 18px 18px 20px !important; box-sizing: border-box !important; }
  .m-weg { display: none !important; }
  .m-pil { padding: 16px 20px !important; }
  .m-tekstlinks { padding-top: 18px !important; }
  .m-footgap { padding-top: 24px !important; }
  .m-hero td { height: 0 !important; line-height: 0 !important; padding-top: 44.7% !important; }
}
`;

/** Een tekstblok onder een eigen kop, bijvoorbeeld "Waar vind je je code?". Een blok kan ook
 *  tekstlinks onder zich hebben, en een kortingscode in het gestippelde kader. */
type TextBlok = {
  /** Kop boven het blok. Mag weg als het blok direct op het blok erboven doorgaat. */
  title?: string;
  body?: string;
  links?: { label: string; href: string; body?: string }[];
  /** Tweede alinea onder de body, voor een zin die zelf al een link in de tekst heeft. */
  extra?: string;
  /** Beeld naast de tekst, rechts van het blok. Op een telefoon schuift het onder de tekst. */
  beeld?: string;
  code?: { title?: string; code: string; label?: string; deadline?: string };
  /** Zin onder de code, bijvoorbeeld de tip over flexibel boeken. */
  naCode?: string;
  /** Arrangementen onder het blok, als dealrij. Zo kan een mail meer dan één lijst tonen. */
  deals?: KpnDeal[];
  /** Knop onder de dealrijen van dit blok. */
  dealCta?: { label: string; href: string };
  /** De arrangementen staan vast: de kaart met de €40 voorgerekend, die als beeld naar de
   *  mail-expert gaat. Zonder deze vlag komt het blok uit de feed. */
  vast?: boolean;
  /** Regel onder de kop die zegt of dit blok vast is of uit de feed komt. Staat alleen
   *  in het prototype: de mail-expert leest eraan af welke arrangementen vaststaan en welke uit de feed komen. */
  bron?: string;
  /** Beeld over de volle breedte onder de tekst, bijvoorbeeld de aftelklok. */
  beeldBreed?: string;
};

/** Het stappenblok "Zo gebruik je je code": genummerde stappen onder een kop. */
type Stappen = { title: string; steps: string[] };

/** Voorbeelddagindeling: per dag een kaartje met wat je die dag doet. */
type DagMoment = { icon: string; text: string };
type Dagen = { title: string; note?: string; days: { label: string; items: DagMoment[] }[] };

type Props = {
  recipientEmail: string;
  preheader: string;
  /** Sfeerbeeld bovenaan, over de volle breedte. */
  hero?: string;
  /** Snijdt het beeld van onderen af in plaats van van boven; alleen waar het onderwerp bovenin
   *  zit, zoals de spa-kamer met uitzicht in N4. */
  heroOnder?: boolean;
  /** Het beeld is al op maat gemaakt en wordt in zijn geheel getoond, niet bijgesneden. */
  heroVolledig?: boolean;
  /** Lucht tussen de zwarte kopbalk en het beeld. */
  heroLucht?: boolean;
  /** Het samenwerkingslogo ViaLuxury × kpn, direct onder het sfeerbeeld. */
  lockup?: boolean;
  heading: string;
  /** Staat direct onder de kop, boven de intro: in N7 de aftelklok. */
  onderTitel?: string;
  intro: string;
  stappen?: Stappen;
  dagen?: Dagen;
  blokken?: TextBlok[];
  themeSection?: { title: string; note?: string; items: ThemeTile[]; cta?: { label: string; href: string } };
  /** S4 Hoteldeals: de arrangementen als dealrij, met een knop eronder. */
  dealSection?: { title: string; bron?: string; vast?: boolean; deals: AutomationDeal[]; cta?: { label: string; href: string } };
  cta?: { label: string; href: string };
  /** Tweede, lichtere knop onder de hoofdknop, bijvoorbeeld "Naar mijn account". */
  ctaTweede?: { label: string; href: string };
  /** Tekstlink onder de knoppen, bijvoorbeeld "Bekijk alle arrangementen". */
  tekstlink?: { label: string; href: string };
  /** Losse knop direct onder de intro, terwijl het knoppenblok met de tekstlink onderaan blijft
   *  staan (N6 en N8). */
  ctaBoven?: { label: string; href: string };
  /** Waar de knoppen staan. "boven" (standaard) is direct onder de intro, zoals in N1. "onder"
   *  zet ze na de tekstblokken, voor mails waar de knop pas slaat op wat je net gelezen hebt. */
  knoppen?: "boven" | "onder" | "tussen" | "naService";
  /** Vaste servicestrook onderaan: tot wanneer de code geldig is en waar je hem terugvindt. */
  service?: string;
  /** De code in deze mail komt van ons en niet uit de Attentkalender (B1). De bedragen in de tekst
   *  staan dan in het oranje van ViaLuxury in plaats van het groen van KPN. */
  eigenCode?: boolean;
  /** Zet de tekst van de mail gecentreerd: de kop, de intro, de tekstblokken, de knop en de
   *  servicestrook. De dealkaarten en de themarijen houden hun eigen uitlijning. */
  gecentreerd?: boolean;
};

/** De dagen als kaartjes onder elkaar: de dag in de kop, daaronder wat je die dag doet met een
 *  oranje stip ervoor. Twee kolommen naast elkaar wordt in een mailclient te smal, dus ze staan
 *  onder elkaar, net als de dealrijen. */
function DagenBlok({ title, note, days, midden }: Dagen & { midden?: boolean }) {
  const center = midden ? { textAlign: "center" as const } : null;
  return (
    <>
      <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0, ...center }}>{title}</Heading>
      {note && <Text className="d-muted" style={{ ...s.muted, margin: "6px 0 0", ...center }}>{note}</Text>}
      {/* De twee dagen staan naast elkaar in één kaart, met een dun lijntje ertussen; op een
          telefoon komen ze onder elkaar te staan en wordt dat lijntje een scheiding bovenin. */}
      <Section className="d-card" style={{ ...cardStyle, marginTop: "16px", textAlign: "left" }}>
        <Row>
          {days.map((dag, i) => (
            <Column key={dag.label} className={`stack m-dagpad${i ? " m-dagkolom" : ""}`} style={{ width: "50%", verticalAlign: "top", padding: "20px 22px", borderLeft: i ? "1px solid #F0F0F0" : undefined }}>
              <Heading as="h3" className="d-head" style={{ ...s.kop, fontSize: "17px", margin: 0 }}>{dag.label}</Heading>
              {dag.items.map((item, j) => (
                <Text key={item.text} className="d-text" style={{ ...s.body, margin: `${j ? 10 : 14}px 0 0`, paddingLeft: "28px", textIndent: "-28px" }}>
                  <Img src={`${baseUrl}/images/mail/theme-${item.icon}.png`} alt="" width="18" height="18" style={{ display: "inline-block", verticalAlign: "-3px", marginRight: "10px" }} />
                  {item.text}
                </Text>
              ))}
            </Column>
          ))}
        </Row>
      </Section>
    </>
  );
}

/** De stappen als genummerde regels: het cijfer gewoon vóór de tekst (feedback 16-12-2026, geen
 *  oranje rondjes). Een echte <ol> is in een mailclient niet te sturen, dus elke stap is een rij
 *  van twee kolommen. */
function StappenBlok({ title, steps, midden }: Stappen & { midden?: boolean }) {
  const bolletje = (n: number) => (
    <span style={{ fontFamily: font.body, fontSize: "16px", fontWeight: 700, color: c.text }}>{n}.</span>
  );
  return (
    <>
      <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0, textAlign: midden ? "center" : undefined }}>{title}</Heading>
      {/* In een mail met gecentreerde tekst staat het nummer vóór de stap in dezelfde regel, zodat
          de stap als geheel in het midden staat. */}
      {midden
        ? steps.map((step, i) => (
            <Text key={i} className="d-text" style={{ ...s.body, lineHeight: "26px", margin: `${i ? 10 : 16}px 0 0`, textAlign: "center" }}>
              {bolletje(i + 1)}
              <span style={{ display: "inline-block", width: "8px" }} />
              {accent(step)}
            </Text>
          ))
        : steps.map((step, i) => (
            <Row key={i} style={{ marginTop: i ? "12px" : "16px" }}>
              <Column style={{ width: "28px", verticalAlign: "top" }}>
                <Text style={{ fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "24px", color: c.text, margin: 0 }}>{i + 1}.</Text>
              </Column>
              <Column style={{ verticalAlign: "top" }}>
                <Text className="d-text" style={{ ...s.body, margin: 0 }}>{accent(step)}</Text>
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
/** Het groen uit het KPN-logo, voor het bedrag dat de code eraf haalt. */
const kpnGroen = "#00C400";

/** Zet "€40" in de tekst vet en in een accentkleur, met het woord "korting" erbij als dat er
 *  direct achter staat, zodat de korting in de hele mail hetzelfde oogt. Standaard het groen van
 *  het KPN-logo; gaat de mail over een code van onszelf (B1), dan het oranje van ViaLuxury. */
function accent(tekst: string, kleur: string = kpnGroen) {
  // Een link midden in de zin schrijf je als [tekst](url); hij staat in het oranje en onderstreept,
  // zoals op de site, en blijft gewoon in de regel meelopen.
  return tekst.split(/(\[[^\]]+\]\([^)]+\))/).flatMap((stuk, j) => {
    const link = stuk.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return [<Link key={`l${j}`} href={link[2]} style={{ color: c.link, textDecoration: "underline" }}>{link[1]}</Link>];
    return stuk.split(/(\*\*[^*]+\*\*|(?:extra )?€40(?: kortingscode| korting\b| code\b)?|\n)/).map((deel, i) => {
      if (deel === "\n") return <br key={`b${j}-${i}`} />;
      // **zo** zet een stuk tekst vet, bijvoorbeeld "laatste dag" in N8.
      if (deel.startsWith("**") && deel.endsWith("**")) return <strong key={`v${j}-${i}`}>{deel.slice(2, -2)}</strong>;
      return deel.startsWith("€40") || deel.startsWith("extra €40") ? <span key={`a${j}-${i}`} style={{ color: kleur, fontWeight: 700 }}>{deel}</span> : deel;
    });
  });
}


/** Een deal van deze flow: naast de velden van een gewone deal kan de foto rechts uitgelijnd
 *  staan, zodat bij de André Rieu-arrangementen de violist in beeld blijft. */
type KpnDeal = AutomationDeal & { beeldRechts?: boolean };

/** Het codeblok zoals het in Copernica klaarstaat (Jesse, 16-12-2026): een kop, de code in een
 *  gestippelde pil en daaronder de geldigheid. De pil is altijd oranje, ook bij de KPN-code,
 *  zoals het blok in Copernica. */
function KpnCodeBlok({ title = "Dit is jouw code:", code, deadline }: { title?: string; code: string; deadline?: string }) {
  return (
    <Section style={{ textAlign: "center" }}>
      <Text className="d-head" style={{ fontFamily: font.body, fontSize: "20px", fontWeight: 700, lineHeight: "28px", color: c.text, margin: 0 }}>{title}</Text>
      <Section style={{ marginTop: "14px" }}>
        <table role="presentation" cellPadding={0} cellSpacing={0} border={0} style={{ margin: "0 auto", borderCollapse: "separate" }}>
          <tbody>
            <tr>
              <td className="m-pil" style={{ border: `2px dashed ${c.cta}`, borderRadius: "48px", padding: "18px 44px", textAlign: "center" }}>
                <Text className="d-head" style={{ fontFamily: font.body, fontSize: "26px", fontWeight: 700, lineHeight: "32px", color: c.text, margin: 0, whiteSpace: "nowrap" }}>{code}</Text>
              </td>
            </tr>
          </tbody>
        </table>
      </Section>
      {deadline && (
        <Text className="d-muted" style={{ ...s.muted, margin: "14px 0 0" }}>Geldig tot en met {deadline}</Text>
      )}
    </Section>
  );
}

/** Rekent de prijs met de code erin uit, voor de vaste blokken. */
function metCode(prijs?: string) {
  const bedrag = Number((prijs ?? "").replace(/[^0-9]/g, ""));
  // Duizendtallen houden hun punt, zoals de prijzen op de site: €1.044 wordt €1.004.
  return bedrag ? `€${(bedrag - 40).toLocaleString("nl-NL")}` : prijs;
}

/** De kaart van de vaste blokken (N1, N3 en N4): foto links, tekst rechts, en in de prijsrij de
 *  €40 van de code voorgerekend. Deze blokken staan vast, dus ze gaan als beeld naar de
 *  mail-expert; de dynamische blokken gebruiken {@link KpnDealRow}. */
function KpnVasteKaart({ deal: d, top }: { deal: KpnDeal; top?: string }) {
  const check = `${baseUrl}/images/mail/check.png`;
  // De kaart lijnt altijd links uit, ook in een mail waarin de tekst gecentreerd staat: anders
  // zweven de inclusies en de hotelnaam midden in de kolom.
  return (
    <Section className="d-card" style={{ ...cardStyle, marginTop: top, overflow: "hidden", textAlign: "left" }}>
      <Row>
        {/* De foto is 250 px breed, niet de halve kaart: samen met de prijsrij, die op één regel
            blijft staan, past de kaart dan precies binnen de 586 px van de mail, ook bij een prijs
            van vier cijfers. Bij een bredere foto rekt de hele mail op en steekt hij onder de
            zwarte kopbalk uit. */}
        <Column className="stack m-rowphoto-cell" style={{ width: "250px", verticalAlign: "top", backgroundImage: `url(${d.image})`, backgroundSize: "cover", backgroundPosition: d.beeldRechts ? "right center" : "center" }}>
          <Link href={d.url} aria-label={d.hotelName ?? "Bekijk"} className="m-rowphoto" style={{ display: "block", width: "250px", minHeight: "165px" }} />
        </Column>
        <Column className="stack m-cardtext" style={{ verticalAlign: "top", padding: "20px" }}>
          <Link href={d.url} style={{ display: "block", color: "inherit", textDecoration: "none" }}>
            <Heading as="h3" className="d-head" style={{ ...s.kop, fontSize: "18px", margin: 0 }}>{d.packageTitle}</Heading>
            {d.hotelName && (
              <Text className="d-text" style={{ ...s.body, margin: "6px 0 0" }}>
                {d.hotelName}
                {d.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(d.stars)}</span> : null}
              </Text>
            )}
            {d.includes?.slice(0, 4).map((inc, i) => (
              <Text key={inc} className="d-text" style={{ ...s.body, margin: `${i ? 4 : 14}px 0 0`, paddingLeft: "22px", textIndent: "-22px" }}>
                <Img src={check} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-1px", marginRight: "8px" }} />
                {inc}
              </Text>
            ))}
            {/* Prijsrij: één prijs is de hoofdrol. De normale prijs staat klein en doorgestreept,
                het groene blokje zegt in twee tekens waar de €40 vandaan komt, en de prijs met de
                code erin is de grote. Zo is het geen sommetje maar een prijs met een reden. */}
            <Row style={{ marginTop: "20px" }}>
              <Column className="m-pricecell" style={{ verticalAlign: "middle", paddingRight: "12px" }}>
                <Text className="d-text" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "28px", color: c.text, margin: 0, whiteSpace: "nowrap" }}>
                  <span className="d-muted" style={{ color: c.muted, fontSize: "15px", textDecoration: "line-through" }}>{d.price}</span>
                  <span style={{ color: kpnGroen, fontWeight: 700, margin: "0 10px" }}>&minus;€40</span>
                  <span className="m-price-big" style={{ fontSize: "22px", fontWeight: 700 }}>{metCode(d.price)}</span>
                </Text>
              </Column>
              <Column className="m-cta-cell" style={{ verticalAlign: "middle", textAlign: "right", width: "1%" }}>
                <span className="m-cta" style={{ display: "inline-block", backgroundColor: c.cta, color: "#FFFFFF", borderRadius: "6px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "11px 20px", whiteSpace: "nowrap" }}>{/* Vaste spatie: op een telefoon mag de knop
                  van de regel af breken, maar het chevronnetje hoort bij "Bekijk". */}Bekijk&#160;&#8250;</span>
              </Column>
            </Row>
          </Link>
        </Column>
      </Row>
    </Section>
  );
}

function KpnDealRow({ deal: d, top }: { deal: KpnDeal; top?: string }) {
  const check = `${baseUrl}/images/mail/check.png`;
  // De kaart volgt het blok dat Jesse in Copernica maakte (16-12-2026): de foto over de volle
  // breedte, daaronder de tekst, en onderaan het kortingslabel, de prijs en de knop. De kaart
  // lijnt links uit, ook in een mail waarin de tekst gecentreerd staat.
  return (
    <Section className="d-card" style={{ ...cardStyle, marginTop: top, overflow: "hidden", textAlign: "left" }}>
      <Section className="m-dealfoto" style={{ height: "320px", backgroundImage: `url(${d.image})`, backgroundSize: "cover", backgroundPosition: d.beeldRechts ? "right center" : "center", fontSize: 0, lineHeight: "320px" }}>&nbsp;</Section>
      <Section className="m-dealpad" style={{ padding: "20px 24px 24px" }}>
        <Link href={d.url} style={{ display: "block", color: "inherit", textDecoration: "none" }}>
          <Heading as="h3" className="d-head" style={{ ...s.kop, fontSize: "20px", lineHeight: "28px", margin: 0 }}>{d.packageTitle}</Heading>
          {d.hotelName && (
            <Text className="d-text" style={{ ...s.body, margin: "8px 0 0" }}>
              {d.hotelName}
              {d.stars ? <span style={{ letterSpacing: "1px", marginLeft: "8px" }}>{"★".repeat(d.stars)}</span> : null}
            </Text>
          )}
          {d.includes?.slice(0, 4).map((inc, i) => (
            <Text key={inc} className="d-text" style={{ ...s.body, margin: `${i ? 4 : 14}px 0 0`, paddingLeft: "22px", textIndent: "-22px" }}>
              <Img src={check} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-1px", marginRight: "8px" }} />
              {inc}
            </Text>
          ))}
          {/* Prijsrij: het kortingslabel, de oude prijs doorgestreept en de prijs van nu, met de
              knop ernaast. Op een telefoon vallen de woorden "Van" en "vanaf" weg (class
              "m-weg"), zodat de regel niet breekt. */}
          <Row style={{ marginTop: "20px" }}>
            <Column className="m-pricecell" style={{ verticalAlign: "middle", paddingRight: "12px" }}>
              <Text className="d-text" style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "30px", color: c.text, margin: 0, whiteSpace: "nowrap" }}>
                {d.discount && (
                  <span style={{ display: "inline-block", backgroundColor: c.text, color: "#FFFFFF", borderRadius: "6px", fontFamily: font.body, fontSize: "15px", fontWeight: 700, lineHeight: "20px", padding: "5px 10px", marginRight: "12px" }}>{d.discount}</span>
                )}
                {d.original && (
                  <>
                    <span className="m-weg">Van </span>
                    <span style={{ color: "#D32F2F", textDecoration: "line-through" }}>{d.original}</span>
                    <span className="m-weg"> vanaf</span>{" "}
                  </>
                )}
                <span className="m-price-big" style={{ fontSize: "22px", fontWeight: 700 }}>{d.price}</span>
              </Text>
            </Column>
            <Column className="m-cta-cell" style={{ verticalAlign: "middle", textAlign: "right", width: "1%" }}>
              <span className="m-cta" style={{ display: "inline-block", backgroundColor: c.cta, color: "#FFFFFF", borderRadius: "6px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "11px 20px", whiteSpace: "nowrap" }}>{/* Vaste spatie: op een telefoon mag de knop
                van de regel af breken, maar het chevronnetje hoort bij "Bekijk". */}Bekijk&#160;&#8250;</span>
            </Column>
          </Row>
        </Link>
      </Section>
    </Section>
  );
}

/** De footer van deze flow (Jesse, 16-12-2026): één zwart vlak met links het logo, de social en
 *  de spelregels, rechts de klantenservice en de kleine letters. Het losse "Hulp nodig?"-blok
 *  boven de footer vervalt. Staat hier en niet in `automation.tsx`, zodat de andere
 *  automationmails hun eigen footer houden. */
function KpnFooter({ recipientEmail }: { recipientEmail: string }) {
  const klein = { fontFamily: font.body, color: "#FFFFFF", fontSize: "12px", lineHeight: "16px", margin: "0 0 8px" };
  const vet = { ...klein, fontWeight: 700, fontSize: "13px" };
  const regel = { fontFamily: font.body, color: "#FFFFFF", fontSize: "14px", lineHeight: "20px", margin: "0 0 6px" };
  const link = { color: "#FFFFFF", textDecoration: "underline" };
  const nummer = { color: "#FFFFFF", textDecoration: "none" };
  const icoon = { display: "inline-block", verticalAlign: "-3px", marginRight: "10px" };

  return (
    <Container style={{ width: "100%", maxWidth: "626px" }}>
      <Section className="m-pad" style={{ backgroundColor: c.frame, padding: "32px 20px" }}>
        <Row>
          <Column className="stack m-center" style={{ width: "50%", verticalAlign: "top", paddingRight: "24px" }}>
            <Img src={`${baseUrl}/images/logo-vialuxury-horizontal.png`} alt="ViaLuxury" width="201" className="m-mx-auto" style={{ height: "auto" }} />
            <Text className="m-center" style={{ ...vet, margin: "22px 0 10px" }}>Volg ons op</Text>
            <Link href="https://www.instagram.com/vialuxury">
              <Img src={`${baseUrl}/images/mail/icon-instagram.png`} alt="Instagram" width="19" height="19" style={{ display: "inline", marginRight: "12px" }} />
            </Link>
            <Link href="https://www.facebook.com/vialuxury">
              <Img src={`${baseUrl}/images/mail/icon-facebook.png`} alt="Facebook" width="19" height="19" style={{ display: "inline" }} />
            </Link>
            <Text className="m-center m-small" style={{ ...klein, margin: "26px 0 0" }}>
              Je ontvangt deze e-mail op <strong>{recipientEmail}</strong>.
            </Text>
            <Text className="m-center m-small" style={{ ...klein, margin: "18px 0 0" }}>
              Spelregels: Vol = vol, genoemde tarieven zijn vanaf prijzen op basis van beschikbaarheid en exclusief lokale belastingen en boekingskosten
            </Text>
          </Column>
          <Column className="stack m-center m-mt m-footgap" style={{ width: "50%", verticalAlign: "top" }}>
            <Text className="m-center" style={{ ...vet, margin: "0 0 12px" }}>Hulp nodig?</Text>
            <Text className="m-center" style={regel}>
              <Img src={`${baseUrl}/images/mail/icon-phone.png`} alt="" width="16" height="16" style={icoon} />
              <Link href="tel:+31207052222" style={nummer}>+31 20 705 2222</Link>
            </Text>
            <Text className="m-center" style={regel}>
              <Img src={`${baseUrl}/images/mail/icon-whatsapp.png`} alt="" width="16" height="16" style={icoon} />
              <Link href="https://wa.me/31208088809" style={nummer}>+31 20 808 8809</Link>
            </Text>
            <Text className="m-center m-small" style={{ ...klein, margin: "16px 0 18px" }}>Ma t/m Vr: 08:00 - 18:00</Text>
            <Text className="m-center m-small m-legal" style={klein}>Prijswijzigingen en/of zetfouten voorbehouden.</Text>
            <Text className="m-center m-small" style={klein}>Copyright © ViaLuxury, All Rights Reserved</Text>
            <Text className="m-center m-small" style={klein}>Te veel mail? Ontvang voortaan minder vaak, of helemaal niet meer.</Text>
            <Text className="m-center m-small" style={{ ...klein, margin: 0 }}>
              <Link href="https://vialuxury.nl" style={link}>Wijzig e-mailvoorkeuren</Link> |{" "}
              <Link href="https://vialuxury.nl" style={link}>Uitschrijven</Link> |{" "}
              <Link href="https://vialuxury.nl" style={link}>Webversie</Link>
            </Text>
          </Column>
        </Row>
      </Section>
    </Container>
  );
}

export default function KpnAdvent({ recipientEmail, preheader, hero, heroOnder, heroVolledig, heroLucht, lockup, heading, onderTitel, intro, stappen, dagen, blokken, themeSection, dealSection, cta, ctaBoven, ctaTweede, tekstlink, knoppen = "boven", service, eigenCode, gecentreerd }: Props) {
  const accentKleur = eigenCode ? c.cta : kpnGroen;
  const midden = gecentreerd ? { textAlign: "center" as const } : null;
  /* De hoofdknop, een tweede knop eronder en daaronder de tekstlink. Staat afhankelijk van
     `knoppen` direct onder de intro (N1, N2) of na de tekstblokken (B1). */
  const knoppenBlok = cta || ctaTweede ? (
    <Section className="m-pad" style={{ padding: "24px 20px 0", ...midden }}>
      {cta && <PrimaryButton href={cta.href}>{cta.label}</PrimaryButton>}
      {ctaTweede && (
        <Section style={{ marginTop: cta ? "12px" : "0" }}>
          <Link href={ctaTweede.href} style={{ display: "inline-block", border: `1px solid ${c.cta}`, borderRadius: "6px", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", color: c.cta, textDecoration: "none", padding: "11px 20px" }}>{ctaTweede.label}</Link>
        </Section>
      )}
      {tekstlink && (
        <Text className="d-text" style={{ ...s.body, margin: "10px 0 0" }}>
          {/* Alleen het stuk tussen rechte haken is de link; staan er geen haken, dan is de hele
              regel de link. */}
          {tekstlink.label.split(/(\[[^\]]+\])/).map((deel, i) =>
            deel.startsWith("[") && deel.endsWith("]") ? (
              <Link key={i} href={tekstlink.href} style={{ fontWeight: 700, color: c.link, textDecoration: "underline" }}>{deel.slice(1, -1)}</Link>
            ) : (
              <React.Fragment key={i}>{deel}</React.Fragment>
            ),
          )}
        </Text>
      )}
    </Section>
  ) : null;

  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{automationCss}</style>
        <style>{kpnCss}</style>
      </Head>
      <Preview>{preheader}</Preview>
      <Body className="d-bg" style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <AutomationHeader />
        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Hoofdbeeld: de drie thema's naast elkaar (wellness, kamer aan zee en culinair), in de
              verhouding van het beeld zelf (1252 bij 414), dus zonder bijsnijden. */}
          {hero && (
            <>
              {/* Het beeld sluit aan op de zwarte kopbalk. De foto's zelf zijn 16:9; in de mail staan
                  ze in een vlak van 626 bij 280, bijgesneden vanaf de bovenkant, zodat de titel
                  meteen in beeld staat als je de mail opent. Een beeld dat al op maat gemaakt is
                  (heroVolledig) staat er in zijn geheel in, zonder bijsnijden. */}
              {heroVolledig ? (
                <>
                  {heroLucht && <Section style={{ height: "24px", lineHeight: "24px", fontSize: 0 }}>&nbsp;</Section>}
                  <Img src={hero} alt="" width="626" style={{ display: "block", width: "100%", height: "auto" }} />
                </>
              ) : (
                <Section className="m-hero" style={{ height: "280px", backgroundImage: `url(${hero})`, backgroundSize: "cover", backgroundPosition: heroOnder ? "center top" : "center bottom", fontSize: 0, lineHeight: "280px" }}>&nbsp;</Section>
              )}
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
          <Section className="m-pad" style={{ padding: lockup ? "20px 20px 0" : "32px 20px 0", ...midden }}>
            <Heading as="h1" className="m-h1 d-head" style={s.h1}>{heading}</Heading>
            {onderTitel && <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{onderTitel}</Text>}
            <Text className="d-text" style={{ ...s.body, margin: "16px 0 0" }}>{accent(intro, accentKleur)}</Text>
          </Section>

          {knoppen === "boven" && knoppenBlok}
          {ctaBoven && (
            <Section className="m-pad" style={{ padding: "24px 20px 0", ...midden }}>
              <PrimaryButton href={ctaBoven.href}>{ctaBoven.label}</PrimaryButton>
            </Section>
          )}

          {/* Zo gebruik je je code: de drie stappen van kiezen tot boeken */}
          {stappen && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <StappenBlok {...stappen} midden={gecentreerd} />
            </Section>
          )}

          {/* Zo kan jouw verblijf eruitzien: de voorbeelddagindeling */}
          {dagen && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <DagenBlok {...dagen} midden={gecentreerd} />
            </Section>
          )}

          {/* Tekstblokken, bijvoorbeeld waar je je code terugvindt */}
          {blokken?.map((b, bi) => {
            const inhoud = (
              <>
                {b.title && <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, margin: 0 }}>{b.title}</Heading>}
                {b.bron && <Text className="d-text" style={{ ...s.body, fontSize: "13px", lineHeight: "18px", color: "#767676", margin: b.title ? "6px 0 0" : 0 }}>{b.bron}</Text>}
                {b.body && <Text className="d-text" style={{ ...s.body, margin: b.title ? "8px 0 0" : 0 }}>{accent(b.body, accentKleur)}</Text>}
                {b.extra && <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{accent(b.extra, accentKleur)}</Text>}
                {b.code && (
                  <Section style={{ marginTop: b.body || b.title ? "16px" : 0 }}>
                    <KpnCodeBlok title={b.code.title} code={b.code.code} deadline={b.code.deadline} />
                  </Section>
                )}
                {b.naCode && <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{accent(b.naCode, accentKleur)}</Text>}
                {b.links?.map((l) => (
                  <React.Fragment key={l.href}>
                    {l.body && <Text className="d-text" style={{ ...s.body, margin: "14px 0 0" }}>{accent(l.body, accentKleur)}</Text>}
                    <Text style={{ margin: 0 }}><TextLink href={l.href}>{l.label}</TextLink></Text>
                  </React.Fragment>
                ))}
                {b.beeldBreed && <Img src={b.beeldBreed} alt="" width="586" style={{ display: "block", width: "100%", height: "auto", margin: "16px 0 0" }} />}
                {b.deals?.map((d, i) => {
                  const Kaart = b.vast ? KpnVasteKaart : KpnDealRow;
                  return <Kaart key={d.url} deal={d} top={i ? cardGap : "12px"} />;
                })}
                {b.dealCta && (
                  <Section style={{ marginTop: "24px", ...midden }}>
                    <PrimaryButton href={b.dealCta.href}>{b.dealCta.label}</PrimaryButton>
                  </Section>
                )}
              </>
            );
            return (
              <Section key={bi} className="m-pad" style={{ padding: "32px 20px 0", ...midden }}>
                {/* Met een beeld erbij staat het beeld links en de tekst rechts, links uitgelijnd
                    (feedback 16-12-2026); op een telefoon komt de tekst onder het beeld (class
                    "stack"). */}
                {b.beeld ? (
                  <Row>
                    <Column className="stack" style={{ width: "266px", verticalAlign: "middle", paddingRight: "20px" }}>
                      {/* margin: 0 auto houdt het beeld in het midden zodra de kolom breder wordt
                          dan de 266 px van het beeld, bijvoorbeeld op een telefoon. */}
                      <Img src={b.beeld} alt="" width="266" style={{ display: "block", width: "100%", maxWidth: "266px", height: "auto", margin: "0 auto" }} />
                    </Column>
                    <Column className="stack m-tekstlinks" style={{ verticalAlign: "middle", textAlign: "left" }}>{inhoud}</Column>
                  </Row>
                ) : inhoud}
              </Section>
            );
          })?.flatMap((blok, i) => (knoppen === "tussen" && i === 0 ? [blok, <React.Fragment key="knoppen">{knoppenBlok}</React.Fragment>] : [blok]))}

          {knoppen === "onder" && knoppenBlok}

          {/* S4 Hoteldeals: de arrangementen als dealrij, zoals op de site en in de andere mails */}
          {dealSection && (
            <Section className="m-pad" style={{ padding: "48px 20px 0" }}>
              <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, ...midden }}>{dealSection.title}</Heading>
              {dealSection.bron && <Text className="d-text" style={{ ...s.body, fontSize: "13px", lineHeight: "18px", color: "#767676", margin: "6px 0 0", ...midden }}>{dealSection.bron}</Text>}
              {dealSection.deals.map((d, i) => {
                const Kaart = dealSection.vast ? KpnVasteKaart : KpnDealRow;
                return <Kaart key={d.url} deal={d} top={i ? cardGap : "12px"} />;
              })}
              {dealSection.cta && (
                <Section style={{ marginTop: "24px", ...midden }}>
                  <PrimaryButton href={dealSection.cta.href}>{dealSection.cta.label}</PrimaryButton>
                </Section>
              )}
            </Section>
          )}

        </Container>

        {/* S7 Themasectie: de thema's als tegels op de beige band */}
        {themeSection && (
          <AutomationBand top="48px">
            <Heading as="h2" className="m-h2 d-head" style={{ ...h2Style, marginBottom: "16px", ...midden }}>{themeSection.title}</Heading>
            {themeSection.items.map((item, i) => (
              <ThemeRow key={item.href} item={item} top={i ? "16px" : "0"} />
            ))}
            {themeSection.note && <Text className="d-muted" style={{ ...s.muted, margin: "16px 0 0", ...midden }}>{themeSection.note}</Text>}
            {themeSection.cta && (
              <Section style={{ marginTop: "20px", ...midden }}>
                <PrimaryButton href={themeSection.cta.href}>{themeSection.cta.label}</PrimaryButton>
              </Section>
            )}
          </AutomationBand>
        )}

        <Container style={{ width: "100%", maxWidth: "626px" }}>
          {/* Vaste servicestrook: geldigheid van de code en waar je hem terugvindt */}
          {service && (
            <Section className="m-pad" style={{ padding: "32px 20px 0" }}>
              <Text className="d-muted" style={{ ...s.muted, margin: 0, ...midden }}>{accent(service, accentKleur)}</Text>
            </Section>
          )}
          {knoppen === "naService" && knoppenBlok}
          {/* Witruimte tussen de inhoud en het klantenserviceblok: in elke mail even veel, ook
              onder de servicestrook. Eindigt de mail op de beige band, dan vervalt hij en sluit
              die band aan op het blok, net als in de andere mails. */}
          {(service || !themeSection) && (
            <Section style={{ height: "44px", lineHeight: "44px", fontSize: 0 }}>&nbsp;</Section>
          )}
        </Container>
        <KpnFooter recipientEmail={recipientEmail} />
      </Body>
    </Html>
  );
}

// ── Voorbeelddata ──────────────────────────────────────────────────────────────────────────
const theme = (path: string) => `https://vialuxury.com/nl-NL/zoeken?theme=${path}`;

/** De servicestrook uit de briefing. Staat bewust niet in N1 (15-12-2026): daar legt het blok
 *  "Waar vind je je code?" hetzelfde al uit. Blijft klaarstaan voor de volgende mails. */
export const SERVICE = "Je €40 code is geldig t/m 10 januari. Code kwijt? Kijk in de MijnKPN app bij de Attentkalender, dag 2, of in je mailbox.";

/** Hotel Ter Zand, het kusthotel van deze actie (Jesse, 15-12-2026). Gegevens van de dealpagina
 *  zelf: vanaf €289 voor 2 nachten in plaats van €601. Staat hier en niet in `automationDeals`,
 *  want hij hoort bij deze campagne. */
export const terZand: AutomationDeal = {
  hotelName: "Hotel Ter Zand",
  stars: 4,
  place: "Burgh-Haamstede",
  packageTitle: "Exclusieve deal: ontdek het mooiste van Zeeland in 3 dagen, incl. 3-gangendiner",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-ter-zand-handwritten-collection-exclusieve-deal-2-nachten-incl-diner?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/5b843ba1-e0b1-4faa-9f33-f53d60e4810e?key=card",
  includes: [
    "2x overnachting met kamerupgrade",
    "Dagelijks ontbijtbuffet",
    "Culinair 3-gangendiner",
    "Gebruik van zwembad en wellness",
  ],
  discount: "-52%",
  price: "€289",
  original: "€601",
};

/** Hotel Villa Ruimzicht, het culinaire arrangement van deze actie (Jesse, 15-12-2026). Gegevens
 *  van de dealpagina zelf: vanaf €249 voor 1 nacht in plaats van €382. */
const villaRuimzichtKpn: AutomationDeal = {
  hotelName: "Hotel Villa Ruimzicht",
  stars: 4,
  place: "Doetinchem",
  packageTitle: "Culinair verblijf in een monumentale villa, incl. 4-gangendiner",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-villa-ruimzicht-2-daags-verblijf-in-een-monumentale-villa-incl-4-gangendiner?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/8e9e4c45-ae41-49a5-be41-3ec8d6fc915c?key=card",
  includes: [
    "1x overnachting in een stijlvolle kamer",
    "Live cooking ontbijt",
    "4-Gangendiner (Gault&Millau)",
    "Late check-out en gratis parkeren",
  ],
  discount: "-35%",
  price: "€249",
  original: "€382",
};

/** Inntel Hotels Den Haag Marina Beach, het wellnessarrangement van deze actie (Jesse,
 *  15-12-2026). Gegevens van de dealpagina zelf: vanaf €229 voor 1 nacht in plaats van €452. */
const inntelMarinaBeach: AutomationDeal = {
  hotelName: "Inntel Hotels Den Haag Marina Beach",
  stars: 4,
  place: "Scheveningen",
  packageTitle: "Overnacht in een luxe spa-kamer met whirlpool en uitzicht, incl. 3-gangendiner",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/inntel-hotels-den-haag-marina-beach-overnacht-in-een-luxe-spa-kamer-met-whirlpool-en-uitzicht-incl-3-gangendiner?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/13edb591-9d4d-4d36-8251-33efecbf90cb?key=card",
  includes: [
    "1x overnachting in een spa-kamer met whirlpool",
    "Ontbijtbuffet met bubbels",
    "3-Gangen verrassingsdiner",
    "Onbeperkt gebruik van spa en zwembad",
  ],
  discount: "-49%",
  price: "€229",
  original: "€452",
};

/** De arrangementen van de actie (Jesse, 15-12-2026): culinair, wellness en de kust. In de kaart
 *  staat boven de prijsregel wat je met je code betaalt, zodat €40 tastbaar wordt. */
const arrangementen: AutomationDeal[] = [villaRuimzichtKpn, inntelMarinaBeach, terZand];


export const n1Props = {
  // Feedback 15-12-2026: de tekst staat gecentreerd, net als in B1.
  gecentreerd: true,
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Kies je arrangement en boek met je code. Geldig t/m 10 januari.",
  hero: `${baseUrl}/images/mail/kpn/n1-hero.jpg`,
  heroVolledig: true,
  heroLucht: true,
  lockup: true,
  heading: "Je nachtje weg wacht op je",
  intro: "Je hebt in de KPN Attentkalender je code voor een nachtje weg met €40 korting opgehaald. Fijn dat je er bent. Bij ViaLuxury boek je geen kale hotelkamer, maar een compleet arrangement met overnachting, ontbijt en vaak een diner. Jij hoeft alleen nog maar in te pakken.",
  stappen: {
    title: "Zo gebruik je je code",
    steps: [
      "Kies een arrangement op vialuxury.nl.",
      "Gebruik je code uit de KPN Attentkalender tijdens het boeken.\nDe €40 gaat er direct af.",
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
    vast: true,
    bron: "[Vast blok: één arrangement per thema, met de €40 verrekend. Gaat als beeld naar de mail-expert.]",
    deals: arrangementen,
    cta: { label: "Bekijk alle arrangementen", href: `${site}/first-release/search` },
  },
} satisfies Props;

/** De vier best geboekte arrangementen van de themapagina "best geboekte hotels" (16-12-2026).
 *  In de verzonden mail komen ze uit de feed; zodra de boekingsdata van deze actie er
 *  zijn, komen daar de echte toppers van KPN-klanten. */
const carltonBeachKust: AutomationDeal = {
  hotelName: "Carlton Beach",
  stars: 4,
  place: "Scheveningen",
  packageTitle: "Ervaar het ultieme kustgevoel in Scheveningen",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/carlton-beach-uitwaaien-aan-de-kust-vanuit-een-sfeervol-4-hotel?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/4556da77-0dd5-48b3-895c-b24662691264?key=card",
  includes: ["Dagelijks ontbijtbuffet", "Welkomstdrankje", "Gebruik zwembad en wellness", "Direct aan zee"],
  discount: "-48%",
  price: "€229",
  original: "€441",
  priceFor: "2 personen, 2 nachten",
};

const chateauStGerlach: AutomationDeal = {
  hotelName: "Château St. Gerlach",
  stars: 5,
  place: "Valkenburg",
  packageTitle: "Luxueus genieten in een 5-sterren superior hotel in Limburg",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/chateau-st-gerlach-bijzonder-culinair-verblijf-in-12e-eeuws-landhuis-in-zuid-limburg-incl-4-gangendiner?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/0b2ac1da-ba80-44ca-a67b-a34231c989a6?key=card",
  includes: ["Dagelijks ontbijtbuffet", "4-Gangendiner in Les Salons (MICHELIN Gids)", "Gebruik van wellness", "Nabij Maastricht"],
  discount: "-39%",
  price: "€649",
  original: "€1.063",
  priceFor: "2 personen, 2 nachten",
};

const kurhausScheveningen: AutomationDeal = {
  hotelName: "Grand Hotel Amrâth Kurhaus",
  stars: 5,
  place: "Scheveningen",
  packageTitle: "Luxe overnachten aan het strand van Scheveningen",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/grand-hotel-amrath-kurhaus-luxe-overnachting-aan-het-strand-van-scheveningen?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/ab212e0e-1a2a-4c92-9890-a4b2ca09b3d5?key=card",
  includes: ["Dagelijks ontbijtbuffet", "3-Gangen Chef's menu", "Aan het strand", "Late check-out"],
  discount: "-53%",
  price: "€299",
  original: "€635",
  priceFor: "2 personen, 2 nachten",
};

const westcordEindhoven: AutomationDeal = {
  hotelName: "WestCord Hotel Eindhoven",
  stars: 4,
  place: "Eindhoven",
  packageTitle: "Overnachting in een kamer met XL bubbelbad",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/west-cord-hotel-eindhoven-overnachting-in-een-kamer-met-xl-bubbelbad?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/a659bbf7-bbce-4f23-9357-9cd5fcbc0809?key=card",
  includes: ["Uitgebreid ontbijtbuffet", "XL bubbelbad op de kamer", "3-Gangen verrassingsdiner", "Gebruik wellness"],
  discount: "-36%",
  price: "€229",
  original: "€356",
  priceFor: "2 personen, 1 nacht",
};

const bestGeboekt: AutomationDeal[] = [carltonBeachKust, chateauStGerlach, kurhausScheveningen, westcordEindhoven];

/** De vier tips voor deze winter in N2: de eerste vier arrangementen van de themapagina
 *  "warme winteracties" (16-12-2026). In de verzonden mail komen ze uit de feed, dus
 *  prijzen en volgorde kunnen dan anders zijn. */
const meinInselglueck: AutomationDeal = {
  hotelName: "Hotel mein inselglück",
  stars: 4,
  place: "Reichenau, Duitsland",
  packageTitle: "Verken het Reichenau-eiland in de Bodensee",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-mein-inselglueck-ontdek-het-kloostereiland-in-het-bodemmeer?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/8c03f0cc-5d84-4d02-b4ed-4ee327fa82fb?key=card",
  includes: ["Dagelijks ontbijt", "1x diner op de dag van aankomst", "Welkomstdrankje", "Gebruik van de wellness"],
  discount: "-36%",
  price: "€469",
  original: "€728",
  priceFor: "2 personen, 2 nachten",
};

const hotelHaarhuis: AutomationDeal = {
  hotelName: "Hotel Haarhuis",
  stars: 5,
  place: "Arnhem",
  packageTitle: "Verblijf in een chic 5*-hotel in hartje Arnhem",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-haarhuis-verblijf-in-een-luxe-hotel-in-het-bruisende-centrum-van-arnhem?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/fd6a9fc2-a0ed-4062-b7ca-a3a56d2481fe?key=card",
  includes: ["Uitgebreid ontbijt", "4-Gangendiner in LOCALS (MICHELIN gids)", "Toegang tot de City Spa", "Hartje centrum"],
  discount: "-34%",
  price: "€279",
  original: "€420",
  priceFor: "2 personen, 1 nacht",
};

const corsendonkKasterlee: AutomationDeal = {
  hotelName: "Corsendonk Hooge Heyde",
  stars: 4,
  place: "Kasterlee, België",
  packageTitle: "Fietsarrangement: 3 dagen vlakbij de Kempense Heuvelrug",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/corsendonk-hooge-heyde-3-daags-fietsarrangement-in-de-prachtige-bossen-van-kasterlee-1-5u-vanaf-utrecht?nights=2&rooms=1",
  image: "https://asset.vialuxury.com/assets/1122e605-fcb6-4877-9956-bf4510732e98?key=card",
  includes: ["Ontbijtbuffet", "Wellness en binnenzwembad", "Gebruik van de fietsen", "Late check-out"],
  discount: "-56%",
  price: "€335",
  original: "€764",
  priceFor: "2 personen, 2 nachten",
};

const winterTips: AutomationDeal[] = [carltonBeachKust, meinInselglueck, hotelHaarhuis, corsendonkKasterlee];

/** N2, vrijdag 18 december: wat zit er nu eigenlijk in een arrangement? Deze mail verkoopt niet
 *  de korting maar het product, met een voorbeelddag als bewijs. De servicestrook staat hier wel
 *  onderaan: er is geen blok meer dat de code uitlegt. */
export const n2Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Dit zit er allemaal in een ViaLuxury arrangement. Plus 4 hotels die we je aanraden.",
  hero: `${baseUrl}/images/mail/kpn/n2-hero-16x9.jpg`,
  lockup: true,
  heading: "Alles geregeld, jij hoeft alleen te genieten",
  intro: "Een arrangement is alles wat een paar dagen weg fijn maakt, al voor je geregeld. Je checkt in, geniet van de wellness of maakt een frisse wandeling, schuift aan voor het diner en wordt de volgende ochtend wakker zonder wekker. Wat er precies bij zit, hangt af van het arrangement dat je kiest.",
  cta: { label: "Ontdek alle arrangementen", href: `${site}/first-release/search` },
  dagen: {
    title: "Zo kan jouw verblijf eruitzien",
    note: "Ter inspiratie, elk arrangement is net even anders.",
    days: [
      {
        label: "Dag 1",
        items: [
          { icon: "wine", text: "Inchecken met een welkomstdrankje" },
          { icon: "bath", text: "In de middag genieten in de wellness" },
          { icon: "utensils", text: "3-gangendiner" },
        ],
      },
      {
        label: "Dag 2",
        items: [
          { icon: "utensils", text: "Heerlijk uitslapen en uitgebreid ontbijten" },
          { icon: "building", text: "Rustig uitchecken" },
          { icon: "bike", text: "De omgeving verkennen met een wandeling of op de fiets" },
        ],
      },
    ],
  },
  dealSection: {
    title: "Onze tips voor deze winter",
    bron: "[Dynamisch blok: 4 arrangementen uit de themapagina Warme winteracties, uit de feed.]",
    deals: winterTips,
  },
  service: SERVICE,
  gecentreerd: true,
} satisfies Props;

/** B1, zeven dagen na de boeking: welkom bij ViaLuxury, met het account, de klantenservice en een
 *  extra code van €40 voor een tweede uitje later in 2027. Geen dealsectie: deze mail gaat over de
 *  boeking die er al is, de tekstlink leidt naar het aanbod. De servicestrook gaat hier over de
 *  extra code, niet over de code uit de kalender. */
export const b1Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Een extra €40 kortingscode voor je volgende uitje in 2027.",
  // Zelfde drieluik als N1, zodat de flow herkenbaar blijft. De foto van het geboekte hotel
  // (dynamisch uit de briefing) komt hier later voor in de plaats.
  hero: `${baseUrl}/images/mail/kpn/n1-hero.jpg`,
  heroVolledig: true,
  heroLucht: true,
  lockup: true,
  heading: "Welkom bij ViaLuxury",
  // Opzet 15-12-2026: de intro vertelt het cadeau meteen, daaronder de code met de knop en pas
  // daarna het account. Het kader houdt zijn eigen geldigheidsregel, dus die staat niet nog eens
  // in de zin eronder.
  intro: "Bedankt voor je boeking, wat leuk dat je via de KPN Attentkalender voor ons hebt gekozen. Met zo'n uitje in het vooruitzicht kunnen we ons voorstellen dat je er niet één, maar twee wilt. Daarom krijg je van ons een extra €40 korting voor een boeking later in 2027. Zo'n korting geven we zelden: dit is ons welkomstcadeau voor jou als nieuwe klant.",
  blokken: [
    {
      // De echte code volgt; KPNVL-##### is voorlopig de opzet ervan.
      code: { code: "KPNVL-#####", deadline: "17 januari 2027" },
      naCode: "1 code per boeking. Tip: kies voor flexibel boeken, dan wijzig of annuleer je gratis.",
    },
    {
      title: "Alles bij de hand",
      body: "In je account vind je alle informatie over je boeking. [Log in met je e-mailadres](https://vialuxury.com/nl-nl/inloggen), je ontvangt direct per e-mail een inlogcode.",
      extra: "Hulp nodig? [Bekijk onze FAQ](https://vialuxury.com/nl-NL/service-center/faqs) of neem contact op. Onze klantenservice helpt je graag.",
      beeld: `${baseUrl}/images/mail/kpn/b1-account.png`,
    },
  ],
  // De knop en de tekstlink staan tussen de code en het accountblok.
  knoppen: "tussen",
  cta: { label: "Plan je tweede uitje", href: `${site}/first-release/search` },
  tekstlink: { label: "[Bekijk alle arrangementen]", href: `${site}/first-release/search` },
  eigenCode: true,
  // Feedback 15-12-2026: in deze welkomstmail staat de tekst gecentreerd, zoals het codeblok.
  gecentreerd: true,
} satisfies Props;

// ── Mails N3 t/m N8 (briefing Anoeska 15-12-2026) ──────────────────────────────────────────

/** Waar je een nieuwe code aanvraagt als je hem kwijt bent. TIJDELIJK: de echte pagina volgt. */
const CODE_KWIJT = "https://vialuxury.com/nl-NL/service-center/faqs";

/** De eerste vier arrangementen van de themapagina "auto- en fietsvakanties" (16-12-2026).
 *  In de verzonden mail komen ze uit de feed, dus de volgorde en de prijzen kunnen dan
 *  anders zijn. Een route heeft geen sterren: op de plek van de hotelnaam staan de plaatsen. */
const sallandTwente7: AutomationDeal = {
  hotelName: "Salland hotels",
  place: "Delden · Raalte · Markelo",
  packageTitle: "7-Daagse fietsvakantie Twente & Salland, vanaf mei 2027",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/7-daagse-fietsvakantie-twente-and-salland-delden-raalte-markelo-incl-dagelijks-3-gangendiner?nights=6&rooms=1",
  image: "https://asset.vialuxury.com/assets/de37ddd8-3265-455d-b733-b4b123879a08?key=card",
  includes: ["6x overnachting in Delden, Raalte en Markelo", "Dagelijks ontbijtbuffet", "Dagelijks 3-gangendiner", "Gratis parkeren"],
  discount: "-33%",
  price: "€1.099",
  original: "€1.635",
  priceFor: "2 personen, 6 nachten",
};

const churchillZeeland5: AutomationDeal = {
  hotelName: "Churchill hotel Terneuzen",
  stars: 4,
  place: "Terneuzen",
  packageTitle: "5-Daagse fietsvakantie door Zeeuws-Vlaanderen, ca. 48 km per dag",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/churchill-hotel-terneuzen-exclusieve-5-daagse-fietsvakantie-door-zeeuws-vlaanderen-in-zeeland-incl-3-gangendiner-2-avonden-?nights=4&rooms=1",
  image: "https://asset.vialuxury.com/assets/99506f9f-b80d-45d5-994f-8170c509c09f?key=card",
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner op de 1e en 3e avond", "Exclusieve fietsroutes", "Gratis parkeren"],
  discount: "-39%",
  price: "€599",
  original: "€978",
  priceFor: "2 personen, 4 nachten",
};

const wanderVeluwe4: AutomationDeal = {
  hotelName: "Hotel Wander",
  stars: 4,
  place: "Wageningen",
  packageTitle: "4-Daagse fietsvakantie van de Veluwse bossen tot de Rijn, ca. 49 km per dag",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-wander-4-daagse-fietsvakantie?nights=3&rooms=1",
  image: "https://asset.vialuxury.com/assets/0d40afde-c57c-4766-bc2b-2f20dd118733?key=card",
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner op de 1e en 3e avond", "Exclusieve fietsroutes", "Late check-out"],
  discount: "-38%",
  price: "€569",
  original: "€917",
  priceFor: "2 personen, 3 nachten",
};

const wanderVeluwe5: AutomationDeal = {
  hotelName: "Hotel Wander",
  stars: 4,
  place: "Wageningen",
  packageTitle: "5-Daagse fietsvakantie door de Veluwse bossen, langs de Rijn en het Binnenveld",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-wander-5-daagse-fietsvakantie?nights=4&rooms=1",
  image: "https://asset.vialuxury.com/assets/54ad264f-2bdd-4e45-96af-3983822ae6cd?key=card",
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner op de 1e en 3e avond", "Exclusieve fietsroutes", "Late check-out"],
  discount: "-38%",
  price: "€669",
  original: "€1.080",
  priceFor: "2 personen, 4 nachten",
};

const autoEnFiets: AutomationDeal[] = [sallandTwente7, churchillZeeland5, wanderVeluwe4, wanderVeluwe5];

/** De twee André Rieu-arrangementen van juli 2027 (briefing 16-12-2026): het concert op het
 *  Vrijthof met een overnachting en een diner erbij. */
const rieuKommel: KpnDeal = {
  hotelName: "Hotel De Kommel",
  place: "Voeren",
  packageTitle: "Terrasarrangement met overnachting en 3-gangendiner tijdens het André Rieu-concert",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-de-kommel-andre-rieu-terrasarrangement-met-overnachting-3-gangendiner?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/356efec3-60ad-4d78-8d49-ecacc99d746c?key=card",
  beeldRechts: true,
  includes: ["1x overnachting", "Uitgebreid ontbijtbuffet", "3-gangendiner tijdens het concert", "Transfer naar het Vrijthof"],
  price: "€729",
};

const rieuMaison: KpnDeal = {
  hotelName: "Hotel Maison Maastricht Centrum",
  stars: 5,
  place: "Maastricht",
  packageTitle: "Terrasarrangement met 5*-overnachting en 3-gangendiner tijdens het André Rieu-concert",
  url: "https://vialuxury.com/nl-NL/hotelarrangementen/hotel-maison-maastricht-andre-rieu-terrasarrangement-met-overnachting-3-gangendiner?nights=1&rooms=1",
  image: "https://asset.vialuxury.com/assets/5943ea06-ae7b-4342-a548-431d7a65650a?key=card",
  beeldRechts: true,
  includes: ["1x overnachting", "Uitgebreid ontbijtbuffet", "3-gangendiner tijdens het concert", "Op 8 minuten van het Vrijthof"],
  price: "€1.044",
};

/** N3, dinsdag 22 december: na de feestdagen iets om naar uit te kijken. Kort gehouden, want
 *  vlak voor kerst heeft niemand tijd. */
export const n3Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Begin het jaar goed met een experience en €40 korting.",
  // Het concert van André Rieu op het Vrijthof (beeld van Jesse, 16-12-2026), passend bij de
  // cadeautip in het eerste blok.
  hero: `${baseUrl}/images/mail/kpn/n3-hero-andre-rieu.jpg`,
  lockup: true,
  heading: "Begin het nieuwe jaar goed",
  intro: "Nog op zoek naar een kerstcadeau? Wat is er mooier dan een hotelbeleving geven: iets moois in het vooruitzicht voor het nieuwe jaar. Een André Rieu-arrangement is daarvoor de perfecte cadeautip. Met je code krijg je €40 korting, geldig tot en met 10 januari.",
  blokken: [
    {
      title: "Cadeautip: André Rieu",
      vast: true,
      bron: "[Vast blok: deze twee arrangementen, met de €40 verrekend. Gaat als beeld naar de mail-expert.]",
      deals: [rieuKommel, rieuMaison],
      dealCta: { label: "Verras met André Rieu", href: "https://vialuxury.com/nl-NL/zoeken?theme=andre-rieu&rooms=1" },
    },
  ],
  // De knop in het blok is de hoofdknop; deze staat als tweede keuze onder de servicetekst.
  knoppen: "naService",
  ctaTweede: { label: "Bekijk al onze arrangementen", href: "https://vialuxury.com/nl-NL/zoeken" },
  service: SERVICE,
  gecentreerd: true,
} satisfies Props;

/** N3b, tweede kerstdag om 10:00: samen op de bank, samen iets plannen. Kort en mobiel. */
export const n3bProps = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Elke dag een ander hotel, de route ligt al klaar. Met €40 korting.",
  // De krijtrotsen van de Opaalkust (beeld van Jesse, 16-12-2026): het landschap van de auto- en
  // fietsvakanties.
  hero: `${baseUrl}/images/mail/kpn/n3b-hero-kust.jpg`,
  lockup: true,
  heading: "Samen op route",
  intro: "Rond de kerst zit je met familie of vrienden bij elkaar. Het moment om samen iets te plannen. Met een auto- of fietsroute trek je van hotel naar hotel: de route en de overnachtingen zijn voor je geregeld, en elke avond schuif je ergens anders aan tafel. Boek uiterlijk 10 januari met je code, de verblijfsdatum kies je zelf.",
  blokken: [
    // Auto en fiets door elkaar, zoals op de pagina auto- en fietsvakanties zelf.
    { title: "Van hotel naar hotel, een selectie van onze routes", bron: "[Dynamisch blok: 4 arrangementen uit de themapagina Auto- en fietsvakanties, uit de feed.]", deals: autoEnFiets },
  ],
  knoppen: "onder",
  cta: { label: "Bekijk alle routes", href: "https://vialuxury.com/nl-NL/zoeken?theme=auto-en-fietsvakanties" },
  tekstlink: { label: "Liever een weekendje weg? [Bekijk hier ons aanbod]", href: "https://vialuxury.com/nl-NL/zoeken?theme=weekendje-weg" },
  service: SERVICE,
  gecentreerd: true,
} satisfies Props;

/** N4, maandag 28 december: nog twee weken, met Ter Zand als dubbel voordeel. */
export const n4Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Boek vóór 10 januari, verblijf wanneer het jou uitkomt in 2027.",
  // TIJDELIJK: de kamer met uitzicht; het beeld met de Attentkalender op de telefoon volgt.
  hero: "https://asset.vialuxury.com/assets/13edb591-9d4d-4d36-8251-33efecbf90cb?key=card",
  heroOnder: true,
  lockup: true,
  heading: "Je korting loopt nog 13 dagen",
  intro: "Je €40 code is geldig tot en met 10 januari. Je hoeft niet meteen te gaan: boek nu en kies een datum later in 2027. Zo heb je iets om naar uit te kijken.",
  blokken: [
    {
      title: "Dubbel voordeel bij Hotel Ter Zand",
      vast: true,
      bron: "[Vast blok: deze deal bij Ter Zand, met de €40 verrekend. Gaat als beeld naar de mail-expert.]",
      body: "Gebruik je €40 korting bij onze exclusieve deal bij Hotel Ter Zand voor een extra scherpe prijs.",
      deals: [terZand],
      dealCta: { label: "Bekijk de deals bij Ter Zand", href: "https://vialuxury.com/nl-NL/zoeken?hotel=hotel-ter-zand&rooms=1" },
    },
    { title: "Populair deze week", bron: "[Dynamisch blok: 4 arrangementen uit de themapagina Best geboekte hotels, uit de feed.]", deals: bestGeboekt },
  ],
  knoppen: "onder",
  cta: { label: "Kies je arrangement", href: `${site}/first-release/search` },
  gecentreerd: true,
} satisfies Props;

/** N5, woensdag 30 december: de code staat morgen voor het laatst in de app. Korte mail, dus
 *  zonder groot sfeerbeeld. */
export const n5Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Tot en met morgen zie je hem nog in de MijnKPN app. Nog 11 dagen geldig.",
  lockup: true,
  heading: "Je code staat nog even in de app",
  intro: "Tot en met morgen vind je je €40 code in de MijnKPN app: open de Attentkalender en tik op dag 2. Daarna staat hij alleen nog in de mail die je kreeg toen je hem ophaalde. Boeken met de code kan tot en met 10 januari, je verblijf mag later in 2027 zijn. Alvast een fijne jaarwisseling.",
  blokken: [
    { title: "Onze tips voor je volgende uitje", bron: "[Dynamisch blok: 3 arrangementen uit de themapagina Best geboekte hotels, uit de feed.]", deals: bestGeboekt.slice(0, 3) },
  ],
  knoppen: "onder",
  cta: { label: "Kies je arrangement", href: `${site}/first-release/search` },
  gecentreerd: true,
} satisfies Props;

/** N6, maandag 4 januari: het eerste uitje van het nieuwe jaar. */
export const n6Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Boek nu met €40 korting, ook voor later dit jaar. Nog 6 dagen.",
  // TIJDELIJK: een terras uit het aanbod, tot het voorjaarsbeeld er is.
  hero: "https://asset.vialuxury.com/assets/8e9e4c45-ae41-49a5-be41-3ec8d6fc915c?key=card",
  lockup: true,
  heading: "Nieuw jaar, iets om naar uit te kijken",
  intro: "Het nieuwe jaar is begonnen, en wat is er fijner dan iets leuks in het vooruitzicht? Boek nu met je €40 korting en kies zelf wanneer je gaat, ook later in 2027. Alles is voor je geregeld, jij hoeft alleen nog te genieten.",
  blokken: [
    { title: "Meest geboekt voor 2027", bron: "[Dynamisch blok: 4 arrangementen uit de themapagina Best geboekte hotels, uit de feed.]", deals: bestGeboekt },
    {
      title: "Zonder risico vooruit boeken",
      body: "Kies bij het boeken voor flexibel boeken. Voor een kleine meerprijs annuleer je gratis en boek je iets anders, op een andere dag of een ander arrangement. Zo boek je nu met korting, zonder risico.",
    },
  ],
  knoppen: "onder",
  ctaBoven: { label: "Plan je uitje van 2027", href: `${site}/first-release/search` },
  cta: { label: "Bekijk volledige aanbod", href: `${site}/first-release/search` },
  tekstlink: { label: "Code kwijt? [Klik hier] en ontvang een nieuwe kortingscode per mail", href: CODE_KWIJT },
  gecentreerd: true,
} satisfies Props;


/** N7, donderdag 7 januari: zondag verloopt de korting. Wat andere KPN-klanten boekten doet hier
 *  het werk, want het merk is nog nieuw voor deze ontvanger. */
export const n7Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Nog 3 dagen voor een compleet verzorgd verblijf met korting.",
  // TIJDELIJK: de hotelfoto met de hoogste klikratio komt hier zodra die bekend is.
  hero: "https://asset.vialuxury.com/assets/57455675-0f6e-4334-aaa2-bc3d1747f31f?key=card",
  lockup: true,
  heading: "Nog even, dan is je korting weg",
  // TIJDELIJK: hier komt de aftelklok tot 10 januari als dynamische afbeelding.
  onderTitel: "[Hier komt de aftelklok tot 10 januari.]",
  intro: "Op zondag 10 januari vervalt je code. Zonde van jouw €40 voordeel. We zetten de arrangementen die andere KPN-klanten het vaakst boekten voor je op een rij.",
  blokken: [
    // De vier hotels komen later uit de echte boekingsdata van deze actie.
    { title: "Meest geboekt door KPN-klanten", bron: "[Dynamisch blok: 4 arrangementen uit de themapagina Best geboekte hotels, later op basis van wat KPN-klanten boekten.]", deals: bestGeboekt },
  ],
  knoppen: "onder",
  cta: { label: "Gebruik mijn korting", href: `${site}/first-release/search` },
  tekstlink: { label: "Code kwijt? [Klik hier] en ontvang een nieuwe kortingscode per mail. Dit kan eenmalig: alleen als je nog niet eerder een nieuwe code hebt opgevraagd.", href: CODE_KWIJT },
  gecentreerd: true,
} satisfies Props;

/** N8, zondag 10 januari: de laatste dag. */
export const n8Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Om middernacht vervalt je €40 korting.",
  lockup: true,
  heading: "Je favoriet, nu nog met korting",
  intro: "Je keek al rond, dus misschien heb je al een favoriet. Vandaag is de **laatste dag** om je code te gebruiken.",
  blokken: [
    // Staat het laatst bekeken arrangement klaar, dan komt dat hier; anders deze drie uit N7.
    { bron: "[Dynamisch blok: de arrangementen die deze ontvanger bekeek, anders de 3 best geboekte.]", deals: bestGeboekt.slice(0, 3) },
    {
      title: "Zonder risico vooruit boeken",
      body: "Kies bij het boeken voor flexibel boeken. Voor een kleine meerprijs annuleer je gratis en boek je iets anders, op een andere dag of een ander arrangement. Zo boek je nu met korting, zonder risico.",
    },
  ],
  knoppen: "onder",
  ctaBoven: { label: "Boek vandaag met korting", href: `${site}/first-release/search` },
  cta: { label: "Bekijk volledige aanbod", href: `${site}/first-release/search` },
  tekstlink: { label: "Code kwijt? [Klik hier] en ontvang een nieuwe kortingscode per mail. Dit kan eenmalig: alleen als je nog niet eerder een nieuwe code hebt opgevraagd.", href: CODE_KWIJT },
  gecentreerd: true,
} satisfies Props;

// ── Servicemail C1 en de vervolgmails voor boekers (briefing Anoeska 16-12-2026) ───────────

/** C1, losse trigger: wie op "Code kwijt?" klikt, krijgt meteen een nieuwe code. Een servicemail
 *  doet één ding, dus geen beeld en geen ander aanbod: de code staat bovenaan. */
export const c1Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "€40 korting op je arrangement, geldig t/m 10 januari.",
  lockup: true,
  heading: "Je code voor €40 korting",
  intro: "Je vroeg een nieuwe code aan voor de actie uit de KPN Attentkalender. Hier is hij. Vul hem in bij het boeken van je arrangement, dan gaat er direct €40 af.",
  blokken: [
    {
      // De echte code volgt; KPNVL-##### is voorlopig de opzet ervan. De geldigheid staat in het
      // blok eronder, dus niet nog eens bij de code.
      code: { code: "KPNVL-#####" },
    },
    {
      title: "Goed om te weten",
      body: "De code is geldig t/m 10 januari 2027. Per boeking gebruik je 1 code. Je verblijf mag later in 2027 zijn.",
    },
  ],
  // De knop staat tussen de code en de voorwaarden, zoals in B1.
  knoppen: "tussen",
  cta: { label: "Kies je arrangement", href: `${site}/first-release/search` },
  gecentreerd: true,
} satisfies Props;

/** B2, een paar dagen na B1: de extra code van ViaLuxury ligt er nog. De code is van ons, dus de
 *  accentkleur is oranje in plaats van KPN-groen. */
export const b2Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Gebruik je code voor een uitje later in 2027. Geldig t/m 17 januari.",
  // TIJDELIJK: een terras uit het aanbod, tot het voorjaarsbeeld er is.
  hero: "https://asset.vialuxury.com/assets/8e9e4c45-ae41-49a5-be41-3ec8d6fc915c?key=card",
  lockup: true,
  heading: "Al een tweede uitje gekozen?",
  intro: "Je hebt nog een extra €40 kortingscode van ons. Boek uiterlijk 17 januari en kies zelf wanneer je gaat in 2027. Met flexibel boeken wijzig of annuleer je gratis, dus vooruit boeken is zonder risico.",
  blokken: [
    {
      code: { code: "KPNVL-#####", deadline: "17 januari 2027" },
      naCode: "1 code per boeking.",
    },
    {
      title: "Dubbel voordeel bij Hotel Ter Zand",
      vast: true,
      bron: "[Vast blok: deze deal bij Ter Zand, met de €40 verrekend. Gaat als beeld naar de mail-expert.]",
      body: "Gebruik je €40 korting bij onze exclusieve deal bij Hotel Ter Zand voor een extra scherpe prijs.",
      deals: [terZand],
      dealCta: { label: "Bekijk de deals bij Ter Zand", href: "https://vialuxury.com/nl-NL/zoeken?hotel=hotel-ter-zand&rooms=1" },
    },
    {
      bron: "[Dynamisch blok: 3 arrangementen uit de themapagina Best geboekte hotels, uit de feed.]",
      deals: bestGeboekt.slice(0, 3),
    },
  ],
  knoppen: "onder",
  cta: { label: "Boek je tweede uitje", href: "https://vialuxury.com/nl-NL/zoeken" },
  eigenCode: true,
  gecentreerd: true,
} satisfies Props;

/** B3, zaterdag 16 januari: morgen vervalt de extra code. De aftelklok wordt een dynamische
 *  afbeelding, net als in N7; hier staat voorlopig de plek ervoor. */
export const b3Props = {
  recipientEmail: "sanne.dejong@gmail.com",
  preheader: "Laatste kans om je code te gebruiken voor een uitje in 2027.",
  lockup: true,
  heading: "Nog 1 dag",
  onderTitel: "[Hier komt de aftelklok tot zondag 17 januari 23:59.]",
  intro: "Morgen, 17 januari, vervalt je extra €40 kortingscode. Zo'n korting komt dit jaar niet snel terug. Boek vandaag of morgen en kies zelf je datum in 2027.",
  blokken: [
    {
      code: { code: "KPNVL-#####", deadline: "17 januari 2027" },
    },
    {
      bron: "[Dynamisch blok: 3 arrangementen uit de themapagina Best geboekte hotels, uit de feed.]",
      deals: bestGeboekt.slice(0, 3),
    },
    {
      title: "Zonder risico vooruit boeken",
      body: "Kies bij het boeken voor flexibel boeken. Voor een kleine meerprijs annuleer je gratis en boek je iets anders, op een andere dag of een ander arrangement. Zo boek je nu met korting, zonder risico.",
    },
  ],
  knoppen: "onder",
  cta: { label: "Gebruik mijn korting", href: "https://vialuxury.com/nl-NL/zoeken" },
  eigenCode: true,
  gecentreerd: true,
} satisfies Props;

KpnAdvent.PreviewProps = n1Props;
