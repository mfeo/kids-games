import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { SYMBOLS, recordingUrl } from './symbols.js';

const file = (path) => readFileSync(new URL(path, import.meta.url));

test('all 37 recordings match the verified Ministry of Education source files', () => {
  expect(SYMBOLS).toHaveLength(37);
  const officialOrder = [...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩ'];
  for (const [index, symbol] of officialOrder.entries()) {
    const url = recordingUrl(symbol);
    expect(url).toEndWith(`/audio/F${index + 1}.WAV`);
    const recording = readFileSync(new URL(url));
    expect(recording.equals(file(`../bopomofo-wall/audio/F${index + 1}.WAV`))).toBe(true);
    expect(recording.toString('ascii', 0, 4)).toBe('RIFF');
    expect(recording.toString('ascii', 8, 12)).toBe('WAVE');
    expect(recording.length).toBeGreaterThan(44);
  }
});

test('launcher exposes an enabled standalone educational game and a valid thumbnail', () => {
  const config = JSON.parse(file('../launcher/games.json'));
  const entries = config.games.filter((game) => game.id === 'sound-hide-and-seek');
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ path: 'sound-hide-and-seek', entry: 'index.html', type: 'static', category: 'education', enabled: true });
  expect(file(`../launcher/${'thumbnails/' + entries[0].thumbnail}`).toString()).toContain('<svg');
  expect(file('./index.html').toString()).toContain('聲音捉迷藏');
});
