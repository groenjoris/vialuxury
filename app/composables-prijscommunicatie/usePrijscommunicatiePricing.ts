/**
 * Prijscommunicatie — rekenregels per variant. Eén bron voor elk bedrag dat de varianten tonen
 * (dealkaart, dealpagina, kalender, room table, kassabon), zodat de prijs overal dezelfde is en
 * de uitsplitsing achter het i-tje altijd optelt tot het totaal.
 *
 * Invoer is steeds de R1-prijs: `base` = arrangementsprijs voor 2 personen zonder kosten,
 * `original` = de doorgestreepte prijs (los geboekt bij het hotel).
 *
 * Kosten (voorbeeldwaarden van het prototype):
 *  - servicefee €27,50 per boeking
 *  - toeristenbelasting €1,975 p.p.p.n. (2 personen, 2 nachten = €7,90; samen €35,40)
 *
 * Charmprijs: naar boven afgerond op het eerstvolgende hele bedrag dat op een 9 eindigt.
 *
 * Per variant:
 *  - pp-kosten-los       p.p. = charm(base / 2); kosten komen er los bij
 *  - pp-totaal           p.p. = charm((base + kosten) / 2); totaal = 2 x p.p., alles inbegrepen
 *  - arr-kosten-los      arrangement = base; kosten komen er los bij
 *  - all-in              totaal = charm(base + kosten)
 *  - all-in-vergelijking als all-in, met "Via hotel" = original + toeristenbelasting
 *  - all-in-leden        niet-ledenprijs = charm(base + kosten); ledenprijs = 10% lager;
 *                        besparing = prijs via het hotel - ledenprijs
 */
import { usePrijscommunicatieVariant, type PriceVariantId } from './usePrijscommunicatieVariant'

export const PC_SERVICE_FEE = 27.5
export const PC_TOURIST_TAX_PPPN = 1.975
export const PC_MEMBER_DISCOUNT = 0.1
export const PC_PERSONS_PER_ROOM = 2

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
}

export interface PriceQuote {
  variant: PriceVariantId
  nights: number
  persons: number
  /** Het grote bedrag van deze variant (p.p., arrangement of all-in). */
  headline: number
  /** Prijs per persoon (alleen de p.p.-varianten). */
  perPerson: number | null
  /** Arrangement zonder servicefee en toeristenbelasting. */
  arrangement: number
  serviceFee: number
  touristTax: number
  /** Servicefee + toeristenbelasting. */
  costs: number
  /** Ledenkorting in euro's (alleen all-in-leden, anders 0). */
  memberDiscount: number
  /** All-in vóór ledenkorting. */
  nonMember: number
  /** Wat de gast betaalt, alles inbegrepen. */
  allIn: number
  /** Hetzelfde los via het hotel (doorgestreepte R1-prijs + toeristenbelasting). */
  viaHotel: number
  /** viaHotel - allIn. */
  saving: number
  /** Uitsplitsing voor het i-tje; de laatste regel is het totaal. */
  lines: PriceLine[]
  /** Uitsplitsing van de besparing (ledenvariant): hotelprijs, arrangementsvoordeel, ledenkorting, totaal. */
  savingLines: PriceLine[]
}

export interface QuoteInput { base: number; original?: number; nights: number; persons?: number }

export function quoteFor(variant: PriceVariantId, input: QuoteInput): PriceQuote {
  const persons = input.persons ?? PC_PERSONS_PER_ROOM
  const nights = input.nights
  const base = input.base
  const serviceFee = PC_SERVICE_FEE
  const touristTax = round2(PC_TOURIST_TAX_PPPN * persons * nights)
  const costs = round2(serviceFee + touristTax)

  let perPerson: number | null = null
  let arrangement = base
  let nonMember = round2(base + costs)
  let memberDiscount = 0

  switch (variant) {
    case 'pp-kosten-los':
      perPerson = charmUp(base / persons)
      arrangement = perPerson * persons
      nonMember = round2(arrangement + costs)
      break
    case 'pp-totaal':
      perPerson = charmUp((base + costs) / persons)
      nonMember = perPerson * persons
      arrangement = round2(nonMember - costs)
      break
    case 'all-in':
    case 'all-in-vergelijking':
      nonMember = charmUp(base + costs)
      arrangement = round2(nonMember - costs)
      break
    case 'all-in-leden':
      nonMember = charmUp(base + costs)
      arrangement = round2(nonMember - costs)
      memberDiscount = Math.round(nonMember * PC_MEMBER_DISCOUNT)
      break
    default:
      break
  }

  const allIn = round2(nonMember - memberDiscount)
  // Vergelijkingsbedragen op hele euro's: centen maken "Via hotel" en "Bespaar" onnodig druk.
  const viaHotel = Math.round(Math.max(input.original ?? base, base) + touristTax)
  const headline =
    perPerson != null ? perPerson
    : variant === 'arr-kosten-los' || variant === 'huidig' ? arrangement
    : allIn

  const lines: PriceLine[] = [
    { label: `Arrangement, ${persons} personen, ${nights} ${nights === 1 ? 'nacht' : 'nachten'}`, amount: arrangement },
    { label: 'Servicefee', amount: serviceFee },
    { label: 'Toeristenbelasting', amount: touristTax },
  ]
  if (memberDiscount) lines.push({ label: 'Ledenkorting 10%', amount: -memberDiscount })
  lines.push({ label: 'Totaal', amount: allIn, total: true })

  const savingLines = savingLinesFor(viaHotel, nonMember, memberDiscount)

  return {
    savingLines,
    variant, nights, persons, headline, perPerson, arrangement, serviceFee, touristTax, costs,
    memberDiscount, nonMember, allIn, viaHotel, saving: Math.round(viaHotel - allIn), lines,
  }
}

/** Besparing als rekensom, van boven naar beneden: wat het los bij het hotel kost, wat hetzelfde
 *  bij ViaLuxury kost, het verschil (de besparing), daar de ledenkorting af, en dan de eindprijs.
 *  De laatste regel herhaalt de totale besparing, het bedrag achter "Je bespaart". */
export function savingLinesFor(viaHotel: number, nonMember: number, memberDiscount: number): PriceLine[] {
  const arrangementSaving = Math.max(0, Math.round(viaHotel - nonMember))
  return [
    { label: 'Alles los geboekt bij het hotel', amount: viaHotel },
    { label: 'Hetzelfde als arrangement bij ViaLuxury', amount: nonMember },
    { label: 'Je bespaart', amount: arrangementSaving, strong: true },
    { label: 'Extra 10% ledenkorting', amount: -memberDiscount, rule: true },
    { label: 'Jouw prijs', amount: nonMember - memberDiscount, strong: true },
    { label: 'Totale besparing', amount: arrangementSaving + memberDiscount, total: true },
  ]
}

export interface TotalsRow { label: string; sub?: string[]; quantity: number; base: number; original?: number }
export interface PriceTotals {
  variant: PriceVariantId
  rooms: number
  persons: number
  nights: number
  /** Per gekozen kamer: aantal x arrangement (zonder kosten). */
  rows: { label: string; sub?: string[]; quantity: number; amount: number }[]
  serviceFee: number
  touristTax: number
  memberDiscount: number
  nonMember: number
  total: number
  perPerson: number
  viaHotel: number
  saving: number
  savingLines: PriceLine[]
}

/** Kassabon: de gekozen kamers bij elkaar. De servicefee telt één keer per boeking. */
export function totalsFor(variant: PriceVariantId, rows: TotalsRow[], nights: number): PriceTotals {
  const rooms = rows.reduce((s, r) => s + r.quantity, 0)
  const persons = rooms * PC_PERSONS_PER_ROOM
  const out = rows.map((r) => {
    const q = quoteFor(variant, { base: r.base, original: r.original, nights })
    return { label: r.label, sub: r.sub, quantity: r.quantity, amount: round2(q.arrangement * r.quantity) }
  })
  const arrangement = out.reduce((s, r) => s + r.amount, 0)
  const serviceFee = rooms ? PC_SERVICE_FEE : 0
  const touristTax = round2(PC_TOURIST_TAX_PPPN * persons * nights)
  const nonMember = round2(arrangement + serviceFee + touristTax)
  const memberDiscount = variant === 'all-in-leden' ? Math.round(nonMember * PC_MEMBER_DISCOUNT) : 0
  const total = round2(nonMember - memberDiscount)
  const viaHotel = Math.round(rows.reduce((s, r) => s + r.quantity * Math.max(r.original ?? r.base, r.base), 0) + touristTax)
  return {
    variant, rooms, persons, nights, rows: out, serviceFee, touristTax, memberDiscount, nonMember, total,
    perPerson: persons ? round2(total / persons) : 0, viaHotel, saving: Math.round(viaHotel - total),
    savingLines: savingLinesFor(viaHotel, nonMember, memberDiscount),
  }
}

/** "€389" of, bij centen, "€35,40". */
export function formatAmount(amount: number): string {
  const abs = Math.abs(amount)
  const whole = Math.abs(abs - Math.round(abs)) < 0.005
  return `€${abs.toLocaleString('nl-NL', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 })}`
}

export function usePrijscommunicatiePricing() {
  const { variant, isCurrent } = usePrijscommunicatieVariant()
  const quote = (input: QuoteInput) => quoteFor(variant.value, input)
  const totals = (rows: TotalsRow[], nights: number) => totalsFor(variant.value, rows, nights)
  /** Het bedrag dat een kalenderdag toont: in "Huidig" de R1-prijs, anders het grote bedrag van de variant. */
  const dayPrice = (base: number, nights: number) => (isCurrent.value ? base : quote({ base, nights }).headline)
  return { variant, isCurrent, quote, totals, dayPrice, formatAmount }
}
