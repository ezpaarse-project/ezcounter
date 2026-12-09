<script setup lang="ts">
  import {
    mdiApi,
    mdiCheck,
    mdiClose,
    mdiDelete,
    mdiOpenInNew,
    mdiPencil,
  } from '@mdi/js';
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { DataHost } from '~/models/datahost/dto';

  import CardInfo, { type InfoField } from '@/components/CardInfo.vue';

  const { t } = useI18n();

  defineEmits<{
    'click:update': [item: DataHost];
    'click:delete': [item: DataHost];
    'click:refresh': [force: boolean];
  }>();

  const host = defineModel<DataHost>({ required: true });

  const fields = computed((): InfoField<DataHost>[] => [
    {
      label: t('datahosts.card.fields.enabled.label'),
      value: 'enabled',
    },
    {
      label: t('datahosts.card.fields.requiredAuth.label'),
      value: 'requiredAuth',
    },
  ]);
</script>

<template>
  <v-card :title="host.name" :prependIcon="mdiApi">
    <template #append>
      <v-btn
        v-tooltip:top="t('datahosts.card.actions.update.label')"
        :icon="mdiPencil"
        color="blue"
        variant="text"
        density="comfortable"
        @click="$emit('click:update', host)"
        class="ml-2"
      />

      <v-btn
        v-tooltip:top="t('datahosts.card.actions.delete.label')"
        :icon="mdiDelete"
        color="red"
        variant="text"
        density="comfortable"
        @click="$emit('click:delete', host)"
        class="ml-2"
      />
    </template>

    <template #text>
      <CardInfo :modelValue="host" :fields>
        <template #[`value.enabled`]="{ value }">
          {{ t(`datahosts.card.fields.enabled.states.${value}`) }}

          <v-icon v-if="value === true" :icon="mdiCheck" color="green" />
          <v-icon v-if="value === false" :icon="mdiClose" color="red" />
        </template>

        <template #[`value.requiredAuth`]="{ value }">
          <template v-for="(isRequired, key) in value">
            <div v-if="isRequired === true" :key="key">
              {{ t(`datahosts.card.fields.requiredAuth.fields.${key}.label`) }}
            </div>
          </template>
        </template>
      </CardInfo>
    </template>

    <template v-if="host.sourceURL" #actions>
      <v-btn
        :text="t('datahosts.card.actions.open-source.label')"
        :href="host.sourceURL"
        :appendIcon="mdiOpenInNew"
        color="primary"
        variant="text"
        density="comfortable"
      />
    </template>
  </v-card>
</template>
