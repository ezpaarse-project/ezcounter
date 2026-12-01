import { z } from '@ezcounter/dto';

import { describeDiffEntry } from './dto';

// oxlint-disable typescript/explicit-function-return-type - Let Zod resolve types

/**
 * Prepare `describeDiffEntry` to be used to describe changes on given type param
 *
 * @returns Functions to describe diff entries about type
 */
export const prepareDiffFor = <
  Reference extends Record<string, unknown>,
>() => ({
  describe: <
    Value extends z.ZodType,
    Key extends string = Exclude<keyof Reference, number | symbol>,
  >(
    key: Key,
    value: Value
  ) => describeDiffEntry(z.literal(key), value),

  describeNested: <
    Value extends z.ZodUnion,
    Key extends string = Exclude<keyof Reference, number | symbol>,
  >(
    key: Key,
    values: Value
  ) => describeDiffEntry(z.templateLiteral([key, '.', z.string()]), values),
});

export * from './methods';
