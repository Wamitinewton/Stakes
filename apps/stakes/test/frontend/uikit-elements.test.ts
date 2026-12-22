import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// UI Kit renders only its own components; a plain HTML or SVG element makes Jira
// replace the whole module with "Error rendering app - encountered unknown component".
const FRONTEND = join(__dirname, '../../src/frontend');
const HTML_TAG =
  /<(svg|path|polyline|line|rect|circle|g|div|span|p|a|img|button|ul|ol|li|table|tr|td|th|h[1-6]|br|hr|input|label|form|section|strong|em)[\s>/]/g;

describe('UI Kit modules', () => {
  const files = readdirSync(FRONTEND).filter((f) => f.endsWith('.tsx'));

  it.each(files)('%s uses only UI Kit components', (file) => {
    const source = readFileSync(join(FRONTEND, file), 'utf8');
    expect(source.match(HTML_TAG) ?? []).toEqual([]);
  });
});
