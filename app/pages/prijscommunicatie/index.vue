<script setup lang="ts">
// Prijscommunicatie — overzicht van alle varianten van de prijsweergave als één tabel, voor de
// beoordelaars. Kolommen = hoe de prijs zelf staat (kosten los of alles inbegrepen, per persoon
// of totaal); rijen = wat erbij staat (ledenkorting; onderaan niets, het percentage voordeliger dan los boeken, of de besparing). Elke
// cel toont de prijsweergave met hetzelfde voorbeeld en heeft een code (A1 t/m E6); een klik opent
// het prototype met die variant, van homepage tot kassabon. Boven de tabel de schakelaars die voor
// alle varianten gelden (euroteken, flexibel reisgezelschap) en "Huidig" als referentie.
import { usePrijscommunicatieVariant, PRICE_CURRENT, type PriceCol } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor, PC_SERVICE_FEE, PC_TOURIST_TAX_PPPN } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

useHead({ title: 'Prijscommunicatie — varianten' })

const { cols, rows, variant, euro, setEuro, flexGroup, setFlexGroup, charm, setCharm } = usePrijscommunicatieVariant()
const { fmt } = usePrijscommunicatiePricing()

// Eén voorbeeld voor alle cellen, zodat alleen de weergave verschilt.
// Het arrangement heeft al een charmprijs, zoals het echte aanbod.
const EXAMPLE = { base: 329, original: 597, nights: 2, persons: 2 }
const touristTax = PC_TOURIST_TAX_PPPN * EXAMPLE.persons * EXAMPLE.nights

const groups = computed(() => {
  const out: { title: string; cols: PriceCol[] }[] = []
  for (const c of cols) {
    const g = out.find(x => x.title === c.group)
    if (g) g.cols.push(c)
    else out.push({ title: c.group, cols: [c] })
  }
  return out
})
const blocks = computed(() => [
  { title: 'Zonder ledenkorting', member: false, rows: rows.filter(r => !r.member) },
  { title: 'Met 10% ledenkorting', member: true, rows: rows.filter(r => r.member) },
])
const rowHelp = (r: { hotel: boolean; saving: boolean; member: boolean }) => {
  const parts: string[] = []
  if (r.member) parts.push('Zelfde prijs, nu als ledenprijs; de hogere niet-ledenprijs staat doorgestreept.')
  if (r.hotel) parts.push('Onderaan hoeveel procent voordeliger het is dan los boeken.')
  if (r.saving) parts.push('Onderaan het bespaarde bedrag, met smiley.')
  if (!parts.length) parts.push('Geen groene regel onderaan.')
  return parts.join(' ')
}
// Schakelaars die voor alle varianten gelden (ook in het prototype).
const switches = computed(() => [
  { label: 'Euroteken', on: euro.value, set: setEuro },
  { label: 'Flexibel reisgezelschap', on: flexGroup.value, set: setFlexGroup },
  { label: 'Charmprijs (naar boven afronden)', on: charm.value, set: setCharm },
])
/** Wat de gast per boeking meer betaalt door het afronden naar een charmprijs. */
const marginOf = (code: string) => (charm.value ? quoteFor(code, EXAMPLE, true).charmMargin : 0)
// Juridische inschatting per kolom en rij (2026-12-04), op basis van de richtsnoeren van de Europese
// Commissie bij de richtlijn prijsaanduiding (2021/C 526/02), de ACM-brief aan de reisbranche over
// onvermijdbare bijkomende kosten (29-03-2022) en de ACM-pagina "Prijzen vermelden". Geen juridisch
// advies: het is een leeswijzer voor de beoordelaars en een lijst met vragen voor de jurist.
type Risk = 'ok' | 'mid' | 'high'
const RISK_LABEL: Record<Risk, string> = { ok: 'Veilig', mid: 'Verdedigbaar', high: 'Risico' }
const colRisk: Record<string, { level: Risk; why: string }> = {
  A: { level: 'high', why: 'De gast moet rekenen: prijs per persoon, kosten per boeking.' },
  B: { level: 'mid', why: 'Eén kostenbedrag naast de prijs. Los mag, omdat het gezelschap nog niet bekend is en de servicefee per boeking is; zeg er wel bij dat het bedrag voor 2 personen geldt.' },
  C: { level: 'ok', why: 'Alle kosten zitten in de prijs.' },
  D: { level: 'ok', why: 'Alle kosten zitten in de prijs.' },
  E: { level: 'ok', why: 'Alle kosten zitten in de prijs, en het totaal staat erbij.' },
}
const rowRisk = (r: { hotel: boolean; saving: boolean }): { level: Risk; why: string } | null => {
  if (r.hotel) return { level: 'high', why: 'Een percentage bij een vergelijkingsprijs oogt als korting; de badge-vorm versterkt dat.' }
  if (r.saving) return { level: 'mid', why: 'Mag als vergelijking, mits duidelijk is ten opzichte van wat.' }
  return null
}
const blockRisk = (member: boolean): { level: Risk; why: string } | null =>
  member ? { level: 'mid', why: 'De doorgestreepte prijs is alleen echt als een flink deel van de gasten geen lid wordt.' } : null
const hrefOf = (code: string) => `/prijscommunicatie/home?prijs=${code}`
</script>

<template>
  <div class="pco">
    <header class="pco__bar">
      <a class="pco__back" href="/">‹ startscherm</a>
      <img class="pco__logo" src="/images/logo-vialuxury-horizontal.svg" alt="ViaLuxury" />
    </header>

    <main class="pco__main">
      <h1 class="pco__title">Prijscommunicatie</h1>
      <p class="pco__lead">
        Alle varianten van de prijsweergave naast elkaar. Klik op een cel om het prototype met die variant te openen.
      </p>

      <div class="pco__top">
        <!-- Voorbeeld + vaste keuzes: één keer hier, niet in elke cel. -->
        <dl class="pco__facts">
          <div><dt>Arrangement</dt><dd>{{ fmt(EXAMPLE.base) }}</dd></div>
          <div><dt>Servicefee</dt><dd>{{ fmt(PC_SERVICE_FEE) }}</dd></div>
          <div><dt>Toeristenbelasting</dt><dd>{{ fmt(touristTax) }}</dd></div>
          <div><dt>Los boeken</dt><dd>{{ fmt(EXAMPLE.original) }}</dd></div>
          <div><dt>Verblijf</dt><dd>{{ EXAMPLE.nights }} nachten, {{ EXAMPLE.persons }} personen</dd></div>
        </dl>

        <div class="pco__switches">
          <div v-for="sw in switches" :key="sw.label" class="pco__switch" role="group" :aria-label="sw.label">
            <span class="pco__switch-label">{{ sw.label }}</span>
            <button type="button" class="pco__switch-opt" :class="{ 'pco__switch-opt--on': sw.on }" :aria-pressed="sw.on" @click="sw.set(true)">Aan</button>
            <button type="button" class="pco__switch-opt" :class="{ 'pco__switch-opt--on': !sw.on }" :aria-pressed="!sw.on" @click="sw.set(false)">Uit</button>
          </div>
        </div>
      </div>

      <!-- Referentie: de prijsweergave van het redesign, past in geen enkele cel. -->
      <NuxtLink :to="hrefOf(PRICE_CURRENT)" class="pco__current" :class="{ 'pco__cell--active': variant === PRICE_CURRENT }">
        <span class="pco__current-label">Huidig (redesign)</span>
        <span class="pco__current-price">
          <span class="pco__current-meta">{{ EXAMPLE.persons }} personen, {{ EXAMPLE.nights }} nachten</span>
          <span class="pco__current-line">
            <span class="pco__current-from">Vanaf</span>
            <strong>{{ fmt(EXAMPLE.base) }}</strong>
            <s>{{ fmt(EXAMPLE.original) }}</s>
            <PrijscommunicatiePriceInfoTooltip variant="card" />
          </span>
        </span>
      </NuxtLink>

      <!-- Hoe de ledenkorting werkt: hier, niet achter een klik. -->
      <p class="pco__member">
        <strong>Ledenkorting (rij 4 t/m 6).</strong>
        Wie zijn e-mailadres invult, is lid en krijgt automatisch 10% korting. Dat zeggen we overal op de site, en
        wie het dan nog niet deed, doet het in de checkout. Boeken voor de hogere prijs kan, maar we sturen op lid
        worden. Het levert twee dingen op: een van-prijs die voordeel laat voelen, en leden.
      </p>

      <div class="pco__scroll">
        <table class="pco__table">
          <thead>
            <tr>
              <th class="pco__corner" rowspan="2" />
              <th v-for="g in groups" :key="g.title" class="pco__group" :colspan="g.cols.length">{{ g.title }}</th>
            </tr>
            <tr>
              <th v-for="c in cols" :key="c.code" class="pco__col">
                <span class="pco__code">{{ c.code }}</span>{{ c.title }}
                <span class="pco__risk" :class="`pco__risk--${colRisk[c.code].level}`">
                  <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[colRisk[c.code].level] }}.</strong> {{ colRisk[c.code].why }}
                </span>
              </th>
            </tr>
          </thead>
          <tbody v-for="b in blocks" :key="b.title">
            <tr>
              <th class="pco__block" :colspan="cols.length + 1">
                {{ b.title }}
                <span v-if="blockRisk(b.member)" class="pco__risk pco__risk--inline" :class="`pco__risk--${blockRisk(b.member)!.level}`">
                  <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[blockRisk(b.member)!.level] }}.</strong> {{ blockRisk(b.member)!.why }}
                </span>
              </th>
            </tr>
            <tr v-for="r in b.rows" :key="r.nr">
              <th class="pco__row">
                <span class="pco__row-title"><span class="pco__code">{{ r.nr }}</span>{{ r.title }}</span>
                <span class="pco__row-help">{{ rowHelp(r) }}</span>
                <span v-if="rowRisk(r)" class="pco__risk" :class="`pco__risk--${rowRisk(r)!.level}`">
                  <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[rowRisk(r)!.level] }}.</strong> {{ rowRisk(r)!.why }}
                </span>
              </th>
              <td v-for="c in cols" :key="c.code" class="pco__td">
                <NuxtLink
                  :to="hrefOf(`${c.code}${r.nr}`)"
                  class="pco__cell"
                  :class="{ 'pco__cell--active': variant === `${c.code}${r.nr}` }"
                  :title="`Open het prototype met variant ${c.code}${r.nr}`"
                >
                  <span class="pco__cell-code">{{ c.code }}{{ r.nr }}</span>
                  <span v-if="marginOf(`${c.code}${r.nr}`) > 0" class="pco__cell-margin">+ {{ fmt(marginOf(`${c.code}${r.nr}`)) }} marge door afronden</span>
                  <PrijscommunicatiePriceBlock
                    :variant="`${c.code}${r.nr}`"
                    :base="EXAMPLE.base"
                    :original="EXAMPLE.original"
                    :nights="EXAMPLE.nights"
                    from
                  />
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="pco__rules">
        <h2>Juridische inschatting</h2>
        <ul>
          <li>De bolletjes bij kolommen en rijen zijn een inschatting, geen juridisch advies. Een cel is zo sterk als het zwakste van zijn kolom, rij en blok.</li>
          <li>Kosten: de ACM wil dat onvermijdbare kosten in de prijs zitten of er direct bij staan, als één bedrag en zonder dat de gast hoeft te rekenen. Kosten alleen achter een i-tje tellen niet.</li>
          <li>Zolang het gezelschap niet bekend is, mag de servicefee per boeking los staan. Het getoonde bedrag geldt wel alleen voor 2 personen: bij 4 personen is de toeristenbelasting hoger en de servicefee gelijk.</li>
          <li>Vergelijken met los boeken mag als het een vergelijking blijft. Doorstrepen of een kortingspercentage erbij maakt er in de ogen van de ACM een korting van.</li>
          <li>Ledenkorting: de toets is hoeveel gasten de hogere prijs echt betalen, niet of het kan.</li>
          <li>
            Bronnen:
            <a href="https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:52021XC1229(06)" target="_blank" rel="noopener">richtsnoeren Europese Commissie</a>,
            <a href="https://www.acm.nl/nl/publicaties/uitgangspunten-prijstransparantie-onvermijdbare-bijkomende-kosten-reisbranche" target="_blank" rel="noopener">ACM over bijkomende kosten in de reisbranche</a>,
            <a href="https://www.acm.nl/prijzen" target="_blank" rel="noopener">ACM over prijzen vermelden</a>.
          </li>
        </ul>
      </section>

      <section class="pco__rules">
        <h2>Zo is er gerekend</h2>
        <ul>
          <li>Met de schakelaar "Charmprijs" aan zijn de prijs per persoon en de prijs waar alles in zit naar boven afgerond op een bedrag dat op een 9 eindigt. Linksonder in de cel staat wat dat per boeking extra oplevert.</li>
          <li>Met ledenkorting blijft de prijs gelijk: dat is de ledenprijs. Niet-leden betalen meer, zoveel dat de ledenprijs 10% onder de niet-ledenprijs van het arrangement ligt (servicefee en toeristenbelasting tellen niet mee).</li>
          <li>"Los boeken" is alles apart geboekt (hotel, diner, tickets), inclusief toeristenbelasting.</li>
          <li>Flexibel reisgezelschap aan: we bieden ook 1 en 3 personen aan, dus bij een prijs per persoon vervalt "op basis van 2 personen".</li>
          <li>De besparing is het verschil met wat de gast echt betaalt, in dezelfde eenheid als de prijs. In de kolommen met kosten los zie je daardoor een kleinere besparing dan het verschil tussen de twee bedragen die er staan.</li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.pco { min-height: 100vh; background: #fff; color: #141414; font-family: var(--font-body, inherit); }
.pco__bar { display: flex; align-items: center; gap: 24px; padding: 14px 24px; background: #141414; }
.pco__back { font-size: 9px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255, 255, 255, 0.6); text-decoration: none; }
.pco__back:hover { color: #fff; text-decoration: underline; text-underline-offset: 2px; }
.pco__logo { height: 18px; width: auto; }
.pco__main { max-width: 1480px; margin: 0 auto; padding: 32px 24px 64px; }
.pco__title { margin: 0 0 6px; font-family: var(--font-heading, inherit); font-size: 32px; line-height: 1.15; font-weight: 600; }
.pco__lead { margin: 0 0 24px; font-size: 16px; line-height: 1.5; color: #555; }

.pco__top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 32px; margin-bottom: 20px; }
.pco__facts { display: flex; flex-wrap: wrap; gap: 8px 28px; margin: 0; }
.pco__facts dt { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #8A8A8A; }
.pco__facts dd { margin: 2px 0 0; font-size: 15px; font-weight: 600; }
.pco__switches { display: flex; flex-wrap: wrap; gap: 10px 24px; }
.pco__switch { display: inline-flex; align-items: center; gap: 0; }
.pco__switch-label { margin-right: 10px; font-size: 13px; font-weight: 600; }
.pco__switch-opt {
  appearance: none; cursor: pointer; padding: 7px 14px; font: inherit; font-size: 13px; font-weight: 600;
  background: #fff; color: #141414; border: 1px solid #D9D9D9;
}
.pco__switch-opt:first-of-type { border-radius: 6px 0 0 6px; }
.pco__switch-opt:last-of-type { border-radius: 0 6px 6px 0; border-left: 0; }
.pco__switch-opt--on { background: #141414; border-color: #141414; color: #fff; cursor: default; }

.pco__current {
  display: inline-flex; align-items: center; gap: 20px; margin-bottom: 20px; padding: 12px 16px;
  border: 1px solid #E5E5E5; border-radius: 6px; color: inherit; text-decoration: none;
}
.pco__current:hover { border-color: #141414; }
.pco__current-label { font-size: 13px; font-weight: 600; }
.pco__current-price { display: flex; flex-direction: column; gap: 3px; }
.pco__current-meta { font-size: 13px; color: #555; }
.pco__current-line { display: inline-flex; align-items: baseline; gap: 6px; }
.pco__current-line :deep(.price-info) { align-self: center; }
.pco__current-line strong { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pco__current-line s { font-size: 13px; color: var(--color-error, #D93025); }
.pco__current-from { font-size: 13px; font-style: italic; color: #777; }

.pco__member { max-width: 860px; margin: 0 0 20px; font-size: 14px; line-height: 1.5; color: #444; }
.pco__member strong { color: #141414; }
.pco__scroll { overflow-x: auto; margin: 0 -24px; padding: 0 24px; }
.pco__table { width: 100%; min-width: 1240px; border-collapse: collapse; table-layout: fixed; }
.pco__table th, .pco__table td { border: 1px solid #E5E5E5; vertical-align: top; text-align: left; }
.pco__corner { width: 190px; border-top-color: transparent !important; border-left-color: transparent !important; }
.pco__group { padding: 10px 14px; background: #141414; color: #fff; font-size: 14px; font-weight: 600; }
.pco__group + .pco__group { border-left: 3px solid #fff; }
.pco__col { padding: 10px 14px; background: #F4F1EC; font-size: 14px; font-weight: 600; }
.pco__block { padding: 10px 14px; background: #F4F1EC; font-family: var(--font-heading, inherit); font-size: 17px; font-weight: 600; }
.pco__row { padding: 12px 14px; font-weight: 400; }
.pco__row-title { display: block; font-size: 14px; font-weight: 600; line-height: 1.3; }
.pco__row-help { display: block; margin-top: 4px; font-size: 12px; line-height: 1.4; color: #777; }
.pco__code {
  display: inline-grid; place-items: center; min-width: 20px; height: 20px; margin-right: 8px; padding: 0 4px;
  border-radius: 4px; background: #141414; color: #fff; font-size: 11px; font-weight: 700; line-height: 1; vertical-align: 1px;
}
.pco__td { padding: 0; height: 1px; }
.pco__cell {
  position: relative; display: block; height: 100%; min-height: 92px; box-sizing: border-box; padding: 12px 8px 26px 14px;
  color: inherit; text-decoration: none; outline: 2px solid transparent; outline-offset: -2px;
  transition: background var(--transition-fast, 120ms ease), outline-color var(--transition-fast, 120ms ease);
}
.pco__cell:hover { background: #FAF8F5; outline-color: #141414; }
.pco__cell--active, .pco__cell--active:hover { outline-color: var(--color-primary, #FB862C); }
.pco__current.pco__cell--active { border-color: var(--color-primary, #FB862C); box-shadow: 0 0 0 1px var(--color-primary, #FB862C); }
/* Celcode rechtsonder, zodat de eerste regel van het prijsblok de volle breedte heeft. */
.pco__cell-code { position: absolute; bottom: 8px; right: 10px; font-size: 11px; font-weight: 700; color: #B0B0B0; }
/* Meermarge door het afronden naar een charmprijs: klein, linksonder (alleen op het overzicht). */
.pco__cell-margin { position: absolute; bottom: 8px; left: 14px; font-size: 11px; color: #8A8A8A; }

.pco__rules { margin-top: 32px; max-width: 760px; }
.pco__rules a { color: var(--color-primary, #FB862C); text-decoration: underline; text-underline-offset: 2px; }
/* Juridische inschatting: een bolletje met een woord en één zin reden. Alleen het bolletje heeft kleur. */
.pco__risk { display: block; margin-top: 6px; font-size: 12px; font-weight: 400; line-height: 1.4; color: #555; }
.pco__risk strong { color: #141414; font-weight: 600; }
.pco__risk--inline { display: inline; margin: 0 0 0 14px; font-family: var(--font-body, inherit); }
.pco__risk-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; vertical-align: 1px; }
.pco__risk--ok .pco__risk-dot { background: #27C88D; }
.pco__risk--mid .pco__risk-dot { background: #F2A900; }
.pco__risk--high .pco__risk-dot { background: #D93025; }
.pco__rules h2 { margin: 0 0 8px; font-family: var(--font-heading, inherit); font-size: 20px; font-weight: 600; }
.pco__rules ul { margin: 0; padding-left: 18px; }
.pco__rules li { margin-bottom: 6px; font-size: 14px; line-height: 1.5; color: #555; }
</style>
