<script setup lang="ts">
  import { mdiClose } from '@mdi/js';
  import { computed, ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '~/models/datahost/dto';

  import { useDeleteDataHost } from '@/composables/queries/datahosts';
  import { useToastsStore } from '@/stores/toasts';

  import Form from './FormDelete.vue';

  const emit = defineEmits<{
    submit: [DataHost];
  }>();

  const { deleteDataHost, deleteStatus } = useDeleteDataHost();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const model = ref<DataHost | undefined>();

  const isLoading = computed(() => deleteStatus.value === 'loading');

  /**
   * Close the dialog
   *
   * @param payload - Optional payload to submit
   */
  function close(payload?: DataHost): void {
    if (payload) {
      emit('submit', payload);
    }

    isOpen.value = false;
  }

  /**
   * Delete data host
   */
  function del(): void {
    if (!model.value) {
      return;
    }

    let promise = deleteDataHost(model.value);

    addToast({
      error: (error) => {
        close();
        return { text: error.message };
      },
      promise,
      success: () => {
        close(model.value);
        return {
          text: t('datahosts.form.toasts.deleted.text'),
        };
      },
      text: 'Pending',
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Data host to delete
     */
    open: (data: DataHost) => {
      model.value = data;

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="500">
    <Form v-model="model" :loading="isLoading" @submit="del()">
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #actions>
        <v-btn
          :text="t('datahosts.form.actions.cancel.label')"
          :append-icon="mdiClose"
          :disabled="isLoading"
          variant="text"
          @click="close()"
        />
      </template>
    </Form>
  </v-dialog>
</template>
