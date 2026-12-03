/**
 * Prijscommunicatie — welke variant van de prijsweergave actief is. Eén keuze voor het hele
 * prototype (homepage, zoekresultaten, dealpagina, room table, checkout), te wisselen via de
 * variant-switcher (PrijscommunicatieVariantSwitcher).
 *
 * Nieuwe variant: voeg hem toe aan PRICE_VARIANTS en werk hem uit in
 * usePrijscommunicatiePricing (rekenregel) en PrijscommunicatiePriceBlock (weergave). De
 * variant "huidig" is de prijsweergave van het redesign (R1) en blijft ongewijzigd.
 *
 * De keuze staat in een cookie (dus al bij de server-render goed, geen flits) en is deelbaar
 * als link met `?prijs=<id>`.
 */
export type PriceVariantId =
  | 'huidig'
  | 'pp-kosten-los'
  | 'pp-totaal'
  | 'arr-kosten-los'
  | 'all-in'
  | 'all-in-vergelijking'
  | 'all-in-leden'

export interface PriceCommVariant {
  id: PriceVariantId
  /** Korte naam, staat op het knopje en in de overlay. */
  name: string
  /** Eén regel: wat is er anders aan de prijsweergave. */
  description: string
}

export const PRICE_VARIANTS: PriceCommVariant[] = [
  { id: 'huidig', name: 'Huidig', description: 'De prijsweergave zoals die nu in het redesign staat.' },
  { id: 'pp-kosten-los', name: 'Per persoon + kosten los', description: 'Charmprijs per persoon, servicefee en toeristenbelasting apart eronder.' },
  { id: 'pp-totaal', name: 'Per persoon + totaalprijs', description: 'Charmprijs per persoon met eronder het totaal voor 2 personen, alles inbegrepen.' },
  { id: 'arr-kosten-los', name: 'Arrangementsprijs + kosten los', description: 'Prijs van het arrangement, servicefee en toeristenbelasting apart eronder.' },
  { id: 'all-in', name: 'Arrangementsprijs all-in', description: 'Eén charmprijs inclusief servicekosten en belasting.' },
  { id: 'all-in-vergelijking', name: 'All-in + vergelijking', description: 'All-in prijs met eronder wat hetzelfde via het hotel kost.' },
  { id: 'all-in-leden', name: 'All-in + ledenkorting', description: 'All-in prijs met 10% ledenkorting en het bedrag dat je bespaart.' },
]

const DEFAULT_ID: PriceVariantId = 'huidig'
const isKnown = (id: unknown): id is PriceVariantId => typeof id === 'string' && PRICE_VARIANTS.some(v => v.id === id)

export function usePrijscommunicatieVariant() {
  const cookie = useCookie<string>('vl_pc_variant', { default: () => DEFAULT_ID, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  // Gedeelde state naast de cookie: elke useCookie-aanroep heeft zijn eigen ref, dus zonder deze
  // state zou een keuze in de switcher de prijsblokken elders op de pagina niet direct bijwerken.
  // De deelbare link (?prijs=<id>) wint van de cookie, al bij de eerste aanroep, zodat de hele
  // pagina vanaf de server-render dezelfde variant toont.
  const state = useState<PriceVariantId>('pc-price-variant', () => {
    const fromUrl = useRoute().query.prijs
    if (isKnown(fromUrl)) { cookie.value = fromUrl; return fromUrl }
    return isKnown(cookie.value) ? cookie.value : DEFAULT_ID
  })
  const variant = computed<PriceVariantId>(() => state.value)
  const current = computed(() => PRICE_VARIANTS.find(v => v.id === variant.value)!)
  /** true voor de variant "Huidig": de pagina's tonen dan de ongewijzigde R1-prijsweergave. */
  const isCurrent = computed(() => variant.value === DEFAULT_ID)

  function setVariant(id: string) {
    if (!isKnown(id)) return
    state.value = id
    cookie.value = id
  }
  const is = (id: PriceVariantId) => variant.value === id

  return { variants: PRICE_VARIANTS, variant, current, isCurrent, setVariant, is }
}
