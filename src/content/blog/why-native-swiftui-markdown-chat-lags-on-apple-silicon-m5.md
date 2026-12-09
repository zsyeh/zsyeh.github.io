---
author: "eH"
source: "GitHub"
title: "为什么 M5 原生 SwiftUI 富文本聊天气泡还是掉帧？——节点-叶子因果拆解与 AppKit 块级虚拟化重构"
slug: "why-native-swiftui-markdown-chat-lags-on-apple-silicon-m5"
description: "在 Apple Silicon M5 上写纯原生 macOS AI 客户端，几十条带代码块、表格和 LaTeX 的富文本对话竟然滚动掉帧。本文用交互式节点-叶子因果树把 5 大底层真凶逐层剥开，并复盘如何参照 ChatGPT macOS / Telegram macOS 的成熟架构，用 AppKit NSTableView 块级虚拟化 + TextKit NSTextView 拉回满血 120fps。"
pubDate: "2026-12-09T20:20:00+08:00"
updatedDate: "2026-12-09T20:20:00+08:00"
cover: "https://blog.ehzsy.site/article-assets/mac-m5-swiftui-rich-scroll-2026/cover.svg"
categories: ["系统架构", "工程实践"]
tags: ["macOS", "SwiftUI", "AppKit", "NSTableView", "TextKit", "Apple Silicon", "M5", "性能优化", "Markdown渲染", "Multigravity"]
pinned: false
---

在给自己的原生 macOS AI 客户端（**MultigravityMac**）做性能排查时，我遇到了一个非常反直觉的现象：**机器是 Apple Silicon M5，架构是零 Electron、零 Catalyst 的纯原生 SwiftUI + AppKit，结果一个只有三四十条消息的长技术对话，触控板稍微划快一点，富文本模式照样肉眼可见地掉帧、粘滞、偶尔跳高。**

第一直觉很容易猜错——以为是“消息条数太多了”或者“KaTeX / 代码高亮算不过来”。但顺着 `MacThreadView` → `MessageBubbleView` → `MarkdownContentView` → `MarkdownAutoTable` → `CodeSyntaxHighlighter` 逐行翻完之后，实锤的结论完全不同：

> **M5 根本没有算力瓶颈。把 120Hz 帧率（8.3ms/帧预算）彻底打穿的，不是单条内容有多难算，而是 SwiftUI macOS 后端在“超长异构富文本流”场景下的结构性退化：无回收视图树、全树 TextSelection 追踪区风暴、几十个嵌套横向 `NSScrollView` 滚轮劫持、表格二次排版跳变，以及 8,000pt 巨型气泡的圆角离屏遮罩。**

<div class="lab-shift-grid">
  <div class="lab-shift-card before">
    <span class="shift-eyebrow">BEFORE · SwiftUI 声明式长流</span>
    <h4>看似简洁的 `ScrollView + LazyVStack`，实则暗埋 5 颗性能雷</h4>
    <ul>
      <li><strong>视图只增不删</strong>：48 条长回复滚过一遍后，<strong>5,000–10,000 个</strong> AttributeGraph 节点与底层 NSView 永久常驻。</li>
      <li><strong>事件与滚轮风暴</strong>：整气泡 <code>.textSelection(.enabled)</code> 生成海量 TrackingArea；每个代码块/表格嵌套的 <code>NSScrollView</code> 拦截纵轴滚轮。</li>
      <li><strong>单帧排版雪崩</strong>：8,000pt 长回复整块进视口 + <code>AutoTableLayout</code> 触发 <code>onGeometryChange</code> 二次全表重测，单帧飙到 <strong>40–80ms</strong>。</li>
    </ul>
  </div>
  <div class="lab-shift-card after">
    <span class="shift-eyebrow">AFTER · AppKit 块级虚拟化 + TextKit</span>
    <h4>对齐 ChatGPT macOS / Telegram macOS / Mail 的原生桌面范式</h4>
    <ul>
      <li><strong>块级扁平化虚拟化</strong>：把长消息拆成 30–350pt 的小粒度 Block Row，由真正 <code>NSTableView</code> 严格回收，活着的 Cell 恒定 <strong>~20 个</strong>。</li>
      <li><strong>原生 TextKit + 纵轴透传</strong>：90%+ 内容由池化 <code>NSTextView</code> 渲染，首击拖动即划词；横向滚动条在 <code>|Δy| ≥ |Δx|</code> 时零损耗直通外层列表。</li>
      <li><strong>O(1) 高度缓存 + 尾增量 Diff</strong>：禁用 AutoLayout 自动行高，流式吐字只刷新末尾 1–2 行，<strong>历史消息划词纹丝不动，稳锁 120Hz</strong>。</li>
    </ul>
  </div>
</div>

---

## 一、节点-叶子因果诊断树：把 5 大掉帧真凶钉死在代码行

与其泛泛而谈“SwiftUI 性能差”，不如把根因精确拆成一棵**节点-叶子因果图（Node-Leaf Causal Graph）**：根是宏观现象，一级分支是 4 个子系统瓶颈域，最右侧的胶囊叶子是我们在源码里实锤定位到的具体诱因。

**点击任意分支或叶子节点，下方/右侧检视器会高亮完整因果路径，并展示底层机制、源码实锤位置以及重构后的 AppKit 根治解法（点击节点上的 `− / +` 可折叠/展开子树）：**

<div data-rich-lab="jank-tree">
  <noscript>
    <p>交互式节点-叶子因果树（需启用 JavaScript）：根因分为 4 大分支、9 个代码级叶子——1) LazyVStack 只增不删 + 8000pt 巨型单气泡 + 巨型圆角遮罩与每行 3 个 Sheet；2) .textSelection(.enabled) 跨节点追踪风暴 + 30+ 嵌套横向 NSScrollView 劫持滚轮；3) AutoTableLayout 二次几何重测 + 语法高亮双重桥接 + 无 O(1) 行高缓存；4) 流式吐字扩散冲掉历史划词 + KaTeX 异步热更同步耦合。</p>
  </noscript>
</div>

<div class="lab-callout mechanism">
  <span class="lab-callout-title">KEY INSIGHT · 为什么“元素太多”只说对了一半？</span>
  <p>如果只是纯文本元素多，M5 渲染几百段文字轻而易举。真正致命的是<strong>“无回收（O(N) 节点常驻）× 巨型不可拆气泡（单帧 40–80ms 尖峰）× 交互事件全树扫描（TrackingArea / scrollWheel:）”</strong>的乘数效应。哪怕只有 30 条消息，只要每条里有 2 个代码块 + 1 个 10×4 表格 + 15 条列表，就已经足够把 ProMotion 120Hz 的 8.3ms 帧预算击穿 5 倍以上。</p>
</div>

---

## 二、复杂度分水岭：为什么 M5 算力救不了 O(N) 视图树？

写性能文章最容易陷入体感玄学。下面这个实时复杂度对照器按真实 Agent 技术对话的组件密度（单条含段落、列表、代码块、表格、公式，平均 ~210 个 SwiftUI 节点、0.75 个嵌套横向滚动容器）建模。

**拖动对话长度滑块，直观观察左侧 SwiftUI `LazyVStack` 的红点如何线性膨胀，以及右侧 AppKit `NSTableView` 块级虚拟化如何把存活节点死死按在常数 `O(1)` 区间：**

<div data-rich-lab="tree-compare">
  <noscript>
    <p>复杂度对照：在 48 条长消息下，SwiftUI LazyVStack 常驻约 10,080 个节点与 36 个嵌套横向 ScrollView，进视口单帧峰值约 42ms；AppKit NSTableView 块级虚拟化展开为 ~384 个小块行，但视口池化存活 Cell 恒定 ~22 个，纵轴拦截 Scroll 为 0，稳态帧耗 2.3ms（120fps）。</p>
  </noscript>
</div>

这里藏着一个非常关键、但做移动端转桌面端时极易踩坑的架构认知差异：

1. **为什么仅仅“把 `LazyVStack` 换成 SwiftUI `List`”还不够？**
   - SwiftUI `List` 在 macOS 上底层确实套了 `NSTableView`，但它给每一行都包了一层 `NSHostingView`。只要你的 Row 依然是“整条 8,000pt 巨型 Agent 气泡”，回收复用那一帧照样要重建几百个 SwiftUI 节点并跑完整套 `AttributeGraph` diff 和 AutoLayout 测高。
2. **成熟桌面原生客户端（ChatGPT macOS / Telegram macOS / Apple Mail）的共同答案是什么？**
   - 答案高度一致：**放弃“按消息虚拟化”，做“块级扁平化虚拟化（Block-Level Virtualization）”；放弃“用 SwiftUI 声明式视图硬拼高频正文”，把 90% 的高频文本/代码/表格/公式直接下沉到纯 AppKit `NSTableView` + TextKit `NSTextView` + `CALayer`，只把剩余 10% 的复杂交互卡片留给池化 `NSHostingView`。**

---

## 三、六模块重构流水线：纯 AppKit 120fps 富文本引擎怎么落地

基于上面拆出来的 9 个叶子问题，我们没有做零敲碎打的局部补丁，而是直接给 `MultigravityMac` 富文本模式换上了全新的六模块原生引擎（对应 commit `fb24b886`）。

**点击下方流水线中的任意模块，查看对应的类名、实现机制与工程权衡：**

<div data-rich-lab="rewrite-pipeline">
  <noscript>
    <p>六模块流水线：01 MacRichThreadFlattener 块级切片 → 02 MacRichAttributedBuilder 复用 Scratch NSLayoutManager 直出 TextKit 富文本与 KaTeX NSTextAttachment → 03 CodeSyntaxHighlighter 缓存直出 NSAttributedString → 04 MacHorizontalPassthroughScrollView 透传纵轴滚轮 → 05 MacRichTableLayoutCache 单次确定性列宽计算 → 06 Coordinator O(1) 行高缓存 + 前后缀局部 Diff + 首击即选。</p>
  </noscript>
</div>

### 四个最值钱的底层实现细节

#### 1. `MacHorizontalPassthroughScrollView`：12 行代码消灭“滚轮减速带”

在 macOS 上，只要一个代码块包着横向 `NSScrollView`，触控板纵向高速惯性滚动滑过它时，AppKit 就会先拦截并尝试做子视图滚动判定。根治方式极其干脆——**只要内容没有横向溢出，或者当前手势纵轴分量大于等于横轴分量，立刻把 `scrollWheel` 原封不动交给外层列表**：

```swift
final class MacHorizontalPassthroughScrollView: NSScrollView {
    override func scrollWheel(with event: NSEvent) {
        let docWidth = documentView?.bounds.width ?? 0
        let clipWidth = contentView.bounds.width
        let canScrollHorizontally = docWidth > clipWidth + 1.0

        let absX = abs(event.scrollingDeltaX)
        let absY = abs(event.scrollingDeltaY)

        if !canScrollHorizontally || absY >= absX {
            nextResponder?.scrollWheel(with: event)
            return
        }
        super.scrollWheel(with: event)
    }
}
```

#### 2. `validateProposedFirstResponder`：首击拖动即划词的 AppKit 秘诀

默认情况下，`NSTableView` 会吞掉第一次鼠标按下用于“选中行”，导致用户想在消息里划词复制时必须点两次。Apple Mail 和 Telegram macOS 用的是同一个一行重写：

```swift
private final class MacSelectableRichTableView: NSTableView {
    override func validateProposedFirstResponder(_ responder: NSResponder, for event: NSEvent?) -> Bool {
        // 让 Cell 内部的 NSTextView / NSTextField / NSButton 首次点击即成为第一响应者
        return true
    }
}
```

配合只读可选择的池化 `MacRichTextView`（继承 `NSTextView`），我们不仅彻底干掉了 SwiftUI `.textSelection(.enabled)` 的追踪区风暴，而且顺带拿到了**原生 `⌘C`、右键查词/搜索、悬停手型光标，以及 `clicked(onLink:at:)` 直连 `MacLocalFileOpener` 按行号跳本地 IDE** 的完整桌面体验。

#### 3. 复用全局单实例 Scratch `NSLayoutManager` + 确定性 O(1) 高度缓存

`NSTableView` 如果开启 `usesAutomaticRowHeights = true`，每次 Cell 滚入视口都要跑 AutoLayout 求解，照样掉帧。我们将它彻底关闭，由 `Coordinator` 自行维护 `heightCache: [HeightCacheKey: CGFloat]`：

- **正文 / 标题 / 列表 / 引用**：在 `@MainActor` 上复用唯一一份 Scratch `NSTextStorage + NSLayoutManager + NSTextContainer` 测一次真实折行高度并缓存（单块 `< 0.02ms`），二次经过 100% 字典命中；
- **代码块**：甚至不惊动 TextKit——直接扫描 `code.utf8` 中的 `0x0A` 换行符个数 × 等宽行高，微秒级确定；
- **表格**：`MacRichTableLayoutCache` 在已知容器宽度下一次性算出所有列宽与行高并缓存，彻底消灭原 SwiftUI 表格滚入视口后的二次跳动；
- **行内 & 块级 KaTeX**：命中内存/磁盘缓存首帧直接以 `NSTextAttachment`（按 `baselineFromBottom` 精确下沉基线并适配暗色 tint）嵌入；未命中公式先显示可读的 Unicode 数学降级，批渲染完成后仅对那**单个行号**调用 `noteHeightOfRows(withIndexesChanged:)` 与 `reloadData(forRowIndexes:)`。

#### 4. 前后缀局部 Diff：流式狂飙时也能安稳划词历史消息

旧方案最让人抓狂的细节之一，是 AI 正在底部流式吐字时，往上翻看 5 轮前的代码刚拖动选中一半，新 Token 一到整屏重排，选中区瞬间被冲没。

新引擎在 `applyIncrementalDiff` 中对 `oldRows` 和 `newRows` 做双端公共前后缀匹配（比对 `row.id` 与 `contentSignature` 哈希）：流式吐字期间，历史几百个块全部落在公共前缀里，**`NSTableView` 只对末尾变化的 1–2 行执行 `beginUpdates() → reloadData / insertRows → endUpdates()`**。历史消息的 `NSTextView` 实例原地不动，划词状态 100% 保留。

<div class="lab-callout tradeoff">
  <span class="lab-callout-title">ARCHITECTURAL TRADE-OFF · 为什么保留 10% 池化 NSHostingView？</span>
  <p>工程重构最怕为了“纯血 AppKit”把所有低频复杂组件全部重写一遍。Mermaid 图表、工具调用折叠手风琴、子 Agent 卡片、审批流、图片画廊加起来在一次长对话里不到 10% 的行数，它们不需要为那 90% 的正文滚动背锅。让 <strong>90% 高频文本/代码/表格/公式 100% 纯 AppKit</strong>，<strong>10% 低频交互卡片通过池化 <code>MacRichHostedSwiftUICellView</code> 复用现有 SwiftUI 代码</strong>，是性能收益与维护成本的最优甜点。</p>
</div>

---

## 四、三档渲染模式的清晰分工

这次重构完成后，客户端里的三档渲染模式也有了非常干净的工程定位：

| 模式 | 底层引擎 | 适用场景 | 典型开销 |
| :--- | :--- | :--- | :--- |
| **富文本模式（主力默认）** | AppKit `NSTableView` 块级虚拟化 + TextKit `NSTextView` + KaTeX `NSTextAttachment` + 单次确定性表格 | 日常主力开发与阅读：完整 Markdown、语法高亮、表格、公式、自由划词、文件行号直跳 | 恒定 ~20 复用 Cell，稳锁 120Hz |
| **LaTeX 模式** | `NSTableView` + 纯文本直出 + 仅渲染 KaTeX 公式 | 超密集数学推导（单屏数十条公式）、不关心 Markdown 表格与代码高亮 | 零 Markdown 解析税，极低内存 |
| **流畅模式** | `NSTableView` + 扁平 `AttributedString` 缓存 | 极端日志流、超长刷屏输出、极低功耗模式 | 零公式/零 WebKit/零复杂排版 |

---

## 五、写在最后

这次从“M5 为什么卡”一路查到 `NSTableView` 块级虚拟化落地的过程，再次印证了一条桌面客户端的铁律：

> **硬件迭代能掩盖常数项低效，但永远救不了架构复杂度退化。**
>
> 当你发现一台单核 IPC 冠绝消费级笔电的 M5 芯片在滚动几十条 Markdown 文本时都会掉帧，别急着怀疑自己的眼睛，也别急着砍功能降级画质——把视图树拆开、把节点和叶子画出来，问题几乎一定藏在 **“无回收导致的 O(N) 视图膨胀”**、**“声明式抽象与桌面事件路由冲突”** 以及 **“边滚边改尺寸的二次排版”** 这三件事里。
