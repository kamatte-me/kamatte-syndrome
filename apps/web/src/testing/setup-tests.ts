import '@testing-library/jest-dom/vitest';

import nodeConsole from 'node:console';
import { cleanup } from '@testing-library/react';
import { setupServer } from 'msw/node';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  type MockInstance,
  vi,
} from 'vitest';

export const server = setupServer();

let consoleErrorSpy: MockInstance<typeof nodeConsole.error> | undefined;

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

// happy-dom logs an error for every iframe with a src because it does not load
// iframe pages, and it has no setting to silence that. It writes to Node's
// console, which Vitest hands it before installing the test console, so the
// spy has to be on node:console. It is set up per test because some tests call
// vi.restoreAllMocks(), which would remove a spy shared by the whole file.
beforeEach(() => {
  const consoleError = nodeConsole.error;

  consoleErrorSpy = vi
    .spyOn(nodeConsole, 'error')
    .mockImplementation((...args) => {
      const [error] = args;

      if (
        error instanceof Error &&
        error.message.includes('Iframe page loading is disabled.')
      ) {
        return;
      }

      consoleError.apply(nodeConsole, args);
    });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  consoleErrorSpy?.mockRestore();
});

afterAll(() => {
  server.close();
});
