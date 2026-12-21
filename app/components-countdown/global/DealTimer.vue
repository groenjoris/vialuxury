<template>
  <!-- Rode balk met de resterende tijd, zoals de tijdelijke acties van grote webshops.
       Blijft leeg tot de klok in de browser loopt, dus hij springt nooit. -->
  <span v-if="label" class="cd-timer" :class="`cd-timer--${variant}`">
    <span v-if="variant === 'plat' && korting" class="cd-timer__korting">{{ korting }}% korting</span>
    <svg v-if="variant !== 'plat'" class="cd-timer__icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    <span>Eindigt over {{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { useCountdownDeal } from '~/composables-countdown/useCountdownDeal'

withDefaults(defineProps<{
  /** `card` op de dealkaart, `deal` op de arrangementpagina (iets groter),
   *  `plat` in de winkelwagen en de checkout: rode tekst zonder vlak. */
  variant?: 'card' | 'deal' | 'plat'
  /** Alleen bij `plat`: het kortingspercentage in een rood blokje ervoor. */
  korting?: number
}>(), { variant: 'card' })

const { label } = useCountdownDeal()
</script>

<style scoped>
.cd-timer {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #C8102E;
  color: #fff;
  border-radius: 4px;
  padding: 4px 10px;
  font-family: var(--font-body, inherit);
  font-size: 13px;
  font-weight: 700;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.cd-timer--deal {
  font-size: 15px;
  line-height: 22px;
  padding: 6px 12px;
}

.cd-timer__icon {
  width: 14px;
  height: 14px;
  flex: none;
}

.cd-timer--deal .cd-timer__icon {
  width: 16px;
  height: 16px;
}

/* Winkelwagen en checkout: de tijd als rode tekst, met de korting in een blokje
   ervoor. Geen gevuld vlak, zodat hij naast de prijs niet overheerst. */
.cd-timer--plat {
  background: none;
  color: #C8102E;
  padding: 0;
  border-radius: 0;
  font-size: 14px;
  line-height: 20px;
  gap: 8px;
}

.cd-timer__korting {
  background: #C8102E;
  color: #fff;
  border-radius: 4px;
  padding: 2px 7px;
  font-size: 13px;
  line-height: 18px;
}
</style>
