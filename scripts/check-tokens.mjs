#!/usr/bin/env node
/**
 * Design system guard.
 *
 * The Tailwind config REPLACES the default palette, spacing scale, radii,
 * shadows and type scale rather than extending them, so that `bg-blue-500`
 * cannot resolve and the system cannot leak. The cost of that choice is a
 * silent failure mode: `pl-9` is not an error, it simply generates no CSS, and
 * the padding you asked for never appears. That is worse than a crash, because
 * it looks like a styling opinion rather than a bug.
 *
 * This catches three things across src/:
 *
 *   1. A spacing utility outside the token scale        (pl-9, gap-14)
 *   2. A raw hex, rgb or hsl value in a component       (#0065ED)
 *   3. A raw millisecond duration in a component        (duration-[300ms])
 *
 * Tokens live in src/styles/tokens.css and are exempt: that file is where raw
 * values are supposed to be.
 *
 * Run: pnpm check:tokens   (and in CI, before build)
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC = join(ROOT, 'src');

/** Must match the `spacing` keys in tailwind.config.ts. */
const SPACING = new Set([
  '0',
  'px',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '10',
  '12',
  '16',
  '20',
]);

const SPACING_PREFIXES = [
  'p',
  'px',
  'py',
  'pt',
  'pr',
  'pb',
  'pl',
  'm',
  'mx',
  'my',
  'mt',
  'mr',
  'mb',
  'ml',
  'gap',
  'gap-x',
  'gap-y',
  'space-x',
  'space-y',
  'size',
  'w',
  'h',
  'min-w',
  'min-h',
  'max-w',
  'max-h',
  'top',
  'right',
  'bottom',
  'left',
  'inset',
  'inset-x',
  'inset-y',
];

const spacingRe = new RegExp(
  `(?<![\\w-])-?(${SPACING_PREFIXES.join('|')})-([0-9]+(?:\\.[0-9]+)?)(?![\\w./-])`,
  'g',
);
const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
const funcColourRe = /\b(rgba?|hsla?)\(/g;
const msRe = /\[[0-9]+ms\]/g;

const findings = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!['.ts', '.tsx'].includes(extname(full))) continue;
    check(full);
  }
}

function check(file) {
  const rel = relative(ROOT, file).replace(/\\/g, '/');

  // src/styles is where raw values are supposed to be. Everything else in the
  // app reaches them through a token.
  if (rel.startsWith('src/styles/')) return;

  // The direction previews are temporary scaffolding whose entire job is to
  // sit OUTSIDE the design system: the switcher must not restyle itself with
  // the theme it is being used to compare, or you cannot tell what changed.
  // This whole directory is deleted when a direction is chosen.
  if (rel.startsWith('src/components/preview/')) return;

  const lines = readFileSync(file, 'utf8').split('\n');

  lines.forEach((line, i) => {
    // A comment is allowed to mention anything; it is prose, not CSS.
    const code = line.replace(/\/\/.*$/, '');
    const at = `${rel}:${i + 1}`;

    for (const m of code.matchAll(spacingRe)) {
      if (!SPACING.has(m[2])) {
        findings.push(
          `${at}  "${m[0]}" is outside the spacing scale, so it generates no CSS. ` +
            `Use a 4px step (${[...SPACING].join(', ')}) or add a token.`,
        );
      }
    }
    for (const m of code.matchAll(hexRe)) {
      findings.push(`${at}  raw colour "${m[0]}". Colour lives in src/styles/tokens.css.`);
    }
    for (const m of code.matchAll(funcColourRe)) {
      findings.push(`${at}  raw colour "${m[1]}(...)". Colour lives in src/styles/tokens.css.`);
    }
    for (const m of code.matchAll(msRe)) {
      findings.push(
        `${at}  raw duration "${m[0]}". Use a duration token: duration-1|2|3|press|exit.`,
      );
    }
  });
}

walk(SRC);

if (findings.length > 0) {
  console.error(`\nDesign system: ${findings.length} problem${findings.length === 1 ? '' : 's'}\n`);
  for (const f of findings) console.error(`  ${f}`);
  console.error('');
  process.exit(1);
}

console.log('Design system: every value is a token.');
