<script setup lang="ts">
  import { mdiCalendarEnd, mdiCalendarStart, mdiTools } from '@mdi/js';
  import { useI18n } from 'vue-i18n';

  import type {
    CreateDataHostReport,
    UpdateDataHostReport,
  } from '~/models/datahost-report/dto';

  import CounterParamsForm from '@/components/counter/params/Form.vue';
  import FormSection from '@/components/FormSection.vue';
  import MonthInput from '@/components/MonthInput.vue';

  defineProps<{
    readonly?: boolean;
  }>();

  const { t } = useI18n();

  const isValid = defineModel<boolean>('valid', { default: false });
  const report = defineModel<CreateDataHostReport | UpdateDataHostReport>({
    required: true,
  });

  /**
   * Cycle supported state
   * - `true`: means supported
   * - `false`: means unsupported
   * - `null`: don't override
   */
  function cycleSupported(): void {
    switch (report.value.supported) {
      case true:
        report.value.supported = false;
        break;

      case false:
        report.value.supported = null;
        break;

      default:
        report.value.supported = true;
        break;
    }
  }
</script>

<template>
  <v-form v-model="isValid">
    <v-row>
      <v-col cols="12">
        <v-checkbox
          :model-value="report.supported"
          :indeterminate="report.supported === null"
          :label="t('datahost-reports.form.fields.supported.label')"
          :hint="t('datahost-reports.form.fields.supported.description')"
          :readonly="readonly"
          hide-details="auto"
          persistent-hint
          clearable
          @update:model-value="cycleSupported()"
        />
      </v-col>
    </v-row>

    <v-fade-transition>
      <v-divider v-if="report.supported !== false" variant="dashed" />
    </v-fade-transition>

    <v-slide-y-transition>
      <v-row v-if="report.supported !== false">
        <v-col cols="12" sm="6">
          <MonthInput
            v-model="report.firstMonthAvailable"
            :label="t('datahost-reports.form.fields.firstMonthAvailable.label')"
            :hint="
              t('datahost-reports.form.fields.firstMonthAvailable.description')
            "
            :prepend-icon="mdiCalendarStart"
            hide-details="auto"
            variant="underlined"
            persistent-hint
            clearable
          />
        </v-col>

        <v-col cols="12" sm="6">
          <MonthInput
            v-model="report.lastMonthAvailable"
            :label="t('datahost-reports.form.fields.lastMonthAvailable.label')"
            :hint="
              t('datahost-reports.form.fields.lastMonthAvailable.description')
            "
            :prepend-icon="mdiCalendarEnd"
            hide-details="auto"
            variant="underlined"
            persistent-hint
            clearable
          />
        </v-col>

        <v-col cols="12">
          <FormSection
            :title="t('datahost-reports.form.fields.params.label')"
            :icon="mdiTools"
          >
            <p>{{ t('datahost-reports.form.fields.params.description') }}</p>

            <CounterParamsForm v-model="report.params" :readonly="readonly" />
          </FormSection>
        </v-col>
      </v-row>
    </v-slide-y-transition>
  </v-form>
</template>
