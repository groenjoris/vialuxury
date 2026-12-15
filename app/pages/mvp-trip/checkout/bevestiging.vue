<script setup lang="ts">
// MVP 12-11-2026 — kopie van de bevestigingspagina van Multi Hotel Trip, uitgekleed naar de
// MVP-definitie (wijzigingen alleen hier, de volledige versie blijft ongewijzigd):
// - simpele preloader: alleen het cirkeltje, zonder de checklist (en korter);
// - geen route en geen confetti op de hoofdfoto;
// - geen blok "Tips voor je reis" (de MVP heeft geen tipspagina).
//
// Multi Hotel Trip checkout — bevestigingspagina na het boeken van een vakantie
// (prototype: "Boek nu" op de gegevenspagina = betaald, geen validatie).
// Versie 3 (briefing 2026-10-15): hoofdfoto van de reis met de bevestiging en de
// route "op de foto" (witte lijn, genummerde bolletjes, plaatsnamen); daaronder
// links (⅔) eerst één wit, omlijnd blok met "Wat er nu gebeurt" (groter: de helft van
// de boodschap) en "Wat je zelf doet", dan de kassabon — grijs kader met wit vlak:
// eyebrow met rechts het ViaLuxury Ordernummer, reisnaam, datums, verticale tijdlijn met per
// hotel foto, naam, plaats · nachten · datums en wat je krijgt, dan flexibel annuleren
// (en bagagetransfer), de prijs en "Betaald". Rechts (⅓) "Boeking terugvinden", "Tips
// voor je reis" en de cadeaukaart als banner. Onderaan de veelgestelde vragen.
// Koppen in Recoleta (zoals op de site), bodytekst in Basis Grotesque. Vooraf een
// preloader van 6 seconden (alleen via "Boek nu" / de flow).
import { tripCheckoutBySlug } from '~/data/mvp-checkout/trip'
import { tripPdpBySlug } from '~/data/mvp-trip-pdp'
import { pricing } from '~/data/mvp-checkout/deal'
import { CHECKOUT_BOOKING_FEE } from '~/data/mvp-checkout/pricing'
import { useMvpTripCheckoutTrip } from '~/composables-mvp-trip/useMvpTripCheckoutTrip'
import { useMvpTripMobileUa } from '~/composables-mvp-trip/useMvpTripMobileUa'
import { bookingRefFor, hotelBookingRefFor } from '~/utils-mvp-trip/bookingRef'
import { isDemoRate, isDemoVariant, useDemoBookingFromQuery, type DemoRate, type DemoVariant } from '~/composables-mvp-trip/useMvpTripDemoBooking'

const isMobileUa = useMvpTripMobileUa()
// Vanuit de flow: `?demo=auto|fiets&load=1` zet de demo-boeking (en de preloader) klaar bij het laden.
useDemoBookingFromQuery()
const route = useRoute()

/* ── Boekingsgegevens (gedeelde checkout-state; zonder checkout de Opaalkust-demo) ── */
const DEMO_SLUG = 'ontdek-noord-frankrijk-en-de-opaalkust-in-7-dagen'
const { trip: checkoutTrip, day: checkoutDay } = useMvpTripCheckoutTrip()
const trip = computed(() => checkoutTrip.value ?? tripCheckoutBySlug(DEMO_SLUG)!)
/** De reisdata (inclusies per hotel, inchecktijd) voor de tijdlijn. */
const detail = computed(() => tripPdpBySlug(trip.value.slug)?.trip ?? null)

interface SelRow { baseId: string; rateKey: 'nonrefundable' | 'flexible'; price: number; priceWas: number; quantity: number }
const selection = useState<SelRow[]>('mvp-checkout-selection', () => [])
/* Annuleringskeuze: de prototype-schakelaar (?rate=nonflex) gaat voor; anders de keuze uit de room
   table; zonder keuze flexibel annuleren (uitgangspunt van de bevestiging). De prijs volgt mee. */
const rate = computed<DemoRate>(() => isDemoRate(route.query.rate) ? route.query.rate : selection.value[0]?.rateKey === 'nonrefundable' ? 'nonflex' : 'flex')
const isFlex = computed(() => rate.value === 'flex')
const row = computed<SelRow>(() => {
  const r: SelRow = selection.value[0] ?? { baseId: 'trip', rateKey: 'nonrefundable', price: trip.value.price, priceWas: trip.value.priceWas, quantity: 1 }
  const flex = pricing.flexibilityPerRoom * trip.value.hotels.length
  const basePrice = r.rateKey === 'flexible' ? r.price - flex : r.price
  const basePriceWas = r.rateKey === 'flexible' ? r.priceWas - flex : r.priceWas
  return isFlex.value
    ? { ...r, rateKey: 'flexible', price: basePrice + flex, priceWas: basePriceWas + flex }
    : { ...r, rateKey: 'nonrefundable', price: basePrice, priceWas: basePriceWas }
})
/** Reis van de demo-boeking voor de schakelaars linksboven: uit de URL, anders uit de reis zelf. */
const demoVariant = computed<DemoVariant>(() => isDemoVariant(route.query.demo) ? route.query.demo : detail.value?.type === 'fiets' ? 'fiets' : 'auto')
/** Fietsvakantie: extra punt bij "Wat je zelf doet". */
const isBike = computed(() => detail.value?.type === 'fiets')
const persons = computed(() => row.value.quantity * 2)
const roomsPerHotel = computed(() => row.value.quantity)
const BOOKING_FEE = CHECKOUT_BOOKING_FEE
const tripTotal = computed(() => row.value.price * row.value.quantity)
/** Korting: de doorgestreepte prijs uit de room table (incl. flex-toeslag) min wat je betaalt, als eigen regel op de kassabon. */
const listTotal = computed(() => row.value.priceWas * row.value.quantity)
const discount = computed(() => listTotal.value - tripTotal.value)
const discountPct = computed(() => Math.round((discount.value / listTotal.value) * 100))
const total = computed(() => tripTotal.value + BOOKING_FEE)
/** Bagagetransfer hoort bij de fietsvakantie (of als een inclusie het noemt). */
const hasBaggage = computed(() => detail.value?.type === 'fiets' || trip.value.includes.some(t => /bagage/i.test(t)))

/* Datums: uit de kalenderstap; zonder keuze de demo-datum (zelfde als de startschermknop:
   dinsdag 18 mei 2027). De labels worden uit de datum berekend, zodat ze altijd kloppen. */
const DEMO_YMD = { year: 2027, month: 4, day: 18 }
const WEEKDAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za']
const WEEKDAYS_LONG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag']
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const MONTHS_LONG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
const fmt = (d: Date) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
const fmtLong = (d: Date) => `${WEEKDAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS_LONG[d.getMonth()]}`
const checkInYmd = computed(() => checkoutDay.value?.checkInYmd ?? DEMO_YMD)
const dateAt = (offsetDays: number) => { const y = checkInYmd.value; return new Date(y.year, y.month, y.day + offsetDays) }
const checkIn = computed(() => checkoutDay.value?.checkIn || fmt(dateAt(0)))
const checkOut = computed(() => checkoutDay.value?.checkOut || fmt(dateAt(trip.value.nights)))
const checkInLong = computed(() => fmtLong(dateAt(0)))
const checkOutLong = computed(() => fmtLong(dateAt(trip.value.nights)))
/** Uiterste annuleerdatum: 31 dagen voor aankomst (voluit; als in de room table). */
const cancelDate = computed(() => fmtLong(dateAt(-31)))

/** Per hotel: datums, inchecktijd (reisdata, anders 15:00), uitchecktijd (late check-out uit de
 *  inclusies, anders 11:00) en "wat je krijgt": de kamer en álle inclusies van dat hotel, net als in
 *  de bevestigingsmail en in het account (sinds 2026-11-11; eerder alleen "Inclusief arrangement"). */
const stays = computed(() => {
  let offset = 0
  return trip.value.hotels.map((h, i) => {
    const stop = detail.value?.stops[i]
    const from = dateAt(offset)
    const to = dateAt(offset + h.nights)
    offset += h.nights
    const incl = (stop?.includes ?? []).map(x => x.nl)
    const lateOut = incl.map(t => t.match(/check-?out[^0-9]*(\d{1,2})[:.](\d{2})/i)).find(Boolean)
    return {
      ...h,
      from: fmt(from),
      to: fmt(to),
      checkInTime: stop?.checkIn ?? '15:00',
      checkOutTime: lateOut ? `${lateOut[1]}:${lateOut[2]}` : '11:00',
      /** Eigen boekingsnummer van dit hotel (10 cijfers, demo). */
      bookingRef: hotelBookingRefFor(h.name),
      // Volgorde als in de mail: overnachtingen (eerste inclusie), dan de kamer, dan de rest.
      items: /overnachting/i.test(incl[0] ?? '')
        ? [incl[0]!, `${roomsPerHotel.value}× ${h.roomName}`, ...incl.slice(1)]
        : [`${roomsPerHotel.value}× ${h.roomName}`, ...incl],
    }
  })
})

/* Gast: voornaam + e-mail uit het formulier ("Boek nu"); anders de demo-gast. */
const guest = useState<{ firstName: string; email: string } | null>('mvp-checkout-guest', () => null)
const firstName = computed(() => guest.value?.firstName || 'Rijo')
const email = computed(() => guest.value?.email || 'rijo.verburg@gmail.com')

/** ViaLuxury Ordernummer: vast per reis (demo), overal in dezelfde vorm (MvpTripBookingRef). */
const bookingRef = computed(() => bookingRefFor(trip.value.slug))

/* Wat er nu gebeurt — chronologisch (verticale tijdlijn). De eerste stap draagt de datum van vandaag.
   MVP: zonder de stap 'Een mail vol tips' (nog niet zeker of de pre-travelmail in de MVP zit). */
const today = fmt(new Date())
const nextSteps = computed(() => [
  { when: `${today}, nu`, title: 'Bevestiging in je mailbox', text: `Binnen een paar minuten staat deze bevestiging op ${email.value}, met je ViaLuxury Ordernummer en alles wat je hier ziet.` },
  { when: checkIn.value, title: `Inchecken bij ${trip.value.hotels[0]?.name}`, text: `Vanaf ${stays.value[0]?.checkInTime} uur. Je hoeft niets te printen, je naam en identiteitsbewijs zijn genoeg.` },
  { when: checkOut.value, title: 'Weer thuis', text: 'Na je vakantie ontvang je een mail met de vraag hoe het was. Daar helpen we andere reizigers mee.' },
])

/* Veelgestelde vragen (accordeon) — teksten uit "faq mhr.xlsx" (Boekingsbevestiging en boekingspagina);
   het annuleerantwoord volgt de annuleringskeuze, met de uiterste datum en 23:59 uur; bij flex staat
   onder dat antwoord de link "Boeking annuleren". */
const cancelDeadline = computed(() => `${fmtLong(dateAt(-31))}, 23:59 uur`)
/** Annuleringsformulier (mockup van het echte formulier), met het ViaLuxury Ordernummer in de URL. */
const cancelHref = computed(() => `/mvp-trip/annuleren?bookingId=${encodeURIComponent(bookingRef.value)}`)
const faq = computed(() => [
  { q: 'Hoe kan ik annuleren of wijzigen?', link: isFlex.value ? { label: 'Boeking annuleren', href: cancelHref.value } : undefined, a: `Het wijzigen van een boeking is niet mogelijk. ${isFlex.value ? `Omdat je flexibel annuleren hebt aangezet, kun je je boeking annuleren t/m ${cancelDeadline.value}. Het is niet mogelijk individuele onderdelen van je boeking aan te passen. Wil je de datum van vertrek aanpassen, dan dien je de gehele boeking te annuleren en opnieuw te boeken. Let op: voor de boekingskosten ontvang je een voucher die je weer kunt gebruiken bij je nieuwe boeking.` : 'Tijdens het boeken heb je ervoor gekozen om niet-terugbetaalbaar te boeken. Daardoor is het niet mogelijk om zelf je boeking te annuleren. Het kan zijn dat de klantenservice je wel bepaalde opties kan geven; neem daarom tijdens openingstijden contact met hen op.'}` },
  { q: 'Hoe log ik in op mijn account?', a: 'Ga naar vialuxury.com/nl-NL/inloggen, vul daar het e-mailadres in waarmee je geboekt hebt en je ontvangt direct de inlogcode in de mail.' },
  { q: `Hoe werkt het inchecken bij ${trip.value.hotels.length} hotels?`, a: 'Je kunt je gewoon bij de receptie melden en inchecken met je naam en het hotelboekingsnummer van dat hotel. De meeste hotels verplichten een identificatiedocument zoals een rijbewijs of een paspoort van de hoofdboeker. Bij sommige hotels moet iedereen zich identificeren. Let op: een kopie volstaat niet en zonder geldig document kan een hotel weigeren je toe te laten.' },
  { q: 'Wat betaal ik nog in de hotels?', a: 'In principe betaal je bij de hotels niet meer voor hetgeen in het arrangement zit. Verblijf je ergens meerdere dagen, dan kan het dus zijn dat niet alle diners of de lunch in het arrangement zitten. In de meeste gevallen is het arrangement eveneens zonder drankjes en dien je bij het uitchecken deze dus te voldoen. Daarnaast zal je in de meeste gevallen de gemeentelijke toeristenbelasting moeten voldoen en in uitzonderlijke gevallen ook een lokale toeslag. Daarnaast is het mogelijk dat je gevraagd wordt een borg af te geven d.m.v. een reservering op een creditcard of een borg in cash.' },
  { q: 'Zijn de attracties uit de tips inbegrepen?', a: 'Alle onderdelen van het arrangement vind je terug in je boekingsbevestiging. De tips zijn hier niet vermeld en zijn dus niet inbegrepen of onderdeel van het arrangement. Je kunt dan ook zelf besluiten deze tips onderdeel te laten zijn van je reis.' },
  { q: 'Ik heb mijn e-mailadres verkeerd ingevuld', a: 'Geen zorgen, neem tijdens openingstijden of via de mail contact op met de klantenservice via info@vialuxury.com of +31 20 705 2222 of via een WhatsApp-bericht naar +31 20 808 8809. Op basis van bijvoorbeeld je adres kunnen zij dan een nieuwe boekingsbevestiging naar je sturen.' },
])
const openFaq = ref<number | null>(null)

function money(v: number) {
  return `€${v.toLocaleString('nl-NL', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
}

/* Preloader (MVP: simpel — alleen het cirkeltje, geen checklist): de betaling/boeking wordt
   "bevestigd", gesimuleerd 3 seconden. Alleen bij binnenkomst via "Boek nu" of de flow (die
   zetten de vlag `mvp-checkout-confirm-load`); bij een refresh verschijnt de pagina direct. */
const LOAD_MS = 3000
const loadFlag = useState<boolean>('mvp-checkout-confirm-load', () => false)
const loading = ref(loadFlag.value)
onMounted(() => {
  if (!loading.value) return
  loadFlag.value = false
  // `load=1` uit de URL halen: de preloader hoort bij de binnenkomst, niet bij een refresh.
  if (route.query.load) useRouter().replace({ query: { ...route.query, load: undefined } })
  setTimeout(() => { loading.value = false; window.scrollTo(0, 0) }, LOAD_MS)
})

useHead({ title: 'Je vakantie is geboekt — ViaLuxury' })
</script>

<template>
  <div class="mvp-checkout page page--white cf" :class="{ 'page--m': isMobileUa }">
    <MvpTripCheckoutMobileHeader v-if="isMobileUa" :step="3" :progress="false" />
    <!-- Desktop: checkoutbalk met de prototype-schakelaars onder het logo (Auto | Fiets en Flex | Non-flex, zelfde stand als op de flow). -->
    <MvpTripCheckoutTopNav v-else>
      <template #proto><MvpTripDemoSwitches :variant="demoVariant" :rate="rate" /></template>
    </MvpTripCheckoutTopNav>

    <!-- Preloader (MVP): alleen het cirkeltje, 3 seconden, dan de bevestiging. -->
    <Transition name="cf-load">
      <div v-if="loading" class="cf__loader" role="status" aria-live="polite" aria-label="Je boeking wordt bevestigd">
        <span class="cf__spinner" aria-hidden="true" />
      </div>
    </Transition>

    <main v-show="!loading" class="cf__main">
      <!-- ── 1. Hoofdfoto: vinkje + kop (MVP: zonder route op de foto) ──────── -->
      <section class="cf__hero" :style="{ backgroundImage: `url(${trip.thumb})` }">
        <div class="cf__hero-inner container">
          <div class="cf__hero-text">
            <span class="cf__check" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path class="cf__check-path" d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
            <h1 class="cf__title">Je {{ trip.typeWord }} is geboekt, {{ firstName }}!</h1>
          </div>
        </div>
      </section>

      <div class="container cf__body">
        <div class="cf__cols">
          <!-- ── 2. Eerste blok (⅔): wat er nu gebeurt + wat je zelf doet, samen in één wit omlijnd blok ── -->
          <section class="cf__now card" aria-label="Wat er nu gebeurt">
            <h2 class="cf__h2 cf__h2--lg">Wat er nu gebeurt</h2>
            <ol class="cf__timeline">
              <li v-for="s in nextSteps" :key="s.title" class="cf__step">
                <span class="cf__step-dot" aria-hidden="true" />
                <div>
                  <p class="cf__step-when">{{ s.when }}</p>
                  <p class="cf__step-title">{{ s.title }}</p>
                  <p class="t-body c-grey cf__step-text">{{ s.text }}</p>
                </div>
              </li>
            </ol>

            <h2 class="cf__h2 cf__h2--todo">Wat je zelf doet</h2>
            <!-- Iconen uit de core icons (assets/icons/core icons: circle-check, passport, money-bill); de fiets is
                 dezelfde als op de site bij de fietsvakantie (public/icons/mht/bike.svg). -->
            <ul class="cf__todos">
              <li class="cf__todo">
                <svg class="cf__todo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-miterlimit="10" stroke-linecap="square" aria-hidden="true"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" /><path d="M7 13L10 16L17 8" /></svg>
                <span class="t-body">Je hoeft nu niks te doen: je boeking is rond.</span>
              </li>
              <li class="cf__todo">
                <svg class="cf__todo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-miterlimit="10" stroke-linecap="square" aria-hidden="true"><path d="M12.0001 6.5C13.3707 8.63205 13.3707 11.3679 12.0001 13.5C10.6295 11.3679 10.6295 8.63205 12.0001 6.5Z" fill="currentColor" stroke="none" /><path d="M15.5 10.0001C13.368 11.3707 10.6321 11.3707 8.5 10.0001C10.6321 8.62952 13.368 8.62951 15.5 10.0001Z" fill="currentColor" stroke="none" /><path d="M18 2C19.1046 2 20 2.89543 20 4V20C20 21.1046 19.1046 22 18 22H4V2H18Z" /><path d="M9 18H15" /><path d="M12 14C14.2091 14 16 12.2091 16 10C16 7.79086 14.2091 6 12 6C9.79086 6 8 7.79086 8 10C8 12.2091 9.79086 14 12 14Z" /></svg>
                <span class="t-body">Zorg dat je op vakantie een geldig identiteitsbewijs bij je hebt (paspoort, rijbewijs of ID-kaart); de hotels vragen daar bij het inchecken om.</span>
              </li>
              <li class="cf__todo">
                <svg class="cf__todo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-miterlimit="10" stroke-linecap="square" aria-hidden="true"><path d="M1 5V19H23V5H1Z" /><path d="M12 14.5C13.3807 14.5 14.5 13.3807 14.5 12C14.5 10.6193 13.3807 9.5 12 9.5C10.6193 9.5 9.5 10.6193 9.5 12C9.5 13.3807 10.6193 14.5 12 14.5Z" /><path d="M5 15H6" /><path d="M18 9H19" /></svg>
                <span class="t-body">Hou er rekening mee dat de hotels een borgsom kunnen vragen.</span>
              </li>
              <li v-if="isBike" class="cf__todo">
                <svg class="cf__todo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-miterlimit="10" stroke-linecap="square" aria-hidden="true"><path d="M19 20C21.2091 20 23 18.2091 23 16C23 13.7909 21.2091 12 19 12C16.7909 12 15 13.7909 15 16C15 18.2091 16.7909 20 19 20Z" /><path d="M5 20C7.20914 20 9 18.2091 9 16C9 13.7909 7.20914 12 5 12C2.79086 12 1 13.7909 1 16C1 18.2091 2.79086 20 5 20Z" /><path d="M5 15.5L6.5 9H17.5H16.5" /><path d="M19 15.5L16.7039 5.55028C16.4945 4.64282 15.6864 4 14.7551 4H14" /><path d="M9 6H5" /></svg>
                <span class="t-body">Zorg dat je een goed onderhouden fiets bij je hebt. Fietshuur is niet bij de boeking inbegrepen.</span>
              </li>
            </ul>
          </section>

          <!-- ── 3. Kassabon (⅔): grijs kader, wit vlak; ViaLuxury Ordernummer rechtsboven ── -->
          <section class="cf__receipt-wrap" aria-label="Jouw boeking">
            <div class="cf__receipt-titlerow">
              <h2 class="cf__h2 cf__h2--lg cf__receipt-title">Jouw boeking</h2>
              <MvpTripBookingRef class="cf__receipt-ref" :value="bookingRef" />
            </div>
            <div class="cf__receipt">
              <p class="cf__eyebrow">{{ trip.typeLabel }} met {{ trip.hotels.length }} hotels</p>
              <h2 class="cf__trip-title">{{ trip.name }}</h2>
              <p class="cf__trip-meta t-body">{{ checkInLong }} t/m {{ checkOutLong }} · {{ trip.nights }} nachten · {{ persons }} personen · {{ roomsPerHotel }} {{ roomsPerHotel === 1 ? 'kamer' : 'kamers' }} per hotel</p>

              <!-- Tijdlijn: per hotel bolletje (gecentreerd op de kamerfoto), naam + sterren,
                   plaats · nachten · datums, wat je krijgt. -->
              <ol class="cf__stays">
                <li v-for="(h, i) in stays" :key="h.name" class="cf__stay">
                  <span class="cf__stay-dot" aria-hidden="true"><span class="cf__num">{{ i + 1 }}</span></span>
                  <img v-if="h.image" class="cf__stay-img" :src="h.image" :alt="`${h.roomName} — ${h.name}`" />
                  <span v-else class="cf__stay-img cf__stay-img--empty" aria-hidden="true" />
                  <div class="cf__stay-body">
                    <p class="cf__stay-name">{{ h.name }} <span v-if="h.starRating" class="cf__stars" aria-hidden="true"><span v-for="n in h.starRating" :key="n"><svg class="icon-star" viewBox="0 0 18 18" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.125em" aria-hidden="true"><path d="M16.963,6.786c-.088-.271-.323-.469-.605-.51l-4.62-.671L9.672,1.418c-.252-.512-1.093-.512-1.345,0l-2.066,4.186-4.62,.671c-.282,.041-.517,.239-.605,.51-.088,.271-.015,.57,.19,.769l3.343,3.258-.79,4.601c-.048,.282,.067,.566,.298,.734,.231,.167,.538,.189,.79,.057l4.132-2.173,4.132,2.173c.11,.058,.229,.086,.349,.086,.155,0,.31-.048,.441-.143,.231-.168,.347-.452,.298-.734l-.79-4.601,3.343-3.258c.205-.199,.278-.498,.19-.769Z"/></svg></span></span></p>
                    <p class="t-body c-mgrey cf__stay-meta">{{ h.city }} · {{ h.nights }} {{ h.nights === 1 ? 'nacht' : 'nachten' }} · {{ h.from }} t/m {{ h.to }}</p>
                    <ul class="cf__stay-items">
                      <li v-for="item in h.items" :key="item" class="t-body c-grey">
                        <!-- Vinkje in de tekstkleur (niet groen: te druk), zelfde vinkje als in het account en op de PDP. -->
                        <svg class="cf__stay-check" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-miterlimit="10" aria-hidden="true"><path d="M3 13L8 19L21 5" /></svg>
                        <span>{{ item }}</span>
                      </li>
                    </ul>
                    <!-- Hotelboekingsnummer: klein balkje zoals het ViaLuxury Ordernummer, links gelijk met de inclusies, zo breed als de inhoud. -->
                    <MvpTripBookingRef class="cf__stay-ref" small label="Hotelboekingsnummer" :value="h.bookingRef" />
                  </div>
                </li>
              </ol>

              <!-- Annuleringskeuze (flexibel of niet terugbetaalbaar) en bagagetransfer: uitgelijnd met de hotelnamen, icoon vooraan. -->
              <ul class="cf__extras">
                <li class="cf__extra">
                  <svg v-if="isFlex" class="cf__extra-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  <svg v-else class="cf__extra-icon cf__extra-icon--off" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
                  <div>
                    <p class="cf__stay-name">{{ isFlex ? 'Flexibel annuleren' : 'Niet terugbetaalbaar' }}</p>
                    <p class="t-body c-grey">{{ isFlex ? `Tot ${cancelDate} 23:59 uur (31 dagen voor aankomst) kosteloos annuleren van de gehele vakantie.` : 'Bij zowel wijzigen als annuleren ontvang je geen bedrag retour.' }}</p>
                  </div>
                </li>
                <li v-if="hasBaggage" class="cf__extra">
                  <svg class="cf__extra-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 6v14M17 6v14" stroke="currentColor" stroke-width="2" stroke-linecap="square" /><path d="M9 6V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" stroke="currentColor" stroke-width="2" stroke-linecap="square" /><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" stroke="currentColor" stroke-width="2" /></svg>
                  <div>
                    <p class="cf__stay-name">Bagagetransfer</p>
                    <p class="t-body c-grey">Je bagage reist elke etappe vooruit naar het volgende hotel; jij fietst met alleen een dagtas.</p>
                  </div>
                </li>
              </ul>

              <!-- Prijs -->
              <div class="cf__price">
                <div class="cf__price-row"><span class="t-body">{{ trip.typeLabel }}, {{ persons }} personen{{ isFlex ? ', incl. flexibel annuleren' : '' }}</span><span class="t-body">{{ money(listTotal) }}</span></div>
                <div class="cf__price-row"><span class="t-body">Korting ({{ discountPct }}%)</span><span class="t-body">−{{ money(discount) }}</span></div>
                <div class="cf__price-row"><span class="t-body">Boekingskosten</span><span class="t-body">{{ money(BOOKING_FEE) }}</span></div>
                <div class="cf__price-row cf__price-row--total"><span class="t-body-lg t-bold">Totaal</span><span class="t-body-lg t-bold">{{ money(total) }}</span></div>
                <div class="cf__price-row"><span class="t-body">Betaald</span><span class="t-body">{{ money(total) }}</span></div>
                <div class="cf__price-row cf__price-row--due"><span class="t-body-lg t-bold">Te betalen</span><span class="t-body-lg t-bold">{{ money(0) }}</span></div>
                <!-- Wat ter plekke nog komt, direct onder het nulbedrag ("nog wel", niet "alleen"). -->
                <p class="t-body c-mgrey cf__price-note">Bij aankomst betaal je nog wel<br>de lokale toeristenbelasting.</p>
              </div>
            </div>
          </section>

          <!-- ── 4. Rechterkolom (⅓): boeking terugvinden en de cadeaukaart als banner (MVP: geen tipsblok) ── -->
          <aside class="cf__side">
            <section class="card">
              <h2 class="cf__h2">Boeking terugvinden</h2>
              <p class="t-body c-grey">Je boeking staat in je ViaLuxury-account op <b>{{ email }}</b>. Inloggen doe je zonder wachtwoord: je krijgt een inloglink per mail.</p>
              <!-- MVP: geen detailpagina per boeking, de link gaat naar het boekingenoverzicht. -->
              <NuxtLink class="cf__link cf__cta-link" to="/mvp-trip/account/boekingen">Bekijk je boeking</NuxtLink>
            </section>

            <section class="cf__gift" aria-label="Cadeautip">
              <img class="cf__gift-img" src="/images/checkout/giftcard.jpg" alt="ViaLuxury cadeaukaart met envelop" />
              <div class="cf__gift-text">
                <p class="cf__eyebrow">Cadeautip</p>
                <h2 class="cf__gift-title">Maak iemand anders blij met een ViaLuxury-experience</h2>
                <p class="t-body c-grey">Met een ViaLuxury-cadeaukaart geef je een verblijf in een van onze handgekozen hotels. De ontvanger kiest zelf het hotel, de datum en het arrangement.</p>
                <a class="btn-primary cf__cta cf__gift-cta" href="https://cadeaukaart.vialuxury.com/Product/Products" target="_blank" rel="noopener">Bekijk onze cadeaukaarten</a>
              </div>
            </section>
          </aside>
        </div>

        <!-- ── 5. Veelgestelde vragen ──────────────────────────────────────── -->
        <section class="cf__faq">
          <h2 class="cf__h2">Veelgestelde vragen</h2>
          <div v-for="(f, i) in faq" :key="f.q" class="cf__faq-item" :class="{ 'cf__faq-item--open': openFaq === i }">
            <button type="button" class="cf__faq-q" :aria-expanded="openFaq === i" @click="openFaq = openFaq === i ? null : i">
              <span>{{ f.q }}</span>
              <svg class="cf__chev" :class="{ 'cf__chev--open': openFaq === i }" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
            <div v-show="openFaq === i">
              <p class="cf__faq-a t-body c-grey">{{ f.a }}</p>
              <!-- Flex: de link naar het annuleringsformulier onder het antwoord (placeholder; het formulier volgt nog). -->
              <NuxtLink v-if="f.link" class="cf__link cf__faq-link" :to="f.link.href">{{ f.link.label }}</NuxtLink>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- Uitgebreide sitefooter (zoals op de homepage en de dealpagina), niet de compacte checkout-footer. -->
    <MvpTripSiteFooter />
  </div>
</template>

<style scoped>
/* Typografie: alleen de zes maten van de checkout-tokens — 32 display (titel op de foto), 24 h1 (blokkoppen 'Wat er nu
   gebeurt' en 'Jouw boeking'), 20 h2 (overige koppen, reisnaam), 16 body-lg (staptitels, hotelnamen, FAQ-vragen,
   Totaal en Te betalen), 14 body (alle lopende tekst: ook de inclusies, plaats/datums, de tekst onder annuleren en
   bagagetransfer en de toeristenbelastingregel; links, prijsregels, boekingsnummervlakjes) en 12 caption (alleen
   eyebrow, nummerbollen, sterren). Geen losse pixelmaten ertussen. */
.page { position: relative; min-height: 100vh; display: flex; flex-direction: column; }
.page--white { background: var(--c-white); }
.cf__main { flex: 1; padding-bottom: 56px; }
.cf__body { padding-top: 32px; display: flex; flex-direction: column; gap: 32px; }
/* Koppen in Recoleta zoals op de site (de checkout-scope zet h1–h6 standaard op de bodyfont). */
.cf__title, .cf__trip-title, .cf__h2, .cf__gift-title { font-family: var(--font-heading); font-weight: 700; }
.cf__h2 { margin: 0 0 12px; font-size: var(--t-h2); line-height: 1.25; }
.cf__h2--lg { margin-bottom: 18px; font-size: var(--t-h1); }
.cf__h2--todo { margin: 26px 0 12px; padding-top: 22px; border-top: 1px solid var(--c-light-grey); }
.cf__eyebrow { margin: 0 0 4px; font-size: var(--t-caption); font-weight: var(--w-medium); letter-spacing: 0.06em; text-transform: uppercase; color: var(--c-medium-grey); }
.cf__link { color: var(--c-via-orange); text-decoration: underline; text-underline-offset: 2px; font-weight: var(--w-medium); }
.card { border: 1px solid var(--c-light-grey); border-radius: var(--radius); padding: var(--card-pad, 20px); background: var(--c-white); }
.cf__chev { flex-shrink: 0; transition: transform 200ms ease; }
.cf__chev--open { transform: rotate(180deg); }
.cf__cta { display: inline-flex; align-items: center; justify-content: center; width: 100%; margin-top: 14px; text-decoration: none; }
.cf__cta-link { display: inline-block; margin-top: 10px; font-size: var(--t-body); }

/* Preloader */
.cf__loader {
  position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: var(--c-white); padding: 24px; text-align: center;
}
.cf__spinner {
  display: inline-block; width: 56px; height: 56px; border-radius: 50%;
  border: 4px solid var(--c-light-grey); border-top-color: var(--c-via-orange);
  animation: cf-spin 900ms linear infinite;
}
@keyframes cf-spin { to { transform: rotate(360deg); } }
.cf-load-leave-active { transition: opacity 350ms ease; }
.cf-load-leave-to { opacity: 0; }

/* 1. Hoofdfoto: kop links onder (MVP: geen route) */
.cf__hero {
  position: relative; overflow: hidden; min-height: 480px; display: flex; align-items: stretch;
  background-size: cover; background-position: center; color: #fff;
}
.cf__hero::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, 0.12) 0%, rgba(0, 0, 0, 0.62) 100%); }
.cf__hero-inner {
  position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-items: end;
  padding-top: 48px; padding-bottom: 40px; width: 100%;
}
.cf__hero-text { max-width: 640px; }
.cf__check {
  display: inline-flex; align-items: center; justify-content: center;
  width: 64px; height: 64px; margin-bottom: 16px; border-radius: 50%;
  background: var(--c-white); color: var(--c-via-green);
  animation: cf-pop 500ms cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
.cf__check svg { width: 34px; height: 34px; }
.cf__check-path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: cf-draw 450ms 250ms ease-out forwards; }
.cf__title { margin: 0; font-size: var(--t-display); line-height: 1.15; color: #fff; }
@keyframes cf-pop { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes cf-draw { to { stroke-dashoffset: 0; } }

/* 2 + 3. Kolommen ⅔ / ⅓ */
.cf__cols { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 24px; align-items: start; }
/* Expliciete plaatsing: "Wat er nu gebeurt" en de kassabon links (⅔), de rechterkolom loopt over beide rijen. */
.cf__now { grid-column: 1; grid-row: 1; }
.cf__receipt-wrap { grid-column: 1; grid-row: 2; }
.cf__side { grid-column: 2; grid-row: 1 / span 2; }

/* Eerste blok: wat er nu gebeurt (groter) + wat je zelf doet, één wit omlijnd blok */
.cf__now { padding: 28px; }
.cf__timeline { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
.cf__step { position: relative; display: flex; gap: 16px; }
.cf__step p { margin: 0; }
.cf__step-when { font-size: var(--t-body); color: var(--c-medium-grey); }
.cf__step-title { font-size: var(--t-body-lg); font-weight: 700; line-height: 1.3; }
.cf__step-text { margin-top: 2px; max-width: 560px; }
.cf__step-dot { flex-shrink: 0; width: 14px; height: 14px; margin-top: 6px; border-radius: 50%; background: var(--c-via-black); box-shadow: 0 0 0 3px #f0f0f0; }
.cf__step:not(:last-child)::before { content: ''; position: absolute; left: 6px; top: 24px; bottom: -18px; width: 2px; background: var(--c-light-grey); }
.cf__todos { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.cf__todo { display: flex; gap: 12px; align-items: flex-start; }
.cf__todo-icon { flex-shrink: 0; width: 22px; height: 22px; color: var(--c-via-black); }

/* Kassabon: grijs kader met wit vlak erin */
.cf__receipt-wrap { padding: 16px; border-radius: var(--radius); background: var(--c-surface); }
/* Titel boven de kassabon, in het grijze kader; het ViaLuxury Ordernummer rechts op dezelfde hoogte, met het beige vlakje
   tegen de rechterrand van het witte vlak (rechts geen marge; de titel houdt links 12 px). */
.cf__receipt-titlerow { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 4px 0 16px 12px; }
.cf__receipt-title { margin: 0; }
.cf__receipt { padding: 28px 28px 24px; border-radius: var(--radius-sm); background: var(--c-white); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); }
.cf__trip-title { margin: 0 0 6px; font-size: var(--t-h2); line-height: 1.2; } /* reisnaam één stap onder de blokkop 'Jouw boeking' (h1) */
.cf__trip-meta { margin: 0 0 20px; color: var(--c-dark-grey); }

/* Tijdlijn per hotel: bolletje | kamerfoto | tekst */
.cf__stays { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 18px; }
.cf__stay { position: relative; display: grid; grid-template-columns: 32px 112px minmax(0, 1fr); column-gap: 16px; align-items: start; }
/* Verbindingslijn van bolletje naar bolletje (midden van de foto's). */
.cf__stay:not(:last-child)::before { content: ''; position: absolute; left: 12px; top: 40px; bottom: -58px; width: 2px; background: var(--c-light-grey); }
.cf__stay-dot { position: relative; z-index: 1; display: flex; align-items: center; height: 80px; }
.cf__num {
  display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%;
  background: var(--c-via-black); color: #fff; font-size: var(--t-caption); font-weight: 700; box-shadow: 0 0 0 4px #fff;
}
.cf__stay-img { display: block; width: 112px; height: 80px; object-fit: cover; border-radius: var(--radius-sm); }
.cf__stay-img--empty { background: var(--c-surface); }
.cf__stay-body { min-width: 0; }
.cf__stay-name { margin: 0; font-size: var(--t-body-lg); font-weight: 700; line-height: 1.3; }
/* Sterren als op de dealcards: zwart, 13px, letterspatiëring 1px. */
.cf__stars { color: #141414; font-size: var(--t-caption); letter-spacing: 1px; margin-left: 4px; font-weight: 400; }
.cf__stars svg { display: inline-block; }
.cf__stay-meta { margin: 2px 0 6px; }
/* Kamer · ontbijt · diner: doorlopend, met een bulletje ertussen (geen vinkjes). */
/* Wat je krijgt: kamer + alle inclusies onder elkaar (zoals in de bevestigingsmail). */
.cf__stay-items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.cf__stay-items li { display: flex; align-items: flex-start; gap: 6px; }
.cf__stay-check { flex-shrink: 0; font-size: 14px; margin-top: 3px; }
.cf__stay-ref { margin-top: 8px; }

/* Flexibel annuleren / bagagetransfer: het icoon staat in de kolom van de nummerbolletjes (zelfde raster als de hotels). */
.cf__extras { list-style: none; margin: 20px 0 0; padding: 18px 0 0; border-top: 1px solid var(--c-light-grey); display: flex; flex-direction: column; gap: 14px; }
.cf__extra { display: grid; grid-template-columns: 32px minmax(0, 1fr); column-gap: 16px; align-items: start; }
.cf__extra p { margin: 0; }
.cf__extra-icon { width: 26px; height: 26px; color: var(--c-via-green); }
.cf__extra-icon--off { color: var(--color-text-secondary); } /* niet terugbetaalbaar: geen groen */

.cf__price { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--c-light-grey); }
.cf__price-row { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; }
.cf__price-row--total { margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--c-light-grey); font-size: var(--t-body-lg); }
.cf__price-row--due { padding-top: 6px; }
.cf__price-note { margin: 2px 0 0; text-align: right; line-height: 1.4; }

/* Rechterkolom */
.cf__side { display: flex; flex-direction: column; gap: 16px; }
.cf__side .card { padding: 16px 20px 20px; }
.cf__side .cf__h2 { margin-bottom: 8px; }

/* 4. Cadeaukaart als banner in de rechterkolom: productfoto (witte achtergrond) bovenin, tekst + knop eronder. */
.cf__gift { overflow: hidden; border-radius: var(--radius); background: var(--c-white); border: 1px solid var(--c-light-grey); }
.cf__gift-img { display: block; width: 100%; height: auto; padding: 12px 24px 0; box-sizing: border-box; }
.cf__gift-text { padding: 12px 20px 20px; }
.cf__gift-title { margin: 0 0 8px; font-size: var(--t-h2); line-height: 1.2; }
.cf__gift-text p { margin: 0 0 10px; }
.cf__gift-cta { margin-top: 4px; }

/* 5. FAQ */
.cf__faq { max-width: 760px; }
.cf__faq-item { border-bottom: 1px solid var(--c-light-grey); }
.cf__faq-q {
  display: flex; justify-content: space-between; align-items: center; gap: 16px; width: 100%; padding: 14px 0;
  background: none; border: 0; cursor: pointer; text-align: left; font-family: inherit; font-size: var(--t-body-lg); font-weight: var(--w-medium); color: var(--c-via-black);
}
.cf__faq-a { margin: 0 0 16px; max-width: 680px; }
.cf__faq-link { display: inline-block; margin: -6px 0 16px; font-size: var(--t-body); }

/* Mobiel: één kolom. Alle lopende tekst in het bodyfont van de site (16 px): 14 en
   12 px zijn op een telefoon te klein; de titels in de blokken (body-lg) gaan één stap mee omhoog naar 18. */
@media (max-width: 800px) {
  .cf { --t-body: 16px; --lh-body: 24px; --t-body-lg: 18px; --lh-body-lg: 26px; }
  .cf__body { padding-top: 20px; gap: 24px; }
  .card { padding: 16px; }
  .cf__hero { min-height: 440px; }
  .cf__hero-inner { grid-template-columns: 1fr; gap: 20px; padding-top: 28px; padding-bottom: 24px; }
  .cf__title { font-size: var(--t-h1); }
  .cf__cols { grid-template-columns: 1fr; gap: 20px; }
  .cf__now, .cf__receipt-wrap, .cf__side { grid-column: auto; grid-row: auto; }
  .cf__now { padding: 20px 16px; }
  /* Kassabon: het grijze vlak loopt van schermrand tot schermrand (buiten de container van 24 px), het witte vlak
     is even breed als het blok erboven. */
  .cf__receipt-wrap { margin: 0 -24px; padding: 20px 24px 24px; border-radius: 0; }
  /* Titel en ViaLuxury Ordernummer onder elkaar; de beige vlakjes (ook het hotelboekingsnummer) over de hele
     breedte, label links en nummer rechts. */
  .cf__receipt-titlerow { flex-direction: column; align-items: stretch; gap: 12px; margin: 0 0 16px; }
  .cf .cf__receipt-ref, .cf .cf__stay-ref { display: flex; justify-content: space-between; width: 100%; white-space: normal; }
  .cf__receipt { padding: 20px 16px; }
  /* Per hotel: de foto over de hele breedte naast de nummerbol; daaronder de naam, de sterren op een eigen regel,
     plaats · nachten · datums, de inclusies en het hotelboekingsnummer, alles links gelijk met de foto. */
  .cf__stay { grid-template-columns: 28px minmax(0, 1fr); column-gap: 12px; row-gap: 10px; }
  .cf__stay:not(:last-child)::before { left: 12px; top: 36px; bottom: -23px; }
  .cf__stay-dot { grid-row: 1 / span 2; height: 36px; }
  .cf__stay-img { grid-column: 2; width: 100%; height: auto; aspect-ratio: 16 / 9; }
  .cf__stay-body { grid-column: 2; }
  .cf__stars { display: block; margin: 2px 0 0; }
  .cf__stay-meta { margin: 4px 0 8px; }
  .cf__stay-items { gap: 4px; }
  .cf__stay-check { font-size: 16px; margin-top: 4px; }
  .cf__stay-ref { margin-top: 12px; }
  .cf__extras { padding-left: 0; }
  .cf__extra { grid-template-columns: 28px minmax(0, 1fr); column-gap: 12px; }
  .cf__gift-img { max-width: 300px; margin: 0 auto; }
}
</style>
