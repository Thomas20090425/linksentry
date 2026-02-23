# LinkSentry

LinkSentry is a lightweight CLI that scans Markdown files and validates every HTTP/HTTPS link.

## Problem

Markdown-heavy projects (docs, notes, wikis) accumulate stale links over time. Broken URLs hurt trust, documentation quality, and developer productivity.

## Solution

LinkSentry recursively scans a directory for `.md` files, extracts links, checks them concurrently, and reports:

- broken links
- redirects
- success counts

It exits with a non-zero status code when broken links are found, making it CI-friendly.

## Setup

```bash
npm install
npm link
```

Or run without installing globally:

```bash
node src/cli.js --dir .
```

## Usage

```bash
linksentry --dir .
linksentry --dir ./docs --concurrency 10 --timeout 5000
linksentry --dir . --json
```

## Architecture

- `src/linkExtractor.js` — parses Markdown for inline and angle-bracket URLs
- `src/checker.js` — performs concurrent HEAD/GET checks with timeout handling
- `src/cli.js` — argument parsing, directory traversal, reporting, exit codes
- `test/*.test.js` — unit tests for extraction and link-check behavior

## Validation

- `npm run lint`
- `npm test`

## Attribution & Licensing

- Original project created by **Thomas20090425**.
- Concept inspired by common link-check workflows in docs tooling ecosystems; implementation in this repository is original.
- Licensed under MIT (`LICENSE`).

## Limitations

- Markdown parsing is regex-based (not full AST parsing)
- Does not currently validate relative/internal anchors
- Some servers may block HEAD requests (handled with GET fallback, but still imperfect)

## Future Improvements

- Add full Markdown AST parsing for richer coverage
- Support allowlist/denylist config files
- Output SARIF/JUnit formats for CI integrations
- Add per-file reporting for easier triage

---
Created on 2026-02-23 (UTC)
