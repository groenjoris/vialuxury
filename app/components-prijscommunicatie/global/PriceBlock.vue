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
//   2  prijs:  "Vanaf", bij ledenkorting de doorgestreepte niet-ledenprijs, de prijs, "p.p." en
//              "alles inbegrepen". Achter "alles inbegrepen" staat een i-tje met de prijsopbouw; met kosten los niet,
//              daar staan de kosten er al onder
//   3  disclaimers, klein: "op basis van 2 personen" (elke prijs per persoon; vervalt
//              met flexibel reisgezelschap), "Totaal €378 alles inbegrepen" met het i-tje van de
//              prijsopbouw (rij E), of "+ €35,40 servicekosten en belasting" (kosten los)
//   4  onderaan hooguit één positieve regel in vriendelijk groen. Alleen zo'n claim heeft een
//              i-tje, dat de besparing uitsplitst: "Je bespaart €241!" met smiley, of "39% voordeliger dan los
//              boeken" met het percentage als zwarte kortingsbadge
// Los boeken staat nergens als rood of doorgestreept bedrag: er staan alleen positieve regels.
import { usePrijscommunicatieVariant } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor, PC_POINTS } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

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
  /** De claim onderaan (besparing of percentage). Uit op de dealkaart: daar staat hij op de foto,
   *  op de plek van de kortingsbadge (PrijscommunicatiePriceNudge). */
  claim?: boolean
  /** Room table in de checkout: alleen de prijs van de variant (per persoon of totaal) met één regel eronder. */
  minimal?: boolean
}>(), { size: 'card', align: 'left', from: false, claim: true })

const { variant: active, fmt, fmtEuro, flexGroup, points, priceFor, compactPrice, pctStyle, plain, opts } = usePrijscommunicatiePricing()
const { allInText } = usePrijscommunicatieVariant()
const q = computed(() => quoteFor(props.variant ?? active.value, { base: props.base, original: props.original, nights: props.nights }, opts.value))
const col = computed(() => q.value.config?.col)
const row = computed(() => q.value.config?.row)
const nightsText = computed(() => `${props.nights} ${props.nights === 1 ? 'nacht' : 'nachten'}`)
// E en F: het totaal staat op een eigen regel onder de prijs per persoon (per nacht).
const isPpTotal = computed(() => col.value?.unit === 'pp-total' || col.value?.unit === 'ppn-total')
// I: A met het totaal eronder. De basis (2 personen) en de kosten staan niet als regel onder de
// prijs maar in de i-tjes, want het totaal eronder is al "alles inbegrepen".
const isPpPlusTotal = computed(() => isPpTotal.value && !col.value?.costsIn)
const ppIntro = computed(() => `De ${props.from ? 'vanafprijs' : 'prijs'} van ${fmt(q.value.shownPrice)} per persoon is zonder servicekosten en toeristenbelasting. Het totaal ${props.from ? 'vanaf' : 'van'} ${fmt(Math.ceil(q.value.shownPaid))} voor ${q.value.persons} personen is ${allInText.value === 'alles inbegrepen' ? 'alles inbegrepen' : 'inclusief belastingen en toeslagen'}.`)
// F en G (prijs per nacht): het blok begint met de prijs. De nachten staan in de regel "op basis van"
// eronder (en op de dealkaart achter "Arrangement"); alleen "Ledenprijs" blijft erboven staan.
const isPerNight = computed(() => col.value?.unit === 'ppn-total' || col.value?.unit === 'ppn')
const basis = computed(() => {
  const parts: string[] = []
  if (!flexGroup.value) parts.push(`${q.value.persons} personen`)
  if (isPerNight.value) parts.push(nightsText.value)
  return parts.join(', ')
})
const meta = computed(() => {
  if (isPerNight.value) return q.value.was != null ? 'Ledenprijs' : ''
  const parts = [nightsText.value]
  if (!q.value.isPp) parts.push(`${q.value.persons} personen`)
  if (q.value.was != null) parts.push('ledenprijs')
  // Schakelaar "Prijs voor": de regel zegt waar de prijs voor is ("Prijs voor 2 nachten, 2 personen").
  return `${priceFor.value ? 'Prijs voor ' : ''}${parts.join(', ')}`
})
// C: de basis en "alles inbegrepen" staan samen op de regel onder de prijs (niet met Flexibel reisgezelschap aan,
// dan is er geen basis en staat "alles inbegrepen" weer achter de prijs).
// Kort, zodat het op één regel past: "Min. 2 pers., incl. belastingen + toeslagen".
const allInOld = computed(() => allInText.value === 'alles inbegrepen')
const minText = computed(() => (allInText.value === 'alles inbegrepen' ? `Minimaal ${basis.value}, alles inbegrepen` : `Min. ${q.value.persons} pers., incl. belasting + toeslagen`))
const minLine = computed(() => col.value?.code === 'C' && !!basis.value && !pdpC.value)
// Schakelaar "Compacte prijs": bij E, I en C staat alles onder de prijs op één kleine regel (drie regels in plaats
// van vier). Niet voor de varianten met een totaalprijs, die zijn al compact.
// Dealpagina (plakkende balk en zijbalk), variant 3 (E): geen nachten boven de prijs; die staan in de totaalregel.
const pdpE = computed(() => ['E', 'C', 'I'].includes(col.value?.code ?? '') && (props.size === 'bar' || props.size === 'sidebar') && !props.minimal)
// Variant 5 (C) is op de dealpagina gelijk aan variant 3: het totaal op een eigen regel onder de prijs per persoon.
const pdpC = computed(() => pdpE.value && col.value?.code === 'C')
const compactLine = computed(() => {
  if (!compactPrice.value || props.minimal || pdpC.value) return null
  const code = col.value?.code
  if (code === 'E' || code === 'I') return `Totaal ${props.from ? 'v.a. ' : ''}${fmt(code === 'I' ? Math.ceil(q.value.shownPaid) : q.value.shownPaid)} (${q.value.persons} pers.), ${allInText.value}`
  if (code === 'C') return basis.value ? minText.value : allInText.value.charAt(0).toUpperCase() + allInText.value.slice(1)
  return null
})
const pp = computed(() => (q.value.unitLabel ? ` ${q.value.unitLabel}` : ''))
</script>

<template>
  <div v-if="q.config" class="pcp" :class="[`pcp--${size}`, `pcp--${align}`, { 'pcp--plain': plain }]">
    <p v-if="meta && !minimal && !pdpE" class="pcp__meta">{{ meta }}</p>
    <!-- H: boven de prijs wat hetzelfde verblijf los geboekt kost. Het bedrag is doorgestreept, in
         de grootte en kleur van de doorgestreepte prijs van "Huidig", met een eigen i-tje dat het
         verschil uitsplitst. -->
    <p v-if="col?.ref && !minimal && (size === 'card' || size === 'bar')" class="pcp__ref pcp__tail">
      <span>Los boeken</span>
      <s>{{ fmt(q.hotelShown) }}</s>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
    </p>
    <template v-if="minimal">
      <p class="pcp__main">
        <span v-if="q.was != null && !col?.ref" class="pcp__was">{{ fmt(q.shownWas ?? q.was) }}</span>
        <span class="pcp__amount">{{ fmt(q.shownPrice) }}</span>
        <span v-if="q.isPp" class="pcp__unit">{{ q.unitLabel }}</span>
      </p>
      <p v-if="!q.isPp" class="pcp__sub">voor {{ q.persons }} personen</p>
      <p v-if="col?.costsIn" class="pcp__incl">Incl. belastingen en toeslagen</p>
      <!-- Kosten los (variant 4): de servicekosten zijn per boeking, dus niet "+ kosten" onder de prijs per persoon
           maar het totaal voor de kamer met alles erin. -->
      <template v-else>
        <p class="pcp__sub">minimaal {{ q.persons }} personen</p>
        <p class="pcp__sub pcp__sub--one">
          <b>Totaal {{ fmt(q.paid) }}</b> voor {{ q.persons }} personen, <span class="pcp__incl-inline">incl. belastingen en toeslagen</span>
        </p>
      </template>
    </template>
    <template v-else>
    <p class="pcp__main">
      <span v-if="from" class="pcp__word">Vanaf</span>
      <!-- In H staat er al een doorgestreept bedrag (los boeken); een tweede, de niet-ledenprijs, botst daarmee. -->
      <span v-if="q.was != null && !col?.ref" class="pcp__was">{{ fmt(q.shownWas ?? q.was) }}</span>
      <span class="pcp__amount">{{ fmt(q.shownPrice) }}</span>
      <span v-if="q.isPp" class="pcp__unit">{{ q.unitLabel }}</span>
      <!-- Een prijs waar alles in zit heeft een i-tje met de prijsopbouw: daar is niet te zien wat erin zit.
           Het staat verticaal gecentreerd op "alles inbegrepen". -->
      <!-- Met kosten los staat er normaal geen i-tje (de kosten staan eronder), maar met ledenkorting
           wel: dan laat het zien hoe de ledenprijs is opgebouwd. -->
      <PrijscommunicatiePriceBreakdownInfo v-if="col && !col.costsIn && (q.was != null || isPpPlusTotal)" class="pcp__info" :lines="q.lines" :intro="isPpPlusTotal ? ppIntro : undefined" />
      <span v-if="col?.costsIn && !isPpTotal && !minLine && !compactLine && !pdpC" class="pcp__tail">
        <span v-if="allInOld" class="pcp__unit">{{ allInText }}</span>
        <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" all-in />
      </span>
    </p>
    <!-- Variant 1 en 2 (en 5 met Flexibel reisgezelschap): zonder "alles inbegrepen" staat wat erin zit op een eigen
         regel, in het groen, gelijk aan variant 3 en 4. -->
    <p v-if="col?.costsIn && !isPpTotal && !minLine && !compactLine && !pdpC && !allInOld" class="pcp__incl">Inclusief belastingen en toeslagen</p>
    <!-- E en I: geen regel over de basis, want het totaal staat er direct onder. C: "minimaal 2 personen". -->
    <!-- C: "Minimaal 2 personen, alles inbegrepen" als één regel direct achter de prijs, met het i-tje erachter. -->
    <p v-if="compactLine" class="pcp__sub pcp__sub--compact pcp__tail">
      <span>{{ compactLine }}</span>
      <PrijscommunicatiePriceBreakdownInfo v-if="!isPpPlusTotal" :lines="q.lines" all-in />
    </p>
    <p v-else-if="minLine" class="pcp__sub pcp__tail">
      <span>{{ minText }}</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" all-in />
    </p>
    <p v-else-if="q.isPp && basis && col?.unit !== 'pp-total' && !pdpC" class="pcp__sub">op basis van {{ basis }}</p>
    <!-- E en I: het totaal voor 2 personen, met eronder in het groen wat erin zit. Bij E staat het i-tje achter het
         totaal; I heeft daar geen i-tje, dat staat al achter de prijs per persoon. -->
    <template v-if="compactLine" />
    <template v-else-if="col?.unit === 'pp-total' || pdpC">
      <p class="pcp__sub pcp__sub--total pcp__tail">
        <!-- I: het totaal hier naar boven afgerond op hele euro's (alleen de weergave; i-tje en checkout tonen de centen). -->
        <span>Totaal <template v-if="from">v.a. </template>{{ fmt(isPpPlusTotal ? Math.ceil(q.shownPaid) : q.shownPaid) }} voor {{ q.persons }} personen<template v-if="pdpE">, {{ nightsText }}</template></span>
        <PrijscommunicatiePriceBreakdownInfo v-if="!isPpPlusTotal" :lines="q.lines" all-in />
      </p>
      <p class="pcp__incl">Inclusief belastingen en toeslagen</p>
    </template>
    <p v-else-if="isPpTotal" class="pcp__sub pcp__sub--total pcp__tail">
      <span>Totaal <template v-if="from">v.a. </template>{{ fmt(q.shownPaid) }} {{ allInText }}</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="q.lines" all-in />
    </p>
    <p v-if="col && !col.costsIn && !isPpPlusTotal" class="pcp__sub">+ {{ fmt(q.costs) }} servicekosten en belasting</p>
    </template>
    <p v-if="claim && !minimal && row?.saving" class="pcp__good">
      <PrijscommunicatieCheckoutSmileyIcon class="pcp__smiley" />
      <span>Je bespaart gemiddeld {{ fmtEuro(q.savingShown) }}{{ pp }}!</span>
      <PrijscommunicatiePriceBreakdownInfo :lines="[]" :saving-lines="q.savingLines" />
    </p>
    <!-- Het percentage ("tot 38% voordeliger dan los boeken") staat alleen op de dealkaart (op de foto), niet in het prijsblok. -->
    <!-- Proef (schakelaar "ViaLuxury punten"): wat je erbij krijgt, direct onder de prijs. -->
    <p v-if="points && !minimal" class="pcp__points">+ ontvang {{ PC_POINTS }} ViaLuxury punten</p>
  </div>
</template>

<style scoped>
.pcp { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-family: var(--font-body, inherit); color: var(--color-text-primary, #141414); }
.pcp--right { align-items: flex-end; text-align: right; }
.pcp p { margin: 0; }
/* Vet en zwart, zoals de regel "2 personen, 2 nachten" op de dealkaart van het redesign. */
.pcp__meta { font-size: 13px; line-height: 1.2; font-weight: 700; color: var(--color-text-primary, #141414); }
/* Alles op de grondlijn van de prijs. */
.pcp__main { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 5px; row-gap: 2px; line-height: 1.1; white-space: nowrap; }
.pcp--right .pcp__main { justify-content: flex-end; }
/* Een i-tje los achter de prijs: verticaal in het midden van de regel. */
.pcp__info { align-self: center; }
/* Een i-tje en wat er vlak voor staat: samen verticaal gecentreerd. */
.pcp__tail { display: inline-flex; align-items: center; column-gap: 5px; }
.pcp__word { font-size: 13px; color: var(--color-text-muted, #777); }
.pcp__amount { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pcp__unit { font-size: 13px; font-weight: 600; }
/* De niet-ledenprijs: doorgestreept, in het rode fontje van de van-prijs van het redesign. */
.pcp__was { font-size: 13px; color: var(--color-error, #D93025); text-decoration: line-through; }
/* Los boeken (H): zelfde font als "Vanaf". */
.pcp__ref { font-size: 13px; line-height: 1.3; color: var(--color-text-muted, #777); }
.pcp__ref s { color: var(--color-error, #D93025); }
.pcp--sidebar .pcp__ref { font-size: 15px; }
.pcp--bar .pcp__ref, .pcp--table .pcp__ref { font-size: 11px; }
/* Disclaimers: klein, maar goed leesbaar. */
.pcp__sub { font-size: 12px; line-height: 1.3; color: #444; }
/* Zelfde gewicht en grootte als de regel eronder bij C ("Minimaal 2 personen, alles inbegrepen"), maar groen. */
.pcp__incl { font-size: 12px; line-height: 1.3; color: var(--color-discount, #27C88D); }
.pcp__sub--compact { white-space: nowrap; }
.pcp__sub--total { font-size: 14px; font-weight: 600; color: var(--color-text-primary, #141414); }
/* Dealkaart: de totaalregel heeft hetzelfde font als de regel met het aantal nachten erboven (13 px, vet). */
.pcp--card .pcp__sub--total { font-size: 13px; line-height: 1.2; font-weight: 700; }
/* De ene positieve regel onderaan: vriendelijk groen (de kleur van voordeel op de site), vet. */
.pcp__good {
  display: inline-flex; align-items: center; column-gap: 5px; margin-top: 2px;
  font-size: 15px; line-height: 1.25; font-weight: 700; color: var(--color-discount, #27C88D); white-space: nowrap;
}
.pcp--right .pcp__good { justify-content: flex-end; }
/* De regel met het percentage is langer: iets kleiner, en hij mag afbreken waar het smal is. */
/* Gewone lopende tekst (geen flex), zodat het i-tje aan het laatste woord vast blijft zitten. */
.pcp__good--pct { display: block; font-size: 11.5px; letter-spacing: -0.1px; white-space: normal; line-height: 1.5; }
.pcp__good--pct .pcp__chip { font-size: 11.5px; padding: 3px 4px; letter-spacing: 0; }
.pcp__good :deep(.pcp__smiley) { color: currentColor; width: 18px; height: 18px; }
/* ViaLuxury punten: in het oranje van de site, kleiner dan de besparing. Het is iets wat je erbij
   krijgt, geen besparing, dus niet het groen van de claims. */
.pcp__points { font-size: 13px; line-height: 1.3; font-weight: 600; color: var(--color-primary, #FB862C); }
.pcp--bar .pcp__points, .pcp--table .pcp__points { font-size: 11px; }

/* Het percentage als de kortingsbadge van het redesign: zwart vlak, witte tekst. De tekst
   erachter blijft groen. */
.pcp__chip {
  display: inline-block; padding: 4px 6px; border-radius: 4px; background: #141414; color: #fff;
  font-family: var(--font-heading, inherit); font-size: 14px; font-weight: 700; line-height: 1; vertical-align: middle;
}
.pcp__good--pct :deep(.price-info) { vertical-align: middle; }
/* Strook over de volle breedte van het prijsblok, wit font. */
.pcp__good--strip { align-self: stretch; margin-top: 4px; padding: 4px 8px; border-radius: 4px; color: #fff; }
.pcp__good--strip-groen { background: var(--color-discount, #27C88D); }
.pcp__good--strip-zwart { background: #141414; }
.pcp__good--strip :deep(.price-info__icon) { color: rgba(255, 255, 255, 0.85); }
.pcp__good--strip :deep(.price-info:hover .price-info__icon), .pcp__good--strip :deep(.price-info[aria-expanded="true"] .price-info__icon) { color: #fff; }
.pcp__pct { font-family: var(--font-heading, inherit); font-weight: 700; }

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
.pcp--table.pcp .pcp__sub, .pcp--table .pcp__incl { font-size: 12.5px; line-height: 1.35; }
.pcp__sub--one b { font-weight: 600; color: var(--color-text-primary, #141414); }
.pcp__incl-inline { color: var(--color-discount, #27C88D); }
.pcp--table .pcp__good { font-size: 13px; white-space: normal; }
.pcp--table .pcp__chip { font-size: 12px; padding: 3px 5px; }
.pcp--table .pcp__good :deep(.pcp__smiley) { width: 14px; height: 14px; }

/* Schakelaar "Plain": minder stijlen. Naast de prijs heeft alle andere tekst één grootte, één
   gewicht en één kleur (die van de prijs): niets cursief, grijs, oranje of rood. De
   niet-ledenprijs blijft doorgestreept. De claim onderaan (besparing of percentage) houdt zijn
   kleur, badge of strook en smiley, maar is even groot als de rest. */
.pcp--plain { --pcp-plain: 13px; }
.pcp--plain.pcp--sidebar { --pcp-plain: 15px; }
.pcp--plain.pcp--bar, .pcp--plain.pcp--table { --pcp-plain: 12px; }
.pcp.pcp--plain .pcp__meta, .pcp.pcp--plain .pcp__word, .pcp.pcp--plain .pcp__unit, .pcp.pcp--plain .pcp__was,
.pcp.pcp--plain .pcp__sub, .pcp.pcp--plain .pcp__points {
  font-size: var(--pcp-plain); font-weight: 400; font-style: normal; letter-spacing: 0; line-height: 1.3;
  color: var(--color-text-primary, #141414);
}
.pcp.pcp--plain .pcp__good, .pcp.pcp--plain .pcp__good .pcp__chip { font-size: var(--pcp-plain); letter-spacing: 0; }
</style>
