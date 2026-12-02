<script setup lang="ts">
  import {
    mdiCheck,
    mdiClose,
    mdiDelete,
    mdiMagnify,
    mdiMinusBoxOutline,
    mdiPencil,
    mdiPlus,
    mdiRefresh,
  } from '@mdi/js';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHostReport } from '~/models/datahost-report/dto';

  import type { VDataTableHeader, VDataTableOptions } from '@/lib/consts';

  defineProps<{
    options: VDataTableOptions;
  }>();

  defineEmits<{
    'click:create': [];
    'click:update': [item: DataHostReport];
    'click:delete': [item: DataHostReport];
    'click:refresh': [force: boolean];
  }>();

  const search = defineModel<string>('search', { default: '' });

  const { t } = useI18n();

  const headers = computed((): VDataTableHeader<DataHostReport>[] => [
    {
      cellProps: { class: 'text-uppercase' },
      sortable: true,
      title: t('datahost-reports.table.columns.reportId.label'),
      value: 'reportId',
    },
    {
      align: 'center',
      title: t('datahost-reports.table.columns.supported.label'),
      value: 'supported',
    },
    {
      align: 'center',
      title: t('datahost-reports.table.columns.firstMonthAvailable.label'),
      value: 'firstMonthAvailable',
    },
    {
      align: 'center',
      title: t('datahost-reports.table.columns.lastMonthAvailable.label'),
      value: 'lastMonthAvailable',
    },
    {
      align: 'end',
      title: t('datahost-reports.table.columns.actions.label'),
      value: '#actions',
    },
  ]);
</script>

<template>
  <v-data-table-server
    :headers
    v-bind="options"
    @update:options="$emit('click:refresh', false)"
  >
    <template #top>
      <v-toolbar
        :title="t('datahost-reports.table.title')"
        density="comfortable"
        class="pr-2"
      >
        <template #append>
          <div class="d-flex ga-2 align-center">
            <v-btn
              v-tooltip:top="t('datahost-reports.table.actions.add.label')"
              :icon="mdiPlus"
              color="green"
              variant="tonal"
              density="comfortable"
              @click="$emit('click:create')"
            />

            <v-btn
              v-tooltip:top="t('datahost-reports.table.actions.refresh.label')"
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
              :placeholder="t('datahost-reports.table.actions.search.label')"
              variant="outlined"
              density="compact"
              min-width="300"
              hide-details
            />
          </div>
        </template>
      </v-toolbar>
    </template>

    <template #[`item.supported`]="{ value }">
      <v-icon
        v-if="value === true"
        v-tooltip="
          t(`datahost-reports.table.columns.supported.states.${value}`)
        "
        :icon="mdiCheck"
        color="green"
        start
      />
      <v-icon
        v-if="value === false"
        v-tooltip="
          t(`datahost-reports.table.columns.supported.states.${value}`)
        "
        :icon="mdiClose"
        color="red"
        start
      />
      <span v-if="value === null" class="text-disabled">
        {{ t(`datahost-reports.table.columns.supported.states.${value}`) }}
      </span>
    </template>

    <template #[`item.firstMonthAvailable`]="{ item, value }">
      <template v-if="item.supported !== false">
        <span v-if="value === null" class="text-disabled">
          {{
            t(
              `datahost-reports.table.columns.firstMonthAvailable.states.${value}`
            )
          }}
        </span>
        <span v-else>
          {{ value }}
        </span>
      </template>
    </template>

    <template #[`item.lastMonthAvailable`]="{ item, value }">
      <template v-if="item.supported !== false">
        <span v-if="value === null" class="text-disabled">
          {{
            t(
              `datahost-reports.table.columns.lastMonthAvailable.states.${value}`
            )
          }}
        </span>
        <span v-else>
          {{ value }}
        </span>
      </template>
    </template>
    <template #[`item.#actions`]="{ item }">
      <v-btn
        v-tooltip:top="t('datahost-reports.table.actions.update.label')"
        :icon="mdiPencil"
        color="blue"
        variant="text"
        density="comfortable"
        @click="$emit('click:update', item)"
        class="ml-2"
      />

      <v-btn
        v-tooltip:top="t('datahost-reports.table.actions.delete.label')"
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
