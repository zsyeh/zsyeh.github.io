---
author: "eH"
source: "GitHub"
title: "我本来以为 Mac 会被「iPad + 手机 + NUC + frp」取代，直到跑完一次 600 页 PDF × Agent 实战"
slug: "why-mac-was-not-replaced-by-ipad-nuc-frp-agent-workflow"
description: "在 Agent 和远程开发越来越顺手的今天，直觉上很容易觉得轻终端加一台 7×24 的内网 Linux 小主机就能彻底淘汰桌面 Mac。但这轮把三本共 600 页考研数一答案册切题、视觉审查并原子导入 LearningOS 的工程实战，把所有藏在架构图下面的细节全暴露了出来。"
pubDate: "2026-12-09T01:45:00+08:00"
updatedDate: "2026-12-09T01:45:00+08:00"
cover: "https://blog.ehzsy.site/article-assets/mac-m5-agent-workflow-2026/cover.svg"
categories: ["系统架构", "工程实践"]
tags: ["Apple Silicon", "M5", "Agent", "PDF解析", "NUC10", "frp", "LearningOS", "Vision OCR", "架构权衡"]
pinned: false
---

很长一段时间里，我其实认真怀疑过一个问题：**在 Coding Agent + SSH + frp 已经这么成熟的前提下，Mac 还有多少不可替代性？**

按纸面架构画出来，替代方案看起来简直天衣无缝：平时随手拿 **iPad 或手机**，通过自己改的远程客户端（Multigravity）或者 SSH 终端给 Agent 发指令；算力和 7×24 在线交给家里那台通着电的 **Intel NUC10**，挂个 `frpc` 穿透到 **阿里云 ECS**，公网随时可连。轻终端负责交互和审批，Linux 小主机负责跑代码、跑容器、跑后台，云端大模型负责思考——听上去 Mac 夹在中间，似乎只剩下一个“大号显示器 + 键盘”的壳子。

直到这几天，我实际把三本合计 **600 页** 的考研数一“大观”答案册 PDF（《线面积分》《概率统计》《无穷级数》），从 iCloud Drive 切题、分离题干与手写解答、人工级复核边界错题、序列化打包，一直做到阿里云 LearningOS 生产库原子上线和全文检索校验。跑完这一整条链路，再顺手拿实机数据对照了 **“纯 VLM Agent 跑”** 和 **“纯用 NUC10 + frp + AGY 跑”** 两种对照方案之后，我才发现：**纸面架构看起来能平替，但所有真正卡死人的东西，全躲在细节里。**

<div class="lab-shift-grid">
  <div class="lab-shift-card before">
    <span class="shift-eyebrow">BEFORE · 纸面推演的直觉</span>
    <h4>「薄客户端 + 内网 Linux + 云端 Agent」似乎能通吃</h4>
    <ul>
      <li><strong>算力错觉</strong>：反正重思考在云端 LLM，本地只需要一台能跑 Python/Docker 的 7×24 小主机。</li>
      <li><strong>端侧错觉</strong>：iPad/手机配远程面板就能发指令、看进度、点审批，桌面 OS 只是历史包袱。</li>
      <li><strong>网络错觉</strong>：有 frp 内网穿透，文件传一下、命令跑一下，在哪里算都一样。</li>
    </ul>
  </div>
  <div class="lab-shift-card after">
    <span class="shift-eyebrow">AFTER · 600 页实战暴露的现实</span>
    <h4>Agent 时代最贵的是 Token、延迟与环境摩擦</h4>
    <ul>
      <li><strong>异构本地预处理</strong>：M5 单核 68s 吃完 600 页 XObject 提取 + ANE 零拷贝 OCR，把云端 Token 压低 <strong>25×</strong>。</li>
      <li><strong>零环境税</strong>：<code>CoreGraphics</code> + <code>Vision</code> + <code>swiftc -O</code> 零依赖秒出无损原图，免掉 Linux 折腾 OCR 权重与 <code>2.4 GiB</code> 内存墙。</li>
      <li><strong>数据局部性</strong>：iCloud 原文件本地直接 <code>mmap</code> 消费，避开跨家宽与 frp 隧道来回搬运几百 MB 大文件。</li>
    </ul>
  </div>
</div>

这篇文章不谈情怀，直接基于这轮真实跑出来的工程数据、两台实机（**MacBook Air M5** vs **Intel NUC10**）的硬件探针、以及三种执行架构的定量拆解，把“为什么 Mac 没被取代、以及四端到底该怎么分工”彻底写透。

---

## 一、先看结论：四层细节壁垒构成的因果分解树

很多人争论“能不能用 iPad + 远程服务器替代 Mac”，往往停留在“能不能写代码”这种宏观二元判断上。但真干重活的时候，决定一条工作流是 **8 分钟丝滑闭环** 还是 **1 小时折腾崩盘** 的，其实是四层彼此咬合的底层约束：**异构硬件底子、系统原生工具链（环境税）、数据局部性、以及 Agent 协同的最优边界**。

下面这棵因果树把这次实战中遇到的每一个决定性细节都挂到了对应分支上。**点击任意节点可展开/折叠分支，并在右侧面板查看对应的底层机制、本次实测证据，以及强行替代时的失效模式：**

<div data-lab="decision-tree">
  <noscript>
    <p>交互式因果分解树需要启用 JavaScript：核心结论分为 4 个维度——1) Apple Silicon M5 单核 IPC + ANE + 统一内存；2) macOS 原生 CoreGraphics/Vision 零环境税；3) iCloud 本地数据局部性；4) 本地确定性预处理 × 云端 VLM 语义复核的 25× Token 压缩边界。</p>
  </noscript>
</div>

如果把这棵树压成一句话，就是：**当你的工作流进入“高频多模态 + 确定性工程脚本 + 云端 Agent 协同”阶段后，本地机器不再只是“连 SSH 的终端”，而是决定云端 Agent 吞吐效率与账单上限的边缘预处理器（Edge Preprocessor）。**

---

## 二、背景与现场：600 页数一答案册到底难在哪？

先还原这次任务的真实约束，免得讨论脱离具体负载变成空谈。

我的目标是把三本存在 iCloud Drive 里的考研数学一答案册 PDF，全部导入线上运行在阿里云的 LearningOS（`time-tracker`）的 `workspace='drill'` 中，作为三本独立的刷题书目：

- `【核心】线面积分大观答案.pdf` → `数一 · 线面积分`（`document.id = 28`）
- `【A4版】概率统计 答案册.pdf` → `数一 · 概率统计`（`document.id = 29`）
- `级数核心题库答案.pdf` → `数一 · 无穷级数`（`document.id = 30`）

这类由 MarginNote / Word 导出的辅导书 PDF 有几个非常典型的“工程脏点”：

1. **题干和解答混排且跨页**：一道长证明题经常是上一页放题干，下一页连续塞 2~4 张手写解答截图；甚至存在两张图共同构成一道题干的特例。
2. **打印题干 + 手写解答偶发合一**：部分卡片在原书里干脆被截成了一张长图（上半部分印刷体题干，下半部分手写过程），不拆分就直接暴露答案，没法刷题。
3. **原书脏数据无法靠纯规则穷举**：有的题原书误贴了两遍重复题干；有的选择题第二张图看起来像重复题干，放大看才发现上面用红笔圈了答案 `(B)`；还有个别题源 PDF 本身根本漏印了解答。
4. **对像素无损有刚性要求**：数学公式里满屏积分上下限、偏导角标、级数求和指标，一旦走“整页渲染 + 视觉模型猜框裁切”，1% 的坐标偏移就能把上下标切没。

### 破局点：先拆 PDF 内部对象树，绝不盲目整页转图

在动任何代码或喂任何图片给大模型之前，我们先检查了三本 PDF 的底层对象结构。结果发现一个决定整条管线命运的先验特征——三本 PDF 共享完全一致的底层内容流结构（`Form XObject = 0`）：

```text
PDF Page Stream (CGPDFContentStream)
├── q / cm / Q                      ── 维护图形状态栈与当前仿射变换矩阵 (CTM)
├── BT ... Tf ... Tj / TJ ... ET    ── 矢量文本流：以 ">>" 开头的层级大纲标题
│   ├── >> 专题大类 (Topic)
│   └── >> 题号锚点 (Question Boundary)
└── Do (/Im0, /Im1, /Im2, ...)      ── 原生位图对象 (Image XObject)
    ├── 2 张图 (69% 题目, 567/823)   ── [img[0]=题干, img[1]=解答] → 零 OCR 快速通道
    ├── 3+ 张图 (多图解答 / 多图题干) ── 触发 ANE Vision OCR + 拼图送入 VLM 终审
    └── 1 张图 (合并单图 / 源缺解答)  ── 触发 ANE Vision OCR + 水平白带投影切分复核
```

看明白这棵 PDF 内部树，工程路径瞬间清晰：**根本不需要把 600 页全部 300 DPI 光栅化再用 CV 找框，也不应该把 600 页直接扔给 VLM 烧 Token。** 只需要顺着 `CGPDFContentStream` 跨页维护一个连续状态机，直接把原生 `Image XObject` 按原始分辨率无损抠出来，用结构先验消化掉 69% 的常规题，只把剩下那 64 道异常边界题拼成 11 张带编号的 Contact Sheet，交由 VLM 做最后一道人类专家级别的语义裁决。

<div class="lab-callout mechanism">
  <span class="lab-callout-title">KEY INSIGHT · 为什么这步直接拉开了平台差距</span>
  <p>整条管线的胜负，就在「能否以极低摩擦力在本地写出、编译并跑完这个跨页 PDF 状态机 + 高精度公式/手写 OCR」。macOS 把 <code>CoreGraphics</code>（PDF 流解析 + 像素导出）和 <code>Vision</code>（ANE 硬件加速多语种高精度 OCR）直接做进了系统 SDK，这相当于给 Agent 发了一套零安装成本的原生重武器。</p>
</div>

---

## 三、端到端六阶段执行链路（实跑复盘）

下面这张交互式管线图还原了这 600 页 PDF 从 iCloud 本地目录到阿里云 PostgreSQL 15 线上生效的完整六个阶段。**点击每个阶段卡片，可查看对应的计算域、吞吐规模、核心实现细节与现场踩坑记录：**

<div data-lab="pipeline-flow">
  <noscript>
    <p>六阶段管线：01 iCloud 本地读取 (3 本 600 页) → 02 CGPDFContentStream 跨页提取 (1,958 PNG) → 03 69% 零 OCR 快路径 + ANE Vision 分流 (总计 68s) → 04 11 张拼图 VLM 审查 (64→0 异常) → 05 273 MB tar.gz + SHA-256 直传 Aliyun :22 → 06 PG15 备份、管道原子入库与全文检索验证 (valid: true)。</p>
  </noscript>
</div>

这一轮最终落盘并推上生产的数据完全可复现、可审计。下方左侧是三本新书在 `workspace='drill'` 中的实际入库分布，右侧则是那 **64 道边界异常题** 的逐一视觉裁决分类（**点击环形图扇区或右侧图例可查看具体题号与修正规则**）：

<div data-lab="audit-breakdown">
  <noscript>
    <p>生产入库合计：3 本新书（id=28 线面积分 215 题 / id=29 概率统计 317 题 / id=30 无穷级数 291 题），共 311 专题、823 题、1,958 张无损 PNG。64 道异常题复核分布：50 道标准多图解答、8 道单图合一卡自动白带切分、4 道重复题干去重、1 道双图题干 (jishu:287)、1 道源缺解答 (gailv:139)。</p>
  </noscript>
</div>

<details class="lab-accordion">
  <summary>查看工程现场实录：Swift 提取器要点、Aliyun 生产踩坑与 HTTPS 实测输出</summary>
  <div class="lab-accordion-body">
    <ul>
      <li><strong>Mac 原生提取脚本</strong>：<code>scripts/extract_math1_answer_books.swift</code>，使用 <code>swiftc -O</code> 单文件编译，全程单线程串行执行完 600 页 + 1,958 张 PNG + ~250 次 <code>VNRecognizeTextRequest(.accurate)</code>，实测壁钟耗时 <strong>1 分 08 秒</strong>。</li>
      <li><strong>8 道单图合一卡自动切分</strong>：针对 <code>jishu</code> 中的 8 道合并卡（<code>134, 172, 189, 230, 233, 250, 253, 263</code>），按行像素亮度投影定位印刷题干与手写解答之间的水平白带，切分后再生成 <code>verify_8_splits.png</code> 做 8/8 二次视觉复核，零误切。</li>
      <li><strong>Aliyun 生产端三个真实坑位</strong>：
        <ol>
          <li>生产库 <code>time-tracker-ha-postgres</code> 监听非标端口 <code>55433</code> 且启用 peer 认证，逻辑元数据备份需显式执行 <code>docker exec -u postgres time-tracker-ha-postgres pg_dump -p 55433 ...</code>（30 MB，排除大二进制表数据，宿主机 `/` 保持 8.0 GB 安全余量）。</li>
          <li>阿里云宿主机使用 snap 版 Docker，<code>docker cp</code> 访问 <code>/srv</code> 目录会触发 confinement <code>lstat</code> 报错，最终改用 <code>docker exec -u root -i time-tracker-ha-web ... &lt; /srv/...</code> 管道零落盘传入。</li>
          <li>Django 生产环境启用了 <code>SECURE_SSL_REDIRECT=True</code>，容器内 smoke test 必须传 <code>secure=True</code> 与生产 <code>HTTP_HOST</code>，实测 <code>/api/drill/catalog/</code>、<code>/api/drill/questions/&lt;uuid&gt;/</code>、<code>/api/drill/assets/&lt;id&gt;/</code>（校验 <code>image/png</code> 与 <code>\x89PNG</code> 魔数）以及关键词检索（<code>格林公式</code>、<code>全概率</code>、<code>收敛半径</code>）全部 HTTP 200 通过；<code>verify_question_search</code> 返回 <code>valid: true, mismatch_ids: [], pending: 0</code>。</li>
        </ol>
      </li>
    </ul>
  </div>
</details>

---

## 四、定量对照：M5 vs NUC10+frp vs 纯 VLM Agent

聊完现场，直接上硬指标。为了不靠拍脑袋估算，我专门登录到家里那台作为对照组的 **Intel NUC10** 上做了一次实时探针，采集了真实的 CPU 拓扑、内存水位与已装工具链：

<details class="lab-accordion">
  <summary>查看 Intel NUC10 实机探针输出（lscpu / free -h / OCR 工具链检查）</summary>
  <div class="lab-accordion-body">

```text
Model name:     Intel(R) Core(TM) i5-10210U CPU @ 1.60GHz (4 Cores / 8 Threads, max 4.2 GHz)
Mem:            total 7.5Gi | used 5.1Gi | free 709Mi | buff/cache 2.0Gi | available 2.4Gi
Python libs:    PIL (无 fitz / PyMuPDF，无 rapidocr_onnxruntime / paddleocr / easyocr)
CLI binaries:   /usr/bin/tesseract, /usr/bin/pdftoppm, /usr/bin/pdfimages
```

  </div>
</details>

把这组实测硬件参数放进同一个 600 页任务模型里，再叠加不同文档规模的推演，三种路线的代价差距一目了然。**切换下方四个维度标签页（批处理耗时 / Token 消耗 / 内存墙 / 网络搬运），并拖动底部滑块，可实时推演 100 页到 3,000 页题库下的成本演化：**

<div data-lab="benchmark-sim">
  <noscript>
    <p>对照基准（600 页负载）：M5 单核 + ANE 68s / ~100K Token；NUC10 4 核 + CPU OCR 约 3–6 分钟（端到端 15–25 分钟，且受 2.4 GiB 剩余内存与 frp 搬运限制）；纯 VLM Agent 逐页看图需 35–65 分钟（串行）或 12–25 分钟（6×并发）并消耗 1.5M–3.5M Token（25×）。</p>
  </noscript>
</div>

从这组数据里，可以提炼出三个非常反直觉、但极度真实的系统工程结论：

### 1. M5 的 68 秒甚至还没开多核——单核 IPC 才是“一次性工程脚本”的王道

很多人测硬件只看 Cinebench 全核跑分，但在 Agent 写一次性工程脚本的场景里，**单核 IPC 远比堆核数重要**。

本次 `extract_math1_answer_books.swift` 从头到尾没有写任何 `TaskGroup` 或 `DispatchQueue.concurrentPerform`，就是最直白的跨页串行循环——因为状态机串行写起来零锁、零竞态、一遍过。在 M5（4 Super + 6 Efficiency）上，单颗 Super 核的超高 IPC 配合 ANE 异步卸载，68 秒就把 600 页全吃完了；哪怕再接一个 `-O -whole-module-optimization` 的 macOS 原生客户端 Release 编译，也就稳定在 `~1m45s`。这种 **10 秒到 2 分钟级别的短突发任务**，恰好落在无风扇 MacBook Air M5 撞到热墙之前的最佳甜蜜区。

反观 NUC10 上的 `i5-10210U`（14nm Comet Lake-U，单核约 M5 的 1/4）：
- 串行跑同类 Python/PIL 管线就要 2.5–4 分钟，迫使你为了省时间专门去写 `multiprocessing` 并行代码；
- 一旦你开了多进程，又立刻撞上 **第二堵硬墙——仅剩 `2.4 GiB` 的可用内存**。

### 2. NUC10 真正致命的不是慢 3 倍，而是“无 NPU + 2.4 GiB 内存墙 + 环境税”的三重夹击

这台 NUC10 总内存 7.5 GiB，因为常年跑着内网服务，已经吃掉了 `5.1 GiB`，留给突发任务的余量只有 `2.4 GiB`。在这个水位上跑多模态 OCR 几乎处处掣肘：

- 用现成的 `tesseract -l chi_sim+eng`（纯 CPU LSTM）：内存确实省（4 进程约 0.6 GiB），4 核跑 250 图也要 1–2 分钟；更麻烦的是它对数学公式和手写汉字的识别质量远不如 Apple Vision，会直接把误报/无法判定的边界题从 64 道放大到 120–180 道，把省下来的 CPU 时间加倍赔进后面的云端审查里。
- 换高精度开源方案 `RapidOCR (ONNX CPU)`：单进程 400–600 MB，2.4 GiB 余量最多敢开 2 个进程，250 张图得跑 2–4 分钟；如果误装完整版 `PaddleOCR`（单进程常驻 >1.2 GiB），多开两个 worker 就会直接触发 Linux OOM Killer 或 swap 狂抖。
- 再算上从零装 `PyMuPDF`、下载 ONNX 权重、补中文字体、处理 Linux 与 macOS 字体渲染差异的“环境税”——往往环境还没配顺，M5 这边已经把 273 MB 压缩包传上阿里云并且 `verify_question_search` 全绿了。

### 3. 纯 VLM Agent 路线：无论挂在 M5 还是 NUC10，瓶颈都在云端，且精度倒退

如果干脆彻底放弃本地解析脚本，让多模态 Agent 直接把 600 页 PDF 转图逐页看过去、自己输出题目边界框（bbox）和题干/答案分类呢？

<div class="lab-callout pitfall">
  <span class="lab-callout-title">FAILURE MODE · 为什么“纯 Agent 暴力扫图”是伪最优解</span>
  <p><strong>第一，成本与延迟失控</strong>：600 页图像仅编码输入就是 60 万–100 万 visual tokens，拆分 60–120 轮交互叠加 JSON 输出与上下文重放，总账单直接飙到 <strong>1.5M–3.5M tokens</strong>，串行 35–65 分钟、并发扇出也要 12–25 分钟。<br/>
  <strong>第二，精度反而不如 200 行确定性代码</strong>：VLM 输出像素坐标天生有 1%–3% 的回归漂移，高数题里密密麻麻的积分限、求和号上下标极易被切残；同时并行分页调用会打断跨页长解答的流式上下文，导致上下页归属错乱。</p>
</div>

这就是 Agent 工程里最核心的一条架构权衡：**别拿昂贵、概率性的云端视觉模型，去替代廉价、确定性的本地底层解析器。** 确定性代码做 95% 的无损结构提取与压缩聚合，云端 VLM 只在最后 5% 的高信息密度拼图上做语义裁决——这才是让成本下降 25 倍、同时把准确率拉到接近 100% 的关键。而 **Mac M5 恰好把“本地确定性 + 轻量本地 AI（ANE）”这一侧的边际成本打到了趋近于零。**

---

## 五、回到最初的问题：四端个人基础设施的真正边界

想通了这些细节之后，原本那个非此即彼的问题——“Mac 会不会被 iPad + 手机 + NUC + frp 取代？”——其实本身就是个伪命题。

它们从来不是谁淘汰谁的替代关系，而是各自卡在完全不同的物理约束和系统生态位上：**电池与移动交互、异构边缘突发重算、7×24 低功耗常驻守护、公网固定入口与持久化存储**。把任何一端推去干另一端的活，都会立刻暴露出难受的摩擦成本。

下面这张可交互的四端拓扑图总结了我目前定型的个人算力分工。**点击任意设备节点，查看它在这个系统里真正不可替代的职责，以及强行越界时的反模式：**

<div data-lab="topology-matrix">
  <noscript>
    <p>四端协同拓扑：iPad/iPhone 负责移动控制面、审批、刷题手写与连续互通采图；MacBook Air M5 负责边缘突发重算、PDF/音视频本地预处理、原生客户端编译与高频 Agent 协作；Intel NUC10 负责低功耗 7×24 内网后台与定时任务（经 frp 穿透）；Aliyun ECS 负责公网 HTTPS 入口、LearningOS 生产库与 frps 中转枢纽。</p>
  </noscript>
</div>

---

## 六、结语：纸面架构看模块，真实工程看摩擦系数

复盘完这轮实战，我最大的收获不是“M5 跑分真高”，而是重新修正了对个人计算设备的评估坐标系：

以前做技术选型，总习惯在白板上画方框和箭头——只要逻辑上能连通，就觉得“手机连 frp 登 NUC 调 Agent”和“坐在 Mac 前面干活”是等价的。但真实世界里的系统性能，是由 **单核突发延迟、统一内存零拷贝、系统原生 SDK 覆盖度、可用内存水位、家庭宽带上行抖动、以及每次任务启动前的环境税** 共同乘出来的。

只要你的工作流同时跨了 **本地大文件素材（iCloud / PDF / 音视频）+ 原生生态开发（Swift / Xcode / GUI）+ 高频 Agent 协作** 这三个象限，一台具备高单核 IPC 与硬件级 ANE 的 Apple Silicon Mac，在未来很长一段时间里依然是无可替代的 **边缘重算主站**。至于 iPad、手机、NUC10 和阿里云，把它们放回各自最舒服的生态位里，整套个人基础设施反而比强行“All in 一端”顺畅得多。
