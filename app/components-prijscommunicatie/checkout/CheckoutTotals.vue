<script setup lang="ts">
// Prijscommunicatie: de kassabon van de varianten (niet voor "Huidig"). Splitst altijd alles
// uit: per gekozen kamer het arrangement, dan servicefee en toeristenbelasting, eventueel de
// ledenkorting, en het totaal. Wat er onder het totaal staat volgt de variant (prijs per
// persoon, "Via hotel", of het bespaarde bedrag). Rekenregels: usePrijscommunicatiePricing.
import { usePrijscommunicatiePricing, formatAmount, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = defineProps<{
  rows: { key: string; quantity: number; roomName: string; flexible: boolean; price: number; priceWas: number }[]
  nights: number
}>()

const { totals, variant } = usePrijscommunicatiePricing()
const t = computed(() => totals(
  props.rows.map(r => ({ label: r.roomName, quantity: r.quantity, base: r.price, original: r.priceWas })),
  props.nights,
))
/** p.p.-prijs van één kamer, voor de regel "2 x €179 p.p." (alleen pp-kosten-los). */
const ppOf = (r: { price: number }) => quoteFor(variant.value, { base: r.price, nights: props.nights }).perPerson
const showSaving = computed(() => (variant.value === 'all-in-vergelijking' || variant.value === 'all-in-leden') && t.value.saving > 0)
</script>

<template>
  <div class="pct">
    <div class="pct__details">
      <p class="t-body t-bold">Details</p>
      <div v-for="(row, i) in rows" :key="row.key" class="pct__row pct__row--room">
        <span class="pct__qty t-body">{{ row.quantity }}x</span>
        <div class="pct__main">
          <p class="t-body t-bold">Arrangement</p>
          <p class="t-caption c-mgrey">{{ row.quantity }}x {{ row.roomName }}</p>
          <p v-if="variant === 'pp-kosten-los'" class="t-caption c-mgrey">{{ row.quantity * 2 }} personen x {{ formatAmount(ppOf(row) ?? 0) }}</p>
          <p v-if="row.flexible" class="t-caption c-green">Flexibel annuleren</p>
          <p v-else class="t-caption c-grey">Niet-terugbetaalbaar</p>
        </div>
        <span class="pct__amount t-body">{{ formatAmount(t.rows[i]?.amount ?? 0) }}</span>
      </div>
      <div class="pct__row">
        <span class="t-body">Servicefee</span>
        <span class="pct__amount t-body">{{ formatAmount(t.serviceFee) }}</span>
      </div>
      <div class="pct__row">
        <span class="t-body">Toeristenbelasting</span>
        <span class="pct__amount t-body">{{ formatAmount(t.touristTax) }}</span>
      </div>
      <div v-if="t.memberDiscount" class="pct__row">
        <span class="t-body">Ledenkorting 10%</span>
        <span class="pct__amount t-body">- {{ formatAmount(t.memberDiscount) }}</span>
      </div>
    </div>

    <hr class="pct__hr" />

    <div class="pct__total">
      <div class="pct__totalrow">
        <span class="t-h2">Totaalprijs</span>
        <span class="pct__totalprices">
          <span v-if="t.memberDiscount" class="pct__was">{{ formatAmount(t.nonMember) }}</span>
          <span class="pct__totalamount">{{ formatAmount(t.total) }}</span>
        </span>
      </div>
      <p class="t-caption c-mgrey">{{ t.rooms }} {{ t.rooms === 1 ? 'kamer' : 'kamers' }}, {{ nights }} nachten, {{ t.persons }} personen</p>
      <p v-if="variant === 'pp-totaal'" class="t-caption c-mgrey">{{ formatAmount(t.perPerson) }} per persoon</p>
      <p v-if="variant === 'all-in-vergelijking'" class="t-caption c-mgrey">Via hotel {{ formatAmount(t.viaHotel) }}</p>
    </div>

    <p v-if="showSaving" class="pct__saved" :class="{ 'pct__saved--leden': variant === 'all-in-leden' }">
      <PrijscommunicatieCheckoutSmileyIcon />
      <template v-if="variant === 'all-in-leden'">
        <span class="pct__savedlead">Je bespaart <strong>{{ formatAmount(t.saving) }}</strong>!</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="t.savingLines" title="Zo is je besparing opgebouwd" />
      </template>
      <template v-else>
        <span class="t-body">Je bespaart</span>
        <span class="pct__savedamount">{{ formatAmount(t.saving) }}</span>
        <span class="t-body">ten opzichte van het hotel.</span>
      </template>
    </p>

    <p class="pct__smallprint">
      Servicefee en toeristenbelasting zijn inbegrepen. Ter plaatse betaal je nog wel eventuele
      parkeerkosten en extra's die niet in het arrangement zitten.
    </p>
  </div>
</template>

<style scoped>
.pct { display: flex; flex-direction: column; gap: 16px; }
.pct__details { display: flex; flex-direction: column; gap: 10px; }
.pct__row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.pct__row--room { justify-content: flex-start; }
.pct__qty { flex: none; width: 24px; }
.pct__main { flex: 1; min-width: 0; }
.pct__amount { flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pct__hr { border: 0; border-top: 1px solid var(--c-light-grey, #E5E5E5); margin: 0; width: 100%; }
.pct__totalrow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pct__totalprices { display: inline-flex; align-items: baseline; gap: 8px; white-space: nowrap; }
.pct__was { font-size: 14px; color: var(--c-medium-grey, #999); text-decoration: line-through; }
.pct__totalamount { font-size: 20px; font-weight: var(--w-black, 800); color: var(--c-via-green, #00675F); }
.pct__saved { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin: 0; }
.pct__savedamount { font-size: 14px; font-weight: var(--w-black, 800); color: var(--c-via-orange, #FB862C); }
.pct__saved--leden { align-self: flex-start; padding: 6px 10px; border-radius: 6px; background: rgba(39, 200, 141, 0.16); }
.pct__savedlead { font-size: 15px; font-weight: 600; }
.pct__savedlead strong { font-size: 1.15em; font-weight: var(--w-black, 800); color: var(--c-via-orange, #FB862C); }
.pct__smallprint { margin: 0; font-size: 12px; line-height: 1.5; color: var(--c-medium-grey, #999); }
</style>
