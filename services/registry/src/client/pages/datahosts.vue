<script setup lang="ts">
  import {
    mdiCog,
    mdiDelete,
    mdiMagnify,
    mdiPencil,
    mdiPlus,
    mdiRefresh,
  } from '@mdi/js';
  import { shallowRef, useTemplateRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import { usePaginatedDataHosts } from '@/composables/queries/datahosts';

  import DataHostFormDeleteDialog from '../components/datahost/FormDeleteDialog.vue';
  import DataHostFormUpsertDialog from '../components/datahost/FormUpsertDialog.vue';

  const search = shallowRef('');

  const { t } = useI18n();

  const upsertForm = useTemplateRef('upsertForm');
  const deleteForm = useTemplateRef('deleteForm');

  const { state, asyncStatus, useDataTable, refetch, refresh } =
    usePaginatedDataHosts();

  const { tableOptions } = useDataTable({
    headers: () => [
      {
        sortable: true,
        title: t('datahosts.table.columns.name'),
        value: 'name',
      },
      {
        align: 'end',
        title: t('datahosts.table.columns.actions'),
        value: '#actions',
      },
    ],
    state,
    status: asyncStatus,
  });
</script>

<template>
  <v-data-table-server v-bind="tableOptions" @update:options="refresh()">
    <template #top>
      <v-toolbar
        :title="t('datahosts.table.title')"
        density="comfortable"
        class="pr-2"
      >
        <template #append>
          <div class="d-flex ga-2 align-center">
            <v-btn
              v-if="upsertForm"
              v-tooltip:top="t('datahosts.table.actions.add')"
              :icon="mdiPlus"
              color="green"
              variant="tonal"
              density="comfortable"
              @click="upsertForm.open()"
            />

            <v-btn
              v-tooltip:top="t('datahosts.table.actions.refresh')"
              :icon="mdiRefresh"
              :loading="asyncStatus === 'loading'"
              color="blue"
              variant="tonal"
              density="comfortable"
              @click="refetch()"
            />

            <v-text-field
              v-model="search"
              :appendIcon="mdiMagnify"
              :placeholder="t('datahosts.table.actions.search')"
              variant="outlined"
              density="compact"
              min-width="300"
              hide-details
            />
          </div>
        </template>
      </v-toolbar>
    </template>

    <template #[`item.#actions`]="{ item }">
      <v-btn
        v-if="upsertForm"
        v-tooltip:top="t('datahosts.table.actions.edit')"
        :icon="mdiPencil"
        color="blue"
        variant="text"
        density="comfortable"
        @click="upsertForm.open(item)"
        class="ml-2"
      />

      <v-btn
        v-if="deleteForm"
        v-tooltip:top="t('datahosts.table.actions.delete')"
        :icon="mdiDelete"
        color="red"
        variant="text"
        density="comfortable"
        @click="deleteForm.open(item)"
        class="ml-2"
      />
    </template>
  </v-data-table-server>

  <DataHostFormUpsertDialog ref="upsertForm" @submit="refetch()" />
  <DataHostFormDeleteDialog ref="deleteForm" @submit="refetch()" />
</template>
