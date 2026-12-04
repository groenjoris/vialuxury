<script setup lang="ts">
// Variant-switcher van het prototype Prijscommunicatie (niet voor de gast). Toont welke variant
// van de prijsweergave je bekijkt ("Huidig" of een celcode zoals "C4") en gaat bij een klik naar
// het overzicht (/prijscommunicatie), de tabel waarin je een andere variant kiest. Vier vormen
// (prop `mode`):
//  - 'margin' : desktop, de knop in de linkermarge onder "‹ startscherm" (in ProtoNav)
//  - 'burger' : mobiel, een oranje tweede hamburger links van het gewone menu (SiteHeader) of
//               in de voortgangsrij van de mobiele checkout; boven 800 px verborgen
//  - 'label'  : mobiel, passief variant-label onder het logo (welke variant kijk ik naar);
//               boven 800 px verborgen, daar zegt de knop in de marge het al
//  - 'inline' : klein knopje onder het logo, donker op licht (filterkolom van de kaart)
import { usePrijscommunicatieVariant } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'

const props = withDefaults(defineProps<{ mode?: 'margin' | 'burger' | 'label' | 'inline' }>(), { mode: 'margin' })
const clickable = computed(() => props.mode !== 'label')

const { label, setVariant } = usePrijscommunicatieVariant()
const route = useRoute()

// Deelbare link: ?prijs=<code> zet de variant.
watch(() => route.query.prijs, (id) => { if (typeof id === 'string') setVariant(id) }, { immediate: true })

// De knop kan in een link staan (logo): de klik blijft dan hier. Het label doet niets.
function onTrigger(e: Event) {
  if (!clickable.value) return
  e.preventDefault()
  e.stopPropagation()
  navigateTo('/prijscommunicatie')
}
</script>

<template>
  <span
    class="pc-switch"
    :class="`pc-switch--${mode}`"
    :role="clickable ? 'link' : undefined"
    :tabindex="clickable ? 0 : undefined"
    :aria-label="mode === 'burger' ? 'Prijscommunicatie: kies een variant' : undefined"
    :aria-hidden="clickable ? undefined : 'true'"
    :title="clickable ? 'Prototype: naar het overzicht van alle prijsvarianten' : undefined"
    @click="onTrigger"
    @keydown.enter="onTrigger"
  >
    <template v-if="mode === 'burger'">
      <span class="pc-switch__bar" /><span class="pc-switch__bar" /><span class="pc-switch__bar" />
    </template>
    <template v-else-if="mode === 'margin'">
      <span class="pc-switch__kicker">Prijsvariant</span>
      <span class="pc-switch__value">
        <span class="pc-switch__name">{{ label }}</span>
        <span class="pc-switch__change">wijzig</span>
      </span>
    </template>
    <template v-else>Prijsvariant: {{ label }}</template>
  </span>
</template>

<style scoped>
/* Gedeeld: de letter van de prototype-elementen. */
.pc-switch {
  font-family: var(--font-body, inherit); line-height: 1; font-weight: 600; white-space: nowrap;
  transition: color var(--transition-fast), border-color var(--transition-fast), background var(--transition-fast);
}

/* Desktop: knop in de linkermarge, onder "‹ startscherm". Twee regels zodat hij smal blijft. */
.pc-switch--margin {
  display: inline-flex; flex-direction: column; align-items: flex-start; gap: 4px; cursor: pointer;
  margin-top: 5px; padding: 6px 8px 7px; border-radius: 4px;
  color: #fff; background: rgba(20, 20, 20, 0.72); border: 1px solid rgba(255, 255, 255, 0.45);
}
.pc-switch--margin:hover, .pc-switch--margin:focus-visible { background: #141414; border-color: #fff; outline: none; }
.pc-switch__kicker { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255, 255, 255, 0.65); }
.pc-switch__value { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.pc-switch__name { font-weight: 700; }
.pc-switch__change { font-size: 11px; font-weight: 500; color: rgba(255, 255, 255, 0.65); text-decoration: underline; text-underline-offset: 2px; }

/* Mobiel: oranje tweede hamburger. */
.pc-switch.pc-switch--burger {
  flex: none; width: 42px; height: 42px; border-radius: 999px; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  background: var(--color-primary, #FB862C); border: 1px solid var(--color-primary, #FB862C);
}
.pc-switch.pc-switch--burger:hover { background: var(--color-primary-hover, #F56800); border-color: var(--color-primary-hover, #F56800); }
.pc-switch__bar { display: block; width: 18px; height: 2px; border-radius: 6px; background: #fff; }

/* Subtiele sticker onder het logo: passief label (mobiel) of klein knopje (kaart). */
.pc-switch--label, .pc-switch--inline {
  position: absolute; left: 0; top: 100%; margin-top: 4px;
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase;
  border-radius: 3px; padding: 2px 5px;
}
.pc-switch--label { pointer-events: none; font-size: 8px; padding: 1px 4px; margin-top: 1px; color: rgba(255, 255, 255, 0.5); border: 1px solid rgba(255, 255, 255, 0.22); }
.pc-switch--inline { z-index: 700; cursor: pointer; color: rgba(20, 20, 20, 0.6); border: 1px solid rgba(20, 20, 20, 0.25); }
.pc-switch--inline:hover, .pc-switch--inline:focus-visible { color: #141414; border-color: rgba(20, 20, 20, 0.6); outline: none; }

@media (min-width: 801px) {
  .pc-switch.pc-switch--burger, .pc-switch--label { display: none !important; }
}
</style>
