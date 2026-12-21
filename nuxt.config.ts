// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  ssr: true,

  runtimeConfig: {
    public: {
      // CARTO-basemap API-key voor de Leaflet-kaarten (zet NUXT_PUBLIC_CARTO_API_KEY
      // in .env; leeg = OpenStreetMap-tegels). Zie app/utils/mapTiles.ts.
      cartoApiKey: '',
    },
  },

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
    // First Release prototype — actively developed. All components
    // auto-imported with a `FirstRelease` prefix.
    {
      path: '~/components-first-release',
      prefix: 'FirstRelease',
      pathPrefix: false,
    },
    // Countdown — losstaande kopie van Release 1 waarin de features worden
    // uitgeprobeerd. Niet automatisch gesynchroniseerd met R1.
    {
      path: '~/components-countdown',
      prefix: 'Countdown',
      pathPrefix: false,
    },
    // Second Release prototype — full independent copy of First Release.
    // All components auto-imported with a `SecondRelease` prefix.
    {
      path: '~/components-second-release',
      prefix: 'SecondRelease',
      pathPrefix: false,
    },
    // Multi Hotel Trip prototype — namespaced copy of First Release plus the
    // checkout (room table) merged in from the flexibel-annuleren prototype.
    // Kept in sync with R1 via scripts/sync-r1-to-mht.sh. All components
    // auto-imported with a `MultiHotelTrip` prefix.
    {
      path: '~/components-multi-hotel-trip',
      prefix: 'MultiHotelTrip',
      pathPrefix: false,
    },
    // MVP 12-11-2026 — losstaande kopie van MHT (scripts/copy-mht-to-mvp.sh),
    // teruggeschaald naar de MVP-definitie; wordt niet gesynchroniseerd.
    {
      path: '~/components-mvp-trip',
      prefix: 'MvpTrip',
      pathPrefix: false,
    },
    // Prijscommunicatie — losstaande kopie van R1 (scripts/copy-r1-to-prijscommunicatie.sh)
    // waarin varianten van de prijsweergave naast elkaar staan; niet gesynchroniseerd.
    {
      path: '~/components-prijscommunicatie',
      prefix: 'Prijscommunicatie',
      pathPrefix: false,
    },
    // Huisstijl variants — frozen snapshot of the 5-homepage prototype.
    {
      path: '~/components-huisstijl',
      prefix: 'Huisstijl',
      pathPrefix: false,
    },
    // Northstar concept — frozen snapshot of the user-test prototype.
    {
      path: '~/components-northstar',
      prefix: 'Northstar',
      pathPrefix: false,
    },
    // NOTE: the reusable component library (~/lib/primitives + ~/lib/
    // components) is intentionally NOT auto-imported. Its components use
    // plain, prefix-less names (Button, Input, DealCard, …) — some of
    // which collide with ~/components — so consumers import them by path:
    //   import Button from '~/lib/primitives/Button.vue'
  ],

  // Auto-import each prototype's composables + stores. Function names
  // are renamed per-prototype (`useFirstRelease*`, `useHuisstijl*`,
  // `useNorthstar*`) so they never collide.
  imports: {
    dirs: [
      'composables-first-release/**',
      'composables-countdown/**',
      'composables-second-release/**',
      'composables-multi-hotel-trip/**',
      'composables-mvp-trip/**',
      'composables-prijscommunicatie/**',
      'composables-huisstijl/**',
      'composables-northstar/**',
      'stores-first-release/**',
      'stores-countdown/**',
      'stores-second-release/**',
      'stores-multi-hotel-trip/**',
      'stores-mvp-trip/**',
      'stores-prijscommunicatie/**',
      'stores-huisstijl/**',
      'stores-northstar/**',
    ],
  },

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  hooks: {
    // Fake door-test "variabel reisgezelschap" (R1) heeft een eigen, deelbare URL:
    // /first-release/fake-door toont dezelfde homepage als /first-release/home, maar met de vlag
    // aan (zet app/middleware/fr-fakedoor.global.ts). Als alias hier en niet via definePageMeta in
    // home.vue, zodat de URL niet meesynct naar MHT.
    'pages:extend'(pages) {
      const home = pages.find(p => p.path === '/first-release/home')
      if (home) home.alias = ['/first-release/fake-door']
    },
  },

  css: [
    '~/assets/css/fonts.css',
    '~/assets/css/variables.css',
    '~/assets/css/typography.css',
    '~/assets/css/base.css',
    'leaflet/dist/leaflet.css',
    'leaflet.markercluster/dist/MarkerCluster.css',
    '~/assets/css/leaflet-overrides.css',
    '~/assets/css/mht-trip-map.css',
    '~/assets/css/mvp-trip-map.css',
    '~/assets/css/variant-2.css',
    '~/assets/css/fr-variant-6.css',
    '~/assets/css/fr-home-variants.css',
    '~/assets/css/cd-variant-6.css',
    '~/assets/css/cd-home-variants.css',
    '~/assets/css/sr-variant-6.css',
    '~/assets/css/sr-home-variants.css',
    '~/assets/css/mht-variant-6.css',
    '~/assets/css/mht-home-variants.css',
    '~/assets/css/mvp-variant-6.css',
    '~/assets/css/mvp-home-variants.css',
    '~/assets/css/pc-variant-6.css',
    '~/assets/css/pc-home-variants.css',
    // Checkout (room table) design system, scoped under .mht-checkout.
    '~/assets/css/fr-checkout.css',
    '~/assets/css/cd-checkout.css',
    '~/assets/css/mht-checkout.css',
    '~/assets/css/mvp-checkout.css',
    '~/assets/css/pc-checkout.css',
    '~/assets/css/home-categories.css',
  ],

  nitro: {
    compressPublicAssets: true,
    routeRules: {
      '/images/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
      '/fonts/**':  { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    },
  },

  app: {
    head: {
      // `data-fr-variant="6"` is set during SSR so the v6 design CSS
      // (1200 px container etc.) applies on first paint — without it,
      // the page briefly renders at the legacy 1137 px width and then
      // jumps to 1200 px once the client-side watcher mounts.
      htmlAttrs: { lang: 'nl', 'data-fr-variant': '6', 'data-sr-variant': '6', 'data-mht-variant': '6', 'data-mvp-variant': '6', 'data-pc-variant': '6' },
      title: 'Via Luxury - Luxe Hotel Arrangementen',
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preload', as: 'font', type: 'font/ttf', crossorigin: '',
          href: '/fonts/recoleta/Recoleta-SemiBold.ttf' },
        { rel: 'preload', as: 'font', type: 'font/ttf', crossorigin: '',
          href: '/fonts/basis-grotesque/basisgrotesque-regular.ttf' },
      ],
      meta: [
        { name: 'description', content: 'Ontdek exclusieve hotelarrangementen bij Via Luxury. Boek luxe verblijven met ontbijt, diner en meer.' },
        { property: 'og:type',  content: 'website' },
        { property: 'og:title', content: 'Via Luxury — Luxe hotel experiences' },
        { property: 'og:description', content: 'Unieke arrangementen, samengesteld door het ViaLuxury team' },
        { property: 'og:url', content: 'https://vialuxury.nl' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
    },
  },
})
