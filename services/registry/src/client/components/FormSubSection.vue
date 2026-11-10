<script setup lang="ts">
  defineProps<{
    title: string;
    icon: string;
  }>();

  const isOpen = defineModel<boolean>({ default: false });
</script>

<template>
  <v-expansion-panels
    v-model="isOpen"
    elevation="0"
    variant="accordion"
    rounded
    class="border-thin"
  >
    <v-expansion-panel :value="true">
      <template #title>
        <v-icon :icon="icon" class="mr-2" />

        {{ title }}
      </template>

      <template #text>
        <slot />
      </template>
    </v-expansion-panel>
  </v-expansion-panels>
</template>
