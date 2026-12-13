<script setup lang="ts">
// Prijscommunicatie — de gekozen varianten en de A/B-teststrategie (voorstel Joris, 2026-12-10; nog te
// checken bij Sven). Ronde 1: Huidig (A) tegen variant 4 (B) en variant 1 (C), alle drie in de vormgeving
// Plain. Ronde 2: de winnaar in de vormgeving Label. Elke kaart heeft zijn eigen, vaste instellingen
// (PrijscommunicatiePreset), los van de schakelaars op het overzicht. Een klik op een kaart zet de
// schakelaars op die instellingen en opent het prototype met die variant.
import { usePrijscommunicatieVariant, PRICE_CURRENT, PRICE_COLS } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'
import { mappedHotels } from '~/data/deals-mapper'
// Expliciet geïmporteerd: de kaarten hangen van dit blok af, dus het mag nooit als onbekend element eindigen.
import PcPreset from '~/components-prijscommunicatie/global/Preset.vue'
import { pickPrimaryDeal } from '~/utils-prijscommunicatie/primaryDeal'

useHead({ title: 'Prijscommunicatie — gekozen varianten' })

const v = usePrijscommunicatieVariant()
const { fmtEuro } = usePrijscommunicatiePricing()

// Hetzelfde voorbeeld als op het overzicht: Hotel Des Indes, 2 nachten, arrangement €329, los boeken €597.
const NIGHTS = 2
const EXAMPLE = { base: 329, original: 597, nights: NIGHTS, persons: 2 }
const exampleHotel = mappedHotels.find(h => /des.indes/i.test(h.name)) ?? mappedHotels[0]
const exampleSource = [...exampleHotel.deals]
  .filter(d => d.nights === NIGHTS)
  .sort((x, y) => Math.abs(x.basePrice - 329) - Math.abs(y.basePrice - 329))[0] ?? pickPrimaryDeal(exampleHotel.deals)
const exampleDeal = {
  ...exampleSource,
  nights: NIGHTS,
  basePrice: EXAMPLE.base,
  originalPrice: EXAMPLE.original,
  discountPercentage: Math.round((1 - EXAMPLE.base / EXAMPLE.original) * 100),
}

// Prijsverzachters: in alle rondes gelijk.
const SOFTENERS = { nudge: 2, euro: true, charm: false, member: false, points: false, flexGroup: false, allInWord: false }
// Vormgeving ronde 1: Plain.
// Alles staat vast, ook wat hier niet zichtbaar meedoet: geen enkele schakelaar van het overzicht mag deze pagina raken.
const FIXED = { ...SOFTENERS, priceFor: false, withOa: false, compactPrice: false, compact: false, dealFirst: false, asterisk: true, labelColor: 0, blockColor: 1, headColor: 0, stickerColor: 0, allIncl: false, discountCard: false, labelPriceSmall: false, pctStyle: 'badge', plain: false, calcOnline: false }
const PLAIN = { ...FIXED, priceLabel: 0, arrColor: 0 }
// Vormgeving ronde 2: Label, positie Midden.
// De nieuwe vormgeving: het prijslabel in beige. Het alternatief is hetzelfde met een zwart prijslabel.
const LABEL = { ...FIXED, priceLabel: 2, arrColor: 2, labelColor: 1 }
const LABEL_BLACK = { ...LABEL, labelColor: 0 }
type Settings = typeof PLAIN | typeof LABEL

type Risk = 'ok' | 'mid' | 'high'
const RISK_LABEL: Record<Risk, string> = { ok: 'Veilig', mid: 'Verdedigbaar', high: 'Risico' }
// Dezelfde toelichting als op het overzicht.
const RISK: Record<string, { level: Risk; why: string }> = {
  D: { level: 'ok', why: 'Alle kosten zitten in de prijs.' },
  I: { level: 'mid', why: 'Het totaal met alle kosten staat direct onder de prijs, dus de gast hoeft niet te rekenen. Maar het grote bedrag is de prijs per persoon zonder servicekosten en belasting: de helft van het totaal is hoger. Dat het om 2 personen gaat staat alleen in het i-tje. Laat dit toetsen.' },
}
const titleOf = (code: string) => {
  const col = PRICE_COLS.find(c => c.code === code)!
  return `${col.group}, ${col.title.toLowerCase()}`
}
// Zonder charmprijs is er geen meermarge; de regel staat er alleen als de charmprijs aan zou staan.
const marginOf = (code: string) => (SOFTENERS.charm ? quoteFor(`${code}1`, EXAMPLE, { charm: true, member: false }).charmMargin : 0)

interface Card { key: string; ab: string; name: string; variant: string; code: string; look: string; settings: Settings }
const card = (ab: string, code: string, look: 'Plain' | 'Label'): Card => ({
  key: `${ab}-${look}`,
  ab,
  code,
  name: code ? titleOf(code) : 'Huidig',
  variant: code ? `${code}2` : PRICE_CURRENT,
  look: code ? look : '',
  settings: look === 'Label' ? LABEL : PLAIN,
})
const round1 = [card('A', '', 'Plain'), card('B', 'I', 'Plain'), card('C', 'D', 'Plain')]
// Ronde 2 is per scenario een nieuwe test met eigen letters: A is wat er al stond, B (en C) de nieuwe vormgeving.
const r2 = (ab: string, label: string, code: string, look: 'Plain' | 'Label') => ({ ...card(ab, code, look), key: `${ab}-${label}`, label, alt: false })
// Het alternatief staat rechts naast B, iets los van de test zelf.
const alt = (label: string, code: string) => ({ ...r2('B', label, code, 'Label'), key: `alt-${code}`, ab: 'B alt', settings: LABEL_BLACK, alt: true })
const round2 = [
  { when: 'Als "prijs per persoon" wint', text: 'Een A/B-test: de prijs per persoon in de huidige vormgeving tegen dezelfde prijs in de nieuwe vormgeving, met het prijslabel.', cards: [r2('A', 'Prijs per persoon, huidige vormgeving', 'I', 'Plain'), r2('B', 'Prijs per persoon, nieuwe vormgeving', 'I', 'Label'), alt('Alternatief: zwart prijslabel', 'I')] },
  { when: 'Als "totaalprijs" wint', text: 'Een A/B-test: de totaalprijs in de huidige vormgeving tegen dezelfde prijs in de nieuwe vormgeving, met het prijslabel.', cards: [r2('A', 'Totaalprijs, huidige vormgeving', 'D', 'Plain'), r2('B', 'Totaalprijs, nieuwe vormgeving', 'D', 'Label'), alt('Alternatief: zwart prijslabel', 'D')] },
  { when: 'Als "huidig" wint', text: 'Dan weten we nog niet of het aan de prijsvorm lag of aan de drukte van de kaart. We doen daarom opnieuw een A/B/C-test: huidig tegen de twee nieuwe prijsvormen, nu allebei in de nieuwe vormgeving.', cards: [r2('A', 'Huidig', '', 'Plain'), r2('B', 'Prijs per persoon, nieuwe vormgeving', 'I', 'Label'), r2('C', 'Totaalprijs, nieuwe vormgeving', 'D', 'Label')] },
]

// Een klik op een kaart: de schakelaars op de instellingen van die kaart, en dan het prototype in.
function open(e: MouseEvent, c: Card) {
  if ((e.target as HTMLElement).closest('.price-info, .deal-card-v2__favorite, .deal-card-v2__carousel-nav')) return
  e.preventDefault()
  e.stopPropagation()
  const s = c.settings as Record<string, unknown>
  v.setNudge(SOFTENERS.nudge)
  v.setEuro(SOFTENERS.euro)
  v.setCharm(SOFTENERS.charm)
  v.setMember(SOFTENERS.member)
  v.setPoints(SOFTENERS.points)
  v.setFlexGroup(SOFTENERS.flexGroup)
  v.setAllInWord(SOFTENERS.allInWord)
  v.setPriceLabel(s.priceLabel as number)
  v.setArrColor(s.arrColor as number)
  v.setWithOa(false)
  v.setCompact(false)
  v.setDealFirst(false)
  if ('priceFor' in s) { v.setPriceFor(false); v.setCompactPrice(false) }
  if ('labelColor' in s) { v.setLabelColor(s.labelColor as number); v.setAsterisk(true) }
  navigateTo(`/prijscommunicatie/home?prijs=${c.variant}`)
}
</script>

<template>
  <div class="pcg">
    <header class="pcg__bar">
      <a class="pcg__back" href="/">‹ startscherm</a>
      <img class="pcg__logo" src="/images/logo-vialuxury-horizontal.svg" alt="ViaLuxury" />
      <NuxtLink class="pcg__back pcg__back--right" to="/prijscommunicatie">Overzicht varianten ›</NuxtLink>
    </header>

    <main class="pcg__main">
      <h1 class="pcg__title">Gekozen varianten</h1>
      <p class="pcg__lead">Dit is een voorstel om de huidige, non-compliant prijscommunicatie te vervangen door iets wat net zo goed of beter converteert. Op deze pagina zie je de varianten die we gekozen hebben voor de eerste twee testrondes. Voor een overzicht van alle varianten, <NuxtLink class="pcg__link" to="/prijscommunicatie">klik hier</NuxtLink>.</p>

      <section class="pcg__round">
        <h2 class="pcg__h2"><span class="pcg__nr">Ronde 1</span>Welke prijsvorm werkt het best?</h2>
        <p class="pcg__p">Een A/B/C-test: de huidige prijsweergave (A) tegen twee nieuwe (B en C). De vormgeving van de nieuwe kaarten blijft dichtbij de huidige.</p>
        <div class="pcg__grid">
          <section v-for="c in round1" :key="c.key" class="pcg__item">
            <header class="pcg__desc">
              <h3 class="pcg__desc-title"><span class="pcg__code">{{ c.ab }}</span>{{ c.ab }}-variant: {{ c.name }}</h3>
              <p v-if="!c.code" class="pcg__desc-text">{{ 'De prijsweergave van het redesign: totaalprijs zonder kosten, de doorgestreepte prijs ernaast en de kortingsbadge op de foto.' }}</p>
              <p v-if="RISK[c.code]" class="pcg__risk" :class="`pcg__risk--${RISK[c.code]!.level}`">
                <span class="pcg__risk-dot" aria-hidden="true" /><strong>{{ RISK_LABEL[RISK[c.code]!.level] }}.</strong> {{ RISK[c.code]!.why }}
              </p>
              <span v-if="c.code && marginOf(c.code) > 0" class="pcg__margin">+ {{ fmtEuro(marginOf(c.code)) }} marge door afronden</span>
            </header>
            <div class="pcg__card" :title="`Open het prototype met de ${c.ab}-variant`" @click.capture="open($event, c)">
              <PcPreset :settings="c.settings">
                <PrijscommunicatieDealCard :hotel="exampleHotel" :deal="exampleDeal" :pc-variant="c.variant" grid-mode hide-bar ignore-arrival />
              </PcPreset>
            </div>
          </section>
        </div>

        <div class="pcg__why">
          <h3 class="pcg__h3">Waarom zo</h3>
          <p class="pcg__p">We veranderen in ronde 1 zo min mogelijk aan de vormgeving. Valt het resultaat tegen, dan ligt dat aan de prijsweergave en niet aan iets anders, zoals waar de aandacht naartoe gaat.</p>
        </div>
      </section>

      <section class="pcg__round">
        <h2 class="pcg__h2"><span class="pcg__nr">Ronde 2</span>Werkt de winnaar beter in de nieuwe vormgeving?</h2>
        <p class="pcg__p">De winnaar van ronde 1 in de huidige vormgeving tegen dezelfde prijs in de nieuwe vormgeving, met het prijslabel. In ronde 2 verandert alleen de dealkaart; alle stappen daarna blijven gelijk.</p>

        <div v-for="s in round2" :key="s.when" class="pcg__case">
          <h3 class="pcg__h3 pcg__h3--case">{{ s.when }}</h3>
          <p class="pcg__p">{{ s.text }}</p>
          <div class="pcg__grid">
            <section v-for="c in s.cards" :key="c.key" class="pcg__item" :class="{ 'pcg__item--alt': c.alt }">
              <header class="pcg__desc">
                <h4 class="pcg__desc-title pcg__desc-title--small"><span class="pcg__code">{{ c.ab }}</span>{{ c.label }}</h4>
              </header>
              <div class="pcg__card" :title="`Open het prototype met de ${c.ab}-variant`" @click.capture="open($event, c)">
                <PcPreset :settings="c.settings">
                  <PrijscommunicatieDealCard :hotel="exampleHotel" :deal="exampleDeal" :pc-variant="c.variant" grid-mode hide-bar ignore-arrival />
                </PcPreset>
              </div>
            </section>
          </div>
        </div>

        <div class="pcg__why">
          <h3 class="pcg__h3">Waarom vinden we de nieuwe vormgeving beter?</h3>
          <p class="pcg__p">Het oogt minder druk, het is meer on-brand en de onderdelen van het kaartje zijn visueel beter van elkaar te onderscheiden.</p>
        </div>
      </section>

      <section class="pcg__round">
        <h2 class="pcg__h2"><span class="pcg__nr">Daarna</span>Prijsverzachters die we nu nog niet gebruiken</h2>
        <p class="pcg__p">Als de eerste twee rondes goed zijn gegaan, zijn dit de interessante tests voor daarna. In ronde 1 en 2 staan ze allemaal uit.</p>
        <ul class="pcg__list">
          <li><strong>Charmprijs:</strong> prijzen naar boven afronden op een bedrag dat op een 9 eindigt.</li>
          <li><strong>Ledenkorting:</strong> de ledenprijs met de hogere niet-ledenprijs doorgestreept ervoor.</li>
          <li><strong>ViaLuxury punten:</strong> "+ ontvang 30 ViaLuxury punten" bij de prijs.</li>
          <li><strong>Besparing als bedrag:</strong> "Je bespaart gemiddeld €x!" in plaats van het percentage.</li>
          <li><strong>Prijs zonder euroteken.</strong></li>
          <li><strong>Flexibel reisgezelschap:</strong> ook 1 en 3 personen, dus zonder "minimaal 2 personen".</li>
        </ul>
      </section>
    </main>
  </div>
</template>

<style scoped>
.pcg { min-height: 100vh; background: #fff; color: #141414; font-family: var(--font-body, inherit); }
.pcg__bar { display: flex; align-items: center; gap: 24px; padding: 14px 24px; background: #141414; }
.pcg__back { font-size: 9px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255, 255, 255, 0.6); text-decoration: none; }
.pcg__back:hover { color: #fff; text-decoration: underline; text-underline-offset: 2px; }
.pcg__back--right { margin-left: auto; }
.pcg__logo { height: 18px; width: auto; }
.pcg__main { max-width: 1480px; margin: 0 auto; padding: 32px 24px 64px; }
.pcg__title { margin: 0 0 6px; font-family: var(--font-heading, inherit); font-size: 32px; line-height: 1.15; font-weight: 600; }
.pcg__lead { max-width: 900px; margin: 0; font-size: 16px; line-height: 1.5; color: #555; }
.pcg__link { color: var(--color-primary, #FB862C); text-decoration: underline; text-underline-offset: 2px; }
.pcg__why { margin-top: 32px; }
.pcg__why .pcg__p { margin-bottom: 0; }
.pcg__round { margin-top: 40px; padding-top: 28px; border-top: 1px solid #E5E5E5; }
.pcg__h2 { margin: 0 0 8px; font-family: var(--font-heading, inherit); font-size: 24px; line-height: 1.25; font-weight: 600; }
.pcg__nr { display: inline-block; margin-right: 12px; padding: 4px 9px; border-radius: 4px; background: #141414; color: #fff; font-family: var(--font-body, inherit); font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; vertical-align: 4px; }
.pcg__h3 { margin: 0 0 6px; font-family: var(--font-heading, inherit); font-size: 18px; line-height: 1.3; font-weight: 600; }
.pcg__h3--case { font-size: 20px; }
.pcg__p { margin: 0 0 20px; max-width: 760px; font-size: 14px; line-height: 1.5; color: #555; }
.pcg__case { margin-top: 28px; }
/* Kaarten zo breed als op de site (368 px), met de toelichting erboven; de toelichtingen van één rij zijn even hoog. */
.pcg__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 368px)); gap: 40px 28px; }
.pcg__item { display: grid; grid-template-rows: subgrid; grid-row: span 2; gap: 12px; min-width: 0; }
/* Het alternatief hoort niet bij de test zelf: iets naar rechts, met een lijntje ervoor. */
.pcg__item--alt { position: relative; left: 48px; }
.pcg__item--alt::before { content: ''; position: absolute; left: -38px; top: 0; bottom: 0; border-left: 1px dashed #D9D9D9; }
.pcg__desc { min-width: 0; }
.pcg__desc-title { margin: 0; font-family: var(--font-heading, inherit); font-size: 18px; line-height: 1.3; font-weight: 600; }
.pcg__desc-title--small { font-size: 16px; }
.pcg__desc-text { margin: 6px 0 0; font-size: 12px; line-height: 1.4; color: #555; }
.pcg__code { display: inline-grid; place-items: center; min-width: 22px; height: 22px; margin-right: 8px; padding: 0 4px; border-radius: 4px; background: #141414; color: #fff; font-family: var(--font-body, inherit); font-size: 12px; font-weight: 700; line-height: 1; vertical-align: 2px; }
.pcg__risk { display: block; margin: 6px 0 0; font-size: 12px; line-height: 1.4; color: #555; }
.pcg__risk strong { color: #141414; font-weight: 600; }
.pcg__risk-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; vertical-align: 1px; }
.pcg__risk--ok .pcg__risk-dot { background: #27C88D; }
.pcg__risk--mid .pcg__risk-dot { background: #F2A900; }
.pcg__risk--high .pcg__risk-dot { background: #D93025; }
.pcg__margin { display: inline-block; margin-top: 8px; padding: 3px 8px; border-radius: 4px; background: #E8F5E9; color: #1B7F5A; font-size: 11px; font-weight: 600; }
.pcg__card { cursor: pointer; min-width: 0; }
.pcg__card :deep(.deal-card-v2) { height: 100%; }
.pcg__cols { display: grid; grid-template-columns: repeat(3, minmax(0, 368px)); gap: 24px 28px; margin-top: 32px; }
.pcg__cols .pcg__p { margin-bottom: 0; }
.pcg__list { margin: 0; padding-left: 18px; }
.pcg__list li { margin-bottom: 4px; font-size: 14px; line-height: 1.5; color: #555; }
.pcg__list strong { color: #141414; font-weight: 600; }
@media (max-width: 1100px) { .pcg__item--alt { left: 0; } .pcg__item--alt::before { display: none; } }
@media (max-width: 1100px) { .pcg__grid, .pcg__cols { grid-template-columns: repeat(2, minmax(0, 368px)); } }
@media (max-width: 720px) { .pcg__grid, .pcg__cols { grid-template-columns: minmax(0, 368px); } }
</style>
