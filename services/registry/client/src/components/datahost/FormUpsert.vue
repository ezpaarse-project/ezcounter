<script setup lang="ts">
  import { mdiLock, mdiRename, mdiTools } from '@mdi/js';
  import { computed, ref, watch } from 'vue';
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

  // Internal ref for required auth params
  const requiredAuth = ref({ ...host.value.requiredAuth });

  const rules = computed(() => ({
    name: [
      (value: string): true | string =>
        Boolean(value) || t('app.rules.required'),
    ],
  }));

  // Sync required auth params
  watch(
    requiredAuth,
    (val) => {
      host.value.requiredAuth = val;
    },
    { deep: true }
  );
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
        <v-checkbox
          v-model="host.enabled"
          :label="t('datahosts.form.fields.enabled.label')"
          :readonly="readonly"
          hide-details
        />
      </v-col>

      <v-col cols="12">
        <FormSection
          :title="t('datahosts.form.fields.requiredAuth.label')"
          :icon="mdiLock"
          :model-value="true"
        >
          <v-row>
            <v-col cols="12" sm="6">
              <v-checkbox
                v-model="requiredAuth.customer_id"
                :label="
                  t(
                    'datahosts.form.fields.requiredAuth.fields.customer_id.label'
                  )
                "
                density="compact"
                hide-details
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-checkbox
                v-model="requiredAuth.requestor_id"
                :label="
                  t(
                    'datahosts.form.fields.requiredAuth.fields.requestor_id.label'
                  )
                "
                density="compact"
                hide-details
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-checkbox
                v-model="requiredAuth.api_key"
                :label="
                  t('datahosts.form.fields.requiredAuth.fields.api_key.label')
                "
                density="compact"
                hide-details
              />
            </v-col>
          </v-row>
        </FormSection>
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
