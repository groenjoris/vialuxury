<template>
  <button
    class="day-cell"
    :class="{
      'day-cell--sold-out': isSoldOut && !isPast,
      'day-cell--selected': isCheckIn,
      'day-cell--checkout': isCheckOut,
      'day-cell--in-range': isInRange,
      'day-cell--other-month': !isCurrentMonth,
      'day-cell--past': isPast,
      'day-cell--has-upgrades': availability?.hasRoomUpgrades && availability?.available && !isPast,
    }"
    :disabled="!availability?.available || isPast"
    @click="handleClick"
  >
    <span class="day-cell__number">{{ dayOfMonth }}</span>

    <!-- In / Uit badge for selected check-in / check-out days -->
    <span v-if="isCheckIn" class="day-cell__badge" aria-label="Check-in">{{ t('calendar.checkIn') }}</span>
    <span v-else-if="isCheckOut" class="day-cell__badge" aria-label="Check-out">{{ t('calendar.checkOut') }}</span>

    <!-- Tiny green star in the corner of the cheapest available days. -->
    <span
      v-if="isCheapest && availability?.available && !isPast"
      class="day-cell__star"
      :class="{ 'day-cell__star--selected': isSelected || isInRange }"
      aria-label="Goedkoopste prijs"
    ><svg class="icon-star" viewBox="0 0 18 18" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.125em" aria-hidden="true"><path d="M16.963,6.786c-.088-.271-.323-.469-.605-.51l-4.62-.671L9.672,1.418c-.252-.512-1.093-.512-1.345,0l-2.066,4.186-4.62,.671c-.282,.041-.517,.239-.605,.51-.088,.271-.015,.57,.19,.769l3.343,3.258-.79,4.601c-.048,.282,.067,.566,.298,.734,.231,.167,.538,.189,.79,.057l4.132-2.173,4.132,2.173c.11,.058,.229,.086,.349,.086,.155,0,.31-.048,.441-.143,.231-.168,.347-.452,.298-.734l-.79-4.601,3.343-3.258c.205-.199,.278-.498,.19-.769Z"/></svg></span>

    <!-- Sold out: show dash -->
    <span v-if="isSoldOut && !isPast" class="day-cell__sold" :class="{ 'day-cell__sold--in-range': isInRange }">-</span>

    <!-- Check-in date: show price (white text on dark green) -->
    <span
      v-else-if="isCheckIn && availability?.available && !isPast && availability.totalPrice > 0"
      class="day-cell__price day-cell__price--selected"
    >
      {{ formatPrice(availability.totalPrice) }}<small v-if="pcDayPp" class="day-cell__pp">p.p.</small>
    </span>

    <!-- Normal available date (not selected, not check-out): show price -->
    <span
      v-else-if="!isSelected && !isInRange && availability?.available && !isPast && availability.totalPrice > 0"
      class="day-cell__price"
      :class="{ 'day-cell__price--cheapest': isCheapest }"
    >
      {{ formatPrice(availability.totalPrice) }}<small v-if="pcDayPp" class="day-cell__pp">p.p.</small>
    </span>
  </button>
</template>

<script setup lang="ts">
import type { DateAvailability } from '~/types/calendar'
import { formatPrice } from '~/utils-prijscommunicatie/formatPrice'
import dayjs from 'dayjs'
import { usePrijscommunicatiePricing } from '~/composables-prijscommunicatie/usePrijscommunicatiePricing'

// Prijscommunicatie: bij een variant per persoon staat klein "p.p." onder de dagprijs.
const { dayPp: pcDayPp } = usePrijscommunicatiePricing()

const { t } = usePrijscommunicatieI18n()

const props = defineProps<{
  date: string
  dayOfMonth: number
  isCurrentMonth: boolean
  availability: DateAvailability | null
  selectedCheckIn: string | null
  selectedCheckOut: string | null
  isCheapest?: boolean
}>()

const emit = defineEmits<{
  selectDate: [date: string]
}>()

const isPast = computed(() => dayjs(props.date).isBefore(dayjs(), 'day'))

const isSoldOut = computed(() => props.availability?.soldOut === true)

const isSelected = computed(() => {
  return props.date === props.selectedCheckIn || props.date === props.selectedCheckOut
})

const isCheckIn = computed(() => props.date === props.selectedCheckIn)
const isCheckOut = computed(() =>
  !!props.selectedCheckOut && props.date === props.selectedCheckOut,
)

const isInRange = computed(() => {
  if (!props.selectedCheckIn || !props.selectedCheckOut) return false
  const d = dayjs(props.date)
  return d.isAfter(dayjs(props.selectedCheckIn)) && d.isBefore(dayjs(props.selectedCheckOut))
})

function handleClick() {
  if (props.availability?.available && !isPast.value) {
    emit('selectDate', props.date)
  }
}
</script>

<style scoped>
.day-cell {
  /* Two reserved rows: top = day number, bottom = price (or empty space).
     Pinning rows keeps the day number at the same y across cells whether or
     not a price is rendered. */
  display: grid;
  grid-template-rows: 22px 16px;
  align-items: center;
  justify-items: center;
  padding: 6px 4px;
  /* Fixed height (not min-height) + clip so a cell never grows its row. */
  height: 52px;
  min-height: 0;
  overflow: hidden;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
  background: none;
  cursor: pointer;
  position: relative;
}

.day-cell:hover:not(:disabled) {
  background: #d4f5e6;
}

/* Selected check-in / check-out dates: green; ALL inner text forced white */
.day-cell--selected {
  background: var(--color-discount);
  color: #fff;
}
.day-cell--selected .day-cell__number,
.day-cell--selected .day-cell__price,
.day-cell--selected .day-cell__sold {
  color: #fff;
}

/* In-between range dates AND the check-out cell: light green; ALL inner
   text forced white. Check-out gets the same flat fill regardless of
   whether the date has a price — the price is omitted on check-out. */
.day-cell--in-range,
.day-cell--checkout {
  background: color-mix(in srgb, var(--color-discount) 45%, #fff);
  color: #fff;
}
.day-cell--in-range .day-cell__number,
.day-cell--in-range .day-cell__price,
.day-cell--in-range .day-cell__sold,
.day-cell--checkout .day-cell__number,
.day-cell--checkout .day-cell__price,
.day-cell--checkout .day-cell__sold {
  color: #fff;
}

/* Sold out dates */
.day-cell--sold-out {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Sold out within range gets the range background */
.day-cell--sold-out.day-cell--in-range {
  opacity: 1;
}

.day-cell--past:not(.day-cell--sold-out) {
  opacity: 0.3;
  cursor: not-allowed;
}

.day-cell--other-month {
  visibility: hidden;
}

.day-cell--has-upgrades {
  box-shadow: inset 0 0 0 2px var(--color-discount);
}

.day-cell--has-upgrades.day-cell--selected {
  box-shadow: inset 0 0 0 2px var(--color-discount);
}

.day-cell__number {
  grid-row: 1;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
}

/* "In" / "Out" badge flush in the upper-right corner of selected check-in /
   check-out cells. 14×14 px, white-on-black, square (no rounded corners),
   no padding around it — sits tight against the cell edge. */
.day-cell__badge {
  position: absolute;
  top: 0;
  right: 0;
  width: 14px;
  height: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--color-text-primary);
  color: #fff;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1;
  pointer-events: none;
}

/* Sold out dash */
.day-cell__sold {
  grid-row: 2;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
  line-height: 1;
}

/* Sold out dash within a selected range: white */
.day-cell__sold--in-range {
  color: white;
}

/* Prijs: 13px semibold in het oorspronkelijke groen, tabulaire cijfers
   (zelfde waarden als de variant-6-regels, zodat elke kalender gelijk is). */
.day-cell__price {
  grid-row: 2;
  font-size: 13px;
  color: var(--color-discount);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

/* Prijscommunicatie: "p.p." heel klein onder de dagprijs. */
.day-cell__pp { display: block; margin-top: 1px; font-size: 8px; line-height: 1; font-weight: 400; letter-spacing: 0.2px; }

/* Laagste prijs: oranje (met sterretje) */
.day-cell__price--cheapest {
  color: var(--color-primary);
}

/* Selected (check-in) price: white */
.day-cell__price--selected {
  color: rgba(255, 255, 255, 0.9);
}

/* Tiny green star in the upper-left corner for the cheapest available day. */
.day-cell__star {
  position: absolute;
  top: 2px;
  left: 4px;
  font-size: 10px;
  line-height: 1;
  color: var(--color-primary);
  pointer-events: none;
}
/* Selected / in-range day: the star turns white on the filled cell. */
.day-cell__star--selected {
  color: #fff;
}
</style>
