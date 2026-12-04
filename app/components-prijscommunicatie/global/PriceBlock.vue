<script setup lang="ts">
// Prijscommunicatie: het prijsblok van de varianten (niet voor "Huidig", daar blijft de
// R1-weergave staan). Eén component voor elke plek waar een prijs staat, zodat een variant er
// overal hetzelfde uitziet: dealkaart (`card`), zijbalk van de dealpagina (`sidebar`), plakkende
// prijsbalk (`bar`) en room table (`table`). Rekenregels: usePrijscommunicatiePricing.
//
//   pp-kosten-los        €179 p.p. voor 2 nachten / + €35,40 servicefee en toeristenbelasting
//   pp-totaal            €199 p.p. voor 2 nachten / Totaal €398 voor 2 personen
//   arr-kosten-los       2 nachten, 2 personen / €344 / + €35,40 servicefee en toeristenbelasting
//   all-in               2 nachten, 2 personen / €389 / inclusief servicekosten en belasting
//   all-in-vergelijking  2 nachten, 2 personen / €389 / Via hotel €632
//   all-in-leden         2 nachten, 2 personen / van €389 voor €350 / (smiley) Je bespaart €255! (oranje)
//
// Achter het i-tje staat de uitsplitsing van de kosten; in de ledenvariant die van de besparing.
import { usePrijscommunicatiePricing, formatAmount } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

const props = withDefaults(defineProps<{
  /** R1-arrangementsprijs voor 2 personen, zonder kosten. */
  base: number
  /** R1-doorgestreepte prijs (los via het hotel). */
  original?: number
  nights: number
  /** "Vanaf" ervoor: de prijs is nog geen eindprijs (geen datum gekozen). */
  from?: boolean
  size?: 'card' | 'sidebar' | 'bar' | 'table'
  align?: 'left' | 'right'
}>(), { size: 'card', align: 'left', from: false })

const { quote, variant } = usePrijscommunicatiePricing()
const q = computed(() => quote({ base: props.base, original: props.original, nights: props.nights }))
const isPp = computed(() => q.value.perPerson != null)
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
const note = computed(() =>
  variant.value === 'all-in-vergelijking' || variant.value === 'all-in-leden'
    ? { label: 'Los via het hotel', amount: q.value.viaHotel }
    : null,
)
const footnote = computed(() =>
  isPp.value ? `Prijs per persoon op basis van ${q.value.persons} personen.` : undefined,
)
</script>

<template>
  <div class="pcp" :class="[`pcp--${size}`, `pcp--${align}`]">
    <p v-if="!isPp" class="pcp__meta">{{ nightsText }}, {{ q.persons }} personen</p>
    <p class="pcp__main">
      <span v-if="from && variant !== 'all-in-leden'" class="pcp__word">Vanaf</span>
      <template v-if="variant === 'all-in-leden'">
        <span class="pcp__word">van</span>
        <span class="pcp__was">{{ formatAmount(q.nonMember) }}</span>
        <span class="pcp__word">voor</span>
      </template>
      <span class="pcp__amount">{{ formatAmount(q.headline) }}</span>
      <span v-if="isPp" class="pcp__unit">p.p. voor {{ nightsText }}</span>
    </p>
    <!-- Ledenvariant: de besparing is hier de boodschap (oranje, iets groter, met de smiley van de
         kassabon); het i-tje splitst de besparing uit in plaats van de prijs. -->
    <p v-if="variant === 'all-in-leden'" class="pcp__saving">
      <PrijscommunicatieCheckoutSmileyIcon class="pcp__smiley" />
      <span>Je bespaart <strong class="pcp__saving-amount">{{ formatAmount(q.saving) }}</strong>!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="q.savingLines" title="Zo is je besparing opgebouwd" />
    </p>
    <p v-else class="pcp__sub" :class="{ 'pcp__sub--strong': variant === 'pp-totaal' }">
      <template v-if="variant === 'pp-kosten-los' || variant === 'arr-kosten-los'">+ {{ formatAmount(q.costs) }} servicefee en toeristenbelasting</template>
      <template v-else-if="variant === 'pp-totaal'">Totaal {{ formatAmount(q.allIn) }} voor {{ q.persons }} personen</template>
      <template v-else-if="variant === 'all-in'">inclusief servicekosten en belasting</template>
      <template v-else-if="variant === 'all-in-vergelijking'">Via hotel {{ formatAmount(q.viaHotel) }}</template>
      <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" :note="note" :footnote="footnote" />
    </p>
  </div>
</template>

<style scoped>
.pcp { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-family: var(--font-body, inherit); color: var(--color-text-primary, #141414); }
.pcp--right { align-items: flex-end; text-align: right; }
.pcp p { margin: 0; }
.pcp__meta { font-size: 13px; line-height: 1.2; color: var(--color-text-secondary, #555); }
.pcp__main { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 5px; line-height: 1.1; }
.pcp--right .pcp__main { justify-content: flex-end; }
.pcp__word { font-size: 13px; color: var(--color-text-muted, #777); }
.pcp__amount { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pcp__unit { font-size: 13px; font-weight: 600; }
.pcp__was { font-size: 13px; color: var(--color-text-muted, #777); text-decoration: line-through; }
/* Voorwaarden ondergeschikt: de kosten en toelichting staan licht en klein onder de prijs. */
.pcp__sub { display: inline-flex; flex-wrap: wrap; align-items: center; column-gap: 5px; font-size: 12px; line-height: 1.3; color: var(--color-text-muted, #777); }
.pcp--right .pcp__sub { justify-content: flex-end; }
.pcp__sub--strong { color: var(--color-text-primary, #141414); font-size: 13px; }
/* Groen vlak (de kleur van voordeel op de site) met het bespaarde bedrag in oranje. */
.pcp__saving {
  display: inline-flex; flex-wrap: wrap; align-items: center; column-gap: 5px; align-self: flex-start;
  margin-top: 2px; padding: 4px 8px; border-radius: 6px; background: rgba(39, 200, 141, 0.16);
  font-size: 14px; line-height: 1.3; font-weight: 600; color: var(--color-text-primary, #141414);
}
.pcp--right .pcp__saving { align-self: flex-end; }
.pcp__saving-amount { font-size: 1.15em; font-weight: 700; color: var(--color-primary, #FB862C); }
.pcp--right .pcp__saving { justify-content: flex-end; }
.pcp__saving :deep(.pcp__smiley) { color: currentColor; }
.pcp--sidebar .pcp__saving { font-size: 16px; padding: 6px 10px; }
.pcp--bar .pcp__saving, .pcp--table .pcp__saving { font-size: 12px; padding: 2px 6px; }

.pcp--sidebar .pcp__amount { font-size: 30px; }
.pcp--sidebar .pcp__meta, .pcp--sidebar .pcp__word, .pcp--sidebar .pcp__unit, .pcp--sidebar .pcp__was { font-size: 15px; }
.pcp--sidebar .pcp__sub { font-size: 13px; }
.pcp--sidebar .pcp__sub--strong { font-size: 15px; }

.pcp--bar { gap: 1px; }
.pcp--bar .pcp__amount { font-size: 20px; }
.pcp--bar .pcp__meta, .pcp--bar .pcp__sub { font-size: 11px; }

.pcp--table .pcp__amount { font-size: 18px; color: var(--c-via-orange, #FB862C); }
.pcp--table .pcp__meta { display: none; } /* staat al in de kolomkop */
.pcp--table .pcp__sub { display: block; font-size: 11px; }
.pcp--table .pcp__sub :deep(.price-info) { margin-left: 3px; }
.pcp--table .pcp__unit { font-size: 12px; }
</style>
