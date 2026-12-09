import { defineConfig, globalIgnores } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';

export function createEslintConfig({ nextVitals = [], nextTs = [] } = {}) {
  return defineConfig([
    ...nextVitals,
    ...nextTs,
    {
      rules: {
        '@typescript-eslint/no-unused-vars': [
          'warn',
          { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
        ],
        '@typescript-eslint/no-explicit-any': 'warn',
        '@next/next/no-img-element': 'off',
      },
    },
    globalIgnores([
      '**/node_modules/**',
      '**/.next/**',
      '**/out/**',
      '**/build/**',
      '**/dist/**',
      '**/.turbo/**',
      '**/next-env.d.ts',
    ]),
    eslintConfigPrettier,
  ]);
}

export default createEslintConfig();
