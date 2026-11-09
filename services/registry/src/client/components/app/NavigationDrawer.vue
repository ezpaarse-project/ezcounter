<script setup lang="ts">
  import { mdiApi } from '@mdi/js';
  import { useI18n } from 'vue-i18n';

  const { t } = useI18n();
</script>

<template>
  <v-list nav>
    <v-list-item
      to="/datahosts"
      :title="t('app.nav.datahosts')"
      :prepend-icon="mdiApi"
    />
  </v-list>
</template>
