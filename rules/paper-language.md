# 论文语言契约 v1.0

> 本文件是强制规则，不是建议清单。凡在 DSH 里撰写、改写、润色、回复审稿意见，只要产出物是**论文正文**，就按本文件执行。
> 语料基线：SCI 40 篇（3199 句）+ 中文核心/学位论文 59 篇（4473 句），由 `scripts/build_corpus.py` 统计得出。

## 0. 适用范围与优先级

| 适用 | 不适用 |
|---|---|
| Abstract / Introduction / Methods / Results / Discussion / Conclusion | 聊天回复、代码注释、任务清单、内部笔记 |
| Response to reviewers / Cover letter / 中文摘要与结论 | 参考文献条目、图表标题的机器格式 |
| 中英文论文正文的撰写、润色、扩写、缩写 | 翻译他人原文（保真优先于风格） |

优先级：**科学事实 > 期刊要求 > 本契约 > 作者个人偏好**。
任何一条规则都不得导致数据、单位、统计量、引用、图号、否定、因果强度、适用范围被改动。

## 1. 语料基线（判断"像不像人写的"的硬指标）

| 指标 | 英文 | 中文 |
|---|---|---|
| 句长中位数 | 24 词 | 59 字 |
| 句长 p90 | 38 词 | 100 字 |
| 平均句长 | 25.5 词 | 62.7 字 |
| 最高频段首 | In contrast, / These results / However, the / Compared with | 本研究 / 土壤 / 此外 / 因此 / 然而 |
| 最高频判断词 | indicate(79 +ing) / suggest(33 +ing) / demonstrate / show | 表明(425) / 说明(109) / 结果表明(98) / 结果显示(26) |
| 最高频从句连接 | which(158) / whereas(116) / indicating(79) / while(73) / thereby(43) | 与…相比(123) / 此外(103) / 因此(145) / 同时(174) |

**含义**：语料作者的句子比 AI 短、比 AI 少从句、判断词只有 3–5 个、转折词只有 5–6 个。
写作时向这些数字靠拢，而不是向"更丰富、更流畅"靠拢。

## 2. 二十一条硬规则

### 2.0 十条硬性要求（作者指定，优先级最高）

| # | 要求 | 对应细则 |
|---|---|---|
| 1 | 只防质疑、不推进论证的句子，删 | H8 |
| 2 | 先写核心结论，再写原因和例子 | H13 |
| 3 | 不用「值得注意的是 / 需要强调的是 / 这并不意味着 / 不能简单地认为 / 综上所述」 | H7、§7 |
| 4 | 「可能 / 在一定程度上」换成具体条件，说不出条件就删 | H16 |
| 5 | 不回应没人提出的反对意见；必要边界集中放一处 | H17 |
| 6 | 不新增事实、数据、文献 | H18 |
| 7 | 不用「不是……而是……」 | H15 |
| 8 | 正文不用冒号（：） | H12 |
| 9 | 少用「不作 / 不设 / 不能 / 不识别」这类否定式表述，直接给结论和证据 | H19 |
| 10 | 方法服务于论点，不做操作清单 | H20 |

这十条与下面的 H 规则冲突时，以这十条为准。

**H1 一句一主张，但主张必须带机制或证据。**
一句话承载一个判断，且这个判断要有依据。主语是被测对象或被讨论的机制，不是"研究""本文""我们"，也不是"两类研究""既有处理""推断强度"这类把研究对象抽象掉的名词。
"一句一主张"不等于把内容切成短判断句——连续三句只有判断、没有机制和证据，就是另一种 AI 腔。
- ✗ `It is worth noting that the application of biochar significantly improved soil properties, which is of great significance for sustainable agriculture.`
- ✓ `Biochar addition raised soil organic matter by 18.4% relative to CK (P < 0.05; Fig. 3A).`
- ✗ `本研究对土壤微生物群落结构进行了深入的分析，结果表明……`
- ✓ `T4 处理下细菌群落结构与 CK 显著分离（R² = 0.573，P = 0.001；图 4A）。`
- ✗ `两类研究共享一个前提。`（抽象主语 + 纯判断）
- ✓ `已有模型把进入视为自由选择的结果，生态条件与用地条件只作为区位成本进入[11,12]。`

**H2 先数据，后判断。**
顺序固定：`对象 + 变化 + 幅度/单位 + 对照基准` → 至多一句校准解释。图表引用降为括号，见 H10。
- ✓ `Compared with TF, OFSI increased leaf area by 31.4% over two years (Fig. 5).`
- ✓ `与 CK 相比，B0P2 处理叶片光合速率提高 12.7%，但 B0P2 与 B0P3 间差异不显著。`

**H3 判断词阶梯，按证据取最弱一档。**
`demonstrate/show`（有直接实验证据）> `indicate`（数据指向）> `suggest`（一致但不排除其他解释）> `imply`（间接推理）> `may be associated with`（仅相关）。
禁止把相关升格为机制：相关系数只能说 associated / correlated，不能说 regulated / driven by，除非有阻断实验。
- ✗ `These results prove that Trichoderma regulates the SA pathway.`
- ✓ `These results indicate that Trichoderma treatment is associated with altered SA signaling.`

**H4 转折词闭合集。**
英文：`However` / `Moreover` / `In addition` / `In contrast` / `Conversely` / `Therefore` / `Thus` / `Collectively`。
中文：`然而` / `此外` / `同时` / `因此` / `综上` / `与…相比` / `从而` / `进而`。
一段最多一个转折开头；相邻两段不得用同一个开头；`Furthermore` 全篇 ≤2。
`从而`、`进而` 是中文里最自然的结果连接词（木霉语料 365 / 177 次），可以用，但一段最多一次，且前面必须是真实的因果或递进关系。
**转折只用于真正区分两种解释或两组结果。** 不得为了"有层次感"而转折，也不得用对举句把转折塞进句子内部（见 H15）——段首转折还能看见，句内对举看不见，最像 AI。

**H5 "显著"必须带检验。**
出现 `significant/significantly/显著/极显著` 的句子，同句或前一句必须有 `P < 0.05`、`P < 0.01`、`LSD`、`Duncan`、`Tukey`、`ANOVA`、`差异显著` 之一。
没有检验就写 `higher/lower`、`较高/较低`、`numerically higher`。

**H6 句长守线。**
英文 15–32 词为宜，超过 45 词必须拆；中文 35–80 字为宜，超过 120 字必须拆。
拆句只允许一种方式：**数据句 + 判断句**。不允许把一句拆成三句解释句。

**H7 禁用"写作动作"与自我评价。**
不得出现：本文将对……进行探讨 / this section will discuss / 值得注意的是 / 需要强调的是 / 需要说明的是 / 必须指出的是 / 具有重要意义 / novel, comprehensive, robust（无证据时）/ 极大地 / 显著地提升了综合能力。
评价只能来自数据：不是 `a comprehensive evaluation`，而是 `six indices across two growing seasons`。

**H8 删掉只防质疑、不推进论证的句子。**
判据只有一个：删掉这句，论证是否变弱？不变弱就删。
下列句子几乎都是防御性的，出现即删或改成事实陈述：
- `这并不意味着……`、`不能简单地认为……`、`需要说明的是……`、`虽然……但这并不影响……`
- `To be clear, …`、`This is not to say that …`、`It would be easy to … but …`
- 自问自答式铺垫：`那么，这一结果说明了什么？`、`为什么会出现这种现象？`
真实的局限用一句事实写：`The experiment covered two seasons at one site, so the results do not establish multi-year stability.`

**H13 结论先行。**
一段之内先给结论，再给原因和例子。不要把推理过程铺在前面、结论压到最后一句。
- 段落第一句 = 该段要成立的那个判断；后面 2–4 句给机制、证据、例证。
- 例外只有一种：方法段的操作顺序必须按时间写，但每步之前仍要先说这一步要做什么。
- ✗ `首先，我们考察了 A；其次，比较了 B；再次，控制了 C；因此可以看出，D 成立。`
- ✓ `D 成立。A 与 B 的比较给出主效应，控制 C 后效应不变。`

**H9 中英各自成句，不做逐字对译。**
中文不写"通过……的方式""对……进行了测定""起到了……的作用""是……的重要因素"。
英文不写 `carry out the measurement of`、`make an analysis of`、`has the ability to`。
详见 §6 Chinglish 对照表。

**H10 图表引用只放括号，紧跟它支撑的那句话。**
不要单独写一句"××见图1"当过渡，也不要"如图1所示""见图1""Fig. 1 shows…""are shown in Fig. 1"。引用必须贴在被它支撑的陈述后面。

| ✗ 旧式（语料 0.43%） | ✓ 现在期刊的写法（语料 6.6%） |
|---|---|
| 区位与空间本底见图 1。 | 场址中心由项目总平面图的高斯-克吕格坐标换算得到（图 1）。 |
| 如图 7 所示，添加根皮苷后…… | 添加根皮苷后座囊菌纲相对丰度升高 12.4%（图 7）。 |
| The location is shown in Fig. 1. | The site centre was converted from the Gauss-Krüger coordinates of the master plan (Fig. 1). |
| As shown in Fig. 3, biochar raised SOC. | Biochar raised SOC by 18.4% (Fig. 3A). |
| Fig. 5 shows that yield increased. | Yield increased by 31.4% under OFSI (Fig. 5). |

语料依据：英文 `(Fig. n)` 203 句（6.35%），`see Fig` 1 句（0.03%），`Fig. n shows` 0 句；中文 `（图n）` 148 句（3.3%），`见图/如图` 19 句（0.43%）。

**H11 不用"就……而言"这类框架。**
`就……而言 / 就……来说 / 就……来讲 / as for / in terms of / with respect to` 都是把主语推迟的框架词，直接以对象作主语。
- ✗ `就约束如何被内化而言，本案的规制强度接近上限。`
- ✓ `本案的规制强度接近该类地区的上限。`
- ✗ `就收益如何被截留而言，三个层级都对应可登记的权利主体。`
- ✓ `三个层级（农房、集体资产、闲置空地）都对应可登记的权利主体。`
- ✗ `In terms of yield, OFSI outperformed TF.`
- ✓ `OFSI outyielded TF by 31.4% (Fig. 5).`

语料依据：`就…而言` 7 句（0.16%），`in terms of` 7 句（0.22%），`with respect to` 5 句（0.16%）。

**H12 正文不用冒号。**
中文正文一律不用 `：`。列举用逗号或分号，解释拆成两句，因果用"因为/由于"。
例外只有图表题注与版面字段（收稿日期、基金项目、DOI、EC 编号、比例 1∶1）。

- ✗ `相关性分析表明：速效钾和全钾与细菌群落结构变化密切相关。`
- ✓ `相关性分析表明，速效钾和全钾与细菌群落结构变化密切相关。`
- ✗ `其作用机制在于：硫黄氧化生成亚硫酸，释放 H⁺ 降低 pH。`
- ✓ `其作用机制在于硫黄氧化生成亚硫酸，释放 H⁺ 降低 pH。`
- ✗ `样品分为 2 部分：一部分避光风干，另一部分冷藏。`
- ✓ `样品分为 2 部分，一部分避光风干，另一部分冷藏。`

英文同理：正文不用 `:` 引出分句（`The results: SOC increased` ✗），基因构建名 `DR5::GUS` 与比例 `1:10000` 不受限。

语料依据：中文 219 句带冒号（4.9%），其中 179 句是版面字段或"机制在于："式解释、30 句是"研究表明：A；B"列举——都属于旧式排版，按 H12 一律改掉。

**H14 不表演结构。**
不要把文章的骨架说出来。删掉所有"预告—分配—编号"的句子，直接写内容；段落之间的关系由内容自己带出来，不靠提示语。
语料依据：下列句式在 16 403 句中文语料里出现 **0 次**。

| 禁止 | 为什么不行 | 改法 |
|---|---|---|
| 沿两条线索展开 | 目录式开场，读者不需要 | 直接从第一个事实写起 |
| 分为两支 / 三类 / 两条线索 | 预告结构，等于让读者等你分配 | 直接写第一支的内容 |
| 成效一侧…分配一侧… | "一侧"是划分动作，不是研究内容 | 以该线索的对象作主语 |
| 一支讨论…另一支讨论… | 编号分支，读起来像提纲 | 逐条陈述，不用序号 |
| 两类研究共享一个前提 | 抽象主语 + 纯判断 | 直接写那个前提是什么 |
| 第一…第二…；其一…其二… | 编号推进，正文不是列表 | 用内容本身的顺序 |
| 描述段…回答发生了什么 | 描述段落分工，属于元叙述 | 直接写做了什么、得到什么 |
| 三段推进 / 三步展开 | 流程预告 | 删掉 |

- ✗ `数字产业进入乡村的研究沿两条线索展开。成效一侧以企业数量、产值规模…为指标。`
- ✓ `淘宝村的形成与扩散、数字乡村建设对农户收入的影响，常以企业数量、产值规模、就业人数与农户收入为指标[1-5]。`
- ✗ `生态约束的既有处理分为两支。一支讨论补偿标准…另一支讨论土地整治…`
- ✓ `补偿研究关注标准能否弥补受限者的损失[15-18]；土地整治与空间规划研究把乡村振兴理解为地域功能的再配置[12,19-22]。`

**H15 不做对举。**
只陈述成立的那个判断，不同时摆出一个被否定的判断来衬托。对举是修辞，论文要的是判断。

**判据是语义，不是字串。** 如果一句话里有两个以上分句在说"不是什么"、真正的判断落在最后，就是对举——不管它有没有出现"不是…而是"这几个字。

| 变体 | 例句（禁止） | 改法 |
|---|---|---|
| 双重否定铺垫 | 约束没有解除，强度也没有下降，改变的是它的形式。 | 约束的形式变了：进入资格由许可决定。 |
| 否定 + 揭示 | 真正需要改变的是收益分配规则。 | 收益分配规则需要调整。 |
| 表象—实质 | 表面上是市场失灵，实质上是制度缺位。 | 制度缺位导致市场无法出清。 |
| 看似—实则 | 看似有效，实则只是把成本转移了。 | 这一做法把成本转移给了下游。 |
| 双重否定 + 才是 | 问题不在补贴不足，答案才是监管。 | 监管缺位是主要原因。 |
| 否定 + 关键在于 | 不是资金不够，关键在于分配。 | 分配决定结果。 |

固定字串版本（同样禁止）：

| 禁止 | 改法 |
|---|---|
| 推断强度以排除了哪些替代解释衡量，不以系数大小衡量。 | 推断强度取决于竞争性解释的排除程度。（系数不用于识别，另起一句写事实） |
| 产业能否立足不取决于要素价格，而取决于要素组合能否通过筛选。 | 要素组合能否通过筛选决定产业能否立足。 |
| 约束不以价格形式出现，而以许可形式出现。 | 约束以许可形式出现。 |
| 与其说这是市场失灵，不如说是制度缺位。 | 制度缺位导致市场无法出清。 |

语料依据：`不在于…而在于`、`不以…而以`、`不取决于…而取决于`、`以…衡量不以…衡量`、`与其说…不如说`、`没有…也没有`、`改变的是`、`真正…的是`、`看似…实则`、`表面…实质`、`才是`、`恰恰相反` 在 16 403 句里 **各 0 次**；`不是…而是` + `并非…而是` 合计 19 次（0.12%）。

**没有例外。** 需要纠正事实归属时，直接陈述正确的那一项：`可移动信号分子为 12-氧-植物二烯酸`。

**H16 模糊词换成具体条件，说不出条件就删。**
`可能`、`或许`、`似乎`、`在一定程度上`、`某种程度上`、`大体上`、`基本`、`往往`、`一般来说`——这些都是"不敢下判断"的替代品。
处理方式只有两种：
1. **能说出条件** → 把条件写出来：`在{条件}下`、`当{条件}时`、`对{对象}而言`。
2. **说不出条件** → 删掉模糊词，直接陈述；如果连陈述都站不住，整句删掉。

- ✗ `这一差异可能在一定程度上与土壤水分有关。`
- ✓ `这一差异出现在土壤含水量低于 15% 的处理中。`
- ✗ `施肥或许能改善品质。`
- ✓ `施有机肥的处理果实可溶性固形物提高 1.2 个百分点（P<0.05）。`

语料依据（16 403 句中文）：`在一定程度上` 39 次（0.24%）、`往往` 29 次、`一般来说` 2 次；`某种程度上`、`大体上` 均 0 次。`可能` 884 次（5.39%），其中多数用于机制推测（`可能是由于…`），这一类保留；单纯作程度模糊的 `在一定程度上` 一律改。

**H17 不回应没人提出的反对意见；研究边界集中放一处。**
- 不写自设的反驳：`有人可能会认为……`、`这并不意味着……`、`不能简单地认为……`、`需要说明的是……`、`虽然……但这并不影响……`。读者没提的问题，不要替他提。
- 必要的研究边界（样本、时段、情境）只在一处交代，通常是讨论章末尾或方法章；不要每段都补一句"本研究仅限于……"。
- 判据：删掉这句，读者是否会产生误解？会，保留；不会，删。

**H18 不新增事实、数据、文献。**
改写、润色、扩写时，只能重组已有内容。不得：
- 补一个新数字、新比例、新样本量；
- 补一篇未提供的文献；
- 把"相关"补成"因果"，把"未见报道"补成"首次发现"。
需要补内容时，标 `[待补：需要什么]` 交回作者，不要自己填。

**H19 少用否定式表述，直接给结论和证据。**
论文里"不作、不设、不能、不识别、不宣称、不涉及、不予、不再"这类句子一多，读者读到的是一串"我没做什么"，而不是"我证明了什么"。这些是写作过程里的自我约束，不该出现在成品里。

处理方式：
1. **能正面说的，正面说**：`不作因果推断` → 直接给结论的性质，`本文报告的是条件关联`。
2. **确实是边界，放到讨论章末尾那一处集中交代**（H17），不在正文反复声明。
3. **一次都不需要出现的**：`不宣称`、`不予讨论`、`不涉及`、`不再赘述`——这些是给自己留退路，删。

- ✗ `数据为单期横截面，无基线、无外生冲击、无工具变量，全部回归系数按条件关联解释，不宣称识别项目效应。`
- ✓ `数据为单期横截面，回归系数按条件关联解释。`
- ✗ `本研究不设对照组，不作机理推断。`
- ✓ `本研究比较处理组与农户自营地块的差异。`

允许保留的否定：`未检出`、`无显著差异`、`不显著`、`不能排除`——这些是对结果的如实陈述，不是对自身的辩护。

语料依据：`不作/不设/不识别/不宣称/不涉及/不予/不再` 合计 14 句（0.09%）、`不能识别/区分/排除` 2 句（0.01%）、连续否定排比（无X、无Y、无Z）0 句；而 `未检出/不显著` 407 句（2.48%）——前者是辩护，后者是结果，必须区别对待。

**H20 方法服务于论点。**
方法不是操作清单，是为结论提供依据。写法上：
1. **每个方法、指标、变量，都要能回答"它支撑哪个判断"**。答不出来的，删掉或降为附录。
2. **方法段的组织按论证需要，不按操作顺序**。先说要回答什么，再说用什么手段回答。
3. **纯操作细节（试剂型号、仪器参数、取样步骤）压缩到一句**，能进附录就进附录。
4. 方法段的第一句应指出这一节要解决哪个问题，而不是"本节介绍研究方法"。

- ✗ `本文采用问卷调查法、访谈法和统计分析法。问卷发放 300 份，回收 287 份，有效率 95.7%……`
- ✓ `为判断进入限制是否构成实际门槛，本文比较获批与未获批地块的要素组合差异；数据来自 287 份有效问卷与 12 次访谈。`

判据：把方法段每一句读一遍，问"删掉这句，读者还能不能判断结论成立？"不能，保留；能，压缩或删。

**H21 交付前必须跑 lint。**
```
node "<插件目录>/scripts/lint.mjs" --file <草稿> --lang auto
```
HIGH 必须清零；MEDIUM 必须逐条判断并说明保留理由。语料检索用：
```
node "<插件目录>/scripts/corpus_search.mjs" "关键词" --lang en --fn result
```

## 3. 功能句式骨架

> 以下骨架全部来自语料，可直接套用；`{}` 内替换为本文事实。完整版见 `frames.md`。
> **木霉 / 生防方向的论文，先查 `domain-biocontrol.md`**（193 篇专题语料，11 930 句）：筛选鉴定、拮抗、定殖、促生、防效、发酵优化、机理各有成型句式，比通用骨架更贴。同一功能下领域文件优先。

### 3.1 背景（background）
- `{Factor} has been shown to {effect} in {system} (Author, Year).`
- `{Practice} is widely applied to {purpose}, yet {limitation}.`
- `{Indicator} is a key determinant of {process} in {system}.`
- `{对象}是{系统}中{过程}的关键环节，直接影响{结果}。`
- `已有研究表明，{因素}可显著{效应}（作者，年份），但{条件}下的响应尚不清楚。`

### 3.2 空白（gap）
- `However, how {A} responds to {B} remains unclear.`
- `Few studies have quantified {X} under {condition}.`
- `Whether {A} also holds for {B} has not been tested.`
- `然而，{条件}下{A}与{B}的耦合关系尚缺乏定量证据。`
- `目前相关研究多集中于{场景一}，针对{场景二}的系统研究相对缺乏。`

### 3.3 目的（objective）
- `Here, we examined how {A} affects {B} across {levels}.`
- `This study aimed to quantify {X} and to identify {Y}.`
- `We hypothesized that {A} would {direction} {B} because {reason}.`
- `本研究旨在明确{对象}对{指标}的影响，并识别其主要驱动因子。`
- `为解析{机制}，本研究设置{处理}，测定{指标}。`

### 3.4 方法（method）
- `{Variable} was measured using {method} (model, manufacturer, country).`
- `Samples were collected from {site} in {month year} and stored at {condition}.`
- `All analyses were performed in {software} (version); differences were tested by {test} at P < 0.05.`
- `{指标}采用{方法}测定，每个处理{3}次重复。`
- `数据采用{软件}分析，{检验方法}用于多重比较（P < 0.05）。`

### 3.5 结果（result）
- `{Treatment} increased {variable} by {n}% relative to {control} (P < 0.05; Fig. n).`
- `{Variable} was highest under {treatment} and lowest under {control}.`
- `No significant difference in {variable} was detected between {A} and {B}.`
- `{指标}在{T}处理下最高，较{CK}提高{n}%（P < 0.05；图 n）。`
- `{A}与{B}间{指标}差异不显著。`

### 3.6 解释（interpretation）
- `This pattern may be attributed to {mechanism}.`
- `The increase in {A} is consistent with {previous finding}, indicating that {inference}.`
- `One explanation is that {A} {effect}, thereby {consequence}.`
- `{结果}可能是由于{机制}，即{证据}。`
- `这与{作者}的结论一致，说明{推断}。`

### 3.7 比较（comparison）
- `In contrast to {A}, {B} {effect}.`
- `Compared with {control}, {treatment} {effect} by {n}%.`
- `This is in line with {Author}, who reported {finding} under {condition}.`
- `与{对照}相比，{处理}{效应}{n}%，而{另一处理}无显著变化。`

### 3.8 局限（limitation）
- `This study covered {scope}, so {inference} cannot be extended to {other scope}.`
- `The {measurement} integrates {A} and {B}; separating them requires {experiment}.`
- `本研究仅覆盖{范围}，{结论}能否外推到{其他条件}仍需验证。`

### 3.9 结论（conclusion）
- `Collectively, these results indicate that {claim}, although {boundary}.`
- `These findings provide a basis for {specific application} in {specific system}.`
- `综上，{处理}通过{机制}改善了{指标}，可为{具体对象}的{具体决策}提供参数依据。`

### 3.10 图表引用（figure / table citation）

**唯一正确位置：句末括号，紧跟它支撑的陈述。**

- `场址中心由项目总平面图的高斯-克吕格坐标换算得到（图 1）。`
- `添加根皮苷后座囊菌纲相对丰度升高 12.4%（图 7）。`
- `Biochar raised SOC by 18.4% (Fig. 3A).`
- `Yield increased by 31.4% under OFSI (Fig. 5).`
- 多图并列：`（图 4A、4C）` / `(Fig. 5B, C)`；跨图表：`（图 2；表 1）`

**禁止**：`××见图 1`、`如图 1 所示`、`详见图 1`、`see Fig. 1`、`are shown in Fig. 1`、`Fig. 1 shows …`、把图表当主语。

**引用密度**：一段最多 3 处；相邻两句不重复引同一图号。

## 4. 结果动词与搭配

| 语义 | 首选 | 次选 | 避免 |
|---|---|---|---|
| 升高 | increased / was higher | rose, was elevated | went up, boosted（口语） |
| 降低 | decreased / was lower | declined, was reduced | dropped, cut down |
| 促进 | promoted / enhanced | stimulated, facilitated | improved（含糊） |
| 抑制 | inhibited / suppressed | reduced, restricted | prevented（过强） |
| 影响 | affected / altered / shifted | modulated | impacted（商务语） |
| 相关 | was correlated with / was associated with | covaried with | was related to（含糊） |
| 解释 | indicate / suggest | imply, point to | prove, confirm |
| 归因 | may be attributed to / is likely due to | could result from | is caused by（除非有因果设计） |
| 组成 | consisted of / comprised | was composed of | was made up of |

中文对应：升高＝提高/增加；降低＝降低/减少；促进＝促进/提升；抑制＝抑制/降低；影响＝影响/改变；相关＝与…显著相关；解释＝表明/说明；归因＝可能是由于/其原因在于。

## 5. 段落推进模板

**Introduction（4 段式，语料常见）**
1. 产业/生态重要性（1–2 句，带数据或引用）→ 2. 已知机制与做法（3–5 句，带引用）→ 3. 具体空白（1–2 句，However/Few studies）→ 4. 本研究目的与假设（1–2 句，Here we / 本研究旨在）。

**Discussion（3 层）**
1. 主结果复述（不重复数字，只说方向与幅度）→ 2. 与文献比较 + 机制解释（每段一个机制，带证据）→ 3. 边界与局限（一句事实，不自我辩护）。

**Conclusion**
只写三件事：做了什么、得到什么方向性结论、对谁有什么用。不写"未来展望"长句，不写"具有重要意义"。

## 6. Chinglish / 空心表达对照

| 不要写 | 改写 |
|---|---|
| 通过……的方式 | 通过……／用…… |
| 对……进行了测定 | 测定了…… |
| 进行了……的研究 | 研究了…… |
| 起到了……的作用 | 促进／抑制／缓冲…… |
| 是……的重要因素 | 主要影响……／在……条件下决定…… |
| 具有……的特点 | ……（直接给特征值） |
| 随着……的不断发展 | 自 20XX 年以来，X 由 A 增至 B |
| carry out the measurement of | measure |
| make an analysis of | analyze |
| has the ability to | can |
| in the aspect of | in |
| the reason is because | because |
| more and more | increasing |
| pay attention to | focus on / account for |
| 就……而言 | 直接以该对象作主语 |
| ……见图 1 | ……（图 1），放在被支撑的陈述后面 |
| 研究表明：A；B | 研究表明，A；B（或拆成两句） |

## 7. 禁用与限用

绝对禁用（语料 0 次）：delve, shed light on, pave the way for, valuable insights, growing body of literature, it is worth noting that, in today's world, in the realm of, navigate the landscape, tapestry, unlock the potential, game-changer, paradigm shift, prove that, obviously/clearly/undoubtedly, this section will discuss；值得注意的是, 在当今社会, 赋能, 助力, 多维度, 全方位, 深度融合, 具有重要的理论意义和实践价值, 提供了新的思路, 奠定了基础, 极大地, 起到了……的作用。

作者指定禁用（语料里存在，但按作者要求一律不用）：**需要强调的是**（0 次）、**需要说明的是**（2 次）、**必须指出的是**（0 次）、**这并不意味着**（0 次）、**不能简单地认为**（0 次）、**综上所述**（71 次，0.43%）、**值得注意的是**（42 次，0.26%）、**在一定程度上**（39 次，0.24%）、**某种程度上**（0 次）、**大体上**（0 次）、**不是……而是 / 并非……而是**（19 次，0.12%）。

限用（有上限）：crucial role ≤1、plays an important role ≤1、not only…but also ≤1、furthermore ≤2、moreover ≤4、in conclusion ≤1、robust ≤2、重要作用 ≤2。

新式写作禁用（旧排版遗留）：见图 n / 如图 n 所示 / 详见 / 参见 / see Fig. n / are shown in Fig. n / Fig. n shows；就…而言 / 就…来说 / as for / in terms of；正文冒号（含"研究表明："列举）。

修辞层禁用（AI 腔，语料 0 次）：沿…线索展开 / 分为两支 / 一侧…另一侧 / 一支…另一支 / 共享一个前提 / 第一…第二 / 描述段…回答了什么 / 三段推进；不在于…而在于 / 不以…而以 / 不取决于…而取决于 / 以…衡量不以…衡量 / 与其说…不如说。

完整替换表见 `banned.md`；AI 腔的系统性清单见 `anti-ai-tells.md`。

## 8. 交付前自检 21 条

1. 每个数字都有单位、对照基准、图表号（若适用）。
2. 每个 `significant/显著` 都有检验与水平。
3. 没有一句话同时承担"数据 + 机制 + 意义"。
4. 段首没有连续两次同一个转折词。
5. 没有"本文/本研究 + 进行了/探讨了"的空心句。
6. 没有评价性形容词（important, comprehensive, novel, robust）无证据支撑。
7. 英文句长 p90 ≤ 40 词；中文句长 p90 ≤ 105 字。
8. 相关关系没有被写成因果关系。
9. 局限用事实陈述，没有防御性辩解。
10. 中英文各自成句，没有逐字对译痕迹。
11. 图表引用编号与正文一致。
12. **没有一句"××见图n"，所有图表引用都在括号里且紧贴被支撑的陈述。**
13. **没有"就……而言 / 就……来说 / as for / in terms of"。**
14. **正文没有冒号（：），题注与版面字段除外。**
15. **没有"沿…展开 / 分为两支 / 一侧…另一侧 / 共享一个前提 / 第一…第二 / 描述段…"这类结构提示语。**
16. **没有"不是X而是Y / 并非X而是Y / 不以A而以B / 以A衡量不以B衡量 / 与其说…不如说"——无例外。**
17. **删掉每一句"只防质疑、不推进论证"的话：这并不意味着 / 不能简单地认为 / 需要说明的是 / 虽然…但这并不影响。**
18. **每段第一句是该段的结论，后面才是原因和例子。**
19. **没有"在一定程度上 / 某种程度上 / 大体上"这类模糊词；"可能"要么给出条件，要么删。**
20. **没有回应没人提出的反对意见；样本、时段、情境的边界只在讨论章末尾集中交代一次。**
21. lint 的 HIGH 已清零，MEDIUM 已逐条确认；没有新增任何事实、数据或文献。
