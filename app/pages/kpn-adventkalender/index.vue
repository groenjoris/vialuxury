<template>
  <div class="kpn-leeg">
    <h1>KPN adventkalender opvolgflow</h1>
    <p>Deze flow is nog niet uitgewerkt.</p>
    <NuxtLink to="/">Terug naar het startscherm</NuxtLink>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'KPN adventkalender opvolgflow' })
definePageMeta({ layout: false })
</script>

<style scoped>
.kpn-leeg {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  background: var(--color-background, #fafafa);
  font-family: var(--font-body);
  color: var(--color-text-primary);
  text-align: center;
}

.kpn-leeg h1 {
  font-family: var(--font-heading);
  font-size: 32px;
  margin: 0;
}

.kpn-leeg p {
  margin: 0;
  color: var(--color-text-secondary);
}
</style>
