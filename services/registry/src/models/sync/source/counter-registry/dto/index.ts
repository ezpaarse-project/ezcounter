import { z } from '@ezcounter/dto';

export const CounterService = z.looseObject({
  api_key_required: z.boolean(),
  counter_release: z.string(),
  last_audit: z
    .looseObject({
      audit_status: z.enum([
        'Audit expired',
        'Audit in progress',
        'Currently valid audit',
        'Audit failed',
      ]),
    })
    .nullable(),
  platform_attr_required: z.boolean(),
  platform_specific_info: z.string(),
  requestor_id_required: z.boolean(),
  url: z.url(),
});

export type CounterService = z.infer<typeof CounterService>;

export const CounterPlatformReport = z.looseObject({
  counter_release: z.string(),
  report_id: z.string(),
});

export type CounterPlatformReport = z.infer<typeof CounterPlatformReport>;

export const CounterPlatform = z.looseObject({
  abbrev: z.string(),
  id: z.uuid(),
  name: z.string(),
  reports: z.array(CounterPlatformReport),
  sushi_services: z.array(
    z.object({
      counter_release: z.string(),
      url: z.url(),
    })
  ),
  // Website: z.url().or(z.literal('')),
});

export type CounterPlatform = z.infer<typeof CounterPlatform>;
