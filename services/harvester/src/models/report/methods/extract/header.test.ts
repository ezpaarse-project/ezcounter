import { describe, expect, it } from 'vitest';

import type { SUSHIReportHeader } from '@ezcounter/counter/schemas/r5';
import type { IRReportHeader } from '@ezcounter/counter/schemas/r51';
import type { HarvestDownloadOptions } from '@ezcounter/dto/harvest';

import { extractRegistryId, extractReportHeader } from './header';

describe('counter 5', () => {
  const OPTIONS: HarvestDownloadOptions = {
    cacheKey: '',
    dataHost: { auth: {}, baseURL: '' },
    release: '5',
    report: {
      id: 'ir',
      period: { end: '', start: '' },
    },
  };

  describe('extract report header', () => {
    it('should return header', async () => {
      expect.hasAssertions();

      const header = await extractReportHeader(
        '/examples/reports/5/ir/valid.json',
        OPTIONS
      );

      expect(header).toMatchObject({
        Release: '5',
        Report_ID: 'IR',
      });
    });

    it("should throw if release doesn't match", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/empty.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Expected Release 5, got 5.1');
    });

    it("should throw if id doesn't match", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/pr/valid.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Expected Report_ID IR, got PR');
    });

    it('should throw if no header is found', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/missing_header.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow(
        'Report_Header was not in downloaded report'
      );
    });

    it('should throw if header is invalid', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/invalid_header.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Report_Header is invalid');
      await expect(promise).rejects.toHaveProperty('cause.validation');
    });

    it("shouldn't throw if header is invalid and validation doesn't exists", async () => {
      expect.hasAssertions();

      const options = {
        ...OPTIONS,
        report: {
          ...OPTIONS.report,
          id: 'custom:ir',
        },
      };

      const promise = extractReportHeader(
        '/examples/reports/5/custom:ir/invalid_header.json',
        options
      );

      await expect(promise).resolves.not.toThrow();
    });

    it('should throw if not JSON', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/invalid.json.txt',
        OPTIONS
      );

      await expect(promise).rejects.toThrow(
        'Parser cannot parse input: expected a value'
      );
    });

    it("should throw if doesn't exists", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/does-not-exists.json.txt',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('no such file or directory');
      await expect(promise).rejects.toHaveProperty('code', 'ENOENT');
    });

    it('should be able to be aborted', async () => {
      expect.hasAssertions();

      const controller = new AbortController();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/valid.json',
        OPTIONS,
        controller.signal
      );

      controller.abort();

      await expect(promise).rejects.toThrow('The operation was aborted');
    });
  });

  describe('extract Registry ID', () => {
    const HEADER: SUSHIReportHeader = {
      Created: '2016-09-08T22:47:31Z',
      Created_By: 'EBSCO Informtion Services',
      Customer_ID: '12345',
      Exceptions: [
        {
          Code: 3031,
          Data: 'Request was for 2016-01-01 to 2016-12-31; however, usage is only available to 2016-08-31.',
          Help_URL: 'string',
          Message: 'Usage Not Ready for Requested Dates',
          Severity: 'Warning',
        },
      ],
      Institution_ID: [
        {
          Type: 'ISNI',
          Value: '1234 1234 1234 1234',
        },
      ],
      Institution_Name: 'Mt. Laurel University',
      Release: '5',
      Report_Attributes: [
        {
          Name: 'Attributes_To_Show',
          Value: 'Data_Type|Access_Method',
        },
      ],
      Report_Filters: [
        {
          Name: 'Begin_Date',
          Value: '2015-01-01',
        },
      ],
      Report_ID: 'IR',
      Report_Name: 'Journal Requests (Excluding "OA_Gold")',
    };

    it('should return null if unable to parse', () => {
      expect.hasAssertions();

      const id = extractRegistryId({
        ...HEADER,
        // @ts-expect-error - Registry_Record shouldn't be present in R5
        Registry_Record: undefined,
      });

      expect(id).toBeNull();
    });
  });
});

describe('counter 5.1', () => {
  const OPTIONS: HarvestDownloadOptions = {
    cacheKey: '',
    dataHost: { auth: {}, baseURL: '' },
    release: '5.1',
    report: {
      id: 'ir',
      period: { end: '', start: '' },
    },
  };

  describe('extract report header', () => {
    it('should return header', async () => {
      expect.hasAssertions();

      const header = await extractReportHeader(
        '/examples/reports/5.1/ir/valid.json',
        OPTIONS
      );

      expect(header).toMatchObject({
        Release: '5.1',
        Report_ID: 'IR',
      });
    });

    it("should throw if release doesn't match", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5/ir/empty.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Expected Release 5.1, got 5');
    });

    it("should throw if id doesn't match", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/pr/valid.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Expected Report_ID IR, got PR');
    });

    it('should throw if no header is found', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/missing_header.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow(
        'Report_Header was not in downloaded report'
      );
    });

    it('should throw if header is invalid', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/invalid_header.json',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('Report_Header is invalid');
      await expect(promise).rejects.toHaveProperty('cause.validation');
    });

    it("shouldn't throw if header is invalid and validation doesn't exists", async () => {
      expect.hasAssertions();

      const options = {
        ...OPTIONS,
        report: {
          ...OPTIONS.report,
          id: 'custom:ir',
        },
      };

      const promise = extractReportHeader(
        '/examples/reports/5.1/custom:ir/invalid_header.json',
        options
      );

      await expect(promise).resolves.not.toThrow();
    });

    it('should throw if not JSON', async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/invalid.json.txt',
        OPTIONS
      );

      await expect(promise).rejects.toThrow(
        'Parser cannot parse input: expected a value'
      );
    });

    it("should throw if doesn't exists", async () => {
      expect.hasAssertions();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/does-not-exists.json.txt',
        OPTIONS
      );

      await expect(promise).rejects.toThrow('no such file or directory');
      await expect(promise).rejects.toHaveProperty('code', 'ENOENT');
    });

    it('should be able to be aborted', async () => {
      expect.hasAssertions();

      const controller = new AbortController();

      const promise = extractReportHeader(
        '/examples/reports/5.1/ir/valid.json',
        OPTIONS,
        controller.signal
      );

      controller.abort();

      await expect(promise).rejects.toThrow('The operation was aborted');
    });
  });

  describe('extract Registry ID', () => {
    const ID = '99999999-9999-9999-9999-999999999999';
    const HEADER: IRReportHeader = {
      Created: '2023-02-15T09:11:12Z',
      Created_By: 'Sample Publisher',
      Institution_ID: {
        ISNI: ['1234123412341234'],
      },
      Institution_Name: 'Sample Institution',
      Registry_Record: `https://registry.countermetrics.org/platform/${ID}`,
      Release: '5.1',
      Report_Filters: {
        Begin_Date: '2022-01-01',
        End_Date: '2022-03-31',
      },
      Report_ID: 'IR',
      Report_Name: 'Item Report',
    };

    it('should return ID from Registry_Record', () => {
      expect.hasAssertions();

      const id = extractRegistryId(HEADER);

      expect(id).toBe(ID);
    });

    it('should return null if unable to parse', () => {
      expect.hasAssertions();

      const id = extractRegistryId({
        ...HEADER,
        Registry_Record: undefined,
      });

      expect(id).toBeNull();
    });
  });
});
