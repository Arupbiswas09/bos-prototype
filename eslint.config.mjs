import { FlatCompat } from '@eslint/eslintrc';

/**
 * The web repository had no ESLint config, so `pnpm lint` has never run here
 * even though lint is a required check before a merge to develop
 * (.claude/rules/repos-and-branching.md).
 *
 * Beyond Next's own rules, two restrictions encode project rules that are
 * otherwise only written down in prose:
 *
 *   1. `(product)` may not import from `(platform)`. A customer reaching
 *      ATCON's own control panel is the worst bug this product can have, so
 *      the separation is enforced by the linter rather than by remembering.
 *   2. The web app never talks to a database. If Prisma or `pg` appears in an
 *      import here, something has gone very wrong.
 */
const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  {
    ignores: ['.next', 'node_modules', 'e2e/**', 'scripts/**', 'next-env.d.ts'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/(platform)/**', '@/app/(platform)/*'],
              message:
                'The product route group must never import from /platform. ' +
                'The separation is structural, not a permission check.',
            },
          ],
          paths: [
            {
              name: '@prisma/client',
              message: 'The web app never touches the database. Everything goes through the API.',
            },
            {
              name: 'pg',
              message: 'The web app never touches the database. Everything goes through the API.',
            },
          ],
        },
      ],
    },
  },
];

export default config;
