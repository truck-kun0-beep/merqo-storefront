import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

describe('Production bundle security & tree-shaking', () => {
  it('excludes all dev-only mock code from the production build even when VITE_STORE_MOCKS=1', () => {
    const currentDir = dirname(fileURLToPath(import.meta.url));
    const rootDir = resolve(currentDir, '../..');
    execSync('npx vite build', {
      cwd: rootDir,
      env: { ...process.env, VITE_STORE_MOCKS: '1' },
      stdio: 'pipe',
    });

    const assetsDir = join(rootDir, 'dist', 'assets');
    const jsFiles = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    expect(jsFiles.length).toBeGreaterThan(0);

    const bundleContent = jsFiles
      .map((file) => readFileSync(join(assetsDir, file), 'utf8'))
      .join('\n');

    const forbiddenMockTokens = [
      'handleMockRequest',
      'INITIAL_REVIEWS_BY_SLUG',
      'MOCK_PRODUCTS',
      'mock-turnstile-token',
      'SIMULATE_RATE_LIMIT',
      'Kicks Dhaka',
    ];

    for (const token of forbiddenMockTokens) {
      expect(bundleContent).not.toContain(token);
    }
  }, 30000);
});
