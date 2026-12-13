<template>
  <article
    class="deal-card-v2"
    :class="{
      'deal-card-v2--grid': gridMode,
      'deal-card-v2--has-bar': hasBar,
      'deal-card-v2--wide': wide,
      'deal-card-v2--unavailable-on-date': dateMismatch || nightsMismatch,
    }"
    @click="onCardClick"
  >
    <!-- Image area (top in grid, left in list). Grid mode renders a small
         carousel (up to 5 hotel photos) with prev/next arrows that fade
         in on hover. List mode keeps the single static image. -->
    <div class="deal-card-v2__image">
      <!-- Anti rage-click: the whole photo opens the deal page. Sits ABOVE the
           image (z-index 1) but BELOW the carousel arrows (z-index 2) and the
           favourite heart (z-index 3) so those still work. -->
      <NuxtLink
        :to="dealHref"
        :target="linkTarget"
        rel="noopener"
        class="deal-card-v2__image-link"
        :aria-label="hotel?.name || localized(deal.title)"
        @click.stop
      />
      <img :src="displayedImage" :alt="hotel?.name || localized(deal.title)" loading="lazy" />
      <!-- Sidepanel cards (deal-page and map) lock to a single
           deterministic photo and suppress the carousel arrows. -->
      <template v-if="gridMode && carouselImages.length > 1 && !panelMode">
        <button
          type="button"
          class="deal-card-v2__carousel-nav deal-card-v2__carousel-nav--prev"
          aria-label="Vorige foto"
          @click.stop.prevent="prevImage"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button
          type="button"
          class="deal-card-v2__carousel-nav deal-card-v2__carousel-nav--next"
          aria-label="Volgende foto"
          @click.stop.prevent="nextImage"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </template>
      <!-- Deal-page sidepanel: drop the discount % chip to free up
           room for the overlay stickers below. Every other context
           still shows the chip. -->
      <!-- Prijscommunicatie: de kortingsbadge hoort bij "Huidig". De varianten tonen geen
           percentage; alleen de ledenvariant heeft een eigen badge. -->
      <span
        v-if="deal.discountPercentage && !panelMode && pcCurrent"
        class="deal-card-v2__discount-badge"
      >
        -{{ deal.discountPercentage }}%
      </span>
      <!-- De varianten: op de plek van de kortingsbadge staat de nudge (besparing of percentage
           voordeliger dan los boeken), met ledenkorting de badge "Ledenkorting" erboven. -->
      <div v-else-if="!panelMode && !pcCurrent" class="deal-card-v2__pc-badges">
        <span v-if="pcMember" class="deal-card-v2__discount-badge deal-card-v2__discount-badge--leden">Ledenkorting</span>
        <PrijscommunicatiePriceNudge :variant="pcVariant" :base="price" :original="originalPrice" :nights="deal.nights" :hide-pct="pcDiscountOnCard" />
      </div>
      <!-- Sidepanel overlay: photo gets the nights label + up to 3
           amenity stickers (entreekaarten / diner / bubbelbad /
           fiets / wellness / zwembad — priority order, lowercase).
           Recoleta on transparent-black tile, smaller than the
           search-card action-sticker chips. Renders on BOTH the
           deal-page sidepanel AND the map-page sidepanel (same
           rules — discount badge is hidden in both contexts to
           keep room for the stickers). -->
      <div
        v-if="panelMode"
        class="deal-card-v2__panel-stickers"
      >
        <span class="deal-card-v2__panel-sticker">{{ nightsStickerLabel }}</span>
        <span
          v-for="s in panelAmenityStickers"
          :key="s"
          class="deal-card-v2__panel-sticker"
        >{{ s }}</span>
      </div>
      <div v-if="hotel?.labels && hotel.labels.length && !hideLabels && !(pcSpotShow && pcSpotShow.kind === 'sticker' && spotGeo)" class="deal-card-v2__labels">
        <PrijscommunicatieDealLabel
          v-for="label in hotel.labels"
          :key="label"
          :key-name="label"
          class="deal-card-v2__label"
        />
      </div>
      <button
        type="button"
        class="deal-card-v2__favorite"
        :class="{ 'deal-card-v2__favorite--active': isFavorite }"
        :aria-label="isFavorite ? 'Verwijder uit favorieten' : 'Voeg toe aan favorieten'"
        :aria-pressed="isFavorite"
        @click.stop="toggleFav(favKey)"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      <!-- GRID ONLY: scarcity sticker in the photo's lower-RIGHT corner
           (lower-left is reserved for the special-deal labels).
           (List view shows it below the checkmarks instead — see below.) -->
      <span
        v-if="gridMode && roomsLeft < 4 && !isMismatch && !unavailable && !(pcSpotShow && pcSpotShow.kind === 'scarcity' && spotGeo)"
        class="deal-card-v2__rooms-sticker deal-card-v2__rooms-sticker--photo"
      >Nog {{ roomsLeft }} beschikbaar</span>
    </div>

    <!-- Content (single column in grid, two columns in list) -->
    <!-- Content: column flex with top hotel-row + full-width divider + body-row -->
    <!-- Prijscommunicatie, schakelaar "Prijslabel": twee kolommen onder de foto. Links de inhoud (drie
         indelingen: 1 dealtitel bovenaan, 2 de volgorde van de gewone kaart, 3 compact), rechts de prijs
         als zwart label met de knop eronder. Onderaan over de hele breedte de voetnoot bij de prijs. -->
    <div v-if="pcLabelLayout" class="deal-card-v2__content pcl" :class="[`pc-arr-${pcArrColor}`, `pcl--pos-${pcLabelLayout}`, pcCompactOn ? 'pcl--compact' : 'pcl--full', { 'pcl--deal-first': pcDealFirstOn, 'pcl--widecta': !!ctaLabel, 'pcl--ref': pcLabelFoot && !pcLabelFoot.star, 'pcl--nofoot': !pcLabelFoot, 'pcl--block': pcBlock, 'pcl--label2': pcLabel2, 'pcl--note': pcBlock && !!pcNote, [`pcl--tone-${pcBlockColor}`]: pcBlock, [`pcl--head-${pcHeadColor}`]: pcBlock }]">
      <div ref="funCols" class="pcl__cols" :class="{ 'pcl__cols--fun': pcFunPick || pcSpotShow }">
        <span v-if="pcSpotShow && spotGeo" class="pcl__spot" :class="`pcl__spot--${pcSpotShow.kind}`" :style="spotGeo.style">
          <span v-if="pcSpotShow.kind === 'sticker'" class="pcl__spot-round" :class="`pcl__spot-round--${pcSpotShow.tone}`" :style="{ width: spotGeo.size + 'px', height: spotGeo.size + 'px', fontSize: (spotGeo.size * 0.128).toFixed(1) + 'px' }"><svg v-if="pcSpotShow.path" class="pcl__spot-icon" viewBox="0 0 24 24" :width="Math.round(spotGeo.size * 0.24)" :height="Math.round(spotGeo.size * 0.24)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="pcSpotShow.path" /></svg><span v-for="w in pcSpotShow.text.split(' ')" :key="w">{{ w }}</span></span>
          <span v-else class="pcl__spot-badge">
            <svg v-if="pcSpotShow.icon === 'clock'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
            <span>{{ pcSpotShow.text }}</span>
          </span>
        </span>

        <!-- Schakelaar "Fun": tekeningetje linksonder met een pijltje vanaf de inclusie waar het bij hoort. -->
        <template v-if="pcFunPick && funGeo">
          <svg class="pcl__fun-arrow" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path :d="funGeo.path" /></svg>
          <span class="pcl__fun" :style="{ width: funGeo.w + 'px', height: funGeo.h + 'px' }"><PrijscommunicatieFunDoodle :kind="pcFunPick.kind" /></span>
        </template>
        <div class="pcl__left">
          <template v-if="true">
            <!-- Dealtitel eerst: waar de prijs voor is staat als eyebrow boven de dealtitel. -->
            <p v-if="pcDealFirstOn" class="pcl__eyebrow">{{ packageLabel }}<span v-if="!pcLabel2" class="pcl__for" :class="{ 'pcl__for--inline': pcLabelLayout !== 1 }">{{ pcLabelLayout !== 1 ? ` van ${pcLabelMeta.replace(', ', ' voor ')}` : pcLabelMeta }}<template v-if="pcWithOaOn && !pcBlock">, met o.a.</template></span><template v-if="pcWithOaOn && (pcBlock || pcLabel2)"> met o.a.</template></p>
            <div v-if="showHotelInfo && hotel" class="deal-card-v2__hotel-info pcl__hotel">
              <NuxtLink :to="`/prijscommunicatie/hotel/${hotel.slug}`" :target="linkTarget" class="deal-card-v2__name-link" @click.stop>
                <h3 class="deal-card-v2__name-row">
                  <span class="deal-card-v2__name">{{ hotel.name }}</span>
                  <span class="deal-card-v2__stars" aria-hidden="true">
                    <span v-for="n in hotel.starRating" :key="n"><svg class="icon-star" viewBox="0 0 18 18" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.125em" aria-hidden="true"><path d="M16.963,6.786c-.088-.271-.323-.469-.605-.51l-4.62-.671L9.672,1.418c-.252-.512-1.093-.512-1.345,0l-2.066,4.186-4.62,.671c-.282,.041-.517,.239-.605,.51-.088,.271-.015,.57,.19,.769l3.343,3.258-.79,4.601c-.048,.282,.067,.566,.298,.734,.231,.167,.538,.189,.79,.057l4.132-2.173,4.132,2.173c.11,.058,.229,.086,.349,.086,.155,0,.31-.048,.441-.143,.231-.168,.347-.452,.298-.734l-.79-4.601,3.343-3.258c.205-.199,.278-.498,.19-.769Z"/></svg></span>
                  </span>
                </h3>
              </NuxtLink>
              <div v-if="!pcPlaceBelow" class="deal-card-v2__meta">
                <svg class="deal-card-v2__loc-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4.5 9.75768C4.5 15.5 12 22 12 22C12 22 19.5 15.5 19.5 9.75768C19.5 4.81181 15.6559 2 12 2C8.34409 2 4.5 4.81181 4.5 9.75768Z" /><path d="M12 12C13.3807 12 14.5 10.8807 14.5 9.5C14.5 8.11929 13.3807 7 12 7C10.6193 7 9.5 8.11929 9.5 9.5C9.5 10.8807 10.6193 12 12 12Z" />
                </svg>
                <span class="deal-card-v2__location">
                  <span>{{ hotel.city }}</span>
                  <span v-if="!hideRegion" class="deal-card-v2__location-region">, {{ hotel.region }}</span>
                </span>
              </div>
            </div>
            <hr v-if="showHotelInfo && hotel" class="deal-card-v2__divider pcl__divider" />
            <h2 class="deal-card-v2__pitch pcl__pitch">{{ panelTitle }}</h2>
            <div class="deal-card-v2__includes pcl__includes">
              <!-- Waar de prijs voor is staat in het oranje titeltje. Midden: op een eigen regel ("Arrangement" en
                   eronder "2 nachten, 2 personen"), want het label staat ernaast. Boven en Onder: op één regel
                   ("Arrangement voor 2 nachten, 2 personen"), daar is de ruimte ervoor. -->
              <span v-if="!pcDealFirstOn" class="deal-card-v2__package-label pcl__package">{{ packageLabel }}<span v-if="!pcLabel2" class="pcl__for" :class="{ 'pcl__for--inline': pcLabelLayout !== 2 }">{{ pcLabelLayout !== 2 ? ` van ${pcLabelMeta.replace(', ', ' voor ')}` : pcLabelMeta }}<template v-if="pcWithOaOn && !pcBlock">, met o.a.</template></span><template v-if="pcWithOaOn && (pcBlock || pcLabel2)"> met o.a.</template></span>
              <p v-if="pcCompactOn" class="pcl__inline-includes">
                <span v-for="item in pcBullets" :key="item" class="pcl__inline-item"><span class="deal-card-v2__check"><svg class="icon-check" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-miterlimit="10" style="vertical-align:-0.125em"><path d="M3 13L8 19L21 5"/></svg></span>{{ item }}</span>
              </p>
              <div v-else class="deal-card-v2__includes-list">
                <span v-for="item in pcBullets" :key="item" class="deal-card-v2__include">
                  <span class="deal-card-v2__check"><svg class="icon-check" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-miterlimit="10" style="vertical-align:-0.125em"><path d="M3 13L8 19L21 5"/></svg></span>
                  <span class="deal-card-v2__include-text">{{ item }}</span>
                </span>
              </div>
              <!-- Prijslabel Boven: de plaats staat onder de inclusies, zodat de hotelnaam naast het label twee regels mag zijn. -->
              <div v-if="pcPlaceBelow && showHotelInfo && hotel" class="deal-card-v2__meta pcl__place">
                <svg class="deal-card-v2__loc-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4.5 9.75768C4.5 15.5 12 22 12 22C12 22 19.5 15.5 19.5 9.75768C19.5 4.81181 15.6559 2 12 2C8.34409 2 4.5 4.81181 4.5 9.75768Z" /><path d="M12 12C13.3807 12 14.5 10.8807 14.5 9.5C14.5 8.11929 13.3807 7 12 7C10.6193 7 9.5 8.11929 9.5 9.5C9.5 10.8807 10.6193 12 12 12Z" />
                </svg>
                <span class="deal-card-v2__location">
                  <span>{{ hotel.city }}</span>
                  <span v-if="!hideRegion" class="deal-card-v2__location-region">, {{ hotel.region }}</span>
                </span>
              </div>
            </div>
          </template>
        </div>
        <div class="pcl__right">
          <!-- Prijsblok: wit kader met een zwarte kop (klokje van de zoekbalk + aantal nachten) en daaronder de prijs. -->
          <div v-if="pcBlock" class="pcl__block">
            <p class="pcl__block-head"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>{{ pcLabelMeta.split(', ')[0] }}</p>
            <PrijscommunicatiePriceLabel block :compact="pcCompactPrice" :tone="pcBlockColor" :variant="pcVariant" :base="price" :original="originalPrice" :nights="deal.nights" :star="pcLabelFoot?.star" :in-label="!pcAsterisk" />
            <p v-if="pcNote" class="pcl__note" :class="pcNoteArrow ? ['pcl__note--arrow', `pcl__note--to-${pcNoteArrow}`] : null" aria-label="Aanbeveling"><svg v-if="pcNoteArrow" class="pcl__note-arrow" viewBox="0 0 44 26" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M42 22 C30 24 16 19 4 8" stroke-dasharray="13 2.5 9 2 30" /><path d="M14 6 L4 8 L7 18" /></svg><svg v-else class="pcl__note-ring" viewBox="0 0 120 90" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M74 5 C36 -3 5 18 5 45 C5 73 34 88 64 86 C97 84 117 64 115 40 C113 16 88 3 50 10" /></svg><span v-for="(line, i) in pcNote.split('|')" :key="i">{{ line }}</span></p>
          </div>
          <!-- Label 2: boven op het label een zwarte kop, recht aan de bovenkant, met in het wit de nachten en de personen. -->
          <div v-else-if="pcLabel2" class="pcl__label2">
            <p class="pcl__label2-head" :class="`pcl__label2-head--${pcHead2Color}`">
              <span v-if="pcLabelQuote.isPp"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>{{ pcLabelMeta.split(', ')[0] }}</span>
              <span v-else><svg width="14" height="12" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/><circle cx="20" cy="7" r="4"/><path d="M20 14h1a5 5 0 0 1 5 5v2"/></svg>{{ pcLabelMeta.split(', ')[1] }}</span>
            </p>
            <PrijscommunicatiePriceLabel sharp :color="pcLabelColor" small-price :variant="pcVariant" :base="price" :original="originalPrice" :nights="deal.nights" :star="pcLabelFoot?.star" :in-label="!pcAsterisk" />
          </div>
          <PrijscommunicatiePriceLabel v-else :color="pcLabelColor" small-price :variant="pcVariant" :base="price" :original="originalPrice" :nights="deal.nights" :star="pcLabelFoot?.star" :in-label="!pcAsterisk" />
          <NuxtLink :to="dealHref" :target="linkTarget" rel="noopener" class="deal-card-v2__cta pcl__cta">{{ ctaLabel || 'Bekijk' }}</NuxtLink>
        </div>
        <div v-if="pcDiscountOnCard" class="pcl__discount">
          <PrijscommunicatiePriceNudge card :color="pcStickerColor" :variant="pcVariant" :base="price" :original="originalPrice" :nights="deal.nights" />
        </div>
        <p v-if="pcLabelFoot" class="pcl__foot" :class="{ 'pcl__foot--ref': !pcLabelFoot.star, 'pcl__foot--star': !!pcLabelFoot.star }"><template v-if="pcLabelFoot.star">* </template>{{ pcLabelFoot.before }}<s v-if="pcLabelFoot.was" class="pcl__foot-was">{{ pcLabelFoot.was }}</s><span v-if="pcLabelFoot.good" class="pcl__foot-good">{{ pcLabelFoot.good }}</span>{{ pcLabelFoot.after }}</p>
      </div>
    </div>
    <div v-else class="deal-card-v2__content" :class="{ [`pc-arr-${pcArrColor}`]: !pcCurrent, 'pcc': pcCompactOn, 'pcc--deal-first': pcDealFirstOn, 'pcc-var': !pcCurrent }">
      <!-- TOP ROW — full content width: hotel name + stars on line 1,
           location on line 2 -->
      <div v-if="showHotelInfo && hotel" class="deal-card-v2__hotel-info">
        <NuxtLink :to="`/prijscommunicatie/hotel/${hotel.slug}`" :target="linkTarget" class="deal-card-v2__name-link" @click.stop>
          <h3 class="deal-card-v2__name-row">
            <span class="deal-card-v2__name">{{ hotel.name }}</span>
            <span class="deal-card-v2__stars" aria-hidden="true">
              <span v-for="n in hotel.starRating" :key="n"><svg class="icon-star" viewBox="0 0 18 18" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.125em" aria-hidden="true"><path d="M16.963,6.786c-.088-.271-.323-.469-.605-.51l-4.62-.671L9.672,1.418c-.252-.512-1.093-.512-1.345,0l-2.066,4.186-4.62,.671c-.282,.041-.517,.239-.605,.51-.088,.271-.015,.57,.19,.769l3.343,3.258-.79,4.601c-.048,.282,.067,.566,.298,.734,.231,.167,.538,.189,.79,.057l4.132-2.173,4.132,2.173c.11,.058,.229,.086,.349,.086,.155,0,.31-.048,.441-.143,.231-.168,.347-.452,.298-.734l-.79-4.601,3.343-3.258c.205-.199,.278-.498,.19-.769Z"/></svg></span>
            </span>
          </h3>
        </NuxtLink>
        <div ref="metaEl" class="deal-card-v2__meta">
          <svg class="deal-card-v2__loc-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4.5 9.75768C4.5 15.5 12 22 12 22C12 22 19.5 15.5 19.5 9.75768C19.5 4.81181 15.6559 2 12 2C8.34409 2 4.5 4.81181 4.5 9.75768Z" /><path d="M12 12C13.3807 12 14.5 10.8807 14.5 9.5C14.5 8.11929 13.3807 7 12 7C10.6193 7 9.5 8.11929 9.5 9.5C9.5 10.8807 10.6193 12 12 12Z" />
          </svg>
          <span class="deal-card-v2__location">
            <span>{{ hotel.city }}</span>
            <span v-if="!hideRegion" class="deal-card-v2__location-region">, {{ hotel.region }}</span>
          </span>
        </div>
      </div>

      <!-- Full-width divider (spans both cols in list view) -->
      <hr v-if="showHotelInfo && hotel" class="deal-card-v2__divider" />

      <p v-if="pcDealFirstOn" class="pcl__eyebrow">{{ packageLabel }}</p>
      <!-- Deal pitch (full content width — spans both cols in list).
           v6 panel mode swaps the localised title for the compact
           "[Twee nachten] [type]arrangement" format (item 13). -->
      <h2 class="deal-card-v2__pitch">{{ panelTitle }}</h2>
      <!-- BODY ROW — column in grid; main-col + right-col in list -->
      <div ref="funBody" class="deal-card-v2__body-row" :class="{ 'pcl__cols--fun': pcFunPick || pcPlainNote || pcSpotShow }">
        <span v-if="pcSpotShow && spotGeo" class="pcl__spot" :class="`pcl__spot--${pcSpotShow.kind}`" :style="spotGeo.style">
          <span v-if="pcSpotShow.kind === 'sticker'" class="pcl__spot-round" :class="`pcl__spot-round--${pcSpotShow.tone}`" :style="{ width: spotGeo.size + 'px', height: spotGeo.size + 'px', fontSize: (spotGeo.size * 0.128).toFixed(1) + 'px' }"><svg v-if="pcSpotShow.path" class="pcl__spot-icon" viewBox="0 0 24 24" :width="Math.round(spotGeo.size * 0.24)" :height="Math.round(spotGeo.size * 0.24)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="pcSpotShow.path" /></svg><span v-for="w in pcSpotShow.text.split(' ')" :key="w">{{ w }}</span></span>
          <span v-else class="pcl__spot-badge">
            <svg v-if="pcSpotShow.icon === 'clock'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
            <span>{{ pcSpotShow.text }}</span>
          </span>
        </span>
        <!-- Schakelaar "Fun" bij Plain: tekeningetje in het gat rechts, boven de knop. -->
        <template v-if="pcFunPick && funGeo">
          <svg class="pcl__fun-arrow" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path :d="funGeo.path" /></svg>
          <span class="pcl__fun pcl__fun--right" :style="{ width: funGeo.w + 'px', height: funGeo.h + 'px', top: funGeo.top + 'px', left: funGeo.left + 'px' }"><PrijscommunicatieFunDoodle :kind="pcFunPick.kind" /></span>
        </template>
        <!-- Uitgelichte kaart bij Plain: handgeschreven tekst rechts boven de knop, met een dun pijltje naar de prijs. -->
        <template v-if="pcPlainNote">
          <svg v-if="noteGeo && noteGeo.path" class="pcl__fun-arrow pcl__note-line" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path :d="noteGeo.path" stroke-dasharray="30 3 46 2.5 400" /><path :d="noteGeo.head" /></svg>
          <p ref="noteEl" :class="['pcl__note', 'pcl__note--plain', pcNoteArrow ? 'pcl__note--arrow' : null]" :style="{ left: (noteGeo?.left ?? 0) + 'px', top: (noteGeo?.top ?? 0) + 'px', visibility: noteGeo ? 'visible' : 'hidden' }" aria-label="Aanbeveling"><span v-for="(line, i) in (pcNote || '').split('|')" :key="i">{{ line }}</span></p>
        </template>
        <div class="deal-card-v2__main-col">
          <div class="deal-card-v2__includes" :class="{ 'deal-card-v2__includes--full': fullInclusions && fullInclusions.length }">
            <!-- Prijscommunicatie, variant F en G (prijs per nacht): het aantal nachten staat hier, niet bij de prijs. -->
            <span v-if="!pcDealFirstOn" class="deal-card-v2__package-label">{{ packageLabel }}<template v-if="pcWithOaOn"> met o.a.</template><template v-if="pcPerNight">, {{ deal.nights }} {{ deal.nights === 1 ? 'nacht' : 'nachten' }}</template></span>
            <p v-if="pcCompactOn" class="pcl__inline-includes">
              <span v-for="item in includesBullets" :key="item" class="pcl__inline-item"><span class="deal-card-v2__check"><svg class="icon-check" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-miterlimit="10" style="vertical-align:-0.125em"><path d="M3 13L8 19L21 5"/></svg></span>{{ item }}</span>
            </p>
            <div v-else class="deal-card-v2__includes-list">
              <span v-for="item in includesBullets" :key="item" class="deal-card-v2__include">
                <span class="deal-card-v2__check"><svg class="icon-check" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-miterlimit="10" style="vertical-align:-0.125em"><path d="M3 13L8 19L21 5"/></svg></span>
                <span class="deal-card-v2__include-text">{{ item }}</span>
              </span>
            </div>
            <!-- LIST ONLY: scarcity sticker below the checkmarks, left-aligned
                 with them. (Grid view shows it on the photo instead — above.) -->
            <span v-if="!gridMode && roomsLeft < 4 && !isMismatch && !unavailable" class="deal-card-v2__rooms-sticker">Nog {{ roomsLeft }} beschikbaar</span>
          </div>

          <!-- GRID ONLY: meta + price-row inline below includes -->
          <div v-if="gridMode" class="deal-card-v2__grid-bottom">
            <template v-if="unavailable">
              <p class="deal-card-v2__unavailable">Niet beschikbaar voor jouw zoekopdracht</p>
            </template>
            <template v-else>
              <p
                v-if="dateMismatch && !(mismatchMessages && mismatchMessages.length)"
                class="deal-card-v2__date-line deal-card-v2__date-line--unavailable"
              >{{ unavailableDateLabel }}</p>
              <p
                v-else-if="dateRangeLabel"
                class="deal-card-v2__date-line"
              >{{ dateRangeLabel }}</p>

              <div v-if="mismatchMessages && mismatchMessages.length" class="deal-card-v2__mismatch-messages">
                <p v-for="msg in mismatchMessages" :key="msg" class="deal-card-v2__mismatch-msg">{{ msg }}</p>
              </div>

              <div class="deal-card-v2__grid-price-row">
                <!-- Prijscommunicatie: in "Huidig" de R1-prijsregels, anders het prijsblok van de variant. -->
                <template v-if="pcCurrent">
                  <p
                    class="deal-card-v2__meta-line"
                  >{{ PRICED_PERSONS }} {{ PRICED_PERSONS === 1 ? 'persoon' : 'personen' }}, {{ deal.nights }} {{ deal.nights === 1 ? 'nacht' : 'nachten' }}</p>
                  <p class="deal-card-v2__price-line">
                    <span class="deal-card-v2__price-prefix">Vanaf</span>
                    <span class="deal-card-v2__price">{{ formatPrice(price) }}</span>
                    <span v-if="originalPrice > price" class="deal-card-v2__original">{{ formatPrice(originalPrice) }}</span>
                    <PrijscommunicatiePriceInfoTooltip variant="card" />
                  </p>
                </template>
                <PrijscommunicatiePriceBlock v-else class="deal-card-v2__pc-price" :variant="pcVariant" :claim="!!panelMode" :base="price" :original="originalPrice" :nights="deal.nights" from />
                <NuxtLink
                  :to="dateMismatch ? mismatchHref : dealHref"
                  :target="linkTarget"
                  rel="noopener"
                  class="deal-card-v2__cta"
                  :class="{ 'deal-card-v2__cta--two-line': dateMismatch }"
                >
                  <template v-if="dateMismatch">
                    <span>Beschikbare</span>
                    <span>datums</span>
                  </template>
                  <template v-else>{{ ctaLabel || 'Bekijk' }}</template>
                </NuxtLink>
              </div>
              <!-- German-only microcopy below the price + button row.
                   Card grows ~16 px taller when the locale is `de`. -->
              <p v-if="isGerman" class="deal-card-v2__max-discount">
                {{ t('deal.cardMaxDiscount') }}
              </p>
            </template>
          </div>
        </div>

        <!-- LIST ONLY: virtual right column with meta + price + CTA -->
        <div v-if="!gridMode" class="deal-card-v2__right-col">
          <template v-if="unavailable">
            <p class="deal-card-v2__unavailable">Niet beschikbaar voor jouw zoekopdracht</p>
          </template>
          <template v-else>
            <template v-if="pcCurrent">
              <p class="deal-card-v2__meta-line deal-card-v2__meta-line--small deal-card-v2__meta-line--right">
                {{ PRICED_PERSONS }} {{ PRICED_PERSONS === 1 ? 'persoon' : 'personen' }}, {{ deal.nights }} {{ deal.nights === 1 ? 'nacht' : 'nachten' }}
              </p>
              <p class="deal-card-v2__price-line deal-card-v2__price-line--right">
                <span class="deal-card-v2__price-prefix">Vanaf</span>
                <span v-if="originalPrice > price" class="deal-card-v2__original">{{ formatPrice(originalPrice) }}</span>
                <span class="deal-card-v2__price">{{ formatPrice(price) }}</span>
                <PrijscommunicatiePriceInfoTooltip variant="card" />
              </p>
            </template>
            <PrijscommunicatiePriceBlock v-else :variant="pcVariant" :claim="!!panelMode" :base="price" :original="originalPrice" :nights="deal.nights" align="right" from />
            <NuxtLink :to="dealHref" :target="linkTarget" rel="noopener" class="deal-card-v2__cta deal-card-v2__cta--full">
              Bekijk
            </NuxtLink>
          </template>
        </div>
      </div>

      <!-- German-only microcopy — list view shows it full-width across the
           bottom of the white content area (below both columns). -->
      <p v-if="!gridMode && isGerman" class="deal-card-v2__max-discount deal-card-v2__max-discount--list">
        {{ t('deal.cardMaxDiscount') }}
      </p>
    </div>

    <!-- Sibling-deals bar — light grey, single underlined link.
         Mirrors the deal page's room-info CTA footer styling. -->
    <div v-if="hasBar" class="deal-card-v2__siblings-bar">
      <button
        v-if="hasSiblings"
        type="button"
        class="deal-card-v2__siblings-link"
        @click="$emit('view-siblings')"
      >Bekijk alle {{ (siblingCount ?? 0) + 1 }} arrangementen, al vanaf <span class="deal-card-v2__siblings-price">{{ formatPrice(cheapestSiblingPrice) }}</span></button>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { SearchHotel, SearchHotelDeal } from '~/types/searchHotel'
import { formatPrice } from '~/utils-prijscommunicatie/formatPrice'
import { formatDateShort } from '~/utils-prijscommunicatie/formatDate'
import dayjs from 'dayjs'
import { pickSmartInclusions } from '~/utils-prijscommunicatie/smartInclusions'
import { priceForArrival, PRICED_PERSONS } from '~/utils-prijscommunicatie/priceFormula'
import { usePrijscommunicatieVariant, priceConfigOf } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'
import { usePrijscommunicatiePricing, quoteFor } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'
import { nightsLabel } from '~/utils-prijscommunicatie/plural'
import { arrangementSuffixFromHighlights } from '~/utils-prijscommunicatie/arrangementType'
import { dealHash, roomsLeftForDeal } from '~/utils-prijscommunicatie/scarcity'
import { usePrijscommunicatieHomeVariant } from '~/composables-prijscommunicatie/usePrijscommunicatieHomeVariant'

const { t, localized, locale } = usePrijscommunicatieI18n()
const isMobile = usePrijscommunicatieIsMobile()
/** Open deal / hotel pages in a new tab on desktop (so the search
 *  result list stays put), but in the SAME tab on mobile — mobile
 *  browsers handle multi-tab badly and a same-tab nav matches the
 *  user's mental model of "tap card → see deal". */
const linkTarget = computed(() => (isMobile.value ? '_self' : '_blank'))
/** German-only extra microcopy row sits below the CTA. */
const isGerman = computed(() => locale.value === 'de')
/** "Arrangement" / "Package" label above the includes list. */
// Plain, schakelaar "Met o.a.": "Arrangement met o.a." (niet in "Huidig").
const { withOa: pcWithOa } = usePrijscommunicatieVariant()
const pcWithOaOn = computed(() => pcWithOa.value && !pcCurrent.value)
const packageLabel = computed(() => (locale.value === 'en' ? 'Package' : 'Arrangement'))

const { persons, rooms, arrivalDate } = usePrijscommunicatieSearchState()
// Session-wide favourites (no login popup). Keyed by hotel slug when
// present, else the deal slug.
const { isFavorite: isFav, toggle: toggleFav } = usePrijscommunicatieFavorites()
const favKey = computed(() => props.hotel?.slug || props.deal.slug)
const isFavorite = computed(() => isFav(favKey.value))

const props = defineProps<{
  deal: SearchHotelDeal
  hotel?: SearchHotel
  /** Number of OTHER deals on the same hotel; >0 → bottom bar shown. */
  siblingCount?: number
  gridMode?: boolean
  /** Pinned-from-deal whose deal doesn't match filters → replace price/CTA. */
  unavailable?: boolean
  /** Forced-hide hotel header (used in side panel). */
  hideHotelInfo?: boolean
  /** Hide the special-deal sticker overlays (used in side panel). */
  hideLabels?: boolean
  /** Suppress the grey bottom bar entirely (used on the home grids where
   *  there are no sibling-deal links to follow). */
  hideBar?: boolean
  /** Wider card variant (filter sidebar collapsed): list image scales to 560 px. */
  wide?: boolean
  /** When set, render every line in this list (no smartInclusions cap, no
   *  dedupe-by-popularity). Wrapping is allowed so long items take 2 lines. */
  fullInclusions?: string[]
  /** Side-panel "Beschikbaar op andere data" group: ignore the global
   *  arrival date so prices show the deal's lowest (base) price instead of
   *  a date-adjusted price the user can't actually book on that date. */
  ignoreArrival?: boolean
  /** Override the deal pool used for the bottom-bar siblings link
   *  ("Bekijk alle X arrangementen, al vanaf €Y"). Defaults to
   *  `hotel.deals`. The /search page passes the AVAILABLE deals here so
   *  the count + "vanaf" price match what the side panel groups under
   *  the first heading; the unavailable group is still shown in the
   *  panel but doesn't count towards the link. */
  siblingPool?: SearchHotelDeal[]
  /** Card is rendered inside the HotelDealsSidePanel — enables per-card
   *  date-range / availability lines + the side-panel CTA wording. */
  panelMode?: boolean
  /** Card is rendered inside the /kaart map sidepanel. When true the v6
   *  deal-page tweaks (special "X nachten met Y" title, full-inclusion list)
   *  are skipped so the map shows full original titles. */
  mapMode?: boolean
  /** Side-panel only: this deal can't be booked on the active arrival
   *  date (the deal's nights may still match the duration filter). */
  dateMismatch?: boolean
  /** Side-panel only: this deal's nights don't match the active duration
   *  filter (the date may still be available). */
  nightsMismatch?: boolean
  /** Override the default "Bekijk" CTA copy. Used for the featured card
   *  on /home which says "Bekijk arrangement" instead. */
  ctaLabel?: string
  /** Prijscommunicatie, alleen bij Blok: handgeschreven tekst rechts in het prijsblok, dat dan de helft van de kaart
   *  breed is (de brede uitgelichte kaart op de homepage). Regels gescheiden door "|". */
  pcNote?: string
  /** Bij `pcNote`: geen cirkel maar een handgetekend pijltje dat naar de prijs wijst. */
  pcNoteArrow?: 'price' | 'total' | false
  /** Prijscommunicatie, schakelaar "Fun" op de homepage (alleen bij Blok): een handgeschetst tekeningetje bij één
   *  van de inclusies, in de vrije ruimte linksonder, met een pijltje vanaf die inclusie. */
  pcFun?: boolean
  /** Prototype: wat er in de vrije ruimte staat in plaats van de tekening: de sticker van het hotel als ronde sticker, of een schaarste-/social-proofbadge. */
  pcSpot?: 'sticker' | 'scarcity'
  /** Red mismatch messages stacked above the meta line (hotel page). */
  mismatchMessages?: string[]
  /** Prijscommunicatie: vaste variant ("huidig" of een celcode) in plaats van de gekozen
   *  variant. Voor het overzicht, waar de kaarten van alle varianten naast elkaar staan. */
  pcVariant?: string
}>()

defineEmits<{ 'view-siblings': [] }>()

/** Card title — every context (search card, deal-page sidepanel, map
 *  sidepanel) renders the full localised deal title, identical to
 *  what shows up in the page header. The compact "X nachten met Y"
 *  format used in earlier iterations has been replaced by the
 *  overlay-stickers below (deal-page sidepanel only). */
const panelTitle = computed(() => localized(props.deal.title))

/** "1 nacht" / "2 nachten" overlay sticker. Locale-aware via the
 *  shared plural helper. */
const nightsStickerLabel = computed<string>(() =>
  nightsLabel(props.deal.nights, (locale.value as 'nl' | 'en' | 'de'))
)

/** Up to 3 amenity-sticker labels (in priority order) detected by
 *  scanning the deal's inclusion titles for keywords. Renders only
 *  on the deal-page sidepanel via `panelMode && !mapMode`. */
const panelAmenityStickers = computed<string[]>(() => {
  const inclusionsSource = [
    ...(props.deal.detailedInclusions || []),
    ...(props.deal.inclusions || []),
  ]
  // Lowercased blob of every inclusion title, in any locale we have
  // — covers NL primary copy + EN/DE translations when present.
  const haystack = inclusionsSource
    .map(i => {
      const v = i as { nl?: string; en?: string; de?: string }
      return [v.nl, v.en, v.de].filter(Boolean).join(' ').toLowerCase()
    })
    .join(' ')

  // Priority order matches the user spec. Each entry: visible label
  // + keyword list. First match wins per row; we cap at 3 stickers.
  const candidates: Array<{ label: string; keys: string[] }> = [
    { label: 'entreekaarten', keys: ['entreekaart', 'entree-kaart', 'tickets', 'eintritt', 'entrance ticket'] },
    { label: 'diner', keys: ['diner', 'dinner', 'abendessen', '3-gangen', '4-gangen', '5-gangen', 'gangen menu'] },
    { label: 'bubbelbad', keys: ['bubbelbad', 'jacuzzi', 'whirlpool', 'hot tub', 'spabad'] },
    { label: 'fiets', keys: ['fiets', 'bicycle', 'bike', 'fahrrad'] },
    { label: 'wellness', keys: ['wellness', 'spa-toegang', 'spa toegang', 'spa entry'] },
    { label: 'zwembad', keys: ['zwembad', 'pool', 'schwimmbad'] },
  ]
  const out: string[] = []
  for (const c of candidates) {
    if (out.length >= 3) break
    if (c.keys.some(k => haystack.includes(k))) out.push(c.label)
  }
  return out
})

/** Scarcity count for the "Nog X beschikbaar" sticker — shared with the
 *  map hover card via the scarcity util (single source of truth). */
const roomsLeft = computed<number>(() => roomsLeftForDeal(props.deal.id))

/** Displayed image — defaults to the carousel's current frame; on v6
 *  panel mode each card picks a deterministic starting frame from the
 *  hotel's gallery so adjacent cards don't share the same photo. */
const displayedImage = computed(() => {
  // Sidepanel (deal-page + map): deterministic single photo per deal.
  if (props.panelMode && carouselImages.value.length > 1) {
    const i = dealHash(props.deal.id) % carouselImages.value.length
    return carouselImages.value[i] || imageSrc.value
  }
  return carouselImages.value[carouselIndex.value] || imageSrc.value
})

const metaEl = ref<HTMLElement | null>(null)
const hideRegion = ref(false)

/** When the meta line (stars + city - region) would wrap to a 2nd line in
 *  grid mode, drop the region (e.g. "Netherlands") so it stays single-line. */
function checkRegionFit() {
  if (!props.gridMode) {
    hideRegion.value = false
    return
  }
  const el = metaEl.value
  if (!el) return
  // Step 1: try with region visible.
  hideRegion.value = false
  nextTick(() => {
    const node = metaEl.value
    if (!node) return
    if (node.scrollWidth > node.clientWidth + 1) {
      hideRegion.value = true
    }
  })
}

let ro: ResizeObserver | null = null
onMounted(() => {
  checkRegionFit()
  if (typeof ResizeObserver !== 'undefined' && metaEl.value) {
    ro = new ResizeObserver(() => checkRegionFit())
    ro.observe(metaEl.value)
  }
})
onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
})

const showHotelInfo = computed(() => !!props.hotel && !props.hideHotelInfo)
const hasSiblings = computed(() => !!props.siblingCount && props.siblingCount > 0)
/** Whether to render the grey bottom bar — only when there are
 *  sibling deals to link to. Bundling is currently disabled on the
 *  search page so this resolves to `false` in practice, hiding the
 *  empty grey strip the grid mode used to render for visual parity. */
const hasBar = computed(() => {
  if (props.hideBar) return false
  return hasSiblings.value
})

const imageSrc = computed(() => {
  return props.deal.heroImage || props.deal.inclusionImage || props.hotel?.heroImage || ''
})

/** Up to 5 photos for the grid carousel — uses the hotel's `galleryImages`
 *  when present, otherwise falls back to a single `imageSrc`. */
const carouselImages = computed<string[]>(() => {
  const list = props.hotel?.galleryImages
  if (list && list.length > 0) return list.slice(0, 5)
  return imageSrc.value ? [imageSrc.value] : []
})

const carouselIndex = ref(0)
function prevImage() {
  const n = carouselImages.value.length
  if (n < 2) return
  carouselIndex.value = (carouselIndex.value - 1 + n) % n
}
function nextImage() {
  const n = carouselImages.value.length
  if (n < 2) return
  carouselIndex.value = (carouselIndex.value + 1) % n
}

const router = useRouter()
function onCardClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (target.closest('a, button, [role="button"]')) return
  const href = props.dateMismatch ? mismatchHref.value : dealHref.value
  if (linkTarget.value === '_blank') {
    window.open(href, '_blank', 'noopener')
  } else {
    router.push(href)
  }
}

/** Carry the arrival date AND persons/rooms through the URL so a new-tab
 *  navigation (target=_blank with rel=noopener) lands on the right month
 *  with the right group size — even if Chrome doesn't clone sessionStorage
 *  to the new tab. */
const dealHref = computed(() => {
  const params = new URLSearchParams()
  if (arrivalDate.value) params.set('checkin', arrivalDate.value)
  if (persons.value !== 2) params.set('persons', String(persons.value))
  if (rooms.value !== 1) params.set('rooms', String(rooms.value))
  const q = params.toString()
  return `/prijscommunicatie/deal/${props.deal.slug}${q ? '?' + q : ''}`
})

/** Href for the "beschikbare datums" CTA on an unavailable deal. Tells the
 *  deal page to scroll to the calendar on arrival (`cal=1`) and deliberately
 *  OMITS `checkin` — the deal page applies `?checkin` to the booking store, so
 *  carrying the unavailable date would pre-select it. The calendar opens empty
 *  so the user picks an available date. */
const mismatchHref = computed(() => {
  const params = new URLSearchParams()
  if (persons.value !== 2) params.set('persons', String(persons.value))
  if (rooms.value !== 1) params.set('rooms', String(rooms.value))
  params.set('cal', '1')
  return `/prijscommunicatie/deal/${props.deal.slug}?${params.toString()}`
})

/** Card price reflects the global arrival date when set — same surcharge
 *  rule as the deal-page calendar, so the headline price on the card lines
 *  up with what the user sees in the calendar after clicking through.
 *  When `ignoreArrival` is set (side-panel "andere data" group), price is
 *  computed without the date so the card shows the deal's lowest price. */
const effectiveArrival = computed(() => (props.ignoreArrival ? null : arrivalDate.value))
// Prototype: card prices + the "X personen" label both use PRICED_PERSONS
// (the party size the price is for). The picker doesn't scale prices yet.
// Prijscommunicatie: "Huidig" = de R1-prijsregels, anders het prijsblok van de variant.
const { isCurrent: pcGlobalCurrent, member: pcMember, variant: pcGlobalVariant, priceLabel: pcPriceLabel, head2Color: pcHead2Color, compact: pcCompact, dealFirst: pcDealFirst, asterisk: pcAsteriskRaw, blockColor: pcBlockColor, headColor: pcHeadColor, allIncl: pcAllIncl, labelColor: pcLabelColor, stickerColor: pcStickerColor, arrColor: pcArrColor, compactPrice: pcCompactPrice, labelPriceSmall: pcLabelPriceSmall, discountCard: pcDiscountCard } = usePrijscommunicatieVariant()
const { opts: pcOpts, fmt: pcFmt } = usePrijscommunicatiePricing()
const pcPerNight = computed(() => priceConfigOf(props.pcVariant ?? pcGlobalVariant.value)?.col.unit.startsWith('ppn') ?? false)
const pcCurrent = computed(() => (props.pcVariant ? !priceConfigOf(props.pcVariant) : pcGlobalCurrent.value))
/** Schakelaar "Compact": alleen de rasterkaart van een variant, niet in het zijpaneel. */
// Afhankelijkheden: Compact bestaat alleen zonder prijslabel of met het label Boven, Dealtitel eerst alleen mét prijslabel.
const pcCompactOn = computed(() => pcCompact.value && pcPriceLabel.value === 1 && !pcCurrent.value && !!props.gridMode && !props.panelMode)
/** Schakelaar "Dealtitel eerst": de dealtitel bovenaan, het hotel onder de inclusies. */
/** Prijslabel Boven (hotel eerst): het hotel staat naast het label in de smalle linkerkolom. De sterren staan
 *  dan onder de naam, de naam mag twee regels zijn en de plaats staat onder de inclusies. */
const pcPlaceBelow = computed(() => pcLabelLayout.value === 1 && !pcDealFirstOn.value)
// Prijsblok: alle toelichting staat in het blok, dus de schakelaar Asterisk doet daar niets.
const pcDealFirstOn = computed(() => pcDealFirst.value && pcLabelLayout.value > 0)
const pcAsterisk = computed(() => pcAsteriskRaw.value || pcBlock.value)
// Schakelaar "Prijslabel": alleen de rasterkaart van een variant, niet in het zijpaneel en niet als de kaart
// een melding over datum of beschikbaarheid toont (die staat in de gewone prijsrij).
/** Stand 4 ("Prijsblok") heeft de indeling van Midden (2) met een beige prijsblok in plaats van het label. */
const pcBlock = computed(() => pcLabelRaw.value === 4)
/** Prijsblok met de schakelaar "Korting" op Kaart: het percentage staat linksonder op de kaart in plaats van op de foto. */
const pcDiscountOnCard = computed(() => pcBlock.value && pcDiscountCard.value)

// Schakelaar "Fun": welke inclusie een tekeningetje krijgt. Eerst de bijzondere (tijger, bitterballen, sleutels...),
// anders één van de gewone (ober, croissant, auto, wekker, strand), per deal een andere zodat een rij niet vol
// croissants staat.
const FUN_SPECIAL: [RegExp, string][] = [
  [/safari|beekse|dierentuin|zoo\b/i, 'tijger'],
  [/bitterbal/i, 'bitterbal'],
  [/valet/i, 'keys'],
  [/zwembad|wellness|sauna|\bspa\b/i, 'plons'],
  [/kaas/i, 'kaas'],
  [/cruise|rondvaart|boot/i, 'boot'],
  [/champagne|prosecco|wijn|cocktail|bubbel|cava/i, 'proost'],
]
const FUN_COMMON: [RegExp, string][] = [
  [/diner|gerecht|lunch/i, 'ober'],
  [/ontbijt/i, 'croissant'],
  [/parkeren|parking/i, 'auto'],
  [/check-out|check-in/i, 'wekker'],
  [/zee|strand/i, 'strand'],
]
const FUN_BREAKFAST = ['croissant', 'toast', 'sandwich']
const pcFunPick = computed<{ item: string, kind: string } | null>(() => {
  if (!props.pcFun || pcCurrent.value || pcCompactOn.value || pcDealFirstOn.value) return null
  // Blok: linksonder (niet als daar de kortingssticker staat). Plain: rechts boven de knop (alleen de rasterkaart).
  const plain = pcLabelRaw.value === 0 && props.gridMode && !props.panelMode
  // De uitgelichte kaart heeft de handgeschreven tekst: daar geen tekening erbij.
  if (props.pcNote) return null
  if (!(pcBlock.value && !pcDiscountOnCard.value) && !plain) return null
  const items = includesBullets.value
  // Kurhaus: de late check-out (iemand die ligt te maffen), anders staan er twee croissants naast elkaar.
  if (/kurhaus/i.test(props.hotel?.name || '')) {
    const late = items.find(i => /check-out/i.test(i))
    if (late) return { item: late, kind: 'wekker' }
  }
  for (const [re, kind] of FUN_SPECIAL) {
    const item = items.find(i => re.test(i))
    if (item) return { item, kind }
  }
  const common: { item: string, kind: string }[] = []
  for (const item of items) {
    const hit = FUN_COMMON.find(([re]) => re.test(item))
    if (hit) common.push({ item, kind: hit[1] })
  }
  if (!common.length) return null
  let h = 0
  for (const ch of props.deal.slug || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const pick = common[h % common.length]
  if (!pick) return null
  // Ontbijt is niet altijd een croissant: per deal ook een toastje met kaviaar of een torenhoge sandwich.
  if (pick.kind === 'croissant') return { item: pick.item, kind: FUN_BREAKFAST[(h >>> 3) % FUN_BREAKFAST.length]! }
  return pick
})
// Uitgelichte kaart bij Plain: de handgeschreven tekst met het pijltje naar de prijs (of de totaalprijs).
const pcPlainNote = computed(() => !!props.pcNote && !pcCurrent.value && pcLabelRaw.value === 0 && !!props.gridMode && !props.panelMode)
const noteEl = ref<HTMLElement | null>(null)
const noteGeo = ref<{ path: string, head: string, left: number, top: number } | null>(null)
async function measureNote() {
  const body = funBody.value
  if (!pcPlainNote.value || !body) { noteGeo.value = null; return }
  const cta = body.querySelector<HTMLElement>('.deal-card-v2__cta')?.getBoundingClientRect()
  const price = body.querySelector<HTMLElement>('.deal-card-v2__pc-price')
  const target = props.pcNoteArrow === 'total' ? price?.querySelector<HTMLElement>('.pcp__sub--total') : price?.querySelector<HTMLElement>('.pcp__main')
  const amount = props.pcNoteArrow === 'total' ? target : price?.querySelector<HTMLElement>('.pcp__amount')
  if (!cta) { noteGeo.value = null; return }
  let box = body.getBoundingClientRect()
  // Zo dicht mogelijk bij de inclusies: direct rechts van de langste regel, de bovenkant gelijk met de eerste inclusie.
  const texts = [...body.querySelectorAll<HTMLElement>('.deal-card-v2__include-text')]
  if (!texts.length) { noteGeo.value = null; return }
  const textRight = Math.max(...texts.map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right }))
  const left = Math.round(textRight - box.left + 18)
  // Bovenkant gelijk met het titeltje "Arrangement", zodat de tekst boven de prijsregel eindigt.
  const label = body.querySelector<HTMLElement>('.deal-card-v2__package-label')?.getBoundingClientRect()
  const top = Math.round((label ?? texts[0]!.getBoundingClientRect()).top - box.top)
  // Zonder pijltje (variant 4 en 5): alleen de tekst.
  if (!props.pcNoteArrow || !target || !amount) { noteGeo.value = { path: '', head: '', left, top }; return }
  noteGeo.value = { path: '', head: '', left, top }
  await nextTick()
  const note = noteEl.value?.getBoundingClientRect()
  if (!note) return
  box = body.getBoundingClientRect()
  // Punt van de pijl: net rechts van de prijsregel, op de hoogte van het bedrag.
  const rg = document.createRange()
  rg.selectNodeContents(target)
  const tx = Math.max(...[...rg.getClientRects()].map(r => r.right)) - box.left + 10
  const a = amount.getBoundingClientRect()
  const ty = (a.top + a.bottom) / 2 - box.top
  // Het pijltje begint onder de tekst en buigt naar links naar de prijs.
  const sx = note.left - box.left + 26
  const sy = note.bottom - box.top + 3
  const c1x = sx - 4
  const c1y = sy + (ty - sy) * 0.75
  const c2x = tx + 40
  const c2y = ty - 2
  const n = (v: number) => v.toFixed(1)
  const ang = Math.atan2(ty - c2y, tx - c2x)
  const hp = (d: number) => `${n(tx - 9 * Math.cos(ang + d))} ${n(ty - 9 * Math.sin(ang + d))}`
  noteGeo.value = { path: `M${n(sx)} ${n(sy)} C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(tx)} ${n(ty)}`, head: `M${hp(0.45)} L${n(tx)} ${n(ty)} L${hp(-0.45)}`, left, top }
}
onMounted(() => {
  watch([pcPlainNote, () => props.pcNote, () => props.pcNoteArrow], () => nextTick(measureNote), { flush: 'post' })
  nextTick(measureNote)
  setTimeout(measureNote, 700)
  window.addEventListener('resize', measureNote)
})
onBeforeUnmount(() => window.removeEventListener('resize', measureNote))
// Plek van het pijltje: gemeten, want de inclusies en de vrije ruimte verschillen per kaart. Te weinig ruimte
// onder de inclusies = geen tekening.
const funCols = ref<HTMLElement | null>(null)
// Sticker of schaarste in dezelfde vrije ruimte als de tekening (Blok: linksonder, Plain: rechts van de inclusies).
const SPOT_LABELS: Record<string, string> = { 'nieuw': 'NIEUW!', 'super-deal': 'SUPER DEAL', 'exclusief': 'EXCLUSIEF', 'last-minute': 'LAST MINUTE', 'wellness': 'WELLNESS', 'spa-kamer': 'SPA KAMER' }
// Kleur van de ronde sticker per label: zwart met wit, donkergroen met wit, of beige met zwart.
const SPOT_TONES: Record<string, 'black' | 'beige'> = { 'nieuw': 'beige', 'super-deal': 'black', 'exclusief': 'black', 'last-minute': 'beige', 'wellness': 'beige', 'spa-kamer': 'black' }
// Icoontje boven de tekst: fonkeling, ster, diamant, bliksem, druppel.
const SPOT_ICONS: Record<string, string> = {
  'nieuw': 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16v4 M17 18h4',
  'super-deal': 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z',
  'exclusief': 'M6 4h12l4 6-10 11L2 10z M2 10h20 M9 4l3 6 3-6',
  'last-minute': 'M13 2L4 14h7l-1 8 9-12h-7z',
  'wellness': 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  'spa-kamer': 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
}
const SPOT_MONTH = new Date().toLocaleDateString('nl-NL', { month: 'long' })
// Verzonnen voorbeeldclaims, bewust specifiek (een maand, een aantal, een periode).
const SPOT_CLAIMS: { icon: 'clock' | 'person', text: string }[] = [
  { icon: 'clock', text: `Nog 5 beschikbare aankomstdata in ${SPOT_MONTH}` },
  { icon: 'person', text: 'Vaak geboekt voor april' },
  { icon: 'person', text: 'Veel bekeken' },
  { icon: 'clock', text: `Nog 3 beschikbare aankomstdata in ${SPOT_MONTH}` },
  { icon: 'person', text: 'Vaak geboekt voor de meivakantie' },
]
const pcSpotShow = computed<{ kind: 'sticker' | 'scarcity', text: string, icon?: 'clock' | 'person', tone?: string, path?: string } | null>(() => {
  if (!props.pcSpot || pcCurrent.value || pcCompactOn.value || pcDealFirstOn.value || props.pcNote) return null
  const plain = pcLabelRaw.value === 0 && props.gridMode && !props.panelMode
  if (!(pcBlock.value && !pcDiscountOnCard.value) && !plain) return null
  if (props.pcSpot === 'sticker') {
    const key = props.hotel?.labels?.[0]
    if (!key || props.hideLabels) return null
    return { kind: 'sticker', text: SPOT_LABELS[key] || key.replace(/-/g, ' ').toUpperCase(), tone: SPOT_TONES[key] || 'black', path: SPOT_ICONS[key] || SPOT_ICONS['super-deal'] }
  }
  if (/fietsvakantie/i.test(`${props.hotel?.name || ''} ${props.deal.slug || ''}`)) return { kind: 'scarcity', text: `Meest geboekt ${new Date().getFullYear()}`, icon: 'person' }
  let h = 0
  for (const ch of props.deal.slug || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0
  // Heeft de deal echt weinig kamers, dan is dat de claim (en vervalt het stickertje op de foto).
  if (roomsLeft.value < 4) return { kind: 'scarcity', text: `Nog ${roomsLeft.value} ${roomsLeft.value === 1 ? 'kamer' : 'kamers'} beschikbaar in ${SPOT_MONTH}`, icon: 'clock' }
  const c = SPOT_CLAIMS[h % SPOT_CLAIMS.length]!
  return { kind: 'scarcity', text: c.text, icon: c.icon }
})
// Alle ronde stickers zijn even groot; past hij niet, dan vervalt hij op die kaart.
const SPOT_ROUND = 104
const spotGeo = ref<{ style: Record<string, string>, size: number } | null>(null)
function measureSpot() {
  const cols = funCols.value ?? funBody.value
  const plain = !funCols.value
  const show = pcSpotShow.value
  if (!cols || !show) { spotGeo.value = null; return }
  const box = cols.getBoundingClientRect()
  const texts = [...cols.querySelectorAll<HTMLElement>('.deal-card-v2__include-text')]
  const first = texts[0]?.getBoundingClientRect()
  const last = texts[texts.length - 1]?.getBoundingClientRect()
  if (!first || !last || !box.width) { spotGeo.value = null; return }
  // De ronde sticker is zo groot als de ruimte toelaat (96 tot 128 px); de badge mag over twee regels lopen.
  const round = show.kind === 'sticker'
  // Een lange claim loopt over drie regels.
  const badgeH = show.text.length > 34 ? 70 : show.text.length > 16 ? 52 : 36
  if (plain) {
    const textRight = Math.max(...texts.map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right }))
    const cta = cols.querySelector<HTMLElement>('.deal-card-v2__cta')?.getBoundingClientRect()
    if (!cta) { spotGeo.value = null; return }
    const left = textRight - box.left + 16
    const avail = box.right - textRight - 20
    const room = cta.top - first.top - 8
    const size = round ? SPOT_ROUND : badgeH
    if ((round && (avail < size || room < size)) || (!round && (avail < 130 || room < size))) { spotGeo.value = null; return }
    const top = first.top - box.top + Math.max(0, (Math.min(last.bottom, cta.top - 10) - first.top - size) / 2)
    spotGeo.value = { size, style: { left: `${Math.round(left)}px`, top: `${Math.round(top)}px`, maxWidth: `${Math.round(Math.min(avail, 210))}px` } }
    return
  }
  const free = box.bottom - last.bottom
  const w = (cols.querySelector<HTMLElement>('.pcl__includes')?.getBoundingClientRect().width ?? 200) - 16
  const size = round ? SPOT_ROUND : badgeH
  if ((round && (free - 6 < size || w < size)) || (!round && free < size + 8)) { spotGeo.value = null; return }
  spotGeo.value = { size, style: { left: '0px', bottom: '0px', maxWidth: `${Math.round(w + 14)}px` } }
}
onMounted(() => {
  watch(pcSpotShow, () => nextTick(measureSpot), { flush: 'post' })
  nextTick(measureSpot)
  setTimeout(measureSpot, 650)
  window.addEventListener('resize', measureSpot)
})
onBeforeUnmount(() => window.removeEventListener('resize', measureSpot))
const funBody = ref<HTMLElement | null>(null)
const funGeo = ref<{ path: string, w: number, h: number, top?: number, left?: number } | null>(null)
const FUN_W = 84
const FUN_H = 64
function measureFun() {
  const cols = funCols.value ?? funBody.value
  const plain = !funCols.value
  const pick = pcFunPick.value
  if (!cols || !pick) { funGeo.value = null; return }
  const box = cols.getBoundingClientRect()
  const texts = [...cols.querySelectorAll<HTMLElement>('.deal-card-v2__include-text')]
  const idx = texts.findIndex(t => (t.textContent || '').trim() === pick.item)
  const last = texts[texts.length - 1]
  if (idx < 0 || !last) { funGeo.value = null; return }
  if (!box.width) { funGeo.value = null; return }
  const free = box.bottom - last.getBoundingClientRect().bottom
  // Weinig ruimte: de tekening wordt kleiner; onder de 40 px hoog laten we hem weg.
  // Is er meer ruimte, dan mag de tekening groter (tot 104 px hoog en de breedte van de kolom).
  const colW = (cols.querySelector<HTMLElement>('.pcl__includes')?.getBoundingClientRect().width ?? 200) - 16
  let h = Math.round(Math.min(104, free - 12, colW * FUN_H / FUN_W))
  let top: number | undefined
  let left: number | undefined
  if (plain) {
    // Plain: het gat rechts van de inclusies, tussen de dealtitel en de knop.
    const cta = cols.querySelector<HTMLElement>('.deal-card-v2__cta')?.getBoundingClientRect()
    const first = texts[0]!.getBoundingClientRect()
    if (!cta) { funGeo.value = null; return }
    const textRight = Math.max(...texts.map((el) => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect().right }))
    const availW = box.right - textRight - 14
    const availH = cta.top - first.top - 16
    h = Math.round(Math.min(104, availH, availW * FUN_H / FUN_W))
    // Zo dicht mogelijk bij de inclusies: direct rechts van de langste regel, de bovenkant gelijk met de eerste
    // inclusie (of gecentreerd op het lijstje als de tekening lager is dan het lijstje).
    const listH = last.getBoundingClientRect().bottom - first.top
    top = Math.round(first.top - box.top + Math.max(0, (listH - h) / 2))
    left = Math.round(textRight - box.left + 12)
  }
  if (h < 40) { funGeo.value = null; return }
  const w = Math.round(h * FUN_W / FUN_H)
  // Geen pijl: de inclusie is met een slordig potloodstreepje onderstreept (de laatste regel van de tekst).
  const r = document.createRange()
  r.selectNodeContents(texts[idx]!)
  const lines = [...r.getClientRects()]
  const line = lines[lines.length - 1]
  if (!line) { funGeo.value = null; return }
  const x0 = line.left - box.left - 1
  const x1 = line.right - box.left + 3
  const y = line.bottom - box.top + 0.5
  const d = x1 - x0
  const n = (v: number) => v.toFixed(1)
  const path = `M${n(x0)} ${n(y + 0.8)} C${n(x0 + d * 0.3)} ${n(y - 1.4)} ${n(x0 + d * 0.62)} ${n(y + 2.2)} ${n(x1)} ${n(y - 0.6)}`
  funGeo.value = { path, w, h, top, left }
}
onMounted(() => {
  watch(pcFunPick, () => nextTick(measureFun), { flush: 'post' })
  nextTick(measureFun)
  // Lettertypes en beelden kunnen de hoogte nog veranderen.
  setTimeout(measureFun, 600)
  window.addEventListener('resize', measureFun)
})
onBeforeUnmount(() => window.removeEventListener('resize', measureFun))
const pcLabelLayout = computed(() => (pcLabelRaw.value === 4 || pcLabelRaw.value === 5 ? 2 : pcLabelRaw.value))
/** Label 2: de indeling van Midden, met een zwarte kop (nachten en personen) boven op het label. */
const pcLabel2 = computed(() => pcLabelRaw.value === 5)
/** Label 2 bij een totaalprijs: in de kop staan alleen de personen, dus de nachten staan als bovenste vinkje ("2x overnachting"). */
const pcBullets = computed<string[]>(() => (pcLabel2.value && !pcLabelQuote.value.isPp
  ? [`${props.deal.nights}x overnachting`, ...includesBullets.value]
  : includesBullets.value))
const pcLabelRaw = computed(() =>
  (!pcCurrent.value && props.gridMode && !props.panelMode && !props.unavailable && !props.dateMismatch && !props.nightsMismatch
    && !(props.mismatchMessages && props.mismatchMessages.length) ? pcPriceLabel.value : 0))
const pcLabelQuote = computed(() => quoteFor(props.pcVariant ?? pcGlobalVariant.value, { base: price.value, original: originalPrice.value, nights: props.deal.nights }, pcOpts.value))
/** Bij het oranje titeltje: "2 nachten" (prijs per persoon) of "2 nachten, 2 personen" (totaal). */
const pcLabelMeta = computed(() => {
  const q = pcLabelQuote.value
  const nights = `${props.deal.nights} ${props.deal.nights === 1 ? 'nacht' : 'nachten'}`
  // Ook bij een prijs per persoon: het arrangement is voor 2 personen.
  return `${nights}, ${q.persons} personen`
})
/** De voetnoot onder de twee kolommen: wat er in de vanaf-prijs zit, met het goede nieuws in het groen. `star`
 *  zegt bij welk bedrag in het label het sterretje staat: de prijs of het totaal. Geen voetnoot bij een
 *  totaalprijs waar alles in zit (H en D): het label zegt daar al "alles inbegrepen" en er valt niets toe te lichten. */
const pcLabelFoot = computed<{ before: string; good: string; after: string; was?: string; star?: 'price' | 'total' } | null>(() => {
  const q = pcLabelQuote.value
  const col = q.config?.col
  // Prijsblok: alle toelichting staat in het blok zelf, dus geen tekst linksonder.
  if (pcBlock.value) return null
  const basis = q.isPp ? ` op basis van ${q.persons} personen` : ` voor ${q.persons} personen`
  // H: de los-boekenprijs als gewone regel (niet doorgestreept, zonder sterretje).
  if (col?.ref && q.hotelShown != null) return { before: 'Los boeken: gemiddeld ', was: pcFmt(q.hotelShown), good: '', after: '' }
  if (col?.costsIn && !q.isPp) return null
  // Schakelaar "Asterisk" uit: geen sterretjestekst; de toelichting staat dan in het label zelf.
  if (!pcAsterisk.value) return null
  // Maximaal twee regels in de linkerkolom. Het sterretje staat bij het bedrag dat toelichting nodig heeft.
  // E en I (per persoon + totaal): bij het totaal, één boodschap: voor wie het is en dat alles erin zit. Bij I
  // zitten de kosten niet in de prijs per persoon; dat legt het i-tje in het label uit (twee boodschappen in
  // de voetnoot bleek te moeilijk), en het totaal direct onder de prijs is het bedrag waar alles in zit.
  if (col?.unit === 'pp-total') return { before: `Totaal voor ${q.persons} personen, `, good: 'inclusief belastingen en toeslagen', after: '.', star: 'total' }
  // C (per persoon, alles erin): bij de prijs.
  if (col?.costsIn) return { before: `Per persoon op basis van ${q.persons} personen, `, good: 'inclusief belastingen en toeslagen', after: '.', star: 'price' }
  return { before: `Deze vanaf-prijs is excl. ${pcFmt(q.costs)} servicekosten en toeristenbelasting,${basis}.`, good: '', after: '', star: 'price' }
})
const price = computed(() =>
  priceForArrival(props.deal.basePrice, props.deal.id, effectiveArrival.value, PRICED_PERSONS),
)
const originalPrice = computed(() =>
  priceForArrival(props.deal.originalPrice, props.deal.id, effectiveArrival.value, PRICED_PERSONS),
)

/** Cheapest deal across all sibling arrangements at this hotel — used by
 *  the "Bekijk alle X arrangementen" footer link as the "vanaf" price.
 *  Also returns the original (pre-discount) cheapest so the strikethrough
 *  price line up with the current price. */
const cheapestSibling = computed(() => {
  const deals = props.siblingPool ?? props.hotel?.deals
  if (!deals || deals.length === 0) return null
  return deals.reduce((min, d) => {
    const dPrice = priceForArrival(d.basePrice, d.id, arrivalDate.value, PRICED_PERSONS)
    const minPrice = priceForArrival(min.basePrice, min.id, arrivalDate.value, PRICED_PERSONS)
    return dPrice < minPrice ? d : min
  })
})
const cheapestSiblingPrice = computed(() => {
  const d = cheapestSibling.value
  return d ? priceForArrival(d.basePrice, d.id, arrivalDate.value, PRICED_PERSONS) : 0
})

/** Any kind of mismatch greys out the card; CTA wording differs per case. */
const isMismatch = computed(() => !!(props.dateMismatch || props.nightsMismatch))

/** Side-panel only: "12 jun - 13 jun" range based on the deal's nights.
 *  Only shown for fully-available cards (no mismatch). */
const dateRangeLabel = computed(() => {
  if (!props.panelMode || !arrivalDate.value || isMismatch.value) return ''
  const start = arrivalDate.value
  const end = dayjs(start).add(props.deal.nights, 'day').format('YYYY-MM-DD')
  return `${formatDateShort(start)} - ${formatDateShort(end)}`
})

/** "Niet beschikbaar op 12 juni" — drops the year for compact display. */
const unavailableDateLabel = computed(() => {
  if (!arrivalDate.value) return 'Niet beschikbaar'
  const [, m, d] = arrivalDate.value.split('-')
  const monthsLong = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
  const monthName = monthsLong[parseInt(m, 10) - 1] || m
  return `Niet beschikbaar op ${parseInt(d, 10)} ${monthName}`
})

const includesBullets = computed<string[]>(() => {
  // Caller-supplied full list wins (used on /hotel/<slug>): show everything,
  // de-duped, with no smartInclusions trimming.
  if (props.fullInclusions && props.fullInclusions.length > 0) {
    const seen = new Set<string>()
    const out: string[] = []
    for (const t of props.fullInclusions) {
      const text = (t || '').trim()
      if (!text) continue
      const key = text.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      out.push(text)
    }
    return out
  }
  // Deal-page sidepanel only: bypass the smart-picker / 5-cap and
  // show every inclusion. Map sidepanel keeps the legacy 5-pick.
  // Ook bij het Prijsblok met de schakelaar "Alle inclusions" aan.
  if ((props.panelMode && !props.mapMode) || (pcBlock.value && pcAllIncl.value)) {
    const source = (props.deal.detailedInclusions && props.deal.detailedInclusions.length > 0)
      ? props.deal.detailedInclusions
      : props.deal.inclusions
    const seen = new Set<string>()
    const out: string[] = []
    for (const inc of source) {
      const text = localized(inc).trim()
      if (!text) continue
      const key = text.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      out.push(text)
    }
    return out
  }
  const dealInc = props.deal.inclusions
  const allInc = props.hotel?.deals.map(d => d.inclusions) ?? [dealInc]
  // Up to 5 unique inclusions. The picker cycles to pad when fewer unique
  // items exist; we dedupe afterwards so we never repeat the same text.
  const picks = pickSmartInclusions(dealInc, allInc, locale.value as 'nl' | 'en', 5)
  const seen = new Set<string>()
  const out: string[] = []
  for (const p of picks) {
    const text = localized(p).trim()
    if (!text) continue
    const key = text.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(text)
    if (out.length >= 5) break
  }
  return out
})

// Label rendering moved to <PrijscommunicatieDealLabel>; the old PNG/SVG lookup is gone.
</script>

<style>
@font-face { font-family: 'Caveat'; src: url('/fonts/caveat/Caveat-Variable.ttf') format('truetype'); font-weight: 400 700; font-display: swap; }
</style>

<style scoped>
.deal-card-v2 {
  display: flex;
  width: 100%;
  min-width: 0;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  /* Same 1px + colour as the card's own `__divider` below, so the frame
     and the internal rule read as one line weight. */
  border: 1px solid var(--color-border-light);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  transition: box-shadow var(--transition-fast);
  position: relative;
  cursor: pointer;
}

.deal-card-v2:hover {
  box-shadow: var(--shadow-hover);
}

/* ===== IMAGE ===== */
.deal-card-v2__image {
  width: 280px;
  min-height: 224px;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;
  background: var(--color-background-secondary);
}
/* Full-photo click target → deal page (anti rage-click). Below the carousel
   arrows (z2) + favourite (z3); above the image. */
.deal-card-v2__image-link {
  position: absolute;
  inset: 0;
  z-index: 1;
}

/* List view, WIDE variant (filter sidebar hidden): image at double width
   (560 px) for both bar and no-bar cards. Default list keeps 280 px.
   Height follows the card (default flex stretch) so the image fills the
   full card height, no awkward gap below. */
.deal-card-v2--wide:not(.deal-card-v2--grid) .deal-card-v2__image {
  width: 560px;
}

/* List view: card height is driven by content. Each card may differ in
   height from its neighbours — that is fine. */

.deal-card-v2__image > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Carousel arrows — fade in only on hover of the image area. White
   circular buttons matching the example, vertically centred. */
.deal-card-v2__carousel-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.95);
  color: #141414;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
  opacity: 0;
  transition: opacity 150ms ease, background 150ms ease;
  z-index: 2;
}

.deal-card-v2__image:hover .deal-card-v2__carousel-nav,
/* Keyboard users: reveal the arrows when either arrow is focused. */
.deal-card-v2__image:focus-within .deal-card-v2__carousel-nav {
  opacity: 1;
}
.deal-card-v2__carousel-nav:focus-visible {
  opacity: 1;
}

.deal-card-v2__carousel-nav:hover {
  background: #fff;
}

.deal-card-v2__carousel-nav--prev {
  left: 10px;
}

.deal-card-v2__carousel-nav--next {
  right: 10px;
}

.deal-card-v2__labels {
  position: absolute;
  left: var(--space-md);
  bottom: var(--space-md);
  display: flex;
  gap: 6px;
  z-index: 2;
  pointer-events: none;
}

.deal-card-v2__label {
  height: 36px; /* 80% of 45 */
  width: auto;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.35));
}

.deal-card-v2__discount-badge {
  position: absolute;
  top: var(--space-md);
  left: var(--space-md);
  /* Angled banner shape instead of a plain rounded rect. The box carries
     the artwork's own 145:104 ratio + `background-size: contain`, so the
     slant stays exactly as drawn and is never stretched.
     Padding is asymmetric on purpose: the shape's right end tapers
     diagonally, so geometric centring reads as "pushed right"; the
     extra right padding restores the OPTICAL centre. */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 145 104'%3E%3Cpath d='M123.24 100.853L144.909 4.88359C145.524 2.16058 143.231 -0.33886 140.466 0.0394912L3.4576 18.7817C1.47641 19.0527 -0.000259399 20.7451 -0.000259399 22.7448V90.5564C-0.000259399 92.6393 1.59824 94.3736 3.67427 94.5431L119.013 103.959C120.999 104.121 122.801 102.797 123.24 100.853Z' fill='%23141414'/%3E%3C/svg%3E");
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  /* Fixed box in the artwork's 145:104 ratio — iOS Safari sizes
     content-driven aspect-ratio boxes differently, which shrank the
     banner under the text on real iPhones. */
  width: 60px;
  height: 43px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 700;
  padding: 0 13px 0 6px;
  letter-spacing: 0.5px;
}

/* Prijscommunicatie, ledenvariant: de badge zegt "Ledenkorting" in plaats van een percentage.
   Tekst past niet in de schuine vorm van de kortingsbadge, dus een gewoon zwart vlakje. */
.deal-card-v2__discount-badge--leden {
  background-image: none;
  background-color: #141414;
  width: auto;
  height: auto;
  padding: 7px 10px;
  border-radius: 6px;
  font-size: 13px;
  letter-spacing: 0.2px;
}

/* Prijscommunicatie: de badges van de varianten staan samen op de plek van de kortingsbadge,
   onder elkaar. Boven de fotolink, zodat het i-tje van de nudge werkt. */
.deal-card-v2__pc-badges {
  position: absolute;
  top: var(--space-md);
  left: var(--space-md);
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  max-width: calc(100% - 76px);
}
.deal-card-v2__pc-badges .deal-card-v2__discount-badge { position: static; }

/* Deal-page sidepanel overlay stickers. Sit on the photo (top-left),
   transparent-black chip + white Recoleta text. Up to 4 chips: 1×
   nights + ≤3 amenities; chips wrap to a second row when the row
   runs out of horizontal room. Roughly 2× the original size: font
   18 vs 11, padding 8×14 vs 3×8, radius 8 vs 4. */
.deal-card-v2__panel-stickers {
  position: absolute;
  top: var(--space-md);
  left: var(--space-md);
  /* Reserve room for the favourite heart (36px) at the top-right so the
     stickers wrap onto the next line instead of running under / over it. */
  right: calc(var(--space-md) + 44px);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  z-index: 2;
  pointer-events: none;
}
.deal-card-v2__panel-sticker {
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  padding: 8px 14px;
  border-radius: 6px;
  letter-spacing: 0.2px;
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}

/* Scarcity sticker — bottom-right of the photo. Mirrors the amenity
   panel-sticker look (transparent-black tile, Recoleta white text) but
   ~2× smaller: font 11 vs 18, padding 4×8 vs 8×14, radius 5 vs 8. */
.deal-card-v2__rooms-sticker {
  /* Sits in the flow below the checkmarks, left-aligned with them (off the
     photo so it never collides with a label sticker). */
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  margin-top: 8px;
  background: var(--color-dark);
  color: #fff;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  padding: 4px 8px;
  border-radius: 6px;
  letter-spacing: 0.2px;
}

/* Grid view: lift the same chip onto the photo's lower-left corner. */
.deal-card-v2__rooms-sticker--photo {
  position: absolute;
  right: var(--space-md);
  bottom: var(--space-md);
  z-index: 2;
  margin-top: 0;
  pointer-events: none;
}

.deal-card-v2__favorite {
  position: absolute;
  top: var(--space-md);
  right: var(--space-md);
  /* Above the sticker overlays so it's never covered. */
  z-index: 3;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(4px);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--transition-fast), color var(--transition-fast), transform var(--transition-fast);
}

.deal-card-v2__favorite:hover { background: rgba(0, 0, 0, 0.55); transform: scale(1.05); }
.deal-card-v2__favorite--active { background: rgba(255, 255, 255, 0.95); color: #E11D48; }
.deal-card-v2__favorite--active svg { fill: currentColor; }

/* ===== CONTENT ===== */
.deal-card-v2__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--space-md);
}

/* Hotel info section: line 1 = name + stars, line 2 = score + label + loc */
.deal-card-v2__hotel-info {
  min-width: 0;
}

/* Body row: in grid → just main-col (full width).
   In list → main-col + right-col side-by-side. */
.deal-card-v2__body-row {
  display: flex;
  flex: 1;
  min-width: 0;
  gap: var(--space-md);
  margin-top: var(--space-sm);
}

.deal-card-v2__main-col {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* ===== HOTEL INFO ===== */
.deal-card-v2__name-link {
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  display: block;
}

/* Line 1: hotel name + stars on the same line */
.deal-card-v2__name-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0 0 4px;
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text-primary);
  line-height: 1.3;
  min-width: 0;
}

.deal-card-v2__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.deal-card-v2__name-link:hover .deal-card-v2__name {
  text-decoration: underline;
  text-underline-offset: 2px;
}

.deal-card-v2__stars {
  color: #141414;
  font-size: 13px;
  letter-spacing: 1px;
  flex-shrink: 0;
  font-weight: 400;
}

/* Line 2: review badge + label | map-pin + location */
.deal-card-v2__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
  white-space: nowrap;
  overflow: hidden;
  min-width: 0;
  font-size: 13px;
}

.deal-card-v2__score {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: #27C88D;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.deal-card-v2__score-label {
  font-weight: 600;
  color: var(--color-text-primary);
}

.deal-card-v2__sep {
  color: var(--color-text-muted);
}

.deal-card-v2__loc-icon {
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.deal-card-v2__location {
  color: var(--color-text-secondary);
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Divider between hotel info and deal pitch */
.deal-card-v2__divider {
  border: none;
  border-top: 1px solid var(--color-border-light);
  margin: var(--space-sm) 0 0;
}

/* Divider spans the full content width — no extra right inset. */

/* ===== DEAL PITCH ===== */
.deal-card-v2__pitch {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text-primary);
  margin: var(--space-sm) 0 var(--space-sm);
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ===== INCLUDES ===== */
.deal-card-v2__includes {
  flex: 1;
  min-width: 0;
}

/* "Arrangement" / "Package" label above the includes. */
.deal-card-v2__package-label {
  display: block;
  font-family: var(--font-heading);
  font-size: 13px;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: 4px;
}

.deal-card-v2__includes-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.deal-card-v2__include {
  font-size: 13px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.deal-card-v2__include-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

/* Full-list mode (hotel page): allow each include to wrap to 2 lines. */
.deal-card-v2__includes--full .deal-card-v2__include {
  align-items: flex-start;
}

.deal-card-v2__includes--full .deal-card-v2__include-text {
  white-space: normal;
  text-overflow: clip;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.35;
}

.deal-card-v2__check {
  color: var(--color-discount);
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}


/* ===== META + PRICE LINES ===== */
.deal-card-v2__meta-line {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-primary);
  margin: 0;
}

.deal-card-v2__meta-line--small {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

/* Second meta line in the side-panel "nights mismatch" variant — sits
   directly under the nights line, slightly lighter. */
.deal-card-v2__meta-line--secondary {
  margin-top: 2px;
  font-weight: 600;
}

.deal-card-v2__price-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  flex-wrap: wrap;
}

.deal-card-v2__price-prefix {
  font-size: 13px;
  color: var(--color-text-muted);
  font-style: italic;
}

.deal-card-v2__price {
  font-size: 22px;
  font-weight: 700;
  font-family: var(--font-heading);
  color: var(--color-text-primary);
}

.deal-card-v2__original {
  font-size: 13px;
  color: var(--color-error);
  text-decoration: line-through;
}

/* ===== MISMATCH MESSAGES ===== */
.deal-card-v2__mismatch-messages {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 4px;
}
.deal-card-v2__mismatch-msg {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-error, #d32f2f);
  line-height: 1.3;
  margin: 0;
}

/* ===== CTA ===== */
.deal-card-v2__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 1.25 × the previous 8 px vertical padding — taller tap target. */
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  text-decoration: none;
  transition: background var(--transition-fast);
}

.deal-card-v2__cta:hover { background: var(--color-primary-hover); }

.deal-card-v2__cta--full {
  width: 100%;
}

/* Two-line CTA used by the side-panel "Check beschikbaarheid" button.
   Stacks "Check" / "beschikbaarheid" on top of each other so the button
   grows in height instead of pushing the price column. */
.deal-card-v2__cta--two-line {
  flex-direction: column;
  line-height: 1.15;
  padding: 10px 8px;
  font-size: 13px;
  white-space: normal;
}


/* ──────────────────────────────────────────────────────────────
   STRUCTURAL RULE — DO NOT BREAK
   The CTA button's BOX BOTTOM must always align with the
   price-line's BOX BOTTOM. The meta line ("X personen, Y
   nachten") sits ABOVE the price with a fixed ~4 px gap
   (≤ 8 px max per spec).

   Implemented with CSS Grid (2 cols × 2 rows). The CTA spans
   BOTH rows; `align-self: end` on the CTA + price-line pins
   their bottoms to the bottom row's bottom edge. The grid is
   immune to baseline / line-height drift because positions are
   determined by grid cells, not by intrinsic content baselines.
   Mobile and desktop use the SAME grid — no media-query
   override. Future changes to CTA padding / font / size do NOT
   break alignment because the grid cells pin BOX bottoms.
   ────────────────────────────────────────────────────────── */
.deal-card-v2__grid-price-row {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    "meta  cta"
    "price cta";
  grid-template-rows: auto auto;
  column-gap: var(--space-md);
  row-gap: 4px;
}

.deal-card-v2__grid-price-row > .deal-card-v2__meta-line {
  grid-area: meta;
  align-self: end;
  line-height: 1;
  margin: 0;
}

.deal-card-v2__grid-price-row > .deal-card-v2__price-line {
  grid-area: price;
  align-self: end;
  line-height: 1;
  margin: 0;
}

/* Prijscommunicatie: het prijsblok van de variant neemt de plek van meta- en prijsregel in. */
.deal-card-v2__grid-price-row > .deal-card-v2__pc-price {
  grid-row: 1 / -1;
  grid-column: 1;
  align-self: end;
}

.deal-card-v2__grid-price-row > .deal-card-v2__cta {
  grid-area: cta;
  align-self: end;
}

.deal-card-v2__unavailable {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted, #999);
  margin: 0;
  line-height: 1.4;
}

/* Side-panel: "12 jun - 13 jun" / "Niet beschikbaar op 12 juni" line.
   Bottom margin gives the date a clear gap to the persons/nights line —
   matched to the persons↔price gap below it (the grid-price-row's −4px
   margin-top eats most of this, so 8px nets ~5px visible). */
.deal-card-v2__date-line {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin: 0 0 8px;
  line-height: 1.2;
}

.deal-card-v2__date-line--unavailable {
  color: var(--color-text-muted);
  font-style: italic;
}

/* Greyed-out card for unavailable-on-date deals. The image and favourite
   button keep full opacity; only the textual content fades. */
.deal-card-v2--unavailable-on-date .deal-card-v2__pitch,
.deal-card-v2--unavailable-on-date .deal-card-v2__meta-line,
.deal-card-v2--unavailable-on-date .deal-card-v2__price-line,
.deal-card-v2--unavailable-on-date .deal-card-v2__price,
.deal-card-v2--unavailable-on-date .deal-card-v2__price-prefix,
.deal-card-v2--unavailable-on-date .deal-card-v2__includes-list,
.deal-card-v2--unavailable-on-date .deal-card-v2__include {
  color: var(--color-text-muted);
}

.deal-card-v2--unavailable-on-date .deal-card-v2__check {
  color: var(--color-border);
}

/* ===== LIST: virtual 180 px right column ===== */
.deal-card-v2__right-col {
  width: 180px;
  flex-shrink: 0;
  /* Right edge sits flush with the content padding (16 px from card right);
     no extra padding inside this column. */
  padding: var(--space-md) 0 0 var(--space-md);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: stretch;
  /* Tight, uniform gap — meta↔price = price↔button */
  gap: 4px;
}

/* Right-col children: stacked and right-aligned at the bottom */
.deal-card-v2__right-col > * { align-self: flex-end; }
.deal-card-v2__right-col {
  align-items: stretch;
  justify-content: flex-end;
  gap: 4px;
}

.deal-card-v2__meta-line--right { width: 100%; text-align: right; }
.deal-card-v2__price-line--right { justify-content: flex-end; }
.deal-card-v2__original--right { display: block; }

/* ===== GRID-only stacked bottom =====
   `margin-top: auto` pushes the bottom block flush to the card's bottom so
   shorter content shows the slack between the includes and the persons line,
   not below the CTA. */
.deal-card-v2__grid-bottom {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-top: auto;
  padding-top: var(--space-md);
}

/* Pull the persons/nights line 4 px closer to the price row. */
.deal-card-v2__grid-bottom .deal-card-v2__grid-price-row {
  margin-top: -4px;
}

/* ===== GRID MODE ===== */
.deal-card-v2--grid {
  flex-direction: column;
}

.deal-card-v2--grid .deal-card-v2__image {
  width: 100%;
  min-height: 224px;
  max-height: 224px;
}

.deal-card-v2--grid .deal-card-v2__content {
  padding: var(--space-md);
  /* Default `.deal-card-v2__content { flex: 1 }` already lets the content
     stretch to fill the card height — we keep that on grid so the bottom
     block can dock at the bottom via `.grid-bottom { margin-top: auto }`. */
}


.deal-card-v2--grid .deal-card-v2__pitch {
  -webkit-line-clamp: 4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Grid rows stretch every card to the tallest one (e.g. a 3-line title).
   Die extra hoogte komt ONDER DE LAATSTE INCLUDE, niet onder de titel: de
   titel, het label "Arrangement" en de inclusies sluiten bovenaan op elkaar
   aan, de prijsrij dokt onderaan (`.grid-bottom { margin-top: auto }`) en het
   verschil in titellengte wordt opgevangen in de ruimte daartussen. Zelfde
   principe als de dealrij in de e-mails. */
.deal-card-v2--grid .deal-card-v2__pitch,
.deal-card-v2--grid .deal-card-v2__includes {
  flex: 0 0 auto;
}
.deal-card-v2--grid .deal-card-v2__body-row {
  flex: 1 0 auto;
}

/* ===== SIBLINGS BAR ===== */
.deal-card-v2__siblings-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36px;
  display: flex;
  align-items: center;
  padding: 0 var(--space-md);
  background: var(--color-background-secondary);
  border-top: 1px solid var(--color-border-light);
  font-size: 13px;
  z-index: 1;
}

/* List view: bar starts to the RIGHT of the image (image fills full card height) */
.deal-card-v2:not(.deal-card-v2--grid) .deal-card-v2__siblings-bar {
  left: 280px;
  justify-content: flex-end;
}

.deal-card-v2--wide:not(.deal-card-v2--grid) .deal-card-v2__siblings-bar {
  left: 560px;
}

.deal-card-v2--grid .deal-card-v2__siblings-bar {
  justify-content: flex-end;
}

.deal-card-v2--has-bar .deal-card-v2__content {
  padding-bottom: calc(var(--space-md) + 36px);
}

.deal-card-v2__siblings-link {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  font-weight: 600;
  color: var(--color-text-link);
  cursor: pointer;
  transition: color var(--transition-fast);
  /* Block-level so the entire bar's content area is one click target and
     the underline runs continuously through the prices (no flex gaps). */
  display: block;
  width: 100%;
  text-align: right;
  text-decoration: underline;
  text-underline-offset: 3px;
}
/* Hover: whole string (text + price) deepens to the brand hover orange. */
.deal-card-v2__siblings-link:hover,
.deal-card-v2__siblings-link:hover .deal-card-v2__siblings-price {
  color: var(--color-primary-hover);
}
.deal-card-v2__siblings-price {
  color: var(--color-text-primary);
  font-weight: 700;
  font-family: var(--font-heading);
}

/* German-only microcopy line below the price + CTA row. Full-width,
   left-aligned, small secondary-grey type. The card grows ~16 px
   taller when this line renders (German locale only). */
.deal-card-v2__max-discount {
  width: 100%;
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--color-text-secondary);
  text-align: left;
}
/* List view: span the full width of the white content area, below both
   columns, separated by a hairline. */
.deal-card-v2__max-discount--list {
  margin-top: var(--space-sm);
  padding-top: var(--space-sm);
  border-top: 1px solid var(--color-border-light);
}

/* Mobile: bump the deal title + includes copy, align price row
   on the BOTTOM edge of the CTA button, and grow the CTA ~10 %. */
@media (max-width: 800px) {
  .deal-card-v2__pitch { font-size: 19px; }
  .deal-card-v2__include { font-size: 15px; }
  /* NOTE: no .deal-card-v2__grid-price-row override here.
     The CSS Grid layout (see structural-rule note above)
     handles alignment identically on mobile and desktop. */
  .deal-card-v2__cta { padding: 11px 24px; }
}

/* Prijscommunicatie, schakelaar "Prijslabel": twee kolommen onder de foto, links de inhoud (75%) en rechts
   het zwarte prijslabel met de knop (25%); onderaan over de hele breedte de voetnoot. */
.pcl__cols { display: grid; grid-template-columns: minmax(0, 3fr) minmax(120px, 1fr); column-gap: 14px; flex: 1; }
/* Eén raster. De linkerkolom en het vak rechts zijn geen eigen vakken (display: contents): elk onderdeel krijgt
   zijn eigen rij en kolom. De knop en de voetnoot (sterretjestekst of los-boekenregel) staan altijd op de
   onderste rij, onderaan de kaart: links de tekst, rechts de knop. Eén rij rekt mee (1fr), zodat kaarten in
   dezelfde rij van de pagina even hoog kunnen zijn zonder dat de inhoud uit elkaar valt. */
.pcl__left, .pcl__right { display: contents; }
.pcl__left > * { grid-column: 1; min-width: 0; }
.pcl__divider { width: 100%; }
.pcl__package { margin-bottom: 6px; }
.pcl__for { display: block; }
/* Boven en Onder: op één regel achter "Arrangement"; de regel mag onder het begin van de rechterkolom doorlopen. */
.pcl__for--inline { display: inline; }
.pcl--pos-1 .pcl__package, .pcl--pos-3 .pcl__package { white-space: nowrap; }
.pcl .pcl-label { grid-column: 2; min-width: 0; }
.pcl .pcl__cta { grid-column: 2; align-self: end; margin-top: 12px; }
/* Prijslabel: de knop is zo breed als het label (de hele rechterkolom). */
.pcl:not(.pcl--block) .pcl__cta { width: 100%; box-sizing: border-box; padding-left: 8px; padding-right: 8px; text-align: center; justify-content: center; }
.pcl .pcl__foot { grid-column: 1; align-self: end; }
/* Een langere knoptekst (uitgelichte kaart: "Bekijk arrangement") past niet in de smalle kolom van het label: de knop
   is dan zo breed als zijn tekst en loopt naar links uit. */
.pcl.pcl--widecta:not(.pcl--block) .pcl__cta { width: max-content; min-width: 100%; justify-self: end; align-self: flex-end; white-space: nowrap; padding-left: 16px; padding-right: 16px; }
.pcl.pcl--widecta:not(.pcl--block) .pcl__foot { padding-right: 36px; }
.deal-card-v2:has(.pcl--pos-1) .deal-card-v2__rooms-sticker--photo { bottom: 64px; }

/* GEWONE VOLGORDE: hotel (1), lijn (2), dealtitel (3), inclusies (4), rij 5 rekt mee (de witruimte komt onder
   de laatste inclusie), knop en voetnoot (6). */
.pcl:not(.pcl--deal-first) .pcl__cols { grid-template-rows: auto auto auto auto 1fr auto; }
.pcl:not(.pcl--deal-first) .pcl__hotel { grid-row: 1; grid-column: 1 / -1; }
.pcl:not(.pcl--deal-first) .pcl__divider { grid-row: 2; grid-column: 1 / -1; }
.pcl:not(.pcl--deal-first) .pcl__pitch { grid-row: 3; grid-column: 1 / -1; margin-bottom: 13px; }
.pcl:not(.pcl--deal-first) .pcl__includes { grid-row: 4; align-self: start; }
.pcl:not(.pcl--deal-first) .pcl__foot, .pcl:not(.pcl--deal-first) .pcl__cta { grid-row: 6; }
/* Boven: het label rechts naast het hotel, grotendeels over de foto; de onderkant gelijk met de hotelrij. */
.pcl--pos-1:not(.pcl--deal-first) .pcl__hotel { grid-column: 1; }
/* Vaste plek: 52 px boven de bovenkant van het hotel, de plek bij een hotelnaam van één regel met sterren
   (onderkant gelijk met de hotelrij). Bij een naam van twee regels of zonder sterren verschuift het niet. */
.pcl--pos-1:not(.pcl--deal-first) .pcl-label { grid-row: 1; align-self: start; position: relative; z-index: 2; margin-top: -52px; }
.pcl--pos-1:not(.pcl--deal-first) .deal-card-v2__name-row { display: block; margin-bottom: 0; }
.pcl--pos-1:not(.pcl--deal-first) .deal-card-v2__name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; }
.pcl--pos-1:not(.pcl--deal-first) .deal-card-v2__stars { display: block; margin-top: 2px; min-height: 17px; }
.pcl__place { margin-top: 10px; }
/* MIDDEN (beide volgordes): het label staat op een vaste afstand onder de lijn boven de dealtitel (bij Dealtitel
   eerst: onder de bovenkant van de dealtitel): de plek waar de bovenkant van het label de onderkant van de derde
   titelregel raakt (3 x 23,4 px). Bij een titel van één of twee regels staat het dus op dezelfde plek, zodat de
   labels in een rij kaarten gelijk staan. Label en knop zijn één blok rechts (label boven, knop onderaan, minstens
   10 px ertussen) dat van de dealtitel tot en met de onderste rij loopt; is de linkerkolom korter, dan rekt de rij
   onder de inclusies (of onder de plaatsnaam) mee. */
.pcl--pos-2 .pcl__right { display: flex; flex-direction: column; justify-content: space-between; row-gap: 10px; grid-column: 2; min-width: 0; }
.pcl--pos-2:not(.pcl--deal-first) .pcl__right { grid-row: 3 / 7; padding-top: 78.2px; }
.pcl--pos-2 .pcl__cta { margin-top: 0; }
/* LABEL 2: boven op het label een zwarte kop van 26 px. De bovenrand loopt parallel aan de schuine bovenrand van
   het label (17,8 px verval over de breedte), de zijkanten staan loodrecht op de bovenste hoeken, die daar scherp
   zijn: samen één figuur. De kop loopt 20 px door achter het label en vult zo de wig boven die schuine rand; rechts
   volgt hij de schuine zijkant van het label. De tekst loopt mee met de helling. */
.pcl__label2 { display: flex; flex-direction: column; }
.pcl__label2-head {
  display: flex; align-items: center; justify-content: center; box-sizing: border-box; height: 46px; margin: 0 0 -20px; padding: 9px 0 11.2px;
  /* De vorm is een SVG-masker (ronde bovenhoeken, straal 4 px), zodat de kleur gewoon de achtergrondkleur is. */
  background: #141414; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 46' preserveAspectRatio='none'%3E%3Cpath d='M0 46V21.8Q0 17.8 3.96 17.21L116.04 0.59Q120 0 120 4V26L116.1 46Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 46' preserveAspectRatio='none'%3E%3Cpath d='M0 46V21.8Q0 17.8 3.96 17.21L116.04 0.59Q120 0 120 4V26L116.1 46Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
  color: #fff; font-family: var(--font-body, inherit); font-size: 12px; line-height: 1.2; font-weight: 600;
}
.pcl__label2-head span { display: flex; align-items: center; column-gap: 6px; white-space: nowrap; transform: rotate(-8.4deg); }
.pcl__label2-head svg { flex: none; width: 14px; }
/* Headerkleur bij Label 2: dezelfde kleuren als de kop van het Prijsblok. */
.pcl__label2-head--2 { background: #F4F1EC; color: #141414; }
.pcl__label2-head--3 { background: #E8F5E9; color: #141414; }
.pcl__label2-head--4 { background: #00B67A; color: #fff; }
.pcl__label2-head--5 { background: #00675F; color: #fff; }
.pcl__label2 :deep(.pcl-label) { position: relative; }
/* ONDER (beide volgordes): label en knop zijn samen één blok rechts onderaan (label, 10 px, knop), dat van de
   inclusies tot en met de onderste rij loopt. De kaart is zo laag als de hoogste van de twee kolommen: links de
   inhoud met 12 px tot de voetnoot, rechts het blok. Het blok kan dus omhoog schuiven tot de bovenkant van het
   label de onderkant van de regel "Arrangement voor ..." raakt; verder niet. In een rij kaarten staan label en knop
   gelijk, want het blok hangt aan de onderkant. */
/* PRIJSBLOK: de indeling van Midden, maar in plaats van het zwarte label een wit kader met ronde hoeken in de
   rechterkolom. De linkerrand van het kader ligt precies op twee derde van de inhoud (geen tussenruimte in het
   raster; de inclusies en de voetnoot houden zelf afstand). Bovenin een zwarte kop met het klokje en het aantal
   nachten, daaronder de prijs met voor hoeveel personen. De bovenkant lijnt uit met het woord "Arrangement".
   De knop staat los onder het kader, onderaan de kaart. */
.pcl--block .pcl__cols { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); column-gap: 0; }
/* Stickers van het hotel linksonder op de kaart (schakelaar "Sticker" op Kaart), even groot als op de foto. */
.pcl__discount { grid-column: 1; grid-row: 6; align-self: end; margin-top: 12px; padding-right: 12px; }
.pcl--block .pcl__includes, .pcl--block .pcl__foot { padding-right: 12px; }
/* Uitzondering voor de brede uitgelichte kaart (prop `pc-note`): het blok is de helft van de kaart en rechts van de
   prijs staat een handgeschreven aanbeveling (Caveat, zoals de gastquote in de mails), gecentreerd: kort, lang, kort. */
.pcl--block.pcl--note .pcl__cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.pcl--note .pcl__block { display: grid; grid-template-columns: auto minmax(0, 1fr); }
.pcl--note .pcl__block-head { grid-column: 1 / -1; }
.pcl.pcl--note .pcl__block .pcl-label { grid-column: 1; grid-row: 2; }
.pcl.pcl--note .pcl__block .pcl__note { grid-column: 2; grid-row: 2; }
.pcl__note { align-self: center; justify-self: center; display: flex; flex-direction: column; align-items: center; margin: 0; padding: 6px 0 8px; font-family: 'Caveat', cursive; font-size: 21px; line-height: 1.02; font-weight: 600; text-align: center; color: #6B6B6B; transform: rotate(-4deg); white-space: nowrap; position: relative; }
/* Handgetrokken cirkel om de tekst: een open lijn die net niet aansluit. */
/* Schakelaar "Fun": tekeningetje linksonder in de linkerkolom en het pijltje ernaartoe (potloodgrijs). */
.pcl__cols--fun { position: relative; }
.pcl__fun { position: absolute; left: 0; bottom: 0; width: 84px; height: 64px; color: #A3A3A3; transform: rotate(-3deg); pointer-events: none; }
.pcl__note--plain.pcl__note--arrow span:nth-last-child(2) { margin-top: 0; font-size: 16px; font-weight: 600; }
.pcl__note--plain.pcl__note--arrow span:last-child { margin-top: 4px; font-size: 14px; font-weight: 500; }
.pcl__note--plain { position: absolute; margin: 0; color: #6B6B6B; z-index: 1; }
.pcl__fun-arrow.pcl__note-line { color: #6B6B6B; }
.pcl__spot { position: absolute; z-index: 1; pointer-events: none; }
/* Ronde sticker: 10 graden naar links gekanteld, woorden nooit afgebroken; zwart of beige, met een icoontje boven de tekst. */
.pcl__spot-round { display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 50%; background: #141414; color: #fff; font-family: 'ResotYc', var(--font-heading); font-weight: 400; line-height: 1.1; letter-spacing: 0.6px; text-transform: uppercase; text-align: center; white-space: nowrap; transform: rotate(-10deg); }
.pcl__spot-icon { margin-bottom: 4px; }
.pcl__spot-round--beige { background: #F4F1EC; color: #141414; }
/* Schaarste of social proof: een badge met zwarte tekst en een icoontje, een fractie scheef geplakt. */
.pcl__spot-badge { display: inline-flex; align-items: center; gap: 8px; padding: 9px 13px 9px 10px; border-radius: 8px; background: #F4F1EC; color: #141414; font-size: 14px; font-weight: 600; line-height: 1.22; transform: rotate(-2deg); }
.pcl__spot-badge svg { flex: none; }
.pcl__fun--right { right: auto; bottom: auto; transform: none; }
.pcl__fun-arrow { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; color: #A3A3A3; pointer-events: none; }
.pcl__note--arrow { align-self: start; margin-top: 14px; padding: 0; font-size: 16px; line-height: 1.05; }
.pcl__note--arrow span:nth-last-child(-n+2) { margin-top: 0; font-size: 14px; font-weight: 500; }
.pcl__note--arrow span:nth-last-child(2) { margin-top: 4px; }
.pcl__note-arrow { position: absolute; right: calc(100% - 14px); top: 15px; width: 44px; height: 26px; overflow: visible; pointer-events: none; }
.pcl__note--to-total .pcl__note-arrow { top: 41px; right: calc(100% + 2px); }
.pcl__note-ring { position: absolute; inset: -14px -20px -17px -29px; width: calc(100% + 49px); height: calc(100% + 31px); transform: rotate(-3deg); overflow: visible; pointer-events: none; }
.pcl--note .pcl__block { container-type: inline-size; }
@container (max-width: 250px) { .pcl__note { font-size: 19px; } .pcl__note span:last-child { font-size: 16px; } }
.pcl__note span:last-child { margin-top: 3px; font-size: 18px; font-weight: 500; }
.pcl--tone-3 .pcl__note, .pcl--tone-4 .pcl__note, .pcl--tone-5 .pcl__note { color: #fff; }
@media (max-width: 480px) { .pcl__note { font-size: 19px; padding-left: 0; } .pcl__note span:last-child { font-size: 16px; } }
/* De bovenkant van het blok ligt gelijk met de bovenste inclusie; de knop staat los daarvan onderaan de kaart
   (minstens 10 px onder het blok). */
.pcl--block.pcl--pos-2:not(.pcl--deal-first) .pcl__right { grid-row: 4 / 7; padding-top: 2px; justify-content: space-between; row-gap: 10px; }
/* Het titeltje "Arrangement" vervalt: de vinkjes beginnen direct onder de dealtitel. Een inclusie wordt niet
   afgekort maar loopt door op een volgende regel; het vinkje blijft bij de eerste regel staan. */
/* Prijsblok met Dealtitel eerst: dealtitel, inclusies, lijn, hotel; het blok begint gelijk met de bovenste
   inclusie en de knop staat onderaan. Geen eyebrow (het woord "Arrangement" vervalt ook hier); lijn en hotel
   staan in de linkerkolom en houden afstand tot het blok. */
/* Rijen: eyebrow (1, verborgen), dealtitel (2), lijn over de hele breedte (3), inclusies (4), kortingssticker (5),
   hotel (6). Het blok met de knop loopt rechts van rij 4 t/m 6: de bovenkant gelijk met de eerste inclusie, de knop
   onderaan gelijk met de plaatsnaam. Is de kaart hoger dan nodig (buren in de rij zijn hoger), dan komt de extra
   ruimte onder de dealtitel: alleen zo staan de lijnen en de prijsblokken van een rij op één lijn. */
.pcl.pcl--block.pcl--pos-2.pcl--deal-first .pcl__right { grid-row: 4 / 7; margin-top: 0; padding-top: 2px; justify-content: space-between; row-gap: 10px; }
/* De inclusies hangen aan de dealtitel; extra hoogte komt tussen de inclusies en het hotel (rij 5). Geen lijn. */
.pcl.pcl--block.pcl--deal-first .pcl__cols { grid-template-rows: auto auto auto auto 1fr auto; }
.pcl.pcl--block.pcl--deal-first .pcl__pitch { align-self: start; margin-bottom: 12px; }
.pcl.pcl--block.pcl--deal-first .pcl__eyebrow { display: none; }
.pcl.pcl--block.pcl--deal-first .pcl__divider { display: none; }
.pcl.pcl--block.pcl--deal-first .pcl__includes { grid-row: 4; }
.pcl.pcl--block.pcl--deal-first .pcl__discount { grid-row: 5; margin-top: 10px; }
.pcl.pcl--block.pcl--deal-first .pcl__hotel { grid-row: 6; grid-column: 1; align-self: end; padding-right: 12px; margin-top: 16px; }
.pcl.pcl--block.pcl--deal-first .pcl__hotel .deal-card-v2__meta { margin-bottom: 0; }
/* De hotelnaam mag afbreken (de kolom is smal); de sterren staan eronder. */
.pcl--block.pcl--deal-first .deal-card-v2__name-row { display: block; }
.pcl--block.pcl--deal-first .deal-card-v2__name { display: block; white-space: normal; }
/* De knop is zo breed als het blok. */
.pcl--block .pcl__cta { align-self: stretch; padding-left: 8px; padding-right: 8px; }
.pcl--block .deal-card-v2__include { align-items: flex-start; line-height: 1.35; }
.pcl--block .deal-card-v2__include-text { white-space: normal; overflow: visible; text-overflow: clip; }
.pcl--block .deal-card-v2__check { flex: none; }
.pcl__block { border-radius: 8px; overflow: hidden; background: var(--color-background-secondary, #FBFAF8); }
/* Schakelaar "Blokkleur" op Wit: wit blok met een lijntje. Schakelaar "Headerkleur": zwart (standaard), oranje of beige. */
.pcl--tone-1 .pcl__block { background: #fff; border: 1px solid var(--color-border, #E5E5E5); }
.pcl--tone-2 .pcl__block { background: #E8F5E9; }
.pcl--tone-3 .pcl__block { background: #00B67A; }
.pcl--tone-4 .pcl__block { background: #00675F; }
.pcl--tone-5 .pcl__block { background: #141414; }
.pcl--head-3 .pcl__block-head { background: #E8F5E9; color: #141414; }
.pcl--head-3.pcl--tone-2 .pcl__block-head { border-bottom: 1px solid #CFE6D2; }
.pcl--head-2 .pcl__block-head { background: #F4F1EC; color: #141414; }
.pcl--head-4 .pcl__block-head { background: #00B67A; color: #fff; }
.pcl--head-5 .pcl__block-head { background: #00675F; color: #fff; }
/* Schakelaar "Arr.": de kleur van het titeltje "Arrangement" (standaard oranje). */
.pc-arr-1 .deal-card-v2__package-label, .pc-arr-1 .pcl__eyebrow { color: #00675F; }
.pc-arr-2 .deal-card-v2__package-label, .pc-arr-2 .pcl__eyebrow { color: #141414; }
.pcl--head-2.pcl--tone-0 .pcl__block-head { border-bottom: 1px solid #E7E2D9; }
.pcl__block-head { background: var(--color-background-secondary, #FBFAF8); color: #141414; }
.pcl__block-head { display: flex; align-items: center; justify-content: center; column-gap: 5px; margin: 0; padding: 7px 10px; background: #141414; color: #fff; font-size: 11.5px; line-height: 1.25; font-weight: 600; white-space: nowrap; }
/* Het aantal nachten staat in de kop van het blok en het aantal personen bij de prijs. */
.pcl--block .pcl__for { display: none; }
.pcl--pos-3 .pcl__right { display: flex; flex-direction: column; justify-content: flex-end; row-gap: 10px; grid-column: 2; min-width: 0; padding-top: 4px; }
/* Gewone volgorde: het label mag de onderkant van de oranje regel raken, niet erboven uitkomen (regel 19 px). */
.pcl--pos-3:not(.pcl--deal-first) .pcl__right { grid-row: 4 / 7; padding-top: 20px; }
.pcl--pos-3 .pcl__cta { margin-top: 0; }

/* Compact bij Boven: het label staat op de foto, dus de inclusies lopen over de hele breedte naast elkaar. */
.pcl--pos-1.pcl--compact .pcl__includes { grid-column: 1 / -1; }

/* DEALTITEL EERST (alleen met prijslabel): eyebrow (1), dealtitel (2), inclusies (3), lijn (4), hotel (5), rij 6
   rekt mee (de witruimte komt onder de plaatsnaam), knop en voetnoot (7). */
.pcl--deal-first .pcl__cols { grid-template-rows: auto auto auto auto auto 1fr auto; }
.pcl--deal-first .pcl__eyebrow { grid-row: 1; grid-column: 1 / -1; }
.pcl--deal-first .pcl__pitch { grid-row: 2; grid-column: 1 / -1; margin-top: 0; margin-bottom: 10px; }
.pcl--deal-first .pcl__includes { grid-row: 3; align-self: start; }
.pcl--deal-first .pcl__divider { grid-row: 4; grid-column: 1 / -1; margin: 12px 0; }
.pcl--deal-first .pcl__hotel { grid-row: 5; grid-column: 1 / -1; }
.pcl--deal-first .pcl__foot, .pcl--deal-first .pcl__cta { grid-row: 7; }
/* Boven: de rechteronderhoek van het label gelijk met de onderkant van de eyebrow (die heeft 6 px marge eronder).
   De eyebrow staat dan naast het label, dus alleen in de linkerkolom en op twee regels: "Arrangement" en
   eronder "2 nachten, 2 personen". */
.pcl--deal-first.pcl--pos-1 .pcl-label { grid-row: 1; align-self: end; position: relative; z-index: 2; margin-top: -90px; margin-bottom: 6px; }
.pcl--deal-first.pcl--pos-1 .pcl__eyebrow { grid-column: 1; }
.pcl--deal-first.pcl--pos-2 .pcl__right { grid-row: 2 / 8; padding-top: 70.2px; }
/* Het label kan tot voorbij de inclusies reiken, dus de lijn en het hotel staan alleen in de linkerkolom. */
.pcl--deal-first.pcl--pos-2 .pcl__divider, .pcl--deal-first.pcl--pos-2 .pcl__hotel { grid-column: 1; }
/* Onder: lijn en hotel alleen in de linkerkolom; het label hangt op een vaste afstand boven de knop. De
   sterren staan onder de hotelnaam en de naam mag afbreken, want naast het label is weinig ruimte. */
.pcl--deal-first.pcl--pos-3 .pcl__right { grid-row: 3 / 8; }
.pcl--deal-first.pcl--pos-3 .pcl__divider, .pcl--deal-first.pcl--pos-3 .pcl__hotel { grid-column: 1; }
.pcl--deal-first.pcl--pos-3 .deal-card-v2__name-row { display: block; }
.pcl--deal-first.pcl--pos-3 .deal-card-v2__name { display: block; white-space: normal; }
.pcl--deal-first.pcl--pos-3 .deal-card-v2__stars { display: block; margin-top: 2px; }
/* Boven en Midden zonder tekst linksonder (variant 1, D): de knop mag naast het hotel staan (lagere kaart); is de
   kaart hoger, dan zakt hij mee naar de onderkant. */
.pcl--deal-first.pcl--nofoot.pcl--pos-1 .pcl__cta, .pcl--deal-first.pcl--nofoot.pcl--pos-2 .pcl__cta { grid-row: 5 / 8; margin-top: 0; }
.pcl--deal-first.pcl--nofoot.pcl--pos-1 .pcl__hotel, .pcl--deal-first.pcl--nofoot.pcl--pos-2 .pcl__hotel { grid-column: 1; }
/* Label met Dealtitel 1st: geen lijn tussen inclusies en hotel; het hotel staat onderaan (de rij erboven rekt mee). */
.pcl.pcl--deal-first:not(.pcl--block) .pcl__cols { grid-template-rows: auto auto auto 1fr auto auto auto; }
.pcl.pcl--deal-first:not(.pcl--block) .pcl__divider { display: none; }
.pcl.pcl--deal-first:not(.pcl--block) .pcl__hotel { align-self: end; margin-top: 16px; }

/* Gewone kaart van een variant (niet "Huidig"): een derde minder ruimte tussen de dealtitel en "Arrangement". */
.pcc-var .deal-card-v2__pitch { margin-bottom: 3px; }

/* Compact: het enige verschil is dat de inclusies naast elkaar staan, elk met een eigen vinkje. */
.pcl__inline-includes { margin: 0; font-size: 13px; line-height: 1.7; color: var(--color-text-secondary); }
.pcl__inline-includes .deal-card-v2__check { margin-right: 8px; }
/* Elke inclusie met een eigen vinkje; een inclusie breekt niet af, de regel wel tussen twee inclusies. */
.pcl__inline-item { display: inline-block; white-space: nowrap; margin-right: 12px; }
/* Altijd twee regels hoog, zodat een voetnoot van één regel de knoppen in de rij niet verschuift. */
.pcl__foot { margin: 12px 0 0; min-height: 2.8em; font-size: 11px; line-height: 1.4; color: #8A8A8A; }
.pcl__foot--ref { font-size: 13px; color: #555; }
/* Sterretjestekst: de tweede regel springt in tot onder de tekst, het sterretje hangt ervoor. */
.pcl .pcl__foot--star { padding-left: 8px; text-indent: -8px; }
/* Variant 2 (H, los boeken): de regel is één regel hoog, onderaan gelijk met de knop. */
.pcl--ref .pcl__foot { min-height: 0; }
.pcl__foot-was { color: var(--color-error); text-decoration: line-through; }
/* De eyebrow boven de dealtitel: de vormgeving van het oranje titeltje "Arrangement" van de gewone kaart. */
.pcl__eyebrow { margin: 0 0 6px; font-family: var(--font-heading); font-size: 13px; line-height: 1.3; font-weight: 600; color: var(--color-primary, #FB862C); }
.pcl__foot-good { color: var(--color-discount, #27C88D); }
/* Schakelaar "Dealtitel eerst" op de gewone kaart (zonder prijslabel): eyebrow, dealtitel, inclusies, lijn,
   hotel, prijs. De omhullende kolommen vervallen (display: contents), zodat de volgorde met `order` te zetten is. */
.pcc--deal-first .deal-card-v2__body-row, .pcc--deal-first .deal-card-v2__main-col { display: contents; }
.pcc--deal-first .pcl__eyebrow { order: 1; }
.pcc--deal-first .deal-card-v2__pitch { order: 2; margin-top: 0; margin-bottom: 12px; }
.pcc--deal-first .deal-card-v2__includes { order: 3; }
.pcc--deal-first .deal-card-v2__divider { order: 4; margin: 12px 0; }
.pcc--deal-first .deal-card-v2__hotel-info { order: 5; margin-bottom: 12px; }
.pcc--deal-first .deal-card-v2__grid-bottom { order: 6; }
</style>
