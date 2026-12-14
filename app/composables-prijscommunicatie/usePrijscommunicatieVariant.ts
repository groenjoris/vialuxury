/**
 * Prijscommunicatie — welke variant van de prijsweergave actief is. Eén keuze voor het hele
 * prototype (homepage, zoekresultaten, dealpagina, room table, checkout).
 *
 * De varianten vormen een raster (overzicht: /prijscommunicatie):
 *  - letter A t/m I = hoe de prijs zelf staat (kosten los of alles inbegrepen, per persoon of
 *                     totaal); op het overzicht zijn dit de rijen. In de code `col` / PRICE_COLS
 *  - cijfer 1 t/m 3 = wat er onderaan bij staat (niets, "x% voordeliger dan los boeken", of
 *                     "Je bespaart €x"); op het overzicht de kolommen. In de code `row` / PRICE_ROWS
 * Een variant is een cel, bijv. "C3". Daarnaast bestaat "huidig": de ongewijzigde R1-weergave.
 * Ledenkorting is geen deel van de variant maar een schakelaar (`member`), net als het euroteken.
 *
 * De keuze staat in een cookie (dus al bij de server-render goed, geen flits) en is deelbaar
 * als link met `?prijs=<code>`. Rekenregels: usePrijscommunicatiePricing; weergave:
 * PrijscommunicatiePriceBlock.
 */
export type PriceUnit = 'pp' | 'total' | 'pp-total' | 'ppn-total' | 'ppn'
export type PriceColCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I'

export interface PriceCol {
  code: PriceColCode
  /** Kosten (servicekosten en toeristenbelasting) in de prijs, of los erbij. */
  costsIn: boolean
  /** Per persoon, totaal, per persoon met het totaal eronder, of (F) per persoon per nacht met het
   *  totaal eronder. E en F rekenen gelijk: de charmprijs geldt per persoon, dus hetzelfde totaal. */
  unit: PriceUnit
  group: string
  title: string
  /** Onder de prijs staat wat hetzelfde verblijf los geboekt kost, doorgestreept (H). */
  ref?: boolean
}
export interface PriceRow {
  nr: number
  /** Onderaan staat hoeveel procent voordeliger het is dan los boeken. */
  hotel: boolean
  /** Onderaan staat het bespaarde bedrag. Nooit samen met `hotel`: één groene regel onderaan. */
  saving: boolean
  /** "Alleen op ViaLuxury €299": de prijs van de variant nog een keer, als exclusiviteit. */
  only?: boolean
  title: string
}

export const PRICE_COLS: PriceCol[] = [
  { code: 'A', costsIn: false, unit: 'pp', group: 'Kosten los', title: 'Per persoon' },
  { code: 'B', costsIn: false, unit: 'total', group: 'Kosten los', title: 'Totaal' },
  { code: 'C', costsIn: true, unit: 'pp', group: 'Alles inbegrepen', title: 'Per persoon' },
  { code: 'D', costsIn: true, unit: 'total', group: 'Alles inbegrepen', title: 'Totaal' },
  { code: 'E', costsIn: true, unit: 'pp-total', group: 'Alles inbegrepen', title: 'Per persoon + totaal' },
  { code: 'F', costsIn: true, unit: 'ppn-total', group: 'Alles inbegrepen', title: 'Per persoon per nacht + totaal' },
  // G: per persoon per nacht met de kosten los eronder (zoals A), zonder totaalprijs.
  { code: 'G', costsIn: false, unit: 'ppn', group: 'Kosten los', title: 'Per persoon per nacht' },
  { code: 'H', costsIn: true, unit: 'total', group: 'Alles inbegrepen', title: 'Totaal + los boeken doorgestreept', ref: true },
  // I: A met het totaal eronder. Het grote bedrag is het arrangement per persoon (zonder kosten),
  // daaronder "Totaal € … alles inbegrepen". De basis (2 personen) en de kosten staan in de i-tjes.
  { code: 'I', costsIn: false, unit: 'pp-total', group: 'Arrangement per persoon', title: 'Totaal alles inbegrepen eronder' },
]
/** De naam die de beoordelaars zien: de vijf varianten die meedoen heten 1 t/m 5, in de volgorde van het
 *  overzicht, zodat ze niet verward worden met variant A, B en C van de A/B-test. De code zelf (en `?prijs=`)
 *  blijft de letter. De afgevallen concepten heten 6 t/m 9. */
export const PRICE_NUMBERS: Record<string, string> = { D: '1', H: '2', E: '3', I: '4', C: '5', A: '6', B: '7', F: '8', G: '9' }
export const displayCode = (code: string) => PRICE_NUMBERS[code] ?? code

export const PRICE_ROWS: PriceRow[] = [
  { nr: 1, hotel: false, saving: false, title: 'Alleen de prijs' },
  { nr: 2, hotel: true, saving: false, title: '+ voordeliger dan los boeken' },
  { nr: 3, hotel: false, saving: true, title: '+ besparing' },
  { nr: 4, hotel: false, saving: false, only: true, title: '+ alleen op ViaLuxury' },
]

export type PctStyle = 'badge' | 'groen' | 'zwart'
export const PCT_STYLES: PctStyle[] = ['badge', 'groen', 'zwart']

export const PRICE_CURRENT = 'huidig'
export interface PriceConfig { code: string; col: PriceCol; row: PriceRow }

/** "C4" -> kolom C, rij 4. `null` voor "huidig" of een onbekende code. */
export function priceConfigOf(id: unknown): PriceConfig | null {
  if (typeof id !== 'string') return null
  const m = /^([A-I])([1-4])$/.exec(id.toUpperCase())
  if (!m) return null
  const col = PRICE_COLS.find(c => c.code === m[1])!
  const row = PRICE_ROWS.find(r => r.nr === Number(m[2]))!
  return { code: `${col.code}${row.nr}`, col, row }
}
const normalize = (id: unknown): string | null =>
  id === PRICE_CURRENT ? PRICE_CURRENT : (priceConfigOf(id)?.code ?? null)

/** Sleutel waarmee PrijscommunicatiePreset vaste instellingen doorgeeft aan alles eronder. */
export const PC_PRESET_KEY = 'pc-preset'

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
  /** Korte naam voor de knop en het label: "Huidig" of het nummer van de variant (1 t/m 9). */
  const label = computed(() => (config.value ? (PRICE_NUMBERS[config.value.col.code] ?? config.value.code) : 'Huidig'))

  // Euroteken aan of uit (schakelaar op het overzicht), geldt voor alle varianten.
  // Let op bij alle schakelaars: Nuxt leest een cookie "0" of "1" terug als getal, dus vergelijk
  // via String(), anders vergeet een volledige paginalading de stand.
  const euroCookie = useCookie<string>('vl_pc_euro', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const euro = useState<boolean>('pc-price-euro', () => String(euroCookie.value) !== '0')
  function setEuro(on: boolean) {
    euro.value = on
    euroCookie.value = on ? '1' : '0'
  }

  // Flexibel reisgezelschap (schakelaar op het overzicht): aan = we bieden ook 1 en 3 personen
  // aan, dus bij een prijs per persoon hoeft "op basis van 2 personen" er niet bij. Standaard uit.
  const flexCookie = useCookie<string>('vl_pc_flex', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const flexGroup = useState<boolean>('pc-price-flex', () => String(flexCookie.value) === '1')
  function setFlexGroup(on: boolean) {
    flexGroup.value = on
    flexCookie.value = on ? '1' : '0'
  }
  // Charmprijs (schakelaar op het overzicht): aan = naar boven afronden op een bedrag dat op een 9
  // eindigt; uit = de prijs zoals hij uit de som komt. Standaard aan.
  const charmCookie = useCookie<string>('vl_pc_charm', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const charm = useState<boolean>('pc-price-charm', () => String(charmCookie.value) !== '0')
  function setCharm(on: boolean) {
    charm.value = on
    charmCookie.value = on ? '1' : '0'
  }

  // Ledenkorting (schakelaar op het overzicht): aan = de prijs is de ledenprijs en de hogere
  // niet-ledenprijs staat ervoor, doorgestreept. Standaard uit.
  const memberCookie = useCookie<string>('vl_pc_member', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const member = useState<boolean>('pc-price-member', () => String(memberCookie.value) === '1')
  function setMember(on: boolean) {
    member.value = on
    memberCookie.value = on ? '1' : '0'
  }

  // ViaLuxury punten (schakelaar op het overzicht): aan = onderaan het prijsblok staat hoeveel
  // loyaliteitspunten de boeking oplevert. Standaard uit; een proef om te zien hoe het voelt.
  const pointsCookie = useCookie<string>('vl_pc_points', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const points = useState<boolean>('pc-price-points', () => String(pointsCookie.value) === '1')
  function setPoints(on: boolean) {
    points.value = on
    pointsCookie.value = on ? '1' : '0'
  }

  // Prijs voor (schakelaar op het overzicht, copy): aan = de regel boven de prijs begint met "Prijs voor"
  // ("Prijs voor 2 nachten, 2 personen" in plaats van "2 nachten, 2 personen"). Standaard aan
  // (sinds 2026-12-10; de cookie kreeg een nieuwe naam zodat de nieuwe standaard voor iedereen geldt).
  const priceForCookie = useCookie<string>('vl_pc_for4', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const priceFor = useState<boolean>('pc-price-for', () => String(priceForCookie.value) === '1')
  function setPriceFor(on: boolean) {
    priceFor.value = on
    priceForCookie.value = on ? '1' : '0'
  }

  // Prijslabel (schakelaar op het overzicht, groep Vormgeving): de dealkaart krijgt de prijs als zwart label
  // rechts, met de knop erbij (PrijscommunicatiePriceLabel). 0 = uit (de gewone kaart); 1, 2 en 3 zeggen waar
  // het label staat: 1 boven (over de onderrand van de foto), 2 midden (naast de inclusies, de knop eronder),
  // 3 onder (naast de inclusies, de knop daaronder naast de voetnoot). 4 = Blok: de indeling van Midden, maar
  // in plaats van het zwarte label een beige prijsblok met een zwarte kop, de prijs en de knop erin. Standaard uit.
  // 5 = Label 2: de indeling van Midden, met boven op het label een zwarte kop met de nachten en de personen.
  const labelCookie = useCookie<string>('vl_pc_label', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const priceLabel = useState<number>('pc-price-label', () => ([1, 2, 3, 4, 5].includes(Number(labelCookie.value)) ? Number(labelCookie.value) : 0))
  function setPriceLabel(nr: number) {
    priceLabel.value = nr
    labelCookie.value = String(nr)
  }

  // Compact (schakelaar op het overzicht, groep Vormgeving): een lagere kaart. Bovenaan een oranje regeltje
  // ("Arrangement · 2 nachten"), dan de dealtitel, het hotel met sterren en plaats op één regel en de inclusies
  // als één doorlopende regel. Werkt met en zonder prijslabel. Standaard uit.
  const compactCookie = useCookie<string>('vl_pc_compact', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const compact = useState<boolean>('pc-price-compact', () => String(compactCookie.value) === '1')
  function setCompact(on: boolean) {
    compact.value = on
    compactCookie.value = on ? '1' : '0'
  }

  // Compacte prijs (schakelaar op het overzicht, groep Vormgeving, alleen bij Plain; standaard uit): het prijsblok
  // van variant 3, 4 en 5 (E, I, C) op drie regels in plaats van vier: alles onder de prijs staat op één kleine regel.
  const compactPriceCookie = useCookie<string>('vl_pc_compactprice', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const compactPrice = useState<boolean>('pc-compact-price', () => String(compactPriceCookie.value) === '1')
  // Copy: "alles inbegrepen" riekt naar all-inclusive (en dat zijn de arrangementen niet). Standaard dus
  // "incl. belastingen en toeslagen"; de schakelaar zet de oude tekst terug.
  const allInCookie = useCookie<string>('vl_pc_allin', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const allInWord = useState<boolean>('pc-all-in-word', () => String(allInCookie.value) === '1')
  function setAllInWord(on: boolean) {
    allInWord.value = on
    allInCookie.value = on ? '1' : '0'
  }
  /** De tekst bij een prijs waar de kosten in zitten. */
  const allInText = computed(() => (allInWord.value ? 'alles inbegrepen' : 'incl. belastingen en toeslagen'))
  // Plain: "met onder andere" achter het titeltje "Arrangement" (er zit meer in dan de inclusies op de kaart).
  const withOaCookie = useCookie<string>('vl_pc_oa2', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const withOa = useState<boolean>('pc-with-oa', () => String(withOaCookie.value) === '1')
  function setWithOa(on: boolean) {
    withOa.value = on
    withOaCookie.value = on ? '1' : '0'
  }
  // Prijsopbouw B: groot wat je nu online betaalt, de totaalprijs klein (schakelaar in de plakkende balk van de dealpagina).
  const calcOnlineCookie = useCookie<string>('vl_pc_calc', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const calcOnline = useState<boolean>('pc-calc-online', () => String(calcOnlineCookie.value) === '1')
  function setCalcOnline(on: boolean) {
    calcOnline.value = on
    calcOnlineCookie.value = on ? '1' : '0'
  }
  function setCompactPrice(on: boolean) {
    compactPrice.value = on
    compactPriceCookie.value = on ? '1' : '0'
  }

  // Asterisk (schakelaar op het overzicht, groep Vormgeving; alleen met prijslabel, standaard aan). Aan: de
  // toelichting bij de prijs staat als sterretjestekst linksonder op de kaart. Uit: geen sterretje en geen tekst;
  // de toelichting staat in het label zelf ("min. 2 personen" en "alles inbegrepen").
  // Prijsblok: de kleur van het blok. 0 = Beige, 1 = Wit (wit blok met een lijntje eromheen), 2 = Lichtgroen,
  // 3 = Trustpilot-groen, 4 = Donkergroen, 5 = Zwart (3 t/m 5 met witte tekst). De kortingssticker (stickerColor):
  // 0 = Zwart, 1 = Beige, 2 = Lichtgroen, 3 = Trustpilot-groen, 4 = Donkergroen, 5 = Wit met een lijntje.
  const blockCookie = useCookie<string>('vl_pc_blockcolor2', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const blockColor = useState<number>('pc-block-color', () => ([1, 2, 3, 4, 5].includes(Number(blockCookie.value)) ? Number(blockCookie.value) : 0))
  function setBlockColor(nr: number) {
    blockColor.value = nr
    blockCookie.value = String(nr)
  }
  // Prijsblok: de kleur van de kop met het aantal nachten. 0 = Zwart, 2 = Beige (standaard); 1 was Oranje en is vervallen.
  // Label 2: de kleur van de kop boven op het label, met dezelfde kleuren als de kop van het Prijsblok, maar een eigen stand.
  const head2Cookie = useCookie<string>('vl_pc_head2', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const head2Color = useState<number>('pc-label2-head', () => ([2, 3, 4, 5].includes(Number(head2Cookie.value)) ? Number(head2Cookie.value) : 0))
  function setHead2Color(nr: number) {
    head2Color.value = nr
    head2Cookie.value = String(nr)
  }
  const headCookie = useCookie<string>('vl_pc_blockhead3', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const headColor = useState<number>('pc-block-head', () => ([2, 3, 4, 5].includes(Number(headCookie.value)) ? Number(headCookie.value) : 0))
  function setHeadColor(nr: number) {
    headColor.value = nr
    headCookie.value = String(nr)
  }
  // Prijsblok: de korting (nudge "Tot x% voordeliger dan los boeken") op de foto of linksonder op de kaart (standaard).
  const discountCardCookie = useCookie<string>('vl_pc_discountcard3', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const discountCard = useState<boolean>('pc-block-discount-card', () => String(discountCardCookie.value) === '1')
  function setDiscountCard(on: boolean) {
    discountCard.value = on
    discountCardCookie.value = on ? '1' : '0'
  }
  // Prijsblok: alle inclusies van het arrangement tonen in plaats van de selectie van hooguit vijf.
  const allInclCookie = useCookie<string>('vl_pc_allincl3', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const allIncl = useState<boolean>('pc-block-all-incl', () => String(allInclCookie.value) === '1')
  function setAllIncl(on: boolean) {
    allIncl.value = on
    allInclCookie.value = on ? '1' : '0'
  }
  // Prijslabel: de grootte van de prijs in het label (groot = 26 px zoals het was, klein = 22 px zoals de prijs
  // op de gewone kaart).
  const labelPriceCookie = useCookie<string>('vl_pc_labelprice', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const labelPriceSmall = useState<boolean>('pc-label-price-small', () => String(labelPriceCookie.value) === '1')
  function setLabelPriceSmall(on: boolean) {
    labelPriceSmall.value = on
    labelPriceCookie.value = on ? '1' : '0'
  }
  // Lichtgroen (#E8F5E9, zwarte tekst) is overal de laatste kleur: blockColor 2, headColor 3, labelColor 3, stickerColor 2.
  // Labelkleur. Bij Label de kleur van het prijslabel: 0 = Zwart (standaard), 1 = Beige, 2 = Groen. Bij Blok de kleur
  // van de kortingssticker op de kaart: 0 = Zwart (standaard), 1 = Beige.
  const labelColorCookie = useCookie<string>('vl_pc_labelcolor', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const labelColor = useState<number>('pc-label-color', () => ([1, 2, 3].includes(Number(labelColorCookie.value)) ? Number(labelColorCookie.value) : 0))
  function setLabelColor(nr: number) {
    labelColor.value = nr
    labelColorCookie.value = String(nr)
  }
  // Arr. (schakelaar op het overzicht, bij elke stand van Prijs): de kleur van het titeltje "Arrangement" boven de
  // inclusies (en de eyebrow bij Dealtitel 1st). 0 = Oranje (standaard), 1 = Donkergroen, 2 = Zwart.
  // Per stand van Prijs een eigen keuze (cookie "p-l-b"): standaard oranje bij Plain, zwart bij Label en Blok.
  const arrColorCookie = useCookie<string>('vl_pc_arrcolors', { default: () => '0-2-2', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const arrColors = useState<number[]>('pc-arr-colors', () => {
    const parts = String(arrColorCookie.value).split('-').map(Number)
    return [0, 2, 2].map((d, i) => ([0, 1, 2].includes(parts[i] as number) ? (parts[i] as number) : d))
  })
  const arrMode = computed(() => (priceLabel.value === 0 ? 0 : priceLabel.value === 4 ? 2 : 1))
  const arrColor = computed(() => arrColors.value[arrMode.value] ?? 0)
  function setArrColor(nr: number) {
    const next = [...arrColors.value]
    next[arrMode.value] = nr
    arrColors.value = next
    arrColorCookie.value = next.join('-')
  }
  const stickerColorCookie = useCookie<string>('vl_pc_stickercolor', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const stickerColor = useState<number>('pc-sticker-color', () => ([1, 2, 3, 4, 5].includes(Number(stickerColorCookie.value)) ? Number(stickerColorCookie.value) : 0))
  function setStickerColor(nr: number) {
    stickerColor.value = nr
    stickerColorCookie.value = String(nr)
  }
  const asteriskCookie = useCookie<string>('vl_pc_asterisk', { default: () => '1', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const asterisk = useState<boolean>('pc-price-asterisk', () => String(asteriskCookie.value) !== '0')
  function setAsterisk(on: boolean) {
    asterisk.value = on
    asteriskCookie.value = on ? '1' : '0'
  }

  // Dealtitel eerst (schakelaar op het overzicht, groep Vormgeving): de dealtitel staat bovenaan en het hotel
  // (naam, sterren, plaats op één regel) onder de inclusies. Werkt met en zonder prijslabel en Compact.
  const dealFirstCookie = useCookie<string>('vl_pc_dealfirst', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const dealFirst = useState<boolean>('pc-deal-first', () => String(dealFirstCookie.value) === '1')
  function setDealFirst(on: boolean) {
    dealFirst.value = on
    dealFirstCookie.value = on ? '1' : '0'
  }

  // Vorm van het percentage in "x% voordeliger dan los boeken" (schakelaar op het overzicht):
  // 'badge' = het percentage als zwarte kortingsbadge met groene tekst erachter (standaard);
  // 'groen' / 'zwart' = de hele regel als strook over de volle breedte, groen of zwart, met wit font.
  const pctCookie = useCookie<string>('vl_pc_pct', { default: () => 'badge', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  // Sinds 2026-12-07 is de schakelaar weg: de nudge op de foto is altijd zwart (PriceNudge) en de
  // claim in het prijsblok en de kassabon houdt de vorm 'badge', wat er ook in de cookie staat.
  const pctStyle = useState<PctStyle>('pc-price-pct', () => 'badge')
  function setPctStyle(v: PctStyle) {
    pctStyle.value = v
    pctCookie.value = v
  }

  // Plain (schakelaar op het overzicht): aan = minder stijlen in het prijsblok. Naast de prijs
  // heeft alle andere tekst dan één grootte en één kleur (die van de prijs): "Vanaf" niet cursief,
  // de groene regel en de punten niet gekleurd, geen badge of strook. Standaard uit.
  const plainCookie = useCookie<string>('vl_pc_plain', { default: () => '0', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  // Sinds 2026-12-07 is de schakelaar weg: Plain staat altijd uit, wat er ook in de cookie staat.
  const plain = useState<boolean>('pc-price-plain', () => false)
  function setPlain(on: boolean) {
    plain.value = on
    plainCookie.value = on ? '1' : '0'
  }

  // Nudge (schakelaar op het overzicht): wat er als claim bij de prijs staat. 1 = niets,
  // 2 = "x% voordeliger dan los boeken", 3 = "Je bespaart €x". Het is het cijfer van de variantcode:
  // de vijf prijsvormen (A t/m E) zijn de kernvarianten, de nudge is een add-on. Staat er een
  // variant aan, dan volgt die de schakelaar (C1 wordt C2). Standaard het percentage: de huidige
  // site toont ook een kortingspercentage, en dat houden we in de A/B-test gelijk.
  const nudgeCookie = useCookie<string>('vl_pc_nudge', { default: () => '2', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const nudge = useState<number>('pc-price-nudge', () => config.value?.row.nr ?? (PRICE_ROWS.some(r => String(r.nr) === String(nudgeCookie.value)) ? Number(nudgeCookie.value) : 2))
  function setNudge(nr: number) {
    if (!PRICE_ROWS.some(r => r.nr === nr)) return
    nudge.value = nr
    nudgeCookie.value = String(nr)
    if (config.value) setVariant(`${config.value.col.code}${nr}`)
  }

  function setVariant(id: string) {
    const known = normalize(id)
    if (!known) return
    state.value = known
    cookie.value = known
  }

  const api = { head2Color, setHead2Color, allInWord, setAllInWord, allInText, calcOnline, setCalcOnline, withOa, setWithOa, cols: PRICE_COLS, rows: PRICE_ROWS, variant, config, isCurrent, label, setVariant, euro, setEuro, flexGroup, setFlexGroup, charm, setCharm, member, setMember, points, setPoints, priceFor, setPriceFor, priceLabel, setPriceLabel, compact, setCompact, compactPrice, setCompactPrice, dealFirst, setDealFirst, asterisk, setAsterisk, blockColor, setBlockColor, headColor, setHeadColor, allIncl, setAllIncl, labelColor, setLabelColor, stickerColor, setStickerColor, arrColor, setArrColor, labelPriceSmall, setLabelPriceSmall, discountCard, setDiscountCard, pctStyle, setPctStyle, plain, setPlain, nudge, setNudge }
  // Vaste instellingen voor een deel van de pagina (PrijscommunicatiePreset, pagina "Gekozen varianten"):
  // wat daar is vastgezet wint van de schakelaars, zodat kaarten met een andere vormgeving naast elkaar
  // kunnen staan. De setters blijven de gewone schakelaars bedienen.
  const presetRef = hasInjectionContext() ? inject<Ref<Record<string, unknown>> | null>(PC_PRESET_KEY, null) : null
  if (presetRef) {
    const fixed = api as Record<string, unknown>
    for (const key of Object.keys(presetRef.value)) fixed[key] = computed(() => presetRef.value[key])
    if ('allInWord' in presetRef.value) fixed.allInText = computed(() => (presetRef.value.allInWord ? 'alles inbegrepen' : 'incl. belastingen en toeslagen'))
  }
  return api
}
