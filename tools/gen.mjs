#!/usr/bin/env node
// tower-of-babel · 全量分步骤生成器
//   node tools/gen.mjs step1   → 计算机语言全量（Linguist 869）
//   node tools/gen.mjs step2   → 人类语言全量（ISO 639-1 + Unicode Scripts）
//   node tools/gen.mjs step3   → 宣称清单 / README / 报告
//   node tools/gen.mjs all     → 三步全跑（默认）
// 数据来自 data/*.json（tools/fetch-data.py 可复现），不联网、无转义、全 UTF-8 明文。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGET_BYTES = 1024;
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const w = (p, s) => { const f = path.join(ROOT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };
const cp = (n) => 'U+' + n.toString(16).toUpperCase().padStart(4, '0');

const L = J('data/linguist.json');
const ISO = J('data/iso639-1.json');
const SCRIPTS = J('data/unicode-scripts.json');
const HELLO = J('data/hello-templates.json');

// 26 条真实「你好，世界」问候（不编造其余语种的翻译）
const GREETS = [
  ['zh','你好，世界','CJK Unified'], ['ja','こんにちは、世界','Hiragana'],
  ['ko','안녕하세요, 세계','Hangul'], ['ar','مرحبا بالعالم','Arabic'],
  ['he','שלום עולם','Hebrew'], ['ru','Привет, мир','Cyrillic'],
  ['uk','Привіт, світ','Cyrillic'], ['el','Γεια σου, κόσμε','Greek'],
  ['hi','नमस्ते दुनिया','Devanagari'], ['bn','নমস্কার বিশ্ব','Bengali'],
  ['ta','வணக்கம் உலகம்','Tamil'], ['th','สวัสดีชาวโลก','Thai'],
  ['lo','ສະບາຍດີໂລກ','Lao'], ['my','မင်္ဂလာပါ ကမ္ဘာ','Myanmar'],
  ['km','សួស្តីពិភពលោក','Khmer'], ['ka','გამარჯობა, მსოფლიო','Georgian'],
  ['hy','Բարեւ աշխարհ','Armenian'], ['am','ሰላም ዓለም','Ethiopic'],
  ['de','Hallo, Welt','Latin'], ['fr','Bonjour, le monde','Latin'],
  ['es','Hola, mundo','Latin'], ['la','Salve, mundus','Latin'],
  ['eo','Saluton, mondo','Latin'], ['jbo','coi ro do','Latin'],
  ['tlh','nuqneH','Latin'], ['emoji','🌍👋','Emoji'],
];

const names = Object.keys(L);
const slugOf = (name) => 'l_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const safeValue = (name) => {
  const a = (L[name].aliases || []).find(x => !/[\s"#*?\[\]~]/.test(x));
  if (!/[\s"*?\[\]~]/.test(name)) return name;
  return a || null;
};

// 人类侧展位：真实问候 → ISO 639-1 名称 → Unicode 文字系统样本，循环填满全量语言
const CARRIERS = [
  ...GREETS.map(([tag, text, script]) => `TONGUE[${tag}/${script}] ${text}`),
  ...ISO.map(x => `TONGUE[${x.alpha2}] ${x.name}`),
  ...SCRIPTS.map(s => `SCRIPT[${s.name}/${s.short || '-'}] ${s.samples.length ? s.samples.join(' ') + ' ' + cp(s.first_cp) : cp(s.first_cp) + ' ' + (s.note || 'format-only')}`),
];

function card(name, i) {
  const v = L[name];
  const head = `LANGUAGE: ${name} | TYPE: ${v.type} | COLOR: ${v.color || '-'} | GROUP: ${v.group || '-'}\n`;
  const body = `CARRIES: ${CARRIERS[i % CARRIERS.length]}\n`;
  const skeleton = `# tower-of-babel / language card · UTF-8 明文\n${head}${body}# `;
  const need = TARGET_BYTES - Buffer.byteLength(skeleton, 'utf8') - 1;
  return skeleton + (need > 0 ? 'x'.repeat(need) : '') + '\n';
}

function fill(tpl, meta, text) {
  const skeleton = tpl.replace('{meta}', meta).replace('{text}', text).replace('{pad}', '');
  const need = TARGET_BYTES - Buffer.byteLength(skeleton, 'utf8');
  return tpl.replace('{meta}', meta).replace('{text}', text).replace('{pad}', need > 0 ? 'x'.repeat(need) : '');
}

// ── STEP 1：计算机语言全量 ──
function step1() {
  fs.rmSync(path.join(ROOT, 'code'), { recursive: true, force: true });
  const used = new Set();
  const attrs = [
    '# tower-of-babel · Linguist 全量改判机关（由 tools/gen.mjs step1 生成）',
    '# 只有 programming 类型默认进语言条；detectable 把 data/markup/prose 也拽进来。',
    'hello/* linguist-detectable=false',
    'data/* linguist-generated=true',
    'tools/* linguist-generated=true',
    'human/* linguist-detectable=false',
    '',
  ];
  let forced = 0, fallback = 0, noExt = 0;

  names.forEach((name, i) => {
    let slug = slugOf(name), k = 2;
    while (used.has(slug)) slug = slugOf(name) + '_' + k++;
    used.add(slug);
    const val = safeValue(name);
    const ext = L[name].ext;
    let file;
    if (val) {
      file = `code/${slug}.babel`;
      attrs.push(`${file} linguist-language=${val} linguist-detectable`);
      forced++;
    } else if (ext && /^\.[a-z0-9_.+-]+$/i.test(ext)) {
      file = `code/${slug}${ext}`;
      attrs.push(`${file} linguist-detectable`);
      fallback++;
    } else {
      file = `code/${slug}.txt`;
      attrs.push(`${file} linguist-detectable`);
      noExt++;
    }
    w(file, card(name, i));
  });
  w('.gitattributes', attrs.join('\n') + '\n');

  // A 层：75 份可跑的 hello-world 源码（展品，不计入语言统计）
  HELLO.forEach((e, i) => {
    const g = GREETS[i % GREETS.length];
    w(`hello/hello.${e.ext}`, fill(e.tpl, `${e.name} → 展示 ${g[0]} · ${g[2]} · tower-of-babel`, g[1]));
  });
  console.log(`step1: ${names.length} 份语言卡（强制改判 ${forced} / 真实扩展名兜底 ${fallback} / Text 兜底 ${noExt}），hello/ ${HELLO.length} 份`);
}

// ── STEP 2：人类语言 / 文字系统全量 ──
function step2() {
  w('human/i18n/greetings.json', JSON.stringify(Object.fromEntries(GREETS.map(([t, x]) => [t, x])), null, 2) + '\n');
  w('human/iso639-1.json', JSON.stringify(ISO, null, 1) + '\n');
  w('human/scripts.json', JSON.stringify(SCRIPTS, null, 1) + '\n');

  const isoTable = ISO.map(x => `| \`${x.alpha2}\` | ${x.name} |`).join('\n');
  w('human/ISO-639-1.md', `# ISO 639-1 全量（${ISO.length} 条）\n\n两位代码全集。名称均为英文标准名，不编造任何语种的「你好世界」翻译。\n\n| alpha2 | English |\n|---|---|\n${isoTable}\n`);

  const wall = [
    'tower-of-babel · Unicode 明文墙（UTF-8, no BOM, 无 \\u 转义）',
    `文字系统 ${SCRIPTS.length} 组；每行给出长名 / 短码 / 首个真实码位 / 真实字符样本。`,
    '样本字符由 UCD「Script」属性在全码位空间上扫描取得，不是手写占位符。',
    '',
    ...SCRIPTS.map(s => `${s.name.padEnd(24)} ${(s.short || '----').padEnd(5)} ${cp(s.first_cp).padEnd(9)} ${s.samples.length ? s.samples.join(' ') : '(' + (s.note || 'format-only') + ')'}`),
    '',
    '以上字符即数据，编码即展品。',
    '',
  ].join('\n');
  w('human/unicode-wall.txt', wall);
  console.log(`step2: ISO 639-1 ${ISO.length} / Unicode Scripts ${SCRIPTS.length} / 真实问候 ${GREETS.length}`);
}

// ── STEP 3：宣称清单与文档 ──
function step3() {
  const types = names.reduce((a, k) => (a[L[k].type] = (a[L[k].type] || 0) + 1, a), {});
  const forced = names.filter(n => safeValue(n)).length;
  const manifest = {
    note: '「宣称」清单。GitHub 语言条是 Linguist 按可检测文件字节数的只读统计，二者故意不对齐。',
    sources: [
      'github-linguist/linguist · lib/linguist/languages.yml（master 快照）',
      'datasets/language-codes · language-codes.csv（ISO 639-1）',
      'Unicode UCD「Script」属性 · 全码位扫描',
    ],
    computer: { total: names.length, by_type: types, names: names.sort() },
    human: {
      iso639_1: ISO.length,
      unicode_scripts: SCRIPTS.length,
      real_greetings: GREETS.length,
      note: 'ISO 639-3 另有约七千条语言条目，多数无标准两位码或无独立文字系统，本仓不冒充收录。',
    },
    hello_world_samples: HELLO.length,
    constructed: ['eo 世界语', 'jbo Lojban', 'tlh Klingon', 'tlhIngan Hol'],
    esolangs: ['Brainfuck', 'Befunge', 'Whitespace', 'Malbolge', 'Piet', 'Shakespeare'],
    mechanism: {
      bytes_each: TARGET_BYTES,
      forced_linguist_language: forced,
      group_merged: names.filter(n => L[n].group).length,
      detect_truth: 'gh api repos/furnianchu/tower-of-babel/languages',
    },
    encoding: 'UTF-8 / Unicode, no BOM, 明文码位，无 \\uXXXX 转义',
  };
  w('LANGUAGES.json', JSON.stringify(manifest, null, 2) + '\n');

  const wallRows = SCRIPTS.slice(0, 12).map(s => `| ${s.name} | \`${cp(s.first_cp)}\` | ${s.samples.join(' ')} |`).join('\n');
  w('README.md', `# tower-of-babel
### all the languages, including the ones that aren't

全仓 **UTF-8 / 明文 Unicode**，无 BOM、不写 \\u 转义。
三步把「所有语言」摊开：**计算机语言全量 → 人类语言 / 文字系统全量 → 宣称清单**。

## 规模（按权威源，不虚报）

| 层 | 数量 | 口径 |
|---|---|---|
| 计算机语言 | **${names.length}** | Linguist \`languages.yml\` 全量（programming ${types.programming} / data ${types.data} / markup ${types.markup} / prose ${types.prose}） |
| 人类语言 | **${ISO.length}** | ISO 639-1 两位代码全集 |
| 文字系统 | **${SCRIPTS.length}** | Unicode UCD \`Script\` 属性全量，带真实码位与字符 |
| 真实问候 | ${GREETS.length} | 有据可查的「你好，世界」，其余语种不编造翻译 |
| 可跑样例 | ${HELLO.length} | \`hello/\` 里的 hello-world 源码 |

ISO 639-3 另有约七千条语言条目，多数无两位码或无独立文字系统 —— 本仓取「有标准代码 / 有文字系统」的全集，不冒充收录全部人类语言。

## 分步骤跑

\`\`\`sh
node tools/gen.mjs step1   # code/ 全量语言卡 + .gitattributes 改判机关
node tools/gen.mjs step2   # human/ 全量人类语言与文字系统
node tools/gen.mjs step3   # LANGUAGES.json / README / REPORT
node tools/gen.mjs all     # 或一次全跑
node tools/check.mjs       # 校验
\`\`\`

每步可单独提交，看语言条一点点长出来：

\`\`\`sh
git add code .gitattributes hello && git commit -m "babel step1: ${names.length} languages"
git add human && git commit -m "babel step2: ${ISO.length} tongues + ${SCRIPTS.length} scripts"
git add LANGUAGES.json README.md REPORT.md tools/check.mjs && git commit -m "babel step3: manifest"
\`\`\`

## 机关：怎么让 869 种语言都进条

GitHub 语言条只按**可检测文件的字节数**算，且只有 \`programming\` 默认计入。
所以 \`code/\` 下每份语言卡补齐到 **${TARGET_BYTES} B**，\`.gitattributes\` 逐文件写：

\`\`\`
code/l_python.babel linguist-language=Python linguist-detectable
\`\`\`

\`linguist-language=\` 把未知扩展名 \`.babel\` 改判成指定语言名，\`linguist-detectable\` 把
data / markup / prose 也拽进统计。含空格的语言名（${names.length - forced} 个）无法作为属性值，
退回到该语言在 \`languages.yml\` 里的真实扩展名兜底；\`data/\` 与 \`tools/\` 标 generated，
\`hello/\` 与 \`human/\` 不计入统计，免得权威数据把均匀彩带压成单色。

## 两本账，故意不对齐

| 层 | 谁说了算 |
|---|---|
| 宣称了哪些语言 | \`LANGUAGES.json\` / 本 README |
| GitHub 语言条 | Linguist 只读体量统计 |
| 文字系统码位 | \`human/scripts.json\` / \`human/unicode-wall.txt\` |

人类语言、构造语、esolang **永远不会进语言条** —— Linguist 检测的是文件类型，不是自然语言。
而且检测端必然**小于 ${names.length}**：${names.filter(n => L[n].group).length} 个 \`group\` 语言会并进父语言，
含空格名的兜底可能合并或漏检，网页 UI 只显示前几项 + Other。差集本身就是展签：

\`\`\`sh
gh api repos/furnianchu/tower-of-babel/languages --jq 'to_entries | map("\\(.key): \\(.value)") | .[]'
gh api repos/furnianchu/tower-of-babel/languages --jq 'keys | length'
\`\`\`

**验收一律用 API**，它返回全部键值。判 GitHub 上有什么，API 比解析器说了算；
判你宣称了什么，README 比语言条说了算。

## 文字系统抽样（全量见 human/unicode-wall.txt）

| Script | 首码位 | 真实字符样本 |
|---|---|---|
${wallRows}

## 目录

\`\`\`
code/         ${names.length} 份语言卡，每份承载另一种人类语言 / 文字系统
hello/        ${HELLO.length} 份可跑 hello-world 源码（展品，不计入统计）
human/        ISO 639-1 全量、Unicode Scripts 全量、明文字符墙、真实问候
data/         权威源快照（Linguist / ISO / UCD），标 generated 不计入
tools/        gen.mjs 分步生成器、check.mjs 校验、fetch-data.py 数据复现
LANGUAGES.json 宣称清单（detected 不在这里）
\`\`\`

## 协议

沿用 **MITNC-1.1（MIT + No Capture License）**，全文见
[furnianchu/ascii-full](https://github.com/furnianchu/ascii-full) 根目录 \`LICENSE\`。
本仓不复制许可证正文，避免副本与现行版本漂移。

---

*能连是能力，能不能拿到是通道，有没有权拿是授权，能不能证明是证据；*
*GitHub 认不认得出来，是第五码位的事。*
`);

  w('REPORT.md', `# 分步骤报告

生成时间口径：数据快照见 \`data/*.json\`，重跑 \`python3 tools/fetch-data.py\` 可刷新。

| 步骤 | 产物 | 数量 |
|---|---|---|
| step1 | \`code/\` + \`.gitattributes\` + \`hello/\` | ${names.length} 份卡（${forced} 强制改判 / ${names.length - forced} 真实扩展名兜底） |
| step2 | \`human/\` | ISO ${ISO.length} / Scripts ${SCRIPTS.length} / 问候 ${GREETS.length} |
| step3 | 本文件 + \`LANGUAGES.json\` + README | 宣称 ${names.length} 种计算机语言 |

检测端预期小于 ${names.length} 的原因：\`group\` 合并 ${names.filter(n => L[n].group).length} 个、
属性值含空格无法改判、UI 截断。用 \`gh api .../languages\` 取真值，与 \`LANGUAGES.json\` 对照即展签。
`);
  console.log(`step3: 宣称 ${names.length} 种计算机语言，预期检测端因 group 合并/UI 截断而更少`);
}

const step = process.argv[2] || 'all';
if (!['step1', 'step2', 'step3', 'all'].includes(step)) { console.error('用法: node tools/gen.mjs step1|step2|step3|all'); process.exit(1); }
if (step === 'all') { step1(); step2(); step3(); } else ({ step1, step2, step3 })[step]();
