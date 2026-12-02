<script lang="ts">
  import enFlag from '@/assets/locales/en.svg';
  import frFlag from '@/assets/locales/fr.svg';

  const LS_KEY = 'ezcounter_i18n';
  const EZM_COOKIE = 'ezmesure_i18n';

  const langs: Record<string, { flag: string; title?: string }> = {
    en: {
      flag: enFlag,
      title: 'English',
    },
    fr: {
      flag: frFlag,
      title: 'Français',
    },
  };
</script>

<script setup lang="ts">
  import { mdiTranslate } from '@mdi/js';
  import { useNavigatorLanguage } from '@vueuse/core';
  import { computed, shallowRef, watch } from 'vue';
  import { useI18n } from 'vue-i18n';

  import { cookies } from '@/lib/cookies.ts';

  const { language } = useNavigatorLanguage();
  const { locale, availableLocales } = useI18n();

  const source = shallowRef<'cookie' | 'local' | 'browser'>('browser');

  const locales = computed(() =>
    // oxlint-disable-next-line oxc/no-map-spread
    availableLocales.map((value) => ({ title: value, value, ...langs[value] }))
  );

  /**
   * Set current locale and update environment
   *
   * @param lang - The language selected
   */
  function setLocale(lang: string): void {
    locale.value = lang;
    localStorage.setItem(LS_KEY, lang);
  }

  // Set locale from environment
  watch(
    language,
    () => {
      let lang = 'en';

      // Guess lang from browser
      const browser = language.value?.slice(0, 2);
      if (browser && availableLocales.includes(browser)) {
        lang = browser;
        source.value = 'browser';
      }

      // Guess lang from LocalStorage
      const local = localStorage.getItem(LS_KEY);
      if (local && availableLocales.includes(local)) {
        lang = local;
        source.value = 'local';
      }

      // Guess lang from ezMESURE
      const cookie = cookies.get(EZM_COOKIE);
      if (cookie && availableLocales.includes(cookie)) {
        lang = cookie;
        source.value = 'cookie';
      }

      locale.value = lang;
    },
    { immediate: true }
  );
</script>

<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn :icon="mdiTranslate" v-bind="props" />
    </template>

    <v-list data-testid="locales-list" :items="locales">
      <template #item="{ props }">
        <v-list-item
          :active="props.value === locale"
          v-bind="props"
          @click="setLocale(props.value)"
        >
          <template #prepend>
            <img :src="langs[props.value].flag" width="32px" class="mr-2" />
          </template>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>
