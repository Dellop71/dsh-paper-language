#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
build_corpus_xiuzhi.py —— 从作者本人的 docx 论文抽语料卷

用法：
    python build_corpus_xiuzhi.py <论文.docx> [--out corpus/phrases.zh.xiuzhi.jsonl]

做三件事：
  1. 按标题切段（1.1 / 2.3 / 引言 / 结论 …），保留 section 归属
  2. 切句，过滤表格碎片与过短/过长句
  3. 按线索词猜语篇功能 fn，写成与主语料同格式的 JSONL

注意：脚本不做 lint 过滤。抽完请用 `/paper-lint` 过一遍，
把含 HIGH 的句子删掉再入库——否则语料里会混进违反契约的写法。
"""
import json
import re
import sys
from collections import Counter

from docx import Document

HEADS = ('摘要', '关键词', '引言', '前言', '材料与方法', '结果与分析', '结果',
         '讨论', '结论', '参考文献', 'Abstract', 'Keywords')


def cjk(s):
    return len(re.findall(r'[\u4e00-\u9fa5]', s))


def is_heading(t):
    if len(t) > 42 or re.search(r'[。；]', t) or cjk(t) < 2:
        return False
    if any(t.startswith(h) for h in HEADS):
        return True
    return bool(re.match(r'^\d+(\.\d+)*\s*\S', t))


def fn_of(section, s):
    if re.search(r'不足|局限|尚不|有待|未能', s):
        return 'limitation'
    if re.search(r'与.{0,12}相比|高于|低于|不同于|一致', s):
        return 'comparison'
    if re.search(r'表明|说明|提示|可能|由于|原因|归因|机制', s):
        return 'interpretation'
    if re.search(r'显著|提高|降低|增加|减少|达|为\d', s):
        return 'result'
    if re.search(r'采用|测定|设置|选取|计算|统计', s):
        return 'method'
    if '引言' in section:
        return 'background'
    if re.search(r'本研究|本文|目的', s):
        return 'objective'
    return 'result'


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    path = sys.argv[1]
    out = 'corpus/phrases.zh.xiuzhi.jsonl'
    if '--out' in sys.argv:
        out = sys.argv[sys.argv.index('--out') + 1]

    doc = Document(path)
    sections, cur, buf = [], '正文', []
    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            continue
        if is_heading(t):
            if buf:
                sections.append((cur, ''.join(buf)))
                buf = []
            cur = t
        else:
            buf.append(t)
    if buf:
        sections.append((cur, ''.join(buf)))

    rows = []
    for sec, txt in sections:
        if sec.startswith(('摘要', '关键词')):
            continue
        for s in re.split(r'(?<=[。！？])', txt):
            s = s.strip()
            if not (15 <= len(s) <= 200) or cjk(s) < 10 or '±' in s:
                continue
            rows.append({
                'id': f'xz-{len(rows):05d}',
                'lang': 'zh',
                'fn': fn_of(sec, s),
                'section': sec[:30],
                'src': path.split('/')[-1].split('\\')[-1],
                'text': s,
            })

    with open(out, 'w', encoding='utf-8') as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + '\n')

    lens = sorted(len(r['text']) for r in rows)
    print(f'写入 {out}：{len(rows)} 句')
    print(f'句长 中位 {lens[len(lens) // 2]} / p90 {lens[int(len(lens) * 0.9)]}')
    print('功能分布', dict(Counter(r['fn'] for r in rows)))
    print('下一步：用 /paper-lint 过一遍，删掉含 HIGH 的句子再入库。')


if __name__ == '__main__':
    main()
