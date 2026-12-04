/**
 * Prijscommunicatie — welke variant van de prijsweergave actief is. Eén keuze voor het hele
 * prototype (homepage, zoekresultaten, dealpagina, room table, checkout).
 *
 * De varianten vormen een raster (overzicht: /prijscommunicatie):
 *  - kolom A t/m E = hoe de prijs zelf staat (kosten los of alles inbegrepen, per persoon of totaal)
 *  - rij 1 t/m 8   = wat erbij staat (ledenkorting, de prijs bij los boeken, de besparing)
 * Een variant is een cel, bijv. "C4". Daarnaast bestaat "huidig": de ongewijzigde R1-weergave.
 *
 * De keuze staat in een cookie (dus al bij de server-render goed, geen flits) en is deelbaar
 * als link met `?prijs=<code>`. Rekenregels: usePrijscommunicatiePricing; weergave:
 * PrijscommunicatiePriceBlock.
 */
export type PriceUnit = 'pp' | 'total' | 'pp-total'
export type PriceColCode = 'A' | 'B' | 'C' | 'D' | 'E'

export interface PriceCol {
  code: PriceColCode
  /** Kosten (servicefee en toeristenbelasting) in de prijs, of los erbij. */
  costsIn: boolean
  /** Per persoon, totaal, of per persoon met het totaal eronder. */
  unit: PriceUnit
  group: string
  title: string
}
export interface PriceRow {
  nr: number
  /** 10% ledenkorting op de arrangementsprijs; de niet-ledenprijs staat doorgestreept. */
  member: boolean
  /** De prijs bij los boeken (alles apart geboekt) staat erbij. */
  hotel: boolean
  /** Het bespaarde bedrag staat erbij. */
  saving: boolean
  title: string
}

export const PRICE_COLS: PriceCol[] = [
  { code: 'A', costsIn: false, unit: 'pp', group: 'Kosten los', title: 'Per persoon' },
  { code: 'B', costsIn: false, unit: 'total', group: 'Kosten los', title: 'Totaal' },
  { code: 'C', costsIn: true, unit: 'pp', group: 'Alles inbegrepen', title: 'Per persoon' },
  { code: 'D', costsIn: true, unit: 'total', group: 'Alles inbegrepen', title: 'Totaal' },
  { code: 'E', costsIn: true, unit: 'pp-total', group: 'Alles inbegrepen', title: 'Per persoon + totaal' },
]
export const PRICE_ROWS: PriceRow[] = [
  { nr: 1, member: false, hotel: false, saving: false, title: 'Alleen de prijs' },
  { nr: 2, member: false, hotel: true, saving: false, title: '+ prijs los boeken' },
  { nr: 3, member: false, hotel: false, saving: true, title: '+ besparing' },
  { nr: 4, member: false, hotel: true, saving: true, title: '+ prijs los boeken en besparing' },
  { nr: 5, member: true, hotel: false, saving: false, title: 'Alleen de prijs' },
  { nr: 6, member: true, hotel: true, saving: false, title: '+ prijs los boeken' },
  { nr: 7, member: true, hotel: false, saving: true, title: '+ besparing' },
  { nr: 8, member: true, hotel: true, saving: true, title: '+ prijs los boeken en besparing' },
]

export const PRICE_CURRENT = 'huidig'
export interface PriceConfig { code: string; col: PriceCol; row: PriceRow }

/** "C4" -> kolom C, rij 4. `null` voor "huidig" of een onbekende code. */
export function priceConfigOf(id: unknown): PriceConfig | null {
  if (typeof id !== 'string') return null
  const m = /^([A-E])([1-8])$/.exec(id.toUpperCase())
  if (!m) return null
  const col = PRICE_COLS.find(c => c.code === m[1])!
  const row = PRICE_ROWS.find(r => r.nr === Number(m[2]))!
  return { code: `${col.code}${row.nr}`, col, row }
}
const normalize = (id: unknown): string | null =>
  id === PRICE_CURRENT ? PRICE_CURRENT : (priceConfigOf(id)?.code ?? null)

export function usePrijscommunicatieVariant() {
  const cookie = useCookie<string>('vl_pc_variant', { default: () => PRICE_CURRENT, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  // Gedeelde state naast de cookie: elke useCookie-aanroep heeft zijn eigen ref, dus zonder deze
  // state zouden de prijsblokken elders op de pagina niet direct meewisselen. De deelbare link
  // (?prijs=<code>) wint van de cookie, al bij de eerste aanroep, zodat de hele pagina vanaf de
  // server-render dezelfde variant toont.
  const state = useState<string>('pc-price-variant', () => {
    const fromUrl = normalize(useRoute().query.prijs)
    if (fromUrl) { cookie.value = fromUrl; return fromUrl }
    return normalize(cookie.value) ?? PRICE_CURRENT
  })
  const variant = computed(() => state.value)
  const config = computed(() => priceConfigOf(state.value))
  /** true voor "Huidig": de pagina's tonen dan de ongewijzigde R1-prijsweergave. */
  const isCurrent = computed(() => !config.value)
  /** Korte naam voor de knop en het label: "Huidig" of de celcode. */
  const label = computed(() => config.value?.code ?? 'Huidig')

  // Euroteken aan of uit (schakelaar op het overzicht), geldt voor alle varianten.
  const euroCookie = useCookie<string>('vl_pc_euro', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const euro = useState<boolean>('pc-price-euro', () => euroCookie.value !== '0')
  function setEuro(on: boolean) {
    euro.value = on
    euroCookie.value = on ? '1' : '0'
  }

  // Flexibel reisgezelschap (schakelaar op het overzicht): aan = we bieden ook 1 en 3 personen
  // aan, dus bij een prijs per persoon hoeft "op basis van 2 personen" er niet bij. Standaard uit.
  const flexCookie = useCookie<string>('vl_pc_flex', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const flexGroup = useState<boolean>('pc-price-flex', () => flexCookie.value === '1')
  function setFlexGroup(on: boolean) {
    flexGroup.value = on
    flexCookie.value = on ? '1' : '0'
  }
  // De prijs bij los boeken doorstrepen (schakelaar op het overzicht; juridisch nog te toetsen).
  const strikeCookie = useCookie<string>('vl_pc_strike', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const strikeLoose = useState<boolean>('pc-price-strike', () => strikeCookie.value === '1')
  function setStrikeLoose(on: boolean) {
    strikeLoose.value = on
    strikeCookie.value = on ? '1' : '0'
  }

  function setVariant(id: string) {
    const known = normalize(id)
    if (!known) return
    state.value = known
    cookie.value = known
  }

  return { cols: PRICE_COLS, rows: PRICE_ROWS, variant, config, isCurrent, label, setVariant, euro, setEuro, flexGroup, setFlexGroup, strikeLoose, setStrikeLoose }
}
