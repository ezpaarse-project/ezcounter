import { useQuery } from '@pinia/colada';
import { type ComputedRef, computed } from 'vue';

import type { AppPublicConfig } from '~/lib/config.ts';

import { $fetch } from '@/lib/api';

// oxlint-disable-next-line no-magic-numbers
const CACHE_DURATION = 1000 * 60 * 60 * 6;

type UseAPIConfigReturn = {
  apiConfig: ComputedRef<AppPublicConfig | undefined>;
};

export function useAPIConfig(): UseAPIConfigReturn {
  const { data } = useQuery({
    gcTime: CACHE_DURATION,
    key: ['config'],
    query: ({ signal }) => $fetch('/config/', { signal }),
  });

  return {
    apiConfig: computed(() => data.value?.content),
  };
}
