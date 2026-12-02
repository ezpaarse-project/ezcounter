<script setup lang="ts">
  import { useHead } from '@unhead/vue';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import AppLangSwitcher from './components/app/LangSwitcher.vue';
  import AppNavigationDrawer from './components/app/NavigationDrawer.vue';
  import AppThemeSwitcher from './components/app/ThemeSwitcher.vue';
  import AppToastsMessages from './components/app/ToastsMessages.vue';

  const { t } = useI18n();

  const titleTemplate = computed(() => `%s | ${t('app.name')}`);

  useHead({
    titleTemplate,
  });
</script>

<template>
  <v-app>
    <v-layout>
      <v-app-bar :title="t('app.name')" color="primary">
        <template #prepend>
          <v-img src="favicon+white.svg" width="32" class="ml-2" />
        </template>

        <template #append>
          <div class="d-flex ga-1">
            <AppLangSwitcher />
            <AppThemeSwitcher />
          </div>
        </template>
      </v-app-bar>

      <v-navigation-drawer>
        <AppNavigationDrawer />
      </v-navigation-drawer>

      <v-main>
        <v-container>
          <RouterView />
        </v-container>
      </v-main>

      <AppToastsMessages />
    </v-layout>
  </v-app>
</template>
