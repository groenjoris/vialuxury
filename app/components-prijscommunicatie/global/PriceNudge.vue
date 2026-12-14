<script setup lang="ts">
// Prijscommunicatie: de nudge van een variant (het cijfer van de variantcode) als badge op de
// foto van de dealkaart, op de plek waar in "Huidig" de kortingsbadge staat. 2 = "x% voordeliger
// dan los boeken", 3 = "Je bespaart €x!"; bij 1 staat er niets. Dezelfde claim staat op plekken
// zonder foto (zijbalk, prijsbalk, room table) onderaan het prijsblok (PrijscommunicatiePriceBlock).
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = defineProps<{
  base: number
  original?: number
  nights: number
  /** Vaste variant (celcode) in plaats van de gekozen variant: voor het overzicht. */
  variant?: string
  /** Op de kaart in plaats van op de foto (Prijsblok, schakelaar "Korting" op Kaart): het percentage in de schuine
   *  kortingsbadge van "Huidig" met klein "tot" ervoor, en eronder zwart op wit de tekst met het i-tje. */
  card?: boolean
  /** Kleur van de sticker op de kaart (schakelaar "Labelkleur" bij Blok): 0 zwart, 1 beige, 2 lichtgroen,
   *  3 Trustpilot-groen, 4 donkergroen, 5 wit met een lijntje. */
  color?: number
  /** Het percentage niet op de foto tonen (het staat dan op de kaart). */
  hidePct?: boolean
}>()

const { variant: active, fmt, fmtEuro, opts } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const row = computed(() => q.value.config?.row)
// De sticker is de schuine vorm van de kortingsbadge als SVG-achtergrond, zodat de ballon van het i-tje niet wordt
// afgesneden. Kleur en eventueel een lijntje staan in de SVG.
const STICKERS = [
  { fill: '#141414', dark: true }, { fill: '#F4F1EC' }, { fill: '#E8F5E9' },
  { fill: '#00B67A', dark: true }, { fill: '#00675F', dark: true }, { fill: '#FFFFFF', stroke: '#141414' },
] as { fill: string; dark?: boolean; stroke?: string }[]
const sticker = computed(() => STICKERS[props.color ?? 0] ?? STICKERS[0]!)
const stickerBg = computed(() => {
  const st = sticker.value
  const path = "M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z"
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -1 147 106'><path d='${path}' fill='${st.fill}'${st.stroke ? ` stroke='${st.stroke}' stroke-width='1.2'` : ''}/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
})
</script>

<template>
  <!-- Op de kaart: een grote sticker in de schuine vorm van de kortingsbadge van "Huidig", met alles erin:
       "tot 40%", eronder "voordeliger dan" en daaronder "los boeken" met het i-tje. -->
  <div v-if="card" class="pcn-card">
    <p v-if="row?.hotel" class="pcn-card__sticker" :class="{ 'pcn-card__sticker--beige': !sticker.dark }" :style="{ backgroundImage: stickerBg }">
      <span class="pcn-card__pct"><span class="pcn-card__tot">tot</span>{{ q.savingPct }}%</span>
      <span class="pcn-card__line">voordeliger dan</span>
      <span class="pcn-card__line">los boeken <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" /></span>
    </p>
  </div>
  <p v-else-if="row?.saving" class="pcn">
    <PrijscommunicatieCheckoutSmileyIcon class="pcn__smiley" />
    <span>Je bespaart gemiddeld {{ fmtEuro(q.savingShown) }}{{ q.unitLabel ? ` ${q.unitLabel}` : '' }}!</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
  </p>
  <!-- "Alleen VL": de prijs van de variant nog een keer, groot zoals het percentage. Geen i-tje: er is geen vergelijking. -->
  <p v-else-if="row?.only" class="pcn pcn--pct">
    <span>Alleen op ViaLuxury</span>
    <span class="pcn__pct">{{ fmt(q.shownPrice) }}</span>
    <span v-if="q.unitLabel">{{ q.unitLabel }}</span>
  </p>
  <!-- Het percentage staat groter dan de tekst erachter; bij de besparing is alles even groot. -->
  <p v-else-if="row?.hotel && !hidePct" class="pcn pcn--pct">
    <span class="pcn__tot">Tot</span>
    <span class="pcn__pct">{{ q.savingPct }}%</span>
    <span>voordeliger dan los boeken</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
  </p>
</template>

<style scoped>
/* Altijd een zwart vlak met wit font, zoals de kortingsbadge van het redesign. */
.pcn {
  display: inline-flex; align-items: center; column-gap: 6px; margin: 0; padding: 7px 10px; border-radius: 6px;
  background: #141414; color: #fff;
  font-family: var(--font-body, inherit); font-size: 14px; line-height: 1.2; font-weight: 700; white-space: nowrap;
}
/* 12 px en iets smaller gezet: met "gemiddeld" erbij wordt de regel anders te breed voor de kaart. */
.pcn--pct { font-size: 12px; letter-spacing: -0.1px; column-gap: 5px; padding: 5px 9px; }
.pcn :deep(.pcn__smiley) { color: currentColor; width: 18px; height: 18px; }
/* "Tot" voor het percentage: kleiner en niet vet. */
.pcn__tot { font-size: 11px; font-weight: 400; }
.pcn__pct { font-family: var(--font-heading, inherit); font-size: 18px; letter-spacing: 0; font-weight: 700; line-height: 1; }
.pcn :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pcn :deep(.price-info:hover .price-info__icon), .pcn :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #fff; }
/* Op de kaart: grote sticker in de vorm van de kortingsbadge van "Huidig" (verhouding 145:104). De vorm loopt
   linksboven en rechtsonder schuin weg, vandaar de ongelijke marges: alle tekst valt binnen het zwart. */
.pcn-card { display: flex; }
.pcn-card__sticker {
  width: 124px; height: 89px; box-sizing: border-box; margin: 0; padding: 21px 26px 11px 11px;
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start; row-gap: 2px;
  background: center / 100% 100% no-repeat;
  color: #fff; white-space: nowrap;
}
.pcn-card__pct { display: inline-flex; align-items: baseline; column-gap: 3px; font-family: var(--font-heading, inherit); font-size: 20px; font-weight: 700; letter-spacing: 0.5px; line-height: 1; }
.pcn-card__tot { font-family: var(--font-body, inherit); font-size: 10px; font-weight: 400; letter-spacing: 0; }
.pcn-card__line { display: inline-flex; align-items: center; column-gap: 3px; font-size: 11px; line-height: 1.2; }
.pcn-card :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pcn-card__sticker--beige { color: #141414; }
.pcn-card__sticker--beige :deep(.price-info__icon) { color: #6B6B6B; }
</style>
