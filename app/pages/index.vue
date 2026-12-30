<template>
  <div class="start-screen">
    <div class="start-screen__inner">
      <img src="/images/logo-vialuxury.svg" alt="ViaLuxury" class="start-screen__logo" />

      <h1 class="start-screen__title">ViaLuxury Prototype</h1>

      <!-- First release — the production-bound "Hotel First" build the
           client has picked to pursue. No homepage-variant switcher. -->
      <section class="start-section">
        <h2 class="start-section__title">Redesign (first release)</h2>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="startHotelFirstFromHome"
          >Homepage</button>
          <button
            type="button"
            class="start-btn"
            @click="startHotelFirstFromAd"
          >Start met advertentie</button>
          <button
            type="button"
            class="start-btn"
            @click="navigateTo('/first-release/payoff-varianten')"
          >Pay-off varianten</button>
        </div>
      </section>

      <!-- Prijscommunicatie — losstaande kopie van het redesign waarin varianten van de
           prijsweergave naast elkaar staan (switcher onder het logo). -->
      <section class="start-section">
        <h2 class="start-section__title">Prijscommunicatie</h2>
        <p class="start-section__lead">
          Varianten van de prijsweergave, van homepage tot checkout
        </p>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="navigateTo('/prijscommunicatie')"
          >Overzicht varianten</button>
          <button
            type="button"
            class="start-btn"
            @click="navigateTo('/prijscommunicatie/gekozen')"
          >Gekozen varianten</button>
        </div>
      </section>

      <!-- Features — losstaande kopieën van het Redesign waarin we een losse feature
           uitproberen. Elke versie heeft een eigen naam en een eigen namespace, en loopt
           niet mee met R1. -->
      <section class="start-section">
        <h2 class="start-section__title">Features</h2>
        <p class="start-section__lead">
          Versies van de website waarin we één feature uitproberen
        </p>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="startCountdownFromHome"
          >Countdown</button>
        </div>
      </section>

      <!-- Multi Hotel Trip — namespaced copy of First Release (kept in sync
           via scripts/sync-r1-to-mht.sh) plus the room-table checkout merged
           in from the flexibel-annuleren prototype. New concept: vakanties
           met twee of drie hotels achter elkaar. -->
      <section class="start-section">
        <h2 class="start-section__title">Multi Hotel Trip</h2>
        <p class="start-section__lead">
          Design voor auto- en fietsvakanties met meerdere hotels
        </p>
        <div class="start-section__buttons">
          <!-- MVP (12-11-2026): losstaande kopie van Multi Hotel Trip, teruggeschaald naar de MVP-definitie. -->
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="startMvpTrip"
          >MVP</button>
          <!-- Post-bookingflow: schema van de klantreis na het boeken; van daaruit zijn de
               bevestigingspagina, de reispagina en de mails te openen. -->
          <NuxtLink class="start-btn" to="/multi-hotel-trip/flow">Post-bookingflow</NuxtLink>
          <!-- De volledige (niet-teruggeschaalde) versie van Multi Hotel Trip. -->
          <button
            type="button"
            class="start-btn"
            @click="startMultiHotelTripFromHome"
          >Volledige versie</button>
        </div>
      </section>


      <!-- E-mailmarketing — concepten (artist impression, alleen desktop en light mode).
           CRM-mails: de geautomatiseerde mails, preview /crm/<slug> met links een paneel met alle mails.
           Commerciële mails: nieuwsbrieven en acties, preview /commercieel met tien plekken. -->
      <section class="start-section">
        <h2 class="start-section__title">E-mailmarketing</h2>
        <p class="start-section__lead">
          Concept voor geautomatiseerde en commerciële e-mails (desktop, light mode)
        </p>
        <div class="start-section__buttons">
          <NuxtLink class="start-btn" to="/crm/crm-winkelmandje">CRM-mails (concept)</NuxtLink>
          <NuxtLink class="start-btn" to="/commercieel">Commerciële mails (concept)</NuxtLink>
          <!-- Kopie van de commerciële mails voor MHR (rondreizen met de auto), eigen omgeving
               /mhr-commercieel. -->
          <NuxtLink class="start-btn" to="/mhr-commercieel">MHR commerciële mails</NuxtLink>
          <!-- De uitgewerkte automationmails voor Klaviyo (slug = de Klaviyo-naam). -->
          <NuxtLink class="start-btn" to="/automation/v01_tf021_fl011_nl-NL_1_abandoned_cart">Automations</NuxtLink>
          <!-- De herhaalboekingflow (fl010) heeft een eigen omgeving. -->
          <NuxtLink class="start-btn" to="/repeat-booking/v01_tf010_fl010_nl-NL_1_repeatbooking_short_review">Repeated booking</NuxtLink>
          <!-- De ABN AMRO-flow: de mail voor klanten met €40 voordeel via de bank. -->
          <NuxtLink class="start-btn" to="/abn-amro/abn-amro-voordeel">ABN AMRO Flow</NuxtLink>
          <!-- De accountflow (fl014): het verjaardagscadeau bij een compleet profiel. -->
          <NuxtLink class="start-btn" to="/account/v01_tf032_fl014_nl-NL_1_birthday_optin">Account verjaardagscadeau</NuxtLink>
          <!-- De opvolgmails na de KPN Attentkalender (briefing 14-12-2026). -->
          <NuxtLink class="start-btn" to="/kpn-adventkalender/kpn-advent-n1-cadeau-staat-klaar">KPN adventkalender opvolgflow</NuxtLink>
          <!-- Gereedschap: link van een vakantie erin, header eruit (desktop en mobiel). -->
          <NuxtLink class="start-btn" to="/mail-headers">Mailheaders maken</NuxtLink>
        </div>
      </section>

      <!-- Second release — full independent copy of First Release, the
           next iteration the client will build on. -->
      <section class="start-section">
        <h2 class="start-section__title">Variable Travel Group (second release)</h2>
        <div class="start-section__buttons">
          <!-- Fake door-test: het Redesign (R1) met een personenselector voor volwassenen en
               kinderen; oneven aantal of kinderen → melding + e-mailveld op de zoekpagina. -->
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="startFakeDoorTest"
          >Fake door-test</button>
          <button
            type="button"
            class="start-btn"
            @click="startSecondReleaseFromHome"
          >Homepage</button>
          <button
            type="button"
            class="start-btn"
            @click="startSecondReleaseFromNushop"
          >Start via NUshop</button>
          <button
            type="button"
            class="start-btn"
            @click="startSecondReleaseSolo"
          >Solo reizen</button>
        </div>
      </section>

      <!-- Huisstijl varianten — experimental homepage-variant prototypes
           frozen on 13 May. Five homepage variants live next to each
           other; the chosen variant persists in localStorage so
           navigating back to "home" returns to the same layout. -->
      <section class="start-section">
        <h2 class="start-section__title">Huisstijl varianten (afgerond 13 mei)</h2>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn"
            @click="startFirstReleaseFromHome('1')"
          >Variant 1</button>
          <button
            type="button"
            class="start-btn"
            @click="startFirstReleaseFromHome('2')"
          >Variant 2</button>
          <button
            type="button"
            class="start-btn"
            @click="startFirstReleaseFromHome('3')"
          >Variant 3</button>
          <button
            type="button"
            class="start-btn"
            @click="startFirstReleaseFromHome('4')"
          >Variant 4</button>
          <button
            type="button"
            class="start-btn"
            @click="startFirstReleaseFromHome('5')"
          >Variant 5</button>
          <button
            type="button"
            class="start-btn"
            @click="startVariantFromAd"
          >Start met advertentie</button>
        </div>
      </section>

      <!-- Component library — reusable Vue components extracted from the
           first-release prototype, showcased on a dedicated page. -->
      <section class="start-section">
        <h2 class="start-section__title">Component library</h2>
        <p class="start-section__lead">
          Herbruikbare Vue-componenten op basis van het First Release prototype.
        </p>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn start-btn--primary"
            @click="navigateTo('/library')"
          >Open component library</button>
        </div>
      </section>

      <!-- Northstar — old prototype, afgerond/bevroren op 8 mei. -->
      <section class="start-section">
        <h2 class="start-section__title">Northstar concept (afgerond op 8 mei)</h2>
        <div class="start-section__buttons">
          <button
            type="button"
            class="start-btn"
            @click="startNorthstarFromHome"
          >Homepage</button>
          <button
            type="button"
            class="start-btn"
            @click="startNorthstarFromAd"
          >Start met advertentie</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFirstReleaseFakeDoor } from '~/composables-first-release/useFirstReleaseFakeDoor'
import { useHomeVariant } from '~/composables/useHomeVariant'
const { clear } = usePartner()
const { setHomeVariant } = useHomeVariant()
// First Release hero-photo carousel — reset to picture 1 on every fresh
// start-screen launch so the home always opens on the default photo.
const { setHeroPhotoIndex } = useFirstReleaseHomeVariant()
const {
  clearArrivalDate,
  setSearchGroup,
  clearDuration,
  setFlexibility,
  resetBudget,
  clearFilterTags,
  clearDestinations,
} = useSearchState()

// Second Release mirror — full independent copy with its own composables.
const { setHeroPhotoIndex: setHeroPhotoIndexSr } = useSecondReleaseHomeVariant()
const { set: setPartnerSr, clear: clearSr } = useSecondReleasePartner()
const {
  clearArrivalDate: clearArrivalDateSr,
  setSearchGroup: setSearchGroupSr,
  clearDuration: clearDurationSr,
  setFlexibility: setFlexibilitySr,
  resetBudget: resetBudgetSr,
  clearFilterTags: clearFilterTagsSr,
  clearDestinations: clearDestinationsSr,
} = useSecondReleaseSearchState()

// Countdown — losstaande kopie van R1 met eigen composables.
const { setHeroPhotoIndex: setHeroPhotoIndexCd } = useCountdownHomeVariant()
const { clear: clearCd } = useCountdownPartner()
const {
  clearArrivalDate: clearArrivalDateCd,
  setSearchGroup: setSearchGroupCd,
  clearDuration: clearDurationCd,
  setFlexibility: setFlexibilityCd,
  resetBudget: resetBudgetCd,
  clearFilterTags: clearFilterTagsCd,
  clearDestinations: clearDestinationsCd,
} = useCountdownSearchState()

// Multi Hotel Trip mirror — namespaced copy of First Release with its own composables.
const { setHeroPhotoIndex: setHeroPhotoIndexMht } = useMultiHotelTripHomeVariant()
const { clear: clearMht } = useMultiHotelTripPartner()
const {
  clearArrivalDate: clearArrivalDateMht,
  setSearchGroup: setSearchGroupMht,
  clearDuration: clearDurationMht,
  setFlexibility: setFlexibilityMht,
  resetBudget: resetBudgetMht,
  clearFilterTags: clearFilterTagsMht,
  clearDestinations: clearDestinationsMht,
} = useMultiHotelTripSearchState()

// Northstar mirror — separate state lives in its own composables.
const { clear: clearNs } = useNorthstarPartner()
const {
  clearArrivalDate: clearArrivalDateNs,
  setSearchGroup: setSearchGroupNs,
  clearDuration: clearDurationNs,
  setFlexibility: setFlexibilityNs,
  resetBudget: resetBudgetNs,
  clearFilterTags: clearFilterTagsNs,
  clearDestinations: clearDestinationsNs,
} = useNorthstarSearchState()

// Landing on the start screen always resets any leftover partner flag (both
// versions) so each user-test run starts clean.
onMounted(() => {
  clear()
  clearNs()
  clearSr()
  clearMht()
  clearCd()
})

const fakeDoor = useFirstReleaseFakeDoor()

function resetAll() {
  fakeDoor.disable()
  clear()
  clearArrivalDate()
  setSearchGroup(2, 1)
  clearDuration()
  setFlexibility(0)
  resetBudget()
  clearFilterTags()
  clearDestinations()
}

function resetAllNorthstar() {
  clearNs()
  clearArrivalDateNs()
  setSearchGroupNs(2, 1)
  clearDurationNs()
  setFlexibilityNs(0)
  resetBudgetNs()
  clearFilterTagsNs()
  clearDestinationsNs()
}

function startFirstReleaseFromHome(variant: '1' | '2' | '3' | '4' | '5' = '1') {
  resetAll()
  setHomeVariant(variant)
  const path = variant === '5' ? '/huisstijl/home-v5'
    : variant === '4' ? '/huisstijl/home-v4'
    : variant === '3' ? '/huisstijl/home-v3'
    : variant === '2' ? '/huisstijl/home-v2'
    : '/huisstijl/home'
  navigateTo(path)
}

/** First-release "Hotel First" — start on the dedicated
 *  /first-release/home page. Sets the variant flag to 'hf' so any
 *  in-app "home" link returns to first-release/home while the
 *  prototype is active. */
function startHotelFirstFromHome() {
  resetAll()
  setHomeVariant('hf')
  setHeroPhotoIndex(0)   // always open on picture 1 (the default hero)
  navigateTo('/first-release/home')
}

/** Countdown — de featureversie van de website. Eigen zoek- en partnerstatus, dus hij start
 *  net zo schoon als het Redesign zelf. */
function startCountdownFromHome() {
  resetAll()
  clearCd()
  clearArrivalDateCd()
  setSearchGroupCd(2, 1)
  clearDurationCd()
  setFlexibilityCd(0)
  resetBudgetCd()
  clearFilterTagsCd()
  clearDestinationsCd()
  setHomeVariant('hf')
  setHeroPhotoIndexCd(0)
  navigateTo('/countdown/home')
}

/** Fake door-test "variabel reisgezelschap" (vak Variable Travel Group): het Redesign (R1)
 *  met de vlag aan — personenselector telt volwassenen en kinderen; bij een oneven aantal of
 *  kinderen toont de zoekpagina alleen de melding met e-mailveld. Zie useFirstReleaseFakeDoor.
 *  Eigen, deelbare URL: /first-release/fake-door (de middleware fr-fakedoor zet daar de vlag aan). */
function startFakeDoorTest() {
  resetAll()
  setHomeVariant('hf')
  setHeroPhotoIndex(0)
  navigateTo('/first-release/fake-door')
}

/** First-release "Hotel First" — start on the partner advertisement
 *  flow. Same /advertisement page as the variant flow, but with the
 *  home variant pre-set to 'hf' so subsequent navigation returns to
 *  /hotel-first rather than /home.
 *
 *  Uses `window.location.href` rather than `navigateTo()` because the
 *  advertisement is a static HTML file at `public/advertisement/index.html`
 *  served by Nitro — Vue Router doesn't know about it and would 404. */
function startHotelFirstFromAd() {
  resetAll()
  setHomeVariant('hf')
  setHeroPhotoIndex(0)   // always open on picture 1 (the default hero)
  if (import.meta.client) {
    window.location.href = '/advertisement/'
  }
}

/** Reset Second Release session state so each run starts clean. */
function resetAllSecondRelease() {
  clearSr()
  clearArrivalDateSr()
  setSearchGroupSr(2, 1)
  clearDurationSr()
  setFlexibilitySr(0)
  resetBudgetSr()
  clearFilterTagsSr()
  clearDestinationsSr()
}

/** Second Release — start on the dedicated /second-release/home page. */
function startSecondReleaseFromHome() {
  resetAllSecondRelease()
  setHeroPhotoIndexSr(0)
  navigateTo('/second-release/home')
}

/** Second Release solo-travel landing page — the homepage hero over the
 *  search results, defaulted to 1 persoon / 1 kamer. */
function startSecondReleaseSolo() {
  resetAllSecondRelease()
  setSearchGroupSr(1, 1)
  navigateTo('/second-release/search?landing=solo')
}

/** Second Release NUshop entry — skip the intermediate advertisement page
 *  and land straight on the co-branded Hotel des Indes deal page with the
 *  NUshop partner logo (partner flag set + `?partner=nu` query). */
function startSecondReleaseFromNushop() {
  resetAllSecondRelease()
  setPartnerSr('nu')
  navigateTo('/second-release/deal/ervaar-pure-luxe-in-het-chique-5-hotel-des-indes?partner=nu')
}

/** Reset Multi Hotel Trip session state so each run starts clean. */
function resetAllMultiHotelTrip() {
  clearMht()
  clearArrivalDateMht()
  setSearchGroupMht(2, 1)
  clearDurationMht()
  setFlexibilityMht(0)
  resetBudgetMht()
  clearFilterTagsMht()
  clearDestinationsMht()
}

/** Multi Hotel Trip — start on the dedicated /multi-hotel-trip/home page. */
function startMultiHotelTripFromHome() {
  resetAllMultiHotelTrip()
  setHeroPhotoIndexMht(0)
  navigateTo('/multi-hotel-trip/home')
}

/** MVP 12-11-2026 — losstaande kopie van MHT, teruggeschaald naar de MVP-definitie. */
function startMvpTrip() {
  const { clear } = useMvpTripPartner()
  const { clearArrivalDate, setSearchGroup, clearDuration, setFlexibility, resetBudget, clearFilterTags, clearDestinations } = useMvpTripSearchState()
  const { setHeroPhotoIndex } = useMvpTripHomeVariant()
  clear()
  clearArrivalDate()
  setSearchGroup(2, 1)
  clearDuration()
  setFlexibility(0)
  resetBudget()
  clearFilterTags()
  clearDestinations()
  setHeroPhotoIndex(0)
  navigateTo('/mvp-trip/home')
}

/** Multi Hotel Trip — direct naar de bevestigingspagina na het boeken van een vakantie
 *  (Opaalkust, 2 personen, flexibel annuleren, demo-datum), zonder de checkout te doorlopen. */

/** "Start with ad" for the experimental homepage variants. Same static
 *  HTML page, but doesn't touch homeVariant so subsequent "home" links
 *  go back to whichever variant was active before. */
function startVariantFromAd() {
  resetAll()
  if (import.meta.client) {
    window.location.href = '/advertisement/'
  }
}

function startNorthstarFromHome() {
  resetAllNorthstar()
  navigateTo('/northstar/home')
}

/** "Start with ad" for Northstar — skip the static partner ad page and
 *  drop the user straight on the Northstar deal page that the ad would
 *  link to (with the partner=nu flag for co-branding). */
function startNorthstarFromAd() {
  resetAllNorthstar()
  navigateTo('/northstar/deal/ervaar-pure-luxe-in-het-chique-5-hotel-des-indes?partner=nu')
}

useHead({
  title: 'ViaLuxury Prototype',
})
definePageMeta({ layout: false })
</script>

<style scoped>
.start-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background, #fafafa);
  padding: var(--space-xl);
}

.start-screen__inner {
  width: 100%;
  max-width: 480px;
  text-align: center;
}

.start-screen__logo {
  width: 200px;
  height: auto;
  margin: 0 auto var(--space-xl);
  display: block;
}

.start-screen__title {
  font-family: var(--font-heading);
  font-size: 40px;
  font-weight: 700;
  margin: 0 0 var(--space-xs);
  color: var(--color-text-primary);
  line-height: 1.1;
}

.start-screen__subtitle {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 var(--space-lg);
  color: var(--color-text-primary);
}

.start-screen__contact {
  margin: 0 0 var(--space-xl);
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.start-screen__contact-line {
  margin: 0;
}

.start-screen__contact-line strong {
  color: var(--color-text-primary);
  font-weight: 600;
}

.start-section {
  margin-bottom: var(--space-xl);
  padding: var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: #fff;
}

.start-section__title {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 var(--space-md);
  color: var(--color-text-primary);
}

/* Lead line under the section title. */
.start-section__lead {
  margin: 0 0 var(--space-md);
  font-size: 14px;
  color: var(--color-text-secondary);
  text-align: left;
}

.start-section__buttons {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}


.start-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  background: #fff;
  color: var(--color-text-primary);
  border: 1.5px solid var(--color-border);
  transition: border-color var(--transition-fast), color var(--transition-fast);
  cursor: pointer;
}

.start-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* Orange primary variant — used on the "Hotel First" homepage button
   to signal it as the production-bound CTA. */
.start-btn--primary {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
  font-weight: 700;
}

.start-btn--primary:hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
  color: #fff;
}

</style>
