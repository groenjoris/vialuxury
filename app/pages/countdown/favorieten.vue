<template>
  <div class="fav-page">
    <CountdownSiteHeader />

    <main class="container fav-page__main">
      <h1 class="fav-page__title">Jouw favorieten</h1>
      <!-- De bewaarde arrangementen staan in localStorage, dus pas in de browser
           bekend. Alles wat ervan afhangt rendert client-side. -->
      <ClientOnly>
      <p class="fav-page__lead">
        {{ items.length
          ? `${items.length} ${items.length === 1 ? 'arrangement' : 'arrangementen'} bewaard`
          : 'Nog niets bewaard.' }}
      </p>

      <div v-if="items.length" class="fav-page__grid">
        <CountdownDealCard
          v-for="item in items"
          :key="item.hotel.id"
          :hotel="item.hotel"
          :deal="item.deal"
          :grid-mode="true"
          :hide-bar="true"
          timer-stijl="plat"
        />
      </div>

      <div v-else class="fav-page__empty">
        <p class="fav-page__empty-text">
          Tik op het hartje bij een arrangement om het hier te bewaren.
        </p>
        <NuxtLink to="/countdown/search" class="fav-page__empty-cta">Bekijk alle arrangementen</NuxtLink>
      </div>
      </ClientOnly>
    </main>

    <CountdownSiteFooter />
  </div>
</template>

<script setup lang="ts">
// Countdown-prototype: de bewaarde arrangementen (het hartje op de kaarten en
// op de arrangementpagina). De header linkte hier al naar. De kaarten zijn
// dezelfde als op de homepage, dus het arrangement met de tijdelijke actie
// toont ook hier zijn aflopende klok.
import { mappedHotels } from '~/data/deals-mapper'
import { pickPrimaryDeal } from '~/utils-countdown/primaryDeal'
import { useCountdownFavorites } from '~/composables-countdown/useCountdownFavorites'

const { favorites } = useCountdownFavorites()

/** Het hartje bewaart de hotel-slug (of, zonder hotel, de deal-slug). */
const items = computed(() => {
  const keys = [...favorites]
  return keys
    .map((key) => {
      const hotel = mappedHotels.find(h => h.slug === key)
        ?? mappedHotels.find(h => h.deals.some(d => d.slug === key))
      if (!hotel) return null
      const deal = hotel.deals.find(d => d.slug === key) ?? pickPrimaryDeal(hotel.deals)
      return { hotel, deal }
    })
    .filter((x): x is { hotel: typeof mappedHotels[number]; deal: ReturnType<typeof pickPrimaryDeal> } => !!x)
})

useHead({ title: 'Jouw favorieten | ViaLuxury' })
</script>

<style scoped>
.fav-page {
  background: var(--color-bg-page, #F7F5F2);
  min-height: 100vh;
}

.fav-page__main {
  padding: 32px 24px 64px;
}

.fav-page__title {
  font-family: var(--font-heading);
  font-size: 32px;
  line-height: 1.2;
  margin: 0 0 4px;
}

.fav-page__lead {
  color: var(--color-text-secondary);
  margin: 0 0 24px;
}

.fav-page__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

@media (max-width: 900px) {
  .fav-page__grid { grid-template-columns: 1fr; }
  .fav-page__title { font-size: 26px; }
}

.fav-page__empty {
  background: #fff;
  border-radius: 12px;
  padding: 40px 24px;
  text-align: center;
}

.fav-page__empty-text {
  margin: 0 0 16px;
  color: var(--color-text-secondary);
}

.fav-page__empty-cta {
  display: inline-block;
  background: var(--color-primary, #E8743B);
  color: #fff;
  border-radius: 8px;
  padding: 12px 20px;
  font-weight: 600;
  text-decoration: none;
}
</style>
