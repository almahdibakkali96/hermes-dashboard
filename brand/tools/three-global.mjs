// Wrap three.module.min.js as a classic script that sets window.THREE (Chrome blocks ES modules on file:// pages).
// Usage: node brand/tools/three-global.mjs brand/src/vendor/three-0.160.0.module.min.js brand/src/vendor/three-0.160.0.global.js
import { readFileSync, writeFileSync } from 'node:fs';
const [src, out] = process.argv.slice(2);
let s = readFileSync(src, 'utf8');
const i = s.lastIndexOf('export{');
const list = s.slice(i + 7, s.indexOf('}', i)).split(',').map(x => x.trim().split(/\s+as\s+/));
const obj = list.map(([a, b]) => `${b || a}:${a}`).join(',');
s = '(function(){' + s.slice(0, i) + `window.THREE={${obj}};` + s.slice(s.indexOf('}', i) + 2) + '})();\n';
writeFileSync(out, s);
console.log('exports', list.length);
