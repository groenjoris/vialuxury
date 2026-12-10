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
  /** Het percentage niet op de foto tonen (het staat dan op de kaart). */
  hidePct?: boolean
}>()

const { variant: active, fmtEuro, opts } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const row = computed(() => q.value.config?.row)
</script>

<template>
  <!-- Op de kaart: de kortingsbadge van "Huidig" (zelfde vorm en maat) met "tot" op de plek van het minteken. De tekst
       loopt rechts van het percentage dwars door de badge: wit op het zwart, zwart op het wit. Daarvoor staat de regel
       er twee keer: zwart eronder, en een witte kopie erboven die op de vorm van de badge is afgesneden. -->
  <div v-if="card" class="pcn-card">
    <template v-if="row?.hotel">
      <span class="pcn-card__shape" aria-hidden="true" />
      <p class="pcn-card__row">
        <span class="pcn-card__pct"><span class="pcn-card__tot">tot</span>{{ q.savingPct }}%</span><span class="pcn-card__text">voordeliger dan los&nbsp;boeken</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
      </p>
      <p class="pcn-card__row pcn-card__row--white" aria-hidden="true">
        <span class="pcn-card__pct"><span class="pcn-card__tot">tot</span>{{ q.savingPct }}%</span><span class="pcn-card__text">voordeliger dan los&nbsp;boeken</span>
      </p>
    </template>
  </div>
  <p v-else-if="row?.saving" class="pcn">
    <PrijscommunicatieCheckoutSmileyIcon class="pcn__smiley" />
    <span>Je bespaart gemiddeld {{ fmtEuro(q.savingShown) }}{{ q.unitLabel ? ` ${q.unitLabel}` : '' }}!</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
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
/* Op de kaart: de kortingsbadge van "Huidig", exact dezelfde vorm, maat (60 x 43) en tekstopmaak. */
.pcn-card { position: relative; height: 43px; }
.pcn-card__shape {
  position: absolute; left: 0; top: 0; width: 60px; height: 43px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23141414'/%3E%3C/svg%3E") center / contain no-repeat;
}
.pcn-card__row { position: relative; display: flex; align-items: center; height: 43px; margin: 0; color: #141414; white-space: nowrap; }
.pcn-card__row--white { position: absolute; left: 0; top: 0; color: #fff; pointer-events: none; clip-path: polygon(0 8px, 60px 0, 51px 43px, 0 39px); }
.pcn-card__pct {
  flex: none; width: 60px; box-sizing: border-box; padding: 0 13px 0 6px; display: inline-flex; align-items: baseline; justify-content: center; column-gap: 1px;
  font-family: var(--font-heading, inherit); font-size: 15px; font-weight: 700; letter-spacing: 0.5px; line-height: 1;
}
.pcn-card__tot { font-family: var(--font-body, inherit); font-size: 8px; font-weight: 400; letter-spacing: 0; }
/* Begint direct rechts van het percentage, nog op de badge. */
.pcn-card__text { margin-left: -10px; margin-right: 4px; font-size: 11.5px; line-height: 1.2; }
</style>
