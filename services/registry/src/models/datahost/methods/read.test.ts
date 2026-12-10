import { describe, expect, it, vi } from 'vitest';

import type { DataHost } from '@ezcounter/database';

import { dbClient } from '~/lib/prisma';

import {
  countAllDataHost,
  doesDataHostExists,
  findAllDataHost,
  findOneDataHost,
  scrollAllDataHosts,
} from './read';

describe('find all Data Host', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    await findAllDataHost({}, dbClient);

    expect(dbClient.dataHost.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        include: {
          availableReleases: {
            include: { changes: { orderBy: { createdAt: 'asc' } } },
          },
          changes: {
            orderBy: { createdAt: 'asc' },
          },
        },
      })
    );
  });

  it('should return array', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    const promise = findAllDataHost({}, dbClient);

    await expect(promise).resolves.toBeInstanceOf(Array);
  });

  it('should resolve pagination', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    await findAllDataHost(
      {
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      },
      dbClient
    );

    expect(dbClient.dataHost.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      })
    );
  });

  it('should resolve filters', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    const now = new Date();

    await findAllDataHost(
      {
        'createdAt[gte]': now,
        enabled: false,
        // oxlint-disable-next-line id-length
        q: 'Name or URL',
        remote: true,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHost.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            // oxlint-disable-next-line unicorn/max-nested-calls
            { name: expect.objectContaining({ contains: 'Name or URL' }) },
            {
              availableReleases: {
                some: {
                  OR: [
                    {
                      // oxlint-disable-next-line unicorn/max-nested-calls
                      baseURL: expect.objectContaining({
                        contains: 'Name or URL',
                      }),
                    },
                  ],
                },
              },
            },
          ],
          createdAt: { gte: now },
          enabled: false,
          sourceURL: { not: null },
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('scroll through data hosts', () => {
  // Mock data
  const mockHosts: DataHost[] = [
    {
      createdAt: new Date(),
      enabled: true,
      id: '1',
      name: 'Host 1',
      params: {},
      requiredAuth: {
        customer_id: true,
        requestor_id: true,
      },
      sourceURL: null,
      updatedAt: null,
    },
    {
      createdAt: new Date(),
      enabled: true,
      id: '2',
      name: 'Host 2',
      params: {},
      requiredAuth: {
        customer_id: true,
        requestor_id: true,
      },
      sourceURL: null,
      updatedAt: null,
    },
  ];

  it('should yield data hosts in batches', async () => {
    expect.assertions(4);

    // FindMany will return batches of hosts
    vi.mocked(dbClient.dataHost.findMany)
      .mockResolvedValueOnce(mockHosts.slice(0, 1))
      .mockResolvedValueOnce(mockHosts.slice(1))
      .mockResolvedValueOnce([]);

    const generator = scrollAllDataHosts({}, dbClient);

    const hosts = await Array.fromAsync(generator);

    expect(hosts).toStrictEqual(mockHosts);
    expect(dbClient.dataHost.findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        orderBy: { createdAt: 'asc' },
        skip: 0,
        take: 10,
      })
    );
    expect(dbClient.dataHost.findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        orderBy: { createdAt: 'asc' },
        skip: 10,
        take: 10,
      })
    );
    expect(dbClient.dataHost.findMany).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        orderBy: { createdAt: 'asc' },
        skip: 20,
        take: 10,
      })
    );
  });

  it('should stop when no more hosts are available', async () => {
    expect.assertions(2);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    const generator = scrollAllDataHosts({}, dbClient);

    const hosts = await Array.fromAsync(generator);

    expect(hosts).toStrictEqual([]);
    expect(dbClient.dataHost.findMany).toHaveBeenCalledOnce();
  });

  it('should resolve pagination options', async () => {
    expect.assertions(2);

    // FindMany will return batches of hosts
    vi.mocked(dbClient.dataHost.findMany)
      .mockResolvedValueOnce(mockHosts)
      .mockResolvedValueOnce([]);

    const generator = scrollAllDataHosts(
      { orderBy: { id: 'asc' }, take: 100 },
      dbClient
    );

    await Array.fromAsync(generator);

    expect(dbClient.dataHost.findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        orderBy: { id: 'asc' },
        skip: 0,
        take: 100,
      })
    );
    expect(dbClient.dataHost.findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        orderBy: { id: 'asc' },
        skip: 100,
        take: 100,
      })
    );
  });

  it('should resolve filters', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findMany).mockResolvedValueOnce([]);

    const now = new Date();

    const generator = scrollAllDataHosts(
      {
        'createdAt[gte]': now,
        enabled: false,
        // oxlint-disable-next-line id-length
        q: 'Name or URL',
        remote: true,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    await Array.fromAsync(generator);

    expect(dbClient.dataHost.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            // oxlint-disable-next-line unicorn/max-nested-calls
            { name: expect.objectContaining({ contains: 'Name or URL' }) },
            {
              availableReleases: {
                some: {
                  OR: [
                    {
                      // oxlint-disable-next-line unicorn/max-nested-calls
                      baseURL: expect.objectContaining({
                        contains: 'Name or URL',
                      }),
                    },
                  ],
                },
              },
            },
          ],
          createdAt: { gte: now },
          enabled: false,
          sourceURL: { not: null },
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('count all Data Host', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHost.count).mockResolvedValueOnce({
      id: 0,
    });

    await countAllDataHost({}, dbClient);

    expect(dbClient.dataHost.count).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        select: { id: true },
      })
    );
  });

  it('should resolve filters', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHost.count).mockResolvedValueOnce({
      id: 0,
    });

    const now = new Date();

    await countAllDataHost(
      {
        'createdAt[gte]': now,
        enabled: false,
        // oxlint-disable-next-line id-length
        q: 'Name or URL',
        remote: true,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHost.count).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            // oxlint-disable-next-line unicorn/max-nested-calls
            { name: expect.objectContaining({ contains: 'Name or URL' }) },
            {
              availableReleases: {
                some: {
                  OR: [
                    {
                      // oxlint-disable-next-line unicorn/max-nested-calls
                      baseURL: expect.objectContaining({
                        contains: 'Name or URL',
                      }),
                    },
                  ],
                },
              },
            },
          ],
          createdAt: { gte: now },
          enabled: false,
          sourceURL: { not: null },
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('does Data Host exists', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHost.count).mockResolvedValueOnce({
      id: 5,
    });

    await doesDataHostExists('id', dbClient);

    expect(dbClient.dataHost.count).toHaveBeenCalledOnce();
  });

  it('should return true if found', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHost.count).mockResolvedValueOnce({ id: 1 });

    const promise = doesDataHostExists('id', dbClient);

    await expect(promise).resolves.toBe(true);
  });

  it('should return false if not found', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHost.count).mockResolvedValueOnce({ id: 0 });

    const promise = doesDataHostExists('id', dbClient);

    await expect(promise).resolves.toBe(false);
  });
});

describe('find one Data Host', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHost.findUniqueOrThrow).mockResolvedValueOnce({
      createdAt: new Date(),
      enabled: true,
      id: 'id',
      name: '',
      params: {},
      requiredAuth: {
        customer_id: true,
        requestor_id: true,
      },
      sourceURL: null,
      updatedAt: null,
    });

    await findOneDataHost('id', dbClient);

    expect(dbClient.dataHost.findUniqueOrThrow).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        include: {
          availableReleases: {
            include: { changes: { orderBy: { createdAt: 'asc' } } },
          },
          changes: {
            orderBy: { createdAt: 'asc' },
          },
        },
      })
    );
  });
});
