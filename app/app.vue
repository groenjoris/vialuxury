<template>
  <NuxtPage />
</template>

<script setup lang="ts">
import { useLocaleStore } from '~/stores/locale'
import { useHomeVariant } from '~/composables/useHomeVariant'

const localeStore = useLocaleStore()

useHead({
  htmlAttrs: {
    lang: computed(() => localeStore.locale),
  },
})

// User-test partner co-branding + cross-tab arrival-date carry: pick up
// sessionStorage on mount and read URL query params (`?partner=nu`,
// `?checkin=YYYY-MM-DD`) so a new tab opened from a search-card link
// (target=_blank, where Chrome may not clone sessionStorage) still lands
// on the right month with the right date selected.
const route = useRoute()
const { restore, set } = usePartner()
const {
  restoreSearchSession, setArrivalDate, arrivalDate,
  setSearchGroup, persons: globalPersons, rooms: globalRooms,
} = useSearchState()
// Northstar mirror — separate restore so reloading on /northstar/* keeps
// its own filter state (independent localStorage namespace).
const { restore: restoreNs } = useNorthstarPartner()
const { restoreSearchSession: restoreSearchSessionNs } = useNorthstarSearchState()
// First Release mirror — its own localStorage namespace. Without this the
// First Release search query (destination/date/duration/persons) is lost on
// every full reload / fresh entry / new-tab deal link.
const { restoreSearchSession: restoreSearchSessionFr } = useFirstReleaseSearchState()
// First Release mobile home/nav layout variant (1–4) — restored from
// localStorage so the picked layout persists across pages + reloads.
const { restoreHomeLayoutVariant } = useFirstReleaseHomeVariant()
// Second Release mirror — full independent copy of First Release with its
// own localStorage namespace + partner state.
const { restore: restoreSr, set: setSr } = useSecondReleasePartner()
const { restoreSearchSession: restoreSearchSessionSr } = useSecondReleaseSearchState()
const { restoreHomeLayoutVariant: restoreHomeLayoutVariantSr } = useSecondReleaseHomeVariant()
// Multi Hotel Trip mirror — namespaced copy of First Release (kept in sync
// via scripts/sync-r1-to-mht.sh) with its own localStorage namespace.
const { restore: restoreMht, set: setMht } = useMultiHotelTripPartner()
const { restoreSearchSession: restoreSearchSessionMht } = useMultiHotelTripSearchState()
const { restoreHomeLayoutVariant: restoreHomeLayoutVariantMht } = useMultiHotelTripHomeVariant()
// MVP 12-11-2026 — losstaande kopie van MHT met een eigen localStorage-namespace.
const { restore: restoreMvp, set: setMvp } = useMvpTripPartner()
const { restoreSearchSession: restoreSearchSessionMvp } = useMvpTripSearchState()
const { restoreHomeLayoutVariant: restoreHomeLayoutVariantMvp } = useMvpTripHomeVariant()
// Prijscommunicatie — losstaande kopie van R1 met een eigen localStorage-namespace.
const { restoreSearchSession: restoreSearchSessionPc } = usePrijscommunicatieSearchState()
const { restoreHomeLayoutVariant: restoreHomeLayoutVariantPc } = usePrijscommunicatieHomeVariant()
// Homepage variant ('1' / '2' / '3' / '4') — restored from URL first,
// then localStorage. The active variant is also reflected on <body> as
// `vl-variant-2` etc., so global CSS (e.g. variant-2.css) can re-style
// shared components (DealCard, etc.) consistently across all pages.
const { restoreHomeVariant, homeVariant } = useHomeVariant()

function applyCheckinFromUrl(val: unknown) {
  if (typeof val !== 'string') return
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return
  if (val !== arrivalDate.value) setArrivalDate(val)
}

function applyGroupFromUrl(p: unknown, r: unknown) {
  const personsNum = typeof p === 'string' ? Number(p) : NaN
  const roomsNum = typeof r === 'string' ? Number(r) : NaN
  if (!Number.isFinite(personsNum) || personsNum <= 0) return
  const finalRooms = Number.isFinite(roomsNum) && roomsNum > 0 ? roomsNum : globalRooms.value
  if (personsNum !== globalPersons.value || finalRooms !== globalRooms.value) {
    setSearchGroup(personsNum, finalRooms)
  }
}

onMounted(() => {
  restore()
  restoreSearchSession()
  restoreNs()
  restoreSearchSessionNs()
  restoreSearchSessionFr()
  restoreHomeLayoutVariant()
  restoreSr()
  restoreSearchSessionSr()
  restoreHomeLayoutVariantSr()
  restoreMht()
  restoreSearchSessionMht()
  restoreHomeLayoutVariantMht()
  restoreMvp()
  restoreSearchSessionMvp()
  restoreHomeLayoutVariantMvp()
  restoreSearchSessionPc()
  restoreHomeLayoutVariantPc()
  restoreHomeVariant(route.path)
  const p = route.query.partner
  if (p === 'nu') { set('nu'); setSr('nu'); setMht('nu'); setMvp('nu') }
  applyCheckinFromUrl(route.query.checkin)
  applyGroupFromUrl(route.query.persons, route.query.rooms)
})
// Re-evaluate variant when the user navigates between /home and /home-v2.
watch(() => route.path, (p) => restoreHomeVariant(p))

// Reflect the active variant on <body> so global CSS rules can target
// it (e.g. variant-2.css restyles deal cards everywhere when v2 is
// active). Re-runs whenever the active variant changes.
watch(homeVariant, (v) => {
  if (!import.meta.client) return
  const body = document.body
  body.classList.remove('vl-variant-1', 'vl-variant-2', 'vl-variant-3', 'vl-variant-4', 'vl-variant-5', 'vl-variant-hf')
  body.classList.add(`vl-variant-${v}`)
}, { immediate: true })

// Reflect which prototype ("Redesign" = First Release, "Variable Travel
// Group" = Second Release) is active on <body>, so global CSS can retint
// shared tokens (e.g. the primary-button color in variables.css) inside
// those two prototypes only — Huisstijl, Northstar and the plain marketing
// pages keep the original brand orange untouched.
const releaseScope = computed(() => {
  if (route.path.startsWith('/first-release')) return 'first'
  if (route.path.startsWith('/second-release')) return 'second'
  if (route.path.startsWith('/multi-hotel-trip')) return 'mht'
  if (route.path.startsWith('/mvp-trip')) return 'mvp'
  if (route.path.startsWith('/prijscommunicatie')) return 'pc'
  return null
})
// Set via useHead, NOT a client-side watch: the class has to be in the
// server-rendered <body> or the first paint uses the :root defaults (old
// #E97132 orange, 12px radii, old green) and only snaps to the prototype
// values once hydration runs — a full flash of the pre-redesign styling on
// every page load.
useHead({
  bodyAttrs: {
    class: computed(() => (releaseScope.value ? `vl-release-${releaseScope.value}` : '')),
  },
})
watch(() => route.query.partner, (val) => {
  if (val === 'nu') { set('nu'); setSr('nu'); setMht('nu'); setMvp('nu') }
})
watch(() => route.query.checkin, applyCheckinFromUrl)
watch(() => [route.query.persons, route.query.rooms], ([p, r]) => applyGroupFromUrl(p, r))
</script>
