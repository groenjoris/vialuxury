<script setup lang="ts">
// Prijscommunicatie — overzicht van alle varianten van de prijsweergave als één tabel, voor de
// beoordelaars. Rijen = hoe de prijs zelf staat (kosten los of alles inbegrepen, per persoon
// of totaal); kolommen = wat erbij staat (onderaan niets, het percentage voordeliger dan los boeken, of de besparing). Elke
// cel toont de prijsweergave met hetzelfde voorbeeld en heeft een code (A1 t/m E3); een klik opent
// het prototype met die variant, van homepage tot kassabon. Boven de tabel de schakelaars die voor
// alle varianten gelden (euroteken, flexibel reisgezelschap, charmprijs, ledenkorting) en "Huidig" als referentie.
import { usePrijscommunicatieVariant, PRICE_CURRENT, type PriceCol } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor, PC_SERVICE_FEE, PC_TOURIST_TAX_PPPN } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

useHead({ title: 'Prijscommunicatie — varianten' })

const { cols, rows, euro, setEuro, flexGroup, setFlexGroup, charm, setCharm, member, setMember, points, setPoints, pctStyle, setPctStyle, plain, setPlain } = usePrijscommunicatieVariant()
const { fmt, fmtEuro } = usePrijscommunicatiePricing()

// Eén voorbeeld voor alle cellen, zodat alleen de weergave verschilt.
// Het arrangement heeft al een charmprijs, zoals het echte aanbod.
const EXAMPLE = { base: 329, original: 597, nights: 2, persons: 2 }
const touristTax = PC_TOURIST_TAX_PPPN * EXAMPLE.persons * EXAMPLE.nights
// Foto van een echte dealkaart, voor de strook met de kortingsbadge in het blokje "Huidig".
const CURRENT_PHOTO = 'https://asset.vialuxury.com/assets/4556da77-0dd5-48b3-895c-b24662691264?key=card'
const discountPct = Math.round((1 - EXAMPLE.base / EXAMPLE.original) * 100)

// De prijsvormen (A t/m E) staan als rijen, gegroepeerd op kosten los / alles inbegrepen; wat er
// onderaan bij staat (1 t/m 3) als kolommen.
const groups = computed(() => {
  const out: { title: string; cols: PriceCol[] }[] = []
  for (const c of cols) {
    const g = out.find(x => x.title === c.group)
    if (g) g.cols.push(c)
    else out.push({ title: c.group, cols: [c] })
  }
  return out
})
const extraHelp = (r: { hotel: boolean; saving: boolean }) => {
  if (r.hotel) return 'Onderaan hoeveel procent voordeliger het is dan los boeken.'
  if (r.saving) return 'Onderaan het bespaarde bedrag, met smiley.'
  return 'Geen groene regel onderaan.'
}
// Schakelaars die voor alle varianten gelden (ook in het prototype). De hele uitleg staat per
// schakelaar achter een i-tje, niet onder de tabel.
const memberRisk = { why: 'De doorgestreepte prijs is alleen echt als een flink deel van de gasten geen lid wordt. De toets is hoeveel gasten de hogere prijs betalen, niet of het kan.' }
const toggles = computed(() => [
  {
    label: 'Euroteken', on: euro.value, set: setEuro,
    help: ['Toont of verbergt het euroteken bij de prijzen.', 'Bij de besparing en in de uitleg achter een i-tje staat het teken altijd: zonder teken lijkt het daar geen bedrag.'],
  },
  {
    label: 'Charmprijs', on: charm.value, set: setCharm,
    help: [
      'Aan: de prijs per persoon en de prijs waar alles in zit zijn naar boven afgerond op een bedrag dat op een 9 eindigt. Onder de naam van de rij staat wat dat per boeking extra oplevert.',
      'Uit: de getoonde prijs is naar boven afgerond op hele euro\'s. In de kassabon staat het exacte bedrag, dat dan iets lager uitvalt. Booking en Trip doen het ook zo.',
    ],
  },
  {
    label: 'Ledenkorting', on: member.value, set: setMember,
    help: [
      'Aan: de prijs is de ledenprijs en de hogere niet-ledenprijs staat ervoor, doorgestreept. De ledenprijs ligt 10% onder de niet-ledenprijs van het arrangement; servicefee en belasting tellen niet mee.',
      'Wie zijn e-mailadres invult, is lid en krijgt automatisch 10% korting. Dat zeggen we overal op de site, en wie het dan nog niet deed, doet het in de checkout. Boeken voor de hogere prijs kan, maar we sturen op lid worden.',
      'Het levert twee dingen op: een van-prijs die voordeel laat voelen, en leden.',
      `Juridisch: ${memberRisk.why}`,
    ],
  },
  {
    label: 'ViaLuxury punten', on: points.value, set: setPoints,
    help: ['Aan: onderaan elk prijsblok staat "+ ontvang 30 ViaLuxury punten". Je betaalt dit, en je krijgt dat erbij.', 'Een proef om te zien hoe het voelt; het aantal punten is een voorbeeld.'],
  },
  {
    label: 'Plain', on: plain.value, set: setPlain,
    help: ['Aan: minder stijlen in het prijsblok. Naast de prijs heeft alle andere tekst één grootte en één kleur, die van de prijs.', '"Vanaf" is zwart in plaats van grijs en de punten zijn niet gekleurd. De besparing en het percentage onderaan houden hun kleur, badge of strook en smiley, maar zijn even groot als de rest.'],
  },
  {
    label: 'Flexibel reisgezelschap', on: flexGroup.value, set: setFlexGroup,
    help: ['Uit: een arrangement is altijd voor 2 personen. Bij een prijs per persoon (rij A, C en E) staat daarom onder de prijs "op basis van 2 personen".', 'Aan: we bieden ook 1 en 3 personen aan, dus die regel vervalt.'],
  },
])
// Elke schakelaar als een rij knoppen: aan/uit, of (Percentage) drie standen.
type SwitchOption = { label: string; on: boolean; pick: () => void }
const switches = computed<{ label: string; help: string[]; options: SwitchOption[] }[]>(() => {
  const list = toggles.value.map(t => ({
    label: t.label,
    help: t.help,
    options: [
      { label: 'Aan', on: t.on, pick: () => t.set(true) },
      { label: 'Uit', on: !t.on, pick: () => t.set(false) },
    ],
  }))
  const pct = {
    label: 'Percentage',
    help: [
      'De vorm van "x% voordeliger dan los boeken" in kolom 2.',
      'Badge: het percentage als zwarte kortingsbadge, de tekst erachter groen.',
      'Groen of Zwart: de hele regel als strook over de volle breedte, met wit font.',
    ],
    options: [
      { label: 'Badge', on: pctStyle.value === 'badge', pick: () => setPctStyle('badge') },
      { label: 'Groen', on: pctStyle.value === 'groen', pick: () => setPctStyle('groen') },
      { label: 'Zwart', on: pctStyle.value === 'zwart', pick: () => setPctStyle('zwart') },
    ],
  }
  // Percentage vóór Plain; Flexibel reisgezelschap blijft achteraan.
  return [...list.slice(0, -2), pct, ...list.slice(-2)]
})
/** Wat de gast per boeking meer betaalt door het afronden naar een charmprijs. */
const marginOf = (code: string) => (charm.value ? quoteFor(code, EXAMPLE, { charm: true, member: member.value }).charmMargin : 0)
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
  E: { level: 'ok', why: 'Het totaal met alle kosten staat direct onder de prijs per persoon, dus de gast hoeft niet te rekenen. Houd het totaal goed zichtbaar.' },
}
const rowRisk = (r: { hotel: boolean; saving: boolean }): { level: Risk; why: string } | null => {
  if (r.hotel) return { level: 'mid', why: 'We zeggen er duidelijk bij dat het een vergelijking met los boeken is. Een percentage oogt wel snel als korting, zeker als badge; dat laten we nog toetsen.' }
  if (r.saving) return { level: 'mid', why: 'Mag als vergelijking, mits duidelijk is ten opzichte van wat.' }
  return null
}
// Eerste A/B-testvoorstel van Joris: Huidig is variant A, C1 variant B en D1 variant C. Staat als
// handgeschreven notitie in de cel (annotatie voor het team, geen onderdeel van het ontwerp).
const AB_TEST: Record<string, string> = { [PRICE_CURRENT]: 'A', C1: 'B', D1: 'C' }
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

      <div class="pco__head">
      <!-- Referentie: de prijsweergave van het redesign. Alleen de strook van de foto met de
           kortingsbadge en de prijsregels eronder, niet de hele dealkaart. De badge vervalt in de
           varianten en komt in kolom 2 terug als "x% voordeliger dan los boeken". -->
      <NuxtLink :to="hrefOf(PRICE_CURRENT)" class="pco__current" title="Open het prototype met de huidige prijsweergave">
        <span class="pco__current-head">Huidig <span class="pco__ab pco__ab--head">A/B-test: variant {{ AB_TEST[PRICE_CURRENT] }}</span></span>
        <span class="pco__current-body">
          <span class="pco__current-photo">
            <img :src="CURRENT_PHOTO" alt="" loading="lazy" />
            <span class="pco__current-badge">-{{ discountPct }}%</span>
          </span>
          <!-- Hier is het midden van de dealkaart weggelaten: gescheurde randen met puntjes ertussen. -->
          <span class="pco__current-gap" aria-hidden="true" title="Hier is een stuk van de dealkaart weggelaten">···</span>
          <span class="pco__current-price">
            <span class="pco__current-meta">{{ EXAMPLE.persons }} personen, {{ EXAMPLE.nights }} nachten</span>
            <span class="pco__current-line">
              <span class="pco__current-from">Vanaf</span>
              <strong>{{ fmt(EXAMPLE.base) }}</strong>
              <s>{{ fmt(EXAMPLE.original) }}</s>
              <PrijscommunicatiePriceInfoTooltip variant="card" />
            </span>
          </span>
        </span>
      </NuxtLink>

      <!-- Voorbeeldbedragen en schakelaars: één keer hier, in een kader zonder titel naast "Huidig". -->
      <div class="pco__panel">
        <div class="pco__panel-body">
          <dl class="pco__facts">
            <div><dt>Arrangement</dt><dd>{{ fmt(EXAMPLE.base) }}</dd></div>
            <div><dt>Servicefee</dt><dd>{{ fmt(PC_SERVICE_FEE) }}</dd></div>
            <div><dt>Toeristenbelasting</dt><dd>{{ fmt(touristTax) }}</dd></div>
            <div><dt>Los boeken</dt><dd>{{ fmt(EXAMPLE.original) }}</dd></div>
            <div><dt>Verblijf</dt><dd>{{ EXAMPLE.nights }} nachten, {{ EXAMPLE.persons }} personen</dd></div>
          </dl>
          <div class="pco__switches">
            <div v-for="sw in switches" :key="sw.label" class="pco__switch" role="group" :aria-label="sw.label">
              <span class="pco__switch-label">
                {{ sw.label }}
                <PrijscommunicatiePriceInfoTooltip variant="deal">
                  <span class="pco__tip"><span v-for="line in sw.help" :key="line">{{ line }}</span></span>
                </PrijscommunicatiePriceInfoTooltip>
              </span>
              <button v-for="o in sw.options" :key="o.label" type="button" class="pco__switch-opt" :class="{ 'pco__switch-opt--on': o.on }" :aria-pressed="o.on" @click="o.pick()">{{ o.label }}</button>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div class="pco__scroll">
        <table class="pco__table">
          <thead>
            <tr>
              <th class="pco__corner" />
              <th v-for="r in rows" :key="r.nr" class="pco__col">
                <span class="pco__code">{{ r.nr }}</span>{{ r.title }}
                <span class="pco__row-help">{{ extraHelp(r) }}</span>
                <span v-if="rowRisk(r)" class="pco__risk" :class="`pco__risk--${rowRisk(r)!.level}`">
                  <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[rowRisk(r)!.level] }}.</strong> {{ rowRisk(r)!.why }}
                </span>
              </th>
            </tr>
          </thead>
          <tbody v-for="g in groups" :key="g.title">
            <tr>
              <th class="pco__block" :colspan="rows.length + 1">{{ g.title }}</th>
            </tr>
            <tr v-for="c in g.cols" :key="c.code">
              <th class="pco__row">
                <span class="pco__row-title"><span class="pco__code">{{ c.code }}</span>{{ c.title }}</span>
                <span class="pco__risk" :class="`pco__risk--${colRisk[c.code].level}`">
                  <span class="pco__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[colRisk[c.code].level] }}.</strong> {{ colRisk[c.code].why }}
                </span>
                <!-- Meermarge door de charmprijs: per rij gelijk, dus één keer hier en niet in de cellen. -->
                <span v-if="marginOf(`${c.code}1`) > 0" class="pco__row-margin">+ {{ fmtEuro(marginOf(`${c.code}1`)) }} marge door afronden</span>
              </th>
              <td v-for="r in rows" :key="r.nr" class="pco__td">
                <NuxtLink
                  :to="hrefOf(`${c.code}${r.nr}`)"
                  class="pco__cell"
                  :title="`Open het prototype met variant ${c.code}${r.nr}`"
                >
                  <span class="pco__cell-code">{{ c.code }}{{ r.nr }}</span>
                  <span v-if="AB_TEST[`${c.code}${r.nr}`]" class="pco__ab">A/B-test: variant {{ AB_TEST[`${c.code}${r.nr}`] }}</span>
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
        <h2>A/B-teststrategie</h2>
        <ol>
          <li><strong>Ronde 1: de prijsvorm.</strong> Huidig (A) tegen C1 (B) en D1 (C). Dat beantwoordt de hoofdvraag: werkt een prijs waar alles in zit beter dan de huidige, en dan per persoon of als totaal?</li>
          <li><strong>Ronde 2: de claim eronder.</strong> De winnaar tegen de andere twee cellen in zijn eigen rij. Wint C1, dan C1 tegen C2 en C3. Wint D1, dan D1 tegen D2 en D3. Dat beantwoordt of "voordeliger dan los boeken" of "Je bespaart" iets toevoegt.</li>
        </ol>
        <p class="pco__note">Zo verandert er per ronde één ding. De schakelaars (charmprijs, ledenkorting, punten) blijven in beide rondes gelijk en zijn kandidaten voor een latere ronde.</p>
      </section>

      <section class="pco__rules">
        <h2>Goed om te weten</h2>
        <ul>
          <li>"Los boeken" is alles apart geboekt (hotel, diner, tickets), inclusief toeristenbelasting. De besparing is het verschil met wat de gast echt betaalt, dus inclusief kosten.</li>
          <li>De bolletjes zijn een juridische inschatting, geen advies. Een cel is zo sterk als het zwakste van zijn rij en kolom.</li>
          <li>
            Bronnen:
            <a href="https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:52021XC1229(06)" target="_blank" rel="noopener">richtsnoeren Europese Commissie</a>,
            <a href="https://www.acm.nl/nl/publicaties/uitgangspunten-prijstransparantie-onvermijdbare-bijkomende-kosten-reisbranche" target="_blank" rel="noopener">ACM over bijkomende kosten in de reisbranche</a>,
            <a href="https://www.acm.nl/prijzen" target="_blank" rel="noopener">ACM over prijzen vermelden</a>.
          </li>
        </ul>
      </section>
      <section class="pco__rules pco__psy">
        <h2>Vanuit de psychologie</h2>
        <ol>
          <li><strong>Een zo laag mogelijk getal.</strong> Zeker bovenin de funnel trekt een laag getal mensen naar binnen. Concurrenten tonen prijzen per persoon; met een totaalprijs kom je onterecht slechter uit de vergelijking, want mensen hebben het verschil niet door.</li>
          <li><strong>Charmprijzen.</strong> Een prijs die op een 9 eindigt werkt goed.</li>
          <li><strong>Kleine weergave.</strong> Zo min mogelijk pixels voor de prijs: zonder decimalen en het liefst zonder euroteken.</li>
          <li><strong>Anchoring.</strong> Een hoger bedrag naast de prijs maakt de prijs aantrekkelijker. Hier niet toegepast: een los vergelijkingsbedrag bij de prijs was verwarrend.</li>
          <li><strong>Een doorgestreept getal.</strong> Werkt enorm goed, ongeacht de hoogte van het getal: het vertelt het onbewuste brein dat dit een gunstige deal is. Vandaar het idee van de ledenkorting, want daar kunnen we het toepassen.</li>
          <li><strong>Een kortingspercentage.</strong> Werkt altijd, mits vanaf 10%: twee cijfers, dus geen 5%. Een echte korting kunnen we niet tonen. "x% voordeliger dan los boeken" is het surrogaat. Dat moet nog juridisch getoetst worden en kan vallen of staan met de vorm: als badge of in lopende tekst.</li>
          <li><strong>De besparing als bedrag.</strong> "Je bespaart €x" bij de prijs is juridisch goed te verdedigen en werkt heel goed. Dat doet ViaLuxury nu al.</li>
          <li><strong>Punten bij de prijs.</strong> ViaLuxury punten direct bij de prijs zetten: je betaalt dit, en je krijgt dat. Te proberen met de schakelaar "ViaLuxury punten".</li>
          <li><strong>De inclusies erbij.</strong> Wat je krijgt staat altijd bij de prijs. Op de dealkaart is dat standaard; in de checkout kan het nog beter.</li>
        </ol>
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

.pco__head { display: flex; flex-wrap: wrap; align-items: stretch; gap: 20px; margin-bottom: 24px; }
/* Kader zonder kop: de voorbeeldbedragen en de schakelaars spreken voor zich. */
.pco__panel { flex: 1; min-width: 320px; max-width: 840px; border: 1px solid #E5E5E5; border-radius: 6px; overflow: hidden; }
.pco__panel-body { display: flex; flex-direction: column; gap: 16px; padding: 14px; }
.pco__facts { display: flex; flex-wrap: wrap; gap: 8px 28px; margin: 0; }
.pco__facts dt { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #8A8A8A; }
.pco__facts dd { margin: 2px 0 0; font-size: 15px; font-weight: 600; }
.pco__switches { display: flex; flex-wrap: wrap; gap: 10px 24px; padding-top: 14px; border-top: 1px solid #E5E5E5; }
.pco__switch { display: inline-flex; align-items: center; gap: 0; }
.pco__switch-label { display: inline-flex; align-items: center; gap: 5px; margin-right: 10px; font-size: 13px; font-weight: 600; }
.pco__switch-opt {
  appearance: none; cursor: pointer; padding: 7px 14px; font: inherit; font-size: 13px; font-weight: 600;
  background: #fff; color: #141414; border: 1px solid #D9D9D9;
}
.pco__switch-opt:first-of-type { border-radius: 6px 0 0 6px; }
.pco__switch-opt + .pco__switch-opt { border-left: 0; }
.pco__switch-opt:last-of-type { border-radius: 0 6px 6px 0; }
.pco__switch-opt--on { background: #141414; border-color: #141414; color: #fff; cursor: default; }

/* Huidig: zwarte kop, daaronder in een kader de strook van de foto met de kortingsbadge en de
   prijsregels van de dealkaart van het redesign. */
.pco__current { display: block; flex: none; width: 320px; color: inherit; text-decoration: none; border: 1px solid #E5E5E5; border-radius: 6px; overflow: hidden; }
.pco__current:hover { border-color: #141414; }
.pco__current-head { display: block; padding: 10px 14px; background: #141414; color: #fff; font-size: 14px; font-weight: 600; }
/* De grijze ondergrond is te zien in de scheur tussen de fotostrook en de prijsregels. */
.pco__current-body { display: block; background: #E9E5DE; }
.pco__current-gap {
  display: flex; align-items: center; justify-content: center; height: 30px; margin: -3px 0;
  font-size: 26px; line-height: 1; font-weight: 700; letter-spacing: 6px; color: #6B6B6B;
}
.pco__current-photo {
  position: relative; display: block; height: 78px; background: #D9D4CB; overflow: hidden;
  /* Gescheurde onderrand (zigzag). */
  clip-path: polygon(0 0, 100% 0, 100.0% calc(100% - 6px), 96.3% calc(100% - 0px), 92.59% calc(100% - 6px), 88.89% calc(100% - 0px), 85.19% calc(100% - 6px), 81.48% calc(100% - 0px), 77.78% calc(100% - 6px), 74.07% calc(100% - 0px), 70.37% calc(100% - 6px), 66.67% calc(100% - 0px), 62.96% calc(100% - 6px), 59.26% calc(100% - 0px), 55.56% calc(100% - 6px), 51.85% calc(100% - 0px), 48.15% calc(100% - 6px), 44.44% calc(100% - 0px), 40.74% calc(100% - 6px), 37.04% calc(100% - 0px), 33.33% calc(100% - 6px), 29.63% calc(100% - 0px), 25.93% calc(100% - 6px), 22.22% calc(100% - 0px), 18.52% calc(100% - 6px), 14.81% calc(100% - 0px), 11.11% calc(100% - 6px), 7.41% calc(100% - 0px), 3.7% calc(100% - 6px), 0.0% calc(100% - 0px));
}
.pco__current-photo img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
/* De kortingsbadge van de dealkaart: schuine zwarte vorm, witte tekst. */
.pco__current-badge {
  position: absolute; top: 14px; left: 14px; width: 60px; height: 43px; box-sizing: border-box;
  display: inline-flex; align-items: center; justify-content: center; padding: 0 13px 0 6px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23141414'/%3E%3C/svg%3E") center / contain no-repeat;
  color: #fff; font-family: var(--font-heading, inherit); font-size: 15px; font-weight: 700; letter-spacing: 0.5px;
}
.pco__current-price {
  display: flex; flex-direction: column; gap: 3px; padding: 16px 14px 12px; background: #fff;
  /* Gescheurde bovenrand (zigzag). */
  clip-path: polygon(0.0% 0px, 3.7% 6px, 7.41% 0px, 11.11% 6px, 14.81% 0px, 18.52% 6px, 22.22% 0px, 25.93% 6px, 29.63% 0px, 33.33% 6px, 37.04% 0px, 40.74% 6px, 44.44% 0px, 48.15% 6px, 51.85% 0px, 55.56% 6px, 59.26% 0px, 62.96% 6px, 66.67% 0px, 70.37% 6px, 74.07% 0px, 77.78% 6px, 81.48% 0px, 85.19% 6px, 88.89% 0px, 92.59% 6px, 96.3% 0px, 100.0% 6px, 100% 100%, 0 100%);
}
.pco__current-meta { font-size: 13px; font-weight: 700; color: var(--color-text-primary, #141414); }
.pco__current-line { display: inline-flex; align-items: baseline; gap: 6px; }
.pco__current-line :deep(.price-info) { align-self: center; }
.pco__current-line strong { font-family: var(--font-heading, inherit); font-size: 22px; font-weight: 700; }
.pco__current-line s { font-size: 13px; color: var(--color-error, #D93025); }
.pco__current-from { font-size: 13px; font-style: italic; color: #777; }

.pco__scroll { overflow-x: auto; margin: 0 -24px; padding: 0 24px; }
.pco__table { width: 100%; max-width: 1180px; min-width: 900px; border-collapse: collapse; table-layout: fixed; }
.pco__table th, .pco__table td { border: 1px solid #E5E5E5; vertical-align: top; text-align: left; }
.pco__corner { width: 260px; border-top-color: transparent !important; border-left-color: transparent !important; }
.pco__group { padding: 10px 14px; background: #141414; color: #fff; font-size: 14px; font-weight: 600; }
.pco__group + .pco__group { border-left: 3px solid #fff; }
.pco__col { padding: 10px 14px; background: #141414; color: #fff; font-size: 14px; font-weight: 600; }
.pco__col .pco__code { background: #fff; color: #141414; }
.pco__col .pco__row-help, .pco__col .pco__risk { color: rgba(255, 255, 255, 0.75); }
.pco__col .pco__risk strong { color: #fff; }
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
  position: relative; display: block; height: 100%; min-height: 92px; box-sizing: border-box; padding: 12px 8px 14px 14px;
  color: inherit; text-decoration: none; outline: 2px solid transparent; outline-offset: -2px;
  transition: background var(--transition-fast, 120ms ease), outline-color var(--transition-fast, 120ms ease);
}
.pco__cell:hover { background: #FAF8F5; outline-color: #141414; }
/* Handgeschreven notitie voor het team: welke cellen in het eerste A/B-testvoorstel zitten. */
.pco__ab {
  position: absolute; right: 12px; bottom: 8px; transform: rotate(-3deg);
  font-family: 'Biro Script', 'Oooh Baby', cursive; font-size: 22px; line-height: 1; font-weight: 400; color: #141414; white-space: nowrap;
}
.pco__ab--head { position: static; float: right; transform: rotate(-2deg); color: #fff; font-size: 20px; }
/* Celcode rechtsboven; de eerste regel van het prijsblok houdt daar ruimte voor. */
.pco__cell-code { position: absolute; top: 12px; right: 10px; font-size: 11px; font-weight: 700; color: #B0B0B0; }
.pco__cell :deep(.pcp__meta) { padding-right: 26px; }
/* Meermarge door het afronden naar een charmprijs: een groen labeltje onder de rijnaam. */
.pco__row-margin {
  display: inline-block; margin-top: 8px; padding: 3px 8px; border-radius: 4px;
  background: #E3F7EE; color: #0B7A55; font-size: 11px; font-weight: 600; line-height: 1.3;
}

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
.pco__rules ul, .pco__rules ol { margin: 0; padding-left: 18px; }
.pco__psy li strong, .pco__rules li strong { color: #141414; }
.pco__note { margin: 8px 0 0; font-size: 14px; line-height: 1.5; color: #555; }
.pco__rules li { margin-bottom: 6px; font-size: 14px; line-height: 1.5; color: #555; }
</style>

<!-- De ballon van een i-tje hangt aan <body> (Teleport), dus dit is globaal. -->
<style>
.pco__tip { display: flex; flex-direction: column; gap: 8px; }
</style>
