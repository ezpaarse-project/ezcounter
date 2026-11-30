<script setup lang="ts">
  import { mdiPlus } from '@mdi/js';
  import { useQuery } from '@pinia/colada';
  import { computed, useTemplateRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '~/models/datahost/dto';

  import { $fetch } from '~/client/lib/api';
  import { SUPPORTED_RELEASES } from '~/client/lib/consts';

  import DataHostReleaseAvailableReportsTable from '@/components/datahost-release/AvailableReportsTable.vue';
  import DataHostReleaseCard from '@/components/datahost-release/Card.vue';
  import DataHostReleaseFormDeleteDialog from '@/components/datahost-release/FormDeleteDialog.vue';
  import DataHostReleaseFormUpsertDialog from '@/components/datahost-release/FormUpsertDialog.vue';
  import QueryError from '@/components/QueryError.vue';

  const AVAILABLE_RELEASES = new Set(SUPPORTED_RELEASES);

  const host = defineModel<DataHost>({ required: true });

  const upsertForm = useTemplateRef('upsertForm');
  const deleteForm = useTemplateRef('deleteForm');

  const { t } = useI18n();

  const { data, refetch, error } = useQuery({
    key: () => ['datahost-releases', host.value.id],
    query: ({ signal }) =>
      $fetch(`/datahosts/${host.value.id}/available-releases/`, {
        query: { size: 0 },
        signal,
      }),
  });

  const releases = computed(() =>
    data.value?.content?.toSorted((relA, relB) =>
      relB.releaseId.localeCompare(relA.releaseId)
    )
  );

  const missingReleases = computed(() => {
    if (!releases.value) {
      return AVAILABLE_RELEASES;
    }

    const ids = new Set(releases.value.map(({ releaseId }) => releaseId));
    return AVAILABLE_RELEASES.difference(ids);
  });
</script>

<template>
  <v-row v-if="error">
    <v-col>
      <QueryError v-model="error" class="rounded-b-0" />
    </v-col>
  </v-row>

  <v-row v-if="releases" :class="{ 'mt-0': !!error }">
    <v-col
      v-for="release in releases"
      :key="release.releaseId"
      cols="12"
      sm="6"
    >
      <DataHostReleaseCard
        :model-value="release"
        :class="{ 'rounded-t-0': !!error, 'rounded-b-0': true }"
        @click:update="upsertForm?.open($event)"
        @click:delete="deleteForm?.open($event)"
      />

      <DataHostReleaseAvailableReportsTable :model-value="release" />
    </v-col>

    <v-col v-if="missingReleases.size > 0">
      <v-btn
        :text="t('datahost-releases.card.actions.create.label')"
        :prepend-icon="mdiPlus"
        color="green"
        variant="tonal"
        block
        @click="upsertForm?.open()"
      />
    </v-col>
  </v-row>

  <!--  TODO: loading -->

  <DataHostReleaseFormUpsertDialog
    :data-host-id="host.id"
    :available-releases="[...missingReleases]"
    ref="upsertForm"
    @submit="refetch()"
  />
  <DataHostReleaseFormDeleteDialog ref="deleteForm" @submit="refetch()" />
</template>
