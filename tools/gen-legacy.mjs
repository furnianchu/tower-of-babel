#!/usr/bin/env node
// tower-of-babel · 自举生成器
// 核心：全仓 UTF-8 明文 Unicode；每份计算机语言源码「展示」另一种人类语言。
// 重跑：node tools/gen.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGET_BYTES = 1024;
const w = (p, s) => { const f = path.join(ROOT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };

// ── 人类语言 / 文字系统：直接按 Unicode 码位区段登记，值均为明文 Unicode ──
const HUMANS = [
  ['zh',  '你好，世界',            'CJK Unified',        'U+4E00–U+9FFF'],
  ['ja',  'こんにちは、世界',      'Hiragana',           'U+3040–U+309F'],
  ['ko',  '안녕하세요, 세계',      'Hangul',             'U+AC00–U+D7AF'],
  ['ar',  'مرحبا بالعالم',        'Arabic',             'U+0600–U+06FF'],
  ['he',  'שלום עולם',            'Hebrew',             'U+0590–U+05FF'],
  ['ru',  'Привет, мир',          'Cyrillic',           'U+0400–U+04FF'],
  ['uk',  'Привіт, світ',         'Cyrillic',           'U+0400–U+04FF'],
  ['el',  'Γεια σου, κόσμε',      'Greek',              'U+0370–U+03FF'],
  ['hi',  'नमस्ते दुनिया',        'Devanagari',         'U+0900–U+097F'],
  ['bn',  'নমস্কার বিশ্ব',        'Bengali',            'U+0980–U+09FF'],
  ['ta',  'வணக்கம் உலகம்',        'Tamil',              'U+0B80–U+0BFF'],
  ['th',  'สวัสดีชาวโลก',         'Thai',               'U+0E00–U+0E7F'],
  ['lo',  'ສະບາຍດີໂລກ',         'Lao',                'U+0E80–U+0EFF'],
  ['my',  'မင်္ဂလာပါ ကမ္ဘာ',      'Myanmar',            'U+1000–U+109F'],
  ['km',  'សួស្តីពិភពលោក',      'Khmer',              'U+1780–U+17FF'],
  ['ka',  'გამარჯობა, მსოფლიო', 'Georgian',           'U+10A0–U+10FF'],
  ['hy',  'Բարեւ աշխարհ',        'Armenian',           'U+0530–U+058F'],
  ['am',  'ሰላም ዓለም',            'Ethiopic',           'U+1200–U+137F'],
  ['de',  'Hallo, Welt',          'Latin',              'U+0000–U+024F'],
  ['fr',  'Bonjour, le monde',    'Latin',              'U+0000–U+024F'],
  ['es',  'Hola, mundo',          'Latin',              'U+0000–U+024F'],
  ['la',  'Salve, mundus',        'Latin',              'U+0000–U+024F'],
  ['eo',  'Saluton, mondo',       'Latin Ext',          'U+0100–U+017F'],
  ['jbo', 'coi ro do',            'Latin (Lojban)',     'U+0000–U+024F'],
  ['tlh', 'nuqneH',               'Latin (Klingon)',    'U+0000–U+024F'],
  ['emoji','🌍👋',                'Symbols / Emoji',    'U+1F300–U+1FAFF'],
].map(([tag, text, script, block]) => ({ tag, text, script, block }));

// ── 计算机语言：{tpl} 三占位 {meta} {text} {pad}；{pad} 会按字节补到等长 ──
// 每种语言用「自己的语法」承载另一种人类语言的 Unicode 文本。
const CODE = [
  ['py','Python','# {meta}\nprint("{text}")\n# {pad}\n'],
  ['js','JavaScript','// {meta}\nconsole.log("{text}");\n// {pad}\n'],
  ['mjs','JavaScript','// {meta}\nexport const hello = "{text}";\n// {pad}\n'],
  ['ts','TypeScript','// {meta}\nconst hello: string = "{text}";\n// {pad}\n'],
  ['tsx','TSX','// {meta}\nexport default () => <p>{text}</p>;\n// {pad}\n'],
  ['c','C','// {meta}\n#include <stdio.h>\nint main(){puts("{text}");return 0;}\n// {pad}\n'],
  ['h','C','// {meta}\n#define HELLO "{text}"\n// {pad}\n'],
  ['cpp','C++','// {meta}\n#include <iostream>\nint main(){std::cout<<"{text}";}\n// {pad}\n'],
  ['cc','C++','// {meta}\nauto s = R"({text})";\n// {pad}\n'],
  ['rs','Rust','// {meta}\nfn main(){println!("{text}");}\n// {pad}\n'],
  ['go','Go','// {meta}\npackage main\nimport "fmt"\nfunc main(){fmt.Println("{text}")}\n// {pad}\n'],
  ['java','Java','// {meta}\nclass Hello{public static void main(String[] a){System.out.println("{text}");}}\n// {pad}\n'],
  ['kt','Kotlin','// {meta}\nfun main(){println("{text}")}\n// {pad}\n'],
  ['scala','Scala','// {meta}\nobject Hello extends App { println("{text}") }\n// {pad}\n'],
  ['groovy','Groovy','// {meta}\nprintln "{text}"\n// {pad}\n'],
  ['rb','Ruby','# {meta}\nputs "{text}"\n# {pad}\n'],
  ['php','PHP','// {meta}\n<?php echo "{text}";\n// {pad}\n'],
  ['cs','C#','// {meta}\nclass H{static void Main(){System.Console.WriteLine("{text}");}}\n// {pad}\n'],
  ['swift','Swift','// {meta}\nprint("{text}")\n// {pad}\n'],
  ['dart','Dart','// {meta}\nvoid main(){print("{text}");}\n// {pad}\n'],
  ['sh','Shell','# {meta}\necho "{text}"\n# {pad}\n'],
  ['bash','Shell','# {meta}\nprintf "%s\\n" "{text}"\n# {pad}\n'],
  ['zsh','Shell','# {meta}\nprint -r -- "{text}"\n# {pad}\n'],
  ['fish','Fish','# {meta}\necho "{text}"\n# {pad}\n'],
  ['ps1','PowerShell','# {meta}\nWrite-Output "{text}"\n# {pad}\n'],
  ['bat','Batchfile','REM {meta}\n@echo {text}\nREM {pad}\n'],
  ['pl','Perl','# {meta}\nprint "{text}\\n";\n# {pad}\n'],
  ['lua','Lua','-- {meta}\nprint("{text}")\n-- {pad}\n'],
  ['r','R','# {meta}\ncat("{text}\\n")\n# {pad}\n'],
  ['jl','Julia','# {meta}\nprintln("{text}")\n# {pad}\n'],
  ['ex','Elixir','# {meta}\nIO.puts("{text}")\n# {pad}\n'],
  ['erl','Erlang','% {meta}\nio:fwrite("{text}~n").\n% {pad}\n'],
  ['hs','Haskell','-- {meta}\nmain = putStrLn "{text}"\n-- {pad}\n'],
  ['ml','OCaml','(* {meta} *)\nlet () = print_endline "{text}"\n(* {pad} *)\n'],
  ['fs','F#','// {meta}\nprintfn "%s" "{text}"\n// {pad}\n'],
  ['clj','Clojure',';; {meta}\n(println "{text}")\n;; {pad}\n'],
  ['scm','Scheme',';; {meta}\n(display "{text}")\n;; {pad}\n'],
  ['lisp','Common Lisp',';; {meta}\n(format t "~a" "{text}")\n;; {pad}\n'],
  ['el','Emacs Lisp',';; {meta}\n(message "{text}")\n;; {pad}\n'],
  ['rkt','Racket',';; {meta}\n(displayln "{text}")\n;; {pad}\n'],
  ['vb','Visual Basic .NET',"' {meta}\nModule H\nSub Main()\nConsole.WriteLine(\"{text}\")\nEnd Sub\nEnd Module\n' {pad}\n"],
  ['pas','Pascal','// {meta}\nbegin writeln(\x27{text}\x27); end.\n// {pad}\n'],
  ['f90','Fortran','! {meta}\nprogram hello\nprint *, "{text}"\nend program\n! {pad}\n'],
  ['cob','COBOL','      *> {meta}\n      DISPLAY "{text}".\n      *> {pad}\n'],
  ['ada','Ada','-- {meta}\nwith Ada.Text_IO; use Ada.Text_IO;\nprocedure H is begin Put_Line("{text}"); end H;\n-- {pad}\n'],
  ['asm','Assembly','; {meta}\n; db "{text}"\n; {pad}\n'],
  ['nim','Nim','# {meta}\necho "{text}"\n# {pad}\n'],
  ['zig','Zig','// {meta}\nconst std = @import("std");\npub fn main() void { std.debug.print("{text}", .{}); }\n// {pad}\n'],
  ['cr','Crystal','# {meta}\nputs "{text}"\n# {pad}\n'],
  ['d','D','// {meta}\nimport std.stdio;\nvoid main(){writeln("{text}");}\n// {pad}\n'],
  ['mm','Objective-C++','// {meta}\n#import <Foundation/Foundation.h>\nint main(){NSLog(@"{text}");return 0;}\n// {pad}\n'],
  ['sql','SQL','-- {meta}\nSELECT \x27{text}\x27 AS hello;\n-- {pad}\n'],
  ['html','HTML','<!-- {meta} -->\n<p>{text}</p>\n<!-- {pad} -->\n'],
  ['css','CSS','/* {meta} */\n/* {text} */\n/* {pad} */\n'],
  ['scss','SCSS','// {meta}\n$h: "{text}";\n// {pad}\n'],
  ['less','Less','// {meta}\n@h: ~"{text}";\n// {pad}\n'],
  ['xml','XML','<!-- {meta} -->\n<hello>{text}</hello>\n<!-- {pad} -->\n'],
  ['json','JSON','{\n  "hello": "{text}",\n  "_": "{pad}"\n}\n'],
  ['yaml','YAML','# {meta}\nhello: "{text}"\n# {pad}\n'],
  ['yml','YAML','# {meta}\nhello: "{text}"\n# {pad}\n'],
  ['toml','TOML','# {meta}\nhello = "{text}"\n# {pad}\n'],
  ['ini','INI','; {meta}\nhello = {text}\n; {pad}\n'],
  ['md','Markdown','<!-- {meta} -->\n# {text}\n<!-- {pad} -->\n'],
  ['tex','TeX','% {meta}\n\\documentclass{article}\n\\begin{document}{text}\\end{document}\n% {pad}\n'],
  ['proto','Protocol Buffers','// {meta}\n// message: "{text}"\n// {pad}\n'],
  ['graphql','GraphQL','# {meta}\n# {text}\ntype Hello { text: String }\n# {pad}\n'],
  ['tf','Terraform','# {meta}\noutput "hello" { value = "{text}" }\n# {pad}\n'],
  ['vim','Vim Script','" {meta}\necho "{text}"\n" {pad}\n'],
  ['cmake','CMake','# {meta}\nmessage(STATUS "{text}")\n# {pad}\n'],
  ['awk','Awk','# {meta}\nBEGIN { print "{text}" }\n# {pad}\n'],
  ['tcl','Tcl','# {meta}\nputs "{text}"\n# {pad}\n'],
  ['sol','Solidity','// {meta}\ncontract Hello { string public h = "{text}"; }\n// {pad}\n'],
  ['wat','WebAssembly',';; {meta}\n;; {text}\n(module)\n;; {pad}\n'],
  ['nix','Nix','# {meta}\n{ hello = "{text}"; }\n# {pad}\n'],
  ['bf','Brainfuck','{meta}\n{text}\n{pad}\n'],
].map(([ext, name, tpl]) => ({ ext, name, tpl }));

function fill(tpl, meta, text) {
  const skeleton = tpl.replace('{meta}', meta).replace('{text}', text).replace('{pad}', '');
  const need = TARGET_BYTES - Buffer.byteLength(skeleton, 'utf8');
  const pad = need > 0 ? '·'.repeat(0) + 'x'.repeat(need) : '';
  return tpl.replace('{meta}', meta).replace('{text}', text).replace('{pad}', pad);
}

// ── 生成 code/ ──
const seen = new Set();
CODE.forEach((e, i) => {
  const h = HUMANS[i % HUMANS.length];
  const meta = `${e.name} → 展示 ${h.tag} · ${h.script} ${h.block} · tower-of-babel`;
  w(`code/hello.${e.ext}`, fill(e.tpl, meta, h.text));
  seen.add(e.name);
});

// ── 人类语言层（明文 Unicode，不转义） ──
const i18n = {};
for (const h of HUMANS) i18n[h.tag] = h.text;
w('human/i18n/hello.json', JSON.stringify(i18n, null, 2) + '\n');

const scripts = [...new Map(HUMANS.map(h => [h.script + h.block, { script: h.script, block: h.block, samples: [] }])).values()];
for (const h of HUMANS) scripts.find(s => s.script === h.script && s.block === h.block).samples.push({ tag: h.tag, text: h.text });
w('human/scripts.json', JSON.stringify(scripts, null, 2) + '\n');

const wall = [
  'tower-of-babel · Unicode 明文墙（UTF-8, no BOM, 无 \\u 转义）',
  '每个区段给出码位与实际字符样本；字符即数据，编码即展品。',
  '',
  ...scripts.map(s => `${s.block.padEnd(18)} ${s.script.padEnd(20)} ${s.samples.map(x => `${x.tag}:${x.text}`).join('  ')}`),
  '',
  '所有文件均以 UTF-8 存储；本仓库不把 Unicode 写成 \\uXXXX 转义序列。',
  '',
].join('\n');
w('human/unicode-wall.txt', wall);

// ── 宣称清单（GitHub /languages 不读这个，它只按体量算） ──
const claimed = {
  note: '本文件是「宣称」清单；GitHub 语言条是只读的体量统计，二者故意不对齐。',
  computer: [...seen].sort(),
  human: HUMANS.map(h => ({ tag: h.tag, text: h.text, script: h.script, block: h.block })),
  constructed: ['eo 世界语', 'jbo Lojban', 'tlh Klingon'],
  esolang: ['Brainfuck', 'Whitespace', 'Befunge'],
  encoding: 'UTF-8 / Unicode, no BOM, 明文码位',
};
w('LANGUAGES.json', JSON.stringify(claimed, null, 2) + '\n');

w('.gitattributes', [
  '# 让本该被排除的「文档/文本类」也进语言条',
  '*.md linguist-detectable',
  '*.txt linguist-detectable',
  '*.json linguist-detectable',
  'code/* linguist-detectable',
  'human/* linguist-detectable',
  '# 生成脚本本身不计入，免得 JavaScript 一家独大',
  'tools/* linguist-generated=true',
  '',
].join('\n'));

const greetingRows = HUMANS.map(h => `| \`${h.tag}\` | ${h.text} | ${h.script} | ${h.block} |`).join('\n');
const computerRows = [...seen].sort().map(n => `- ${n}`).join('\n');

w('README.md', `# tower-of-babel
### all the languages, including the ones that aren't

全仓 **UTF-8 / 明文 Unicode**，不写 \\u 转义。做的事只有一件：
**用一种计算机语言的源码，去展示另一种人类语言。**

\`code/hello.py\` 用 Python 打印日语，\`code/hello.rs\` 用 Rust 打印阿拉伯语，
\`code/hello.json\` 把希伯来语放进字段……每份文件既是合法源码，也是一块字符墙。
所有 \`code/\` 文件按 **字节** 补齐到 ${TARGET_BYTES} B，好让语言条铺成均匀彩带，
而不是被某一个文件压成单色。

## 两本账，故意不对齐

| 层 | 谁说了算 |
|---|---|
| 宣称了哪些语言 | \`LANGUAGES.json\` / 本 README |
| GitHub 语言条 | Linguist 按可检测文件**字节数**只读统计 |
| 文字系统码位 | \`human/scripts.json\` / \`human/unicode-wall.txt\` |

人类语言、构造语、esolang **永远不会进语言条** —— Linguist 检测的是文件类型，
不是自然语言。所以差集本身就是展签：

\`\`\`sh
gh api repos/furnianchu/tower-of-babel/languages --jq 'to_entries | map("\\(.key): \\(.value)") | .[]'
\`\`\`

网页 UI 只显示前几项 + Other，**验收一律用 API**，它返回全部键值。
\`.gitattributes\` 用 \`linguist-detectable\` 把 \`.md\` / \`.txt\` / \`.json\` 也拽进条里 ——
相当于让「文本」借壳上了语言条，这是整套活最像整活的一处。

## 计算机语言（${seen.size} 种，按扩展名去重后）

<details><summary>展开</summary>

${computerRows}

</details>

## 人类语言 / 文字系统（${HUMANS.length} 条）

| BCP-47 | 你好，世界 | 文字系统 | Unicode 区段 |
|---|---|---|---|
${greetingRows}

另有构造语：世界语、Lojban、Klingon；esolang 展示：Brainfuck。
Emoji 那条故意混进来 —— 它不是语言，但一样是 Unicode 码位。

## 目录

\`\`\`
code/                 各语言源码，每份承载另一种人类语言
human/i18n/hello.json 多语问候，明文 Unicode
human/scripts.json    文字系统 → 码位区段 → 样本
human/unicode-wall.txt 明文字符墙
LANGUAGES.json        宣称清单（detected 不在这里）
tools/gen.mjs         自举生成器，重跑即重建
tools/check.mjs       校验字节分布 / UTF-8 / 宣称对照
\`\`\`

重跑：\`node tools/gen.mjs\`。校验：\`node tools/check.mjs\`。

## 协议

沿用 **MITNC-1.1（MIT + No Capture License）**，全文见
[furnianchu/ascii-full](https://github.com/furnianchu/ascii-full) 根目录 \`LICENSE\`。
本仓不复制许可证正文，避免副本与现行版本漂移。

---

*能连是能力，能不能拿到是通道，有没有权拿是授权，能不能证明是证据；*
*GitHub 认不认得出来，是第五码位的事。*
`);

w('tools/check.mjs', [
  '#!/usr/bin/env node',
  '// 校验：UTF-8 / 等长字节 / 宣称 vs 可检测扩展名 / 明文 Unicode',
  "import fs from 'node:fs';",
  "import path from 'node:path';",
  "import { fileURLToPath } from 'node:url';",
  "const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');",
  "const files = fs.readdirSync(path.join(ROOT, 'code')).sort();",
  "const sizes = files.map(f => [f, fs.statSync(path.join(ROOT, 'code', f)).size]);",
  "const bad = sizes.filter(([, n]) => n !== 1024);",
  "const claimed = JSON.parse(fs.readFileSync(path.join(ROOT, 'LANGUAGES.json'), 'utf8'));",
  "const exts = new Set(files.map(f => f.split('.').slice(1).join('.')));",
  "const wall = fs.readFileSync(path.join(ROOT, 'human/unicode-wall.txt'), 'utf8');",
  "console.log('code/ 文件数        :', files.length);",
  "console.log('宣称计算机语言      :', claimed.computer.length);",
  "console.log('宣称人类语言条目    :', claimed.human.length);",
  "console.log('文字系统            :', new Set(claimed.human.map(h => h.script)).size);",
  "console.log('字节不等长(应为0)   :', bad.length, bad.slice(0, 5));",
  "console.log('转义 \\\\u 出现(应为0):', (wall.match(/\\\\u[0-9a-fA-F]{4}/g) || []).length);",
  "console.log('扩展名种类          :', exts.size);",
  "console.log('检测端真值请使用    : gh api repos/furnianchu/tower-of-babel/languages');",
  "if (bad.length) process.exitCode = 1;",
  '',
].join('\n'));

console.log(`生成完成：code/ ${CODE.length} 份（去重语言 ${seen.size} 种），人类语言 ${HUMANS.length} 条，文字系统 ${scripts.length} 组`);
