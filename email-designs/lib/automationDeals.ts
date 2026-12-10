import { type RowDeal, site } from "../components/crm";

// Voorbeelddeals voor de automationmails. Eigen bestand, los van `crmDeals.ts`: de CRM-mails
// worden door Joris beheerd en mogen hier niet door veranderen. Prijzen, plaatsen, sterren en
// foto's komen uit app/data/deals.json; de prijs is het totaal voor 2 personen.
// `secondImage` is de tweede foto van datzelfde arrangement: de dealrij zet die onder de
// hoofdfoto in de fotokolom. Links gaan naar de R1-dealpagina (zachte landing).

/** Een deal met, naast de velden van de CRM-dealkaart, een tweede foto van hetzelfde
 *  arrangement. `RowDeal` zelf blijft onaangeroerd, want die hoort bij de CRM-mails. */
export type AutomationDeal = RowDeal & { secondImage?: string };

export const dealUrl = (permalink: string, query = "") => `${site}/first-release/deal/${permalink}${query}`;
const img = (id: string) => `https://asset.vialuxury.com/assets/${id}?key=card`;
const from = (price: string) => `Vanaf ${price} voor 2 personen`;

export const lauswolt: AutomationDeal = {
  hotelName: "Landgoed Lauswolt",
  stars: 5,
  place: "Beetsterzwaag",
  packageTitle: "Culinair verblijf in een luxe 5*-hotel in het prachtige Friesland",
  line: from("€429"),
  image: img("57455675-0f6e-4334-aaa2-bc3d1747f31f"),
  secondImage: img("35c7b0d9-e6ec-4ea5-9e48-8e145eae56e8"),
  url: dealUrl("landgoed-lauswolt-geniet-van-5-sterren-luxe-in-de-bosrijke-omgeving-van-friesland-incl-culinair-diner"),
  includes: ["Champagne ontbijt", "3-Gangen-MICHELIN-diner", "Gebruik van wellness", "Valetparking"],
  discount: "-38%",
  price: "€429",
  original: "€690",
  priceFor: "2 personen, 1 nacht",
};

export const vanOys: AutomationDeal = {
  hotelName: "Van Oys Maastricht Retreat",
  stars: 5,
  place: "Eijsden",
  packageTitle: "Ervaar wereldklasse comfort in een 5* Superior hotel",
  line: from("€519"),
  image: img("57faa15d-2992-49ef-87b4-1ae26418a12f"),
  secondImage: img("04699185-f5de-473c-8e48-baf4fbb9e703"),
  url: dealUrl("van-oys-maastricht-retreat-ervaar-wereldklasse-comfort-in-een-5-sterren-superior-hotel"),
  includes: ["Kamerupgrade", "Uitgebreid ontbijtbuffet", "4-Gangendiner in Restaurant MAES (MICHELIN gids)", "10 Min. rijafstand van het centrum van Maastricht"],
  discount: "-36%",
  price: "€519",
  original: "€808",
  priceFor: "2 personen, 1 nacht",
};

export const villaRuimzicht: AutomationDeal = {
  hotelName: "Hotel Villa Ruimzicht",
  stars: 4,
  place: "Doetinchem",
  packageTitle: "Culinair verblijf in een monumentale villa, incl. 4-gangendiner",
  line: from("€229"),
  image: img("8e9e4c45-ae41-49a5-be41-3ec8d6fc915c"),
  secondImage: img("fd9c9f6a-e9cf-4bcf-8326-000e88fffd4d"),
  url: dealUrl("hotel-villa-ruimzicht-2-daags-verblijf-in-een-monumentale-villa-incl-4-gangendiner"),
  includes: ["Uitgebreid ontbijtbuffet", "4-Gangendiner", "Late check out", "Nabij Arnhem"],
  discount: "-40%",
  price: "€229",
  original: "€382",
  priceFor: "2 personen, 1 nacht",
};

export const steenenburg: AutomationDeal = {
  hotelName: "Kasteel Steenenburg",
  stars: 4,
  place: "Nieuwkuijk",
  packageTitle: "Culinair verblijf in een 4*-kasteelhotel op een prachtig landgoed, incl. 3-gangendiner",
  line: from("€249"),
  image: img("67fadf3c-0b73-4afa-9c44-9eebbf26ad8f"),
  secondImage: img("da12201c-0b8f-47d6-8298-29931cc91d37"),
  url: dealUrl("kasteel-steenenburg-culinair-verblijf-in-middeleeuws-4-kasteelhotel-op-prachtig-landgoed"),
  includes: ["Uitgebreid ontbijtbuffet", "3-Gangendiner in Orangerie Steenenburg", "Gratis parkeren", "Onbeperkt toegang tot Safaripark Beekse Bergen"],
  discount: "-49%",
  price: "€249",
  original: "€489",
  priceFor: "2 personen, 1 nacht",
};

export const desIndes: AutomationDeal = {
  hotelName: "[Hotelnaam]",
  stars: 5,
  place: "Den Haag",
  packageTitle: "Verken en beleef Den Haag vanuit een luxe 5*-hotel, incl. 3-gangendiner",
  line: from("€499"),
  // Feedback 10-12-2026: ook de foto's van Des Indes mogen niet meer. Dit zijn foto's uit de reeks
  // van het Carlton Ambassador in Den Haag, een hotel dat in geen enkele automationmail voorkomt.
  image: img("ff2cbf08-d06a-40d9-bee2-504ecfdcef17"),
  secondImage: img("87ee781f-f297-48e3-ae59-23d9620030ae"),
  url: dealUrl("hotel-des-indes-verken-en-beleef-den-haag-vanuit-luxe-5-hotel-incl-3-gangendiner"),
  includes: ["Kamerupgrade", "Dagelijks luxe ontbijt", "3-Gangendiner in de Lounge (dag van aankomst)", "Late check-out"],
  discount: "-47%",
  price: "€499",
  original: "€940",
  priceFor: "2 personen, 2 nachten",
};

export const voco: AutomationDeal = {
  hotelName: "voco® The Hague",
  stars: 4,
  place: "Den Haag",
  packageTitle: "Verblijf in het mooiste hotel van Nederland",
  line: from("€319"),
  image: img("37e3155c-a965-4518-b38e-b9e93483766f"),
  secondImage: img("04007e67-62ca-4ffc-9ecf-a7b932695586"),
  url: dealUrl("voco-the-hague-1-1-gratis-verblijf-in-het-mooiste-hotel-van-nederland"),
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner in Ultramarijn", "Welkomstattentie", "Late check-out"],
  discount: "-47%",
  price: "€319",
  original: "€601",
  priceFor: "2 personen, 2 nachten",
};

export const dePlesman: AutomationDeal = {
  hotelName: "Hotel De Plesman",
  stars: 4,
  place: "Den Haag",
  packageTitle: "Gloednieuw hotel in het voormalige KLM-hoofdkantoor, incl. 3-gangendiner",
  line: from("€309"),
  image: img("e14b892d-4bfd-423d-9789-4e36ca5599af"),
  secondImage: img("1dfdfc8a-2097-482f-b9ac-7809f3e27562"),
  url: dealUrl("de-plesman-openingsactie-beleef-den-haag-in-stijl-vanuit-een-nieuw-5-hotel-incl-3-gangendiner"),
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner", "Gratis parkeren", "Voormalig kantoor van KLM"],
  discount: "-41%",
  price: "€309",
  original: "€526",
  priceFor: "2 personen, 2 nachten",
};

export const carltonBeach: AutomationDeal = {
  hotelName: "Carlton Beach",
  stars: 4,
  place: "Scheveningen",
  packageTitle: "Ervaar het ultieme kustgevoel in Scheveningen",
  line: from("€229"),
  image: img("4556da77-0dd5-48b3-895c-b24662691264"),
  secondImage: img("d30a6e61-eacd-471a-9305-8e8aa2fef321"),
  url: dealUrl("carlton-beach-uitwaaien-aan-de-kust-vanuit-een-sfeervol-4-hotel"),
  includes: ["Dagelijks ontbijtbuffet", "Welkomstdrankje", "Gebruik zwembad en wellness", "Direct aan zee"],
  discount: "-50%",
  price: "€229",
  original: "€462",
  priceFor: "2 personen, 2 nachten",
};

export const fashionHotel: AutomationDeal = {
  hotelName: "WestCord Fashion Hotel Amsterdam",
  stars: 4,
  place: "Amsterdam",
  packageTitle: "3-daags verblijf in een 4*-hotel met skybar",
  line: from("€279"),
  image: img("a0943077-0b0f-4022-96ec-eda45927e263"),
  secondImage: img("cdb4a7a3-078c-4c90-ac4b-cbec6e7452b6"),
  url: dealUrl("fashion-hotel-amsterdam-3-daags-verblijf-in-een-4-hotel-met-wellness-en-sky-bar-met-panoramisch-uitzicht"),
  includes: ["Dagelijks ontbijtbuffet", "Gebruik zwembad", "Wellness & Fitness", "Late check-out"],
  discount: "-49%",
  price: "€279",
  original: "€543",
  priceFor: "2 personen, 2 nachten",
};

export const kurhaus: AutomationDeal = {
  hotelName: "Grand Hotel Amrâth Kurhaus",
  stars: 5,
  place: "Scheveningen",
  packageTitle: "Luxe overnachten aan het strand van Scheveningen",
  line: from("€399"),
  image: img("96624129-9f31-44d0-9d7a-c9e4ec027ecd"),
  secondImage: img("8c8c5d7a-d2aa-4b8b-9f1c-cc46cd79ec2d"),
  url: dealUrl("grand-hotel-amrath-kurhaus-luxe-overnachting-aan-het-strand-van-scheveningen"),
  includes: ["Dagelijks ontbijtbuffet", "3-Gangendiner", "Aan het strand", "Late check-out"],
  discount: "-41%",
  price: "€399",
  original: "€681",
  priceFor: "2 personen, 2 nachten",
};