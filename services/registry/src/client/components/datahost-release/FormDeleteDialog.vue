<script setup lang="ts">
  import { mdiClose, mdiDelete, mdiNumeric } from '@mdi/js';
  import { ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHostRelease } from '~/models/datahost-release/dto';

  import { useDeleteDataHostRelease } from '~/client/composables/queries/datahosts-releases';

  import { useToastsStore } from '@/stores/toasts';

  const emit = defineEmits<{
    submit: [DataHostRelease];
  }>();

  const { mutateAsync, isLoading } = useDeleteDataHostRelease();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const model = ref<DataHostRelease | undefined>();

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
   * Delete release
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
          text: t('datahost-releases.form.delete.toasts.error.text', {
            error: error.message,
          }),
        };
      },
      promise,
      success: () => {
        close(model.value);
        return {
          text: t('datahost-releases.form.delete.toasts.success.text'),
        };
      },
      text: t('datahost-releases.form.delete.toasts.loading.text'),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Release to delete
     */
    open: (data: DataHostRelease) => {
      model.value = data;

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="500">
    <v-card
      :title="t(`datahost-releases.form.delete.title`)"
      :text="t('datahost-releases.form.delete.description')"
      :prependIcon="mdiNumeric"
    >
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #actions>
        <v-btn
          :text="t('datahost-releases.form.delete.actions.cancel.label')"
          :append-icon="mdiClose"
          :disabled="isLoading"
          variant="text"
          @click="close()"
        />

        <v-btn
          :text="t('datahost-releases.form.delete.actions.submit.label')"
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
