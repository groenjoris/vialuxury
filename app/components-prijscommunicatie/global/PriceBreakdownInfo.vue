<script setup lang="ts">
// Prijscommunicatie: het i-tje bij de prijs. Toont de prijsopbouw (arrangement, eventueel
// ledenkorting, servicekosten, toeristenbelasting, totaal) en, als de variant een vergelijking of
// besparing toont, daaronder de besparing als rekensom. Zelfde icoon en ballon als de bestaande
// prijstoelichting (PriceInfoTooltip).
import type { PriceLine } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

defineProps<{
  lines: PriceLine[]
  /** Tweede blok: de besparing als rekensom. */
  savingLines?: PriceLine[] | null
  /** De prijs is "alles inbegrepen": de ballon begint dan met de belofte, vóór de prijsopbouw. */
  allIn?: boolean
  /** Toelichting boven de prijsopbouw (I: wat de prijs per persoon wel en niet bevat). */
  intro?: string
}>()
// In de ballon altijd mét euroteken, ook als de schakelaar op het overzicht uit staat: het is een
// rekensom, en zonder teken zijn het losse getallen.
// Ook altijd met twee decimalen, zodat de bedragen onder elkaar als som te lezen zijn.
const fmt = (amount: number) => `€${Math.abs(amount).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const cls = (l: PriceLine) => ({ 'pc-breakdown__row--total': l.total, 'pc-breakdown__row--strong': l.strong, 'pc-breakdown__row--rule': l.rule })
</script>

<template>
  <PrijscommunicatiePriceInfoTooltip variant="deal">
    <span class="pc-breakdown">
      <span v-if="allIn" class="pc-breakdown__pitch">
        <strong>Geen verborgen kosten.</strong>
        <span>Dit is wat je betaalt.</span>
      </span>
      <span v-if="intro" class="pc-breakdown__intro">{{ intro }}</span>
      <template v-if="lines.length">
        <span class="pc-breakdown__title">Zo is de prijs opgebouwd</span>
        <span v-for="(l, i) in lines" :key="`${i}-${l.label}`" class="pc-breakdown__row" :class="cls(l)">
          <span :class="{ 'pc-breakdown__note': l.note }">{{ l.label }}</span>
          <span v-if="!l.note" class="pc-breakdown__amount">{{ l.amount < 0 ? '- ' : '' }}{{ fmt(l.amount) }}</span>
        </span>
      </template>
      <template v-if="savingLines && savingLines.length">
        <span class="pc-breakdown__title" :class="{ 'pc-breakdown__title--second': lines.length }">Zo is je besparing opgebouwd</span>
        <span v-for="l in savingLines" :key="`s-${l.label}`" class="pc-breakdown__row" :class="cls(l)">
          <span :class="{ 'pc-breakdown__note': l.note }">{{ l.label }}</span>
          <span v-if="!l.note" class="pc-breakdown__amount">{{ l.amount < 0 ? '- ' : '' }}{{ fmt(l.amount) }}</span>
        </span>
      </template>
    </span>
  </PrijscommunicatiePriceInfoTooltip>
</template>

<!-- De ballon hangt aan <body> (Teleport), dus deze stijlen zijn globaal. -->
<style>
.pc-breakdown { display: flex; flex-direction: column; gap: 4px; }
/* De belofte van "alles inbegrepen": groter dan de rekensom eronder, met een lijn ertussen. */
.pc-breakdown__pitch { display: flex; flex-direction: column; gap: 2px; margin-bottom: 8px; padding-bottom: 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.25); font-size: 15px; line-height: 1.3; }
.pc-breakdown__pitch strong { font-size: 17px; font-weight: 700; }
.pc-breakdown__intro { margin-bottom: 8px; line-height: 1.35; }
.pc-breakdown__note { margin-top: 6px; font-size: 12px; line-height: 1.35; opacity: 0.8; }
.pc-breakdown__title { font-weight: 600; margin-bottom: 2px; }
.pc-breakdown__title--second { margin-top: 12px; }
.pc-breakdown__row { display: flex; justify-content: space-between; gap: 12px; }
.pc-breakdown__amount { white-space: nowrap; font-variant-numeric: tabular-nums; }
.pc-breakdown__row--total { margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.25); font-weight: 600; }
.pc-breakdown__row--strong { font-weight: 600; }
.pc-breakdown__row--rule { margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.25); }
</style>
