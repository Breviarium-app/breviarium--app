<template>
  <button :aria-label="`${t('texts.title')}: ${t('texts.check')}`" class="setting-row btn" type="button" @click="check">
    <span class="setting-text">
      <span class="setting-label">{{ t('texts.title') }}</span>
      <span class="setting-hint">{{ hint }}</span>
    </span>
    <span class="setting-value">{{ textsStatus.checking ? t('texts.checking') : t('texts.version', {version: textsStatus.version}) }}</span>
    <ion-icon :icon="refreshOutline" :style="{transform: `rotate(${turns * 360}deg)`}" aria-hidden="true" class="refresh"/>
  </button>
</template>

<script lang="ts" setup>
import {computed, onBeforeUnmount, ref, watchEffect} from 'vue';
import {useI18n} from 'vue-i18n';
import {IonIcon, toastController} from '@ionic/vue';
import {refreshOutline} from 'ionicons/icons';
import HapticsService from '@/modules/app/services/HapticsService.ts';
import {manualCheckWaitMs} from './config.ts';
import {checkTextsNow, textsStatus} from './runtime.ts';

const {t} = useI18n();

// The CDN is queried by every check (also the automatic ones), so the button rests for a few minutes after any of them
const now = ref(Date.now());
const waiting = computed(() => manualCheckWaitMs(textsStatus.lastCheckAt, now.value) > 0);

let timer: ReturnType<typeof setTimeout> | undefined;
watchEffect(() => {
  clearTimeout(timer);
  const wait = manualCheckWaitMs(textsStatus.lastCheckAt, Date.now());
  now.value = Date.now();
  if (wait > 0) timer = setTimeout(() => (now.value = Date.now()), wait + 50);
});
onBeforeUnmount(() => clearTimeout(timer));

const source = computed(() => t(textsStatus.source === 'downloaded' ? 'texts.source_downloaded' : 'texts.source_bundled'));

const hint = computed(() => `${t('texts.hint')} ${source.value}.`);

const toast = async (message: string) => {
  const current = await toastController.create({message, duration: 2500, position: 'bottom'});
  await current.present();
};

// Taps are ignored while a check is running, and `busy` also covers the instant before `textsStatus.checking`
// flips, so a burst of taps starts one check only. Within the wait after a check there is nothing new to
// fetch: the toast says so without querying the CDN.
let busy = false;
// One full turn of the icon per accepted tap (also when it only answers "up to date")
const turns = ref(0);
const check = async () => {
  if (busy || textsStatus.checking) return;
  turns.value++;
  HapticsService.light();
  if (waiting.value) return toast(t('texts.up_to_date_toast'));
  busy = true;
  const result = await checkTextsNow().finally(() => (busy = false));
  await toast({
    'updated': t('texts.updated_toast'),
    'up-to-date': t('texts.up_to_date_toast'),
    'incompatible': t('texts.needs_app_update'),
    'failed': t('texts.failed'),
  }[result.status]);
};
</script>

<style scoped>
.setting-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.8rem 1rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s ease;
}

.setting-row:active {
  background: rgba(var(--ion-text-color-rgb, 0, 0, 0), 0.05);
}

.setting-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.setting-label {
  line-height: 1.35;
}

.setting-hint {
  font-size: 0.8rem;
  line-height: 1.4;
  opacity: 0.6;
}

.refresh {
  flex-shrink: 0;
  font-size: 1.3rem;
  opacity: 0.6;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.setting-value {
  flex-shrink: 0;
  font-size: 0.9rem;
  opacity: 0.6;
}

@media (prefers-reduced-motion: reduce) {
  .refresh {
    transition: none;
  }
}
</style>
