<script setup lang="ts">
  import { useQuery } from '@pinia/colada';
  import { useHead } from '@unhead/vue';
  import { computed, useTemplateRef } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { useRoute } from 'vue-router';

  import { $fetch } from '~/client/lib/api';

  import DataHostAvailableReleasesGrid from '@/components/datahost/AvailableReleasesGrid.vue';
  import DataHostCard from '@/components/datahost/Card.vue';
  import DataHostFormDeleteDialog from '@/components/datahost/FormDeleteDialog.vue';
  import DataHostFormUpsertDialog from '@/components/datahost/FormUpsertDialog.vue';
  import QueryError from '@/components/QueryError.vue';

  const { t } = useI18n();
  const { params } = useRoute();

  const updateForm = useTemplateRef('updateForm');
  const deleteForm = useTemplateRef('deleteForm');

  const { data, refetch, error } = useQuery({
    key: () => ['datahosts', params.id],
    query: ({ signal }) => $fetch(`/datahosts/${params.id}/`, { signal }),
  });

  const host = computed(() => data.value?.content);

  useHead({
    title: () => host.value?.name ?? t('app.loading'),
  });
</script>

<template>
  <v-container>
    <v-row v-if="error">
      <v-col>
        <QueryError v-model="error" class="rounded-b-0" />
      </v-col>
    </v-row>

    <template v-if="host">
      <v-row :class="{ 'mt-0': !!error }">
        <v-col>
          <DataHostCard
            :model-value="host"
            :class="{ 'rounded-t-0': !!error }"
            @click:update="updateForm?.open($event)"
            @click:delete="deleteForm?.open($event)"
          />
        </v-col>
      </v-row>

      <v-row>
        <v-col>
          <DataHostAvailableReleasesGrid :model-value="host" />
        </v-col>
      </v-row>
    </template>
  </v-container>

  <!--  TODO: loading -->

  <DataHostFormUpsertDialog ref="updateForm" @submit="refetch()" />
  <DataHostFormDeleteDialog ref="deleteForm" @submit="refetch()" />
</template>
