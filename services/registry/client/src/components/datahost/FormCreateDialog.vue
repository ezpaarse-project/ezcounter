<script setup lang="ts">
  import { mdiApi, mdiCheck, mdiClose, mdiContentSave } from '@mdi/js';
  import { computed, ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { CreateDataHostRelease } from '~/models/datahost-release/dto';
  import type { CreateDataHost } from '~/models/datahost/dto';

  import {
    useCreateDataHost,
    useUpdateDataHost,
  } from '@/composables/queries/datahosts';
  import { useUpsertDataHostRelease } from '@/composables/queries/datahosts-releases';
  import { SUPPORTED_RELEASES } from '@/lib/consts';
  import { useToastsStore } from '@/stores/toasts';

  import DataHostReleaseFormUpsert from '../datahost-release/FormUpsert.vue';
  import DataHostReleaseIdChip from '../datahost-release/IdChip.vue';
  import DataHostFormUpsert from '../datahost/FormUpsert.vue';

  type StepID = 'general' | 'releases';

  const emit = defineEmits<{
    submit: [boolean];
  }>();

  const initHost = (): CreateDataHost => ({
    enabled: true,
    name: '',
    params: {},
    requiredAuth: {
      // Customer ID is required per spec, but allow edition
      customer_id: true,
    },
  });

  const initReleases = (): CreateDataHostRelease[] =>
    SUPPORTED_RELEASES.map((release, index) => ({
      baseURL: '',
      dataHostId: '',
      releaseId: release,
      supported: index === 0,
    }));

  const {
    mutateAsync: createHostAsync,
    asyncStatus: createHostAsyncStatus,
    reset: resetCreateHost,
  } = useCreateDataHost();
  const {
    mutateAsync: updateHostAsync,
    asyncStatus: updateHostAsyncStatus,
    reset: resetUpdateHost,
  } = useUpdateDataHost();
  const {
    mutateAsync: upsertReleaseAsync,
    asyncStatus: upsertReleaseAsyncStatus,
    reset: resetUpsertRelease,
  } = useUpsertDataHostRelease();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const isValid = shallowRef(false);
  const step = shallowRef<StepID>('general');
  const host = ref<CreateDataHost>(initHost());
  const releases = ref<CreateDataHostRelease[]>(initReleases());

  const isLoading = computed(
    () =>
      createHostAsyncStatus.value === 'loading' ||
      updateHostAsyncStatus.value === 'loading' ||
      upsertReleaseAsyncStatus.value === 'loading'
  );

  /**
   * Close the dialog
   *
   * @param payload - Optional payload to submit
   */
  function close(payload?: boolean): void {
    if (payload) {
      emit('submit', payload);
    }

    isOpen.value = false;
  }

  /**
   * Execute various mutations registered
   */
  async function mutate(): Promise<void> {
    let content = null;
    if (host.value.id) {
      // Try to update host (useful if release creation failed)
      ({ content } = await updateHostAsync({
        ...host.value,
        id: host.value.id,
      }));
    } else {
      // Create host
      ({ content } = await createHostAsync(host.value));
      host.value.id = content.id;
    }

    for (const release of releases.value.filter(({ supported }) => supported)) {
      release.dataHostId = content.id;
      // oxlint-disable-next-line no-await-in-loop
      await upsertReleaseAsync(release);
    }
  }

  /**
   * Create data
   */
  function push(): void {
    const promise = mutate();

    addToast({
      error: (error) => ({
        text: t('datahosts.form.create.toasts.error.text', {
          error: error.message,
        }),
      }),
      promise,
      success: () => {
        close(true);
        return {
          text: t('datahosts.form.create.toasts.success.text'),
        };
      },
      text: t('datahosts.form.create.toasts.loading.text'),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     */
    open: () => {
      host.value = initHost();
      resetCreateHost();
      resetUpdateHost();

      releases.value = initReleases();
      resetUpsertRelease();

      step.value = 'general';
      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" maxWidth="1000" scrollable>
    <v-card :title="t('datahosts.form.create.title')" :prependIcon="mdiApi">
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #text>
        <DataHostFormUpsert
          v-model="host"
          v-model:valid="isValid"
          :readonly="isLoading"
        />

        <v-expansion-panels
          :model-value="SUPPORTED_RELEASES[0]"
          variant="accordion"
          color="primary"
          flat
          multiple
          class="border-thin border-primary border-opacity-75 mt-4"
        >
          <v-expansion-panel
            v-for="release of releases"
            :key="release.releaseId"
            :value="release.releaseId"
          >
            <template #title>
              <div class="d-flex align-center ga-2 w-100">
                <span>COUNTER</span>

                <DataHostReleaseIdChip
                  :model-value="release"
                  density="comfortable"
                  size="small"
                />

                <v-spacer />

                <v-fade-transition>
                  <v-chip
                    v-if="release.supported"
                    :prepend-icon="mdiCheck"
                    :text="
                      t('datahost-releases.card.fields.supported.states.true')
                    "
                    variant="text"
                    color="green"
                  />
                </v-fade-transition>
              </div>
            </template>

            <template #text>
              <DataHostReleaseFormUpsert
                :model-value="release"
                v-model:valid="isValid"
                :readonly="isLoading"
              />
            </template>
          </v-expansion-panel>
        </v-expansion-panels>
      </template>

      <template #actions>
        <v-btn
          :text="t('datahosts.form.create.actions.cancel.label')"
          :append-icon="mdiClose"
          :disabled="isLoading"
          variant="text"
          @click="close()"
        />

        <v-btn
          :text="t('datahosts.form.create.actions.submit.label')"
          :append-icon="mdiContentSave"
          :loading="isLoading"
          :disabled="!isValid"
          variant="tonal"
          color="green"
          @click="push()"
        />
      </template>
    </v-card>
  </v-dialog>
</template>
