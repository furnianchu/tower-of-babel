#!/usr/bin/env python3
"""tower-of-babel 数据预处理（可复现，Termux 上无需运行，直接用 data/*.json）
依赖：PyYAML, regex；先在 <workspace>/babel-data/ 放三份原始文件：
  curl -fsSL https://raw.githubusercontent.com/github-linguist/linguist/master/lib/linguist/languages.yml -o babel-data/languages.yml
  curl -fsSL https://raw.githubusercontent.com/datasets/language-codes/main/data/language-codes.csv -o babel-data/language-codes.csv
三份权威源：
  - github-linguist/linguist lib/linguist/languages.yml
  - datasets/language-codes language-codes.csv (ISO 639-1)
  - regex 模块内嵌 UCD 的 SCRIPT 属性表 + 全码位扫描
用法：python3 tools/fetch-data.py <workspace-dir>
"""
import csv, json, os, sys, unicodedata
import yaml, regex
from regex import _regex_core as c

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)

# 1) Linguist 全量语言
d = yaml.safe_load(open(os.path.join(OUT, 'babel-data/languages.yml'), encoding='utf-8'))
ling = {}
for k, v in d.items():
    v = v or {}
    ling[k] = {
        'type': v.get('type') or 'nil',
        'color': v.get('color'),
        'ext': (v.get('extensions') or [None])[0],
        'group': v.get('group'),
        'fs_name': v.get('fs_name'),
        'aliases': v.get('aliases') or [],
    }
json.dump(ling, open(os.path.join(OUT, 'data/linguist.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 2) ISO 639-1
r = list(csv.DictReader(open(os.path.join(OUT, 'babel-data/language-codes.csv'), encoding='utf-8')))
iso = [{'alpha2': x['alpha2'], 'name': x['English']} for x in r if x.get('alpha2')]
json.dump(iso, open(os.path.join(OUT, 'data/iso639-1.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 3) Unicode SCRIPT 全量 + 真实明文字符样本
pid, vals = c.PROPERTIES['SCRIPT']
by_id = {}
for name, i in vals.items():
    by_id.setdefault(i, []).append(name)
ALL = ''.join(chr(i) for i in range(0x110000))
scripts = []
for i, names in sorted(by_id.items()):
    # 长名 = 非 4 字母伪码、非占位；取第一个长名
    longs = [n for n in names if not (len(n) == 4 and n.isupper() and n.isalpha()) and n not in ('UNKNOWN', 'COMMON', 'INHERITED')]
    name = longs[0] if longs else None
    if not name or i == 0:
        continue
    short = next((n for n in names if len(n) == 4 and n.isupper() and n.isalpha()), None)
    pat = r'\p{Script=' + name + '}'
    pos, samples, cps, first = 0, [], [], None
    while len(samples) < 3:
        m = regex.search(pat, ALL[pos:])
        if not m:
            break
        cp = pos + m.start()
        ch = m.group()
        pos = cp + 1
        if first is None:
            first = cp
        # 跳过控制/格式/组合/分隔符/未分配，优先看得见的字母与符号
        # 用 regex 自带的 UCD 属性，避免宿主 unicodedata 版本较旧误判新文字
        if regex.match(r'[\p{C}\p{M}\p{Z}]', ch):
            continue
        samples.append(ch)
        cps.append(cp)
    if first is None:
        continue
    item = {'id': i, 'name': name, 'short': short, 'first_cp': first, 'samples': samples, 'cps': cps}
    if not samples:
        item['note'] = 'format-only / 无可见字符'
    scripts.append(item)
json.dump(scripts, open(os.path.join(OUT, 'data/unicode-scripts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f"linguist {len(ling)} / iso639-1 {len(iso)} / unicode scripts {len(scripts)}")
