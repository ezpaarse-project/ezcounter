import { describe, expect, it, vi } from 'vitest';

import { dbClient } from '~/lib/prisma';

import {
  countAllDataHostRelease,
  doesDataHostReleaseExists,
  findAllDataHostRelease,
  findOneDataHostRelease,
} from './read';

describe('find all releases supported by Data Host', () => {
  it('should query DB', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.findMany).mockResolvedValueOnce([]);

    await findAllDataHostRelease('id', {}, dbClient);

    expect(dbClient.dataHostRelease.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        include: { changes: { orderBy: { createdAt: 'asc' } } },
        where: expect.objectContaining({
          dataHostId: 'id',
        }),
      })
    );
  });

  it('should return array', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.findMany).mockResolvedValueOnce([]);

    const promise = findAllDataHostRelease('id', {}, dbClient);

    await expect(promise).resolves.toBeInstanceOf(Array);
  });

  it('should resolve pagination', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.findMany).mockResolvedValueOnce([]);

    await findAllDataHostRelease(
      'id',
      {
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      },
      dbClient
    );

    expect(dbClient.dataHostRelease.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      })
    );
  });

  it('should resolve filters', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.findMany).mockResolvedValueOnce([]);

    const now = new Date();

    await findAllDataHostRelease(
      'id',
      {
        compliant: true,
        'createdAt[gte]': now,
        // oxlint-disable-next-line id-length
        q: 'URL or ID',
        supported: false,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHostRelease.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            // oxlint-disable-next-line unicorn/max-nested-calls
            { baseURL: expect.objectContaining({ contains: 'URL or ID' }) },
          ],
          compliant: true,
          createdAt: { gte: now },
          supported: false,
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('count all releases supported by Data Host', () => {
  it('should query DB', async () => {
    expect.hasAssertions();

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostRelease.count).mockResolvedValueOnce({
      releaseId: 0,
    });

    await countAllDataHostRelease('id', {}, dbClient);

    expect(dbClient.dataHostRelease.count).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        select: { releaseId: true },
        where: expect.objectContaining({
          dataHostId: 'id',
        }),
      })
    );
  });

  it('should resolve filters', async () => {
    expect.hasAssertions();

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostRelease.count).mockResolvedValueOnce({
      releaseId: 0,
    });

    const now = new Date();

    await countAllDataHostRelease(
      'id',
      {
        compliant: true,
        'createdAt[gte]': now,
        // oxlint-disable-next-line id-length
        q: 'URL or ID',
        supported: false,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHostRelease.count).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            // oxlint-disable-next-line unicorn/max-nested-calls
            { baseURL: expect.objectContaining({ contains: 'URL or ID' }) },
          ],
          compliant: true,
          createdAt: { gte: now },
          supported: false,
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('does Data Host supports release', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostRelease.count).mockResolvedValueOnce({
      releaseId: 1,
    });

    await doesDataHostReleaseExists(
      { dataHostId: 'id', releaseId: '5' },
      dbClient
    );

    expect(dbClient.dataHostRelease.count).toHaveBeenCalledExactlyOnceWith({
      select: { releaseId: true },
      where: { dataHostId: 'id', releaseId: '5' },
    });
  });

  it('should return true if found', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostRelease.count).mockResolvedValueOnce({
      releaseId: 1,
    });

    const promise = doesDataHostReleaseExists(
      { dataHostId: 'id', releaseId: '5.1' },
      dbClient
    );

    await expect(promise).resolves.toBe(true);
  });

  it('should return false if not found', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.count).mockResolvedValueOnce(0);

    const promise = doesDataHostReleaseExists(
      { dataHostId: 'id', releaseId: '5.1' },
      dbClient
    );

    await expect(promise).resolves.toBe(false);
  });
});

describe('find one release supported by Data Host', () => {
  it('should query DB', async () => {
    expect.hasAssertions();

    vi.mocked(dbClient.dataHostRelease.findUniqueOrThrow).mockResolvedValueOnce(
      {
        availableSince: null,
        baseURL: 'https://counter.localhost/r51',
        compliant: false,
        createdAt: new Date(),
        dataHostId: 'id',
        params: {},
        paramsSeparator: '|',
        periodFormat: 'yyyy-MM-dd',
        releaseId: '5.1',
        supported: false,
        updatedAt: null,
      }
    );

    await findOneDataHostRelease(
      { dataHostId: 'id', releaseId: '5.1' },
      dbClient
    );

    expect(
      dbClient.dataHostRelease.findUniqueOrThrow
    ).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        include: {
          changes: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      })
    );
  });
});
