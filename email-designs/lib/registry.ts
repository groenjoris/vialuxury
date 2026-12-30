import type * as React from "react";
import VakantieBevestiging, { fietsPreviewProps as bevestigingFiets } from "../emails/vakantie-bevestiging";
import VakantiePreTravel, { fietsPreviewProps as preTravelFiets } from "../emails/vakantie-pre-travel";
import VakantieIncheckHotel from "../emails/vakantie-incheck-hotel";
import MvpVakantieBevestiging from "../emails/mvp-vakantie-bevestiging";
import CrmNagenieten, { titelProps } from "../emails/crm-nagenieten";
import CrmJaarGeleden, { persoonlijkProps, vakerDoenProps } from "../emails/crm-jaar-geleden";
import CrmWinkelmandje, { naamOnbekendProps } from "../emails/crm-winkelmandje";
import CrmWinkelmandje2Dagen, { naamOnbekendProps as naamOnbekend2DagenProps } from "../emails/crm-winkelmandje-2-dagen";
import CrmThemaStedentrips from "../emails/crm-thema-stedentrips";
import CrmReview, { sterrenProps } from "../emails/crm-review";
import CrmTerugkomactie, { herinneringProps } from "../emails/crm-terugkomactie";
import CrmZoekopdracht from "../emails/crm-zoekopdracht";
import CrmDealkaartVasteHoogte from "../emails/crm-dealkaart-vaste-hoogte";
import CrmFavorieten, { tweeCouponsProps } from "../emails/crm-favorieten";
import AccountVerjaardag, { optinProps, bevestigingProps, cadeauProps, herinneringProps as verjaardagHerinneringProps } from "../emails/account-verjaardag";
import AbnAmro, { abnVoordeelProps } from "../emails/abn-amro";
import { openingVariants } from "../components/crm";
import CommercieelContentMultiDeal from "../emails/commercieel-content-multi-deal";
import CommercieelActie from "../emails/commercieel-actie";
import CommercieelTekst from "../emails/commercieel-tekst";
import CommercieelCadeaukaart from "../emails/commercieel-cadeaukaart";
import CommercieelDedicatedHotel from "../emails/commercieel-dedicated-hotel";
import MhrCommercieelContentMultiDeal from "../emails/mhr-commercieel-content-multi-deal";
import MhrCommercieelActie from "../emails/mhr-commercieel-actie";
import MhrCommercieelDedicatedRondreis, { bodenseeProps } from "../emails/mhr-commercieel-dedicated-rondreis";
import { incheckMails } from "./incheckMails";
import AutomationRepeat, { repeat1Props, repeat2Props, repeat3Props, repeat4Props, repeat5Props, repeat6Props, repeat7Props, repeat8Props, repeat9Props, repeat10Props, repeat11Props } from "../emails/automation-repeat";
import AutomationCart, { cart1Props, cart1ZonderNaamProps, cart2Props, cart3Props, cart4Props } from "../emails/automation-cart";
import AutomationBrowse, { browse1Props, browse1ZonderNaamProps, browse2Props, browse3Props, browse3ZonderNaamProps } from "../emails/automation-browse";
import AutomationSearch, { search1Props, search2Props, search2ZonderNaamProps, search3Props, search4Props } from "../emails/automation-search";
import KpnAdvent, { b1Props, b1bProps, b2Props, b3Props, c1Props, n1Props, n2Props, n3Props, n3bProps, n4Props, n5Props, n6Props, n7Props, n8Props } from "../emails/kpn-advent";

/** MVP: geen accountdetailpagina, boekingslinks gaan naar het boekingenoverzicht. */
const MVP_ACCOUNT = "https://vialuxury.vercel.app/mvp-trip/account/boekingen";

// "crm": concept-mails voor het CRM-project (alleen light, eigen lijst app/data/crm-emails.json).
// "commercieel": commerciële mails (nieuwsbrieven en acties; alleen light, eigen lijst
// app/data/commercieel-emails.json, preview /commercieel/<slug>).
// "mhr-commercieel": kopie van de commerciële mails voor MHR, eigen lijst
// app/data/mhr-commercieel-emails.json, preview /mhr-commercieel/<slug>.
// "repeat": de mails van de herhaalboekingflow fl010 (eigen omgeving /repeat-booking, lijst
// app/data/repeat-emails.json).
// "kpn": de opvolgflow na de KPN Attentkalender (alleen light, eigen lijst
// app/data/kpn-emails.json, preview /kpn-adventkalender/<slug>).
// "account": de accountflow fl014 rond het verjaardagscadeau (alleen light, eigen lijst
// app/data/account-emails.json, preview /account/<slug>).
// "abn": de ABN AMRO-flow voor klanten met €40 voordeel (alleen light, eigen lijst
// app/data/abn-emails.json, preview /abn-amro/<slug>).
// "automation": de uitgewerkte automationmails voor Klaviyo (alleen light, eigen lijst
// app/data/automation-emails.json). De slug is exact de Klaviyo-naam uit de briefing, zodat de
// geëxporteerde HTML (public/emails/<slug>.html) net zo heet als de template in Klaviyo.
export type EmailSection = "designs" | "inspiration" | "crm" | "automation" | "repeat" | "commercieel" | "mhr-commercieel" | "kpn" | "account" | "abn";

export type EmailEntry = {
  slug: string;
  title: string;
  description: string;
  section: EmailSection;
  /** Deze mail heeft een donkere versie (de mail zet zichzelf om in een donkere client), dus de
   *  preview toont de knop Light | Dark. */
  dark?: boolean;
  /** Onderwerpregel en preheader zoals de ontvanger ze in de inbox ziet (de preheader staat ook
   *  als <Preview> in de mail zelf; hier dezelfde tekst met de voorbeelddata ingevuld). */
  subject?: string;
  preheader?: string;
  /** Variant van een andere mail (slug), bijv. de niet-terugbetaalbare versie `<slug>-nonflex`; de
   *  preview toont die bij de schakelaar Non-flex, in lijsten blijft hij verborgen. */
  variantOf?: string;
  /** Label van deze mail in de variantschakelaar van de preview (secties "commercieel" en "crm"; in
   *  "crm" heeft het voorrang op `variantLabels` in de previewpagina). Met " / "
   *  ertussen zijn het meerdere, los te combineren schakelaars: "Met prijs / Zonder titel". */
  variantLabel?: string;
  // Elke e-mail exporteert PreviewProps met representatieve voorbeelddata
  // en accepteert een optionele `mode`-prop ("light" | "dark").
  Component: React.ComponentType<any> & { PreviewProps?: Record<string, unknown> };
  /** Props voor deze variant (anders de PreviewProps van het component). */
  props?: Record<string, unknown>;
};

// Alleen de e-mails van de multi-hotel vakanties; de overige ViaLuxury-mails
// staan in het losse project vialuxury-emails.
export const emails: EmailEntry[] = [
  {
    slug: "vakantie-bevestiging",
    title: "Boekingsbevestiging vakantie",
    description: "Bevestiging na het boeken van een auto- of fietsvakantie met meerdere hotels: kassabon per hotel (adres, nachten, inclusies, check-in/out), flexibel annuleren, prijs, tips voor je reis, bekijk je boeking online, niet inbegrepen, FAQ en onderaan het blok Annuleren of wijzigen (tekst per tarief, link Mijn boeking annuleren, daaronder de afsluiting).",
    section: "designs",
    subject: "Bedankt, jouw autovakantie is bevestigd! Ordernummer: VL-11 851 812",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: VakantieBevestiging,
  },
  {
    slug: "vakantie-bevestiging-nonflex",
    variantOf: "vakantie-bevestiging",
    title: "Boekingsbevestiging vakantie (niet terugbetaalbaar)",
    description: "Niet-terugbetaalbare boeking: 'Niet terugbetaalbaar — Bij zowel wijzigen als annuleren ontvang je geen bedrag retour' op de kassabon, prijs zonder toeslag, FAQ zonder gratis annuleren.",
    section: "designs",
    subject: "Bedankt, jouw autovakantie is bevestigd! Ordernummer: VL-11 851 812",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: VakantieBevestiging,
    props: { ...VakantieBevestiging.PreviewProps, rate: "nonflex", listPrice: "€1.490", discount: "−€571", discountPct: 38, total: "€946,50" },
  },
  // Fietsvakantie (Twente & Salland): elke mail en pagina bestaat in een auto- én een fietsvariant. Zelfde titel als de
  // autoversie, zodat de schakelaar Auto | Fiets op de preview (naast de titel) niet verspringt.
  {
    slug: "vakantie-bevestiging-fiets",
    title: "Boekingsbevestiging vakantie",
    description: "Dezelfde boekingsbevestiging voor de fietsvakantie Twente & Salland: drie hotels met bagagetransport, fietshuur en de reis naar het eerste hotel niet inbegrepen.",
    section: "designs",
    subject: "Bedankt, jouw fietsvakantie is bevestigd! Ordernummer: VL-85 584 493",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: VakantieBevestiging,
    props: bevestigingFiets,
  },
  {
    slug: "vakantie-bevestiging-fiets-nonflex",
    variantOf: "vakantie-bevestiging-fiets",
    title: "Boekingsbevestiging vakantie (niet terugbetaalbaar)",
    description: "Fietsvakantie, niet-terugbetaalbare boeking.",
    section: "designs",
    subject: "Bedankt, jouw fietsvakantie is bevestigd! Ordernummer: VL-85 584 493",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: VakantieBevestiging,
    props: { ...bevestigingFiets, rate: "nonflex", listPrice: "€1.635", discount: "−€576", discountPct: 35, total: "€1.086,50" },
  },
  {
    slug: "vakantie-pre-travel",
    title: "Pre-travel (14 dagen voor vertrek)",
    description: "Checklist voor je reis: identiteitsbewijs en ViaLuxury Ordernummer, inchecken bij het eerste hotel (adres, route, parkeren, opladen, wat je nog betaalt), de persoonlijke pagina met praktische informatie en tips, je boeking online, en veelgestelde vragen.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Noord-Frankrijk",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer en inchecken bij Château Tilques.",
    Component: VakantiePreTravel,
  },
  {
    slug: "vakantie-pre-travel-nonflex",
    variantOf: "vakantie-pre-travel",
    title: "Pre-travel (14 dagen voor vertrek, niet terugbetaalbaar)",
    description: "Niet-terugbetaalbare boeking: FAQ 'Kan ik nog wijzigen of annuleren?' zonder gratis annuleren.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Noord-Frankrijk",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer en inchecken bij Château Tilques.",
    Component: VakantiePreTravel,
    props: { ...VakantiePreTravel.PreviewProps, rate: "nonflex" },
  },
  {
    slug: "vakantie-pre-travel-fiets",
    title: "Pre-travel (14 dagen voor vertrek)",
    description: "Dezelfde pre-travelmail voor de fietsvakantie Twente & Salland: 'Je fiets' in de checklist, fietsenstalling in plaats van opladen, geen tol.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Twente & Salland",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer, je fiets en inchecken bij Hotel Wapen van Delden.",
    Component: VakantiePreTravel,
    props: preTravelFiets,
  },
  {
    slug: "vakantie-pre-travel-fiets-nonflex",
    variantOf: "vakantie-pre-travel-fiets",
    title: "Pre-travel (14 dagen voor vertrek, niet terugbetaalbaar)",
    description: "Fietsvakantie, niet-terugbetaalbare boeking.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Twente & Salland",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer, je fiets en inchecken bij Hotel Wapen van Delden.",
    Component: VakantiePreTravel,
    props: { ...preTravelFiets, rate: "nonflex" },
  },
  // Incheckmails: dag vóór hotel 1, 2 en 3, voor de auto- en de fietsvakantie.
  ...incheckMails.map((m) => ({ slug: m.slug, title: m.title, description: m.description, section: "designs" as const, subject: m.subject, preheader: m.preheader, Component: VakantieIncheckHotel, props: m.props })),
  // MVP 12-11-2026: eigen kopie van de boekingsbevestiging, los van de volledige versie uit te kleden.
  {
    slug: "mvp-vakantie-bevestiging",
    title: "MVP — Boekingsbevestiging vakantie",
    description: "MVP-versie van de boekingsbevestiging: kassabon per hotel (met alle inclusies), flexibel annuleren, prijs, bekijk je boeking online, niet inbegrepen, FAQ en onderaan het blok Annuleren of wijzigen — zonder het blok Tips voor je reis.",
    section: "designs",
    subject: "Bedankt, jouw autovakantie is bevestigd! Ordernummer: VL-11 851 812",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: MvpVakantieBevestiging,
  },
  {
    slug: "mvp-vakantie-bevestiging-nonflex",
    variantOf: "mvp-vakantie-bevestiging",
    title: "MVP — Boekingsbevestiging vakantie (niet terugbetaalbaar)",
    description: "MVP-versie voor een niet-terugbetaalbare boeking: 'Niet terugbetaalbaar' op de kassabon, prijs zonder toeslag, FAQ zonder gratis annuleren.",
    section: "designs",
    subject: "Bedankt, jouw autovakantie is bevestigd! Ordernummer: VL-11 851 812",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: MvpVakantieBevestiging,
    props: { ...MvpVakantieBevestiging.PreviewProps, rate: "nonflex", listPrice: "€1.490", discount: "−€571", discountPct: 38, total: "€946,50" },
  },
  {
    slug: "mvp-vakantie-bevestiging-fiets",
    title: "MVP — Boekingsbevestiging vakantie",
    description: "MVP-versie van de boekingsbevestiging voor de fietsvakantie Twente & Salland.",
    section: "designs",
    subject: "Bedankt, jouw fietsvakantie is bevestigd! Ordernummer: VL-85 584 493",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: MvpVakantieBevestiging,
    props: { ...bevestigingFiets, bookingUrl: "https://vialuxury.vercel.app/mvp-trip/account/boekingen?demo=fiets" },
  },
  {
    slug: "mvp-vakantie-bevestiging-fiets-nonflex",
    variantOf: "mvp-vakantie-bevestiging-fiets",
    title: "MVP — Boekingsbevestiging vakantie (niet terugbetaalbaar)",
    description: "MVP-versie, fietsvakantie, niet-terugbetaalbare boeking.",
    section: "designs",
    subject: "Bedankt, jouw fietsvakantie is bevestigd! Ordernummer: VL-85 584 493",
    preheader: "Hieronder alles over je 3 hotels.",
    Component: MvpVakantieBevestiging,
    props: { ...bevestigingFiets, bookingUrl: "https://vialuxury.vercel.app/mvp-trip/account/boekingen?demo=fiets", rate: "nonflex", listPrice: "€1.635", discount: "−€576", discountPct: 35, total: "€1.086,50" },
  },
  // MVP 12-11-2026 (definitie 2026-11-11: alles behalve de tips- en routespagina en de accountdetailpagina):
  // pre-travel en incheckmails zijn dezelfde componenten als de volledige versie met prop `mvp` (label "MHR MVP"
  // bovenin, zonder het blok "Praktische informatie en tips", boekingslinks naar het MVP-boekingenoverzicht).
  {
    slug: "mvp-vakantie-pre-travel",
    title: "MVP — Pre-travel (14 dagen voor vertrek)",
    description: "MVP-versie van de pre-travelmail: zonder het blok Praktische informatie en tips; 'Bekijk je boeking online' gaat naar het boekingenoverzicht.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Noord-Frankrijk",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer en inchecken bij Château Tilques.",
    Component: VakantiePreTravel,
    props: { ...VakantiePreTravel.PreviewProps, mvp: true, bookingUrl: MVP_ACCOUNT },
  },
  {
    slug: "mvp-vakantie-pre-travel-nonflex",
    variantOf: "mvp-vakantie-pre-travel",
    title: "MVP — Pre-travel (14 dagen voor vertrek, niet terugbetaalbaar)",
    description: "MVP-versie, niet-terugbetaalbare boeking.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Noord-Frankrijk",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer en inchecken bij Château Tilques.",
    Component: VakantiePreTravel,
    props: { ...VakantiePreTravel.PreviewProps, mvp: true, bookingUrl: MVP_ACCOUNT, rate: "nonflex" },
  },
  {
    slug: "mvp-vakantie-pre-travel-fiets",
    title: "MVP — Pre-travel (14 dagen voor vertrek)",
    description: "MVP-versie van de pre-travelmail voor de fietsvakantie Twente & Salland.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Twente & Salland",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer, je fiets en inchecken bij Hotel Wapen van Delden.",
    Component: VakantiePreTravel,
    props: { ...preTravelFiets, mvp: true, bookingUrl: `${MVP_ACCOUNT}?demo=fiets` },
  },
  {
    slug: "mvp-vakantie-pre-travel-fiets-nonflex",
    variantOf: "mvp-vakantie-pre-travel-fiets",
    title: "MVP — Pre-travel (14 dagen voor vertrek, niet terugbetaalbaar)",
    description: "MVP-versie, fietsvakantie, niet-terugbetaalbare boeking.",
    section: "designs",
    subject: "Over 14 dagen vertrek je naar Twente & Salland",
    preheader: "Je checklist: identiteitsbewijs, ViaLuxury Ordernummer, je fiets en inchecken bij Hotel Wapen van Delden.",
    Component: VakantiePreTravel,
    props: { ...preTravelFiets, mvp: true, bookingUrl: `${MVP_ACCOUNT}?demo=fiets`, rate: "nonflex" },
  },
  ...incheckMails.map((m) => ({
    slug: `mvp-${m.slug}`,
    title: `MVP — ${m.title}`,
    description: `MVP-versie (zonder het blok Praktische informatie en tips): ${m.description}`,
    section: "designs" as const,
    subject: m.subject,
    preheader: m.preheader,
    Component: VakantieIncheckHotel,
    props: { ...m.props, mvp: true, bookingUrl: m.props.isBike ? `${MVP_ACCOUNT}?demo=fiets` : MVP_ACCOUNT },
  })),
  // CRM (concept, desktop + light mode): drie geautomatiseerde mails.
  {
    slug: "crm-review",
    title: "Reviewmail (1 dag na thuiskomst)",
    description: "Eén doel: de review. Vijf witte knoppen met cijfer en ster boven de vouw (de gekozen versie), daaronder het verblijf in een omlijnd blok. Gebaseerd op de reviewmail van Jesse.",
    section: "crm",
    subject: "Hoe was je verblijf?",
    preheader: "We horen graag hoe je het vond. Het kost je een minuut.",
    Component: CrmReview,
  },
  {
    slug: "crm-review-sterren",
    title: "Reviewmail (1 dag na thuiskomst)",
    description: "Variant van de reviewmail: vijf lege, omlijnde sterren in plaats van de knoppen.",
    section: "crm",
    variantOf: "crm-review",
    subject: "Hoe was je verblijf?",
    preheader: "We horen graag hoe je het vond. Het kost je een minuut.",
    Component: CrmReview,
    props: sterrenProps,
  },
  // Overgenomen van Jesse (origin/redesign-jesse), omgezet naar onze bouwstenen.
  {
    slug: "crm-terugkomactie",
    title: "Terugkomactie €20 (14 dagen na vertrek)",
    description: "Kortingscode als coupon, één knop, jouw verblijf, 'Je kortingscode geldt hier' met drie groepjes van twee suggesties en de themakiezer.",
    section: "crm",
    subject: "Sanne, €20 cadeau voor je volgende verblijf",
    preheader: "Een persoonlijk bedankje, alleen voor jou. Geldig tot en met 16 december 2026.",
    Component: CrmTerugkomactie,
  },
  {
    slug: "crm-terugkomactie-herinnering",
    title: "Terugkomactie herinnering (30 dagen na vertrek)",
    description: "Voor wie de code nog niet gebruikte, op haast: dezelfde coupon met het aantal dagen dat hij nog geldig is, één knop en dezelfde groepjes suggesties.",
    section: "crm",
    subject: "Sanne, je €20 cadeau verloopt over 14 dagen",
    preheader: "Na 16 december 2026 vervalt je code.",
    Component: CrmTerugkomactie,
    props: herinneringProps,
  },
  {
    slug: "crm-zoekopdracht",
    title: "Zoekopdracht (1 minuut na verlaten)",
    description: "Briefopening (Beste Sanne, intro), de zoekopdracht als samenvatting met één knop naar alle resultaten, daaronder de titel 'Dit vonden we voor je' met de drie best passende arrangementen.",
    section: "crm",
    subject: "Jouw zoekopdracht: Den Haag",
    preheader: "Kijk of er iets voor je bij zit.",
    Component: CrmZoekopdracht,
  },
  {
    slug: "crm-favorieten",
    title: "Favorieten €10 (3 dagen na eerste mail)",
    description: "Eén coupon van €10 (24 uur geldig) boven de favorieten; daaronder de andere favorieten en twee vergelijkbare deals. Copy op haast.",
    section: "crm",
    subject: "Alsjeblieft Sanne, €10 korting op Kasteel Steenenburg",
    preheader: "Je code is geldig tot 12 november 2026 10:24 uur.",
    Component: CrmFavorieten,
  },
  {
    slug: "crm-favorieten-twee-coupons",
    title: "Favorieten €10 (3 dagen na eerste mail)",
    description: "Variant voor de test in januari 2027: twee coupons, €10 op de eerste boeking (24 uur geldig) en €15 op de tweede (code volgt per mail na de eerste boeking).",
    section: "crm",
    variantOf: "crm-favorieten",
    subject: "Alsjeblieft Sanne, €10 korting op Kasteel Steenenburg",
    preheader: "Je code is geldig tot 12 november 2026 10:24 uur.",
    Component: CrmFavorieten,
    props: tweeCouponsProps,
  },
  {
    slug: "crm-nagenieten",
    title: "Nagenietmail (3 dagen na vertrek)",
    description: "Haalt één gegeven op: wanneer de volgende vakantie is, om latere mails te timen. Grote foto van het hotel met \"We hopen dat je genoten hebt van …\", daarna één vraag met zes gelijkwaardige knoppen. Geen deals, geen code.",
    section: "crm",
    subject: "Wanneer ga je weer?",
    preheader: "Eén klik, dan sturen we je op het juiste moment inspiratie.",
    Component: CrmNagenieten,
  },
  {
    slug: "crm-nagenieten-titel",
    title: "Nagenietmail (3 dagen na vertrek)",
    description: "Variant: onder de foto een grote titel in plaats van de brief, en in het blok een regel boven de vraag.",
    section: "crm",
    variantOf: "crm-nagenieten",
    subject: "Wanneer ga je weer?",
    preheader: "Eén klik, dan sturen we je op het juiste moment inspiratie.",
    Component: CrmNagenieten,
    props: titelProps,
  },
  {
    slug: "crm-jaar-geleden",
    title: "Precies een jaar geleden",
    description: "On this day-herinnering op de aankomstdatum +1 jaar: grote foto, datum en hotel, één knop naar het arrangement met dezelfde periode en personen vooringevuld. Kortingsregel alleen bij een actieve code; drie deals met frame-titel.",
    section: "crm",
    subject: "Vandaag een jaar geleden 🎉",
    preheader: "Je verblijf in [Hotelnaam], en een code voor €25 korting.",
    Component: CrmJaarGeleden,
  },
  {
    slug: "crm-jaar-geleden-persoonlijk",
    title: "Precies een jaar geleden",
    description: "Variant: onder de titel een brief met het verblijf van vorig jaar en een link naar de beschikbare datums, de coupon, en de suggesties onder 'Geselecteerd voor Sanne'.",
    section: "crm",
    variantOf: "crm-jaar-geleden",
    subject: "Vandaag een jaar geleden 🎉",
    preheader: "Je verblijf in [Hotelnaam], en een code voor €25 korting.",
    Component: CrmJaarGeleden,
    props: persoonlijkProps,
  },
  {
    slug: "crm-winkelmandje",
    title: "Winkelmandje (2 uur na verlaten)",
    description: "Eén doel: de boeking afronden. Titel met voornaam, de vraag met de hotelnaam, datums, nachten en personen, de besparing en één knop terug naar de boeking; daaronder de deal op de uitgebreide kaart zonder prijsrij. Gastenoordeel met Trustpilot-sterren en drie reviews. Geen alternatieve deals.",
    section: "crm",
    subject: "Sanne, we hebben deze nog even voor je bewaard",
    preheader: "Je boeking staat klaar. Rond af wanneer het jou uitkomt.",
    Component: CrmWinkelmandje,
  },
  {
    slug: "crm-winkelmandje-naam-onbekend",
    title: "Winkelmandje (2 uur na verlaten)",
    description: "Variant van de winkelmandjemail voor als de voornaam niet bekend is: titel en onderwerp zonder naam.",
    section: "crm",
    variantOf: "crm-winkelmandje",
    subject: "We hebben deze nog even voor je bewaard",
    preheader: "Je boeking staat klaar. Rond af wanneer het jou uitkomt.",
    Component: CrmWinkelmandje,
    props: naamOnbekendProps,
  },
  {
    slug: "crm-winkelmandje-2-dagen",
    title: "Winkelmandje (2 dagen na verlaten)",
    description: "Na de mail van 2 uur nu alternatieven: titel 'Anderen boekten ook', korte persoonlijke intro met ondertekening, drie vergelijkbare deals en daaronder de bekeken deal.",
    section: "crm",
    subject: "Anderen die [Hotelnaam] bekeken, boekten vaak deze deals",
    preheader: "Misschien zit jouw volgende verblijf erbij.",
    Component: CrmWinkelmandje2Dagen,
  },
  {
    slug: "crm-winkelmandje-2-dagen-naam-onbekend",
    title: "Winkelmandje (2 dagen na verlaten)",
    description: "Variant voor als de voornaam niet bekend is: de intro begint met 'Beste gast,'.",
    section: "crm",
    variantOf: "crm-winkelmandje-2-dagen",
    subject: "Anderen die [Hotelnaam] bekeken, boekten vaak deze deals",
    preheader: "Misschien zit jouw volgende verblijf erbij.",
    Component: CrmWinkelmandje2Dagen,
    props: naamOnbekend2DagenProps,
  },
  {
    slug: "crm-thema-stedentrips",
    title: "Themamail stedentrips (A6)",
    description: "Briefopening met de reden (waar je op zocht), drie populaire stedentrips (één groot, twee als rij), daarna een ander thema kiezen met zes witte snelfilterknoppen in een raster.",
    section: "crm",
    subject: "Dit zijn de populairste stedentrips van dit moment",
    preheader: "Parijs, Den Haag en Amsterdam, vanaf €279 voor 2 personen.",
    Component: CrmThemaStedentrips,
  },
  // "Dit moeten we vaker doen": kopie van "Precies een jaar geleden" als voorbeeldmail voor de gastquote
  // en de footer. Eén schakelaar in de preview: de footervariant (0 t/m 3; zie CrmFooter). Slug:
  // crm-vaker-doen[-footer-0|-footer-2|-footer-3]; footer 1 is de basis.
  ...([0, 1, 2, 3] as const).map((footer): EmailEntry => ({
    slug: `crm-vaker-doen${footer === 1 ? "" : `-footer-${footer}`}`,
    title: "Dit moeten we vaker doen (quote en footer)",
    description: `Voorbeeldmail voor de gastquote en de footer: footervariant ${footer}.`,
    section: "crm",
    ...(footer === 1 ? {} : { variantOf: "crm-vaker-doen" }),
    variantLabel: `Footer ${footer}`,
    subject: "Vandaag een jaar geleden 🎉",
    preheader: "Je verblijf in [Hotelnaam], en een code voor €25 korting.",
    Component: CrmJaarGeleden,
    props: vakerDoenProps(footer),
  })),
  {
    slug: "crm-dealkaart-vaste-hoogte",
    title: "Dealkaart vaste hoogte (voorbeeld)",
    description: "Geen mail maar een voorbeeld: drie dealrijen met vaste hoogte naast elkaar (twee foto's onder elkaar), met een dealtitel van één, twee en drie regels.",
    section: "crm",
    Component: CrmDealkaartVasteHoogte,
  },
  // ── Commerciële mails (volgorde = volgorde in het paneel van /commercieel) ──
    // Elke commerciële mail bestaat ook als mobiele versie (schakelaar "Desktop | Mobiel" in de preview,
  // slug <slug>-mobiel, prop `mobile`: de deals als gridview-kaart). Content en Dedicated hebben
  // daarnaast vier varianten van de opening (zie CampaignOpening).
  ...withMobile([
    ...openingVariants.map(([variant, suffix, label]): EmailEntry => ({
      slug: `commercieel-content-multi-deal${suffix}`,
      title: "Content (Multi-deal)",
      description: "Meerdere deals rond één thema of selectie (kerstmarkten): sfeerfoto met campagnetitel en knop, korte brief en vier deals waarvan de dealtitel en de foto naar de kerstmarkt in de buurt verwijzen.",
      section: "commercieel",
      subject: "Winter Wonderweken: slapen bij de mooiste kerstmarkten",
      preheader: "Glühwein, lichtjes en een hotel om de hoek.",
      ...(suffix ? { variantOf: "commercieel-content-multi-deal" } : {}),
      variantLabel: label,
      Component: CommercieelContentMultiDeal,
      props: { ...CommercieelContentMultiDeal.PreviewProps, variant },
    })),
    ...openingVariants.map(([variant, suffix, label]): EmailEntry => ({
      slug: `commercieel-dedicated-hotel${suffix}`,
      title: "Dedicated hotel",
      description: "Eén hotel: headerbeeld met de actie en een knop, korte brief met het aanbod, het arrangement op de verticale dealkaart met alle inclusies en knoppen naar het andere aanbod van het hotel.",
      section: "commercieel",
      subject: "Ons beste hotelarrangement van de maand",
      preheader: "2 nachten voor 2 personen op de Veluwe, inclusief diner.",
      ...(suffix ? { variantOf: "commercieel-dedicated-hotel" } : {}),
      variantLabel: label,
      Component: CommercieelDedicatedHotel,
      props: { ...CommercieelDedicatedHotel.PreviewProps, variant },
    })),
    {
        slug: "commercieel-actie",
        title: "Actie (Goodiebox)",
        description: "Een cadeau of extra bij een boeking: actiefoto, titel met de deadline, korte brief, de actiecode als coupon, vier geselecteerde deals en een knop naar alle aanbiedingen.",
        section: "commercieel",
        subject: "Sanne, je Goodiebox t.w.v. €150 staat klaar",
        preheader: "Boek voor 7 december en hij is van jou.",
        Component: CommercieelActie,
      },
      {
        slug: "commercieel-tekst",
        title: "Tekst (Zaterdagkorting)",
        description: "Mail zonder deals: actiegraphic (feestelijke coupon van €15), korte brief, de persoonlijke code als coupon, één knop en drie stappen om de code te verzilveren.",
        section: "commercieel",
        subject: "Sanne, alleen vandaag: €15 korting voor jou",
        preheader: "Je persoonlijke code vervalt om middernacht.",
        Component: CommercieelTekst,
      },
      {
        slug: "commercieel-cadeaukaart",
        title: "Cadeaukaart",
        description: "Cadeaukaarten verkopen: sfeerbeeld in twee helften, titel, brief met de uitleg, de staffel als tabel (waarde cadeaukaart en jouw persoonlijke korting), slotzin en knop.",
        section: "commercieel",
        subject: "Geef een cadeaukaart, krijg zelf tot €120 korting",
        preheader: "Het cadeau waar ze nog jaren over vertellen.",
        Component: CommercieelCadeaukaart,
      },
  ]),
  // ── MHR commerciële mails (kopie van de commerciële mails, eigen omgeving /mhr-commercieel) ──
    // Elke commerciële mail bestaat ook als mobiele versie (schakelaar "Desktop | Mobiel" in de preview,
  // slug <slug>-mobiel, prop `mobile`: de deals als gridview-kaart). Content en Dedicated hebben
  // daarnaast vier varianten van de opening (zie CampaignOpening).
  ...withMobile([
    ...openingVariants.map(([variant, suffix, label]): EmailEntry => ({
      slug: `mhr-commercieel-content-multi-deal${suffix}`,
      title: "Content (Multi-reis)",
      description: "Meerdere MHR-pakketten rond één thema: sfeerfoto met campagnetitel en knop, korte brief en vier rondreizen als dealkaart (hoofdbeeld, autovakantie-inclusies en prijsrij); de bovenste groot, de rest als rij met twee beelden.",
      section: "mhr-commercieel",
      subject: "Onze mooiste rondreizen met de auto",
      preheader: "Drie hotels, één route, alles geregeld.",
      ...(suffix ? { variantOf: "mhr-commercieel-content-multi-deal" } : {}),
      variantLabel: label,
      Component: MhrCommercieelContentMultiDeal,
      props: { ...MhrCommercieelContentMultiDeal.PreviewProps, variant },
    })),
    ...openingVariants.map(([variant, suffix, label]): EmailEntry => ({
      slug: `mhr-commercieel-dedicated-rondreis${suffix}`,
      title: "Dedicated rondreis (MHR)",
      description: "Eén MHR-pakket: de dedicated hotelmail omgezet naar een rondreis met eigen auto. Headerbeeld van de streek met de actie en een knop, korte brief met het aanbod, de dealkaart met de regels van een rondreis (autovakantie-inclusies, prijsrij), daaronder de routekaart met de drie hotels, het reisschema dag voor dag en knoppen naar andere rondreizen.",
      section: "mhr-commercieel",
      subject: "7 dagen Noord-Frankrijk & de Opaalkust, vanaf €799",
      preheader: "7 dagen met de auto langs 3 hotels, inclusief ontbijt en diner.",
      ...(suffix ? { variantOf: "mhr-commercieel-dedicated-rondreis" } : {}),
      variantLabel: label,
      Component: MhrCommercieelDedicatedRondreis,
      props: { ...MhrCommercieelDedicatedRondreis.PreviewProps, variant },
    })),
    ...openingVariants.map(([variant, suffix, label]): EmailEntry => ({
      slug: `mhr-commercieel-dedicated-rondreis-bodensee${suffix}`,
      title: "Dedicated rondreis (Ardennen, Elzas & Bodensee)",
      description: "Dezelfde mail als hierboven, met de tekst van Yvette voor de nieuwe 7-daagse autorondreis langs de Ardennen, de Elzas en de Bodensee (januari 2027): nieuwjaarsgroet en reistip in de brief, de inclusies op de kaart, de beschikbaarheid onder \"Wanneer wil je gaan?\" en haar persoonlijke reisschema dag voor dag.",
      section: "mhr-commercieel",
      subject: "7 dagen Ardennen, Elzas & Bodensee, vanaf €1.199",
      preheader: "Drie landen, drie hotels, inclusief ontbijt en drie diners.",
      ...(suffix ? { variantOf: "mhr-commercieel-dedicated-rondreis-bodensee" } : {}),
      variantLabel: label,
      Component: MhrCommercieelDedicatedRondreis,
      props: { ...bodenseeProps, variant },
    })),
    {
        slug: "mhr-commercieel-actie",
        title: "Actie (Goodiebox)",
        description: "Een cadeau of extra bij een boeking: actiefoto, titel met de deadline, korte brief, de actiecode als coupon, vier geselecteerde rondreizen als dealkaart en een knop naar alle rondreizen.",
        section: "mhr-commercieel",
        subject: "Sanne, je Goodiebox t.w.v. €150 staat klaar",
        preheader: "Boek voor 30 januari en hij is van jou.",
        Component: MhrCommercieelActie,
      },
  ]),
  // ── Automationmails (fase 1) ─────────────────────────────────────────────────────────────
  // Bron: "Automations in kaart.xlsx", tabblad Automation per variant. Elke kolom is één mail;
  // de secties staan in de volgorde waarin ze in de mail komen. De slug is de Klaviyo-naam.
  // Flow fl010: herhaalboeking. De sheet koppelt elke mail aan een van drie ontwerpen
  // (A1 Reviewmail, A2 Nagenietmail, A3 Terugkomactie); het is één template waarin per mail
  // secties aan of uit staan.
  {
    slug: "v01_tf010_fl010_nl-NL_1_repeatbooking_short_review",
    title: "Review (1 dag na vertrek)",
    description: "Kop, intro, de reviewsectie met vijf sterren op de beige band en daaronder het vorige verblijf met de data.",
    section: "repeat",
    subject: "Hoe was je verblijf in [Hotelnaam]?",
    preheader: "We horen graag hoe je het vond. Het kost je een minuut.",
    Component: AutomationRepeat,
    props: repeat1Props,
  },
  {
    slug: "v01_tf011_fl010_nl-NL_2_repeatbooking_short_when_again",
    title: "Volgende vakantie (3 dagen na vertrek)",
    description: "Vraagt wanneer de volgende vakantie ongeveer is: kop, intro en vier keuzeknoppen op de beige band. Geen deals en geen code.",
    section: "repeat",
    subject: "Wanneer ga je weer weg?",
    preheader: "Eén klik, dan sturen we je op tijd wat bij je past.",
    Component: AutomationRepeat,
    props: repeat2Props,
  },
  {
    slug: "v01_tf012_fl010_nl-NL_3_repeatbooking_short_memories",
    title: "Dezelfde vibe (7 dagen na vertrek)",
    description: "Kop, aanhef en intro, drie arrangementen waar gasten van hetzelfde hotel van genoten, met daaronder de themakiezer.",
    section: "repeat",
    subject: "Gasten van [Hotelnaam] genoten ook hiervan",
    preheader: "Inspiratie voor je volgende verblijf.",
    Component: AutomationRepeat,
    props: repeat3Props,
  },
  {
    slug: "v01_tf013_fl010_nl-NL_4_repeatbooking_short_discount_20euro",
    title: "Terugkomactie €20 (14 dagen na vertrek)",
    description: "Kop, intro, de code van €20 met de adviesregel, drie arrangementen en de themakiezer. Zonder het vorige verblijf: het gaat om de coupon.",
    section: "repeat",
    subject: "Sanne, €20 cadeau voor je volgende verblijf",
    preheader: "Omdat je met ons op pad ging. Geldig tot en met 31 december.",
    Component: AutomationRepeat,
    props: repeat4Props,
  },
  {
    slug: "v01_tf014_fl010_nl-NL_5_repeatbooking_short_discount_20euro",
    title: "Herinnering €20 (30 dagen na vertrek)",
    description: "Zelfde opzet zonder het vorige verblijf: kop, intro, de code, drie arrangementen en de themakiezer.",
    section: "repeat",
    subject: "Je €20 cadeau staat nog klaar",
    preheader: "Nog geldig tot en met 31 december.",
    Component: AutomationRepeat,
    props: repeat5Props,
  },
  {
    slug: "v01_tf015_fl010_nl-NL_6_repeatbooking_short_memories",
    title: "Seizoensthema (60 dagen na vertrek)",
    description: "Kop, aanhef en intro, de seizoensthemasectie met kop, tekst en knop, de drie arrangementen van dat thema en de themakiezer.",
    section: "repeat",
    subject: "Maak in het nieuwe jaar tijd voor jezelf",
    preheader: "Even helemaal bijkomen, met een bubbelbad op je eigen kamer.",
    Component: AutomationRepeat,
    props: repeat6Props,
  },
  {
    slug: "v01_tf016_fl010_nl-NL_7_repeatbooking_short_memories",
    title: "Waar heb je zin in? (90 dagen na vertrek)",
    description: "Kop, intro, de keuzeknoppen bovenaan op de beige band en daaronder drie arrangementen.",
    section: "repeat",
    subject: "Zo krijg je echt de beste persoonlijke aanbiedingen!",
    preheader: "Kies je favoriete thema en laat je inspireren.",
    Component: AutomationRepeat,
    props: repeat7Props,
  },
  {
    slug: "v01_tf017_fl010_nl-NL_8_repeatbooking_year_remember",
    title: "Bijna een jaar geleden (10 maanden na vertrek)",
    description: "Kop, intro, het vorige verblijf van vorig jaar, drie arrangementen en de themakiezer.",
    section: "repeat",
    subject: "Hier was je een jaar geleden ...",
    preheader: "Bijna een jaar geleden. Zin om het opnieuw te beleven?",
    Component: AutomationRepeat,
    props: repeat8Props,
  },
  {
    slug: "v01_tf018_fl010_nl-NL_9_repeatbooking_year_discount_25euro",
    title: "Terugkomactie jaar (11 maanden na vertrek)",
    description: "Kop, intro, het vorige verblijf, de code met de adviesregel, drie arrangementen en de themakiezer met een eigen rijtje thema's.",
    section: "repeat",
    subject: "Bijna een jaar na [Hotelnaam]: €20 korting om opnieuw te genieten.",
    preheader: "Omdat je vorig jaar met ons op pad ging. Jouw unieke kortingscode, beperkt geldig.",
    Component: AutomationRepeat,
    props: repeat9Props,
  },
  {
    slug: "v01_tf019_fl010_nl-NL_10_repeatbooking_year_discount_25euro",
    title: "Herinnering jaar (11,5 maand na vertrek)",
    description: "Kop, intro, de code, drie arrangementen en een tekstlink naar alle arrangementen. Zonder het vorige verblijf en zonder themakiezer.",
    section: "repeat",
    subject: "Nog twee weken: je €20 cadeau",
    preheader: "Geldig tot en met 31 januari.",
    Component: AutomationRepeat,
    props: repeat10Props,
  },
  {
    slug: "v01_tf020_fl010_nl-NL_11_repeatbooking_year_again",
    title: "Precies een jaar geleden (1 jaar na aankomst)",
    description: "Sfeerfoto bovenaan, de datum groot, de herinnering eronder, dan het vorige verblijf met Check beschikbaarheid, de code, drie arrangementen en de themakiezer.",
    section: "repeat",
    subject: "Vandaag precies een jaar geleden",
    preheader: "Toen kwam je aan in [Hotelnaam].",
    Component: AutomationRepeat,
    props: repeat11Props,
  },
  // Flow fl011: achtergelaten winkelmandje.
  {
    slug: "v01_tf021_fl011_nl-NL_1_abandoned_cart",
    dark: true,
    title: "Winkelmandje 1 (1 uur na verlaten)",
    description: "Kop, intro, het winkelmandje met datums, nachten, personen en prijs, en de knop Rond je boeking af. Onderaan de serviceregel. Geen alternatieven.",
    section: "automation",
    subject: "Je verblijf in [Hotelnaam] staat nog klaar",
    preheader: "Rond je boeking af wanneer het jou uitkomt.",
    Component: AutomationCart,
    props: cart1Props,
    variantLabel: "Naam bekend",
  },
  {
    slug: "v01_tf021_fl011_nl-NL_1_abandoned_cart-naam-onbekend",
    dark: true,
    variantOf: "v01_tf021_fl011_nl-NL_1_abandoned_cart",
    title: "Winkelmandje 1 (1 uur na verlaten)",
    description: "Variant voor als de voornaam niet bekend is: de kop begint zonder naam.",
    section: "automation",
    subject: "Je verblijf in [Hotelnaam] staat nog klaar",
    preheader: "Rond je boeking af wanneer het jou uitkomt.",
    Component: AutomationCart,
    props: cart1ZonderNaamProps,
    variantLabel: "Naam onbekend",
  },
  {
    slug: "v01_tf022_fl011_nl-NL_2_abandoned_cart",
    title: "Winkelmandje 2 (2 dagen na verlaten)",
    description: "Kop en brief met de aanhef, daaronder de samenvatting van het winkelmandje met de knop en de volledige hotelkaart met de prijs, en daarna Anderen boekten ook met twee vergelijkbare arrangementen.",
    section: "automation",
    subject: "Je verblijf in [Hotelnaam] wacht op je",
    preheader: "Boek je verblijf en kijk er straks naar uit.",
    Component: AutomationCart,
    props: cart2Props,
  },
  {
    slug: "v01_tf023_fl011_nl-NL_3_abandoned_cart",
    title: "Winkelmandje 3 (3 dagen na verlaten)",
    description: "Hulpmail: titel en brief met de link naar de veelgestelde vragen, de samenvatting van het winkelmandje met de knop en de volledige hotelkaart met de prijs, daaronder de ViaLuxury-reviews en twee alternatieven.",
    section: "automation",
    subject: "Sanne, we denken graag met je mee",
    preheader: "Je verblijf in [Hotelnaam] staat nog klaar, en lees hoe onze gasten genoten.",
    Component: AutomationCart,
    props: cart3Props,
  },
  {
    slug: "v01_tf024_fl011_nl-NL_4_abandoned_cart_discount_10euro",
    title: "Winkelmandje 4 (4 dagen na verlaten)",
    description: "Laatste mail van de flow: titel en brief, de unieke code van €10 als coupon met de adviesregel, en daaronder de samenvatting van het winkelmandje met de knop en de volledige hotelkaart met de prijs.",
    section: "automation",
    subject: "€10 cadeau voor je verblijf in [Hotelnaam]",
    preheader: "Jouw unieke code, geldig tot en met 7 december 2026.",
    Component: AutomationCart,
    props: cart4Props,
  },
  // Flow fl012: bekeken arrangement.
  {
    slug: "v01_tf025_fl012_nl-NL_1_abandoned_browse",
    title: "Bekeken arrangement 1 (2 uur na bekijken)",
    description: "De opzet van winkelmandje 1: kop met de voornaam, een korte tekst, de knop en daaronder het bekeken arrangement zonder prijsrij. Daarna twee arrangementen in dezelfde sfeer.",
    section: "automation",
    subject: "Je bekeek Landgoed Lauswolt",
    preheader: "Nog steeds zin in dit verblijf?",
    Component: AutomationBrowse,
    props: browse1Props,
    variantLabel: "Naam bekend",
  },
  {
    slug: "v01_tf025_fl012_nl-NL_1_abandoned_browse-naam-onbekend",
    variantOf: "v01_tf025_fl012_nl-NL_1_abandoned_browse",
    title: "Bekeken arrangement 1 (2 uur na bekijken)",
    description: "Variant voor als de voornaam niet bekend is: de kop zonder naam.",
    section: "automation",
    subject: "Je bekeek Landgoed Lauswolt",
    preheader: "Nog steeds zin in dit verblijf?",
    Component: AutomationBrowse,
    props: browse1ZonderNaamProps,
    variantLabel: "Naam onbekend",
  },
  {
    slug: "v01_tf026_fl012_nl-NL_2_abandoned_browse",
    title: "Bekeken arrangement 2 (1 dag na bekijken)",
    description: "Geen titel, dus een persoonlijk bericht: de brief, het bekeken arrangement met alle inclusies en onderaan de merksectie Waarom ViaLuxury.",
    section: "automation",
    subject: "Dit maakt Landgoed Lauswolt extra bijzonder",
    preheader: "Zoveel is er al inbegrepen bij je verblijf.",
    Component: AutomationBrowse,
    props: browse2Props,
  },
  {
    slug: "v01_tf027_fl012_nl-NL_3_abandoned_browse",
    title: "Bekeken arrangement 3 (2 dagen na bekijken)",
    description: "Geen titel: een brief met daaronder twee arrangementen in dezelfde sfeer en onderaan Door jou bekeken met de knop Ga verder.",
    section: "automation",
    subject: "Wat dacht je van deze?",
    preheader: "Gasten met dezelfde interesse boekten deze.",
    Component: AutomationBrowse,
    props: browse3Props,
    variantLabel: "Naam bekend",
  },
  {
    slug: "v01_tf027_fl012_nl-NL_3_abandoned_browse-naam-onbekend",
    variantOf: "v01_tf027_fl012_nl-NL_3_abandoned_browse",
    title: "Bekeken arrangement 3 (2 dagen na bekijken)",
    description: "Variant voor als de voornaam niet bekend is: de aanhef zonder naam.",
    section: "automation",
    subject: "Wat dacht je van deze?",
    preheader: "Gasten met dezelfde interesse boekten deze.",
    Component: AutomationBrowse,
    props: browse3ZonderNaamProps,
    variantLabel: "Naam onbekend",
  },
  // Flow fl013: zoekopdracht.
  {
    slug: "v01_tf028_fl013_nl-NL_1_abandoned_search",
    title: "Zoekopdracht 1 (1 minuut na zoeken)",
    description: "De zoekopdracht als samenvatting met de knop naar alle resultaten, daaronder de drie best passende arrangementen.",
    section: "automation",
    subject: "Jouw zoekopdracht: Den Haag",
    preheader: "De beste arrangementen voor 20 november.",
    Component: AutomationSearch,
    props: search1Props,
  },
  {
    slug: "v01_tf029_fl013_nl-NL_2_abandoned_search",
    title: "Zoekopdracht 2 (1 dag na zoeken)",
    description: "Geen titel, maar een aanhef met een korte tekst. Daaronder de zoekopdracht en de populairste arrangementen voor die data.",
    section: "automation",
    subject: "Dit zijn onze favo's voor jouw zoekopdracht",
    preheader: "Onze favorieten voor jouw data.",
    Component: AutomationSearch,
    props: search2Props,
    variantLabel: "Naam bekend",
  },
  {
    slug: "v01_tf029_fl013_nl-NL_2_abandoned_search-naam-onbekend",
    variantOf: "v01_tf029_fl013_nl-NL_2_abandoned_search",
    title: "Zoekopdracht 2 (1 dag na zoeken)",
    description: "Variant voor als de voornaam niet bekend is: de aanhef zonder naam.",
    section: "automation",
    subject: "Dit zijn onze favo's voor jouw zoekopdracht",
    preheader: "Onze favorieten voor jouw data.",
    Component: AutomationSearch,
    props: search2ZonderNaamProps,
    variantLabel: "Naam onbekend",
  },
  {
    slug: "v01_tf030_fl013_nl-NL_3_abandoned_search",
    title: "Zoekopdracht 3 (3 dagen na zoeken)",
    description: "Verbreedt de zoekopdracht: ook arrangementen net buiten het zoekgebied, zoals Scheveningen.",
    section: "automation",
    subject: "Meer voor jouw zoekopdracht",
    preheader: "Misschien zit je verblijf ertussen.",
    Component: AutomationSearch,
    props: search3Props,
  },
  {
    slug: "v01_tf031_fl013_nl-NL_4_abandoned_search",
    title: "Zoekopdracht 4 (7 dagen na zoeken)",
    description: "Laatste mail van de flow: drie arrangementen en daaronder de themakiezer met zes thema's.",
    section: "automation",
    subject: "Nog steeds zin in Den Haag?",
    preheader: "Kies je favoriete thema en ontdek wat bij je past.",
    Component: AutomationSearch,
    props: search4Props,
  },

  // ── Accountflow fl014: het verjaardagscadeau ─────────────────────────────────────────────
  // De haak staat in de accountomgeving van vialuxury.com: op "Mijn gegevens" nodigt een kaartje
  // je uit om je profiel compleet te maken ("Ontvang een cadeau op je verjaardag"). Vier mails uit
  // één template, eigen omgeving /account.
  {
    slug: "v01_tf032_fl014_nl-NL_1_birthday_optin",
    title: "Uitnodiging (bij het aanmaken van je account)",
    description: "Vraagt om je gegevens aan te vullen: kop, korte brief, de knop naar je account en op de beige band in drie stappen hoe het werkt. Wat het cadeau is, blijft nog geheim.",
    section: "account",
    subject: "Laat je verwennen op je verjaardag",
    preheader: "Vul je geboortedatum in, dan ligt er op je verjaardag een cadeautje klaar.",
    Component: AccountVerjaardag,
    props: optinProps,
  },
  {
    slug: "v01_tf033_fl014_nl-NL_2_birthday_confirmed",
    title: "Bevestiging (geboortedatum ingevuld)",
    description: "Bevestigt de datum: kop, korte brief, de knop naar je gegevens en de verjaardag groot op de beige band. Geen bedrag en geen aanbod, wel vier themategels om alvast rond te kijken.",
    section: "account",
    subject: "We vieren graag met je mee",
    preheader: "Op 14 juni staat er een cadeautje voor je klaar.",
    Component: AccountVerjaardag,
    props: bevestigingProps,
  },
  {
    slug: "v01_tf034_fl014_nl-NL_3_birthday_gift",
    title: "Cadeau (op je verjaardag)",
    description: "De verrassing: felicitatie, de code van €20 als coupon met de adviesregel eronder en drie arrangementen om jezelf mee te verwennen. De code is een maand geldig.",
    section: "account",
    subject: "Gefeliciteerd, Sanne! Hier is je cadeau van €20",
    preheader: "Verrassing: €20 van ons, en een paar tips om hem aan te besteden.",
    Component: AccountVerjaardag,
    props: cadeauProps,
  },
  {
    slug: "v01_tf035_fl014_nl-NL_4_birthday_reminder",
    title: "Herinnering (2 weken voor het verlopen)",
    description: "Laatste mail van de flow, twee weken voordat de code vervalt: dezelfde coupon met de deadline erbij en drie andere arrangementen om hem aan te besteden.",
    section: "account",
    subject: "Vergeet je verjaardagscadeau van €20 niet",
    preheader: "Je verjaardagscode van €20 is nog twee weken geldig.",
    Component: AccountVerjaardag,
    props: verjaardagHerinneringProps,
  },

  // ── ABN AMRO-flow: €40 voordeel via de bank ──────────────────────────────────────────────
  // De mail die nu verstuurd wordt (desktop en mobiel aangeleverd 30-12-2026), overgezet naar de
  // bouwstenen van de automationmails zodat hij in Klaviyo met dezelfde blokken gebouwd wordt.
  {
    slug: "abn-amro-voordeel",
    title: "€40 voordeel (ABN AMRO)",
    description: "De drie thema's als beeld, het samenwerkingslogo ViaLuxury × ABN AMRO, titel en intro, een beeld met tekst over de hotelervaring, de drie stappen om de code te gebruiken met het beeld ernaast, vier arrangementen en een afsluitend blok met de knop naar het hele aanbod.",
    section: "abn",
    subject: "De mooiste arrangementen voor jou geselecteerd",
    preheader: "Je €40 voordeel van ABN AMRO staat klaar bij ViaLuxury.",
    Component: AbnAmro,
    props: abnVoordeelProps,
  },

  // ── KPN Attentkalender, opvolgflow (briefing Anoeska 14-12-2026) ─────────────────────────
  // Spoor N (niet-boekers) en spoor B (boekers). V1: alleen N1. De slugs krijgen hun
  // Klaviyo-naam zodra die bekend is.
  {
    slug: "kpn-advent-n1-cadeau-staat-klaar",
    title: "N1 Je cadeau staat nog klaar (di 16 dec)",
    description: "Eerste mail voor niet-boekers: herkenning via de Attentkalender in de eerste zin, uitleg hoe je de code gebruikt, waar je hem terugvindt en drie thema's met de prijs inclusief korting.",
    section: "kpn",
    subject: "Je €40 korting voor een weekendje weg staat nog klaar",
    preheader: "Kies je arrangement en boek met je code. Geldig t/m 10 januari.",
    Component: KpnAdvent,
    props: n1Props,
  },
  {
    slug: "kpn-advent-n2-wat-zit-er-in-een-arrangement",
    title: "N2 Wat zit er in een arrangement (vr 18 dec)",
    description: "Tweede mail voor niet-boekers: wat je voor je geld krijgt, met een voorbeelddag en vier hotels voor deze winter.",
    section: "kpn",
    subject: "Een paar dagen weg, nergens aan denken",
    preheader: "Dit zit er allemaal in een ViaLuxury arrangement. Plus 4 hotels die we je aanraden.",
    Component: KpnAdvent,
    props: n2Props,
  },
  {
    slug: "kpn-advent-n3-begin-het-nieuwe-jaar-goed",
    title: "N3 Iets moois in het vooruitzicht (di 22 dec)",
    description: "Kort voor kerst: een hotelbeleving als cadeau, met de twee André Rieu-arrangementen van juli 2027.",
    section: "kpn",
    subject: "Iets moois in het vooruitzicht",
    preheader: "Begin het jaar goed met een experience en €40 korting.",
    Component: KpnAdvent,
    props: n3Props,
  },
  {
    slug: "kpn-advent-n3b-samen-erop-uit",
    title: "N3b Samen erop uit (za 26 dec)",
    description: "Tweede kerstdag, 10:00: samen plannen maken. Auto- en fietsroutes van hotel naar hotel, met de prijs inclusief korting.",
    section: "kpn",
    subject: "Samen erop uit? Ga op route met de auto of de fiets",
    preheader: "Elke dag een ander hotel, de route ligt al klaar. Met €40 korting.",
    Component: KpnAdvent,
    props: n3bProps,
  },
  {
    slug: "kpn-advent-n4-nog-2-weken",
    title: "N4 Nog 2 weken je €40 (ma 28 dec)",
    description: "De korting loopt nog 13 dagen. Hotel Ter Zand uitgelicht als dubbel voordeel, met daaronder wat deze week populair is.",
    section: "kpn",
    subject: "Nog 2 weken voor je €40 korting",
    preheader: "Boek vóór 10 januari, verblijf wanneer het jou uitkomt in 2027.",
    Component: KpnAdvent,
    props: n4Props,
  },
  {
    slug: "kpn-advent-n5-waar-was-je-code",
    title: "N5 Waar was je code ook alweer? (wo 30 dec)",
    description: "Korte mail voor warme niet-boekers: morgen staat de code voor het laatst in de MijnKPN app, met drie tips.",
    section: "kpn",
    subject: "Waar was je code ook alweer?",
    preheader: "Tot en met morgen zie je hem nog in de MijnKPN app. Nog 11 dagen geldig.",
    Component: KpnAdvent,
    props: n5Props,
  },
  {
    slug: "kpn-advent-n6-eerste-uitje-van-2027",
    title: "N6 Je eerste uitje van 2027 (ma 4 jan)",
    description: "Het nieuwe jaar is begonnen: de meest geboekte arrangementen voor 2027 en de uitleg over flexibel boeken.",
    section: "kpn",
    subject: "Je eerste uitje van 2027 al gepland?",
    preheader: "Boek nu met €40 korting, ook voor later dit jaar. Nog 6 dagen.",
    Component: KpnAdvent,
    props: n6Props,
  },
  {
    slug: "kpn-advent-n7-zondag-verloopt-je-korting",
    title: "N7 Zondag verloopt je korting (do 7 jan)",
    description: "Nog drie dagen: wat andere KPN-klanten het vaakst boekten, met de aftelklok en een tweede knop naar de klantenservice.",
    section: "kpn",
    subject: "Zondag verloopt je €40 korting",
    preheader: "Nog 3 dagen voor een compleet verzorgd verblijf met korting.",
    Component: KpnAdvent,
    props: n7Props,
  },
  {
    slug: "kpn-advent-n8-vandaag-laatste-kans",
    title: "N8 Vandaag laatste kans (zo 10 jan)",
    description: "De laatste dag: het laatst bekeken arrangement (of de top drie) en flexibel boeken, zodat vooruit boeken geen risico is.",
    section: "kpn",
    subject: "Vandaag kan het nog",
    preheader: "Om middernacht vervalt je €40 korting.",
    Component: KpnAdvent,
    props: n8Props,
  },
  {
    slug: "kpn-advent-b1-welkom-extra-code",
    title: "B1 Welkom en een extra €40 code (7 dagen na boeking)",
    description: "Eerste mail voor boekers: welkom, je account en klantenservice, en een extra code van €40 voor een tweede uitje in 2027.",
    section: "kpn",
    subject: "Welkom bij ViaLuxury, we hebben nog iets voor je",
    preheader: "Een extra €40 kortingscode voor je volgende uitje in 2027.",
    Component: KpnAdvent,
    props: b1Props,
  },
  {
    slug: "kpn-advent-b2-extra-korting-staat-klaar",
    title: "B2 Je extra €40 korting staat nog klaar (na B1)",
    description: "Herinnering voor boekers zonder tweede boeking: de extra code, de deal bij Ter Zand en drie best geboekte arrangementen.",
    section: "kpn",
    subject: "Je extra €40 korting staat nog klaar",
    preheader: "Gebruik je code voor een uitje later in 2027. Geldig t/m 17 januari.",
    Component: KpnAdvent,
    props: b2Props,
  },
  {
    slug: "kpn-advent-b3-morgen-vervalt-je-korting",
    title: "B3 Morgen vervalt je extra korting (za 16 jan)",
    description: "Laatste kans voor boekers: de aftelklok tot 17 januari, drie arrangementen en flexibel boeken.",
    section: "kpn",
    subject: "Morgen vervalt je extra €40 korting",
    preheader: "Laatste kans om je code te gebruiken voor een uitje in 2027.",
    Component: KpnAdvent,
    props: b3Props,
  },
  {
    slug: "kpn-advent-c1-je-nieuwe-kortingscode",
    title: "C1 Je nieuwe kortingscode (losse trigger)",
    description: "Servicemail na een klik op \"Code kwijt?\": de nieuwe code groot in beeld, met de voorwaarden eronder.",
    section: "kpn",
    subject: "Hier is je nieuwe kortingscode",
    preheader: "€40 korting op je arrangement, geldig t/m 10 januari.",
    Component: KpnAdvent,
    props: c1Props,
  },
  {
    slug: "kpn-advent-b1b-welkom-zonder-code",
    title: "B1b Welkom zonder extra code (2 dagen na een boeking vanaf 11 jan)",
    description: "Welkomstmail voor wie pas na 10 januari boekt: het account en de klantenservice, zonder extra code.",
    section: "kpn",
    subject: "Welkom bij ViaLuxury",
    preheader: "Bedankt voor je boeking. Zo helpen we je graag verder.",
    Component: KpnAdvent,
    props: b1bProps,
  },
];

/** Voegt van elke mail de mobiele versie toe (slug <slug>-mobiel); de schakelaar is "Desktop | Mobiel". */
function withMobile(list: EmailEntry[]): EmailEntry[] {
  return list.flatMap((e) =>
    (["Desktop", "Mobiel"] as const).map((device): EmailEntry => {
      const mobile = device === "Mobiel";
      return {
        ...e,
        slug: mobile ? `${e.slug}-mobiel` : e.slug,
        ...(mobile || e.variantOf ? { variantOf: e.variantOf ?? e.slug } : {}),
        variantLabel: `${e.variantLabel ? `${e.variantLabel} / ` : ""}${device}`,
        props: { ...(e.props ?? e.Component.PreviewProps), mobile },
      };
    }),
  );
}

export function getEmail(slug: string): EmailEntry | undefined {
  return emails.find((e) => e.slug === slug);
}
