<script setup lang="ts">
  import { mdiClose, mdiDelete, mdiFile } from '@mdi/js';
  import { ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHostReport } from '~/models/datahost-report/dto';

  import { useDeleteDataHostRelease } from '~/client/composables/queries/datahosts-releases';

  import { useToastsStore } from '@/stores/toasts';

  const emit = defineEmits<{
    submit: [DataHostReport];
  }>();

  const { mutateAsync, isLoading } = useDeleteDataHostRelease();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const model = ref<DataHostReport | undefined>();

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
   * Delete report
   */
  function del(): void {
    if (!model.value) {
      return;
    }

    let promise = mutateAsync(model.value);

    addToast({
      error: (error) => {
        close();
        return {
          text: t('datahost-reports.form.delete.toasts.error.text', {
            error: error.message,
          }),
        };
      },
      promise,
      success: () => {
        close(model.value);
        return {
          text: t('datahost-reports.form.delete.toasts.success.text'),
        };
      },
      text: t('datahost-reports.form.delete.toasts.loading.text'),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Report to delete
     */
    open: (data: DataHostReport) => {
      model.value = data;

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="500">
    <v-card
      :title="t(`datahost-reports.form.delete.title`)"
      :text="t('datahost-reports.form.delete.description')"
      :prependIcon="mdiFile"
    >
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #actions>
        <v-btn
          :text="t('datahost-reports.form.delete.actions.cancel.label')"
          :append-icon="mdiClose"
          :disabled="isLoading"
          variant="text"
          @click="close()"
        />

        <v-btn
          :text="t('datahost-reports.form.delete.actions.submit.label')"
          :append-icon="mdiDelete"
          :loading="isLoading"
          variant="elevated"
          color="red"
          @click="del()"
        />
      </template>
    </v-card>
  </v-dialog>
</template>
