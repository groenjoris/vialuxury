<template>
  <div class="start-screen">
    <div class="start-screen__inner">
      <img src="/images/logo-vialuxury.svg" alt="ViaLuxury" class="start-screen__logo" />

      <h1 class="start-screen__title">ViaLuxury Prototype</h1>

      <!-- E-mailmarketing — concepten (artist impression, alleen desktop en light mode).
           CRM-mails: de geautomatiseerde mails, preview /crm/<slug> met links een paneel met alle mails.
           Commerciële mails: nieuwsbrieven en acties, preview /commercieel met tien plekken. -->
      <section class="start-section">
        <h2 class="start-section__title">E-mailmarketing</h2>
        <p class="start-section__lead">
          Concept voor geautomatiseerde en commerciële e-mails (desktop, light mode)
        </p>
        <div class="start-section__buttons">
          <NuxtLink class="start-btn" to="/crm/crm-winkelmandje">CRM-mails</NuxtLink>
          <NuxtLink class="start-btn" to="/commercieel">Commerciële mails</NuxtLink>
          <!-- De uitgewerkte automationmails voor Klaviyo (slug = de Klaviyo-naam). -->
          <NuxtLink class="start-btn" to="/automation/v01_tf021_fl011_nl-NL_1_abandoned_cart">Automations</NuxtLink>
          <!-- De herhaalboekingflow (fl010) heeft een eigen omgeving. -->
          <NuxtLink class="start-btn" to="/repeat-booking/v01_tf010_fl010_nl-NL_1_repeatbooking_short_review">Repeated booking</NuxtLink>
          <!-- De opvolgmails na de KPN Attentkalender (briefing 14-12-2026). -->
          <NuxtLink class="start-btn" to="/kpn-adventkalender/kpn-advent-n1-cadeau-staat-klaar">KPN adventkalender opvolgflow</NuxtLink>
        </div>
      </section>

    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'ViaLuxury Prototype',
})
definePageMeta({ layout: false })
</script>

<style scoped>
.start-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background, #fafafa);
  padding: var(--space-xl);
}

.start-screen__inner {
  width: 100%;
  max-width: 480px;
  text-align: center;
}

.start-screen__logo {
  width: 200px;
  height: auto;
  margin: 0 auto var(--space-xl);
  display: block;
}

.start-screen__title {
  font-family: var(--font-heading);
  font-size: 40px;
  font-weight: 700;
  margin: 0 0 var(--space-xs);
  color: var(--color-text-primary);
  line-height: 1.1;
}

.start-screen__subtitle {
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 var(--space-lg);
  color: var(--color-text-primary);
}

.start-screen__contact {
  margin: 0 0 var(--space-xl);
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.start-screen__contact-line {
  margin: 0;
}

.start-screen__contact-line strong {
  color: var(--color-text-primary);
  font-weight: 600;
}

.start-section {
  margin-bottom: var(--space-xl);
  padding: var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: #fff;
}

.start-section__title {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 var(--space-md);
  color: var(--color-text-primary);
}

/* Lead line under the section title. */
.start-section__lead {
  margin: 0 0 var(--space-md);
  font-size: 14px;
  color: var(--color-text-secondary);
  text-align: left;
}

.start-section__buttons {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}


.start-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  background: #fff;
  color: var(--color-text-primary);
  border: 1.5px solid var(--color-border);
  transition: border-color var(--transition-fast), color var(--transition-fast);
  cursor: pointer;
}

.start-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* Orange primary variant — used on the "Hotel First" homepage button
   to signal it as the production-bound CTA. */
.start-btn--primary {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
  font-weight: 700;
}

.start-btn--primary:hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
  color: #fff;
}

</style>
