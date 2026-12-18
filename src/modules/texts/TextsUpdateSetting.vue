<template>
  <SettingLink :hint="t('texts.hint')" :label="t('texts.title')" :value="value" @click="check"/>
</template>

<script lang="ts" setup>
import {computed, ref} from 'vue';
import {useI18n} from 'vue-i18n';
import SettingLink from '@/modules/app/components/molecules/settings/SettingLink.vue';
import HapticsService from '@/modules/app/services/HapticsService.ts';
import {checkTextsNow, textsStatus} from './runtime.ts';

const {t} = useI18n();

// Outcome of the last manual check, shown until the user leaves the page
const message = ref<string>();

const value = computed(() => {
  if (textsStatus.checking) return t('texts.checking');
  return message.value ?? t('texts.version', {version: textsStatus.version});
});

const check = async () => {
  if (textsStatus.checking) return;
  HapticsService.light();
  message.value = undefined;
  const result = await checkTextsNow();
  message.value = {
    'updated': t('texts.updated'),
    'up-to-date': t('texts.up_to_date'),
    'incompatible': t('texts.needs_app_update'),
    'failed': t('texts.failed'),
  }[result.status];
};
</script>
