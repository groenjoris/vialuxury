<script setup lang="ts">
// Prijscommunicatie: de kassabon van de varianten (niet voor "Huidig"). Dezelfde rekensom als onder de kalender
// van de dealpagina (PrijscommunicatiePriceCalc), met per regel het aantal, het kamertype en de annuleringskeuze.
defineProps<{
  rows: { key: string; quantity: number; roomName: string; flexible: boolean; price: number; priceWas: number }[]
  nights: number
}>()
</script>

<template>
  <PrijscommunicatiePriceCalc title="Details" rooms smallprint :rows="rows" :nights="nights" />
</template>
