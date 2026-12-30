# tower-of-babel
### all the languages, including the ones that aren't

全仓 **UTF-8 / 明文 Unicode**，无 BOM、不写 \u 转义。
三步把「所有语言」摊开：**计算机语言全量 → 人类语言 / 文字系统全量 → 宣称清单**。

## 规模（按权威源，不虚报）

| 层 | 数量 | 口径 |
|---|---|---|
| 计算机语言 | **869** | Linguist `languages.yml` 全量（programming 589 / data 190 / markup 72 / prose 18） |
| 人类语言 | **183** | ISO 639-1 两位代码全集 |
| 文字系统 | **165** | Unicode UCD `Script` 属性全量，带真实码位与字符 |
| 真实问候 | 26 | 有据可查的「你好，世界」，其余语种不编造翻译 |
| 可跑样例 | 75 | `hello/` 里的 hello-world 源码 |

ISO 639-3 另有约七千条语言条目，多数无两位码或无独立文字系统 —— 本仓取「有标准代码 / 有文字系统」的全集，不冒充收录全部人类语言。

## 分步骤跑

```sh
node tools/gen.mjs step1   # code/ 全量语言卡 + .gitattributes 改判机关
node tools/gen.mjs step2   # human/ 全量人类语言与文字系统
node tools/gen.mjs step3   # LANGUAGES.json / README / REPORT
node tools/gen.mjs all     # 或一次全跑
node tools/check.mjs       # 校验
```

每步可单独提交，看语言条一点点长出来：

```sh
git add code .gitattributes hello && git commit -m "babel step1: 869 languages"
git add human && git commit -m "babel step2: 183 tongues + 165 scripts"
git add LANGUAGES.json README.md REPORT.md tools/check.mjs && git commit -m "babel step3: manifest"
```

## 机关：怎么让 869 种语言都进条

GitHub 语言条只按**可检测文件的字节数**算，且只有 `programming` 默认计入。
所以 `code/` 下每份语言卡补齐到 **1024 B**，`.gitattributes` 逐文件写：

```
code/l_python.babel linguist-language=Python linguist-detectable
```

`linguist-language=` 把未知扩展名 `.babel` 改判成指定语言名，`linguist-detectable` 把
data / markup / prose 也拽进统计。含空格的语言名（98 个）无法作为属性值，
退回到该语言在 `languages.yml` 里的真实扩展名兜底；`data/` 与 `tools/` 标 generated，
`hello/` 与 `human/` 不计入统计，免得权威数据把均匀彩带压成单色。

## 两本账，故意不对齐

| 层 | 谁说了算 |
|---|---|
| 宣称了哪些语言 | `LANGUAGES.json` / 本 README |
| GitHub 语言条 | Linguist 只读体量统计 |
| 文字系统码位 | `human/scripts.json` / `human/unicode-wall.txt` |

人类语言、构造语、esolang **永远不会进语言条** —— Linguist 检测的是文件类型，不是自然语言。
而且检测端必然**小于 869**：87 个 `group` 语言会并进父语言，
含空格名的兜底可能合并或漏检，网页 UI 只显示前几项 + Other。差集本身就是展签：

```sh
gh api repos/furnianchu/tower-of-babel/languages --jq 'to_entries | map("\(.key): \(.value)") | .[]'
gh api repos/furnianchu/tower-of-babel/languages --jq 'keys | length'
```

**验收一律用 API**，它返回全部键值。判 GitHub 上有什么，API 比解析器说了算；
判你宣称了什么，README 比语言条说了算。

## 文字系统抽样（全量见 human/unicode-wall.txt）

| Script | 首码位 | 真实字符样本 |
|---|---|---|
| LATIN | `U+0041` | A B C |
| BOPOMOFO | `U+02EA` | ˪ ˫ ㄅ |
| GREEK | `U+0370` | Ͱ ͱ Ͳ |
| COPTIC | `U+03E2` | Ϣ ϣ Ϥ |
| CYRILLIC | `U+0400` | Ѐ Ё Ђ |
| ARMENIAN | `U+0531` | Ա Բ Գ |
| HEBREW | `U+0591` | ־ ׀ ׃ |
| ARABIC | `U+0600` | ؆ ؇ ؈ |
| SYRIAC | `U+0700` | ܀ ܁ ܂ |
| THAANA | `U+0780` | ހ ށ ނ |
| NKO | `U+07C0` | ߀ ߁ ߂ |
| SAMARITAN | `U+0800` | ࠀ ࠁ ࠂ |

## 目录

```
code/         869 份语言卡，每份承载另一种人类语言 / 文字系统
hello/        75 份可跑 hello-world 源码（展品，不计入统计）
human/        ISO 639-1 全量、Unicode Scripts 全量、明文字符墙、真实问候
data/         权威源快照（Linguist / ISO / UCD），标 generated 不计入
tools/        gen.mjs 分步生成器、check.mjs 校验、fetch-data.py 数据复现
LANGUAGES.json 宣称清单（detected 不在这里）
```

## 协议

沿用 **MITNC-1.1（MIT + No Capture License）**，全文见
[furnianchu/ascii-full](https://github.com/furnianchu/ascii-full) 根目录 `LICENSE`。
本仓不复制许可证正文，避免副本与现行版本漂移。

---

*能连是能力，能不能拿到是通道，有没有权拿是授权，能不能证明是证据；*
*GitHub 认不认得出来，是第五码位的事。*
