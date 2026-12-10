<script setup lang="ts">
// Zet instellingen van Prijscommunicatie vast voor alles in dit blok (zie usePrijscommunicatieVariant):
// de kaarten erin volgen deze waarden in plaats van de schakelaars. Gebruikt op "Gekozen varianten",
// waar Plain en Label naast elkaar staan.
import { PC_PRESET_KEY } from '~/composables-prijscommunicatie/usePrijscommunicatieVariant'

const props = defineProps<{ settings: Record<string, unknown> }>()
// Als ref, zodat de kaarten ook volgen als dit blok andere instellingen krijgt.
provide(PC_PRESET_KEY, toRef(props, 'settings'))
</script>

<template>
  <slot />
</template>
