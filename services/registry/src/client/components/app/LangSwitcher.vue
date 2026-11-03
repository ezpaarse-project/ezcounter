<script lang="ts">
  import enFlag from '../../assets/locales/en.svg';
  import frFlag from '../../assets/locales/fr.svg';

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
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  const { locale, availableLocales } = useI18n();

  const locales = computed(() =>
    // oxlint-disable-next-line oxc/no-map-spread
    availableLocales.map((value) => ({ title: value, value, ...langs[value] }))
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
          @click="locale = props.value"
        >
          <template #prepend>
            <img :src="langs[props.value].flag" width="32px" class="mr-2" />
          </template>
        </v-list-item>
      </template>
    </v-list>
  </v-menu>
</template>
