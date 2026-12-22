/**
 * Maakt de routekaartjes voor de MHR-mails: public/images/mail/mhr/routekaart-<slug>.png
 *
 *     node scripts/mhr-routekaarten.mjs <slug> [<slug> ...]
 *     node scripts/mhr-routekaarten.mjs --alles        # alle reizen in mhr-reizen.json
 *
 * De kaart komt uit het prototype zelf (/mht-jesse/routekaart?trip=<slug>), zodat de mail
 * dezelfde kaart toont als de vakantiepagina. Die pagina staat op de branch `map-visualisatie`
 * in de hoofdcheckout; draai daar `npm run dev -- --port 3002` voordat je dit script start.
 *
 * playwright-core zit niet in dit project; installeer het los en wijs NODE_PATH er naartoe:
 *     npm i --prefix /tmp/pw playwright-core && NODE_PATH=/tmp/pw/node_modules node scripts/mhr-routekaarten.mjs --alles
 *
 * Twee formaten per reis (het kaartje in de collage is hetzelfde bestand, bijgesneden):
 *   routekaart-<slug>.png        586 x 300 (2x) — het kaartje in de collage van de kaart
 *   routekaart-<slug>-groot.png  586 x 360 (2x) — de kaart op volle breedte in de mail
 */
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const BRON = process.env.MHT_JESSE_URL ?? "http://localhost:3002";
const CHROME = process.env.CHROME_PATH ?? `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1259/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const UIT = new URL("../public/images/mail/mhr/", import.meta.url).pathname;

const args = process.argv.slice(2);
const slugs = args[0] === "--alles"
  ? Object.keys(JSON.parse(readFileSync(new URL("../email-designs/lib/mhr-reizen.json", import.meta.url))))
  : args;
if (!slugs.length) {
  console.log("Geef één of meer slugs, of --alles.");
  process.exit(1);
}
if (!existsSync(CHROME)) {
  console.error(`Chromium niet gevonden: ${CHROME}\nZet CHROME_PATH naar een Chrome/Chromium.`);
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: CHROME });
const maten = [
  { naam: "", width: 586, height: 300 },
  { naam: "-groot", width: 586, height: 360 },
];

for (const slug of slugs) {
  for (const maat of maten) {
    const page = await browser.newPage({ viewport: { width: maat.width, height: maat.height }, deviceScaleFactor: 2 });
    // De prototypesite staat achter een wachtwoord; de toegang zit in localStorage.
    await page.goto(`${BRON}/password`);
    await page.evaluate(() => localStorage.setItem("vl-auth", "1"));
    await page.goto(`${BRON}/mht-jesse/routekaart?trip=${slug}`);
    await page.waitForSelector(".routekaart", { timeout: 30000 });
    await page.waitForTimeout(7000); // kaartlagen en labels
    // Het devtools-knopje van Nuxt hoort niet in de mail
    await page.addStyleTag({ content: "#nuxt-devtools-anchor, [id^=nuxt-devtools] { display: none !important }" });
    await page.evaluate(() => {
      document.querySelectorAll("div").forEach((d) => {
        if (d.shadowRoot && d.shadowRoot.querySelector("[class*=devtools], [class*=anchor]")) d.remove();
      });
    });
    await page.waitForTimeout(400);
    const pad = `${UIT}routekaart-${slug}${maat.naam}.png`;
    await page.screenshot({ path: pad });
    await page.close();
    console.log(`✓ ${pad.split("/").pop()}`);
  }
}
await browser.close();
