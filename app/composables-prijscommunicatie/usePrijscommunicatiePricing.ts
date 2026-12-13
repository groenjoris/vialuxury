/**
 * Prijscommunicatie — rekenregels van de varianten. Eén bron voor elk bedrag (dealkaart,
 * dealpagina, kalender, room table, kassabon, overzichtstabel), zodat de prijs overal dezelfde
 * is en elke uitsplitsing optelt tot het totaal.
 *
 * Invoer is steeds de R1-prijs: `base` = arrangement voor 2 personen zonder kosten, `original` =
 * de doorgestreepte R1-prijs (alles los bij het hotel).
 *
 * Vaste keuzes (voorbeeldwaarden van het prototype):
 *  - servicekosten €27,50 per boeking; toeristenbelasting €1,975 p.p.p.n. (2 personen, 2 nachten:
 *    samen €35,40)
 *  - zonder charmprijs (schakelaar uit) toont het prijsblok de prijs naar boven afgerond op hele
 *    euro's; de kassabon rekent exact en valt dan iets lager uit
 *  - charmprijs (schakelaar, standaard aan): naar boven afgerond op het eerstvolgende hele bedrag dat op een 9 eindigt. Geldt
 *    voor de prijs per persoon en voor de totaalprijs waar alles in zit; de totaalprijs met kosten
 *    los is de R1-prijs zelf
 *  - ledenkorting: de ledenprijs is de gewone prijs; niet-leden betalen meer, zoveel dat de
 *    ledenprijs 10% onder de niet-ledenprijs van het arrangement ligt (niet van servicekosten of
 *    belasting). De korting maakt het dus niet goedkoper, maar duurder voor wie geen lid is
 *  - "los boeken": alles apart geboekt (hotel, diner, tickets), inclusief toeristenbelasting, op
 *    hele euro's. Heet niet "via hotel": in een arrangement zit soms meer dan het hotel levert
 *  - besparing: altijd het verschil met wat de gast echt betaalt (dus inclusief kosten, ook in
 *    de kolommen met kosten los), in dezelfde eenheid als de prijs. Als bedrag ("Je bespaart
 *    €241") of, in de rijen met los boeken, als percentage ("39% voordeliger dan los boeken")
 */
import { usePrijscommunicatieVariant, priceConfigOf, type PriceConfig } from './usePrijscommunicatieVariant'

export const PC_SERVICE_FEE = 27.5
export const PC_TOURIST_TAX_PPPN = 1.975
export const PC_MEMBER_DISCOUNT = 0.1
export const PC_PERSONS_PER_ROOM = 2
/** ViaLuxury punten per boeking (voorbeeldwaarde voor de schakelaar "ViaLuxury punten"). */
export const PC_POINTS = 30

const round2 = (n: number) => Math.round(n * 100) / 100

/** Naar boven afronden op het eerstvolgende hele bedrag dat op een 9 eindigt. */
export function charmUp(amount: number): number {
  const n = Math.ceil(amount - 1e-9)
  return n + (9 - (n % 10))
}

export interface PriceLine {
  label: string
  amount: number
  /** Slotregel: vet met een lijn erboven. */
  total?: boolean
  /** Tussenuitkomst: vet. */
  strong?: boolean
  /** Lijn erboven (begin van een nieuwe stap in de som). */
  rule?: boolean
  /** Toelichting: alleen tekst, klein, zonder bedrag. */
  note?: boolean
}

export interface PriceQuote {
  /** De cel van het raster; `null` voor "Huidig". */
  config: PriceConfig | null
  nights: number
  persons: number
  /** De prijs staat per persoon. */
  isPp: boolean
  /** Het grote bedrag (in de eenheid van de variant). */
  price: number
  /** Doorgestreepte niet-ledenprijs, zelfde eenheid; `null` zonder ledenkorting. */
  was: number | null
  /** Wat het prijsblok toont. Met charmprijs gelijk aan `price` / `was` / `paid`; zonder charmprijs
   *  naar boven afgerond op hele euro's. De kassabon rekent met het exacte bedrag, dat dan iets
   *  lager uitvalt (zoals Booking en Trip het doen). */
  shownPrice: number
  shownWas: number | null
  shownPaid: number
  /** De eenheid achter het grote bedrag: "p.p.", "p.p. per nacht" (F) of leeg (totaal). */
  unitLabel: string
  /** Arrangement zonder servicekosten en toeristenbelasting (vóór ledenkorting), totaal. */
  arrangement: number
  serviceFee: number
  touristTax: number
  costs: number
  /** Ledenkorting in euro's, totaal. */
  memberDiscount: number
  /** Wat de gast betaalt, alles inbegrepen, totaal. */
  paid: number
  /** Hetzelfde zonder ledenkorting. */
  paidNonMember: number
  /** Alles los via het hotel, totaal. */
  viaHotel: number
  /** Via het hotel en de besparing in de eenheid van de variant. */
  hotelShown: number
  savingShown: number
  /** Wat de gast per boeking meer betaalt door het afronden naar een charmprijs (0 zonder afronding). */
  charmMargin: number
  /** Hoeveel procent voordeliger dan los boeken (op wat de gast echt betaalt). */
  savingPct: number
  /** Prijsopbouw voor het i-tje; de laatste regel is het totaal. */
  lines: PriceLine[]
  /** De besparing als rekensom. */
  savingLines: PriceLine[]
}

export interface QuoteInput { base: number; original?: number; nights: number }

/** Schakelaars die de som veranderen: charmprijs (standaard aan) en ledenkorting (standaard uit). */
export interface QuoteOptions { charm?: boolean; member?: boolean }

export function quoteFor(variant: string, input: QuoteInput, opts: QuoteOptions = {}): PriceQuote {
  // Charmprijs uit: de prijs zoals hij uit de som komt (met centen).
  const up = opts.charm === false ? round2 : charmUp
  const config = priceConfigOf(variant)
  const persons = PC_PERSONS_PER_ROOM
  const nights = input.nights
  const base = input.base
  const serviceFee = PC_SERVICE_FEE
  const touristTax = round2(PC_TOURIST_TAX_PPPN * persons * nights)
  const costs = round2(serviceFee + touristTax)
  // `isPp`: het grote bedrag staat per persoon. `perNight` (F en G): per persoon per nacht. De
  // charmprijs en de ledenkorting gelden op het grote bedrag zelf, dus per persoon of per persoon
  // per nacht (`calcDiv`); het totaal is dat bedrag maal personen (maal nachten).
  const isPp = !!config && config.col.unit !== 'total'
  const calcPp = isPp
  const perNight = !!config && (config.col.unit === 'ppn-total' || config.col.unit === 'ppn')
  const calcDiv = persons * (perNight ? nights : 1)
  const costsIn = !!config && config.col.costsIn

  // De gewone prijs van de variant (in de rijen met ledenkorting is dit de ledenprijs).
  let arr = base
  let paid = round2(base + costs)
  if (config) {
    if (costsIn) {
      paid = calcPp ? round2(up((base + costs) / calcDiv) * calcDiv) : up(base + costs)
      arr = round2(paid - costs)
    }
    else {
      arr = calcPp ? round2(up(base / calcDiv) * calcDiv) : base
      paid = round2(arr + costs)
    }
  }
  // Ledenkorting maakt het niet goedkoper voor leden maar duurder voor niet-leden: de ledenprijs is
  // de gewone prijs, de niet-ledenprijs ligt zoveel hoger dat de ledenprijs er 10% onder zit
  // (arrangement / 0,9). Per persoon een heel bedrag, zodat de p.p.-prijs heel blijft.
  const memberDiscount = config && opts.member
    ? (calcPp ? Math.round(arr / (1 - PC_MEMBER_DISCOUNT) * PC_MEMBER_DISCOUNT / calcDiv) * calcDiv : Math.round(arr / (1 - PC_MEMBER_DISCOUNT) * PC_MEMBER_DISCOUNT))
    : 0
  /** Arrangement vóór ledenkorting (de niet-ledenprijs van het arrangement). */
  const arrangement = round2(arr + memberDiscount)
  const paidNonMember = round2(paid + memberDiscount)
  const viaHotel = Math.round(Math.max(input.original ?? base, base) + touristTax)

  // Het grote bedrag: met kosten erin wat de gast betaalt, anders alleen het arrangement.
  const headlineNonMember = costsIn ? paidNonMember : arrangement
  const headline = headlineNonMember - memberDiscount
  const div = isPp ? persons * (perNight ? nights : 1) : 1
  const ceil = (n: number) => Math.ceil(n - 1e-9)
  const price = round2(headline / div)
  const was = memberDiscount ? round2(headlineNonMember / div) : null
  const hotelShown = Math.round(viaHotel / div)
  const savingShown = Math.round(hotelShown - paid / div)

  const eur = (n: number) => `€${n.toLocaleString('nl-NL', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const nightsWord = `${nights} ${nights === 1 ? 'nacht' : 'nachten'}`
  let lines: PriceLine[]
  if (calcPp && !perNight && !memberDiscount) {
    // Prijs per persoon: de som laat zien dat de prijs maal het aantal personen gaat ("2 personen x €165"),
    // dan een rechte optelsom tot het totaal, en als kleine regel eronder waar de gast wat betaalt.
    const where: PriceLine = { label: `Je betaalt ${eur(round2(paid - touristTax))} nu online bij ViaLuxury en ${eur(touristTax)} toeristenbelasting later bij het hotel.`, amount: 0, note: true }
    lines = costsIn
      ? [
          { label: `Totaal: ${persons} personen x ${eur(price)}`, amount: paid, strong: true },
          { label: 'Servicekosten en toeristenbelasting zitten in de prijs.', amount: 0, note: true },
          where,
        ]
      : [
          { label: `Arrangement: ${persons} personen x ${eur(price)}`, amount: arrangement, strong: true },
          { label: 'Servicekosten (per boeking)', amount: serviceFee },
          { label: `Toeristenbelasting (${persons} personen, ${nightsWord})`, amount: touristTax },
          { label: `Totaal voor ${persons} personen`, amount: paid, total: true },
          where,
        ]
  }
  else {
    lines = [
      { label: `Arrangement, ${persons} personen, ${nights} ${nights === 1 ? 'nacht' : 'nachten'}`, amount: arrangement },
    ]
    if (memberDiscount) lines.push({ label: '10% ledenkorting op het arrangement', amount: -memberDiscount })
    // De som is gesplitst naar waar de gast betaalt: het arrangement en de servicekosten nu online bij
    // ViaLuxury, de toeristenbelasting later bij het hotel. Samen het totaal.
    lines.push(
      { label: 'Servicekosten', amount: serviceFee },
      { label: 'Nu online bij ViaLuxury', amount: round2(paid - touristTax), strong: true, rule: true },
      { label: 'Later bij het hotel (toeristenbelasting)', amount: touristTax, strong: true },
      { label: 'Totaal', amount: paid, total: true },
    )
    if (calcPp) lines.push({ label: 'Per persoon, incl. belastingen en toeslagen', amount: round2(paid / persons) })
    if (perNight) lines.push({ label: 'Per persoon per nacht', amount: round2(paid / persons / nights) })
  }

  return {
    config, nights, persons, isPp, price, was, arrangement, serviceFee, touristTax, costs, memberDiscount,
    unitLabel: perNight ? 'p.p. per nacht' : (isPp ? 'p.p.' : ''),
    shownPrice: opts.charm === false || perNight ? ceil(price) : price,
    shownWas: was == null ? null : (opts.charm === false || perNight ? ceil(was) : was),
    shownPaid: opts.charm === false ? Math.ceil(paid - 1e-9) : paid,
    paid, paidNonMember, viaHotel, hotelShown, savingShown, lines,
    charmMargin: config ? round2(paid - (base + costs)) : 0,
    savingPct: viaHotel ? Math.round((viaHotel - paid) / viaHotel * 100) : 0,
    savingLines: savingLinesFor(viaHotel, paidNonMember, memberDiscount, touristTax),
  }
}

/** Besparing als rekensom, van boven naar beneden: wat het los geboekt kost, wat hetzelfde
 *  bij ViaLuxury kost, het verschil; met ledenkorting gaat die er daarna nog af, dan volgt de
 *  eindprijs en als slotregel de totale besparing. */
export function savingLinesFor(viaHotel: number, paidNonMember: number, memberDiscount: number, touristTax = 0): PriceLine[] {
  // In beide bedragen zit de toeristenbelasting; die betaalt de gast bij het hotel, niet online.
  const taxNote: PriceLine[] = touristTax
    ? [{ label: `In beide bedragen zit €${touristTax.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} toeristenbelasting. Die betaal je bij het hotel, de rest online bij ViaLuxury.`, amount: 0, note: true }]
    : []
  const arrangementSaving = Math.round(viaHotel - paidNonMember)
  const out: PriceLine[] = [
    { label: 'Gemiddelde prijs bij los boeken', amount: viaHotel },
    { label: 'Hetzelfde als arrangement bij ViaLuxury', amount: paidNonMember },
  ]
  if (!memberDiscount) {
    out.push({ label: 'Je bespaart gemiddeld', amount: arrangementSaving, total: true }, ...taxNote)
    return out
  }
  out.push(
    { label: 'Je bespaart gemiddeld', amount: arrangementSaving, strong: true },
    { label: 'Extra 10% ledenkorting', amount: -memberDiscount, rule: true },
    { label: 'Jouw prijs', amount: round2(paidNonMember - memberDiscount), strong: true },
    { label: 'Totale besparing', amount: arrangementSaving + memberDiscount, total: true },
    ...taxNote,
  )
  return out
}

export interface TotalsRow { quantity: number; base: number; original?: number }
export interface PriceTotals {
  config: PriceConfig | null
  rooms: number
  persons: number
  nights: number
  /** Per gekozen kamer: aantal x arrangement (zonder kosten, vóór ledenkorting). */
  amounts: number[]
  serviceFee: number
  touristTax: number
  memberDiscount: number
  nonMember: number
  total: number
  /** Wat de gast nu online afrekent: alles behalve de toeristenbelasting. */
  online: number
  /** De prijs van de variant is alles inbegrepen: de bedragen per kamer zijn dan mét kosten. */
  allIn: boolean
  /** De variant rekent per persoon: per kamer de prijs per persoon (vóór ledenkorting), voor "2 personen x €189". */
  isPp: boolean
  pp: number[]
  /** Alles inbegrepen met meer dan één kamer: de servicekosten zitten in elke kamerprijs maar gelden één keer per boeking;
   *  dit bedrag gaat er daarom weer af (0 bij één kamer of kosten los). */
  feeSaving: number
  perPerson: number
  viaHotel: number
  saving: number
  savingPct: number
  savingLines: PriceLine[]
}

/** Kassabon: de gekozen kamers bij elkaar. De servicekosten tellen één keer per boeking. */
export function totalsFor(variant: string, rows: TotalsRow[], nights: number, opts: QuoteOptions = {}): PriceTotals {
  const config = priceConfigOf(variant)
  const rooms = rows.reduce((s, r) => s + r.quantity, 0)
  const persons = rooms * PC_PERSONS_PER_ROOM
  const quotes = rows.map(r => quoteFor(variant, { base: r.base, original: r.original, nights }, opts))
  const allIn = !!config && config.col.costsIn
  const isPp = !!config && config.col.unit !== 'total'
  const touristTax = round2(PC_TOURIST_TAX_PPPN * persons * nights)
  const memberDiscount = rows.reduce((sum, r, i) => sum + r.quantity * quotes[i]!.memberDiscount, 0)
  // Alles inbegrepen: de prijs van de kamer is wat de gast betaalt, dus het totaal is de som van de kamers
  // ("4 personen x €189" klopt dan ook bij twee kamers). Kosten los: arrangement per kamer, dan één keer de
  // servicekosten per boeking en de toeristenbelasting.
  const amounts = rows.map((r, i) => round2((allIn ? quotes[i]!.paidNonMember : quotes[i]!.arrangement) * r.quantity))
  const pp = quotes.map(q => round2((allIn ? q.paidNonMember : q.arrangement) / q.persons))
  const sum = amounts.reduce((s, n) => s + n, 0)
  const serviceFee = rooms ? PC_SERVICE_FEE : 0
  const feeSaving = allIn && rooms > 1 ? round2(PC_SERVICE_FEE * (rooms - 1)) : 0
  const nonMember = allIn ? round2(sum - feeSaving) : round2(sum + serviceFee + touristTax)
  const total = round2(nonMember - memberDiscount)
  const viaHotel = Math.round(rows.reduce((s, r) => s + r.quantity * Math.max(r.original ?? r.base, r.base), 0) + touristTax)
  return {
    config, rooms, persons, nights, amounts, serviceFee, touristTax, memberDiscount, nonMember, total,
    online: round2(total - touristTax), allIn, isPp, pp, feeSaving,
    perPerson: persons ? round2(total / persons) : 0, viaHotel, saving: Math.round(viaHotel - total),
    savingPct: viaHotel ? Math.round((viaHotel - total) / viaHotel * 100) : 0,
    savingLines: savingLinesFor(viaHotel, nonMember, memberDiscount, touristTax),
  }
}

/** "389" of, bij centen, "35,40" (zonder euroteken). */
export function formatNumber(amount: number): string {
  const abs = Math.abs(amount)
  const whole = Math.abs(abs - Math.round(abs)) < 0.005
  return abs.toLocaleString('nl-NL', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 })
}

export function usePrijscommunicatiePricing() {
  const { allInText, variant, config, isCurrent, euro, flexGroup, charm, member, points, priceFor, compactPrice, pctStyle, plain } = usePrijscommunicatieVariant()
  /** De stand van de schakelaars die de som veranderen. */
  const opts = computed<QuoteOptions>(() => ({ charm: charm.value, member: member.value }))
  const quote = (input: QuoteInput) => quoteFor(variant.value, input, opts.value)
  const totals = (rows: TotalsRow[], nights: number) => totalsFor(variant.value, rows, nights, opts.value)
  /** Bedrag met of zonder euroteken (schakelaar op het overzicht). */
  const fmt = (amount: number) => `${euro.value ? '€' : ''}${formatNumber(amount)}`
  /** Altijd mét euroteken: voor het bespaarde bedrag, dat zonder teken geen bedrag lijkt. */
  const fmtEuro = (amount: number) => `€${formatNumber(amount)}`
  /** Het bedrag dat een kalenderdag toont: in "Huidig" de R1-prijs, anders het grote bedrag van de variant. */
  const dayPrice = (base: number, nights: number) => (isCurrent.value ? base : quote({ base, nights }).shownPrice)
  /** Eén zin bij een kalender: welke prijs er per dag staat (per persoon of totaal, met of zonder kosten). */
  const priceKind = (nights: number) => {
    const col = config.value?.col
    if (!col) return ''
    const n = `${nights} ${nights === 1 ? 'nacht' : 'nachten'}`
    const costs = col.costsIn ? allInText.value : 'exclusief servicekosten en toeristenbelasting'
    if (col.unit === 'total') return `De prijzen zijn voor ${PC_PERSONS_PER_ROOM} personen, ${n}, ${costs}.`
    if (col.unit.startsWith('ppn')) return `De prijzen zijn per persoon per nacht, ${costs}.`
    return `De prijzen zijn per persoon voor ${n}, ${costs}.`
  }
  /** De dagprijs in de kalender is per persoon (staat er klein onder). */
  const dayPp = computed(() => !!config.value && config.value.col.unit !== 'total')
  return { priceKind, dayPp, variant, config, isCurrent, euro, flexGroup, charm, member, points, priceFor, compactPrice, pctStyle, plain, opts, quote, totals, dayPrice, fmt, fmtEuro }
}
