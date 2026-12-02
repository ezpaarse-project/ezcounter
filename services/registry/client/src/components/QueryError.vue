<script setup lang="ts">
  import { whenever } from '@vueuse/core';
  import { shallowRef } from 'vue';

  const model = defineModel<Error | null>({ required: true });

  const open = shallowRef(false);

  whenever(
    () => Boolean(model),
    () => (open.value = true)
  );
</script>

<template>
  <v-alert
    v-model="open"
    :title="model?.name"
    :text="model?.message"
    type="error"
    closable
  />
</template>
