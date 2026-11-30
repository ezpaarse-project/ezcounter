<script setup lang="ts">
  import {
    mdiCheck,
    mdiCheckDecagram,
    mdiCheckDecagramOutline,
    mdiClose,
    mdiDelete,
    mdiNumeric,
    mdiPencil,
  } from '@mdi/js';
  import { formatDate } from 'date-fns';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHostRelease } from '~/models/datahost-release/dto';

  import CardInfo, { type InfoField } from '@/components/CardInfo.vue';

  import DataHostReleaseIdChip from './IdChip.vue';

  const { t } = useI18n();

  defineEmits<{
    'click:update': [item: DataHostRelease];
    'click:delete': [item: DataHostRelease];
  }>();

  const release = defineModel<DataHostRelease>({ required: true });

  const fields = computed((): InfoField<DataHostRelease>[] => [
    {
      label: t('datahost-releases.card.fields.supported.label'),
      value: 'supported',
    },
    {
      label: t('datahost-releases.card.fields.baseURL.label'),
      value: 'baseURL',
    },
    {
      label: t('datahost-releases.card.fields.compliant.label'),
      value: 'compliant',
    },
    {
      label: t('datahost-releases.card.fields.requiredAuth.label'),
      value: 'requiredAuth',
    },
    {
      label: t('datahost-releases.card.fields.periodFormat.label'),
      value: 'periodFormat',
    },
    {
      label: t('datahost-releases.card.fields.paramsSeparator.label'),
      value: 'paramsSeparator',
    },
  ]);

  /**
   * Example using current period format
   */
  const periodExample = computed(() =>
    formatDate(new Date(), release.value.periodFormat ?? 'yyyy-MM-dd')
  );
</script>

<template>
  <v-card :prependIcon="mdiNumeric">
    <template #title>
      <div class="d-flex align-center ga-2">
        <span>COUNTER</span>

        <DataHostReleaseIdChip
          :model-value="release"
          density="comfortable"
          size="small"
        />
      </div>
    </template>

    <template #append>
      <v-btn
        v-tooltip:top="t('datahost-releases.card.actions.update.label')"
        :icon="mdiPencil"
        color="blue"
        variant="text"
        density="comfortable"
        @click="$emit('click:update', release)"
        class="ml-2"
      />

      <v-btn
        v-tooltip:top="t('datahost-releases.card.actions.delete.label')"
        :icon="mdiDelete"
        color="red"
        variant="text"
        density="comfortable"
        @click="$emit('click:delete', release)"
        class="ml-2"
      />
    </template>

    <template #text>
      <CardInfo :modelValue="release" :fields>
        <template #[`value.supported`]="{ value }">
          {{ t(`datahost-releases.card.fields.supported.states.${value}`) }}

          <v-icon v-if="value === true" :icon="mdiCheck" color="green" />
          <v-icon v-if="value === false" :icon="mdiClose" color="red" />
        </template>

        <template #[`value.compliant`]="{ value }">
          {{ t(`datahost-releases.card.fields.compliant.states.${value}`) }}

          <v-icon
            v-if="value === true"
            :icon="mdiCheckDecagram"
            color="green"
          />
        </template>

        <template #[`value.requiredAuth`]="{ value }">
          <template v-for="(isRequired, key) in value">
            <div v-if="isRequired === true" :key="key">
              {{
                t(
                  `datahost-releases.card.fields.requiredAuth.fields.${key}.label`
                )
              }}
            </div>
          </template>
        </template>

        <template #[`value.periodFormat`]="{ value }">
          {{ value }}
          <span class="text-disabled">({{ periodExample }})</span>
        </template>
      </CardInfo>
    </template>
  </v-card>
</template>
