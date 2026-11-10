<script setup lang="ts">
  import type { SubmitEventPromise } from 'vuetify';
  import { mdiApi, mdiDelete } from '@mdi/js';
  import { useI18n } from 'vue-i18n';

  defineProps<{
    loading?: boolean;
  }>();

  defineEmits<{
    submit: [SubmitEventPromise];
  }>();

  const { t } = useI18n();
</script>

<template>
  <v-form id="form" @submit.prevent="$emit('submit', $event)">
    <v-card :title="t(`datahosts.form.title.delete`)" :prependIcon="mdiApi">
      <template #append><slot name="append" /></template>

      <template #text>
        <p>{{ t('datahosts.form.description.delete') }}</p>
      </template>

      <template #actions>
        <div class="d-flex ga-2 w-100">
          <v-spacer />

          <slot name="actions" />

          <v-btn
            :text="t('datahosts.form.actions.delete.label')"
            :append-icon="mdiDelete"
            :loading="loading"
            variant="elevated"
            color="red"
            type="submit"
          />
        </div>
      </template>
    </v-card>
  </v-form>
</template>
