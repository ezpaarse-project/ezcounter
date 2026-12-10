import { describe, expect, it, vi } from 'vitest';

import type { DataHostReport } from '@ezcounter/database';

import { dbClient } from '~/lib/prisma';

import {
  countAllDataHostReport,
  doesDataHostReportExists,
  findAllDataHostReport,
  findOneDataHostReport,
} from './read';

describe('does Data Host supports report', () => {
  it('should query DB', async () => {
    expect.hasAssertions();

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostReport.count).mockResolvedValueOnce({
      reportId: 1,
    });

    await doesDataHostReportExists(
      { dataHostId: 'id', releaseId: '5', reportId: 'tr' },
      dbClient
    );

    expect(dbClient.dataHostReport.count).toHaveBeenCalledOnce();
  });

  it('should return true if found', async () => {
    expect.hasAssertions();

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostReport.count).mockResolvedValueOnce({
      reportId: 1,
    });

    const promise = doesDataHostReportExists(
      { dataHostId: 'id', releaseId: '5.1', reportId: 'tr' },
      dbClient
    );

    await expect(promise).resolves.toBe(true);
  });

  it('should return false if not found', async () => {
    expect.hasAssertions();

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostReport.count).mockResolvedValueOnce({
      reportId: 0,
    });

    const promise = doesDataHostReportExists(
      { dataHostId: 'id', releaseId: '5.1', reportId: 'tr' },
      dbClient
    );

    await expect(promise).resolves.toBe(false);
  });
});

describe('find all reports supported by Data Host', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findMany).mockResolvedValueOnce([]);

    await findAllDataHostReport(
      { dataHostId: 'id', releaseId: '5.1' },
      {},
      dbClient
    );

    expect(dbClient.dataHostReport.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        include: {
          changes: {
            orderBy: { createdAt: 'asc' },
          },
        },
        where: expect.objectContaining({
          dataHostId: 'id',
          releaseId: '5.1',
        }),
      })
    );
  });

  it('should return array', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findMany).mockResolvedValueOnce([]);

    const promise = findAllDataHostReport(
      { dataHostId: 'id', releaseId: '5.1' },
      {},
      dbClient
    );

    await expect(promise).resolves.toBeInstanceOf(Array);
  });

  it('should resolve pagination', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findMany).mockResolvedValueOnce([]);

    await findAllDataHostReport(
      { dataHostId: 'id', releaseId: '5.1' },
      {
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      },
      dbClient
    );

    expect(dbClient.dataHostReport.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        orderBy: { id: 'asc' },
        skip: 50,
        take: 25,
      })
    );
  });

  it('should resolve filters', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findMany).mockResolvedValueOnce([]);

    const now = new Date();

    await findAllDataHostReport(
      { dataHostId: 'id', releaseId: '5.1' },
      {
        'createdAt[gte]': now,
        // oxlint-disable-next-line id-length
        q: 'ID',
        supported: true,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHostReport.findMany).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          // oxlint-disable-next-line unicorn/max-nested-calls
          OR: [{ reportId: expect.objectContaining({ contains: 'ID' }) }],
          createdAt: { gte: now },
          supported: true,
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('count all reports supported by Data Host', () => {
  it('should query DB', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostReport.count).mockResolvedValueOnce({
      reportId: 0,
    });

    await countAllDataHostReport(
      { dataHostId: 'id', releaseId: '5' },
      {},
      dbClient
    );

    expect(dbClient.dataHostReport.count).toHaveBeenCalledExactlyOnceWith({
      select: { reportId: true },
      where: expect.objectContaining({
        dataHostId: 'id',
        releaseId: '5',
      }),
    });
  });

  it('should resolve filters', async () => {
    expect.assertions(1);

    // @ts-expect-error Prisma types are complex
    vi.mocked(dbClient.dataHostReport.count).mockResolvedValueOnce({
      reportId: 0,
    });

    const now = new Date();

    await countAllDataHostReport(
      { dataHostId: 'id', releaseId: '5.1' },
      {
        'createdAt[gte]': now,
        // oxlint-disable-next-line id-length
        q: 'ID',
        supported: true,
        'updatedAt[lte]': now,
      },
      dbClient
    );

    expect(dbClient.dataHostReport.count).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        where: expect.objectContaining({
          // oxlint-disable-next-line unicorn/max-nested-calls
          OR: [{ reportId: expect.objectContaining({ contains: 'ID' }) }],
          createdAt: { gte: now },
          supported: true,
          updatedAt: { lte: now },
        }),
      })
    );
  });
});

describe('find one report supported by Data Host', () => {
  const report: DataHostReport = {
    createdAt: new Date(),
    dataHostId: 'id',
    firstMonthAvailable: '',
    lastMonthAvailable: '',
    params: {},
    releaseId: '5.1',
    reportId: 'tr',
    supported: true,
    updatedAt: null,
  };

  it('should query DB', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findUniqueOrThrow).mockResolvedValueOnce(
      report
    );

    await findOneDataHostReport(
      { dataHostId: 'id', releaseId: '5.1', reportId: 'tr' },
      dbClient
    );

    expect(
      dbClient.dataHostReport.findUniqueOrThrow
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

  it('should return report', async () => {
    expect.assertions(1);

    vi.mocked(dbClient.dataHostReport.findUniqueOrThrow).mockResolvedValueOnce(
      report
    );

    const promise = findOneDataHostReport(
      { dataHostId: 'id', releaseId: '5.1', reportId: 'tr' },
      dbClient
    );

    await expect(promise).resolves.toMatchObject(report);
  });
});
