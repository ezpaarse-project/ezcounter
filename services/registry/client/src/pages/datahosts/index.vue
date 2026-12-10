<script setup lang="ts">
  import { useQuery } from '@pinia/colada';
  import { useHead } from '@unhead/vue';
  import { useTemplateRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '@ezcounter/dto/models/datahost';

  import type {
    PaginationMeta,
    SuccessResponse,
  } from '~/routes/v1/shared/responses';

  import DataHostFormCreateDialog from '@/components/datahost/FormCreateDialog.vue';
  import DataHostFormDeleteDialog from '@/components/datahost/FormDeleteDialog.vue';
  import DataHostTable from '@/components/datahost/Table.vue';
  import { useAPIPagination } from '@/composables/useAPIPagination';
  import { useDataTable } from '@/composables/useDataTable';
  import { $fetch } from '@/lib/api';

  const { t } = useI18n();

  const createForm = useTemplateRef('createForm');
  const deleteForm = useTemplateRef('deleteForm');

  const pagination = useAPIPagination({
    sort: 'name',
  });

  const { queryKeys, queryParams, search } = pagination;

  const { state, asyncStatus, refetch, refresh } = useQuery({
    key: () => ['datahosts', ...queryKeys.value],
    placeholderData: (
      previous: SuccessResponse<DataHost[], PaginationMeta> | undefined
    ) => previous,
    query: ({ signal }) =>
      $fetch('/datahosts/', {
        query: queryParams.value,
        signal,
      }),
  });

  const { tableOptions } = useDataTable({
    pagination,
    state,
    status: asyncStatus,
  });

  useHead({
    title: () => t('app.nav.datahosts'),
  });
</script>

<template>
  <DataHostTable
    v-model:search="search"
    :options="tableOptions"
    @click:create="createForm?.open()"
    @click:delete="deleteForm?.open($event)"
    @click:refresh="$event ? refetch() : refresh()"
  >
    <template #[`item.name`]="{ host }">
      <router-link :to="`/datahosts/${host.id}`">{{ host.name }}</router-link>
    </template>
  </DataHostTable>

  <DataHostFormCreateDialog ref="createForm" @submit="refetch()" />
  <DataHostFormDeleteDialog ref="deleteForm" @submit="refetch()" />
</template>
