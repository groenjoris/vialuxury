<script setup lang="ts">
// Prijscommunicatie, schakelaar "Fun" op de homepage: een handgeschetst tekeningetje bij één van de inclusies
// van een dealkaart. Alles is één dunne potloodlijn (geen vlakken), zodat het leest als een krabbel in de kantlijn.
defineProps<{ kind: string }>()
</script>

<template>
  <svg class="pcfun" viewBox="0 0 84 64" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- Ontbijt: een vette croissant met een wolkje warmte. -->
    <g v-if="kind === 'croissant'">
      <path d="M12 48 C7 31 22 15 42 15 C62 15 77 31 72 48 C66 46 62 41 60 44 C54 32 30 32 24 44 C22 41 18 46 12 48 Z" />
      <path d="M30 18 L32 35 M42 15 L42 33 M54 18 L52 35" />
      <path d="M20 29 L25 40 M64 29 L59 40" />
      <path d="M34 9 q-3 -3 0 -6 M42 8 q3 -3 0 -6 M50 9 q-3 -3 0 -6" />
    </g>
    <!-- Chic ontbijt: een toastje met een berg kaviaar en een glas champagne. -->
    <g v-else-if="kind === 'toast'">
      <rect x="11" y="44" width="38" height="7" rx="2.5" />
      <circle cx="20" cy="41" r="2.1" />
      <circle cx="25" cy="41" r="2.1" />
      <circle cx="30" cy="41" r="2.1" />
      <circle cx="35" cy="41" r="2.1" />
      <circle cx="40" cy="41" r="2.1" />
      <circle cx="22.5" cy="37" r="2.1" />
      <circle cx="27.5" cy="37" r="2.1" />
      <circle cx="32.5" cy="37" r="2.1" />
      <circle cx="37.5" cy="37" r="2.1" />
      <circle cx="25" cy="33" r="2.1" />
      <circle cx="30" cy="33" r="2.1" />
      <circle cx="35" cy="33" r="2.1" />
      <circle cx="30" cy="29" r="2.1" />
      <path d="M4 56 H56" />
      <path d="M60 12 C58 30 62 37 66 37 C70 37 74 30 72 12 Z" />
      <path d="M66 37 V55 M59 55 H73 M60.3 21 H71.7" />
      <circle cx="65" cy="28" r="1" /><circle cx="68" cy="24.500" r="1" /><circle cx="66" cy="7" r="1.2" /><circle cx="70" cy="3" r="1" />
      <path d="M16 30 l-3 -4 M44 30 l3 -4" />
    </g>
    <!-- Stevig ontbijt: een wankele sandwich van twaalf boterhammen hoog, met een prikker erin. -->
    <g v-else-if="kind === 'sandwich'">
      <rect x="27" y="54.0" width="28" height="3" rx="1.5" />
      <rect x="28" y="49.8" width="28" height="3" rx="1.5" />
      <path d="M25 49.2 q2 -2 4 0 M55 49.2 q2 -2 4 0" />
      <rect x="26" y="45.6" width="28" height="3" rx="1.5" />
      <rect x="27" y="41.4" width="28" height="3" rx="1.5" />
      <rect x="29" y="37.2" width="28" height="3" rx="1.5" />
      <path d="M26 36.6 q2 -2 4 0 M56 36.6 q2 -2 4 0" />
      <rect x="28" y="33.0" width="28" height="3" rx="1.5" />
      <rect x="30" y="28.8" width="28" height="3" rx="1.5" />
      <rect x="29" y="24.6" width="28" height="3" rx="1.5" />
      <path d="M26 24.0 q2 -2 4 0 M56 24.0 q2 -2 4 0" />
      <rect x="31" y="20.4" width="28" height="3" rx="1.5" />
      <rect x="30" y="16.2" width="28" height="3" rx="1.5" />
      <rect x="32" y="12.0" width="28" height="3" rx="1.5" />
      <path d="M29 11.4 q2 -2 4 0 M59 11.4 q2 -2 4 0" />
      <rect x="31" y="7.8" width="28" height="3" rx="1.5" />
      <path d="M45 7.500 L47 1" />
      <circle cx="46" cy="4.500" r="2" />
      <path d="M16 59 H68" />
      <path d="M66 18 q3 3 0 6 M70 14 q4 5 0 10 M20 34 q-3 3 0 6" />
    </g>
    <!-- Diner of gerecht: een chique ober met een cloche op zijn hand. -->
    <g v-else-if="kind === 'ober'">
      <circle cx="22" cy="14" r="6.5" />
      <path d="M19 15 q3 3 6 0" />
      <path d="M18 8 q4 -4 9 -1" />
      <path d="M18 23 l8 4 v-4 l-8 4 z" />
      <path d="M22 27 V46 M22 46 L16 61 M22 46 L28 61 M13 61 h5 M26 61 h5" />
      <path d="M22 30 L38 33 L43 27" />
      <path d="M22 30 L12 36 L16 44" />
      <path d="M36 27 H78" />
      <path d="M41 27 C41 11 73 11 73 27" />
      <circle cx="57" cy="12" r="2.2" />
      <path d="M48 20 q3 -5 9 -6" />
      <path d="M52 5 q-2 -2 0 -4 M62 5 q2 -2 0 -4" />
    </g>
    <!-- Valetparking: een gewone autosleutel (rechthoekige greep met een lusje bovenaan, een staafje met inkepingen) met een autootje als sleutelhanger. -->
    <g v-else-if="kind === 'keys'">
      <g transform="translate(48 30) rotate(-55)">
        <circle cx="0" cy="-27.5" r="3.2" />
        <rect x="-9" y="-24" width="18" height="22" rx="4" />
        <circle cx="0" cy="-15" r="3" />
        <path d="M-4 -8 H4" />
        <path d="M-3 -2 V24 L0 28 L3 24 V20 L5.5 18 L3 16 V12 L5.5 10 L3 8 V-2" />
        <path d="M0 2 V22" />
      </g>
      <path d="M24 16 L16 40" />
      <path d="M3 56 C3 51 5 50 9 50 L12 43 H23 L27 50 C31 50 32 52 32 56 Z" />
      <circle cx="10" cy="57" r="3" />
      <circle cx="25" cy="57" r="3" />
      <path d="M14 49 L15.5 45.5 H20.5 L22.5 49 Z" />
      <path d="M60 14 l4 -5 M66 22 h7 M52 8 v-6" />
    </g>
    <!-- Zwembad en wellness: iemand die in het water plonst. -->
    <g v-else-if="kind === 'plons'">
      <circle cx="42" cy="27" r="7.5" />
      <path d="M35 24 C37 17 47 17 49 24" />
      <path d="M39 29 q3 3 6 0" />
      <path d="M33 40 C28 32 26 23 24 14 M51 40 C56 32 58 23 60 14" />
      <path d="M21 12 l3 2 l1 -3 M63 12 l-3 2 l-1 -3" />
      <path d="M4 44 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
      <path d="M10 54 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0" />
      <path d="M14 30 l-2 5 M70 30 l2 5 M9 20 l-1 4 M75 20 l1 4 M18 20 l-1 3" />
    </g>
    <!-- Bitterballen, met een prikker en een potje mosterd. -->
    <g v-else-if="kind === 'bitterbal'">
      <circle cx="24" cy="44" r="10.5" />
      <circle cx="47" cy="44" r="10.5" />
      <circle cx="35" cy="27" r="10.5" />
      <path d="M35 27 L44 5 M44 5 l11 3 l-9 6" />
      <path d="M20 41 l2 1 M27 48 l2 -1 M30 24 l2 1 M39 31 l2 -1 M44 40 l2 1 M51 48 l2 -1 M19 49 l1 -2 M49 39 l1 -2 M33 21 l1 -2" />
      <path d="M64 40 h14 l-2 15 h-10 z" />
      <path d="M66 44 q5 3 10 0" />
      <path d="M10 58 H82" />
    </g>
    <!-- Safaripark: een tijger. -->
    <g v-else-if="kind === 'tijger'">
      <circle cx="42" cy="35" r="21" />
      <path d="M25 23 C20 11 31 8 34 16 M59 23 C64 11 53 8 50 16" />
      <path d="M42 14 v8 M36 15 l1 6 M48 15 l-1 6" />
      <path d="M21 32 l8 2 M22 41 l7 -1 M63 32 l-8 2 M62 41 l-7 -1" />
      <circle cx="35" cy="31" r="1.9" fill="currentColor" />
      <circle cx="49" cy="31" r="1.9" fill="currentColor" />
      <path d="M38.5 38 h7 l-3.5 4 z" />
      <path d="M42 42 q-4 6 -9 1 M42 42 q4 6 9 1" />
      <path d="M30 44 l-12 2 M30 47 l-11 5 M54 44 l12 2 M54 47 l11 5" />
    </g>
    <!-- Parkeren: een autootje dat komt aanrijden. -->
    <g v-else-if="kind === 'auto'">
      <path d="M12 46 C10 39 14 36 22 36 L28 25 C30 22 32 21 36 21 H52 C56 21 58 23 60 27 L65 36 C74 36 78 40 76 46" />
      <path d="M34 46 H52 M12 46 h6 M68 46 h8" />
      <circle cx="26" cy="47" r="7" />
      <circle cx="60" cy="47" r="7" />
      <circle cx="26" cy="47" r="1.5" />
      <circle cx="60" cy="47" r="1.5" />
      <path d="M31 35 L35 26 H43 V35 Z M47 26 H54 L59 35 H47 Z" />
      <path d="M2 32 h7 M0 39 h6 M3 46 h4" />
      <path d="M70 6 h10 v12 h-10 z M73 15 v-6 h2.5 a1.7 1.7 0 0 1 0 3.4 h-2.5" />
      <path d="M75 18 v8" />
    </g>
    <!-- Late check-out of early check-in: iemand die nog lekker ligt te maffen. -->
    <g v-else-if="kind === 'wekker'">
      <path d="M7 20 V58 M7 46 H78 V58" />
      <path d="M11 44 C10 36 14 34 20 34 C27 34 30 37 29 44" />
      <circle cx="23" cy="29" r="7" />
      <path d="M19 29 q2 2 4 0 M24.5 29 q2 2 4 0" />
      <path d="M21 33 q2.5 2 5 0" />
      <path d="M17 24 q5 -6 12 -1" />
      <path d="M31 44 C33 31 48 28 58 33 C68 30 76 36 78 46" />
      <path d="M40 37 q6 -3 12 0" />
      <path d="M38 22 h6 l-6 7 h6 M50 12 h7 l-7 8 h7 M63 3 h8 l-8 9 h8" />
    </g>
    <!-- Champagne, wijn of een drankje: twee glazen die klinken. -->
    <g v-else-if="kind === 'proost'">
      <path d="M22 13 L36 17 L33 37 C31 44 21 42 21 35 Z" />
      <path d="M27 41 L24 56 M17 54 l13 4" />
      <path d="M23 26 L34 29" />
      <path d="M62 13 L48 17 L51 37 C53 44 63 42 63 35 Z" />
      <path d="M57 41 L60 56 M54 58 l13 -4" />
      <path d="M61 26 L50 29" />
      <path d="M42 10 v-6 M37 12 l-4 -4 M47 12 l4 -4" />
      <circle cx="28" cy="34" r="1.2" />
      <circle cx="56" cy="33" r="1.2" />
      <circle cx="30" cy="21" r="1" />
      <circle cx="55" cy="21" r="1" />
    </g>
    <!-- Kaasplank: een punt kaas met gaten. -->
    <g v-else-if="kind === 'kaas'">
      <path d="M10 42 L58 20 L74 42 Z" />
      <path d="M10 42 V54 H74 V42" />
      <circle cx="40" cy="36" r="3.5" />
      <circle cx="56" cy="33" r="2.2" />
      <circle cx="27" cy="48" r="2.4" />
      <circle cx="60" cy="48" r="3" />
      <path d="M44 54 a4 4 0 0 1 8 0" />
      <path d="M66 14 l4 -5 M72 20 h6 M60 10 v-6" />
    </g>
    <!-- Cruise of rondvaart: een bootje. -->
    <g v-else-if="kind === 'boot'">
      <path d="M10 40 H74 L66 53 H20 Z" />
      <path d="M24 40 V29 H58 V40" />
      <path d="M30 33 h5 v4 h-5 z M39 33 h5 v4 h-5 z M48 33 h5 v4 h-5 z" />
      <path d="M44 29 V20 h7 v9" />
      <path d="M52 15 q3 -4 7 -2 q3 -5 8 -2" />
      <path d="M66 40 V26 l10 5 l-10 4" />
      <path d="M4 60 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
    </g>
    <!-- Aan zee of aan het strand: parasol, zon en golfjes. -->
    <g v-else-if="kind === 'strand'">
      <circle cx="66" cy="15" r="7" />
      <path d="M66 3 v3 M66 24 v3 M54 15 h3 M75 15 h3 M57.5 6.5 l2 2 M72.5 21.5 l2 2 M74.5 6.5 l-2 2 M57.5 23.5 l2 -2" />
      <path d="M10 36 C16 15 44 13 52 32 Z" />
      <path d="M22 34 C24 24 28 19 32 17 M40 33 C38 24 35 19 32 17" />
      <path d="M32 17 L37 56" />
      <path d="M4 58 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
      <path d="M46 50 h16 l3 4 h-22 z" />
    </g>
  </svg>
</template>

<style scoped>
.pcfun { display: block; width: 100%; height: 100%; overflow: visible; }
</style>
