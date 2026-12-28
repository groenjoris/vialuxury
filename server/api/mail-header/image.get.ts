// Doorgeefluik voor de foto's van vialuxury.com. De headertool tekent de foto op een canvas en
// kan hem daarna pas downloaden als hij van hetzelfde domein komt; vandaar deze route.
// Alleen de beeldbank van ViaLuxury is toegestaan.

const TOEGESTAAN = ['asset.vialuxury.com']

export default defineEventHandler(async (event) => {
  const { src = '' } = getQuery(event) as { src?: string }
  let u: URL
  try {
    u = new URL(String(src))
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Geen geldige afbeelding' })
  }
  if (!TOEGESTAAN.includes(u.hostname)) {
    throw createError({ statusCode: 400, statusMessage: 'Alleen foto’s van asset.vialuxury.com' })
  }

  const buf = await $fetch<ArrayBuffer>(u.toString(), { responseType: 'arrayBuffer', headers: { 'User-Agent': 'Mozilla/5.0' } })
  setHeader(event, 'Content-Type', 'image/jpeg')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return Buffer.from(buf)
})
