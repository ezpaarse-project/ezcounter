<script lang="ts">
  import {
    mdiCheckCircleOutline,
    mdiClose,
    mdiCloseCircleOutline,
    mdiInformationOutline,
  } from '@mdi/js';
  import { useI18n } from 'vue-i18n';

  import type { ToastType } from '@/stores/toasts';

  const TYPE_ICONS: Record<ToastType, string> = {
    error: mdiCloseCircleOutline,
    info: mdiInformationOutline,
    success: mdiCheckCircleOutline,
  } as const;
</script>

<script setup lang="ts">
  import type { SnackbarQueueMessage } from 'vuetify';
  import { storeToRefs } from 'pinia';
  import { computed } from 'vue';

  import { type ToastMessage, useToastsStore } from '@/stores/toasts';

  type SnackMessage = Exclude<SnackbarQueueMessage, string> & { id: number };

  const store = useToastsStore();
  const { messages } = storeToRefs(store);

  const { t } = useI18n();

  /**
   * Transform a ToastMessage (custom format) into SnackMessage (vuetify)
   *
   * @param msg - The ToastMessage
   * @param [type] - type override
   *
   * @returns The SnackMessage
   */
  function toastToSnack(
    msg: ToastMessage & { id?: number },
    type?: ToastType
  ): SnackMessage {
    const color = type ?? msg.type;

    return {
      color,
      id: msg.id ?? -1,
      prependIcon: color && TYPE_ICONS[color],
      text: msg.text,
      timeout: msg.timeout,
    };
  }

  const pending = computed<SnackMessage[]>({
    // Transform all messages to be shown to vuetify
    get: () =>
      messages.value.map((msg) => {
        const { promise, success, error } = msg;
        const defError = new Error(t('app.errors.unknown'));

        return Object.assign(toastToSnack(msg), {
          error: error
            ? (payload): SnackMessage =>
                toastToSnack(error(payload ?? defError), 'error')
            : undefined,
          promise,
          success: success
            ? (payload): SnackMessage =>
                toastToSnack(success(payload), 'success')
            : undefined,
        } satisfies SnackbarQueueMessage);
      }),
    // Remove from messages the messages already handled
    set: (stack) => {
      const ids = new Set(stack.map(({ id }) => id));
      messages.value = messages.value.filter(({ id }) => ids.has(id));
    },
  });
</script>

<template>
  <v-snackbar-queue
    v-model="pending"
    timeout="5000"
    location="bottom end"
    total-visible="5"
  >
    <template #actions="{ props }">
      <v-btn :icon="mdiClose" density="comfortable" v-bind="props" />
    </template>
  </v-snackbar-queue>
</template>
