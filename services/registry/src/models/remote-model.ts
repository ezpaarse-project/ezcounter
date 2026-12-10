import { type $Fetch, type FetchOptions, createFetch } from 'ofetch';

// oxlint-disable-next-line import/extensions
import {
  homepage as appHomepage,
  version as appVersion,
} from '~/../package.json' with { type: 'json' };

export abstract class RemoteModel {
  /**
   * Fetch client
   */
  protected $fetch: $Fetch;

  /**
   * Create a new model with a fetch client
   *
   * @param defaults - Default fetch options
   */
  constructor(defaults: FetchOptions) {
    this.$fetch = createFetch({
      defaults: {
        ...defaults,
        headers: {
          'User-Agent': `Mozilla/5.0 (compatible; ezCOUNTER/registry:${appVersion}; +${appHomepage})`,
          ...defaults.headers,
        },
      },
    });
  }
}
