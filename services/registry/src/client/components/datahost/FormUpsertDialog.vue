<script lang="ts">
  import { useI18n } from 'vue-i18n';

  import type { CreateDataHost, UpdateDataHost } from '~/models/datahost/dto';

  const DEFAULT_VALUE: CreateDataHost | UpdateDataHost = {
    name: '',
    params: {},
  } as const;
</script>

<script setup lang="ts">
  import { mdiClose } from '@mdi/js';
  import { computed, ref, shallowRef } from 'vue';

  import type { DataHost } from '~/models/datahost/dto';

  import {
    useCreateDataHost,
    useUpdateDataHost,
  } from '@/composables/queries/datahosts';
  import { useToastsStore } from '@/stores/toasts';

  import Form from './FormUpsert.vue';

  const emit = defineEmits<{
    submit: [DataHost];
  }>();

  const { createDataHost, createStatus } = useCreateDataHost();
  const { updateDataHost, updateStatus } = useUpdateDataHost();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const model = ref<CreateDataHost | UpdateDataHost>(DEFAULT_VALUE);

  const isEditing = computed(() => Boolean(model.value.id));

  const isLoading = computed(
    () => createStatus.value === 'loading' || updateStatus.value === 'loading'
  );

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
   * Update or create data host
   */
  function push(): void {
    const edit = isEditing.value;

    let promise = edit
      ? updateDataHost(model.value as UpdateDataHost)
      : createDataHost(model.value);

    addToast({
      error: (error) => ({ text: error.message }),
      promise,
      success: (data) => {
        close(data.content);
        return {
          text: t(`datahosts.form.toasts.${edit ? 'edited' : 'created'}.text`),
        };
      },
      text: 'Pending',
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Data host to edit
     */
    open: (data?: DataHost) => {
      model.value = data
        ? {
            id: data.id,
            name: data.name,
            params: data.params,
          }
        : { ...DEFAULT_VALUE };

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="800">
    <Form v-model="model" :loading="isLoading" @submit="push()">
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
