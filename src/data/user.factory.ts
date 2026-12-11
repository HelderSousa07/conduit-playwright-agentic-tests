import { randomUUID } from 'node:crypto';
import type { RegisterUserInput } from '../api/types';

export function buildUser(workerIndex = 0): RegisterUserInput {
  const id = randomUUID().slice(0, 8);
  return {
    username: `qa_w${workerIndex}_${id}`,
    email: `qa.w${workerIndex}.${id}@example.com`,
    password: `Pass!${id}99`,
  };
}
