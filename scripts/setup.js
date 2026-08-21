#!/usr/bin/env node
/**
 * Project setup helper — copies env examples and prints next steps.
 */
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

const copies = [
  ['apps/client/.env.example', 'apps/client/.env'],
  ['apps/server/.env.example', 'apps/server/.env'],
];

for (const [from, to] of copies) {
  const src = resolve(root, from);
  const dest = resolve(root, to);
  if (!existsSync(dest) && existsSync(src)) {
    copyFileSync(src, dest);
    console.log(`Created ${to}`);
  } else {
    console.log(`Skipped ${to}`);
  }
}

console.log('\nNext: pnpm install && pnpm dev');
