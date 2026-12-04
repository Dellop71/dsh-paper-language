# 语料目录（不入库）

`phrases.en.jsonl` / `phrases.zh.jsonl` / `stats.json` 是从论文 PDF 抽出的**原文句子**，
涉及第三方版权，所以不放进仓库。用自己的 PDF 生成：

```bash
python ../scripts/build_corpus.py --sci "<英文论文 PDF 目录>" --zh "<中文论文 PDF 目录>"
```

生成后每行一条：

```json
{"id":"en-00001","lang":"en","fn":"result","section":"results","src":"paper.pdf","text":"Leaf area increased by 31.4% ..."}
```

`fn` 是语篇功能标签（background / gap / objective / method / result / interpretation /
comparison / limitation / conclusion），`section` 是猜出来的 IMRaD 段，`src` 是来源文件名。

没有语料时插件照常工作：常驻规则与 `/paper-lint` 不依赖语料，只有 `/paper-corpus` 会返回空。

## 自有语料卷：xiuzhi

`phrases.zh.xiuzhi.jsonl`（117 句）来自作者本人的《修枝2-12.4.docx》，用于对齐"结果型论文"的写法：
句长中位 48 字、判断后紧跟数值与显著性、处理名缩写直接入句。

- 只收通过 `lint` 的句子（原稿 153 句，剔除 36 句含 HIGH 问题的）
- 文件同样不入库（含作者原文）
- 重新生成：`python ../scripts/build_corpus_xiuzhi.py <docx>`（抽出句子后，再用 `/paper-lint` 过一遍，删掉含 HIGH 的句子）
