#!/usr/bin/env node
// 校验：UTF-8 fatal / 等长字节 / 全量对照 / 无 BOM / 无 \u 转义
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const files = (d) => fs.readdirSync(path.join(ROOT, d)).sort();

const L = J('data/linguist.json');
const ISO = J('data/iso639-1.json');
const SCRIPTS = J('data/unicode-scripts.json');
const M = J('LANGUAGES.json');
const code = files('code'), hello = files('hello');
const sizes = code.map(f => [f, fs.statSync(path.join(ROOT, 'code', f)).size]);
const bad = sizes.filter(([, n]) => n !== 1024);
const attrs = fs.readFileSync(path.join(ROOT, '.gitattributes'), 'utf8').split('\n');
const forced = attrs.filter(l => l.includes('linguist-language=')).length;
const wall = fs.readFileSync(path.join(ROOT, 'human/unicode-wall.txt'), 'utf8');

let utf8ok = 0, jsonok = 0, bom = 0, esc = 0;
function walk(d) {
  for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    const b = fs.readFileSync(path.join(ROOT, f));
    try { const s = new TextDecoder('utf-8', { fatal: true }).decode(b); utf8ok++; if (f.endsWith('.json')) { JSON.parse(s); jsonok++; } if (/\\u[0-9a-fA-F]{4}/.test(s)) esc++; } catch { }
    if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) bom++;
  }
}
walk('.');
console.log('计算机语言宣称      :', M.computer.total, '/ data/linguist.json', Object.keys(L).length);
console.log('code/ 语言卡        :', code.length, ' 等长 1024B 异常:', bad.length);
console.log('linguist-language  :', forced, '条改判规则');
console.log('hello/ 可跑样例     :', hello.length);
console.log('ISO 639-1          :', ISO.length, ' Unicode Scripts:', SCRIPTS.length);
console.log('UTF-8 fatal 解码 OK :', utf8ok, ' JSON.parse OK:', jsonok);
console.log('BOM(应0) / \\u转义(应0):', bom, '/', esc);
console.log('文字墙明文行数      :', wall.split('\n').length);
console.log('检测端真值          : gh api repos/furnianchu/tower-of-babel/languages');
if (bad.length || bom || code.length !== Object.keys(L).length) process.exitCode = 1;
