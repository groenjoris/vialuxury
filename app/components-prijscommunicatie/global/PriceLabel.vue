<script setup lang="ts">
// Prijscommunicatie: het prijslabel van de dealkaart (schakelaar "Prijslabel" op het overzicht). De
// prijs staat niet als regels onder de inhoud maar als zwart label in een eigen kolom rechts, in de
// vorm van de kortingsbadge van "Huidig", met witte tekst: "v.a. p.p." met het i-tje, de prijs groot
// en eronder wat erbij hoort (het totaal, "alles inbegrepen" of de kosten). Rekenregels:
// usePrijscommunicatiePricing.
import { usePrijscommunicatieVariant } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = defineProps<{
  base: number
  original?: number
  nights: number
  /** Vaste variant (celcode) in plaats van de gekozen variant: voor het overzicht. */
  variant?: string
  /** Bij welk bedrag het sterretje van de voetnoot op de kaart staat. */
  star?: 'price' | 'total'
  /** Schakelaar "Asterisk" uit: de toelichting staat in het label zelf in plaats van als sterretjestekst. */
  inLabel?: boolean
  /** Stand "Blok": geen zwarte vorm maar zwarte tekst op het beige prijsblok van de kaart. */
  block?: boolean
  /** Schakelaar "Prijsgrootte" op Klein: de prijs zo groot als op de gewone kaart (22 px). */
  smallPrice?: boolean
  /** Schakelaar "Labelkleur": 0 zwart, 1 beige, 2 groen. Niet bij het blok. */
  color?: number
  /** Prijsblok: de kleur (schakelaar "Blokkleur"). 3, 4 en 5 zijn donker (Trustpilot-groen, donkergroen, zwart): witte tekst. */
  tone?: number
  /** Prijsblok, schakelaar "Compacte prijs": minder regels ("Vanaf" vóór de prijs, personen afgekort, "alles inbegrepen"). */
  compact?: boolean
  /** Label 2: scherpe bovenhoeken, zodat de vorm aansluit op de zwarte kop die de kaart erboven zet. */
  sharp?: boolean
}>()

const { variant: active, fmt, opts } = usePrijscommunicatiePricing()
// "alles inbegrepen" of (standaard) "incl. belastingen en toeslagen"; in het smalle label breekt die tekst vanzelf af.
const { allInWord } = usePrijscommunicatieVariant()
// In het smalle label op twee regels.
const allInShort = computed(() => (allInWord.value ? 'alles inbegrepen' : 'incl. belastingen\nen toeslagen'))
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const col = computed(() => q.value.config?.col)
const hasTotal = computed(() => col.value?.unit === 'pp-total' || col.value?.unit === 'ppn-total')
const perNight = computed(() => col.value?.unit.startsWith('ppn') ?? false)
/** Doorgestreept bedrag boven de prijs: bij H los boeken, anders met ledenkorting de niet-ledenprijs. */
// Alleen de niet-ledenprijs staat doorgestreept. De los-boekenprijs van variant H staat niet in het label
// (doorstrepen van een andere referentieprijs mag niet): die staat als gewone regel linksonder op de kaart.
const struck = computed(() => (col.value?.ref ? null : q.value.shownWas))
/** I: het totaal naar boven afgerond op hele euro's, zoals in het prijsblok. */
const total = computed(() => (col.value?.code === 'I' ? Math.ceil(q.value.shownPaid) : q.value.shownPaid))
/** I: de prijs per persoon is zonder kosten. Het i-tje begint daarom met die uitleg, met de bedragen erbij. */
const ppIntro = computed(() => (hasTotal.value && !col.value?.costsIn
  ? `De vanafprijs van ${fmt(q.value.shownPrice)} per persoon is zonder servicekosten en toeristenbelasting. Het totaal vanaf ${fmt(total.value)} voor ${q.value.persons} personen is ${allInWord.value ? 'alles inbegrepen' : 'inclusief belastingen en toeslagen'}.`
  : undefined))
</script>

<template>
  <div v-if="q.config" class="pcl-label" :class="{ 'pcl-label--beige': (color === 1 || color === 3) && !block, 'pcl-label--mint': color === 3 && !block, 'pcl-label--green': color === 2 && !block, 'pcl-label--small-price': smallPrice && !block, 'pcl-label--sharp': sharp && !block, 'pcl-label--block': block, 'pcl-label--compact': block && compact, 'pcl-label--dark': block && (tone ?? 0) >= 3 }">
    <!-- Prijsblok: links uitgelijnd en alle toelichting in het blok zelf. Variant H begint met de los-boekenprijs;
         dan één regel met "Vanaf", de prijs, "p.p." en het i-tje. -->
    <template v-if="block">
      <p v-if="col?.ref && q.hotelShown != null" class="pcl-label__ref">Los boeken <s>{{ fmt(q.hotelShown) }}</s></p>
      <s v-if="struck != null" class="pcl-label__was">{{ fmt(struck) }}</s>
      <!-- Bij de los-boekenvariant (H) staat "Vanaf" vóór de prijs op dezelfde regel, anders wordt het blok te hoog. -->
      <p v-if="!col?.ref && !compact" class="pcl-label__from">Vanaf</p>
      <p class="pcl-label__row">
        <span v-if="col?.ref || compact" class="pcl-label__from pcl-label__from--inline">Vanaf</span>
        <span class="pcl-label__price">{{ fmt(q.shownPrice) }}</span>
        <span v-if="q.isPp" class="pcl-label__pp">p.p.</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" :all-in="!ppIntro && (col?.costsIn || hasTotal)" :intro="ppIntro" />
      </p>
    </template>
    <template v-else>
    <p class="pcl-label__top">
      <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" :all-in="!ppIntro && (col?.costsIn || hasTotal)" :intro="ppIntro" />
      <span>v.a.<template v-if="q.isPp"> p.p.</template></span>
    </p>
    <s v-if="struck != null" class="pcl-label__was">{{ fmt(struck) }}</s>
    <p class="pcl-label__price">{{ fmt(q.shownPrice) }}<sup v-if="star === 'price'" class="pcl-label__star">*</sup></p>
    </template>
    <p v-if="perNight" class="pcl-label__sub">per nacht</p>
    <!-- Prijsblok: onder de prijs voor hoeveel personen. Per persoon: het totaal voor 2 personen; een totaalprijs:
         "voor 2 personen" en wat erin zit. -->
    <template v-if="block && compact">
      <p v-if="hasTotal" class="pcl-label__sub"><b class="pcl-label__total">Totaal v.a. {{ fmt(total) }}</b> ({{ q.persons }} pers.)</p>
      <p v-else class="pcl-label__sub">{{ q.isPp ? 'min.' : 'voor' }} {{ q.persons }} personen</p>
      <p v-if="col?.costsIn || hasTotal" class="pcl-label__sub"><span class="pcl-label__allin" :class="{ 'pcl-label__allin--long': !allInWord }">{{ allInShort }}</span></p>
      <p v-else class="pcl-label__sub">+ {{ fmt(q.costs) }} kosten</p>
    </template>
    <template v-else-if="block">
      <p v-if="hasTotal" class="pcl-label__sub"><b class="pcl-label__total">Totaal v.a. {{ fmt(total) }}</b><br>voor {{ q.persons }} personen</p>
      <p v-else-if="q.isPp" class="pcl-label__sub">min. {{ q.persons }} personen</p>
      <p v-else class="pcl-label__sub">voor {{ q.persons }} personen</p>
      <p v-if="col?.costsIn || hasTotal" class="pcl-label__sub">incl. servicekosten en<br>toeristenbelasting</p>
      <p v-else class="pcl-label__sub">+ {{ fmt(q.costs) }} kosten</p>
    </template>
    <p v-else-if="hasTotal" class="pcl-label__sub pcl-label__sub--sum"><span class="pcl-label__sum">Totaal v.a. {{ fmt(total) }}<span v-if="star === 'total'" class="pcl-label__sum-star">*</span></span><template v-if="inLabel"><br><span class="pcl-label__allin" :class="{ 'pcl-label__allin--long': !allInWord }">{{ allInShort }}</span></template></p>
    <!-- C (per persoon, alles erin) zonder sterretjestekst: direct onder de prijs ook voor hoeveel personen de prijs geldt. -->
    <p v-else-if="col?.costsIn && q.isPp && inLabel" class="pcl-label__sub">min. {{ q.persons }} personen<br><span class="pcl-label__allin" :class="{ 'pcl-label__allin--long': !allInWord }">{{ allInShort }}</span></p>
    <p v-else-if="col?.costsIn" class="pcl-label__sub"><span class="pcl-label__allin" :class="{ 'pcl-label__allin--long': !allInWord }">{{ allInShort }}</span></p>
    <p v-else class="pcl-label__sub">+ {{ fmt(q.costs) }} kosten</p>
  </div>
</template>

<style scoped>
/* De vorm van de kortingsbadge van het redesign (schuine banner), uitgerekt tot de maat van het label. */
.pcl-label {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  box-sizing: border-box; width: 100%; min-height: 96px; padding: 15px 22px 11px 4px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23141414'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
  color: #fff; text-align: center; font-family: var(--font-body, inherit);
}
.pcl-label p { margin: 0; }
.pcl-label__top { display: inline-flex; align-items: center; column-gap: 4px; font-size: 11px; line-height: 1.2; font-weight: 600; white-space: nowrap; }
.pcl-label__was { font-size: 11px; line-height: 1.2; color: rgba(255, 255, 255, 0.7); }
.pcl-label__price { font-family: var(--font-heading, inherit); font-size: 26px; line-height: 1.05; font-weight: 700; white-space: nowrap; }
.pcl-label__star { font-family: var(--font-body, inherit); font-size: 13px; font-weight: 600; vertical-align: top; line-height: 1.2; margin-left: 1px; }
.pcl-label__sub { font-size: 10.5px; line-height: 1.2; color: rgba(255, 255, 255, 0.85); white-space: nowrap; }
/* Het totaal onder de prijs per persoon: groter dan de overige kleine tekst en echt gecentreerd; het sterretje
   hangt erachter en telt niet mee bij het centreren. */
.pcl-label__sub.pcl-label__sub--sum { margin-top: 2px; font-size: 12px; font-weight: 600; color: inherit; }
.pcl-label__sum { position: relative; display: inline-block; }
.pcl-label__sum-star { position: absolute; left: 100%; top: -1px; margin-left: 0; font-weight: 400; }
/* "incl. belastingen en toeslagen" past niet op één regel in het label: twee regels, in het schuine label iets kleiner. */
.pcl-label__allin { white-space: pre-line; }
.pcl-label:not(.pcl-label--block) .pcl-label__allin--long { display: inline-block; font-size: 9.5px; line-height: 1.15; }
.pcl-label :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pcl-label :deep(.price-info:hover .price-info__icon), .pcl-label :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #fff; }
/* Labelkleur Beige: dezelfde vorm in beige met zwarte tekst. Groen: het donkergroen van het merk met witte tekst. */
.pcl-label--beige { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23F4F1EC'/%3E%3C/svg%3E") center / 100% 100% no-repeat; color: #141414; }
.pcl-label--beige .pcl-label__sub { color: #3A3A3A; }
.pcl-label--beige .pcl-label__was { color: #6B6B6B; }
.pcl-label--beige :deep(.price-info__icon) { color: #6B6B6B; }
.pcl-label--beige :deep(.price-info:hover .price-info__icon), .pcl-label--beige :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #141414; }
/* Lichtgroen: de tekstkleuren van beige, alleen de vorm is lichtgroen. */
.pcl-label--mint { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23E8F5E9'/%3E%3C/svg%3E") center / 100% 100% no-repeat; }
.pcl-label--green { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%2300675F'/%3E%3C/svg%3E") center / 100% 100% no-repeat; }
/* Label 2: dezelfde vorm met scherpe bovenhoeken (de onderhoeken blijven rond); de kaart zet er een zwarte kop boven. */
.pcl-label--sharp { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M145 0L0 19.25V90.5564C0 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853L145 0Z' fill='%23141414'/%3E%3C/svg%3E"); }
.pcl-label--sharp.pcl-label--beige { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M145 0L0 19.25V90.5564C0 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853L145 0Z' fill='%23F4F1EC'/%3E%3C/svg%3E"); }
.pcl-label--sharp.pcl-label--mint { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M145 0L0 19.25V90.5564C0 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853L145 0Z' fill='%23E8F5E9'/%3E%3C/svg%3E"); }
.pcl-label--sharp.pcl-label--green { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104' preserveAspectRatio='none'%3E%3Cpath d='M145 0L0 19.25V90.5564C0 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853L145 0Z' fill='%2300675F'/%3E%3C/svg%3E"); }
/* Prijsgrootte Klein: de prijs zo groot als op de gewone kaart. */
.pcl-label--small-price .pcl-label__price { font-size: 22px; }
/* Blok: zwarte tekst, de achtergrond komt van het beige blok op de kaart. */
.pcl-label--block { min-height: 0; padding: 12px 8px 13px 10px; justify-content: flex-start; row-gap: 3px; background: none; color: #141414; align-items: flex-start; text-align: left; }
.pcl-label--block .pcl-label__top { font-weight: 400; color: #4A4A4A; }
.pcl-label__row { display: flex; align-items: baseline; column-gap: 3px; white-space: nowrap; }
.pcl-label__from { font-size: 11px; line-height: 1.2; color: #4A4A4A; }
.pcl-label__from--inline { margin-right: 1px; }
.pcl-label__ref { font-size: 11px; line-height: 1.3; color: #4A4A4A; white-space: nowrap; }
.pcl-label__ref s { color: var(--color-sale, #E5484D); }
.pcl-label--block .pcl-label__sub { white-space: nowrap; }
.pcl-label__total { font-size: 13px; font-weight: 700; color: #141414; }
/* Blokkleur Zwart: witte tekst op het zwarte blok. */
.pcl-label--dark { color: #fff; }
.pcl-label--block.pcl-label--dark .pcl-label__total { color: #fff; }
.pcl-label--block.pcl-label--dark .pcl-label__ref s { color: #fff; }
.pcl-label--block.pcl-label--dark :deep(.price-info:hover .price-info__icon), .pcl-label--block.pcl-label--dark :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #fff; }
.pcl-label--block.pcl-label--dark .pcl-label__from, .pcl-label--block.pcl-label--dark .pcl-label__ref, .pcl-label--block.pcl-label--dark .pcl-label__sub { color: rgba(255, 255, 255, 0.85); }
.pcl-label--block.pcl-label--dark .pcl-label__was { color: rgba(255, 255, 255, 0.7); }
.pcl-label--block.pcl-label--dark :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pcl-label.pcl-label--block .pcl-label__sub.pcl-label__good { color: var(--color-discount, #27C88D); }
.pcl-label__row .pcl-label__price { font-size: 24px; }
.pcl-label__row .pcl-label__star { align-self: flex-start; margin-left: -2px; }
.pcl-label__pp { font-size: 11px; font-weight: 600; }
.pcl-label__row :deep(.price-info) { align-self: center; }
.pcl-label--block .pcl-label__row { margin: 1px 0 3px; }
/* Compacte prijs: "Vanaf", de prijs, "p.p." en het i-tje moeten samen op één regel in het blok passen. */
.pcl-label--compact .pcl-label__row { column-gap: 2px; }
.pcl-label--compact .pcl-label__row .pcl-label__price { font-size: 22px; }
.pcl-label--compact .pcl-label__from--inline { font-size: 10.5px; margin-right: 0; }
.pcl-label--block .pcl-label__sub { font-size: 11.5px; line-height: 1.35; }
.pcl-label--block .pcl-label__was { color: #8A8A8A; }
.pcl-label--block .pcl-label__sub { color: #4A4A4A; }
.pcl-label--block :deep(.price-info__icon) { color: #6B6B6B; }
.pcl-label--block :deep(.price-info:hover .price-info__icon), .pcl-label--block :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #141414; }
</style>
