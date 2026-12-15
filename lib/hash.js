'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// One hash for a whole skill folder: file paths plus contents, in a fixed order.
function hashDir(dir) {
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) throw new Error(`symlink not allowed: ${p}`);
      if (e.isDirectory()) walk(p);
      else files.push(path.relative(dir, p).split(path.sep).join('/'));
    }
  })(dir);
  const h = crypto.createHash('sha256');
  for (const f of files.sort()) {
    h.update(f + '\0');
    h.update(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest());
  }
  return h.digest('hex');
}

module.exports = { hashDir };
