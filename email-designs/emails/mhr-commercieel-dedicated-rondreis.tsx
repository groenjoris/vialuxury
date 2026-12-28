import { Body, Container, Head, Html, Link, Preview, Section, Text } from "@react-email/components";
import * as React from "react";
import CrmFooter from "../components/CrmFooter";
import CrmHeader from "../components/CrmHeader";
import { BeigeBand, CampaignOpening, commercieelCss, crmCss, Letter, TextLink, type OpeningVariant, type Pill, s } from "../components/crm";
import { Itinerary, mhrCss, RouteBlock, TripCard, type TripDeal, type TripHotel } from "../components/mhr";
import { reis, routeMap, tripDeal, tripHotels } from "../lib/mhrReizen";
import { font, newsletter } from "../components/theme";

// MHR-mail: dedicated rondreis. De variant van de dedicated hotelmail voor een MHR-pakket, waarin
// de gast niet één hotel boekt maar een rondreis met eigen auto langs drie hotels. Opbouw en
// opening zijn die van de dedicated hotelmail (sfeerbeeld van de streek, knop boven de vouw, brief
// met het aanbod vet, dan de kaart), met drie verschillen die bij een rondreis horen:
//   1. de kaart heeft de regels van een rondreis ("Autovakantie met 3 hotels", de plaatsen op de
//      route, "Autovakantie inclusief"), maar verder de bestaande dealtemplate: één hoofdbeeld;
//   2. daaronder de route in beeld: de kaart uit het prototype met de drie hotels eronder, in de
//      volgorde waarin je ze aandoet;
//   3. daarna het reisschema per dag, want dat is wat een rondreis verkoopt.
// Onder aan de mail een beige band met andere rondreizen in dezelfde streek.
// Onderwerp: "7 dagen Noord-Frankrijk & de Opaalkust, vanaf €799"

type Props = {
  /** Opzet van de opening (schakelaar in de preview). */
  variant?: OpeningVariant;
  /** Mobiele versie: kortere knop in de prijsrij van de kaart, anders past de rij niet. */
  mobile?: boolean;
  recipientEmail: string;
  /** Leeg → "Beste gast,". */
  firstName?: string;
  /** Headerbeeld van de streek. */
  hero: string;
  heroAlt: string;
  /** De actie in het kort, in de opening. */
  title: string;
  /** Eerste zin van de brief, tot aan het aanbod. */
  lead: string;
  /** Het aanbod, vet in de brief. */
  offer: string;
  /** De rest van de alinea: waarom deze route. */
  pitch: string;
  deal: TripDeal;
  /** De routekaart op volle breedte, onder de kaart. */
  routeMap: string;
  routeMapAlt: string;
  /** De hotels in de volgorde van de route, genummerd als op de kaart. */
  hotels: TripHotel[];
  /** Het reisschema: één regel per dag. */
  days: string[];
  /** Eén regel over wanneer je kunt gaan; de data zelf staan in de kalender op de reispagina. */
  periodNote: string;
  /** De regel in de inbox naast het onderwerp. */
  preview?: string;
  /** De regel onder "Dag voor dag". */
  daysNote?: string;
  /** De regel onder "Je route langs 3 hotels". */
  routeNote?: React.ReactNode;
  /** De kop boven de andere rondreizen onderaan. */
  othersTitle?: string;
  /** Andere rondreizen, als knoppen onder in de mail. */
  others: Pill[];
};

export default function MhrCommercieelDedicatedRondreis({ variant = "native", mobile, recipientEmail, firstName, hero, heroAlt, title, lead, offer, pitch, deal, routeMap, routeMapAlt, hotels, days, periodNote, preview = "7 dagen met de auto langs 3 hotels, inclusief ontbijt en diner.", daysNote = "Een voorstel; je bepaalt zelf wat je onderweg doet.", routeNote = "Elke twee nachten een ander hotel, met korte ritten ertussen.", othersTitle = "Meer rondreizen in Noord-Frankrijk", others }: Props) {
  const c = newsletter.light;
  return (
    <Html lang="nl">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{crmCss + commercieelCss + mhrCss}</style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: c.bg, margin: 0, padding: 0, fontFamily: font.body }}>
        <CrmHeader pad={32} title={variant === "header-titel" ? title : undefined} />
        {/* Opening over de hele breedte van de mail, buiten de <Container> */}
        <CampaignOpening variant={variant} hero={hero} heroAlt={heroAlt} heroPosition="center 55%" title={title} cta="Bekijk de rondreis" href={deal.url} sticker={deal.discount ? { big: deal.discount, small: "korting" } : undefined} />
        <Container style={{ width: "100%", maxWidth: "626px" }}>

          {/* Brief: aanhef, het aanbod (vet) met één zin over de route */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Letter firstName={firstName}>
              {lead} <strong>{offer}</strong> {pitch}
            </Letter>

            <Section style={{ marginTop: "6px" }}>
              <TextLink href={deal.url}>Bekijk deze rondreis</TextLink>
            </Section>
          </Section>

          {/* De route card van de website */}
          <Section className="m-pad" style={{ padding: "20px 32px 0" }}>
            <TripCard deal={deal} mobile={mobile} cta={mobile ? "Bekijk" : "Bekijk vakantie"} />
          </Section>

          {/* Wanneer je kunt gaan: één regel over het seizoen. Geen knoppen per maand: die landen
              allemaal op dezelfde pagina en kunnen de kalender daar niet op die maand zetten, dus
              ze beloven iets wat ze niet doen. */}
          <Section className="m-pad" style={{ padding: "28px 32px 0" }}>
            <Text style={s.kop}>Wanneer wil je gaan?</Text>
            <Text style={{ ...s.body, margin: "2px 0 0" }}>{periodNote}</Text>
          </Section>

          {/* De route in beeld: de kaart en de hotels op volgorde */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Text style={s.kop}>Je route langs 3 hotels</Text>
            <Text style={{ ...s.body, margin: "2px 0 14px" }}>{routeNote}</Text>
            <RouteBlock mapImage={routeMap} mapAlt={routeMapAlt} hotels={hotels} url={deal.url} />
          </Section>

          {/* Het reisschema per dag */}
          <Section className="m-pad" style={{ padding: "32px 32px 0" }}>
            <Text style={s.kop}>Dag voor dag</Text>
            <Text style={{ ...s.body, margin: "2px 0 0" }}>{daysNote}</Text>
            <Itinerary days={days} />
          </Section>
        </Container>

        {/* Andere rondreizen in dezelfde streek: witte knoppen op een beige band */}
        <BeigeBand top="40px">
          <Text style={s.kop}>{othersTitle}</Text>
          <Text style={{ ...s.body, margin: "2px 0 0" }}>Liever korter of juist langer weg?</Text>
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

// Voorbeeldinhoud: de 7-daagse rondreis door Noord-Frankrijk & de Opaalkust. Titel, prijzen,
// inclusies, hotels en foto's komen uit email-designs/lib/mhr-reizen.json (opgehaald van
// vialuxury.com met scripts/mhr-reisdata.py); de routekaart komt uit het prototype
// (scripts/mhr-routekaarten.mjs). In de mail staan dus alleen de keuzes en de tekst.
const SLUG = "7-daagse-rondreis-noord-frankrijk-opaalkust-2";

MhrCommercieelDedicatedRondreis.PreviewProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  hero: reis(SLUG).photos[0]!,
  heroAlt: "Krijtrotsen en strand aan de Opaalkust",
  title: "7 dagen Noord-Frankrijk & de Opaalkust",
  lead: "Dit is onze mooiste rondreis met de auto:",
  offer: "7 dagen langs drie bijzondere hotels in Noord-Frankrijk, inclusief ontbijt en drie diners, vanaf €799 voor 2 personen.",
  pitch: "Je begint bij Lille, slaapt daarna aan het natuurpark bij Saint-Omer en sluit af aan zee bij Hardelot. De hotels en de route zijn geregeld, de dagen ertussen vul je zelf in.",
  deal: tripDeal(SLUG),
  routeMap: routeMap(SLUG, "groot"),
  routeMapAlt: "Routekaart van Tourcoing via Lumbres naar Hardelot-Plage",
  hotels: tripHotels(SLUG, [
    "Industrieel erfgoed met rooftopbar, een kwartier met de trein van Lille.",
    "Midden in het natuurpark Caps et Marais d'Opale, met sauna en jacuzzi.",
    "Bosrijk park vlak bij het strand, met buitenzwembad en sauna.",
  ]),
  days: [
    "Rijden naar Quai Central, 's avonds een 3-gangendiner",
    "Ontdek historisch Arras, Lille of het Louvre-Lens",
    "Verder naar Hôtel du Golf (ca. 1 uur 20), diner in het Club House",
    "Ontdek Saint-Omer en de vaarten van de Audomarois",
    "Verder naar Hôtel du Parc (ca. 45 minuten), diner in L'Orangerie",
    "De krijtrotsen en stranden van de Opaalkust",
    "Uitgebreid ontbijt en terug naar huis",
  ],
  periodNote: "Deze rondreis vertrekt van maart tot en met juni 2027. Je kiest zelf je vertrekdag; in de kalender op de reispagina zie je de prijs per dag.",
  others: [
    { label: "5 dagen Noord-Frankrijk & Parijs", href: reis("5-daagse-luxe-rondreis-noord-frankrijk-en-parijs").url },
    { label: "10 dagen Opaalkust & Franse kastelen", href: reis("10-daagse-rondreis-opaalkust-franse-kastelen").url },
    { label: "6 dagen Ardennen & Elzas", href: reis("6-daagse-rondreis-ardennen-elzas").url },
  ],
} satisfies Props;

// Tweede voorbeeld in dezelfde mail: de nieuwe 7-daagse autorondreis door de Ardennen, de Elzas en
// de Bodensee, met de tekst van Yvette (januari 2027). Zelfde opbouw, alleen andere inhoud: haar
// brief is ingekort tot de ene alinea die de mail heeft, de inclusies staan al op de kaart, de
// urgentie staat onder "Wanneer wil je gaan?" en het persoonlijke reisschema onder "Dag voor dag".
const BODENSEE = "7-daagse-autovakantie-ardennen-elzas-bodensee";

export const bodenseeProps = {
  recipientEmail: "sanne.devries@example.com",
  firstName: "Sanne",
  // Het headerbeeld toont de Elzas; de kaart eronder heeft al het hoofdbeeld van de Bodensee,
  // en twee keer dezelfde foto in één mail voegt niets toe.
  hero: reis(BODENSEE).photos[4]!,
  heroAlt: "Vakwerkhuisjes aan het water in de Elzas",
  title: "7 dagen Ardennen, Elzas & Bodensee",
  // Alleen wat nergens anders in de mail staat: haar nieuwjaarswens, januari als plannenmaand en
  // dat zij de reis zelf heeft samengesteld. De duur, de drie landen, de prijs en de beschikbaarheid
  // staan op de kaart, bij "Wanneer wil je gaan?" en in het reisschema.
  lead: "Allereerst wens ik je een prachtig 2027, met veel mooie vakanties en bijzondere momenten. Januari is dé maand om je plannen te maken, en ik heb een bijzondere reistip voor je:",
  offer: "een nieuwe rondreis die ik zelf voor je heb samengesteld.",
  pitch: "Drie totaal verschillende bestemmingen die elkaar wat mij betreft perfect aanvullen.",
  deal: tripDeal(BODENSEE),
  routeMap: routeMap(BODENSEE, "groot"),
  routeMapAlt: "Routekaart van Han-sur-Lesse via Ribeauvillé naar Reichenau",
  // De regel per hotel gaat over de rit naar het volgende hotel; de streken staan in de brief en
  // wat je er doet in het reisschema, dus hier staat wat daar nog niet staat.
  hotels: tripHotels(BODENSEE, [
    "Vanaf hier rijd je in bijna vier uur naar de Elzas.",
    "Vanaf hier is het ruim twee uur naar de Bodensee.",
    "Het eindpunt van de route; parkeren is hier gratis.",
  ]),
  days: reis(BODENSEE).itinerary.filter((d): d is string => !!d),
  periodNote: "Je kiest zelf je vertrekdag; in de kalender op de reispagina zie je de prijs per dag.",
  preview: "Drie landen, drie hotels, inclusief ontbijt en drie diners.",
  routeNote: (
    <>
      Elke twee nachten een ander hotel, met de rit ernaartoe erbij. <strong>Mijn tip: zorg dat je er op tijd bij bent!</strong> Er is nu
      nog volop beschikbaarheid tot en met juni. Gezien het succes van onze andere autorondreizen verwacht ik dat ook deze reis snel
      geboekt zal worden.
    </>
  ),
  daysNote: "Ik heb er een persoonlijk reisschema bij gemaakt, met mijn tips voor de mooiste plekken en de leukste tussenstops.",
  othersTitle: "Meer autorondreizen",
  others: [
    { label: "6 dagen Ardennen & Elzas", href: reis("6-daagse-rondreis-ardennen-elzas").url },
    { label: "7 dagen Noord-Frankrijk & de Opaalkust", href: reis("7-daagse-rondreis-noord-frankrijk-opaalkust-2").url },
    { label: "10 dagen Opaalkust & Franse kastelen", href: reis("10-daagse-rondreis-opaalkust-franse-kastelen").url },
  ],
} satisfies Props;
