#!/usr/bin/env node
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { extractLinks } from './linkExtractor.js';
import { checkLinks } from './checker.js';

async function main() {
  const args = process.argv.slice(2);
  const opts = parseArgs(args);

  const markdownFiles = await collectMarkdownFiles(opts.targetDir);
  if (markdownFiles.length === 0) {
    console.log('No markdown files found.');
    process.exit(0);
  }

  const allLinks = new Set();
  for (const file of markdownFiles) {
    const text = await fs.readFile(file, 'utf8');
    for (const url of extractLinks(text)) allLinks.add(url);
  }

  const links = [...allLinks];
  console.log(`Scanning ${links.length} unique link(s) from ${markdownFiles.length} markdown file(s)...`);

  const results = await checkLinks(links, {
    concurrency: opts.concurrency,
    timeoutMs: opts.timeoutMs
  });

  const broken = results.filter((r) => !r.ok);
  const redirected = results.filter((r) => r.ok && r.finalUrl !== r.url);

  for (const row of broken) {
    console.log(`❌ ${row.status || 'ERR'} ${row.url}${row.error ? ` (${row.error})` : ''}`);
  }
  for (const row of redirected) {
    console.log(`↪️  ${row.url} -> ${row.finalUrl}`);
  }

  console.log('\nSummary');
  console.log(`- OK: ${results.length - broken.length}`);
  console.log(`- Broken: ${broken.length}`);
  console.log(`- Redirected: ${redirected.length}`);

  if (opts.json) {
    console.log(JSON.stringify({ results, broken, redirected }, null, 2));
  }

  process.exit(broken.length > 0 ? 1 : 0);
}

function parseArgs(args) {
  const options = {
    targetDir: process.cwd(),
    concurrency: 5,
    timeoutMs: 8000,
    json: false
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dir') options.targetDir = path.resolve(args[++i]);
    else if (arg === '--concurrency') options.concurrency = Number(args[++i]);
    else if (arg === '--timeout') options.timeoutMs = Number(args[++i]);
    else if (arg === '--json') options.json = true;
    else if (arg === '--help') {
      console.log('Usage: linksentry [--dir path] [--concurrency n] [--timeout ms] [--json]');
      process.exit(0);
    }
  }

  return options;
}

async function collectMarkdownFiles(rootDir) {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.git')) continue;
      files.push(...(await collectMarkdownFiles(full)));
    } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
      files.push(full);
    }
  }

  return files;
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(2);
});
