import { Button, Column, Img, Link, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { s } from "./crm";
import { baseUrl, font, newsletter } from "./theme";

// Bouwstenen voor de MHR-mails (Multi Hotel Reis): een rondreis met eigen auto langs meerdere
// hotels. Ze staan los van `crm.tsx` (dat zijn de mails van Joris), zodat de MHR-route zijn eigen
// vorm kan krijgen zonder die mails te raken.
//
// De kaart hieronder volgt de bestaande dealtemplates van de CRM-mails (crm.tsx): de grote kaart
// heeft één hoofdbeeld boven de tekst (FeaturedDeal), de rij eronder twee beelden links naast de
// tekst (DealRow). De beelden komen uit het arrangement zelf: hoofdbeeld en beeld 2. Het
// routekaartje staat niet in de kaart; dat is een ander kaartje dan op de arrangementenpagina en
// komt straks niet uit het CMS. De regels onder het beeld volgen de route card van de website:
//   "Autovakantie met 3 hotels" met het auto-icoon, daaronder de plaatsen met een pin
//   de titel van de rondreis, "Autovakantie inclusief" in oranje met groene vinkjes
//   onderaan één rij: kortingsblokje, "Vanaf €799 €1.305" en de knop "Bekijk vakantie"
// Wat op de website over de foto heen staat (hartje, POPULAIR) laten we weg: tekst op een foto
// werkt niet in elke mailclient. De korting staat daarom, net als in de CRM-kaart en op de route
// card van de website, in de prijsregel: het blokje links van "Vanaf €799 €1.305".

const c = newsletter.light;
const checkIcon = `${baseUrl}/images/mail/crm/check-groen.png`;
const pinIcon = `${baseUrl}/images/mail/crm/pin-donker.png`;
const autoIcon = `${baseUrl}/images/mail/mhr/auto-donker.png`;

/* Op een telefoon is er van elke reis één beeld: het hoofdbeeld, wat lager dan op een groot
   scherm. Prijs en knop blijven op één regel, met het korte label ("Bekijk"), anders past die
   regel niet op 375 px. Outlook kent mediaqueries niet en houdt de brede versie, wat daar klopt. */
export const mhrCss = `
@media only screen and (max-width: 480px) {
  .mhr-photo { height: 200px !important; }
  .mhr-cta-lang { display: none !important; }
  .mhr-cta-kort { display: inline !important; }
}
`;

/** Knop in de prijsrij. */
const priceRowBox = { fontSize: "16px", fontWeight: 700, lineHeight: "20px", borderRadius: "6px", color: "#FFFFFF" };

/** Het fotovlak van een kaart: de foto als achtergrond op een vaste hoogte, met linksboven de
 *  kortingssticker, net als op de website. Achtergrond in plaats van een <img>, want anders kan er
 *  niets overheen; een client die beelden blokkeert laat het vlak leeg, met alleen de sticker. */
function FotoVlak({ src, alt, href, hoogte, klasse, korting }: { src: string; alt: string; href: string; hoogte: string; klasse?: string; korting?: string }) {
  return (
    <Link href={href} aria-label={alt} className={klasse} style={{ display: "block", width: "100%", height: hoogte, backgroundImage: `url(${src})`, backgroundSize: "cover", backgroundPosition: "center", fontSize: 0, lineHeight: 0, textDecoration: "none" }}>
      {korting && (
        /* Iets scheef, zoals de opgeplakte sticker op de website. Outlook zet hem recht; dat mag. */
        <span style={{ display: "inline-block", margin: "14px 0 0 14px", backgroundColor: c.text, color: "#FFFFFF", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "7px 12px", borderRadius: "4px", transform: "rotate(-6deg)" }}>{korting}</span>
      )}
    </Link>
  );
}

/** Eén hotel op de route: foto, naam, plaats en het aantal nachten. */
export type TripHotel = {
  /** Volgnummer op de routekaart (1, 2, 3). */
  nr: number;
  name: string;
  place: string;
  /** Bijv. "2 nachten". */
  nights: string;
  image: string;
  /** Eén regel over dit hotel. */
  note?: string;
};

export type TripDeal = {
  /** Soort vakantie en aantal hotels, zoals op de website: "Autovakantie met 3 hotels". */
  tripType: string;
  /** De plaatsen op de route: "Toerkonje · Lumbres · Hardelot-Plage". */
  places: string;
  /** Titel van de rondreis. */
  title: string;
  /** Inclusies met een vinkje; op de website staan er vier op de kaart. */
  includes: string[];
  /** Hoofdbeeld van het arrangement. */
  image: string;
  /** Beeld 2 van het arrangement, onder het hoofdbeeld in de rij-kaart. */
  image2: string;
  /** Het brede routekaartje; alleen voor de route in beeld, niet in de kaart. */
  mapImage: string;
  url: string;
  /** "-39%". */
  discount?: string;
  price: string;
  original?: string;
  /** "2 personen, 6 nachten". */
  priceFor: string;
};

/** De regels onder het beeld: soort vakantie, plaatsen, titel, inclusies en de prijsrij.
 *  Zelfde inhoud in de grote kaart en in de rij. */
function TripBody({ d, cta }: { d: TripDeal; cta: string }) {
  return (
    <>
        {/* Soort vakantie in plaats van een hotelnaam: een rondreis heeft er meer dan één */}
        <Text style={{ ...s.name, margin: 0 }}>
          <Img src={autoIcon} alt="" width="20" height="20" style={{ display: "inline-block", verticalAlign: "-4px", marginRight: "8px" }} />
          {d.tripType}
        </Text>
        <Text style={{ ...s.muted, margin: "4px 0 0" }}>
          <Img src={pinIcon} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "8px" }} />
          {d.places}
        </Text>
        <Section style={{ borderTop: "1px solid #E5E5E5", marginTop: "12px", fontSize: "1px", lineHeight: "1px" }}>&nbsp;</Section>
        <Text style={{ ...s.kop, fontSize: "18px", margin: "10px 0 0" }}>{d.title}</Text>
        <Text style={{ fontFamily: font.heading, fontWeight: 600, fontSize: "16px", lineHeight: "1.4", color: c.cta, margin: "12px 0 2px" }}>Autovakantie inclusief</Text>
        {d.includes.map((inc) => (
          <Text key={inc} style={{ ...s.muted, margin: "4px 0 0" }}>
            <Img src={checkIcon} alt="" width="14" height="14" style={{ display: "inline-block", verticalAlign: "-1px", marginRight: "8px" }} />
            {inc}
          </Text>
        ))}
        <Text style={{ ...s.name, margin: "14px 0 0" }}>{d.priceFor}</Text>
        {/* Kortingsblokje, prijs en knop op één regel, zoals op de website. Op een telefoon
            krijgt de knop het korte label, anders past de regel daar niet. */}
        <Row style={{ marginTop: "8px" }}>
          {d.discount && (
            <Column style={{ verticalAlign: "middle", width: "1%", paddingRight: "10px" }}>
              <span style={{ display: "inline-block", backgroundColor: c.text, color: "#FFFFFF", fontFamily: font.body, fontSize: "16px", fontWeight: 700, lineHeight: "20px", padding: "11px 13px", borderRadius: "6px", whiteSpace: "nowrap" }}>{d.discount}</span>
            </Column>
          )}
          <Column style={{ verticalAlign: "middle" }}>
            <Text style={{ fontFamily: font.body, fontSize: "16px", lineHeight: "24px", color: c.muted, margin: 0, whiteSpace: "nowrap" }}>
              Vanaf <span style={{ fontSize: "20px", fontWeight: 700, color: c.text }}>{d.price}</span>
              {d.original && <span style={{ color: "#D32F2F", textDecoration: "line-through", marginLeft: "8px" }}>{d.original}</span>}
            </Text>
          </Column>
          <Column style={{ verticalAlign: "middle", textAlign: "right", width: "1%" }}>
            <Button href={d.url} style={{ ...priceRowBox, backgroundColor: c.cta, fontFamily: font.body, padding: "11px 20px", textDecoration: "none", whiteSpace: "nowrap" }}>
              <span className="mhr-cta-lang">{cta}</span>
              <span className="mhr-cta-kort" style={{ display: "none" }}>Bekijk</span>
            </Button>
          </Column>
        </Row>
    </>
  );
}

/** De grote kaart, zoals de uitgelichte deal in de CRM-mails: het hoofdbeeld van het arrangement
 *  over de hele breedte, daaronder de regels en de prijsrij. */
export function TripCard({ deal: d, cta = "Bekijk vakantie", mobile }: { deal: TripDeal; cta?: string; /** Mobiele versie: lager beeld en de korte knop. */ mobile?: boolean }) {
  return (
    <Section style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "8px", overflow: "hidden" }}>
      <FotoVlak src={d.image} alt={d.title} href={d.url} hoogte={mobile ? "200px" : "300px"} klasse="mhr-photo" />
      <Section style={{ padding: "16px 20px 20px" }}>
        <TripBody d={d} cta={cta} />
      </Section>
    </Section>
  );
}

/** Dezelfde kaart als rij, voor een lijst van reizen: links twee beelden onder elkaar (het
 *  hoofdbeeld en beeld 2 van het arrangement, net als in de bestaande dealrij), rechts dezelfde
 *  regels. Beide beelden zijn even hoog (200 px, met de naad samen 406), zodat ze gelijk aflopen;
 *  is de tekst ernaast korter, dan valt de extra ruimte onder de tekst. Op een smal scherm valt de
 *  rij uit elkaar; de mails tonen daar de grote kaart (zie `.c-row` / `.c-card`). */
export function TripRow({ deal: d, cta = "Bekijk vakantie", top = "12px" }: { deal: TripDeal; cta?: string; top?: string }) {
  return (
    <Section style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "8px", marginTop: top, overflow: "hidden" }}>
      <Row>
        <Column style={{ width: "190px", verticalAlign: "top", fontSize: 0, lineHeight: 0, padding: 0 }}>
          <FotoVlak src={d.image} alt={d.title} href={d.url} hoogte="200px" />
          <div style={{ height: "6px", lineHeight: "6px", fontSize: "1px" }}>&nbsp;</div>
          <Link href={d.url}>
            <Img src={d.image2} alt="" width="190" height="200" style={{ display: "block", width: "190px", height: "200px", objectFit: "cover" }} />
          </Link>
        </Column>
        <Column style={{ verticalAlign: "top", padding: "16px 18px 18px" }}>
          <TripBody d={d} cta={cta} />
        </Column>
      </Row>
    </Section>
  );
}

/** De route in beeld: de kaart uit het prototype (zelfde stijl als op de vakantiepagina) met
 *  daaronder de hotels op volgorde, elk met zijn nummer van de kaart. */
export function RouteBlock({ mapImage, mapAlt, hotels, url }: { mapImage: string; mapAlt: string; hotels: TripHotel[]; url: string }) {
  return (
    <>
      <Link href={url}>
        <Img src={mapImage} alt={mapAlt} width="560" height="345" style={{ display: "block", width: "100%", height: "auto", borderRadius: "8px" }} />
      </Link>
      {hotels.map((h) => (
        <Row key={h.name} style={{ marginTop: "16px" }}>
          <Column style={{ width: "120px", verticalAlign: "top" }}>
            <Img src={h.image} alt={h.name} width="120" height="86" style={{ display: "block", width: "120px", height: "86px", objectFit: "cover", borderRadius: "4px" }} />
          </Column>
          <Column style={{ verticalAlign: "top", paddingLeft: "16px" }}>
            <Text style={{ ...s.name, margin: 0 }}>
              {/* Hetzelfde nummer als op de kaart, zodat je de hotels terugvindt */}
              <span style={{ display: "inline-block", width: "22px", height: "22px", backgroundColor: c.text, color: "#FFFFFF", borderRadius: "11px", fontSize: "13px", lineHeight: "22px", textAlign: "center", marginRight: "10px" }}>{h.nr}</span>
              {h.name}
            </Text>
            <Text style={{ ...s.muted, margin: "4px 0 0" }}>
              {h.place} · {h.nights}
            </Text>
            {h.note && <Text style={{ ...s.title, margin: "4px 0 0" }}>{h.note}</Text>}
          </Column>
        </Row>
      ))}
    </>
  );
}

/** Het reisschema: per dag één regel, met de dag links in de oranje kleur van de website. */
export function Itinerary({ days }: { days: string[] }) {
  return (
    <>
      {days.map((d, i) => (
        <Row key={d} style={{ marginTop: i ? "8px" : "12px" }}>
          <Column style={{ width: "64px", verticalAlign: "top" }}>
            <Text style={{ fontFamily: font.heading, fontWeight: 600, fontSize: "16px", lineHeight: "1.4", color: c.cta, margin: 0 }}>Dag {i + 1}</Text>
          </Column>
          <Column style={{ verticalAlign: "top" }}>
            <Text style={{ ...s.title, margin: 0 }}>{d}</Text>
          </Column>
        </Row>
      ))}
    </>
  );
}
