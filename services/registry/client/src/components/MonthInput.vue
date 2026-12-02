<script setup lang="ts" generic="Multiple extends boolean = false">
  import { shallowRef } from 'vue';
  import { VMonthPicker } from 'vuetify/labs/VMonthPicker';

  type Value = Multiple extends true ? string[] : string;

  defineProps<{
    label: string;
    hint?: string;
    multiple?: Multiple;
    prependIcon?: string;
    persistentHint?: boolean;
    clearable?: boolean;
    variant?:
      | 'filled'
      | 'outlined'
      | 'plain'
      | 'solo'
      | 'solo-filled'
      | 'solo-inverted'
      | 'underlined'
      | undefined;
  }>();

  const month = defineModel<Value | null>({
    required: false,
  });

  const isOpen = shallowRef(false);
</script>

<template>
  <v-menu
    v-model="isOpen"
    :close-on-content-click="false"
    min-width="auto"
    transition="scale-transition"
  >
    <template #activator="{ props }">
      <v-text-field
        v-model="month"
        :label
        :hint
        :variant
        :prepend-icon
        :persistent-hint
        :clearable
        readonly
        v-bind="props"
      />
    </template>

    <VMonthPicker
      v-model="month"
      :multiple
      @update:model-value="isOpen = false"
    />
  </v-menu>
</template>
