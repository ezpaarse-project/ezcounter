import { mockDeep } from 'vitest-mock-extended';

import type * as original from '../prisma';

export const dbClient = mockDeep<typeof original.dbClient>();
