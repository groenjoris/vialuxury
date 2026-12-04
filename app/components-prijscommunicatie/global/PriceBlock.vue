<script setup lang="ts">
// Prijscommunicatie: het prijsblok van de varianten (niet voor "Huidig", daar blijft de
// R1-weergave staan). Eén component voor elke plek waar een prijs staat, zodat een variant er
// overal hetzelfde uitziet: dealkaart en overzichtstabel (`card`), zijbalk van de dealpagina
// (`sidebar`), plakkende prijsbalk (`bar`), room table en mobiele kamerkaart (`table`).
// Rekenregels: usePrijscommunicatiePricing.
//
// Opbouw (feedback 2026-12-04), zo compact mogelijk:
//   1  klein:  per persoon "2 nachten, op basis van 2 personen" (met flexibel reisgezelschap
//              alleen "2 nachten"); totaal "2 nachten, 2 personen"; bij ledenkorting ", ledenprijs"
//   2  prijs:  eerst, klein en rood zoals de van-prijs van het redesign, "los boeken €605"
//              (doorgestreept als de schakelaar aan staat); dan "Vanaf", bij ledenkorting de
//              doorgestreepte niet-ledenprijs, de prijs, "p.p.", "all-in" en het i-tje van de prijs
//   3  alleen waar nodig: "+ €35,40 servicefee en belasting" (kosten los) of "Totaal €378 all-in"
//              (per persoon + totaal)
//   4  de besparing: groene tekst met smiley, met een eigen i-tje dat de besparing uitsplitst
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = withDefaults(defineProps<{
  /** R1-arrangementsprijs voor 2 personen, zonder kosten. */
  base: number
  /** R1-doorgestreepte prijs (alles los geboekt). */
  original?: number
  nights: number
  /** "Vanaf" ervoor: de prijs is nog geen eindprijs (geen datum gekozen). */
  from?: boolean
  size?: 'card' | 'sidebar' | 'bar' | 'table'
  align?: 'left' | 'right'
  /** Vaste variant (celcode) in plaats van de gekozen variant: voor de overzichtstabel. */
  variant?: string
}>(), { size: 'card', align: 'left', from: false })

const { variant: active, fmt, flexGroup, strikeLoose } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }))
const col = computed(() => q.value.config?.col)
const row = computed(() => q.value.config?.row)
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
const meta = computed(() => {
  const parts = [nightsText.value]
  if (!q.value.isPp) parts.push(`${q.value.persons} personen`)
  else if (!flexGroup.value) parts.push(`op basis van ${q.value.persons} personen`)
  if (row.value?.member) parts.push('ledenprijs')
  return parts.join(', ')
})
const pp = computed(() => (q.value.isPp ? ' p.p.' : ''))
</script>

<template>
  <div v-if="q.config" class="pcp" :class="[`pcp--${size}`, `pcp--${align}`]">
    <p class="pcp__meta">{{ meta }}</p>
    <p class="pcp__main">
      <span v-if="row?.hotel" class="pcp__loose">
        los boeken <span :class="{ 'pcp__loose-amount--strike': strikeLoose }">{{ fmt(q.hotelShown) }}</span>{{ pp }}
      </span>
      <span class="pcp__price-group">
        <span v-if="from" class="pcp__word">Vanaf</span>
        <span v-if="q.was != null" class="pcp__was">{{ fmt(q.was) }}</span>
        <span class="pcp__amount">{{ fmt(q.price) }}</span>
        <span v-if="q.isPp" class="pcp__unit">p.p.</span>
        <span v-if="col?.costsIn && col.unit !== 'pp-total'" class="pcp__unit">all-in</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" />
      </span>
    </p>
    <p v-if="col?.unit === 'pp-total'" class="pcp__sub pcp__sub--total">Totaal {{ fmt(q.paid) }} all-in</p>
    <p v-if="col && !col.costsIn" class="pcp__sub">+ {{ fmt(q.costs) }} servicefee en belasting</p>
    <p v-if="row?.saving" class="pcp__saving">
      <PrijscommunicatieCheckoutSmileyIcon class="pcp__smiley" />
      <span>Je bespaart {{ fmt(q.savingShown) }}{{ pp }}!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
    </p>
  </div>
</template>

<style scoped>
.pcp { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-family: var(--font-body, inherit); color: var(--color-text-primary, #141414); }
.pcp--right { align-items: flex-end; text-align: right; }
.pcp p { margin: 0; }
.pcp__meta { font-size: 13px; line-height: 1.2; color: var(--color-text-secondary, #555); }
.pcp__main { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 8px; row-gap: 2px; line-height: 1.1; }
.pcp--right .pcp__main { justify-content: flex-end; }
.pcp__price-group { display: inline-flex; align-items: baseline; column-gap: 5px; white-space: nowrap; }
.pcp__price-group :deep(.price-info) { align-self: center; }
.pcp__word { font-size: 13px; font-style: italic; color: var(--color-text-muted, #777); }
.pcp__amount { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pcp__unit { font-size: 13px; font-weight: 600; }
/* Los boeken: vóór onze prijs, klein en rood zoals de van-prijs van het redesign. Doorstrepen
   hangt af van de schakelaar op het overzicht. */
.pcp__loose { font-size: 13px; color: var(--color-error, #D93025); white-space: nowrap; }
.pcp__loose-amount--strike { text-decoration: line-through; }
/* De niet-ledenprijs staat altijd doorgestreept. */
.pcp__was { font-size: 15px; color: var(--color-text-muted, #777); text-decoration: line-through; }
/* Wat er nog bij komt: klein, maar goed leesbaar. */
.pcp__sub { font-size: 12px; line-height: 1.3; color: #444; }
.pcp__sub--total { font-size: 14px; font-weight: 600; color: var(--color-text-primary, #141414); }
/* De besparing: groene tekst op wit, vet, met de smiley van de kassabon. */
.pcp__saving {
  display: inline-flex; align-items: center; column-gap: 5px; margin-top: 1px;
  font-size: 15px; line-height: 1.25; font-weight: 700; color: #0B7A55; white-space: nowrap;
}
.pcp--right .pcp__saving { justify-content: flex-end; }
.pcp__saving :deep(.pcp__smiley) { color: currentColor; width: 18px; height: 18px; }

.pcp--sidebar .pcp__amount { font-size: 30px; }
.pcp--sidebar .pcp__meta, .pcp--sidebar .pcp__word, .pcp--sidebar .pcp__unit, .pcp--sidebar .pcp__loose { font-size: 15px; }
.pcp--sidebar .pcp__was { font-size: 18px; }
.pcp--sidebar .pcp__sub { font-size: 13px; }
.pcp--sidebar .pcp__sub--total { font-size: 16px; }
.pcp--sidebar .pcp__saving { font-size: 18px; }

.pcp--bar { gap: 1px; }
.pcp--bar .pcp__amount { font-size: 20px; }
.pcp--bar .pcp__meta, .pcp--bar .pcp__sub, .pcp--bar .pcp__word, .pcp--bar .pcp__loose { font-size: 11px; }
.pcp--bar .pcp__saving { font-size: 13px; }
.pcp--bar .pcp__saving :deep(.pcp__smiley) { width: 14px; height: 14px; }

.pcp--table .pcp__amount { font-size: 18px; color: var(--c-via-orange, #FB862C); }
.pcp--table .pcp__meta, .pcp--table .pcp__sub, .pcp--table .pcp__word, .pcp--table .pcp__loose { font-size: 11px; }
.pcp--table .pcp__saving { font-size: 13px; }
.pcp--table .pcp__saving :deep(.pcp__smiley) { width: 14px; height: 14px; }
</style>
