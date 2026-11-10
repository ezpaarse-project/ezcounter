<script setup lang="ts">
  defineProps<{
    title: string;
    icon: string;
  }>();

  const isOpen = defineModel<boolean>({ default: true });
</script>

<template>
  <v-card :title="title" :prepend-icon="icon" variant="outlined">
    <template #text>
      <slot />
    </template>
  </v-card>
</template>
