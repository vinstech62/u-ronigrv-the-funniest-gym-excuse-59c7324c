const line = "I can't lift today — I accidentally ate my pre-workout on a bagel and now my heart is improvising drum solos";
const fs = require('node:fs');
const path = require('node:path');
const dir = '/output';
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'entry.txt'), line, { encoding: 'utf8' });