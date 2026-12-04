<script setup lang="ts">
// Prijscommunicatie: het prijsblok van de varianten (niet voor "Huidig", daar blijft de
// R1-weergave staan). Eén component voor elke plek waar een prijs staat, zodat een variant er
// overal hetzelfde uitziet: dealkaart en overzichtstabel (`card`), zijbalk van de dealpagina
// (`sidebar`), plakkende prijsbalk (`bar`), room table en mobiele kamerkaart (`table`).
// Rekenregels: usePrijscommunicatiePricing.
//
// Opbouw (derde feedbackronde 2026-12-04):
//   1  klein:  "2 nachten" (per persoon) of "2 nachten, 2 personen" (totaal); bij ledenkorting
//              ", ledenprijs"
//   2  prijs:  "Vanaf", bij ledenkorting de doorgestreepte niet-ledenprijs, de prijs, "p.p.",
//              "all-in" en het i-tje van de prijsopbouw. Een i-tje staat altijd verticaal
//              gecentreerd op wat er vlak voor staat ("p.p.", "all-in", of de prijs zelf)
//   3  disclaimers, klein: eerst "op basis van 2 personen" (prijs per persoon; vervalt met
//              flexibel reisgezelschap), dan "Totaal €378 all-in" (kolom E) of "+ €35,40 servicefee
//              en belasting" (kosten los)
//   4  onderaan hooguit één positieve regel in vriendelijk groen, met een eigen i-tje dat de
//              besparing uitsplitst: "Je bespaart €241!" met smiley, of "39% voordeliger dan los
//              boeken" met het percentage als zwarte kortingsbadge
// Los boeken staat nergens als rood of doorgestreept bedrag: er staan alleen positieve regels.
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

const { variant: active, fmt, fmtEuro, flexGroup, opts } = usePrijscommunicatiePricing()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const col = computed(() => q.value.config?.col)
const row = computed(() => q.value.config?.row)
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
const meta = computed(() => {
  const parts = [nightsText.value]
  if (!q.value.isPp) parts.push(`${q.value.persons} personen`)
  if (q.value.was != null) parts.push('ledenprijs')
  return parts.join(', ')
})
/** De tekst direct achter de prijs; het i-tje staat erachter en wordt daarmee gecentreerd. */
const tailUnit = computed(() => {
  if (col.value?.costsIn && col.value.unit !== 'pp-total') return 'all-in'
  return q.value.isPp ? 'p.p.' : ''
})
const pp = computed(() => (q.value.isPp ? ' p.p.' : ''))
</script>

<template>
  <div v-if="q.config" class="pcp" :class="[`pcp--${size}`, `pcp--${align}`]">
    <p class="pcp__meta">{{ meta }}</p>
    <p class="pcp__main">
      <span v-if="from" class="pcp__word">Vanaf</span>
      <span v-if="q.was != null" class="pcp__was">{{ fmt(q.shownWas ?? q.was) }}</span>
      <!-- Het i-tje staat verticaal gecentreerd op wat er vlak voor staat: "p.p." of "all-in",
           en alleen als er niets achter de prijs staat op de prijs zelf. -->
      <template v-if="tailUnit">
        <span class="pcp__amount">{{ fmt(q.shownPrice) }}</span>
        <span v-if="q.isPp && tailUnit !== 'p.p.'" class="pcp__unit">p.p.</span>
        <span class="pcp__tail">
          <span class="pcp__unit">{{ tailUnit }}</span>
          <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" />
        </span>
      </template>
      <span v-else class="pcp__tail">
        <span class="pcp__amount">{{ fmt(q.shownPrice) }}</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" />
      </span>
    </p>
    <p v-if="q.isPp && !flexGroup" class="pcp__sub">op basis van {{ q.persons }} personen</p>
    <p v-if="col?.unit === 'pp-total'" class="pcp__sub pcp__sub--total">Totaal {{ fmt(q.shownPaid) }} all-in</p>
    <p v-if="col && !col.costsIn" class="pcp__sub">+ {{ fmt(q.costs) }} servicefee en belasting</p>
    <p v-if="row?.saving" class="pcp__good">
      <PrijscommunicatieCheckoutSmileyIcon class="pcp__smiley" />
      <span>Je bespaart {{ fmtEuro(q.savingShown) }}{{ pp }}!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
    </p>
    <p v-else-if="row?.hotel" class="pcp__good pcp__good--pct">
      <span class="pcp__chip">{{ q.savingPct }}%</span> voordeliger dan los&nbsp;boeken&nbsp;<PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
    </p>
  </div>
</template>

<style scoped>
.pcp { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-family: var(--font-body, inherit); color: var(--color-text-primary, #141414); }
.pcp--right { align-items: flex-end; text-align: right; }
.pcp p { margin: 0; }
.pcp__meta { font-size: 13px; line-height: 1.2; color: var(--color-text-secondary, #555); }
/* Alles op de grondlijn van de prijs. */
.pcp__main { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 5px; row-gap: 2px; line-height: 1.1; white-space: nowrap; }
.pcp--right .pcp__main { justify-content: flex-end; }
/* Het i-tje en wat er vlak voor staat: samen verticaal gecentreerd. */
.pcp__tail { display: inline-flex; align-items: center; column-gap: 5px; }
.pcp__word { font-size: 13px; font-style: italic; color: var(--color-text-muted, #777); }
.pcp__amount { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pcp__unit { font-size: 13px; font-weight: 600; }
/* De niet-ledenprijs: doorgestreept, in het rode fontje van de van-prijs van het redesign. */
.pcp__was { font-size: 13px; color: var(--color-error, #D93025); text-decoration: line-through; }
/* Disclaimers: klein, maar goed leesbaar. */
.pcp__sub { font-size: 12px; line-height: 1.3; color: #444; }
.pcp__sub--total { font-size: 14px; font-weight: 600; color: var(--color-text-primary, #141414); }
/* De ene positieve regel onderaan: vriendelijk groen (de kleur van voordeel op de site), vet. */
.pcp__good {
  display: inline-flex; align-items: center; column-gap: 5px; margin-top: 2px;
  font-size: 15px; line-height: 1.25; font-weight: 700; color: var(--color-discount, #27C88D); white-space: nowrap;
}
.pcp--right .pcp__good { justify-content: flex-end; }
/* De regel met het percentage is langer: iets kleiner, en hij mag afbreken waar het smal is. */
/* Gewone lopende tekst (geen flex), zodat het i-tje aan het laatste woord vast blijft zitten. */
.pcp__good--pct { display: block; font-size: 12.5px; letter-spacing: -0.1px; white-space: normal; line-height: 1.5; }
.pcp__good--pct .pcp__chip { font-size: 12.5px; padding: 3px 4px; letter-spacing: 0; }
.pcp__good :deep(.pcp__smiley) { color: currentColor; width: 18px; height: 18px; }
/* Het percentage als de kortingsbadge van het redesign: zwart vlak, witte tekst. De tekst
   erachter blijft groen. */
.pcp__chip {
  display: inline-block; padding: 4px 6px; border-radius: 4px; background: #141414; color: #fff;
  font-family: var(--font-heading, inherit); font-size: 14px; font-weight: 700; line-height: 1; vertical-align: middle;
}
.pcp__good--pct :deep(.price-info) { vertical-align: middle; }

.pcp--sidebar .pcp__amount { font-size: 30px; }
.pcp--sidebar .pcp__meta, .pcp--sidebar .pcp__word, .pcp--sidebar .pcp__unit { font-size: 15px; }
.pcp--sidebar .pcp__was { font-size: 15px; }
.pcp--sidebar .pcp__sub { font-size: 13px; }
.pcp--sidebar .pcp__sub--total { font-size: 16px; }
.pcp--sidebar .pcp__good { font-size: 18px; }
.pcp--sidebar .pcp__chip { font-size: 16px; }

.pcp--bar { gap: 1px; }
.pcp--bar .pcp__amount { font-size: 20px; }
.pcp--bar .pcp__meta, .pcp--bar .pcp__sub, .pcp--bar .pcp__word { font-size: 11px; }
.pcp--bar .pcp__good { font-size: 13px; }
.pcp--bar .pcp__chip { font-size: 12px; padding: 3px 5px; }
.pcp--bar .pcp__good :deep(.pcp__smiley) { width: 14px; height: 14px; }

.pcp--table .pcp__main { white-space: normal; }
.pcp--table .pcp__amount { font-size: 18px; color: var(--c-via-orange, #FB862C); }
.pcp--table .pcp__meta, .pcp--table .pcp__sub, .pcp--table .pcp__word { font-size: 11px; }
.pcp--table .pcp__good { font-size: 13px; white-space: normal; }
.pcp--table .pcp__chip { font-size: 12px; padding: 3px 5px; }
.pcp--table .pcp__good :deep(.pcp__smiley) { width: 14px; height: 14px; }
</style>
