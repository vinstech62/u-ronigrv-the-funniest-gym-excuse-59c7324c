import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

function run() {
  return new Promise((resolve, reject) => {
    const p = spawn('node', ['main.ts'], { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error('exit ' + code))));
  });
}

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

const out = '/output/entry.txt';

const hashes = [];
for (let i = 1; i <= 2; i++) {
  await run();
  if (!existsSync(out)) throw new Error('entry.txt missing after run ' + i);
  const buf = readFileSync(out);
  const text = buf.toString('utf8');
  if (text.includes('\ufffd')) throw new Error('invalid UTF-8 run ' + i);
  const lines = text.split('\n');
  if (lines.length !== 1) throw new Error('expected exactly one line, got ' + lines.length);
  const c = text.length;
  if (c < 1 || c > 200) throw new Error('length out of range: ' + c);
  if (text.includes('\n') || text.includes('\r')) throw new Error('contains newline');
  console.log(`run ${i}: ${text}`);
  console.log(`run ${i}: chars=${c} sha256=${sha256(buf)}`);
  hashes.push(sha256(buf));
}
if (hashes[0] !== hashes[1]) throw new Error('runs not byte-identical');
console.log('VERIFY OK: one line, ' + readFileSync(out).length + ' bytes, both runs identical');