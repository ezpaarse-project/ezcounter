<script setup lang="ts">
  import {
    mdiApi,
    mdiCalendar,
    mdiCalendarStart,
    mdiCheckDecagram,
    mdiCheckDecagramOutline,
    mdiCursorText,
    mdiLock,
    mdiTools,
  } from '@mdi/js';
  import { formatDate } from 'date-fns';
  import { computed, h, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { VIcon } from 'vuetify/components';

  import type {
    CreateDataHostRelease,
    UpdateDataHostRelease,
  } from '~/models/datahost-release/dto';

  import CounterParamsForm from '@/components/counter/params/Form.vue';
  import FormSection from '@/components/FormSection.vue';
  import MonthInput from '@/components/MonthInput.vue';

  defineProps<{
    readonly?: boolean;
  }>();

  const { t } = useI18n();

  const isValid = defineModel<boolean>('valid', { default: false });
  const release = defineModel<CreateDataHostRelease | UpdateDataHostRelease>({
    required: true,
  });

  // Internal ref for required auth params
  const requiredAuth = ref({ ...release.value.requiredAuth });

  /**
   * Validation rules
   */
  const rules = computed(() => ({
    baseURL: [
      (value: string): true | string =>
        Boolean(value) || t('app.rules.required'),
      (value: string): true | string =>
        URL.canParse(value) || t('app.rules.invalidURL'),
    ],
    periodFormat: [
      (value: string): true | string => {
        try {
          formatDate(new Date(), value);
          return true;
        } catch {
          return t('app.rules.invalidFormat');
        }
      },
    ],
  }));

  /**
   * Autocomplete items for period format
   */
  const periodItems = computed(() =>
    ['yyyy-MM', 'yyyy-MM-dd'].map((format) => ({
      props: {
        subtitle: formatDate(new Date(), format),
      },
      title: format,
      value: format,
    }))
  );

  /**
   * Example using current period format
   */
  const periodExample = computed(() =>
    formatDate(new Date(), release.value.periodFormat ?? 'yyyy-MM-dd')
  );

  // Sync required auth params
  watch(
    requiredAuth,
    (val) => {
      release.value.requiredAuth = val;
    },
    { deep: true }
  );
</script>

<template>
  <v-form v-model="isValid">
    <v-row>
      <v-col cols="12">
        <v-checkbox
          v-model="release.supported"
          :label="t('datahost-releases.form.fields.supported.label')"
          :readonly="readonly"
          hide-details
        />
      </v-col>
    </v-row>

    <v-fade-transition>
      <v-divider v-if="release.supported" variant="dashed" />
    </v-fade-transition>

    <v-slide-y-transition>
      <v-row v-if="release.supported">
        <v-col cols="12">
          <v-text-field
            v-model="release.baseURL"
            :label="`${t('datahost-releases.form.fields.baseURL.label')} *`"
            :rules="rules.baseURL"
            :prepend-icon="mdiApi"
            :readonly="readonly"
            variant="underlined"
            hide-details="auto"
          />
        </v-col>

        <v-col cols="12" sm="6">
          <v-checkbox
            v-model="release.compliant"
            :label="t('datahost-releases.form.fields.compliant.label')"
            :hint="t('datahost-releases.form.fields.compliant.description')"
            :true-icon="
              () =>
                h(VIcon, { icon: mdiCheckDecagram, size: 24, color: 'success' })
            "
            :false-icon="mdiCheckDecagramOutline"
            hide-details="auto"
            density="compact"
            color="primary"
            persistent-hint
          />
        </v-col>

        <v-col cols="12">
          <FormSection
            :title="t('datahost-releases.form.fields.requiredAuth.label')"
            :icon="mdiLock"
            :model-value="true"
          >
            <v-row>
              <v-col cols="12" sm="6">
                <v-checkbox
                  v-model="requiredAuth.customer_id"
                  :label="
                    t(
                      'datahost-releases.form.fields.requiredAuth.fields.customer_id.label'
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
                      'datahost-releases.form.fields.requiredAuth.fields.requestor_id.label'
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
                    t(
                      'datahost-releases.form.fields.requiredAuth.fields.api_key.label'
                    )
                  "
                  density="compact"
                  hide-details
                />
              </v-col>
            </v-row>
          </FormSection>
        </v-col>

        <v-col cols="12" sm="6">
          <MonthInput
            v-model="release.availableSince"
            :label="t('datahost-releases.form.fields.availableSince.label')"
            :hint="
              t('datahost-releases.form.fields.availableSince.description')
            "
            :prepend-icon="mdiCalendarStart"
            hide-details="auto"
            variant="underlined"
            persistent-hint
            clearable
          />
        </v-col>

        <v-col cols="12" sm="6">
          <v-combobox
            v-model="release.periodFormat"
            :label="t('datahost-releases.form.fields.periodFormat.label')"
            :hint="t('datahost-releases.form.fields.periodFormat.description')"
            :prepend-icon="mdiCalendar"
            :items="periodItems"
            :return-object="false"
            hide-details="auto"
            placeholder="yyyy-MM-dd"
            variant="underlined"
            persistent-hint
            hide-no-data
            clearable
          >
            <template v-if="release.periodFormat" #append-inner>
              {{ periodExample }}
            </template>
          </v-combobox>
        </v-col>

        <v-col cols="12" sm="6">
          <v-text-field
            v-model="release.paramsSeparator"
            :label="t('datahost-releases.form.fields.paramsSeparator.label')"
            :hint="
              t('datahost-releases.form.fields.paramsSeparator.description')
            "
            :prepend-icon="mdiCursorText"
            hide-details="auto"
            placeholder="|"
            variant="underlined"
            persistent-hint
            clearable
          />
        </v-col>

        <v-col cols="12">
          <FormSection
            :title="t('datahost-releases.form.fields.params.label')"
            :icon="mdiTools"
          >
            <p>{{ t('datahost-releases.form.fields.params.description') }}</p>

            <CounterParamsForm v-model="release.params" :readonly="readonly" />
          </FormSection>
        </v-col>
      </v-row>
    </v-slide-y-transition>
  </v-form>
</template>
