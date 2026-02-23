import test from 'node:test';
import assert from 'node:assert/strict';
import { extractLinks } from '../src/linkExtractor.js';

test('extracts inline and angle links uniquely', () => {
  const md = `
[OpenAI](https://openai.com)
<https://example.com/docs>
[OpenAI again](https://openai.com)
`;

  const links = extractLinks(md);
  assert.deepEqual(links.sort(), ['https://example.com/docs', 'https://openai.com']);
});
