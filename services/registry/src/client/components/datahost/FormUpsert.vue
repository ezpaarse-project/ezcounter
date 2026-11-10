<script setup lang="ts">
  import type { SubmitEventPromise } from 'vuetify';
  import {
    mdiApi,
    mdiContentSave,
    mdiFormatListBulleted,
    mdiRename,
    mdiTools,
    mdiWeb,
  } from '@mdi/js';
  import { computed, shallowRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { CreateDataHost, UpdateDataHost } from '~/models/datahost/dto';

  import CounterParamsForm from '@/components/counter/params/Form.vue';
  import FormSection from '@/components/FormSection.vue';
  import FormSubSection from '@/components/FormSubSection.vue';
  import { useAPIConfig } from '@/composables/useAPIConfig';

  defineProps<{
    loading?: boolean;
  }>();

  defineEmits<{
    submit: [SubmitEventPromise];
  }>();

  const { t } = useI18n();
  const { apiConfig } = useAPIConfig();

  const host = defineModel<CreateDataHost | UpdateDataHost>({ required: true });

  const isValid = shallowRef(false);

  const isEditing = computed(() => Boolean(host.value.id));

  const sourceURL = computed(() => {
    if (!apiConfig.value || !host.value.id || host.value.local) {
      return null;
    }
    return URL.parse(host.value.id, apiConfig.value.source.baseURL);
  });
</script>

<template>
  <v-form id="form" v-model="isValid" @submit.prevent="$emit('submit', $event)">
    <v-card
      :title="t(`datahosts.form.title.${isEditing ? 'update' : 'create'}`)"
      :prependIcon="mdiApi"
    >
      <template #append><slot name="append" /></template>

      <template #text>
        <FormSection
          :title="t('datahosts.form.sections.general.title')"
          :icon="mdiFormatListBulleted"
        >
          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="host.name"
                :label="`${t('datahosts.form.fields.name.label')} *`"
                :rules="[(v) => !!v || t('app.rules.required')]"
                :prepend-icon="mdiRename"
                :disabled="loading"
                variant="underlined"
                hide-details="auto"
              />
            </v-col>

            <v-col cols="12">
              <FormSubSection
                :title="t('datahosts.form.fields.params.label')"
                :icon="mdiTools"
              >
                <p>{{ t('datahosts.form.fields.params.description') }}</p>

                <CounterParamsForm v-model="host.params" :disabled="loading" />
              </FormSubSection>
            </v-col>
          </v-row>
        </FormSection>
      </template>

      <template #actions>
        <div class="d-flex ga-2 w-100">
          <v-btn
            v-if="sourceURL"
            :text="t('datahosts.form.actions.open-source.label')"
            :href="sourceURL.href"
            :prepend-icon="mdiWeb"
            color="primary"
            variant="outlined"
          />

          <v-spacer />

          <slot name="actions" />

          <v-btn
            :text="t('datahosts.form.actions.save.label')"
            :append-icon="mdiContentSave"
            :disabled="!isValid"
            :loading="loading"
            variant="elevated"
            color="green"
            type="submit"
          />
        </div>
      </template>
    </v-card>
  </v-form>
</template>
