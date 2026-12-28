<script lang="ts" setup>
import {computed} from 'vue';
import {useI18n} from 'vue-i18n';
import {usePrayerLogStore} from '@/modules/app/stores/prayerLogStore.ts';

const {t, locale} = useI18n();
const prayerLog = usePrayerLogStore();

// One bullet per day of the current week, Monday to Sunday; filled when something was prayed
const days = computed(() => prayerLog.thisWeek().map((day) => {
  const [year, month, date] = day.date.split('-').map(Number);
  const value = new Date(year, month - 1, date);
  return {
    ...day,
    initial: value.toLocaleDateString(locale.value, {weekday: 'narrow'}),
    label: `${value.toLocaleDateString(locale.value, {weekday: 'long', day: 'numeric', month: 'long'})}: ${
        day.prayed ? t('settings.prayer_week.prayed') : t('settings.prayer_week.not_prayed')}`,
  };
}));

const lastWeek = computed(() => prayerLog.lastWeekTotal());

const count = computed(() => days.value.filter((day) => day.prayed).length);
</script>

<template>
  <div class="prayer-week">
    <p class="summary">{{ t('settings.prayer_week.summary', {n: count}, count) }}</p>
    <ul class="days">
      <li v-for="day in days" :key="day.date" :aria-label="day.label" class="day">
        <span :class="{prayed: day.prayed}" class="bullet"></span>
        <span aria-hidden="true" class="initial">{{ day.initial }}</span>
      </li>
    </ul>
    <p v-if="lastWeek !== null" class="last-week">
      {{ t('settings.prayer_week.last_week', {n: lastWeek}, lastWeek) }}
    </p>
  </div>
</template>

<style scoped>
.prayer-week {
  padding: 0.9rem 1rem;
}

.summary {
  margin: 0 0 0.75rem;
  font-size: 0.9rem;
  opacity: 0.8;
}

.last-week {
  margin: 0.9rem 0 0;
  font-size: 0.85rem;
  opacity: 0.6;
}

.days {
  display: flex;
  justify-content: space-between;
  margin: 0;
  padding: 0;
  list-style: none;
}

.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.bullet {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(128, 128, 128, 0.25);
}

.bullet.prayed {
  background: var(--ion-color-success, #2dd36f);
}

.initial {
  font-size: 0.7rem;
  text-transform: uppercase;
  opacity: 0.6;
}
</style>
