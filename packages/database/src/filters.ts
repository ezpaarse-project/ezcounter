import type { Prisma } from '@ezcounter/database';

/**
 * Utility type to get keys (as string) from Target where value match Type
 */
type KeysOfType<
  Target extends Record<string, unknown>,
  Type,
  Key extends keyof Target = keyof Target,
> = Key extends string ? (Target[Key] extends Type ? Key : never) : never;

/**
 * Shorthand to build a query filter using common pattern
 *
 * @param fields - The fields to apply query
 * @param filters - The filters
 *
 * @returns The query on field
 */
export function buildQueryFilter<
  Target extends Record<string, unknown>,
  Field extends string = KeysOfType<Target, string | null | undefined>,
>(
  fields: Field[],
  filters: Partial<Record<'q', string>>
): Record<Field, Prisma.StringFilter | undefined>[] {
  if (filters.q) {
    return fields.map(
      (field) =>
        ({
          [field]: { contains: filters.q, mode: 'insensitive' },
        }) as Record<Field, Prisma.StringFilter>
    );
  }
  return [];
}

/**
 * Shorthand to build a filter on a nullable as a boolean using common pattern
 *
 * @param field - The field to query
 * @param filters - The filters
 *
 * @returns The query on field
 */
export function buildNullAsBoolFilter<
  Target extends Record<string, unknown>,
  Field extends string = KeysOfType<Target, unknown | null>,
>(
  field: Field,
  filters: Partial<Record<Field, boolean>>
): { not: null } | null | undefined {
  if (filters[field] != null) {
    return filters[field] ? { not: null } : null;
  }
  return undefined;
}

/**
 * Shorthand to build a Date filter using common pattern
 *
 * @param field - The field to query
 * @param filters - The filters
 *
 * @returns The query on field
 */
export function buildDateFilter<
  Target extends Record<string, unknown>,
  Field extends string = KeysOfType<Target, Date | null | undefined>,
>(
  field: Field,
  filters: Partial<Record<`${Field}[gte]` | `${Field}[lte]`, Date>>
): Prisma.DateTimeFilter | undefined {
  if (filters[`${field}[gte]`] || filters[`${field}[lte]`]) {
    return {
      gte: filters[`${field}[gte]`],
      lte: filters[`${field}[lte]`],
    };
  }
  return undefined;
}
