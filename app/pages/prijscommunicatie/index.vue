<script setup lang="ts">
// Prijscommunicatie — overzicht van de varianten van de prijsweergave, voor de beoordelaars.
// Er zijn negen kernvarianten (A t/m I: hoe de prijs zelf staat, kosten los of alles inbegrepen, per
// persoon of totaal) plus "Huidig". Elke variant staat op een volledige dealkaart, drie naast
// elkaar, met een beschrijving erboven. De nudge (percentage voordeliger of besparing) is geen
// eigen variant maar een add-on: een schakelaar, net als de andere (euroteken, charmprijs,
// ledenkorting, …). Hij staat op de foto, op de plek van de kortingsbadge. Een klik op een kaart
// opent het prototype met die variant en de gekozen nudge, van homepage tot kassabon.
import { usePrijscommunicatieVariant, PRICE_CURRENT, displayCode } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor, PC_SERVICE_FEE, PC_TOURIST_TAX_PPPN } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'
import { mappedHotels } from '~/data/deals-mapper'
import { pickPrimaryDeal } from '~/utils-prijscommunicatie/primaryDeal'

useHead({ title: 'Prijscommunicatie — varianten' })

const { head2Color, setHead2Color, allInWord, setAllInWord, withOa, setWithOa, cols, rows, euro, setEuro, flexGroup, setFlexGroup, charm, setCharm, member, setMember, points, setPoints, priceFor, setPriceFor, priceLabel, setPriceLabel, compact, setCompact, compactPrice, setCompactPrice, dealFirst, setDealFirst, asterisk, setAsterisk, blockColor, setBlockColor, headColor, setHeadColor, allIncl, setAllIncl, labelColor, setLabelColor, stickerColor, setStickerColor, arrColor, setArrColor, labelPriceSmall, setLabelPriceSmall, discountCard, setDiscountCard, nudge, setNudge } = usePrijscommunicatieVariant()
const { fmt, fmtEuro } = usePrijscommunicatiePricing()

// Eén voorbeeld voor alle kaarten, zodat alleen de prijsweergave verschilt. Het arrangementsbedrag
// is aan te passen (veld boven de schakelaars, doorgevoerd met "Update"), zodat je met meerdere
// bedragen kunt spelen; "los boeken" rekent mee in de vaste verhouding van het eerste voorbeeld
// (€329 tegen €597, 45% korting). Het arrangement heeft al een charmprijs, zoals het echte aanbod.
const NIGHTS = 2
const PERSONS = 2
const exampleBase = ref(329)
const originalFor = (base: number) => Math.round(base * 597 / 329)
const EXAMPLE = computed(() => ({ base: exampleBase.value, original: originalFor(exampleBase.value), nights: NIGHTS, persons: PERSONS }))
const touristTax = PC_TOURIST_TAX_PPPN * PERSONS * NIGHTS
// Het veld: pas na "Update" (of Enter) gaat het bedrag naar alle kaarten.
const draftBase = ref(String(exampleBase.value))
const draftValue = computed(() => Math.round(Number(String(draftBase.value).replace(',', '.'))))
const draftValid = computed(() => Number.isFinite(draftValue.value) && draftValue.value >= 50 && draftValue.value <= 9999)
const draftChanged = computed(() => draftValid.value && draftValue.value !== exampleBase.value)
function applyBase() {
  if (!draftValid.value) return
  exampleBase.value = draftValue.value
  draftBase.value = String(draftValue.value)
}
// Een echte dealkaart (hotel, foto's, inclusies) met de bedragen van het voorbeeld: Hotel Des Indes
// (de hotelfoto met de trap), met het arrangement van dat hotel dat ook echt 2 nachten duurt en in
// prijs het dichtst bij het voorbeeld ligt, zodat titel en inclusies kloppen met "2 nachten".
const exampleHotel = mappedHotels.find(h => /des.indes/i.test(h.name)) ?? mappedHotels[0]
const exampleSource = [...exampleHotel.deals]
  .filter(d => d.nights === NIGHTS)
  .sort((x, y) => Math.abs(x.basePrice - 329) - Math.abs(y.basePrice - 329))[0] ?? pickPrimaryDeal(exampleHotel.deals)
const exampleDeal = computed(() => ({
  ...exampleSource,
  nights: NIGHTS,
  basePrice: EXAMPLE.value.base,
  originalPrice: EXAMPLE.value.original,
  discountPercentage: Math.round((1 - EXAMPLE.value.base / EXAMPLE.value.original) * 100),
}))
// Schakelaars die voor alle varianten gelden (ook in het prototype). De hele uitleg staat per
// schakelaar achter een i-tje, niet onder de tabel.
const memberRisk = { why: 'De doorgestreepte prijs is alleen echt als een flink deel van de gasten geen lid wordt. De toets is hoeveel gasten de hogere prijs betalen, niet of het kan.' }
const toggles = computed(() => [
  {
    label: 'Euroteken', on: euro.value, set: setEuro,
    help: ['Toont of verbergt het euroteken bij de prijzen.', 'Bij de besparing en in de uitleg achter een i-tje staat het teken altijd: zonder teken lijkt het daar geen bedrag.'],
  },
  {
    label: 'Charmprijs', on: charm.value, set: setCharm,
    help: [
      'Aan: de prijs per persoon en de prijs waar alles in zit zijn naar boven afgerond op een bedrag dat op een 9 eindigt. Boven de kaart staat wat dat per boeking extra oplevert.',
      'Uit: de getoonde prijs is naar boven afgerond op hele euro\'s. In de kassabon staat het exacte bedrag, dat dan iets lager uitvalt. Booking en Trip doen het ook zo.',
    ],
  },
  {
    label: 'Ledenkorting', on: member.value, set: setMember,
    help: [
      'Aan: de prijs is de ledenprijs en de hogere niet-ledenprijs staat ervoor, doorgestreept. De ledenprijs ligt 10% onder de niet-ledenprijs van het arrangement; servicekosten en belasting tellen niet mee.',
      'Wie zijn e-mailadres invult, is lid en krijgt automatisch 10% korting. Dat zeggen we overal op de site, en wie het dan nog niet deed, doet het in de checkout. Boeken voor de hogere prijs kan, maar we sturen op lid worden.',
      'Het levert twee dingen op: een van-prijs die voordeel laat voelen, en leden.',
      `Juridisch: ${memberRisk.why}`,
    ],
  },
  {
    label: 'ViaLuxury punten', on: points.value, set: setPoints,
    help: ['Aan: onder elke prijs staat "+ ontvang 30 ViaLuxury punten". Je betaalt dit, en je krijgt dat erbij.', 'Een proef om te zien hoe het voelt; het aantal punten is een voorbeeld.'],
  },
  {
    label: 'Flexibel reisgezelschap', on: flexGroup.value, set: setFlexGroup,
    help: ['Uit: een arrangement is altijd voor 2 personen. Bij een prijs per persoon staat daarom onder de prijs "Minimaal 2 personen" of "op basis van 2 personen".', 'Aan: we bieden ook 1 en 3 personen aan, dus die regel vervalt.'],
  },
])
// Elke schakelaar als een rij knoppen: aan/uit, of (Percentage) drie standen.
type SwitchOption = { label: string; on: boolean; pick: () => void }
// De laatst gekozen plek van het prijslabel, zodat "Label" daarheen teruggaat (standaard Onder).
const lastLabelPos = ref([1, 2, 3].includes(priceLabel.value) ? priceLabel.value : 3)
// Korting op de kaart is een eigen kleurstelling: de sticker, het titeltje "Arrangement" en de kop van het prijsblok
// gaan samen naar donkergroen. Terug naar Foto zet Arr. en de kop weer op zwart, als ze nog donkergroen zijn.
// Dealtitel 1st bij Label: de eyebrow "Arrangement van 2 nachten voor 2 personen" staat daar standaard in het oranje.
// Terug naar 2nd zet Arr. weer op zwart, alleen als hij nog oranje is. Daarna los te wijzigen.
function pickDealFirst(on: boolean) {
  setDealFirst(on)
  const label = (priceLabel.value >= 1 && priceLabel.value <= 3) || priceLabel.value === 5
  if (!label) return
  if (on && arrColor.value === 2) setArrColor(0)
  if (!on && arrColor.value === 0) setArrColor(2)
}
function pickDiscountCard(on: boolean) {
  if (on === discountCard.value) return
  setDiscountCard(on)
  if (on) {
    setStickerColor(4)
    setArrColor(1)
    setHeadColor(5)
  }
  else {
    if (arrColor.value === 1) setArrColor(2)
    if (headColor.value === 5) setHeadColor(0)
  }
}
const switches = computed<{ label: string; help: string[]; options: SwitchOption[]; group?: string; disabled?: boolean }[]>(() => {
  const list = toggles.value.map(t => ({
    label: t.label,
    help: t.help,
    options: [
      { label: 'Aan', on: t.on, pick: () => t.set(true) },
      { label: 'Uit', on: !t.on, pick: () => t.set(false) },
    ],
  }))
  const nudgeRisk = 'Juridisch: verdedigbaar. Vergelijken met los boeken mag, mits duidelijk is dat het een vergelijking is. Een percentage oogt wel snel als korting, zeker als badge; dat laten we nog toetsen.'
  const nudgeSwitch = {
    label: 'Nudge',
    help: [
      'Een add-on bij elke variant, op de foto op de plek van de kortingsbadge: een zwart vlak met wit font.',
      'Percentage: "Tot 39% voordeliger dan los boeken". Besparing: "Je bespaart gemiddeld €241!" met smiley.',
      'Alleen VL: "Alleen op ViaLuxury €369", de prijs van de variant nog een keer, zonder vergelijking met los boeken.',
      nudgeRisk,
    ],
    options: [
      { label: 'Uit', on: nudge.value === 1, pick: () => setNudge(1) },
      { label: 'Percentage', on: nudge.value === 2, pick: () => setNudge(2) },
      { label: 'Besparing', on: nudge.value === 3, pick: () => setNudge(3) },
      { label: 'Alleen VL', on: nudge.value === 4, pick: () => setNudge(4) },
    ],
  }
  // De nudge eerst; Flexibel reisgezelschap blijft achteraan.
  // Hoofdkeuze van de vormgeving: hoe de prijs op de kaart staat. De andere vormgevingsschakelaars hangen
  // ervan af en staan er alleen als ze bij de gekozen stand horen.
  const mode = priceLabel.value === 0 ? 'plain' : priceLabel.value === 4 ? 'blok' : priceLabel.value === 5 ? 'label2' : 'label'
  const labelSwitch = {
    label: 'Prijs',
    group: 'Vormgeving',
    help: [
      'Hoe de prijs op de dealkaart staat. De schakelaars erachter horen bij de gekozen stand.',
      'Plain: de gewone dealkaart, met de prijs als regels onder de inclusies.',
      'Label: de prijs rechts als zwart label in de vorm van de kortingsbadge, met de knop "Bekijk" erbij.',
      'Label 2: het label van Midden met een zwarte kop erboven: recht aan de bovenkant, met in het wit het aantal nachten en personen. Die regel staat dan niet meer boven de inclusies.',
      'Blok: de prijs rechts in een blok met een kop met het aantal nachten; de knop staat eronder.',
      'Geldt voor de dealkaarten in het raster, niet voor "Huidig".',
    ],
    options: [
      { label: 'Plain', on: mode === 'plain', pick: () => setPriceLabel(0) },
      { label: 'Label', on: mode === 'label', pick: () => setPriceLabel(lastLabelPos.value) },
      { label: 'Label 2', on: mode === 'label2', pick: () => setPriceLabel(5) },
      { label: 'Blok', on: mode === 'blok', pick: () => setPriceLabel(4) },
    ],
  }
  const pickPos = (nr: number) => { lastLabelPos.value = nr; setPriceLabel(nr) }
  const posSwitch = {
    label: 'Positie',
    group: 'Vormgeving',
    help: [
      'Alleen bij Label: waar het prijslabel staat.',
      'Boven: het label valt over de onderrand van de foto. De knop staat onderaan.',
      'Midden: het label staat naast de inclusies, op een vaste plek onder de dealtitel.',
      'Onder: het label hangt aan de knop, onderaan de kaart.',
    ],
    options: [
      { label: 'Boven', on: priceLabel.value === 1, pick: () => pickPos(1) },
      { label: 'Midden', on: priceLabel.value === 2, pick: () => pickPos(2) },
      { label: 'Onder', on: priceLabel.value === 3, pick: () => pickPos(3) },
    ],
  }
  const labelColorSwitch = {
    label: 'Labelkleur',
    group: 'Vormgeving',
    help: ['Alleen bij Label: de kleur van het prijslabel: zwart, beige of groen.'],
    options: [
      { label: 'Zwart', swatch: '#141414', on: labelColor.value === 0, pick: () => setLabelColor(0) },
      { label: 'Beige', swatch: '#F4F1EC', on: labelColor.value === 1, pick: () => setLabelColor(1) },
      { label: 'Groen', swatch: '#00675F', on: labelColor.value === 2, pick: () => setLabelColor(2) },
      { label: 'Lichtgroen', swatch: '#E8F5E9', on: labelColor.value === 3, pick: () => setLabelColor(3) },
    ],
  }
  const stickerColorSwitch = {
    label: 'Labelkleur',
    group: 'Vormgeving',
    help: ['Alleen bij Blok met Percentage op Onder: de kleur van de kortingssticker op de kaart.'],
    options: [
      { label: 'Zwart', swatch: '#141414', on: stickerColor.value === 0, pick: () => setStickerColor(0) },
      { label: 'Beige', swatch: '#F4F1EC', on: stickerColor.value === 1, pick: () => setStickerColor(1) },
      { label: 'Lichtgroen', swatch: '#E8F5E9', on: stickerColor.value === 2, pick: () => setStickerColor(2) },
      { label: 'Trustpilot-groen', swatch: '#00B67A', on: stickerColor.value === 3, pick: () => setStickerColor(3) },
      { label: 'Donkergroen', swatch: '#00675F', on: stickerColor.value === 4, pick: () => setStickerColor(4) },
      { label: 'Wit met lijn', swatch: '#FFFFFF', on: stickerColor.value === 5, pick: () => setStickerColor(5) },
    ],
  }
  const compactSwitch = {
    label: 'Compact',
    group: 'Vormgeving',
    disabled: priceLabel.value > 1,
    help: [
      'Aan: de inclusies staan naast elkaar in plaats van onder elkaar, elk met een eigen vinkje. Verder is de kaart gelijk.',
      'Alleen zonder prijslabel of met het prijslabel Boven. Geldt voor de dealkaarten in het raster, niet voor "Huidig".',
    ],
    options: [
      { label: 'Aan', on: compact.value && priceLabel.value <= 1, pick: () => setCompact(true) },
      { label: 'Uit', on: !compact.value || priceLabel.value > 1, pick: () => setCompact(false) },
    ],
  }
  const dealFirstSwitch = {
    label: 'Dealtitel',
    group: 'Vormgeving',
    disabled: priceLabel.value === 0,
    help: [
      '2nd: het hotel staat bovenaan, de dealtitel eronder.',
      '1st: de dealtitel eerst. Bovenaan waar de prijs voor is ("Arrangement voor 2 nachten, 2 personen"), dan de dealtitel, de inclusies, een lijn en daaronder het hotel met de plaats.',
      'Alleen met prijslabel. Geldt voor de dealkaarten in het raster, niet voor "Huidig".',
    ],
    options: [
      { label: '1st', on: dealFirst.value && priceLabel.value !== 0, pick: () => pickDealFirst(true) },
      { label: '2nd', on: !dealFirst.value || priceLabel.value === 0, pick: () => pickDealFirst(false) },
    ],
  }
  const asteriskSwitch = {
    label: 'Asterisk',
    group: 'Vormgeving',
    disabled: priceLabel.value === 0,
    help: [
      'Aan: de toelichting bij de prijs staat als tekst met een sterretje linksonder op de kaart, en het sterretje staat in het prijslabel bij het bedrag waar het over gaat.',
      'Uit: geen sterretje en geen tekst linksonder. De toelichting staat in het prijslabel zelf: bij variant 5 "min. 2 personen" en "alles inbegrepen" onder de prijs, bij variant 3 en 4 "alles inbegrepen" onder het totaal.',
      'Alleen met prijslabel. Bij variant 1 en 2 verandert er niets: die hebben geen sterretje.',
    ],
    options: [
      { label: 'Aan', on: asterisk.value && priceLabel.value !== 0, pick: () => setAsterisk(true) },
      { label: 'Uit', on: !asterisk.value || priceLabel.value === 0, pick: () => setAsterisk(false) },
    ],
  }
  // Prijsblok is een eigen ontwerp: de andere vormgevingsschakelaars gelden er niet en verdwijnen.
  const beigeSwitch = {
    label: 'Blokkleur',
    group: 'Vormgeving',
    help: [
      'Alleen bij Prijsblok: de kleur van het prijsblok.',
      'Beige: een beige blok.',
      'Wit: een wit blok met een lijntje eromheen.',
    ],
    options: [
      { label: 'Beige', swatch: '#F4F1EC', on: blockColor.value === 0, pick: () => setBlockColor(0) },
      { label: 'Wit', swatch: '#FFFFFF', on: blockColor.value === 1, pick: () => setBlockColor(1) },
      { label: 'Lichtgroen', swatch: '#E8F5E9', on: blockColor.value === 2, pick: () => setBlockColor(2) },
      { label: 'Trustpilot-groen', swatch: '#00B67A', on: blockColor.value === 3, pick: () => setBlockColor(3) },
      { label: 'Donkergroen', swatch: '#00675F', on: blockColor.value === 4, pick: () => setBlockColor(4) },
      { label: 'Zwart', swatch: '#141414', on: blockColor.value === 5, pick: () => setBlockColor(5) },
    ],
  }
  const headSwitch = {
    label: 'Headerkleur',
    group: 'Vormgeving',
    help: ['Alleen bij Prijsblok: de kleur van de kop met het aantal nachten.'],
    options: [
      { label: 'Beige', swatch: '#F4F1EC', on: headColor.value === 2, pick: () => setHeadColor(2) },
      { label: 'Zwart', swatch: '#141414', on: headColor.value === 0, pick: () => setHeadColor(0) },
      { label: 'Lichtgroen', swatch: '#E8F5E9', on: headColor.value === 3, pick: () => setHeadColor(3) },
      { label: 'Trustpilot-groen', swatch: '#00B67A', on: headColor.value === 4, pick: () => setHeadColor(4) },
      { label: 'Donkergroen', swatch: '#00675F', on: headColor.value === 5, pick: () => setHeadColor(5) },
    ],
  }
  const head2Switch = {
    label: 'Headerkleur',
    group: 'Vormgeving',
    help: ['Alleen bij Label 2: de kleur van de kop boven op het label, met het aantal nachten of personen.'],
    options: [
      { label: 'Beige', swatch: '#F4F1EC', on: head2Color.value === 2, pick: () => setHead2Color(2) },
      { label: 'Zwart', swatch: '#141414', on: head2Color.value === 0, pick: () => setHead2Color(0) },
      { label: 'Lichtgroen', swatch: '#E8F5E9', on: head2Color.value === 3, pick: () => setHead2Color(3) },
      { label: 'Trustpilot-groen', swatch: '#00B67A', on: head2Color.value === 4, pick: () => setHead2Color(4) },
      { label: 'Donkergroen', swatch: '#00675F', on: head2Color.value === 5, pick: () => setHead2Color(5) },
    ],
  }
  const arrSwitch = {
    label: 'Arr.',
    group: 'Vormgeving',
    help: ['De kleur van het titeltje "Arrangement" boven de inclusies: oranje, donkergroen of zwart. Geldt bij elke variant, niet bij "Huidig".'],
    options: [
      { label: 'Oranje', swatch: '#FB862C', on: arrColor.value === 0, pick: () => setArrColor(0) },
      { label: 'Donkergroen', swatch: '#00675F', on: arrColor.value === 1, pick: () => setArrColor(1) },
      { label: 'Zwart', swatch: '#141414', on: arrColor.value === 2, pick: () => setArrColor(2) },
    ],
  }
  const allInclSwitch = {
    label: 'Alle inclusions',
    group: 'Vormgeving',
    help: [
      'Alleen bij Prijsblok.',
      'Uit: de selectie van hooguit vijf inclusies, zoals op de gewone kaart.',
      'Aan: alle inclusies van het arrangement onder elkaar, tot onderaan de kaart.',
    ],
    options: [
      { label: 'Aan', on: allIncl.value, pick: () => setAllIncl(true) },
      { label: 'Uit', on: !allIncl.value, pick: () => setAllIncl(false) },
    ],
  }
  const discountSwitch = {
    label: 'Percentage',
    group: 'Vormgeving',
    help: [
      'Alleen bij Blok: waar "Tot x% voordeliger dan los boeken" staat (nudge op Percentage).',
      'Boven: op de foto, zoals nu.',
      'Onder: linksonder op de kaart, naast de knop: het percentage in de schuine kortingsbadge van "Huidig" met klein "tot" ervoor, en eronder in zwart "voordeliger dan los boeken" met het i-tje.',
    ],
    options: [
      { label: 'Boven', on: !discountCard.value, pick: () => pickDiscountCard(false) },
      { label: 'Onder', on: discountCard.value, pick: () => pickDiscountCard(true) },
    ],
  }
  // Plain: "Prijs voor" en "Compacte prijs" gaan over het gewone prijsblok en staan daarom alleen hier.
  const priceForSwitch = {
    label: '"Prijs voor"',
    group: 'Vormgeving',
    help: ['Uit: boven de prijs staat "2 nachten" of "2 nachten, 2 personen".', 'Aan: die regel begint met "Prijs voor": "Prijs voor 2 nachten" of "Prijs voor 2 nachten, 2 personen". Zo is duidelijker waar het bedrag voor is.', 'Geldt niet voor "Huidig" en niet voor de varianten per persoon per nacht: daar staat die regel niet boven de prijs.'],
    options: [
      { label: 'Aan', on: priceFor.value, pick: () => setPriceFor(true) },
      { label: 'Uit', on: !priceFor.value, pick: () => setPriceFor(false) },
    ],
  }
  const allInSwitch = {
    label: '"Alles inbegrepen"',
    help: ['Nee (standaard): bij een prijs waar de kosten in zitten staat "incl. belastingen en toeslagen".', 'Ja: daar staat "alles inbegrepen". Dat riekt naar all-inclusive, en dat zijn de arrangementen niet: vaak is er maar één avond diner en geen lunch.', 'Geldt overal waar die tekst bij de prijs staat (dealkaart, prijslabel en prijsblok, dealpagina, kalender). Niet voor "Huidig".'],
    options: [
      { label: 'Ja', on: allInWord.value, pick: () => setAllInWord(true) },
      { label: 'Nee', on: !allInWord.value, pick: () => setAllInWord(false) },
    ],
  }
  const withOaSwitch = {
    label: '"Met o.a."',
    group: 'Vormgeving',
    help: ['Uit: boven de inclusies staat "Arrangement".', 'Aan: er staat "Arrangement met o.a.". Op de kaart staan hooguit vijf inclusies, terwijl er vaak meer in het arrangement zit; zo is duidelijk dat de lijst niet compleet is.', 'Bij Label en Blok staat het achter het titeltje: "Arrangement van 2 nachten voor 2 personen, met o.a." en "Arrangement met o.a.".', 'Geldt niet voor "Huidig".'],
    options: [
      { label: 'Aan', on: withOa.value, pick: () => setWithOa(true) },
      { label: 'Uit', on: !withOa.value, pick: () => setWithOa(false) },
    ],
  }
  const compactPriceSwitch = {
    label: 'Compacte prijs',
    group: 'Vormgeving',
    help: [
      'Aan: het prijsblok van variant 3, 4 en 5 staat op drie regels in plaats van vier. Alles onder de prijs staat op één kleine regel: "Totaal €378 (2 pers.), alles inbegrepen" of "Min. 2 personen, alles inbegrepen".',
      'Variant 1 en 2 zijn van zichzelf al compact; daar verandert bij Plain niets.',
      'Bij Blok: "Vanaf" staat vóór de prijs en de regels eronder zijn korter ("voor 2 personen" of "Totaal €378 (2 pers.)", en "alles inbegrepen"), bij alle varianten.',
    ],
    options: [
      { label: 'Aan', on: compactPrice.value, pick: () => setCompactPrice(true) },
      { label: 'Uit', on: !compactPrice.value, pick: () => setCompactPrice(false) },
    ],
  }
  if (mode === 'blok') return [nudgeSwitch, ...list, allInSwitch, labelSwitch, beigeSwitch, headSwitch, compactPriceSwitch, discountSwitch, ...(discountCard.value ? [stickerColorSwitch] : []), allInclSwitch, withOaSwitch, arrSwitch, dealFirstSwitch]
  // Compact geldt bij Label alleen met het label Boven; anders staat de schakelaar er niet.
  // Label 2: de plek ligt vast (Midden), dus geen Positie en geen Compact.
  if (mode === 'label2') return [nudgeSwitch, ...list, allInSwitch, labelSwitch, labelColorSwitch, head2Switch, asteriskSwitch, withOaSwitch, arrSwitch, dealFirstSwitch]
  if (mode === 'label') return [nudgeSwitch, ...list, allInSwitch, labelSwitch, posSwitch, labelColorSwitch, ...(priceLabel.value === 1 ? [compactSwitch] : []), asteriskSwitch, withOaSwitch, arrSwitch, dealFirstSwitch]
  return [nudgeSwitch, ...list, allInSwitch, labelSwitch, priceForSwitch, withOaSwitch, compactPriceSwitch, arrSwitch]
})
// Twee groepen schakelaars onder elkaar: "Prijsverzachters" (alles wat de prijs zelf en de tekst erbij
// zachter maakt) en "Vormgeving" (hoe de kaart eruitziet; daar komen er nog meer bij).
const switchGroups = computed(() => ['Prijsverzachters', 'Vormgeving'].map(name => ({
  name,
  switches: switches.value.filter(sw => (sw.group ?? 'Prijsverzachters') === name),
})))
/** Wat de gast per boeking meer betaalt door het afronden naar een charmprijs. */
const marginOf = (code: string) => (charm.value ? quoteFor(code, EXAMPLE.value, { charm: true, member: member.value }).charmMargin : 0)
// Juridische inschatting per kolom en rij (2026-12-04), op basis van de richtsnoeren van de Europese
// Commissie bij de richtlijn prijsaanduiding (2021/C 526/02), de ACM-brief aan de reisbranche over
// onvermijdbare bijkomende kosten (29-03-2022) en de ACM-pagina "Prijzen vermelden". Geen juridisch
// advies: het is een leeswijzer voor de beoordelaars en een lijst met vragen voor de jurist.
type Risk = 'ok' | 'mid' | 'high'
const RISK_LABEL: Record<Risk, string> = { ok: 'Veilig', mid: 'Verdedigbaar', high: 'Risico' }
const colRisk: Record<string, { level: Risk; why: string }> = {
  A: { level: 'high', why: 'De gast moet rekenen: prijs per persoon, kosten per boeking.' },
  B: { level: 'mid', why: 'Eén kostenbedrag naast de prijs. Los mag, omdat het gezelschap nog niet bekend is en de servicekosten per boeking zijn; zeg er wel bij dat het bedrag voor 2 personen geldt.' },
  C: { level: 'ok', why: 'Alle kosten zitten in de prijs.' },
  D: { level: 'ok', why: 'Alle kosten zitten in de prijs.' },
  G: { level: 'high', why: 'De gast moet twee keer rekenen: de prijs is per persoon per nacht, de kosten zijn per boeking, en er staat geen totaal bij. Dit is de zwakste van allemaal.' },
  H: { level: 'high', why: 'Alle kosten zitten in de prijs, maar los boeken staat doorgestreept naast de prijs. De ACM zegt: een andere referentieprijs dan je eigen eerdere prijs niet doorstrepen, want dat oogt als een korting. Laat dit toetsen voor je het test.' },
  F: { level: 'mid', why: 'Het totaal met alle kosten staat direct onder de prijs, dus de gast hoeft niet te rekenen. Wel staat het grote bedrag twee stappen van wat hij betaalt (maal personen, maal nachten), en diner en extra\'s zijn er niet per nacht. Houd het totaal goed zichtbaar en laat dit toetsen.' },
  I: { level: 'mid', why: 'Het totaal met alle kosten staat direct onder de prijs, dus de gast hoeft niet te rekenen. Maar het grote bedrag is de prijs per persoon zonder servicekosten en belasting: de helft van het totaal is hoger. Dat het om 2 personen gaat staat alleen in het i-tje. Laat dit toetsen.' },
  E: { level: 'ok', why: 'Het totaal met alle kosten staat direct onder de prijs per persoon, dus de gast hoeft niet te rekenen. Houd het totaal goed zichtbaar.' },
}
// Eerste A/B-testvoorstel van Joris: Huidig is variant A, C variant B en D variant C (C en D met
// het percentage als nudge, omdat Huidig ook een kortingspercentage toont). Staat als handgeschreven notitie boven de kaart (annotatie voor het team).
const AB_TEST: Record<string, string> = { [PRICE_CURRENT]: 'A', C: 'B', D: 'C' }
const hrefOf = (code: string) => `/prijscommunicatie/home?prijs=${code}`
// De kaarten: "Huidig" en de negen kernvarianten, elk met de gekozen nudge.
const cards = computed(() => [
  {
    key: PRICE_CURRENT, code: '', variant: PRICE_CURRENT, title: 'Huidig',
    text: 'De prijsweergave van het redesign: totaalprijs zonder kosten, de doorgestreepte prijs ernaast en de kortingsbadge op de foto.',
    risk: null as null | { level: Risk; why: string }, margin: 0,
  },
  ...cols.map(c => ({
    key: c.code, code: c.code, variant: `${c.code}${nudge.value}`,
    title: `${c.group}, ${c.title.toLowerCase()}`,
    text: '', risk: colRisk[c.code], margin: marginOf(`${c.code}1`),
  })),
])
// A, B, F en G worden het niet (besluit Joris, 2026-12-09): ze staan helemaal onderaan in de sectie
// "Concepten die het niet worden", zodat het overzicht bovenaan alleen de kandidaten toont.
const REJECTED = ['A', 'B', 'F', 'G']
// Volgorde bovenaan: eerst de rij met de totaalbedragen (Huidig, D, H), dan de rij per persoon (E, I, C).
// De codes blijven zoals ze zijn; alleen de plek op het overzicht wisselt.
const MAIN_ORDER = ['', 'D', 'H', 'E', 'I', 'C']
const mainCards = computed(() => cards.value
  .filter(c => !REJECTED.includes(c.code))
  .sort((x, y) => MAIN_ORDER.indexOf(x.code) - MAIN_ORDER.indexOf(y.code)))
const rejectedCards = computed(() => cards.value.filter(c => REJECTED.includes(c.code)))
// Een klik op een kaart opent het prototype met die variant, niet de dealpagina van het voorbeeld.
// De i-tjes, het hartje en de fotopijltjes blijven gewoon werken.
function openVariant(e: MouseEvent, variant: string) {
  if ((e.target as HTMLElement).closest('.price-info, .deal-card-v2__favorite, .deal-card-v2__carousel-nav')) return
  e.preventDefault()
  e.stopPropagation()
  navigateTo(hrefOf(variant))
}
</script>

<template>
  <div class="pco">
    <header class="pco__bar">
      <a class="pco__back" href="/">‹ startscherm</a>
      <img class="pco__logo" src="/images/logo-vialuxury-horizontal.svg" alt="ViaLuxury" />
    </header>

    <main class="pco__main">
      <h1 class="pco__title">Prijscommunicatie</h1>
      <p class="pco__lead">
        Vijf varianten van de prijsweergave naast de huidige, elk op dezelfde dealkaart; de vier die afvielen staan onderaan. De nudge is een add-on: kies hem
        met de schakelaar. Klik op een kaart om het prototype met die variant te openen.
      </p>

      <dl class="pco__facts">
        <div>
          <dt><label for="pco-base">Arrangement</label></dt>
          <dd>
            <form class="pco__edit" @submit.prevent="applyBase">
              <span class="pco__edit-field" :class="{ 'pco__edit-field--bad': !draftValid }">
                <span aria-hidden="true">€</span>
                <input id="pco-base" v-model="draftBase" type="text" inputmode="numeric" autocomplete="off" aria-describedby="pco-base-help" />
              </span>
              <button type="submit" class="pco__edit-btn" :disabled="!draftChanged">Update</button>
            </form>
          </dd>
        </div>
        <div><dt>Servicekosten</dt><dd>{{ fmt(PC_SERVICE_FEE) }}</dd></div>
        <div><dt>Toeristenbelasting</dt><dd>{{ fmt(touristTax) }}</dd></div>
        <div><dt>Los boeken</dt><dd>{{ fmt(draftChanged ? originalFor(draftValue) : EXAMPLE.original) }}</dd></div>
        <div><dt>Verblijf</dt><dd>{{ EXAMPLE.nights }} nachten, {{ EXAMPLE.persons }} personen</dd></div>
      </dl>
      <p id="pco-base-help" class="pco__edit-help">
        <template v-if="!draftValid">Vul een heel bedrag in tussen €50 en €9.999.</template>
        <template v-else>Pas het arrangementsbedrag aan en klik op Update: alle kaarten rekenen mee. Los boeken volgt vanzelf, zodat de korting 45% blijft.</template>
      </p>

      <!-- De schakelaars: één rij over de hele breedte, die bovenaan blijft plakken zodat je ook
           bij de onderste kaarten kunt schakelen. -->
      <div class="pco__switches">
        <div v-for="g in switchGroups" :key="g.name" class="pco__switch-group">
          <span class="pco__switch-group-name">{{ g.name }}</span>
          <div class="pco__switch-row">
            <div v-for="sw in g.switches" :key="sw.label" class="pco__switch" :class="{ 'pco__switch--disabled': sw.disabled }" role="group" :aria-label="sw.label">
              <span class="pco__switch-label">
                {{ sw.label }}
                <PrijscommunicatiePriceInfoTooltip variant="deal">
                  <span class="pco__tip"><span v-for="line in sw.help" :key="line">{{ line }}</span></span>
                </PrijscommunicatiePriceInfoTooltip>
              </span>
              <button v-for="o in sw.options" :key="o.label" type="button" class="pco__switch-opt" :class="{ 'pco__switch-opt--on': o.on, 'pco__switch-opt--swatch': o.swatch }" :aria-pressed="o.on" :disabled="sw.disabled" :title="o.swatch ? o.label : undefined" :aria-label="o.label" @click="o.pick()"><span v-if="o.swatch" class="pco__swatch" :style="{ background: o.swatch }" /><template v-else>{{ o.label }}</template></button>
            </div>
          </div>
        </div>
      </div>

      <div class="pco__grid">
        <section v-for="c in mainCards" :key="c.key" class="pco__item">
          <header class="pco__desc">
            <h2 class="pco__desc-title">
              <span v-if="c.code" class="pco__code">{{ displayCode(c.code) }}</span>{{ c.title }}
              <span v-if="AB_TEST[c.key]" class="pco__ab">A/B-test: variant {{ AB_TEST[c.key] }}</span>
            </h2>
            <p v-if="c.text" class="pco__desc-text">{{ c.text }}</p>
            <p v-if="c.risk" class="pco__risk" :class="`pco__risk--${c.risk.level}`">
              <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[c.risk.level] }}.</strong> {{ c.risk.why }}
            </p>
            <!-- Meermarge door de charmprijs. -->
            <span v-if="c.margin > 0" class="pco__row-margin">+ {{ fmtEuro(c.margin) }} marge door afronden</span>
          </header>
          <div class="pco__card" :title="`Open het prototype met ${c.code ? `variant ${displayCode(c.code)}` : 'de huidige prijsweergave'}`" @click.capture="openVariant($event, c.variant)">
            <PrijscommunicatieDealCard :hotel="exampleHotel" :deal="exampleDeal" :pc-variant="c.variant" grid-mode hide-bar ignore-arrival />
          </div>
        </section>
      </div>

      <section class="pco__rules">
        <h2>Voorgestelde A/B-test</h2>
        <p class="pco__note pco__note--first">Huidig (A) tegen variant 5 (B) en variant 1 (C), beide met de nudge "x% voordeliger dan los boeken". Huidig toont al een kortingspercentage op de foto; dat houden we in alle drie, zodat alleen de prijsvorm verschilt. Dat beantwoordt de hoofdvraag: werkt een prijs waar alles in zit beter dan de huidige, en dan per persoon of als totaal?</p>
        <p class="pco__note">De schakelaars (charmprijs, ledenkorting, punten) blijven gelijk en zijn kandidaten voor een latere test.</p>
      </section>

      <section class="pco__rules">
        <h2>Goed om te weten</h2>
        <ul>
          <li>"Los boeken" is alles apart geboekt (hotel, diner, tickets), inclusief toeristenbelasting. De besparing is het verschil met wat de gast echt betaalt, dus inclusief kosten.</li>
          <li>De bolletjes zijn een juridische inschatting, geen advies. Een variant met een nudge is zo sterk als het zwakste van de twee; de inschatting van de nudge staat in het i-tje van de schakelaar.</li>
          <li>
            Bronnen:
            <a href="https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:52021XC1229(06)" target="_blank" rel="noopener">richtsnoeren Europese Commissie</a>,
            <a href="https://www.acm.nl/nl/publicaties/uitgangspunten-prijstransparantie-onvermijdbare-bijkomende-kosten-reisbranche" target="_blank" rel="noopener">ACM over bijkomende kosten in de reisbranche</a>,
            <a href="https://www.acm.nl/prijzen" target="_blank" rel="noopener">ACM over prijzen vermelden</a>.
          </li>
        </ul>
      </section>
      <section class="pco__rules pco__psy">
        <h2>Vanuit de psychologie</h2>
        <ol>
          <li><strong>Een zo laag mogelijk getal.</strong> Zeker bovenin de funnel trekt een laag getal mensen naar binnen. Concurrenten tonen prijzen per persoon; met een totaalprijs kom je onterecht slechter uit de vergelijking, want mensen hebben het verschil niet door.</li>
          <li><strong>Charmprijzen.</strong> Een prijs die op een 9 eindigt werkt goed.</li>
          <li><strong>Kleine weergave.</strong> Zo min mogelijk pixels voor de prijs: zonder decimalen en het liefst zonder euroteken.</li>
          <li><strong>Anchoring.</strong> Een hoger bedrag naast de prijs maakt de prijs aantrekkelijker. Hier niet toegepast: een los vergelijkingsbedrag bij de prijs was verwarrend.</li>
          <li><strong>Een doorgestreept getal.</strong> Werkt enorm goed, ongeacht de hoogte van het getal: het vertelt het onbewuste brein dat dit een gunstige deal is. Vandaar het idee van de ledenkorting, want daar kunnen we het toepassen.</li>
          <li><strong>Een kortingspercentage.</strong> Werkt altijd, mits vanaf 10%: twee cijfers, dus geen 5%. Een echte korting kunnen we niet tonen. "x% voordeliger dan los boeken" is het surrogaat. Dat moet nog juridisch getoetst worden en kan vallen of staan met de vorm: als badge of in lopende tekst.</li>
          <li><strong>De besparing als bedrag.</strong> "Je bespaart €x" bij de prijs is juridisch goed te verdedigen en werkt heel goed. Dat doet ViaLuxury nu al.</li>
          <li><strong>Punten bij de prijs.</strong> ViaLuxury punten direct bij de prijs zetten: je betaalt dit, en je krijgt dat. Te proberen met de schakelaar "ViaLuxury punten".</li>
          <li><strong>De inclusies erbij.</strong> Wat je krijgt staat altijd bij de prijs. Op de dealkaart is dat standaard; in de checkout kan het nog beter.</li>
        </ol>
      </section>

      <!-- Helemaal onderaan: de varianten die we niet verder uitwerken, voor wie wil terugkijken. -->
      <section class="pco__rejected">
        <h2>Concepten die het niet worden</h2>
        <p>Deze varianten vallen af. Ze staan hier nog om te kunnen vergelijken; de schakelaars hierboven werken ook op deze kaarten.</p>
      <div class="pco__grid">
        <section v-for="c in rejectedCards" :key="c.key" class="pco__item">
          <header class="pco__desc">
            <h2 class="pco__desc-title">
              <span v-if="c.code" class="pco__code">{{ displayCode(c.code) }}</span>{{ c.title }}
              <span v-if="AB_TEST[c.key]" class="pco__ab">A/B-test: variant {{ AB_TEST[c.key] }}</span>
            </h2>
            <p v-if="c.text" class="pco__desc-text">{{ c.text }}</p>
            <p v-if="c.risk" class="pco__risk" :class="`pco__risk--${c.risk.level}`">
              <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[c.risk.level] }}.</strong> {{ c.risk.why }}
            </p>
            <!-- Meermarge door de charmprijs. -->
            <span v-if="c.margin > 0" class="pco__row-margin">+ {{ fmtEuro(c.margin) }} marge door afronden</span>
          </header>
          <div class="pco__card" :title="`Open het prototype met ${c.code ? `variant ${displayCode(c.code)}` : 'de huidige prijsweergave'}`" @click.capture="openVariant($event, c.variant)">
            <PrijscommunicatieDealCard :hotel="exampleHotel" :deal="exampleDeal" :pc-variant="c.variant" grid-mode hide-bar ignore-arrival />
          </div>
        </section>
      </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.pco { min-height: 100vh; background: #fff; color: #141414; font-family: var(--font-body, inherit); }
.pco__bar { display: flex; align-items: center; gap: 24px; padding: 14px 24px; background: #141414; }
.pco__back { font-size: 9px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255, 255, 255, 0.6); text-decoration: none; }
.pco__back:hover { color: #fff; text-decoration: underline; text-underline-offset: 2px; }
.pco__logo { height: 18px; width: auto; }
.pco__main { max-width: 1480px; margin: 0 auto; padding: 32px 24px 64px; }
.pco__title { margin: 0 0 6px; font-family: var(--font-heading, inherit); font-size: 32px; line-height: 1.15; font-weight: 600; }
.pco__lead { margin: 0 0 24px; font-size: 16px; line-height: 1.5; color: #555; }

.pco__facts { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 28px; margin: 0 0 8px; }
.pco__edit { display: flex; align-items: center; gap: 8px; }
.pco__edit-field { display: inline-flex; align-items: center; gap: 2px; padding: 5px 9px; border: 1px solid #B5B5B5; border-radius: 6px; background: #fff; font-size: 15px; font-weight: 600; }
.pco__edit-field:focus-within { border-color: #141414; box-shadow: 0 0 0 1px #141414; }
.pco__edit-field--bad { border-color: #D93025; }
.pco__edit-field input { width: 52px; padding: 0; border: 0; outline: 0; background: none; font: inherit; color: inherit; }
.pco__edit-btn { appearance: none; cursor: pointer; padding: 7px 14px; border: 0; border-radius: 6px; background: var(--color-primary, #FB862C); color: #fff; font: inherit; font-size: 13px; font-weight: 600; }
.pco__edit-btn:disabled { background: #E5E5E5; color: #8A8A8A; cursor: default; }
.pco__edit-help { margin: 0 0 16px; font-size: 12px; line-height: 1.4; color: #555; }
.pco__facts dt { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #8A8A8A; }
.pco__facts dd { margin: 2px 0 0; font-size: 15px; font-weight: 600; }
/* De rij schakelaars: over de hele breedte en plakkend bovenaan. */
.pco__switches {
  position: sticky; top: 0; z-index: 20; display: flex; flex-direction: column; row-gap: 10px;
  margin: 0 -24px 28px; padding: 12px 24px; background: #fff; border-top: 1px solid #E5E5E5; border-bottom: 1px solid #E5E5E5;
}
.pco__switch-group { display: grid; grid-template-columns: 128px minmax(0, 1fr); column-gap: 16px; align-items: start; }
.pco__switch-group + .pco__switch-group { padding-top: 10px; border-top: 1px solid #F0F0F0; }
.pco__switch-group-name { padding-top: 7px; font-size: 11px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #8A8A8A; }
.pco__switch-row { display: flex; flex-wrap: wrap; gap: 10px 22px; }
.pco__switch { display: inline-flex; align-items: center; gap: 0; }
.pco__switch-label { display: inline-flex; align-items: center; gap: 5px; margin-right: 8px; font-size: 13px; font-weight: 600; }
.pco__switch-opt {
  appearance: none; cursor: pointer; padding: 6px 11px; font: inherit; font-size: 13px; font-weight: 600;
  background: #fff; color: #141414; border: 1px solid #D9D9D9;
}
.pco__switch-opt:first-of-type { border-radius: 6px 0 0 6px; }
.pco__switch-opt + .pco__switch-opt { border-left: 0; }
.pco__switch-opt:last-of-type { border-radius: 0 6px 6px 0; }
/* Een schakelaar die in deze combinatie niet bestaat (Compact met prijslabel, Dealtitel eerst zonder). */
.pco__switch--disabled { opacity: 0.4; }
.pco__switch--disabled .pco__switch-opt { cursor: not-allowed; }
.pco__switch-opt--on { background: #141414; border-color: #141414; color: #fff; cursor: default; }
/* Kleurkeuze: een klein kleurstaal in plaats van tekst; de gekozen kleur krijgt een zwarte ring. */
.pco__switch-opt.pco__switch-opt--swatch { padding: 6px 8px; display: inline-flex; align-items: center; background: #fff; border-color: #D9D9D9; }
.pco__swatch { display: block; width: 16px; height: 16px; border-radius: 50%; border: 1px solid #CFCFCF; box-sizing: border-box; }
.pco__switch-opt--swatch.pco__switch-opt--on .pco__swatch { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #141414; }

/* Drie dealkaarten naast elkaar, elk met de beschrijving erboven. De beschrijvingen van één rij
   zijn even hoog (subgrid), zodat de kaarten op één lijn beginnen. */
/* De kaarten zijn zo breed als op de site zelf: 368 px, de kaart van het raster met drie kolommen op de
   homepage op een breed scherm. Op een groter scherm worden ze dus niet breder. */
.pco__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 368px)); gap: 40px 28px; }
.pco__item { display: grid; grid-template-rows: subgrid; grid-row: span 2; gap: 12px; min-width: 0; }
.pco__desc { min-width: 0; }
.pco__desc-title { position: relative; margin: 0; font-family: var(--font-heading, inherit); font-size: 18px; line-height: 1.3; font-weight: 600; }
.pco__desc-text { margin: 6px 0 0; font-size: 12px; line-height: 1.4; color: #555; }
.pco__code {
  display: inline-grid; place-items: center; min-width: 22px; height: 22px; margin-right: 8px; padding: 0 4px;
  border-radius: 4px; background: #141414; color: #fff; font-family: var(--font-body, inherit); font-size: 12px; font-weight: 700; line-height: 1; vertical-align: 2px;
}
.pco__card { cursor: pointer; min-width: 0; }
.pco__card :deep(.deal-card-v2) { height: 100%; }
/* Handgeschreven notitie voor het team: welke varianten in het eerste A/B-testvoorstel zitten. */
.pco__ab {
  display: inline-block; margin-left: 10px; transform: rotate(-3deg);
  font-family: 'Biro Script', 'Oooh Baby', cursive; font-size: 22px; line-height: 1; font-weight: 400; color: #141414; white-space: nowrap;
}
/* Meermarge door het afronden naar een charmprijs: een groen labeltje onder de beschrijving. */
.pco__row-margin {
  display: inline-block; margin-top: 8px; padding: 3px 8px; border-radius: 4px;
  background: #E3F7EE; color: #0B7A55; font-size: 11px; font-weight: 600; line-height: 1.3;
}
@media (max-width: 1100px) { .pco__grid { grid-template-columns: repeat(2, minmax(0, 368px)); } }
@media (max-width: 720px) { .pco__grid { grid-template-columns: minmax(0, 368px); } .pco__switches { position: static; } .pco__switch-group { grid-template-columns: minmax(0, 1fr); row-gap: 6px; } .pco__switch-group-name { padding-top: 0; } }

.pco__rules { margin-top: 32px; max-width: 760px; }
.pco__rejected { margin-top: 56px; padding-top: 28px; border-top: 1px solid #E5E5E5; }
.pco__rejected > h2 { margin: 0 0 6px; font-family: var(--font-heading, inherit); font-size: 24px; font-weight: 600; }
.pco__rejected > p { margin: 0 0 24px; max-width: 760px; font-size: 14px; line-height: 1.5; color: #555; }
.pco__rules a { color: var(--color-primary, #FB862C); text-decoration: underline; text-underline-offset: 2px; }
/* Juridische inschatting: een bolletje met een woord en één zin reden. Alleen het bolletje heeft kleur. */
.pco__risk { display: block; margin-top: 6px; font-size: 12px; font-weight: 400; line-height: 1.4; color: #555; }
.pco__risk strong { color: #141414; font-weight: 600; }
.pco__risk--inline { display: inline; margin: 0 0 0 14px; font-family: var(--font-body, inherit); }
.pco__risk-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; vertical-align: 1px; }
.pco__risk--ok .pco__risk-dot { background: #27C88D; }
.pco__risk--mid .pco__risk-dot { background: #F2A900; }
.pco__risk--high .pco__risk-dot { background: #D93025; }
.pco__rules h2 { margin: 0 0 8px; font-family: var(--font-heading, inherit); font-size: 20px; font-weight: 600; }
.pco__rules ul, .pco__rules ol { margin: 0; padding-left: 18px; }
.pco__psy li strong, .pco__rules li strong { color: #141414; }
.pco__note--first { margin-top: 0 !important; }
.pco__note { margin: 8px 0 0; font-size: 14px; line-height: 1.5; color: #555; }
.pco__rules li { margin-bottom: 6px; font-size: 14px; line-height: 1.5; color: #555; }
</style>

<!-- De ballon van een i-tje hangt aan <body> (Teleport), dus dit is globaal. -->
<style>
.pco__tip { display: flex; flex-direction: column; gap: 8px; }
</style>
