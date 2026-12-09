import { merge } from 'es-toolkit';

import type { PaginationParams } from '~/lib/prisma';

import type { DataHostID } from '~/models/datahost/dto';
import { objectDiff } from '~/models/diff/methods';

import type {
  CreateDataHostRelease,
  DataHostRelease,
  DataHostReleaseFilters,
  DataHostReleaseID,
  UpdateDataHostRelease,
} from './dto';
import { DBModel, createModelTransaction } from '../db-model';
import {
  applyDataHostReleaseChanges,
  countAllDataHostRelease,
  createDataHostRelease,
  createDataHostReleaseChange,
  deleteDataHostRelease,
  doesDataHostReleaseExists,
  findAllDataHostRelease,
  findOneDataHostRelease,
  updateDataHostRelease,
} from './methods';

export class DataHostReleaseModel extends DBModel {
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
   * Create release for a data host
   *
   * @param input - The release for a data host
   *
   * @returns The available release
   */
  async create(input: CreateDataHostRelease): Promise<DataHostRelease> {
    const release = await createDataHostRelease(input, this.db);

    return applyDataHostReleaseChanges(release);
  }

  /**
   * Create a local release for a data host
   *
   * This create an unavailable release then add a change to support it, allowing for future syncs to add support
   *
   * @param input - The release for a data host
   *
   * @returns The available release
   */
  async createLocal(input: CreateDataHostRelease): Promise<DataHostRelease> {
    const source = await this.create({
      ...input,
      supported: false,
    });

    if (input.supported === false) {
      return source;
    }

    // `merge` mutates the target, so we're merging the source in a new object to avoid empty diffs
    const target = merge(merge({}, source), { supported: true });

    await createDataHostReleaseChange(
      {
        dataHostId: input.dataHostId,
        diff: objectDiff(source, target),
        releaseId: input.releaseId,
      },
      this.db
    );

    return this.findOne({
      dataHostId: input.dataHostId,
      releaseId: input.releaseId,
    });
  }

  // READ

  /**
   * Get all releases for a data host with pagination options
   *
   * @param dataHostId - The id of the host
   * @param query - Filters and pagination to apply (if any)
   *
   * @returns The releases matching filters
   */
  async findAll(
    dataHostId: DataHostID,
    query: PaginationParams & DataHostReleaseFilters = {}
  ): Promise<DataHostRelease[]> {
    const releases = await findAllDataHostRelease(dataHostId, query, this.db);

    return releases.map((rel) => applyDataHostReleaseChanges(rel));
  }

  /**
   * Count all releases for a data host available
   *
   * @param dataHostId - The id of the host
   * @param query - Filters to apply (if any)
   *
   * @returns The count of releases matching filters
   */
  async countAll(
    dataHostId: DataHostID,
    query: DataHostReleaseFilters
  ): Promise<number> {
    const count = await countAllDataHostRelease(dataHostId, query, this.db);

    return count;
  }

  /**
   * Check for the existence of a release for a data host
   *
   * @param id - The id of the release
   *
   * @returns If the release exists
   */
  async doesExists(id: DataHostReleaseID): Promise<boolean> {
    const exists = await doesDataHostReleaseExists(id, this.db);

    return exists;
  }

  /**
   * Get one release for a data host
   *
   * @param id - The id of the release
   * @param includes - The relations to include
   *
   * @returns The release
   */
  async findOne(id: DataHostReleaseID): Promise<DataHostRelease> {
    const release = await findOneDataHostRelease(id, this.db);

    return applyDataHostReleaseChanges(release);
  }

  // UPDATE

  /**
   * Update release for a data host
   *
   * @param input - The release for a data host
   *
   * @returns The available release
   */
  async update(input: UpdateDataHostRelease): Promise<DataHostRelease> {
    const release = await updateDataHostRelease(input, this.db);

    return applyDataHostReleaseChanges(release);
  }

  /**
   * Update release for a data host by creating a local change
   *
   * @param input - The release for a data host
   *
   * @returns The available release
   */
  async updateLocal(input: UpdateDataHostRelease): Promise<DataHostRelease> {
    const source = await this.findOne(input);
    // `merge` mutates the target, so we're merging the source in a new object to avoid empty diffs
    const target = merge(merge({}, source), input);

    await createDataHostReleaseChange(
      {
        dataHostId: input.dataHostId,
        diff: objectDiff(source, target),
        releaseId: input.releaseId,
      },
      this.db
    );

    return this.findOne(input);
  }

  // DELETE

  /**
   * Delete registered release for a data host
   *
   * @param id - The id of the release
   *
   * @returns If release support was removed
   */
  async delete(id: DataHostReleaseID): Promise<boolean> {
    const isDeleted = await deleteDataHostRelease(id, this.db);

    return isDeleted;
  }
}
