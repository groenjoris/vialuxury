<script setup lang="ts">
// /kpn-adventkalender opent de eerste mail van de flow.
import emails from '~/data/kpn-emails.json'

const first = emails[0]?.slug
if (first) await navigateTo(`/kpn-adventkalender/${first}`, { redirectCode: 302 })
</script>

<template>
  <div />
</template>

<style scoped>
/* De pagina stuurt direct door naar de eerste mail; er valt niets te tonen. */
div { display: none; }
</style>
