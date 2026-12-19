import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 60_000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/**/*.test.ts'],
    coverage: {
      // Ratchet medido 19/12/2026 no nascimento (src/App.tsx + src/lib/**):
      // local 93,43/80,41/93,65/95,29. Piso abaixo do medido com margem
      // para variação de ambiente; meta: subir sempre.
      thresholds: { statements: 92, branches: 79, functions: 92, lines: 94 },
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**', 'src/App.tsx'],
    },
  },
});
