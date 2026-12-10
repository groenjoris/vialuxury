<script setup lang="ts">
// Prijscommunicatie: de kassabon van de varianten (niet voor "Huidig"). Splitst altijd alles
// uit, gesplitst naar waar de gast betaalt: per gekozen kamer het arrangement, eventueel de
// ledenkorting en de servicefee (samen "Nu online bij ViaLuxury"), dan de toeristenbelasting
// ("Later bij het hotel"), en het totaal. Wat er onder het totaal staat volgt de variant: de prijs per
// persoon en hooguit één groene regel (de besparing of het percentage voordeliger dan los boeken). Rekenregels: usePrijscommunicatiePricing.
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = defineProps<{
  rows: { key: string; quantity: number; roomName: string; flexible: boolean; price: number; priceWas: number }[]
  nights: number
}>()

const { totals, variant, config, fmt, fmtEuro, opts, pctStyle } = usePrijscommunicatiePricing()
const t = computed(() => totals(props.rows.map(r => ({ quantity: r.quantity, base: r.price, original: r.priceWas })), props.nights))
/** Wat de gast nu online afrekent: alles behalve de toeristenbelasting, die bij het hotel wordt betaald. */
const online = computed(() => Math.round((t.value.total - t.value.touristTax) * 100) / 100)
const isPp = computed(() => !!config.value && config.value.col.unit !== 'total')
/** p.p.-prijs van één kamer vóór ledenkorting, voor de regel "2 personen x €179" (kosten los, per persoon). */
const ppOf = (r: { price: number }) => {
  const q = quoteFor(variant.value, { base: r.price, nights: props.nights }, opts.value)
  return q.arrangement / q.persons
}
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
          <p v-if="isPp && !config?.col.costsIn" class="t-caption c-mgrey">{{ row.quantity * 2 }} personen x {{ fmt(ppOf(row)) }}</p>
          <p v-if="row.flexible" class="t-caption c-green">Flexibel annuleren</p>
          <p v-else class="t-caption c-grey">Niet-terugbetaalbaar</p>
        </div>
        <span class="pct__amount t-body">{{ fmt(t.amounts[i] ?? 0) }}</span>
      </div>
      <div v-if="t.memberDiscount" class="pct__row">
        <span class="t-body">10% ledenkorting</span>
        <span class="pct__amount t-body">- {{ fmt(t.memberDiscount) }}</span>
      </div>
      <div class="pct__row">
        <span class="t-body">Servicefee</span>
        <span class="pct__amount t-body">{{ fmt(t.serviceFee) }}</span>
      </div>
      <!-- De som gesplitst naar waar je betaalt: eerst wat je nu online afrekent, dan wat je bij het hotel betaalt. -->
      <div class="pct__row pct__row--sub">
        <span class="t-body t-bold">Nu online bij ViaLuxury</span>
        <span class="pct__amount t-body t-bold">{{ fmt(online) }}</span>
      </div>
      <div class="pct__row">
        <div class="pct__main">
          <p class="t-body t-bold">Later bij het hotel</p>
          <p class="t-caption c-mgrey">Toeristenbelasting</p>
        </div>
        <span class="pct__amount t-body t-bold">{{ fmt(t.touristTax) }}</span>
      </div>
    </div>

    <hr class="pct__hr" />

    <div class="pct__total">
      <div class="pct__totalrow">
        <span class="t-h2">Totaalprijs</span>
        <span class="pct__totalprices">
          <span v-if="t.memberDiscount" class="pct__was">{{ fmt(t.nonMember) }}</span>
          <span class="pct__totalamount">{{ fmt(t.total) }}</span>
        </span>
      </div>
      <p class="t-caption c-mgrey">{{ t.rooms }} {{ t.rooms === 1 ? 'kamer' : 'kamers' }}, {{ nights }} nachten, {{ t.persons }} personen</p>
      <p v-if="isPp" class="t-caption c-mgrey">{{ fmt(t.perPerson) }} per persoon</p>
    </div>

    <!-- Hooguit één positieve regel, zelfde vorm als in het prijsblok. -->
    <p v-if="config?.row.saving && t.saving > 0" class="pct__saved">
      <PrijscommunicatieCheckoutSmileyIcon class="pct__smiley" />
      <span>Je bespaart gemiddeld {{ fmtEuro(t.saving) }}!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="t.savingLines" />
    </p>
    <p v-else-if="config?.row.hotel && t.saving > 0" class="pct__saved" :class="pctStyle === 'badge' ? '' : `pct__saved--strip pct__saved--strip-${pctStyle}`">
      <span style="font-weight: 400; font-size: 0.9em">Tot</span>
      <span :class="pctStyle === 'badge' ? 'pct__chip' : ''">{{ t.savingPct }}%</span>
      <span>voordeliger dan los boeken</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="t.savingLines" />
    </p>

    <p class="pct__smallprint">
      In de totaalprijs zit alles. De toeristenbelasting reken je af bij het hotel, de rest nu online.
      Ter plaatse betaal je verder alleen eventuele parkeerkosten en extra's die niet in het arrangement zitten.
    </p>
  </div>
</template>

<style scoped>
.pct { display: flex; flex-direction: column; gap: 16px; }
.pct__details { display: flex; flex-direction: column; gap: 10px; }
.pct__row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.pct__row--room { justify-content: flex-start; }
/* Tussentotaal: lijn erboven, zodat de som in twee stappen leest. */
.pct__row--sub { margin-top: 2px; padding-top: 10px; border-top: 1px solid var(--c-light-grey, #E5E5E5); }
.pct__qty { flex: none; width: 24px; }
.pct__main { flex: 1; min-width: 0; }
.pct__amount { flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pct__hr { border: 0; border-top: 1px solid var(--c-light-grey, #E5E5E5); margin: 0; width: 100%; }
.pct__totalrow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pct__totalprices { display: inline-flex; align-items: baseline; gap: 8px; white-space: nowrap; }
.pct__was { font-size: 14px; color: var(--color-error, #D93025); text-decoration: line-through; }
.pct__totalamount { font-size: 20px; font-weight: var(--w-black, 800); color: var(--c-via-green, #00675F); }
/* De positieve regel: vriendelijk groen op wit, vet (zelfde vorm als in het prijsblok). */
.pct__saved {
  display: inline-flex; align-items: center; gap: 6px; margin: 0;
  font-size: 17px; line-height: 1.25; font-weight: var(--w-black, 800); color: var(--color-discount, #27C88D);
}
.pct__chip { padding: 4px 7px; border-radius: 4px; background: #141414; color: #fff; font-size: 15px; line-height: 1; }
/* Schakelaar "Percentage": strook over de volle breedte, groen of zwart, wit font. */
.pct__saved--strip { display: flex; padding: 6px 10px; border-radius: 4px; color: #fff; }
.pct__saved--strip-groen { background: var(--color-discount, #27C88D); }
.pct__saved--strip-zwart { background: #141414; }
.pct__saved--strip :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pct__saved :deep(.pct__smiley) { color: currentColor; width: 18px; height: 18px; }
.pct__smallprint { margin: 0; font-size: 12px; line-height: 1.5; color: var(--c-medium-grey, #999); }
</style>
