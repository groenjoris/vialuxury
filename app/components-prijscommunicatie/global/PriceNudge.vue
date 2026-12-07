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

const { variant: active, fmtEuro, pctStyle, opts } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const row = computed(() => q.value.config?.row)
</script>

<template>
  <p v-if="row?.saving" class="pcn">
    <PrijscommunicatieCheckoutSmileyIcon class="pcn__smiley" />
    <span>Je bespaart {{ fmtEuro(q.savingShown) }}{{ q.isPp ? ' p.p.' : '' }}!</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
  </p>
  <!-- Vorm volgt de schakelaar "Vorm percentage": het percentage als zwarte kortingsbadge met
       groene tekst erachter, of de hele badge groen of zwart met wit font. -->
  <p v-else-if="row?.hotel" class="pcn pcn--pct" :class="pctStyle === 'badge' ? '' : `pcn--${pctStyle}`">
    <span :class="pctStyle === 'badge' ? 'pcn__chip' : 'pcn__pct'">{{ q.savingPct }}%</span>
    <span>voordeliger dan los boeken</span>
    <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
  </p>
</template>

<style scoped>
/* Wit vlakje op de foto, zodat de groene claim overal leesbaar is. */
.pcn {
  display: inline-flex; align-items: center; column-gap: 6px; margin: 0; padding: 7px 10px; border-radius: 6px;
  background: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
  font-family: var(--font-body, inherit); font-size: 14px; line-height: 1.2; font-weight: 700;
  color: var(--color-discount, #27C88D); white-space: nowrap;
}
.pcn--pct { font-size: 13px; padding: 5px 10px 5px 5px; }
.pcn :deep(.pcn__smiley) { color: currentColor; width: 18px; height: 18px; }
.pcn__chip {
  display: inline-block; padding: 5px 6px; border-radius: 4px; background: #141414; color: #fff;
  font-family: var(--font-heading, inherit); font-size: 14px; font-weight: 700; line-height: 1;
}
.pcn__pct { font-family: var(--font-heading, inherit); font-size: 14px; font-weight: 700; }
.pcn--groen, .pcn--zwart { padding: 7px 10px; color: #fff; }
.pcn--groen { background: var(--color-discount, #27C88D); }
.pcn--zwart { background: #141414; }
.pcn--groen :deep(.price-info__icon), .pcn--zwart :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
</style>
