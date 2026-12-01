# 词有所寻 · Unit 3 · Identity

静态词组反向查询网站。1 份指定扫描 PDF、14 页，仅多词表达；所有查询在浏览器内运行。

## 数据标准
- 动词短语、动介搭配、名词搭配、形容词搭配、固定表达与学术写作表达。
- 排除单词、单个连字符复合词、专名、整句、任意连续词和扫描水印。
- 中文仅采用教材释义或原文语境；别名仅记录资料中真实词形。
- 同一规范词组合并出处；有学习价值的短搭配与较长扩展表达可分别收录。

## 验证
运行 node tests/validate.mjs。可用 python -m http.server 8765 本地预览。
数据原文与图片逐页核对后构建；audit/page-audit.json 记录全部页面状态。
audit/quote-evidence.json 是经过页面核验的短引文证据。验证程序校验导出数据未偏离证据；不能替代人工回看PDF。
tools/build.mjs 使用工作目录上一层的内部校正文本与精选记录重建，不公开全文扫描资料。源PDF SHA256存于meta。

## 原文与最低清单的差异
- 原文是 rose colored glasses（无连字符）；搜索 rose-colored 仍支持。
- 司机比较原文为 better than the median driver，未伪造清单中的整条 better than average。
- 第14页只有 not only … but …，未加 also。
- in contrast with 未找到可核实印刷出处，因此未收录；in contrast、in comparison with 有真实出处。
- 第6页右缘、第10页脚注下部有扫描裁切；第7页手写填空不当作原文。

## 部署
GitHub Pages：main 分支仓库根目录。保持 Public，无登录、密码或第三方查询API。
