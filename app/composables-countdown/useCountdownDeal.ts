/** Countdown-prototype: de actie op het uitgelichte arrangement loopt tot het einde van de dag.
 *  Eén gedeelde composable, zodat de kaart op de homepage en de arrangementpagina precies
 *  dezelfde klok laten zien. */
import { computed, onMounted, onUnmounted, ref } from 'vue'

/** Het uitgelichte arrangement: het culinaire verblijf van Hotel Des Indes. */
export const COUNTDOWN_DEAL_SLUG = /des-indes.*culinair-verblijf/i

export function isCountdownDeal(slug?: string | null) {
  return !!slug && COUNTDOWN_DEAL_SLUG.test(slug)
}

/** Aflopende klok tot vanavond 23:59:59. `label` is leeg tot de component gemonteerd is, zodat
 *  de server geen tijd rendert die een seconde later al niet meer klopt (hydration mismatch). */
export function useCountdownDeal() {
  const rest = ref(0)
  const actief = ref(false)
  let timer: ReturnType<typeof setInterval> | null = null

  function eindeVanDeDag() {
    const d = new Date()
    d.setHours(23, 59, 59, 999)
    return d.getTime()
  }

  function tik() {
    rest.value = Math.max(0, Math.floor((eindeVanDeDag() - Date.now()) / 1000))
  }

  onMounted(() => {
    tik()
    actief.value = true
    timer = setInterval(tik, 1000)
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  const label = computed(() => {
    if (!actief.value) return ''
    const u = Math.floor(rest.value / 3600)
    const m = Math.floor((rest.value % 3600) / 60)
    const s = rest.value % 60
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${pad(u)}:${pad(m)}:${pad(s)}`
  })

  return { label, rest, actief }
}
