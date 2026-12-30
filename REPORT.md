# 分步骤报告

生成时间口径：数据快照见 `data/*.json`，重跑 `python3 tools/fetch-data.py` 可刷新。

| 步骤 | 产物 | 数量 |
|---|---|---|
| step1 | `code/` + `.gitattributes` + `hello/` | 869 份卡（771 强制改判 / 98 真实扩展名兜底） |
| step2 | `human/` | ISO 183 / Scripts 165 / 问候 26 |
| step3 | 本文件 + `LANGUAGES.json` + README | 宣称 869 种计算机语言 |

检测端预期小于 869 的原因：`group` 合并 87 个、
属性值含空格无法改判、UI 截断。用 `gh api .../languages` 取真值，与 `LANGUAGES.json` 对照即展签。
