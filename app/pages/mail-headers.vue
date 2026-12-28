<script setup lang="ts">
// Mailheaders — gereedschap om de header van een commerciële mail te maken: plak de link van een
// vakantie of hotelarrangement, kies welke header erbij past (aan het voorbeeld te zien, niet aan
// een beschrijving), pas de voorgestelde teksten aan en download het beeld voor desktop en mobiel.
// De gegevens en de foto komen van /api/mail-header/arrangement; de foto's lopen via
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

type Soort = { id: string; naam: string; opFoto: boolean; sub: boolean }

const soorten: Soort[] = [
  { id: 'native', naam: 'Native', opFoto: false, sub: false },
  { id: 'fototitel', naam: 'Titel op foto', opFoto: true, sub: false },
  { id: 'fototitelsub', naam: 'Titel op foto met subtekst', opFoto: true, sub: true },
]

const link = ref('https://vialuxury.com/nl-NL/vakanties/7-daagse-autovakantie-ardennen-elzas-bodensee')
const bezig = ref(false)
const fout = ref('')
const reis = ref<Reis | null>(null)

const soort = ref('fototitelsub')
const foto = ref('')
const kop = ref('')
const sub = ref('')
const knop = ref('Bekijk de vakantie')
const bolAan = ref(true)
const bolKlein = ref('vanaf')
const bolGroot = ref('')

const huidig = computed(() => soorten.find(s => s.id === soort.value)!)

/** Eén stap per scherm. 1 = de reis kiezen, 2 = de header kiezen, 3 = tekst en download. */
const stappen = [
  { n: 1, naam: 'Reis' },
  { n: 2, naam: 'Header' },
  { n: 3, naam: 'Tekst' },
]
const stap = ref(1)
const verst = computed(() => (reis.value ? 3 : 1))
function naar(n: number) {
  if (n < 1 || n > verst.value) return
  stap.value = n
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

/** Voorstellen voor de kop, gemaakt uit de titel van het arrangement. */
const kopIdeeen = computed(() => {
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
  const r = reis.value
  if (!r?.price) return ''
  const d = r.priceDate ? new Date(r.priceDate) : null
  const dag = d && !isNaN(+d) ? d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  return `${r.price} is de laagste prijs uit de hele kalender${dag ? ` (${dag})` : ''}.`
})

const knopIdeeen = computed(() => {
  const r = reis.value
  if (!r) return [] as string[]
  return r.title.includes('|') ? ['Bekijk dit arrangement', 'Bekijk het hotel', 'Boek deze deal'] : ['Bekijk de vakantie', 'Bekijk de rondreis', 'Boek deze reis']
})

async function ophalen(zelf = true) {
  fout.value = ''
  bezig.value = true
  try {
    const r = await $fetch<Reis>('/api/mail-header/arrangement', { query: { url: link.value } })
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
    bezig.value = false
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

  // Donker waas; met een subtekst loopt het verder door, anders valt die regel weg
  const v = ctx.createLinearGradient(0, 0, 0, h)
  if (variant.sub) {
    v.addColorStop(0, 'rgba(0,0,0,.70)')
    v.addColorStop(mobiel ? 0.55 : 0.48, 'rgba(0,0,0,.30)')
    v.addColorStop(0.72, 'rgba(0,0,0,.05)')
    v.addColorStop(1, 'rgba(0,0,0,.42)')
  } else {
    v.addColorStop(0, 'rgba(0,0,0,.6)')
    v.addColorStop(0.45, 'rgba(0,0,0,0)')
    v.addColorStop(0.62, 'rgba(0,0,0,0)')
    v.addColorStop(1, 'rgba(0,0,0,.45)')
  }
  ctx.fillStyle = v
  ctx.fillRect(0, 0, w, h)

  // Kop
  const kopGrootte = mobiel ? 32 : 44
  ctx.font = `600 ${kopGrootte}px Recoleta, Georgia, serif`
  ctx.fillStyle = '#FFFFFF'
  ctx.textBaseline = 'top'
  ctx.shadowColor = 'rgba(0,0,0,.45)'
  ctx.shadowBlur = 12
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

watch([reis, soort, foto, kop, sub, knop, bolAan, bolKlein, bolGroot], () => { tekenAlles() })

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
  const r = reis.value
  if (!r) return
  const basis = `${r.slug}_${soort.value}`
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
      <p class="mh__lead">
        Plak de link van een vakantie of een hotelarrangement. De foto, de teksten en de prijs komen
        er zelf uit; jij kiest de header, past de tekst aan en downloadt het beeld.
      </p>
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

    <!-- Stap 1: de link -->
    <section v-show="stap === 1" class="mh__block">
      <h2 class="mh__h2">Welke reis?</h2>
      <label class="mh__label" for="link">Link van de vakantie of het hotelarrangement</label>
      <div class="mh__zoek">
        <input id="link" v-model="link" class="mh__input" type="url" placeholder="https://vialuxury.com/nl-NL/vakanties/..." @keyup.enter="ophalen">
        <button class="mh__knop" :disabled="bezig" @click="ophalen">{{ bezig ? 'Bezig…' : 'Haal op' }}</button>
      </div>
      <p v-if="fout" class="mh__fout">{{ fout }}</p>
      <p v-else-if="reis" class="mh__gevonden">
        {{ reis.title }} · {{ reis.tripType }}<span v-if="reis.price"> · vanaf {{ reis.price }}</span><span v-if="reis.discount"> · {{ reis.discount }}</span>
      </p>
    </section>

    <template v-if="reis">
      <!-- Stap 2: welke header, te zien aan het voorbeeld -->
      <section v-show="stap === 2" class="mh__block">
        <h2 class="mh__h2">Welke header?</h2>
        <p class="mh__p">Klik de header aan die bij deze mail past. Je ziet meteen hoe hij wordt.</p>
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

      <!-- Stap 3: de teksten links, het voorbeeld en de download rechts -->
      <div v-show="stap === 3" class="mh__werk">
      <section class="mh__block">
        <h2 class="mh__h2">Tekst</h2>
        <p class="mh__p">Alles is alvast ingevuld op basis van de link. Pas aan wat je anders wilt, of kies een ander voorstel.</p>

        <div class="mh__veld">
          <span class="mh__label">Foto</span>
          <p class="mh__hint mh__hint--boven">Alle foto's van de arrangementspagina. De eerste is het hoofdbeeld.</p>
          <div class="mh__fotos">
            <button v-for="f in reis.photos" :key="f" class="mh__foto" :class="{ 'mh__foto--aan': foto === f }" :title="foto === f ? 'Deze foto staat in de header' : 'Gebruik deze foto'" @click="foto = f">
              <img :src="`/api/mail-header/image?src=${encodeURIComponent(f)}`" alt="" loading="lazy">
            </button>
          </div>
        </div>

        <div class="mh__veld">
          <label class="mh__label" for="kop">Kop</label>
          <input id="kop" v-model="kop" class="mh__input" type="text">
          <p v-if="telang" class="mh__waarschuwing">Deze kop is te lang; op mobiel duwt hij de subtekst tegen de actiebol aan. Maak hem korter.</p>
          <div class="mh__chips">
            <button v-for="i in kopIdeeen" :key="i" class="mh__chip" @click="kop = i">{{ i }}</button>
          </div>
        </div>

        <div v-if="huidig.sub" class="mh__veld">
          <label class="mh__label" for="sub">Subtekst</label>
          <input id="sub" v-model="sub" class="mh__input" type="text">
          <p class="mh__hint">Zet hier urgentie of social proof neer, geen opsomming van wat er inzit. Een getal alleen als je het kunt hardmaken.</p>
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
            <button v-if="reis.price" class="mh__chip" @click="bolAan = true; bolKlein = 'vanaf'; bolGroot = reis.price!">vanaf {{ reis.price }}</button>
            <button v-if="reis.discount" class="mh__chip" @click="bolAan = true; bolKlein = ''; bolGroot = reis.discount!">{{ reis.discount }}</button>
            <button class="mh__chip" @click="bolAan = true; bolKlein = 'nog'; bolGroot = '3 kamers'">nog 3 kamers</button>
          </div>
        </div>
      </section>

      <!-- Het voorbeeld schuift mee terwijl je typt -->
      <section class="mh__block mh__block--voor">
        <h2 class="mh__h2">Zo wordt hij</h2>
        <p class="mh__p">
          <template v-if="huidig.opFoto">De kop, de knop en de actiebol zitten in het beeld. Op mobiel staat de knop in de mail onder de foto.</template>
          <template v-else>Bij deze header download je alleen de foto; de kop en de knop staan als tekst in de mail.</template>
        </p>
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
          <button class="mh__knop" @click="download">Download beide (zip)</button>
          <span class="mh__down-uitleg">Twee JPG's in één bestand: desktop en mobiel.</span>
        </div>
      </section>
      </div>
    </template>

    <!-- Vorige en volgende -->
    <nav class="mh__door">
      <button v-if="stap > 1" class="mh__knop mh__knop--stil" @click="naar(stap - 1)">← Vorige</button>
      <button v-if="stap < 3" class="mh__knop" :disabled="stap + 1 > verst" @click="naar(stap + 1)">Volgende →</button>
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
.mh__lead {
  max-width: 58ch;
  margin: 12px 0 0;
  font-size: 17px;
  line-height: 1.55;
  color: var(--mh-grijs);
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
.mh__p {
  max-width: 64ch;
  margin: 0 0 16px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--mh-grijs);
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
.mh__down-uitleg { font-size: 13px; color: var(--mh-stil); }

.mh__hint--boven { margin: 0 0 10px; }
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
