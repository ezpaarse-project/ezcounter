<script setup lang="ts">
  import {
    mdiCheck,
    mdiClose,
    mdiDelete,
    mdiMagnify,
    mdiPlus,
    mdiRefresh,
  } from '@mdi/js';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '~/models/datahost/dto';

  import type { VDataTableHeader, VDataTableOptions } from '@/lib/consts';
  import DataHostReleaseIdChip from '@/components/datahost-release/IdChip.vue';

  defineProps<{
    options: VDataTableOptions;
  }>();

  defineEmits<{
    'click:create': [];
    'click:delete': [item: DataHost];
    'click:refresh': [force: boolean];
  }>();

  const search = defineModel<string>('search', { default: '' });

  const { t } = useI18n();

  const headers = computed((): VDataTableHeader<DataHost>[] => [
    {
      sortable: true,
      title: t('datahosts.table.columns.name.label'),
      value: 'name',
    },
    {
      title: t('datahosts.table.columns.enabled.label'),
      value: 'enabled',
    },
    {
      align: 'end',
      title: t('datahosts.table.columns.availableReleaseIds.label'),
      value: '_availableReleaseIds',
    },
    {
      align: 'end',
      title: t('datahosts.table.columns.actions.label'),
      value: '#actions',
    },
  ]);
</script>

<template>
  <v-data-table-server :headers v-bind="options">
    <template #top>
      <v-toolbar
        :title="t('datahosts.table.title')"
        density="comfortable"
        class="pr-2"
      >
        <template #append>
          <div class="d-flex ga-2 align-center">
            <v-btn
              v-tooltip:top="t('datahosts.table.actions.add.label')"
              :icon="mdiPlus"
              color="green"
              variant="tonal"
              density="comfortable"
              @click="$emit('click:create')"
            />

            <v-btn
              v-tooltip:top="t('datahosts.table.actions.refresh.label')"
              :icon="mdiRefresh"
              :loading="options.loading"
              color="blue"
              variant="tonal"
              density="comfortable"
              @click="$emit('click:refresh', true)"
            />

            <v-text-field
              v-model="search"
              :appendIcon="mdiMagnify"
              :placeholder="t('datahosts.table.actions.search.label')"
              variant="outlined"
              density="compact"
              min-width="300"
              hide-details
            />
          </div>
        </template>
      </v-toolbar>
    </template>

    <template #[`item.name`]="{ value, item }">
      <slot name="item.name" :host="item">
        {{ value }}
      </slot>
    </template>

    <template #[`item._availableReleaseIds`]="{ value }">
      <DataHostReleaseIdChip
        v-for="releaseId of value"
        :key="releaseId"
        :model-value="{ releaseId }"
        size="small"
        class="ml-2"
      />
    </template>

    <template #[`item.enabled`]="{ value, item }">
      <v-icon v-if="value === true" :icon="mdiCheck" color="green" />
      <v-icon v-if="value === false" :icon="mdiClose" color="red" />

      {{ t(`datahosts.table.columns.enabled.states.${value}`) }}
    </template>

    <template #[`item.#actions`]="{ item }">
      <v-btn
        v-tooltip:top="t('datahosts.table.actions.delete.label')"
        :icon="mdiDelete"
        color="red"
        variant="text"
        density="comfortable"
        @click="$emit('click:delete', item)"
        class="ml-2"
      />
    </template>
  </v-data-table-server>
</template>
