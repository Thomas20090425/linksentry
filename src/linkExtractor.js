const INLINE_LINK_REGEX = /\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g;
const ANGLE_LINK_REGEX = /<(https?:\/\/[^>\s]+)>/g;

export function extractLinks(markdownText) {
  const found = new Set();
  let match;

  while ((match = INLINE_LINK_REGEX.exec(markdownText)) !== null) {
    found.add(normalize(match[1]));
  }

  while ((match = ANGLE_LINK_REGEX.exec(markdownText)) !== null) {
    found.add(normalize(match[1]));
  }

  return [...found];
}

function normalize(url) {
  return url.replace(/[),.;!?]+$/g, '');
}
