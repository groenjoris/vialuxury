// Haalt een thema van vialuxury.com op (de zoekpagina met ?theme=...), zodat de headertool ook
// een themamail kan maken: niet één arrangement, maar een selectie. De zoekpagina is dezelfde
// Nuxt-app als de arrangementspagina's: alles staat in de payload onder id="__NUXT_DATA__"
// (devalue: een platte lijst waarin velden naar elkaar verwijzen). De knoop met de resultaten
// zoeken we op aan zijn velden, want die staat niet altijd op dezelfde plek.

/** Een waarde uit de platte devalue-lijst uitpakken. */
function deref(flat: unknown[], i: unknown, diepte = 0): any {
  if (diepte > 12 || typeof i !== 'number' || i >= flat.length) return i
  const v = flat[i]
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === 'string' && ['ShallowReactive', 'Reactive', 'Ref', 'EmptyRef'].includes(v[0])) {
      return deref(flat, v[1], diepte + 1)
    }
    return v.map(x => deref(flat, x, diepte + 1))
  }
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, deref(flat, x, diepte + 1)]))
  }
  return v
}

const lijst = (v: unknown): any[] => (Array.isArray(v) ? v : [])

/** De foto's komen als kaartformaat binnen (?key=card); zonder die sleutel is het de grote versie. */
const groot = (url?: string | null) => (url ? String(url).replace(/\?.*$/, '') : null)

export default defineEventHandler(async (event) => {
  const { url = '' } = getQuery(event) as { url?: string }
  const schoon = String(url).trim()
  // Een hele zoeklink of alleen de themanaam
  const slug = (schoon.match(/[?&]theme=([^&#]+)/)?.[1] ?? schoon).replace(/[?#].*$/, '').replace(/\/$/, '')
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Geef de link van een thema op vialuxury.com (zoeken?theme=...)' })
  }

  const pagina = `https://vialuxury.com/nl-NL/zoeken?theme=${slug}`
  let html: string
  try {
    html = await $fetch<string>(pagina, { headers: { 'User-Agent': 'Mozilla/5.0' }, responseType: 'text' })
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Deze zoekpagina is niet op te halen. Klopt de link?' })
  }
  const payload = html.match(/id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1]
  if (!payload) throw createError({ statusCode: 502, statusMessage: 'De zoekpagina gaf geen gegevens terug' })

  const flat = JSON.parse(payload) as unknown[]
  const plek = flat.findIndex(v => !!v && typeof v === 'object' && !Array.isArray(v) && 'packages' in (v as object) && 'searchPageContent' in (v as object))
  const r = plek >= 0 ? deref(flat, plek) : null
  if (!r) throw createError({ statusCode: 404, statusMessage: 'Op deze link staat geen thema. Plak de link van een zoekpagina met een thema.' })

  const themas = lijst(r.filterOptions?.theme)
    .map((t: any) => ({ slug: t?.publicId ?? '', naam: t?.text ?? '', aantal: t?.count ?? null }))
    .filter(t => t.slug && t.naam)
  const filter = lijst(r.searchFilters).find((f: any) => f?.filterType === 'theme' && f?.publicId === slug)
  const naam = filter?.text ?? themas.find(t => t.slug === slug)?.naam ?? ''
  if (!naam) {
    throw createError({ statusCode: 404, statusMessage: 'Dit thema bestaat niet (meer) op vialuxury.com' })
  }

  const arrangementen = lijst(r.packages).map((p: any) => {
    const laagste = p?.lowestRateDetails ?? {}
    // Rondreizen staan onder /vakanties, hotelarrangementen onder /hotelarrangementen
    const pad = p?.offerType === 'route' ? 'vakanties' : 'hotelarrangementen'
    return {
      slug: p?.permalink ?? '',
      title: p?.cardTitle ?? p?.title ?? '',
      subtitle: p?.cardSubtitle ?? '',
      place: p?.location ?? '',
      country: p?.country ?? '',
      nights: p?.numberOfNights ?? null,
      stars: p?.rating ?? null,
      rondreis: p?.offerType === 'route',
      price: laagste?.price ?? null,
      original: laagste?.oldPrice ?? null,
      discount: laagste?.discount ?? null,
      includes: lijst(p.includes).filter((i: any) => typeof i === 'string') as string[],
      photos: lijst(p.imageUrls).map(groot).filter(Boolean) as string[],
      url: `https://vialuxury.com/nl-NL/${pad}/${p?.permalink ?? ''}`,
    }
  }).filter(a => a.slug && a.photos.length)

  return {
    slug,
    naam,
    // De kop en de tekst die op de zoekpagina zelf boven de resultaten staan
    title: r.searchPageContent?.title ?? naam,
    promo: r.searchPageContent?.promotionText ?? '',
    aantal: r.pagination?.totalCount ?? arrangementen.length,
    priceFrom: r.priceRange?.min ?? null,
    priceTo: r.priceRange?.max ?? null,
    themas,
    arrangementen,
    url: pagina,
  }
})
