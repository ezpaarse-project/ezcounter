<script lang="ts">
  type ParamDefinition = (
    | { default: string; type: 'string' }
    | { default: boolean; type: 'boolean' }
    | { default: string[]; type: 'multiple' }
  ) & { options?: string[]; scope: string[] };

  // oxlint-disable-next-line no-magic-numbers
  const generateId = (): string => Math.random().toString(16).slice(2);

  const KNOWN_SCOPES: string[] = ['PR', 'DR', 'TR', 'IR'] as const;

  // Definitions based on https://countermetrics.stoplight.io/docs/counter-sushi-api/au9uaf0yg84mo-counter-api
  const KNOWN_PARAMS: Record<string, ParamDefinition> = {
    access_method: {
      default: [],
      options: ['Regular', 'TDM'],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'multiple',
    },
    access_type: {
      default: [],
      options: ['Controlled', 'Open', 'Free_To_Read'],
      scope: ['TR', 'IR'],
      type: 'multiple',
    },
    attributed: {
      default: true,
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'boolean',
    },
    attributes_to_show: {
      default: [],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'multiple',
    },
    author: {
      default: '',
      scope: ['IR'],
      type: 'string',
    },
    country_code: {
      default: [],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'multiple',
    },
    data_type: {
      default: [],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'multiple',
    },
    database: {
      default: '',
      scope: ['DR'],
      type: 'string',
    },
    granularity: {
      default: 'Month',
      options: ['Month', 'Total'],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'string',
    },
    include_component_details: {
      default: false,
      scope: ['IR'],
      type: 'boolean',
    },
    include_parent_details: {
      default: false,
      scope: ['IR'],
      type: 'boolean',
    },
    item_id: {
      default: '',
      scope: ['TR', 'IR'],
      type: 'string',
    },
    metric_type: {
      default: [],
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'multiple',
    },
    platform: {
      default: '',
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'string',
    },
    subdivision_code: {
      default: '',
      scope: ['PR', 'DR', 'TR', 'IR'],
      type: 'string',
    },
    yop: {
      default: [],
      scope: ['TR', 'IR'],
      type: 'multiple',
    },
  } as const;
</script>

<script setup lang="ts">
  import { mdiDelete, mdiPlus } from '@mdi/js';
  import { syncRef } from '@vueuse/core';
  import { computed, ref, useTemplateRef } from 'vue';
  import { useI18n } from 'vue-i18n';

  import type { HarvestAdditionalParams } from '@ezcounter/dto/harvest';

  type ParamEntry = {
    key: string;
    value: string | boolean | string[];
  };

  const { scope = null } = defineProps<{
    /** Scope to filter available parameters */
    scope?: string;
  }>();

  const { t, te } = useI18n();

  /** The raw `params` object */
  const raw = defineModel<HarvestAdditionalParams | undefined>({
    required: true,
  });

  /** The mapped `params` */
  const params = ref(new Map<string, ParamEntry>());

  /** Existing keys of `params` */
  const existingKeys = computed(() => Object.keys(raw.value ?? {}));

  /**
   * Check if key is already used
   *
   * @param val - The key to look
   *
   * @returns `true` if already present
   */
  const isKeyDuplicate = (val: string): boolean =>
    existingKeys.value.filter((key) => key.toLowerCase() === val.toLowerCase())
      .length > 1;

  /** Rules for fields in form */
  const rules = computed(() => ({
    key: [
      (val: string): string | true => Boolean(val) || t('app.rules.required'),
      (val: string): string | true =>
        !isKeyDuplicate(val) || t('app.rules.duplicate'),
    ],
    value: [
      (val: string | string[] | undefined): string | true =>
        val !== '' || t('app.rules.required'),
      (val: string | string[] | undefined): string | true =>
        !Array.isArray(val) || val.length > 0 || t('app.rules.required'),
    ],
  }));

  /** Is the given scope is known */
  const isScopeKnown = computed(() => KNOWN_SCOPES.includes(scope ?? ''));

  /** Is the given scope matches a standard view */
  const isScopeStandardView = computed(() =>
    KNOWN_SCOPES.find((id) => id !== scope && scope?.startsWith(id))
  );

  /** Known keys available for given scope */
  const availableKeys = computed(() => {
    const entries = Object.entries(KNOWN_PARAMS).map(([id, def]) =>
      Object.assign(def, {
        id,
      })
    );

    if (!scope || !isScopeKnown.value) {
      return entries;
    }

    if (isScopeStandardView.value) {
      // The only known param for standard views is `platform`
      return [{ id: 'platform', ...KNOWN_PARAMS.platform }];
    }

    return entries.filter((def) => def.scope.includes(scope));
  });

  /** Known keys available mapped for a v-list */
  const availableKeyItems = computed(() =>
    availableKeys.value.map(({ id }) => ({
      props: {
        disabled: isKeyDuplicate(id),
        subtitle: te(`counter.params.form.fields.key.values.${id}`)
          ? t(`counter.params.form.fields.key.values.${id}`)
          : undefined,
      },
      title: id,
      value: id,
    }))
  );

  /**
   * Safely create a new param
   */
  function createParam(): void {
    const id = generateId();

    params.value.set(id, { key: '', value: '' });
  }

  /**
   * Safely update a param's key
   *
   * @param id - The param ID
   * @param input - The new key
   */
  function updateParamKey(
    id: string,
    input: string | { value: string } | null
  ): void {
    const key = typeof input === 'string' ? input : (input?.value ?? '');
    const value = KNOWN_PARAMS[key]?.default ?? '';

    params.value.set(id, { key, value });
  }

  /**
   * Safely update a param's value
   *
   * @param id - The param ID
   * @param input - The new value
   */
  function updateParamValue(
    id: string,
    input: boolean | string | readonly string[] | null
  ): void {
    let safe: boolean | string | string[] = '';
    // Creating copy of input in case it's a readonly array
    if (typeof input === 'object') {
      safe = input ? [...input] : '';
    } else {
      safe = input;
    }

    const { key } = params.value.get(id) ?? { key: '' };
    const value = safe ?? KNOWN_PARAMS[key]?.default ?? '';
    params.value.set(id, { key, value });
  }

  /**
   * Safely delete a param
   *
   * @param id - The param ID
   */
  function deleteParam(id: string): void {
    params.value.delete(id);
  }

  // Sync the raw `params` and the mapped one
  syncRef(raw, params, {
    deep: true,
    immediate: true,
    transform: {
      // Updating inner state when parent state changes
      ltr: (left) => {
        const current = [...params.value];
        return new Map([
          ...current,
          // Mapping params to have a consistent ID between edits
          ...Object.entries(left ?? {}).map(
            ([key, value]): [string, ParamEntry] => {
              const [id] = current.find(([, item]) => item.key === key) ?? [];
              return [id ?? generateId(), { key, value }];
            }
          ),
        ]);
      },
      // Update parent state when inner state changes
      rtl: (right) =>
        Object.fromEntries(
          [...right.values()].map(({ key, value }) => [key, value])
        ),
    },
  });
</script>

<template>
  <div>
    <v-row v-for="[id, param] in params" :key="id" gap="12" class="my-4">
      <v-col cols="5">
        <v-combobox
          :model-value="param.key"
          :items="availableKeyItems"
          :label="`${t('counter.params.form.fields.key.label')} *`"
          :rules="rules.key"
          variant="outlined"
          density="compact"
          hide-details="auto"
          validate-on="eager input"
          required
          @update:model-value="updateParamKey(id, $event)"
        />
      </v-col>

      <v-col cols="5">
        <v-switch
          v-if="KNOWN_PARAMS[param.key]?.type === 'boolean'"
          :model-value="param.value"
          :label="t('counter.params.form.fields.value.label')"
          :rules="rules.value"
          :indeterminate="param.value === ''"
          color="primary"
          density="compact"
          hide-details="auto"
          validate-on="eager input"
          required
          @update:model-value="updateParamValue(id, $event)"
        />
        <v-combobox
          v-else
          :model-value="
            typeof param.value === 'boolean' ? `${param.value}` : param.value
          "
          :label="`${t('counter.params.form.fields.value.label')} *`"
          :items="KNOWN_PARAMS[param.key]?.options"
          :multiple="KNOWN_PARAMS[param.key]?.type === 'multiple'"
          :chips="KNOWN_PARAMS[param.key]?.type === 'multiple'"
          :rules="rules.value"
          :disabled="!param.key"
          variant="outlined"
          density="compact"
          hide-details="auto"
          validate-on="eager input"
          closable-chips
          required
          @update:model-value="updateParamValue(id, $event)"
        />
      </v-col>

      <v-col cols="2" class="text-end">
        <v-btn
          :text="t('counter.params.form.actions.delete.label')"
          :append-icon="mdiDelete"
          color="error"
          variant="flat"
          height="40"
          @click="deleteParam(id)"
        />
      </v-col>
    </v-row>

    <v-btn
      :text="t('counter.params.form.actions.add.label')"
      :append-icon="mdiPlus"
      color="success"
      variant="flat"
      block
      @click="createParam()"
    />
  </div>
</template>
