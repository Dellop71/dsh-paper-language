# dsh-paper-language · 论文语言契约

把你自己语料里的表达方式，变成 DSH 写论文时的**硬约束**。

- **常驻注入**：插件向 `ctx.systemPrompt` 注册一个 section，每一轮、每个 agent 都带着这份契约。
- **语料检索**：`/paper-corpus` 直接查你 40 篇 SCI + 59 篇中文（7672 句）里的真实例句。
- **确定性 lint**：`/paper-lint` 按语料基线查句长、禁用表达、判断词强度、"显著"有没有检验。
- **零依赖、零改版**：不 import 任何 `@deepseek-ai/*` 包，服务缺失时静默降级；不碰 DSH 版本与安装目录。

## 安装（已由安装脚本完成）

```
~/.dsh/plugins/dsh-paper-language/          # 插件本体
~/.dsh/skills/paper-language/               # 配套 skill（长文playbook）
profiles/desktop/package.json               # 依赖一行：dsh-paper-language: link:...
profiles/desktop/pnpm-lock.yaml             # importers 里对应一行
profiles/desktop/node_modules/dsh-paper-language  # 目录联接（junction）
profiles/desktop/cordis.patch.yml           # 一条 insert 行，id: paper-language
```

改完配置**重启 DSH**（或重新加载插件树）生效。`/` 菜单里会出现四个命令。

## 四个命令

| 命令 | 作用 |
|---|---|
| `/paper-lang` | 状态；`on`/`off`/`strict`/`lenient` 切档；`lang en\|zh\|auto` 设默认检查语言 |
| `/paper-rules [关键词]` | 打印规则全文；`banned`、`frames`、`gap`、`局限` 等可只看一节 |
| `/paper-lint <文本 \| @文件>` | 检查一段文本或文件；`--all` 看全部，`--fix` 输出安全字面替换 |
| `/paper-corpus <关键词>` | 检索真实例句；`--en`/`--zh`，`--fn result` 等按功能过滤 |

命令行等价物（模型自己也会用，便于强制）：

```bash
node scripts/lint.mjs --file draft.md --lang auto        # 退出码 1 = 还有 HIGH
node scripts/corpus_search.mjs "increased yield" --fn result --en
```

## 语料基线（规则不是拍脑袋）

| 指标 | 英文 | 中文 |
|---|---|---|
| 句长中位数 / p90 | 24 / 38 词 | 59 / 100 字 |
| 高频判断词 | indicate, suggest, demonstrate | 表明(425), 说明(109), 结果表明(98) |
| 高频转折 | In contrast, However, Compared with | 然而, 此外, 因此, 与…相比 |

`delve / shed light on / pave the way / valuable insights / it is worth noting` 在语料里 **0 次**；
`值得注意的是 / 赋能 / 多维度 / 具有重要的理论意义和实践价值 / 奠定了基础` 同样是 **0 次**。

## 重建语料（新增 PDF 后）

```bash
# 综合语料（英文 + 中文）
python scripts/build_corpus.py --sci "<英文论文 PDF 目录>" --zh "<中文论文 PDF 目录>"

# 专题分卷：写成 phrases.<lang>.<tag>.jsonl，与主卷合并检索
python scripts/build_corpus.py --zh "<木霉专题 PDF 目录>" --tag wood
```

脚本只依赖 pymupdf（DSH 运行时自带，路径 `$DSH_HOME/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe`），
会重写 `corpus/phrases.<lang>[.<tag>].jsonl` 与对应的 `stats[.<tag>].json`。
只重建一侧时另一个参数留空，不会覆盖已有文件；`/paper-corpus` 会自动加载所有分卷。

当前分卷：`main`（40 篇 SCI + 59 篇中文，7 672 句）+ `wood`（193 篇木霉/生防中文，11 930 句），中文合计 16 403 句。

> 仓库里不带语料：`corpus/*.jsonl` 是从第三方论文 PDF 抽出的原文句子，公开发布有版权问题。
> 拉下来后用自己的 PDF 跑一次上面的命令即可生成。

## 配置

`cordis.patch.yml`（或 `profiles/desktop/cordis.patch.yml` 里那一行）：

```yaml
mode: strict        # strict | lenient | off
lang: auto          # auto | en | zh
order: 5000         # 系统提示插入位置
extraRules: ''      # 追加课题专属要求
```

运行时 `/paper-lang` 的开关写在 `$DSH_HOME/paper-language.json`，优先级高于上面的 `mode/lang`。

## 卸载

```bash
rm -rf ~/.dsh/profiles/desktop/node_modules/dsh-paper-language
```
再从 `profiles/desktop/package.json` 依赖、`pnpm-lock.yaml` importers、`cordis.patch.yml` 的 insert 行里删掉对应三处即可。
插件目录与 skill 目录可保留（不加载就不生效）。

## 兼容性

- 只用 `ctx.inject` + `ctx.systemPrompt.section` + `ctx.commands.register` 三个长期稳定接口；
- 任一接口缺失 → 该能力跳过，其余照常，不抛异常、不阻断启动；
- 不修改 DSH 本体、不 pin 版本、不依赖 peer 版本号。

## 变更

### v1.6.0

对举的判据从"字串"改成"语义"。原来只挡 `不是…而是` 这类固定写法，实际写作里会绕开：

> 约束没有解除，强度也没有下降，改变的是它的形式。

这句没有出现"不是…而是"，但结构完全一样——两个分句说"没变"，判断落在最后。现在按语义判：**一句话里两个以上分句在说"不是什么"、真正的判断在最后，就是对举。**

新增 11 条变体检测（语料 16 403 句里各 0 次）：`没有A，也没有B`、`改变的是`、`真正…的是`、`看似…实则`、`表面…实质`、`不是A也不是B`、`并非…也非`、`X才是Y`、`恰恰相反`、`不…，关键在于…`。对举每句只报一次，避免同义重复。

`核心在于`、`本质上`、`相反，` 这几个在语料里有 5–7 次正常用法，没有一并禁掉。

### v1.5.0

补两条规则，针对"把写作过程写进成品"的毛病：

| # | 要求 | 落点 |
|---|---|---|
| 9 | 少用「不作 / 不设 / 不能 / 不识别 / 不宣称 / 不涉及 / 不予 / 不再」，直接给结论和证据 | H19 |
| 10 | 方法服务于论点：每个方法说明它支撑哪个判断，不做操作清单 | H20 |

H19 的判据：**读者要看的是"证明了什么"，不是"没做什么"**。`不宣称识别项目效应` 改成 `回归系数按条件关联解释`；边界只在讨论章末尾集中说一次。合法的否定（`未检出`、`不显著`、`不能排除`）不受影响——语料里这三类 407 句（2.48%），而 `不作/不设/不宣称` 合计 14 句（0.09%），两者必须分开。

新检测：否定式表述（HIGH）、连续否定排比「无X、无Y、无Z」（HIGH）、「不进行/不采用」（MEDIUM）、「不能识别/区分/排除」（MEDIUM）；方法句是否交代目的（LOW，文档级，≥6 句且 >60% 无目的才提示）。

### v1.4.0

按作者要求加八条硬性规则（优先级高于原有 H 规则），并吸收开源项目 humanizer 的模式思路，新增 `rules/anti-ai-tells.md`。

| # | 要求 | 落点 |
|---|---|---|
| 1 | 只防质疑、不推进论证的句子，删 | H8 |
| 2 | 结论先行，再写原因和例子 | H13 |
| 3 | 不用 值得注意的是 / 需要强调的是 / 这并不意味着 / 不能简单地认为 / 综上所述 | H7、§7 |
| 4 | 可能 / 在一定程度上 换具体条件，说不出就删 | H16 |
| 5 | 不回应没人提出的反对意见；边界集中一处 | H17 |
| 6 | 不新增事实、数据、文献 | H18 |
| 7 | 不用「不是……而是……」，无例外 | H15（取消原有例外） |
| 8 | 正文不用冒号 | H12 |

新检测：自设反驳（有人可能会认为）、防御句（这并不意味着）、五个短语、模糊词（在一定程度上/某种程度上/大体上）、`可能` 未给条件（LOW，仅供参考）。

回测：16 403 句语料中，「在一定程度上」39 句（0.24%）、五个短语合计 112 句（0.68%）、「不是…而是」19 句（0.12%），检测量与人工统计一致。

> 本机另有 `local/anti-ai-tells.md`（AI 腔的十二类来源），属于本地增强，**不进仓库**；`/paper-rules ai` 可查看。

### v1.3.0

补上**修辞层**——之前只约束了词汇层（delve、值得注意的是），完全漏掉了"表演结构"和"对举"这两类最像 AI 的中文写法。

| 新增 | 语料依据（16 403 句中文） | 判定 |
|---|---|---|
| 结构提示语：沿…线索展开 / 分为两支 / 成效一侧…分配一侧 / 一支…另一支 / 共享一个前提 / 第一…第二 / 描述段回答了什么 / 三段推进 | 全部 **0 次** | HIGH |
| 对举：不在于…而在于 / 不以…而以 / 不取决于…而取决于 / 以A衡量不以B衡量 / 与其说…不如说 | 全部 **0 次** | HIGH |
| 不是…而是 / 并非…而是 | 19 次（0.12%），仅用于纠正事实归属 | 限用 ≤1 |

同时改写了 H1：原来的"一句一主张"会被读成"把内容切成短判断句"，现在明确要求主张必须带机制或证据、主语不能是"两类研究""既有处理"这类抽象名词。H4 补了一句：转折只用于区分两种解释，不得用对举把转折塞进句子内部。

回测：16 403 句真实语料 **0 误报**；用户给的 6 段社科文本抓出 14 处。

### v1.2.0

新增**木霉 / 生防专题语料层**：`木霉_5956845F…` 文件夹 193 篇中文文献、11 930 句，独立成分卷 `phrases.zh.wood.jsonl`。

- `rules/domain-biocontrol.md`：筛选鉴定 / 拮抗 / 定殖 / 促生 / 防效 / 发酵优化 / 机理七组成型句式 + 领域动词表 + 单位写法
- 连接词闭合集补 `从而`（365 次）、`进而`（177 次）——本领域最自然的结果连接词，之前漏了
- 新检测：`笔者`（HIGH）、`本文` 正文自称（HIGH）、防效数值未交代试验类型（MEDIUM）
- `/paper-rules 木霉` 直接看专题文件；`/paper-status` 显示分卷
- 语料脚本支持 `--tag`，可分卷增量重建

### v1.1.0

新增三条"旧式排版已淘汰"的硬规则，并同步进 lint 与系统提示：

| 规则 | 语料证据 | 改法 |
|---|---|---|
| 悬空图表引用 `××见图1` / `如图1所示` / `see Fig. 1` / `shown in Fig. 1` | 中文 0.43%、英文 0.03%，而 `（图n）` 3.3%、`(Fig. n)` 6.35% | 引用降为括号，紧跟被支撑的陈述 |
| `就……而言` / `as for` / `in terms of` | 0.16% / 0.06% / 0.22% | 直接以该对象作主语 |
| 正文冒号（含 `研究表明：A；B`） | 中文 4.9%（179 句为版面字段或解释性冒号）、英文 3.5% | 逗号、分号或拆句；题注与版面字段除外 |

同时修掉 `formatReport` 里中文"字数"取不到值的 bug。

### v1.0.0

首版：常驻语言契约 + 四个斜杠命令 + 语料检索 + 确定性 lint。
