import { defineConfig } from 'vitest/config';

// Unit tests only; browser specs in tests/e2e run through Playwright (pnpm run test:e2e).
export default defineConfig({
  test: { include: ['tests/*.test.ts'] },
});
