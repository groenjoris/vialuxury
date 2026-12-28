import type { TripDeal, TripHotel } from "../components/mhr";
import { baseUrl } from "../components/theme";
import reizen from "./mhr-reizen.json";

// De MHR-reizen (rondreizen met meerdere hotels) zoals ze op vialuxury.com staan: titel, prijzen,
// inclusies, hotels en foto's komen uit mhr-reizen.json, opgehaald met scripts/mhr-reisdata.py.
// De routekaartjes maakt scripts/mhr-routekaarten.mjs met de kaart uit het prototype.
// Zo staan in de mails alleen de keuzes (welke reizen, welke tekst), niet de losse gegevens.

type Reis = (typeof reizen)[keyof typeof reizen];

export const reisSlugs = Object.keys(reizen);

export function reis(slug: string): Reis {
  const r = (reizen as Record<string, Reis>)[slug];
  if (!r) throw new Error(`Onbekende MHR-reis: ${slug}. Haal hem op met scripts/mhr-reisdata.py.`);
  return r;
}

/** De routekaart van een reis. Zonder maat het brede kaartje, "groot" de kaart op volle breedte
 *  in de mail (de route in beeld). */
export function routeMap(slug: string, maat?: "groot"): string {
  return `${baseUrl}/images/mail/mhr/routekaart-${slug}${maat ? `-${maat}` : ""}.png`;
}

/** De vier regels die op de kaart van de website staan: de overnachtingen (die rekent de site zelf
 *  uit) plus de eerste drie inclusies van de reis. */
function kaartInclusies(r: Reis): string[] {
  const overnachting = `${r.nights} x Overnachting in ${r.hotels.length} bijzondere hotels`;
  return [overnachting, ...r.includes.filter((i): i is string => !!i).slice(0, 3)];
}

/** Een reis als route card voor de mail. `includes`: eigen inclusies in plaats van die van de
 *  kaart op de website. */
export function tripDeal(slug: string, opties?: { includes?: string[] }): TripDeal {
  const r = reis(slug);
  const fotos = r.photos.filter((p): p is string => !!p);
  const hotelFotos = r.hotels.map((h) => h.image).filter((p): p is string => !!p);
  return {
    tripType: r.tripType,
    places: r.places,
    title: r.title,
    includes: opties?.includes ?? kaartInclusies(r),
    image: fotos[0] ?? hotelFotos[0] ?? "",
    // Beeld 2 van het arrangement; heeft een reis er maar één, dan de foto van het tweede hotel.
    image2: fotos[1] ?? hotelFotos[1] ?? fotos[0] ?? "",
    mapImage: routeMap(slug),
    url: r.url,
    discount: r.discount ?? undefined,
    price: r.price ?? "",
    original: r.original ?? undefined,
    priceFor: r.priceFor,
  };
}

/** De hotels van een reis, genummerd zoals op de routekaart. `notes`: een eigen regel per hotel. */
export function tripHotels(slug: string, notes?: string[]): TripHotel[] {
  return reis(slug).hotels.map((h, i) => ({
    nr: h.nr,
    name: h.name ?? "",
    place: h.place ?? "",
    nights: h.nights,
    image: h.image ?? "",
    note: notes?.[i],
  }));
}
