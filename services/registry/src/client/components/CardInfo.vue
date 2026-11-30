<script lang="ts">
  export type InfoField<Type extends Record<string, unknown>> = {
    label: string;
    value: keyof Type;
  };
</script>

<script setup lang="ts" generic="Type extends Record<string, unknown>">
  defineProps<{
    fields: InfoField<Type>[];
  }>();

  const model = defineModel<Type>({ required: true });
</script>

<template>
  <v-row dense class="text-body-medium">
    <template v-for="field of fields" :key="field.value" ">
      <v-col cols="6" class="text-medium-emphasis">
        <slot
          :name="`label.${field.value.toString()}`"
          :field="field"
          :value="field.label"
        >
          {{ field.label }}
        </slot>
      </v-col>

      <v-col cols="6">
        <slot
          :name="`value.${field.value.toString()}`"
          :field="field"
          :value="model[field.value]"
        >
          {{ model[field.value] }}
        </slot>
      </v-col>
    </template>
  </v-row>
</template>
