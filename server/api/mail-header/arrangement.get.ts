// Haalt de gegevens van een vakantie op vialuxury.com op, zodat de headertool op /mail-headers
// met de echte titel, foto's, prijs en korting kan werken. De vakantiepagina is een Nuxt-app:
// alles staat in de payload onder id="__NUXT_DATA__" (devalue: een platte lijst waarin velden
// naar elkaar verwijzen, de route-node staat op plek 5). Zelfde aanpak als scripts/mhr-reisdata.py.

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

const asset = (url?: string | null) => url || null

const SOORT: Record<string, string> = { car: 'Autovakantie', bike: 'Fietsvakantie', train: 'Treinvakantie' }

export default defineEventHandler(async (event) => {
  const { url = '' } = getQuery(event) as { url?: string }
  const schoon = String(url).trim()
  // Een hele link (rondreis of hotelarrangement) of alleen de slug
  const soort = /hotelarrangementen/.test(schoon) ? 'hotelarrangementen' : /vakanties/.test(schoon) ? 'vakanties' : ''
  const slug = schoon.replace(/^.*\/(vakanties|hotelarrangementen)\//, '').replace(/[?#].*$/, '').replace(/\/$/, '')
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Geef de link van een vakantie of hotelarrangement op vialuxury.com' })
  }

  const lijst = (v: unknown): any[] => (Array.isArray(v) ? v : [])

  /** De route-node van een pagina; null als die pagina geen arrangement is. */
  async function haal(pad: string) {
    let html: string
    try {
      html = await $fetch<string>(`https://vialuxury.com/nl-NL/${pad}/${slug}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, responseType: 'text' })
    } catch {
      return null
    }
    const payload = html.match(/id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1]
    if (!payload) return null
    const node = deref(JSON.parse(payload) as unknown[], 5)
    return node && typeof node === 'object' && typeof node.title === 'string' && node.title ? node : null
  }

  // Staat het soort niet in de link, dan proberen we eerst de rondreizen en daarna de hotels
  const paden = soort ? [soort] : ['vakanties', 'hotelarrangementen']
  let r: any = null
  let pad = paden[0]!
  for (const kandidaat of paden) {
    r = await haal(kandidaat)
    if (r) { pad = kandidaat; break }
  }
  if (!r) {
    throw createError({ statusCode: 404, statusMessage: 'Op deze link staat geen vakantie of hotelarrangement. Plak de link van een pagina van vialuxury.com.' })
  }
  const pagina = `https://vialuxury.com/nl-NL/${pad}/${slug}`

  const legs = lijst(r.legs)
  const hotels = legs.map((leg, i) => ({
    nr: i + 1,
    name: leg?.hotel?.name ?? '',
    place: leg?.hotel?.city ?? '',
    nights: leg?.nights ?? 0,
    image: asset(leg?.photos?.[0]?.full ?? leg?.photos?.[0]?.thumbnail),
  }))
  const photos = lijst(r.photos).map((p: any) => asset(p?.full)).filter(Boolean) as string[]
  const laagste = r?.lowestRateDetails ?? {}
  const nachten = r?.totalNights ?? r?.numberOfNights ?? null
  const hotelNaam = r?.hotel?.name ?? ''
  const soortTekst = legs.length
    ? `${SOORT[r?.travelMode ?? 'car'] ?? 'Autovakantie'}${hotels.length > 1 ? ` met ${hotels.length} hotels` : ''}`
    : [hotelNaam, nachten ? `${nachten} ${nachten === 1 ? 'nacht' : 'nachten'}` : ''].filter(Boolean).join(' · ')

  return {
    slug: r?.permalink ?? slug,
    title: r?.title ?? '',
    tripType: soortTekst,
    places: hotels.map(h => h.place).filter(Boolean),
    nights: nachten,
    price: laagste?.price ?? null,
    // De laagste prijs uit de hele kalender, met de dag waarop die geldt
    priceDate: laagste?.cheapestReservationDate ?? null,
    original: laagste?.oldPrice ?? null,
    discount: r?.discount ?? laagste?.discount ?? null,
    includes: lijst(r.includes).map((i: any) => i?.title).filter(Boolean) as string[],
    photos: [...photos, ...hotels.map(h => h.image).filter(Boolean) as string[]],
    url: pagina,
  }
})
