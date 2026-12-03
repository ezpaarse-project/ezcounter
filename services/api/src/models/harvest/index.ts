import type { HarvestJobData } from '@ezcounter/dto/queues';
import { EnrichSource } from '@ezcounter/dto/enrich';

import type { PaginationParams } from '~/lib/prisma';

import { DBModel, createModelTransaction } from '../db-model';
import {
  type CreateHarvestJob,
  type FailHarvestJob,
  type HarvestHooks,
  HarvestJob,
  type HarvestJobFilters,
  type UpdateHarvestJob,
} from './dto';
import {
  countAllHarvestJob,
  createManyHarvestJob,
  failManyHarvestJob,
  findAllHarvestJob,
  findManyHarvestJobById,
  updateOneHarvestJob,
  updateOneHarvestJobThrottled,
} from './methods';

export class HarvestJobModel extends DBModel {
  /**
   * Start a new transaction
   *
   * @param executor - If a function is provided : The executor of the transaction, take a service as parameter
   * @param option - Options to start transaction
   *
   * @returns The result of the transaction
   */
  static $transaction = createModelTransaction(this);

  // CREATE

  /**
   * Create many Harvest Jobs
   *
   * @param items - The harvest jobs to create
   */
  async createMany(items: CreateHarvestJob[]): Promise<void> {
    await createManyHarvestJob(items, this.db);
  }

  /**
   * Create many Harvest Jobs from data that will be passed in queues
   *
   * @param items - The harvest jobs to create
   * @param requestId - The ID of the request
   */
  async createManyFromQueue(
    items: (HarvestJobData & { hooks?: HarvestHooks })[],
    requestId: string
  ): Promise<void> {
    await createManyHarvestJob(
      items.map((job) => {
        const enrichSources =
          job.enrich?.sources ?? Object.values(EnrichSource.enum);

        return {
          dataHostId: job.download.cacheKey,
          enrich: {
            status: enrichSources.length === 0 ? 'skipped' : 'pending',
          },
          enrichSources,
          forceDownload: job.download.forceDownload,
          hooks: job.hooks,
          id: job.id,
          index: job.insert.index,
          params: job.download.report.params,
          period: job.download.report.period,
          release: job.download.release,
          reportId: job.download.report.id,
          requestId,
          status: 'pending',
        };
      }),
      this.db
    );
  }

  // READ

  /**
   * Get all harvest jobs with pagination options
   *
   * @param query - Filters and pagination to apply (if any)
   *
   * @returns The harvest jobs matching filters
   */
  async findAll(
    query: PaginationParams & HarvestJobFilters = {}
  ): Promise<HarvestJob[]> {
    const jobs = await findAllHarvestJob(query, this.db);

    return jobs.map((job) => HarvestJob.parse(job));
  }

  /**
   * Count all harvest jobs available
   *
   * @param query - Filters to apply (if any)
   *
   * @returns The count of harvest jobs matching filters
   */
  async countAll(query: HarvestJobFilters = {}): Promise<number> {
    const count = await countAllHarvestJob(query, this.db);

    return count;
  }

  /**
   * Get many Harvest Jobs from ids
   *
   * @param ids - The ids of the jobs
   *
   * @returns The jobs
   */
  async findManyById(ids: string[]): Promise<HarvestJob[]> {
    const jobs = await findManyHarvestJobById(ids, this.db);

    return jobs.map((job) => HarvestJob.parse(job));
  }

  // UPDATE

  /**
   * Update one Harvest Job
   *
   * @param target - The data to update in harvest job
   *
   * @returns The full harvest job
   */
  async updateOne(target: UpdateHarvestJob): Promise<HarvestJob> {
    const job = await updateOneHarvestJob(target, this.db);

    return HarvestJob.parse(job);
  }

  /**
   * Update one Harvest Job but throttled to avoid concurrency issues
   *
   * @param data - The data to update in harvest job
   */
  updateOneThrottled(data: UpdateHarvestJob): void {
    updateOneHarvestJobThrottled(data, this.db);
  }

  /**
   * Mark many Harvest Jobs as failed with provided errors
   *
   * @param items - The harvest jobs IDs with error
   * @param tx - The DB client (can be a transaction)
   */
  async failMany(items: FailHarvestJob[]): Promise<void> {
    await failManyHarvestJob(items, this.db);
  }
}
