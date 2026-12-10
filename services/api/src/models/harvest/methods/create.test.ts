import { describe, expect, it } from 'vitest';

import { dbClient } from '~/lib/prisma';

import { createManyHarvestJob } from './create';

describe('create many Harvest Job', () => {
  it('should query DB', async () => {
    expect.hasAssertions();

    await createManyHarvestJob([], dbClient);

    expect(dbClient.harvestJob.createMany).toHaveBeenCalledOnce();
  });
});
