/**
 * Prijscommunicatie — welke variant van de prijsweergave actief is. Eén keuze voor het hele
 * prototype (homepage, zoekresultaten, dealpagina, room table, checkout), te wisselen via het
 * knopje onder het logo (PrijscommunicatieVariantSwitcher).
 *
 * Nieuwe variant: voeg hem toe aan PRICE_VARIANTS en lees op de plek van de prijs
 * `variant.value` (of `is('<id>')`) uit. De variant "huidig" is de prijsweergave van het
 * redesign (R1) en blijft ongewijzigd.
 *
 * De keuze staat in een cookie (dus al bij de server-render goed, geen flits) en is deelbaar
 * als link met `?prijs=<id>`.
 */
export interface PriceCommVariant {
  id: string
  /** Korte naam, staat op het knopje en in de overlay. */
  name: string
  /** Eén regel: wat is er anders aan de prijsweergave. */
  description: string
}

export const PRICE_VARIANTS: PriceCommVariant[] = [
  { id: 'huidig', name: 'Huidig', description: 'De prijsweergave zoals die nu in het redesign staat.' },
]

const DEFAULT_ID = 'huidig'
const isKnown = (id: unknown): id is string => typeof id === 'string' && PRICE_VARIANTS.some(v => v.id === id)

export function usePrijscommunicatieVariant() {
  const cookie = useCookie<string>('vl_pc_variant', { default: () => DEFAULT_ID, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const variant = computed(() => (isKnown(cookie.value) ? cookie.value : DEFAULT_ID))
  const current = computed(() => PRICE_VARIANTS.find(v => v.id === variant.value)!)

  function setVariant(id: string) {
    if (isKnown(id)) cookie.value = id
  }
  const is = (id: string) => variant.value === id

  return { variants: PRICE_VARIANTS, variant, current, setVariant, is }
}
