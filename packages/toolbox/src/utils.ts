/**
 * Limits function execution to occur at most once per specified time interval
 *
 * @param fnc - The function
 * @param interval - Min interval between 2 calls
 *
 * @returns The throttled function
 */
export function createThrottledFunction<Args extends unknown[], Return>(
  fnc: (...args: Args) => Return | Promise<Return>,
  interval: number
): (...args: Args) => Promise<Return> {
  let nextArgs: Args | null = null;
  let nextInvocation: Promise<Return> | null = null;
  let delay: Promise<void> | null = null;

  const setupDelay = async (promise: Promise<Return>): Promise<void> => {
    try {
      await promise;
    } catch {
      // We don't need error for delay
    }

    // Not using `node:timers/promise` cause it have issues with Vitest
    // oxlint-disable-next-line promise/avoid-new
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, interval);
    });
  };

  const handler = (): Promise<Return> => {
    if (!nextArgs) {
      return Promise.reject(new Error('args are undefined'));
    }

    nextInvocation = null;

    // Wrapping in a promise to support sync and async functions
    const result = Promise.resolve(fnc(...nextArgs));
    delay = setupDelay(result);

    return result;
  };

  return (...args) => {
    nextArgs = args;

    // oxlint-disable-next-line promise/prefer-await-to-then
    nextInvocation ??= (delay || Promise.resolve()).then(handler);
    return nextInvocation;
  };
}

/**
 * Limits function execution to occur once no longer called
 *
 * @param fnc - The function
 * @param interval - Min interval between 2 calls
 *
 * @returns The throttled function
 */
export function createDebouncedFunction<Args extends unknown[], Return>(
  fnc: (...args: Args) => Return | Promise<Return>,
  interval: number
): (...args: Args) => Promise<Return> {
  let timer: NodeJS.Timeout | null = null;

  return (...args) => {
    if (timer) {
      clearTimeout(timer);
    }

    // oxlint-disable-next-line promise/avoid-new
    return new Promise<Return>((resolve, reject) => {
      timer = setTimeout(async () => {
        try {
          // Using await to support sync and async functions
          const result = await fnc(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, interval);
    });
  };
}

/**
 * Execute function by buffering
 *
 * @param fnc - The function
 * @param size - The size of the buffer
 *
 * @returns The result of the function calls
 */
export function createBufferedFunction<Input, Return = unknown>(
  fnc: (data: Input[]) => Return,
  size: number
): { flush: () => Return[]; push: (...data: Input[]) => void } {
  let buf: Input[] = [];
  const results: Return[] = [];

  return {
    flush: (): Return[] => {
      results.push(fnc([...buf]));
      buf = [];

      return results;
    },
    push: (...data: Input[]): void => {
      for (const item of data) {
        buf.push(item);
        if (buf.length >= size) {
          fnc([...buf]);
          buf = [];
        }
      }
    },
  };
}

/**
 * Execute async function by buffering
 *
 * @param fnc - The function
 * @param size - The size of the buffer
 *
 * @returns The result of the function calls
 */
export function createBufferedAsyncFunction<Input, Return = unknown>(
  fnc: (data: Input[]) => Promise<Return>,
  size: number
): {
  flush: () => Promise<Return[]>;
  push: (...data: Input[]) => Promise<void>;
} {
  let buf: Input[] = [];
  const results: Return[] = [];

  return {
    flush: async (): Promise<Return[]> => {
      results.push(await fnc([...buf]));
      buf = [];

      return results;
    },
    push: async (...data: Input[]): Promise<void> => {
      for (const item of data) {
        buf.push(item);
        if (buf.length >= size) {
          // oxlint-disable-next-line no-await-in-loop
          results.push(await fnc([...buf]));
          buf = [];
        }
      }
    },
  };
}

/**
 * Wait for generator completion, adding a delay between each iteration
 *
 * @param process - The generator to wait for
 * @param delay - The delay between each iteration, disabled if less than 1
 */
export async function waitForGenerator(
  process: Generator | AsyncGenerator,
  delay = 0
): Promise<void> {
  // oxlint-disable no-await-in-loop
  while (true) {
    const { done } = await process.next();
    if (done) {
      break;
    }

    if (delay > 1) {
      // oxlint-disable-next-line promise/avoid-new
      await new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, delay);
      });
    }
  }
  // oxlint-enable no-await-in-loop
}

/**
 * `Object.keys` but with type inference
 *
 * @param obj - The object
 *
 * @returns The names of the enumerable string properties and methods of an object
 */
export const keysOf = <Type extends Record<string, unknown>>(
  obj: Type
): (keyof Type)[] => Object.keys(obj) as (keyof Type)[];

/**
 * Add prefix before value but with type inference
 *
 * @param prefix - The prefix
 * @param value - The value
 *
 * @returns The prefixed value
 */
export const addPrefix = <Prefix extends string, Value extends string>(
  prefix: Prefix,
  value: Value
): `${Prefix}.${Value}` => [prefix, value].join('.') as `${Prefix}.${Value}`;
