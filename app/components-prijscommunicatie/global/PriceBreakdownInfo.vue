<script setup lang="ts">
// Prijscommunicatie: het i-tje dat de kosten uitsplitst (arrangement, servicefee,
// toeristenbelasting, eventueel ledenkorting, totaal). Zelfde icoon en ballon als de bestaande
// prijstoelichting (PriceInfoTooltip), maar met de regels van de actieve variant als inhoud.
import { formatAmount, type PriceLine } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

defineProps<{
  lines: PriceLine[]
  /** Extra regel onder het totaal, bijv. "Los via het hotel". */
  note?: { label: string; amount: number } | null
  /** Kleine lettertjes onderaan. */
  footnote?: string
  /** Kop van de ballon; standaard de prijsopbouw. */
  title?: string
}>()
</script>

<template>
  <PrijscommunicatiePriceInfoTooltip variant="deal">
    <span class="pc-breakdown">
      <span class="pc-breakdown__title">{{ title || 'Zo is de prijs opgebouwd' }}</span>
      <span v-for="l in lines" :key="l.label" class="pc-breakdown__row" :class="{ 'pc-breakdown__row--total': l.total, 'pc-breakdown__row--strong': l.strong, 'pc-breakdown__row--rule': l.rule }">
        <span>{{ l.label }}</span>
        <span class="pc-breakdown__amount">{{ l.amount < 0 ? '- ' : '' }}{{ formatAmount(l.amount) }}</span>
      </span>
      <span v-if="note" class="pc-breakdown__row pc-breakdown__row--note">
        <span>{{ note.label }}</span>
        <span class="pc-breakdown__amount">{{ formatAmount(note.amount) }}</span>
      </span>
      <span v-if="footnote" class="pc-breakdown__foot">{{ footnote }}</span>
    </span>
  </PrijscommunicatiePriceInfoTooltip>
</template>

<!-- De ballon hangt aan <body> (Teleport), dus deze stijlen zijn globaal. -->
<style>
.pc-breakdown { display: flex; flex-direction: column; gap: 4px; }
.pc-breakdown__title { font-weight: 600; margin-bottom: 2px; }
.pc-breakdown__row { display: flex; justify-content: space-between; gap: 12px; }
.pc-breakdown__amount { white-space: nowrap; font-variant-numeric: tabular-nums; }
.pc-breakdown__row--total { margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.25); font-weight: 600; }
.pc-breakdown__row--strong { font-weight: 600; }
.pc-breakdown__row--rule { margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.25); }
.pc-breakdown__row--note { color: rgba(255, 255, 255, 0.7); }
.pc-breakdown__foot { margin-top: 4px; color: rgba(255, 255, 255, 0.7); }
</style>
