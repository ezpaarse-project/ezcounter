<script setup lang="ts">
  import { mdiApi, mdiDelete, mdiOpenInNew, mdiPencil } from '@mdi/js';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '~/models/datahost/dto';

  const { t } = useI18n();

  defineEmits<{
    'click:update': [item: DataHost];
    'click:delete': [item: DataHost];
    'click:refresh': [force: boolean];
  }>();

  const host = defineModel<DataHost>({ required: true });
</script>

<template>
  <v-card :title="host.name" :prependIcon="mdiApi">
    <template #append>
      <v-btn
        v-tooltip:top="t('datahosts.card.actions.update.label')"
        :icon="mdiPencil"
        color="blue"
        variant="text"
        density="comfortable"
        @click="$emit('click:update', host)"
        class="ml-2"
      />

      <v-btn
        v-tooltip:top="t('datahosts.card.actions.delete.label')"
        :icon="mdiDelete"
        color="red"
        variant="text"
        density="comfortable"
        @click="$emit('click:delete', host)"
        class="ml-2"
      />
    </template>

    <template v-if="host.sourceURL" #actions>
      <v-btn
        :text="t('datahosts.card.actions.open-source.label')"
        :href="host.sourceURL"
        :appendIcon="mdiOpenInNew"
        color="primary"
        variant="text"
        density="comfortable"
      />
    </template>
  </v-card>
</template>
