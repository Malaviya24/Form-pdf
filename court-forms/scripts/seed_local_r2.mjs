#!/usr/bin/env node
/**
 * Seeds all blank official PDFs from court-forms/r2-seed/ into local Wrangler R2 (or --remote).
 * Run from e:\Paid Project\court-forms\worker: node ../scripts/seed_local_r2.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const isRemote = process.argv.includes('--remote');
const workerDir = path.resolve('e:/Paid Project/court-forms/worker');
const r2SeedDir = path.resolve('e:/Paid Project/court-forms/r2-seed');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith('.pdf')) out.push(full);
  }
  return out;
}

const files = walk(r2SeedDir);
console.log(`Uploading ${files.length} PDFs to R2 (${isRemote ? 'REMOTE' : 'LOCAL'})...`);
const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

for (const file of files) {
  const relKey = path.relative(r2SeedDir, file).replace(/\\/g, '/');
  const relFileArg = path.relative(workerDir, file);
  const args = ['wrangler', 'r2', 'object', 'put', `court-forms-pdfs/${relKey}`, '--file', relFileArg, '--content-type', 'application/pdf'];
  if (!isRemote) args.push('--local');
  execFileSync(npxBin, args, { cwd: workerDir, stdio: 'inherit', shell: process.platform === 'win32' });
}
console.log('Done seeding R2 bucket.');
