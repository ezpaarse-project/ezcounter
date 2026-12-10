<script setup lang="ts">
  import { useQuery } from '@pinia/colada';
  import { useTemplateRef } from 'vue';

  import { DataHostRelease } from '~/models/datahost-release/dto';

  import DataHostReportFormDeleteDialog from '@/components/datahost-report/FormDeleteDialog.vue';
  import DataHostReportFormUpsertDialog from '@/components/datahost-report/FormUpsertDialog.vue';
  import DataHostReportTable from '@/components/datahost-report/Table.vue';
  import QueryError from '@/components/QueryError.vue';
  import { useAPIPagination } from '@/composables/useAPIPagination';
  import { useDataTable } from '@/composables/useDataTable';
  import { $fetch } from '@/lib/api';

  const release = defineModel<DataHostRelease>({ required: true });

  const upsertForm = useTemplateRef('upsertForm');
  const deleteForm = useTemplateRef('deleteForm');

  const pagination = useAPIPagination({
    sort: 'reportId',
  });

  const { queryKeys, queryParams, search } = pagination;

  const { state, error, asyncStatus, refetch, refresh } = useQuery({
    key: () => [
      'datahost-reports',
      release.value.dataHostId,
      release.value.releaseId,
      ...queryKeys.value,
    ],
    query: ({ signal }) =>
      $fetch(
        `/datahosts/${release.value.dataHostId}/available-releases/${release.value.releaseId}/available-reports/`,
        {
          query: queryParams.value,
          signal,
        }
      ),
  });

  const { tableOptions } = useDataTable({
    pagination,
    state,
    status: asyncStatus,
  });
</script>

<template>
  <v-row v-if="error">
    <v-col>
      <QueryError v-model="error" class="rounded-0" />
    </v-col>
  </v-row>

  <v-row class="mt-0">
    <v-col>
      <DataHostReportTable
        v-model:search="search"
        :options="tableOptions"
        class="rounded-b"
        @click:create="upsertForm?.open()"
        @click:update="upsertForm?.open($event)"
        @click:delete="deleteForm?.open($event)"
        @click:refresh="$event ? refetch() : refresh()"
      />
    </v-col>
  </v-row>

  <DataHostReportFormUpsertDialog
    :data-host-id="release.dataHostId"
    :release-id="release.releaseId"
    ref="upsertForm"
    @submit="refetch()"
  />
  <DataHostReportFormDeleteDialog ref="deleteForm" @submit="refetch()" />
</template>
