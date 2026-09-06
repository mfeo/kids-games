import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { GROUPS, recordingUrl } from './data.js';
const file = (path) => readFileSync(new URL(path, import.meta.url));

test('every curriculum item maps to its unchanged official recording', () => {
  const entries = GROUPS.flatMap((group) => group.examples);
  const manifest = JSON.parse(file('./audio/manifest.json'));
  expect(entries).toHaveLength(32);
  expect(manifest).toHaveLength(32);
  expect(new Set(manifest.map((item) => item.id)).size).toBe(32);
  for (const word of entries) {
    const item = manifest.find((item) => item.id === word.id);
    expect(item).toBeDefined();
    expect(recordingUrl(word.id)).toEndWith(`/audio/${item.file}`);
    const bytes = readFileSync(new URL(recordingUrl(word.id)));
    expect(bytes.length).toBe(item.bytes);
    expect(bytes.length).toBeGreaterThan(1000);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(item.sha256);
    const originalId = word.id.endsWith('1') ? word.id.slice(0, -1) : word.id;
    expect(item.source).toBe(`female.zip/F_${originalId}.mp3`);
  }
});
test('the launcher registers a complete, enabled standalone game', () => {
  const config = JSON.parse(file('../launcher/games.json'));
  const games = config.games.filter((game) => game.id === 'tone-magic-house');
  expect(games).toHaveLength(1);
  expect(games[0]).toMatchObject({ path: 'tone-magic-house', entry: 'index.html', type: 'static', category: 'education', enabled: true });
  expect(file('../launcher/thumbnails/' + games[0].thumbnail).toString()).toContain('<svg');
  expect(file('./index.html').toString()).toContain('src="game.js"');
});
