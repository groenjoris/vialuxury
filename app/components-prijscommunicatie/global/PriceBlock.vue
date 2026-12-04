<script setup lang="ts">
// Prijscommunicatie: het prijsblok van de varianten (niet voor "Huidig", daar blijft de
// R1-weergave staan). Eén component voor elke plek waar een prijs staat, zodat een variant er
// overal hetzelfde uitziet: dealkaart en overzichtstabel (`card`), zijbalk van de dealpagina
// (`sidebar`), plakkende prijsbalk (`bar`), room table en mobiele kamerkaart (`table`).
// Rekenregels: usePrijscommunicatiePricing.
//
// Opbouw, zo compact mogelijk (doel: hooguit drie regels):
//   1  klein:  "2 nachten, 2 personen" (+ ", all-in") en het i-tje
//   2  groot:  de prijs (+ "p.p."), met ledenkorting ervoor "Ledenprijs" en de doorgestreepte
//              niet-ledenprijs; de prijs via het hotel staat ernaast, even groot, in grijs en
//              níet doorgestreept (het is een vergelijking: wat je niet betaalt)
//   3  de besparing: groen, groot, met smiley
//   +  alleen waar het niet anders kan een extra kleine regel: de kosten die er nog bij komen
//      (kolommen met kosten los) of het totaal (kolom per persoon + totaal)
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = withDefaults(defineProps<{
  /** R1-arrangementsprijs voor 2 personen, zonder kosten. */
  base: number
  /** R1-doorgestreepte prijs (alles los via het hotel). */
  original?: number
  nights: number
  /** "Vanaf" ervoor: de prijs is nog geen eindprijs (geen datum gekozen). */
  from?: boolean
  size?: 'card' | 'sidebar' | 'bar' | 'table'
  align?: 'left' | 'right'
  /** Vaste variant (celcode) in plaats van de gekozen variant: voor de overzichtstabel. */
  variant?: string
}>(), { size: 'card', align: 'left', from: false })

const { variant: active, fmt } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }))
const col = computed(() => q.value.config?.col)
const row = computed(() => q.value.config?.row)
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
const pp = computed(() => (q.value.isPp ? ' p.p.' : ''))
</script>

<template>
  <div v-if="q.config" class="pcp" :class="[`pcp--${size}`, `pcp--${align}`]">
    <p class="pcp__meta">
      <span>{{ nightsText }}, {{ q.persons }} personen<template v-if="col?.costsIn && col.unit !== 'pp-total'">, all-in</template></span>
      <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" :saving-lines="row?.hotel || row?.saving ? q.savingLines : null" />
    </p>
    <p class="pcp__main">
      <span class="pcp__price-group">
        <span v-if="from" class="pcp__word">Vanaf</span>
        <template v-if="q.was != null">
          <span class="pcp__word">Ledenprijs</span>
          <span class="pcp__was">{{ fmt(q.was) }}</span>
        </template>
        <span class="pcp__amount">{{ fmt(q.price) }}</span>
        <span v-if="q.isPp" class="pcp__unit">p.p.</span>
      </span>
      <span v-if="row?.hotel" class="pcp__hotel">
        <span class="pcp__word">via hotel</span>
        <span class="pcp__amount pcp__amount--hotel">{{ fmt(q.hotelShown) }}</span>
      </span>
    </p>
    <p v-if="col?.unit === 'pp-total'" class="pcp__sub">Totaal {{ fmt(q.paid) }} all-in</p>
    <p v-if="row?.saving" class="pcp__saving">
      <PrijscommunicatieCheckoutSmileyIcon class="pcp__smiley" />
      <span>Je bespaart {{ fmt(q.savingShown) }}{{ pp }}!</span>
    </p>
    <p v-if="col && !col.costsIn" class="pcp__sub">+ {{ fmt(q.costs) }} servicefee en belasting</p>
  </div>
</template>

<style scoped>
.pcp { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-family: var(--font-body, inherit); color: var(--color-text-primary, #141414); }
.pcp--right { align-items: flex-end; text-align: right; }
.pcp p { margin: 0; }
.pcp__meta { display: inline-flex; flex-wrap: wrap; align-items: center; column-gap: 5px; font-size: 13px; line-height: 1.2; color: var(--color-text-secondary, #555); }
.pcp__main { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 10px; row-gap: 2px; line-height: 1.1; }
.pcp--right .pcp__main, .pcp--right .pcp__meta { justify-content: flex-end; }
.pcp__price-group, .pcp__hotel { display: inline-flex; align-items: baseline; column-gap: 5px; white-space: nowrap; }
.pcp__word { font-size: 13px; color: var(--color-text-muted, #777); }
.pcp__amount { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
/* Even groot als de prijs, maar grijs en niet doorgestreept: wat je via het hotel zou betalen. */
.pcp__amount--hotel { color: #8A8A8A; }
.pcp__unit { font-size: 13px; font-weight: 600; }
/* Doorgestreept is alleen de niet-ledenprijs. */
.pcp__was { font-size: 15px; color: var(--color-text-muted, #777); text-decoration: line-through; }
/* Voorwaarden ondergeschikt: wat er nog bij komt staat licht en klein. */
.pcp__sub { font-size: 12px; line-height: 1.3; color: var(--color-text-muted, #777); }
/* De besparing is groot en blij: groen, vet, met de smiley van de kassabon. */
.pcp__saving {
  display: inline-flex; align-items: center; column-gap: 6px; align-self: flex-start; margin-top: 1px;
  padding: 4px 9px; border-radius: 6px; background: rgba(39, 200, 141, 0.16);
  font-size: 15px; line-height: 1.25; font-weight: 700; color: #0B7A55; white-space: nowrap;
}
.pcp--right .pcp__saving { align-self: flex-end; }
.pcp__saving :deep(.pcp__smiley) { color: currentColor; width: 18px; height: 18px; }

.pcp--sidebar .pcp__amount { font-size: 30px; }
.pcp--sidebar .pcp__meta, .pcp--sidebar .pcp__word, .pcp--sidebar .pcp__unit { font-size: 15px; }
.pcp--sidebar .pcp__was { font-size: 18px; }
.pcp--sidebar .pcp__sub { font-size: 13px; }
.pcp--sidebar .pcp__saving { font-size: 18px; padding: 6px 11px; }

.pcp--bar { gap: 1px; }
.pcp--bar .pcp__amount { font-size: 20px; }
.pcp--bar .pcp__meta, .pcp--bar .pcp__sub, .pcp--bar .pcp__word { font-size: 11px; }
.pcp--bar .pcp__saving { font-size: 13px; padding: 2px 7px; }
.pcp--bar .pcp__saving :deep(.pcp__smiley) { width: 14px; height: 14px; }

.pcp--table .pcp__amount { font-size: 18px; }
.pcp--table .pcp__price-group .pcp__amount { color: var(--c-via-orange, #FB862C); }
.pcp--table .pcp__meta, .pcp--table .pcp__sub, .pcp--table .pcp__word { font-size: 11px; }
.pcp--table .pcp__main { column-gap: 8px; }
.pcp--table .pcp__saving { font-size: 13px; padding: 2px 7px; }
.pcp--table .pcp__saving :deep(.pcp__smiley) { width: 14px; height: 14px; }
</style>
