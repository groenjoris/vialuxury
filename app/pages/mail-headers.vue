<script setup lang="ts">
// Mailheaders — gereedschap om de header van een commerciële mail te maken: plak de link van een
// vakantie, een hotelarrangement of een thema, kies welke header erbij past (aan het voorbeeld te
// zien, niet aan een beschrijving), pas de voorgestelde teksten aan en download het beeld voor
// desktop en mobiel.
// Bij een thema (zoeken?theme=...) komen de foto's en de prijs van de zoekpagina: je kiest een
// foto uit de arrangementen die in dat thema zitten. Verder zijn de stappen hetzelfde.
// De gegevens komen van /api/mail-header/arrangement en /api/mail-header/thema; de foto's lopen via
// /api/mail-header/image, anders mag de browser het canvas niet downloaden.
// Maten, letters en kleuren zijn die van de mails zelf (email-designs/components/crm.tsx).
// De variant met de kop in de zwarte balk ("Header-titel") gaat niet door en staat er dus niet.

type Reis = {
  slug: string
  title: string
  tripType: string
  places: string[]
  nights: number | null
  price: string | null
  priceDate: string | null
  original: string | null
  discount: string | null
  includes: string[]
  photos: string[]
  url: string
}

/** Eén arrangement uit een thema, zoals het op de zoekpagina staat. */
type Arrangement = {
  slug: string
  title: string
  subtitle: string
  place: string
  country: string
  nights: number | null
  stars: number | null
  rondreis: boolean
  price: string | null
  original: string | null
  discount: string | null
  includes: string[]
  photos: string[]
  url: string
}

type Thema = {
  slug: string
  naam: string
  title: string
  promo: string
  aantal: number
  priceFrom: number | null
  priceTo: number | null
  themas: { slug: string; naam: string; aantal: number | null }[]
  arrangementen: Arrangement[]
  url: string
}

type Soort = { id: string; naam: string; opFoto: boolean; sub: boolean }

const soorten: Soort[] = [
  { id: 'native', naam: 'Native', opFoto: false, sub: false },
  { id: 'fototitel', naam: 'Titel op foto', opFoto: true, sub: false },
  { id: 'fototitelsub', naam: 'Titel op foto met subtekst', opFoto: true, sub: true },
]

const link = ref('https://vialuxury.com/nl-NL/vakanties/7-daagse-autovakantie-ardennen-elzas-bodensee')
const themaLink = ref('https://vialuxury.com/nl-NL/zoeken?theme=arrangementen-wellness-overnachting')
/** '' = niets, 'reis' of 'thema' = dat vak is aan het ophalen. */
const bezig = ref('')
const fout = ref('')
const foutThema = ref('')
const reis = ref<Reis | null>(null)
const thema = ref<Thema | null>(null)

const soort = ref('fototitelsub')
const foto = ref('')
const kop = ref('')
const sub = ref('')
const knop = ref('Bekijk de vakantie')
const bolAan = ref(true)
const bolKlein = ref('vanaf')
const bolGroot = ref('')

const huidig = computed(() => soorten.find(s => s.id === soort.value)!)

/** Eén stap per scherm: 1 = de reis of het thema, 2 = de header, 3 = tekst en download. */
const stappen = computed(() => [
  { n: 1, naam: thema.value ? 'Thema' : 'Reis' },
  { n: 2, naam: 'Header' },
  { n: 3, naam: 'Tekst' },
])
const laatste = 3
const stap = ref(1)
const verst = computed(() => (reis.value || thema.value ? laatste : 1))
/** De foto's waaruit je kiest: van het arrangement, of het hoofdbeeld van elk arrangement in
 *  het thema. */
const fotos = computed(() => (thema.value
  ? thema.value.arrangementen.map(a => a.photos[0]!).filter(Boolean)
  : reis.value?.photos ?? []))
/** Kleine versie van een foto voor de keuzeraster; het canvas gebruikt de grote. */
const klein = (f: string) => `/api/mail-header/image?src=${encodeURIComponent(/\?/.test(f) ? f : `${f}?key=card`)}`
function naar(n: number) {
  if (n < 1 || n > verst.value) return
  stap.value = n
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

/** Voorstellen voor de kop, gemaakt uit de titel van het arrangement. */
const kopIdeeen = computed(() => {
  const t = thema.value
  if (t) {
    const vanaf = t.priceFrom ? `€${t.priceFrom}` : ''
    // "Onze 30 mooiste wellnesshotels" werkt alleen als de themanaam een meervoud is
    const meervoud = /(hotels|arrangementen|vakanties|overnachtingen|hotelarrangementen)$/i.test(t.naam)
    return [...new Set([
      t.title,
      t.naam,
      vanaf ? `${t.naam} vanaf ${vanaf}` : '',
      meervoud ? `Onze ${t.aantal} mooiste ${t.naam.toLowerCase()}` : '',
    ].filter(Boolean))] as string[]
  }
  const r = reis.value
  if (!r) return [] as string[]
  // Hotelarrangementen hebben een titel met streepjes: "Hotel X | Culinair verblijf | incl. diner"
  if (r.title.includes('|')) {
    const d = r.title.split('|').map(s => s.trim()).filter(Boolean)
    return [...new Set([d[1], d[0], d[1] && d[2] ? `${d[1]}, ${d[2].toLowerCase()}` : '', d[2]].filter(Boolean))] as string[]
  }
  const m = r.title.match(/^(\d+)-daagse\s+\S+\s+(.*)$/)
  const dagen = m?.[1]
  const waar = (m?.[2] ?? r.title).replace(/\s*&\s*/g, ' en ')
  const delen = waar.split(/,| en /).map(d => d.trim()).filter(Boolean)
  return [...new Set([
    waar,
    dagen ? `${dagen} dagen ${waar}` : '',
    delen.length > 1 ? `Van de ${delen[0]} naar de ${delen[delen.length - 1]}` : '',
    dagen ? `${waar} in ${dagen} dagen` : '',
  ].filter(Boolean))] as string[]
})

/** Voorstellen voor de subtekst: altijd urgentie of social proof, nooit een opsomming van wat
 *  er inzit. Die staat verderop in de mail al, en hier moet de lezer juist in beweging komen. */
const subIdeeen = computed(() => {
  const t = thema.value
  if (t) {
    return [...new Set([
      `${t.aantal} arrangementen om uit te kiezen`,
      t.priceFrom ? `Vanaf €${t.priceFrom} voor twee personen` : '',
      'Beperkt aantal kamers beschikbaar',
      'Favoriet bij onze reizigers',
    ].filter(Boolean))] as string[]
  }
  const r = reis.value
  if (!r) return [] as string[]
  const rondreis = !r.title.includes('|')
  return [...new Set([
    'Vorig jaar volledig uitverkocht',
    'Beperkt aantal kamers beschikbaar',
    rondreis ? 'Onze best geboekte rondreis' : 'Een van onze best geboekte hotels',
    'Favoriet bij onze reizigers',
    rondreis ? 'Nog een paar vertrekdagen vrij' : 'Nog een paar data beschikbaar',
  ].filter(Boolean))] as string[]
})

/** De vanafprijs is de laagste prijs uit de hele kalender; hier staat op welke dag die geldt. */
const prijsUitleg = computed(() => {
  const t = thema.value
  if (t) return t.priceFrom ? `Laagste totaalprijs in dit thema, voor twee personen.` : ''
  const r = reis.value
  if (!r?.price) return ''
  const d = r.priceDate ? new Date(r.priceDate) : null
  const dag = d && !isNaN(+d) ? d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  return `Laagste prijs uit de kalender${dag ? ` (${dag})` : ''}.`
})

const knopIdeeen = computed(() => {
  const t = thema.value
  if (t) return [`Bekijk alle ${t.naam.toLowerCase()}`, 'Bekijk de arrangementen', 'Kies jouw arrangement']
  const r = reis.value
  if (!r) return [] as string[]
  return r.title.includes('|') ? ['Bekijk dit arrangement', 'Bekijk het hotel', 'Boek deze deal'] : ['Bekijk de vakantie', 'Bekijk de rondreis', 'Boek deze reis']
})

/** De prijs en de korting voor de actiebol: van het arrangement, of van het thema. */
const chipPrijs = computed(() => (thema.value ? (thema.value.priceFrom ? `€${thema.value.priceFrom}` : null) : reis.value?.price ?? null))
const chipKorting = computed(() => {
  if (!thema.value) return reis.value?.discount ?? null
  // De hoogste korting binnen het thema
  const kortingen = thema.value.arrangementen
    .map(a => Number(String(a.discount ?? '').replace(/[^\d]/g, '')))
    .filter(n => n > 0)
  return kortingen.length ? `-${Math.max(...kortingen)}%` : null
})

/** Overschakelen naar een ander thema vanuit de lijst van de zoekpagina zelf. */
function kiesThema(slug: string) {
  themaLink.value = `https://vialuxury.com/nl-NL/zoeken?theme=${slug}`
  ophalenThema(false)
}

/** Het vak met de vakantie of het hotelarrangement: een dedicated mail, drie stappen. */
async function ophalen(zelf = true) {
  fout.value = ''
  bezig.value = 'reis'
  try {
    const r = await $fetch<Reis>('/api/mail-header/arrangement', { query: { url: link.value } })
    thema.value = null
    reis.value = r
    // Alles wordt voorgesteld; daarna pas je het zelf aan
    foto.value = r.photos[0] ?? ''
    kop.value = kopIdeeen.value[0] ?? r.title
    sub.value = subIdeeen.value[0] ?? ''
    knop.value = knopIdeeen.value[0] ?? 'Bekijk de deal'
    bolAan.value = !!(r.price || r.discount)
    bolKlein.value = r.price ? 'vanaf' : ''
    bolGroot.value = r.price ?? r.discount ?? ''
    if (zelf) naar(2)
  } catch (e: any) {
    reis.value = null
    fout.value = e?.statusMessage || 'Ophalen is niet gelukt. Klopt de link?'
  } finally {
    bezig.value = ''
  }
}

/** Het vak met het thema: een themamail, met de stap erbij waarin je arrangementen uitlicht. */
async function ophalenThema(zelf = true) {
  foutThema.value = ''
  bezig.value = 'thema'
  try {
    const t = await $fetch<Thema>('/api/mail-header/thema', { query: { url: themaLink.value } })
    reis.value = null
    thema.value = t
    foto.value = t.arrangementen[0]?.photos[0] ?? ''
    kop.value = kopIdeeen.value[0] ?? t.title
    sub.value = subIdeeen.value[0] ?? ''
    knop.value = knopIdeeen.value[0] ?? 'Bekijk de arrangementen'
    bolAan.value = !!t.priceFrom
    bolKlein.value = 'vanaf'
    bolGroot.value = t.priceFrom ? `€${t.priceFrom}` : ''
    if (zelf) naar(2)
  } catch (e: any) {
    thema.value = null
    foutThema.value = e?.statusMessage || 'Ophalen is niet gelukt. Klopt de themalink?'
  } finally {
    bezig.value = ''
  }
}

/* ── Tekenen ────────────────────────────────────────────────────────────────────────────────── */

const beelden = new Map<string, HTMLImageElement>()
function laadBeeld(src: string): Promise<HTMLImageElement> {
  const bestaand = beelden.get(src)
  if (bestaand?.complete) return Promise.resolve(bestaand)
  return new Promise((klaar, mis) => {
    const img = new Image()
    img.onload = () => { beelden.set(src, img); klaar(img) }
    img.onerror = mis
    img.src = `/api/mail-header/image?src=${encodeURIComponent(src)}`
  })
}

/** Tekst afbreken op woorden, binnen een maximale breedte. */
function regels(ctx: CanvasRenderingContext2D, tekst: string, breedte: number): string[] {
  const uit: string[] = []
  let regel = ''
  for (const w of tekst.split(' ')) {
    const poging = regel ? `${regel} ${w}` : w
    if (ctx.measureText(poging).width > breedte && regel) {
      uit.push(regel)
      regel = w
    } else {
      regel = poging
    }
  }
  if (regel) uit.push(regel)
  return uit
}

/** Hoe licht de foto is in een stuk van het canvas (0 = zwart, 255 = wit). Elke zestiende pixel
 *  is genoeg; het gaat om de indruk, niet om de precieze waarde. */
function helderheid(ctx: CanvasRenderingContext2D, x: number, y: number, b: number, h: number) {
  if (b < 1 || h < 1) return 128
  const d = ctx.getImageData(x, y, b, h).data
  let som = 0
  let n = 0
  for (let i = 0; i < d.length; i += 4 * 16) {
    som += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!
    n++
  }
  return n ? som / n : 128
}

function rondeHoek(ctx: CanvasRenderingContext2D, x: number, y: number, b: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + b, y, x + b, y + h, r)
  ctx.arcTo(x + b, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + b, y, r)
  ctx.closePath()
}

const regelsD = ref(0)
const regelsM = ref(0)
/** Te lang: op desktop meer dan twee regels, of op mobiel meer dan drie (dan duwt de kop de
 *  subtekst tegen de actiebol aan). */
const telang = computed(() => regelsD.value > 2 || regelsM.value > 3)

async function teken(canvas: HTMLCanvasElement | null, variant: Soort, mobiel: boolean, meten = false) {
  if (!canvas || !foto.value) return
  const w = mobiel ? 390 : 700
  const h = mobiel ? 230 : 352
  const marge = mobiel ? 16 : 32
  canvas.width = w * 2
  canvas.height = h * 2
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(2, 0, 0, 2, 0, 0)

  // Foto bijgesneden als "cover"
  const img = await laadBeeld(foto.value)
  const schaal = Math.max(w / img.width, h / img.height)
  ctx.drawImage(img, (w - img.width * schaal) / 2, (h - img.height * schaal) / 2, img.width * schaal, img.height * schaal)

  if (!variant.opFoto) return // Native: alleen de foto

  // Het waas past zich aan de foto aan: op een donkere foto (bos, avondlucht) is een zwaar waas
  // modderig, op een lichte foto (lucht, zee) is het juist nodig om de kop leesbaar te houden.
  const boven = helderheid(ctx, 0, 0, canvas.width, Math.round(canvas.height * 0.45))
  const onder = helderheid(ctx, 0, Math.round(canvas.height * 0.62), canvas.width, Math.round(canvas.height * 0.38))
  const mate = (l: number) => Math.min(Math.max((l - 70) / 110, 0), 1)
  const mb = mate(boven)
  const mo = mate(onder)

  // Het waas blijft bij de tekst in de top en is daaronder meteen weg; de foto hoort te zien te
  // zijn. Met een subtekst loopt het iets verder door dan zonder.
  const top = 0.26 + 0.34 * mb
  const eind = variant.sub ? (mobiel ? 0.46 : 0.38) : 0.30
  const v = ctx.createLinearGradient(0, 0, 0, h)
  v.addColorStop(0, `rgba(0,0,0,${top.toFixed(3)})`)
  v.addColorStop(eind * 0.55, `rgba(0,0,0,${(top * 0.45).toFixed(3)})`)
  v.addColorStop(eind, 'rgba(0,0,0,0)')
  v.addColorStop(0.78, 'rgba(0,0,0,0)')
  v.addColorStop(1, `rgba(0,0,0,${(0.14 + 0.26 * mo).toFixed(3)})`)
  ctx.fillStyle = v
  ctx.fillRect(0, 0, w, h)

  // Kop
  const kopGrootte = mobiel ? 32 : 44
  ctx.font = `600 ${kopGrootte}px Recoleta, Georgia, serif`
  ctx.fillStyle = '#FFFFFF'
  ctx.textBaseline = 'top'
  ctx.shadowColor = `rgba(0,0,0,${(0.38 + 0.22 * (1 - mb)).toFixed(3)})`
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 1
  const lijnen = regels(ctx, kop.value, w - marge * 2 - (mobiel ? 90 : 0))
  if (meten) {
    if (mobiel) regelsM.value = lijnen.length
    else regelsD.value = lijnen.length
  }
  let y = mobiel ? 16 : 24
  for (const l of lijnen.slice(0, 4)) {
    ctx.fillText(l, marge, y)
    y += kopGrootte * 1.1
  }

  // Subtekst
  if (variant.sub && sub.value) {
    ctx.font = `500 ${mobiel ? 16 : 20}px "Basis Grotesque", Arial, sans-serif`
    ctx.shadowBlur = 10
    ctx.fillText(sub.value, marge, y + (mobiel ? 6 : 8))
  }
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0

  // Knop: op desktop op de foto, op mobiel staat hij in de mail onder de foto
  if (!mobiel && knop.value) {
    ctx.font = '700 16px "Basis Grotesque", Arial, sans-serif'
    const tekst = `${knop.value}   ›`
    const breedte = ctx.measureText(tekst).width + 56
    const hoogte = 48
    ctx.fillStyle = '#FB862C'
    rondeHoek(ctx, marge, h - 24 - hoogte, breedte, hoogte, 6)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.textBaseline = 'middle'
    ctx.fillText(tekst, marge + 28, h - 24 - hoogte / 2 + 1)
    ctx.textBaseline = 'top'
  }

  // Actiebol rechtsonder. Wat je intypt moet er altijd in passen: de tekst krimpt mee en een
  // lange regel breekt in tweeën, zodat hij nooit over de rand van de bol loopt.
  if (bolAan.value && bolGroot.value) {
    const d = mobiel ? 94 : 104
    const straal = d / 2
    ctx.save()
    ctx.translate(w - marge - d / 2, h - (mobiel ? 16 : 20) - d / 2)
    ctx.rotate((-8 * Math.PI) / 180)
    ctx.fillStyle = '#FB862C'
    ctx.beginPath()
    ctx.arc(0, 0, straal, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Hoeveel ruimte is er op deze hoogte in de bol, met wat lucht langs de rand
    const ruimte = (y: number) => 2 * Math.sqrt(Math.max(straal * straal - y * y, 1)) * 0.86
    const letter = (grootte: number, vet: boolean) =>
      `${vet ? 700 : 500} ${grootte}px "Basis Grotesque", Arial, sans-serif`

    type Regel = { tekst: string; grootte: number; vet: boolean }
    const regels: Regel[] = []
    if (bolKlein.value) regels.push({ tekst: bolKlein.value, grootte: mobiel ? 13 : 14, vet: false })

    // Past de grote regel in één keer? Anders in tweeën, op de beste plek
    const groot = mobiel ? 26 : 28
    const woorden = bolGroot.value.trim().split(/\s+/)
    ctx.font = letter(groot, true)
    if (woorden.length > 1 && ctx.measureText(bolGroot.value).width > ruimte(0) * 1.15) {
      let beste = 1
      let smalst = Infinity
      for (let i = 1; i < woorden.length; i++) {
        const a = ctx.measureText(woorden.slice(0, i).join(' ')).width
        const b = ctx.measureText(woorden.slice(i).join(' ')).width
        if (Math.max(a, b) < smalst) { smalst = Math.max(a, b); beste = i }
      }
      regels.push({ tekst: woorden.slice(0, beste).join(' '), grootte: groot, vet: true })
      regels.push({ tekst: woorden.slice(beste).join(' '), grootte: groot, vet: true })
    } else {
      regels.push({ tekst: bolGroot.value, grootte: groot, vet: true })
    }

    // Twee rondjes: eerst de hoogtes schatten, dan elke regel passend maken
    for (let ronde = 0; ronde < 2; ronde++) {
      const hoogte = regels.reduce((n, r) => n + r.grootte * 1.12, 0)
      let y = -hoogte / 2
      for (const r of regels) {
        const midden = y + (r.grootte * 1.12) / 2
        const rand = Math.abs(midden) + r.grootte * 0.42
        const max = ruimte(Math.min(rand, straal - 1))
        while (r.grootte > 9) {
          ctx.font = letter(r.grootte, r.vet)
          if (ctx.measureText(r.tekst).width <= max) break
          r.grootte -= 1
        }
        y += r.grootte * 1.12
      }
    }

    const hoogte = regels.reduce((n, r) => n + r.grootte * 1.12, 0)
    let y = -hoogte / 2
    for (const r of regels) {
      ctx.font = letter(r.grootte, r.vet)
      ctx.fillText(r.tekst, 0, y + (r.grootte * 1.12) / 2)
      y += r.grootte * 1.12
    }

    ctx.restore()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
  }
}

const canvasD = ref<HTMLCanvasElement | null>(null)
const canvasM = ref<HTMLCanvasElement | null>(null)
const minis: Record<string, HTMLCanvasElement | null> = {}

async function tekenAlles() {
  await nextTick()
  await Promise.all([
    teken(canvasD.value, huidig.value, false, true),
    teken(canvasM.value, huidig.value, true, true),
    ...soorten.map(s => teken(minis[s.id] ?? null, s, false)),
  ])
}

watch([reis, thema, soort, foto, kop, sub, knop, bolAan, bolKlein, bolGroot], () => { tekenAlles() }, { deep: true })

onMounted(async () => {
  // De letters moeten geladen zijn voordat het canvas ze kan gebruiken
  if (document.fonts) {
    await Promise.all([
      document.fonts.load('600 44px Recoleta'),
      document.fonts.load('700 16px "Basis Grotesque"'),
      document.fonts.load('500 20px "Basis Grotesque"'),
    ])
  }
  // Alvast ophalen zodat de voorbeelden klaarstaan, maar je begint gewoon bij stap 1
  await ophalen(false)
})

function jpg(canvas: HTMLCanvasElement | null): Promise<Blob | null> {
  return new Promise(klaar => (canvas ? canvas.toBlob(klaar, 'image/jpeg', 0.9) : klaar(null)))
}

function bewaar(blob: Blob, naam: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = naam
  a.click()
  URL.revokeObjectURL(a.href)
}

/** Desktop en mobiel samen in één zip. */
async function download() {
  const naam = thema.value ? `thema-${thema.value.slug}` : reis.value?.slug
  if (!naam) return
  const basis = `${naam}_${soort.value}`
  const [d, m] = await Promise.all([jpg(canvasD.value), jpg(canvasM.value)])
  if (!d || !m) return
  const zip = maakZip([
    { naam: `${basis}_desktop.jpg`, data: new Uint8Array(await d.arrayBuffer()) },
    { naam: `${basis}_mobiel.jpg`, data: new Uint8Array(await m.arrayBuffer()) },
  ])
  bewaar(zip, `${basis}.zip`)
}

useHead({ title: 'Mailheaders — ViaLuxury' })
</script>

<template>
  <div class="mh">
    <!-- Dezelfde donkere balk met logo als op vialuxury.com -->
    <div class="mh__bar">
      <div class="mh__bar-in">
        <NuxtLink to="/" class="mh__logo"><img src="/images/logo-vialuxury-horizontal.svg" alt="ViaLuxury"></NuxtLink>
        <span class="mh__bar-naam">E-mailmarketing</span>
        <NuxtLink class="mh__back" to="/">Terug naar start</NuxtLink>
      </div>
    </div>

    <div class="mh__in">
    <header class="mh__top">
      <h1 class="mh__title">Mailheaders</h1>
    </header>

    <!-- Waar je bent; terug mag altijd, vooruit pas als de reis binnen is -->
    <nav class="mh__stappen">
      <button
        v-for="st in stappen" :key="st.n" class="mh__stapknop"
        :class="{ 'mh__stapknop--aan': stap === st.n, 'mh__stapknop--kan': st.n <= verst }"
        :disabled="st.n > verst" @click="naar(st.n)"
      >
        <span class="mh__stapnr">{{ st.n }}</span>{{ st.naam }}
      </button>
    </nav>

    <!-- Stap 1: twee vakken, een voor een losse reis en een voor een thema -->
    <section v-show="stap === 1" class="mh__block">
      <h2 class="mh__h2">Welke mail?</h2>

      <label class="mh__label" for="link">Link van de vakantie of het hotelarrangement</label>
      <div class="mh__zoek">
        <input id="link" v-model="link" class="mh__input" type="url" placeholder="https://vialuxury.com/nl-NL/vakanties/…" @keyup.enter="ophalen()">
        <button class="mh__knop" :disabled="!!bezig" @click="ophalen()">{{ bezig === 'reis' ? 'Bezig…' : 'Haal op' }}</button>
      </div>
      <p v-if="fout" class="mh__fout">{{ fout }}</p>
      <p v-else-if="reis" class="mh__gevonden">
        {{ reis.title }} · {{ reis.tripType }}<span v-if="reis.price"> · vanaf {{ reis.price }}</span><span v-if="reis.discount"> · {{ reis.discount }}</span>
      </p>

      <div class="mh__of"><span>of</span></div>

      <label class="mh__label" for="themalink">Link van een thema</label>
      <div class="mh__zoek">
        <input id="themalink" v-model="themaLink" class="mh__input" type="url" placeholder="https://vialuxury.com/nl-NL/zoeken?theme=…" @keyup.enter="ophalenThema()">
        <button class="mh__knop" :disabled="!!bezig" @click="ophalenThema()">{{ bezig === 'thema' ? 'Bezig…' : 'Haal op' }}</button>
      </div>
      <p v-if="foutThema" class="mh__fout">{{ foutThema }}</p>
      <p v-else-if="thema" class="mh__gevonden">
        {{ thema.title }} · {{ thema.aantal }} arrangementen<span v-if="thema.priceFrom"> · vanaf €{{ thema.priceFrom }}</span>
      </p>

      <!-- De thema's van de zoekpagina zelf, zodat je niet steeds een link hoeft te plakken -->
      <div v-if="thema" class="mh__veld">
        <span class="mh__label">Ander thema</span>
        <div class="mh__chips">
          <button
            v-for="t in thema.themas" :key="t.slug" class="mh__chip"
            :class="{ 'mh__chip--aan': t.slug === thema.slug }" @click="kiesThema(t.slug)"
          >{{ t.naam }}<span v-if="t.aantal"> ({{ t.aantal }})</span></button>
        </div>
      </div>
    </section>

    <template v-if="reis || thema">
      <!-- Welke header, te zien aan het voorbeeld -->
      <section v-show="stap === 2" class="mh__block">
        <h2 class="mh__h2">Welke header?</h2>
        <div class="mh__keuzes">
          <button v-for="s in soorten" :key="s.id" class="mh__keuze" :class="{ 'mh__keuze--aan': soort === s.id }" @click="soort = s.id">
            <span class="mh__mini">
              <canvas :ref="el => { minis[s.id] = el as HTMLCanvasElement }" class="mh__mini-canvas" />
              <span v-if="!s.opFoto" class="mh__mini-balk">
                <span class="mh__mini-kop">{{ kop }}</span>
                <span class="mh__mini-knop">{{ knop }}</span>
              </span>
            </span>
            <span class="mh__keuze-naam">{{ s.naam }}</span>
          </button>
        </div>
      </section>

      <!-- De teksten links, het voorbeeld en de download rechts -->
      <div v-show="stap === 3" class="mh__werk">
      <section class="mh__block">
        <h2 class="mh__h2">Tekst</h2>

        <div class="mh__veld">
          <span class="mh__label">Foto</span>
          <div class="mh__fotos">
            <button v-for="f in fotos" :key="f" class="mh__foto" :class="{ 'mh__foto--aan': foto === f }" :title="foto === f ? 'Deze foto staat in de header' : 'Gebruik deze foto'" @click="foto = f">
              <img :src="klein(f)" alt="" loading="lazy">
            </button>
          </div>
        </div>

        <div class="mh__veld">
          <label class="mh__label" for="kop">Kop</label>
          <input id="kop" v-model="kop" class="mh__input" type="text">
          <p v-if="telang" class="mh__waarschuwing">Te lang voor mobiel.</p>
          <div class="mh__chips">
            <button v-for="i in kopIdeeen" :key="i" class="mh__chip" @click="kop = i">{{ i }}</button>
          </div>
        </div>

        <div v-if="huidig.sub" class="mh__veld">
          <label class="mh__label" for="sub">Subtekst</label>
          <input id="sub" v-model="sub" class="mh__input" type="text">
          <p class="mh__hint">Urgentie of social proof, geen opsomming.</p>
          <div class="mh__chips">
            <button v-for="i in subIdeeen" :key="i" class="mh__chip" @click="sub = i">{{ i }}</button>
          </div>
        </div>

        <div v-if="huidig.opFoto" class="mh__veld">
          <label class="mh__label" for="knop">Knoptekst</label>
          <input id="knop" v-model="knop" class="mh__input mh__input--kort" type="text">
          <div class="mh__chips">
            <button v-for="i in knopIdeeen" :key="i" class="mh__chip" @click="knop = i">{{ i }}</button>
          </div>
        </div>

        <div v-if="huidig.opFoto" class="mh__veld">
          <span class="mh__label">Actiebol</span>
          <div class="mh__bol">
            <label class="mh__aan"><input v-model="bolAan" type="checkbox"> Tonen</label>
            <input v-model="bolKlein" class="mh__input mh__input--mini" type="text" aria-label="Kleine regel" :disabled="!bolAan">
            <input v-model="bolGroot" class="mh__input mh__input--mini" type="text" aria-label="Grote regel" :disabled="!bolAan">
          </div>
          <p v-if="prijsUitleg" class="mh__hint">{{ prijsUitleg }}</p>
          <div class="mh__chips">
            <button v-if="chipPrijs" class="mh__chip" @click="bolAan = true; bolKlein = 'vanaf'; bolGroot = chipPrijs!">vanaf {{ chipPrijs }}</button>
            <button v-if="chipKorting" class="mh__chip" @click="bolAan = true; bolKlein = thema ? 'tot' : ''; bolGroot = chipKorting!">{{ thema ? 'tot ' : '' }}{{ chipKorting }}</button>
            <button v-if="thema" class="mh__chip" @click="bolAan = true; bolKlein = '', bolGroot = `${thema!.aantal} hotels`">{{ thema.aantal }} hotels</button>
            <button v-else class="mh__chip" @click="bolAan = true; bolKlein = 'nog'; bolGroot = '3 kamers'">nog 3 kamers</button>
          </div>
        </div>
      </section>

      <!-- Het voorbeeld schuift mee terwijl je typt -->
      <section class="mh__block mh__block--voor">
        <h2 class="mh__h2">Zo wordt hij</h2>
        <div class="mh__refs">
          <figure class="mh__ref">
            <div class="mock mock--d">
              <div class="mock__bar">
                <img class="mock__logo" src="/images/logo-vialuxury-horizontal.png" alt="ViaLuxury">
                <img class="mock__trust" src="/images/mail/trustpilot-16000.png" alt="Trustpilot">
              </div>
              <canvas ref="canvasD" class="mock__canvas mock__canvas--d" />
              <div v-if="!huidig.opFoto" class="mock__beige">
                <span class="mock__kop">{{ kop }}</span>
                <span class="mock__knop">{{ knop }}</span>
              </div>
              <div class="mock__body"><i /><i /><i /></div>
            </div>
            <figcaption class="mh__cap">Desktop · 1400 × 704</figcaption>
          </figure>
          <figure class="mh__ref">
            <div class="mock mock--m">
              <div class="mock__bar">
                <img class="mock__logo" src="/images/logo-vialuxury-horizontal.png" alt="ViaLuxury">
                <img class="mock__trust" src="/images/mail/trustpilot-16000.png" alt="Trustpilot">
              </div>
              <canvas ref="canvasM" class="mock__canvas mock__canvas--m" />
              <div v-if="!huidig.opFoto" class="mock__beige">
                <span class="mock__kop">{{ kop }}</span>
                <span class="mock__knop">{{ knop }}</span>
              </div>
              <div v-else class="mock__knopbalk"><span class="mock__knop mock__knop--vol">{{ knop }}</span></div>
              <div class="mock__body"><i /><i /><i /></div>
            </div>
            <figcaption class="mh__cap">Mobiel · 780 × 460</figcaption>
          </figure>
        </div>

        <div class="mh__down-rij">
          <button class="mh__knop" @click="download">Download (zip)</button>
        </div>
      </section>
      </div>
    </template>

    <!-- Vorige en volgende -->
    <nav class="mh__door">
      <button v-if="stap > 1" class="mh__knop mh__knop--stil" @click="naar(stap - 1)">← Vorige</button>
      <!-- Op stap 1 breng "Haal op" je zelf naar de volgende stap -->
      <button v-if="stap > 1 && stap < 3" class="mh__knop" @click="naar(stap + 1)">Volgende →</button>
    </nav>

    </div>
  </div>
</template>

<style scoped>
/* Huisstijl van vialuxury.com: donkere balk met het logo, off-white pagina (#FBFAF8),
   witte blokken met een lichte rand, koppen in Recoleta en knoppen in het merkoranje. */
.mh {
  min-height: 100vh;
  background: #FBFAF8;
  font-family: var(--font-body);
  color: #141414;
  --mh-oranje: #FB862C;
  --mh-oranje-hover: #F56800;
  --mh-rand: #E5E5E5;
  --mh-grijs: #555555;
  --mh-stil: #8A8A8A;
}

/* Merkbalk */
.mh__bar { background: #141414; }
.mh__bar-in {
  max-width: 1000px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.mh__logo { display: block; line-height: 0; }
.mh__logo img { height: 17px; width: auto; display: block; }
.mh__bar-naam {
  padding-left: 16px;
  border-left: 1px solid rgba(255, 255, 255, .2);
  font-size: 14px;
  color: rgba(255, 255, 255, .75);
}
.mh__back {
  margin-left: auto;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .12);
  font-size: 13px;
  color: #fff;
  text-decoration: none;
}
.mh__back:hover { background: rgba(255, 255, 255, .2); }

.mh__in { max-width: 1080px; margin: 0 auto; padding: 48px 24px 96px; }

/* Stappenbalk */
.mh__stappen { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.mh__stapknop {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px 9px 9px;
  border: 1px solid var(--mh-rand);
  border-radius: 999px;
  background: #fff;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--mh-stil);
  cursor: not-allowed;
}
.mh__stapknop--kan { cursor: pointer; color: var(--mh-grijs); }
.mh__stapknop--kan:hover { border-color: #C9C9C9; }
.mh__stapknop--aan { border-color: #141414; background: #141414; color: #fff; }
.mh__stapnr {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #F1F0ED;
  font-size: 12px;
  font-weight: 700;
  color: #141414;
}
.mh__stapknop--aan .mh__stapnr { background: var(--mh-oranje); color: #fff; }

/* Tekst links, voorbeeld rechts */
.mh__werk { display: grid; grid-template-columns: minmax(0, 1fr) 538px; gap: 20px; align-items: start; }
.mh__block--voor { position: sticky; top: 20px; }

/* Vorige en volgende */
.mh__door { display: flex; gap: 10px; margin-top: 20px; }

.mh__top { margin-bottom: 32px; }
.mh__title {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 40px;
  line-height: 1.15;
  margin: 0;
}

/* Blokken als witte kaarten, zoals de secties op de reispagina */
.mh__block {
  margin-top: 20px;
  padding: 28px;
  background: #fff;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
}
.mh__stap {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--mh-oranje);
}
.mh__h2 {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 24px;
  line-height: 1.25;
  margin: 0 0 12px;
}

.mh__label { display: block; margin-bottom: 6px; font-size: 14px; font-weight: 700; }
.mh__zoek { display: flex; gap: 10px; flex-wrap: wrap; }
.mh__input {
  flex: 1 1 360px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  font-family: var(--font-body);
  font-size: 15px;
  color: #141414;
  background: #fff;
}
.mh__input:focus { outline: 2px solid var(--mh-oranje); outline-offset: -1px; }
.mh__knop {
  padding: 12px 22px;
  border: 0;
  border-radius: 6px;
  background: var(--mh-oranje);
  color: #fff;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background var(--transition-fast);
}
.mh__knop:hover { background: var(--mh-oranje-hover); }
.mh__knop:disabled { opacity: .6; cursor: default; }
.mh__knop--stil { background: #fff; border: 1px solid var(--mh-rand); color: #141414; }
.mh__knop--stil:hover { background: #F4F1EC; border-color: #C9C9C9; }
.mh__fout { margin: 10px 0 0; font-size: 15px; color: #D32F2F; }
.mh__gevonden { margin: 10px 0 0; font-size: 15px; color: var(--mh-grijs); }

/* Keuze van de header: je ziet hem, je leest hem niet */
.mh__keuzes { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
.mh__keuze {
  padding: 10px 10px 12px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-family: var(--font-body);
  text-align: left;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.mh__keuze:hover { border-color: #C9C9C9; }
.mh__keuze--aan { border-color: var(--mh-oranje); box-shadow: inset 0 0 0 1px var(--mh-oranje); }
.mh__mini { display: block; border-radius: 4px; overflow: hidden; background: #f2f2f2; }
.mh__mini-canvas { display: block; width: 100%; height: auto; }
.mh__mini-balk {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  background: #F4F1EC;
}
.mh__mini-kop {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 11px;
  line-height: 1.2;
  color: #141414;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mh__mini-knop {
  flex: none;
  padding: 4px 8px;
  border-radius: 3px;
  background: var(--mh-oranje);
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  white-space: nowrap;
}
.mh__keuze-naam { display: block; margin-top: 10px; font-family: var(--font-heading); font-weight: 600; font-size: 16px; }

.mh__veld { margin-top: 18px; }
.mh__veld .mh__input { width: 100%; max-width: 560px; }
.mh__veld .mh__input--kort { max-width: 320px; }
.mh__bol { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.mh__aan { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--mh-grijs); }
.mh__veld .mh__input--mini { width: 120px; max-width: 120px; flex: none; }
.mh__chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.mh__chip {
  padding: 7px 12px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  background: #fff;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--mh-grijs);
  cursor: pointer;
  transition: border-color var(--transition-fast), color var(--transition-fast);
}
.mh__chip:hover { border-color: var(--mh-oranje); color: #141414; }
.mh__chip--aan { border-color: var(--mh-oranje); background: #FFF4EC; color: #141414; }

/* Streep met "of" tussen het vak voor een reis en het vak voor een thema */
.mh__of {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 18px;
  color: var(--mh-stil);
  font-size: 13px;
}
.mh__of::before,
.mh__of::after { content: ''; flex: 1; height: 1px; background: var(--mh-rand); }

.mh__waarschuwing { margin: 8px 0 0; font-size: 14px; color: #D32F2F; }
.mh__hint { margin: 8px 0 0; font-size: 13px; color: var(--mh-stil); }

/* De mail eromheen, zodat je ziet hoe de header in de mail valt */
.mh__refs { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
.mh__ref { margin: 0; }
.mock {
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
  box-shadow: var(--shadow-sm);
}
.mock--d { width: 100%; max-width: 490px; }
.mock--m { width: 273px; }
/* Zelfde kopbalk als in de mails: zwart vlak, wit horizontaal logo, Trustpilot rechts (70%) */
.mock__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #141414;
  padding: 14px;
}
.mock__logo { display: block; width: 141px; height: auto; }
.mock__trust { display: block; width: 74px; height: auto; }
.mock--m .mock__bar { padding: 10px; }
.mock--m .mock__logo { width: 104px; }
.mock--m .mock__trust { width: 54px; }
.mock__canvas { display: block; width: 100%; height: auto; background: #f2f2f2; }
.mock__beige {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: #F4F1EC;
}
.mock--m .mock__beige { flex-direction: column; align-items: flex-start; gap: 8px; }
.mock__kop {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 15px;
  line-height: 1.25;
  color: #141414;
}
.mock__knop {
  flex: none;
  padding: 7px 14px;
  border-radius: 4px;
  background: var(--mh-oranje);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.mock__knopbalk { padding: 12px 16px 4px; }
.mock__knop--vol { display: block; text-align: center; padding: 10px 14px; }
.mock__body { padding: 14px 16px 18px; }
.mock__body i { display: block; height: 7px; border-radius: 4px; background: #ECECEC; }
.mock__body i + i { margin-top: 7px; }
.mock__body i:last-child { width: 62%; }

.mh__cap { margin-top: 8px; font-size: 13px; color: var(--mh-stil); }
.mh__down-rij { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; }

.mh__fotos { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }
.mh__foto {
  width: 100%;
  aspect-ratio: 16 / 10;
  height: auto;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  background: #f2f2f2;
  cursor: pointer;
}
.mh__foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mh__foto:hover { border-color: #C9C9C9; }
.mh__foto--aan { border-color: var(--mh-oranje); }

.mh__summary {
  cursor: pointer;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 17px;
}

@media (max-width: 1080px) {
  .mh__werk { grid-template-columns: minmax(0, 1fr); }
  .mh__block--voor { position: static; }
}

@media (max-width: 760px) {
  .mh__in { padding: 32px 16px 64px; }
  .mh__block { padding: 20px 16px; }
  .mh__title { font-size: 30px; }
  .mh__bar-naam { display: none; }
  .mock--d { width: 100%; }
}
</style>
