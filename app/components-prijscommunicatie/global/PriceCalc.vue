<script setup lang="ts">
// Prijscommunicatie: de rekensom van een boeking, in gewone taal. Eén component voor de dealpagina (onder de
// kalender, zodra er een datum gekozen is) en voor de kassabon in de checkout, zodat de som overal dezelfde is.
// Opbouw: per kamer wat het kost (bij een prijs per persoon als "2 personen x €189"), bij kosten los de
// servicekosten en de toeristenbelasting erbij, dan de totaalprijs, en daaronder waar je wat betaalt: nu online
// bij ViaLuxury en later bij het hotel (toeristenbelasting). Vanaf hier staat er geen prijs per persoon meer
// als eindbedrag: het aantal personen is bekend, dus het totaal telt.
import { usePrijscommunicatiePricing } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = withDefaults(defineProps<{
  rows: { key: string; quantity: number; price: number; priceWas?: number; roomName?: string; flexible?: boolean }[]
  nights: number
  title?: string
  /** Aantal ("1x") voor elke regel en het kamertype eronder: voor de checkout. */
  rooms?: boolean
  /** De groene regel onderaan (besparing of percentage). */
  claim?: boolean
  smallprint?: boolean
  /** Dealpagina: de titel als kop in het kopfont (zoals "Kies je aankomstdatum"). */
  heading?: boolean
}>(), { claim: true })

const { totals, fmt, fmtEuro } = usePrijscommunicatiePricing()
// Opbouw B (schakelaar in de plakkende balk van de dealpagina): groot wat je nu online betaalt, de totaalprijs klein.
const { calcOnline } = usePrijscommunicatieVariant()
const b = computed(() => calcOnline.value && t.value.allIn)
// Het i-tje achter de groene regel: wat er in de totaalprijs zit.
const inclLines = computed(() => [
  { label: 'Arrangement', amount: Math.round((t.value.total - t.value.serviceFee - t.value.touristTax) * 100) / 100 },
  { label: 'Servicekosten', amount: t.value.serviceFee },
  { label: 'Toeristenbelasting', amount: t.value.touristTax },
  { label: 'Totaalprijs', amount: t.value.total },
])
const t = computed(() => totals(props.rows.map(r => ({ quantity: r.quantity, base: r.price, original: r.priceWas })), props.nights))
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
</script>

<template>
  <div class="pcalc">
    <p v-if="title" class="pcalc__title" :class="{ 'pcalc__title--heading': heading }">{{ title }}</p>
    <div class="pcalc__rows">
      <div v-for="(row, i) in rows" :key="row.key" class="pcalc__row">
        <span v-if="rooms" class="pcalc__qty">{{ row.quantity }}x</span>
        <div class="pcalc__main">
          <p class="pcalc__label">Arrangement<template v-if="!rooms">, {{ nightsText }}</template></p>
          <p v-if="rooms && row.roomName" class="pcalc__sub">{{ row.quantity }}x {{ row.roomName }}</p>
          <p class="pcalc__sub" :class="{ 'pcalc__sub--amt': b }">
            <span>{{ row.quantity * 2 }} personen<template v-if="t.isPp"> x {{ fmt(t.pp[i] ?? 0) }}</template></span>
            <span v-if="b" class="pcalc__amount">{{ fmt(t.amounts[i] ?? 0) }}</span>
          </p>
          <template v-if="rooms && row.flexible != null">
            <p v-if="row.flexible" class="pcalc__sub pcalc__sub--good">Flexibel annuleren</p>
            <p v-else class="pcalc__sub">Niet-terugbetaalbaar</p>
          </template>
        </div>
        <span v-if="!b" class="pcalc__amount">{{ fmt(t.amounts[i] ?? 0) }}</span>
      </div>
      <div v-if="t.memberDiscount" class="pcalc__row">
        <span class="pcalc__main">10% ledenkorting</span>
        <span class="pcalc__amount">- {{ fmt(t.memberDiscount) }}</span>
      </div>
      <div v-if="t.feeSaving" class="pcalc__row">
        <span class="pcalc__main">Korting servicekosten</span>
        <span class="pcalc__amount">- {{ fmt(t.feeSaving) }}</span>
      </div>
      <div v-if="!t.allIn" class="pcalc__row">
        <span class="pcalc__main">Servicekosten</span>
        <span class="pcalc__amount">{{ fmt(t.serviceFee) }}</span>
      </div>
    </div>

    <!-- Kosten los (variant 4): groot wat je nu online betaalt; de toeristenbelasting komt er ter plekke bij en het
         totaal staat klein onderaan. -->
    <template v-if="!t.allIn">
      <div class="pcalc__total">
        <div class="pcalc__totalrow">
          <span class="pcalc__totallabel">Nu online te betalen</span>
          <span class="pcalc__totalprices">
            <span class="pcalc__totalamount">{{ fmt(t.online) }}</span>
          </span>
        </div>
        <p class="pcalc__sub">{{ t.persons }} personen, {{ nightsText }}</p>
      </div>
      <div class="pcalc__pay">
        <div class="pcalc__row">
          <span class="pcalc__main">Ter plekke betaal je toeristenbelasting</span>
          <span class="pcalc__amount">{{ fmt(t.touristTax) }}</span>
        </div>
      </div>
      <div class="pcalc__row pcalc__all">
        <span class="pcalc__main">Totaal</span>
        <span class="pcalc__amount">{{ fmt(t.total) }}</span>
      </div>
    </template>
    <template v-else-if="b">
      <p class="pcalc__ofwhich">waarvan {{ fmt(t.touristTax) }} toeristenbelasting</p>
      <div class="pcalc__total">
        <div class="pcalc__totalrow">
          <span class="pcalc__totallabel">Je betaalt nu online</span>
          <span class="pcalc__totalprices">
            <span class="pcalc__totalamount">{{ fmt(t.online) }}</span>
          </span>
        </div>
      </div>
      <div class="pcalc__row pcalc__later">
        <span class="pcalc__main">Toeristenbelasting, te betalen bij het hotel</span>
        <span class="pcalc__amount">{{ fmt(t.touristTax) }}</span>
      </div>
      <div class="pcalc__row pcalc__all">
        <span class="pcalc__main">Totaalprijs</span>
        <span class="pcalc__amount">{{ fmt(t.total) }}</span>
      </div>
    </template>
    <template v-else>
      <div class="pcalc__total">
        <div class="pcalc__totalrow">
          <span class="pcalc__totallabel">Totaalprijs</span>
          <span class="pcalc__totalprices">
            <span v-if="t.memberDiscount" class="pcalc__was">{{ fmt(t.nonMember) }}</span>
            <span class="pcalc__totalamount">{{ fmt(t.total) }}</span>
          </span>
        </div>
        <p class="pcalc__sub">{{ t.persons }} personen, {{ nightsText }}</p>
        <p class="pcalc__incl">
          <span>Incl. toeristenbelasting en servicekosten</span>
          <PrijscommunicatiePriceBreakdownInfo :lines="inclLines" all-in />
        </p>
      </div>

      <!-- Waar je wat betaalt. -->
      <div class="pcalc__pay">
        <div class="pcalc__row">
          <span class="pcalc__main">Je betaalt nu online</span>
          <span class="pcalc__amount">{{ fmt(t.online) }}</span>
        </div>
        <div class="pcalc__row">
          <span class="pcalc__main">Later bij het hotel (toeristenbelasting)</span>
          <span class="pcalc__amount">{{ fmt(t.touristTax) }}</span>
        </div>
      </div>
    </template>

    <!-- Hier altijd de besparing als bedrag (niet het percentage; dat staat alleen op de dealkaart). -->
    <p v-if="claim && (t.config?.row.saving || t.config?.row.hotel) && t.saving > 0" class="pcalc__good">
      <PrijscommunicatieCheckoutSmileyIcon class="pcalc__smiley" />
      <span>Je bespaart gemiddeld {{ fmtEuro(t.saving) }}!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="t.savingLines" />
    </p>

    <p v-if="smallprint" class="pcalc__smallprint">
      In de totaalprijs zit alles. Ter plaatse betaal je verder alleen eventuele parkeerkosten en extra's die niet in het arrangement zitten.
    </p>
  </div>
</template>

<style scoped>
.pcalc { display: flex; flex-direction: column; gap: 14px; font-family: var(--font-body, inherit); font-size: 14px; line-height: 1.4; color: var(--color-text-primary, #141414); text-align: left; }
.pcalc p { margin: 0; }
.pcalc__title { font-size: 15px; font-weight: 700; }
.pcalc__title--heading { font-family: var(--font-heading, inherit); font-size: 20px; line-height: 1.25; }
.pcalc__rows { display: flex; flex-direction: column; gap: 8px; }
.pcalc__row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.pcalc__qty { flex: none; width: 22px; }
.pcalc__main { flex: 1; min-width: 0; }
.pcalc__label { font-weight: 700; }
.pcalc__sub { font-size: 12.5px; line-height: 1.4; color: #5A5A5A; }
.pcalc__incl { display: flex; align-items: center; gap: 5px; font-size: 12.5px; line-height: 1.4; color: var(--color-discount, #27C88D); }
.pcalc__sub--good { color: var(--c-via-green, #00675F); }
.pcalc__amount { flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pcalc__total { padding-top: 12px; border-top: 1px solid var(--color-border, #E5E5E5); }
.pcalc__totalrow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pcalc__totallabel { font-size: 16px; font-weight: 700; }
.pcalc__totalprices { display: inline-flex; align-items: baseline; gap: 8px; white-space: nowrap; }
.pcalc__was { font-size: 14px; color: var(--color-error, #D93025); text-decoration: line-through; }
.pcalc__totalamount { font-family: var(--font-heading, inherit); font-size: 20px; font-weight: 700; }
/* Waar je wat betaalt: een rustig vlak, zodat het leest als toelichting op het totaal. */
.pcalc__pay { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 6px; background: var(--color-background-secondary, #FBFAF8); font-size: 13px; }
.pcalc__good { padding: 6px 0 16px; display: flex; align-items: center; flex-wrap: wrap; gap: 5px; font-size: 14px; font-weight: 700; color: var(--color-discount, #27C88D); }
.pcalc__good :deep(.pcalc__smiley) { color: currentColor; width: 18px; height: 18px; }
.pcalc__all { font-size: 13px; font-weight: 700; }
.pcalc__sub--amt { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pcalc__sub--amt .pcalc__amount { font-size: 14px; color: var(--color-text-primary, #141414); }
.pcalc__ofwhich { margin-top: -8px !important; text-align: right; font-size: 12.5px; line-height: 1.4; color: #5A5A5A; }
.pcalc__ofwhich--later { margin-top: 2px !important; }
.pcalc__later { margin-top: -6px; font-size: 13px; }
.pcalc__smallprint { font-size: 12px; line-height: 1.5; color: #8A8A8A; }
</style>
