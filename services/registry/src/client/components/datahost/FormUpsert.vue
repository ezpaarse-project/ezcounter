<script setup lang="ts">
  import { mdiRename, mdiTools } from '@mdi/js';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { CreateDataHost, UpdateDataHost } from '~/models/datahost/dto';

  import CounterParamsForm from '@/components/counter/params/Form.vue';
  import FormSection from '@/components/FormSection.vue';

  defineProps<{
    readonly?: boolean;
  }>();

  const { t } = useI18n();

  const isValid = defineModel<boolean>('valid', { default: false });
  const host = defineModel<CreateDataHost | UpdateDataHost>({ required: true });

  const rules = computed(() => ({
    name: [
      (value: string): true | string =>
        Boolean(value) || t('app.rules.required'),
    ],
  }));
</script>

<template>
  <v-form v-model="isValid">
    <v-row>
      <v-col cols="12">
        <v-text-field
          v-model="host.name"
          :label="`${t('datahosts.form.fields.name.label')} *`"
          :rules="rules.name"
          :prepend-icon="mdiRename"
          :readonly="readonly"
          variant="underlined"
          hide-details="auto"
        />
      </v-col>

      <v-col cols="12">
        <FormSection
          :title="t('datahosts.form.fields.params.label')"
          :icon="mdiTools"
        >
          <p>{{ t('datahosts.form.fields.params.description') }}</p>

          <CounterParamsForm v-model="host.params" :readonly="readonly" />
        </FormSection>
      </v-col>
    </v-row>
  </v-form>
</template>
