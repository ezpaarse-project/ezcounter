<script setup lang="ts">
  import { computed } from 'vue';

  import { DataHostRelease } from '~/models/datahost-release/dto';

  const release = defineModel<Pick<DataHostRelease, 'releaseId'>>({
    required: true,
  });

  const color = computed(() => {
    switch (release.value.releaseId) {
      case '5.1':
        return 'rgb(203, 252, 220)';
      case '5':
        return 'rgb(205, 233, 250)';

      default:
        return 'gray';
    }
  });
</script>

<template>
  <v-chip :text="release.releaseId" :color="color" variant="flat" label />
</template>
