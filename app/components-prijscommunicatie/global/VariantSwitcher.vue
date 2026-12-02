<script setup lang="ts">
// Variant-switcher van het prototype Prijscommunicatie (niet voor de gast). Het subtiele
// variant-label onder het logo is hier zelf het knopje: "Prijscommunicatie: Huidig". Een klik
// opent een overlay met alle varianten; een variant kiezen laadt hem direct en sluit de overlay
// (selecteren is sluiten). Op mobiel is het alleen een label, zoals alle prototype-schakelaars.
// Staat ín de logo-link (SiteHeader, CheckoutTopNav, CheckoutMobileHeader) en houdt de klik
// daarom zelf tegen; de overlay hangt aan <body>.
import { usePrijscommunicatieVariant } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'

defineProps<{
  /** Op een lichte achtergrond (filterkolom van de kaart): donkere letters. */
  light?: boolean
}>()

const { variants, variant, current, setVariant } = usePrijscommunicatieVariant()
const route = useRoute()
const open = ref(false)

// Deelbare link: ?prijs=<id> zet de variant.
watch(() => route.query.prijs, (id) => { if (typeof id === 'string') setVariant(id) }, { immediate: true })

function choose(id: string) {
  setVariant(id)
  open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
watch(open, (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
})
onBeforeUnmount(() => { if (import.meta.client) window.removeEventListener('keydown', onKey) })
</script>

<template>
  <span
    class="pc-switch"
    :class="{ 'pc-switch--light': light }"
    role="button"
    tabindex="0"
    aria-haspopup="dialog"
    title="Prototype: kies een variant van de prijsweergave"
    @click.prevent.stop="open = true"
    @keydown.enter.prevent.stop="open = true"
    @keydown.space.prevent.stop="open = true"
  >
    Prijscommunicatie: {{ current.name }}
    <svg class="pc-switch__chev" width="7" height="7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 9l7 7 7-7" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <Teleport to="body">
      <div v-if="open" class="pc-overlay" @click.self="open = false">
        <div class="pc-overlay__panel" role="dialog" aria-modal="true" aria-label="Prijscommunicatie: kies een variant">
          <div class="pc-overlay__head">
            <h2 class="pc-overlay__title">Prijscommunicatie</h2>
            <button type="button" class="pc-overlay__close" aria-label="Sluiten" @click="open = false">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </div>
          <ul class="pc-overlay__list">
            <li v-for="(v, i) in variants" :key="v.id">
              <button
                type="button"
                class="pc-overlay__item"
                :class="{ 'pc-overlay__item--on': v.id === variant }"
                :aria-current="v.id === variant ? 'true' : undefined"
                @click="choose(v.id)"
              >
                <span class="pc-overlay__nr">{{ i + 1 }}</span>
                <span class="pc-overlay__text">
                  <span class="pc-overlay__name">{{ v.name }}</span>
                  <span class="pc-overlay__desc">{{ v.description }}</span>
                </span>
                <svg v-if="v.id === variant" class="pc-overlay__check" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </Teleport>
  </span>
</template>

<style scoped>
/* Zelfde subtiele sticker als het variant-label van de andere prototypes, maar klikbaar. */
.pc-switch {
  position: absolute; left: 0; top: 100%; margin-top: 4px; z-index: 700;
  display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
  font-family: var(--font-body, inherit); font-size: 9px; line-height: 1; font-weight: 600;
  letter-spacing: 0.14em; text-transform: uppercase; white-space: nowrap;
  color: rgba(255, 255, 255, 0.6); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 3px; padding: 2px 5px;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}
.pc-switch:hover, .pc-switch:focus-visible { color: #fff; border-color: rgba(255, 255, 255, 0.7); outline: none; }
.pc-switch--light { color: rgba(20, 20, 20, 0.6); border-color: rgba(20, 20, 20, 0.25); }
.pc-switch--light:hover, .pc-switch--light:focus-visible { color: #141414; border-color: rgba(20, 20, 20, 0.6); }
/* Mobiel: alleen een label, geen schakelaar. */
@media (max-width: 800px) {
  .pc-switch { pointer-events: none; font-size: 8px; padding: 1px 4px; margin-top: 1px; }
  .pc-switch__chev { display: none; }
}

.pc-overlay {
  position: fixed; inset: 0; z-index: 10000;
  display: flex; align-items: flex-start; justify-content: center; padding: 96px 16px 16px;
  background: rgba(20, 20, 20, 0.55);
}
.pc-overlay__panel {
  width: 100%; max-width: 480px; max-height: calc(100vh - 128px); overflow-y: auto;
  background: #fff; color: #141414; border-radius: 8px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);
  font-family: var(--font-body, inherit); text-transform: none; letter-spacing: 0; white-space: normal;
}
.pc-overlay__head { display: flex; align-items: center; justify-content: space-between; padding: 20px 20px 12px 24px; }
.pc-overlay__title { margin: 0; font-family: var(--font-heading, inherit); font-size: 22px; line-height: 1.2; font-weight: 600; color: #141414; }
.pc-overlay__close {
  appearance: none; border: 0; background: transparent; cursor: pointer; color: #141414;
  width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%;
}
.pc-overlay__close:hover { background: #F4F1EC; }
.pc-overlay__list { list-style: none; margin: 0; padding: 0 12px 12px; }
.pc-overlay__item {
  appearance: none; width: 100%; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer;
  padding: 12px; border: 0; border-radius: 6px; background: transparent; color: #141414; font: inherit;
}
.pc-overlay__item:hover { background: #F4F1EC; }
.pc-overlay__item--on, .pc-overlay__item--on:hover { background: #F4F1EC; cursor: default; }
.pc-overlay__nr {
  flex: none; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%;
  border: 1px solid #D9D9D9; font-size: 12px; line-height: 1; font-weight: 600;
}
.pc-overlay__item--on .pc-overlay__nr { background: #141414; border-color: #141414; color: #fff; }
.pc-overlay__text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.pc-overlay__name { font-size: 16px; line-height: 1.3; font-weight: 600; }
.pc-overlay__desc { font-size: 14px; line-height: 1.4; color: #6B6B6B; }
.pc-overlay__check { flex: none; }
</style>
