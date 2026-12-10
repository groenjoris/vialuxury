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
}>()

const { variant: active, fmtEuro, opts } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const row = computed(() => q.value.config?.row)
</script>

<template>
  <p v-if="row?.saving" class="pcn">
    <PrijscommunicatieCheckoutSmileyIcon class="pcn__smiley" />
    <span>Je bespaart gemiddeld {{ fmtEuro(q.savingShown) }}{{ q.unitLabel ? ` ${q.unitLabel}` : '' }}!</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
  </p>
  <!-- Het percentage staat groter dan de tekst erachter; bij de besparing is alles even groot. -->
  <p v-else-if="row?.hotel" class="pcn pcn--pct">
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
</style>
