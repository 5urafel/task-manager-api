import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { matchesSignature } from './file-signature.js';

describe('matchesSignature', () => {
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'sig-'));
  });
  afterAll(() => rm(dir, { recursive: true, force: true }));

  const write = async (name: string, bytes: number[] | string) => {
    const path = join(dir, name);
    await writeFile(path, typeof bytes === 'string' ? bytes : Buffer.from(bytes));
    return path;
  };

  it('accepts real PNG, JPEG and PDF headers', async () => {
    expect(await matchesSignature(await write('a.png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]), 'image/png')).toBe(true);
    expect(await matchesSignature(await write('a.jpg', [0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg')).toBe(true);
    expect(await matchesSignature(await write('a.pdf', '%PDF-1.7 ...'), 'application/pdf')).toBe(true);
  });

  it('rejects a file whose content does not match the claimed type', async () => {
    expect(await matchesSignature(await write('fake.png', '#!/bin/sh\necho pwned'), 'image/png')).toBe(false);
    expect(await matchesSignature(await write('fake.pdf', [0xff, 0xd8, 0xff]), 'application/pdf')).toBe(false);
  });

  it('rejects files shorter than the signature and unknown types', async () => {
    expect(await matchesSignature(await write('tiny.png', [0x89]), 'image/png')).toBe(false);
    expect(await matchesSignature(await write('x.txt', 'hello'), 'text/plain')).toBe(false);
  });
});
