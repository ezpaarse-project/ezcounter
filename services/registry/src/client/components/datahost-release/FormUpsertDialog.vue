<script setup lang="ts">
  import { mdiClose, mdiContentSave, mdiNumeric } from '@mdi/js';
  import { ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type {
    CreateDataHostRelease,
    DataHostRelease,
    UpdateDataHostRelease,
  } from '~/models/datahost-release/dto';

  import DataHostReleaseIdChip from '@/components/datahost-release/IdChip.vue';
  import { useUpsertDataHostRelease } from '@/composables/queries/datahosts-releases';
  import { SUPPORTED_RELEASES } from '@/lib/consts';
  import { useToastsStore } from '@/stores/toasts';

  import Form from './FormUpsert.vue';

  const { dataHostId, availableReleases = SUPPORTED_RELEASES } = defineProps<{
    dataHostId: string;
    availableReleases?: ('5' | '5.1')[];
  }>();

  const emit = defineEmits<{
    submit: [DataHostRelease];
  }>();

  const initRelease = (
    release?: DataHostRelease
  ): CreateDataHostRelease | UpdateDataHostRelease => ({
    baseURL: release?.baseURL ?? '',
    dataHostId: release?.dataHostId ?? dataHostId,
    params: release?.params ?? {},
    releaseId: release?.releaseId ?? availableReleases[0],
    requiredAuth: release?.requiredAuth ?? {
      // Customer ID is required per spec, but allow edition
      customer_id: true,
    },
    supported: release?.supported ?? true,
  });

  const { mutateAsync: upsertAsync, isLoading } = useUpsertDataHostRelease();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const isValid = shallowRef(false);
  const isEditing = shallowRef(false);
  const model = ref<CreateDataHostRelease | UpdateDataHostRelease>(
    initRelease()
  );

  /**
   * Close the dialog
   *
   * @param payload - Optional payload to submit
   */
  function close(payload?: DataHostRelease): void {
    if (payload) {
      emit('submit', payload);
    }

    isOpen.value = false;
  }

  /**
   * Update or create release
   */
  function push(): void {
    let promise = upsertAsync(model.value);

    addToast({
      error: (error) => ({
        text: t(
          `datahost-releases.form.${isEditing.value ? 'update' : 'create'}.toasts.error.text`,
          {
            error: error.message,
          }
        ),
      }),
      promise,
      success: (data) => {
        close(data.content);
        return {
          text: t(
            `datahost-releases.form.${isEditing.value ? 'update' : 'create'}.toasts.success.text`
          ),
        };
      },
      text: t(
        `datahost-releases.form.${isEditing.value ? 'update' : 'create'}.toasts.loading.text`
      ),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Release to edit
     */
    open: (data?: DataHostRelease) => {
      model.value = initRelease(data);
      isEditing.value = Boolean(data);

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="800">
    <v-card
      :title="
        t(`datahost-releases.form.${isEditing ? 'update' : 'create'}.title`)
      "
      :prependIcon="mdiNumeric"
    >
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #text>
        <v-form v-model="isValid">
          <v-row>
            <v-col>
              <v-select
                v-model="model.releaseId"
                :items="availableReleases"
                :label="`${t('datahost-releases.form.fields.releaseId.label')} *`"
                :rules="[(val) => !!val || t('app.rules.required')]"
                :prepend-icon="mdiNumeric"
                :readonly="isEditing"
                hide-details="auto"
                variant="underlined"
              >
                <template #item="{ item, props }">
                  <v-list-item v-bind="props">
                    <template #title>
                      <div class="d-flex align-center ga-2">
                        <span>COUNTER</span>

                        <DataHostReleaseIdChip
                          :model-value="{ releaseId: item }"
                          density="comfortable"
                          size="small"
                        />
                      </div>
                    </template>
                  </v-list-item>
                </template>

                <template #selection="{ item }">
                  <div class="d-flex align-center ga-2">
                    <span>COUNTER</span>

                    <DataHostReleaseIdChip
                      :model-value="{ releaseId: item }"
                      density="comfortable"
                      size="small"
                    />
                  </div>
                </template>
              </v-select>
            </v-col>
          </v-row>
        </v-form>

        <Form v-model="model" v-model:valid="isValid" :loading="isLoading" />
      </template>

      <template #actions>
        <v-btn
          :text="
            t(
              `datahost-releases.form.${isEditing ? 'update' : 'create'}.actions.cancel.label`
            )
          "
          :append-icon="mdiClose"
          :disabled="isLoading"
          variant="text"
          @click="close()"
        />

        <v-btn
          :text="
            t(
              `datahost-releases.form.${isEditing ? 'update' : 'create'}.actions.submit.label`
            )
          "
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
