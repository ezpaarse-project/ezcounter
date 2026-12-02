<script setup lang="ts">
  import { mdiClose, mdiContentSave, mdiFile } from '@mdi/js';
  import { ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type {
    CreateDataHostReport,
    DataHostReport,
    UpdateDataHostReport,
  } from '~/models/datahost-report/dto';

  import DataHostReleaseIdChip from '@/components/datahost-release/IdChip.vue';
  import { useUpsertDataHostReport } from '@/composables/queries/datahosts-reports';
  import { STANDARD_REPORTS, STANDARD_VIEWS } from '@/lib/consts';
  import { useToastsStore } from '@/stores/toasts';

  import Form from './FormUpsert.vue';

  /** Standard reports/views supported by ezCOUNTER */
  const SUPPORTED_REPORTS = [...STANDARD_REPORTS, ...STANDARD_VIEWS].toSorted();

  const { dataHostId, releaseId } = defineProps<{
    dataHostId: string;
    releaseId: '5' | '5.1';
  }>();

  const emit = defineEmits<{
    submit: [DataHostReport];
  }>();

  const initReport = (
    report?: DataHostReport
  ): CreateDataHostReport | UpdateDataHostReport => ({
    dataHostId: report?.dataHostId ?? dataHostId,
    firstMonthAvailable: report?.firstMonthAvailable ?? null,
    lastMonthAvailable: report?.lastMonthAvailable ?? null,
    params: report?.params ?? {},
    releaseId: report?.releaseId ?? releaseId,
    reportId: report?.reportId ?? '',
    supported: report?.supported ?? null,
  });

  const { mutateAsync: upsertAsync, isLoading } = useUpsertDataHostReport();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const isValid = shallowRef(false);
  const isEditing = shallowRef(false);
  const model = ref<CreateDataHostReport | UpdateDataHostReport>(initReport());

  /**
   * Close the dialog
   *
   * @param payload - Optional payload to submit
   */
  function close(payload?: DataHostReport): void {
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
          `datahost-reports.form.${isEditing.value ? 'update' : 'create'}.toasts.error.text`,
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
            `datahost-reports.form.${isEditing.value ? 'update' : 'create'}.toasts.success.text`
          ),
        };
      },
      text: t(
        `datahost-reports.form.${isEditing.value ? 'update' : 'create'}.toasts.loading.text`
      ),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Release to edit
     */
    open: (data?: DataHostReport) => {
      model.value = initReport(data);
      isEditing.value = Boolean(data);

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="800">
    <v-card
      :title="
        t(`datahost-reports.form.${isEditing ? 'update' : 'create'}.title`)
      "
      :prependIcon="mdiFile"
    >
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #text>
        <v-form v-model="isValid">
          <v-row>
            <v-col>
              <v-combobox
                :model-value="model.reportId.toUpperCase()"
                :items="SUPPORTED_REPORTS"
                :label="`${t('datahost-reports.form.fields.reportId.label')} *`"
                :rules="[(val) => !!val || t('app.rules.required')]"
                :prepend-icon="mdiFile"
                :readonly="isEditing"
                hide-details="auto"
                variant="underlined"
                @update:model-value="model.reportId = $event.toLowerCase()"
              >
                <template #append>
                  <DataHostReleaseIdChip
                    :model-value="{ releaseId }"
                    density="comfortable"
                    size="small"
                  />
                </template>
              </v-combobox>
            </v-col>
          </v-row>
        </v-form>

        <Form v-model="model" v-model:valid="isValid" :loading="isLoading" />
      </template>

      <template #actions>
        <v-btn
          :text="
            t(
              `datahost-reports.form.${isEditing ? 'update' : 'create'}.actions.cancel.label`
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
              `datahost-reports.form.${isEditing ? 'update' : 'create'}.actions.submit.label`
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
