<script setup lang="ts">
  import { mdiApi, mdiClose, mdiContentSave } from '@mdi/js';
  import { computed, ref, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type {
    CreateDataHost,
    DataHost,
    UpdateDataHost,
  } from '~/models/datahost/dto';

  import {
    useCreateDataHost,
    useUpdateDataHost,
  } from '@/composables/queries/datahosts';
  import { useToastsStore } from '@/stores/toasts';

  import Form from './FormUpsert.vue';

  defineProps<{
    subtitle?: string;
  }>();

  const emit = defineEmits<{
    submit: [DataHost];
  }>();

  const initHost = (host?: DataHost): CreateDataHost | UpdateDataHost => ({
    enabled: host?.enabled ?? true,
    id: host?.id,
    name: host?.name ?? '',
    params: host?.params ?? {},
    requiredAuth: host?.requiredAuth ?? {},
  });

  const { mutateAsync: createAsync, isLoading: isCreateLoading } =
    useCreateDataHost();
  const { mutateAsync: updateAsync, isLoading: isUpdateLoading } =
    useUpdateDataHost();

  const { addToast } = useToastsStore();
  const { t } = useI18n();

  const isOpen = shallowRef(false);
  const isValid = shallowRef(false);
  const isEditing = shallowRef(false);
  const model = ref<CreateDataHost | UpdateDataHost>(initHost());

  const isLoading = computed(
    () => isCreateLoading.value || isUpdateLoading.value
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
    if (!model.value) {
      return;
    }

    let promise = isEditing.value
      ? updateAsync(model.value as UpdateDataHost)
      : createAsync(model.value);

    addToast({
      error: (error) => ({
        text: t(
          `datahosts.form.${isEditing.value ? 'update' : 'create'}.toasts.error.text`,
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
            `datahosts.form.${isEditing.value ? 'update' : 'create'}.toasts.success.text`
          ),
        };
      },
      text: t(
        `datahosts.form.${isEditing.value ? 'update' : 'create'}.toasts.loading.text`
      ),
    });
  }

  defineExpose({
    /**
     * Open the dialog
     *
     * @param data - Data host to edit
     */
    open: (data?: DataHost) => {
      model.value = initHost(data);
      isEditing.value = Boolean(data);

      isOpen.value = true;
    },
  });
</script>

<template>
  <v-dialog v-model="isOpen" max-width="800">
    <v-card
      :title="t(`datahosts.form.${isEditing ? 'update' : 'create'}.title`)"
      :subtitle
      :prependIcon="mdiApi"
    >
      <template #append>
        <v-btn :icon="mdiClose" variant="text" @click="close()" />
      </template>

      <template #text>
        <Form v-model="model" v-model:valid="isValid" :loading="isLoading" />
      </template>

      <template #actions>
        <v-btn
          :text="
            t(
              `datahosts.form.${isEditing ? 'update' : 'create'}.actions.cancel.label`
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
              `datahosts.form.${isEditing ? 'update' : 'create'}.actions.submit.label`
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
