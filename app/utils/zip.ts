// Een zip maken in de browser, zonder extra pakket. De bestanden gaan er ongecomprimeerd in
// ("store"): jpg's comprimeren toch niet verder, en zo blijft het een paar regels.
// Gebruikt door de headertool (app/pages/mail-headers.vue) om desktop en mobiel samen te geven.

const tabel = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf: Uint8Array): number {
  let c = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) c = tabel[(c ^ buf[i]!) & 0xFF]! ^ (c >>> 8)
  return (c ^ 0xFFFFFFFF) >>> 0
}

export function maakZip(bestanden: { naam: string; data: Uint8Array }[]): Blob {
  const enc = new TextEncoder()
  const delen: Uint8Array[] = []
  const centraal: Uint8Array[] = []
  let offset = 0

  for (const b of bestanden) {
    const naam = enc.encode(b.naam)
    const crc = crc32(b.data)

    // Kop vóór het bestand zelf
    const kop = new Uint8Array(30 + naam.length)
    const kv = new DataView(kop.buffer)
    kv.setUint32(0, 0x04034b50, true)
    kv.setUint16(4, 20, true)
    kv.setUint32(14, crc, true)
    kv.setUint32(18, b.data.length, true)
    kv.setUint32(22, b.data.length, true)
    kv.setUint16(26, naam.length, true)
    kop.set(naam, 30)
    delen.push(kop, b.data)

    // Regel in de inhoudsopgave achteraan
    const cd = new Uint8Array(46 + naam.length)
    const cv = new DataView(cd.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, b.data.length, true)
    cv.setUint32(24, b.data.length, true)
    cv.setUint16(28, naam.length, true)
    cv.setUint32(42, offset, true)
    cd.set(naam, 46)
    centraal.push(cd)

    offset += kop.length + b.data.length
  }

  const grootte = centraal.reduce((n, c) => n + c.length, 0)
  const eind = new Uint8Array(22)
  const ev = new DataView(eind.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, bestanden.length, true)
  ev.setUint16(10, bestanden.length, true)
  ev.setUint32(12, grootte, true)
  ev.setUint32(16, offset, true)

  return new Blob([...delen, ...centraal, eind], { type: 'application/zip' })
}
