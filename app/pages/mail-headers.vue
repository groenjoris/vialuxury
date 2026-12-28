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

/** Hoe de header eruitziet. De waarden van het sjabloon staan vast; ze worden per gemaakte
 *  header bewaard, zodat een eerdere afwijking blijft staan. */
type Stijl = {
  kopSchaal: number
  uitlijning: 'links' | 'midden'
  positie: 'boven' | 'midden' | 'onder'
  waas: number
  tekstkleur: string
  knopkleur: string
  bolkleur: string
  bolHoek: 'rechtsonder' | 'linksonder' | 'rechtsboven' | 'linksboven'
}
const SJABLOON: Stijl = {
  kopSchaal: 1,
  uitlijning: 'links',
  positie: 'boven',
  waas: 1,
  tekstkleur: '#FFFFFF',
  knopkleur: '#FB862C',
  bolkleur: '#FB862C',
  bolHoek: 'rechtsonder',
}
const stijl = ref<Stijl>({ ...SJABLOON })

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
const fotos = computed(() => [
  ...Object.keys(eigen.value),
  ...(thema.value ? thema.value.arrangementen.map(a => a.photos[0]!).filter(Boolean) : reis.value?.photos ?? []),
])
/* ── Eigen foto's ───────────────────────────────────────────────────────────────────────────── */

// Een foto die je zelf uploadt bewaren we in de browser, verkleind tot de breedte die de header
// nodig heeft. In de lijst met foto's staat hij onder een eigen naam (eigen:<tijd>), zodat een
// eerder gemaakte header hem later terugvindt.
const FOTOS = 'vl-mailheaders-fotos'
const eigen = ref<Record<string, string>>({})
const fotoFout = ref('')

function leesFotos() {
  try {
    eigen.value = JSON.parse(localStorage.getItem(FOTOS) ?? '{}')
  } catch {
    eigen.value = {}
  }
}

function schrijfFotos() {
  try {
    localStorage.setItem(FOTOS, JSON.stringify(eigen.value))
  } catch {
    // Vol geheugen: alles eruit wat nergens meer bij hoort
    const inGebruik = new Set([foto.value, ...eerder.value.map(b => b.foto)])
    eigen.value = Object.fromEntries(Object.entries(eigen.value).filter(([k]) => inGebruik.has(k)))
    try { localStorage.setItem(FOTOS, JSON.stringify(eigen.value)) } catch { /* dan maar niet bewaard */ }
  }
}

/** De foto verkleinen tot 1400 px breed (de maat van het desktopbeeld) en als jpg bewaren. */
function verklein(bestand: File): Promise<string> {
  return new Promise((klaar, mis) => {
    const lezer = new FileReader()
    lezer.onerror = mis
    lezer.onload = () => {
      const img = new Image()
      img.onerror = mis
      img.onload = () => {
        const breed = Math.min(img.width, 1400)
        const k = document.createElement('canvas')
        k.width = breed
        k.height = Math.max(1, Math.round((img.height / img.width) * breed))
        k.getContext('2d')!.drawImage(img, 0, 0, k.width, k.height)
        klaar(k.toDataURL('image/jpeg', 0.85))
      }
      img.src = String(lezer.result)
    }
    lezer.readAsDataURL(bestand)
  })
}

async function uploadFoto(e: Event) {
  const invoer = e.target as HTMLInputElement
  const bestand = invoer.files?.[0]
  invoer.value = ''
  fotoFout.value = ''
  if (!bestand) return
  if (!bestand.type.startsWith('image/')) {
    fotoFout.value = 'Dat is geen afbeelding.'
    return
  }
  try {
    const id = `eigen:${Date.now()}`
    eigen.value = { [id]: await verklein(bestand), ...eigen.value }
    schrijfFotos()
    foto.value = id
  } catch {
    fotoFout.value = 'Deze foto is niet te lezen.'
  }
}

function vergeetFoto(id: string) {
  const rest = { ...eigen.value }
  delete rest[id]
  eigen.value = rest
  schrijfFotos()
  if (foto.value === id) foto.value = fotos.value.find(f => f !== id) ?? ''
}

/** Waar een foto echt staat: een eigen foto zit in de browser, de rest komt van de site. */
const bronVan = (f: string) => (f.startsWith('eigen:') ? eigen.value[f] ?? '' : f)

/** Kleine versie van een foto voor het keuzeraster; het canvas gebruikt de grote. */
const klein = (f: string) => (f.startsWith('eigen:')
  ? bronVan(f)
  : `/api/mail-header/image?src=${encodeURIComponent(/\?/.test(f) ? f : `${f}?key=card`)}`)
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

/** De twee regels van de bol omwisselen, voor als het kleine woord juist groot moet. */
function wisselBol() {
  const h = bolKlein.value
  bolKlein.value = bolGroot.value
  bolGroot.value = h
}

/** De laagste prijs per persoon per nacht: de totaalprijs gedeeld door twee personen en het
 *  aantal nachten. Naar boven afgerond, zodat de prijs altijd waargemaakt wordt. */
const chipPppn = computed(() => {
  const cijfers = (x: unknown) => Number(String(x ?? '').replace(/[^\d]/g, ''))
  const t = thema.value
  if (t) {
    const perNacht = t.arrangementen
      .filter(a => a.nights && cijfers(a.price) > 0)
      .map(a => Math.ceil(cijfers(a.price) / 2 / a.nights!))
      .filter(n => n > 0)
    return perNacht.length ? `€${Math.min(...perNacht)}` : null
  }
  const r = reis.value
  if (!r?.nights || cijfers(r.price) <= 0) return null
  return `€${Math.ceil(cijfers(r.price) / 2 / r.nights)}`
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
  if (zelf) open.value = ''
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
  if (zelf) open.value = ''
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
function laadBeeld(f: string): Promise<HTMLImageElement> {
  const bestaand = beelden.get(f)
  if (bestaand?.complete) return Promise.resolve(bestaand)
  return new Promise((klaar, mis) => {
    const img = new Image()
    img.onload = () => { beelden.set(f, img); klaar(img) }
    img.onerror = mis
    // Een eigen foto staat al in de browser; de foto's van de site lopen via het doorgeefluik,
    // anders mag het canvas niet gedownload worden.
    img.src = f.startsWith('eigen:') ? bronVan(f) : `/api/mail-header/image?src=${encodeURIComponent(f)}`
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
  const mate = (l: number) => Math.min(Math.max((l - 70) / 110, 0), 1)
  const mb = mate(boven)

  // Het waas zit alleen in de top, bij de tekst, en is daaronder meteen weg; de rest van de foto
  // blijft onaangeraakt. Met een subtekst loopt het iets verder door dan zonder.
  const top = 0.26 + 0.34 * mb
  const eind = variant.sub ? (mobiel ? 0.46 : 0.38) : 0.30
  const sterkte = Math.max(0, stijl.value.waas)
  const v = ctx.createLinearGradient(0, 0, 0, h)
  v.addColorStop(0, `rgba(0,0,0,${Math.min(top * sterkte, 0.9).toFixed(3)})`)
  v.addColorStop(eind * 0.55, `rgba(0,0,0,${Math.min(top * 0.45 * sterkte, 0.9).toFixed(3)})`)
  v.addColorStop(eind, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, w, h)

  // Kop
  const midden = stijl.value.uitlijning === 'midden'
  const kopGrootte = Math.round((mobiel ? 32 : 44) * stijl.value.kopSchaal)
  const subGrootte = Math.round((mobiel ? 16 : 20) * stijl.value.kopSchaal)
  ctx.font = `600 ${kopGrootte}px Recoleta, Georgia, serif`
  ctx.fillStyle = stijl.value.tekstkleur
  ctx.textBaseline = 'top'
  ctx.textAlign = midden ? 'center' : 'left'
  ctx.shadowColor = `rgba(0,0,0,${(0.38 + 0.22 * (1 - mb)).toFixed(3)})`
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 1
  const lijnen = regels(ctx, kop.value, w - marge * 2 - (mobiel && !midden ? 90 : 0))
  if (meten) {
    if (mobiel) regelsM.value = lijnen.length
    else regelsD.value = lijnen.length
  }
  const metSub = variant.sub && !!sub.value
  const blok = lijnen.slice(0, 4).length * kopGrootte * 1.1 + (metSub ? subGrootte * 1.4 : 0)
  // Waar het tekstblok staat: bovenin, in het midden, of onderin boven de knop
  const ruimteKnop = mobiel ? marge : 24 + 48 + 16
  let y = stijl.value.positie === 'midden'
    ? Math.max((h - blok) / 2, mobiel ? 12 : 16)
    : stijl.value.positie === 'onder'
      ? Math.max(h - ruimteKnop - blok, mobiel ? 12 : 16)
      : (mobiel ? 16 : 24)
  const tekstX = midden ? w / 2 : marge
  for (const l of lijnen.slice(0, 4)) {
    ctx.fillText(l, tekstX, y)
    y += kopGrootte * 1.1
  }

  // Subtekst
  if (metSub) {
    ctx.font = `500 ${subGrootte}px "Basis Grotesque", Arial, sans-serif`
    ctx.shadowBlur = 10
    ctx.fillText(sub.value, tekstX, y + (mobiel ? 6 : 8))
  }
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.textAlign = 'left'

  // Knop: op desktop op de foto, op mobiel staat hij in de mail onder de foto
  if (!mobiel && knop.value) {
    ctx.font = '700 16px "Basis Grotesque", Arial, sans-serif'
    const tekst = `${knop.value}   ›`
    const breedte = ctx.measureText(tekst).width + 56
    const hoogte = 48
    const knopX = midden ? (w - breedte) / 2 : marge
    ctx.fillStyle = stijl.value.knopkleur
    rondeHoek(ctx, knopX, h - 24 - hoogte, breedte, hoogte, 6)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.textBaseline = 'middle'
    ctx.fillText(tekst, knopX + 28, h - 24 - hoogte / 2 + 1)
    ctx.textBaseline = 'top'
  }

  // Actiebol rechtsonder. Wat je intypt moet er altijd in passen: de tekst krimpt mee en een
  // lange regel breekt in tweeën, zodat hij nooit over de rand van de bol loopt.
  if (bolAan.value && bolGroot.value) {
    const d = mobiel ? 94 : 104
    const straal = d / 2
    const hoek = stijl.value.bolHoek
    const bolX = hoek.includes('links') ? marge + d / 2 : w - marge - d / 2
    const bolY = hoek.includes('boven') ? (mobiel ? 16 : 20) + d / 2 : h - (mobiel ? 16 : 20) - d / 2
    ctx.save()
    ctx.translate(bolX, bolY)
    ctx.rotate((-8 * Math.PI) / 180)
    ctx.fillStyle = stijl.value.bolkleur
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

watch([reis, thema, eigen, stijl, soort, foto, kop, sub, knop, bolAan, bolKlein, bolGroot], () => { tekenAlles() }, { deep: true })

onMounted(async () => {
  // De letters moeten geladen zijn voordat het canvas ze kan gebruiken
  if (document.fonts) {
    await Promise.all([
      document.fonts.load('600 44px Recoleta'),
      document.fonts.load('700 16px "Basis Grotesque"'),
      document.fonts.load('500 20px "Basis Grotesque"'),
    ])
  }
  lees()
  leesFotos()
  leesGemaakt()
  // Alvast ophalen zodat de voorbeelden klaarstaan, maar je begint gewoon bij stap 1
  await ophalen(false)
})

/* ── Campagnebestand ────────────────────────────────────────────────────────────────────────── */

/** Eén mail uit het campagnebestand. `vinger` is een korte handtekening van de tekst, zodat we
 *  bij een nieuwe versie van het bestand zien welke mails zijn veranderd. */
type CampagneMail = {
  naam: string
  verzending: string
  data: string[]
  link: string
  onderwerp: string
  preheader: string
  cta: string
  titel: string
  prijs: string
  /** Een alternatieve onderwerpregel die bij een bepaalde verzenddatum hoort. */
  perDatum: Record<string, string>
}

/** Eén verzending van een mail: de planning werkt hierop, niet op de mail zelf. */
type Verzending = {
  sleutel: string
  naam: string
  datum: string
  onderwerp: string
  vinger: string
  mail: CampagneMail
}

type Gemaakt = {
  vinger: string
  datum: string
  thumb: string
  foto: string
  kop: string
  sub: string
  knop: string
  bolAan: boolean
  bolKlein: string
  bolGroot: string
  stijl: Stijl
}

const CAMPAGNE = 'vl-mailheaders-campagne'
const campagne = ref<CampagneMail[]>([])
const bestand = ref('')
const gemaakt = ref<Record<string, Gemaakt>>({})
const campagneFout = ref('')
/** De verzending die nu getekend wordt; zolang die er is loopt er een reeks. */
const loopt = ref('')
const gestopt = ref(false)
const gedaan = ref(0)
const vanTotaal = ref(0)
/** De gemaakte jpg's blijven in het geheugen, zodat downloaden daarna geen nieuwe tekening kost. */
const klaarBlobs = shallowRef<Record<string, { d: Blob; m: Blob }>>({})

const keuze = ref<string[]>([])
const filter = ref('alles')
const zoekC = ref('')
const weergave = ref<'tabel' | 'kaarten'>('tabel')
const sorteerOp = ref<'datum' | 'naam' | 'stand'>('datum')
const omgekeerd = ref(false)
const FILTERS = ['alles', 'nieuw', 'gewijzigd', 'klaar', 'geen link'] as const

const MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']

/** Korte handtekening van een stuk tekst (djb2), genoeg om wijzigingen te zien. */
function vingerafdruk(t: string) {
  let h = 5381
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const KOPJES_OVERSLAAN = ['zo werkt dit document', 'open punten']

/** De verzenddata uit de inleidende regel: "4 jan, 23 feb" maar ook "6, 16, 30 jan, 3 feb".
 *  Haakjes met uitleg erin ("rond de voorjaarsvakantie") tellen niet mee, haakjes met
 *  alleen datums erin wel. */
function leesData(regel: string, jaar: number): string[] {
  const alleenDatums = /^[\d\s,.]*(?:(?:jan|feb|mrt|apr|mei|jun|jul|aug|sep|okt|nov|dec)[\s,.\d]*)+$/i
  let s = regel.replace(/^Verzending:\s*/i, '').split(/Landingspagina/i)[0] ?? ''
  s = s.replace(/\(([^)]*)\)/g, (_, inh: string) => (alleenDatums.test(inh.trim()) ? `, ${inh} ,` : ' '))
  const ruw: { dag: number; maand: number | null }[] = []
  for (const stuk of s.split(/[,.]/)) {
    const m = stuk.trim().match(/^(\d{1,2})(?:\s+(jan|feb|mrt|apr|mei|jun|jul|aug|sep|okt|nov|dec))?$/i)
    if (!m) continue
    ruw.push({ dag: +m[1]!, maand: m[2] ? MAANDEN.indexOf(m[2].toLowerCase()) : null })
  }
  // Een dag zonder maand hoort bij de maand die erachter staat: "6, 16, 30 jan"
  for (let i = ruw.length - 1; i >= 0; i--) if (ruw[i]!.maand === null) ruw[i]!.maand = ruw[i + 1]?.maand ?? null
  return ruw
    .filter(r => r.maand !== null && r.dag >= 1 && r.dag <= 31)
    .map(r => `${jaar}-${String(r.maand! + 1).padStart(2, '0')}-${String(r.dag).padStart(2, '0')}`)
}

/** Een woord met een hoofdletter beginnen, in plaats van alles in kapitalen. */
function hoofdletter(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1)
}

function datumKort(iso: string) {
  const d = new Date(iso)
  return `${d.getDate()} ${MAANDEN[d.getMonth()]}`
}

function kortNaam(naam: string) {
  return naam.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Het campagnebestand lezen: elk kopje met ## is een mail, de tabel eronder zijn de teksten. */
function leesCampagne(tekst: string): CampagneMail[] {
  const jaar = +(tekst.match(/\b20\d{2}\b/)?.[0] ?? new Date().getFullYear())
  const delen = tekst.split(/^##\s+/m).slice(1)
  const mails: CampagneMail[] = []
  for (const deel of delen) {
    const regels = deel.split('\n')
    const naam = (regels.shift() ?? '').trim()
    if (!naam || KOPJES_OVERSLAAN.includes(naam.toLowerCase())) continue
    const rest = regels.join('\n')

    const veld = (label: string) => {
      const m = rest.match(new RegExp(`^\\|\\s*${label}[^|]*\\|\\s*([^|]+?)\\s*\\|\\s*$`, 'im'))
      return (m?.[1] ?? '').trim()
    }
    const onderwerp = veld('Onderwerpregel')
    if (!onderwerp) continue

    const inleiding = rest.split('\n').find(r => r.startsWith('Verzending')) ?? ''
    const link = (rest.match(/\((https:\/\/vialuxury\.com\/[^)]+)\)/)?.[1] ?? '').trim()
    const preheader = veld('Preheader')
    // "€189." en "€1.199" allebei goed overnemen, zonder de punt van de zin
    const bedrag = /€\s?\d{1,3}(?:[.,]\d{3})*/
    const prijs = (preheader.match(bedrag)?.[0] ?? rest.match(bedrag)?.[0] ?? '').replace(/\s/g, '')

    // "Alternatief 1 (23 feb)" hoort bij de verzending van die dag
    const perDatum: Record<string, string> = {}
    for (const r of rest.matchAll(/^\|\s*Alternatief[^(|]*\(([^)]+)\)\s*\|\s*([^|]+?)\s*\|\s*$/gim)) {
      const dag = leesData(r[1] ?? '', jaar)[0]
      if (dag && r[2]) perDatum[dag] = r[2].trim()
    }

    mails.push({
      naam,
      verzending: (inleiding.match(/Verzending:\s*([^.]+)\./)?.[1] ?? '').trim(),
      data: leesData(inleiding, jaar),
      link,
      onderwerp,
      preheader,
      cta: veld('CTA 1').replace(/\s*>\s*$/, ''),
      titel: veld('Titel themapagina'),
      prijs,
      perDatum,
    })
  }
  return mails
}

/** Elke verzenddatum is een eigen regel in de planning, met de onderwerpregel van die dag. */
const verzendingen = computed<Verzending[]>(() => {
  const uit: Verzending[] = []
  for (const m of campagne.value) {
    for (const d of (m.data.length ? m.data : [''])) {
      const onderwerp = (d && m.perDatum[d]) || m.onderwerp
      uit.push({
        sleutel: d ? `${m.naam}|${d}` : m.naam,
        naam: m.naam,
        datum: d,
        onderwerp,
        mail: m,
        vinger: vingerafdruk([onderwerp, m.preheader, m.cta, m.titel, m.prijs, m.link].join('|')),
      })
    }
  }
  return uit
})

/** Nieuw, gewijzigd of al gemaakt: dat bepaalt wat er opnieuw gemaakt moet worden. */
function stand(v: Verzending): 'nieuw' | 'gewijzigd' | 'klaar' | 'geen link' {
  if (!v.mail.link) return 'geen link'
  const eerder = gemaakt.value[v.sleutel]
  if (!eerder) return 'nieuw'
  return eerder.vinger === v.vinger ? 'klaar' : 'gewijzigd'
}

const teDoen = computed(() => verzendingen.value.filter(v => v.mail.link && stand(v) !== 'klaar'))
const vervallen = computed(() => {
  const nu = new Set(verzendingen.value.map(v => v.sleutel))
  return Object.keys(gemaakt.value)
    .filter(k => !nu.has(k))
    .map(k => {
      const [naam, datum] = k.split('|')
      return datum ? `${naam} (${datumKort(datum)})` : naam!
    })
})

const tellers = computed(() => {
  const t: Record<string, number> = { alles: verzendingen.value.length, nieuw: 0, gewijzigd: 0, klaar: 0, 'geen link': 0 }
  for (const v of verzendingen.value) t[stand(v)]!++
  return t
})

const zichtbaar = computed(() => {
  const q = zoekC.value.trim().toLowerCase()
  return verzendingen.value.filter(v => {
    if (filter.value !== 'alles' && stand(v) !== filter.value) return false
    return !q || `${v.naam} ${v.onderwerp} ${v.mail.preheader} ${v.mail.cta}`.toLowerCase().includes(q)
  })
})

/** De volgorde in de tabel: standaard op verzenddatum. */
const VOLGORDE = { nieuw: 0, gewijzigd: 1, 'geen link': 2, klaar: 3 } as Record<string, number>

const gesorteerd = computed(() => {
  const lijst = [...zichtbaar.value]
  lijst.sort((a, b) => {
    if (sorteerOp.value === 'naam') return a.naam.localeCompare(b.naam, 'nl') || a.datum.localeCompare(b.datum)
    if (sorteerOp.value === 'stand') return (VOLGORDE[stand(a)]! - VOLGORDE[stand(b)]!) || (a.datum || '9999').localeCompare(b.datum || '9999')
    return (a.datum || '9999').localeCompare(b.datum || '9999') || a.naam.localeCompare(b.naam, 'nl')
  })
  return omgekeerd.value ? lijst.reverse() : lijst
})

/** De naam van wat er nu gemaakt wordt, leesbaar in plaats van de sleutel. */
const loopNaam = computed(() => {
  if (!loopt.value) return ''
  const [naam, datum] = loopt.value.split('|')
  return datum ? `${naam} · ${datumKort(datum)}` : naam!
})

const gekozen = computed(() => verzendingen.value.filter(v => keuze.value.includes(v.sleutel) && v.mail.link))

const allesAan = computed(() => {
  const kan = zichtbaar.value.filter(v => v.mail.link)
  return kan.length > 0 && kan.every(v => keuze.value.includes(v.sleutel))
})

function kiesAlles() {
  const kan = zichtbaar.value.filter(v => v.mail.link).map(v => v.sleutel)
  keuze.value = allesAan.value ? keuze.value.filter(n => !kan.includes(n)) : [...new Set([...keuze.value, ...kan])]
}

function kies(sleutel: string) {
  keuze.value = keuze.value.includes(sleutel) ? keuze.value.filter(n => n !== sleutel) : [...keuze.value, sleutel]
}

const sleept = ref(false)

async function kiesBestand(e: Event) {
  const invoer = e.target as HTMLInputElement
  const f = invoer.files?.[0]
  invoer.value = ''
  if (f) await verwerkBestand(f)
}

/** Het bestand erin slepen werkt net zo goed als het kiezen. */
async function laatVallen(e: DragEvent) {
  sleept.value = false
  const f = e.dataTransfer?.files?.[0]
  if (f) await verwerkBestand(f)
}

async function verwerkBestand(f: File) {
  campagneFout.value = ''
  if (!/\.(md|markdown|txt)$/i.test(f.name)) {
    campagneFout.value = `${f.name} is geen markdown-bestand.`
    return
  }
  const tekst = await f.text()
  const mails = leesCampagne(tekst)
  if (!mails.length) {
    campagneFout.value = 'In dit bestand staan geen mails met een tabel.'
    return
  }
  bestand.value = f.name
  campagne.value = mails
  keuze.value = []
  reis.value = null
  thema.value = null
  localStorage.setItem(`${CAMPAGNE}-naam`, f.name)
  localStorage.setItem(`${CAMPAGNE}-mails`, JSON.stringify(mails))
  // Meteen alle ontbrekende headers maken, dan staat de planning er compleet
  if (teDoen.value.length) void maakLijst(teDoen.value)
}

function wisCampagne() {
  campagne.value = []
  bestand.value = ''
  keuze.value = []
  campagneFout.value = ''
  localStorage.removeItem(`${CAMPAGNE}-naam`)
  localStorage.removeItem(`${CAMPAGNE}-mails`)
}

function leesGemaakt() {
  try {
    gemaakt.value = JSON.parse(localStorage.getItem(CAMPAGNE) ?? '{}')
  } catch {
    gemaakt.value = {}
  }
  try {
    bestand.value = localStorage.getItem(`${CAMPAGNE}-naam`) ?? ''
    campagne.value = JSON.parse(localStorage.getItem(`${CAMPAGNE}-mails`) ?? '[]')
  } catch {
    campagne.value = []
  }
}

function schrijfGemaakt() {
  try {
    localStorage.setItem(CAMPAGNE, JSON.stringify(gemaakt.value))
  } catch {
    // Vol: de miniaturen eruit, de rest blijft
    gemaakt.value = Object.fromEntries(Object.entries(gemaakt.value).map(([k, v]) => [k, { ...v, thumb: '' }]))
    try { localStorage.setItem(CAMPAGNE, JSON.stringify(gemaakt.value)) } catch { /* dan maar niet */ }
  }
}

/** De tekst uit het bestand in de header zetten; de foto en de prijs komen van de themapagina. */
async function zetKlaar(v: Verzending) {
  const m = v.mail
  const t = await $fetch<Thema>('/api/mail-header/thema', { query: { url: m.link } })
  reis.value = null
  thema.value = t
  const eerder = gemaakt.value[v.sleutel]
  soort.value = 'fototitelsub'
  foto.value = (eerder?.foto && fotos.value.includes(eerder.foto)) ? eerder.foto : t.arrangementen[0]?.photos[0] ?? ''
  kop.value = v.onderwerp
  // De eerste zin van de preheader is kort genoeg voor onder de kop
  const zin = m.preheader.split(/(?<=\.)\s/)[0] ?? ''
  sub.value = zin.length <= 70 ? zin.replace(/\.$/, '') : ''
  knop.value = m.cta
  bolGroot.value = m.prijs || (t.priceFrom ? `€${t.priceFrom}` : '')
  bolKlein.value = bolGroot.value ? 'vanaf' : ''
  bolAan.value = !!bolGroot.value
  stijl.value = { ...SJABLOON, ...(eerder?.stijl ?? {}) }
  await tekenAlles()
  await nieuweTekening()
}

/** Wachten tot het canvas echt opnieuw getekend is (de foto moet binnen zijn). */
async function nieuweTekening() {
  await nextTick()
  await new Promise(r => setTimeout(r, 350))
}

/** Eén verzending openen om zelf bij te werken. */
async function openMail(v: Verzending) {
  campagneFout.value = ''
  loopt.value = v.sleutel
  try {
    await zetKlaar(v)
    naar(3)
  } catch (e: any) {
    campagneFout.value = `${v.naam}: ${e?.statusMessage ?? 'de landingspagina is niet op te halen'}`
  } finally {
    loopt.value = ''
  }
}

/** Eén header tekenen en bewaren: de miniatuur voor de planning, de jpg's voor de download.
 *  Twee verzendingen met precies dezelfde tekst delen één tekening. */
async function maakEen(v: Verzending) {
  const zelfde = Object.entries(gemaakt.value).find(([k, g]) => k !== v.sleutel && g.vinger === v.vinger && klaarBlobs.value[k])
  if (zelfde) {
    klaarBlobs.value = { ...klaarBlobs.value, [v.sleutel]: klaarBlobs.value[zelfde[0]]! }
    gemaakt.value = { ...gemaakt.value, [v.sleutel]: { ...zelfde[1], datum: new Date().toISOString() } }
    return
  }
  await zetKlaar(v)
  const [d, mob] = await Promise.all([jpg(canvasD.value), jpg(canvasM.value)])
  if (!d || !mob) throw new Error('tekenen mislukt')
  klaarBlobs.value = { ...klaarBlobs.value, [v.sleutel]: { d, m: mob } }
  gemaakt.value = {
    ...gemaakt.value,
    [v.sleutel]: {
      vinger: v.vinger,
      datum: new Date().toISOString(),
      thumb: duimnagel(),
      foto: foto.value,
      kop: kop.value,
      sub: sub.value,
      knop: knop.value,
      bolAan: bolAan.value,
      bolKlein: bolKlein.value,
      bolGroot: bolGroot.value,
      stijl: { ...stijl.value },
    },
  }
}

/** Een reeks headers achter elkaar maken, met voortgang en een stopknop. */
async function maakLijst(lijst: Verzending[]) {
  const doen = lijst.filter(v => v.mail.link)
  if (!doen.length || loopt.value) return
  campagneFout.value = ''
  gestopt.value = false
  gedaan.value = 0
  vanTotaal.value = doen.length
  const mislukt: string[] = []
  for (const v of doen) {
    if (gestopt.value) break
    loopt.value = v.sleutel
    try {
      await maakEen(v)
    } catch (e: any) {
      mislukt.push(`${v.naam} (${e?.statusMessage ?? e?.message ?? 'mislukt'})`)
    }
    gedaan.value++
  }
  loopt.value = ''
  vanTotaal.value = 0
  schrijfGemaakt()
  campagneFout.value = mislukt.length ? `Niet gelukt: ${mislukt.join(', ')}` : ''
}

/** Deze verzending nog een keer tekenen, bijvoorbeeld na een wijziging in het bestand. */
async function opnieuw(v: Verzending) {
  const rest = { ...gemaakt.value }
  delete rest[v.sleutel]
  gemaakt.value = rest
  const blobs = { ...klaarBlobs.value }
  delete blobs[v.sleutel]
  klaarBlobs.value = blobs
  await maakLijst([v])
}

function bestandsnaam(v: Verzending) {
  return v.datum ? `${v.datum}_${kortNaam(v.naam)}` : kortNaam(v.naam)
}

/** Desktop en mobiel van een stel verzendingen in één zip. Wat nog niet getekend is, wordt eerst gemaakt. */
async function zipVan(lijst: Verzending[], zipnaam: string) {
  const missen = lijst.filter(v => v.mail.link && !klaarBlobs.value[v.sleutel])
  if (missen.length) await maakLijst(missen)
  const bestanden: { naam: string; data: Uint8Array }[] = []
  for (const v of lijst) {
    const b = klaarBlobs.value[v.sleutel]
    if (!b) continue
    const kort = bestandsnaam(v)
    bestanden.push(
      { naam: `${kort}_desktop.jpg`, data: new Uint8Array(await b.d.arrayBuffer()) },
      { naam: `${kort}_mobiel.jpg`, data: new Uint8Array(await b.m.arrayBuffer()) },
    )
  }
  if (bestanden.length) bewaar(maakZip(bestanden), zipnaam)
  else campagneFout.value = 'Er is nog niets om te downloaden.'
}

const vandaag = () => new Date().toISOString().slice(0, 10)

async function downloadEen(v: Verzending) {
  await zipVan([v], `${bestandsnaam(v)}.zip`)
}

async function downloadAlles() {
  await zipVan(verzendingen.value.filter(v => v.mail.link), `campagne-headers-${vandaag()}.zip`)
}

async function downloadKeuze() {
  await zipVan(gekozen.value, `headers-selectie-${vandaag()}.zip`)
}

/* ── Eerder gemaakt ─────────────────────────────────────────────────────────────────────────── */

/** Een header die je eerder hebt gedownload, met alles erbij om hem opnieuw te openen. */
type Bewaard = {
  id: string
  datum: string
  bron: 'reis' | 'thema'
  link: string
  naam: string
  variant: string
  foto: string
  kop: string
  sub: string
  knop: string
  bolAan: boolean
  bolKlein: string
  bolGroot: string
  stijl: Stijl
  thumb: string
}

const SLEUTEL = 'vl-mailheaders'
const MAX = 40
const eerder = ref<Bewaard[]>([])
const zoek = ref('')
/** Welke eerdere header je nu open hebt; die werk je bij in plaats van er een naast te zetten. */
const open = ref('')

const gevonden = computed(() => {
  const q = zoek.value.trim().toLowerCase()
  if (!q) return eerder.value
  return eerder.value.filter(b => `${b.kop} ${b.sub} ${b.naam} ${b.link}`.toLowerCase().includes(q))
})

function lees() {
  try {
    eerder.value = JSON.parse(localStorage.getItem(SLEUTEL) ?? '[]')
  } catch {
    eerder.value = []
  }
}

function schrijf() {
  try {
    localStorage.setItem(SLEUTEL, JSON.stringify(eerder.value.slice(0, MAX)))
  } catch {
    // Vol geheugen: de oudste helft eruit en nog een keer
    eerder.value = eerder.value.slice(0, Math.floor(eerder.value.length / 2))
    localStorage.setItem(SLEUTEL, JSON.stringify(eerder.value))
  }
}

/** Een kleine afbeelding van het desktopbeeld, genoeg om hem terug te herkennen. */
function duimnagel(): string {
  const bron = canvasD.value
  if (!bron) return ''
  const k = document.createElement('canvas')
  k.width = 280
  k.height = Math.round((bron.height / bron.width) * 280)
  k.getContext('2d')!.drawImage(bron, 0, 0, k.width, k.height)
  return k.toDataURL('image/jpeg', 0.6)
}

/** Na het downloaden komt de header in de lijst op het eerste scherm te staan. */
function onthoud() {
  const naam = thema.value?.title ?? reis.value?.title ?? kop.value
  const item: Bewaard = {
    id: open.value || `${Date.now()}`,
    datum: new Date().toISOString(),
    bron: thema.value ? 'thema' : 'reis',
    link: thema.value ? themaLink.value : link.value,
    naam,
    variant: soort.value,
    foto: foto.value,
    kop: kop.value,
    sub: sub.value,
    knop: knop.value,
    bolAan: bolAan.value,
    bolKlein: bolKlein.value,
    bolGroot: bolGroot.value,
    stijl: { ...stijl.value },
    thumb: duimnagel(),
  }
  open.value = item.id
  eerder.value = [item, ...eerder.value.filter(b => b.id !== item.id)]
  schrijf()
}

/** Een eerdere header openen: de reis of het thema wordt opnieuw opgehaald en daarna gaan de
 *  teksten erin zoals je ze had. Dupliceren doet hetzelfde, maar als nieuw item. */
async function hergebruik(b: Bewaard, nieuw = false) {
  if (b.bron === 'thema') {
    themaLink.value = b.link
    await ophalenThema(false)
    if (!thema.value) return
  } else {
    link.value = b.link
    await ophalen(false)
    if (!reis.value) return
  }
  soort.value = b.variant
  foto.value = b.foto
  kop.value = b.kop
  sub.value = b.sub
  knop.value = b.knop
  bolAan.value = b.bolAan
  bolKlein.value = b.bolKlein
  bolGroot.value = b.bolGroot
  stijl.value = { ...SJABLOON, ...(b.stijl ?? {}) }
  open.value = nieuw ? '' : b.id
  naar(3)
}

function verwijder(id: string) {
  eerder.value = eerder.value.filter(b => b.id !== id)
  if (open.value === id) open.value = ''
  schrijf()
}

const datum = (iso: string) => new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })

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
  onthoud()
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
        <button class="mh__back mh__back--eerst" @click="naar(1)">Terug naar stap 1</button>
        <NuxtLink class="mh__back" to="/">Naar hoofdmenu</NuxtLink>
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

    <!-- De planning uit het campagnebestand: per mail zien hoe de header eruitziet en hem meteen pakken -->
    <section
      v-if="stap === 1 && campagne.length" class="mh__block mh__plan" :class="{ 'mh__plan--sleep': sleept }"
      @dragenter.prevent="sleept = true" @dragover.prevent="sleept = true"
      @dragleave="sleept = false" @drop.prevent="laatVallen"
    >
      <div class="mh__plan-top">
        <div>
          <h2 class="mh__h2">Planning</h2>
          <p class="mh__plan-bij">
            {{ bestand }} · {{ campagne.length }} mail{{ campagne.length === 1 ? '' : 's' }} ·
            {{ verzendingen.length }} verzending{{ verzendingen.length === 1 ? '' : 'en' }} ·
            {{ tellers.klaar }} van {{ verzendingen.length - tellers['geen link'] }} headers klaar
          </p>
        </div>
        <div class="mh__plan-knoppen">
          <button class="mh__chip mh__chip--weg" :disabled="!!loopt" @click="wisCampagne">Wissen</button>
          <label class="mh__chip mh__upload">
            Nieuwe versie
            <input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" @change="kiesBestand">
          </label>
          <button class="mh__knop" :disabled="!!loopt" @click="downloadAlles">Download alles (zip)</button>
        </div>
      </div>

      <div v-if="vanTotaal" class="mh__voortgang">
        <div class="mh__balk"><span class="mh__balk-vul" :style="{ width: `${Math.round((gedaan / vanTotaal) * 100)}%` }" /></div>
        <span class="mh__voortgang-tekst">{{ gedaan }} van {{ vanTotaal }}<span v-if="loopNaam"> · {{ loopNaam }}</span></span>
        <button class="mh__chip" @click="gestopt = true">Stop</button>
      </div>

      <p v-if="campagneFout" class="mh__fout">{{ campagneFout }}</p>

      <div class="mh__plan-regel">
        <div class="mh__chips">
          <button
            v-for="f in FILTERS" :key="f" class="mh__chip"
            :class="{ 'mh__chip--aan': filter === f }" @click="filter = f"
          >
            {{ hoofdletter(f) }}
            <span class="mh__tel">{{ tellers[f] }}</span>
          </button>
        </div>
        <div class="mh__plan-rechts">
          <input v-model="zoekC" class="mh__input mh__input--zoek" type="search" placeholder="Zoeken">
          <div class="mh__schakel">
            <button :class="{ 'mh__schakel--aan': weergave === 'tabel' }" @click="weergave = 'tabel'">Tabel</button>
            <button :class="{ 'mh__schakel--aan': weergave === 'kaarten' }" @click="weergave = 'kaarten'">Kaarten</button>
          </div>
        </div>
      </div>

      <p v-if="!zichtbaar.length" class="mh__hint">Niets gevonden.</p>

      <!-- De planning als tabel: elke verzending een eigen regel -->
      <table v-else-if="weergave === 'tabel'" class="mh__tabel">
        <thead>
          <tr>
            <th class="mh__td-vink">
              <input
                type="checkbox" :checked="allesAan" :indeterminate.prop="keuze.length > 0 && !allesAan"
                title="Alles selecteren" @change="kiesAlles"
              >
            </th>
            <th class="mh__td-beeld">Header</th>
            <th><button class="mh__sorteer" @click="sorteer('datum')">Verzending<span v-if="sorteerOp === 'datum'">{{ omgekeerd ? ' ↑' : ' ↓' }}</span></button></th>
            <th><button class="mh__sorteer" @click="sorteer('naam')">Mail<span v-if="sorteerOp === 'naam'">{{ omgekeerd ? ' ↑' : ' ↓' }}</span></button></th>
            <th>Onderwerpregel</th>
            <th><button class="mh__sorteer" @click="sorteer('stand')">Status<span v-if="sorteerOp === 'stand'">{{ omgekeerd ? ' ↑' : ' ↓' }}</span></button></th>
            <th class="mh__td-knoppen" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in gesorteerd" :key="v.sleutel" :class="{ 'mh__rij--aan': keuze.includes(v.sleutel), 'mh__rij--bezig': loopt === v.sleutel }">
            <td class="mh__td-vink">
              <input v-if="v.mail.link" type="checkbox" :checked="keuze.includes(v.sleutel)" :title="`${v.naam} selecteren`" @change="kies(v.sleutel)">
            </td>
            <td class="mh__td-beeld">
              <button
                v-if="gemaakt[v.sleutel]?.thumb" class="mh__beeldknop" title="Openen om bij te werken"
                :disabled="!!loopt" @click="openMail(v)"
              >
                <img :src="gemaakt[v.sleutel]!.thumb" :alt="`Header ${v.naam}`">
              </button>
              <span v-else class="mh__geenbeeld">{{ loopt === v.sleutel ? 'Bezig…' : (v.mail.link ? 'nog niet' : '—') }}</span>
            </td>
            <td class="mh__td-data">
              <span v-if="v.datum" class="mh__dag">{{ datumKort(v.datum) }}</span>
              <span v-else class="mh__dag mh__dag--leeg">geen datum</span>
            </td>
            <td class="mh__td-naam">{{ v.naam }}</td>
            <td class="mh__td-onderwerp"><span>{{ v.onderwerp }}</span></td>
            <td>
              <span class="mh__merk" :class="`mh__merk--${stand(v).split(' ')[0]}`">{{ hoofdletter(stand(v)) }}</span>
            </td>
            <td class="mh__td-knoppen">
              <button class="mh__chip mh__chip--vol" :disabled="!!loopt || !v.mail.link" @click="downloadEen(v)">Download</button>
              <button class="mh__chip" :disabled="!!loopt || !v.mail.link" @click="openMail(v)">Openen</button>
              <button
                v-if="gemaakt[v.sleutel]" class="mh__chip mh__chip--rond" title="Opnieuw maken"
                :disabled="!!loopt" @click="opnieuw(v)"
              >↻</button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Kaarten: de header groot in beeld -->
      <div v-else class="mh__kaarten">
        <article
          v-for="v in gesorteerd" :key="v.sleutel" class="mh__kaart"
          :class="{ 'mh__kaart--aan': keuze.includes(v.sleutel), 'mh__kaart--bezig': loopt === v.sleutel }"
        >
          <div class="mh__kaart-beeld">
            <img v-if="gemaakt[v.sleutel]?.thumb" :src="gemaakt[v.sleutel]!.thumb" :alt="`Header ${v.naam}`">
            <div v-else class="mh__kaart-leeg">
              <span v-if="loopt === v.sleutel">Bezig…</span>
              <span v-else-if="!v.mail.link">Geen landingspagina</span>
              <span v-else>Nog geen header</span>
            </div>
            <label v-if="v.mail.link" class="mh__vink" :title="`${v.naam} selecteren`">
              <input type="checkbox" :checked="keuze.includes(v.sleutel)" @change="kies(v.sleutel)">
              <span class="mh__vink-vak" />
            </label>
            <span v-if="stand(v) !== 'klaar'" class="mh__merk mh__merk--op" :class="`mh__merk--${stand(v).split(' ')[0]}`">{{ hoofdletter(stand(v)) }}</span>
          </div>
          <div class="mh__kaart-tekst">
            <div class="mh__data">
              <span v-if="v.datum" class="mh__dag">{{ datumKort(v.datum) }}</span>
              <span v-else class="mh__dag mh__dag--leeg">geen datum</span>
            </div>
            <strong class="mh__kaart-naam">{{ v.naam }}</strong>
            <span class="mh__kaart-onderwerp">{{ v.onderwerp }}</span>
          </div>
          <div class="mh__kaart-knoppen">
            <button class="mh__chip mh__chip--vol" :disabled="!!loopt || !v.mail.link" @click="downloadEen(v)">Download</button>
            <button class="mh__chip" :disabled="!!loopt || !v.mail.link" @click="openMail(v)">Openen</button>
            <button
              v-if="gemaakt[v.sleutel]" class="mh__chip mh__chip--rond" title="Opnieuw maken"
              :disabled="!!loopt" @click="opnieuw(v)"
            >↻</button>
          </div>
        </article>
      </div>

      <p v-if="vervallen.length" class="mh__hint">Niet meer in het bestand: {{ vervallen.join(', ') }}.</p>
    </section>

    <!-- Balk onderin zodra je mails aanvinkt -->
    <div v-if="stap === 1 && keuze.length" class="mh__selectie">
      <span class="mh__selectie-tel">{{ keuze.length }} geselecteerd</span>
      <button class="mh__knop" :disabled="!!loopt" @click="downloadKeuze">Download selectie (zip)</button>
      <button class="mh__knop mh__knop--stil" :disabled="!!loopt" @click="maakLijst(gekozen)">Opnieuw maken</button>
      <button class="mh__chip" @click="keuze = []">Wis selectie</button>
    </div>


    <!-- Derde manier: het campagnebestand van het kwartaal, erin slepen of kiezen -->
    <section v-show="stap === 1 && !campagne.length" class="mh__block">
      <h2 class="mh__h2">Campagnebestand</h2>
      <label
        class="mh__sleep" :class="{ 'mh__sleep--aan': sleept }"
        @dragenter.prevent="sleept = true" @dragover.prevent="sleept = true"
        @dragleave="sleept = false" @drop.prevent="laatVallen"
      >
        <span class="mh__sleep-icoon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
            <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          </svg>
        </span>
        <strong class="mh__sleep-kop">Sleep het campagnebestand hierheen</strong>
        <span class="mh__sleep-bij">of <u>kies een bestand</u> · het .md-bestand van het kwartaal</span>
        <span class="mh__sleep-bij">Je krijgt de planning met alle verzendingen, de headers worden meteen gemaakt.</span>
        <input type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" @change="kiesBestand">
      </label>
      <p v-if="campagneFout" class="mh__fout">{{ campagneFout }}</p>
    </section>

    <!-- Wat je eerder hebt gedownload: openen om bij te werken, of dupliceren voor een nieuwe mail -->
    <section v-show="stap === 1 && eerder.length" class="mh__block">
      <div class="mh__kopbalk">
        <h2 class="mh__h2">Eerder gemaakt</h2>
        <input v-model="zoek" class="mh__input mh__input--zoek" type="search" placeholder="Zoeken">
      </div>
      <p v-if="!gevonden.length" class="mh__hint">Niets gevonden.</p>
      <div class="mh__lijst">
        <article v-for="b in gevonden" :key="b.id" class="mh__item">
          <img v-if="b.thumb" class="mh__item-beeld" :src="b.thumb" alt="">
          <div class="mh__item-tekst">
            <span class="mh__item-kop">{{ b.kop }}</span>
            <span class="mh__item-bij">{{ b.naam }} · {{ datum(b.datum) }}</span>
          </div>
          <div class="mh__item-knoppen">
            <button class="mh__chip" @click="hergebruik(b)">Openen</button>
            <button class="mh__chip" @click="hergebruik(b, true)">Dupliceren</button>
            <button class="mh__chip mh__chip--weg" title="Verwijderen" @click="verwijder(b.id)">✕</button>
          </div>
        </article>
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

      <!-- De teksten of de stijl links, het voorbeeld en de download rechts -->
      <div v-show="stap >= 3" class="mh__werk">
      <section v-show="stap === 3" class="mh__block">
        <h2 class="mh__h2">Tekst</h2>

        <div class="mh__veld">
          <span class="mh__label">Foto</span>
          <p v-if="fotoFout" class="mh__waarschuwing">{{ fotoFout }}</p>
          <div class="mh__fotos">
            <!-- Eigen foto: een leeg vak in hetzelfde formaat als de foto's ernaast -->
            <label class="mh__nieuw" title="Eigen foto gebruiken">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              <input type="file" accept="image/*" @change="uploadFoto">
            </label>
            <div v-for="f in fotos" :key="f" class="mh__fotovak">
              <button class="mh__foto" :class="{ 'mh__foto--aan': foto === f }" :title="foto === f ? 'Deze foto staat in de header' : 'Gebruik deze foto'" @click="foto = f">
                <img :src="klein(f)" alt="" loading="lazy">
              </button>
              <button v-if="f.startsWith('eigen:')" class="mh__fotoweg" title="Verwijderen" @click="vergeetFoto(f)">✕</button>
            </div>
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
          <label class="mh__aan"><input v-model="bolAan" type="checkbox"> Tonen</label>
          <div class="mh__bol" :class="{ 'mh__bol--uit': !bolAan }">
            <div class="mh__bolveld">
              <label class="mh__bollabel" for="bolklein">Kleine regel</label>
              <input id="bolklein" v-model="bolKlein" class="mh__input mh__input--mini" type="text" placeholder="vanaf" :disabled="!bolAan">
            </div>
            <button class="mh__wissel" title="De twee regels omwisselen" :disabled="!bolAan" @click="wisselBol">⇄</button>
            <div class="mh__bolveld">
              <label class="mh__bollabel mh__bollabel--groot" for="bolgroot">Grote regel</label>
              <input id="bolgroot" v-model="bolGroot" class="mh__input mh__input--mini mh__input--dik" type="text" placeholder="€199" :disabled="!bolAan">
            </div>
            <span class="mh__bolvoor" aria-hidden="true">
              <span class="mh__bolvoor-klein">{{ bolKlein || 'vanaf' }}</span>
              <span class="mh__bolvoor-groot">{{ bolGroot || '€199' }}</span>
            </span>
          </div>
          <p v-if="prijsUitleg" class="mh__hint">{{ prijsUitleg }}</p>
          <div class="mh__chips">
            <button v-if="chipPrijs" class="mh__chip" @click="bolAan = true; bolKlein = 'vanaf'; bolGroot = chipPrijs!">vanaf {{ chipPrijs }}</button>
            <button v-if="chipKorting" class="mh__chip" @click="bolAan = true; bolKlein = thema ? 'tot' : ''; bolGroot = chipKorting!">{{ thema ? 'tot ' : '' }}{{ chipKorting }}</button>
            <button
              v-if="chipPppn" class="mh__chip" title="Laagste prijs gedeeld door twee personen en het aantal nachten"
              @click="bolAan = true; bolKlein = 'p.p.p.n.'; bolGroot = chipPppn!"
            >{{ chipPppn }} p.p.p.n.</button>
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
  /* Drie maten, meer niet: kop, tekst, klein */
  --mh-kop: 24px;
  --mh-tekst: 15px;
  --mh-klein: 12px;
  --mh-rand: #E5E5E5;
  --mh-grijs: #555555;
  --mh-stil: #8A8A8A;
}

/* Merkbalk */
/* Twee letters in de hele tool: Recoleta voor de koppen, Basis Grotesque voor de rest.
   Knoppen en velden pakken anders de letter van het besturingssysteem. */
.mh button,
.mh input,
.mh textarea,
.mh select { font-family: inherit; }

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
  font-size: var(--mh-klein);
  color: rgba(255, 255, 255, .75);
}
.mh__back {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  line-height: 1.4;
  border-radius: 999px;
  background: rgba(255, 255, 255, .12);
  font-size: var(--mh-klein);
  color: #fff;
  text-decoration: none;
}
.mh__back:hover { background: rgba(255, 255, 255, .2); }
.mh__back--eerst { border: 0; font-family: var(--font-body); font-size: var(--mh-klein); cursor: pointer; }
/* Alleen de eerste knop duwt naar rechts, de tweede sluit erop aan */
.mh__back + .mh__back { margin-left: 0; }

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
  font-size: var(--mh-tekst);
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
  font-size: var(--mh-klein);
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
  font-size: var(--mh-kop);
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
.mh__h2 {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: var(--mh-tekst);
  line-height: 1.25;
  margin: 0 0 12px;
}

.mh__label { display: block; margin-bottom: 6px; font-size: var(--mh-tekst); font-weight: 700; }
.mh__zoek { display: flex; gap: 10px; flex-wrap: wrap; }
.mh__input {
  flex: 1 1 360px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  font-family: var(--font-body);
  font-size: var(--mh-tekst);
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
  font-size: var(--mh-tekst);
  font-weight: 700;
  cursor: pointer;
  transition: background var(--transition-fast);
}
.mh__knop:hover { background: var(--mh-oranje-hover); }
.mh__knop:disabled { opacity: .6; cursor: default; }
.mh__knop--stil { background: #fff; border: 1px solid var(--mh-rand); color: #141414; }
.mh__knop--stil:hover { background: #F4F1EC; border-color: #C9C9C9; }
.mh__fout { margin: 10px 0 0; font-size: var(--mh-tekst); color: #D32F2F; }
.mh__gevonden { margin: 10px 0 0; font-size: var(--mh-tekst); color: var(--mh-grijs); }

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
  font-size: var(--mh-klein);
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
  font-size: var(--mh-klein);
  font-weight: 700;
  white-space: nowrap;
}
.mh__keuze-naam { display: block; margin-top: 10px; font-family: var(--font-heading); font-weight: 600; font-size: var(--mh-tekst); }

.mh__veld { margin-top: 18px; }
.mh__veld .mh__input { width: 100%; max-width: 560px; }
.mh__veld .mh__input--kort { max-width: 320px; }
/* De actiebol: welke regel klein is en welke groot, met een voorbeeldje ernaast */
.mh__bol { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 10px; }
.mh__bol--uit { opacity: .55; }
.mh__bolveld { display: flex; flex-direction: column; gap: 4px; }
.mh__bollabel { font-size: var(--mh-klein); color: var(--mh-stil); }
.mh__bollabel--groot { font-weight: 700; color: var(--mh-grijs); }
.mh__wissel {
  margin-bottom: 7px;
  padding: 6px 10px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  background: #fff;
  font-size: var(--mh-tekst);
  line-height: 1;
  color: var(--mh-grijs);
  cursor: pointer;
}
.mh__wissel:hover:not(:disabled) { border-color: var(--mh-oranje); color: #141414; }
.mh__wissel:disabled { opacity: .45; cursor: default; }
.mh__input--dik { font-weight: 700; }
.mh__bolvoor {
  display: grid;
  place-content: center;
  width: 72px;
  height: 72px;
  margin-left: 4px;
  border-radius: 50%;
  background: var(--mh-oranje);
  color: #fff;
  text-align: center;
  transform: rotate(-8deg);
}
.mh__bolvoor-klein { display: block; font-size: var(--mh-klein); line-height: 1.2; }
.mh__bolvoor-groot { display: block; font-size: var(--mh-tekst); font-weight: 700; line-height: 1.15; word-break: break-word; }
.mh__aan { display: flex; align-items: center; gap: 6px; font-size: var(--mh-tekst); color: var(--mh-grijs); }
.mh__veld .mh__input--mini { width: 120px; max-width: 120px; flex: none; }
.mh__chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.mh__chip {
  padding: 7px 12px;
  border: 1px solid var(--mh-rand);
  border-radius: 6px;
  background: #fff;
  font-family: var(--font-body);
  font-size: var(--mh-klein);
  color: var(--mh-grijs);
  cursor: pointer;
  transition: border-color var(--transition-fast), color var(--transition-fast);
}
.mh__chip:hover { border-color: var(--mh-oranje); color: #141414; }
.mh__chip--aan { border-color: var(--mh-oranje); background: #FFF4EC; color: #141414; }
.mh__chip--weg { padding: 7px 10px; color: var(--mh-stil); }
.mh__item-beeld--leeg { background: repeating-linear-gradient(45deg, #F4F1EC, #F4F1EC 6px, #FBFAF8 6px, #FBFAF8 12px); }
.mh__merk {
  display: inline-block;
  margin-right: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: var(--mh-klein);
  font-weight: 600;
}
.mh__merk--nieuw { background: #FFF4EC; color: #B4571A; }
.mh__merk--gewijzigd { background: #FDF3D6; color: #8A6400; }
.mh__merk--klaar { background: #EAF5EC; color: #2E6B3A; }
.mh__merk--geen { background: #F4F1EC; color: var(--mh-stil); }
.mh__chip--weg:hover { border-color: #D32F2F; color: #D32F2F; }

/* Eerder gemaakte headers */
.mh__kopbalk { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
.mh__input--zoek { width: 220px; flex: none; }
.mh__lijst { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
.mh__item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px;
  border: 1px solid var(--mh-rand);
  border-radius: 8px;
  background: #fff;
}
.mh__item-beeld { width: 112px; height: 56px; object-fit: cover; border-radius: 4px; display: block; flex: none; }
.mh__item-tekst { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.mh__item-kop {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--mh-tekst);
  color: #141414;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mh__item-bij {
  font-size: var(--mh-klein);
  color: var(--mh-stil);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mh__item-knoppen { display: flex; gap: 6px; flex: none; }

/* Het campagnebestand erin slepen */
.mh__sleep {
  position: relative;
  display: grid;
  place-items: center;
  gap: 4px;
  margin-top: 4px;
  padding: 34px 24px;
  border: 2px dashed #D9D5CE;
  border-radius: 10px;
  background: #FCFBF9;
  text-align: center;
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}
.mh__sleep:hover { border-color: var(--mh-oranje); background: #FFF8F2; }
.mh__sleep--aan { border-color: var(--mh-oranje); background: #FFF4EC; }
.mh__sleep input { position: absolute; inset: 0; opacity: 0; font-size: 0; cursor: pointer; }
.mh__sleep-icoon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 6px;
  border-radius: 50%;
  background: #F4F1EC;
  color: var(--mh-oranje);
}
.mh__sleep--aan .mh__sleep-icoon { background: #fff; }
.mh__sleep-kop { font-family: var(--font-heading); font-weight: 700; font-size: var(--mh-tekst); color: #141414; }
.mh__sleep-bij { font-size: var(--mh-klein); color: var(--mh-grijs); }
.mh__sleep-bij u { text-underline-offset: 2px; text-decoration-color: var(--mh-oranje); }
.mh__plan--sleep { border-color: var(--mh-oranje); box-shadow: inset 0 0 0 1px var(--mh-oranje); }

/* ── De planning uit het campagnebestand ──────────────────────────────────── */
.mh__plan-top { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; justify-content: space-between; }
.mh__plan-top .mh__h2 { margin-bottom: 4px; }
.mh__plan-bij { margin: 0; font-size: var(--mh-klein); color: var(--mh-grijs); }
.mh__plan-knoppen { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

.mh__voortgang { display: flex; align-items: center; gap: 12px; margin-top: 16px; }
.mh__balk { flex: 1; height: 6px; border-radius: 999px; background: #F1F0ED; overflow: hidden; }
.mh__balk-vul { display: block; height: 100%; background: var(--mh-oranje); transition: width .3s ease; }
.mh__voortgang-tekst { font-size: var(--mh-klein); color: var(--mh-grijs); white-space: nowrap; }

.mh__plan-regel {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px solid var(--mh-rand);
}
.mh__plan-regel .mh__chips { margin-top: 0; }
.mh__plan-rechts { display: flex; gap: 8px; align-items: center; }
.mh__plan-regel .mh__input--zoek { padding: 8px 12px; font-size: var(--mh-tekst); }
.mh__tel { margin-left: 5px; color: var(--mh-stil); font-variant-numeric: tabular-nums; }
.mh__chip--aan .mh__tel { color: #B4571A; }

.mh__schakel { display: flex; gap: 2px; padding: 3px; border: 1px solid var(--mh-rand); border-radius: 999px; background: #fff; }
.mh__schakel button {
  padding: 6px 14px;
  border: 0;
  border-radius: 999px;
  background: none;
  font-family: var(--font-body);
  font-size: var(--mh-klein);
  color: var(--mh-grijs);
  cursor: pointer;
}
.mh__schakel button:hover { color: #141414; }
.mh__schakel--aan { background: #141414; color: #fff; }
.mh__schakel--aan:hover { color: #fff; }

/* Kaarten: de header zelf is het overzicht */
.mh__kaarten { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; margin-top: 18px; }
.mh__kaart {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--mh-rand);
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.mh__kaart:hover { border-color: #C9C9C9; box-shadow: 0 2px 10px rgba(20, 20, 20, .06); }
.mh__kaart--aan { border-color: var(--mh-oranje); box-shadow: inset 0 0 0 1px var(--mh-oranje); }
.mh__kaart--bezig { border-color: var(--mh-oranje); }
.mh__kaart-beeld { position: relative; aspect-ratio: 700 / 352; background: #F4F1EC; }
.mh__kaart-beeld img { display: block; width: 100%; height: 100%; object-fit: cover; }
.mh__kaart-leeg {
  display: grid;
  place-items: center;
  height: 100%;
  font-size: var(--mh-klein);
  color: var(--mh-stil);
  background: repeating-linear-gradient(45deg, #F4F1EC, #F4F1EC 6px, #FBFAF8 6px, #FBFAF8 12px);
}
.mh__merk--op { position: absolute; left: 8px; bottom: 8px; margin: 0; box-shadow: 0 1px 4px rgba(0, 0, 0, .15); }
.mh__vink { position: absolute; right: 8px; top: 8px; cursor: pointer; }
.mh__vink input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.mh__vink-vak {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: rgba(255, 255, 255, .92);
  box-shadow: 0 1px 4px rgba(0, 0, 0, .2);
}
.mh__vink-vak::after { content: ''; width: 10px; height: 10px; border-radius: 3px; background: transparent; }
.mh__vink input:checked + .mh__vink-vak::after { background: var(--mh-oranje); }
.mh__vink input:focus-visible + .mh__vink-vak { outline: 2px solid var(--mh-oranje); outline-offset: 2px; }

.mh__kaart-tekst { display: flex; flex-direction: column; gap: 5px; padding: 12px 14px 0; }
.mh__data { display: flex; flex-wrap: wrap; gap: 4px; }
.mh__dag {
  padding: 2px 7px;
  border-radius: 999px;
  background: #F4F1EC;
  font-size: var(--mh-klein);
  color: var(--mh-grijs);
  font-variant-numeric: tabular-nums;
}
.mh__dag--leeg { padding-left: 0; background: none; color: var(--mh-stil); }
.mh__dag--meer { background: none; color: var(--mh-stil); }
.mh__kaart-naam { font-family: var(--font-heading); font-weight: 600; font-size: var(--mh-tekst); color: #141414; }
.mh__kaart-onderwerp {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: var(--mh-klein);
  line-height: 1.45;
  color: var(--mh-grijs);
}
.mh__kaart-knoppen { display: flex; gap: 6px; margin-top: auto; padding: 12px 14px 14px; }
.mh__chip--vol { border-color: #141414; background: #141414; color: #fff; }
.mh__chip--vol:hover { border-color: #141414; background: #2B2B2B; color: #fff; }
.mh__chip--rond { margin-left: auto; padding: 7px 11px; }
.mh__chip:disabled { opacity: .45; cursor: default; }
.mh__chip:disabled:hover { border-color: var(--mh-rand); color: var(--mh-grijs); }

/* Tabel: de planning op een rij */
.mh__tabel { width: 100%; margin-top: 18px; border-collapse: separate; border-spacing: 0; font-size: var(--mh-tekst); }
.mh__tabel th {
  padding: 0 10px 8px;
  border-bottom: 1px solid var(--mh-rand);
  text-align: left;
  font-size: var(--mh-klein);
  font-weight: 600;
  color: var(--mh-stil);
  white-space: nowrap;
}
.mh__sorteer {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
}
.mh__sorteer:hover { color: #141414; }
.mh__tabel td { padding: 8px 10px; border-bottom: 1px solid #F1F0ED; vertical-align: middle; }
.mh__tabel tbody tr:hover td { background: #FBFAF8; }
.mh__rij--aan td { background: #FFF8F2; }
.mh__rij--bezig td { background: #FFF4EC; }
.mh__td-vink { width: 28px; padding-right: 0; }
.mh__td-vink input { width: 15px; height: 15px; accent-color: var(--mh-oranje); cursor: pointer; }
.mh__td-beeld { width: 124px; }
.mh__beeldknop { display: block; padding: 0; border: 0; background: none; cursor: pointer; line-height: 0; }
.mh__beeldknop img { display: block; width: 112px; height: 56px; object-fit: cover; border-radius: 4px; }
.mh__beeldknop:hover img { outline: 2px solid var(--mh-oranje); outline-offset: 1px; }
.mh__geenbeeld {
  display: grid;
  place-items: center;
  width: 112px;
  height: 56px;
  border-radius: 4px;
  font-size: var(--mh-klein);
  color: var(--mh-stil);
  background: repeating-linear-gradient(45deg, #F4F1EC, #F4F1EC 6px, #FBFAF8 6px, #FBFAF8 12px);
}
.mh__td-data { width: 160px; }
.mh__td-naam { font-family: var(--font-heading); font-weight: 600; font-size: var(--mh-tekst); white-space: nowrap; }
.mh__td-onderwerp { width: 42%; color: var(--mh-grijs); }
.mh__td-onderwerp span {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.mh__td-knoppen { width: 1%; white-space: nowrap; }
.mh__td-knoppen .mh__chip { margin-left: 6px; }
.mh__tabel .mh__merk { margin: 0; }
.mh__tabel .mh__merk--klaar { background: none; padding-left: 0; color: var(--mh-stil); }

/* Balk met wat je hebt aangevinkt */
.mh__selectie {
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 20;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 18px;
  border-radius: 999px;
  background: #141414;
  box-shadow: 0 6px 24px rgba(0, 0, 0, .25);
}
.mh__selectie-tel { font-size: var(--mh-tekst); color: #fff; white-space: nowrap; }
.mh__selectie .mh__knop { padding: 9px 16px; font-size: var(--mh-tekst); }
.mh__selectie .mh__chip { border-color: rgba(255, 255, 255, .25); background: none; color: rgba(255, 255, 255, .8); }
.mh__selectie .mh__chip:hover { border-color: #fff; color: #fff; }

/* Streep met "of" tussen het vak voor een reis en het vak voor een thema */
.mh__of {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 18px;
  color: var(--mh-stil);
  font-size: var(--mh-klein);
}
.mh__of::before,
.mh__of::after { content: ''; flex: 1; height: 1px; background: var(--mh-rand); }

.mh__waarschuwing { margin: 8px 0 0; font-size: var(--mh-tekst); color: #D32F2F; }
.mh__hint { margin: 8px 0 0; font-size: var(--mh-klein); color: var(--mh-stil); }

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

.mh__cap { margin-top: 8px; font-size: var(--mh-klein); color: var(--mh-stil); }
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
.mh__fotovak { position: relative; }
.mh__fotoweg {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 11px;
  background: rgba(20, 20, 20, .7);
  color: #fff;
  font-size: var(--mh-klein);
  line-height: 22px;
  cursor: pointer;
}
.mh__fotoweg:hover { background: #D32F2F; }
.mh__nieuw {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 16 / 10;
  border: 2px dashed #CFCFCF;
  border-radius: 6px;
  background: #FBFAF8;
  cursor: pointer;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}
.mh__nieuw svg {
  width: 26px;
  height: 26px;
  stroke: var(--mh-stil);
  stroke-width: 2;
  stroke-linecap: round;
  fill: none;
}
.mh__nieuw:hover { border-color: var(--mh-oranje); background: #FFF6EF; }
.mh__nieuw:hover svg { stroke: var(--mh-oranje); }
.mh__nieuw input { display: none; }
/* De knop om een bestand te kiezen: het echte invoerveld ligt er onzichtbaar overheen */
.mh__upload { position: relative; overflow: hidden; }
.mh__upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; font-size: 0; }
.mh__foto:hover { border-color: #C9C9C9; }
.mh__foto--aan { border-color: var(--mh-oranje); }

.mh__summary {
  cursor: pointer;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--mh-tekst);
}

@media (max-width: 1080px) {
  .mh__werk { grid-template-columns: minmax(0, 1fr); }
  .mh__block--voor { position: static; }
}

/* Smaller dan dit passen de desktop- en mobiele header niet meer naast elkaar */
@media (max-width: 760px) {
  .mh__in { padding: 32px 16px 64px; }
  .mh__block { padding: 20px 16px; }
  .mh__bar-naam { display: none; }
  .mock--d { width: 100%; }
}
</style>
