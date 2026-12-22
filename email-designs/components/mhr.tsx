import { Button, Column, Img, Link, Row, Section, Text } from "@react-email/components";
import * as React from "react";
import { s } from "./crm";
import { baseUrl, font, newsletter } from "./theme";

// Bouwstenen voor de MHR-mails (Multi Hotel Reis): een rondreis met eigen auto langs meerdere
// hotels. Ze staan los van `crm.tsx` (dat zijn de mails van Joris), zodat de MHR-route zijn eigen
// vorm kan krijgen zonder die mails te raken.
//
// De kaart hieronder volgt de route card van de website (zoekresultaten, vakanties):
//   collage: grote foto links, rechts het routekaartje met daaronder twee hotelfoto's
//   "Autovakantie met 3 hotels" met het auto-icoon, daaronder de plaatsen met een pin
//   de titel van de rondreis, "Autovakantie inclusief" in oranje met groene vinkjes
//   onderaan één rij: kortingsblokje, "Vanaf €799 €1.305" en de knop "Bekijk vakantie"
// Wat op de website over de foto heen staat (hartje, POPULAIR) laten we weg: tekst op een foto
// werkt niet in elke mailclient. De korting staat daarom, net als in de CRM-kaart, naast de prijs.

const c = newsletter.light;
const checkIcon = `${baseUrl}/images/mail/crm/check-groen.png`;
const pinIcon = `${baseUrl}/images/mail/crm/pin-donker.png`;
const autoIcon = `${baseUrl}/images/mail/mhr/auto-donker.png`;

/* Op een telefoon blijft de kaart staan zoals op de website: de collage, en daaronder prijs en
   knop op één regel. Alleen de tegels worden lager en de knop krijgt het korte label ("Bekijk"),
   anders past die regel niet op 375 px. Outlook kent mediaqueries niet en houdt de brede versie,
   wat daar klopt. */
export const mhrCss = `
@media only screen and (max-width: 480px) {
  .mhr-tile { height: 76px !important; }
  .mhr-photo { height: 232px !important; }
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
  /** Grote foto links in de collage. */
  image: string;
  /** Het brede routekaartje, in de rij-kaart. */
  mapImage: string;
  /** Het routekaartje als eerste tegel in de collage (zelfde verhouding als de tegels). */
  mapTile: string;
  /** De twee foto's onder het routekaartje. */
  tiles: [string, string];
  url: string;
  /** "-39%". */
  discount?: string;
  price: string;
  original?: string;
  /** "2 personen, 6 nachten". */
  priceFor: string;
};

/** Het fotogebied van de route card, net als op de website: links de grote foto van de reis,
 *  rechts een smalle kolom met drie tegels: het routekaartje en twee hotelfoto's. Op een telefoon
 *  blijft die indeling staan, alleen lager (76 px per tegel in plaats van 96, foto 232 in plaats
 *  van 292: 3 tegels + 2 naden van 2 px).
 *  De grote foto ligt als achtergrond in zijn cel, zodat hij meegroeit met de tegels ernaast, hoe
 *  breed de mail ook wordt. De tegels hebben een vaste hoogte en geen aspect-ratio: alleen zo zijn
 *  drie tegels plus twee naden altijd precies even hoog als de foto (3 x 96 + 2 x 2 = 292). */
function Collage({ d, mobile }: { d: TripDeal; mobile?: boolean }) {
  const tegel = mobile ? "76px" : "96px";
  const foto = mobile ? "232px" : "292px";
  return (
    <Row style={{ tableLayout: "fixed", width: "100%" }}>
      <Column style={{ width: "72%", verticalAlign: "top", fontSize: 0, lineHeight: 0 }}>
        {/* Vaste hoogte, geen min-height: zo krijgen de foto en de drie tegels hun hoogte op
            precies dezelfde manier en kunnen ze nooit uit elkaar lopen. */}
        <FotoVlak src={d.image} alt={d.title} href={d.url} hoogte={foto} klasse="mhr-photo" korting={d.discount} />
      </Column>
      <Column style={{ width: "28%", verticalAlign: "top", fontSize: 0, lineHeight: 0, paddingLeft: "2px" }}>
        {[d.mapTile, d.tiles[0], d.tiles[1]].map((src, i) => (
          <React.Fragment key={`${src}-${i}`}>
            {i > 0 && <div style={{ height: "2px", lineHeight: "2px", fontSize: "1px" }}>&nbsp;</div>}
            <Link href={d.url}>
              <Img src={src} alt="" width="155" height="96" className="mhr-tile" style={{ display: "block", width: "100%", height: tegel, objectFit: "cover" }} />
            </Link>
          </React.Fragment>
        ))}
      </Column>
    </Row>
  );
}

/** De regels onder de collage: soort vakantie, plaatsen, titel, inclusies en de prijsrij.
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
        {/* Prijs en knop op één regel, zoals op de website. De korting staat op de foto, niet in
            deze regel: anders past hij op een telefoon niet naast de knop zodra de bedragen vier
            cijfers hebben. De knop krijgt daar het korte label. */}
        <Row style={{ marginTop: "8px" }}>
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

/** De route card van de website als e-mail: collage, de regels eronder en de prijsrij. */
export function TripCard({ deal: d, cta = "Bekijk vakantie", mobile }: { deal: TripDeal; cta?: string; /** Mobiele opzet: foto boven, routekaartje op volle breedte eronder. */ mobile?: boolean }) {
  return (
    <Section style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "8px", overflow: "hidden" }}>
      <Collage d={d} mobile={mobile} />
      <Section style={{ padding: "16px 20px 20px" }}>
        <TripBody d={d} cta={cta} />
      </Section>
    </Section>
  );
}

/** Dezelfde kaart als rij, voor een lijst van reizen: links de foto met het routekaartje eronder,
 *  rechts dezelfde regels. Op een smal scherm valt die rij uit elkaar; de mails tonen daar de
 *  grote kaart (zie `.c-row` / `.c-card` in de commerciële mails). */
export function TripRow({ deal: d, cta = "Bekijk vakantie", top = "12px" }: { deal: TripDeal; cta?: string; top?: string }) {
  return (
    <Section style={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "8px", marginTop: top, overflow: "hidden" }}>
      <Row>
        {/* Drie beelden onder elkaar: de foto van de reis, een hotelfoto (even groot) en onderaan
            het routekaartje. Alle drie even hoog (134 px, samen met de naden 406), zodat de
            beelden altijd gelijk aflopen; is de tekst ernaast korter, dan valt de extra ruimte
            onder de tekst en niet onder de beelden. */}
        <Column style={{ width: "190px", verticalAlign: "top", fontSize: 0, lineHeight: 0, padding: 0 }}>
          <FotoVlak src={d.image} alt={d.title} href={d.url} hoogte="134px" korting={d.discount} />
          <div style={{ height: "2px", lineHeight: "2px", fontSize: "1px" }}>&nbsp;</div>
          <Link href={d.url}>
            <Img src={d.tiles[0]} alt="" width="190" height="134" style={{ display: "block", width: "190px", height: "134px", objectFit: "cover" }} />
          </Link>
          <div style={{ height: "2px", lineHeight: "2px", fontSize: "1px" }}>&nbsp;</div>
          <Link href={d.url}>
            <Img src={d.mapImage} alt="Routekaart" width="190" height="134" style={{ display: "block", width: "190px", height: "134px", objectFit: "cover" }} />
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

/** Wanneer de rondreis te boeken is: de maanden als blokjes naast elkaar, elk naar de
 *  vakantiepagina. Een rondreis heeft een seizoen (de hotels en de route zijn niet het hele jaar
 *  beschikbaar), dus het is nuttiger dan één losse datum. */
export function TravelPeriod({ months, url }: { months: string[]; url: string }) {
  return (
    <div style={{ marginTop: "10px" }}>
      {months.map((m) => (
        <Link key={m} href={url} style={{ display: "inline-block", margin: "8px 8px 0 0", backgroundColor: "#FFFFFF", border: "1px solid #E5E5E5", borderRadius: "4px", padding: "11px 16px", fontFamily: font.body, fontSize: "16px", lineHeight: "20px", color: c.text, textDecoration: "none" }}>
          {m}
        </Link>
      ))}
    </div>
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
