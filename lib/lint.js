/**
 * 确定性论文语言检查器（零依赖）。
 *
 * 设计原则：
 *  1) 只报可判定的问题（字符串 / 正则 / 计数 / 句长），不做"文风品味"评判；
 *  2) 每条 finding 都给出可执行的改法，而不是"建议优化"；
 *  3) 阈值来自语料统计（英文 78 篇 / 中文 532 篇，见 corpus/stats.json），
 *     不是拍脑袋：英文句长中位数 24 词、p90 38 词；中文句长中位数 59 字、p90 100 字。
 */

const EN_SENT_SPLIT = /(?<=[.!?])\s+(?=[A-Z(\[])/;
const ZH_SENT_SPLIT = /(?<=[。！？；])/;

/** 绝对禁用：语料中 0 次出现，或属于"写作动作"而非科学内容。 */
const EN_BANNED = [
  [/\bdelve(?:s|d|ing)?\b/i, 'delve', '改用具体动作：investigated / examined / quantified'],
  [/\bshed(?:s|ding)? light on\b/i, 'shed light on', '改用 clarify / explain / reveal how'],
  [/\bpav(?:e|es|ed|ing) the way for\b/i, 'pave the way for', '改用 enable / provide a basis for'],
  [/\bvaluable insights?\b/i, 'valuable insights', '删除评价，直接写结论事实'],
  [/\bgrowing body of literature\b/i, 'growing body of literature', '删除；引 1–2 篇具体文献即可'],
  [/\bit is (?:worth|important) (?:noting|to note) that\b/i, 'it is worth noting that', '删除该框架，直接陈述事实'],
  [/\bin today'?s (?:world|era|society)\b/i, "in today's world", '删除时代背景套话'],
  [/\bin the realm of\b/i, 'in the realm of', '改用 in'],
  [/\bnavigat(?:e|es|ed|ing) the (?:landscape|complexity)\b/i, 'navigate the landscape', '删除比喻，写具体关系'],
  [/\btapestry\b/i, 'tapestry', '删除比喻'],
  [/\bunlock(?:s|ed|ing)? the potential\b/i, 'unlock the potential', '改用具体效应动词'],
  [/\bgame[- ]chang(?:er|ers)\b/i, 'game-changer', '删除评价性名词'],
  [/\bparadigm shift\b/i, 'paradigm shift', '删除；除非确有范式变化证据'],
  [/\b(?:obviously|clearly|undoubtedly|needless to say)\b/i, 'obviously / clearly / undoubtedly', '删除副词；主张强度由证据承担'],
  [/\bprove(?:s|d)? that\b/i, 'prove that', '观察性数据用 indicate / demonstrate，不用 prove'],
  [/\bwe (?:would like to|wish to) (?:note|emphasi[sz]e)\b/i, 'we would like to note', '删除；直接写内容'],
  [/\bthis (?:section|chapter|paper) will (?:discuss|describe|present)\b/i, 'this section will discuss', '删除写作元话语，直接进入内容'],
  // v1.8：英文 AI 高频词（语料 0–2 次）
  [/\btestament\b/gi, 'testament', '语料 0–2 次；换成具体动词或名词'],
  [/\bseamless\b/gi, 'seamless', '语料 0–2 次；换成具体动词或名词'],
  [/\bholistic\b/gi, 'holistic', '语料 0–2 次；换成具体动词或名词'],
  [/\bnuanced\b/gi, 'nuanced', '语料 0–2 次；换成具体动词或名词'],
  [/\bmultifaceted\b/gi, 'multifaceted', '语料 0–2 次；换成具体动词或名词'],
  [/\bparadigm\b/gi, 'paradigm', '语料 0–2 次；换成具体动词或名词'],
  [/\bunderscore\b/gi, 'underscore', '语料 0–2 次；换成具体动词或名词'],
  [/\bpivotal\b/gi, 'pivotal', '语料 0–2 次；换成具体动词或名词'],
  [/\bintricate\b/gi, 'intricate', '语料 0–2 次；换成具体动词或名词'],
  [/\bfoster\b/gi, 'foster', '语料 0–2 次；换成具体动词或名词'],
  [/\bleverage\b/gi, 'leverage', '语料 0–2 次；换成具体动词或名词'],
  [/\blandscape\b/gi, 'landscape', '语料 0–2 次；换成具体动词或名词'],
  [/\brealm\b/gi, 'realm', '语料 0–2 次；换成具体动词或名词'],
  [/\bnavigate\b/gi, 'navigate', '语料 0–2 次；换成具体动词或名词'],
  // v1.4：防御句（作者指定）
  [/\bthis is not to say\b/i, 'this is not to say', '删除；要否定的内容写成独立事实句'],
  [/\badmittedly\b/i, 'admittedly', '删除；不先让步再反驳'],
  [/\bto be fair\b/i, 'to be fair', '删除；直接陈述'],
  [/\bneedless to say\b/i, 'needless to say', '删除'],
  [/\bit should be acknowledged\b/i, 'it should be acknowledged', '删除'],
  [/\bit must be admitted\b/i, 'it must be admitted', '删除'],
  [/\b(?:one|it) could be argued\b/i, 'one could argue', '删除自设反驳'],
  [/\barguably\b/i, 'arguably', '删除；有判断就直说'],
  [/\bit is important to note\b/i, 'it is important to note', '删除框架'],
  [/\bto be clear\b/i, 'to be clear', '删除；直接陈述'],
  [/\bit (?:should|must) be noted that\b/i, 'it should be noted that', '删除框架，直接给事实'],
  [/\b(?:some|one) might argue\b|\bit could be argued\b/i, 'some might argue', '删除自设反驳；读者没提的问题不要替他提'],
  [/\bnot (?:mainly )?about\b[^.]{0,40}\b(?:but|rather)\b/i, 'not about X but Y', '只写成立的那一项'],
];

/** 限用（密度上限）：语料里存在，但 AI 会滥用。 */
const EN_LIMITED = [
  [/\bcrucial role\b/gi, 'crucial role', 1, '多数场合改成具体动词：governs / determines / limits'],
  [/\bplays? (?:a|an) (?:important|key|critical|vital) role\b/gi, 'plays an important role', 1, '写清"起了什么作用"：promoted / mediated / constrained'],
  [/\bnot only\b[^.]{0,120}\bbut also\b/gi, 'not only … but also', 1, '拆成两句，或只保留对比的一侧'],
  [/\bfurthermore\b/gi, 'furthermore', 2, '改用 Moreover / In addition，或直接删'],
  [/\bmoreover\b/gi, 'moreover', 4, '同一段最多一次；其余用 In addition / 直接并列'],
  [/\bin conclusion\b/gi, 'in conclusion', 1, '结论段首句用 These results / Collectively'],
  [/\bcomprehensive understanding\b/gi, 'comprehensive understanding', 1, '写清理解了哪个机制'],
  [/\bholistic\b/gi, 'holistic', 1, '改用 integrated / whole-system，并说明范围'],
  [/\brobust(?:ly)?\b/gi, 'robust', 2, '写清稳健性来自什么（n、重复、验证集）'],
  [/\bleverage(?:s|d|ing)?\b/gi, 'leverage', 1, '改用 use / exploit / take advantage of'],
  [/\bunderscore(?:s|d|ing)?\b/gi, 'underscore', 1, '改用 highlight / show'],
  [/\bmultifaceted\b/gi, 'multifaceted', 1, '列出具体维度'],
];

/** 中文绝对禁用 / 限用。 */
const ZH_BANNED = [
  [/值得注意的是/g, '值得注意的是', '删除；直接给事实，或改成"此外"'],
  [/在当今(?:社会|时代|世界)/g, '在当今社会', '删除时代背景套话'],
  [/赋能/g, '赋能', '改用具体动词：提高 / 降低 / 缩短'],
  [/助力/g, '助力', '改用 promote / 促进 / 支撑（写明支撑什么）'],
  [/多维度|全方位|立体化/g, '多维度/全方位', '删除形容词，列出具体指标'],
  [/深度融合/g, '深度融合', '写清结合方式'],
  [/具有(?:重要|一定)的?(?:理论|现实|实践)?(?:意义|价值)(?:和|与)(?:实践|理论)(?:意义|价值)?/g, '具有重要的理论意义和实践价值', '删除；结论只写本研究支持的具体判断'],
  [/提供了?(?:新的|一条新的)?(?:思路|方向|视角)/g, '提供了新的思路', '写清"为谁的什么决策提供什么参数"'],
  [/奠定了(?:坚实|重要)?的?(?:基础|理论基础)/g, '奠定了基础', '改用 provide a basis for + 具体对象'],
  [/极大地/g, '极大地', '删除程度副词，用数据表达幅度'],
  [/起到(?:了)?[^。；]{0,12}的作用/g, '起到了……的作用', '直接用作谓动词：促进 / 抑制 / 缓冲'],
  [/进行(?:了)?[^。；]{0,10}的?(?:研究|分析|探讨|测定|评价)/g, '进行了……的研究/分析', '改成动词：研究了 / 分析了 / 测定了 / 评价了'],
  [/通过[^。；]{0,12}的方式/g, '通过……的方式', '删"的方式"，直接用"通过……"'],
  [/随着[^。；]{0,24}的?(?:不断)?(?:发展|推进|深入|提高)/g, '随着……的不断发展', '改写为具体事实：2020 年以来 X 由 A 增至 B'],
  // v1.13：防御性写作标记（语料 0–8 次）
  [/需要指出的是/g, '需要指出的是', '删除框架，直接给事实'],
  [/应当指出/g, '应当指出', '删除框架，直接给事实'],
  [/值得说明的是/g, '值得说明的是', '删除框架，直接给事实'],
  [/需要补充的是/g, '需要补充的是', '删除框架，直接给事实'],
  [/需要承认的是/g, '需要承认的是', '删除；不替读者承认问题'],
  [/客观地说/g, '客观地说', '删除；直接陈述'],
  [/诚然/g, '诚然', '删除；不先让步再反驳'],
  [/毋庸置疑/g, '毋庸置疑', '删除；有证据就写证据'],
  [/不可否认/g, '不可否认', '删除；直接陈述'],
  [/显而易见/g, '显而易见', '删除；需要论证就别用"显然"'],
  [/不言而喻/g, '不言而喻', '删除'],
  [/限于篇幅/g, '限于篇幅', '删除；不解释为什么没写'],
  [/但这并不(?:影响|妨碍|改变|意味)/g, '但这并不影响…', '删除让步句；局限用事实写，不自我辩护'],
  [/尽管(?:如此|这样)[，,]/g, '尽管如此', '删除；直接写事实'],
  // v1.8：AI 高频词（语料 0–5 次，几乎不用）
  [/换句话说/g, '换句话说', '语料几乎不用（0–5 次）；直接陈述'],
  [/不难发现/g, '不难发现', '语料几乎不用（0–5 次）；直接陈述'],
  [/抓手/g, '抓手', '语料几乎不用（0–5 次）；直接陈述'],
  [/闭环/g, '闭环', '语料几乎不用（0–5 次）；直接陈述'],
  [/痛点/g, '痛点', '语料几乎不用（0–5 次）；直接陈述'],
  [/底层逻辑/g, '底层逻辑', '语料几乎不用（0–5 次）；直接陈述'],
  [/颗粒度/g, '颗粒度', '语料几乎不用（0–5 次）；直接陈述'],
  [/顶层设计/g, '顶层设计', '语料几乎不用（0–5 次）；直接陈述'],
  [/颠覆/g, '颠覆', '语料几乎不用（0–5 次）；直接陈述'],
  [/对齐/g, '对齐', '语料几乎不用（0–5 次）；直接陈述'],
  [/多模态/g, '多模态', '语料几乎不用（0–5 次）；直接陈述'],
  [/生成式/g, '生成式', '语料几乎不用（0–5 次）；直接陈述'],
  [/大模型/g, '大模型', '语料几乎不用（0–5 次）；直接陈述'],
  [/数字化/g, '数字化', '语料几乎不用（0–5 次）；直接陈述'],
  [/智能化/g, '智能化', '语料几乎不用（0–5 次）；直接陈述'],
  [/范式/g, '范式', '语料几乎不用（0–5 次）；直接陈述'],
  [/无缝/g, '无缝', '语料几乎不用（0–5 次）；直接陈述'],
  [/负责任/g, '负责任', '语料几乎不用（0–5 次）；直接陈述'],
  [/鲁棒/g, '鲁棒', '语料几乎不用（0–5 次）；直接陈述'],
  [/在某种程度上/g, '在某种程度上', '语料几乎不用（0–5 次）；直接陈述'],
  [/取决于具体情况/g, '取决于具体情况', '语料几乎不用（0–5 次）；直接陈述'],
  [/需要综合考虑/g, '需要综合考虑', '语料几乎不用（0–5 次）；直接陈述'],
  [/没有唯一答案/g, '没有唯一答案', '语料几乎不用（0–5 次）；直接陈述'],
  [/因人而异/g, '因人而异', '语料几乎不用（0–5 次）；直接陈述'],
  [/既有优势也有挑战/g, '既有优势也有挑战', '语料几乎不用（0–5 次）；直接陈述'],
  [/总的来说/g, '总的来说', '语料几乎不用（0–5 次）；直接陈述'],
  // v1.4：作者指定禁用（语料里存在，但按作者要求一律不用）
  [/需要强调的是/g, '需要强调的是', '删除；直接给判断'],
  [/需要说明的是/g, '需要说明的是', '删除；直接给事实'],
  [/必须指出的是/g, '必须指出的是', '删除；直接给事实'],
  [/这并不意味着/g, '这并不意味着', '删除防御句；要否定的内容写成独立事实句'],
  [/不能简单地认为/g, '不能简单地认为', '删除；直接写成立的判断'],
  [/综上所述/g, '综上所述', '删除；结论段首句直接给结论'],
  [/在一定程度上/g, '在一定程度上', '换成具体条件：在…条件下/当…时；说不出条件就删'],
  [/某种程度上/g, '某种程度上', '换成具体条件；说不出条件就删'],
  [/大体上/g, '大体上', '换成具体条件或直接删'],
];

const ZH_LIMITED = [
  [/重要作用/g, '重要作用', 2, '写清作用方式，避免空泛'],
  [/迭代/g, '迭代', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/升级/g, '升级', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/与此同时/g, '与此同时', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/场景/g, '场景', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/维度/g, '维度', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/助力/g, '助力', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/落地/g, '落地', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/可解释/g, '可解释', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/可信/g, '可信', 2, '语料出现 7–20 次，属边缘用法；一段最多一次'],
  [/显著/g, null, 0, '每个"显著"都要有检验与水平（P<0.05 / P<0.01），否则改"较高/较低"'],
];

/**
 * 冒号白名单：只放版面字段、编码、比例、图表题注。
 * 正文（含"研究表明：A；B"这种列举式）一律不给冒号——语料里 4.9% 的句子带冒号，
 * 其中 179 句是版面字段/解释性冒号，30 句是"研究表明："列举，都属于旧式写法。
 */
const ZH_COLON_OK =
  /(?:收稿日期|修回日期|接受日期|出版确认|作者简介|第一作者|通讯作者|通信作者|责任编辑|引用格式|基金项目|资助项目|DOI|中图分类号|文献标识码|文章编号|关键词|摘\s*要|Key\s*words|EC\s*[:：]|CAS\s*[:：]|https?:\/\/|www\.|\d\s*[:：]\s*\d|^\s*(?:图|表)\s*\d)/;

/**
 * 修辞层禁用（v1.3）：把文章骨架说出来、用对举衬托判断。
 * 下列句式在 21 030 句中文语料里出现 0 次（不是/并非…而是 合计 19 次，按限用处理）。
 */
/** 单位符号：数字与它之间不应有空格 */
const UNIT_AFTER_NUM =
  /^(?:℃|°C|%|‰|°|mm|cm|km|nm|μm|um|kg|mg|μg|ug|ng|g|mL|μL|uL|L|h|min|s|d|mol|Pa|kPa|MPa|U|cfu|rpm|m|hm|dB|Hz|kHz|W|kW|V|mA|A)$/;

/**
 * 正文空格检查：中文正文里只允许英文单词之间的空格。
 * 命中：中文↔任何字符、数字↔单位、上标单位前。
 * 跳过：标题、列表、表格、代码、图表题注、纯英文行。
 */
/**
 * 行感知的空格修复：只处理正文行，跳过标题、图表题注、表格、代码块。
 * 返回修复后的全文。
 */
function fixSpaces(text) {
  const numUnit =
    /(\d)[ \t\u00a0]+(?=(?:℃|°C|%|‰|°|mm|cm|km|nm|μm|um|kg|mg|μg|ug|ng|g|mL|μL|uL|L|h|min|s|d|mol|Pa|kPa|MPa|U|cfu|rpm|m|hm)(?![A-Za-z]))/g;
  const afterCjk = /([\u4e00-\u9fa5])[ \t\u00a0]+/g;   // 中文后面不留空格
  const beforeCjk = /[ \t\u00a0]+(?=[\u4e00-\u9fa5])/g; // 中文前面不留空格
  const prefixNum = /\b(pH|OD|EC|Eh|COD|BOD)[ \t\u00a0]+(?=\d)/g;
  const skip = /^(?:#{1,6}\s|[-*+>|]|\d+[.、)]\s|```|(?:图|表)\s*\d)/;
  let removed = 0;
  const out = text
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim() || skip.test(line.trim())) return line;
      if (!/[\u4e00-\u9fa5]/.test(line)) return line;
      const fixed = line
        .replace(numUnit, '$1')
        .replace(prefixNum, '$1')
        .replace(afterCjk, '$1')
        .replace(beforeCjk, '');
      removed += line.length - fixed.length;
      return fixed;
    })
    .join('\n');
  return { text: out, removed };
}

function scanSpaces(raw) {
  const hits = [];
  for (const line of String(raw).split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    if (/^(?:#{1,6}\s|[-*+>|]|\d+[.、)]\s|```)/.test(t)) continue;
    if (/^(?:图|表)\s*\d/.test(t)) continue;
    if (!/[\u4e00-\u9fa5]/.test(t)) continue;
    const rx = /(\S)([ \t\u00a0]+)(\S)/g;
    let m;
    while ((m = rx.exec(t)) !== null) {
      const a = m[1];
      const b = m[3];
      const cjk = /[\u4e00-\u9fa5]/;
      const bad =
        cjk.test(a) ||
        cjk.test(b) ||
        (/\d/.test(a) && UNIT_AFTER_NUM.test(b)) ||
        (/^(?:pH|OD|EC|Eh|COD|BOD|pCO2)$/.test(a) && /\d/.test(b)) ||
        /[\u207b\u00b9\u00b2\u00b3·]$/.test(a);
      if (bad) hits.push(t);
    }
  }
  return hits;
}

const ZH_RHETORIC = [
  [/沿[^，。；]{0,12}(?:线索|脉络)[^，。；]{0,6}(?:展开|推进)/, '结构性提示语（沿…线索展开）', '删掉目录式开场，直接从第一个事实写起'],
  [/(?:分为|划为|分成)[两三四五](?:支|类|条线索|个层面)/, '结构性提示语（分为X支/类）', '不预告结构，直接写第一支的内容'],
  [/[一两三四五]侧(?:以|转向|讨论|则|研究|看)/, '结构性提示语（…一侧）', '删掉「一侧」，直接以该线索的对象作主语'],
  [/另一支|一支讨论|两支研究|两支均|两支都/, '结构性提示语（一支…另一支）', '不编号分支，逐条陈述'],
  [/共享(?:一个|同一)?前提|同一(?:个)?前提/, '结构性提示语（共享一个前提）', '直接写那个前提是什么'],
  [/(?:第一|其一)[，,、][^。]{0,60}(?:第二|其二)[，,、]/, '结构性提示语（第一…第二…）', '去掉编号，用内容本身的顺序'],
  [/回答(?:了)?(?:什么|哪些|多少)/, '结构性提示语（回答了什么）', '删掉「回答…」的功能标注，直接写结论'],
  [/(?:描述|分解|排除|论证|检验)段(?:刻画|回答|逐一|给出)/, '结构性提示语（X段做Y）', '不描述段落分工，直接写做了什么'],
  [/(?:三段|四段|三步|两步)(?:推进|展开|进行)/, '结构性提示语（三段推进）', '删掉流程预告'],
  [/不在于[^，。；]{0,24}[，,]\s*而在于/, '对举（不在于…而在于）', '只写成立的那个判断'],
  [/不以[^，。；]{0,24}[，,]\s*而以/, '对举（不以…而以）', '只写实际采用的形式'],
  [/不取决于[^，。；]{0,24}[，,]\s*而取决于/, '对举（不取决于…而取决于）', '把真正起作用的因素写成主语'],
  [/以[^，。；]{0,20}(?:衡量|判断|评价|界定)[^，。；]{0,8}[，,]\s*不以/, '对举（以A衡量，不以B衡量）', '只写衡量依据，另一句单独说明不采用什么'],
  [/与其说[^，。；]{0,24}[，,]\s*不如说/, '对举（与其说…不如说）', '直接写判断'],
  [/(?:有人|读者|审稿人)(?:可能|或许|也许)?(?:会)?(?:认为|质疑|问)|或许有人|可能有人/, '自设反驳（回应没人提出的意见）', '删掉；读者没提的问题不要替他提'],
  // v1.4：作者要求一律不用
  [/不是[^，。；]{0,24}[，,]\s*而是/, '对举（不是…而是）', '只写成立的那一项；否定另起一句写事实'],
  [/并非[^，。；]{0,24}[，,]\s*而是/, '对举（并非…而是）', '只写成立的那一项'],
  // v1.6：对举的变体——否定前项、肯定后项。语料 21 030 句里全部 0 次
  [/没有[^。，；]{1,20}[，,][^。，；]{0,12}也没有/, '对举变体（没有A，也没有B）', '只写成立的那一项；被否定的事实单独成句'],
  [/(?:改变|变化|变)的是/, '对举变体（…，改变的是X）', '直接写改变了什么，不铺垫"没变的"'],
  [/真正[^。，；]{0,12}的是/, '对举变体（真正…的是）', '删掉"真正的"，直接陈述'],
  [/看似[^。，；]{0,24}[，,]\s*(?:实则|其实|实际上)/, '对举变体（看似…实则…）', '只写实际成立的那个判断'],
  [/表面上?[^。，；]{0,20}[，,]\s*(?:而)?实质上?/, '对举变体（表面…实质…）', '只写实质判断'],
  [/不是[^。，；]{0,16}[，,][^。，；]{0,10}也不是/, '对举变体（不是A，也不是B）', '只写成立的那一项'],
  [/并非[^。，；]{0,16}[，,][^。，；]{0,10}也非/, '对举变体（并非…也非…）', '只写成立的那一项'],
  [/才是/, '对举变体（X才是Y）', '直接写 Y 是什么，不用"才是"收口'],
  [/恰恰相反/, '对举变体（恰恰相反）', '删掉转折，直接陈述相反的事实'],
  [/[不没未][^。，；]{0,20}[，,][^。，；]{0,12}(?:关键|核心|本质)(?:之处)?在于/, '对举变体（不…，关键在于…）', '只写关键所在，不先否定'],
];

/** 不是…而是 / 并非…而是：语料共 19 次（0.12%），只用于纠正事实归属，全篇 ≤1 */
/** v1.4：作者要求「不是…而是」一律不用，已并入 ZH_RHETORIC，此处留空以兼容旧引用 */
const ZH_ANTITHESIS_LIMITED = [];

const SAFE_FIXES = [
  [/\bdelve(?:s|d|ing)? into\b/gi, 'investigate'],
  [/\bshed light on\b/gi, 'clarify'],
  [/\bit is (?:worth|important) (?:noting|to note) that\s*/gi, ''],
  [/\bin order to\b/gi, 'to'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\ba large number of\b/gi, 'many'],
  [/\bwas found to be\b/gi, 'was'],
  [/\bby us\b/gi, ''],
  [/值得注意的是[，,]?\s*/g, ''],
  [/极大地/g, ''],
  [/通过([^。；]{0,12})的方式/g, '通过$1'],
  [/(表明|显示|说明|发现|证实|提示)\s*：/g, '$1，'],
  [/(?:详见|参见|参阅)\s*图\s*(\d+)/g, '（图$1）'],

];

function sentences(text, lang) {
  const out = [];
  for (const para of String(text).split(/\n{2,}|\r\n\r\n/)) {
    const p = para.trim();
    if (!p) continue;
    const parts = lang === 'zh' ? p.split(ZH_SENT_SPLIT) : p.split(EN_SENT_SPLIT);
    for (const s of parts) {
      const t = s.trim();
      if (t) out.push(t);
    }
  }
  return out;
}

function detectLang(text) {
  const s = String(text);
  const han = (s.match(/[\u4e00-\u9fff]/g) || []).length;
  return han / Math.max(s.length, 1) > 0.25 ? 'zh' : 'en';
}

function wordCount(s) {
  return (s.match(/[A-Za-z0-9%°µμ][A-Za-z0-9'’%°µμ.\-]*/g) || []).length;
}


/** 取匹配位置所在的那一句（用于禁用词报错，避免把上下文跨句截断） */
function contextOf(text, index, length) {
  const stop = /[。！？；\n]/;
  let start = 0;
  for (let i = index - 1; i >= 0; i -= 1) {
    if (stop.test(text[i])) {
      start = i + 1;
      break;
    }
  }
  let end = text.length;
  for (let i = index + length; i < text.length; i += 1) {
    if (stop.test(text[i])) {
      end = i;
      break;
    }
  }
  return text.slice(start, end).trim() || text.slice(Math.max(0, index - 40), index + length + 40);
}

function excerpt(s, max = 90) {
  const flat = String(s).replace(/\s+/g, ' ').trim();
  return flat.length <= max ? flat : flat.slice(0, max - 1) + '…';
}

/**
 * @param {string} text
 * @param {{lang?: 'en'|'zh'|'auto'}} [opts]
 */
export function lint(text, opts = {}) {
  const raw = String(text ?? '');
  const lang = opts.lang && opts.lang !== 'auto' ? opts.lang : detectLang(raw);
  const findings = [];
  const add = (level, rule, sentence, fix, extra = {}) =>
    findings.push({ level, rule, sentence: excerpt(sentence), fix, ...extra });

  const sents = sentences(raw, lang);
  const totalWords = wordCount(raw);
  const per1k = (n) => (totalWords > 0 ? (n * 1000) / totalWords : 0);

  // ---- 句级检查
  for (const s of sents) {
    if (lang === 'en') {
      const w = wordCount(s);
      if (w > 45) add('HIGH', `句长 ${w} 词（语料 p90 = 38）`, s, '拆成两句：一句给数据，一句给判断');
      else if (w > 36) add('MEDIUM', `句长 ${w} 词（语料中位数 24）`, s, '优先删从句，而不是换词');
      if ((s.match(/,/g) || []).length >= 4 && !/[;:]/.test(s))
        add('MEDIUM', '逗号串句（4 个以上逗号，无分号/冒号）', s, '断句，或把并列项改成列表结构');
      if (/\b(?:may|might|could)\s+(?:potentially|possibly|perhaps)\b/i.test(s))
        add('MEDIUM', '双重模糊（may potentially）', s, '二选一：may 或 potentially');
      if (/\bthe (?:implementation|optimization|evaluation|determination|characterization) of the\b/i.test(s))
        add('MEDIUM', '名词化套叠（the X of the Y of）', s, '还原成动词：we optimized …');
      if (/\bsignificant(?:ly)?\b/i.test(s) && !/\b[Pp]\s*[<>=]\s*0?\.\d+|\bP\s*<\s*0\.0\d|\bF\s*=|ANOVA|LSD|Duncan|Tukey/i.test(s))
        add('MEDIUM', '"significant" 未给检验或水平', s, '补 P 值/检验方法，或改 higher/lower/numerically');
      if (/\bwas found to be\b/i.test(s))
        add('LOW', 'was found to be（冗长被动）', s, '直接写 was + 形容词');
      if (/\bin order to\b/i.test(s)) add('LOW', 'in order to', s, '改 to');
      if (/\bdue to the fact that\b/i.test(s)) add('LOW', 'due to the fact that', s, '改 because');
      if (/\ba large number of\b/i.test(s)) add('LOW', 'a large number of', s, '改 many');
      if (/\b(?:very|really|quite)\s+\w+/i.test(s)) add('LOW', '程度副词 very/quite', s, '删副词，用幅度或数值');
      if (/\bet al\.?\s*$/i.test(s)) add('LOW', '句末残缺引用', s, '补全引用或删除');
      // 悬空图表引用：语料里 (Fig. n) 占 6.35%，see Fig 仅 0.03%
      if (/\bsee (?:Fig(?:ure)?\.?|Table)\s*\d/i.test(s))
        add('HIGH', '悬空图表引用（see Fig. n）', s, '把 (Fig. n) 放进括号，紧跟它所支撑的那句陈述');
      if (/\b(?:as\s+)?(?:is\s+|are\s+|was\s+|were\s+)?(?:shown|presented|listed|displayed|illustrated|summari[sz]ed)\s+in\s+(?:Fig(?:ure)?\.?|Table)\s*\d/i.test(s))
        add('MEDIUM', 'shown in Fig. n（绕一层再引用）', s, '删掉 "shown in …"，直接把 (Fig. n) 放到句末');
      if (/\b(?:Fig(?:ure)?\.?|Table)\s*\d+\s+(?:shows|showed|presents|presents?|illustrates|depicts)\b/i.test(s))
        add('MEDIUM', '以图表作主语的句式（Fig. n shows …）', s, '改让数据作主语，图表引用降到括号里');
      // 就……而言 的英文等价物
      if (/\bas for\b/i.test(s)) add('HIGH', 'as for（口语化框架）', s, '直接以该对象作主语');
      if (/\bin terms of\b/i.test(s))
        add('MEDIUM', 'in terms of（框架词，语料仅 0.22%）', s, '改成 for / in / with 或直接以对象作主语');
      if (/\bwith respect to\b/i.test(s))
        add('LOW', 'with respect to（语料仅 0.16%）', s, '多数场合可删，或改 for');
      // 正文冒号
      if (/:\s+[a-z]/.test(s) && !/::|https?:|\d\s*:\s*\d|\b(?:formula|equation|as follows|the following|respectively)\s*:/i.test(s))
        add('MEDIUM', '正文用冒号引出分句', s, '改逗号或拆句；冒号留给题注与版面字段');
    } else {
      const c = s.replace(/\s/g, '').length;
      if (c > 120) add('HIGH', `句长 ${c} 字（语料 p90 = 100）`, s, '拆句：数据一句，判断一句');
      else if (c > 95) add('MEDIUM', `句长 ${c} 字（语料中位数 59）`, s, '删插入语或拆句');
      if ((s.match(/的/g) || []).length >= 7) add('MEDIUM', '「的」字连用 ≥7 次', s, '拆短定语，改成动词句');
      if (/进行/.test(s) && /(?:研究|分析|测定|评价|探讨)/.test(s))
        add('MEDIUM', '「进行……研究/分析」空心动词', s, '直接用实义动词：研究了 / 分析了');
      if (/(?:表明|说明|显示)/.test(s) && (s.match(/(?:表明|说明|显示)/g) || []).length >= 2)
        add('MEDIUM', '一句内重复判断词', s, '只保留一个判断词，后半句改成数据');
      if (/显著/.test(s) && !/P\s*[<>=]|p\s*[<>=]|差异显著|极显著|不显著|无显著/.test(s))
        add('MEDIUM', '「显著」未给检验水平', s, '补 P 值，或改"较高/较低"');
      if (/是[^。；]{0,30}的(?:重要)?(?:因素|原因|途径|方式)[。；]?/.test(s) && !/主要|关键|主导/.test(s))
        add('LOW', '「是……的因素/原因」弱判断', s, '补限定：主要/次要/在……条件下');
      // 悬空图表引用：语料里（图n）占 3.3%，见图/如图 合计 0.43%
      if (/(?:详见|参见|参阅|见|如)\s*图\s*\d/.test(s))
        add('HIGH', '悬空图表引用（见图 n / 如图 n）', s, '改写成「…（图n）」，把引用放到它所支撑的陈述后面');
      if (/图\s*\d+\s*所示/.test(s))
        add('MEDIUM', '「图n所示」绕一层再引用', s, '删掉"如图n所示"，数据句末直接加（图n）');
      // 就……而言
      if (/就[^，。；：]{0,14}(?:而言|来说|来讲)/.test(s))
        add('HIGH', '「就……而言」框架', s, '直接以该对象作主语写；或改成"从…看"以外的直陈句');
      // 正文冒号
      if (/[：:]/.test(s) && !ZH_COLON_OK.test(s))
        add('HIGH', '正文用冒号', s, '删冒号：用逗号引出、用「即」，或拆成两句');
      // 第一人称旧式（木霉语料：笔者 11 句、本文 58 句且多为版面文字）
      if (/笔者/.test(s)) add('HIGH', '「笔者」（旧式第一人称）', s, '改「本研究」');
      if (/本文/.test(s) && !/利益冲突|声明|共同第一作者|所报告|本文集/.test(s))
        add('HIGH', '「本文」正文自称', s, '改「本研究」，或直接用被测对象作主语');
      // 领域：防效数值必须交代试验类型
      if (
        /(?:防效|防治效果|相对防效)(?:为|达|达到|分别为)[^，。；]{0,10}\d/.test(s) &&
        !/盆栽|田间|温室|离体|室内|大田|小区|试验/.test(s)
      )
        add('MEDIUM', '防效数值未交代试验类型', s, '补盆栽 / 田间 / 温室 / 离体');
      // v1.9：句首「用/由 + 方法」（语料 7 / 6 次，0.04%）——真实论文用「采用/通过」或指标作主语
      if (/^\s*(?:用|由)[^，。；]{1,20}(?:法|检验|比较|分析|识别|估计|量化|测定|计算)/.test(s))
        add('HIGH', '句首「用/由」引出方法', s, '改「采用 X 法」或让指标作主语：土壤有机质采用重铬酸钾法测定');
      // 设问句（语料 15 次 0.09% / 句末问号 4 次）
      if (
        /[？?]\s*$/.test(s) ||
        (s.replace(/\s/g, '').length <= 30 && /(?:能否|如何|是否)[^。；]{0,12}[。？]$/.test(s))
      )
        add('HIGH', '设问句（能否/如何/是否）', s, '小标题改名词短语（主次成因的判别），正文直接给判断');
      // 条件收口
      if (/(?:才|方可)(?:判定|认定|确认)为?/.test(s))
        add('HIGH', '条件收口（才判定为）', s, '直接写结论，不设"三者同时成立"的门槛句');
      // 对偶收尾：A由X，B由Y
      if (/由[^，。；]{1,14}(?:测定|量化|估计|计算)[，,][^。；]{0,20}由[^，。；]{1,14}(?:测定|量化|估计|计算)/.test(s))
        add('HIGH', '对偶收尾（A由X，B由Y）', s, '拆成两句，各自说明谁做了什么');
      if (/(?:无法|难以)(?:区分|判别|识别)/.test(s))
        add('MEDIUM', '「无法区分」式表述', s, '语料 4 次；改写成"相关分析不能分离二者"，并说明需要什么设计');
      // v1.11：否定并列（语料 6 次 / 0 次）
      if (/不[^，。；]{1,18}[，,]\s*也[^，。；]{0,6}[不未]/.test(s))
        add('HIGH', '否定并列（不…，也不…）', s, '只写成立的那一项；两个独立的否定观察拆成两句，不要用"不…也不"夹住一个判断');
      if (/不到[^，。；]{1,16}[，,][^。，；]{0,10}也[^。，；]{0,6}不到/.test(s))
        add('HIGH', '否定并列（拿不出…也坐不到…）', s, '直接说缺什么、差在哪，不用双重否定收口');
      // v1.11：修辞手法（语料 0 次）
      if (/(?:如同|犹如|仿佛|好比)/.test(s))
        add('HIGH', '比喻（如同/犹如/仿佛）', s, '论文陈述事实，不比喻；直接说两者是什么关系');
      if (/既[^，。；]{1,14}[，,]\s*又[^，。；]{1,14}[，,]\s*还/.test(s))
        add('HIGH', '排比（既…又…还…）', s, '拆成短句，逐项陈述；排比是修辞，不是论证');
      // 段首脚手架：首先/其次/最后/总之 起句（语料 32/67/35/12 次，多为列举而非铺陈）
      if (/^\s*(?:首先|其次|再次|最后|总之|总的来说)[，,、]/.test(s))
        add('HIGH', '段首脚手架（首先/其次/最后/总之）', s, '删掉序号词，直接给判断；确需列举时写在同一个句子里');
      // 修辞层：结构提示语与对举（对举每句只报一次，避免同义重复）
      let antith = 0;
      for (const [re, label, fix] of ZH_RHETORIC) {
        if (!re.test(s)) continue;
        if (/对举/.test(label)) {
          if (antith >= 1) continue;
          antith += 1;
        }
        add('HIGH', label, s, fix);
      }
      // 否定式表述（语料 0.09%）：写"没做什么"不如写"证明了什么"
      const negationRun = /(?:无[^，。；、]{1,6}[、，]){2}无|(?:不[^，。；、]{1,6}[、，]){2}不/.test(s);
      if (negationRun)
        add('HIGH', '连续否定排比（无X、无Y、无Z）', s, '删掉排比，只留影响结论的那一项');
      else if (/不(?:作|设|识别|宣称|涉及|予|再)/.test(s))
        add('HIGH', '否定式表述（不做什么）', s, '改成正面陈述：直接说结论的性质，或把边界集中到讨论章末尾');
      if (/不(?:进行|采用|考虑|纳入)/.test(s))
        add('MEDIUM', '否定式表述（不进行/不采用）', s, '若确为方法选择，写成"采用 X 而非 Y"之外的正向句');
      if (/不能(?:识别|区分|判断|排除|确定)/.test(s))
        add('MEDIUM', '「不能……」式局限', s, '局限只写一次事实，放在讨论章末尾；正文不要反复声明');
      if (
        /可能/.test(s) &&
        !/(?:可能(?:是)?(?:由于|因|源于|来自|反映|受)|可能与[^，。；]{0,12}(?:有关|相关)|可能受[^，。；]{0,12}影响)/.test(s) &&
        !/(?:在[^，。；]{0,12}条件下|当[^，。；]{0,12}时|取决于|仅当)/.test(s)
      )
        add('LOW', '「可能」未给具体条件（仅供参考，机制推测可保留）', s, '能说条件就写成"在…条件下"；说不出且不承担机制推测时删掉');
    }
  }

  // ---- 词表检查（绝对禁用）
  const scanTable = (table, lvl) => {
    for (const [re, label, fix] of table) {
      const rx = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      let m;
      while ((m = rx.exec(raw)) !== null) {
        add(lvl, `禁用表达：${label}`, contextOf(raw, m.index, m[0].length), fix);
        if (!re.flags.includes('g')) break;
      }
    }
  };
  scanTable(lang === 'zh' ? ZH_BANNED : EN_BANNED, 'HIGH');

  // ---- 词表检查（密度上限）
  const limited = lang === 'zh' ? ZH_LIMITED : EN_LIMITED;
  for (const [re, label, cap, fix] of limited) {
    const hits = raw.match(re);
    if (!hits) continue;
    if (label === null) {
      const n = hits.length;
      const sigSentences = sents.filter((s) => /显著/.test(s)).length;
      if (n > Math.max(3, sigSentences))
        add('MEDIUM', `「显著」使用 ${n} 次，其中 ${sigSentences} 句带检验线索`, raw.slice(0, 80), fix);
      continue;
    }
    if (hits.length > cap)
      add('MEDIUM', `限用表达超限：${label} × ${hits.length}（上限 ${cap}）`, raw.slice(0, 80), fix);
  }

  // ---- 修辞层限用：不是…而是 / 并非…而是（只用于纠正事实归属，全篇 ≤1）
  if (lang === 'zh') {
    for (const [re, label, fix] of ZH_ANTITHESIS_LIMITED) {
      const hits = raw.match(re);
      if (hits && hits.length > 1)
        add('MEDIUM', `限用表达超限：${label} × ${hits.length}（上限 1）`, raw.slice(0, 80), fix);
    }
  }

  // ---- 排版：正文空格
  if (lang === 'zh') {
    const spaceHits = scanSpaces(raw);
    if (spaceHits.length > 0)
      add(
        'HIGH',
        `正文空格 ${spaceHits.length} 处（数字与单位、中文与数字之间）`,
        [...new Set(spaceHits)].slice(0, 2).join(' / '),
        '删掉空格：10.7 ℃ → 10.7℃、63 mm → 63mm、pH 8.3 → pH8.3；题注与标题不受限',
      );
  }

  // ---- 方法是否服务于论点（文档级，保守触发）
  if (lang === 'zh') {
    const methodSents = sents.filter((s) =>
      /(?:采用|使用|运用|借助|基于)[^，。；]{2,24}(?:法|模型|检验|分析|设计|方法|技术|试验)/.test(s),
    );
    if (methodSents.length >= 6) {
      const purposeless = methodSents.filter(
        (s) => !/(?:以|为|用于|从而|旨在|检验|评估|判断|回答|识别|比较|验证|考察)/.test(s),
      );
      if (purposeless.length / methodSents.length > 0.6)
        add(
          'LOW',
          `方法句 ${purposeless.length}/${methodSents.length} 句未交代目的`,
          purposeless[0],
          '每个方法说明它支撑哪个判断；纯操作细节压缩成一句或进附录',
        );
    }
  }

  // ---- 篇章级
  if (lang === 'en') {
    const dash = (raw.match(/—|–/g) || []).length;
    if (per1k(dash) > 3) add('MEDIUM', `破折号密度 ${per1k(dash).toFixed(1)}/千词`, raw.slice(0, 80), '改成括号或逗号从句');
    const we = (raw.match(/\bwe\b/gi) || []).length;
    if (totalWords > 300 && per1k(we) > 12)
      add('LOW', `第一人称 we 密度 ${per1k(we).toFixed(1)}/千词`, raw.slice(0, 80), 'Methods 用被动，Discussion 保留 we');
    if (/\b(?:very|really)\b/i.test(raw)) add('LOW', '口语化程度副词', raw.slice(0, 80), '删除');
  } else {
    if (/[a-zA-Z]{3,}[，。；：]/.test(raw))
      add('LOW', '中英标点混用', raw.slice(0, 80), '中文句内用全角标点');
    const jinxing = (raw.match(/进行/g) || []).length;
    if (jinxing > 2 && per1k(jinxing) > 6)
      add('MEDIUM', `「进行」出现 ${jinxing} 次`, raw.slice(0, 80), '改成具体动词');
  }

  // ---- 去重（同一规则命中同一句只报一次）
  const seen = new Set();
  const unique = [];
  for (const f of findings) {
    const key = `${f.level}|${f.rule}|${f.sentence}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(f);
  }

  // ---- 统计
  const lens = sents.map((s) => (lang === 'zh' ? s.replace(/\s/g, '').length : wordCount(s)));
  const avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
  const sorted = [...lens].sort((a, b) => a - b);
  const p90 = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))] : 0;

  return {
    lang,
    stats: {
      sentences: sents.length,
      words: totalWords,
      chars: raw.replace(/\s/g, '').length,
      avgSentence: Number(avg.toFixed(1)),
      p90Sentence: p90,
      corpusMedian: lang === 'zh' ? 59 : 24,
      corpusP90: lang === 'zh' ? 100 : 38,
    },
    findings: unique,
    counts: {
      HIGH: unique.filter((f) => f.level === 'HIGH').length,
      MEDIUM: unique.filter((f) => f.level === 'MEDIUM').length,
      LOW: unique.filter((f) => f.level === 'LOW').length,
    },
  };
}

/** 只做安全字面替换，不做任何语义改写。 */
export function autofix(text) {
  let out = String(text ?? '');
  let n = 0;
  for (const [re, rep] of SAFE_FIXES) {
    out = out.replace(re, (...args) => {
      const groups = args.slice(0, -2); // [match, p1, p2, …, offset, string]
      n += 1;
      if (typeof rep !== 'string') return rep;
      return rep.replace(/\$(\d)/g, (_, i) => groups[Number(i)] ?? '');
    });
  }
  const spaced = fixSpaces(out);
  out = spaced.text;
  n += spaced.removed;
  out = out.replace(/[ \t]{2,}/g, ' ');
  return { text: out, replacements: n };
}

export function formatReport(result, opts = {}) {
  const { lang, stats, findings, counts } = result;
  const lines = [];
  lines.push(
    lang === 'zh'
      ? `语言：中文　句数 ${stats.sentences}　字数 ${stats.chars}`
      : `语言：英文　句数 ${stats.sentences}　词数 ${stats.words}`,
  );
  lines.push(
    `平均句长 ${stats.avgSentence}（语料中位数 ${stats.corpusMedian}）　p90 ${stats.p90Sentence}（语料 p90 ${stats.corpusP90}）`,
  );
  lines.push(`问题：HIGH ${counts.HIGH} / MEDIUM ${counts.MEDIUM} / LOW ${counts.LOW}`);
  const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const shown = findings
    .slice()
    .sort((a, b) => order[a.level] - order[b.level])
    .slice(0, opts.limit ?? 40);
  if (shown.length === 0) {
    lines.push('', '未发现可判定问题。');
    return lines.join('\n');
  }
  lines.push('');
  for (const f of shown) {
    lines.push(`[${f.level}] ${f.rule}`);
    if (f.sentence) lines.push(`  句：${f.sentence}`);
    if (f.fix) lines.push(`  改：${f.fix}`);
  }
  if (findings.length > shown.length) lines.push('', `……另有 ${findings.length - shown.length} 条未显示（--all 查看）`);
  return lines.join('\n');
}

export const RULES = { EN_BANNED, EN_LIMITED, ZH_BANNED, ZH_LIMITED };
